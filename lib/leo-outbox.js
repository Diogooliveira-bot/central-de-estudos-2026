import crypto from 'node:crypto';
import {ensureOnce} from './db-once.js';
import {assertPreviewDatabaseIsolation} from './auth.js';

export function leoConfig(env=process.env){
  if(env.BC_LEO_BRIDGE_ENABLED!=='true'||env.BC_LEO_SIGNUP_ALERT_ENABLED!=='true'||
     env.BC_WHATSAPP_SIGNUP_ALERT_ENABLED==='true')return null;
  if(env.VERCEL_ENV!=='preview'||env.VERCEL_GIT_COMMIT_REF!=='codex/central-comunicacao-alunos'||
     env.BC_COMMUNICATION_PREVIEW_ISOLATED!=='YES')return null;
  try { assertPreviewDatabaseIsolation(env); } catch { return null; }
  const key=String(env.BC_LEO_BRIDGE_HMAC_KEY||''),to=String(env.BC_LEO_ADMIN_NUMBER||''),since=String(env.BC_LEO_ALERTS_FROM||'');
  if(!/^[a-f0-9]{64}$/i.test(key)||!/^55[1-9]\\d{9,10}$/.test(to)||
    !/^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(?:\\.\\d{3})?Z$/.test(since)||!Number.isFinite(Date.parse(since)))return null;
  return {to,since:new Date(since).toISOString(),dryRun:true};
}
const uuid=v=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v);
async function ddl(sql){
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_outbox(
    event_id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','leased','sending','sent','simulated','failed','unknown','expired')),
    attempts INT NOT NULL DEFAULT 0 CHECK(attempts BETWEEN 0 AND 3),
    available_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    lease_id TEXT, lease_until TIMESTAMPTZ, result_code TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS central_leo_outbox_queue_idx ON public.central_leo_outbox(status,available_at)`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_nonces(nonce TEXT PRIMARY KEY,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
  await sql`CREATE INDEX IF NOT EXISTS central_leo_nonce_time_idx ON public.central_leo_nonces(created_at)`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_service(
    service_id TEXT PRIMARY KEY, last_seen TIMESTAMPTZ, transport_ready BOOLEAN NOT NULL DEFAULT FALSE,
    window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(), request_count INT NOT NULL DEFAULT 0
  )`;
}
export const ensureLeoTables=sql=>ensureOnce(sql,'leo-outbox-v1',()=>ddl(sql));

// A single provisioned service identity. Valid signature is checked before this function.
// Keep nonces beyond the two-minute signature window, including clock skew.
export async function reserveLeoRequest(sql,nonce){
  if(!uuid(nonce))return false;
  await ensureLeoTables(sql);
  const rate=await sql`INSERT INTO public.central_leo_service(service_id,request_count)
    VALUES('leo-local-v1',1)
    ON CONFLICT(service_id) DO UPDATE SET
      request_count=CASE WHEN central_leo_service.window_start<=NOW()-INTERVAL '1 minute' THEN 1 ELSE central_leo_service.request_count+1 END,
      window_start=CASE WHEN central_leo_service.window_start<=NOW()-INTERVAL '1 minute' THEN NOW() ELSE central_leo_service.window_start END
    WHERE central_leo_service.window_start<=NOW()-INTERVAL '1 minute' OR central_leo_service.request_count<60
    RETURNING service_id`;
  if(!rate.length)return false;
  await sql`DELETE FROM public.central_leo_nonces WHERE created_at<NOW()-INTERVAL '10 minutes'`;
  const rows=await sql`INSERT INTO public.central_leo_nonces(nonce) VALUES(${nonce}) ON CONFLICT DO NOTHING RETURNING nonce`;
  return rows.length===1;
}

// Source of truth is the existing audit written atomically with the confirmed account.
// No direct write to signup flow; no duplicate alert for a previously materialized event.
// Expired alerts are not sent after long outages. Existing terminal rows are retained for deduplication.
export async function syncSignupAlerts(sql,cfg){
  await sql`INSERT INTO public.central_leo_outbox(event_id,student_id,expires_at)
    SELECT 'signup:'||u.user_id,u.user_id,u.created_at+INTERVAL '24 hours'
    FROM public.central_users u
    WHERE u.role='aluno' AND u.active=TRUE AND u.created_at>=${cfg.since}::timestamptz
      AND u.created_at>NOW()-INTERVAL '24 hours'
      AND EXISTS(SELECT 1 FROM public.central_user_plan_audit a WHERE a.user_id=u.user_id AND a.action='public_signup')
      AND NOT EXISTS(SELECT 1 FROM public.central_leo_outbox o WHERE o.event_id='signup:'||u.user_id)
    ORDER BY u.created_at LIMIT 100
    ON CONFLICT(event_id) DO NOTHING`;
}
async function expireLeases(sql){
  // Once begin-send was granted, the transport may have accepted the message.
  // Never retry that event automatically, including on timeout.
  await sql`UPDATE public.central_leo_outbox SET status='unknown',result_code='ack_timeout',updated_at=NOW()
    WHERE status='sending' AND lease_until<=NOW()`;
  await sql`UPDATE public.central_leo_outbox SET status='expired',result_code='expired',updated_at=NOW()
    WHERE status IN ('queued','leased') AND expires_at<=NOW()`;
  await sql`UPDATE public.central_leo_outbox SET status=CASE WHEN attempts>=3 THEN 'failed' ELSE 'queued' END,
    available_at=NOW()+attempts*INTERVAL '30 seconds',result_code='lease_timeout',lease_id=NULL,lease_until=NULL,updated_at=NOW()
    WHERE status='leased' AND lease_until<=NOW()`;
}
export async function leoAction({sql,scope,body,cfg}){
  if(scope==='leo:heartbeat'){
    if(typeof body.transportReady!=='boolean')return {status:400,error:'Estado inválido'};
    await sql`UPDATE public.central_leo_service SET last_seen=NOW(),transport_ready=${body.transportReady} WHERE service_id='leo-local-v1'`;
    return {status:200,ok:true,dryRun:cfg.dryRun};
  }
  if(scope==='leo:outbox:claim'){
    await syncSignupAlerts(sql,cfg);await expireLeases(sql);
    const lease=crypto.randomUUID();
    const rows=await sql`WITH candidate AS (
      SELECT o.event_id FROM public.central_leo_outbox o JOIN public.central_users u ON u.user_id=o.student_id
      WHERE o.status='queued' AND o.available_at<=NOW() AND o.expires_at>NOW() AND o.attempts<3
        AND u.active=TRUE AND u.role='aluno'
      ORDER BY o.available_at,o.event_id FOR UPDATE OF o SKIP LOCKED LIMIT 1
    ) UPDATE public.central_leo_outbox o SET status='leased',attempts=o.attempts+1,
      lease_id=${lease},lease_until=NOW()+INTERVAL '60 seconds',updated_at=NOW()
      FROM candidate c WHERE o.event_id=c.event_id RETURNING o.event_id,o.lease_id`;
    return {status:200,job:rows.length?{eventId:rows[0].event_id,leaseId:rows[0].lease_id}:null,dryRun:cfg.dryRun};
  }
  if(typeof body.eventId!=='string'||!body.eventId.startsWith('signup:')||!uuid(body.eventId.slice(7))||!uuid(body.leaseId))
    return {status:400,error:'Evento ou lease inválido'};
  if(scope==='leo:outbox:begin'){
    const rows=await sql`UPDATE public.central_leo_outbox o SET status='sending',lease_until=NOW()+INTERVAL '5 minutes',updated_at=NOW()
      FROM public.central_users u WHERE o.student_id=u.user_id AND u.active=TRUE AND u.role='aluno'
        AND o.event_id=${body.eventId} AND o.lease_id=${body.leaseId} AND o.status='leased'
        AND o.lease_until>NOW() AND o.expires_at>NOW() RETURNING o.event_id`;
    if(!rows.length)return {status:409,error:'Envio não autorizado'};
    return {status:200,ok:true,dryRun:cfg.dryRun,
      ...(cfg.dryRun?{}:{to:cfg.to,text:'Base Completa: novo cadastro confirmado. Consulte https://app.basecompleta.com.br/usuarios.html'})};
  }
  if(scope==='leo:outbox:ack'){
    if(body.result==='not_started'){
      const rows=await sql`UPDATE public.central_leo_outbox SET status=CASE WHEN attempts>=3 THEN 'failed' ELSE 'queued' END,
        available_at=NOW()+attempts*INTERVAL '30 seconds',lease_id=NULL,lease_until=NULL,
        result_code='not_started',updated_at=NOW() WHERE event_id=${body.eventId} AND lease_id=${body.leaseId}
        AND status='leased' AND lease_until>NOW() RETURNING event_id`;
      return rows.length?{status:200,ok:true}:{status:409,error:'Lease indisponível'};
    }
    const result=body.result;
    if(!['sent','unknown','simulated'].includes(result)||(cfg.dryRun&&result==='sent')||(!cfg.dryRun&&result==='simulated'))return {status:400,error:'Resultado inválido'};
    const rows=await sql`UPDATE public.central_leo_outbox SET status=${result},result_code=${result},updated_at=NOW()
      WHERE event_id=${body.eventId} AND lease_id=${body.leaseId} AND status='sending' AND lease_until>NOW() RETURNING event_id`;
    if(rows.length)return {status:200,ok:true};
    const same=await sql`SELECT event_id FROM public.central_leo_outbox WHERE event_id=${body.eventId} AND lease_id=${body.leaseId} AND status=${result}`;
    return same.length?{status:200,ok:true}:{status:409,error:'Resultado não confirmado'};
  }
  return {status:404,error:'Escopo inválido'};
}
export async function leoDashboard(sql,cfg){
  await ensureLeoTables(sql);await syncSignupAlerts(sql,cfg);await expireLeases(sql);
  const service=await sql`SELECT last_seen,transport_ready,COALESCE(last_seen>NOW()-INTERVAL '90 seconds',FALSE) AS online FROM public.central_leo_service WHERE service_id='leo-local-v1'`;
  const counts=await sql`SELECT status,COUNT(*)::int AS count FROM public.central_leo_outbox GROUP BY status`;
  const events=await sql`SELECT status,attempts,created_at,updated_at,result_code FROM public.central_leo_outbox ORDER BY updated_at DESC LIMIT 30`;
  return {configured:true,dryRun:cfg.dryRun,service:service[0]||{online:false,transport_ready:false,last_seen:null},counts,events};
}

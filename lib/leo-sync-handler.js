import crypto from 'node:crypto';
import { database, readJsonBody, requireSession, sameOriginRequest } from './auth.js';
import { ensureOnce } from './db-once.js';

const BRANCH = 'codex/leo-local-link-sync';
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
function validDate(value){if(!DATE.test(value))return false;const date=new Date(value+'T00:00:00Z');return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;}
const DISCIPLINES = new Set(['pt','cf','adm','civil','cpc','penal','cpp','rlm']);

function send(res,status,body){
  res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');res.end(JSON.stringify(body));
}
function syncConfig(env=process.env){
  if(env.BC_LEO_SYNC_ENABLED!=='true')return null;
  const key=String(env.BC_LEO_SYNC_HMAC_KEY||'');
  if(!/^[a-f0-9]{64}$/i.test(key))return null;
  try{
    const url=new URL(env.DATABASE_URL||'');
    if(!['postgres:','postgresql:'].includes(url.protocol)||url.hostname!==String(env.BC_LEO_SYNC_EXPECTED_HOST||'')||
       url.hostname.endsWith('.neon.tech')!==true||url.pathname!==('/'+String(env.BC_LEO_SYNC_EXPECTED_DATABASE||''))||
       url.username!==String(env.BC_LEO_SYNC_EXPECTED_USER||''))return null;
    const previewHost=String(env.BC_LEO_SYNC_PREVIEW_HOST||'');
    const productionHost=String(env.BC_LEO_SYNC_PRODUCTION_HOST||'');
    if(!previewHost||!productionHost||previewHost===productionHost)return null;
    if(env.VERCEL_ENV==='preview'&&
       (env.VERCEL_GIT_COMMIT_REF!==BRANCH||env.BC_COMMUNICATION_PREVIEW_ISOLATED!=='YES'||
        env.BC_LEO_SYNC_EXPECTED_DATABASE!=='bc_communication_test'||url.hostname!==previewHost))return null;
    if(env.VERCEL_ENV==='production'&&
       (env.BC_LEO_SYNC_EXPECTED_DATABASE==='bc_communication_test'||url.hostname!==productionHost))return null;
    if(!['preview','production'].includes(env.VERCEL_ENV))return null;
    return {key:Buffer.from(key,'hex'),database:url.pathname.slice(1),user:url.username};
  }catch{return null}
}
function codeHash(code,key){return crypto.createHmac('sha256',key).update('BC-LEO-LINK-CODE-V1\n'+code).digest('hex')}
function phoneHash(phone,key){
  const digits=String(phone||'').replace(/\D/g,'');
  if(!/^55[1-9]\d{9,10}$/.test(digits))return '';
  return crypto.createHmac('sha256',key).update('BC-LEO-PHONE-V1\n'+digits).digest('hex');
}
function normalizePlan(input){
  if(!input||typeof input!=='object'||Array.isArray(input)||!UUID.test(input.planId||''))return null;
  const title=String(input.title||'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,120);
  const start=String(input.start||''),end=String(input.end||'');
  if(!title||!validDate(start)||!validDate(end)||start>end)return null;
  const days=Array.isArray(input.days)?input.days.slice(0,45):[];
  if(!days.length||days.length!==input.days.length)return null;
  const seen=new Set();let total=0,minutes=0;
  const cleanDays=[];
  for(const day of days){
    const date=String(day?.date||'');
    if(!validDate(date)||date<start||date>end||seen.has(date))return null;
    seen.add(date);
    if(!Array.isArray(day.activities)||day.activities.length>20)return null;
    const activities=[];
    for(const activity of day.activities){
      const disciplineId=String(activity?.disciplineId||'');
      const discipline=String(activity?.discipline||'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,80);
      const activityTitle=String(activity?.title||'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,140);
      const instruction=String(activity?.instruction||'').replace(/[\x00-\x1f\x7f]/g,' ').replace(/\s+/g,' ').trim().slice(0,240);
      const mins=Number(activity?.minutes);
      if((!discipline||!activityTitle)&&!instruction)return null;
      if(disciplineId&&!DISCIPLINES.has(disciplineId))return null;
      if(!Number.isInteger(mins)||mins<1||mins>600)return null;
      total++;minutes+=mins;if(total>500)return null;
      activities.push({disciplineId,discipline,title:activityTitle,instruction,minutes:mins,premium:activity?.premium===true});
    }
    cleanDays.push({date,weekday:String(day.weekday||'').slice(0,24),week:Number.isInteger(day.week)?day.week:0,activities});
  }
  if(total<1)return null;
  const hash=crypto.createHash('sha256').update(JSON.stringify({planId:input.planId,title,start,end,days:cleanDays})).digest('hex');
  return {planId:input.planId,title,start,end,days:cleanDays,activities:total,minutes,warnings:[],payloadHash:hash};
}
async function ensureTables(sql){
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_sync_codes(
    code_hash TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),expires_at TIMESTAMPTZ NOT NULL,used_at TIMESTAMPTZ
  )`;
  await sql`CREATE INDEX IF NOT EXISTS central_leo_sync_codes_user_idx ON public.central_leo_sync_codes(user_id,created_at DESC)`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_phone_links(
    link_id BIGSERIAL PRIMARY KEY,phone_hash TEXT NOT NULL,user_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),revoked_at TIMESTAMPTZ
  )`;
  await sql`CREATE UNIQUE INDEX IF NOT EXISTS central_leo_phone_links_active_idx ON public.central_leo_phone_links(phone_hash) WHERE revoked_at IS NULL`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_sync_plans(
    user_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,plan_id TEXT NOT NULL,
    payload_hash TEXT NOT NULL,payload JSONB NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),imported_at TIMESTAMPTZ,
    PRIMARY KEY(user_id,plan_id)
  )`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_sync_nonces(
    nonce TEXT PRIMARY KEY,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS central_leo_sync_nonce_time_idx ON public.central_leo_sync_nonces(created_at)`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_leo_sync_service(
    service_id TEXT PRIMARY KEY,window_start TIMESTAMPTZ NOT NULL DEFAULT NOW(),request_count INT NOT NULL DEFAULT 0
  )`;
}
const ready=sql=>ensureOnce(sql,'leo-sync-v1',()=>ensureTables(sql));
async function reserveRequest(sql,nonce){
  const rate=await sql`INSERT INTO public.central_leo_sync_service(service_id,request_count) VALUES('leo-local-v1',1)
   ON CONFLICT(service_id) DO UPDATE SET
    request_count=CASE WHEN central_leo_sync_service.window_start<=NOW()-INTERVAL '1 minute' THEN 1 ELSE central_leo_sync_service.request_count+1 END,
    window_start=CASE WHEN central_leo_sync_service.window_start<=NOW()-INTERVAL '1 minute' THEN NOW() ELSE central_leo_sync_service.window_start END
   WHERE central_leo_sync_service.window_start<=NOW()-INTERVAL '1 minute' OR central_leo_sync_service.request_count<60
   RETURNING service_id`;
  if(!rate.length)return false;
  await sql`DELETE FROM public.central_leo_sync_nonces WHERE created_at<NOW()-INTERVAL '10 minutes'`;
  const rows=await sql`INSERT INTO public.central_leo_sync_nonces(nonce) VALUES(${nonce}) ON CONFLICT DO NOTHING RETURNING nonce`;
  return rows.length===1;
}
function verifyEnvelope(envelope,cfg,now=Date.now()){
  if(!envelope||typeof envelope!=='object'||Array.isArray(envelope)||
     Object.keys(envelope).sort().join(',')!=='nonce,rawBody,scope,signature,timestamp')return false;
  const {nonce,rawBody,scope,signature,timestamp}=envelope;
  if(!['leo:link','leo:plan:publish'].includes(scope)||typeof rawBody!=='string'||Buffer.byteLength(rawBody)>16000||
     !UUID.test(nonce||'')||typeof timestamp!=='string'||! /^\d{13}$/.test(timestamp)||
     Math.abs(now-Number(timestamp))>120000||typeof signature!=='string'||!/^[a-f0-9]{64}$/i.test(signature))return false;
  const digest=crypto.createHash('sha256').update(rawBody,'utf8').digest('hex');
  const canonical=['BC-LEO-SYNC-V1',scope,timestamp,nonce,digest].join('\n');
  const expected=crypto.createHmac('sha256',cfg.key).update(canonical,'utf8').digest();
  return crypto.timingSafeEqual(expected,Buffer.from(signature,'hex'));
}
async function identityOk(sql,cfg){
  const [row]=await sql`SELECT current_database() AS db,current_user AS role`;
  return row?.db===cfg.database&&row?.role===cfg.user;
}
async function linkStatus(req,res,cfg){
  if(req.method!=='GET')return send(res,405,{error:'Método inválido'});
  const session=await requireSession(req);if(!session.ok)return send(res,session.status,{error:session.error});
  if(session.user.role!=='aluno')return send(res,403,{error:'Ação disponível somente para aluno'});
  if(!cfg)return send(res,404,{error:'Serviço indisponível'});
  const sql=session.sql;await ready(sql);if(!await identityOk(sql,cfg))return send(res,503,{error:'Serviço indisponível'});
  const [row]=await sql`SELECT 1 AS linked FROM public.central_leo_phone_links WHERE user_id=${session.user.id} AND revoked_at IS NULL LIMIT 1`;
  return send(res,200,{linked:!!row});
}
async function revokeLink(req,res,cfg){
  if(req.method!=='POST'||!sameOriginRequest(req))return send(res,403,{error:'Origem não permitida'});
  const session=await requireSession(req);if(!session.ok)return send(res,session.status,{error:session.error});
  if(session.user.role!=='aluno')return send(res,403,{error:'Ação disponível somente para aluno'});
  if(!cfg)return send(res,404,{error:'Serviço indisponível'});
  const sql=session.sql;await ready(sql);if(!await identityOk(sql,cfg))return send(res,503,{error:'Serviço indisponível'});
  const rows=await sql`UPDATE public.central_leo_phone_links SET revoked_at=NOW(),updated_at=NOW() WHERE user_id=${session.user.id} AND revoked_at IS NULL RETURNING link_id`;
  return send(res,200,{ok:true,revoked:rows.length>0});
}
async function createCode(req,res,cfg){
  if(req.method!=='POST'||!sameOriginRequest(req))return send(res,403,{error:'Origem não permitida'});
  const session=await requireSession(req);if(!session.ok)return send(res,session.status,{error:session.error});
  if(session.user.role!=='aluno'||session.user.active===false)return send(res,403,{error:'Ação disponível somente para aluno'});
  if(!cfg)return send(res,404,{error:'Serviço indisponível'});
  const sql=session.sql;await ready(sql);if(!await identityOk(sql,cfg))return send(res,503,{error:'Serviço indisponível'});
  const recent=await sql`SELECT COUNT(*)::int AS n FROM public.central_leo_sync_codes WHERE user_id=${session.user.id} AND created_at>NOW()-INTERVAL '1 hour'`;
  if(Number(recent[0]?.n||0)>=5)return send(res,429,{error:'Aguarde antes de criar outro código'});
  const code=String(crypto.randomInt(0,100000000)).padStart(8,'0');
  await sql`INSERT INTO public.central_leo_sync_codes(code_hash,user_id,expires_at) VALUES(${codeHash(code,cfg.key)},${session.user.id},NOW()+INTERVAL '10 minutes')`;
  return send(res,200,{ok:true,code,expiresInSeconds:600});
}
async function listPlans(req,res,cfg){
  if(req.method!=='GET')return send(res,405,{error:'Método inválido'});
  const session=await requireSession(req);if(!session.ok)return send(res,session.status,{error:session.error});
  if(session.user.role!=='aluno')return send(res,403,{error:'Ação disponível somente para aluno'});
  if(!cfg)return send(res,404,{error:'Serviço indisponível'});
  const sql=session.sql;await ready(sql);if(!await identityOk(sql,cfg))return send(res,503,{error:'Serviço indisponível'});
  const rows=await sql`SELECT plan_id,payload FROM public.central_leo_sync_plans WHERE user_id=${session.user.id} AND imported_at IS NULL ORDER BY created_at DESC LIMIT 20`;
  return send(res,200,{plans:rows.map(row=>row.payload)});
}
async function markImported(req,res,cfg){
  if(req.method!=='POST'||!sameOriginRequest(req))return send(res,403,{error:'Origem não permitida'});
  const session=await requireSession(req);if(!session.ok)return send(res,session.status,{error:session.error});
  if(session.user.role!=='aluno')return send(res,403,{error:'Ação disponível somente para aluno'});
  if(!cfg)return send(res,404,{error:'Serviço indisponível'});
  const body=await readJsonBody(req),planId=String(body?.planId||'');
  if(!UUID.test(planId))return send(res,400,{error:'Plano inválido'});
  const sql=session.sql;await ready(sql);if(!await identityOk(sql,cfg))return send(res,503,{error:'Serviço indisponível'});
  await sql`UPDATE public.central_leo_sync_plans SET imported_at=COALESCE(imported_at,NOW()) WHERE user_id=${session.user.id} AND plan_id=${planId}`;
  return send(res,200,{ok:true});
}
export function createLeoSyncHandler({env=process.env,sqlProvider=database,readBody=readJsonBody}={}){
  return async function handler(req,res){
    const cfg=syncConfig(env);
    const action=String(req.query?.action||'');
    try{
      if(action==='link-status')return await linkStatus(req,res,cfg);
      if(action==='revoke-link')return await revokeLink(req,res,cfg);
      if(action==='create-code')return await createCode(req,res,cfg);
      if(action==='list-plans')return await listPlans(req,res,cfg);
      if(action==='mark-imported')return await markImported(req,res,cfg);
      if(!cfg)return send(res,404,{error:'Serviço indisponível'});
      if(req.method!=='POST')return send(res,405,{error:'Método inválido'});
      if(Number(req.headers?.['content-length']||0)>20000)return send(res,413,{error:'Corpo acima do limite'});
      const envelope=await readBody(req);
      if(!verifyEnvelope(envelope,cfg))return send(res,401,{error:'Credencial inválida'});
      const sql=sqlProvider();await ready(sql);
      if(!await identityOk(sql,cfg))return send(res,503,{error:'Serviço indisponível'});
      if(!await reserveRequest(sql,envelope.nonce))return send(res,429,{error:'Requisição repetida ou limite atingido'});
      let body;try{body=JSON.parse(envelope.rawBody)}catch{return send(res,400,{error:'Corpo inválido'})}
      if(envelope.scope==='leo:link'){
        const phone=phoneHash(body?.phone,cfg.key),code=String(body?.code||'');
        if(!phone||! /^\d{8}$/.test(code))return send(res,400,{error:'Código ou telefone inválido'});
        const hash=codeHash(code,cfg.key);
        const rows=await sql`WITH candidate AS (
          SELECT c.user_id FROM public.central_leo_sync_codes c
           WHERE c.code_hash=${hash} AND c.used_at IS NULL AND c.expires_at>NOW()
             AND NOT EXISTS(SELECT 1 FROM public.central_leo_phone_links p WHERE p.phone_hash=${phone} AND p.revoked_at IS NULL AND p.user_id<>c.user_id)
           FOR UPDATE
        ),claimed AS (
          UPDATE public.central_leo_sync_codes c SET used_at=NOW() FROM candidate x
           WHERE c.code_hash=${hash} AND c.user_id=x.user_id RETURNING c.user_id
        ),linked AS (
          INSERT INTO public.central_leo_phone_links(phone_hash,user_id)
          SELECT ${phone},user_id FROM claimed
          ON CONFLICT(phone_hash) WHERE revoked_at IS NULL DO UPDATE SET user_id=EXCLUDED.user_id,updated_at=NOW()
           WHERE public.central_leo_phone_links.user_id=EXCLUDED.user_id
          RETURNING user_id
        ) SELECT user_id FROM linked`;
        if(!rows.length)return send(res,409,{error:'Código inválido, expirado ou telefone já vinculado'});
        return send(res,200,{ok:true,linked:true});
      }
      const phone=phoneHash(body?.phone,cfg.key),plan=normalizePlan(body?.plan);
      if(!phone||!plan)return send(res,400,{error:'Plano ou telefone inválido'});
      const [link]=await sql`SELECT user_id FROM public.central_leo_phone_links WHERE phone_hash=${phone} AND revoked_at IS NULL LIMIT 1`;
      if(!link)return send(res,404,{error:'Vínculo não encontrado'});
      const payload={planId:plan.planId,title:plan.title,start:plan.start,end:plan.end,days:plan.days,activities:plan.activities,minutes:plan.minutes,warnings:plan.warnings};
      const inserted=await sql`INSERT INTO public.central_leo_sync_plans(user_id,plan_id,payload_hash,payload)
       VALUES(${link.user_id},${plan.planId},${plan.payloadHash},${JSON.stringify(payload)}::jsonb)
       ON CONFLICT(user_id,plan_id) DO NOTHING RETURNING plan_id`;
      if(inserted.length)return send(res,200,{ok:true,duplicate:false,planId:plan.planId});
      const [existing]=await sql`SELECT payload_hash FROM public.central_leo_sync_plans WHERE user_id=${link.user_id} AND plan_id=${plan.planId}`;
      return existing?.payload_hash===plan.payloadHash
        ?send(res,200,{ok:true,duplicate:true,planId:plan.planId})
        :send(res,409,{error:'Identificador de plano reutilizado'});
    }catch(error){
      console.warn('leo sync unavailable',String(error?.code||error?.name||'ERROR').slice(0,24));
      if(Number(error?.statusCode)===413)return send(res,413,{error:'Solicitação acima do limite permitido'});
      return send(res,503,{error:'Serviço indisponível'});
    }
  };
}
export { normalizePlan, syncConfig, verifyEnvelope };
export default createLeoSyncHandler();

import {ensureOnce} from './db-once.js';

const UUID=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export const validCommunicationId=value=>typeof value==='string'&&UUID.test(value);
export function communicationEnabled(env=process.env){
  return env.BC_INTERNAL_COMMUNICATION_ENABLED==='true'&&(
    env.VERCEL_ENV==='production'||
    (env.VERCEL_ENV==='preview'&&env.BC_COMMUNICATION_PREVIEW_ISOLATED==='YES'));
}
export function noticePayload(body){
  if(typeof body?.message!=='string'||!body.message.trim()||body.message.length>1500)
    return {error:'Informe uma mensagem de até 1500 caracteres.'};
  let link=null;
  if(body.link!=null&&body.link!==''){
    if(typeof body.link!=='string'||body.link.length>1000)return {error:'Link inválido.'};
    try{
      const u=new URL(body.link);
      if(!['https://app.basecompleta.com.br','https://basecompleta.com.br'].includes(u.origin)||
        u.username||u.password||u.search||u.hash||
        /(?:token|password|senha|secret|invite|convite|ativar|reset|session|\/api(?:\/|$)|admin|usuarios)/i.test(decodeURIComponent(u.pathname))||
        /%[a-f0-9]{2}/i.test(decodeURIComponent(u.pathname)))
        throw Error('invalid');
      link=u.href;
    }catch{return {error:'Use um link público da Base, sem parâmetros, tokens ou áreas administrativas.'}}
  }
  return {message:body.message.trim(),link};
}

async function createTables(sql){
  await sql`
    CREATE TABLE IF NOT EXISTS public.central_communication_events (
      event_id TEXT PRIMARY KEY,
      student_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
      actor_id TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL,
      channel TEXT NOT NULL CHECK(channel IN ('internal','whatsapp')),
      message TEXT,
      link TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      read_at TIMESTAMPTZ,
      CHECK ((channel='internal' AND message IS NOT NULL AND char_length(message) BETWEEN 1 AND 1500)
        OR (channel='whatsapp' AND message IS NULL AND link IS NULL AND read_at IS NULL))
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS central_communication_student_idx ON public.central_communication_events(student_id,created_at DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS central_communication_unread_idx ON public.central_communication_events(student_id) WHERE channel='internal' AND read_at IS NULL`;
}
export const ensureCommunicationTables=sql=>ensureOnce(sql,'communication-events-v1',()=>createTables(sql));
const ensureTables=ensureCommunicationTables;
export const handlesCommunicationAction=action=>['admin-communication-history','admin-send-notice','student-notices','student-notice-count','student-notice-read'].includes(action);

export async function recordWhatsappPrepared({sql,studentId,actorId,eventId}){
  if(!validCommunicationId(eventId))throw Error('invalid event id');
  await ensureTables(sql);
  const inserted=await sql`
    INSERT INTO public.central_communication_events(event_id,student_id,actor_id,channel)
    SELECT ${eventId},user_id,${actorId},'whatsapp' FROM public.central_users
    WHERE user_id=${studentId} AND role='aluno' AND active=TRUE
    ON CONFLICT(event_id) DO NOTHING RETURNING event_id
  `;
  if(inserted.length)return true;
  const existing=await sql`SELECT event_id FROM public.central_communication_events WHERE event_id=${eventId}
    AND student_id=${studentId} AND actor_id=${actorId} AND channel='whatsapp'`;
  return existing.length===1;
}
export async function communicationAction({action,method,user,sql,body={},query={},env=process.env}){
  const admin=action.startsWith('admin-');
  if(admin?user.role!=='admin':user.role!=='aluno')return {status:403,error:'Acesso não permitido.'};
  const write=['admin-send-notice','student-notice-read'].includes(action);
  if(method!==(write?'POST':'GET'))return {status:405,error:'Método não permitido.'};
  if(!communicationEnabled(env)||user.id==='bc-preview-demo-20261109')
    return {status:503,error:'Comunicação interna ainda não habilitada neste ambiente.'};
  if(admin&&!validCommunicationId(write?body.userId:query.userId))return {status:400,error:'Aluno inválido.'};
  if(write&&!validCommunicationId(body.eventId))return {status:400,error:'Identificador inválido.'};
  const payload=action==='admin-send-notice'?noticePayload(body):null;
  if(payload?.error)return {status:400,error:payload.error};
  await ensureTables(sql);
  if(action==='admin-communication-history'){
    const events=await sql`
      SELECT event_id,channel,message,link,created_at,read_at
      FROM public.central_communication_events WHERE student_id=${query.userId}
      ORDER BY created_at DESC,event_id DESC LIMIT 100
    `;
    return {status:200,events};
  }
  if(action==='admin-send-notice'){
    const rows=await sql`
      INSERT INTO public.central_communication_events(event_id,student_id,actor_id,channel,message,link)
      SELECT ${body.eventId},user_id,${user.id},'internal',${payload.message},${payload.link}
      FROM public.central_users WHERE user_id=${body.userId} AND role='aluno' AND active=TRUE
      ON CONFLICT(event_id) DO NOTHING RETURNING event_id
    `;
    if(rows.length)return {status:201,ok:true,eventId:body.eventId};
    const existing=await sql`
      SELECT event_id FROM public.central_communication_events WHERE event_id=${body.eventId}
        AND student_id=${body.userId} AND actor_id=${user.id} AND channel='internal'
        AND message=${payload.message} AND link IS NOT DISTINCT FROM ${payload.link}::text
    `;
    return existing.length?{status:200,ok:true,eventId:body.eventId}:{status:409,error:'Aluno indisponível ou identificador já utilizado.'};
  }
  if(action==='student-notice-read'){
    const rows=await sql`
      UPDATE public.central_communication_events SET read_at=COALESCE(read_at,NOW())
      WHERE event_id=${body.eventId} AND student_id=${user.id} AND channel='internal'
      RETURNING event_id
    `;
    return rows.length?{status:200,ok:true}:{status:404,error:'Notificação não encontrada.'};
  }
  const counts=await sql`
    SELECT COUNT(*)::int AS unread FROM public.central_communication_events
    WHERE student_id=${user.id} AND channel='internal' AND read_at IS NULL
  `;
  const unread=Number(counts[0]?.unread||0);
  if(action==='student-notice-count')return {status:200,unread};
  const events=await sql`
    SELECT event_id,message,link,created_at,read_at
    FROM public.central_communication_events WHERE student_id=${user.id} AND channel='internal'
    ORDER BY (read_at IS NULL) DESC,created_at DESC,event_id DESC LIMIT 100
  `;
  return {status:200,events,unread};
}

import {ensureOnce} from './db-once.js';
import {communicationEnabled,validCommunicationId} from './communication-events.js';

const actions=new Set(['admin-support-list','admin-support-thread','admin-support-control','admin-support-reply','admin-support-note','admin-support-templates','admin-support-template-save','student-support-list','student-support-thread','student-support-reply']);
export const handlesSupportAction=action=>actions.has(action);
const categories=['geral','acesso','pagamento','material','estudos','tecnico','comercial'];
const clean=(value,max)=>typeof value==='string'&&value.trim()&&value.length<=max?value.trim():null;
async function ddl(sql){
  await sql`CREATE TABLE IF NOT EXISTS public.central_support_control(
    ticket_id TEXT PRIMARY KEY REFERENCES public.central_student_support_tickets(ticket_id) ON DELETE CASCADE,
    assigned_to TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL,
    category TEXT NOT NULL DEFAULT 'geral' CHECK(category IN ('geral','acesso','pagamento','material','estudos','tecnico','comercial')),
    preferred_mode TEXT NOT NULL DEFAULT 'human' CHECK(preferred_mode IN ('human','leo')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_support_messages(
    message_id TEXT PRIMARY KEY,
    ticket_id TEXT NOT NULL REFERENCES public.central_student_support_tickets(ticket_id) ON DELETE CASCADE,
    actor_id TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL,
    kind TEXT NOT NULL CHECK(kind IN ('student','admin','note')),
    message TEXT NOT NULL CHECK(char_length(message) BETWEEN 1 AND 3000),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS central_support_messages_ticket_idx ON public.central_support_messages(ticket_id,created_at,message_id)`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_support_templates(
    template_id TEXT PRIMARY KEY,
    title TEXT NOT NULL CHECK(char_length(title) BETWEEN 1 AND 80),
    message TEXT NOT NULL CHECK(char_length(message) BETWEEN 1 AND 3000),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
}
const ensureTables=sql=>ensureOnce(sql,'support-inbox-v1',()=>ddl(sql));
const defaults=[
  {template_id:'default-received',title:'Recebemos sua mensagem',message:'Olá! Recebemos sua mensagem e vamos verificar como podemos ajudar.'},
  {template_id:'default-details',title:'Solicitar detalhes',message:'Você pode descrever melhor o que aconteceu? Não envie senhas nem códigos de acesso.'},
  {template_id:'default-resolved',title:'Confirmar solução',message:'Conseguiu resolver o problema? Se ainda precisar de ajuda, responda por aqui.'}
];
export async function supportAction({action,method,user,sql,body={},query={},env=process.env}){
  if(!handlesSupportAction(action))return {status:404,error:'Ação inválida.'};
  const admin=action.startsWith('admin-');
  if(admin?user.role!=='admin':user.role!=='aluno')return {status:403,error:'Acesso não permitido.'};
  const write=['admin-support-control','admin-support-reply','admin-support-note','admin-support-template-save','student-support-reply'].includes(action);
  if(method!==(write?'POST':'GET'))return {status:405,error:'Método inválido.'};
  if(!communicationEnabled(env)||user.id==='bc-preview-demo-20261109')return {status:503,error:'Atendimentos ainda não habilitados neste ambiente.'};
  await ensureTables(sql);
  if(action==='admin-support-templates'){
    const rows=await sql`SELECT template_id,title,message FROM public.central_support_templates ORDER BY title LIMIT 100`;
    return {status:200,templates:[...defaults,...rows]};
  }
  if(action==='admin-support-template-save'){
    const title=clean(body.title,80),message=clean(body.message,3000);
    if(!validCommunicationId(body.templateId)||!title||!message)return {status:400,error:'Modelo inválido.'};
    await sql`INSERT INTO public.central_support_templates(template_id,title,message)
      VALUES(${body.templateId},${title},${message}) ON CONFLICT(template_id) DO UPDATE SET title=EXCLUDED.title,message=EXCLUDED.message,updated_at=NOW()`;
    return {status:200,ok:true};
  }
  if(action==='admin-support-list'){
    const filter=['open','closed'].includes(query.status)?query.status:null;
    const tickets=await sql`SELECT t.ticket_id,t.subject,t.status,t.created_at,t.updated_at,u.name AS user_name,
      COALESCE(c.category,'geral') AS category,COALESCE(c.preferred_mode,'human') AS preferred_mode,
      c.assigned_to,assignee.name AS assignee_name,
      COALESCE(lastmsg.kind,'student') AS last_kind
      FROM public.central_student_support_tickets t JOIN public.central_users u ON u.user_id=t.user_id
      LEFT JOIN public.central_support_control c ON c.ticket_id=t.ticket_id
      LEFT JOIN public.central_users assignee ON assignee.user_id=c.assigned_to
      LEFT JOIN LATERAL(SELECT m.kind FROM public.central_support_messages m WHERE m.ticket_id=t.ticket_id
        AND m.kind<>'note' ORDER BY m.created_at DESC,m.message_id DESC LIMIT 1) lastmsg ON TRUE
      WHERE (${filter}::text IS NULL OR t.status=${filter})
      ORDER BY (t.status='open') DESC,t.updated_at DESC,t.ticket_id LIMIT 100`;
    return {status:200,tickets};
  }
  if(action==='student-support-list'){
    const tickets=await sql`SELECT ticket_id,subject,status,created_at,updated_at FROM public.central_student_support_tickets
      WHERE user_id=${user.id} ORDER BY updated_at DESC,ticket_id LIMIT 100`;
    return {status:200,tickets};
  }
  const ticketId=write?body.ticketId:query.ticketId;
  if(!validCommunicationId(ticketId))return {status:400,error:'Atendimento inválido.'};
  if(action.endsWith('-thread')){
    const tickets=admin?await sql`SELECT t.ticket_id,t.subject,t.message,t.status,t.created_at,t.updated_at,
      u.name AS user_name,COALESCE(c.category,'geral') AS category,COALESCE(c.preferred_mode,'human') AS preferred_mode,
      c.assigned_to FROM public.central_student_support_tickets t JOIN public.central_users u ON u.user_id=t.user_id
      LEFT JOIN public.central_support_control c ON c.ticket_id=t.ticket_id WHERE t.ticket_id=${ticketId}`
      :await sql`SELECT ticket_id,subject,message,status,created_at,updated_at FROM public.central_student_support_tickets
        WHERE ticket_id=${ticketId} AND user_id=${user.id}`;
    if(!tickets.length)return {status:404,error:'Atendimento não encontrado.'};
    const messages=await sql`SELECT m.message_id,m.kind,m.message,m.created_at FROM public.central_support_messages m
      JOIN public.central_student_support_tickets t ON t.ticket_id=m.ticket_id
      WHERE m.ticket_id=${ticketId} AND (${admin} OR (t.user_id=${user.id} AND m.kind<>'note'))
      ORDER BY m.created_at DESC,m.message_id DESC LIMIT 200`;
    return {status:200,ticket:tickets[0],messages:messages.reverse()};
  }
  if(action==='admin-support-control'){
    if(!['claim','release','category','close','reopen','prefer-human','prefer-leo'].includes(body.command))
      return {status:400,error:'Comando inválido.'};
    if(body.command==='category'&&!categories.includes(body.category))return {status:400,error:'Categoria inválida.'};
    const command=body.command;
    const rows=await sql`WITH changed AS (
      UPDATE public.central_student_support_tickets SET
        status=CASE WHEN ${command}='close' THEN 'closed' WHEN ${command}='reopen' THEN 'open' ELSE status END,
        updated_at=NOW()
      WHERE ticket_id=${ticketId} RETURNING ticket_id
    ) INSERT INTO public.central_support_control(ticket_id,assigned_to,category,preferred_mode)
      SELECT ticket_id,CASE WHEN ${command}='claim' THEN ${user.id} ELSE NULL END,
        CASE WHEN ${command}='category' THEN ${body.category||'geral'} ELSE 'geral' END,
        CASE WHEN ${command}='prefer-leo' THEN 'leo' ELSE 'human' END FROM changed
      ON CONFLICT(ticket_id) DO UPDATE SET
        assigned_to=CASE WHEN ${command}='claim' THEN ${user.id} WHEN ${command}='release' THEN NULL ELSE central_support_control.assigned_to END,
        category=CASE WHEN ${command}='category' THEN EXCLUDED.category ELSE central_support_control.category END,
        preferred_mode=CASE WHEN ${command}='prefer-leo' THEN 'leo' WHEN ${command} IN ('claim','prefer-human') THEN 'human' ELSE central_support_control.preferred_mode END,
        updated_at=NOW() RETURNING ticket_id`;
    return rows.length?{status:200,ok:true}:{status:404,error:'Atendimento não encontrado.'};
  }
  const message=clean(body.message,3000),id=body.messageId;
  if(!message||!validCommunicationId(id))return {status:400,error:'Mensagem inválida.'};
  const kind=action==='admin-support-note'?'note':admin?'admin':'student';
  // Only internal replies. Student messages require ownership, reopen a closed ticket, and cannot write notes.
  const rows=await sql`WITH inserted AS (
    INSERT INTO public.central_support_messages(message_id,ticket_id,actor_id,kind,message)
      SELECT ${id},t.ticket_id,${user.id},${kind},${message} FROM public.central_student_support_tickets t
      WHERE t.ticket_id=${ticketId} AND (${admin} OR t.user_id=${user.id})
        AND (${kind}='note' OR ${kind}='student' OR t.status='open')
        AND (${admin} OR (SELECT COUNT(*) FROM public.central_support_messages m
          WHERE m.actor_id=${user.id} AND m.kind='student' AND m.created_at>NOW()-INTERVAL '1 minute')<10)
      ON CONFLICT(message_id) DO NOTHING RETURNING ticket_id
    ) UPDATE public.central_student_support_tickets t SET updated_at=NOW(),
      status=CASE WHEN ${kind}='student' THEN 'open' ELSE t.status END
      FROM inserted i WHERE t.ticket_id=i.ticket_id RETURNING t.ticket_id`;
  if(rows.length)return {status:201,ok:true};
  const existing=await sql`SELECT message_id FROM public.central_support_messages WHERE message_id=${id}
    AND ticket_id=${ticketId} AND actor_id=${user.id} AND kind=${kind} AND message=${message}`;
  return existing.length?{status:200,ok:true}:{status:409,error:'Atendimento indisponível, fechado ou limite de mensagens atingido.'};
}

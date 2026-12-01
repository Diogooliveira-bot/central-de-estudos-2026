import {ensureOnce} from './db-once.js';
import {communicationEnabled,validCommunicationId} from './communication-events.js';

const stages=['unclassified','interested','negotiation','follow_up','not_interested'];
const plans=['free','premium','unassigned','inactive'];
const activities=['recent','inactive','never'];
const actions=new Set(['admin-crm-list','admin-crm-update','admin-crm-history']);
export const handlesCrmAction=action=>actions.has(action);
async function ddl(sql){
  await sql`CREATE TABLE IF NOT EXISTS public.central_crm_profiles(
    student_id TEXT PRIMARY KEY REFERENCES public.central_users(user_id) ON DELETE CASCADE,
    stage TEXT NOT NULL DEFAULT 'unclassified' CHECK(stage IN ('unclassified','interested','negotiation','follow_up','not_interested')),
    note TEXT NOT NULL DEFAULT '' CHECK(char_length(note)<=1000),
    follow_up_on DATE,
    updated_by TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE TABLE IF NOT EXISTS public.central_crm_changes(
    change_id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
    actor_id TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL,
    stage TEXT NOT NULL CHECK(stage IN ('unclassified','interested','negotiation','follow_up','not_interested')),
    follow_up_on DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
  await sql`CREATE INDEX IF NOT EXISTS central_crm_changes_student_idx ON public.central_crm_changes(student_id,created_at DESC)`;
}
export const ensureCrmTables=sql=>ensureOnce(sql,'communication-crm-v1',()=>ddl(sql));
const ensureTables=ensureCrmTables;

function validDate(value){
  if(value===null||value==='')return null;
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return undefined;
  const dt=new Date(value+'T00:00:00Z');
  return Number.isFinite(dt.getTime())&&dt.toISOString().slice(0,10)===value&&value>='2000-01-01'&&value<='2100-12-31'?value:undefined;
}
export function crmPayload(body){
  const date=validDate(body?.followUpOn);
  if(!validCommunicationId(body?.userId)||!validCommunicationId(body?.changeId)||!stages.includes(body?.stage)||
    typeof body?.note!=='string'||body.note.length>1000||date===undefined)return null;
  return {userId:body.userId,changeId:body.changeId,stage:body.stage,note:body.note.trim(),followUpOn:date};
}
export async function crmAction({action,method,user,sql,body={},query={},env=process.env}){
  if(!handlesCrmAction(action))return {status:404,error:'Ação inválida.'};
  if(user?.role!=='admin')return {status:403,error:'Acesso administrativo necessário.'};
  if(method!==(action==='admin-crm-update'?'POST':'GET'))return {status:405,error:'Método inválido.'};
  if(!communicationEnabled(env)||user.id==='bc-preview-demo-20261109')return {status:503,error:'CRM ainda não habilitado neste ambiente.'};
  await ensureTables(sql);
  if(action==='admin-crm-update'){
    const p=crmPayload(body);
    if(!p)return {status:400,error:'Dados comerciais inválidos.'};
    // A single SQL statement persists the manual profile and audit entry. No plan or contact preference mutation.
    const rows=await sql`WITH change AS (
      INSERT INTO public.central_crm_changes(change_id,student_id,actor_id,stage,follow_up_on)
      SELECT ${p.changeId},u.user_id,${user.id},${p.stage},${p.followUpOn}::date
      FROM public.central_users u WHERE u.user_id=${p.userId} AND u.role='aluno'
      ON CONFLICT(change_id) DO NOTHING RETURNING student_id
    ) INSERT INTO public.central_crm_profiles(student_id,stage,note,follow_up_on,updated_by)
      SELECT student_id,${p.stage},${p.note},${p.followUpOn}::date,${user.id} FROM change
      ON CONFLICT(student_id) DO UPDATE SET stage=EXCLUDED.stage,note=EXCLUDED.note,
        follow_up_on=EXCLUDED.follow_up_on,updated_by=EXCLUDED.updated_by,updated_at=NOW()
      RETURNING student_id`;
    if(rows.length)return {status:200,ok:true};
    return {status:409,error:'Aluno não encontrado ou alteração já registrada. Atualize a ficha.'};
  }
  if(action==='admin-crm-history'){
    if(!validCommunicationId(query.userId))return {status:400,error:'Aluno inválido.'};
    const events=await sql`SELECT c.stage,c.follow_up_on,c.created_at,u.name AS actor_name
      FROM public.central_crm_changes c LEFT JOIN public.central_users u ON u.user_id=c.actor_id
      WHERE c.student_id=${query.userId} ORDER BY c.created_at DESC,c.change_id DESC LIMIT 50`;
    return {status:200,events};
  }
  const plan=plans.includes(query.plan)?query.plan:null;
  const activity=activities.includes(query.activity)?query.activity:null;
  const stage=stages.includes(query.stage)?query.stage:null;
  const consent=['whatsapp','email','any','none'].includes(query.consent)?query.consent:null;
  const due=query.due==='1';
  const search=typeof query.search==='string'?query.search.trim().slice(0,120):'';
  const cursor=validCommunicationId(query.cursor)?query.cursor:null;
  // Latest effective plan follows lib/plan-access.js (including cancelled but still valid paid periods).
  // Indicators are account/entitlement measures, not payment/revenue metrics.
  const rows=await sql`WITH base AS (
    SELECT u.user_id,u.name,u.email,u.active,u.created_at,u.last_login,s.ends_at,
      CASE WHEN NOT u.active THEN 'inactive'
        WHEN s.plan_code='premium' AND s.status IN ('active','cancelled') AND s.ends_at>NOW() THEN 'premium'
        WHEN s.plan_code='premium' AND (s.status IN ('expired','cancelled') OR s.ends_at<=NOW()) THEN 'free'
        WHEN s.plan_code='free' AND s.status='active' AND (s.ends_at IS NULL OR s.ends_at>NOW()) THEN 'free'
        ELSE 'unassigned' END AS plan,
      CASE WHEN u.last_login IS NULL THEN 'never' WHEN u.last_login<NOW()-INTERVAL '7 days' THEN 'inactive' ELSE 'recent' END AS activity,
      EXISTS(SELECT 1 FROM public.central_user_subscriptions h WHERE h.user_id=u.user_id AND h.plan_code='premium'
        AND h.starts_at<=NOW() AND h.ends_at IS NOT NULL) AS had_premium,
      COALESCE(c.marketing_opt_in AND c.whatsapp_ciphertext IS NOT NULL,FALSE) AS whatsapp_opt_in,
      COALESCE(c.email_marketing_opt_in,FALSE) AS email_opt_in,
      COALESCE(p.stage,'unclassified') AS stage,COALESCE(p.note,'') AS note,
      p.follow_up_on, p.updated_at AS crm_updated_at
    FROM public.central_users u
    LEFT JOIN LATERAL (SELECT plan_code,status,ends_at FROM public.central_user_subscriptions
      WHERE user_id=u.user_id AND starts_at<=NOW() ORDER BY starts_at DESC,created_at DESC LIMIT 1) s ON TRUE
    LEFT JOIN public.central_free_signup_contacts c ON c.user_id=u.user_id
    LEFT JOIN public.central_crm_profiles p ON p.student_id=u.user_id
    WHERE u.role='aluno'
  ), filtered AS (
    SELECT * FROM base WHERE (${plan}::text IS NULL OR plan=${plan})
      AND (${activity}::text IS NULL OR activity=${activity})
      AND (${stage}::text IS NULL OR stage=${stage})
      AND (NOT ${due} OR follow_up_on<=(NOW() AT TIME ZONE 'America/Fortaleza')::date)
      AND (${consent}::text IS NULL OR CASE ${consent}::text
        WHEN 'whatsapp' THEN whatsapp_opt_in WHEN 'email' THEN email_opt_in
        WHEN 'any' THEN whatsapp_opt_in OR email_opt_in WHEN 'none' THEN NOT (whatsapp_opt_in OR email_opt_in) ELSE FALSE END)
      AND (strpos(lower(name),lower(${search}))>0 OR strpos(lower(email),lower(${search}))>0 OR ${search}='')
  ), page AS (
    SELECT * FROM filtered WHERE (${cursor}::text IS NULL OR user_id>${cursor})
    ORDER BY user_id LIMIT 51
  )
  SELECT (SELECT jsonb_build_object(
    'total',COUNT(*),'active',COUNT(*) FILTER(WHERE active),
    'premium',COUNT(*) FILTER(WHERE plan='premium'),'free',COUNT(*) FILTER(WHERE plan='free'),
    'inactiveAccess',COUNT(*) FILTER(WHERE NOT active),
    'inactiveLogin',COUNT(*) FILTER(WHERE active AND activity='inactive'),
    'neverLoggedIn',COUNT(*) FILTER(WHERE active AND activity='never'),
    'new30',COUNT(*) FILTER(WHERE created_at>=NOW()-INTERVAL '30 days'),
    'new30Premium',COUNT(*) FILTER(WHERE created_at>=NOW()-INTERVAL '30 days' AND plan='premium'),
    'pastPremium',COUNT(*) FILTER(WHERE active AND plan='free' AND had_premium),
    'contactable',COUNT(*) FILTER(WHERE active AND (whatsapp_opt_in OR email_opt_in)),
    'followUpDue',COUNT(*) FILTER(WHERE follow_up_on<=(NOW() AT TIME ZONE 'America/Fortaleza')::date)
    ) FROM base) AS metrics,
    (SELECT COUNT(*)::int FROM filtered) AS total_filtered,
    COALESCE((SELECT jsonb_agg(to_jsonb(page) ORDER BY user_id) FROM page),'[]'::jsonb) AS students`;
  const data=rows[0],students=data.students.slice(0,50);
  // Optional existing objective/progress tables may not yet exist on a fresh database.
  const tables=await sql`SELECT to_regclass('public.central_user_preferences') IS NOT NULL AS preferences,
    to_regclass('public.central_user_progress_summary') IS NOT NULL AS progress`;
  const ids=students.map(s=>s.user_id);
  if(ids.length&&tables[0]?.preferences){
    const preferences=await sql`SELECT user_id,study_objective_id FROM public.central_user_preferences WHERE user_id=ANY(${ids}::text[])`;
    const map=new Map(preferences.map(p=>[p.user_id,p.study_objective_id]));
    for(const s of students)s.objective=map.get(s.user_id)||null;
  }
  if(ids.length&&tables[0]?.progress){
    const progress=await sql`SELECT user_id,questions,study_seconds FROM public.central_user_progress_summary WHERE user_id=ANY(${ids}::text[])`;
    const map=new Map(progress.map(p=>[p.user_id,p]));
    for(const s of students){const p=map.get(s.user_id);s.questions=p?Number(p.questions):null;s.studySeconds=p?Number(p.study_seconds):null}
  }
  return {status:200,metrics:data.metrics,totalFiltered:data.total_filtered,students,
    nextCursor:data.students.length>50?students.at(-1).user_id:null};
}

import {ensureOnce} from './db-once.js';
import {communicationEnabled,ensureCommunicationTables,noticePayload,validCommunicationId} from './communication-events.js';
import {ensureCrmTables} from './communication-crm.js';

const actions=new Set(['admin-campaign-list','admin-campaign-preview','admin-campaign-send','admin-campaign-cancel','student-campaign-preference','student-campaign-preference-save']);
export const handlesCampaignAction=a=>actions.has(a);
export const campaignsEnabled=(env=process.env)=>communicationEnabled(env)&&env.BC_CAMPAIGNS_ENABLED==='true';
const choices={plan:['all','free','premium','unassigned'],activity:['all','recent','inactive','never'],stage:['all','unclassified','interested','negotiation','follow_up','not_interested']};
const objectiveValid=s=>s==='all'||s==='free-study'||(typeof s==='string'&&s.length<=120&&/^(career|exam)-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s));
export const campaignConsentVersion='internal-campaigns-v1';
export function campaignPayload(body){
 const p=noticePayload(body),title=typeof body.title==='string'?body.title.trim():'',f=body.filters;
 if(p.error||!title||title.length>100||!f||!Object.entries(choices).every(([k,v])=>v.includes(f[k]))||!objectiveValid(f.objective))return null;
 return {title,message:p.message,link:p.link,filters:{plan:f.plan,activity:f.activity,stage:f.stage,objective:f.objective}};
}
async function preferencesDDL(sql){
 await sql`CREATE TABLE IF NOT EXISTS public.central_campaign_preferences(
  student_id TEXT PRIMARY KEY REFERENCES public.central_users(user_id) ON DELETE CASCADE,
  opt_in BOOLEAN NOT NULL DEFAULT FALSE,consent_version TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
}
const ensurePreferences=sql=>ensureOnce(sql,'campaign-preferences-v1',()=>preferencesDDL(sql));
async function ddl(sql){
 // Same base schema as api/objective.js. Its optional columns remain managed by that API.
 await sql`CREATE TABLE IF NOT EXISTS public.central_user_preferences(
  user_id TEXT PRIMARY KEY REFERENCES public.central_users(user_id) ON DELETE CASCADE,
  study_objective_id TEXT,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`;
 await sql`CREATE TABLE IF NOT EXISTS public.central_campaigns(
  campaign_id TEXT PRIMARY KEY,actor_id TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL,
  title TEXT NOT NULL,message TEXT NOT NULL,link TEXT,filters JSONB NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('draft','sent','cancelled')),
  reviewed_count INT NOT NULL DEFAULT 0,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),sent_at TIMESTAMPTZ)`;
 await sql`CREATE TABLE IF NOT EXISTS public.central_campaign_recipients(
  campaign_id TEXT NOT NULL REFERENCES public.central_campaigns(campaign_id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
  PRIMARY KEY(campaign_id,student_id))`;
 await sql`CREATE TABLE IF NOT EXISTS public.central_campaign_deliveries(
  campaign_id TEXT NOT NULL REFERENCES public.central_campaigns(campaign_id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
  event_id TEXT UNIQUE NOT NULL,day_key DATE NOT NULL,created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY(campaign_id,student_id),UNIQUE(student_id,day_key))`;
 await sql`CREATE INDEX IF NOT EXISTS central_campaign_created_idx ON public.central_campaigns(created_at DESC)`;
}
export async function ensureCampaignTables(sql){
 await ensurePreferences(sql);await ensureCommunicationTables(sql);await ensureCrmTables(sql);
 await ensureOnce(sql,'campaigns-v1',()=>ddl(sql));
}

// The reviewed set is persisted, not provided by the browser at send time.
// Eligibility is recomputed inside the delivery statement, intersected with that set.
// No later-eligible account is added. Unique student/day prevents concurrent duplicates.
async function processCampaign(sql,{id,actorId,p,send=false}){
 const {title,message,link,filters:f}=p;
 const rows=await sql`WITH base AS (
  SELECT u.user_id,COALESCE(cp.stage,'unclassified') AS stage,
  CASE WHEN s.plan_code='premium' AND s.status IN ('active','cancelled') AND s.ends_at>NOW() THEN 'premium'
    WHEN s.plan_code='premium' AND (s.status IN ('expired','cancelled') OR s.ends_at<=NOW()) THEN 'free'
    WHEN s.plan_code='free' AND s.status='active' AND (s.ends_at IS NULL OR s.ends_at>NOW()) THEN 'free'
    ELSE 'unassigned' END AS plan,
  CASE WHEN u.last_login IS NULL THEN 'never' WHEN u.last_login<NOW()-INTERVAL '7 days' THEN 'inactive' ELSE 'recent' END AS activity,
  pref.study_objective_id,COALESCE(to_jsonb(pref)->'selected_contest_ids','[]'::jsonb) AS contests,
  (NOW() AT TIME ZONE 'America/Fortaleza')::date AS day_key
  FROM public.central_users u
  JOIN public.central_campaign_preferences consent ON consent.student_id=u.user_id
    AND consent.opt_in=TRUE AND consent.consent_version=${campaignConsentVersion}
  LEFT JOIN public.central_user_preferences pref ON pref.user_id=u.user_id
  LEFT JOIN public.central_crm_profiles cp ON cp.student_id=u.user_id
  LEFT JOIN LATERAL (SELECT plan_code,status,ends_at FROM public.central_user_subscriptions
    WHERE user_id=u.user_id AND starts_at<=NOW() ORDER BY starts_at DESC,created_at DESC LIMIT 1) s ON TRUE
  WHERE u.role='aluno' AND u.active=TRUE AND COALESCE(cp.stage,'unclassified')<>'not_interested'
 ), eligible AS (
  SELECT b.user_id,b.day_key FROM base b
  WHERE (${f.plan}='all' OR b.plan=${f.plan})
   AND (${f.activity}='all' OR b.activity=${f.activity})
   AND (${f.stage}='all' OR b.stage=${f.stage})
   AND (${f.objective}='all' OR b.study_objective_id=${f.objective} OR b.contests ? ${f.objective})
   AND NOT EXISTS(SELECT 1 FROM public.central_campaign_deliveries d WHERE d.student_id=b.user_id AND d.day_key=b.day_key)
   AND (NOT ${send} OR EXISTS(SELECT 1 FROM public.central_campaign_recipients r WHERE r.campaign_id=${id} AND r.student_id=b.user_id))
 ), candidates AS (
  SELECT * FROM eligible ORDER BY user_id LIMIT 101
 ), draft AS (
  INSERT INTO public.central_campaigns(campaign_id,actor_id,title,message,link,filters,status,reviewed_count)
  SELECT ${id},${actorId},${title},${message},${link},${JSON.stringify(f)}::jsonb,'draft',COUNT(*)::int
   FROM candidates HAVING NOT ${send} AND COUNT(*) BETWEEN 1 AND 100
  ON CONFLICT(campaign_id) DO NOTHING RETURNING campaign_id
 ), snapshot AS (
  INSERT INTO public.central_campaign_recipients(campaign_id,student_id)
  SELECT draft.campaign_id,c.user_id FROM draft CROSS JOIN candidates c RETURNING student_id
 ), claimed AS (
  UPDATE public.central_campaigns SET status='sent',sent_at=NOW()
  WHERE ${send} AND campaign_id=${id} AND actor_id=${actorId} AND status='draft' AND created_at>NOW()-INTERVAL '15 minutes'
    AND title=${title} AND message=${message} AND link IS NOT DISTINCT FROM ${link}::text AND filters=${JSON.stringify(f)}::jsonb
  RETURNING campaign_id
 ), locked AS (
  SELECT c.* FROM candidates c JOIN public.central_campaign_preferences pref ON pref.student_id=c.user_id
   JOIN public.central_users u ON u.user_id=c.user_id
   WHERE ${send} AND pref.opt_in=TRUE AND pref.consent_version=${campaignConsentVersion} AND u.active=TRUE AND u.role='aluno'
   ORDER BY c.user_id FOR UPDATE OF pref,u
 ), reserved AS (
  INSERT INTO public.central_campaign_deliveries(campaign_id,student_id,event_id,day_key)
  SELECT claimed.campaign_id,c.user_id,gen_random_uuid()::text,c.day_key FROM claimed CROSS JOIN locked c
  ON CONFLICT DO NOTHING RETURNING student_id,event_id
 ), posted AS (
  INSERT INTO public.central_communication_events(event_id,student_id,actor_id,channel,message,link)
  SELECT event_id,student_id,${actorId},'internal',${message},${link} FROM reserved RETURNING event_id
 )
 SELECT (SELECT COUNT(*)::int FROM eligible) AS eligible,
  (SELECT COUNT(*)::int FROM snapshot) AS reviewed,
  (SELECT COUNT(*)::int FROM claimed) AS claimed,
  (SELECT COUNT(*)::int FROM posted) AS posted`;
 return rows[0];
}
export async function campaignAction({action,method,user,sql,body={},query={},env=process.env}){
 if(!handlesCampaignAction(action))return {status:404,error:'Ação inválida.'};
 const admin=action.startsWith('admin-');
 if(admin?user?.role!=='admin':user?.role!=='aluno')return {status:403,error:'Acesso não permitido.'};
 const read=['admin-campaign-list','student-campaign-preference'].includes(action);
 if(method!==(read?'GET':'POST'))return {status:405,error:'Método inválido.'};
 if(!communicationEnabled(env)||user.id==='bc-preview-demo-20261109')return {status:503,error:'Comunicação indisponível.'};
 if(!admin){
  await ensurePreferences(sql);
  if(read){
   const rows=await sql`SELECT opt_in,consent_version FROM public.central_campaign_preferences WHERE student_id=${user.id}`;
   return {status:200,optIn:rows[0]?.opt_in===true&&rows[0]?.consent_version===campaignConsentVersion,version:campaignConsentVersion};
  }
  if(typeof body.optIn!=='boolean'||(body.optIn&&body.version!==campaignConsentVersion))return {status:400,error:'Confirme a autorização vigente.'};
  await sql`INSERT INTO public.central_campaign_preferences(student_id,opt_in,consent_version)
   VALUES(${user.id},${body.optIn},${campaignConsentVersion}) ON CONFLICT(student_id) DO UPDATE
   SET opt_in=EXCLUDED.opt_in,consent_version=EXCLUDED.consent_version,updated_at=NOW()`;
  return {status:200,ok:true,optIn:body.optIn};
 }
 await ensureCampaignTables(sql);
 if(action==='admin-campaign-list'){
  const campaigns=await sql`SELECT c.campaign_id,c.title,c.status,c.reviewed_count,c.created_at,c.sent_at,
   c.created_at>NOW()-INTERVAL '15 minutes' AS valid_preview,
   COUNT(d.event_id)::int AS posted,COUNT(e.read_at)::int AS read_count
   FROM public.central_campaigns c LEFT JOIN public.central_campaign_deliveries d ON d.campaign_id=c.campaign_id
   LEFT JOIN public.central_communication_events e ON e.event_id=d.event_id
   GROUP BY c.campaign_id ORDER BY c.created_at DESC LIMIT 50`;
  const objectives=await sql`SELECT DISTINCT id FROM (
   SELECT study_objective_id AS id FROM public.central_user_preferences
   UNION SELECT jsonb_array_elements_text(CASE WHEN jsonb_typeof(to_jsonb(p)->'selected_contest_ids')='array'
   THEN to_jsonb(p)->'selected_contest_ids' ELSE '[]'::jsonb END) FROM public.central_user_preferences p
   ) q WHERE id IS NOT NULL ORDER BY id LIMIT 200`;
  return {status:200,campaigns,objectives:objectives.map(r=>r.id).filter(objectiveValid),executionEnabled:campaignsEnabled(env)};
 }
 if(!validCommunicationId(body.campaignId))return {status:400,error:'Campanha inválida.'};
 if(action==='admin-campaign-preview'){
  const p=campaignPayload(body);
  if(!p)return {status:400,error:'Revise título, mensagem, link e filtros.'};
  // Delete obsolete audience snapshots (not delivery or read records).
  // A live draft retains its reviewed audience until expiry or terminal status.
  await sql`DELETE FROM public.central_campaign_recipients r USING public.central_campaigns c
   WHERE r.campaign_id=c.campaign_id AND (c.status IN ('sent','cancelled') OR c.created_at<=NOW()-INTERVAL '15 minutes')`;
  const r=await processCampaign(sql,{id:body.campaignId,actorId:user.id,p});
  if(r.eligible>100)return {status:409,error:'Mais de 100 destinatários. Refine os filtros.',eligible:r.eligible};
  if(!r.reviewed)return {status:409,error:'Sem destinatários autorizados ou prévia já criada.',eligible:r.eligible};
  return {status:201,campaignId:body.campaignId,reviewed:r.reviewed,preview:p};
 }
 if(action==='admin-campaign-cancel'){
  const r=await sql`UPDATE public.central_campaigns SET status='cancelled' WHERE campaign_id=${body.campaignId}
   AND actor_id=${user.id} AND status='draft' RETURNING campaign_id`;
  return r.length?{status:200,ok:true}:{status:409,error:'Prévia indisponível.'};
 }
 if(!campaignsEnabled(env))return {status:503,error:'Execução de campanhas desativada.'};
 if(body.confirm!==true)return {status:400,error:'Confirme a publicação interna.'};
 const [c]=await sql`SELECT title,message,link,filters,reviewed_count FROM public.central_campaigns
   WHERE campaign_id=${body.campaignId} AND actor_id=${user.id} AND status='draft' AND created_at>NOW()-INTERVAL '15 minutes'`;
 if(!c)return {status:409,error:'Prévia expirada ou já utilizada.'};
 const p=campaignPayload(c);
 if(!p)return {status:409,error:'Prévia inválida.'};
 const result=await processCampaign(sql,{id:body.campaignId,actorId:user.id,p,send:true});
 return result.claimed?{status:200,posted:result.posted,reviewed:c.reviewed_count,skipped:c.reviewed_count-result.posted}:{status:409,error:'Prévia não disponível.'};
}

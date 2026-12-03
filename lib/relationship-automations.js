import {ensureOnce} from './db-once.js';
import {communicationEnabled,ensureCommunicationTables,noticePayload} from './communication-events.js';

export const rules=Object.freeze([
 {id:'welcome',title:'Novo cadastro confirmado',message:'Bem-vindo à Base Completa! Explore a Central, escolha seu objetivo e organize seus primeiros estudos.',priority:1},
 {id:'premium_welcome',title:'Novo período Premium',message:'Seu acesso Premium está disponível. Confira os recursos e materiais na Central.',priority:2},
 {id:'not_started',title:'Sem primeiro login após 24 horas',message:'Ainda não registramos seu primeiro acesso à Central. Entre na sua conta para conhecer os materiais e organizar seus estudos.',priority:3},
 {id:'inactive_3',title:'Entre 3 e 7 dias sem login',message:'Que tal retomar sua rotina de estudos? Você pode continuar na Central de onde parou.',priority:5},
 {id:'inactive_7',title:'Entre 7 e 14 dias sem login',message:'Sua Central de Estudos está disponível. Retome os conteúdos no seu ritmo, quando puder.',priority:4},
 {id:'expiry_7',title:'Premium próximo do vencimento',message:'Seu período Premium está próximo do vencimento. Consulte as informações do seu plano na Central. A renovação não é automática.',priority:0}
]);
const actions=new Set(['admin-automation-list','admin-automation-save','admin-automation-preview','admin-automation-run']);
export const handlesAutomationAction=action=>actions.has(action);
export function automationEnabled(env=process.env){return communicationEnabled(env)&&env.BC_RELATIONSHIP_AUTOMATIONS_ENABLED==='true'}
async function ddl(sql){
 await sql`CREATE TABLE IF NOT EXISTS public.central_automation_rules(
   rule_id TEXT PRIMARY KEY,enabled BOOLEAN NOT NULL DEFAULT FALSE,
   message TEXT NOT NULL CHECK(char_length(message) BETWEEN 1 AND 1500),link TEXT,
   enabled_at TIMESTAMPTZ,updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   updated_by TEXT REFERENCES public.central_users(user_id) ON DELETE SET NULL
 )`;
 await sql`CREATE TABLE IF NOT EXISTS public.central_automation_deliveries(
   rule_id TEXT NOT NULL,student_id TEXT NOT NULL REFERENCES public.central_users(user_id) ON DELETE CASCADE,
   occurrence TEXT NOT NULL,day_key DATE NOT NULL,event_id TEXT UNIQUE NOT NULL,
   created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
   PRIMARY KEY(rule_id,student_id,occurrence),UNIQUE(student_id,day_key)
 )`;
 await sql`CREATE INDEX IF NOT EXISTS central_automation_delivery_created_idx ON public.central_automation_deliveries(created_at DESC)`;
}
export const ensureAutomationTables=async sql=>{
 await ensureCommunicationTables(sql);
 await ensureOnce(sql,'relationship-automations-v1',()=>ddl(sql));
};
export async function automationList(sql){
 await ensureAutomationTables(sql);
 const stored=await sql`SELECT rule_id,enabled,message,link,enabled_at,updated_at FROM public.central_automation_rules`;
 const map=new Map(stored.map(r=>[r.rule_id,r]));
 const counts=await sql`SELECT rule_id,COUNT(*)::int AS total,MAX(created_at) AS last_run FROM public.central_automation_deliveries GROUP BY rule_id`;
 const countMap=new Map(counts.map(r=>[r.rule_id,r]));
 const [due]=await sql`SELECT to_regclass('public.central_crm_profiles') IS NOT NULL AS has_crm`;
 let followUps=0;
 if(due?.has_crm){
  const [row]=await sql`SELECT COUNT(*)::int AS count FROM public.central_crm_profiles p JOIN public.central_users u ON u.user_id=p.student_id
   WHERE u.role='aluno' AND p.follow_up_on<=(NOW() AT TIME ZONE 'America/Fortaleza')::date`;
  followUps=row.count;
 }
 return {rules:rules.map(r=>({...r,enabled:false,link:'https://app.basecompleta.com.br/',...map.get(r.id),total:countMap.get(r.id)?.total||0,lastRun:countMap.get(r.id)?.last_run||null})),followUps};
}
export async function saveAutomation(sql,user,body){
 const rule=rules.find(r=>r.id===body.ruleId),p=noticePayload(body);
 if(!rule||typeof body.enabled!=='boolean'||p.error)return {status:400,error:p.error||'Regra inválida.'};
 await ensureAutomationTables(sql);
 await sql`INSERT INTO public.central_automation_rules(rule_id,enabled,message,link,enabled_at,updated_by)
 VALUES(${rule.id},${body.enabled},${p.message},${p.link},CASE WHEN ${body.enabled} THEN NOW() ELSE NULL END,${user.id})
 ON CONFLICT(rule_id) DO UPDATE SET enabled=EXCLUDED.enabled,message=EXCLUDED.message,link=EXCLUDED.link,
 enabled_at=CASE WHEN EXCLUDED.enabled AND central_automation_rules.enabled THEN central_automation_rules.enabled_at
 WHEN EXCLUDED.enabled THEN NOW() ELSE NULL END,updated_at=NOW(),updated_by=EXCLUDED.updated_by`;
 return {status:200,ok:true};
}

// Candidates are evaluated inside one statement from live account and plan data.
// One notice per student per Fortaleza calendar day, one per rule/occurrence.
// A batch cap bounds database work and notification volume. No email/WhatsApp transport.
export async function evaluateAutomations(sql,{execute=false,actorId=null}={}){
 await ensureAutomationTables(sql);
 const result=await sql`WITH base AS (
  SELECT u.user_id,u.created_at,u.last_login,s.subscription_id,s.plan_code,s.status,s.starts_at,s.ends_at,
   (NOW() AT TIME ZONE 'America/Fortaleza')::date AS day_key,
   EXISTS(SELECT 1 FROM public.central_user_plan_audit a WHERE a.user_id=u.user_id AND a.action='public_signup') AS confirmed
  FROM public.central_users u
  LEFT JOIN LATERAL (SELECT subscription_id,plan_code,status,starts_at,ends_at FROM public.central_user_subscriptions
    WHERE user_id=u.user_id AND starts_at<=NOW() ORDER BY starts_at DESC,created_at DESC LIMIT 1) s ON TRUE
  WHERE u.role='aluno' AND u.active=TRUE
 ), matches AS (
  SELECT b.user_id,b.day_key,r.rule_id,r.message,r.link,
    CASE r.rule_id WHEN 'welcome' THEN 'signup' WHEN 'not_started' THEN 'first-login'
     WHEN 'premium_welcome' THEN b.subscription_id||':'||b.starts_at::text
     WHEN 'expiry_7' THEN b.subscription_id||':'||b.ends_at::text
     ELSE b.last_login::text END AS occurrence,
    CASE r.rule_id WHEN 'expiry_7' THEN 0 WHEN 'welcome' THEN 1 WHEN 'premium_welcome' THEN 2
     WHEN 'not_started' THEN 3 WHEN 'inactive_7' THEN 4 ELSE 5 END AS priority
  FROM base b CROSS JOIN public.central_automation_rules r
  WHERE r.enabled AND r.enabled_at IS NOT NULL AND
   CASE r.rule_id
    WHEN 'welcome' THEN b.confirmed AND b.created_at>=r.enabled_at AND b.created_at>NOW()-INTERVAL '48 hours'
    WHEN 'not_started' THEN b.last_login IS NULL AND b.created_at<=NOW()-INTERVAL '24 hours' AND b.created_at>NOW()-INTERVAL '72 hours'
      AND b.created_at+INTERVAL '24 hours'>=r.enabled_at
    WHEN 'inactive_3' THEN b.last_login<=NOW()-INTERVAL '3 days' AND b.last_login>NOW()-INTERVAL '7 days'
      AND b.last_login+INTERVAL '3 days'>=r.enabled_at
    WHEN 'inactive_7' THEN b.last_login<=NOW()-INTERVAL '7 days' AND b.last_login>NOW()-INTERVAL '14 days'
      AND b.last_login+INTERVAL '7 days'>=r.enabled_at
    WHEN 'premium_welcome' THEN b.plan_code='premium' AND b.status IN ('active','cancelled') AND b.ends_at>NOW()
      AND b.starts_at>=r.enabled_at AND b.starts_at>NOW()-INTERVAL '48 hours'
    WHEN 'expiry_7' THEN b.plan_code='premium' AND b.status IN ('active','cancelled') AND b.ends_at>NOW()
      AND (b.ends_at AT TIME ZONE 'America/Fortaleza')::date BETWEEN b.day_key AND b.day_key+7
    ELSE FALSE END
 ), eligible AS (
  SELECT m.*,ROW_NUMBER() OVER(PARTITION BY m.user_id ORDER BY m.priority,m.rule_id) AS rank
  FROM matches m WHERE m.occurrence IS NOT NULL
   AND NOT EXISTS(SELECT 1 FROM public.central_automation_deliveries d WHERE d.student_id=m.user_id AND
    ((d.rule_id=m.rule_id AND d.occurrence=m.occurrence) OR d.day_key=m.day_key))
 ), candidates AS (
  SELECT * FROM eligible WHERE rank=1 ORDER BY priority,user_id LIMIT 100
 ), reserved AS (
  INSERT INTO public.central_automation_deliveries(rule_id,student_id,occurrence,day_key,event_id)
   SELECT rule_id,user_id,occurrence,day_key,gen_random_uuid()::text FROM candidates WHERE ${execute}
   ON CONFLICT DO NOTHING RETURNING rule_id,student_id,occurrence,event_id
 ), posted AS (
  INSERT INTO public.central_communication_events(event_id,student_id,actor_id,channel,message,link)
   SELECT r.event_id,r.student_id,${actorId},'internal',c.message,c.link
   FROM reserved r JOIN candidates c ON c.user_id=r.student_id AND c.rule_id=r.rule_id AND c.occurrence=r.occurrence
   RETURNING event_id
 )
 SELECT (SELECT COUNT(*)::int FROM eligible WHERE rank=1) AS eligible,
  (SELECT COUNT(*)::int FROM candidates) AS selected,
  (SELECT COUNT(*)::int FROM posted) AS posted,
  COALESCE((SELECT jsonb_object_agg(rule_id,n) FROM (SELECT rule_id,COUNT(*)::int n FROM candidates GROUP BY rule_id) q),'{}'::jsonb) AS by_rule`;
 return result[0];
}

export async function automationAction({action,method,user,sql,body={},env=process.env}){
 if(!handlesAutomationAction(action))return {status:404,error:'Ação inválida.'};
 if(user?.role!=='admin')return {status:403,error:'Acesso administrativo necessário.'};
 if(method!==(action==='admin-automation-list'?'GET':'POST'))return {status:405,error:'Método inválido.'};
 if(!communicationEnabled(env)||user.id==='bc-preview-demo-20261109')return {status:503,error:'Comunicação ainda não habilitada.'};
 if(action==='admin-automation-list')return {status:200,...await automationList(sql),executionEnabled:automationEnabled(env)};
 if(action==='admin-automation-save')return saveAutomation(sql,user,body);
 if(action==='admin-automation-run'){
  if(!automationEnabled(env))return {status:503,error:'Execução automática desativada neste ambiente.'};
  if(body.confirm!==true)return {status:400,error:'Confirme a execução.'};
 }
 return {status:200,...await evaluateAutomations(sql,{execute:action==='admin-automation-run',actorId:user.id})};
}

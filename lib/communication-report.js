import {communicationEnabled} from './communication-events.js';
const periods=new Set(['7','30','90']);
export async function communicationReport({sql,user,method,query={},env=process.env}){
 if(user?.role!=='admin')return {status:403,error:'Acesso administrativo necessário.'};
 if(method!=='GET')return {status:405,error:'Método inválido.'};
 if(!communicationEnabled(env)||user.id==='bc-preview-demo-20261109')return {status:503,error:'Relatórios ainda não habilitados.'};
 const period=String(query.days??'30');
 if(!periods.has(period))return {status:400,error:'Período inválido.'};
 const days=Number(period);
 // Read-only reporting: no table creation, no queue synchronization, no message bodies or contact details.
 const [range]=await sql`SELECT ((NOW() AT TIME ZONE 'America/Fortaleza')::date-${days-1}::int)::text AS start_day,
 (NOW() AT TIME ZONE 'America/Fortaleza')::date::text AS end_day,
 (((NOW() AT TIME ZONE 'America/Fortaleza')::date-${days-1}::int)::timestamp AT TIME ZONE 'America/Fortaleza') AS since,
 (((NOW() AT TIME ZONE 'America/Fortaleza')::date+1)::timestamp AT TIME ZONE 'America/Fortaleza') AS until`;
 const {since,until}=range;
 const [sources]=await sql`SELECT
  to_regclass('public.central_user_subscriptions') IS NOT NULL AS plans,
  to_regclass('public.central_communication_events') IS NOT NULL AS notices,
  to_regclass('public.central_campaigns') IS NOT NULL AND to_regclass('public.central_campaign_deliveries') IS NOT NULL AS campaigns,
  to_regclass('public.central_automation_deliveries') IS NOT NULL AS automations,
  to_regclass('public.central_student_support_tickets') IS NOT NULL AS support,
  to_regclass('public.central_support_messages') IS NOT NULL AS replies,
  to_regclass('public.central_crm_profiles') IS NOT NULL AS crm,
  to_regclass('public.central_leo_outbox') IS NOT NULL AS leo,
  to_regclass('public.central_leo_service') IS NOT NULL AS leo_service`;
 const [accounts]=await sql`SELECT COUNT(*)::int AS total,
 COUNT(*) FILTER(WHERE active)::int AS active,
 COUNT(*) FILTER(WHERE created_at>=${since}::timestamptz AND created_at<${until}::timestamptz)::int AS new_accounts,
 COUNT(*) FILTER(WHERE active AND last_login>=${since}::timestamptz AND last_login<${until}::timestamptz)::int AS recent_login,
 COUNT(*) FILTER(WHERE active AND last_login IS NULL)::int AS no_login,
 COUNT(*) FILTER(WHERE active AND last_login<NOW()-INTERVAL '7 days')::int AS inactive_login
 FROM public.central_users WHERE role='aluno'`;
 const growth=await sql`WITH calendar AS (
 SELECT (${range.start_day}::date+i)::date AS day FROM generate_series(0,${days-1}::int) AS series(i)
 ), counts AS (
 SELECT (created_at AT TIME ZONE 'America/Fortaleza')::date AS day,COUNT(*)::int AS n
 FROM public.central_users WHERE role='aluno' AND created_at>=${since}::timestamptz AND created_at<${until}::timestamptz GROUP BY 1
 ) SELECT calendar.day::text AS day,COALESCE(counts.n,0) AS count FROM calendar LEFT JOIN counts USING(day) ORDER BY calendar.day`;
 let plans=null,notices=null,campaigns=null,automations=null,support=null,crm=null,leo=null;
 if(sources.plans){
  const [p]=await sql`WITH effective AS (
   SELECT CASE WHEN s.plan_code='premium' AND s.status IN ('active','cancelled') AND s.ends_at>NOW() THEN 'premium'
    WHEN s.plan_code='premium' AND (s.status IN ('expired','cancelled') OR s.ends_at<=NOW()) THEN 'free'
    WHEN s.plan_code='free' AND s.status='active' AND (s.ends_at IS NULL OR s.ends_at>NOW()) THEN 'free'
    ELSE 'unassigned' END AS plan,u.created_at
   FROM public.central_users u LEFT JOIN LATERAL (
    SELECT plan_code,status,ends_at FROM public.central_user_subscriptions WHERE user_id=u.user_id AND starts_at<=NOW()
    ORDER BY starts_at DESC,created_at DESC LIMIT 1) s ON TRUE WHERE u.role='aluno' AND u.active
  ) SELECT COUNT(*) FILTER(WHERE plan='premium')::int AS premium,
   COUNT(*) FILTER(WHERE plan='free')::int AS free,COUNT(*) FILTER(WHERE plan='unassigned')::int AS unassigned,
   COUNT(*) FILTER(WHERE plan='premium' AND created_at>=${since}::timestamptz AND created_at<${until}::timestamptz)::int AS new_premium
   FROM effective`;
  plans=p;
 }
 if(sources.notices){
  const [n]=await sql`SELECT COUNT(*) FILTER(WHERE channel='internal')::int AS registered,
   COUNT(*) FILTER(WHERE channel='internal' AND read_at IS NOT NULL)::int AS marked_read,
   COUNT(*) FILTER(WHERE channel='whatsapp')::int AS whatsapp_prepared,
   COUNT(DISTINCT student_id) FILTER(WHERE channel='internal')::int AS recipients
   FROM public.central_communication_events WHERE created_at>=${since}::timestamptz AND created_at<${until}::timestamptz`;
  notices=n;
 }
 if(sources.campaigns){
  const [c]=await sql`SELECT COUNT(*) FILTER(WHERE status='sent')::int AS published,
   COUNT(*) FILTER(WHERE status='draft')::int AS drafts,COUNT(*) FILTER(WHERE status='cancelled')::int AS cancelled
   FROM public.central_campaigns WHERE created_at>=${since}::timestamptz AND created_at<${until}::timestamptz`;
  let totals=null,items=[];
  if(sources.notices){
   const [t]=await sql`SELECT COUNT(*)::int AS registered,COUNT(e.read_at)::int AS marked_read
    FROM public.central_campaign_deliveries d LEFT JOIN public.central_communication_events e ON e.event_id=d.event_id
    WHERE d.created_at>=${since}::timestamptz AND d.created_at<${until}::timestamptz`;
   totals=t;
   items=await sql`SELECT c.title,c.sent_at,COUNT(d.event_id)::int AS registered,COUNT(e.read_at)::int AS marked_read
    FROM public.central_campaigns c JOIN public.central_campaign_deliveries d ON d.campaign_id=c.campaign_id
    LEFT JOIN public.central_communication_events e ON e.event_id=d.event_id
    WHERE d.created_at>=${since}::timestamptz AND d.created_at<${until}::timestamptz
    GROUP BY c.campaign_id ORDER BY COUNT(e.read_at) DESC,c.sent_at DESC LIMIT 10`;
  }
  campaigns={...c,totals,items};
 }
 if(sources.automations){
  const byRule=await sql`SELECT rule_id,COUNT(*)::int AS registered FROM public.central_automation_deliveries
   WHERE created_at>=${since}::timestamptz AND created_at<${until}::timestamptz GROUP BY rule_id ORDER BY rule_id`;
  // A subsequent login is an association, not a causal attribution. Distinct students, not messages.
  const [r]=await sql`SELECT COUNT(DISTINCT d.student_id)::int AS inactivity_recipients,
   COUNT(DISTINCT d.student_id) FILTER(WHERE u.last_login>d.created_at)::int AS later_login
   FROM public.central_automation_deliveries d JOIN public.central_users u ON u.user_id=d.student_id
   WHERE d.rule_id IN ('inactive_3','inactive_7') AND d.created_at>=${since}::timestamptz AND d.created_at<${until}::timestamptz`;
  automations={byRule,...r};
 }
 if(sources.support){
  const [s]=await sql`SELECT COUNT(*)::int AS total,
   COUNT(*) FILTER(WHERE status='open')::int AS open,
   COUNT(*) FILTER(WHERE status='closed')::int AS closed,
   COUNT(*) FILTER(WHERE created_at>=${since}::timestamptz AND created_at<${until}::timestamptz)::int AS opened_period
   FROM public.central_student_support_tickets`;
  support={...s,replies:null,avg_first_reply_minutes:null};
  if(sources.replies){
   const [r]=await sql`SELECT COUNT(*)::int AS replies FROM public.central_support_messages WHERE kind='admin' AND created_at>=${since}::timestamptz AND created_at<${until}::timestamptz`;
   const [first]=await sql`SELECT ROUND(AVG(EXTRACT(EPOCH FROM (m.first_at-t.created_at))/60))::int AS avg_first_reply_minutes
    FROM public.central_student_support_tickets t JOIN LATERAL (
     SELECT MIN(created_at) AS first_at FROM public.central_support_messages WHERE ticket_id=t.ticket_id AND kind='admin' AND created_at>=t.created_at
    ) m ON m.first_at IS NOT NULL
    WHERE t.created_at>=${since}::timestamptz AND t.created_at<${until}::timestamptz`;
   support={...support,...r,...first};
  }
 }
 if(sources.crm){
  const stages=await sql`SELECT COALESCE(p.stage,'unclassified') AS stage,COUNT(*)::int AS count
   FROM public.central_users u LEFT JOIN public.central_crm_profiles p ON p.student_id=u.user_id
   WHERE u.role='aluno' AND u.active GROUP BY 1 ORDER BY 1`;
  const [due]=await sql`SELECT COUNT(*)::int AS due FROM public.central_crm_profiles p JOIN public.central_users u ON u.user_id=p.student_id
   WHERE u.active AND u.role='aluno' AND p.follow_up_on<=(NOW() AT TIME ZONE 'America/Fortaleza')::date`;
  crm={stages,...due};
 }
 if(sources.leo){
  const counts=await sql`SELECT status,COUNT(*)::int AS count FROM public.central_leo_outbox
   WHERE created_at>=${since}::timestamptz AND created_at<${until}::timestamptz GROUP BY status ORDER BY status`;
  let service=null;
  if(sources.leo_service){
   const [s]=await sql`SELECT last_seen,transport_ready,COALESCE(last_seen>NOW()-INTERVAL '90 seconds',FALSE) AS online
    FROM public.central_leo_service WHERE service_id='leo-local-v1'`;
   service=s||null;
  }
  leo={counts,service};
 }
 return {status:200,range:{days,start:range.start_day,end:range.end_day,zone:'America/Fortaleza'},accounts,growth,plans,notices,campaigns,automations,support,crm,leo};
}

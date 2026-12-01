import {database,safeSecretEqual} from './auth.js';
import {automationEnabled,evaluateAutomations} from './relationship-automations.js';
function send(res,status,body){
 res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(body));
}
export function createRelationshipCron({env=process.env,sqlProvider=database,evaluate=evaluateAutomations}={}){
 return async function handler(req,res){
  if(req.method!=='GET')return send(res,405,{error:'Método inválido'});
  const secret=String(env.CRON_SECRET||'');
  if(secret.length<32||!safeSecretEqual(String(req.headers?.authorization||''),'Bearer '+secret))return send(res,401,{error:'Não autorizado'});
  if(env.VERCEL_ENV!=='production'||env.BC_RELATIONSHIP_CRON_ENABLED!=='true'||!automationEnabled(env))
   return send(res,503,{error:'Agendamento desativado'});
  try{return send(res,200,{ok:true,...await evaluate(sqlProvider(),{execute:true,actorId:null})})}
  catch(e){console.warn('relationship cron failed',String(e?.code||e?.name||'UNKNOWN').slice(0,24));return send(res,503,{error:'Execução indisponível'})}
 };
}
export default createRelationshipCron();

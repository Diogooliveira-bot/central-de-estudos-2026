import {database,readJsonBody} from './auth.js';
import {verifyLeoRequest} from './leo-bridge-auth.js';
import {leoConfig,reserveLeoRequest,leoAction} from './leo-outbox.js';
function send(res,status,body){
  res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.end(JSON.stringify(body));
}
export function createLeoBridgeHandler({env=process.env,sqlProvider=database,readBody=readJsonBody}={}){
  return async function handler(req,res){
    const cfg=leoConfig(env);
    if(!cfg)return send(res,404,{error:'Serviço indisponível'});
    if(req.method!=='POST')return send(res,405,{error:'Método inválido'});
    try{
      const declared=Number(req.headers?.['content-length']||0);
      if(declared>24000)return send(res,413,{error:'Corpo acima do limite'});
      const envelope=await readBody(req);
      if(!envelope||typeof envelope!=='object'||Array.isArray(envelope)||
         Object.keys(envelope).sort().join(',')!=='nonce,rawBody,scope,signature,timestamp')return send(res,400,{error:'Envelope inválido'});
      const {scope,rawBody,timestamp,nonce,signature}=envelope;
      if(!verifyLeoRequest({scope,rawBody,timestamp,nonce,signature,env}))return send(res,401,{error:'Credencial inválida'});
      let body;
      try{body=JSON.parse(rawBody)}catch{return send(res,400,{error:'Corpo inválido'})}
      if(!body||typeof body!=='object'||Array.isArray(body))return send(res,400,{error:'Corpo inválido'});
      const sql=sqlProvider();
      if(!await reserveLeoRequest(sql,nonce))return send(res,429,{error:'Requisição repetida ou limite atingido'});
      const result=await leoAction({sql,scope,body,cfg});
      const {status,...response}=result;return send(res,status,response);
    }catch(error){
      if(error?.statusCode===413)return send(res,413,{error:'Corpo acima do limite'});
      console.warn('leo bridge unavailable',String(error?.code||error?.name||'ERROR').slice(0,24));
      return send(res,503,{error:'Serviço indisponível'});
    }
  };
}
export default createLeoBridgeHandler();

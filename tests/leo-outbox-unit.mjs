import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {PGlite} from '@electric-sql/pglite';
import {leoConfig,ensureLeoTables,reserveLeoRequest,leoAction,leoDashboard} from '../lib/leo-outbox.js';
import {createLeoBridgeHandler} from '../lib/leo-bridge-handler.js';
import {createLeoBridgeClient} from '../tools/leo-bridge-client.mjs';
const previewDbUrl=(host,database='bc_communication_test')=>{
 const url=new URL('postgresql://ep-pr426-isolated.neon.tech');
 url.username='synthetic';url.password='x';url.hostname=host;url.pathname='/'+database;
 return url.toString();
};
const env={VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'codex/central-comunicacao-alunos',
 BC_COMMUNICATION_PREVIEW_ISOLATED:'YES',BC_PREVIEW_NEON_GUARD:'YES',
 BC_PREVIEW_NEON_EXPECTED_HOST:'ep-pr426-isolated.neon.tech',BC_PREVIEW_NEON_EXPECTED_DATABASE:'bc_communication_test',
 DATABASE_URL:previewDbUrl('ep-pr426-isolated.neon.tech'),
 BC_LEO_BRIDGE_ENABLED:'true',BC_LEO_SIGNUP_ALERT_ENABLED:'true',BC_LEO_BRIDGE_HMAC_KEY:'ab'.repeat(32),
 BC_LEO_ADMIN_NUMBER:'5585999999999',BC_LEO_ALERTS_FROM:'2020-01-01T00:00:00Z',BC_LEO_REAL_SEND_APPROVED:'NO'};
const cfg=leoConfig(env),db=new PGlite();
await db.exec("CREATE TABLE public.central_users(user_id TEXT PRIMARY KEY,role TEXT,active BOOLEAN,created_at TIMESTAMPTZ DEFAULT NOW()); CREATE TABLE public.central_user_plan_audit(user_id TEXT,action TEXT)");
function sql(strings,...values){return db.query(strings.reduce((acc,part,i)=>acc+'$'+i+part),values).then(r=>r.rows)}
async function signup(action='public_signup',active=true){
 const id=crypto.randomUUID();
 await db.query("INSERT INTO public.central_users(user_id,role,active) VALUES($1,'aluno',$2)",[id,active]);
 await db.query('INSERT INTO public.central_user_plan_audit VALUES($1,$2)',[id,action]);return id;
}
const action=(scope,body={})=>leoAction({sql,scope,body,cfg});
test('disabled by default, mutually exclusive alert paths and preview never sends',()=>{
 assert.equal(leoConfig({}),null);assert.equal(cfg.dryRun,true);
 assert.equal(leoConfig({...env,BC_WHATSAPP_SIGNUP_ALERT_ENABLED:'true'}),null);
 assert.equal(leoConfig({...env,BC_COMMUNICATION_PREVIEW_ISOLATED:'NO'}),null);
 assert.equal(leoConfig({...env,VERCEL_ENV:'production',BC_LEO_REAL_SEND_APPROVED:'NO'}),null);
});
test('persistent nonce rejection and signature verified before database access',async()=>{
 await ensureLeoTables(sql);
 const nonce=crypto.randomUUID();
 assert.equal(await reserveLeoRequest(sql,nonce),true);
 assert.equal(await reserveLeoRequest(sql,nonce),false);
 let accesses=0;
 const handler=createLeoBridgeHandler({env,sqlProvider:()=>{accesses++;return sql},readBody:async r=>r.body});
 const rawBody='{"transportReady":false}',timestamp=String(Date.now()),scope='leo:heartbeat',id=crypto.randomUUID();
 const digest=crypto.createHash('sha256').update(rawBody).digest('hex');
 const signature=crypto.createHmac('sha256',Buffer.from(env.BC_LEO_BRIDGE_HMAC_KEY,'hex')).update(['BC-LEO-V1',scope,timestamp,id,digest].join('\n')).digest('hex');
 const body={scope,rawBody,timestamp,nonce:id,signature};
 async function call(b){const res={setHeader(){},end(x){this.data=JSON.parse(x)}};await handler({method:'POST',headers:{},body:b},res);return res}
 assert.equal((await call({...body,signature:'00'.repeat(32)})).statusCode,401);
 assert.equal(accesses,0);
 assert.equal((await call(body)).statusCode,200);
 assert.equal((await call(body)).statusCode,429);
});
test('only confirmed active signup enters queue, leases cannot begin twice, dry run has no destination',async()=>{
 const student=await signup();await signup('manual');await signup('public_signup',false);
 const claim=await action('leo:outbox:claim');
 assert.equal(claim.job.eventId,'signup:'+student);
 assert.equal((await action('leo:outbox:claim')).job,null);
 const begin=await action('leo:outbox:begin',claim.job);
 assert.equal(begin.status,200);assert.equal(begin.dryRun,true);assert.equal(begin.to,undefined);
 assert.equal((await action('leo:outbox:begin',claim.job)).status,409);
 assert.equal((await action('leo:outbox:ack',{...claim.job,result:'sent'})).status,400);
 assert.equal((await action('leo:outbox:ack',{...claim.job,result:'simulated'})).status,200);
 assert.equal((await action('leo:outbox:ack',{...claim.job,result:'simulated'})).status,200);
 assert.equal((await action('leo:outbox:claim')).job,null);
});
test('expired started send becomes unknown and is never requeued',async()=>{
 const student=await signup();const claim=await action('leo:outbox:claim');
 assert.equal(claim.job.eventId,'signup:'+student);
 await action('leo:outbox:begin',claim.job);
 await db.query("UPDATE public.central_leo_outbox SET lease_until=NOW()-INTERVAL '1 second' WHERE event_id=$1",[claim.job.eventId]);
 assert.equal((await action('leo:outbox:claim')).job,null);
 const rows=await db.query('SELECT status FROM public.central_leo_outbox WHERE event_id=$1',[claim.job.eventId]);
 assert.equal(rows.rows[0].status,'unknown');
 assert.equal((await action('leo:outbox:begin',claim.job)).status,409);
});
test('lease before begin retries with bounded attempts and dashboard shows connection',async()=>{
 const student=await signup();const claim=await action('leo:outbox:claim');
 assert.equal(claim.job.eventId,'signup:'+student);
 assert.equal((await action('leo:outbox:ack',{...claim.job,result:'not_started'})).status,200);
 await db.query("UPDATE public.central_leo_outbox SET available_at=NOW()-INTERVAL '1 second' WHERE event_id=$1",[claim.job.eventId]);
 const again=await action('leo:outbox:claim');
 assert.equal(again.job.eventId,claim.job.eventId);assert.notEqual(again.job.leaseId,claim.job.leaseId);
 assert.equal((await action('leo:outbox:begin',claim.job)).status,409);
 const dashboard=await leoDashboard(sql,cfg);
 assert.equal(dashboard.service.online,true);assert.equal(dashboard.dryRun,true);
});
test('reference client simulates without transport and never retries transport after uncertain ACK',async()=>{
 let calls=[],sent=0;
 const job={eventId:'signup:'+crypto.randomUUID(),leaseId:crypto.randomUUID()};
 const fetcher=async(_url,opt)=>{
  const e=JSON.parse(opt.body);calls.push(e.scope);
  const data=e.scope==='leo:heartbeat'?{dryRun:true}:e.scope==='leo:outbox:claim'?{job,dryRun:true}:e.scope==='leo:outbox:begin'?{ok:true,dryRun:true}:{ok:true};
  return {ok:true,json:async()=>data};
 };
 const options={endpoint:'https://example.invalid/api/auth?bc_api=leo-bridge',key:env.BC_LEO_BRIDGE_HMAC_KEY};
 const client=createLeoBridgeClient({...options,fetcher});
 assert.equal((await client.tick({sendApprovedMessage:async()=>{sent++;return true}})).status,'simulated');
 assert.equal(sent,0);
 const real=createLeoBridgeClient({...options,fetcher:async(_url,opt)=>{
  const e=JSON.parse(opt.body);
  if(e.scope==='leo:outbox:ack')throw Error('lost ack');
  const data=e.scope==='leo:heartbeat'?{dryRun:false}:e.scope==='leo:outbox:claim'?{job,dryRun:false}:{ok:true,dryRun:false,to:'5585999999999',text:'Teste'};
  return {ok:true,json:async()=>data};
 }});
 assert.equal((await real.tick({transportReady:true,allowRealSend:true,sendApprovedMessage:async()=>{sent++;return true}})).status,'ack_unconfirmed');
 assert.equal(sent,1);
});
test.after(async()=>{await db.close()});

test('invalid Neon config disables bridge before queue provider is called',async()=>{
 let accesses=0;
 const handler=createLeoBridgeHandler({env:{...env,DATABASE_URL:previewDbUrl('ep-pr426-isolated.neon.tech','neondb')},
   sqlProvider:()=>{accesses++;return sql},readBody:async r=>r.body});
 const res={setHeader(){},end(x){this.data=JSON.parse(x)}};
 await handler({method:'POST',headers:{},body:{}},res);
 assert.equal(res.statusCode,404);
 assert.equal(accesses,0);
});

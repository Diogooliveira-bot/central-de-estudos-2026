import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {automationAction,automationEnabled,evaluateAutomations,ensureAutomationTables} from '../lib/relationship-automations.js';
import {createRelationshipCron} from '../lib/relationship-cron.js';
import {communicationAction} from '../lib/communication-events.js';
const db=new PGlite();
await db.exec("CREATE TABLE central_users(user_id TEXT PRIMARY KEY,role TEXT,active BOOLEAN,created_at TIMESTAMPTZ,last_login TIMESTAMPTZ); CREATE TABLE central_user_subscriptions(subscription_id TEXT PRIMARY KEY,user_id TEXT,plan_code TEXT,status TEXT,starts_at TIMESTAMPTZ,ends_at TIMESTAMPTZ,created_at TIMESTAMPTZ); CREATE TABLE central_user_plan_audit(user_id TEXT,action TEXT)");
function sql(strings,...values){return db.query(strings.reduce((a,p,i)=>a+'$'+i+p),values).then(r=>r.rows)}
const env={VERCEL_ENV:'preview',BC_COMMUNICATION_PREVIEW_ISOLATED:'YES',BC_INTERNAL_COMMUNICATION_ENABLED:'true',BC_RELATIONSHIP_AUTOMATIONS_ENABLED:'true'};
const admin={id:randomUUID(),role:'admin'},today=Date.now(),ago=days=>new Date(today-days*86400000).toISOString();
await db.query("INSERT INTO central_users VALUES($1,'admin',TRUE,NOW(),NOW())",[admin.id]);
async function student({created=0,login=null,active=true,confirmed=true,premium=false,starts=0,ends=-5}={}){
 const id=randomUUID();
 await db.query("INSERT INTO central_users VALUES($1,'aluno',$2,$3,$4)",[id,active,ago(created),login===null?null:ago(login)]);
 if(confirmed)await db.query("INSERT INTO central_user_plan_audit VALUES($1,'public_signup')",[id]);
 if(premium)await db.query("INSERT INTO central_user_subscriptions VALUES($1,$2,'premium','active',$3,$4,$3)",[randomUUID(),id,ago(starts),ago(ends)]);
 return id;
}
const fresh=await student({created:.1});
const dormant=await student({created:10,login:4});
const longer=await student({created:20,login:8});
const never=await student({created:2});
const premium=await student({created:10,login:1,premium:true,starts:1,ends:-5});
const disabled=await student({active:false,created:.1});
const notConfirmed=await student({created:.1,confirmed:false});
const tooOld=await student({created:30,login:20});
const call=(action,body={},user=admin,override={})=>automationAction({action,method:action==='admin-automation-list'?'GET':'POST',user,sql,body,env,...override});
test('off by default; only admin may configure; no external channel',async()=>{
 assert.equal(automationEnabled({}),false);
 assert.equal((await call('admin-automation-list')).rules.every(r=>r.enabled===false),true);
 assert.equal((await call('admin-automation-list',{}, {id:fresh,role:'aluno'})).status,403);
 assert.equal((await call('admin-automation-run',{confirm:true},admin,{env:{...env,BC_RELATIONSHIP_AUTOMATIONS_ENABLED:'false'}})).status,503);
 assert.equal((await call('admin-automation-run',{})).status,400);
 assert.equal((await call('admin-automation-save',{ruleId:'unknown',enabled:true,message:'Teste'})).status,400);
 assert.equal((await call('admin-automation-save',{ruleId:'welcome',enabled:true,message:'Teste',link:'https://example.invalid/'})).status,400);
});
test('configure, simulate and atomically post one notice per eligible student',async()=>{
 const initial=await call('admin-automation-list');
 for(const rule of initial.rules){
   assert.equal((await call('admin-automation-save',{ruleId:rule.id,enabled:true,message:rule.message,link:rule.link})).status,200);
 }
 // Simulate rules having been enabled before the historical fixtures.
 await db.exec("UPDATE central_automation_rules SET enabled_at=NOW()-INTERVAL '10 days'");
 const preview=await call('admin-automation-preview');
 assert.equal(preview.eligible,5);assert.equal(preview.selected,5);assert.equal(preview.posted,0);
 assert.equal(preview.by_rule.expiry_7,1);assert.equal(preview.by_rule.welcome,1);
 assert.equal(preview.by_rule.inactive_3,1);assert.equal(preview.by_rule.inactive_7,1);assert.equal(preview.by_rule.not_started,1);
 assert.equal((await db.query('SELECT COUNT(*)::int n FROM central_communication_events')).rows[0].n,0);
 const run=await call('admin-automation-run',{confirm:true});
 assert.equal(run.posted,5);
 const rows=(await db.query('SELECT student_id,event_id,channel FROM central_communication_events')).rows;
 assert.deepEqual(rows.map(r=>r.student_id).sort(),[fresh,dormant,longer,never,premium].sort());
 assert.ok(rows.every(r=>r.channel==='internal'));
 assert.equal((await call('admin-automation-run',{confirm:true})).posted,0);
 assert.equal((await db.query('SELECT COUNT(*)::int n FROM central_automation_deliveries')).rows[0].n,5);
 const studentNotices=await communicationAction({action:'student-notices',method:'GET',user:{id:fresh,role:'aluno'},sql,env});
 assert.equal(studentNotices.events.length,1);
 assert.equal((await communicationAction({action:'student-notice-read',method:'POST',user:{id:fresh,role:'aluno'},sql,env,body:{eventId:studentNotices.events[0].event_id}})).status,200);
});
test('occurrence deduplication survives day change; disabling a rule prevents posts',async()=>{
 await db.exec("UPDATE central_automation_deliveries SET day_key=day_key-1");
 // Premium welcome was initially suppressed by higher-priority expiry notice.
 // No repeat of the five existing occurrences, but the still-current premium welcome is now eligible.
 assert.equal((await evaluateAutomations(sql)).eligible,1);
 await call('admin-automation-save',{ruleId:'premium_welcome',enabled:false,message:'Boas-vindas'});
 assert.equal((await evaluateAutomations(sql)).eligible,0);
});
test('cron authenticates before database access and is production-only',async()=>{
 const secret='a'.repeat(40);let runs=0,accesses=0;
 const config={...env,VERCEL_ENV:'production',CRON_SECRET:secret,BC_RELATIONSHIP_CRON_ENABLED:'true'};
 const handler=createRelationshipCron({env:config,sqlProvider:()=>{accesses++;return sql},evaluate:async(_sql,options)=>{runs++;assert.equal(options.execute,true);return {posted:0}}});
 async function callCron(h,authorization,method='GET'){const res={setHeader(){},end(body){this.body=JSON.parse(body)}};await h({method,headers:{authorization}},res);return res}
 assert.equal((await callCron(handler,'Bearer wrong')).statusCode,401);assert.equal(accesses,0);
 assert.equal((await callCron(handler,'Bearer '+secret,'POST')).statusCode,405);
 assert.equal((await callCron(handler,'Bearer '+secret)).statusCode,200);assert.equal(runs,1);
 const off=createRelationshipCron({env:{...config,VERCEL_ENV:'preview'},sqlProvider:()=>{throw Error('no DB')}});
 assert.equal((await callCron(off,'Bearer '+secret)).statusCode,503);
});
test('UI parses; cron and API route exist without a new serverless function',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 for(const match of read('usuarios.html').matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi))new Function(match[1]);
 assert.match(read('usuarios.html'),/admin-automation-preview/);
 assert.match(read('lib/study-communication.js'),/handlesAutomationAction\(action\)/);
 assert.match(read('api/auth.js'),/premiumApi === 'relationship-cron'/);
 const config=JSON.parse(read('vercel.json'));
 assert.ok(config.crons.some(c=>c.path==='/api/relationship-cron'&&c.schedule==='0 12 * * *'));
});
test.after(async()=>{await db.close()});

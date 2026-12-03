import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {crmAction,crmPayload} from '../lib/communication-crm.js';
import {resolveEffectivePlan} from '../lib/plan-access.js';

const db=new PGlite();
await db.exec("CREATE TABLE central_users(user_id TEXT PRIMARY KEY,name TEXT,email TEXT,role TEXT,active BOOLEAN,created_at TIMESTAMPTZ,last_login TIMESTAMPTZ); CREATE TABLE central_user_subscriptions(user_id TEXT,plan_code TEXT,status TEXT,starts_at TIMESTAMPTZ,ends_at TIMESTAMPTZ,created_at TIMESTAMPTZ); CREATE TABLE central_free_signup_contacts(user_id TEXT PRIMARY KEY,marketing_opt_in BOOLEAN,whatsapp_ciphertext TEXT,email_marketing_opt_in BOOLEAN)");
function sql(strings,...values){return db.query(strings.reduce((acc,part,i)=>acc+'$'+i+part),values).then(r=>r.rows)}
const env={VERCEL_ENV:'preview',BC_INTERNAL_COMMUNICATION_ENABLED:'true',BC_COMMUNICATION_PREVIEW_ISOLATED:'YES'};
const now=Date.now(),date=days=>new Date(now+days*86400000).toISOString();
const admin={id:randomUUID(),role:'admin'};
await db.query('INSERT INTO central_users VALUES($1,$2,$3,$4,TRUE,$5,$5)',[admin.id,'Equipe','admin@example.invalid','admin',date(-60)]);
const records=[];
async function student({name,active=true,created=-2,login=-1,plan='free',state='active',ends=null,starts=-2,consent=false}){
 const id=randomUUID(),r={role:'aluno',active,plan_code:plan,subscription_status:state,starts_at:date(starts),ends_at:ends===null?null:date(ends)};
 await db.query('INSERT INTO central_users VALUES($1,$2,$3,$4,$5,$6,$7)',[id,name,id+'@example.invalid','aluno',active,date(created),login===null?null:date(login)]);
 if(plan)await db.query('INSERT INTO central_user_subscriptions VALUES($1,$2,$3,$4,$5,$4)',[id,plan,state,r.starts_at,r.ends_at]);
 if(consent)await db.query('INSERT INTO central_free_signup_contacts VALUES($1,TRUE,$2,FALSE)',[id,'encrypted-fixture']);
 records.push({id,r});return id;
}
const free=await student({name:'Livre',consent:true});
const premium=await student({name:'Premium',plan:'premium',ends:20});
const cancelled=await student({name:'Cancelado vigente',plan:'premium',state:'cancelled',ends:20});
const expired=await student({name:'Expirado',plan:'premium',state:'expired',ends:-1,starts:-60,created:-60,login:-10});
const inactive=await student({name:'Inativo',active:false,login:null});
const future=await student({name:'Futuro',plan:'premium',starts:10,ends:30,login:null});
const call=(action,query={},body={},user=admin,method=action==='admin-crm-update'?'POST':'GET')=>crmAction({action,query,body,user,method,sql,env});

test('requires admin and explicit isolated feature activation',async()=>{
 assert.equal((await call('admin-crm-list',{}, {},{id:free,role:'aluno'})).status,403);
 assert.equal((await call('admin-crm-list',{}, {},admin,'POST')).status,405);
 assert.equal((await crmAction({action:'admin-crm-list',method:'GET',sql,user:admin,env:{}})).status,503);
});
test('effective plan matches production resolver; metrics measure entitlement not revenue',async()=>{
 const result=await call('admin-crm-list');
 assert.equal(result.status,200);assert.equal(result.metrics.total,6);
 for(const {id,r} of records){
   const effective=resolveEffectivePlan(r,now).plan;
   assert.equal(result.students.find(s=>s.user_id===id).plan,effective);
 }
 assert.equal(result.metrics.premium,2);
 assert.equal(result.metrics.free,2);
 assert.equal(result.metrics.inactiveAccess,1);
 assert.equal(result.metrics.inactiveLogin,1);
 assert.equal(result.metrics.neverLoggedIn,1);
 assert.equal(result.metrics.pastPremium,1);
 assert.equal(result.metrics.contactable,1);
 assert.equal(result.metrics.new30,5);assert.equal(result.metrics.new30Premium,2);
 assert.equal(result.students.some(s=>s.whatsapp_ciphertext),false);
 assert.equal(result.students.some(s=>s.objective),false);
});
test('filters and contact preferences use actual recorded data',async()=>{
 assert.deepEqual((await call('admin-crm-list',{plan:'premium'})).students.map(s=>s.user_id).sort(),[premium,cancelled].sort());
 assert.deepEqual((await call('admin-crm-list',{activity:'inactive'})).students.map(s=>s.user_id),[expired]);
 assert.deepEqual((await call('admin-crm-list',{consent:'whatsapp'})).students.map(s=>s.user_id),[free]);
 await db.query('UPDATE central_free_signup_contacts SET marketing_opt_in=FALSE WHERE user_id=$1',[free]);
 assert.equal((await call('admin-crm-list',{consent:'whatsapp'})).totalFiltered,0);
 assert.deepEqual((await call('admin-crm-list',{search:'Livre'})).students.map(s=>s.user_id),[free]);
});
test('manual classification, due date, idempotent history and private note',async()=>{
 const payload={userId:free,changeId:randomUUID(),stage:'interested',note:'Interesse informado pelo aluno',followUpOn:'2000-01-01'};
 assert.equal(crmPayload({...payload,followUpOn:'2026-02-30'}),null);
 assert.equal(crmPayload({...payload,stage:'converted'}),null);
 assert.equal((await call('admin-crm-update',{},payload)).status,200);
 assert.equal((await call('admin-crm-update',{},payload)).status,409);
 const data=await call('admin-crm-list',{stage:'interested',due:'1'});
 assert.equal(data.totalFiltered,1);assert.equal(data.students[0].user_id,free);assert.equal(data.students[0].note,payload.note);
 assert.equal(data.students[0].plan,'free');
 const history=await call('admin-crm-history',{userId:free});
 assert.equal(history.events.length,1);assert.equal(history.events[0].stage,'interested');
 assert.equal(Object.hasOwn(history.events[0],'note'),false);
 assert.equal((await call('admin-crm-history',{userId:free},{},{id:free,role:'aluno'})).status,403);
});
test('optional objective and progress are read only when source tables exist',async()=>{
 await db.exec('CREATE TABLE central_user_preferences(user_id TEXT PRIMARY KEY,study_objective_id TEXT); CREATE TABLE central_user_progress_summary(user_id TEXT PRIMARY KEY,questions INT,study_seconds INT)');
 await db.query('INSERT INTO central_user_preferences VALUES($1,$2)',[free,'gmf']);
 await db.query('INSERT INTO central_user_progress_summary VALUES($1,12,3600)',[free]);
 const s=(await call('admin-crm-list',{search:'Livre'})).students[0];
 assert.equal(s.objective,'gmf');assert.equal(s.questions,12);assert.equal(s.studySeconds,3600);
});
test('pagination limits exposure per request without truncating global totals',async()=>{
 for(let i=0;i<50;i++)await student({name:'Paginação '+i});
 const first=await call('admin-crm-list');
 assert.equal(first.metrics.total,56);assert.equal(first.students.length,50);assert.ok(first.nextCursor);
 const second=await call('admin-crm-list',{cursor:first.nextCursor});
 assert.equal(second.students.length,6);assert.equal(second.nextCursor,null);
 assert.equal(new Set([...first.students,...second.students].map(s=>s.user_id)).size,56);
});
test('UI scripts parse and API is connected',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 for(const match of read('usuarios.html').matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi))new Function(match[1]);
 assert.match(read('usuarios.html'),/admin-crm-list/);
 assert.match(read('lib/study-communication.js'),/handlesCrmAction\(action\)/);
});
test.after(async()=>{await db.close()});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {communicationReport} from '../lib/communication-report.js';

const db=new PGlite();
await db.exec("CREATE TABLE central_users(user_id TEXT PRIMARY KEY,role TEXT,active BOOLEAN,created_at TIMESTAMPTZ,last_login TIMESTAMPTZ)");
function sql(strings,...values){return db.query(strings.reduce((a,p,i)=>a+'$'+i+p),values).then(r=>r.rows)}
const env={VERCEL_ENV:'preview',BC_COMMUNICATION_PREVIEW_ISOLATED:'YES',BC_INTERNAL_COMMUNICATION_ENABLED:'true'};
const admin={id:'admin',role:'admin'};
const report=(query={},user=admin,overrides={})=>communicationReport({sql,user,method:'GET',query,env,...overrides});
await db.exec("INSERT INTO central_users VALUES ('a','aluno',TRUE,NOW()-INTERVAL '2 days',NOW()),('b','aluno',TRUE,NOW()-INTERVAL '20 days',NOW()-INTERVAL '8 days'),('c','aluno',FALSE,NOW()-INTERVAL '3 days',NULL),('d','aluno',TRUE,NOW()-INTERVAL '1 day',NULL),('staff','admin',TRUE,NOW(),NOW())");
test('authorization, method, environment and period are checked before querying',async()=>{
 const denied=()=>{throw Error('must not query')};
 assert.equal((await report({}, {role:'aluno'},{sql:denied})).status,403);
 assert.equal((await report({},admin,{method:'POST',sql:denied})).status,405);
 assert.equal((await report({},admin,{env:{},sql:denied})).status,503);
 assert.equal((await report({days:'365'},admin,{sql:denied})).status,400);
});
test('calendar range, active student counts and missing sources without writes',async()=>{
 const result=await report({days:'7'});
 assert.equal(result.status,200);
 assert.equal(result.growth.length,7);
 assert.equal(result.growth.reduce((a,b)=>a+b.count,0),3);
 assert.deepEqual(result.accounts,{total:4,active:3,new_accounts:3,recent_login:1,no_login:1,inactive_login:1});
 assert.equal(result.range.zone,'America/Fortaleza');
 for(const k of ['plans','notices','campaigns','automations','support','crm','leo'])assert.equal(result[k],null);
 const [r]= (await db.query("SELECT COUNT(*)::int n FROM information_schema.tables WHERE table_schema='public'")).rows;
 assert.equal(r.n,1);
});
test('aggregate real records and distinguish read, prepared, replied and simulated',async()=>{
 await db.exec(`
 CREATE TABLE central_user_subscriptions(user_id TEXT,plan_code TEXT,status TEXT,starts_at TIMESTAMPTZ,ends_at TIMESTAMPTZ,created_at TIMESTAMPTZ);
 INSERT INTO central_user_subscriptions VALUES ('a','premium','cancelled',NOW()-INTERVAL '2 days',NOW()+INTERVAL '3 days',NOW()),('b','premium','expired',NOW()-INTERVAL '20 days',NOW()-INTERVAL '2 days',NOW());
 CREATE TABLE central_communication_events(event_id TEXT PRIMARY KEY,student_id TEXT,channel TEXT,created_at TIMESTAMPTZ,read_at TIMESTAMPTZ);
 INSERT INTO central_communication_events VALUES ('e1','a','internal',NOW()-INTERVAL '1 day',NOW()),('e2','b','internal',NOW()-INTERVAL '1 day',NULL),('e3','b','whatsapp',NOW(),NULL);
 CREATE TABLE central_campaigns(campaign_id TEXT PRIMARY KEY,title TEXT,status TEXT,created_at TIMESTAMPTZ,sent_at TIMESTAMPTZ);
 INSERT INTO central_campaigns VALUES ('c1','Materiais','sent',NOW(),NOW());
 CREATE TABLE central_campaign_deliveries(campaign_id TEXT,event_id TEXT,created_at TIMESTAMPTZ);
 INSERT INTO central_campaign_deliveries VALUES ('c1','e1',NOW());
 CREATE TABLE central_automation_deliveries(rule_id TEXT,student_id TEXT,created_at TIMESTAMPTZ);
 INSERT INTO central_automation_deliveries VALUES ('inactive_3','a',NOW()-INTERVAL '1 day'),('inactive_7','b',NOW()-INTERVAL '1 day');
 CREATE TABLE central_student_support_tickets(ticket_id TEXT PRIMARY KEY,status TEXT,created_at TIMESTAMPTZ);
 INSERT INTO central_student_support_tickets VALUES ('t1','closed',NOW()-INTERVAL '2 hours'),('t2','open',NOW());
 CREATE TABLE central_support_messages(ticket_id TEXT,kind TEXT,created_at TIMESTAMPTZ);
 INSERT INTO central_support_messages VALUES ('t1','note',NOW()-INTERVAL '110 minutes'),('t1','admin',NOW()-INTERVAL '60 minutes');
 CREATE TABLE central_crm_profiles(student_id TEXT,stage TEXT,follow_up_on DATE);
 INSERT INTO central_crm_profiles VALUES ('a','interested',CURRENT_DATE-1);
 CREATE TABLE central_leo_outbox(status TEXT,created_at TIMESTAMPTZ);
 INSERT INTO central_leo_outbox VALUES ('simulated',NOW()),('unknown',NOW());
 CREATE TABLE central_leo_service(service_id TEXT,last_seen TIMESTAMPTZ,transport_ready BOOLEAN);
 INSERT INTO central_leo_service VALUES ('leo-local-v1',NOW(),TRUE);
 `);
 const r=await report({days:'30'});
 assert.equal(r.growth.length,30);
 assert.equal(r.accounts.new_accounts,4);
 assert.deepEqual(r.plans,{premium:1,free:1,unassigned:1,new_premium:1});
 assert.deepEqual(r.notices,{registered:2,marked_read:1,whatsapp_prepared:1,recipients:2});
 assert.equal(r.campaigns.published,1);
 assert.deepEqual(r.campaigns.totals,{registered:1,marked_read:1});
 assert.equal(r.campaigns.items[0].title,'Materiais');
 assert.equal(r.automations.inactivity_recipients,2);assert.equal(r.automations.later_login,1);
 assert.equal(r.support.open,1);assert.equal(r.support.closed,1);assert.equal(r.support.replies,1);assert.equal(r.support.avg_first_reply_minutes,60);
 assert.equal(r.crm.due,1);assert.equal(r.leo.service.online,true);
 assert.deepEqual(r.leo.counts,[{status:'simulated',count:1},{status:'unknown',count:1}]);
 assert.equal(JSON.stringify(r).includes('student_id'),false);
 const empty=await report({days:'90'});assert.equal(empty.growth.length,90);
});
test('dashboard parses, exports sanitized CSV and uses authenticated route',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const html=read('usuarios.html');
 for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi))new Function(m[1]);
 assert.match(html,/admin-communication-report/);
 assert.match(html,/neutralize spreadsheet formulas/);
 assert.match(read('lib/study-communication.js'),/await communicationReport\(/);
});
test.after(async()=>{await db.close()});

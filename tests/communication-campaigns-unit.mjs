import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {campaignAction,ensureCampaignTables,campaignConsentVersion} from '../lib/communication-campaigns.js';
import {communicationAction} from '../lib/communication-events.js';
const db=new PGlite();
await db.exec("CREATE TABLE central_users(user_id TEXT PRIMARY KEY,role TEXT NOT NULL,active BOOLEAN NOT NULL,last_login TIMESTAMPTZ); CREATE TABLE central_user_subscriptions(subscription_id TEXT PRIMARY KEY,user_id TEXT,plan_code TEXT,status TEXT,starts_at TIMESTAMPTZ,ends_at TIMESTAMPTZ,created_at TIMESTAMPTZ)");
function sql(strings,...values){return db.query(strings.reduce((acc,p,i)=>acc+'$'+i+p),values).then(r=>r.rows)}
const env={VERCEL_ENV:'preview',BC_COMMUNICATION_PREVIEW_ISOLATED:'YES',BC_INTERNAL_COMMUNICATION_ENABLED:'true',BC_CAMPAIGNS_ENABLED:'true'};
const admin={id:randomUUID(),role:'admin'},otherAdmin={id:randomUUID(),role:'admin'};
for(const u of [admin,otherAdmin])await db.query("INSERT INTO central_users VALUES($1,'admin',TRUE,NOW())",[u.id]);
await ensureCampaignTables(sql);
await db.exec("ALTER TABLE central_user_preferences ADD COLUMN selected_contest_ids JSONB NOT NULL DEFAULT '[]'::jsonb");
async function student({optIn=true,active=true,objective='career-tribunais',contests=[],plan='free',stage='interested'}={}){
 const id=randomUUID(),user={id,role:'aluno'};
 await db.query("INSERT INTO central_users VALUES($1,'aluno',$2,NOW())",[id,active]);
 await db.query("INSERT INTO central_user_subscriptions VALUES($1,$2,$3,'active',NOW()-INTERVAL '1 day',NOW()+INTERVAL '30 days',NOW())",[randomUUID(),id,plan]);
 await db.query('INSERT INTO central_user_preferences(user_id,study_objective_id,selected_contest_ids) VALUES($1,$2,$3)',[id,objective,JSON.stringify(contests)]);
 await db.query('INSERT INTO central_crm_profiles(student_id,stage) VALUES($1,$2)',[id,stage]);
 if(optIn)await campaignAction({action:'student-campaign-preference-save',method:'POST',sql,user,env,body:{optIn:true,version:campaignConsentVersion}});
 return user;
}
const a=await student(),b=await student(),no=await student({optIn:false}),inactive=await student({active:false}),wrong=await student({plan:'premium'}),uninterested=await student({stage:'not_interested'}),other=await student({objective:'career-policial'});
const call=(action,body={},user=admin,override={})=>campaignAction({action,method:['admin-campaign-list','student-campaign-preference'].includes(action)?'GET':'POST',user,sql,body,env,...override});
const filters={plan:'free',activity:'recent',stage:'interested',objective:'career-tribunais'};
const payload={campaignId:randomUUID(),title:'Materiais',message:'Confira os materiais.',link:'https://app.basecompleta.com.br/',filters};
test('defaults to no consent; staff-only campaign management and external links rejected',async()=>{
 assert.equal((await call('student-campaign-preference',{},no)).optIn,false);
 assert.equal((await call('admin-campaign-list',{},a)).status,403);
 assert.equal((await call('student-campaign-preference-save',{optIn:true,version:'wrong'},no)).status,400);
 assert.equal((await call('admin-campaign-preview',{...payload,link:'https://example.invalid/'})).status,400);
});
test('preview persists reviewed audience without posting; send excludes revoked and new consent',async()=>{
 const preview=await call('admin-campaign-preview',payload);
 assert.equal(preview.status,201);assert.equal(preview.reviewed,2);
 assert.equal((await db.query('SELECT COUNT(*)::int n FROM central_communication_events')).rows[0].n,0);
 await call('student-campaign-preference-save',{optIn:false},b);
 await call('student-campaign-preference-save',{optIn:true,version:campaignConsentVersion},no);
 assert.equal((await call('admin-campaign-send',{campaignId:payload.campaignId,confirm:true},otherAdmin)).status,409);
 assert.equal((await call('admin-campaign-send',{campaignId:payload.campaignId,confirm:true},admin,{env:{...env,BC_CAMPAIGNS_ENABLED:'false'}})).status,503);
 assert.equal((await call('admin-campaign-send',{campaignId:payload.campaignId})).status,400);
 const send=await call('admin-campaign-send',{campaignId:payload.campaignId,confirm:true});
 assert.equal(send.status,200);assert.equal(send.posted,1);assert.equal(send.skipped,1);
 assert.equal((await call('admin-campaign-send',{campaignId:payload.campaignId,confirm:true})).status,409);
 const rows=(await db.query('SELECT student_id,event_id FROM central_communication_events')).rows;
 assert.deepEqual(rows.map(r=>r.student_id),[a.id]);
 assert.equal((await communicationAction({action:'student-notice-read',method:'POST',sql,user:a,env,body:{eventId:rows[0].event_id}})).status,200);
 const list=await call('admin-campaign-list');assert.equal(list.campaigns[0].read_count,1);
 assert.ok(list.objectives.includes('career-tribunais'));
});
test('daily limit, changed plan, selected edital and cancellation',async()=>{
 const selected=await student({objective:'career-policial',contests:['exam-gmf']});
 const p={...payload,campaignId:randomUUID(),filters:{...filters,objective:'exam-gmf'}};
 assert.equal((await call('admin-campaign-preview',p)).reviewed,1);
 await db.query("UPDATE central_user_subscriptions SET plan_code='premium' WHERE user_id=$1",[selected.id]);
 const result=await call('admin-campaign-send',{campaignId:p.campaignId,confirm:true});
 assert.equal(result.posted,0);assert.equal(result.skipped,1);
 const again={...payload,campaignId:randomUUID()};
 assert.equal((await call('admin-campaign-preview',again)).reviewed,1);
 assert.equal((await call('admin-campaign-cancel',{campaignId:again.campaignId})).status,200);
 assert.equal((await call('admin-campaign-send',{campaignId:again.campaignId,confirm:true})).status,409);
});
test('over-limit audience requires refinement and expired previews cannot send',async()=>{
 for(let i=0;i<101;i++)await student({objective:'career-large'});
 const p={...payload,campaignId:randomUUID(),filters:{...filters,objective:'career-large'}};
 const result=await call('admin-campaign-preview',p);
 assert.equal(result.status,409);assert.equal(result.eligible,101);
 const small={...payload,campaignId:randomUUID()};
 assert.equal((await call('admin-campaign-preview',small)).status,201);
 assert.equal((await db.query("SELECT COUNT(*)::int n FROM central_campaign_recipients r JOIN central_campaigns c USING(campaign_id) WHERE c.status IN ('sent','cancelled')")).rows[0].n,0);
 assert.equal((await db.query('SELECT COUNT(*)::int n FROM central_campaign_deliveries')).rows[0].n,1);
 await db.query("UPDATE central_campaigns SET created_at=NOW()-INTERVAL '16 minutes' WHERE campaign_id=$1",[small.campaignId]);
 assert.equal((await call('admin-campaign-send',{campaignId:small.campaignId,confirm:true})).status,409);
});
test('UI parses and both preference and campaign endpoints are connected',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 for(const match of read('usuarios.html').matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi))new Function(match[1]);
 new Function(read('ui/study-communication-v1.js'));
 assert.match(read('usuarios.html'),/admin-campaign-send/);
 assert.match(read('ui/study-communication-v1.js'),/student-campaign-preference-save/);
 assert.match(read('lib/study-communication.js'),/handlesCampaignAction\(action\)/);
});
test.after(async()=>{await db.close()});

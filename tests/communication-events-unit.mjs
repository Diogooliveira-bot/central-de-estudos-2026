import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {communicationAction,communicationEnabled,noticePayload,recordWhatsappPrepared} from '../lib/communication-events.js';

const env={VERCEL_ENV:'preview',BC_INTERNAL_COMMUNICATION_ENABLED:'true',BC_COMMUNICATION_PREVIEW_ISOLATED:'YES'};
const admin={id:randomUUID(),role:'admin'},a={id:randomUUID(),role:'aluno'},b={id:randomUUID(),role:'aluno'},inactive={id:randomUUID(),role:'aluno'};
const db=new PGlite();
await db.exec('CREATE TABLE public.central_users(user_id TEXT PRIMARY KEY, role TEXT NOT NULL,active BOOLEAN NOT NULL)');
function sql(strings,...values){return db.query(strings.reduce((acc,part,i)=>acc+'$'+i+part),values).then(r=>r.rows)}
for(const u of [admin,a,b,inactive])await db.query('INSERT INTO public.central_users VALUES($1,$2,$3)',[u.id,u.role,u!==inactive]);
const call=(action,user,method='GET',body={},query={})=>communicationAction({action,user,method,body,query,sql,env});
const id=randomUUID();
test('default off; preview requires explicit isolation',()=>{
 assert.equal(communicationEnabled({}),false);
 assert.equal(communicationEnabled({...env,BC_COMMUNICATION_PREVIEW_ISOLATED:'NO'}),false);
 assert.equal(communicationEnabled(env),true);
});
test('validation rejects external, private and parameterized links',()=>{
 for(const link of ['https://evil.invalid/','https://app.basecompleta.com.br/usuarios.html','https://app.basecompleta.com.br/%61dmin','https://app.basecompleta.com.br/login.html?token=x','https://app.basecompleta.com.br/#token=x','https://evil@app.basecompleta.com.br/','https://app.basecompleta.com.br/%2561dmin','https://app.basecompleta.com.br/api','https://app.basecompleta.com.br/%61pi%2Fauth']){
  assert.ok(noticePayload({message:'Oi',link}).error);
 }
 assert.equal(noticePayload({message:' oi ',link:'https://app.basecompleta.com.br/'}).message,'oi');
 assert.ok(noticePayload({message:'x'.repeat(1501)}).error);
});
test('notices: authorization, idempotency, cross-student isolation and read status',async()=>{
 const payload={userId:a.id,eventId:id,message:'Aviso de estudo',link:'https://app.basecompleta.com.br/'};
 assert.equal((await call('admin-send-notice',a,'POST',payload)).status,403);
 assert.equal((await call('admin-send-notice',admin,'GET',payload)).status,405);
 assert.equal((await call('admin-send-notice',admin,'POST',{...payload,userId:inactive.id})).status,409);
 assert.equal((await call('admin-send-notice',admin,'POST',payload)).status,201);
 assert.equal((await call('admin-send-notice',admin,'POST',payload)).status,200);
 assert.equal((await call('admin-send-notice',admin,'POST',{...payload,message:'Alterado'})).status,409);
 assert.equal((await call('student-notices',admin)).status,403);
 assert.deepEqual((await call('student-notices',b)).events,[]);
 assert.equal((await call('student-notice-read',b,'POST',{eventId:id})).status,404);
 const list=await call('student-notices',a);
 assert.equal(list.unread,1);assert.equal(list.events.length,1);
 assert.equal(list.events[0].message,payload.message);
 assert.equal((await call('student-notice-read',a,'POST',{eventId:id})).status,200);
 assert.equal((await call('student-notice-count',a)).unread,0);
 assert.equal((await call('student-notice-read',a,'POST',{eventId:id})).status,200);
 const history=await call('admin-communication-history',admin,'GET',{}, {userId:a.id});
 assert.ok(history.events[0].read_at);
 assert.equal((await call('admin-communication-history',b,'GET',{}, {userId:a.id})).status,403);
});
test('manual WhatsApp preparation is recorded, not shown to student or claimed sent',async()=>{
 const eventId=randomUUID();
 assert.equal(await recordWhatsappPrepared({sql,studentId:a.id,actorId:admin.id,eventId}),true);
 assert.equal(await recordWhatsappPrepared({sql,studentId:a.id,actorId:admin.id,eventId}),true);
 assert.equal(await recordWhatsappPrepared({sql,studentId:b.id,actorId:admin.id,eventId}),false);
 const history=await call('admin-communication-history',admin,'GET',{}, {userId:a.id});
 const item=history.events.find(e=>e.channel==='whatsapp');
 assert.ok(item);assert.equal(item.message,null);assert.equal(item.link,null);
 assert.equal((await call('student-notices',a)).events.length,1);
 await db.query('DELETE FROM public.central_users WHERE user_id=$1',[a.id]);
 assert.equal((await call('admin-communication-history',admin,'GET',{}, {userId:a.id})).events.length,0);
});
test('admin and student scripts parse; notice API and UI are wired',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const page=read('usuarios.html');
 for(const match of page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi))new Function(match[1]);
 new Function(read('ui/study-communication-v1.js'));
 assert.match(page,/admin-send-notice/);
 assert.match(read('ui/study-communication-v1.js'),/student-notice-read/);
 assert.match(read('lib/study-communication.js'),/handlesCommunicationAction\(action\)/);
});
test.after(async()=>{await db.close()});

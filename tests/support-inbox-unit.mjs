import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
import {supportAction} from '../lib/support-inbox.js';
const db=new PGlite();
await db.exec("CREATE TABLE central_users(user_id TEXT PRIMARY KEY,name TEXT,role TEXT,active BOOLEAN); CREATE TABLE central_student_support_tickets(ticket_id TEXT PRIMARY KEY,user_id TEXT NOT NULL REFERENCES central_users(user_id) ON DELETE CASCADE,subject TEXT NOT NULL,message TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'open',created_at TIMESTAMPTZ DEFAULT NOW(),updated_at TIMESTAMPTZ DEFAULT NOW())");
function sql(strings,...values){return db.query(strings.reduce((a,p,i)=>a+'$'+i+p),values).then(r=>r.rows)}
const admin={id:randomUUID(),role:'admin'},a={id:randomUUID(),role:'aluno'},b={id:randomUUID(),role:'aluno'},editor={id:randomUUID(),role:'editor'};
for(const u of [admin,a,b,editor])await db.query('INSERT INTO central_users VALUES($1,$2,$3,TRUE)',[u.id,u.role,u.role]);
const id=randomUUID(),other=randomUUID();
for(const [ticket,u] of [[id,a],[other,b]])await db.query("INSERT INTO central_student_support_tickets(ticket_id,user_id,subject,message) VALUES($1,$2,'Dúvida','Mensagem original')",[ticket,u.id]);
const env={VERCEL_ENV:'preview',BC_INTERNAL_COMMUNICATION_ENABLED:'true',BC_COMMUNICATION_PREVIEW_ISOLATED:'YES'};
const call=(action,user,method='GET',body={},query={})=>supportAction({action,user,method,sql,body,query,env});
const adminPost=(action,body)=>call('admin-support-'+action,admin,'POST',{ticketId:id,...body});
const studentPost=(user,body)=>call('student-support-reply',user,'POST',{ticketId:id,...body});
test('disabled by default and non-admin cannot see staff inbox',async()=>{
 assert.equal((await supportAction({action:'admin-support-list',method:'GET',sql,user:admin,env:{}})).status,503);
 assert.equal((await call('admin-support-list',a)).status,403);
 assert.equal((await call('admin-support-list',editor)).status,403);
 assert.equal((await call('admin-support-list',admin,'POST')).status,405);
 assert.equal((await call('admin-support-list',admin)).tickets.length,2);
});
test('student list and thread enforce ownership',async()=>{
 assert.deepEqual((await call('student-support-list',a)).tickets.map(t=>t.ticket_id),[id]);
 assert.equal((await call('student-support-thread',b,'GET',{}, {ticketId:id})).status,404);
 assert.equal((await studentPost(b,{messageId:randomUUID(),message:'Tentativa'})).status,409);
});
test('assign, classify, record future routing preference and close/reopen',async()=>{
 assert.equal((await adminPost('control',{command:'claim'})).status,200);
 assert.equal((await adminPost('control',{command:'category',category:'material'})).status,200);
 assert.equal((await adminPost('control',{command:'prefer-leo'})).status,200);
 let t=(await call('admin-support-thread',admin,'GET',{}, {ticketId:id})).ticket;
 assert.equal(t.assigned_to,admin.id);assert.equal(t.category,'material');assert.equal(t.preferred_mode,'leo');
 await adminPost('control',{command:'claim'});
 t=(await call('admin-support-thread',admin,'GET',{}, {ticketId:id})).ticket;
 assert.equal(t.preferred_mode,'human');
 assert.equal((await adminPost('control',{command:'close'})).status,200);
 assert.equal((await adminPost('reply',{messageId:randomUUID(),message:'Fechado'})).status,409);
 assert.equal((await studentPost(a,{messageId:randomUUID(),message:'Ainda preciso de ajuda'})).status,201);
 t=(await call('student-support-thread',a,'GET',{}, {ticketId:id})).ticket;assert.equal(t.status,'open');
 assert.equal((await adminPost('control',{command:'release'})).status,200);
});
test('idempotent replies and notes visible only to admin',async()=>{
 const reply={messageId:randomUUID(),message:'Resposta da equipe'};
 assert.equal((await adminPost('reply',reply)).status,201);
 assert.equal((await adminPost('reply',reply)).status,200);
 assert.equal((await adminPost('reply',{...reply,message:'alterada'})).status,409);
 assert.equal((await adminPost('note',{messageId:randomUUID(),message:'Nota privada'})).status,201);
 const student=await call('student-support-thread',a,'GET',{}, {ticketId:id});
 assert.equal(student.messages.filter(m=>m.kind==='admin').length,1);
 assert.equal(student.messages.some(m=>m.kind==='note'),false);
 const staff=await call('admin-support-thread',admin,'GET',{}, {ticketId:id});
 assert.equal(staff.messages.some(m=>m.kind==='note'),true);
 assert.equal((await call('admin-support-note',a,'POST',{ticketId:id,messageId:randomUUID(),message:'Nota'})).status,403);
});
test('quick replies are admin-only and persist',async()=>{
 assert.equal((await call('admin-support-templates',a)).status,403);
 const templateId=randomUUID();
 assert.equal((await adminPost('template-save',{templateId,title:'Acesso',message:'Veja sua conta.'})).status,200);
 assert.ok((await call('admin-support-templates',admin)).templates.some(t=>t.template_id===templateId));
});
test('scripts parse and both sides are wired',()=>{
 const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
 const page=read('usuarios.html');
 for(const match of page.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script\s*>/gi))new Function(match[1]);
 new Function(read('ui/study-communication-v1.js'));
 assert.match(page,/admin-support-thread/);
 assert.match(read('ui/study-communication-v1.js'),/student-support-reply/);
 assert.match(read('lib/study-communication.js'),/handlesSupportAction\(action\)/);
});
test.after(async()=>{await db.close()});

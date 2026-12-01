import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {protectWhatsapp} from '../lib/free-signup-contact.js';
import {decryptContact,prepareContact,signupAlertConfig,notifySignupAdmin} from '../lib/admin-communication.js';

const env={BC_SIGNUP_PII_KEY:'11'.repeat(32)};
const row={marketing_opt_in:true,whatsapp_ciphertext:protectWhatsapp('+5585999999999',env)};
const valid={...env,VERCEL_ENV:'production',BC_WHATSAPP_SIGNUP_ALERT_ENABLED:'true',
  BC_WHATSAPP_ADMIN_NUMBER:'5585999999999',BC_WHATSAPP_PHONE_NUMBER_ID:'123456789',
  BC_WHATSAPP_GRAPH_VERSION:'v99.0',BC_WHATSAPP_SIGNUP_TEMPLATE:'novo_cadastro',
  BC_WHATSAPP_ACCESS_TOKEN:'fictional-only-test-token-123456'};

test('decrypt authenticated phone, reject wrong key and tampering',()=>{
  assert.equal(decryptContact(row.whatsapp_ciphertext,env),'+5585999999999');
  assert.equal(decryptContact(row.whatsapp_ciphertext,{BC_SIGNUP_PII_KEY:'22'.repeat(32)}),null);
  const parts=row.whatsapp_ciphertext.split('.');
  parts[2]=Buffer.alloc(16).toString('base64url');
  assert.equal(decryptContact(parts.join('.'),env),null);
  assert.equal(decryptContact(row.whatsapp_ciphertext,{}),null);
});
test('prepare contact only with recorded consent and valid recipient',()=>{
  assert.equal(prepareContact({row:{...row,marketing_opt_in:false},message:'Olá',env}).status,409);
  assert.equal(prepareContact({row:undefined,message:'Olá',env}).status,409);
  assert.equal(prepareContact({row,message:'',env}).status,400);
  assert.equal(prepareContact({row,message:'x'.repeat(1501),env}).status,400);
  const r=prepareContact({row,message:'Olá & tudo bem?',link:'https://app.basecompleta.com.br/',env});
  const u=new URL(r.url);
  assert.equal(u.origin,'https://wa.me');
  assert.equal(u.pathname,'/5585999999999');
  assert.equal(u.searchParams.get('text'),'Olá & tudo bem?\n\nhttps://app.basecompleta.com.br/');
});
test('reject foreign or private links',()=>{
  for(const link of ['https://evil.invalid/','https://app.basecompleta.com.br.evil.invalid/','http://app.basecompleta.com.br/','https://app.basecompleta.com.br/login.html#token=private','https://user@app.basecompleta.com.br/','javascript:alert(1)','https://app.basecompleta.com.br/%61dmin','https://app.basecompleta.com.br/%2561dmin','https://app.basecompleta.com.br/api','https://app.basecompleta.com.br/?x=1','https://app.basecompleta.com.br/usuarios.html']){
    assert.equal(prepareContact({row,message:'Olá',link,env}).status,400);
  }
});
test('alert disabled by default, in preview and with incomplete configuration',async()=>{
  assert.equal(signupAlertConfig({}),null);
  assert.equal(signupAlertConfig({...valid,VERCEL_ENV:'preview'}),null);
  assert.equal(signupAlertConfig({...valid,BC_LEO_SIGNUP_ALERT_ENABLED:'true'}),null);
  assert.equal(signupAlertConfig({...valid,BC_WHATSAPP_ADMIN_NUMBER:''}),null);
  assert.equal(signupAlertConfig({...valid,BC_WHATSAPP_SIGNUP_ALERT_ENABLED:'false'}),null);
  assert.deepEqual(await notifySignupAdmin({env:{},transport:()=>{throw Error('must not call')}}),{status:'disabled'});
});
test('alert transport fixed to approved template and administrative recipient',async()=>{
  let calls=0;
  const result=await notifySignupAdmin({env:valid,transport:async(url,opt)=>{
    calls++;
    assert.equal(url,'https://graph.facebook.com/v99.0/123456789/messages');
    assert.equal(opt.headers.Authorization,'Bearer '+valid.BC_WHATSAPP_ACCESS_TOKEN);
    assert.deepEqual(JSON.parse(opt.body),{messaging_product:'whatsapp',to:valid.BC_WHATSAPP_ADMIN_NUMBER,type:'template',template:{name:'novo_cadastro',language:{code:'pt_BR'}}});
    return {ok:true,json:async()=>({messages:[{id:'fictional-id'}]})};
  }});
  assert.equal(calls,1);
  assert.deepEqual(result,{status:'accepted'});
});
test('provider failure and missing provider ID are not delivery success',async()=>{
  for(const transport of [async()=>{throw Error('network')},async()=>({ok:false}),async()=>({ok:true,json:async()=>({})})]){
    assert.deepEqual(await notifySignupAdmin({env:valid,transport}),{status:'failed'});
  }
});
test('integration guard and actual signup confirmation ordering',()=>{
  const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
  const api=read('lib/study-communication.js');
  const part=api.slice(api.indexOf("if (action==='admin-whatsapp-prepare')"),api.indexOf("if (action==='whatsapp-config')"));
  assert.match(part,/session\.user\.role!=='admin'/);
  assert.match(part,/VERCEL_ENV!=='production'\|\|!communicationEnabled\(\)/);
  assert.match(part,/u\.role='aluno' AND u\.active=TRUE/);
  assert.match(api,/!sameOriginRequest\(req\)/);
  const signup=read('lib/free-signup-handler.js');
  assert.ok(signup.indexOf('backgroundTask(notifySignupAdmin')>signup.indexOf("if(!rows.length)return send(res,410"));
  assert.match(read('usuarios.html'),/admin-whatsapp-prepare/);
});

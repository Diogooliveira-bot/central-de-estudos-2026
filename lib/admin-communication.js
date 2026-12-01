import crypto from 'node:crypto';
import { signupPiiKeyConfigured, normalizeWhatsapp } from './free-signup-contact.js';

// No plaintext phone is persisted or logged. Only the admin contact action uses this.
export function decryptContact(ciphertext, env=process.env) {
  if (!signupPiiKeyConfigured(env) || typeof ciphertext!=='string' || ciphertext.length>300) return null;
  try {
    const [version,iv,tag,data,...extra]=ciphertext.split('.');
    if(version!=='v1'||extra.length||!iv||!tag||!data) return null;
    const nonce=Buffer.from(iv,'base64url'), authTag=Buffer.from(tag,'base64url');
    if(nonce.length!==12||authTag.length!==16) return null;
    const decipher=crypto.createDecipheriv('aes-256-gcm',Buffer.from(env.BC_SIGNUP_PII_KEY,'hex'),nonce);
    decipher.setAuthTag(authTag);
    const raw=Buffer.concat([decipher.update(Buffer.from(data,'base64url')),decipher.final()]).toString('utf8');
    return normalizeWhatsapp(raw);
  } catch { return null; }
}
export function prepareContact({row,message,link,env=process.env}) {
  if(row?.marketing_opt_in!==true) return {error:'Aluno sem autorização de contato por WhatsApp.',status:409};
  const phone=decryptContact(row.whatsapp_ciphertext,env);
  if(!phone) return {error:'WhatsApp cadastrado indisponível.',status:409};
  if(typeof message!=='string'||message.trim().length<1||message.length>1500) return {error:'Informe uma mensagem de até 1500 caracteres.',status:400};
  let url='';
  if(link!=null&&link!=='') {
    if(typeof link!=='string'||link.length>1000) return {error:'Link inválido.',status:400};
    try {
      const u=new URL(link);
      if(!['https://app.basecompleta.com.br','https://basecompleta.com.br'].includes(u.origin)||u.username||u.password||
         /(?:token|password|senha|secret|invite|convite|code|session)/i.test(u.pathname+u.search+u.hash)) throw Error('invalid');
      url=u.href;
    } catch { return {error:'Use somente links da Base Completa, sem convites ou tokens privados.',status:400}; }
  }
  const text=message.trim()+(url?'\n\n'+url:'');
  return {url:'https://wa.me/'+phone.slice(1)+'?text='+encodeURIComponent(text)};
}

// Explicit opt-in, production only, fixed destination and approved zero-parameter template.
// The template itself may contain a static link to the authenticated admin panel.
export function signupAlertConfig(env=process.env) {
  if(env.VERCEL_ENV!=='production'||env.BC_WHATSAPP_SIGNUP_ALERT_ENABLED!=='true') return null;
  const to=String(env.BC_WHATSAPP_ADMIN_NUMBER||'');
  const id=String(env.BC_WHATSAPP_PHONE_NUMBER_ID||'');
  const version=String(env.BC_WHATSAPP_GRAPH_VERSION||'');
  const template=String(env.BC_WHATSAPP_SIGNUP_TEMPLATE||'');
  const token=String(env.BC_WHATSAPP_ACCESS_TOKEN||'');
  if(!/^55[1-9]\d{9,10}$/.test(to)||!/^\d{5,30}$/.test(id)||!/^v\d{1,3}\.\d{1,2}$/.test(version)||
     !/^[a-z0-9_]{1,100}$/.test(template)||token.length<20||/\s/.test(token)) return null;
  return {to,id,version,template,token};
}
export async function notifySignupAdmin({env=process.env,transport=fetch}={}) {
  const cfg=signupAlertConfig(env);
  if(!cfg) return {status:'disabled'};
  try {
    const response=await transport('https://graph.facebook.com/'+cfg.version+'/'+cfg.id+'/messages',{
      method:'POST',headers:{Authorization:'Bearer '+cfg.token,'Content-Type':'application/json'},
      body:JSON.stringify({messaging_product:'whatsapp',to:cfg.to,type:'template',
        template:{name:cfg.template,language:{code:'pt_BR'}}}),
      signal:AbortSignal.timeout(5000),redirect:'error'
    });
    if(!response.ok) return {status:'failed'};
    const result=await response.json();
    return {status:result?.messages?.[0]?.id?'accepted':'failed'};
  } catch { return {status:'failed'}; }
}

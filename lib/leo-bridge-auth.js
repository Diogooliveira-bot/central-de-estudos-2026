import crypto from 'node:crypto';

// Foundation only: do not mount a public route until replay protection,
// scoped service identity and persistent outbox are implemented.
const scopes=new Set(['leo:outbox:claim','leo:outbox:ack','leo:heartbeat']);
const idPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function verifyLeoRequest({scope,rawBody,timestamp,nonce,signature,env=process.env,now=Date.now()}){
  const key=String(env.BC_LEO_BRIDGE_HMAC_KEY||'');
  if(env.BC_LEO_BRIDGE_ENABLED!=='true'||! /^[a-f0-9]{64}$/i.test(key)||!scopes.has(scope))return false;
  if(typeof rawBody!=='string'||Buffer.byteLength(rawBody)>16384||typeof timestamp!=='string'||!/^\d{13}$/.test(timestamp)||
     typeof nonce!=='string'||!idPattern.test(nonce)||typeof signature!=='string'||!/^[a-f0-9]{64}$/i.test(signature))return false;
  if(!Number.isFinite(now)||Math.abs(now-Number(timestamp))>120000)return false;
  const digest=crypto.createHash('sha256').update(rawBody,'utf8').digest('hex');
  const canonical=['BC-LEO-V1',scope,timestamp,nonce,digest].join('\n');
  const expected=crypto.createHmac('sha256',Buffer.from(key,'hex')).update(canonical,'utf8').digest();
  return crypto.timingSafeEqual(expected,Buffer.from(signature,'hex'));
}

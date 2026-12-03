import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {verifyLeoRequest} from '../lib/leo-bridge-auth.js';

const env={BC_LEO_BRIDGE_ENABLED:'true',BC_LEO_BRIDGE_HMAC_KEY:'ab'.repeat(32)};
const now=1760000000000;
const scope='leo:outbox:claim',timestamp=String(now),nonce=crypto.randomUUID(),rawBody='{"limit":1}';
const digest=crypto.createHash('sha256').update(rawBody).digest('hex');
const signature=crypto.createHmac('sha256',Buffer.from(env.BC_LEO_BRIDGE_HMAC_KEY,'hex')).update(['BC-LEO-V1',scope,timestamp,nonce,digest].join('\n')).digest('hex');
const args={env,now,scope,timestamp,nonce,rawBody,signature};
test('valid scoped signature; disabled by default',()=>{
 assert.equal(verifyLeoRequest(args),true);
 assert.equal(verifyLeoRequest({...args,env:{}}),false);
});
test('reject modified body, wrong scope, expired timestamps and malformed nonce',()=>{
 for(const change of [{rawBody:'{}'},{scope:'leo:outbox:ack'},{now:now+120001},{nonce:'bad'},{signature:'00'.repeat(32)},{env:{...env,BC_LEO_BRIDGE_HMAC_KEY:'cd'.repeat(32)}}]){
  assert.equal(verifyLeoRequest({...args,...change}),false);
 }
});

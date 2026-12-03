import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { normalizePlan, syncConfig, verifyEnvelope } from '../lib/leo-sync-handler.js';

const key = 'ab'.repeat(32);
const previewEnv = {
  BC_LEO_SYNC_ENABLED: 'true',
  BC_LEO_SYNC_HMAC_KEY: key,
  BC_LEO_SYNC_EXPECTED_HOST: 'ep-leo-test.neon.tech',
  BC_LEO_SYNC_PREVIEW_HOST: 'ep-leo-test.neon.tech',
  BC_LEO_SYNC_PRODUCTION_HOST: 'ep-live.neon.tech',
  BC_LEO_SYNC_EXPECTED_DATABASE: 'bc_communication_test',
  BC_LEO_SYNC_EXPECTED_USER: 'bc_communication_test_app',
  BC_COMMUNICATION_PREVIEW_ISOLATED: 'YES',
  VERCEL_ENV: 'preview',
  VERCEL_GIT_COMMIT_REF: 'codex/leo-local-link-sync',
  DATABASE_URL: 'postgresql://bc_communication_test_app@ep-leo-test.neon.tech/bc_communication_test?sslmode=require',
};
function fixture(overrides={}) {
  return {planId:'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',title:'Plano semanal',start:'2026-12-07',end:'2026-12-07',
    days:[{date:'2026-12-07',weekday:'segunda',week:1,activities:[{disciplineId:'pt',discipline:'Português',title:'Módulo 01',instruction:'Resumo e revisão',minutes:45}]}],...overrides};
}
function envelope(scope='leo:plan:publish',rawBody='{}',timestamp=String(Date.now()),nonce='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb'){
  const digest=crypto.createHash('sha256').update(rawBody).digest('hex');
  const canonical=['BC-LEO-SYNC-V1',scope,timestamp,nonce,digest].join('\n');
  const signature=crypto.createHmac('sha256',Buffer.from(key,'hex')).update(canonical).digest('hex');
  return {scope,rawBody,timestamp,nonce,signature};
}

test('preview config only accepts the exact isolated test database',()=>{
  assert.ok(syncConfig(previewEnv));
  assert.equal(syncConfig({...previewEnv,DATABASE_URL:previewEnv.DATABASE_URL.replace('bc_communication_test','production')}),null);
  assert.equal(syncConfig({...previewEnv,BC_LEO_SYNC_EXPECTED_HOST:'ep-production.neon.tech'}),null);
  assert.equal(syncConfig({...previewEnv,BC_LEO_SYNC_EXPECTED_USER:'owner'}),null);
  assert.equal(syncConfig({...previewEnv,VERCEL_GIT_COMMIT_REF:'main'}),null);
  assert.equal(syncConfig({...previewEnv,BC_COMMUNICATION_PREVIEW_ISOLATED:'NO'}),null);
});

test('sync is disabled when key or exact enable flag is absent',()=>{
  assert.equal(syncConfig({...previewEnv,BC_LEO_SYNC_ENABLED:'false'}),null);
  assert.equal(syncConfig({...previewEnv,BC_LEO_SYNC_HMAC_KEY:'short'}),null);
});

test('production config refuses the isolated test database',()=>{
  const prod={...previewEnv,VERCEL_ENV:'production',VERCEL_GIT_COMMIT_REF:'main',BC_COMMUNICATION_PREVIEW_ISOLATED:'NO'};
  assert.equal(syncConfig(prod),null);
  const productionHost='ep-live.neon.tech';
  const previewHost='ep-leo-test.neon.tech';
  assert.ok(syncConfig({...prod,BC_LEO_SYNC_EXPECTED_DATABASE:'bc_production',BC_LEO_SYNC_EXPECTED_USER:'bc_production_app',BC_LEO_SYNC_PRODUCTION_HOST:productionHost,BC_LEO_SYNC_PREVIEW_HOST:previewHost,BC_LEO_SYNC_EXPECTED_HOST:productionHost,DATABASE_URL:'postgresql://bc_production_app@ep-live.neon.tech/bc_production?sslmode=require'}));
  assert.equal(syncConfig({...prod,BC_LEO_SYNC_EXPECTED_DATABASE:'bc_production',BC_LEO_SYNC_EXPECTED_USER:'bc_production_app',BC_LEO_SYNC_PRODUCTION_HOST:productionHost,BC_LEO_SYNC_PREVIEW_HOST:previewHost,BC_LEO_SYNC_EXPECTED_HOST:'ep-leo-test.neon.tech',DATABASE_URL:'postgresql://bc_production_app@ep-leo-test.neon.tech/bc_production?sslmode=require'}),null);
});

test('plan validator accepts bounded activities and returns a deterministic hash',()=>{
  const input=fixture(),a=normalizePlan(input),b=normalizePlan(input);
  assert.ok(a);assert.equal(a.activities,1);assert.equal(a.minutes,45);assert.equal(a.payloadHash,b.payloadHash);
  assert.equal(a.days[0].activities[0].premium,false);
});

test('plan validator rejects invalid dates, IDs, ranges, and oversized data',()=>{
  assert.equal(normalizePlan(fixture({start:'2026-02-30'})),null);
  assert.equal(normalizePlan(fixture({planId:'bad'})),null);
  assert.equal(normalizePlan(fixture({end:'2026-12-06'})),null);
  assert.equal(normalizePlan(fixture({days:[{date:'2026-12-07',activities:[{title:'',discipline:'',minutes:10}]}]})),null);
  assert.equal(normalizePlan(fixture({days:[{date:'2026-12-07',activities:[{title:'Resumo',discipline:'Português',minutes:601}]}]})),null);
});

test('signed API accepts only the canonical HMAC, current timestamp, and supported scope',()=>{
  const cfg=syncConfig(previewEnv);
  const good=envelope();
  assert.equal(verifyEnvelope(good,cfg),true);
  assert.equal(verifyEnvelope({...good,signature:'0'.repeat(64)},cfg),false);
  assert.equal(verifyEnvelope({...good,timestamp:String(Date.now()-121000)},cfg),false);
  assert.equal(verifyEnvelope({...good,scope:'leo:unknown'},cfg),false);
  assert.equal(verifyEnvelope({...good,extra:'field'},cfg),false);
});

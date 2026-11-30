import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const data=JSON.parse(await readFile(new URL('../content/amc/admin-m01.json',import.meta.url),'utf8'));
const r=await readFile(new URL('../content/questoes/adm/m21.js',import.meta.url),'utf8');
const c=await readFile(new URL('../content/questoes/adm/m22.js',import.meta.url),'utf8');
const vertical=JSON.parse(await readFile(new URL('../content/amc-fortaleza-verticalized.json',import.meta.url),'utf8'));
function load(s,n){const window={};new Function('window',s)(window);return window.BC_QUESTOES.adm[n];}

test('complemento AMC ensina movimentação funcional municipal com checagem por capítulo',()=>{
 assert.equal(data.review.length,3);assert.equal(data.complete.length,3);
 assert.ok(data.review.every(x=>x.html.includes('<details><summary>Check rápido</summary>')));
 assert.ok(data.reviewCheck.includes('<ol>'));assert.ok(data.leiEmDia.length>=2);
});
test('questões de revisão e conteúdo completo são autorais, comentadas e equilibradas',()=>{
 for(const [s,n] of [[r,21],[c,22]]){const qs=load(s,n);assert.equal(qs.length,10);assert.ok(qs.every(q=>q.origem==='autoral'&&q.options.length===5&&q.explanation&&q.lawRef));assert.ok(new Set(qs.map(q=>q.answer)).size>=4);}
});
test('seis lacunas administrativas ficam cobertas por módulos existentes e complemento necessário',()=>{
 const s=vertical.subjects.find(x=>x.id==='amc-adm');
 for(const id of ['amc-adm-01','amc-adm-03','amc-adm-05','amc-adm-06','amc-adm-07','amc-adm-09'])assert.ok(s.syllabus.find(x=>x.id===id).links.some(l=>l.scope==='full'));
 assert.equal(s.syllabus.filter(x=>x.links.some(l=>l.scope==='full')).length,s.syllabus.length);
});

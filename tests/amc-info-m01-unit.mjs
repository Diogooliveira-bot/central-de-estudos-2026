import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const data=JSON.parse(await readFile(new URL('../content/amc/info-m01.json',import.meta.url),'utf8'));
const r=await readFile(new URL('../content/questoes/info/m14.js',import.meta.url),'utf8');
const c=await readFile(new URL('../content/questoes/info/m15.js',import.meta.url),'utf8');
const vertical=JSON.parse(await readFile(new URL('../content/amc-fortaleza-verticalized.json',import.meta.url),'utf8'));
function load(src,n){const window={};new Function('window',src)(window);return window.BC_QUESTOES.info[n];}
test('o complemento de Informática usa linguagem inicial e cobre as lacunas verificadas',()=>{
 assert.equal(data.review.length,2);assert.equal(data.complete.length,2);assert.ok(data.review.every(x=>x.html.includes('<details><summary>Check rápido</summary>')));assert.ok(data.reviewCheck.includes('<ol>'));assert.ok(data.sources.every(x=>x.url.startsWith('https://')));
});
test('as duas versões têm 10 questões autorais comentadas com respostas distribuídas',()=>{
 for(const [src,n] of [[r,14],[c,15]]){const qs=load(src,n);assert.equal(qs.length,10);assert.ok(qs.every(q=>q.origem==='autoral'&&q.options.length===5&&q.explanation&&q.lawRef));assert.ok(new Set(qs.map(q=>q.answer)).size>=4);}
});
test('os seis tópicos de Informática têm cobertura integral e as lacunas recebem o módulo AMC',()=>{
 const s=vertical.subjects.find(x=>x.id==='amc-info');assert.equal(s.syllabus.filter(t=>t.links.some(l=>l.scope==='full')).length,11);
 for(const id of ['amc-info-01','amc-info-02','amc-info-03','amc-info-05','amc-info-06','amc-info-08'])assert.ok(s.syllabus.find(t=>t.id===id).links.some(l=>l.scope==='full'));
 assert.ok(s.syllabus.find(t=>t.id==='amc-info-06').links.some(l=>l.moduleId==='info-m01'));
});

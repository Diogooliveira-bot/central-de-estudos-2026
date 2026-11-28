import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const data=JSON.parse(await readFile(new URL('../content/amc/traffic-m04.json',import.meta.url),'utf8'));
const review=await readFile(new URL('../content/questoes/transito/m07.js',import.meta.url),'utf8');
const complete=await readFile(new URL('../content/questoes/transito/m08.js',import.meta.url),'utf8');
const vertical=JSON.parse(await readFile(new URL('../content/amc-fortaleza-verticalized.json',import.meta.url),'utf8'));

function get(src){const window={};new Function('window',src)(window);return window.BC_QUESTOES.transito;}

test('M04 explica o CTB de forma progressiva e integra Lei em Dia e checagens',()=>{
 assert.equal(data.review.length,5);assert.equal(data.complete.length,5);
 assert.ok(data.review.every(c=>c.html.includes('<details><summary>Check rápido</summary>')));
 assert.ok(data.reviewCheck.includes('<ol>'));assert.ok(data.leiEmDia.length);
});
test('M04 possui 10 questões autorais comentadas em cada versão, com gabaritos distribuídos',()=>{
 for(const [src,n] of [[review,7],[complete,8]]){const qs=get(src)[n];assert.equal(qs.length,10);assert.ok(qs.every(q=>q.origem==='autoral'&&q.options.length===5&&q.explanation&&q.lawRef));assert.ok(new Set(qs.map(q=>q.answer)).size>=4);}
});
test('o tópico CTB usa material compartilhado e o complemento AMC',()=>{
 const s=vertical.subjects.find(x=>x.id==='amc-transito');const t=s.syllabus.find(x=>x.id==='amc-transito-01');
 assert.ok(t.links.some(l=>l.moduleId==='m06'&&l.subjectId==='legesp'));
 assert.ok(t.links.some(l=>l.moduleId==='traffic-m04'&&l.scope==='full'));
 assert.equal(s.syllabus.filter(x=>x.links.some(l=>l.scope==='full')).length,19);
});

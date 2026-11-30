import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const json=JSON.parse(await readFile(new URL('../content/amc/traffic-m03.json',import.meta.url),'utf8'));
const qR=await readFile(new URL('../content/questoes/transito/m05.js',import.meta.url),'utf8');
const qC=await readFile(new URL('../content/questoes/transito/m06.js',import.meta.url),'utf8');
const vertical=JSON.parse(await readFile(new URL('../content/amc-fortaleza-verticalized.json',import.meta.url),'utf8'));
function load(src,n){const window={};new Function('window',src)(window);return window.BC_QUESTOES.transito[n];}

test('M03 ensina fiscalização em linguagem inicial, com capítulos completos e check por capítulo',()=>{
 assert.equal(json.review.length,4);assert.equal(json.complete.length,4);
 assert.ok(json.review.every(c=>c.html.includes('<details><summary>Check rápido</summary>')));
 assert.ok(json.reviewCheck.includes('<ol>'));assert.ok(json.leiEmDia.length>=2);
});
test('M03 apresenta 10 questões autorais por versão com gabaritos variados e comentários',()=>{
 for(const [src,n] of [[qR,5],[qC,6]]){const q=load(src,n);assert.equal(q.length,10);assert.ok(q.every(x=>x.origem==='autoral'&&x.explanation&&x.lawRef&&x.options.length===5));assert.ok(new Set(q.map(x=>x.answer)).size>=4);}
});
test('M03 vincula exatamente os tópicos de fiscalização cobertos no Edital Vertical',()=>{
 const t=vertical.subjects.find(s=>s.id==='amc-transito').syllabus;const links=t.filter(x=>x.links.some(l=>l.moduleId==='traffic-m03'&&l.scope==='full')).map(x=>x.id).sort();
 assert.deepEqual(links,['amc-transito-06','amc-transito-08','amc-transito-15','amc-transito-17']);
});

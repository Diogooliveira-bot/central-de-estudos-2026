import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadModule } from '../lib/questoes-handler.js';
const text=async file=>await readFile(new URL(file,import.meta.url),'utf8');
const data=JSON.parse(await text('../content/amc/ethics-m01.json'));
test('M01 de Ética AMC contém revisão, conteúdo completo e lei oficial sem expor gabaritos ao cliente',()=>{
  assert.equal(data.review.length,8);assert.equal(data.complete.length,8);
  assert.ok(data.sources.some(s=>s.url==='https://sapl.fortaleza.ce.leg.br/ta/4186/text'));
  assert.equal('reviewQuestions' in data,false);assert.equal('completeQuestions' in data,false);
  assert.ok(data.review.every(c=>c.html.includes('<p>')));assert.ok(data.complete.every(c=>c.html.includes('<p>')));
});
test('os oito capítulos de Revisão Guiada funcionam como primeira aula e terminam com prática',()=>{
  for(const chapter of data.review){
    const html=chapter.html;
    const plain=html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    assert.match(plain,/^O que (é|são|significa)|^O que o tema estuda/i,chapter.title);
    assert.match(plain,/Exemplo|Por exemplo|Imagine|situação do cotidiano/i,chapter.title);
    assert.match(html,/Check|Teste|Compreensão/i,chapter.title);
  }
});
test('questões autorais de revisão e conteúdo completo seguem o banco protegido e usam cinco alternativas equilibradas',async()=>{
 for(const n of [1,2]){const qs=await loadModule('etica',n);assert.equal(qs.length,10);assert.ok(qs.every(q=>q.options.length===5&&q.origem==='autoral-ia'&&q.explanation.length>=150));const counts=[0,0,0,0,0];qs.forEach(q=>counts[q.answer]++);assert.deepEqual(counts,[2,2,2,2,2]);}
});
test('os oito assuntos específicos de Ética apontam para o módulo AMC',async()=>{
 const vertical=JSON.parse(await text('../content/amc-fortaleza-verticalized.json'));
 const ethics=vertical.subjects.find(s=>s.id==='amc-etica');assert.equal(ethics.syllabus.length,8);
 assert.ok(ethics.syllabus.every(t=>t.links.some(l=>l.subjectId==='amc'&&['ethics-m01','ethics-m02'].includes(l.moduleId)&&l.status==='approved'&&l.scope==='full')));
});

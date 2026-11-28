import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const vertical=JSON.parse(await readFile(new URL('../content/amc-fortaleza-verticalized.json',import.meta.url),'utf8'));
const traffic=vertical.subjects.find(subject=>subject.id==='amc-transito');

test('AMC separa referência histórica de atos de trânsito vigentes verificados',()=>{
  assert.equal(vertical.currentStage.startsWith('Pré-edital.'),true);
  assert.equal(traffic.syllabus.length,19);
  const audit=vertical.legalAudit;
  assert.ok(audit.items.some(item=>item.reference.includes('24/1998')&&item.currentNorm.includes('968/2022')&&item.status==='substituída'));
  assert.ok(audit.items.some(item=>item.reference.includes('432/2013')&&item.currentNorm.includes('1.031/2026')&&item.status==='revogada'));
  assert.ok(audit.items.some(item=>item.reference.includes('789/2020')&&item.currentNorm.includes('1.020/2025')&&item.status==='revogada'));
  assert.ok(audit.items.some(item=>item.reference.includes('985/2022')&&item.status==='vigente-com-alteracao'));
  for(const item of audit.items){
    assert.match(item.url,/^https:\/\//);
    const topic=traffic.syllabus.find(entry=>entry.id===item.historicalTopicId);
    assert.equal(topic?.currentNorm,item.currentNorm);
    assert.equal(topic?.legalStatus,item.status);
  }
  assert.equal(traffic.syllabus.filter(topic=>topic.links.some(link=>link.scope==='full'&&link.status==='approved')).length,18);
  assert.equal(traffic.syllabus.find(topic=>topic.id==='amc-transito-01').links.some(link=>link.scope==='partial'),true);
  assert.equal(traffic.syllabus.find(topic=>topic.id==='amc-transito-16').links.some(link=>link.moduleId==='traffic-m01'&&link.scope==='full'),true);
});

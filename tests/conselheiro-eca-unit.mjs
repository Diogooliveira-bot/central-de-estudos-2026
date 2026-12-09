import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { JSDOM } from 'jsdom';
const read = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const lei = JSON.parse(read('content/conselheiro-tutelar/eca-lei-em-dia.json'));

test('Lei em Dia do ECA: 11 módulos com itens conferidos', () => {
  const ids = Object.keys(lei.modules).sort();
  assert.deepEqual(ids, Array.from({ length: 11 }, (_, i) => 'eca-m' + String(i + 1).padStart(2, '0')));
  for (const id of ids) {
    assert.ok(lei.modules[id].title && lei.modules[id].items.length >= 6, id);
    for (const it of lei.modules[id].items) assert.ok(it.article && it.text, id);
  }
});

test('leitor do Conselheiro abre a Lei em Dia e o botão chama as questões do módulo', async () => {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://app.test/' });
  const w = dom.window;
  w.fetch = async () => ({ ok: true, json: async () => lei });
  let aberto = null;
  w.BCQuestoesArea = { openModule: (d, n) => { aberto = [d, n]; } };
  w.eval(read('ui/conselheiro-eca-v1.js'));
  assert.equal(await w.ConselheiroECA.open(6), true);
  const host = w.document.getElementById('conselheiroEcaDialog');
  assert.equal(host.hidden, false);
  assert.match(host.textContent, /Conselho Tutelar/);
  assert.ok(host.querySelectorAll('li').length >= 6);
  host.querySelector('button.primary').click();
  assert.deepEqual(aberto, ['eca', 6]);
  assert.equal(host.hidden, true);
});

test('Edital Vertical roteia módulos eca para o leitor do Conselheiro', () => {
  const s = read('ui/exam-verticalized-v1.js');
  assert.match(s, /disciplineId==='eca'&&\/\^eca-m\\d\{2\}\$\/\.test\(moduleId\)/);
  assert.match(s, /target\.subjectId==='eca'&&\/\^eca-m\\d\{2\}\$\/\.test\(target\.moduleId\)/);
  assert.match(s, /eca:\/\^eca-m\(\\d\{2\}\)\$\//);
});

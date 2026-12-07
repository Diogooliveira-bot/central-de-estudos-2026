import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

function boot() {
  const dom = new JSDOM('<!doctype html><body><div id="agendaEditor"></div></body>', { runScripts: 'outside-only', url: 'https://example.test/' });
  const w = dom.window;
  const labels = { pt:'português', cf:'constitucional', adm:'administrativo', penal:'penal', cpp:'processual penal' };
  w.CentralStudentUX = {
    byId: (id) => w.document.getElementById(id), setText() {}, localDate: () => '2026-12-07',
    escapeHTML: (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c])),
    subjectId: (v) => { const t = String(v || '').toLowerCase(); return Object.keys(labels).find((id) => t === id) || ''; },
    register() {},
  };
  w.eval(readFileSync('ui/student-plan-v3.js', 'utf8'));
  return w;
}

test('tarefa da agenda vira botões que abrem leitura, questões e Lei em Dia', () => {
  const w = boot();
  const cases = [
    [{ discipline:'penal', task:'M03 Teoria do crime — ler teoria completa (30 min)' }, 'penal', 3, ['read']],
    [{ discipline:'adm', task:'Resolver 10 questões do módulo 2' }, 'adm', 2, ['questions']],
    [{ discipline:'cpp', task:'Lei em Dia M01 — 10 artigos' }, 'cpp', 1, ['law']],
    [{ discipline:'cf', task:'Ler M05 e resolver 10 questões' }, 'cf', 5, ['questions', 'read']],
  ];
  for (const [task, subject, n, actions] of cases) {
    const info = w.BCAgendaLinks.taskActions(task);
    assert.equal(info.subject, subject); assert.equal(info.n, n); assert.deepEqual([...info.actions], actions);
  }
});

test('botões chamam a ferramenta certa', () => {
  const w = boot();
  const calls = [];
  w.openEmbeddedTool = (...a) => calls.push(['tool', ...a.slice(0, 2)]);
  w.BCQuestoesArea = { openModule: (d, n) => calls.push(['q-mod', d, n]), openDiscipline: (d) => calls.push(['q-disc', d]), openHub: () => calls.push(['q-hub']) };
  w.BCAgendaLinks.run('law', 'cpp', 1);
  w.BCAgendaLinks.run('questions', 'adm', 2);
  w.BCAgendaLinks.run('questions', 'adm', 0);
  w.BCAgendaLinks.run('questions', '', 0);
  assert.equal(JSON.stringify(calls), JSON.stringify([['tool', 'decorando', { discipline:'cpp', module:1 }], ['q-mod', 'adm', 2], ['q-disc', 'adm'], ['q-hub']]));
});

test('o HTML do botão leva disciplina e módulo', () => {
  const w = boot();
  const html = w.BCAgendaLinks.buttons({ discipline:'adm', task:'10 questões do módulo 4' });
  assert.match(html, /data-agenda-link="questions"/); assert.match(html, /data-agenda-subject="adm"/); assert.match(html, /data-agenda-module="4"/);
});

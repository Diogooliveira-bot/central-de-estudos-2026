import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { protectedAsset } from '../lib/protected-content.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const codes = Array.from({ length: 33 }, (_, i) => String(i + 1).padStart(2, '0'));

test('Trânsito: JSON-fonte (com gabarito e Lei em Dia) nunca é entregue ao navegador', () => {
  for (const c of codes) assert.deepEqual(protectedAsset(`/content/transito/transito-m${c}.json`), { kind: 'blocked' }, c);
  assert.equal(protectedAsset('/content/transito/transito-m34.json'), null);
});

test('Trânsito: Lei em Dia por módulo exige a teoria completa', () => {
  for (const c of codes) assert.deepEqual(protectedAsset(`/content/transito/lei-em-dia/transito-m${c}-lei-em-dia.json`), { kind: 'file', feature: 'theory.complete' }, c);
});

test('Service worker não guarda os arquivos protegidos de Trânsito', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  const m = sw.match(/function protectedContentPath\([^)]*\)\{[\s\S]*?\n\}/);
  assert.ok(m, 'função protectedContentPath não encontrada');
  const fn = new Function('path', m[0].replace(/^function protectedContentPath\([^)]*\)/, '').replace(/^\{/, '').replace(/\}$/, ''));
  for (const c of codes) {
    assert.equal(!!fn(`/content/transito/transito-m${c}.json`), true, `fonte m${c}`);
    assert.equal(!!fn(`/content/transito/lei-em-dia/transito-m${c}-lei-em-dia.json`), true, `lei m${c}`);
  }
});

test('Trânsito: projeções públicas não contêm perguntas, gabaritos nem Lei em Dia', () => {
  for (const c of codes) {
    const file = path.join(root, `content/transito/transito-m${c}-study-content.json`);
    if (!fs.existsSync(file)) continue;
    const j = JSON.parse(fs.readFileSync(file, 'utf8'));
    for (const k of ['questions', 'leiEmDia', 'audit']) assert.equal(Object.hasOwn(j, k), false, `${c}: ${k}`);
  }
});

test('Trânsito: arquivos de Lei em Dia têm 33 módulos, 170 itens e nada de gabarito', () => {
  let total = 0;
  for (const c of codes) {
    const j = JSON.parse(fs.readFileSync(path.join(root, `content/transito/lei-em-dia/transito-m${c}-lei-em-dia.json`), 'utf8'));
    assert.equal(j.moduleId, `ctb-${c}`);
    assert.ok(j.items.length >= 3 && j.items.length <= 6, c);
    for (const it of j.items) {
      for (const k of ['article', 'text', 'source', 'checkedAt', 'status']) assert.ok(it[k], `${c} ${k}`);
      assert.ok(/^https:\/\//.test(it.source), `${c} fonte`);
      assert.equal(Object.hasOwn(it, 'answer'), false);
    }
    total += j.items.length;
  }
  assert.equal(total, 170);
});

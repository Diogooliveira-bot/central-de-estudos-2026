import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { validarTudo, validarModulo, DISCIPLINAS, MODULOS } from '../tools/questoes-lib.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('banco de questões: catálogo compartilhado e complementos autorais AMC', () => {
  const { erros, indice, total } = validarTudo(root);
  assert.deepEqual(erros, []);
  for (const d of Object.keys(DISCIPLINAS)) assert.equal(indice[d].length, MODULOS[d], `${d}: faltam módulos publicados`);
  assert.equal(total, 4460); // 3120 (inclui Penal 17×20, Civil 15×20, Processo Penal 22×20 e Processo Civil 20×20) + 990 questões de Certo/Errado de Trânsito (disciplina ctb: 33 módulos × 30: 10 revisão, 10 completo, 10 letra da lei); RLM M02–M15 tem 20 cada
});

test('índice do banco confere com os arquivos (rode "npm run questoes:index" se falhar)', () => {
  const { indice } = validarTudo(root);
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'content/questoes/index.js'), 'utf8'), ctx);
  assert.equal(JSON.stringify(ctx.window.BC_QUESTOES_INDICE), JSON.stringify(indice));
});

test('a conferência barra questões mal formadas', () => {
  const ok = Array.from({ length: 10 }, (_, i) => ({ id: `adm-m03-autoral-${String(i + 1).padStart(2, '0')}`, origem: 'autoral-ia', q: 'Enunciado de teste com tamanho suficiente ' + i, options: ['a1', 'b2', 'c3', 'd4', 'e5'].map(x => x + ' alternativa ' + i), answer: [0, 1, 2, 3, 4, 0, 1, 2, 3, 4][i], explanation: 'Comentário completo. '.repeat(10), lawRef: 'Lei 9.784/1999 (Lei do Processo Administrativo Federal)' }));
  assert.deepEqual(validarModulo('adm', 3, ok), []);
  const ruins = structuredClone(ok);
  ruins[0].options[1] = ruins[0].options[0];            // alternativas repetidas
  ruins[1].origem = 'banca';                              // banca sem metadados
  ruins[2].explanation = 'Segundo a Lei 9.784/1999 isso vale.'.repeat(6); // lei sem nome
  ruins[3].banca = 'FGV';                                 // autoral com banca
  const erros = validarModulo('adm', 3, ruins).join('\n');
  assert.match(erros, /alternativas diferentes/);
  assert.match(erros, /exige o campo banca/);
  assert.match(erros, /sem o nome da lei/);
  assert.match(erros, /não pode ter banca/);
});

test('carregador: enunciados e correção vêm do servidor; sem gabarito no cliente', async () => {
  const w = {};
  const ctx = { window: w, URL };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'content/questoes/index.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'content/questoes/adm/m03.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'content/questoes/adm/m21.js'), 'utf8'), ctx);
  const { installFakeQuestoesApi } = await import('./helpers/fake-questoes-api.mjs');
  const api = installFakeQuestoesApi(w, { plan: 'free', limit: 2 });
  ctx.fetch = w.fetch;
  vm.runInContext(fs.readFileSync(path.join(root, 'ui/questoes-bank-v1.js'), 'utf8'), ctx);
  const B = w.BCQuestoes;
  assert.equal(B.has('adm', 3), true);
  assert.equal(B.has('adm', 21), true);
  assert.equal(B.modulos('rlm').length, 15);
  assert.equal(B.modulos('info').length, 15);
  const itens = await B.get('adm', 3);
  assert.equal(itens.length, 20);
  assert.ok(!JSON.stringify(itens).match(/"answer"|"explanation"|"lawRef"/), 'sem gabarito antes de responder');
  assert.equal(B.usage().remaining, 2);
  assert.equal((await B.get('adm', 3)).length, 20);
  assert.equal(api.chamadas.modulo, 1, 'segunda abertura usa o cache do enunciado');
  assert.equal((await B.get('adm', 21)).length, 10);
  const ok = await B.answer('adm', 3, itens[0].id, 0);
  assert.equal(ok.ok, true);
  assert.equal(typeof ok.correct, 'boolean');
  assert.ok(ok.explanation.length > 50);
  assert.equal(B.usage().used, 1);
  await B.answer('adm', 3, itens[1].id, 0);
  const negada = await B.answer('adm', 3, itens[2].id, 0);
  assert.equal(negada.ok, false);
  assert.equal(negada.status, 429);
  assert.equal(B.usage().remaining, 0);
  assert.ok(!('answer' in negada) && !('explanation' in negada));
});

test('ctb (Trânsito, Certo/Errado): 33 módulos × 30, payload público sem gabarito e resposta validada', async () => {
  const { loadModule, projectStatement } = await import('../lib/questoes-handler.js');
  const { erros, indice } = validarTudo(root);
  assert.deepEqual(erros, []);
  assert.equal(indice.ctb.length, 33);
  let total = 0;
  for (let n = 1; n <= 33; n++) {
    const items = await loadModule('ctb', n, root);
    assert.equal(items.length, 30, `ctb m${n}`);
    total += items.length;
    for (const q of items) {
      assert.deepEqual(q.options, ['Certo', 'Errado']);
      const pub = projectStatement(q);
      for (const k of ['answer', 'explanation', 'lawRef', 'audit', 'reviewedAt', 'comment', 'legalBasis']) assert.equal(Object.hasOwn(pub, k), false, `${q.id}: ${k} vazou`);
      assert.equal(pub.type, 'certo_errado');
      assert.ok(/^ctb-\d{2}-cap-\d{2}$/.test(pub.chapterId));
    }
  }
  assert.equal(total, 990);
});

test('validador Certo/Errado barra alternativas e gabaritos inválidos', () => {
  const base = Array.from({ length: 30 }, (_, i) => ({
    id: `ctb-m07-${i < 10 ? 'rg' : i < 20 ? 'cc' : 'll'}-${String((i % 10) + 1).padStart(2, '0')}`, origem: 'autoral-ia', type: 'certo_errado',
    q: 'Afirmativa de teste com tamanho suficiente para passar na validação de enunciado do banco. ' + i,
    options: ['Certo', 'Errado'], answer: i % 2, explanation: (i % 2 === 0 ? 'Certo. ' : 'Errado. ') + 'Comentário de teste com tamanho suficiente para a regra.',
    lawRef: 'CTB, art. 1º', chapterId: 'ctb-07-cap-01', set: i < 10 ? 'review' : i < 20 ? 'complete' : 'lei'
  }));
  assert.deepEqual(validarModulo('ctb', 7, base), []);
  const ruim = structuredClone(base);
  ruim[0].options = ['Certo', 'Errado', 'Talvez'];
  ruim[1].answer = 2;
  ruim[2].set = 'outro';
  assert.ok(validarModulo('ctb', 7, ruim).length >= 3);
});

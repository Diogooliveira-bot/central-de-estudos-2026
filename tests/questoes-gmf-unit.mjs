// Questões do GMF (490): qualidade travada. A auditoria (scripts/auditar-questoes-gmf.mjs) não pode ter ERRO;
// os AVISOS são para olho humano e não bloqueiam. Estrutura, gabarito equilibrado e coerência com a explicação.
import test from 'node:test';
import assert from 'node:assert/strict';
import { auditar, CONJUNTOS } from '../scripts/auditar-questoes-gmf.mjs';

const raiz = new URL('../', import.meta.url).pathname.replace(/\/$/, '');
const resultado = auditar(raiz);

test('490 questões do GMF, sem nenhum erro de estrutura, texto ou duplicidade', () => {
  assert.equal(resultado.total, 490);
  assert.deepEqual(resultado.erros, []);
});

test('gabaritos equilibrados no conjunto e por módulo (nenhuma letra passa de 40%)', () => {
  for (const letra of resultado.geral) assert.ok(letra / resultado.total >= 0.15 && letra / resultado.total <= 0.25, 'distribuição geral ' + resultado.geral.join('/'));
  for (const m of resultado.resumo) assert.ok(Math.max(...m.letras) / m.total <= 0.4, `${m.d} m${m.n}: ${m.letras.join('/')}`);
});

test('sem viés de tamanho nem enunciados quase iguais', () => {
  const vies = resultado.avisos.filter((a) => /mais longa|quase iguais|concentrados/.test(a));
  assert.deepEqual(vies, []);
});

test('toda questão cita a base (lawRef) e a explicação tem corpo suficiente', () => {
  for (const q of resultado.questoes) {
    assert.ok(String(q.lawRef).trim().length >= 8, q.id);
    assert.ok(String(q.explanation).trim().length >= 150, q.id + ' explicação curta');
  }
});

// AMC Fortaleza (Ética e Legislação de Trânsito): mesma auditoria, revisada em 03/12/2026.
const amc = auditar(raiz, CONJUNTOS.amc);
const PADROES_QUEBRADOS = [/;\s*(?:considerando as regras|respeitando a finalidade|sem transformar prefer)/, /\.\?\s*$/, /\bdeve ser confundida\b/];

test('100 questões da AMC, sem erro de estrutura e sem viés de tamanho', () => {
  assert.equal(amc.total, 100);
  assert.deepEqual(amc.erros, []);
  assert.deepEqual(amc.avisos.filter((a) => /mais longa|quase iguais|concentrados/.test(a)), []);
});

test('AMC: nenhuma alternativa com texto sobrando, enunciado quebrado ou alternativa copiada de outra questão', () => {
  const contagem = new Map();
  for (const q of amc.questoes) for (const o of q.options) contagem.set(o, (contagem.get(o) || 0) + 1);
  for (const q of amc.questoes) {
    for (const padrao of PADROES_QUEBRADOS) assert.ok(!padrao.test(q.q) && !q.options.some((o) => padrao.test(o)), `${q.id}: ${padrao}`);
    for (const o of q.options) assert.ok(contagem.get(o) === 1 || /^(Certo|Errado)$/.test(o), `${q.id}: alternativa repetida em outra questão: ${o.slice(0, 50)}`);
  }
});

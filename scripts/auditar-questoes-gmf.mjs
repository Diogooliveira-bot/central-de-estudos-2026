#!/usr/bin/env node
/* Auditoria das questões do GMF (content/questoes/{atual,fortaleza,legesp,dh}/mNN.js).
 *   npm run auditar-questoes-gmf              → resumo em português + lista do que precisa de olho humano
 *   npm run auditar-questoes-gmf -- --json    → mesma coisa em JSON
 *   npm run auditar-questoes-amc              → mesma auditoria para Ética e Trânsito da AMC
 * Regras que BLOQUEIAM (erro): estrutura, gabarito, duplicadas, marcador de rascunho. As demais são AVISOS para revisão humana
 * (risco jurídico/atualidade, gabarito "mais longo", opção que combina mais com a explicação, assunto fora da teoria do módulo). */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import vm from 'node:vm';

const DISCIPLINAS = ['atual', 'fortaleza', 'legesp', 'dh'];
// Outros conjuntos (ex.: AMC): mesma auditoria, com o padrão de id e a teoria próprios. Use --amc na linha de comando.
export const CONJUNTOS = {
  gmf: { disciplinas: DISCIPLINAS, idOk: (d, n, id) => new RegExp(`^${d}-m${String(n).padStart(2, '0')}-autoral-\\d{2}$`).test(id), teoria: true },
  amc: { disciplinas: ['etica', 'transito'], idOk: (d, n, id) => d === 'transito' ? /^amc-(?:transito-m\d{2}|ctb)-[rc]\d{2}$/.test(id) : new RegExp(`^${d}-m${String(n).padStart(2, '0')}-autoral-\\d{2}$`).test(id), teoria: false },
};
const plain = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const palavras = (s) => new Set(plain(s).match(/[a-z0-9]{5,}/g) || []);
const jaccard = (a, b) => { const i = [...a].filter((x) => b.has(x)).length; return i / (a.size + b.size - i || 1); };

function lerQuestoes(root, d, n) {
  const file = join(root, 'content', 'questoes', d, `m${String(n).padStart(2, '0')}.js`);
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(file, 'utf8'), ctx, { timeout: 1000 });
  return ctx.window.BC_QUESTOES?.[d]?.[n] || [];
}
function textoTeoria(root, d, n) {
  const id = 'm' + String(n).padStart(2, '0');
  const partes = [];
  const tentar = (file, chave, sub) => {
    if (!existsSync(file)) return;
    const ctx = { window: {} }; try { vm.runInNewContext(readFileSync(file, 'utf8'), ctx, { timeout: 1000 }); } catch (_) { return; }
    const r = chave === 'bundle' ? ctx.window[sub]?.[d] : ctx.window[chave];
    for (const c of r?.chapters || []) partes.push(c.title, String(c.html || '').replace(/<[^>]*>/g, ' '));
  };
  if (n === 1) {
    tentar(join(root, 'content/gmf/m01-full-v1.js'), 'bundle', 'GMF_M01_FULL');
    tentar(join(root, 'content/gmf/m01-review-v1.js'), 'bundle', 'GMF_M01_REVIEW');
  } else {
    tentar(join(root, 'content/gmf', d, `${id}-full-v1.js`), 'GMF_MODULE_FULL');
    tentar(join(root, 'content/gmf', d, `${id}-review-v1.js`), 'GMF_MODULE_REVIEW');
  }
  return partes.join(' ');
}

export function auditar(root = process.cwd(), conjunto = CONJUNTOS.gmf) {
  const erros = []; const avisos = []; const resumo = []; const todas = [];
  for (const d of conjunto.disciplinas) {
    const dir = join(root, 'content', 'questoes', d);
    for (const f of readdirSync(dir).sort()) {
      const n = Number(f.match(/m(\d+)/)[1]);
      const lista = lerQuestoes(root, d, n);
      const teoria = palavras(conjunto.teoria ? textoTeoria(root, d, n) : '');
      const letras = [0, 0, 0, 0, 0]; let maisLonga = 0;
      lista.forEach((q, i) => {
        const onde = `${d}/m${String(n).padStart(2, '0')} #${i + 1} (${q.id})`;
        todas.push({ ...q, d, n, onde });
        if (!conjunto.idOk(d, n, String(q.id || ''))) erros.push(`${onde}: id fora do padrão`);
        if (String(q.q || '').trim().length < 20) erros.push(`${onde}: enunciado muito curto`);
        if (!Array.isArray(q.options) || q.options.length !== 5 || q.options.some((o) => !String(o || '').trim())) { erros.push(`${onde}: precisa de 5 alternativas preenchidas`); return; }
        if (new Set(q.options.map((o) => plain(o).trim())).size !== 5) erros.push(`${onde}: alternativas repetidas`);
        if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 4) { erros.push(`${onde}: gabarito inválido`); return; }
        if (String(q.explanation || '').trim().length < 60) erros.push(`${onde}: explicação curta demais`);
        if (!String(q.lawRef || '').trim()) erros.push(`${onde}: sem referência (lawRef)`);
        const bruto = JSON.stringify(q);
        if (/\bundefined\b|\[object |\bNaN\b|\bnull\b/.test(bruto)) erros.push(`${onde}: texto com falha de montagem (undefined/null/NaN)`);
        if (/PREENCHER|\bTODO\b|\bFIXME\b|lorem ipsum|<script|onerror=|javascript:/.test(bruto) || /<script|onerror=|javascript:/i.test(bruto)) erros.push(`${onde}: marcador de rascunho ou código no texto`);
        if (/todas as (?:alternativas|anteriores)|nenhuma das (?:alternativas|anteriores)/i.test(plain(q.options.join(' ')))) avisos.push(`${onde}: alternativa "todas/nenhuma das anteriores"`);
        letras[q.answer]++;
        const tam = q.options.map((o) => o.length); if (tam[q.answer] === Math.max(...tam)) maisLonga++;
        // opção que combina mais com a explicação do que o gabarito
        const ex = palavras(q.explanation); const sim = q.options.map((o) => jaccard(palavras(o), ex));
        const melhor = sim.indexOf(Math.max(...sim));
        if (melhor !== q.answer && sim[melhor] > sim[q.answer] + 0.12) avisos.push(`${onde}: a alternativa ${'ABCDE'[melhor]} combina mais com a explicação do que o gabarito (${'ABCDE'[q.answer]})`);
        // risco: números, anos, leis e valores merecem olhar humano
        if (/\b(?:20\d{2}|\d+(?:[.,]\d+)?\s?(?:%|km|mil|anos|dias|meses|salários))\b|lei (?:n[ºo.]|complementar)\s?\d|art\.?\s?\d/i.test(plain(q.q + ' ' + q.options[q.answer] + ' ' + q.explanation))) avisos.push(`${onde}: contém data/número/lei (conferir fonte)`);
        // assunto fora da teoria do módulo
        const chave = [...palavras(q.options[q.answer])].filter((w) => w.length >= 6);
        if (chave.length >= 3 && teoria.size) { const achou = chave.filter((w) => teoria.has(w)).length / chave.length; if (achou < 0.34) avisos.push(`${onde}: o gabarito usa termos que quase não aparecem na teoria do módulo (${Math.round(achou * 100)}%)`); }
      });
      const pior = Math.max(...letras) / (lista.length || 1);
      if (lista.length >= 10 && pior > 0.4) avisos.push(`${d}/m${String(n).padStart(2, '0')}: gabaritos concentrados numa letra (${'ABCDE'[letras.indexOf(Math.max(...letras))]} = ${Math.round(pior * 100)}%)`);
      if (lista.length >= 10 && maisLonga / lista.length > 0.5) avisos.push(`${d}/m${String(n).padStart(2, '0')}: o gabarito é a alternativa mais longa em ${Math.round(maisLonga / lista.length * 100)}% das questões (aluno acerta por tamanho)`);
      resumo.push({ d, n, total: lista.length, letras });
    }
  }
  // duplicadas / quase iguais
  const ps = todas.map((q) => palavras(q.q));
  for (let i = 0; i < todas.length; i++) for (let j = i + 1; j < todas.length; j++) {
    if (plain(todas[i].q).trim() === plain(todas[j].q).trim()) erros.push(`enunciado idêntico: ${todas[i].onde} e ${todas[j].onde}`);
    else if (todas[i].d === todas[j].d && ps[i].size > 6 && jaccard(ps[i], ps[j]) > 0.8) avisos.push(`enunciados quase iguais: ${todas[i].onde} e ${todas[j].onde}`);
  }
  const geral = [0, 0, 0, 0, 0]; todas.forEach((q) => { if (Number.isInteger(q.answer)) geral[q.answer]++; });
  return { total: todas.length, geral, resumo, erros, avisos, questoes: todas };
}

async function main() {
  const r = auditar(process.cwd(), process.argv.includes('--amc') ? CONJUNTOS.amc : CONJUNTOS.gmf);
  if (process.argv.includes('--json')) { console.log(JSON.stringify({ ...r, questoes: undefined }, null, 1)); process.exit(r.erros.length ? 1 : 0); }
  console.log(`Questões auditadas: ${r.total} · gabaritos A..E: ${r.geral.join(' / ')}`);
  for (const x of r.resumo) console.log(`  ${x.d}/m${String(x.n).padStart(2, '0')}: ${x.total} questões · gabaritos ${x.letras.join('/')}`);
  console.log(`\nERROS (bloqueiam): ${r.erros.length}`); r.erros.slice(0, 40).forEach((e) => console.log('  - ' + e));
  console.log(`\nAVISOS (olho humano): ${r.avisos.length}`); r.avisos.slice(0, 60).forEach((e) => console.log('  - ' + e));
  process.exit(r.erros.length ? 1 : 0);
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main();

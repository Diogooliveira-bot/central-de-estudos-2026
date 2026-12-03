// Teste de navegador (conta fictícia): no leitor do Direito Penal M01, uma edição antiga do Editor Premium não pode esconder
// o conteúdo corrigido no código; uma edição atual vale; cópia local velha é limpa; e a chave da edição não "pisca" entre versões.
// Para ver: QA_SHOTS=/pasta node tests/reader-override-browser.mjs
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, join } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(new URL('..', import.meta.url).pathname);
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png' };
let cenario = { role: 'aluno', override: null, soParaId: null };
const pedidosEdicao = [];
const server = createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'); const p = u.pathname;
  const json = (b) => { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify(b)); };
  if (p === '/api/auth') return json({ authenticated: true, user: { id: 'f', name: 'Pessoa Fictícia', role: cenario.role, plan: 'premium' } });
  if (p === '/api/sync') return json({ exists: false });
  if (p === '/api/plans') return json({ role: cenario.role, plan: 'premium', status: 'active', isStaff: cenario.role !== 'aluno', entitlements: {} });
  if (p === '/api/objective') return json({ objectiveId: 'free-study', freeSubjectIds: null, selectedContestIds: [] });
  if (p === '/api/content-editor') {
    if (req.method === 'GET' && u.searchParams.get('id')) {
      pedidosEdicao.push(u.searchParams.get('id'));
      return json(cenario.override && (!cenario.soParaId || cenario.soParaId === u.searchParams.get('id')) ? { exists: true, id: u.searchParams.get('id'), label: 'x', html: cenario.override.html, revision: 5, updatedAt: '2026-11-20T12:00:00Z', baseGen: cenario.override.baseGen } : { exists: false });
    }
    return json({});
  }
  if (p.startsWith('/api/')) return json({});
  const file = resolve(root, '.' + (p === '/' ? '/central-v119.html' : decodeURIComponent(p)));
  try { const d = await readFile(file); res.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' }); res.end(d); } catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
const MARCA = 'TEXTO-DA-EDICAO-SALVA';
const edicao = (baseGen) => ({ html: `<h2>Edição antiga</h2><p>Exigência Significado O que impede ${MARCA}</p>`, baseGen });

async function abrirRevisaoPenal(ctx, nome, botao = 'Revisar conteúdo') {
  const page = await ctx.newPage(); const erros = []; page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(`${base}/central-v119.html?view=home`);
  await page.waitForFunction(() => document.documentElement.dataset.centralReady === 'true', { timeout: 60000 }); await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelectorAll('#studyObjectiveDialog,.study-objective-backdrop').forEach((e) => e.remove()));
  await page.locator('#subjects .subject, [data-study-open-subject]').filter({ hasText: 'Direito Penal' }).first().click();
  await page.waitForSelector('.bc-focus-module-card', { timeout: 20000 });
  await page.locator('.bc-focus-module-card').first().click(); await page.waitForTimeout(2500);
  await page.locator('button:visible', { hasText: botao }).first().click();
  await page.waitForSelector('#bcNativeReaderOverlay .bc-native-article h2', { timeout: 20000 });
  await page.waitForFunction(() => document.getElementById('bcNativeReaderOverlay')?.dataset.bcStandard === '1', { timeout: 8000 });
  await page.waitForTimeout(1800); // dá tempo da edição do servidor chegar
  return { page, erros };
}
const estado = (page) => page.evaluate((marca) => {
  const a = document.querySelector('#bcNativeReaderOverlay .bc-native-article');
  return { tabelas: a.querySelectorAll('table').length, marca: a.textContent.includes(marca), titulo: document.querySelector('#bcNativeReaderOverlay .bc-native-reader-title b').textContent,
    locais: Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((k) => /^base-completa:block-editor:v[23]:/.test(k)), toast: window.__toast || document.querySelector('.bc-block-toast')?.textContent || '' };
}, MARCA);

try {
  const viewport = { width: 1250, height: 1500 };
  // 1) edição ANTIGA (geração 0): o conteúdo novo do código aparece e a edição não é aplicada
  cenario = { role: 'aluno', override: edicao(0) }; pedidosEdicao.length = 0;
  let ctx = await browser.newContext({ viewport, screen: viewport, hasTouch: true, serviceWorkers: 'block' });
  let { page, erros } = await abrirRevisaoPenal(ctx, 'antiga');
  let e = await estado(page);
  assert.equal(e.marca, false, 'edição antiga NÃO pode aparecer');
  assert.ok(e.tabelas > 0, 'o conteúdo novo do código (com tabelas formatadas) aparece');
  assert.equal(e.locais.length, 0, 'nenhuma cópia local da edição antiga fica no aparelho');
  assert.equal(new Set(pedidosEdicao).size, 1, 'a chave da edição é sempre a mesma (sem piscar entre versões): ' + [...new Set(pedidosEdicao)].join(' | '));
  assert.deepEqual(erros, []);
  if (process.env.QA_SHOTS) await page.screenshot({ path: join(process.env.QA_SHOTS, 'leitor-penal-edicao-antiga-ignorada.png') });
  await ctx.close();

  // 2) edição ATUAL (geração vigente): vale, e fica guardada no aparelho para abrir rápido
  cenario = { role: 'aluno', override: edicao(1) };
  ctx = await browser.newContext({ viewport, screen: viewport, hasTouch: true, serviceWorkers: 'block' });
  ({ page, erros } = await abrirRevisaoPenal(ctx, 'atual'));
  e = await estado(page);
  assert.equal(e.marca, true, 'edição da geração atual é aplicada');
  assert.equal(e.locais.filter((k) => k.includes(':v3:')).length, 1, 'cópia local no formato novo (com geração)');
  assert.equal(e.locais.filter((k) => k.includes(':v2:')).length, 0, 'cópia no formato antigo não existe');

  // 3) a edição some do servidor: a cópia local NÃO pode continuar mostrando a versão velha
  await page.close();
  cenario = { role: 'aluno', override: null };
  ({ page, erros } = await abrirRevisaoPenal(ctx, 'sem-edicao'));
  e = await estado(page);
  assert.equal(e.marca, false, 'sem edição no servidor, a cópia local velha não aparece');
  assert.equal(e.locais.length, 0, 'cópia local velha removida');
  await ctx.close();

  // 4) quem edita é avisado quando a edição salva é anterior à atualização do conteúdo
  cenario = { role: 'admin', override: edicao(0) };
  ctx = await browser.newContext({ viewport, screen: viewport, hasTouch: true, serviceWorkers: 'block' });
  // o aviso some em ~2 s; guardamos o texto assim que aparece para o teste não depender da velocidade da máquina
  await ctx.addInitScript(() => { new MutationObserver(() => { const t = document.querySelector('.bc-block-toast'); if (t && t.textContent) window.__toast = t.textContent; }).observe(document, { childList: true, subtree: true, characterData: true }); });
  ({ page } = await abrirRevisaoPenal(ctx, 'admin-antiga'));
  e = await estado(page);
  assert.equal(e.marca, false, 'também para quem edita, vale o conteúdo novo');
  assert.match(e.toast, /edição salva em .* anterior à atualização/, 'aviso para quem edita');
  await ctx.close();
  // 5) uma edição salva na REVISÃO não pode aparecer na TEORIA COMPLETA do mesmo módulo (e vice-versa)
  cenario = { role: 'aluno', override: edicao(1), soParaId: null }; pedidosEdicao.length = 0;
  ctx = await browser.newContext({ viewport, screen: viewport, hasTouch: true, serviceWorkers: 'block' });
  ({ page } = await abrirRevisaoPenal(ctx, 'rev'));
  const idRevisao = [...new Set(pedidosEdicao)][0]; assert.ok(idRevisao);
  assert.equal((await estado(page)).marca, true, 'a edição vale na revisão');
  await page.close();
  cenario.soParaId = idRevisao; pedidosEdicao.length = 0;
  ({ page } = await abrirRevisaoPenal(ctx, 'completo', 'Estudar conteúdo'));
  const idCompleto = [...new Set(pedidosEdicao)][0];
  assert.notEqual(idCompleto, idRevisao, 'revisão e completo usam chaves de edição diferentes');
  assert.equal((await estado(page)).marca, false, 'a edição da revisão NÃO aparece na teoria completa');
  await ctx.close();
  console.log('ok: leitor do Penal: edição antiga ignorada, atual aplicada, cópia velha limpa, chave estável, aviso a editores');
} finally { await browser.close(); server.close(); }

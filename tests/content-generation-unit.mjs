// Geração do conteúdo: edição antiga do Editor Premium não pode esconder correção nova do código.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, mkdtempSync, copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

process.env.AUTH_SECRET = 'geracao-conteudo-' + 'segredo-so-para-testes-20261203';
const { __setDatabaseForTests, createSessionToken, COOKIE_NAME } = await import('../lib/auth.js');
const { default: handler } = await import('../api/content-editor.js');
const { disciplinaDoArquivo, lerGeracoes, subirGeracao } = await import('../scripts/geracao-conteudo.mjs');

const source = readFileSync(new URL('../ui/content-generation-v1.js', import.meta.url), 'utf8');
function carregar(html) {
  const dom = new JSDOM(`<body>${html}</body>`, { runScripts: 'outside-only' });
  dom.window.eval(source);
  return { G: dom.window.BCContentGeneration, overlay: dom.window.document.querySelector('[data-overlay]'), dom };
}
const leitor = (subtitulo, extra = '') => `<div data-overlay class="bc-native-reader-overlay" ${extra}><div class="bc-native-reader-title"><b>Título do módulo</b><small>${subtitulo}</small></div></div>`;

test('descobre a disciplina do leitor pelo subtítulo padrão', () => {
  const casos = [
    ['DIREITO PENAL · MÓDULO 01 · VERSÃO DE REVISÃO', 'penal'], ['DIREITO PROCESSUAL PENAL · MÓDULO 02 · TEORIA COMPLETA', 'cpp'],
    ['DIREITO CONSTITUCIONAL · MÓDULO 03 · RESUMIDO', 'cf'], ['DIREITO ADMINISTRATIVO · MÓDULO 01 · COMPLETO', 'adm'],
    ['CONHECIMENTOS SOBRE FORTALEZA · MÓDULO 01 · VERSÃO DE REVISÃO', 'gmf'], ['ASSUNTO DESCONHECIDO · MÓDULO 01', ''],
  ];
  for (const [subtitulo, esperado] of casos) {
    const { G, overlay } = carregar(leitor(subtitulo));
    assert.equal(G.disciplineOf(overlay), esperado, subtitulo);
  }
});

test('edição de geração menor que a atual não vale; igual ou maior vale; sem disciplina vale sempre', () => {
  const { G } = carregar(leitor('DIREITO PENAL · MÓDULO 01'));
  assert.ok(G.current('penal') >= 1);
  assert.equal(G.isCurrent('penal', 0), false, 'edição antiga (sem geração) é ignorada');
  assert.equal(G.isCurrent('penal', G.current('penal')), true);
  assert.equal(G.isCurrent('penal', G.current('penal') + 1), true);
  assert.equal(G.isCurrent('', 0), true);
  assert.equal(G.isCurrent('inexistente', undefined), true);
});

test('arquivos de conteúdo pertencem à disciplina certa; questões e catálogo não contam', () => {
  assert.equal(disciplinaDoArquivo('content/penal/leituras-20261111-01-04.js'), 'penal');
  assert.equal(disciplinaDoArquivo('content/cpp/leituras-20261111-01-05.js'), 'cpp');
  assert.equal(disciplinaDoArquivo('content/cf/m05-teoria-guiada-data.js'), 'cf');
  assert.equal(disciplinaDoArquivo('content/gmf/fortaleza/m02-full-v1.js'), 'gmf');
  assert.equal(disciplinaDoArquivo('content/gmf/course-catalog-v1.js'), '');
  assert.equal(disciplinaDoArquivo('content/questoes/penal/m01.js'), '');
  assert.equal(disciplinaDoArquivo('ui/qualquer.js'), '');
});

test('nova-versao sobe a geração só da disciplina pedida, mantendo o formato', () => {
  const dir = mkdtempSync(join(tmpdir(), 'geracao-'));
  try {
    const copia = join(dir, 'gen.js');
    copyFileSync(new URL('../ui/content-generation-v1.js', import.meta.url), copia);
    const antes = lerGeracoes(readFileSync(copia, 'utf8'));
    assert.deepEqual(subirGeracao(['penal', 'penal', 'desconhecida'], copia), ['penal']);
    const depois = lerGeracoes(readFileSync(copia, 'utf8'));
    assert.equal(depois.penal, antes.penal + 1);
    for (const k of Object.keys(antes)) if (k !== 'penal') assert.equal(depois[k], antes[k], k);
    const contexto = { window: {} }; vm.runInNewContext(readFileSync(copia, 'utf8'), contexto);
    assert.ok(contexto.window.BCContentGeneration, 'o arquivo continua válido');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

function bancoFalso({ baseGen = 0 } = {}) {
  const log = [];
  const sql = async (strings, ...values) => {
    const text = strings.join('?').replace(/\s+/g, ' ').trim();
    log.push({ text, values });
    if (/^(CREATE|ALTER)/i.test(text)) return [];
    if (/FROM central_users WHERE user_id/i.test(text)) return [{ user_id: 'u1', name: 'Editor', email: 'e@example.test', role: 'admin', active: true, session_version: 1 }];
    if (/free_enabled/i.test(text)) return [{ user_id: 'u1', role: 'admin', active: true, free_enabled: true, premium_enabled: true }];
    if (/SELECT content_id,label,html,revision,updated_at,base_gen FROM central_content_overrides/i.test(text)) {
      return [{ content_id: 'reader:abc', label: 'x', html: '<p>edição</p>', revision: 3, updated_at: '2026-11-20T10:00:00Z', base_gen: baseGen }];
    }
    if (/WITH published AS/i.test(text)) return [{ revision: 4, updated_at: '2026-12-03T10:00:00Z' }];
    return [];
  };
  return { sql, log };
}
const pedido = (method, query = {}, body = undefined) => ({
  method, query, body, headers: { 'content-type': 'application/json', host: 'app.test', origin: 'https://app.test', 'sec-fetch-site': 'same-origin',
    cookie: `${COOKIE_NAME}=${encodeURIComponent(createSessionToken({ user_id: 'u1', email: 'e@example.test', name: 'Editor', role: 'admin', session_version: 1 }, 600))}` },
});
const resposta = () => { const r = { headers: {}, setHeader(k, v) { r.headers[k] = v; }, end(b) { r.body = b; } }; return r; };

test('servidor devolve a geração (base_gen) da edição salva', async () => {
  const banco = bancoFalso({ baseGen: 0 }); __setDatabaseForTests(banco.sql);
  try {
    const res = resposta(); await handler(pedido('GET', { id: 'reader:abc' }), res);
    const j = JSON.parse(res.body);
    assert.equal(j.exists, true); assert.equal(j.baseGen, 0);
    assert.ok(banco.log.some((q) => /ADD COLUMN IF NOT EXISTS base_gen/.test(q.text)), 'a coluna é criada');
  } finally { __setDatabaseForTests(null); }
});

test('servidor grava a geração enviada pelo editor (e 0 se vier inválida)', async () => {
  for (const [enviado, esperado] of [[7, 7], [-1, 0], ['x', 0], [undefined, 0]]) {
    const banco = bancoFalso(); __setDatabaseForTests(banco.sql);
    try {
      const req = pedido('POST', {}); req[Symbol.asyncIterator] = undefined;
      req.body = { id: 'reader:abc', label: 'x', html: '<p>nova edição</p>', baseGen: enviado };
      const res = resposta(); await handler(req, res);
      const publicado = banco.log.find((q) => /WITH published AS/i.test(q.text));
      assert.ok(publicado, 'publicou');
      assert.ok(/base_gen/.test(publicado.text));
      assert.ok(publicado.values.includes(esperado), `geração gravada ${esperado} para ${enviado}`);
    } finally { __setDatabaseForTests(null); }
  }
});

test('o app aplica a regra: espera o padrão do leitor, ignora edição antiga e limpa cópia local velha', () => {
  const visual = readFileSync(new URL('../ui/visual-editor-v1.js', import.meta.url), 'utf8');
  assert.match(visual, /function standardReady\(o\)/);
  assert.match(visual, /if\(!standardReady\(overlay\)\)\{setTimeout\(scan,100\);return\}/);
  assert.match(visual, /isCurrentEdit\(overlay,r\.baseGen\)/);
  assert.match(visual, /if\(!r\)\{[^}]*removeSaved\(overlay\)/);
  assert.match(visual, /baseGen:genOf\(o\)\.gen/);
  const premium = readFileSync(new URL('../ui/editor-premium-v1.js', import.meta.url), 'utf8');
  assert.match(premium, /baseGen:window\.BCContentGeneration/);
  assert.match(premium, /remote\.baseGen/);
  const boot = readFileSync(new URL('../central-v119.html', import.meta.url), 'utf8');
  assert.ok(boot.indexOf('content-generation-v1.js') > 0 && boot.indexOf('content-generation-v1.js') < boot.indexOf('visual-editor-v1.js'), 'geração carrega antes do editor');
  assert.ok(JSON.parse(readFileSync(new URL('../central-offline-files-v66172.json', import.meta.url), 'utf8')).files.some((f) => f.startsWith('/ui/content-generation-v1.js')));
});

test('revisão e teoria completa do mesmo módulo têm chaves de edição diferentes (sem mostrar uma na outra)', () => {
  for (const arquivo of ['../ui/visual-editor-v1.js', '../ui/editor-premium-v1.js']) {
    const src = readFileSync(new URL(arquivo, import.meta.url), 'utf8');
    const corpo = /function stableIdentity\(o\)\s*\{[\s\S]*?\n\}/.exec(src)[0];
    const identidade = new Function('hash', `${corpo.replace(/identity\(o\)/g, 'location.pathname')}; return stableIdentity;`);
    const dom = new JSDOM('<body></body>', { url: 'https://app.test/x' });
    global.location = dom.window.location;
    const chave = (sub, aria = '') => {
      const d = new JSDOM(`<body><div class="bc-native-reader-overlay" aria-label="${aria}"><div class="bc-native-reader-title"><b>Direito Penal</b><small>${sub}</small></div></div></body>`).window.document.querySelector('div');
      return identidade()(d);
    };
    const rev = chave('DIREITO PENAL · MÓDULO 03 · VERSÃO DE REVISÃO'), comp = chave('DIREITO PENAL · MÓDULO 03 · TEORIA COMPLETA');
    assert.notEqual(rev, comp, arquivo);
    assert.match(rev, /\|review$/); assert.match(comp, /\|full$/);
    assert.notEqual(chave('Módulo 3 · Conteúdo resumido'), chave('Módulo 3 · Conteúdo completo'), arquivo);
    assert.equal(chave('DIREITO PENAL · MÓDULO 03 · VERSÃO DE REVISÃO'), rev, 'estável');
  }
});

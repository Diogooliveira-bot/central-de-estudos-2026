import test from 'node:test';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {protectedAsset} from '../lib/protected-content.js';
import {validarModulo, DISCIPLINAS, MODULOS} from '../tools/questoes-lib.mjs';
import {loadModule, projectStatement, GMF_QUESTIONS_RELEASED, gmfQuestionsBlocked, createQuestoesHandler} from '../lib/questoes-handler.js';

const root = new URL('../', import.meta.url);
const read = name => readFileSync(new URL(name, root), 'utf8');
function execFile(name) {
  const sandbox = {window:{}};
  vm.runInNewContext(read(name), sandbox, {timeout:1000});
  return sandbox.window;
}
const ids=['atual','fortaleza','legesp','dh'];

test('catálogo GMF estrutural pode ser servido sem expor materiais de estudo', () => {
  assert.equal(protectedAsset('/content/gmf/course-catalog-v1.js'), null);
  assert.deepEqual(protectedAsset('/content/gmf/atual/m02-full-v1.js'),
    {kind:'file',feature:'theory.complete'});
  assert.deepEqual(protectedAsset('/content/gmf/atual/m02-review-v1.js'),
    {kind:'file',feature:'theory.summary'});
  assert.match(read('scripts/build-vercel-output.mjs'), /protectedAsset/);
});

test('M01: revisão autenticada e teoria premium nunca compõem arquivos públicos', () => {
  assert.deepEqual(protectedAsset('/content/gmf/m01-review-v1.js'),
    {kind:'file',feature:'theory.summary'});
  assert.deepEqual(protectedAsset('/content/gmf/m01-full-v1.js'),
    {kind:'file',feature:'theory.complete'});
  for (const disc of ids) assert.ok(MODULOS[disc]>=4&&DISCIPLINAS[disc]);
  assert.match(read('scripts/build-vercel-output.mjs'), /protectedAsset/);
});

test('M01: 4 teorias e 4 revisões com fontes e capítulos em todos os casos', () => {
  const full=execFile('content/gmf/m01-full-v1.js').GMF_M01_FULL;
  const review=execFile('content/gmf/m01-review-v1.js').GMF_M01_REVIEW;
  assert.deepEqual(Object.keys(full).sort(),ids.slice().sort());
  assert.deepEqual(Object.keys(review).sort(),ids.slice().sort());
  for(const disc of ids){
    assert.ok(full[disc].chapters.length>=4);
    assert.ok(review[disc].chapters.length>=3);
    assert.ok(full[disc].resources.length>0);
    for(const c of full[disc].chapters.concat(review[disc].chapters)){
      assert.ok(c.title.length>=8);
      assert.ok(c.html.length>=160);
      assert.match(c.html, /<p>/);
      assert.doesNotMatch(c.html, /<script|onerror=|javascript:/i);
    }
    assert.ok(full[disc].resources.every(r=>r.url.startsWith('https://')));
  }
});

test('Atualidades M02-M06: materiais separados e assets protegidos por modalidade', () => {
  const moduleIds=['m02','m03','m04','m05','m06'];
  for(const module of moduleIds){
    const full=execFile('content/gmf/atual/'+module+'-full-v1.js').GMF_MODULE_FULL;
    const review=execFile('content/gmf/atual/'+module+'-review-v1.js').GMF_MODULE_REVIEW;
    assert.equal(full.subject,'atual');assert.equal(full.module,module);
    assert.equal(review.subject,'atual');assert.equal(review.module,module);
    assert.ok(full.chapters.length>=4);assert.ok(review.chapters.length>=3);
    assert.ok(full.resources.length>=3);assert.ok(review.resources.length>=3);
    for(const chapter of [...full.chapters,...review.chapters]){
      assert.ok(chapter.html.length>=160);
      assert.match(chapter.html,/<p>/);
      assert.doesNotMatch(chapter.html,/<script|onerror=|javascript:/i);
    }
    assert.deepEqual(protectedAsset('/content/gmf/atual/'+module+'-full-v1.js'),{kind:'file',feature:'theory.complete'});
    assert.deepEqual(protectedAsset('/content/gmf/atual/'+module+'-review-v1.js'),{kind:'file',feature:'theory.summary'});
  }
});
test('Fortaleza M02-M09: teoria, revisão, fontes e política privada', () => {
  for(let n=2;n<=9;n++){
    const module='m'+String(n).padStart(2,'0');
    const full=execFile('content/gmf/fortaleza/'+module+'-full-v1.js').GMF_MODULE_FULL;
    const review=execFile('content/gmf/fortaleza/'+module+'-review-v1.js').GMF_MODULE_REVIEW;
    assert.equal(full.subject,'fortaleza');assert.equal(full.module,module);
    assert.equal(review.subject,'fortaleza');assert.equal(review.module,module);
    assert.ok(full.chapters.length>=4);assert.ok(review.chapters.length>=3);
    assert.ok(full.resources.length>=2);assert.ok(review.resources.length>=2);
    for(const c of [...full.chapters,...review.chapters]){
      assert.ok(c.html.length>=160);assert.match(c.html,/<p>/);
      assert.doesNotMatch(c.html,/<script|onerror=|javascript:/i);
    }
    assert.deepEqual(protectedAsset('/content/gmf/fortaleza/'+module+'-full-v1.js'),{kind:'file',feature:'theory.complete'});
    assert.deepEqual(protectedAsset('/content/gmf/fortaleza/'+module+'-review-v1.js'),{kind:'file',feature:'theory.summary'});
  }
});
test('Legislação Extravagante M02-M11: materiais e permissões protegidas', () => {
  for(let n=2;n<=11;n++){
    const module='m'+String(n).padStart(2,'0');
    const full=execFile('content/gmf/legesp/'+module+'-full-v1.js').GMF_MODULE_FULL;
    const review=execFile('content/gmf/legesp/'+module+'-review-v1.js').GMF_MODULE_REVIEW;
    assert.equal(full.subject,'legesp');assert.equal(full.module,module);
    assert.equal(review.subject,'legesp');assert.equal(review.module,module);
    assert.ok(full.chapters.length>=4);assert.ok(review.chapters.length>=3);
    assert.ok(full.resources.length>=1);assert.ok(review.resources.length>=1);
    for(const c of [...full.chapters,...review.chapters]){
      assert.ok(c.html.length>=160);assert.match(c.html,/<p>/);
      assert.doesNotMatch(c.html,/<script|onerror=|javascript:/i);
    }
    assert.deepEqual(protectedAsset('/content/gmf/legesp/'+module+'-full-v1.js'),{kind:'file',feature:'theory.complete'});
    assert.deepEqual(protectedAsset('/content/gmf/legesp/'+module+'-review-v1.js'),{kind:'file',feature:'theory.summary'});
  }
});
test('Direitos Humanos M02-M04: teoria completa, revisão própria e acesso protegido', () => {
  for(let n=2;n<=4;n++){
    const module='m'+String(n).padStart(2,'0');
    const full=execFile('content/gmf/dh/'+module+'-full-v1.js').GMF_MODULE_FULL;
    const review=execFile('content/gmf/dh/'+module+'-review-v1.js').GMF_MODULE_REVIEW;
    assert.equal(full.subject,'dh');assert.equal(full.module,module);
    assert.equal(review.subject,'dh');assert.equal(review.module,module);
    assert.ok(full.chapters.length>=4);assert.ok(review.chapters.length>=3);
    assert.ok(full.resources.length>=1);assert.ok(review.resources.length>=1);
    for(const c of [...full.chapters,...review.chapters]){
      assert.ok(c.html.length>=160);assert.match(c.html,/<p>/);
      assert.doesNotMatch(c.html,/<script|onerror=|javascript:/i);
    }
    assert.deepEqual(protectedAsset('/content/gmf/dh/'+module+'-full-v1.js'),{kind:'file',feature:'theory.complete'});
    assert.deepEqual(protectedAsset('/content/gmf/dh/'+module+'-review-v1.js'),{kind:'file',feature:'theory.summary'});
  }
  const catalog=execFile('content/gmf/course-catalog-v1.js').GmfCourseCatalog;
  assert.deepEqual(Array.from(catalog.availableModules.dh),['m01','m02','m03','m04']);
});

test('questões do GMF liberadas por disciplina; disciplina GMF nova continua bloqueada', () => {
  assert.deepEqual([...GMF_QUESTIONS_RELEASED].sort(), ['atual', 'dh', 'fortaleza', 'legesp']);
  const handler = read('lib/questoes-handler.js');
  assert.equal((handler.match(/gmfQuestionsBlocked\(mod\.disc, root\)/g) || []).length, 2, 'leitura e resposta passam pela mesma regra');
  const raiz = new URL('../', import.meta.url).pathname.replace(/\/$/, '');
  for (const disc of ['atual', 'fortaleza', 'legesp', 'dh']) assert.equal(gmfQuestionsBlocked(disc, raiz), false, disc);
});

test('API entrega as questões do GMF sem gabarito, corrige no servidor e mantém disciplina nova bloqueada', async () => {
  const sql = async () => [{ role: 'admin', active: true }];
  const handler = createQuestoesHandler({ requireSession: async () => ({ ok: true, sql, user: { id: 'test-admin', role: 'admin', active: true } }) });
  const call = async (req, h = handler) => {
    const res = { statusCode: 200, headers: {}, body: '', setHeader(name, value) { this.headers[name] = value; }, end(body) { this.body = String(body || ''); } };
    await h(req, res);
    return { status: res.statusCode, body: JSON.parse(res.body) };
  };
  const esperado = { atual: 20, fortaleza: 20, legesp: 10, dh: 20 };
  for (const disc of ids) {
    const lido = await call({ method: 'GET', query: { action: 'modulo', disc, n: '2' }, headers: {} });
    assert.equal(lido.status, 200, disc);
    assert.equal(lido.body.items.length, esperado[disc], disc);
    for (const item of lido.body.items) for (const proibido of ['answer', 'explanation', 'lawRef']) assert.equal(Object.hasOwn(item, proibido), false, disc + ' não pode vazar ' + proibido);
    const q = lido.body.items[0];
    const resposta = await call({ method: 'POST', query: { action: 'responder' }, headers: { origin: 'https://central.test', host: 'central.test' }, body: { disc, n: 2, id: q.id, choice: 0 } });
    assert.equal(resposta.status, 200, disc);
    assert.equal(typeof resposta.body.correct, 'boolean'); assert.ok(String(resposta.body.explanation || '').length > 60, 'a correção vem do servidor');
  }
  // disciplina GMF nova (pasta em content/gmf/ fora da lista de liberadas): bloqueada
  const dir = mkdtempSync(join(tmpdir(), 'gmf-questoes-'));
  try {
    mkdirSync(join(dir, 'content', 'gmf', 'novadisc'), { recursive: true });
    mkdirSync(join(dir, 'content', 'questoes', 'novadisc'), { recursive: true });
    writeFileSync(join(dir, 'content', 'questoes', 'novadisc', 'm01.js'), 'window.BC_QUESTOES=window.BC_QUESTOES||{};(window.BC_QUESTOES.novadisc=window.BC_QUESTOES.novadisc||{})[1]=[];');
    const novo = createQuestoesHandler({ root: dir, requireSession: async () => ({ ok: true, sql, user: { id: 'test-admin', role: 'admin', active: true } }) });
    const bloqueado = await call({ method: 'GET', query: { action: 'modulo', disc: 'novadisc', n: '1' }, headers: {} }, novo);
    assert.equal(bloqueado.status, 404); assert.match(bloqueado.body.error, /em preparação/i);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('questões inéditas GMF (Atualidades, Fortaleza, Direitos Humanos e Legislação Extravagante) validadas e índices consistentes', () => {
  const index=execFile('content/questoes/index.js');
  const titles=execFile('content/questoes/titulos.js');
  const allIds=new Set();
  const mods={atual:6,fortaleza:9,legesp:11,dh:4};
  let total=0;
  for(const disc of ids){
    for(let n=1;n<=mods[disc];n++){
      const qs=execFile('content/questoes/'+disc+'/m'+String(n).padStart(2,'0')+'.js').BC_QUESTOES[disc][n];
      const qtd=disc==='legesp'?10:20; // Legislação Extravagante: 10 por módulo; demais: 20 por módulo
      assert.equal(qs.length,qtd,disc+n);
      assert.deepEqual(validarModulo(disc,n,qs),[],disc+n);
      for(const item of qs){assert.equal(allIds.has(item.id),false,item.id);allIds.add(item.id)}
      assert.equal(index.BC_QUESTOES_QTD[disc][n],qtd,disc+n);
      assert.ok(titles.BC_QUESTOES_TITULOS[disc][n],disc+n);
      total+=qs.length;
    }
    assert.deepEqual(Array.from(index.BC_QUESTOES_INDICE[disc]),Array.from({length:mods[disc]},(_,i)=>i+1),disc);
  }
  assert.equal(allIds.size,total);
  assert.equal(total,490);
});

test('API nunca entrega gabarito ou comentário na consulta pública', async () => {
  for(const disc of ids){
    const q=await loadModule(disc,1,new URL('../',import.meta.url).pathname.replace(/\/$/,''));
    assert.equal(q.length,disc==='legesp'?10:20,disc);
    const publicView=projectStatement(q[0]);
    assert.equal(Object.hasOwn(publicView,'answer'),false);
    assert.equal(Object.hasOwn(publicView,'explanation'),false);
    assert.equal(Object.hasOwn(publicView,'lawRef'),false);
  }
  assert.match(read('lib/questoes-handler.js'), /\{2,12\}/);
});

test('Integração lista os 30 módulos e carrega teoria pela API privada', () => {
  const client=read('ui/gmf-disciplines-v1.js');
  const reader=read('ui/gmf-course-reader-v2.js');
  const html=read('index.html');
  const catalog=execFile('content/gmf/course-catalog-v1.js').GmfCourseCatalog;
  const counts={atual:6,fortaleza:9,legesp:11,dh:4};
  for(const [id,count] of Object.entries(counts)){
    assert.equal(catalog.subjects.find(x=>x.id===id).modules.length,count);
    assert.equal(catalog.availableModules[id].length,count);
  }
  assert.match(client,/availableModules/);
  assert.ok(!client.includes('data-gmf-action="questions"'));
  // Questões liberadas: o cartão do módulo abre a área de questões; sem questões no índice, mostra "Em preparação" desativado.
  assert.match(client,/data-gmf-quiz=/);
  assert.match(client,/BCQuestoesArea\.openModule\(id, Number\(number\)\)/);
  assert.match(client,/Em preparação[\s\S]*?disabled/);
  assert.ok(reader.includes('/api/private-content?asset='));
  assert.match(reader,/CentralPlanAccess/);
  assert.match(reader,/localStorage/);
  assert.match(reader,/data-mark/);
  assert.match(client,/function loadGmfReader/);
  assert.ok(client.includes('gmf-course-reader-v2.js'));
  assert.ok(!html.includes('gmf-course-reader-v2.js'));
});

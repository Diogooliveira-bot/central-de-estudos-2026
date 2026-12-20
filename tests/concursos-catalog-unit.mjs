import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { CONCURSOS_2026_SEED, RESEARCH_REJECTIONS } from '../lib/concursos-seed.js';
import { coverage, normalizeContest } from '../lib/concursos-handler.js';
import { SHARED_MODULES } from '../lib/shared-module-catalog.js';
import { isInContestCatalogScope } from '../lib/concursos-catalog-scope.js';
import { JSDOM } from 'jsdom';

test('catálogo público previamente aberto continua legível offline sem liberar administração',async()=>{
  const dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'https://preview.example.test/central-v119.html',runScripts:'outside-only'});
  const w=dom.window;
  const script=readFileSync(new URL('../ui/concursos-catalog-v1.js',import.meta.url),'utf8');
  w.BASE_COMPLETA_USER={id:'aluno-ficticio',role:'aluno'};
  w.fetch=async()=>({ok:true,json:async()=>({canManage:false,items:[{id:'teste-publico',name:'Tribunal fictício',organ:'Órgão fictício',state:'CE',status:'publicado',active:true,cargos:[],subjects:[],sources:[],coverage:{percent:0}}]})});
  w.eval(script);
  await w.CentralContestCatalog.open();
  assert.equal(w.document.querySelectorAll('[data-contest-open="teste-publico"]').length,1);
  assert.equal(w.document.querySelectorAll('[data-contest-new]').length,0);
  w.CentralContestCatalog.close();
  w.CentralContestCatalog=null;
  w.fetch=async()=>{throw Error('offline')};
  w.eval(script);
  await w.CentralContestCatalog.open();
  const overlay=w.document.querySelectorAll('.contest-catalog-overlay').item(1);
  assert.match(overlay.textContent,/Catálogo salvo neste aparelho/);
  assert.equal(overlay.querySelectorAll('[data-contest-open="teste-publico"]').length,1);
  assert.equal(overlay.querySelectorAll('[data-contest-new]').length,0);
  overlay.querySelector('[data-contest-open="teste-publico"]').click();
  assert.equal(overlay.querySelectorAll('[data-contest-follow]').length,0);
  w.CentralContestCatalog.close();
  w.BASE_COMPLETA_USER={id:'admin-ficticio',role:'admin'};
  w.CentralContestCatalog=null;
  w.eval(script);
  await w.CentralContestCatalog.open();
  const adminOverlay=w.document.querySelectorAll('.contest-catalog-overlay').item(2);
  assert.match(adminOverlay.textContent,/Catálogo indisponível sem conexão/);
  assert.equal(adminOverlay.querySelectorAll('[data-contest-new]').length,0);
  dom.window.close();
});

test('pesquisa inicial possui 15 a 20 candidatos e catálogo não duplica ids', () => {
  const researched = CONCURSOS_2026_SEED.length + RESEARCH_REJECTIONS.length;
  assert.ok(researched >= 15 && researched <= 20, `foram pesquisados ${researched}`);
  assert.equal(new Set(CONCURSOS_2026_SEED.map((item) => item.id)).size, CONCURSOS_2026_SEED.length);
});

test('catálogo reutiliza função existente e respeita o limite Hobby da Vercel', () => {
  const apiFiles = readdirSync(new URL('../api/', import.meta.url)).filter((name) => name.endsWith('.js'));
  assert.ok(apiFiles.length <= 12, `foram encontradas ${apiFiles.length} funções`);
  assert.ok(!apiFiles.includes('concursos.js'));
  const config = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  assert.ok(config.rewrites.some((rule) => rule.source === '/api/concursos' && rule.destination === '/api/objective?resource=concursos'));
});

test('todo concurso publicado tem edital e fonte oficial HTTPS', () => {
  for (const item of CONCURSOS_2026_SEED) {
    assert.ok(item.name && item.organ && item.lastVerified);
    assert.ok(item.sources.length > 0);
    assert.ok(item.sources.every((source) => new URL(source.url).protocol === 'https:'));
    if (item.status === 'publicado') assert.ok(item.noticeNumber, `${item.id} sem número de edital`);
  }
});

test('GMF é prevista e deixa explícito que o conteúdo é referência de 2023', () => {
  const gmf = CONCURSOS_2026_SEED.find((item) => item.id === 'gmf-fortaleza-monitoramento');
  assert.equal(gmf.status, 'previsto');
  assert.equal(gmf.noticeNumber, null);
  assert.match(gmf.summary, /Edital nº 01\/2023/);
  assert.ok(gmf.sources.some((source) => source.type === 'edital-referencia' && source.url.endsWith('27_03_2023_GMF.pdf')));
  assert.ok(gmf.subjects.length >= 9);
});

test('AMC é pré-edital, mantém o programa integral do Anexo II e separa cobertura auditada da pendente', () => {
  const amc = CONCURSOS_2026_SEED.find((item) => item.id === 'amc-fortaleza');
  assert.ok(amc);
  assert.equal(amc.status, 'previsto');
  assert.equal(amc.noticeNumber, null);
  assert.match(amc.currentStage, /Pré-edital/);
  assert.match(amc.currentStage, /172\/2023/);
  assert.equal(amc.subjects.length, 8);
  assert.deepEqual(amc.subjects.map((subject) => subject.name), [
    'Língua Portuguesa','Raciocínio Lógico','Noções de Informática','Noções de Direito Administrativo',
    'Noções de Direito Constitucional','Noções de Direito Penal e Processual Penal','Noções de Ética','Legislação de Trânsito'
  ]);
  assert.equal(amc.subjects.reduce((total, subject) => total + subject.topics.length, 0), 80);
  assert.ok(amc.subjects.every((subject)=>subject.coverage==='full'));
  assert.equal(amc.coverageAudit.verifiedTopics,80);
  assert.equal(amc.coverageAudit.totalTopics,80);
  assert.ok(amc.sources.some((source) => source.url.endsWith('EDITAL_172_2023_AMC_Final_31_08_2023.pdf')));
  assert.equal(amc.sources.filter((source) => source.type === 'retificacao').length, 3);
  assert.equal(amc.cargos[0].vacancies, null);
  assert.equal(amc.board, null);
  const normalized=normalizeContest(amc);
  assert.equal(normalized.subjects.reduce((total,subject)=>total+subject.topics.length,0),80);
  const gmfLinks=normalized.subjects.flatMap(subject=>subject.syllabus||[]).flatMap(topic=>topic.links||[]).filter(link=>link.subjectId==='legesp');
  assert.deepEqual([...new Set(gmfLinks.map(link=>link.moduleId))].sort(),['m06','m11']);
  assert.ok(readFileSync(new URL('../content/gmf/legesp/m06-full-v1.js',import.meta.url),'utf8').includes('Código de Trânsito Brasileiro'));
  assert.ok(readFileSync(new URL('../content/gmf/legesp/m11-full-v1.js',import.meta.url),'utf8').includes('Estatuto dos Servidores'));
  const offline=JSON.parse(readFileSync(new URL('../central-offline-files-v66172.json',import.meta.url),'utf8'));
  assert.ok(offline.files.includes('/content/amc-fortaleza-verticalized.json'));
  assert.equal(offline.build,readFileSync(new URL('../sw.js',import.meta.url),'utf8').match(/CACHE='central-(.*?)'/)?.[1]);
});

test('AMC mapeia os dez tópicos de Português aos módulos existentes com evidência pedagógica', () => {
  const amc=CONCURSOS_2026_SEED.find((item)=>item.id==='amc-fortaleza');
  const portuguese=amc.subjects.find((subject)=>subject.id==='amc-pt');
  assert.equal(portuguese.syllabus.length,10);
  assert.equal(portuguese.coverage,'full');
  assert.ok(portuguese.syllabus.every(topic=>topic.coverage==='full'));
  for(const topic of portuguese.syllabus){
    assert.ok(topic.links.length>0,topic.title+' sem módulo vinculado');
    for(const link of topic.links){
      assert.equal(link.status,'approved');
      assert.ok(link.evidence.length>=40,topic.title+' sem justificativa de auditoria');
      assert.ok(SHARED_MODULES.pt.some((module)=>module.id===link.moduleId),link.moduleId+' não existe');
    }
  }
  const normalized=normalizeContest(amc);
  assert.equal(normalized.subjects.find((subject)=>subject.id==='amc-pt').syllabus.length,10);
});

test('TCE-CE fica inativo após verificação de fonte antiga; Receita e Banco Central mantêm cargos autorizados', () => {
  const tce = CONCURSOS_2026_SEED.find((item) => item.id === 'tce-ce-monitoramento');
  assert.equal(tce.active, false);
  assert.equal(tce.vacancies, null);
  assert.equal(tce.board, null);
  assert.ok(tce.sources.every((source) => !source.url.includes('1911-edital-do-concurso')));
  const receita = CONCURSOS_2026_SEED.find((item) => item.id === 'receita-federal-autorizado-2026');
  const bacen = CONCURSOS_2026_SEED.find((item) => item.id === 'bacen-autorizado-2026');
  assert.deepEqual(receita.cargos.map((cargo) => cargo.vacancies),[116,30]);
  assert.deepEqual(bacen.cargos.map((cargo) => cargo.vacancies),[100,50,20]);
  assert.equal(bacen.noticeNumber,null);
});

test('TJCE, ALECE e SEFAZ informam que as provas já foram realizadas', () => {
  for (const id of ['tjce-2026','alece-2026','sefaz-ce-2026']) {
    const item = CONCURSOS_2026_SEED.find((contest) => contest.id === id);
    assert.match(item.currentStage, /Provas realizadas/);
    assert.ok(item.examDate, `${id} sem data de prova`);
    assert.ok(item.currentStageDate, `${id} sem data de atualização da etapa`);
  }
});

test('cobertura usa pesos e não confunde quantidade de módulos com percentual', () => {
  const result = coverage({subjects:[
    {coverage:'complete',weight:2},
    {coverage:'partial',weight:2},
    {coverage:'missing',weight:6}
  ]});
  assert.equal(result.percent, 30);
  assert.match(result.method, /ponderada/);
});

test('normalização rejeita edição sem fonte oficial e preserva campos permitidos', () => {
  assert.throws(() => normalizeContest({
    id:'teste-2026',name:'Teste',organ:'Órgão',state:'CE',sphere:'Estadual',status:'publicado',year:2026,
    sources:[],cargos:[],subjects:[]
  }), /fonte oficial/);
  const item = normalizeContest({
    id:'teste-2026',name:'Teste',organ:'Órgão',state:'CE',sphere:'Estadual',status:'previsto',year:2026,currentStage:'Provas realizadas',currentStageDate:'2026-11-18',
    sources:[{title:'Página oficial',url:'https://example.gov.br/edital'}],
    cargos:[{name:'Técnico',education:'Médio',vacancies:2}],
    subjects:[{name:'Português',centralId:'pt',coverage:'complete',topics:['Interpretação'],weight:2}]
  });
  assert.equal(item.cargos[0].vacancies,2);
  assert.equal(item.subjects[0].coverage,'complete');
  assert.equal(item.currentStage,'Provas realizadas');
});


test('catálogo público não interpreta HTML/URLs maliciosos dos dados de edital',async()=>{
  const dom=new JSDOM('<!doctype html><html><body></body></html>',{url:'https://preview.example.test/central-v119.html',runScripts:'outside-only'});
  const w=dom.window;
  const attack='<img src=x onerror=alert(1)>';
  w.BASE_COMPLETA_USER={id:'ficticio',role:'aluno'};
  w.fetch=async()=>({ok:true,json:async()=>({canManage:false,items:[{
    id:'tj-teste-seguro',name:attack,organ:attack,state:'CE',status:'publicado',active:true,
    cargos:[{name:attack,education:attack}],subjects:[{name:attack,coverage:'missing',topics:[attack]}],
    sources:[{title:attack,type:'oficial',url:'javascript:alert(1)'}],
    coverage:{percent:'0; background:url(javascript:alert(1))'},pending:[attack]
  }]})});
  w.eval(readFileSync(new URL('../ui/concursos-catalog-v1.js',import.meta.url),'utf8'));
  await w.CentralContestCatalog.open();
  const overlay=w.document.querySelector('.contest-catalog-overlay');
  assert.match(overlay.textContent,/onerror=alert/);
  assert.equal(overlay.querySelector('img'),null);
  assert.equal(overlay.querySelector('.contest-coverage i span').style.width,'0%');
  overlay.querySelector('[data-contest-open="tj-teste-seguro"]').click();
  assert.equal(overlay.querySelector('img'),null);
  assert.match(overlay.querySelector('.contest-detail').textContent,/onerror=alert/);
  assert.equal(overlay.querySelector('.contest-detail .contest-source[href="#"]')!==null,true);
  dom.window.close();
});


test('escopo do catálogo mantém tribunais, GMF, AMC e Conselheiro Tutelar de Maracanaú', () => {
  const keep = [
    {id:'tjce-2026',name:'Tribunal de Justiça do Ceará'},
    {id:'tce-ce-monitoramento',name:'Tribunal de Contas do Estado do Ceará'},
    {id:'trt8-2026',name:'Tribunal Regional do Trabalho da 8ª Região'},
    {id:'tjpb-2026',name:'Tribunal de Justiça da Paraíba'},
    {id:'amc-fortaleza',name:'AMC Fortaleza'},
    {id:'gmf-fortaleza-monitoramento',name:'Guarda Municipal de Fortaleza'},
    {id:'conselheiro-tutelar-maracanau-2023',name:'Conselheiro Tutelar — Maracanaú/CE'}
  ];
  const hide = [
    {id:'alece-2026',name:'Assembleia Legislativa do Ceará'},
    {id:'sefaz-ce-2026',name:'Secretaria da Fazenda do Ceará'},
    {id:'prf-2021-policial-rodoviario-federal',name:'Polícia Rodoviária Federal'},
  ];
  assert.ok(keep.every(isInContestCatalogScope));
  assert.ok(hide.every(item => !isInContestCatalogScope(item)));
});

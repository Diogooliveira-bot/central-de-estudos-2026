import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeSyllabus, subjectCoverage, topicCoverage } from '../lib/contest-coverage.js';
import { normalizeContest, coverage } from '../lib/concursos-handler.js';
import { CONCURSOS_2026_SEED } from '../lib/concursos-seed.js';
import { validSelectedContestIds } from '../api/objective.js';

test('vínculo aprovado reaproveita a mesma referência em mais de um edital', () => {
  const approved = {subjectId:'cf',moduleId:'cf-02',chapterId:'cf-02-c01',status:'approved',scope:'full',evidence:'Capítulo conferido frente ao subitem 1.1 do edital.'};
  const first = normalizeSyllabus([{id:'a',title:'Direitos fundamentais',links:[approved]}]);
  const second = normalizeSyllabus([{id:'b',title:'Direitos fundamentais',links:[approved]}]);
  assert.equal(first[0].links[0].moduleId,second[0].links[0].moduleId);
  assert.equal(subjectCoverage({syllabus:first}),'complete');
  assert.equal(subjectCoverage({syllabus:second}),'complete');
  assert.throws(()=>normalizeSyllabus([{title:'Assunto',links:[{...approved,chapterId:'cf-02-c999'}]}]),/capítulo aprovado/);
});

test('sugestões, rejeições e capítulos pendentes não concluem edital', () => {
  const suggested = {subjectId:'cf',moduleId:'cf-02',status:'suggested',scope:'full'};
  const approved = {...suggested,status:'approved',evidence:'Conferência parcial do subitem 1.1.'};
  assert.equal(topicCoverage({links:[suggested]}),'missing');
  assert.equal(topicCoverage({links:[approved,suggested]}),'partial');
  assert.equal(subjectCoverage({syllabus:[{links:[approved]},{links:[]}]}),'partial');
  assert.equal(topicCoverage({links:[approved],supplement:{title:'Norma especial',status:'pending'}}),'partial');
  assert.equal(topicCoverage({links:[approved],supplement:{title:'Norma especial',status:'approved'}}),'partial');
  assert.equal(topicCoverage({links:[approved],supplement:{title:'Norma especial',status:'approved',contentRef:'/content/especial/norma.js'}}),'complete');
  assert.throws(()=>normalizeSyllabus([{title:'A',links:[{...approved,evidence:''}]}]),/conferência/);
});

test('verticalização tem precedência sobre percentual legado', () => {
  const subject={coverage:'complete',weight:4,syllabus:[{id:'a',title:'Assunto',links:[]}]};
  assert.equal(coverage({subjects:[subject]}).percent,0);
  assert.equal(subjectCoverage(subject),'missing');
});

test('PRF separa assuntos e só considera as seis seções conferidas parcialmente', () => {
  const prf=CONCURSOS_2026_SEED.find((contest)=>contest.id.startsWith('prf-2021'));
  assert.equal(prf.subjects.length,14);
  assert.ok(prf.subjects.reduce((sum,s)=>sum+s.syllabus.length,0)>50);
  assert.equal(coverage(prf).percent,3);
  assert.equal(prf.subjects.flatMap((s)=>s.syllabus).flatMap((t)=>t.links).filter((l)=>l.status==='approved').length,6);
  assert.ok(prf.subjects.flatMap((s)=>s.syllabus).flatMap((t)=>t.links).filter((l)=>l.status==='approved').every((l)=>l.chapterId && l.scope==='partial'));
  const data=normalizeContest(prf);
  assert.ok(data.subjects.every((subject)=>subjectCoverage(subject)!=='complete'));
});
test('Conselheiro Tutelar de Maracanaú mantém o edital histórico correto, o conteúdo do item 6.1 e vínculos parciais auditados', () => {
  const contest=CONCURSOS_2026_SEED.find((item)=>item.id==='conselheiro-tutelar-maracanau-2023');
  assert.ok(contest);
  assert.equal(contest.state,'CE');
  assert.equal(contest.noticeNumber,'001/2023');
  assert.equal(contest.status,'encerrado');
  assert.equal(contest.active,true);
  assert.equal(contest.featured,false);
  assert.equal(contest.noticeDate,'2023-03-30');
  assert.equal(contest.examDate,'2023-07-09');
  
  assert.equal(contest.vacancies,10);
  assert.equal(contest.subjects.length,8);
  assert.match(contest.summary,/60 questões/);
  assert.match(contest.summary,/mínimo 72/);
  assert.match(contest.summary,/redação valeu 100/);
  assert.match(contest.summary,/3\.355.*2021.*2023/);
  assert.ok(contest.pending.some((item)=>item.includes('referências divergentes')));
  const normalized=normalizeContest(contest);
  assert.equal(normalized.questionMode,'multiple-choice');
  const byName=Object.fromEntries(normalized.subjects.map((subject)=>[subject.name,subject]));
  assert.equal(subjectCoverage(byName['ECA e legislação correlata']),'partial');
  assert.equal(subjectCoverage(byName['Assistência Social']),'partial');
  assert.equal(subjectCoverage(byName['Saúde']),'partial');
  assert.equal(subjectCoverage(byName['Educação']),'partial');
  const ecaLinks=normalized.subjects.flatMap((subject)=>subject.syllabus||[]).flatMap((item)=>item.links||[]).filter((link)=>link.subjectId==='eca');
  assert.deepEqual([...new Set(ecaLinks.map((link)=>link.moduleId))].sort(),Array.from({length:11},(_,i)=>'eca-m'+String(i+1).padStart(2,'0')));
  assert.ok(!contest.pending.some((item)=>item.includes('Não criar questões')));
  assert.equal(subjectCoverage(byName['Sistema de Informações e Proteção da Infância e Adolescência (SIPIA)']),'missing');
  assert.equal(subjectCoverage(byName['Produção textual — Redação']),'missing');
  assert.ok(normalized.subjects.flatMap((subject)=>subject.syllabus||[]).flatMap((item)=>item.links||[]).every((item)=>item.status==='approved'&&item.scope==='partial'&&item.evidence));
  const syllabus=normalized.subjects.flatMap((subject)=>subject.syllabus||[]);
  for(const law of ['Lei nº 8.069/1990','Lei nº 12.318/2010','Lei nº 8.742/1993','Lei nº 12.435/2011','Lei nº 9.394/1996','Lei nº 12.696/2012','Lei nº 14.344/2022','Lei nº 13.010/2014','Lei nº 13.257/2016','Lei nº 13.431/2017','Lei nº 8.080/1990','Lei nº 12.010/2009','SIPIA','Língua Portuguesa','Informática']) {
    assert.ok(syllabus.some((item)=>item.title.toLocaleLowerCase('pt-BR').includes(law.toLocaleLowerCase('pt-BR'))), 'Conteúdo ausente: '+law);
  }
  assert.ok(!syllabus.some((item)=>/Fortaleza|Lei Municipal nº 9\.843|Rede Aquarela|Ponte de Encontro/.test(item.title)));
  assert.ok(!normalized.subjects.some((subject)=>'questions' in subject));
});

test('versão do catálogo de concursos está sincronizada com o pacote offline', () => {
  const html=readFileSync(new URL('../central-v119.html',import.meta.url),'utf8');
  const manifest=JSON.parse(readFileSync(new URL('../central-offline-files-v66172.json',import.meta.url),'utf8'));
  const versions=[...html.matchAll(/ui\/concursos-catalog-v1\.js\?v=([^'"]+)/g)].map((match)=>match[1]);
  assert.equal(versions.length,1);
  assert.ok(manifest.files.includes('/ui/concursos-catalog-v1.js?v='+versions[0]));
});

test('seleção simultânea de editais não aceita duplicatas nem tipos inválidos', () => {
  assert.ok(validSelectedContestIds(['exam-tjpb-2026-analista-judiciaria','exam-trt8-2026-analista-judiciaria']));
  assert.equal(validSelectedContestIds(['exam-tjpb-2026-analista-judiciaria','exam-tjpb-2026-analista-judiciaria']),false);
  assert.equal(validSelectedContestIds(['career-area-policial']),false);
  assert.equal(validSelectedContestIds(['exam-abc',42]),false);
});

/* Gera o banco de questões de Certo/Errado da biblioteca de Trânsito (disciplina 'ctb') a partir dos JSON-fonte: 10 da Revisão Guiada (rg), 10 do Conteúdo Completo (cc) e 10 de Letra da lei, nível médio (ll).
 * Saída: content/questoes/ctb/mNN.js (lido só pelo servidor; gabarito nunca vai ao navegador) e o bloco de títulos.
 * Não leva auditoria nem datas de revisão para o arquivo servido. Depois rode: npm run questoes:index */
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const src=path.join(root,'content/transito');
const out=path.join(root,'content/questoes/ctb');
fs.mkdirSync(out,{recursive:true});
const index=JSON.parse(fs.readFileSync(path.join(src,'transito-native-index.json'),'utf8'));
const titles={};
let total=0;
for(let n=1;n<=33;n++){
 const code=String(n).padStart(2,'0');
 const source=JSON.parse(fs.readFileSync(path.join(src,`transito-m${code}.json`),'utf8'));
 const list=[];
 for(const [key,prefix] of [['review','rg'],['complete','cc'],['lei','ll']]){
  const qs=source.questions?.[key];
  if(!Array.isArray(qs)||qs.length!==10)throw new Error(`M${code}: ${key} precisa de 10 questões`);
  qs.forEach((q,i)=>{
   const id=`ctb-m${code}-${prefix}-${String(i+1).padStart(2,'0')}`;
   if(q.id!==`transito-m${code}-${prefix}-${String(i+1).padStart(2,'0')}`)throw new Error(`M${code}: id inesperado ${q.id}`);
   list.push({id,origem:'autoral-ia',type:'certo_errado',q:q.statement,options:['Certo','Errado'],answer:q.answer===true?0:1,explanation:q.comment,lawRef:q.legalBasis,moduleId:q.moduleId,chapterId:q.chapterId,set:key,subject:q.subject,difficulty:q.difficulty});
  });
 }
 const body=JSON.stringify(list,null,2).replace(/^/gm,'  ').trim();
 fs.writeFileSync(path.join(out,`m${code}.js`),`/* Questões autorais de Certo/Errado — Legislação de Trânsito (CTB) M${code}; gabaritos restritos ao servidor. */\nwindow.BC_QUESTOES=window.BC_QUESTOES||{};\n(window.BC_QUESTOES.ctb=window.BC_QUESTOES.ctb||{})[${n}]=${body};\n`);
 const mod=index.modules.find(m=>m.number===n||m.id===`ctb-${code}`);
 titles[n]=(mod&&mod.title)||source.title;
 total+=list.length;
}
console.log(`Questões ctb: 33 módulos, ${total} questões`);
console.log('Títulos (cole em content/questoes/titulos.js):');
console.log('Object.assign(window.BC_QUESTOES_TITULOS,{ctb:'+JSON.stringify(titles)+'});');

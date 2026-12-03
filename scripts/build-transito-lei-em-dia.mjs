/* Gera os arquivos da aba "Lei em Dia" da biblioteca de Trânsito a partir dos JSON-fonte.
 * Saída: content/transito/lei-em-dia/transito-mNN-lei-em-dia.json (protegida como theory.complete).
 * Só leva os registros de Lei em Dia; nunca perguntas, gabaritos nem auditoria. */
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const dir=path.join(root,'content/transito');
const out=path.join(dir,'lei-em-dia');
fs.mkdirSync(out,{recursive:true});
let files=0,items=0;
for(let number=1;number<=33;number++){
 const code=String(number).padStart(2,'0');
 const source=JSON.parse(fs.readFileSync(path.join(dir,`transito-m${code}.json`),'utf8'));
 const list=source.leiEmDia;
 if(!Array.isArray(list)||list.length<3||list.length>6)throw new Error(`M${code}: Lei em Dia precisa de 3 a 6 itens`);
 const entries=list.map((x,i)=>{
  for(const k of ['article','text','source','checkedAt','status'])if(!x[k])throw new Error(`M${code} item ${i+1}: falta ${k}`);
  const notes=x.historicalNotes==null?[]:Array.isArray(x.historicalNotes)?x.historicalNotes:[x.historicalNotes];
  return {article:String(x.article),text:String(x.text),source:String(x.source),checkedAt:String(x.checkedAt),status:String(x.status),historicalNotes:notes.map(String)};
 });
 const checkedAt=entries.map(e=>e.checkedAt).sort().at(-1);
 const payload={schemaVersion:1,moduleId:source.id,generatedFrom:`transito-m${code}.json`,checkedAt,items:entries};
 fs.writeFileSync(path.join(out,`transito-m${code}-lei-em-dia.json`),JSON.stringify(payload,null,1)+'\n');
 files++;items+=entries.length;
}
console.log(`Lei em Dia: ${files} arquivos, ${items} itens`);

/* Build public reader projections for the shared traffic-law library.
 * Only Revisão Guiada, Conteúdo Completo and their comprehension check are exposed.
 * Law updates and question payloads stay out of student-facing projections.
 */
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const dir=path.join(root,'content/transito');
const fields=['id','uid','title','discipline','version','verifiedAt','sources','legalScope','review','complete','reviewCheck','reviewCheckItems'];
const built=[];
for(let number=1;number<=33;number++){
 const code=String(number).padStart(2,'0');
 const sourcePath=path.join(dir,`transito-m${code}.json`);
 if(!fs.existsSync(sourcePath))continue;
 const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
 const projection=Object.fromEntries(fields.filter(key=>Object.hasOwn(source,key)).map(key=>[key,source[key]]));
 projection.status='reader_projection';
 if(!Array.isArray(projection.review)||!Array.isArray(projection.complete))throw new Error(`Invalid M${code} study content`);
 const outputPath=path.join(dir,`transito-m${code}-study-content.json`);
 fs.writeFileSync(outputPath,JSON.stringify(projection,null,2)+'\\n');
 built.push(`M${code}`);
}
if(!built.includes('M01'))throw new Error('M01 study content source is missing');
console.log(`Built ${built.length} transit study projections: ${built.join(', ')}`);

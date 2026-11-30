/* Build the public M01 reader projection without exposing question payloads or Lei em Dia. */
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const source=JSON.parse(fs.readFileSync(path.join(root,'content/transito/transito-m01.json'),'utf8'));
const projection={id:source.id,uid:source.uid,title:source.title,discipline:source.discipline,version:source.version,verifiedAt:source.verifiedAt,status:'reader_projection',sources:source.sources,legalScope:source.legalScope,review:source.review,complete:source.complete,reviewCheck:source.reviewCheck,reviewCheckItems:source.reviewCheckItems};
if(!Array.isArray(projection.review)||!Array.isArray(projection.complete)||Object.hasOwn(projection,'questions')||Object.hasOwn(projection,'leiEmDia'))throw new Error('Invalid M01 study projection');
fs.writeFileSync(path.join(root,'content/transito/transito-m01-study-content.json'),JSON.stringify(projection,null,2)+'\n');

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { chromium } from 'playwright';
import { freePlanAsset } from './helpers/free-plan-content.mjs';
import { approvedBank, projectCatalogQuestion, questionById } from '../lib/lei-em-dia-questions-handler.js';

const root=resolve('.');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'};
const counts={protected:0,styles:0,files:0};
const ledUsed=new Set();
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://localhost'),path=url.pathname;
 const json=(body,status=200)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(body))};
 if(path==='/api/auth'){return json({authenticated:true,user:{id:'fictional-free-student',name:'Aluno Fictício',role:'aluno',plan:'free'}})}
 if(path==='/api/sync'){return json(req.method==='POST'?{revision:1}:{exists:false})}
 if(path==='/api/objective')return json({objectiveId:'career-tribunais-analista'});
 if(path==='/api/plans')return json({role:'aluno',plan:'free',status:'active',isStaff:false,entitlements:{'theory.summary':{enabled:true},'progress.advanced_sync':{enabled:false}}});
 if(path==='/api/lei-em-dia-questions'){
  // Mesmo contrato do servidor: catálogo só com metadados e questão liberada uma a
  // uma, com limite de 20 questões diferentes por dia no plano Gratuito.
  const bank=await approvedBank();
  if(req.method==='GET'){res.writeHead(200,{'content-type':'application/javascript'});res.end('const DATA_LED_APPROVED = '+JSON.stringify(bank.map(projectCatalogQuestion))+';');return}
  let raw='';for await(const chunk of req)raw+=chunk;
  const id=String(JSON.parse(raw||'{}').id||'');
  if(!ledUsed.has(id)){if(ledUsed.size>=20)return json({error:'Você já utilizou as 20 questões gratuitas de hoje',used:20,dailyLimit:20},429);ledUsed.add(id)}
  return json({question:questionById(bank,id),plan:'free'});
 }

 if(path.startsWith('/api/')){return json({},200)}
 const projected=await freePlanAsset(root,path);
 if(projected){counts.protected++;res.writeHead(projected.status,{'content-type':projected.type,'cache-control':'no-store'});res.end(projected.body);return}
 const file=resolve(root,'.'+(path==='/'?'/central-v119.html':decodeURIComponent(path)));
 if(!file.startsWith(root+'/')){res.writeHead(403);res.end();return}
 try{const data=await readFile(file);if(extname(file)==='.css')counts.styles++;counts.files++;res.writeHead(200,{'content-type':mime[extname(file)]||'application/octet-stream'});res.end(data)}
 catch(e){res.writeHead(404,{'content-type':'text/plain'});res.end('NOT_FOUND')}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const base='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
try{
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const page=await context.newPage(),errors=[],httpErrors=[],messages=[];
 page.on('pageerror',e=>errors.push(e.message.slice(0,500)));
 page.on('console',e=>{if(e.type()==='error'||e.type()==='warning')messages.push(e.text().slice(0,400))});
 page.on('response',r=>{if(r.status()>=400)httpErrors.push({status:r.status(),path:new URL(r.url()).pathname})});
 await page.goto(base+'/central-v119.html?view=home',{waitUntil:'domcontentloaded',timeout:30000});
 try {await page.waitForFunction(()=>document.documentElement.dataset.centralReady==='true'||document.getElementById('retry')?.hidden===false,{timeout:25000})}catch(_){}
 const info=await page.evaluate(()=>({
  location:location.pathname,ready:document.documentElement.dataset.centralReady,
  boot:!!document.getElementById('central-boot-screen'),status:document.getElementById('status')?.textContent,
  retry:document.getElementById('retry')?.hidden,
  rootClasses:document.documentElement.className,
  renderType:typeof window.renderAll,
  sheets:[...document.querySelectorAll('link[rel="stylesheet"]')].filter(l=>!l.sheet).map(l=>l.href),
  home:!!document.getElementById('homeView'),
  user:window.BASE_COMPLETA_USER?.role
 }));
 console.log('FREE_BROWSER_DIAGNOSTIC='+JSON.stringify({info,counts,errors:errors.slice(0,25),httpErrors:httpErrors.slice(0,60),messages:messages.slice(0,60)}));
 if(info.ready!=='true'){process.exitCode=1;console.error('ALUNO_FREE_BOOT_FAILED')} else console.log('ALUNO_FREE_BOOT_READY');

 await page.evaluate(()=>window.openDisciplines());
 await page.waitForTimeout(700);
 console.log('FREE_DISC_VIEW='+JSON.stringify(await page.evaluate(()=>({
  active:window.CentralStudyObjectives?.getActive?.(),
  url:location.href,disciplineView:document.getElementById('disciplinesView')?.className,
  grid:document.getElementById('disciplineGrid')?.outerHTML.slice(0,1400),
  cards:[...document.querySelectorAll('[data-id="cf"]')].map(x=>({tag:x.tagName,class:x.className,outer:x.outerHTML.slice(0,250)})),
  nav:document.querySelector('#centralSidebar .nav')?.textContent?.slice(0,500)
 }))));
 await page.waitForFunction(()=>window.CentralPlanAccess?.isKnown?.()&&window.CentralPlanAccess.isFree(),{timeout:10000});
 // Mesma interface do Premium nas seis disciplinas, com resumo liberado e Premium bloqueado.
 const subjects=[
  ['cf','.cf-module-head >> nth=0','Revisar conteúdo'],
  ['penal','.cf-module-head >> nth=0','Revisar conteúdo'],
  ['cpc','.cf-module-head >> nth=1','Revisar conteúdo'],
  ['adm','.open-topic >> nth=0','Revisar conteúdo'],
  ['civil','.cv-module-head >> nth=0','Revisar conteúdo'],
  ['cpp','.open-topic >> nth=0','Revisar conteúdo'],
 ];
 for(const [id,head,summary] of subjects){
  await page.evaluate(()=>window.openDisciplines());
  await page.locator('#disciplineGrid [data-study-open-subject="'+id+'"]').first().click({timeout:8000});
  if(await page.locator('.central-free-study').count())throw Error(id+': ainda usa a tela gratuita separada');
  const section=page.locator('.subject[data-id="'+id+'"]');
  // Com a nova seleção progressiva, o módulo é aberto pelo seletor visível.
  await page.waitForFunction((sid)=>{
    const state=window.BaseCompletaFocusNavigation?.state;
    return state?.stage==='modules' && state.subject===sid;
  },id,{timeout:10000});
  const entries=page.locator('#bcFocusModules .bc-focus-module-card');
  await entries.first().waitFor({state:'visible',timeout:10000});
  if(id==='adm'){
    const names=await page.locator('#bcFocusModules .bc-focus-module-number').allTextContents();
    // O rótulo pode vir em maiúsculas pelo padrão visual; o que importa é a numeração sem repetição.
    const numbering=names.map(name=>name.trim().toLocaleLowerCase('pt-BR'));
    if(numbering[0]!=='módulo 01'||numbering[1]!=='módulo 02')throw Error('ADM: numeração duplicada '+JSON.stringify(names.slice(0,4)));
  }
  await entries.nth(id==='cpc'?1:0).click({timeout:8000});
  await page.waitForFunction(id=>window.CentralDisciplineLoader.isReady(id)||window.CentralDisciplineLoader.hasError(id),id,{timeout:30000});
  if(await page.evaluate(id=>window.CentralDisciplineLoader.hasError(id),id))throw Error(id+': disciplina não carregou para o Gratuito');
  await page.waitForFunction(()=>window.BaseCompletaFocusNavigation?.state.stage==='reading',null,{timeout:10000});
  if(id==='adm'){
    await page.waitForFunction(()=>{
      const topic=document.querySelector('#subjects>.subject[data-id="adm"] .topic-item.bc-focus-current-module');
      return !!topic?.classList.contains('open') && getComputedStyle(topic.querySelector('.topic-detail')).display==='block';
    },{timeout:5000});

  }
  const locked=section.locator('button.bc-plan-locked:visible').filter({hasText:'Estudar conteúdo'}).first();
  await locked.waitFor({state:'visible',timeout:10000});
  await locked.click();
  await page.locator('.bc-plan-lock-box').getByText('exclusivo do Base Completa Premium',{exact:false}).waitFor({timeout:5000});
  await page.locator('.bc-plan-lock-box button').click();
  if(await page.locator('.bc-plan-lock-dialog').count())throw Error(id+': aviso Premium não fechou');
  const visuals=section.locator('button:visible').filter({hasText:/Visualizar (?:infográfico|mapa mental)/});
  for(let i=0;i<await visuals.count();i++){
   if(!await visuals.nth(i).evaluate(el=>el.classList.contains('bc-plan-locked')))throw Error(id+': infográfico liberado no Gratuito');
  }
  const open=section.locator('button:visible').filter({hasText:summary}).first();
  if(await open.evaluate(el=>el.classList.contains('bc-plan-locked')))throw Error(id+': resumo marcado como Premium');
  await open.click();
  await page.waitForTimeout(2500);
  const reader=await page.evaluate(()=>{const t=document.body.innerText;return {failed:/Não foi possível carregar a leitura/.test(t),premiumOnly:/exclusivo do Base Completa Premium/.test(t)}});
  if(reader.failed)throw Error(id+': leitura do resumo falhou');
  console.log('FREE_SAME_UI_OK='+id);
  await page.keyboard.press('Escape');
  await page.goto(base+'/central-v119.html?view=home',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.centralReady==='true',{timeout:30000});
 }
 // Lei em Dia: interface original também no Gratuito, com limite diário no servidor.
 await page.goto(base+'/tools/decorando.html',{waitUntil:'domcontentloaded'});
 await page.locator('.bc-discipline-step button.qc-select').waitFor({state:'visible',timeout:15000});
 if(!page.url().includes('/tools/decorando.html'))throw Error('Gratuito foi desviado do Lei em Dia original');
 await page.locator('.bc-discipline-step button.qc-select').click();
 await page.locator('.qc-pop .qc-opt').filter({hasText:'Direito Administrativo'}).first().click();
 await page.locator('.bc-slim-module-step button.qc-select').click();
 const moduleOptions=page.locator('.qc-pop .qc-opt');
 await moduleOptions.first().waitFor({state:'visible',timeout:10000});
 const modules=await moduleOptions.allTextContents();
 const moduleCountsText=await page.locator('.qc-pop .qc-opt em').allTextContents();
 const numericCounts=moduleCountsText.map(value=>Number(String(value).replace(/[^0-9]/g,''))||0);
 const firstWithQuestions=numericCounts.indexOf(Math.max(...numericCounts));
 console.log('LED_MODULE_OPTIONS='+JSON.stringify({total:modules.length,available:moduleCountsText.filter(value=>Number(String(value).replace(/[^0-9]/g,''))>0).length,first:modules.slice(0,5)}));
 if(firstWithQuestions<0 || numericCounts[firstWithQuestions]<1)throw Error('Lei em Dia: nenhum módulo possui questões liberadas no catálogo gratuito');
 await moduleOptions.nth(firstWithQuestions).click();
 await page.getByRole('button',{name:/Começar a resolver/}).click();
 await page.getByRole('button',{name:/Certo/}).first().waitFor({timeout:10000});
 await page.getByRole('button',{name:/Certo/}).first().click();
 for(let i=0;i<20&&!(await page.getByText('Limite diário atingido').count());i++){
  await page.getByRole('button',{name:/Próxim[oa]/}).click({timeout:5000});await page.waitForTimeout(250);
 }
 await page.getByText('Limite diário atingido').waitFor({timeout:8000});
 console.log('FREE_LEI_EM_DIA_ORIGINAL_OK=limite de 20 aplicado');
 await context.close();
}finally{await browser.close();server.close()}

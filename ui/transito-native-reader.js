/* Native reader for the shared Central traffic-law library. */
(function(global){
 'use strict';
 const index=global.TRANSITO_NATIVE_INDEX;
 const CATALOG=global.CentralModuleCatalog||{};
 const MODULES=index?.modules||[];
 const APP_URL='/modules/transito/index.html';
 const dataUrl=id=>'/content/transito/transito-m'+String(MODULES.find(m=>m.id===id)?.number||1).padStart(2,'0')+'-study-content.json?v=20261201homologated33';
 const ownerKey='central-v6:local-owner';
 const moduleDataPromises=new Map(),moduleDataCache=new Map();let session={moduleId:'ctb-01',mode:'summary',chapterId:null};
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const uid=()=>String(localStorage.getItem(ownerKey)||'');
 const key=(part)=>'central-v6:transito:'+encodeURIComponent(uid()||'anonymous')+':'+part;
 const get=(k,def='')=>{try{return localStorage.getItem(k)??def}catch(_){return def}};
 const set=(k,v)=>{try{if(uid())localStorage.setItem(k,String(v))}catch(e){console.error('[Trânsito storage]',e)}};
 function loadModule(id='ctb-01'){if(!moduleDataPromises.has(id))moduleDataPromises.set(id,fetch(dataUrl(id),{credentials:'same-origin',cache:'default'}).then(r=>{if(!r.ok)throw new Error('Não foi possível abrir o módulo ('+r.status+')');return r.json()}).then(d=>(moduleDataCache.set(id,d),d)).catch(e=>{moduleDataPromises.delete(id);throw e}));return moduleDataPromises.get(id)}
  function statusText(){return uid()?'Progresso e anotações ficam associados a esta conta neste aparelho.':'A sessão de leitura está sem identificação de conta; o progresso e as anotações não serão gravados.'}
 function showHost(){
  global.hideViews?.();
  const view=document.getElementById('moduleView');if(!view)throw new Error('Área de leitura da Central não encontrada');
  view.classList.remove('hidden');view.classList.add('central-view-visible');
  const frame=document.getElementById('moduleFrame');if(frame)frame.hidden=true;
  let host=view.querySelector('#transito-native-host');
  if(!host){host=document.createElement('main');host.id='transito-native-host';host.className='transito-reader';view.appendChild(host)}
  return host;
 }
 function closeHost(){
  const view=document.getElementById('moduleView'),frame=document.getElementById('moduleFrame'),host=view?.querySelector('#transito-native-host');
  host?.remove();if(frame)frame.hidden=false;global.openHome?.();
 }
 function chapters(data,mode){return mode==='summary'?data.review:data.complete}
 function chapterId(mode,index){return session.moduleId+'-cap-'+String(index+1).padStart(2,'0')}
 function markKey(mode,id){return key('chapter:'+mode+':'+id)}
 function isRead(mode,id){return get(markKey(mode,id))==='1'}
 function updateModeProgress(data,mode){
  const list=chapters(data,mode);const done=list.filter((_,i)=>isRead(mode,chapterId(mode,i))).length;
  return {done,total:list.length,pct:list.length?Math.round(done/list.length*100):0}
 }
 function moduleList(){
  return '<nav class="transito-module-list" aria-label="Módulos da biblioteca">'+MODULES.map(m=>{
   const active=m.status==='available';
   return '<button type="button" class="transito-module '+(active?'is-available':'is-preparing')+'" '+(active?'data-open-module="'+m.id+'"':'disabled')+'><span>'+escape(m.label)+'</span><span>'+escape(m.title)+'</span><small>'+(active?'Disponível':'Em preparação')+'</small></button>';
  }).join('')+'</nav>';
 }
 function modeTabs(){
  return '<div class="transito-tabs" role="tablist" aria-label="Conteúdos do módulo"><button type="button" role="tab" data-mode="summary">Revisão Guiada</button><button type="button" role="tab" data-mode="complete">Conteúdo Completo</button><button type="button" role="tab" data-mode="glossary">Glossário</button><button type="button" role="tab" data-mode="law">Lei em Dia</button><button type="button" role="tab" data-mode="questions">Questões</button><button type="button" role="tab" data-feature>Questões externas <small>Em produção</small></button></div>';
 }
 function chapterNav(data,mode,selected){
  const cs=chapters(data,mode);
  return '<nav class="transito-chapters" aria-label="Capítulos">'+cs.map((c,i)=>{const id=chapterId(mode,i);return '<button type="button" class="transito-chapter '+(id===selected?'is-selected ':'')+(isRead(mode,id)?'is-read':'')+'" data-chapter="'+id+'"><span>'+String(i+1).padStart(2,'0')+'</span>'+escape(c.title)+(isRead(mode,id)?' <b aria-label="Concluído">✓</b>':'')+'</button>'}).join('')+'</nav>';
 }
 function noteMarkup(id,mode){
  return '<section class="transito-notes"><label for="transito-note">Minhas anotações</label><textarea id="transito-note" rows="4" placeholder="Anote uma dúvida ou um ponto para revisar">'+escape(get(key('note:'+mode+':'+id)))+'</textarea><small>'+(uid()?'Salvas junto ao seu progresso.':'Entre na sua conta para salvar anotações.')+'</small></section>';
 }
 function checkMarkup(data){
  const items=data.reviewCheckItems||[];
  return '<section class="transito-check"><h3>Check Final de Compreensão</h3><p>Use estes itens para verificar o que aprendeu na Revisão Guiada.</p><ol>'+items.map((item,i)=>'<li><label><input type="checkbox" data-check="'+i+'" '+(get(key('check:'+i))==='1'?'checked':'')+'><span>'+escape(item)+'</span></label></li>').join('')+'</ol></section>';
 }
 function renderChapter(host,data,mode,id){
  const cs=chapters(data,mode),i=Math.max(0,parseInt(String(id).split('-').at(-1),10)-1),ch=cs[i];if(!ch)return;
  session={moduleId:data.id,mode,chapterId:chapterId(mode,i)};set(key('last:'+mode+':'+session.moduleId),session.chapterId);
  const progress=updateModeProgress(data,mode);
  host.querySelector('.transito-reading-layout').innerHTML='<aside class="transito-chapter-rail"><h3>Capítulos</h3>'+chapterNav(data,mode,session.chapterId)+'</aside><article class="transito-chapter-content"><div class="transito-progress-line"><span>'+progress.done+' de '+progress.total+' capítulos lidos</span><span>'+progress.pct+'%</span></div><div class="transito-prose">'+ch.html+'</div>'+(questionsAvailable()?'<div class="transito-q-link"><button type="button" class="transito-q-btn" data-q-chapter="'+session.chapterId+'">Questões deste capítulo</button></div>':'')+'<div class="transito-reading-actions"><button type="button" class="transito-mark-read" data-mark="'+session.chapterId+'">'+(isRead(mode,session.chapterId)?'Marcar como não lido':'Marcar capítulo como lido')+'</button><div><button type="button" data-prev '+(i===0?'disabled':'')+'>Anterior</button><button type="button" data-next '+(i===cs.length-1?'disabled':'')+'>Próximo</button></div></div>'+noteMarkup(session.chapterId,mode)+(mode==='summary'&&i===cs.length-1?checkMarkup(data):'')+'</article>';
  host.querySelectorAll('[data-chapter]').forEach(b=>b.addEventListener('click',()=>renderChapter(host,data,mode,b.dataset.chapter)));
  host.querySelector('[data-q-chapter]')?.addEventListener('click',e=>{const number=MODULES.find(m=>m.id===session.moduleId)?.number||1;openQuestions(number,{chapterId:e.currentTarget.dataset.qChapter})});
  host.querySelector('[data-mark]')?.addEventListener('click',e=>{const k=markKey(mode,e.currentTarget.dataset.mark),next=!isRead(mode,session.chapterId);set(k,next?'1':'0');renderChapter(host,data,mode,session.chapterId)});
  host.querySelector('[data-prev]')?.addEventListener('click',()=>renderChapter(host,data,mode,chapterId(mode,i-1)));
  host.querySelector('[data-next]')?.addEventListener('click',()=>renderChapter(host,data,mode,chapterId(mode,i+1)));
  host.querySelector('[data-mark]')?.addEventListener('click',()=>global.renderAll?.());
  const note=host.querySelector('#transito-note');note?.addEventListener('input',()=>set(key('note:'+mode+':'+session.chapterId),note.value));
  host.querySelectorAll('[data-check]').forEach(box=>box.addEventListener('change',()=>set(key('check:'+box.dataset.check),box.checked?'1':'0')));
 }
 const lawPromises=new Map();
 const lawUrl=id=>'/content/transito/lei-em-dia/transito-m'+String(MODULES.find(m=>m.id===id)?.number||1).padStart(2,'0')+'-lei-em-dia.json?v=20261203transito1';
 function loadLaw(id){
  if(!lawPromises.has(id))lawPromises.set(id,fetch(lawUrl(id),{credentials:'same-origin',cache:'no-store'}).then(async r=>{
   if(r.status===403)throw Object.assign(new Error('premium'),{code:403});
   if(r.status===401)throw Object.assign(new Error('session'),{code:401});
   if(!r.ok)throw Object.assign(new Error('http'),{code:r.status});
   return r.json();
  }).catch(e=>{lawPromises.delete(id);throw e}));
  return lawPromises.get(id);
 }
 const safeUrl=u=>/^https:\/\//i.test(String(u||''))?String(u):'';
 function lawItem(it){
  const link=safeUrl(it.source);
  const notes=(it.historicalNotes||[]).filter(Boolean).map(n=>'<li>'+escape(n)+'</li>').join('');
  return '<section class="transito-law-item"><h3>'+escape(it.article)+'</h3><p class="transito-law-text">'+escape(it.text)+'</p><p class="transito-law-meta"><span class="transito-law-status">'+escape(it.status)+'</span> · Conferido em '+escape(it.checkedAt)+(link?' · <a href="'+escape(link)+'" target="_blank" rel="noopener noreferrer">Fonte oficial</a>':'')+'</p>'+(notes?'<details class="transito-law-notes"><summary>Notas de vigência</summary><ul>'+notes+'</ul></details>':'')+'</section>';
 }
 async function renderLaw(host,data){
  const view=host.querySelector('.transito-reading-layout'),id=session.moduleId;
  view.innerHTML='<article class="transito-chapter-content transito-wide"><h2>Lei em Dia</h2><p class="transito-production" role="status">Carregando…</p></article>';
  try{
   const law=await loadLaw(id);
   if(session.moduleId!==id||session.mode!=='law')return;
   view.innerHTML='<article class="transito-chapter-content transito-wide"><h2>Lei em Dia</h2><p class="transito-law-intro">Dispositivos centrais do módulo, com o texto oficial conferido. Confira sempre a vigência antes da prova.</p>'+(law.items||[]).map(lawItem).join('')+'</article>';
  }catch(e){
   if(session.moduleId!==id||session.mode!=='law')return;
   const msg=e.code===403?'A Lei em Dia é exclusiva de quem tem a teoria completa.':e.code===401?'Sua sessão expirou. Entre novamente para ver a Lei em Dia.':'Não foi possível carregar a Lei em Dia agora. Verifique a conexão e tente de novo.';
   view.innerHTML='<article class="transito-chapter-content transito-wide"><h2>Lei em Dia</h2><p class="transito-production" role="alert">'+escape(msg)+'</p></article>';
  }
 }
 function questionsAvailable(){return !!(global.BCQuestoesArea&&global.BCQuestoesArea.openModule&&global.BCQuestoes)}
 function openQuestions(n,opts){
  if(!questionsAvailable()){return false}
  global.BCQuestoesArea.openModule('ctb',n,opts);return true;
 }
 function renderQuestions(host,data){
  const view=host.querySelector('.transito-reading-layout'),id=session.moduleId,number=MODULES.find(m=>m.id===id)?.number||1;
  const total=global.BC_QUESTOES_QTD?.ctb?.[number]||0;
  if(!total||!questionsAvailable()){
   view.innerHTML='<article class="transito-chapter-content transito-wide"><h2>Questões</h2><p class="transito-production">As questões deste módulo ainda não estão disponíveis.</p></article>';return;
  }
  view.innerHTML='<article class="transito-chapter-content transito-wide"><h2>Questões</h2><p>'+total+' afirmativas de Certo ou Errado, com correção na hora e comentário: 10 da Revisão Guiada, 10 do Conteúdo Completo e 10 de letra da lei, em nível médio. O gabarito aparece depois que você responde.</p><div class="transito-questions-actions"><button type="button" class="transito-q-btn" data-q="all">Resolver todas as questões do módulo</button><button type="button" class="transito-q-btn" data-q="review">Só as da Revisão Guiada</button><button type="button" class="transito-q-btn" data-q="complete">Só as do Conteúdo Completo</button><button type="button" class="transito-q-btn" data-q="lei">Só letra da lei (nível médio)</button></div></article>';
  view.querySelectorAll('[data-q]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.q;openQuestions(number,k==='all'?null:{set:k})}));
 }
 async function renderGlossary(host){
  const main=host.querySelector('.transito-reading-layout');main.innerHTML='<article class="transito-chapter-content"><div id="transito-glossary"></div></article>';
  if(!global.TransitoGlossary)throw new Error('Busca do glossário indisponível');
  await global.TransitoGlossary.mount(main.querySelector('#transito-glossary'));
 }
 function renderModuleList(host){
  host.innerHTML='<div class="transito-reader-top"><button type="button" data-close>← Voltar</button><p>Biblioteca compartilhada · PRF · AMC · agentes de trânsito</p></div><header class="transito-module-header"><h1>Legislação de Trânsito</h1><p>33 módulos canônicos; cada edital pode selecionar os capítulos que exige.</p></header>'+moduleList()+'<div class="transito-production-cards"><article><h3>Lei em Dia</h3><p>Em produção</p></article><article><h3>Questões internas e externas</h3><p>Em produção</p></article></div>';
  host.querySelector('[data-close]')?.addEventListener('click',closeHost);host.querySelectorAll('[data-open-module]').forEach(b=>b.addEventListener('click',()=>global.TransitoNative.open({moduleId:b.dataset.openModule})));
 }
 async function open(argument){
  const args=typeof argument==='string'?{moduleId:argument}:argument||{},moduleId=args.moduleId||'ctb-01';
  const module=MODULES.find(m=>m.id===moduleId);if(!module||module.status!=='available'){renderModuleList(showHost());return}
  const data=await loadModule(moduleId),host=showHost();
  const title=module.title||module.label;
  session.moduleId=moduleId;host.innerHTML='<div class="transito-reader-top"><button type="button" data-back>← Módulos</button><span>'+escape(module.label)+' · '+escape(title)+'</span><button type="button" data-close aria-label="Fechar leitor">Fechar</button></div><div class="transito-account-state">'+escape(statusText())+'</div>'+modeTabs()+'<div class="transito-reading-layout"></div>';
  host.querySelector('[data-back]')?.addEventListener('click',()=>renderModuleList(host));host.querySelector('[data-close]')?.addEventListener('click',closeHost);
  const tab=host.querySelector('.transito-tabs');let mode='summary';
  const setTab=async b=>{
   if(b.hasAttribute('data-feature'))return;
   mode=b.dataset.mode;session.mode=mode;
   tab.querySelectorAll('[data-mode]').forEach(x=>{x.setAttribute('aria-selected',String(x===b));x.classList.toggle('is-active',x===b)});
   if(mode==='glossary'){await renderGlossary(host);return}
   if(mode==='law'){renderLaw(host,data);return}
   if(mode==='questions'){renderQuestions(host,data);return}
   if(mode==='complete'&&!(data.complete||[]).length){
    host.querySelector('.transito-reading-layout').innerHTML='<article class="transito-chapter-content transito-wide"><h2>Conteúdo Completo</h2><p class="transito-production" role="status">O Conteúdo Completo é exclusivo de quem tem a teoria completa. A Revisão Guiada continua disponível.</p><p><a href="/planos.html" target="_blank" rel="noopener">Ver os planos</a></p></article>';
    return;
   }
   const id=args.chapterId||get(key('last:'+mode+':'+moduleId),moduleId+'-cap-01');renderChapter(host,data,mode,id);
  };
  host.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setTab(b)));
  const firstTab=tab.querySelector('[data-mode="'+(['summary','complete','glossary','law','questions'].includes(args.mode)?args.mode:'summary')+'"]')||tab.querySelector('[data-mode="summary"]');
  firstTab.click();
  global.document.getElementById('crumb').textContent='Legislação de Trânsito · '+module.label;
  return true;
 }
 function stats(){const ready=MODULES.filter(m=>m.status==='available'),all=[];ready.forEach(m=>{const d=moduleDataCache.get(m.id);if(!d)return;[...(m.chapters||[]).slice(0,d.review.length).map(c=>['summary',c.id]),...(m.chapters||[]).map(c=>['complete',c.id])].forEach(x=>all.push(x))});const done=all.filter(([mode,id])=>isRead(mode,id)).length;return {total:ready.length,done:ready.length&&all.length&&done===all.length?ready.length:0,pct:all.length?Math.round(done/all.length*100):0,unit:'módulos'}}
 function routeFromUrl(url){
  const parsed=new URL(String(url||APP_URL),location.origin);
  return open({moduleId:parsed.searchParams.get('module')||'ctb-01',chapterId:parsed.searchParams.get('chapter')||null,mode:(m=>['summary','complete','glossary','law','questions'].includes(m)?m:'summary')(parsed.searchParams.get('mode'))});
 }
 const style=document.createElement('style');style.textContent='.transito-questions-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.transito-q-btn{border:1px solid rgba(120,110,100,.4);border-radius:10px;padding:10px 14px;background:transparent;cursor:pointer;font:inherit}.transito-q-link{margin-top:14px}.transito-wide{grid-column:1/-1;max-width:920px}.transito-law-item{border:1px solid rgba(120,110,100,.28);border-radius:12px;padding:14px 16px;margin:14px 0;background:rgba(255,255,255,.55)}.transito-law-item h3{margin:0 0 8px;font-size:1.02rem}.transito-law-text{white-space:pre-line;line-height:1.6;margin:0 0 10px}.transito-law-meta{font-size:.85rem;opacity:.85;margin:0}.transito-law-status{text-transform:uppercase;letter-spacing:.04em;font-weight:700}.transito-law-notes{margin-top:8px;font-size:.88rem}.transito-reader{max-width:1440px;margin:0 auto;padding:clamp(12px,2.4vw,28px);color:var(--text,#302b28);font:inherit}.transito-reader-top{display:flex;align-items:center;justify-content:space-between;gap:.7rem;flex-wrap:wrap}.transito-reader button{font:inherit;cursor:pointer}.transito-reader-top button,.transito-reading-actions button{min-height:42px;padding:.55rem .8rem;border:1px solid #d8d2cb;border-radius:.55rem;background:var(--surface,#fff);color:inherit}.transito-reader-top p{margin:.3rem 0;color:var(--muted,#766d67)}.transito-module-header h1{margin:.65rem 0 .2rem;font-size:clamp(1.45rem,3vw,2rem)}.transito-module-header p,.transito-account-state{color:var(--muted,#766d67)}.transito-module-list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem;margin:1rem 0}.transito-module{display:grid;gap:.25rem;text-align:left;padding:.85rem;border:1px solid #ddd7d1;border-radius:.7rem;background:#fff;color:inherit}.transito-module span:first-child{font-weight:700;color:#6d5b88}.transito-module small{color:#2f7048}.transito-module.is-preparing{opacity:.68;cursor:not-allowed}.transito-production-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.65rem}.transito-production-cards article,.transito-production{padding:1rem;border:1px dashed #cfc7bf;border-radius:.65rem}.transito-tabs{display:flex;gap:.45rem;flex-wrap:wrap;border-bottom:1px solid #ddd7d1;margin:.7rem 0 1rem}.transito-tabs button{border:0;background:transparent;padding:.7rem;color:inherit;border-bottom:2px solid transparent}.transito-tabs button.is-active{border-color:#6d5b88;font-weight:700}.transito-tabs small{display:block;color:#896732}.transito-reading-layout{display:grid;grid-template-columns:minmax(210px,280px) minmax(0,1fr);gap:1rem}.transito-chapter-rail,.transito-chapter-content{min-width:0}.transito-chapters{display:grid;gap:.35rem}.transito-chapter{text-align:left;border:1px solid #e4dfd9;background:#fff;border-radius:.55rem;padding:.65rem;line-height:1.35}.transito-chapter.is-selected{border-color:#6d5b88}.transito-chapter.is-read{background:#edf5ef}.transito-chapter-content{padding:clamp(.8rem,2vw,1.35rem);border:1px solid #e4dfd9;border-radius:.75rem;background:#fff}.transito-prose{font-size:1rem;line-height:1.68;overflow-wrap:anywhere}.transito-prose h2,.transito-prose h3{line-height:1.3}.transito-prose img{max-width:100%;height:auto}.transito-progress-line,.transito-reading-actions{display:flex;align-items:center;justify-content:space-between;gap:.7rem;flex-wrap:wrap;margin-bottom:.8rem}.transito-reading-actions{margin:1.25rem 0}.transito-notes textarea{box-sizing:border-box;width:100%;resize:vertical;padding:.7rem;border:1px solid #d8d2cb;border-radius:.55rem;font:inherit}.transito-check{margin-top:1.25rem;padding:1rem;background:#f7f4f0;border-radius:.65rem}.transito-check li{margin:.6rem 0}.transito-check label{display:flex;gap:.55rem;align-items:flex-start}.transito-account-state{font-size:.85rem;margin:.4rem 0}.transito-module-list button:disabled{color:inherit}@media(max-width:900px){.transito-module-list{grid-template-columns:repeat(2,minmax(0,1fr))}.transito-reading-layout{grid-template-columns:1fr}.transito-chapter-rail{order:2}.transito-production-cards{grid-template-columns:1fr}}@media(max-width:520px){.transito-module-list{grid-template-columns:1fr}.transito-reader{padding:12px}.transito-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.transito-tabs button{min-height:48px}.transito-reading-actions>div{display:flex;gap:.4rem}}';
 document.head.appendChild(style);
 global.document.addEventListener('central:open-transito-module',e=>{if(e.detail?.moduleId)open(e.detail)});
 global.document.addEventListener('central:open-transito-chapter',e=>{const id=String(e.detail?.chapterId||''),moduleId=id.match(/^ctb-\d{2}/)?.[0];if(moduleId)open({moduleId,chapterId:id,mode:session.mode})});
 global.TransitoNative={open,routeFromUrl,stats,get ready(){return true}};
 global.document.dispatchEvent(new CustomEvent('central:transito-ready'));
})(window);

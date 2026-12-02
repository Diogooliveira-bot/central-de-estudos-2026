/* Leitor nativo dos módulos autorais da trilha AMC; mantém navegação e progresso locais da Central. */
(function(g){
  'use strict'; if(g.AMCCourseReader)return;
  const MODULES={
    'ethics-m01':{url:'/content/amc/ethics-m01.json',discipline:'etica',reviewQuestions:1,completeQuestions:2,subject:'adm'},
    'ethics-m02':{url:'/content/amc/ethics-m01.json',discipline:'etica',reviewQuestions:1,completeQuestions:2,subject:'adm',defaultMode:'complete'},
    'traffic-m01':{url:'/content/amc/traffic-m01.json',discipline:'transito',reviewQuestions:1,completeQuestions:2,subject:'legesp'},
    'traffic-m02':{url:'/content/amc/traffic-m02.json',discipline:'transito',reviewQuestions:3,completeQuestions:4,subject:'legesp'},
    'traffic-m03':{url:'/content/amc/traffic-m03.json',discipline:'transito',reviewQuestions:5,completeQuestions:6,subject:'legesp'},
    'traffic-m04':{url:'/content/amc/traffic-m04.json',discipline:'transito',reviewQuestions:7,completeQuestions:8,subject:'legesp'},
    'admin-m01':{url:'/content/amc/admin-m01.json',discipline:'adm',reviewQuestions:21,completeQuestions:22,subject:'adm'},
    'info-m01':{url:'/content/amc/info-m01.json',discipline:'info',reviewQuestions:14,completeQuestions:15,subject:'info'}
  }; let cache={}, cached=null, overlay=null, body=null, mode='review', chapters=[];
  if(!document.querySelector('link[data-amc-reader-style]')){const style=document.createElement('link');style.rel='stylesheet';style.href='/ui/amc-course-reader-v1.css?v=20261129native1';style.dataset.amcReaderStyle='';document.head.append(style);}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let moduleId='ethics-m01';
  const key=(kind,index)=>'central-v6:amc:'+moduleId+':'+kind+':chapter:'+index+':read';
  function done(kind,index){try{localStorage.setItem(key(kind,index),'1')}catch(_){}}
  function progress(){return chapters.length?Math.round(chapters.reduce((n,_,i)=>n+(localStorage.getItem(key(mode,i))==='1'),0)*100/chapters.length):0}
  function update(){const pct=progress(),bar=overlay.querySelector('.bc-native-reader-progress'),label=overlay.querySelector('.bc-native-reader-meta'),finish=overlay.querySelector('[data-finish-reading]');if(bar)bar.style.width=pct+'%';if(label)label.textContent=pct+'% lido';if(finish)finish.disabled=pct<100;}
  function saveVisible(){if(!body)return;const box=body.getBoundingClientRect();body.querySelectorAll('[data-chapter-index]').forEach(section=>{const rect=section.getBoundingClientRect();if(rect.bottom>box.top+20&&rect.top<box.bottom-20)done(mode,Number(section.dataset.chapterIndex))});update()}
  async function open(id,view='review'){
    const config=MODULES[id];if(!config)return false; moduleId=id; mode=view==='complete'||(!view&&config.defaultMode==='complete')?'complete':'review';
    try{if(!cache[config.url]){const r=await fetch(config.url,{credentials:'same-origin',cache:'no-cache'});if(!r.ok)throw Error('Falha ao carregar conteúdo');cache[config.url]=await r.json();}cached=cache[config.url];}
    catch(e){console.error('[AMC] conteúdo indisponível',e);return false;}
    const lawMode=view==='law';
    if(lawMode){mode='law';chapters=(cached.leiEmDia||[]).map(item=>({title:item.article,html:'<p>'+esc(item.text)+'</p>'}));}
    else chapters=cached[mode]||[];
    if(!chapters.length)return false;
    const N=g.CentralNativeReadingSession;if(!N)return false;
    if(overlay){overlay.remove();overlay=null;body=null;}
    const root=N.create({id:'amc-native-reader',subject:config.subject,title:cached.title,eyebrow:(mode==='law'?'Lei em Dia':mode==='review'?'Revisão Guiada':'Conteúdo Completo')+' · AMC Fortaleza',close:()=>{overlay?.remove();overlay=null;body=null;},finish:()=>{chapters.forEach((_,i)=>done(mode,i));update()}});
    root.classList.add('adm-native-overlay'); overlay=root;
    const tools=root.querySelector('.bc-native-reader-tools');
    tools?.insertAdjacentHTML('beforeend','<button type="button" data-amc-view="review" aria-label="Abrir Revisão Guiada">Revisão</button><button type="button" data-amc-view="complete" aria-label="Abrir Conteúdo Completo">Completo</button><button type="button" data-amc-questions>Questões</button>');
    const law=(cached.leiEmDia||[]).map(item=>'<section><h4>'+esc(item.article)+'</h4><p>'+esc(item.text)+'</p></section>').join('');
    const lawSection=cached.leiEmDia?.length?'<details class="amc-reading-law"><summary>Lei em Dia</summary><p>Consulte os dispositivos oficiais e confira a vigência antes da prova.</p>'+law+'<p>'+cached.sources.map(s=>'<a href="'+esc(s.url)+'" target="_blank" rel="noopener">'+esc(s.title)+'</a>').join(' · ')+'</p></details>':'';
    const references='<section class="amc-reading-chapter"><h2>Referências oficiais</h2>'+cached.sources.map(s=>'<p><a target="_blank" rel="noopener" href="'+esc(s.url)+'">'+esc(s.title)+'</a></p>').join('')+'</section>';
    const html=chapters.map((c,i)=>'<section class="amc-reading-chapter" data-chapter-index="'+i+'" id="amc-chapter-'+i+'"><h2>'+esc(c.title)+'</h2>'+c.html+'</section>').join('')+(mode==='law'?references:lawSection)+(mode==='review'?'<section class="amc-reading-chapter"><h2>Check final de compreensão</h2>'+(cached.reviewCheck||'Revise os conceitos principais de cada capítulo e explique-os com suas palavras.')+'</section>':mode==='complete'?references:'');
    body=N.show(root,html,el=>'<nav>'+chapters.map((c,i)=>'<button type="button" data-amc-toc="'+i+'">'+esc(c.title.replace(/^\d+\.\s*/,''))+'</button>').join('')+'</nav>',0,saveVisible);
    body.querySelector('article')?.classList.add('adm-native-content');
    root.addEventListener('click',e=>{const toc=e.target.closest('[data-amc-toc]');if(toc){const s=body.querySelector('#amc-chapter-'+toc.dataset.amcToc);s?.scrollIntoView({behavior:'smooth'});return;}const tab=e.target.closest('[data-amc-view]');if(tab){open(moduleId,tab.dataset.amcView);return;}if(e.target.closest('[data-amc-questions]')){openQuestions(moduleId,mode==='complete'?'complete':'review');}});
    update();return true;
  }
  function openQuestions(id,view='review'){const config=MODULES[id];if(!config)return false;const n=view==='complete'?config.completeQuestions:config.reviewQuestions;if(!g.BCQuestoesArea?.openModule)return false;g.BCQuestoesArea.openModule(config.discipline,n);return true;}
  g.AMCCourseReader=Object.freeze({open,openQuestions});
})(window);

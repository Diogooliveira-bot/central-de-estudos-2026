/* Leitor nativo dos módulos autorais da trilha AMC; mantém navegação e progresso locais da Central. */
(function(g){
  'use strict'; if(g.AMCCourseReader)return;
  const DATA_URL='/content/amc/ethics-m01.json'; let cached=null, overlay=null, body=null, mode='review', chapters=[];
  if(!document.querySelector('link[data-amc-reader-style]')){const style=document.createElement('link');style.rel='stylesheet';style.href='/ui/amc-course-reader-v1.css?v=20261128r1';style.dataset.amcReaderStyle='';document.head.append(style);}
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let moduleId='ethics-m01';
  const key=(kind,index)=>'central-v6:amc:'+moduleId+':'+kind+':chapter:'+index+':read';
  function done(kind,index){try{localStorage.setItem(key(kind,index),'1')}catch(_){}}
  function progress(){return chapters.length?Math.round(chapters.reduce((n,_,i)=>n+(localStorage.getItem(key(mode,i))==='1'),0)*100/chapters.length):0}
  function update(){const pct=progress(),bar=overlay.querySelector('.bc-native-reader-progress'),label=overlay.querySelector('.bc-native-reader-meta'),finish=overlay.querySelector('[data-finish-reading]');if(bar)bar.style.width=pct+'%';if(label)label.textContent=pct+'% lido';if(finish)finish.disabled=pct<100;}
  function saveVisible(){if(!body)return;const box=body.getBoundingClientRect();body.querySelectorAll('[data-chapter-index]').forEach(section=>{const rect=section.getBoundingClientRect();if(rect.bottom>box.top+20&&rect.top<box.bottom-20)done(mode,Number(section.dataset.chapterIndex))});update()}
  async function open(id,view='review'){
    if(!['ethics-m01','ethics-m02'].includes(id))return false; moduleId=id; mode=view==='complete'?'complete':'review';
    try{if(!cached){const r=await fetch(DATA_URL,{credentials:'same-origin',cache:'no-cache'});if(!r.ok)throw Error('Falha ao carregar conteúdo');cached=await r.json();}}
    catch(e){console.error('[AMC] conteúdo indisponível',e);return false;}
    chapters=cached[mode]||[];if(!chapters.length)return false;
    const N=g.CentralNativeReadingSession;if(!N)return false;
    if(overlay){overlay.remove();overlay=null;body=null;}
    const root=N.create({id:'amc-native-reader',subject:'adm',title:cached.title,eyebrow:(mode==='review'?'Revisão Guiada':'Conteúdo Completo')+' · AMC Fortaleza',close:()=>{overlay?.remove();overlay=null;body=null;},finish:()=>{chapters.forEach((_,i)=>done(mode,i));update()}});
    root.classList.add('adm-native-overlay'); overlay=root;
    const law=(cached.leiEmDia||[]).map(item=>'<section><h4>'+esc(item.article)+'</h4><p>'+esc(item.text)+'</p></section>').join('');const html='<div class="amc-reading-tools"><button type="button" data-amc-view="review">Revisão Guiada</button><button type="button" data-amc-view="complete">Conteúdo Completo</button><button type="button" data-amc-questions>Questões comentadas</button><details><summary>Lei em Dia</summary><p>Dispositivos selecionados da Lei Municipal nº 11.360/2023 e da Constituição Federal; consulte o texto oficial completo e confira a vigência antes da prova.</p>'+law+'<p><a href="'+esc(cached.sources[0].url)+'" target="_blank" rel="noopener">Abrir lei municipal oficial</a> · <a href="'+esc(cached.sources[1].url)+'" target="_blank" rel="noopener">Abrir Constituição Federal</a></p></details></div>'+chapters.map((c,i)=>'<section class="amc-reading-chapter" data-chapter-index="'+i+'" id="amc-chapter-'+i+'"><h2>'+esc(c.title)+'</h2>'+c.html+'</section>').join('')+(mode==='review'?'<section class="amc-reading-chapter"><h2>Check final de compreensão</h2><p>Explique com suas palavras a diferença entre ética e moral; indique como princípios constitucionais orientam o agente público e cite uma providência adequada diante de conflito de interesses.</p><button type="button" data-amc-questions>Responder às questões de revisão</button></section>':'<section class="amc-reading-chapter"><h2>Referências</h2>'+cached.sources.map(s=>'<p><a target="_blank" rel="noopener" href="'+esc(s.url)+'">'+esc(s.title)+'</a></p>').join('')+'</section>');
    body=N.show(root,html,el=>'<nav>'+chapters.map((c,i)=>'<button type="button" data-amc-toc="'+i+'">'+esc(c.title.replace(/^\d+\.\s*/,''))+'</button>').join('')+'</nav>',0,saveVisible);
    body.querySelector('article')?.classList.add('adm-native-content');
    body.addEventListener('click',e=>{const toc=e.target.closest('[data-amc-toc]');if(toc){const s=body.querySelector('#amc-chapter-'+toc.dataset.amcToc);s?.scrollIntoView({behavior:'smooth'});return;}const tab=e.target.closest('[data-amc-view]');if(tab){open(moduleId,tab.dataset.amcView);return;}if(e.target.closest('[data-amc-questions]')){const n=mode==='review'?1:2;if(g.BCQuestoesArea?.openModule)g.BCQuestoesArea.openModule('etica',n);}});
    update();return true;
  }
  g.AMCCourseReader=Object.freeze({open});
})(window);

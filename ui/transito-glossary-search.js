/* Search, compare and navigate the canonical CTB Annex I glossary inside Central. */
(function (global) {
  'use strict';
  const DATA_URL='/content/transito/transito-anexo-i-glossario.json?v=20261130glossary2';
  let dataPromise;
  const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g,' ').trim();
  const h=value=>String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function load(){
    if(!dataPromise)dataPromise=fetch(DATA_URL,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw new Error('Glossário CTB indisponível ('+r.status+')');return r.json()}).then(d=>{global.__transitoGlossaryLabels=d.themeLabels||{};if(!Array.isArray(d.entries))throw new Error('Formato do glossário CTB inválido');return d}).catch(e=>{dataPromise=null;throw e});
    return dataPromise;
  }
  async function search(query,filters){
    const d=await load(),o=filters||{},terms=normalize(query).split(/\s+/).filter(Boolean);
    return d.entries.filter(e=>{
      if(o.theme&&e.theme!==o.theme)return false;
      if(o.status&&e.status!==o.status)return false;
      if(o.moduleId&&!(e.moduleIds||[]).includes(o.moduleId))return false;
      const text=normalize([e.name,e.legalDefinition,e.historicalDefinition,e.plainExplanation,e.theme,e.searchText].join(' '));
      return terms.every(t=>text.includes(t));
    }).sort((a,b)=>(a.status==='vigente'?0:1)-(b.status==='vigente'?0:1)||a.name.localeCompare(b.name,'pt-BR'));
  }
  function node(tag,cls,text){
    const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;
  }
  function moduleLabel(id){const n=Number(String(id).match(/\d+/)?.[0]||0);return 'M'+String(n).padStart(2,'0')}
  function go(type,detail){document.dispatchEvent(new CustomEvent('central:open-transito-'+type,{detail}))}
  function moduleLinks(entry){
    const box=node('p','bc-glossary-links');box.appendChild(node('strong','', 'Módulos relacionados: '));
    for(const id of entry.moduleIds||[]){
      if(id==='ctb-01'){const b=node('button','bc-glossary-link',moduleLabel(id)+' · disponível');b.type='button';b.addEventListener('click',()=>go('module',{moduleId:id}));box.appendChild(b)}
      else box.appendChild(node('span','bc-glossary-pending',moduleLabel(id)+' · em preparação'));
    }
    for(const id of entry.chapterIds||[]){
      if(String(id).startsWith('ctb-01-')){const b=node('button','bc-glossary-link bc-glossary-chapter-link','Abrir capítulo relacionado');b.type='button';b.addEventListener('click',()=>go('chapter',{chapterId:id}));box.appendChild(b)}
    }
    return box;
  }
  function card(entry){
    const article=node('article','bc-glossary-entry');article.dataset.glossaryId=entry.id;
    const title=node('h4','bc-glossary-name',entry.name);
    title.appendChild(node('span',entry.status==='vigente'?'bc-glossary-current':'bc-glossary-status',entry.status==='vigente'?'Vigente':'Revogado — histórico'));
    article.appendChild(title);
    article.appendChild(node('h5','bc-glossary-field-label',entry.status==='vigente'?'Definição legal vigente':'Redação histórica — não vigente'));
    article.appendChild(node('p','bc-glossary-legal',entry.legalDefinition||entry.historicalDefinition||'Sem texto histórico disponível.'));
    article.appendChild(node('h5','bc-glossary-field-label','Em linguagem simples'));
    article.appendChild(node('p','bc-glossary-explanation',entry.plainExplanation));
    article.appendChild(node('p','bc-glossary-meta',(global.__transitoGlossaryLabels?.[entry.theme]||entry.theme.replace(/_/g,' '))+' · '+entry.theme));
    article.appendChild(moduleLinks(entry));
    const a=node('a','bc-glossary-source','Fonte oficial: CTB, Anexo I');a.href=entry.status==='revogado'&&entry.revocationReference?.url?entry.revocationReference.url:entry.officialReference.url;a.target='_blank';a.rel='noopener noreferrer';article.appendChild(a);
    return article;
  }
  function renderResults(root,entries,status){
    const box=root.querySelector('[data-glossary-results]');box.replaceChildren();
    root.querySelector('[data-glossary-count]').textContent=entries.length+' '+(entries.length===1?'conceito':'conceitos');
    if(!entries.length){box.appendChild(node('p','bc-glossary-empty','Nenhum conceito encontrado.'));return}
    for(const current of ['vigente','revogado']){
      if(status&&status!==current)continue;
      const group=entries.filter(e=>e.status===current);if(!group.length)continue;
      const section=node('section','bc-glossary-status-group');
      section.appendChild(node('h4','bc-glossary-group-heading',current==='vigente'?'Conceitos vigentes':'Conceitos históricos (revogados)'));
      group.forEach(e=>section.appendChild(card(e)));box.appendChild(section);
    }
  }
  function comparisonView(data){
    const wrap=node('section','bc-glossary-comparisons');wrap.appendChild(node('h4','bc-glossary-comparisons-title','Comparações úteis em prova'));
    const byName=new Map(data.entries.map(e=>[e.name,e]));
    for(const group of data.comparisonGroups||[]){
      const details=node('details','bc-glossary-comparison');const summary=node('summary','',group.title);details.appendChild(summary);
      const grid=node('div','bc-glossary-comparison-grid');
      for(const term of group.terms||[]){
        const e=byName.get(term);if(!e)continue;
        const item=node('article','bc-glossary-comparison-item');item.appendChild(node('h5','',e.name));
        item.appendChild(node('p','bc-glossary-compare-definition',e.legalDefinition||e.historicalDefinition||'Conceito revogado.'));
        item.appendChild(node('p','bc-glossary-compare-explanation',e.plainExplanation));grid.appendChild(item);
      }
      details.appendChild(grid);wrap.appendChild(details);
    }
    return wrap;
  }
  async function mount(container,options){
    if(!container)throw new TypeError('Contêiner do glossário não informado');
    const data=await load(),root=node('section','bc-transito-glossary');root.setAttribute('aria-label','Glossário pesquisável do Anexo I do CTB');
    const title=node('h3','bc-glossary-title','Glossário do Anexo I'),intro=node('p','bc-glossary-intro','Pesquise os conceitos legais, filtre por situação e compare termos próximos.');
    const controls=node('div','bc-glossary-controls'),input=node('input','bc-glossary-search'),theme=node('select','bc-glossary-theme'),status=node('select','bc-glossary-status-filter');
    input.type='search';input.placeholder='Buscar conceito ou expressão';input.setAttribute('aria-label','Buscar no glossário');
    theme.setAttribute('aria-label','Filtrar por grupo');const anyTheme=node('option','','Todos os grupos');anyTheme.value='';theme.appendChild(anyTheme);
    [...new Set(data.entries.map(e=>e.theme))].sort((a,b)=>(data.themeLabels?.[a]||a).localeCompare(data.themeLabels?.[b]||b,'pt-BR')).forEach(key=>{const opt=node('option','',data.themeLabels?.[key]||key.replace(/_/g,' '));opt.value=key;theme.appendChild(opt)});
    status.setAttribute('aria-label','Filtrar por vigência');[['','Vigentes e históricos'],['vigente','Somente vigentes'],['revogado','Somente históricos']].forEach(([v,label])=>{const o=node('option','',label);o.value=v;status.appendChild(o)});
    controls.append(input,theme,status);
    const counter=node('p','bc-glossary-count','126 conceitos'),results=node('div','bc-glossary-results');results.dataset.glossaryResults='';counter.dataset.glossaryCount='';
    root.append(title,intro,controls,counter,results,comparisonView(data));container.replaceChildren(root);
    const run=async()=>renderResults(root,await search(input.value,{...(options||{}),theme:theme.value,status:status.value}),status.value);
    input.addEventListener('input',run);theme.addEventListener('change',run);status.addEventListener('change',run);
    await run();return {search:run,element:root};
  }
  const style=document.createElement('style');style.textContent='.bc-transito-glossary{color:var(--text,#302b28);font:inherit}.bc-glossary-title{margin:0 0 .35rem;font-size:1.2rem;font-weight:600;line-height:1.3}.bc-glossary-intro,.bc-glossary-meta{color:var(--muted,#766d67)}.bc-glossary-controls{display:grid;grid-template-columns:minmax(0,2fr) repeat(2,minmax(10rem,1fr));gap:.65rem;margin:.8rem 0}.bc-glossary-controls input,.bc-glossary-controls select{box-sizing:border-box;min-width:0;min-height:44px;padding:.65rem .75rem;border:1px solid #d8d2cb;border-radius:.6rem;background:var(--surface,#fff);color:inherit;font:inherit}.bc-glossary-count{font-size:.875rem;color:var(--muted,#766d67)}.bc-glossary-results,.bc-glossary-status-group{display:grid;gap:.75rem}.bc-glossary-group-heading{margin:.75rem 0 0}.bc-glossary-entry,.bc-glossary-comparison-item{padding:1rem;border:1px solid #e4dfd9;border-radius:.75rem;background:var(--surface,#fff)}.bc-glossary-entry h4{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:0 0 .6rem;font-size:1rem}.bc-glossary-field-label{margin:.65rem 0 .1rem;font-size:.86rem}.bc-glossary-legal,.bc-glossary-explanation,.bc-glossary-comparison p{margin:.35rem 0;line-height:1.55}.bc-glossary-meta,.bc-glossary-source,.bc-glossary-links{font-size:.82rem}.bc-glossary-current,.bc-glossary-status{padding:.2rem .5rem;border-radius:999px;background:#e5f2e9;color:#245d36;font-size:.75rem}.bc-glossary-status{background:#f5e8d8;color:#71451d}.bc-glossary-links{display:flex;align-items:center;flex-wrap:wrap;gap:.4rem;margin:.45rem 0}.bc-glossary-link{border:0;padding:.2rem .45rem;background:#eee9f5;color:#44365b;border-radius:.4rem;font:inherit;cursor:pointer}.bc-glossary-pending{color:var(--muted,#766d67)}.bc-glossary-empty{padding:1rem;border:1px dashed #d8d2cb;border-radius:.6rem}.bc-glossary-comparisons{display:grid;gap:.65rem;margin-top:1.2rem}.bc-glossary-comparison{border:1px solid #e4dfd9;border-radius:.65rem;padding:.7rem .9rem}.bc-glossary-comparison summary{cursor:pointer;font-weight:600}.bc-glossary-comparison-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem;margin-top:.65rem}.bc-glossary-comparison-item h5{margin:0 0 .35rem}.bc-glossary-comparison-item{padding:.75rem}.bc-glossary-compare-definition{font-size:.88rem}.bc-glossary-source{display:inline-block;margin-top:.35rem}@media(max-width:760px){.bc-glossary-controls{grid-template-columns:1fr 1fr}.bc-glossary-search{grid-column:1/-1}.bc-glossary-comparison-grid{grid-template-columns:1fr}}';
  document.head.appendChild(style);
  global.TransitoGlossary={load,search,mount,normalize};
})(window);

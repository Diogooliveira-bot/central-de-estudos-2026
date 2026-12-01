(function(g){'use strict';
const INDEX=(g.ADM_NATIVE_INDEX&&g.ADM_NATIVE_INDEX.modules)||{};
const CONTENT=g.ADM_NATIVE_CONTENT=g.ADM_NATIVE_CONTENT||{};
const LEGACY=g.ADM_NATIVE_LEGACY=g.ADM_NATIVE_LEGACY||{};
const loaded={};
const approvedLoaded={};
const k=(uid,kind,suffix)=>`central-v6:adm-native:${uid}:${kind}:${suffix}`;
const clamp=n=>Math.max(0,Math.min(100,Math.round(Number(n)||0)));
function num(uid){return Number(INDEX[uid]?.number)||0}
function progress(uid,kind){return clamp(localStorage.getItem(k(uid,kind,'read'))||0)}
function sessions(uid){return g.ADM_SESSION_INDEX?.[num(uid)]||[]}
function sessionKey(uid,index){return k(uid,'complete',`session-${index}`)}
function sessionDone(uid,index){try{return localStorage.getItem(sessionKey(uid,index))==='1'}catch(_){return false}}
function sessionCount(uid){return sessions(uid).filter((_,i)=>sessionDone(uid,i+1)).length}
function itemKey(uid,index){return k(uid,'complete',`check-${index}`)}
function moduleProgress(uid){return Math.round((progress(uid,'summary')+progress(uid,'complete'))/2)}
function stats(){const uids=Object.keys(INDEX),vals=uids.map(moduleProgress),done=vals.filter(x=>x>=100).length,pct=Math.round(vals.reduce((a,b)=>a+b,0)/(vals.length||1));return {total:uids.length,done,pct,unit:'módulos'}}
function loadData(uid){if(CONTENT[uid])return Promise.resolve(CONTENT[uid]);if(loaded[uid])return loaded[uid];const n=String(num(uid)).padStart(2,'0');loaded[uid]=new Promise((resolve,reject)=>{const script=document.createElement('script');const dataVersion=uid==='adm-01-01-regime-juridico-e-principios'?'20261121adm-m01-artes1':'20261005adm1';script.src='/content/adm/m'+n+'-native-data-lite.js?v='+dataVersion;script.onload=()=>{if(CONTENT[uid])resolve(CONTENT[uid]);else{loaded[uid]=null;reject(new Error('Conteúdo ADM M'+n+' não localizado'))}};script.onerror=()=>{loaded[uid]=null;reject(new Error('Falha ao carregar conteúdo ADM M'+n))};document.head.appendChild(script)});return loaded[uid]}
function loadApprovedComplete(uid){const n=num(uid);if(!n)return Promise.reject(new Error('Módulo ADM inválido'));if(g.ADM_APPROVED_COMPLETE?.[n])return Promise.resolve(g.ADM_APPROVED_COMPLETE[n]);if(approvedLoaded[n])return approvedLoaded[n];approvedLoaded[n]=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=`/content/adm/m${String(n).padStart(2,'0')}-approved-complete.js?v=20261025admtabelas1`;script.onload=()=>{if(g.ADM_APPROVED_COMPLETE?.[n])resolve(g.ADM_APPROVED_COMPLETE[n]);else{approvedLoaded[n]=null;reject(new Error('Apostila aprimorada M'+n+' não localizada'))}};script.onerror=()=>{approvedLoaded[n]=null;reject(new Error('Falha ao carregar apostila aprimorada M'+n))};document.head.appendChild(script)});return approvedLoaded[n]}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function escAttr(s){return esc(s).replace(/`/g,'&#96;')}
function existingTopic(uid){try{return typeof g.topicByUid==='function'?g.topicByUid(uid):null}catch(_){return null}}
function toolButton(uid,kind,label){const x=existingTopic(uid),t=x?.t;const jsUid=String(uid).replace(/'/g,"\\'");if(kind==='anki')return `<button onclick="AdmNative.tool('${jsUid}','anki')">${label}</button>`;if(kind==='decorando')return `<button onclick="AdmNative.tool('${jsUid}','decorando')">${label}</button>`;if(kind==='vade')return `<button onclick="AdmNative.tool('${jsUid}','vade')">${label}</button>`;if(kind==='tec')return `<button onclick="AdmNative.tool('${jsUid}','tec')">${label}</button>`;return `<button class="is-disabled" disabled>${label}</button>`}
function tools(uid){return `<div class="adm-native-module-tools"><span>FERRAMENTAS DO MÓDULO</span><div>${toolButton(uid,'decorando','📖 Lei em Dia')}${toolButton(uid,'vade','⚖ Vade Mecum')}</div></div>`}
function externalStats(uid){let rows=[];try{const rawKey=`central-v6:module-rounds:${uid}`;rows=JSON.parse(localStorage.getItem(rawKey)||'[]');if(!Array.isArray(rows)||!rows.length){const perf=typeof g.getPerf==='function'?g.getPerf(uid):[];if(Array.isArray(perf)&&perf.length)rows=perf.slice(-3).map(x=>({done:x.q,correct:x.c}))}}catch(_){rows=[]}const normalized=(Array.isArray(rows)?rows:[]).slice(0,3).map(r=>({done:Math.max(0,Number(r.done??r.valid??r.q)||0),correct:Math.max(0,Number(r.correct??r.c)||0)}));while(normalized.length<3)normalized.push({done:0,correct:0});const completed=normalized.filter(r=>r.done>0).length,done=normalized.reduce((n,r)=>n+r.done,0),correct=normalized.reduce((n,r)=>n+Math.min(r.correct,r.done),0),accuracy=done?Math.round(correct/done*100):null;return {completed,rounds:3,done,correct,accuracy,pct:Math.round(completed/3*100)}}
function progressPanel(uid){const theory=moduleProgress(uid),ext=externalStats(uid);return `<section class="adm-native-progress-panel"><div class="adm-native-progress-line"><div class="adm-native-progress-copy"><b>Progresso da teoria</b><span>${theory}% concluído</span></div><div class="adm-native-wide-bar"><i data-adm-theory-bar style="width:${theory}%"></i></div><small>Versão resumida + versão completa</small></div><div class="adm-native-progress-line"><div class="adm-native-progress-copy"><b>Questões externas</b><span>${ext.pct}% · ${ext.completed}/3 rodadas</span></div><div class="adm-native-wide-bar external"><i data-adm-external-bar style="width:${ext.pct}%"></i></div><small>${ext.done?`${ext.done} feitas · ${ext.correct} acertos · ${ext.accuracy}% de aproveitamento`:'Nenhuma rodada registrada ainda'}</small></div></section>`}
function noteStorageKey(uid){try{if(typeof g.key==='function')return g.key(uid,'notes')}catch(_){}return `central-v6:${uid}:notes`}
function readNotes(uid){try{if(typeof g.getNotes==='function'){const x=g.getNotes(uid);if(Array.isArray(x))return x}const x=JSON.parse(localStorage.getItem(noteStorageKey(uid))||'[]');return Array.isArray(x)?x:[]}catch(_){return []}}
function notesPanel(uid){const notes=readNotes(uid);return `<section class="adm-native-notes"><div class="adm-native-notes-head"><div><span>ANOTAÇÕES DO MÓDULO</span><b>Registre sua dúvida, regra ou pegadinha</b></div><small>${notes.length} salva${notes.length===1?'':'s'}</small></div><textarea data-adm-note-input="${escAttr(uid)}" placeholder="Escreva uma anotação sobre este módulo..."></textarea><div class="adm-native-note-actions"><button onclick="AdmNative.saveNote('${String(uid).replace(/'/g,"\\'")}')">Salvar anotação</button></div><div class="adm-native-note-list">${notes.slice().reverse().slice(0,8).map(n=>`<article><p>${esc(n.text||'')}</p><small>${n.at?new Date(n.at).toLocaleString('pt-BR'):''}</small></article>`).join('')||'<small>Nenhuma anotação salva neste módulo.</small>'}</div></section>`}
function orientation(uid){
 const m=INDEX[uid];if(!m)return '';
 return g.BCOrientation?g.BCOrientation.html('adm:'+m.number):'';
}
function sessionPanel(uid){const list=sessions(uid);if(!list.length)return '';return `<details class="adm-session-plan" data-adm-sessions="${escAttr(uid)}"><summary><span>Estudar por sessão</span><small data-adm-session-count>${sessionCount(uid)}/${list.length} concluídas</small></summary><p>Abra uma sessão no leitor e marque o check quando terminar. Você pode continuar depois.</p><div class="adm-session-list">${list.map((title,i)=>{const n=i+1,done=sessionDone(uid,n);return `<div class="adm-session-row${done?' is-done':''}" data-adm-session-row="${n}"><label><input type="checkbox" ${done?'checked ':''}onchange="AdmNative.toggleSession('${uid}',${n},this.checked)"><span>${title}</span></label><button type="button" onclick="AdmNative.open('${uid}','complete',false,${n})">Abrir sessão</button></div>`}).join('')}</div></details>`}
function card(uid,kind,title,desc,qs){const p=progress(uid,kind),isSummary=kind==='summary';return `<article class="adm-cf-card ${isSummary?'adm-cf-card-review':'adm-cf-card-primary'}" data-kind="${kind}"><span class="adm-cf-icon" aria-hidden="true">${isSummary?'⚡':'📚'}</span><b>${title}</b><small>${desc}</small><span class="adm-cf-tags" aria-hidden="true"><span>${isSummary?'▤ Resumo':'▤ Apostila'}</span><span>${isSummary?'Pontos essenciais':'Conteúdo completo'}</span></span><div class="adm-cf-actions"><button type="button" class="adm-cf-button" onclick="AdmNative.open('${uid}','${kind}',false)">${isSummary?'Revisar conteúdo':'Estudar conteúdo'}${p?' · '+p+'% lido':''}</button>${g.BCQuestionsRemoved?'':`<button type="button" class="adm-cf-button adm-cf-quiz" onclick="AdmNative.open('${uid}','${kind}',true)">Resolver ${qs} questões</button>`}</div><span class="adm-cf-progress" aria-label="${p}% lido"><i style="width:${p}%"></i></span></article>`}
function reviewPanel(uid){let saved='';try{saved=localStorage.getItem(typeof g.key==='function'?g.key(uid,'review'):`central-v6:${uid}:review`)||''}catch(_){}const date=saved||new Date().toISOString().slice(0,10);return `<section class="adm-cf-scheduled-review"><b>REVISÃO</b>${saved?`<small>Marcada para ${esc(saved.split('-').reverse().join('/'))}</small>`:''}<input id="rev-${escAttr(uid)}" type="date" value="${escAttr(date)}"><button type="button" onclick="scheduleReview('${String(uid).replace(/'/g,"\\'")}')">Agendar revisão</button></section>`}
function cards(uid){const m=INDEX[uid];if(!m)return '';return `<section class="adm-native-zone" data-adm-native="${uid}"><div class="adm-native-zone-head"><div><span>MÓDULO ${String(m.number).padStart(2,'0')}</span><b>${esc(m.title)}</b></div><strong>${moduleProgress(uid)}% leitura</strong></div>${progressPanel(uid)}${orientation(uid)}<div class="adm-cf-cards" aria-label="Materiais e exercícios do módulo">${card(uid,'summary','Versão de revisão','Teoria resumida para retomar os pontos essenciais e revisar rapidamente.',m.summaryQuestions)}${card(uid,'complete','Teoria completa','Apostila integral do módulo, para estudar o conteúdo em profundidade.',m.completeQuestions)}</div>${notesPanel(uid)}${reviewPanel(uid)}${tools(uid)}</section>`}
function sharingPanel(uid){const number=num(uid),code=`M${String(number).padStart(2,'0')}`,all=Array.isArray(g.ADM_SHARING_LINKS?.items)?g.ADM_SHARING_LINKS.items:[],rows=all.filter(x=>x.modulo===code);if(!rows.length)return '';return `<section class="adm-native-preserved adm-native-sharing" aria-label="Cadernos de questões ${esc(code)}"><div class="adm-native-preserved-head"><b>Cadernos de questões</b><small>${rows.length} caderno${rows.length===1?'':'s'} vinculado${rows.length===1?'':'s'} ao ${esc(code)}</small></div><div class="adm-native-sharing-list">${rows.map(x=>{const reviewed=x.status==='Em revisão',label=x.subdivisao?`${x.subdivisao} · ${x.titulo}`:`${code} geral · ${x.titulo}`,detail=reviewed?`${x.status} · ${x.pendencia}`:`${Number(x.quantidade)} questões`;return `<a class="adm-native-sharing-link${reviewed?' is-review':''}" href="${escAttr(x.link)}" target="_blank" rel="noopener noreferrer" data-adm-share="${escAttr(x.subdivisao||code)}"><span><b>${esc(label)}</b><small>${esc(detail)}</small></span><span class="adm-native-sharing-action">Abrir caderno ↗</span></a>`}).join('')}</div></section>`}
function moduleSpecific(el,n){if(!el||el.nodeType!==1)return false;const s=((el.id||'')+' '+(el.className||'')).toLowerCase();const pats=[`adm-m${n}`,`adm-m${String(n).padStart(2,'0')}`,`adm${n}x`,`adm${String(n).padStart(2,'0')}x`];return pats.some(p=>s.includes(p))}
function cleanLegacyHtml(html,uid){
 const n=num(uid),host=document.createElement('div');host.innerHTML=html;
 const legacy=[];
 [...host.children].forEach(el=>{if(moduleSpecific(el,n)){legacy.push(el.outerHTML)}});
 if(legacy.length)LEGACY[uid]=legacy.join('\n');
 // Keep the canonical theory and internal questions, while hiding only the legacy
 // external-performance/filter widgets from both the module and the reader copy.
 const sanitizeReaderHtml=value=>{const copy=document.createElement('div');copy.innerHTML=value;copy.querySelectorAll('.perf-form,.history-label,.hist').forEach(el=>el.remove());copy.querySelectorAll('.resource').forEach(el=>{const label=el.querySelector('.resource-label')?.textContent||'';if(/Filtro do TEC|TEC manual|QConcursos manual/i.test(label))el.remove()});copy.querySelectorAll('.adm-native-preserved,.adm-native-notes,.adm-native-sharing').forEach(el=>el.remove());return copy.innerHTML};
 if(LEGACY[uid])LEGACY[uid]=sanitizeReaderHtml(LEGACY[uid]);
 const shell=document.createElement('div');shell.innerHTML=cards(uid);return shell.innerHTML
}
function patchRenderDetail(){if(g.__admNativeRenderDetailPatched||typeof g.renderDetail!=='function')return false;const base=g.renderDetail;g.renderDetail=function(s,t,r){const html=base.apply(this,arguments);if(!s||s.id!=='adm'||!t||!INDEX[t.uid])return html;return cleanLegacyHtml(html,t.uid)};g.__admNativeRenderDetailPatched=true;try{g.renderAll&&g.renderAll()}catch(_){}return true}
function patchSubjStats(){if(g.__admNativeSubjStatsPatched||typeof g.subjStats!=='function')return;const base=g.subjStats;g.subjStats=function(s){if(s&&s.id==='adm')return stats();return base.apply(this,arguments)};g.__admNativeSubjStatsPatched=true}
function setRead(uid,kind,v){const old=progress(uid,kind),next=Math.max(old,clamp(v));localStorage.setItem(k(uid,kind,'read'),String(next));updateCards(uid);updateSubject()}
function markModuleRead(uid){setRead(uid,'summary',100);setRead(uid,'complete',100)}
function toggleSession(uid,index,checked){if(!INDEX[uid]||index<1||index>sessions(uid).length)return;try{if(checked)localStorage.setItem(sessionKey(uid,index),'1');else localStorage.removeItem(sessionKey(uid,index))}catch(_){}updateSessionUi(uid)}
function updateSessionUi(uid){
 const count=`${sessionCount(uid)}/${sessions(uid).length} concluídas`;
 document.querySelectorAll(`[data-adm-sessions="${uid}"]`).forEach(plan=>{
  const value=plan.querySelector('[data-adm-session-count]');if(value)value.textContent=count;
  plan.querySelectorAll('[data-adm-session-row]').forEach(row=>{const done=sessionDone(uid,Number(row.dataset.admSessionRow));row.classList.toggle('is-done',done);row.querySelector('input').checked=done});
 });
 document.querySelectorAll('#adm-native-reader [data-adm-session-check]').forEach(input=>{if(active?.uid===uid)input.checked=sessionDone(uid,Number(input.dataset.admSessionCheck))});
}
function updateCards(uid){
  document.querySelectorAll(`[data-adm-native="${uid}"]`).forEach(z=>{
    const strong=z.querySelector('.adm-native-zone-head strong');
    if(strong)strong.textContent=moduleProgress(uid)+'% leitura';
    ['summary','complete'].forEach(kind=>{
      const c=z.querySelector(`[data-kind="${kind}"]`);if(!c)return;
      const p=progress(uid,kind),b=c.querySelector('.adm-native-card-top b'),i=c.querySelector('.adm-native-mini-bar i');
      if(b)b.textContent=p+'% lido';if(i)i.style.width=p+'%';
    });
    const theory=moduleProgress(uid),th=z.querySelector('[data-adm-theory-bar]');
    if(th)th.style.width=theory+'%';
    const theoryCopy=z.querySelector('.adm-native-progress-line:first-child .adm-native-progress-copy span');
    if(theoryCopy)theoryCopy.textContent=theory+'% concluído';
    const ext=externalStats(uid),ex=z.querySelector('[data-adm-external-bar]');
    if(ex)ex.style.width=ext.pct+'%';
    const extLine=z.querySelectorAll('.adm-native-progress-line')[1];
    if(extLine){
      const span=extLine.querySelector('.adm-native-progress-copy span'),small=extLine.querySelector('small');
      if(span)span.textContent=`${ext.pct}% · ${ext.completed}/3 rodadas`;
      if(small)small.textContent=ext.done?`${ext.done} feitas · ${ext.correct} acertos · ${ext.accuracy}% de aproveitamento`:'Nenhuma rodada registrada ainda';
    }
  });
}
function updateSubject(){const el=document.querySelector('.subject[data-id="adm"]');if(!el)return;const uids=Object.keys(INDEX),vals=uids.map(moduleProgress),pct=Math.round(vals.reduce((a,b)=>a+b,0)/(vals.length||1)),done=vals.filter(x=>x>=100).length;const c=el.querySelector('.subject-count'),p=el.querySelector('.subject-pct'),bar=el.querySelector('.subject-bar span');if(c)c.textContent=`${done}/${uids.length} módulos`;if(p){p.textContent=pct+'%';p.classList.toggle('done',pct===100)}if(bar)bar.style.width=pct+'%';el.querySelectorAll('.topic-item').forEach(row=>{const uid=row.dataset.uid;if(!INDEX[uid])return;row.classList.add('adm-native-module-row');const origin=row.querySelector('.topic-origin');if(origin)origin.textContent=`Módulo ${String(num(uid)).padStart(2,'0')}`;const type=row.querySelector('.type');if(type)type.textContent=moduleProgress(uid)+'%';})}
let active=null;
let checksObserver=null;
function buildToc(body){const hs=[...body.querySelectorAll('h1,h2,h3')].filter(h=>!h.closest('details'));return hs.map((h,i)=>{if(!h.id)h.id='adm-native-h-'+i;return `<button onclick="document.getElementById('${h.id}').scrollIntoView({behavior:'smooth',block:'start'})">${esc(h.textContent)}</button>`}).join('')}
function sessionHeadings(article){return [...article.querySelectorAll('h2')].filter(h=>h.hasAttribute('data-adm-session')||/^(?:SESSÃO\s+\d+|S\d+\s*[—-])/i.test(h.textContent.trim()));}
/* Destaque de subtítulos das apostilas completas; não altera o leitor compartilhado. */
const ADM_MINOR_TITLES=/^(?:Como estudar (?:este|o) módulo|Entenda primeiro|Regra jurídica|Por que isso existe\?|Como cai na prova|O que levar(?: para a prova)?|O que decorar|O mérito administrativo|Exemplos?(?: práticos?| de prova)?|Atenção(?: à prova)?|Pegadinha(?: da banca)?|Resumo(?: final)?|Conceito(?:-chave)?|Critério-chave|Síntese(?: para revisão)?|Caso prático)$/i;
function emphasizeAdmTitles(article){
 if(!article)return;
 article.classList.add('adm-approved-reading');
 [...article.querySelectorAll(':scope > p')].forEach(p=>{
  if(p.children.length||p.querySelector('br,input,a,table,code'))return;
  const title=p.textContent.trim().replace(/\s+/g,' ');
  const previous=p.previousElementSibling;
  const afterSession=previous?.tagName==='H2'&&/^(?:SESSÃO\s+\d+|S\d+\s*[—-])/i.test(previous.textContent.trim());
  if(!ADM_MINOR_TITLES.test(title)&&!(afterSession&&title.length>=8&&title.length<=95&&!/[.!?]$/.test(title)))return;
  const heading=document.createElement('h3');
  heading.className='adm-approved-subtitle';
  heading.textContent=title;
  p.replaceWith(heading);
 });
}
function setupCompleteChecks(uid,body){
 const article=body.querySelector('.bc-native-article');
 const hydrate=()=>{
  emphasizeAdmTitles(article);
  const headings=[...article.querySelectorAll('h2')];
  const sectionHeadings=sessionHeadings(article);
  sectionHeadings.forEach((heading,i)=>{
   const n=i+1,next=headings.find(h=>heading.compareDocumentPosition(h)&Node.DOCUMENT_POSITION_FOLLOWING);
   if(!article.querySelector(`[data-adm-session-check="${n}"]`)){
    const wrap=document.createElement('div');wrap.className='adm-session-reader-check';
    const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.dataset.admSessionCheck=String(n);
    label.append(input,document.createTextNode(` Marcar sessão ${n} como concluída`));wrap.append(label);
    if(next)next.before(wrap);else article.append(wrap);
   }
  });
  article.querySelectorAll('[data-adm-session-check]').forEach(input=>{input.checked=sessionDone(uid,Number(input.dataset.admSessionCheck))});
  article.querySelectorAll('[data-adm-check]').forEach(input=>{try{input.checked=localStorage.getItem(itemKey(uid,Number(input.dataset.admCheck)))==='1'}catch(_){}});
 };
 body.addEventListener('change',event=>{
  const input=event.target;if(!input.matches?.('input'))return;
  if(input.hasAttribute('data-adm-session-check'))toggleSession(uid,Number(input.dataset.admSessionCheck),input.checked);
  else if(input.hasAttribute('data-adm-check')){try{const key=itemKey(uid,Number(input.dataset.admCheck));if(input.checked)localStorage.setItem(key,'1');else localStorage.removeItem(key)}catch(_){}}
 });
 hydrate();
 checksObserver=new MutationObserver(mutations=>{if(mutations.some(m=>m.target===article&&m.type==='childList'))hydrate()});
 checksObserver.observe(article,{childList:true});
}

/* Piloto M03: recuperação ativa, sem tocar nas apostilas, questões ou APIs. */
function mountAdmM03Pilot(body){
 const article=body.querySelector('.bc-native-article'), original=article?.querySelector('.adm-author-reading');
 if(!original||article.querySelector('[data-adm-m03-pilot]'))return;
 const cards=[
 ['O que é um ato administrativo?','Uma licença e a pintura de uma escola são atos administrativos em sentido estrito?','A licença produz efeitos jurídicos; a pintura é atividade material.','Ato administrativo é manifestação destinada a produzir efeitos jurídicos no exercício da função administrativa.'],
 ['Os cinco elementos de validade','Quais são os cinco elementos e qual pergunta cada um responde?','Competência: quem? Finalidade: para quê? Forma: como se exterioriza? Motivo: por quê? Objeto: qual efeito jurídico imediato?','Competência · finalidade · forma · motivo · objeto.'],
 ['Motivo, motivação e teoria dos motivos determinantes','Se a autoridade declara um motivo falso para remover um servidor, qual é a consequência jurídica a examinar?','O motivo é o fundamento de fato e de direito; motivação é sua exposição. A falsidade do motivo declarado pode invalidar o ato pela teoria dos motivos determinantes.','Motivo não é motivação. Os motivos declarados vinculam a validade do ato.'],
 ['Atributos dos atos administrativos','A Administração pode executar qualquer ato sem autorização judicial prévia?','Não. A autoexecutoriedade depende de previsão legal ou de situação que a justifique. Nem todos os atos têm imperatividade ou autoexecutoriedade.','Presunção de legitimidade relativa; imperatividade, autoexecutoriedade e tipicidade não se confundem.'],
 ['Atos vinculados, discricionários e mérito','O Judiciário pode controlar um ato discricionário sem escolher a política pública no lugar da Administração?','Sim. Pode controlar a juridicidade, inclusive finalidade, motivos e proporcionalidade, sem substituir a escolha legítima de mérito.','Vinculado: solução prevista em lei. Discricionário: margem legal de escolha.'],
 ['Principais classificações dos atos','Como distinguir ato simples, complexo e composto pela formação da vontade?','Simples: manifestação de um órgão, ainda que colegiado. Complexo: vontades de órgãos distintos se unem em um ato. Composto: ato principal depende de ato acessório.','Classifique pelo critério: formação da vontade, destinatários ou efeitos.'],
 ['Perfeição, validade, eficácia e efeitos','Um ato regularmente formado que depende de publicação pode ser perfeito, válido e ainda ineficaz?','Sim. Perfeição é formação concluída, validade é conformidade jurídica e eficácia é aptidão para produzir efeitos.','Perfeito ≠ válido ≠ eficaz.'],
 ['Anulação, revogação e convalidação','Uma autorização válida deixou de ser conveniente; uma licença foi emitida ilegalmente. Qual medida cabe em cada caso?','Revogação da autorização, se revogável; anulação da licença, observados os limites legais. Vício sanável pode admitir convalidação sem lesão ao interesse público ou prejuízo a terceiros.','Anular: ilegalidade. Revogar: mérito. Convalidar: vício sanável (art. 55 da Lei 9.784/1999).'],
 ['Um caso completo: da decisão à revisão','Que sequência de análise usar diante de uma decisão administrativa questionada?','Identifique a competência, a finalidade, a forma, o motivo e o objeto; examine validade, eficácia e eventual medida de correção ou extinção.','Na esfera federal, o art. 54 da Lei 9.784/1999 prevê decadência de cinco anos para anular ato favorável, salvo comprovada má-fé.']
 ];
 const key='bc:preview:adm-m03:recall:v1',intervals=[1,7,15,30,60];
 let state={};let storageOK=true;
 try{state=JSON.parse(localStorage.getItem(key)||'{}')||{};if(typeof state!=='object'||Array.isArray(state))state={}}catch(_){state={};storageOK=false}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch(_){storageOK=false}};
 const panel=document.createElement('section');panel.dataset.admM03Pilot='1';panel.setAttribute('aria-label','Revisão inteligente — piloto');
 const style=document.createElement('style');style.textContent=
 '[data-adm-m03-pilot]{color:inherit;margin:0 0 24px;font-family:inherit;font-size:1rem;line-height:1.5}'+
 '[data-adm-m03-pilot] .pilot-box{border:1px solid var(--line,#a3bac5);border-radius:14px;padding:clamp(14px,3vw,24px);background:var(--card,transparent)}'+
 '[data-adm-m03-pilot] .pilot-kicker{font-size:.72rem;font-weight:700;letter-spacing:.09em;color:var(--muted,inherit)}'+
 '[data-adm-m03-pilot] .pilot-title{font-size:1.35rem;font-weight:750;margin:4px 0 6px}'+
 '[data-adm-m03-pilot] .pilot-sub{font-size:.9rem;opacity:.85;margin:0 0 12px}'+
 '[data-adm-m03-pilot] .pilot-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:12px 0}'+
 '[data-adm-m03-pilot] button{font:inherit;font-size:.86rem;border:1px solid var(--line,#91a8b3);border-radius:8px;padding:9px 13px;background:transparent;color:inherit;cursor:pointer;min-height:42px}'+
 '[data-adm-m03-pilot] button[aria-pressed=true], [data-adm-m03-pilot] .pilot-primary{background:#176b8b;color:#fff;border-color:#176b8b}'+
 '[data-adm-m03-pilot] button:focus-visible{outline:3px solid #19a9b2;outline-offset:2px}'+
 '[data-adm-m03-pilot] .pilot-card{border-top:1px solid var(--line,#a3bac5);padding-top:16px;margin-top:14px}'+
 '[data-adm-m03-pilot] .pilot-answer{border-left:3px solid #19a9b2;padding:10px 14px;margin:12px 0;background:color-mix(in srgb,#19a9b2 8%,transparent)}'+
 '[data-adm-m03-pilot] .pilot-list{display:grid;gap:9px;margin:12px 0}'+
 '[data-adm-m03-pilot] .pilot-list button{text-align:left;width:100%}'+
 '[data-adm-m03-pilot] .pilot-count{font-size:.82rem;color:var(--muted,inherit)}'+
 '[data-adm-m03-pilot] [hidden]{display:none!important}';
 panel.append(style);
 const shell=document.createElement('div');shell.className='pilot-box';panel.append(shell);
 original.before(panel);
 let mode='learn',index=0,revealed=false,notice='';
 const due=i=>!state[i]?.due||Number(state[i].due)<=Date.now();
 const fmt=t=>new Date(t).toLocaleDateString('pt-BR');
 const assessed=()=>cards.filter((_,i)=>state[i]?.due).length;
 const hard=()=>cards.filter((_,i)=>state[i]?.rating==='hard'||state[i]?.rating==='unsure').length;
 function draw(){
  const c=cards[index],n=cards.length,dueCount=cards.filter((_,i)=>due(i)).length;
  shell.innerHTML='<div class="pilot-kicker">BASE COMPLETA · PILOTO M03</div><div class="pilot-title">Revisão inteligente</div><p class="pilot-sub">Aprenda, recorde sem consultar e revise no momento certo.</p>'+
   '<div class="pilot-row" role="group" aria-label="Modo de estudo">'+[['learn','Aprender'],['recall','Revisar'],['due','Pendências'],['eve','Véspera'],['before','Ver antes']].map(([id,title])=>'<button type="button" data-pilot-mode="'+id+'" aria-pressed="'+(mode===id)+'">'+title+'</button>').join('')+'</div>'+
   (mode==='before'?'<p class="pilot-sub">Visual original abaixo, sem os novos recursos. Selecione Aprender para voltar.</p>':
   '<div class="pilot-count" role="status">'+assessed()+' de '+n+' capítulos avaliados · '+dueCount+' para revisar · '+hard()+' com dificuldade</div>'+
   (!storageOK?'<p>Armazenamento indisponível. As avaliações duram apenas nesta abertura.</p>':'')+
   (mode==='learn'?'<div class="pilot-card"><strong>Comece pelo conteúdo original</strong><p>Leia os capítulos e observe as imagens. Ao terminar um capítulo, teste a memória no modo Revisar. O texto e o check original permanecem abaixo.</p><div class="pilot-row"><button type="button" class="pilot-primary" data-pilot-action="study">Começar recuperação ativa</button><button type="button" data-pilot-action="read">Ir ao conteúdo</button></div></div>':
   mode==='recall'?'<div class="pilot-card"><div class="pilot-count">Capítulo '+(index+1)+' de '+n+' · '+esc(c[0])+'</div><p><strong>'+esc(c[1])+'</strong></p><p class="pilot-sub">Tente responder com suas palavras antes de revelar.</p><button type="button" class="pilot-primary" data-pilot-action="reveal" aria-expanded="'+revealed+'">'+(revealed?'Ocultar resposta':'Revelar resposta')+'</button>'+
    (revealed?'<div class="pilot-answer">'+esc(c[2])+'</div><p class="pilot-sub">Como foi sua resposta?</p><div class="pilot-row"><button type="button" data-pilot-rate="hard">Não lembrei</button><button type="button" data-pilot-rate="unsure">Lembrei parcialmente</button><button type="button" data-pilot-rate="good">Lembrei bem</button></div>':'')+
    '<div class="pilot-row"><button type="button" data-pilot-action="prev" '+(index===0?'disabled':'')+'>Anterior</button><button type="button" data-pilot-action="chapter">Consultar capítulo</button><button type="button" data-pilot-action="next" '+(index===n-1?'disabled':'')+'>Próximo</button></div><div class="pilot-count">'+(state[index]?.due?'Próxima revisão: '+fmt(state[index].due):'Ainda não avaliado')+'</div></div>':
   mode==='due'?'<div class="pilot-card"><strong>Revisões e dificuldades</strong><p class="pilot-sub">Selecione um capítulo. As datas são sugestões adaptadas à sua autoavaliação.</p><div class="pilot-list">'+cards.map((row,i)=>'<button type="button" data-pilot-index="'+i+'"><strong>'+String(i+1).padStart(2,'0')+' · '+esc(row[0])+'</strong><br><span class="pilot-count">'+(!state[i]?.due?'Primeira prática':due(i)?'Revisar hoje':'Próxima: '+fmt(state[i].due))+(state[i]?.rating==='hard'||state[i]?.rating==='unsure'?' · Reforçar':'')+'</span></button>').join('')+'</div></div>':
   '<div class="pilot-card"><strong>Pontos essenciais para a prova</strong><div class="pilot-list">'+cards.map((row,i)=>'<div><strong>'+String(i+1).padStart(2,'0')+' · '+esc(row[0])+'</strong><br>'+esc(row[3])+'</div>').join('')+'</div><div class="pilot-answer"><strong>Anulação × revogação × convalidação</strong><br>Ilegalidade × mérito × vício sanável.</div><details><summary>Glossário rápido</summary><p><b>Motivo:</b> fundamento de fato e de direito. <b>Motivação:</b> exposição das razões. <b>Decadência:</b> limite temporal ao exercício de um poder jurídico, nas condições legais.</p></details></div>')+
   '<p class="pilot-count">Avaliação pessoal, não certificado de domínio. Dados apenas neste navegador de teste.</p>')+
   '<div class="pilot-count" role="status" aria-live="polite">'+esc(notice)+'</div>';
 }
 shell.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn||!shell.contains(btn)||btn.disabled)return;
  const d=btn.dataset;notice='';
  if(d.pilotMode){mode=d.pilotMode;revealed=false}
  else if(d.pilotIndex!==undefined){index=Number(d.pilotIndex);mode='recall';revealed=false}
  else if(d.pilotRate&&revealed&&mode==='recall'){
   const old=state[index]||{},level=d.pilotRate==='good'?Math.min(intervals.length-1,Math.max(-1,Number.isInteger(old.level)?old.level:-1)+1):0;
   const days=d.pilotRate==='good'?intervals[level]:1;
   state[index]={rating:d.pilotRate,level:d.pilotRate==='good'?level:-1,due:Date.now()+days*86400000};save();
   notice='Avaliação registrada. Próxima revisão em '+days+(days===1?' dia.':' dias.');
   revealed=false;
  }else if(d.pilotAction==='study'){mode='recall';index=Math.max(0,cards.findIndex((_,i)=>due(i)));revealed=false}
  else if(d.pilotAction==='read'){original.scrollIntoView({block:'start'});return}
  else if(d.pilotAction==='chapter'){const h=[...original.querySelectorAll('h2')].find(h=>h.textContent.trim().startsWith(String(index+1).padStart(2,'0')+' '));(h||original).scrollIntoView({block:'start'});return}
  else if(d.pilotAction==='reveal'){revealed=!revealed}
  else if(d.pilotAction==='prev'){index=Math.max(0,index-1);revealed=false}
  else if(d.pilotAction==='next'){index=Math.min(cards.length-1,index+1);revealed=false}
  draw();
  const target=d.pilotMode?shell.querySelector('[data-pilot-mode="'+mode+'"]'):d.pilotAction==='reveal'?shell.querySelector('[data-pilot-action="reveal"]'):null;
  target?.focus({preventScroll:true});
 });
 draw();
}

async function open(uid,kind,jump,sectionNumber){if(g.BCQuestionsRemoved)jump=false;
 if(!INDEX[uid])return;
 close();
 const session=active={uid,kind},reader=g.CentralNativeReadingSession;
 const o=reader.create({id:'adm-native-reader',subject:'adm',title:INDEX[uid].title,
  eyebrow:`DIREITO ADMINISTRATIVO · MÓDULO ${String(num(uid)).padStart(2,'0')} · ${kind==='summary'?'RESUMIDO':'COMPLETO'}`,
  close,finish:()=>markRead(100)});
 document.documentElement.classList.add('adm-native-reader-open');
 reader.percent(o,progress(uid,kind));
 try{
  const d=await loadData(uid);if(active!==session)return;
  if(!d)throw new Error('Conteúdo ADM não localizado');
  let content=kind==='summary'?d.summaryHtml:await loadApprovedComplete(uid);
  if(active!==session)return;
  if(!content)throw new Error('Teoria ADM não localizada');
  if(kind==='complete'&&[1,2,5,11].includes(num(uid))){
    if(!d.completeAppendHtml)throw new Error('Questões completas ADM não localizadas');
    content+=d.completeAppendHtml;
  }
  if(!g.AdmApostilaReading)await import('/ui/adm-apostila-reading-v1.js?v=20261122admm05arts1');
  content=await g.AdmApostilaReading.load(num(uid),kind);
  if(active!==session)return;
  const body=reader.show(o,content,buildToc,Number(localStorage.getItem(k(uid,kind,'scroll'))||0),onScroll);
  body.querySelector('.bc-native-article').classList.add('adm-apostila');
  if(kind==='complete')setupCompleteChecks(uid,body);
  if(kind==='summary'&&num(uid)===3)mountAdmM03Pilot(body);
  if(kind==='complete'&&sectionNumber)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(active!==session)return;const h=sessionHeadings(body)[sectionNumber-1];h?.scrollIntoView({block:'start'})}));
  if(jump)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(active!==session)return;const hs=[...body.querySelectorAll('h1,h2,h3')],q=hs.find(h=>/^(?:\d+\s*)?quest(?:ões|ao)\b/i.test(h.textContent.trim()))||hs.find(h=>/questões internas|questões de fixação/i.test(h.textContent))||body.querySelector('details.question');q?.scrollIntoView({block:'start'})}));
  localStorage.setItem('central-v6:last',JSON.stringify({topicUid:uid,title:`Direito Administrativo · Módulo ${d.number} · ${d.title}`,at:Date.now()}));
  g.renderContinue?.();
 }catch(error){if(active===session){console.warn('[ADM reader]',error);reader.fail(o,()=>open(uid,kind,jump))}}
}
function onScroll(){
 const o=document.getElementById('adm-native-reader'),body=o?.querySelector('.bc-native-scroll');
 if(!active||!g.CentralNativeReadingSession.canTrack(o,body))return;
 const available=body.scrollHeight-body.clientHeight;
 if(available>0)markRead(body.scrollTop/available*100);
 localStorage.setItem(k(active.uid,active.kind,'scroll'),String(Math.round(body.scrollTop)));
}
function markRead(value){
 const o=document.getElementById('adm-native-reader'),body=o?.querySelector('.bc-native-scroll');
 if(!active||!g.CentralNativeReadingSession.canTrack(o,body))return;
 setRead(active.uid,active.kind,value);g.CentralNativeReadingSession.percent(o,progress(active.uid,active.kind));
}
function close(){
 checksObserver?.disconnect();checksObserver=null;
 document.getElementById('adm-native-reader')?.remove();document.documentElement.classList.remove('adm-native-reader-open');active=null;
 try{g.renderDisciplineGrid?.()}catch(_){}
}
function fontSize(){ /* Font size is controlled by the shared reading appearance. */ }
function tool(uid,kind){const x=existingTopic(uid),t=x?.t;try{if(kind==='anki'){if(t?.ankiDeck&&typeof g.openAnkiDeck==='function')return g.openAnkiDeck(t.ankiDeck,t.title);return alert('O baralho Anki deste módulo será aberto pela Central integrada.')}if(kind==='decorando'){if(typeof g.openEmbeddedTool==='function')return g.openEmbeddedTool('decorando',{discipline:'adm',module:uid},null);return alert('Lei em Dia estará disponível na Central integrada.')}if(kind==='vade'){if(typeof g.openEmbeddedTool==='function')return g.openEmbeddedTool('vade',{},null);return alert('Vade Mecum estará disponível na Central integrada.')}if(kind==='tec'){if(g.BC_STUDENT_TEC_DISABLED)return false;const zone=document.querySelector(`[data-adm-native="${CSS.escape(uid)}"]`)?.closest('.detail-panel');const filter=zone?.querySelector('.adm-native-tec-filter');if(filter){filter.scrollIntoView({behavior:'smooth',block:'center'});filter.classList.add('adm-native-pulse');setTimeout(()=>filter.classList.remove('adm-native-pulse'),1200);return}if(typeof g.centralSidebarAction==='function')return g.centralSidebarAction('tec-cadernos',null);if(typeof g.openTecCadernos==='function')return g.openTecCadernos();return alert('Cadernos TEC estarão disponíveis na Central integrada.')}}catch(e){console.warn('ADM tool',e)}}
function saveNativeNote(uid){const input=document.querySelector(`[data-adm-note-input="${CSS.escape(uid)}"]`),text=String(input?.value||'').trim();if(!text)return;if(typeof g.saveNote==='function'&&document.getElementById(`note-${uid}`)){try{return g.saveNote(uid)}catch(_){}}const notes=readNotes(uid);notes.push({id:Date.now(),text,at:new Date().toISOString()});localStorage.setItem(noteStorageKey(uid),JSON.stringify(notes));if(input)input.value='';document.querySelectorAll(`[data-adm-native="${CSS.escape(uid)}"]`).forEach(z=>{const old=z.closest('.detail-panel')?.querySelector('.adm-native-notes');if(old){const tmp=document.createElement('div');tmp.innerHTML=notesPanel(uid);old.replaceWith(tmp.firstElementChild)}})}
function alignModuleContent(){document.querySelectorAll('[data-adm-native]').forEach(z=>{const panel=z.querySelector(':scope > [data-bcq-module-panel]'),review=z.querySelector(':scope > .adm-cf-scheduled-review'),toolsEl=z.querySelector(':scope > .adm-native-module-tools');if(panel&&review&&panel.previousElementSibling!==review)review.after(panel);if(toolsEl&&toolsEl!==z.lastElementChild)z.append(toolsEl)})}
function install(){if(!patchRenderDetail())return false;patchSubjStats();updateSubject();const host=document.getElementById('subjects');if(host){const opts={childList:true,subtree:true};const mo=new MutationObserver(()=>{mo.disconnect();try{alignModuleContent();updateSubject();Object.keys(INDEX).forEach(updateCards)}finally{mo.observe(host,opts)}});mo.observe(host,opts)}return true}
function boot(){if(install())return;let n=0,t=setInterval(()=>{if(install()||++n>160)clearInterval(t)},50)}
g.AdmNative={open,close,font:fontSize,markModuleRead,toggleSession,progress,moduleProgress,stats,updateSubject,tool,saveNote:saveNativeNote,externalStats,version:'2026.10.24-adm-sessoes'};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})(window);

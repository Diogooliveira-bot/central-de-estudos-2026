/* Base Completa — Editor visual por blocos (compatível com entrada v1).
 * Quando o Editor Premium está carregado, o botão antigo não aparece: um único editor evita que um salve por cima do outro. */
(function(){
'use strict';
if(window.__bcVisualBlockEditor)return;window.__bcVisualBlockEditor=true;
var PREFIX='base-completa:block-editor:v2:';
var PROTECTED='.bc-native-study-progress,.bc-native-internal-review,.bc-apostila-checklist,.bc-m01-checklist';
var mounted=new WeakSet(),canEdit=false,canUpload=false;
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
function identity(o){if(o.matches('.bc-guided-overlay'))return location.pathname+'|guided-review|'+(o.getAttribute('aria-label')||'').trim();var t=(o.querySelector('.bc-native-reader-title b,.cf-native-shell>header b')||{}).textContent||'material';var s=(o.querySelector('.bc-native-reader-title small,.cf-native-shell>header small')||{}).textContent||'';return location.pathname+'|'+t.trim()+'|'+s.trim()}
// Chave estável para manter o conteúdo mesmo se o subtítulo do módulo mudar.
function stableIdentity(o){
 if(o.matches('.bc-guided-overlay'))return identity(o);
 var title=(o.querySelector('.bc-native-reader-title b,.cf-native-shell>header b')||{}).textContent||'';
 var subtitle=(o.querySelector('.bc-native-reader-title small,.cf-native-shell>header small')||{}).textContent||'';
 var match=/(?:m[oó]dulo|modulo|module|\bm)\s*[-#]?\s*0*(\d{1,3})(?!\d)/i.exec(subtitle);
 if(!match)return identity(o);
 var titleKey=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 var aliases={'direito constitucional':'constitucional','direito administrativo':'administrativo','direito civil':'civil','direito penal':'penal','direito processual civil':'processo civil','direito processual penal':'processo penal','raciocinio logico matematico':'rlm'};
 var discipline=aliases[titleKey]||titleKey;
 var reader=o.matches('.cf-native-overlay')?'cf':'native';
 // Revisão e teoria completa do MESMO módulo são textos diferentes: cada uma tem a sua edição salva.
 // (Antes a chave era igual e uma edição de uma versão aparecia na outra.)
 var kindText=(subtitle+' '+(o.getAttribute('aria-label')||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 var kind=/revis|resum/.test(kindText)?'review':(/complet|integral|apostila|teoria/.test(kindText)?'full':'');
 return 'base-completa:module:v2|'+discipline+'|'+Number(match[1])+'|'+reader+(kind?'|'+kind:'');
}
function legacyContentId(o){return'reader:'+hash(identity(o))}
function contentId(o){return'reader:'+hash(stableIdentity(o))}
function keyFor(o){return PREFIX+hash(identity(o))}
function articleFor(o){return o.querySelector('.bc-native-article,.cf-native-reader article,.bc-m01-paper')}
function toolsFor(o){return o.querySelector('.bc-native-reader-tools,.cf-native-reader>aside,.bc-m01-toolbar')}
function toast(msg){var old=document.querySelector('.bc-block-toast');if(old)old.remove();var el=document.createElement('div');el.className='bc-block-toast';el.textContent=msg;document.body.appendChild(el);requestAnimationFrame(function(){el.classList.add('show')});setTimeout(function(){el.classList.remove('show');setTimeout(function(){el.remove()},200)},1800)}
async function loadAuth(){try{var r=await fetch('/api/auth?action=me',{cache:'no-store'}),j=await r.json();canEdit=!!(j&&j.authenticated&&j.user&&(j.user.role==='admin'||j.user.role==='editor'));canUpload=!!(j&&j.authenticated&&j.user&&j.user.role==='admin');if(j&&j.user)window.BASE_COMPLETA_USER=j.user}catch(_){canEdit=false;canUpload=false}}
async function cloudGet(o){try{var r=await fetch('/api/content-editor?id='+encodeURIComponent(contentId(o))+'&legacyId='+encodeURIComponent(legacyContentId(o)),{cache:'no-store'});if(!r.ok)return null;var j=await r.json();return j&&j.exists?j:null}catch(_){return null}}
async function cloudSave(o,html){var r=await fetch('/api/content-editor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:contentId(o),label:identity(o),html:html,baseGen:genOf(o).gen,moduleKey:window.BCModuleReview?.keyOf(o)||undefined})});var j={};try{j=await r.json()}catch(_){}if(!r.ok)throw new Error(j.error||'Falha ao salvar');window.dispatchEvent(new CustomEvent('bc:module-published',{detail:{key:window.BCModuleReview?.keyOf(o)||''}}));return j}
async function cloudDelete(o){var r=await fetch('/api/content-editor?id='+encodeURIComponent(contentId(o))+'&moduleKey='+encodeURIComponent(window.BCModuleReview?.keyOf(o)||''),{method:'DELETE'});if(!r.ok)throw new Error('Falha ao restaurar');window.dispatchEvent(new CustomEvent('bc:module-published',{detail:{key:window.BCModuleReview?.keyOf(o)||''}}))}
function sanitize(root){root.querySelectorAll('script,iframe,object,embed,form,base,meta,link,frame,frameset').forEach(function(n){n.remove()});root.querySelectorAll('*').forEach(function(el){Array.from(el.attributes).forEach(function(a){if(/^on/i.test(a.name))el.removeAttribute(a.name);if(/^(href|src|xlink:href|formaction|action|data|srcdoc)$/i.test(a.name)&&(/^\s*(?:javascript|vbscript):/i.test(a.value)||a.name.toLowerCase()==='srcdoc'))el.removeAttribute(a.name)})})}
function capture(article){var clone=article.cloneNode(true);Array.from(clone.querySelectorAll(PROTECTED)).forEach(function(n,i){var p=document.createElement('div');p.setAttribute('data-bc-editor-preserve',String(i));n.replaceWith(p)});clone.classList.remove('bc-block-editing');clone.querySelectorAll('[data-bc-editable]').forEach(function(n){n.removeAttribute('data-bc-editable');n.removeAttribute('contenteditable');n.removeAttribute('spellcheck');n.removeAttribute('lang')});clone.querySelectorAll('.bc-block-selected').forEach(function(n){n.classList.remove('bc-block-selected')});clone.querySelectorAll('[data-bc-spell-error]').forEach(function(n){n.replaceWith(document.createTextNode(n.textContent||''))});clone.querySelectorAll('.bc-editor-image figcaption').forEach(function(n){n.removeAttribute('contenteditable')});clone.querySelectorAll('[data-bc-cf-auto-law]').forEach(function(n){n.remove()});sanitize(clone);return clone.innerHTML}
function applySnapshot(article,html,revision){if(!html)return;var live=Array.from(article.querySelectorAll(PROTECTED));var parsed=new DOMParser().parseFromString(String(html),'text/html');sanitize(parsed.body);var frag=document.createDocumentFragment();while(parsed.body.firstChild)frag.appendChild(document.adoptNode(parsed.body.firstChild));if(article.closest('.bc-guided-overlay')?.getAttribute('aria-label')==='Teoria guiada de Direito Constitucional, módulo 1')window.BcCfGuidedReader?.reconcileM01Dom?.(frag,revision);frag.querySelectorAll('[data-bc-editor-preserve]').forEach(function(ph){var i=Number(ph.getAttribute('data-bc-editor-preserve'));if(live[i])ph.replaceWith(live[i]);else ph.remove()});article.replaceChildren(frag);if(article.closest('#cf-native-reader'))window.CfApostilaReading?.ensureInline?.(article)}
// Cópia local da edição (só para abrir rápido/offline). Guarda a geração do conteúdo; a cópia antiga (v2, sem geração) é descartada.
var PREFIX3='base-completa:block-editor:v3:';
function keyFor3(o){return PREFIX3+hash(identity(o))}
function getSaved(o){try{var raw=localStorage.getItem(keyFor3(o));if(!raw)return null;var j=JSON.parse(raw);return j&&j.html?j:null}catch(_){return null}}
function setSaved(o,html,g){try{localStorage.setItem(keyFor3(o),JSON.stringify({g:Number(g)||0,html:html}))}catch(_){}}
function removeSaved(o){try{localStorage.removeItem(keyFor3(o));localStorage.removeItem(keyFor(o))}catch(_){}}
// Geração do conteúdo (ui/content-generation-v1.js): edição feita sobre conteúdo mais antigo que o atual não é aplicada.
function genOf(o){var G=window.BCContentGeneration;if(!G)return{disc:'',gen:0};var d=G.disciplineOf(o);return{disc:d,gen:G.current(d)}}
function isCurrentEdit(o,baseGen){var G=window.BCContentGeneration;return!G||G.isCurrent(G.disciplineOf(o),baseGen)}
function fmtDate(v){try{return new Date(v).toLocaleDateString('pt-BR')}catch(_){return''}}
// O título do leitor é reescrito pelo "padrão único do leitor" logo depois de abrir; a chave da edição depende desse texto.
// Esperar a padronização evita achar a edição ora com uma chave, ora com outra (versão antiga x nova).
var stdWaits=new WeakMap();
function standardReady(o){var S=window.CentralReaderStandard;if(!S||!S.identify||!S.identify(o))return true;if(o.dataset.bcStandard==='1')return true;var n=(stdWaits.get(o)||0)+1;stdWaits.set(o,n);return n>25}
function topBlocks(article){return Array.from(article.children).filter(function(el){return!el.matches(PROTECTED)})}
function mark(article){topBlocks(article).forEach(function(b){b.setAttribute('data-bc-editable','1');b.setAttribute('contenteditable',b.matches('figure')?'false':'true');if(!b.matches('figure')){b.setAttribute('spellcheck','true');b.setAttribute('lang','pt-BR')}else if(canUpload&&b.matches('.bc-editor-image')){var cap=b.querySelector('figcaption');if(cap)cap.setAttribute('contenteditable','true')}})}
function unmark(article){article.querySelectorAll('[data-bc-editable]').forEach(function(n){n.removeAttribute('data-bc-editable');n.removeAttribute('contenteditable');n.removeAttribute('spellcheck');n.removeAttribute('lang')});article.querySelectorAll('.bc-editor-image figcaption').forEach(function(n){n.removeAttribute('contenteditable')})}
function selectBlock(article,state,b){if(!b||!article.contains(b)||b.matches(PROTECTED))return;article.querySelectorAll('.bc-block-selected').forEach(function(n){n.classList.remove('bc-block-selected')});b.classList.add('bc-block-selected');state.selected=b;var type=state.bar&&state.bar.querySelector('[data-type]');if(type)type.value=/^(P|H1|H2|H3|H4|BLOCKQUOTE)$/.test(b.tagName)?b.tagName.toLowerCase():'';if(state.bar){state.bar.querySelectorAll('[data-table-action]').forEach(function(x){x.hidden=!b.matches('.bc-editor-table-wrap,.adm-table-scroll')});var select=state.bar.querySelector('[data-image-action]');if(select)select.hidden=!canUpload||!b.matches('.bc-editor-image');if(!canUpload&&b.matches('.bc-editor-image'))state.bar.querySelectorAll('[data-delete],[data-duplicate]').forEach(function(x){x.disabled=true});else state.bar.querySelectorAll('[data-delete],[data-duplicate]').forEach(function(x){x.disabled=false})}}
function current(article,state){return state.selected&&state.selected.isConnected?state.selected:topBlocks(article)[0]||null}
function setType(article,state,tag){var old=current(article,state);if(!old||!/^(P|H1|H2|H3|H4|BLOCKQUOTE)$/.test(old.tagName))return toast('Selecione um bloco de texto');if(old.tagName.toLowerCase()===tag)return;var n=document.createElement(tag);n.innerHTML=old.innerHTML;old.replaceWith(n);n.setAttribute('data-bc-editable','1');n.setAttribute('contenteditable','true');n.setAttribute('spellcheck','true');n.setAttribute('lang','pt-BR');selectBlock(article,state,n);n.focus({preventScroll:true})}
function move(article,state,dir){var b=current(article,state);if(!b)return;var t=dir<0?b.previousElementSibling:b.nextElementSibling;if(!t)return;if(dir<0)article.insertBefore(b,t);else article.insertBefore(t,b);selectBlock(article,state,b)}
function duplicate(article,state){var b=current(article,state);if(!b)return;var c=b.cloneNode(true);c.classList.remove('bc-block-selected');b.insertAdjacentElement('afterend',c);mark(article);selectBlock(article,state,c)}
function removeBlock(article,state){var b=current(article,state);if(!b)return;if(!confirm('Excluir este bloco?'))return;var n=b.nextElementSibling||b.previousElementSibling;b.remove();state.selected=null;if(n&&article.contains(n))selectBlock(article,state,n)}
function addAfter(article,state,node){var b=current(article,state);if(b)b.insertAdjacentElement('afterend',node);else article.appendChild(node);mark(article);selectBlock(article,state,node);if(!node.matches('figure'))node.focus({preventScroll:true})}

function fitModuleImage(file){
 return new Promise(function(resolve,reject){
  if(!file||!/^image\/(?:png|jpeg|webp)$/.test(file.type||''))return reject(new Error('Selecione PNG, JPG ou WebP'));
  if(file.size>15*1024*1024)return reject(new Error('Imagem acima de 15 MB'));
  var reader=new FileReader();
  reader.onerror=function(){reject(new Error('Não foi possível ler a imagem'))};
  reader.onload=function(){
   var img=new Image();
   img.onerror=function(){reject(new Error('Imagem não reconhecida'))};
   img.onload=function(){
    try{
     var ratio=Math.min(1,1800/Math.max(img.naturalWidth,img.naturalHeight));
     var width=Math.max(1,Math.round(img.naturalWidth*ratio)),height=Math.max(1,Math.round(img.naturalHeight*ratio));
     var canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
     var ctx=canvas.getContext('2d');if(!ctx)throw new Error('Seu navegador não suporta edição de imagens');
     ctx.drawImage(img,0,0,width,height);
     var quality=.86,url=canvas.toDataURL('image/webp',quality);
     for(var i=0;url.length>1180000&&i<7;i++){
      quality=Math.max(.48,quality-.07);
      if(i>=2){width=Math.max(280,Math.round(width*.83));height=Math.max(200,Math.round(height*.83));var smaller=document.createElement('canvas');smaller.width=width;smaller.height=height;smaller.getContext('2d').drawImage(canvas,0,0,width,height);canvas=smaller}
      url=canvas.toDataURL('image/webp',quality);
     }
     if(!/^data:image\/webp;base64,/.test(url))throw new Error('Falha na conversão para WebP');
     if(url.length>1180000)throw new Error('Imagem muito grande mesmo após compactação');
     resolve(url);
    }catch(error){reject(error)}
   };
   img.src=reader.result;
  };
  reader.readAsDataURL(file);
 });
}
function chooseModuleImage(article,state,replace){
 if(!canUpload)return toast('Somente o administrador pode inserir imagens');
 var input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.hidden=true;document.body.appendChild(input);
 input.addEventListener('change',async function(){
  var file=input.files&&input.files[0];if(!file){input.remove();return}
  try{
   var dataUrl=await fitModuleImage(file);
   var r=await fetch('/api/content-editor?action=image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contentId:contentId(state.overlay),dataUrl:dataUrl})});
   var result=await r.json();
   if(!r.ok||!result.ok)throw new Error(result.error||'Não foi possível enviar a imagem');
   if(!state.editing)throw new Error('A edição do módulo foi encerrada');
   if(replace){
    var img=replace.querySelector('img');if(img)img.src=result.url;
    selectBlock(article,state,replace);
   }else{
    var figure=document.createElement('figure');figure.className='bc-editor-image bc-editor-image-full';
    var image=document.createElement('img');image.src=result.url;image.alt='Ilustração do módulo';image.loading='lazy';image.decoding='async';
    var caption=document.createElement('figcaption');caption.setAttribute('data-placeholder','Legenda opcional');
    figure.appendChild(image);figure.appendChild(caption);addAfter(article,state,figure);
    caption.setAttribute('contenteditable','true');
   }
   toast('Imagem inserida. Clique em Salvar para publicar no módulo');
  }catch(error){toast(error.message||'Falha ao inserir imagem')}
  finally{input.remove()}
 },{once:true});
 input.click();
}
function moduleImageAction(article,state,action){
 if(!canUpload)return toast('Somente o administrador pode editar imagens');
 var figure=current(article,state);
 if(!figure||!figure.matches('.bc-editor-image'))return toast('Selecione a imagem primeiro');
 if(['small','medium','full'].includes(action)){
  figure.classList.remove('bc-editor-image-small','bc-editor-image-medium','bc-editor-image-full');
  figure.classList.add('bc-editor-image-'+action);
 }else if(action==='replace')chooseModuleImage(article,state,figure);
 else if(action==='caption'){var c=figure.querySelector('figcaption');if(c){c.contentEditable='true';c.focus()}}
 else if(action==='alt'){var img=figure.querySelector('img');if(img){var v=prompt('Descreva a imagem para acessibilidade:',img.alt||'');if(v!==null)img.alt=v.trim().slice(0,240)}}
}

function addBlock(article,state,type){if(type==='image'){chooseModuleImage(article,state,null);return}var n;if(type==='p'){n=document.createElement('p');n.textContent='Novo parágrafo.'}else if(type==='h2'){n=document.createElement('h2');n.textContent='Novo título'}else if(type==='h3'){n=document.createElement('h3');n.textContent='Novo subtítulo'}else if(type==='ul'){n=document.createElement('ul');n.innerHTML='<li>Novo item</li>'}else if(type==='ol'){n=document.createElement('ol');n.innerHTML='<li>Novo item</li>'}else if(type==='quote'){n=document.createElement('blockquote');n.textContent='Nova citação.'}else if(type==='compare'){n=document.createElement('section');n.className='bc-editor-compare';n.innerHTML='<div class="bc-editor-compare-card"><h4>Conceito A</h4><p><strong>Pergunta-chave:</strong> escreva aqui.</p><p><strong>Ideia:</strong> escreva aqui.</p></div><div class="bc-editor-compare-card"><h4>Conceito B</h4><p><strong>Pergunta-chave:</strong> escreva aqui.</p><p><strong>Ideia:</strong> escreva aqui.</p></div>'}else if(type==='cards'){n=document.createElement('section');n.className='bc-editor-cards';n.innerHTML='<div class="bc-editor-card"><h4>Título</h4><p>Conteúdo.</p></div><div class="bc-editor-card"><h4>Título</h4><p>Conteúdo.</p></div><div class="bc-editor-card"><h4>Título</h4><p>Conteúdo.</p></div>'}else if(type==='review'){n=document.createElement('section');n.className='bc-editor-review-box';n.innerHTML='<h4>Resumo de revisão</h4><p>Escreva aqui o ponto essencial.</p>'}else if(type==='table'){n=document.createElement('div');n.className='bc-editor-table-wrap';n.innerHTML='<table class="bc-editor-table" style="--adm-table-columns:3"><thead><tr><th scope="col">Coluna 1</th><th scope="col">Coluna 2</th><th scope="col">Coluna 3</th></tr></thead><tbody><tr><td>Dado 1</td><td>Dado 2</td><td>Dado 3</td></tr><tr><td>Dado 1</td><td>Dado 2</td><td>Dado 3</td></tr></tbody></table>'}if(n)addAfter(article,state,n)}
function saveRange(article,state){var s=getSelection();if(!s||!s.rangeCount)return;var r=s.getRangeAt(0);if(article.contains(r.commonAncestorContainer))state.range=r.cloneRange()}
function tableAction(article,state,action){
 var block=current(article,state),table=block&&block.matches('.bc-editor-table-wrap,.adm-table-scroll')?block.querySelector('table'):null;
 if(!table||!table.tHead||!table.tBodies[0])return toast('Selecione uma tabela');
 var head=table.tHead.rows[0],body=table.tBodies[0],columns=head.cells.length;
 if(action==='row-add'){
  var row=body.insertRow();for(var i=0;i<columns;i++){var cell=row.insertCell();cell.textContent='Novo dado'}
 }else if(action==='row-remove'){
  if(body.rows.length<=1)return toast('Mantenha ao menos uma linha');body.deleteRow(body.rows.length-1);
 }else if(action==='col-add'){
  var header=document.createElement('th');header.scope='col';header.textContent='Nova coluna';head.appendChild(header);
  Array.from(body.rows).forEach(function(row){row.insertCell().textContent='Novo dado'});
  table.style.setProperty('--adm-table-columns',String(columns+1));
 }else if(action==='col-remove'){
  if(columns<=2)return toast('Mantenha ao menos duas colunas');head.deleteCell(columns-1);
  Array.from(body.rows).forEach(function(row){row.deleteCell(columns-1)});
  table.style.setProperty('--adm-table-columns',String(columns-1));
 }
 selectBlock(article,state,block)
}
function restoreRange(article,state){if(!state.range)return;try{var s=getSelection();s.removeAllRanges();s.addRange(state.range.cloneRange())}catch(_){}}
function inline(article,state,cmd,val){restoreRange(article,state);try{document.execCommand(cmd,false,val==null?null:val)}catch(_){}saveRange(article,state)}

function copyAllClone(article){
  var clone=article.cloneNode(true);
  clone.classList.remove('bc-block-editing');
  clone.querySelectorAll(PROTECTED).forEach(function(n){n.remove()});
  clone.querySelectorAll('[data-bc-editable]').forEach(function(n){n.removeAttribute('data-bc-editable');n.removeAttribute('contenteditable');n.removeAttribute('spellcheck');n.removeAttribute('lang')});
  clone.querySelectorAll('.bc-block-selected').forEach(function(n){n.classList.remove('bc-block-selected')});
  clone.querySelectorAll('[data-bc-spell-error]').forEach(function(n){n.replaceWith(document.createTextNode(n.textContent||''))});
  sanitize(clone);return clone;
}
function fallbackCopyAll(html){
  var holder=document.createElement('div');holder.contentEditable='true';holder.style.position='fixed';holder.style.left='-99999px';holder.style.top='0';holder.innerHTML=html;document.body.appendChild(holder);
  var r=document.createRange();r.selectNodeContents(holder);var s=getSelection();s.removeAllRanges();s.addRange(r);var ok=false;try{ok=document.execCommand('copy')}catch(_){}s.removeAllRanges();holder.remove();return ok;
}
async function copyAllContent(article,button){
  var clone=copyAllClone(article),html=clone.innerHTML,text=clone.innerText||clone.textContent||'';
  var old=button.textContent;button.disabled=true;button.textContent='Copiando…';
  try{
    var ok=false;
    if(navigator.clipboard&&window.ClipboardItem){
      try{
        await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);ok=true;
      }catch(_){}
    }
    if(!ok)ok=fallbackCopyAll(html);
    if(!ok&&navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);ok=true}
    toast(ok?'Todo o conteúdo foi copiado':'Não foi possível copiar o conteúdo');
  }catch(e){toast('Não foi possível copiar o conteúdo')}
  finally{button.disabled=false;button.textContent=old}
}
function clearSpell(article){article.querySelectorAll('[data-bc-spell-error]').forEach(function(n){n.replaceWith(document.createTextNode(n.textContent||''))});article.normalize()}
function textMap(article){var nodes=[],w=document.createTreeWalker(article,NodeFilter.SHOW_TEXT,{acceptNode:function(n){if(!n.nodeValue||!n.nodeValue.trim())return NodeFilter.FILTER_REJECT;var p=n.parentElement;if(!p||p.closest(PROTECTED+',script,style'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}}),x;while((x=w.nextNode()))nodes.push(x);var text='',map=[];nodes.forEach(function(n,i){if(i&&text&&!/\s$/.test(text))text+=' ';var st=text.length,v=n.nodeValue||'';text+=v;map.push({node:n,start:st,end:st+v.length})});return{text:text,map:map}}
async function spell(article,fixAll,button){clearSpell(article);var d=textMap(article),txt=d.text.trim();if(!txt)return toast('Não há texto para revisar');button.disabled=true;var old=button.textContent;button.textContent='Revisando…';try{var r=await fetch('/api/spellcheck',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:txt,language:'pt-BR'})}),j={};try{j=await r.json()}catch(_){}if(!r.ok)throw new Error(j.error||'Falha na revisão');var m=j.matches||[];if(fixAll){if(!confirm('Aplicar automaticamente todas as sugestões disponíveis?'))return;var fixes=m.filter(function(x){return x.replacements&&x.replacements[0]&&x.length>0}).sort(function(a,b){return b.offset-a.offset}),ap=0;fixes.forEach(function(x){var s=Number(x.offset)||0,e=s+Number(x.length||0);for(var i=d.map.length-1;i>=0;i--){var it=d.map[i];if(s>=it.start&&e<=it.end&&it.node.isConnected){var v=it.node.nodeValue||'',ls=s-it.start,le=e-it.start;it.node.nodeValue=v.slice(0,ls)+x.replacements[0].value+v.slice(le);ap++;break}}});article.normalize();toast(ap+' correção(ões) aplicada(s)')}else{toast(m.length?m.length+' ponto(s) encontrados':'Nenhum erro encontrado')}}catch(e){toast(e.message||'Falha na revisão')}finally{button.disabled=false;button.textContent=old}}
function makeBar(overlay,article,state){var bar=document.createElement('div');bar.className='bc-block-editor-bars';bar.innerHTML='<div class="bc-block-mainbar"><select data-add><option value="">+ Adicionar bloco</option><option value="p">Texto</option><option value="h2">Título</option><option value="h3">Subtítulo</option><option value="ul">Lista</option><option value="ol">Lista numerada</option><option value="quote">Citação</option><option value="compare">Comparativo</option><option value="table">Tabela</option><option value="image">Imagem do módulo</option><option value="cards">Cards</option><option value="review">Caixa de revisão</option></select><button data-spell>Revisar ortografia</button><button data-fix>Revisar e ajustar tudo</button><button data-copy-all>Copiar tudo</button><span></span><button data-cancel>Cancelar</button><button data-save>Salvar</button></div><div class="bc-block-blockbar"><span>Bloco selecionado</span><select data-type><option value="">Tipo</option><option value="p">Texto</option><option value="h2">Título</option><option value="h3">Subtítulo</option><option value="blockquote">Citação</option></select><button data-bold><b>B</b></button><button data-italic><i>I</i></button><button data-underline><u>U</u></button><button data-mark>Destaque</button><button data-up>↑</button><button data-down>↓</button><button data-duplicate>Duplicar</button><button data-delete>Excluir</button><select data-image-action hidden aria-label="Ações da imagem"><option value="">Ajustar imagem</option><option value="small">Pequena</option><option value="medium">Média</option><option value="full">Largura total</option><option value="caption">Editar legenda</option><option value="alt">Descrição acessível</option><option value="replace">Substituir imagem</option></select><button data-table-action="row-add" hidden>Linha +</button><button data-table-action="row-remove" hidden>Linha −</button><button data-table-action="col-add" hidden>Coluna +</button><button data-table-action="col-remove" hidden>Coluna −</button></div>';
if(!canUpload)bar.querySelector('[data-add] option[value="image"]').remove();bar.addEventListener('pointerdown',function(){saveRange(article,state)});
bar.addEventListener('change',function(e){restoreRange(article,state);if(e.target.matches('[data-add]')&&e.target.value){var v=e.target.value;e.target.value='';addBlock(article,state,v)}if(e.target.matches('[data-type]')&&e.target.value)setType(article,state,e.target.value);if(e.target.matches('[data-image-action]')&&e.target.value){var action=e.target.value;e.target.value='';moduleImageAction(article,state,action)}});
bar.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;restoreRange(article,state);if(b.hasAttribute('data-bold'))inline(article,state,'bold');else if(b.hasAttribute('data-italic'))inline(article,state,'italic');else if(b.hasAttribute('data-underline'))inline(article,state,'underline');else if(b.hasAttribute('data-mark'))inline(article,state,'hiliteColor','#ffe4a0');else if(b.hasAttribute('data-up'))move(article,state,-1);else if(b.hasAttribute('data-down'))move(article,state,1);else if(b.hasAttribute('data-duplicate'))duplicate(article,state);else if(b.hasAttribute('data-delete'))removeBlock(article,state);else if(b.hasAttribute('data-table-action'))tableAction(article,state,b.dataset.tableAction);else if(b.hasAttribute('data-spell'))spell(article,false,b);else if(b.hasAttribute('data-fix'))spell(article,true,b);else if(b.hasAttribute('data-copy-all'))copyAllContent(article,b);else if(b.hasAttribute('data-cancel')){applySnapshot(article,state.before);exitEdit(article,state);toast('Alterações canceladas')}else if(b.hasAttribute('data-save')){var html=capture(article);b.disabled=true;b.textContent='Salvando…';cloudSave(overlay,html).then(function(){setSaved(overlay,html,genOf(overlay).gen);exitEdit(article,state);if(state.reset)state.reset.hidden=false;toast('Conteúdo salvo')}).catch(function(err){b.disabled=false;b.textContent='Salvar';toast(err.message||'Falha ao salvar')})}});return bar}
function enterEdit(overlay,article,state){if(state.editing)return;state.editing=true;state.before=capture(article);article.classList.add('bc-block-editing');mark(article);state.click=function(e){var b=e.target.closest('[data-bc-editable]');if(b&&article.contains(b))selectBlock(article,state,b)};article.addEventListener('click',state.click);state.sel=function(){saveRange(article,state)};document.addEventListener('selectionchange',state.sel);var tools=toolsFor(overlay),bar=makeBar(overlay,article,state);state.bar=bar;(tools&&tools.parentElement?tools.parentElement:overlay).insertBefore(bar,tools?tools.nextSibling:overlay.firstChild);state.button.disabled=true;state.button.textContent='Editando…';selectBlock(article,state,topBlocks(article)[0])}
function exitEdit(article,state){state.editing=false;clearSpell(article);unmark(article);article.classList.remove('bc-block-editing');article.querySelectorAll('.bc-block-selected').forEach(function(n){n.classList.remove('bc-block-selected')});if(state.click)article.removeEventListener('click',state.click);if(state.sel)document.removeEventListener('selectionchange',state.sel);if(state.bar)state.bar.remove();state.bar=null;state.selected=null;state.range=null;state.button.disabled=false;state.button.textContent='✎ Editar'}
function mount(overlay){if(mounted.has(overlay))return;var article=articleFor(overlay),tools=toolsFor(overlay);if(!article||!tools)return;if(!standardReady(overlay)){setTimeout(scan,100);return}mounted.add(overlay);var state={overlay:overlay,editing:false,source:capture(article),before:'',selected:null,range:null,bar:null,button:null,reset:null,click:null,sel:null};var saved=getSaved(overlay),appliedLocal=false;
if(saved&&isCurrentEdit(overlay,saved.g)){applySnapshot(article,saved.html);appliedLocal=true}else if(saved){removeSaved(overlay);saved=null}
else removeSaved(overlay);
cloudGet(overlay).then(function(r){
 if(state.editing)return;
 if(!r){ // não há edição no servidor: nenhuma cópia local pode continuar valendo
  if(appliedLocal)applySnapshot(article,state.source);removeSaved(overlay);if(state.reset)state.reset.hidden=true;return}
 if(!isCurrentEdit(overlay,r.baseGen)){ // edição feita antes da última correção do conteúdo no código: vale o conteúdo novo
  if(appliedLocal)applySnapshot(article,state.source);removeSaved(overlay);state.staleEdit={at:r.updatedAt,revision:r.revision};
  if(canEdit){toast('Havia uma edição salva em '+fmtDate(r.updatedAt)+', anterior à atualização deste conteúdo. A versão nova está na tela; a edição antiga ficou no histórico do Editor Premium.')}
  if(state.reset)state.reset.hidden=false;return}
 applySnapshot(article,r.html,r.revision);setSaved(overlay,r.html,r.baseGen);if(state.reset)state.reset.hidden=false});if(!canEdit)return;var btn=document.createElement('button');btn.type='button';btn.className='bc-editor-trigger';btn.textContent='✎ Editar';btn.onclick=function(){enterEdit(overlay,article,state)};if(!window.BCPremiumEditor)tools.appendChild(btn);state.button=btn;var reset=document.createElement('button');reset.type='button';reset.className='bc-editor-reset';reset.textContent='Restaurar';reset.hidden=!saved;reset.onclick=function(){if(!confirm('Restaurar o conteúdo original deste material?'))return;cloudDelete(overlay).then(function(){removeSaved(overlay);applySnapshot(article,state.source);reset.hidden=true;toast('Conteúdo original restaurado')}).catch(function(e){toast(e.message)})};tools.appendChild(reset);state.reset=reset}
function scan(){document.querySelectorAll('.bc-native-reader-overlay,.cf-native-overlay,.bc-guided-overlay').forEach(mount)}
var scheduled=false;function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;scan()})}
async function start(){await loadAuth();scan();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true})}
window.BCVisualEditorInfo={genOf:genOf,isCurrentEdit:isCurrentEdit};
window.addEventListener('central-cloud-applied',function(){setTimeout(scan,0)});if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

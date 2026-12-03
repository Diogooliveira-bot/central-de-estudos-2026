/* Base Completa — Editor Premium (laboratorio isolado).
 * Mantem o HTML legado e os componentes interativos existentes.
 * O aluno nunca recebe os controles; a publicacao exige sessao autorizada.
 */
(function(){
'use strict';
if(window.__bcPremiumEditor)return;
window.__bcPremiumEditor=true;
const PREFIX='bcpe:draft:v1:', PROTECTED='.bc-native-study-progress,.bc-native-internal-review,.bc-apostila-checklist,.bc-m01-checklist';
const mounted=new WeakSet();
let authorized=false, isAdmin=false, active=null, editorTimer=null, toastTimer=null;

function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
function identity(overlay){
 // Revisões guiadas usam outro leitor; o ID fica isolado por disciplina e módulo.
 if(overlay.matches('.bc-guided-overlay')){
  return location.pathname+'|guided-review|'+(overlay.getAttribute('aria-label')||'').trim();
 }
 const t=overlay.querySelector('.bc-native-reader-title b,.cf-native-shell>header b');
 const s=overlay.querySelector('.bc-native-reader-title small,.cf-native-shell>header small');
 return location.pathname+'|'+(t?t.textContent.trim():'material')+'|'+(s?s.textContent.trim():'');
}
// IDs definitivos não dependem do nome do assunto: renomear o módulo não apaga as edições.
function stableIdentity(o){
 if(o.matches('.bc-guided-overlay'))return identity(o);
 const title=(o.querySelector('.bc-native-reader-title b,.cf-native-shell>header b')||{}).textContent||'';
 const subtitle=(o.querySelector('.bc-native-reader-title small,.cf-native-shell>header small')||{}).textContent||'';
 const match=/(?:m[oó]dulo|modulo|module|\bm)\s*[-#]?\s*0*(\d{1,3})(?!\d)/i.exec(subtitle);
 if(!match)return identity(o);
 const titleKey=title.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
 const aliases={'direito constitucional':'constitucional','direito administrativo':'administrativo','direito civil':'civil','direito penal':'penal','direito processual civil':'processo civil','direito processual penal':'processo penal','raciocinio logico matematico':'rlm'};
 const discipline=aliases[titleKey]||titleKey;
 const reader=o.matches('.cf-native-overlay')?'cf':'native';
 // Revisão e teoria completa do MESMO módulo são textos diferentes: cada uma tem a sua edição salva.
 const kindText=(subtitle+' '+(o.getAttribute('aria-label')||'')).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const kind=/revis|resum/.test(kindText)?'review':(/complet|integral|apostila|teoria/.test(kindText)?'full':'');
 return 'base-completa:module:v2|'+discipline+'|'+Number(match[1])+'|'+reader+(kind?'|'+kind:'');
}
function legacyContentId(o){return 'reader:'+hash(identity(o))}
function contentId(o){return 'reader:'+hash(stableIdentity(o))}
function articleFor(o){return o.querySelector('.bc-native-article,.cf-native-reader article,.bc-m01-paper')}
function toolsFor(o){return o.querySelector('.bc-native-reader-tools,.cf-native-reader>aside,.bc-m01-toolbar')}
function notify(msg){
 let el=document.querySelector('.bcpe-toast');
 if(!el){el=document.createElement('div');el.className='bcpe-toast';document.body.appendChild(el)}
 el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);
 toastTimer=setTimeout(function(){el.classList.remove('show')},3500);
}
async function api(url,options){
 const response=await fetch(url,Object.assign({credentials:'same-origin',cache:'no-store'},options||{}));
 let value={};try{value=await response.json()}catch(_){}
 if(!response.ok){const err=new Error(value.error||'Não foi possível concluir a operação');err.status=response.status;throw err}
 return value;
}
function clean(root){
 // Ícones SVG do material são preservados; apenas partes que executam código ou animam links são removidas.
 root.querySelectorAll('script,iframe,object,embed,form,math,style,link,meta,base,foreignObject,foreignobject,animate,set,animateMotion,animatemotion,animateTransform,animatetransform').forEach(n=>n.remove());
 root.querySelectorAll('*').forEach(function(el){
   Array.from(el.attributes).forEach(function(a){
     const n=a.name.toLowerCase(),v=a.value.trim();
     if(n.startsWith('on')||n==='srcdoc'||n==='formaction'||n==='autofocus'||n==='contenteditable'||n==='spellcheck'||n==='data-bcpe-edit'){
       el.removeAttribute(a.name);return;
     }
     if((n==='src'||n==='href'||n==='xlink:href')&&/^\s*(?:javascript|vbscript|data):/i.test(v)){el.removeAttribute(a.name);return}
     if(n==='style'&&/(?:url\s*\(|expression\s*\(|@import|behavior\s*:)/i.test(v))el.removeAttribute(a.name);
   })
 });
 return root;
}
function capture(article){
 const cloned=article.cloneNode(true);
 Array.from(cloned.querySelectorAll(PROTECTED)).forEach(function(node,i){
  const slot=document.createElement('div');
  slot.setAttribute('data-bc-editor-preserve',String(i));
  node.replaceWith(slot);
 });
 cloned.querySelectorAll('[data-bc-block-editor-ui],.bcpe-toolbar,.bcpe-tools').forEach(n=>n.remove());
 cloned.querySelectorAll('[data-bc-editable]').forEach(n=>{
  n.removeAttribute('data-bc-editable');n.removeAttribute('contenteditable');n.removeAttribute('spellcheck');n.removeAttribute('lang');
 });
 cloned.querySelectorAll('.bc-block-selected,[data-bc-spell-error]').forEach(n=>n.classList.remove('bc-block-selected','bc-spell-error'));
 cloned.querySelectorAll('.bc-editor-image figcaption').forEach(n=>n.removeAttribute('contenteditable'));
 clean(cloned);return cloned.innerHTML;
}
function applySnapshot(article,html){
 const live=Array.from(article.querySelectorAll(PROTECTED));
 const template=document.createElement('template');
 template.innerHTML=html;
 clean(template.content);
 template.content.querySelectorAll('[data-bc-editor-preserve]').forEach(function(slot){
  const i=Number(slot.getAttribute('data-bc-editor-preserve'));
  if(live[i])slot.replaceWith(live[i]);else slot.remove();
 });
 article.replaceChildren(template.content);
 if(article.closest('#cf-native-reader'))window.CfApostilaReading?.ensureInline?.(article);
}
function parseNodes(html){
 const template=document.createElement('template');template.innerHTML=html;clean(template.content);
 return Array.from(template.content.children).map(n=>n.cloneNode(true));
}
function draftKey(id){return PREFIX+id}
function draftRead(id){try{return JSON.parse(localStorage.getItem(draftKey(id))||'null')}catch(_){return null}}
function draftWrite(state){
 try{localStorage.setItem(draftKey(state.id),JSON.stringify({html:serialize(state),revision:state.revision,at:Date.now()}))}catch(_){}
}
function draftClear(id){try{localStorage.removeItem(draftKey(id))}catch(_){}}
function markFields(node){
 // Os resumos de Lei Seca também são títulos editáveis. Mantê-los abertos
 // SOMENTE no editor evita que o clique esconda o texto ou impeça a seleção.
 [node,...node.querySelectorAll('details')].forEach(function(detail){
  if(!detail.matches('details')||!(isLawSection(detail)||detail.closest('.bc-m01-lei-seca')))return;
  if(!detail.hasAttribute('data-bcpe-law-was-open'))detail.setAttribute('data-bcpe-law-was-open',detail.hasAttribute('open')?'1':'0');
  detail.open=true;
 });
 const fieldTags='p,h1,h2,h3,h4,h5,h6,li,blockquote,figcaption,td,th,summary';
 const tag=node.tagName.toLowerCase();
 const editableRoot=/^(p|h1|h2|h3|h4|h5|h6|blockquote|ul|ol|pre)$/.test(tag);
 if(editableRoot&&tag!=='ul'&&tag!=='ol'){
  node.setAttribute('contenteditable','true');node.setAttribute('data-bcpe-edit','true');
 }else{
  const children=Array.from(node.querySelectorAll(fieldTags));
  const leaf=children.filter(el=>!Array.from(el.children).some(ch=>ch.matches(fieldTags)) && !(el.closest('.bc-m01-lei-seca')&&el.matches('summary,.bc-m01-lei-item-title')));
  leaf.forEach(el=>{if(!isAdmin&&node.matches('figure'))return;el.setAttribute('contenteditable','true');el.setAttribute('data-bcpe-edit','true')});
  // Texto solto em caixas (div/aside sem parágrafo) também precisa ser editável.
  const blockish=fieldTags+',[data-bcpe-edit],div,section,aside,article,table,ul,ol,figure,img,svg,button,input,select,textarea,video,audio,[data-bc-editor-preserve]';
  [node,...node.querySelectorAll('div,section,aside,dd,dt,span,small,strong,em,b,label')].forEach(function(el){
   if(!isAdmin&&node.matches('figure'))return;
   if(el.closest('[data-bcpe-edit],[data-bc-editor-preserve],button,select,a'))return;
   if(el.querySelector(blockish))return;
   if(!Array.from(el.childNodes).some(n=>n.nodeType===3&&n.nodeValue.trim()))return;
   el.setAttribute('contenteditable','true');el.setAttribute('data-bcpe-edit','true');
  });
  // Estruturas desconhecidas continuam preservadas, sem permitir editar HTML de componentes JS.
 }
 node.querySelectorAll('img,svg,button,input,select,video,audio').forEach(el=>el.setAttribute('contenteditable','false'));
 if(node.matches('[data-bc-editor-preserve]'))node.setAttribute('contenteditable','false');
}
// Um clique remove somente seções identificadas como Lei Seca do módulo em edição.
// Não remove citações legais espalhadas pela teoria ou capítulos de jurisprudência.
const LAW_SELECTORS='.bc-m01-lei-seca,.lei-seca,.penv-literal-law,.penv-law-group,.penv-law-library,.bc-native-callout.law,.layer.law,[data-bc-law-section],details';
const LAW_WRAPPERS='.bc-m01-lei-seca,.lei-seca,.penv-law-group,.penv-law-library,[data-bc-law-section]';
function isLawSection(node){
 if(!node||node.nodeType!==1)return false;
 if(node.matches('.bc-m01-lei-seca,.lei-seca,.penv-literal-law,.penv-law-group,.penv-law-library,.bc-native-callout.law,.layer.law,[data-bc-law-section]'))return true;
 if(node.matches('details')){
  const heading=node.querySelector(':scope > summary');
  return /^(?:ver\s+)?lei\s+seca(?:\b|[\s:—–-])/i.test((heading?.textContent||'').trim());
 }
 return false;
}
function isLawItem(node){
 if(isLawSection(node))return true;
 const wrapper=node.closest(LAW_WRAPPERS);
 if(!wrapper)return false;
 // O texto de artigos em um mesmo quadro pode ser editado individualmente.
 if(node.matches('p,li')){
  const details=node.closest('details');
  if(details&&isLawItem(details))return false;
  return /^(?:art(?:igo)?\.?\s*\d|§\s*\d|par[aá]grafo\s+[uú]nico|inciso\s+[ivxlcdm]+)/i.test((node.textContent||'').trim());
 }
 // A biblioteca da lei do Penal reúne artigos recolhíveis com resumo "Art. X".
 if(node.matches('details')&&node.closest('.penv-law-library,.penv-law-group')){
  return !!node.querySelector(':scope > summary');
 }
 return false;
}
function lawSections(state){
 const result=[];
 blocks(state).forEach(function(box){
  const root=box.querySelector(':scope > .bcpe-node');
  if(!root)return;
  const candidates=[root,...root.querySelectorAll(LAW_SELECTORS+',p,li')].filter(isLawItem);
  // Priorizar artigos individuais; bibliotecas inteiras só aparecem como um item
  // quando não há nenhuma parte menor que possa ser selecionada.
  candidates.filter(item=>!candidates.some(child=>child!==item&&item.contains(child)))
   .forEach(function(element){result.push({element:element,box:box,entire:element===root})});
 });
 return result;
}
function lawItemTitle(element,index){
 const heading=element.querySelector(':scope > summary,:scope > .penv-law-title,:scope > .penv-law-group-title,:scope > h2,:scope > h3');
 const text=(heading?.textContent||element.textContent||'').replace(/\s+/g,' ').trim();
 return (index+1)+'. '+(text.slice(0,110)||'Trecho da Lei Seca');
}
function removeLawItems(state,items){
 // Registrar os pais antes da exclusão para limpar quadros da biblioteca
 // somente se TODAS as partes internas forem retiradas.
 const wrappers=new Set();
 items.forEach(function(item){
  let node=item.element.parentElement;
  while(node&&state.workspace.contains(node)){
   if(node.matches(LAW_WRAPPERS))wrappers.add(node);
   node=node.parentElement;
  }
 });
 checkpoint(state);
 items.forEach(function(item){
  if(!item.element.isConnected)return;
  if(item.entire)item.box.remove();
  else item.element.remove();
 });
 const remaining=lawSections(state).map(item=>item.element);
 // Nunca apagar parágrafos de teoria para limpar um invólucro de Lei Seca.
 Array.from(wrappers).sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)
  .forEach(function(wrapper){
   if(!wrapper.isConnected||remaining.some(el=>el!==wrapper&&el.isConnected&&wrapper.contains(el)))return;
   if(wrapper.querySelector('p,li,blockquote,details,aside,table'))return;
   if(wrapper.matches('.bc-m01-lei-seca,.lei-seca,.penv-law-group,.penv-law-library,[data-bc-law-section]')){
    const box=wrapper.closest('.bcpe-block');
    if(box&&wrapper===box.querySelector(':scope > .bcpe-node'))box.remove();
    else wrapper.remove();
   }
  });
 const surviving=blocks(state);
 select(state,surviving[0]);
 state.currentField=null;
 historyPush(state);
 queueDraft(state);
 notify(items.length+' trecho(s) de Lei Seca removido(s) do rascunho. Publicar conteúdo aplica a alteração aos alunos.');
}
// Editor estruturado: título e corpo da Lei Seca são campos independentes.
 // O administrador edita o rascunho, nunca diretamente o texto já publicado.
// Biblioteca local: usa somente dispositivos já cadastrados no Vade Mecum da Central.
// O editor nunca inventa redação legal e permite conferir/ajustar antes de aplicar.
function lawPresets(state){
 const isCf=state.overlay.matches('.cf-native-overlay')||/Direito Constitucional/i.test(state.label);
 if(!isCf)return [];
 const catalog=window.BC_CF_GUIDED_LAW;
 if(!catalog||typeof catalog!=='object')return [];
 const match=state.label.match(/m[oó]dulo\s*0*(\d+)/i)||state.id.match(/\|constitucional\|(\d+)\|/i);
 const moduleNumber=match?Number(match[1]):1;
 const module=catalog[String(moduleNumber)]||{};
 const result=new Map();
 Object.entries(module).sort((a,b)=>Number(a[0])-Number(b[0])).forEach(function(entry){
  const topic=Number(entry[0]);
  if(!Array.isArray(entry[1]))return;
  entry[1].forEach(function(item){
   if(!Array.isArray(item)||typeof item[0]!=='string'||!Array.isArray(item[1]))return;
   const label=item[0].trim();
   const paragraphs=item[1].filter(text=>typeof text==='string'&&text.trim());
   if(!label||!paragraphs.length)return;
   const existing=result.get(label);
   if(!existing||paragraphs.length>existing.paragraphs.length)result.set(label,{label,paragraphs,topic});
  });
 });
 return Array.from(result.values()).sort((a,b)=>a.topic-b.topic||a.label.localeCompare(b.label,'pt-BR',{numeric:true}));
}
function chooseLawPresetIndex(state,presets){
 if(!presets.length)return -1;
 const field=insertionField(state);
 const host=field?.closest('.bcpe-node')||state.selected?.querySelector('.bcpe-node');
 const point=(field?.textContent||'')+' '+(host?.querySelector('h2,h3')?.textContent||'');
 const art=point.match(/\bart(?:igo)?\.?\s*(\d+[A-Za-z-]*)/i);
 if(art){
  const label=new RegExp('\\bart\\.?\\s*'+art[1]+'(?:\\D|$)','i');
  const index=presets.findIndex(p=>label.test(p.label));
  if(index>=0)return index;
 }
 return 0;
}
function createLawNode(title,reference,paragraphs){
 const group=document.createElement('details');group.className='bc-m01-lei-seca';
 const summary=document.createElement('summary');summary.textContent=title;group.append(summary);
 const part=document.createElement('section');part.className='bc-m01-lei-item';
 const heading=document.createElement('h4');heading.className='bc-m01-lei-item-title';heading.textContent=reference;
 const body=document.createElement('div');body.className='bc-m01-lei-art';
 paragraphs.forEach(function(text){const p=document.createElement('p');p.textContent=text;body.append(p)});
 part.append(heading,body);group.append(part);
 return group;
}
function insertLawDialog(state){
 const presets=lawPresets(state);
 const backdrop=document.createElement('div');backdrop.className='bcpe-law-backdrop';
 const panel=document.createElement('section');panel.className='bcpe-law-panel bcpe-law-edit-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-label','Adicionar Lei Seca');
 const title=document.createElement('h2');title.textContent='Adicionar Lei Seca';
 const hint=document.createElement('p');
 hint.textContent='Escolha um artigo cadastrado ou digite outro texto. Revise a redação antes de publicar para os alunos.';
 const presetLabel=document.createElement('label');presetLabel.className='bcpe-law-input-label';
 presetLabel.textContent='Lei pronta do catálogo (opcional)';
 const select=document.createElement('select');select.setAttribute('aria-label','Lei pronta para inserir');
 const manual=document.createElement('option');manual.value='';manual.textContent='Escrever manualmente';select.append(manual);
 presets.forEach(function(p,i){const option=document.createElement('option');option.value=String(i);option.textContent=p.label;select.append(option)});
 if(!presets.length){manual.textContent='Sem lei pronta para este módulo — escrever manualmente';select.disabled=true}
 presetLabel.append(select);
 function labeled(text,input){const label=document.createElement('label');label.className='bcpe-law-input-label';label.append(document.createTextNode(text),input);return label}
 const name=document.createElement('input');name.type='text';name.maxLength=220;name.value='Ver lei seca';name.setAttribute('aria-label','Título da Lei Seca');
 const reference=document.createElement('input');reference.type='text';reference.maxLength=180;reference.setAttribute('aria-label','Identificação do dispositivo');
 const area=document.createElement('textarea');area.rows=10;area.setAttribute('aria-label','Texto da Lei Seca');
 area.placeholder='Cole a redação oficial. Cada linha será preservada como um parágrafo.';
 const source=document.createElement('small');source.className='bcpe-law-foot';
 source.textContent=presets.length
  ?'Textos recuperados do catálogo jurídico existente na Central, não verificados em tempo real. Confira a versão oficial antes de publicar.'
  :'Cole o texto oficial da legislação. O sistema não cria nem completa dispositivos automaticamente.';
 const actions=document.createElement('div');actions.className='bcpe-law-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancelar';
 const apply=document.createElement('button');apply.type='button';apply.className='bcpe-primary';apply.textContent='Adicionar ao rascunho';
 actions.append(cancel,apply);
 panel.append(title,hint,presetLabel,labeled('Título do quadro',name),labeled('Identificação do artigo',reference),labeled('Texto completo (editável)',area),source,actions);
 backdrop.append(panel);
 const previous=document.activeElement;
 function close(){
  backdrop.remove();document.removeEventListener('keydown',onKey);
  if(previous?.isConnected&&typeof previous.focus==='function')previous.focus();
 }
 function onKey(e){if(e.key==='Escape'&&backdrop.isConnected){e.preventDefault();e.stopPropagation();close()}}
 function loadPreset(){
  if(select.value===''){reference.value='';area.value='';name.value='Ver lei seca';return}
  const item=presets[Number(select.value)];
  if(!item)return;
  reference.value=item.label;name.value='Ver lei seca — '+item.label;
  area.value=item.paragraphs.join('\n');
 }
 select.addEventListener('change',loadPreset);
 cancel.addEventListener('click',close);
 apply.addEventListener('click',function(){
  const titleText=name.value.trim(),ref=reference.value.trim(),text=area.value.trim();
  if(!titleText)return notify('Informe o título da Lei Seca.');
  if(!ref)return notify('Informe o artigo ou dispositivo.');
  if(!text)return notify('Insira o texto da lei antes de aplicar.');
  const paragraphs=area.value.split(/\r?\n/).filter(line=>line.trim());
  const node=createLawNode(titleText,ref,paragraphs);
  const field=insertionField(state);
  const topic=field?.closest('.bc-m01-topic');
  const existing=topic?.querySelector(':scope > details.bc-m01-lei-seca');
  if(existing){
   const duplicate=Array.from(existing.querySelectorAll('.bc-m01-lei-item-title'))
    .some(el=>el.textContent.trim().toLowerCase()===ref.toLowerCase());
   if(duplicate)return notify('Este artigo já está na Lei Seca do assunto. Edite o trecho existente para evitar duplicações.');
   checkpoint(state);
   existing.append(node.querySelector('.bc-m01-lei-item'));
   markFields(existing);refreshDragHandles(state);
   historyPush(state);queueDraft(state);
  }else{checkpoint(state);addAtSelectedPoint(state,node)}
  close();
  notify('Lei Seca adicionada ao rascunho. Publique o conteúdo quando concluir.');
 });
 document.addEventListener('keydown',onKey);
 state.dialog.append(backdrop);
 if(presets.length){select.value=String(chooseLawPresetIndex(state,presets));loadPreset()}
 else reference.focus();
}
/* Editor direto do artigo, inciso e parágrafo constitucional no leitor completo. */
function editConstitutionalLaw(state){
 const laws=Array.from(state.workspace.querySelectorAll('details.cf-apostila-law-inline'));
 if(!laws.length)return notify('Não há Lei Seca contextual neste módulo. Use Inserir > Lei Seca para acrescentar um trecho.');
 const backdrop=document.createElement('div');backdrop.className='bcpe-law-backdrop';
 const panel=document.createElement('section');panel.className='bcpe-law-panel bcpe-law-edit-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-label','Editar Lei Seca do Direito Constitucional');
 const title=document.createElement('h2');title.textContent='Editar Lei Seca';
 const hint=document.createElement('p');
 hint.textContent='Selecione o dispositivo, ajuste o texto e aplique ao rascunho. Somente Publicar conteúdo envia as alterações aos alunos.';
 const pickerLabel=document.createElement('label');pickerLabel.className='bcpe-law-input-label';pickerLabel.textContent='Artigo, parágrafo ou inciso';
 const picker=document.createElement('select');picker.setAttribute('aria-label','Dispositivo constitucional para editar');
 laws.forEach(function(law,i){const option=document.createElement('option');option.value=String(i);
  option.textContent=(law.querySelector(':scope > summary')?.textContent||'Dispositivo '+(i+1)).trim().slice(0,130);
  picker.append(option)});
 pickerLabel.append(picker);
 const titleLabel=document.createElement('label');titleLabel.className='bcpe-law-input-label';titleLabel.textContent='Título do dispositivo';
 const name=document.createElement('input');name.type='text';name.maxLength=240;name.setAttribute('aria-label','Título do dispositivo');titleLabel.append(name);
 const textLabel=document.createElement('label');textLabel.className='bcpe-law-input-label';textLabel.textContent='Redação da Lei Seca (um parágrafo por linha)';
 const area=document.createElement('textarea');area.rows=10;area.setAttribute('aria-label','Redação da Lei Seca');textLabel.append(area);
 const foot=document.createElement('small');foot.className='bcpe-law-foot';
 foot.textContent='Confira a redação na Constituição vigente. O editor não cria textos legais automaticamente.';
 const actions=document.createElement('div');actions.className='bcpe-law-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancelar';
 const save=document.createElement('button');save.type='button';save.className='bcpe-primary';save.textContent='Aplicar ao rascunho';
 actions.append(cancel,save);panel.append(title,hint,pickerLabel,titleLabel,textLabel,foot,actions);backdrop.append(panel);
 const previous=document.activeElement;
 function close(){backdrop.remove();document.removeEventListener('keydown',onKey);if(previous?.isConnected)previous.focus()}
 function onKey(e){if(e.key==='Escape'&&backdrop.isConnected){e.stopPropagation();e.preventDefault();close()}}
 function load(){
  const law=laws[Number(picker.value)],body=law?.querySelector('.cf-apostila-law-body');
  name.value=law?.querySelector(':scope > summary')?.textContent||'';
  area.value=body?Array.from(body.querySelectorAll(':scope > p')).map(p=>p.textContent||'').join('\n'):'';
 }
 picker.addEventListener('change',load);cancel.addEventListener('click',close);
 save.addEventListener('click',function(){
  const law=laws[Number(picker.value)];
  const header=name.value.trim(),lines=area.value.replace(/\r/g,'').split('\n').map(s=>s.trim()).filter(Boolean);
  if(!law?.isConnected)return notify('O trecho foi alterado. Reabra o editor de Lei Seca.');
  if(!header||!lines.length)return notify('Preencha o título e ao menos um parágrafo da Lei Seca.');
  const body=law.querySelector('.cf-apostila-law-body'),summary=law.querySelector(':scope > summary');
  if(!body||!summary)return notify('Estrutura da Lei Seca não reconhecida.');
  checkpoint(state);summary.textContent=header;
  body.replaceChildren(...lines.map(function(line){const p=document.createElement('p');p.textContent=line;return p}));
  // O trecho editado é permanente; os demais continuam vindos da CF oficial.
  law.removeAttribute('data-bc-cf-auto-law');law.removeAttribute('data-bc-cf-original');
  law.setAttribute('data-bc-cf-editor-law','1');
  markFields(law);queueDraft(state);updateWords(state);close();
  notify('Lei Seca alterada no rascunho. Clique em Publicar conteúdo para salvar para os alunos.');
 });
 state.dialog.append(backdrop);document.addEventListener('keydown',onKey);
 const focused=state.currentField?.closest?.('.cf-apostila-law-inline');
 const current=focused?laws.indexOf(focused):-1;picker.value=String(Math.max(0,current));
 load();picker.focus();
}
function editLawSections(state,addMode=false){
 const topics=Array.from(state.workspace.querySelectorAll('.bcpe-node.bc-m01-topic'));
 if(!topics.length)return notify('Abra uma revisão com assuntos para adicionar ou editar a Lei Seca.');
 const backdrop=document.createElement('div');backdrop.className='bcpe-law-backdrop';
 const panel=document.createElement('section');panel.className='bcpe-law-panel bcpe-law-edit-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',addMode?'Adicionar Lei Seca':'Editar Lei Seca');
 const title=document.createElement('h2');title.textContent=addMode?'Adicionar Lei Seca':'Editar Lei Seca';
 const hint=document.createElement('p');
 hint.textContent=addMode?'Escolha o assunto e insira o novo trecho. Se já houver Lei Seca, o trecho será acrescentado na mesma aba, sem duplicá-la.':'Edite o título e o texto separadamente. As alterações permanecem no rascunho até clicar em Publicar conteúdo.';
 const topicLabel=document.createElement('label');topicLabel.className='bcpe-law-input-label';
 topicLabel.textContent='Assunto do M1';
 const picker=document.createElement('select');picker.setAttribute('aria-label','Assunto que contém a lei seca');
 topics.forEach(function(topic,index){
  const option=document.createElement('option');option.value=String(index);
  option.textContent=(topic.querySelector(':scope > h2')?.textContent||'Assunto '+(index+1)).replace(/\s+/g,' ').trim();
  picker.append(option);
 });
 topicLabel.append(picker);
 const nameLabel=document.createElement('label');nameLabel.className='bcpe-law-input-label';
 nameLabel.textContent='Título da Lei Seca (aba única)';
 const name=document.createElement('input');name.type='text';name.maxLength=220;
 name.placeholder='Ex.: Ver lei seca — CF/88, art. 1º';
 name.setAttribute('aria-label','Título da Lei Seca');
 nameLabel.append(name);
 const entries=document.createElement('div');entries.className='bcpe-law-edit-entries';
 const toolbar=document.createElement('div');toolbar.className='bcpe-law-edit-tools';
 const addArticle=document.createElement('button');addArticle.type='button';addArticle.textContent='+ Adicionar artigo ou trecho';
 const removeAll=document.createElement('button');removeAll.type='button';removeAll.textContent='Excluir Lei Seca deste assunto';removeAll.className='bcpe-law-danger';
 toolbar.append(addArticle,removeAll);
 const foot=document.createElement('small');foot.className='bcpe-law-foot';
 foot.textContent='Os trechos não são inventados ou completados automaticamente. Cole a redação oficial. O conteúdo de outros assuntos não será alterado.';
 const actions=document.createElement('div');actions.className='bcpe-law-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancelar';
 const save=document.createElement('button');save.type='button';save.className='bcpe-primary';save.textContent='Aplicar ao rascunho';
 actions.append(cancel,save);
 panel.append(title,hint,topicLabel,nameLabel,entries,toolbar,foot,actions);backdrop.append(panel);
 const previous=document.activeElement;
 function close(){
  backdrop.remove();document.removeEventListener('keydown',escHandler);
  if(previous&&previous.isConnected&&typeof previous.focus==='function')previous.focus();
 }
 function escHandler(e){if(e.key==='Escape'&&backdrop.isConnected){e.preventDefault();e.stopPropagation();close()}}
 function inputLabel(text,control){
  const wrapper=document.createElement('label');wrapper.className='bcpe-law-input-label';
  const caption=document.createElement('span');caption.textContent=text;
  wrapper.append(caption,control);return wrapper;
 }
 function lawText(body){
  if(!body)return '';
  const ps=Array.from(body.querySelectorAll('p'));
  return ps.length?ps.map(p=>p.textContent||'').join('\n'):body.textContent||'';
 }
 function addRow(labelValue,textValue,original){
  const row=document.createElement('section');row.className='bcpe-law-edit-row';
  row.original=original||null;
  const heading=document.createElement('input');heading.type='text';heading.maxLength=180;
  heading.value=labelValue||'';heading.placeholder='Ex.: CF/88, art. 5º';
  heading.setAttribute('aria-label','Identificação do artigo');
  const textarea=document.createElement('textarea');textarea.rows=5;textarea.value=textValue||'';
  textarea.placeholder='Cole ou digite a redação oficial do artigo. Use uma linha para cada parágrafo ou inciso.';
  textarea.setAttribute('aria-label','Conteúdo da lei seca');
  const plus=document.createElement('button');plus.type='button';plus.textContent='+ Parágrafo';
  plus.title='Criar outra linha de texto dentro deste artigo';
  const remove=document.createElement('button');remove.type='button';remove.textContent='Remover trecho';remove.className='bcpe-law-danger';
  const rowActions=document.createElement('div');rowActions.className='bcpe-law-edit-row-actions';
  rowActions.append(plus,remove);
  plus.addEventListener('click',function(){textarea.value+=(textarea.value?'\n':'');textarea.dataset.edited='1';textarea.focus();textarea.setSelectionRange(textarea.value.length,textarea.value.length)});
  heading.addEventListener('input',function(){heading.dataset.edited='1'});
  textarea.addEventListener('input',function(){textarea.dataset.edited='1'});
  remove.addEventListener('click',function(){
   if(!window.confirm('Remover apenas este trecho da Lei Seca no rascunho?'))return;
   row.remove();
  });
  row.append(inputLabel('Identificação do dispositivo',heading),inputLabel('Texto da lei seca',textarea),rowActions);
  entries.append(row);return row;
 }
 function getTopic(){return topics[Number(picker.value)||0]}
 function currentGroup(topic){return topic.querySelector(':scope > details.bc-m01-lei-seca')}
 function load(){
  entries.replaceChildren();
  const group=currentGroup(getTopic());
  name.value=group?.querySelector(':scope > summary')?.textContent.trim()||'Ver lei seca';
  if(!group){removeAll.disabled=true;addRow('','',null);return}
  removeAll.disabled=false;
  const parts=Array.from(group.children).filter(el=>el.matches('.bc-m01-lei-item,.bc-m01-lei-art'));
  if(!parts.length){
   addRow('Trecho de lei',lawText(group),null);return;
  }
  parts.forEach(function(part,index){
   const caption=part.querySelector(':scope > h4,:scope > summary')?.textContent.trim()
    ||(part.textContent||'').match(/Art\.?\s*\d+(?:-\w+)?[ºo°]?/i)?.[0]
    ||'Trecho '+(index+1);
   const body=part.matches('.bc-m01-lei-art')?part:part.querySelector('.bc-m01-lei-art');
   addRow(caption,lawText(body||part),part.cloneNode(true));
  });
  if(addMode)addRow('','',null); // Insere novo artigo na mesma aba, nunca um novo <details>.
 }
 function apply(){
  const topic=getTopic(),titleText=name.value.trim();
  if(!titleText){name.focus();return notify('Informe o título da Lei Seca.')}
  const rows=Array.from(entries.querySelectorAll('.bcpe-law-edit-row')).filter(function(row){
   const label=row.querySelector('input')?.value.trim()||'';
   const text=row.querySelector('textarea')?.value.trim()||'';
   return !!row.original||!!label||!!text;
  });
  if(!rows.length)return notify('Informe o artigo ou o texto da Lei Seca antes de aplicar.');
  checkpoint(state);
  const details=document.createElement('details');details.className='bc-m01-lei-seca';
  const summary=document.createElement('summary');summary.textContent=titleText;details.append(summary);
  rows.forEach(function(row){
   const labelInput=row.querySelector('input'),area=row.querySelector('textarea');
   const caption=labelInput.value.trim()||'Trecho de lei';
   const unchanged=!!row.original&&!area.dataset.edited;
   let part;
   if(unchanged){
    part=row.original.cloneNode(true);
    if(part.matches('details')){
     // Quadros antigos possuíam uma segunda aba interna. Preservar os parágrafos
     // e substituí-la por seção comum, mesmo quando o texto não foi reeditado.
     const wrap=document.createElement('section');wrap.className='bc-m01-lei-item';
     while(part.firstChild){
      const child=part.firstChild;child.remove();
      if(child.nodeType===1&&child.matches('summary'))continue;
      wrap.append(child);
     }
     part=wrap;
    }
    if(part.matches('.bc-m01-lei-art')){
     const wrap=document.createElement('section');wrap.className='bc-m01-lei-item';wrap.append(part);part=wrap;
    }
   }else{
    part=document.createElement('section');part.className='bc-m01-lei-item';
    const body=document.createElement('div');body.className='bc-m01-lei-art';
    const lines=area.value.split(/\r?\n/);
    (lines.length?lines:['']).forEach(function(line){
     const p=document.createElement('p');p.textContent=line;body.append(p);
    });
    part.append(body);
   }
   part.classList.add('bc-m01-lei-item');
   let heading=part.querySelector(':scope > h4.bc-m01-lei-item-title');
   if(!heading){
    heading=document.createElement('h4');heading.className='bc-m01-lei-item-title';part.prepend(heading);
   }
   heading.textContent=caption;
   details.append(part);
  });
  const old=currentGroup(topic);
  if(old)old.replaceWith(details);
  else{
   const anchor=topic.querySelector(':scope > .bc-apostila-alert');
   if(anchor)anchor.before(details);else topic.append(details);
  }
  topic.querySelector(':scope > [data-bc-law-removed]')?.remove();
  markFields(details);refreshDragHandles(state);
  historyPush(state);queueDraft(state);close();
  notify('Lei Seca atualizada no rascunho. Clique em Publicar conteúdo para salvar para os alunos.');
 }
 picker.addEventListener('change',load);
 addArticle.addEventListener('click',function(){
  const row=addRow('','',null),textarea=row.querySelector('textarea');
  textarea.focus();if(typeof row.scrollIntoView==='function')row.scrollIntoView({block:'nearest'});
 });
 save.addEventListener('click',apply);
 cancel.addEventListener('click',close);
 removeAll.addEventListener('click',function(){
  const topic=getTopic(),group=currentGroup(topic);
  if(!group)return;
  if(!window.confirm('Excluir a Lei Seca apenas deste assunto? A teoria e os outros assuntos serão preservados.'))return;
  checkpoint(state);group.remove();
  const marker=document.createElement('span');marker.setAttribute('data-bc-law-removed','1');marker.hidden=true;
  topic.append(marker);
  historyPush(state);queueDraft(state);close();
  notify('Lei Seca excluída do rascunho; publique para aplicar a exclusão aos alunos.');
 });
 picker.value=String(Math.max(0,topics.findIndex(x=>x===state.selected?.querySelector(':scope > .bcpe-node'))));
 load();
 document.addEventListener('keydown',escHandler);
 state.dialog.append(backdrop);
 if(addMode){const input=entries.querySelector('.bcpe-law-edit-row:last-child textarea');if(input)input.focus();else name.focus()}
 else name.focus();
}
function removeLawSections(state){
 const targets=lawSections(state);
 if(!targets.length)return notify('Não encontrei trechos de Lei Seca neste módulo.');
 // Seleção granular. A opção "Todos" existe, mas nunca vem marcada.
 const backdrop=document.createElement('div');
 backdrop.className='bcpe-law-backdrop';
 const panel=document.createElement('section');panel.className='bcpe-law-panel';
 panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.setAttribute('aria-labelledby','bcpe-law-title');
 const title=document.createElement('h2');title.id='bcpe-law-title';title.textContent='Escolher trechos da Lei Seca';
 const hint=document.createElement('p');
 hint.textContent='Marque apenas os artigos ou quadros que deseja remover. Os outros continuarão no módulo.';
 const options=document.createElement('div');options.className='bcpe-law-options';
 const selectAllLabel=document.createElement('label');selectAllLabel.className='bcpe-law-all';
 const all=document.createElement('input');all.type='checkbox';
 selectAllLabel.append(all,document.createTextNode('Selecionar todos os trechos'));
 options.append(selectAllLabel);
 const choices=[];
 targets.forEach(function(item,index){
  const label=document.createElement('label');label.className='bcpe-law-item';
  const checkbox=document.createElement('input');checkbox.type='checkbox';checkbox.value=String(index);
  const span=document.createElement('span');span.textContent=lawItemTitle(item.element,index);
  checkbox.addEventListener('change',updateSelection);
  label.append(checkbox,span);options.append(label);choices.push(checkbox);
 });
 const actions=document.createElement('div');actions.className='bcpe-law-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancelar';
 const remove=document.createElement('button');remove.type='button';remove.className='bcpe-law-danger';
 remove.textContent='Remover selecionados';remove.disabled=true;
 actions.append(cancel,remove);
 const foot=document.createElement('small');foot.className='bcpe-law-foot';
 foot.textContent='É possível desfazer antes de publicar. Nenhum aluno verá a alteração até a publicação.';
 panel.append(title,hint,options,foot,actions);backdrop.append(panel);
 const previous=document.activeElement;
 function close(){
  backdrop.remove();
  document.removeEventListener('keydown',onKey);
  if(previous&&typeof previous.focus==='function')previous.focus();
 }
 function onKey(e){if(e.key==='Escape'){e.preventDefault();close()}}
 function updateSelection(){
  const checked=choices.filter(c=>c.checked).length;
  all.checked=checked===choices.length;
  all.indeterminate=checked>0&&checked<choices.length;
  remove.disabled=checked===0;
  remove.textContent=checked?'Remover '+checked+' selecionado(s)':'Remover selecionados';
 }
 all.addEventListener('change',function(){choices.forEach(c=>{c.checked=all.checked});updateSelection()});
 cancel.addEventListener('click',close);
 backdrop.addEventListener('click',function(e){if(e.target===backdrop)close()});
 remove.addEventListener('click',function(){
  const selected=choices.flatMap(function(check,index){return check.checked?[targets[index]]:[]});
  if(!selected.length)return;
  if(!window.confirm('Remover somente os '+selected.length+' trecho(s) selecionado(s) deste módulo?'))return;
  close();
  removeLawItems(state,selected);
 });
 document.addEventListener('keydown',onKey);
 state.dialog.append(backdrop);panel.focus();
}

function getType(node){
 if(isLawSection(node))return 'Lei Seca';
 if(node.matches('[data-bc-editor-preserve]'))return 'Componente protegido';
 if(node.matches('.bcpe-educational'))return 'Card educativo';
 if(node.matches('.bc-editor-cards,.bc-editor-compare'))return 'Grupo de cards';
 if(node.matches('.bc-editor-review-box'))return 'Caixa de revisão';
 if(node.matches('figure')){
  const descendants=node.querySelectorAll('p,h1,h2,h3,h4,li,td,th');
  return descendants.length>2?'Seção ilustrada · textos independentes':'Imagem';
 }
 if(node.matches('table,.bc-editor-table-wrap,.adm-table-scroll'))return 'Tabela';
 const names={p:'Parágrafo',h1:'Título 1',h2:'Título 2',h3:'Título 3',h4:'Título 4',ul:'Lista',ol:'Lista numerada',blockquote:'Citação'};
 return names[node.tagName.toLowerCase()]||'Bloco especial';
}
function block(node){
 const box=document.createElement('section');box.className='bcpe-block';
 if(node.matches('figure,section,div')&&node.querySelectorAll('p,h1,h2,h3,h4,li,td,th').length>2)box.classList.add('bcpe-block-composite');
 const top=document.createElement('header');top.className='bcpe-block-head';
 const label=document.createElement('span');label.className='bcpe-block-name';label.textContent=getType(node);
 const commands=document.createElement('div');commands.className='bcpe-block-actions';
 // Seções compostas podem conter imagem, tabelas e diversos capítulos.
 // Nunca oferecer exclusão/duplicação em um clique para o conjunto inteiro.
 const composite=box.classList.contains('bcpe-block-composite');
 const options=composite?[['up','↑','Mover seção para cima'],['down','↓','Mover seção para baixo']]:
  [['up','↑','Mover para cima'],['down','↓','Mover para baixo'],['duplicate','⧉','Duplicar'],['delete','×','Excluir bloco']];
 if(node.matches('table,.bc-editor-table-wrap,.adm-table-scroll'))options.unshift(['table-row','+ Linha','Adicionar linha abaixo da célula atual'],['table-row-remove','− Linha','Excluir a linha da célula atual'],['table-col','+ Coluna','Adicionar coluna à direita da célula atual'],['table-col-remove','− Coluna','Excluir a coluna da célula atual']);
 if(isAdmin&&!composite&&node.matches('figure.bc-editor-image'))options.unshift(['image-small','P','Imagem pequena'],['image-medium','M','Imagem média'],['image-full','G','Imagem em largura total'],['image-alt','Descrição','Descrição acessível da imagem'],['image-replace','Trocar','Substituir imagem']);
 options.forEach(function(item){
  const b=document.createElement('button');b.type='button';b.dataset.action=item[0];b.textContent=item[1];b.title=item[2];b.setAttribute('aria-label',item[2]);commands.appendChild(b);
 });
 top.setAttribute('contenteditable','false');
 top.append(label,commands);box.append(top);
 node.classList.add('bcpe-node');markFields(node);box.appendChild(node);return box;
}
function blocks(state){return Array.from(state.workspace.children).filter(el=>el.classList.contains('bcpe-block'))}
function select(state,box){
 if(!box)return;
 state.workspace.querySelectorAll('.bcpe-block.selected').forEach(el=>el.classList.remove('selected'));
 box.classList.add('selected');state.selected=box;
 const node=box.querySelector(':scope > .bcpe-node');
 const label=box.querySelector('.bcpe-block-name');if(label&&node)label.textContent=getType(node);
 if(state.currentField&&!box.contains(state.currentField))state.currentField=null;
 updateContext(state);

}
function serialize(state,forPublish=false){
 const doc=document.createElement('div');
 blocks(state).forEach(function(box){
  const node=box.querySelector(':scope > .bcpe-node');if(!node)return;
  const cloned=node.cloneNode(true);
  cloned.classList.remove('bcpe-node','bcpe-field-selected','bcpe-drag-target','bcpe-drop-before','bcpe-drop-after','bcpe-dragging');
  cloned.querySelectorAll('.bcpe-drag-handle').forEach(el=>el.remove());
  cloned.querySelectorAll('.bcpe-drag-target,.bcpe-drop-before,.bcpe-drop-after,.bcpe-dragging').forEach(el=>el.classList.remove('bcpe-drag-target','bcpe-drop-before','bcpe-drop-after','bcpe-dragging'));
  cloned.querySelectorAll('.bcpe-field-selected').forEach(el=>el.classList.remove('bcpe-field-selected'));
  cloned.querySelectorAll('[data-bcpe-edit]').forEach(el=>{el.removeAttribute('data-bcpe-edit');el.removeAttribute('contenteditable')});
  cloned.removeAttribute('contenteditable');cloned.removeAttribute('data-bcpe-edit');
  [cloned,...cloned.querySelectorAll('[data-bcpe-law-was-open]')].forEach(function(detail){
   if(!detail.hasAttribute('data-bcpe-law-was-open'))return;
   if(detail.getAttribute('data-bcpe-law-was-open')==='0')detail.removeAttribute('open');
   detail.removeAttribute('data-bcpe-law-was-open');
  });
  clean(cloned);
  if(forPublish){
   // Lei seca automática sem alterações continua dinâmica. O texto editado
   // torna-se versão manual publicada e não é removido pelo editor visual.
   [cloned,...cloned.querySelectorAll('[data-bc-cf-auto-law]')].forEach(function(law){
    if(!law.hasAttribute('data-bc-cf-auto-law'))return;
    const baseline=law.getAttribute('data-bc-cf-original');
    law.removeAttribute('data-bc-cf-original');
    if(baseline&&baseline===hash(law.innerHTML)){law.remove();return}
    law.removeAttribute('data-bc-cf-auto-law');
    law.setAttribute('data-bc-cf-editor-law','1');
   });
  }
  doc.appendChild(cloned);
 });
 return doc.innerHTML;
}
function historyPush(state){
 const value=serialize(state);if(value===state.snapshots[state.cursor])return;
 state.snapshots.splice(state.cursor+1);state.snapshots.push(value);
 if(state.snapshots.length>40)state.snapshots.shift();
 state.cursor=state.snapshots.length-1;
}
function renderSnapshot(state,html){
 state.workspace.replaceChildren(...parseNodes(html).map(block));
 refreshDragHandles(state);
 select(state,blocks(state)[0]);state.dirty=true;queueDraft(state);
}
function fields(state){return Array.from(state.workspace.querySelectorAll('[data-bcpe-edit]'))}
function fieldOf(state,node){
 const el=node&&(node.nodeType===1?node:node.parentElement);
 const field=el&&el.closest('[data-bcpe-edit]');
 return field&&state.workspace.contains(field)?field:null;
}
function liveRange(state){
 const sel=window.getSelection();if(!sel||!sel.rangeCount)return null;
 const range=sel.getRangeAt(0);
 return state.workspace&&state.workspace.contains(range.commonAncestorContainer)?range:null;
}
// Seleção que passa por mais de um parágrafo, item, célula ou bloco.
function isMulti(state,range){return !!range&&!range.collapsed&&!fieldFromRange(state,range)}
function partsOf(state,range){
 return fields(state).filter(f=>range.intersectsNode(f)).map(function(field){
  const r=document.createRange();r.selectNodeContents(field);
  if(field.contains(range.startContainer))r.setStart(range.startContainer,range.startOffset);
  if(field.contains(range.endContainer))r.setEnd(range.endContainer,range.endOffset);
  return {field,range:r};
 });
}
function focusHost(el){
 const host=el&&el.closest&&el.closest('.bcpe-workspace');
 const target=host||el;if(!target)return;
 try{target.focus({preventScroll:true})}catch(_){target.focus()}
}
function placeCaret(el,atEnd){
 if(!el)return;
 focusHost(el);
 const range=document.createRange();range.selectNodeContents(el);range.collapse(!atEnd);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);
}
// Grava imediatamente o que foi digitado antes de uma ação, para o Desfazer voltar só um passo.
function checkpoint(state){clearTimeout(editorTimer);historyPush(state)}
function undo(state,dir){
 checkpoint(state);
 const dest=state.cursor+dir;if(dest<0||dest>=state.snapshots.length)return notify('Sem mais alterações nesse sentido');
 const list=fields(state),index=Math.max(0,list.indexOf(currentEditable(state)));
 state.cursor=dest;
 state.workspace.replaceChildren(...parseNodes(state.snapshots[state.cursor]).map(block));
 const after=fields(state),target=after[Math.min(index,after.length-1)];
 select(state,target?target.closest('.bcpe-block'):blocks(state)[0]);
 if(target){state.currentField=target;placeCaret(target,true);updateContext(state)}
 // Normaliza a foto atual para que um novo Desfazer/Refazer não apague o caminho de volta.
 state.snapshots[state.cursor]=serialize(state);
 state.dirty=true;draftWrite(state);state.status.textContent='Rascunho salvo neste navegador';
}
function queueDraft(state){
 state.dirty=true;state.status.textContent='Rascunho não publicado';
 clearTimeout(editorTimer);
 editorTimer=setTimeout(function(){historyPush(state);draftWrite(state);state.status.textContent='Rascunho salvo neste navegador';updateWords(state)},650);
}
// Ferramentas de arrastar: os botões são temporários e NUNCA são publicados.
function refreshDragHandles(state){
 const area=state.workspace;if(!area)return;
 area.querySelectorAll('.bcpe-drag-handle').forEach(el=>el.remove());
 area.querySelectorAll('.bcpe-drag-target').forEach(el=>el.classList.remove('bcpe-drag-target'));
 area.querySelectorAll('.bcpe-educational,details.bc-m01-lei-seca').forEach(function(node){
  if(!node.closest('.bcpe-block')||node.closest('[data-bc-editor-preserve]'))return;
  node.classList.add('bcpe-drag-target');
  const handle=document.createElement('button');
  handle.type='button';handle.draggable=true;
  handle.className='bcpe-drag-handle';handle.textContent='⋮⋮';
  handle.setAttribute('aria-label','Arrastar para mover '+(node.matches('details')?'Lei Seca':'card'));
  handle.title='Segure e arraste para reposicionar este bloco';
  handle.setAttribute('contenteditable','false');
  node.append(handle);
 });
}
function dragPlan(state,event,source){
 const el=event.target&&event.target.closest?event.target:null;
 if(!el||!state.workspace.contains(el)||source.contains(el))return null;
 const dragTarget=el.closest('.bcpe-drag-target');
 const fromRect=dragTarget||el.closest('.bcpe-block');
 const rect=fromRect?.getBoundingClientRect();
 const before=!!rect&&rect.height>0&&event.clientY<rect.top+rect.height/2;
 if(dragTarget&&dragTarget!==source&&!source.contains(dragTarget)){
  if(dragTarget.matches('.bcpe-node')){
   const box=dragTarget.closest('.bcpe-block');
   return box&&!source.contains(box)?{kind:'block',target:box,before}:null;
  }
  const host=dragTarget.closest('.bcpe-node');
  if(host&&host!==dragTarget&&host.matches('section,div,article')&&!source.contains(host)){
   return{kind:'inside',host,reference:dragTarget,before};
  }
 }
 const field=el.closest('[data-bcpe-edit]');
 if(field){
  const host=field.closest('.bcpe-node');
  if(host&&host!==field&&host.matches('section,div,article')&&!source.contains(host))
   return{kind:'inside',host,reference:field,before};
  const box=field.closest('.bcpe-block');
  if(box&&!source.contains(box))return{kind:'block',target:box,before};
 }
 const host=el.closest('.bc-m01-topic.bcpe-node');
 if(host&&!source.contains(host))return{kind:'inside',host,reference:null,before:false};
 const box=el.closest('.bcpe-block');
 if(box&&!source.contains(box))return{kind:'block',target:box,before};
 return null;
}
function installDragReorder(state){
 const area=state.workspace;
 function clear(){
  area.querySelectorAll('.bcpe-drop-before,.bcpe-drop-after,.bcpe-dragging').forEach(el=>
   el.classList.remove('bcpe-drop-before','bcpe-drop-after','bcpe-dragging'));
  state.dragSource=null;state.dragPlan=null;
 }
 area.addEventListener('dragstart',function(e){
  const handle=e.target?.closest?.('.bcpe-drag-handle');
  if(!handle){e.preventDefault();return}
  const node=handle.parentElement;
  if(!node||!node.matches('.bcpe-drag-target')){e.preventDefault();return}
  clear();state.dragSource=node;
  node.classList.add('bcpe-dragging');
  if(e.dataTransfer){
   e.dataTransfer.effectAllowed='move';
   e.dataTransfer.setData('text/plain','basecompleta-editor-mover');
  }
 });
 area.addEventListener('dragover',function(e){
  if(!state.dragSource)return;
  const plan=dragPlan(state,e,state.dragSource);
  area.querySelectorAll('.bcpe-drop-before,.bcpe-drop-after').forEach(el=>
   el.classList.remove('bcpe-drop-before','bcpe-drop-after'));
  state.dragPlan=plan;
  if(!plan)return;
  e.preventDefault();
  if(e.dataTransfer)e.dataTransfer.dropEffect='move';
  const marker=plan.reference||plan.target||plan.host;
  marker.classList.add(plan.before?'bcpe-drop-before':'bcpe-drop-after');
 });
 area.addEventListener('drop',function(e){
  if(!state.dragSource){e.preventDefault();return}
  e.preventDefault();
  const source=state.dragSource,plan=dragPlan(state,e,source)||state.dragPlan;
  if(!plan){clear();return}
  if(plan.reference&&(plan.reference===source||source.contains(plan.reference))){clear();return}
  const originalBlock=source.matches('.bcpe-node')&&source.parentElement?.matches('.bcpe-block')
   ?source.parentElement:null;
  if(plan.kind==='inside'){
   if(source.contains(plan.host)){clear();return}
   checkpoint(state);
   if(originalBlock){source.classList.remove('bcpe-node');originalBlock.remove()}
   if(plan.reference)placeInsideSection(plan.host,plan.reference,source,plan.before);
   else plan.host.append(source);
   select(state,plan.host.closest('.bcpe-block'));
  }else{
   if(!plan.target||!plan.target.isConnected){clear();return}
   checkpoint(state);
   const box=originalBlock||block(source);
   plan.target[plan.before?'before':'after'](box);
   select(state,box);
  }
  clear();refreshDragHandles(state);historyPush(state);queueDraft(state);
  notify('Bloco reposicionado no rascunho. Publique para aplicar aos alunos.');
 });
 area.addEventListener('dragend',clear);
}
function add(state,node,after){
 const box=block(node),reference=after||state.selected;
 if(reference&&reference.parentElement===state.workspace)reference.insertAdjacentElement('afterend',box);
 else state.workspace.appendChild(box);
 select(state,box);queueDraft(state);
 refreshDragHandles(state);
 const field=box.querySelector('[data-bcpe-edit]');if(field)placeCaret(field,false);
 return box;
}
// Insere logo após o texto clicado, mesmo quando o assunto é um bloco composto.
function placeInsideSection(host,reference,node,before){
 if(!host||!reference||!host.contains(reference))return false;
 let direct=reference;
 while(direct&&direct.parentElement!==host)direct=direct.parentElement;
 if(!direct)return false;
 if(direct!==reference&&direct.matches('.bc-apostila-prose')){
  let paragraph=reference;
  while(paragraph&&paragraph.parentElement!==direct)paragraph=paragraph.parentElement;
  if(paragraph){
   // Se o cursor estiver entre parágrafos de uma caixa, divide a caixa
   // sem reescrever a teoria aprovada pelo professor.
   const start=before?paragraph:paragraph.nextSibling;
   const tail=direct.cloneNode(false);
   for(let item=start;item;){
    const next=item.nextSibling;tail.append(item);item=next;
   }
   direct.after(node);
   if(tail.childNodes.length)node.after(tail);
   if(!direct.childNodes.length)direct.remove();
   return true;
  }
 }
 direct[before?'before':'after'](node);
 return true;
}
function insertionField(state){
 // O foco do select no menu não deve resgatar um Range antigo, do início do documento.
 // Preferir o campo indicado no clique/seleção mais recente do administrador.
 const saved=state.insertionField;
 if(saved&&saved.isConnected&&state.workspace.contains(saved))return saved;
 const field=state.currentField;
 if(field&&field.isConnected&&state.workspace.contains(field))return field;
 const range=liveRange(state);
 const candidate=range&&fieldOf(state,range.startContainer);
 return candidate&&candidate.isConnected?candidate:null;
}
function addAtSelectedPoint(state,node){
 const field=insertionField(state);
 const host=field&&field.closest('.bcpe-node');
 if(host&&host!==field&&host.closest('.bcpe-block')&&host.matches('section,article,div')&&!host.matches('[data-bc-editor-preserve]')){
  if(placeInsideSection(host,field,node,false)){
   markFields(node);refreshDragHandles(state);
   select(state,host.closest('.bcpe-block'));queueDraft(state);
   const focus=node.querySelector('[data-bcpe-edit]:not(h4)')||node.querySelector('[data-bcpe-edit]')||(node.matches('[data-bcpe-edit]')?node:null);
   if(focus){state.currentField=focus;placeCaret(focus,false)}
   return node;
  }
 }
 const selected=field&&field.closest('.bcpe-block');
 return add(state,node,selected&&selected.parentElement===state.workspace?selected:undefined);
}
function richNode(kind){
 const node=document.createElement(kind);node.textContent=kind.startsWith('h')?'Novo título':'Escreva seu texto aqui.';return node;
}
function cardNode(kind){
 const labels={atencao:'ATENÇÃO',decore:'DECORE',pegadinha:'PEGADINHA',exemplo:'EXEMPLO',resumo:'RESUMO'};
 const outer=document.createElement('aside');
 outer.className='bcpe-educational bcpe-kind-'+kind;
 const title=document.createElement('h4');title.textContent=labels[kind]||'ATENÇÃO';
 const text=document.createElement('p');text.textContent='Clique para editar o conteúdo deste card.';
 outer.append(title,text);return outer;
}
function tableNode(){
 const wrap=document.createElement('div');wrap.className='bc-editor-table-wrap';
 const table=document.createElement('table');table.className='bc-editor-table';
 const body=document.createElement('tbody');
 for(let r=0;r<3;r++){const tr=document.createElement('tr');for(let c=0;c<2;c++){const td=document.createElement(r===0?'th':'td');td.textContent=r===0?'Cabeçalho '+(c+1):'Conteúdo';tr.appendChild(td)}body.appendChild(tr)}
 table.appendChild(body);wrap.appendChild(table);return wrap;
}
function fieldFromRange(state,range){
 if(!range||!range.startContainer||!range.endContainer)return null;
 const root=range.commonAncestorContainer.nodeType===1?range.commonAncestorContainer:range.commonAncestorContainer.parentElement;
 const field=root&&root.closest('[data-bcpe-edit]');
 if(!field||!field.isConnected||!state.workspace.contains(field))return null;
 if(!field.contains(range.startContainer)||!field.contains(range.endContainer))return null;
 return field;
}
function getSelectionRange(state){
 const selection=window.getSelection();if(!selection||!selection.rangeCount||selection.isCollapsed)return null;
 const range=selection.getRangeAt(0);
 return fieldFromRange(state,range)?range:null;
}
function rememberSelection(state){
 const range=liveRange(state);
 if(!range||range.collapsed)return;
 state.savedRange=range.cloneRange();
 const field=fieldFromRange(state,range);if(field)state.currentField=field;
 updateContext(state);
}
// Seleção atual do documento ou a última guardada (menus roubam o foco).
function activeRange(state){
 const live=liveRange(state);if(live&&!live.collapsed)return live;
 const saved=state.savedRange;
 if(saved&&!saved.collapsed&&saved.startContainer.isConnected&&state.workspace.contains(saved.startContainer))return saved.cloneRange();
 return null;
}
function reselect(state,first,last){
 if(!first||!last)return;
 const all=document.createRange();all.setStart(first.startContainer,first.startOffset);all.setEnd(last.endContainer,last.endOffset);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(all);state.savedRange=all.cloneRange();
}
function currentEditable(state){
 const field=state.currentField;
 if(field&&field.isConnected&&state.workspace.contains(field)&&field.hasAttribute('data-bcpe-edit'))return field;
 const selected=state.selected&&state.selected.querySelector(':scope > .bcpe-node');
 return selected&&selected.matches('[data-bcpe-edit]')?selected:null;
}
function fieldLabel(field){
 if(!field)return 'Clique em um parágrafo para editar';
 const names={p:'Parágrafo',h1:'Título 1',h2:'Título 2',h3:'Título 3',h4:'Título 4',li:'Item de lista',td:'Célula da tabela',th:'Cabeçalho da tabela',figcaption:'Legenda',blockquote:'Citação'};
 return 'Editando: '+(names[field.tagName.toLowerCase()]||'Trecho de texto');
}
function updateContext(state){
 const field=currentEditable(state);
 if(state.typeSelect)state.typeSelect.value=field&&/^(P|H1|H2|H3|BLOCKQUOTE)$/.test(field.tagName)?field.tagName.toLowerCase():'';
 if(state.context)state.context.textContent=fieldLabel(field);
 if(state.workspace){
  state.workspace.querySelectorAll('.bcpe-field-selected').forEach(x=>x.classList.remove('bcpe-field-selected'));
  if(field)field.classList.add('bcpe-field-selected');
 }
 updateFormatButtons(state);
}
function styleSelected(state,tag,styles){
 const wide=activeRange(state);
 if(isMulti(state,wide)){
  const parts=partsOf(state,wide).filter(x=>!x.range.collapsed&&x.range.toString().trim());
  if(!parts.length)return notify('Selecione o texto que deseja formatar.');
  const results=parts.map(function(x){
   const el=document.createElement(tag);Object.entries(styles||{}).forEach(([k,v])=>el.style[k]=v);
   el.appendChild(x.range.extractContents());x.range.insertNode(el);
   const r=document.createRange();r.selectNodeContents(el);return r;
  });
  reselect(state,results[0],results[results.length-1]);queueDraft(state);updateContext(state);return;
 }
 const live=getSelectionRange(state);
 const remembered=state.savedRange&&fieldFromRange(state,state.savedRange)?state.savedRange.cloneRange():null;
 const range=live||remembered;
 const field=range?fieldFromRange(state,range):currentEditable(state);
 if(!field)return notify('Clique no parágrafo desejado ou selecione um trecho antes de formatar.');
 if(!range){
  // Without a selection, Word-like behavior: format only the active paragraph.
  if(styles&&Object.keys(styles).length){
   Object.entries(styles).forEach(([k,v])=>field.style.setProperty(k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),v,'important'));
  }else{
   const el=document.createElement(tag);
   while(field.firstChild)el.appendChild(field.firstChild);
   field.appendChild(el);
  }
  queueDraft(state);updateContext(state);
  notify('Formato aplicado apenas ao parágrafo ativo.');
  return;
 }
 const el=document.createElement(tag);
 Object.entries(styles||{}).forEach(([k,v])=>el.style[k]=v);
 try{
  el.appendChild(range.extractContents());range.insertNode(el);
  const sel=window.getSelection();sel.removeAllRanges();
  const newRange=document.createRange();newRange.selectNodeContents(el);sel.addRange(newRange);
  state.savedRange=newRange.cloneRange();state.currentField=field;
  queueDraft(state);updateContext(state);
 }catch(_){notify('Não foi possível formatar esta seleção. Selecione um trecho menor.')}
}
const FORMAT_MATCH={strong:'strong,b',em:'em,i',u:'u',mark:'mark'};
function textNodesIn(range,field){
 const out=[],walker=document.createTreeWalker(field,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){
  if(!n.nodeValue||!range.intersectsNode(n))continue;
  const start=n===range.startContainer?range.startOffset:0,end=n===range.endContainer?range.endOffset:n.nodeValue.length;
  if(end>start&&n.nodeValue.slice(start,end).trim())out.push(n);
 }
 return out;
}
function formatActive(range,field,tag){
 const selector=FORMAT_MATCH[tag];if(!selector||!range||!field)return false;
 const within=n=>{const el=(n.nodeType===1?n:n.parentElement);const hit=el&&el.closest(selector);return !!(hit&&field.contains(hit))};
 if(range.collapsed)return within(range.startContainer);
 const nodes=textNodesIn(range,field);
 return nodes.length>0&&nodes.every(within);
}
// Sem seleção, como no Word, B/I/U/Destaque valem para a palavra onde está o cursor.
function wordRange(range,field){
 const node=range.startContainer;
 if(node.nodeType!==3||!field.contains(node))return null;
 const text=node.nodeValue,isWord=c=>/[\p{L}\p{N}_-]/u.test(c);
 let s=range.startOffset,e=range.startOffset;
 while(s>0&&isWord(text[s-1]))s--;
 while(e<text.length&&isWord(text[e]))e++;
 if(s===e)return null;
 const r=document.createRange();r.setStart(node,s);r.setEnd(node,e);return r;
}
function unwrap(el){el.replaceWith(...Array.from(el.childNodes))}
function removeFormat(range,field,selector){
 const startMark=document.createElement('span'),endMark=document.createElement('span');
 const endRange=range.cloneRange();endRange.collapse(false);endRange.insertNode(endMark);
 const startRange=range.cloneRange();startRange.collapse(true);startRange.insertNode(startMark);
 Array.from(field.querySelectorAll(selector)).forEach(function(el){
  if(!el.isConnected)return;
  const r=document.createRange();r.setStartBefore(startMark);r.setEndAfter(endMark);
  if(!r.intersectsNode(el))return;
  if(el.contains(startMark)){
   const before=document.createRange();before.setStart(el,0);before.setEndBefore(startMark);
   const part=before.extractContents();
   if(part.textContent){const copy=el.cloneNode(false);copy.appendChild(part);el.before(copy)}
  }
  if(el.contains(endMark)){
   const after=document.createRange();after.setStartAfter(endMark);after.setEnd(el,el.childNodes.length);
   const part=after.extractContents();
   if(part.textContent){const copy=el.cloneNode(false);copy.appendChild(part);el.after(copy)}
  }
  unwrap(el);
 });
 const result=document.createRange();result.setStartAfter(startMark);result.setEndBefore(endMark);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(result);
 const saved=result.cloneRange();
 startMark.remove();endMark.remove();field.normalize();
 return saved;
}
function wrapRange(range,tag,selector){
 const el=document.createElement(tag),part=range.extractContents();
 part.querySelectorAll(selector).forEach(unwrap);
 el.appendChild(part);range.insertNode(el);
 const next=document.createRange();next.selectNodeContents(el);return next;
}
function toggleInline(state,tag){
 const wide=activeRange(state);
 if(isMulti(state,wide)){
  const selector=FORMAT_MATCH[tag];
  const parts=partsOf(state,wide).filter(x=>!x.range.collapsed&&x.range.toString().trim());
  if(!parts.length)return notify('Selecione o texto que deseja formatar.');
  checkpoint(state);
  const active=parts.every(x=>formatActive(x.range,x.field,tag));
  const results=parts.map(x=>active?removeFormat(x.range,x.field,selector):wrapRange(x.range,tag,selector));
  reselect(state,results[0],results[results.length-1]);queueDraft(state);updateContext(state);return;
 }
 const live=getSelectionRange(state)||collapsedRange(state);
 const remembered=state.savedRange&&fieldFromRange(state,state.savedRange)?state.savedRange.cloneRange():null;
 let range=live||remembered;
 const field=range?fieldFromRange(state,range):null;
 if(!field)return notify('Clique no texto ou selecione o trecho que deseja formatar.');
 checkpoint(state);
 if(range.collapsed){
  const word=wordRange(range,field);
  if(!word)return notify('Selecione o trecho que deseja formatar.');
  range=word;
 }
 const selector=FORMAT_MATCH[tag];
 let next;
 try{
  if(formatActive(range,field,tag)){
   next=removeFormat(range,field,selector);
  }else{
   next=wrapRange(range,tag,selector);
   const sel=window.getSelection();sel.removeAllRanges();sel.addRange(next);
  }
 }catch(_){return notify('Não foi possível formatar esta seleção. Selecione um trecho menor.')}
 state.savedRange=next?next.cloneRange():null;state.currentField=field;
 queueDraft(state);updateContext(state);
}
function collapsedRange(state){
 const sel=window.getSelection();if(!sel||!sel.rangeCount)return null;
 const range=sel.getRangeAt(0);
 return range.collapsed&&fieldFromRange(state,range)?range:null;
}
function updateFormatButtons(state){
 if(!state.dialog||!state.workspace)return;
 const range=liveRange(state);
 const field=range?fieldFromRange(state,range):null;
 const parts=isMulti(state,range)?partsOf(state,range).filter(x=>!x.range.collapsed&&x.range.toString().trim()):null;
 state.dialog.querySelectorAll('.bcpe-toolbar [data-format]').forEach(function(b){
  const on=parts?parts.length>0&&parts.every(x=>formatActive(x.range,x.field,b.dataset.format)):!!field&&formatActive(range,field,b.dataset.format);
  b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',on?'true':'false');
 });
}
function nearestEditable(state){
 const sel=window.getSelection();
 if(sel&&sel.rangeCount){
  const range=sel.getRangeAt(0),field=fieldFromRange(state,range);
  if(field)return field;
 }
 return currentEditable(state);
}
function selectedNode(state){return state.selected&&state.selected.querySelector(':scope > .bcpe-node')}
// Parágrafos atingidos: todos os da seleção ou o parágrafo do cursor.
function targetFields(state){
 const wide=activeRange(state);
 if(isMulti(state,wide)){const list=partsOf(state,wide).map(x=>x.field);if(list.length)return list}
 const field=nearestEditable(state);return field?[field]:[];
}
function changeType(state,tag){
 const list=targetFields(state).filter(f=>/^(P|H1|H2|H3|H4|BLOCKQUOTE)$/.test(f.tagName));
 if(!list.length){
  if(state.typeSelect)state.typeSelect.value='';
  return notify('Clique dentro de um parágrafo ou título para alterar o estilo.');
 }
 if(list.length>1){
  const converted=list.map(f=>f.tagName.toLowerCase()===tag?f:convertField(f,tag));
  const first=converted[0],last=converted[converted.length-1];
  const a=document.createRange();a.selectNodeContents(first);const b=document.createRange();b.selectNodeContents(last);
  reselect(state,a,b);state.currentField=first;select(state,first.closest('.bcpe-block'));queueDraft(state);updateContext(state);return;
 }
 const old=list[0];
 if(old.tagName.toLowerCase()===tag)return;
 const newNode=convertField(old,tag);
 state.currentField=newNode;state.savedRange=null;
 select(state,newNode.closest('.bcpe-block'));placeCaret(newNode,true);updateContext(state);queueDraft(state);
}
function convertField(old,tag){
 const wasTopLevel=old.classList.contains('bcpe-node');
 const newNode=document.createElement(tag);newNode.innerHTML=old.innerHTML;
 Array.from(old.attributes).forEach(a=>{if(!['contenteditable','data-bcpe-edit','class'].includes(a.name))newNode.setAttribute(a.name,a.value)});
 // Remove the legacy monospace font when converting a code-like paragraph to a heading.
 if(tag!=='p'){newNode.style.removeProperty('font-family');newNode.style.removeProperty('font-size')}
 newNode.className=old.className;
 if(wasTopLevel)newNode.classList.add('bcpe-node');
 old.replaceWith(newNode);
 newNode.setAttribute('contenteditable','true');newNode.setAttribute('data-bcpe-edit','true');
 if(wasTopLevel)markFields(newNode);
 return newNode;
}
function applyParagraphStyle(state,name,value){
 const list=targetFields(state);
 if(!list.length)return notify('Clique no parágrafo desejado para ajustar o alinhamento ou espaçamento.');
 list.forEach(function(field){
  if(name==='textAlign')field.style.textAlign=value;
  if(name==='lineHeight')field.style.lineHeight=value;
 });
 if(list.length===1)state.currentField=list[0];
 queueDraft(state);updateContext(state);
}
function clearParagraphFormatting(state){
 const list=targetFields(state);
 if(!list.length)return notify('Selecione primeiro o parágrafo que deseja normalizar.');
 list.forEach(function(field){
  const nodes=Array.from(field.querySelectorAll('span,font,code'));
  nodes.reverse().forEach(n=>n.replaceWith(...Array.from(n.childNodes)));
  field.removeAttribute('style');
  field.querySelectorAll('[style]').forEach(n=>n.removeAttribute('style'));
  field.normalize();
 });
 if(list.length===1){state.currentField=list[0];state.savedRange=null}
 queueDraft(state);updateContext(state);
 notify(list.length>1?'Formatação de fonte normalizada nos '+list.length+' trechos selecionados.':'Formatação de fonte normalizada neste parágrafo, sem alterar outros blocos.');
}
function safeInlinePaste(state,event){
 let range=liveRange(state);if(!range)return;
 let field=fieldOf(state,range.startContainer);
 const clipboard=event.clipboardData;if(!clipboard)return;
 const html=clipboard.getData('text/html'),plain=clipboard.getData('text/plain');
 const fragments=html?htmlToNodes(html):textToNodes(plain);
 if(!fragments.length)return;
 event.preventDefault();
 checkpoint(state);
 if(isMulti(state,range)){const at=deleteAcross(state,range);if(!at)return;field=at.field;range=at.range}
 if(!field)return notify('Clique dentro de um parágrafo antes de colar.');
 if(fragments.length===1&&fragments[0].tagName==='P'&&!/\n/.test(plain)){
  if(range&&field.contains(range.commonAncestorContainer)){
    range.deleteContents();
    const frag=document.createDocumentFragment();
    Array.from(fragments[0].childNodes).forEach(n=>frag.appendChild(n.cloneNode(true)));
    range.insertNode(frag);queueDraft(state);return;
  }
 }
 const current=field.closest('.bcpe-block');let after=current;
 fragments.forEach(n=>{after=add(state,n,after)});
 notify(fragments.length+' bloco(s) inserido(s), sem misturar os títulos.');
}
function inlineMd(text){
 const frag=document.createDocumentFragment(), pattern=/(\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
 let i=0,m;while((m=pattern.exec(text))!==null){
  if(m.index>i)frag.append(document.createTextNode(text.slice(i,m.index)));
  const tag=document.createElement(m[2]?'strong':'em');tag.textContent=m[2]||m[3];frag.append(tag);i=pattern.lastIndex;
 }
 if(i<text.length)frag.append(document.createTextNode(text.slice(i)));
 return frag;
}
function textToNodes(text){
 const lines=String(text||'').replace(/\r\n?/g,'\n').split('\n'),out=[];let list=null;
 lines.forEach(function(raw){
  const line=raw.trim();
  if(!line){list=null;return}
  const heading=line.match(/^(#{1,4})\s+(.+)$/);
  const bullet=line.match(/^[-*•]\s+(.+)$/);
  const numbered=line.match(/^\d+[.)]\s+(.+)$/);
  if(heading){const n=document.createElement('h'+Math.min(4,heading[1].length));n.append(inlineMd(heading[2]));out.push(n);list=null}
  else if(bullet||numbered){
   const tag=bullet?'ul':'ol';if(!list||list.tagName.toLowerCase()!==tag){list=document.createElement(tag);out.push(list)}
   const li=document.createElement('li');li.append(inlineMd((bullet||numbered)[1]));list.appendChild(li);
  }else{const n=document.createElement('p');n.append(inlineMd(line));out.push(n);list=null}
 });
 return out;
}
function htmlToNodes(html){
 const tpl=document.createElement('template');tpl.innerHTML=html;clean(tpl.content);
 const allowed=new Set(['p','h1','h2','h3','h4','ul','ol','blockquote','table','pre']);
 const found=[];
 const roots=Array.from(tpl.content.children);
 roots.forEach(function(n){
  if(allowed.has(n.tagName.toLowerCase()))found.push(n.cloneNode(true));
  else{
   const descendants=Array.from(n.querySelectorAll('p,h1,h2,h3,h4,ul,ol,blockquote,table,pre'));
   const top=descendants.filter(x=>!x.parentElement.closest('p,h1,h2,h3,h4,ul,ol,blockquote,table,pre'));
   top.forEach(x=>found.push(x.cloneNode(true)));
  }
 });
 if(!found.length)return textToNodes(tpl.content.textContent||'');
 // Descarta classes e estilos colados do Word para manter o design da Central.
 found.forEach(function(root){
  [root,...root.querySelectorAll('*')].forEach(function(n){
   if(n.nodeType!==1)return;
   for(const a of Array.from(n.attributes)){
    if(!['href','colspan','rowspan'].includes(a.name))n.removeAttribute(a.name);
   }
   if(n.tagName==='IMG')n.remove();
  });
 });
 return found.slice(0,200);
}
function showPasteDialog(state){
 const backdrop=document.createElement('div');backdrop.className='bcpe-paste-dialog';
 const panel=document.createElement('div');panel.className='bcpe-paste-panel';
 const title=document.createElement('h3');title.textContent='Importar capítulo';
 const hint=document.createElement('p');hint.textContent='Cole aqui o texto do Word ou Markdown. Títulos, listas e parágrafos serão transformados em blocos independentes.';
 const area=document.createElement('textarea');area.rows=13;area.placeholder='## 1. Conceito e finalidade\n\nTexto do capítulo...';
 const actions=document.createElement('div');actions.className='bcpe-paste-actions';
 const cancel=document.createElement('button');cancel.textContent='Cancelar';cancel.type='button';
 const confirm=document.createElement('button');confirm.textContent='Inserir conteúdo';confirm.type='button';confirm.className='bcpe-primary';
 cancel.onclick=function(){backdrop.remove()};
 confirm.onclick=function(){
  if(!area.value.trim())return notify('Cole o texto do capítulo primeiro.');
  const nodes=textToNodes(area.value);
  if(nodes.length>300)return notify('Este capítulo é muito grande para uma importação. Divida-o em partes.');
  let after=state.selected;nodes.forEach(function(n){after=add(state,n,after)});
  backdrop.remove();notify(nodes.length+' blocos importados.');
 };
 actions.append(cancel,confirm);panel.append(title,hint,area,actions);backdrop.appendChild(panel);
 backdrop.addEventListener('click',function(e){if(e.target===backdrop)backdrop.remove()});
 state.dialog.appendChild(backdrop);area.focus();
}
async function showVersions(state){
 try{
  const result=await api('/api/content-editor?action=history&id='+encodeURIComponent(state.id));
  const list=(result.versions||[]).slice(0,25);
  if(!list.length)return notify('Este módulo ainda não possui versões publicadas.');
  showVersionsPanel(state,list);
 }catch(err){notify(err.message||'Não foi possível consultar o histórico.')}
}
async function uploadImage(state,file){
 if(!isAdmin)return notify('Somente o administrador pode incluir ou alterar imagens.');
 if(!file||!/^image\/(jpeg|png|webp)$/i.test(file.type)||file.size>15*1024*1024)return notify('Use uma imagem JPG, PNG ou WebP de até 15 MB.');
 const url=URL.createObjectURL(file);
 try{
  const img=new Image();await new Promise(function(resolve,reject){img.onload=resolve;img.onerror=reject;img.src=url});
  const ratio=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));
  const canvas=document.createElement('canvas');canvas.width=Math.round(img.naturalWidth*ratio);canvas.height=Math.round(img.naturalHeight*ratio);
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  const dataUrl=canvas.toDataURL('image/webp',.78);
  const result=await api('/api/content-editor?action=image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contentId:state.id,dataUrl})});
  const target=state.replaceTarget;state.replaceTarget=null;
  if(target&&target.isConnected&&target.querySelector('img')){
   checkpoint(state);target.querySelector('img').src=result.url;queueDraft(state);
   return notify('Imagem substituída no rascunho.');
  }
  const figure=document.createElement('figure');figure.className='bc-editor-image bc-editor-image-full';
  const picture=document.createElement('img');picture.src=result.url;picture.alt='Ilustração do módulo';picture.loading='lazy';
  const caption=document.createElement('figcaption');caption.textContent='Legenda da imagem';
  checkpoint(state);figure.append(picture,caption);add(state,figure);notify('Imagem adicionada ao rascunho.');
 }catch(err){notify(err.message||'Falha ao carregar imagem.')}finally{URL.revokeObjectURL(url)}
}
function caretAt(field,range,edge){
 const probe=document.createRange();probe.selectNodeContents(field);
 if(edge==='start')probe.setEnd(range.startContainer,range.startOffset);
 else probe.setStart(range.endContainer,range.endOffset);
 return !probe.toString().length&&!probe.cloneContents().querySelector('img,svg,br:not(:last-child)');
}
function fillEmpty(el){if(!el.textContent&&!el.querySelector('img,svg,br'))el.appendChild(document.createElement('br'))}
function makeField(el){el.setAttribute('contenteditable','true');el.setAttribute('data-bcpe-edit','true');return el}
function insertBreak(range){
 range.deleteContents();
 const br=document.createElement('br');range.insertNode(br);
 // O navegador só mostra a linha nova se houver algo depois do último <br>.
 if(!br.nextSibling||(br.nextSibling.nodeType===3&&!br.nextSibling.nodeValue&&!br.nextSibling.nextSibling))br.after(document.createElement('br'));
 const after=document.createRange();after.setStartAfter(br);after.collapse(true);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(after);
}
function splitAtCaret(field,range){
 range.deleteContents();
 const rest=document.createRange();rest.setStart(range.startContainer,range.startOffset);rest.setEnd(field,field.childNodes.length);
 return rest.extractContents();
}
// Enter cria um parágrafo/item novo, como no Word; Shift+Enter quebra a linha.
function pressEnter(state,field,range){
 const tag=field.tagName;
 const topLevel=field.classList.contains('bcpe-node');
 if(tag==='LI'){
  const list=field.parentElement;
  if(!field.textContent.trim()&&!field.querySelector('img,svg')){
   // Item vazio: sai da lista e continua com um parágrafo normal.
   field.remove();
   const box=list.closest('.bcpe-block');
   const p=makeField(document.createElement('p'));fillEmpty(p);
   if(list.classList.contains('bcpe-node')){
    add(state,p,box);
    if(!list.querySelector('li'))box.remove();
    state.currentField=p;placeCaret(p,false);
   }else{list.after(p);placeCaret(p,false);if(!list.querySelector('li'))list.remove()}
   queueDraft(state);return;
  }
  const rest=splitAtCaret(field,range);
  const li=makeField(document.createElement('li'));li.appendChild(rest);
  field.after(li);fillEmpty(field);fillEmpty(li);
  state.currentField=li;placeCaret(li,false);queueDraft(state);return;
 }
 if(topLevel&&/^(P|H1|H2|H3|H4|H5|H6|BLOCKQUOTE|PRE)$/.test(tag)){
  const atEnd=caretAt(field,range,'end'),atStart=caretAt(field,range,'start');
  const rest=splitAtCaret(field,range);
  const nextTag=(/^H/.test(tag)&&atEnd&&!atStart)?'p':tag.toLowerCase();
  const node=document.createElement(nextTag);
  if(nextTag===tag.toLowerCase()&&field.getAttribute('style'))node.setAttribute('style',field.getAttribute('style'));
  node.appendChild(rest);fillEmpty(field);fillEmpty(node);
  const box=add(state,node,field.closest('.bcpe-block'));
  const created=box.querySelector(':scope > .bcpe-node');
  state.currentField=created;placeCaret(created,false);updateContext(state);return;
 }
 if(tag==='P'&&field.parentElement&&!field.closest('figure')){
  // Parágrafo dentro de card: novo parágrafo no mesmo card.
  const rest=splitAtCaret(field,range);
  const p=makeField(document.createElement('p'));p.appendChild(rest);
  field.after(p);fillEmpty(field);fillEmpty(p);
  state.currentField=p;placeCaret(p,false);queueDraft(state);return;
 }
 insertBreak(range);queueDraft(state);
}
function textField(node){return node&&/^(P|H1|H2|H3|H4|H5|H6|BLOCKQUOTE|PRE)$/.test(node.tagName)&&node.hasAttribute('data-bcpe-edit')}
function mergeInto(target,source){
 if(target.lastChild&&target.lastChild.nodeName==='BR'&&target.childNodes.length===1)target.lastChild.remove();
 const mark=document.createRange();mark.selectNodeContents(target);mark.collapse(false);
 const point=document.createElement('span');mark.insertNode(point);
 while(source.firstChild){const n=source.firstChild;if(n.nodeName==='BR'&&source.childNodes.length===1){n.remove();break}target.appendChild(n)}
 const caret=document.createRange();caret.setStartBefore(point);caret.collapse(true);point.remove();
 focusHost(target);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(caret);
}
// Backspace no início junta com o bloco de cima, como no Word.
function pressBackspace(state,field,range,e){
 if(field.tagName==='LI'){
  const prev=field.previousElementSibling;
  if(prev&&prev.tagName==='LI'){e.preventDefault();checkpoint(state);mergeInto(prev,field);field.remove();state.currentField=prev;queueDraft(state);return}
  const list=field.parentElement;
  if(!list.classList.contains('bcpe-node'))return;
  // Primeiro item: tira o marcador e vira parágrafo.
  e.preventDefault();checkpoint(state);
  const p=document.createElement('p');while(field.firstChild)p.appendChild(field.firstChild);fillEmpty(p);
  field.remove();
  const box=list.closest('.bcpe-block'),added=block(p);
  box.before(added);select(state,added);
  if(!list.querySelector('li'))box.remove();
  const created=added.querySelector(':scope > .bcpe-node');state.currentField=created;placeCaret(created,false);queueDraft(state);return;
 }
 if(!field.classList.contains('bcpe-node')||!textField(field))return;
 const box=field.closest('.bcpe-block'),prevBox=box.previousElementSibling;
 const prev=prevBox&&prevBox.classList.contains('bcpe-block')?prevBox.querySelector(':scope > .bcpe-node'):null;
 if(!prev)return;
 let target=null;
 if(textField(prev))target=prev;
 else if(/^(UL|OL)$/.test(prev.tagName)&&prev.lastElementChild&&prev.lastElementChild.hasAttribute('data-bcpe-edit'))target=prev.lastElementChild;
 e.preventDefault();checkpoint(state);
 if(target){mergeInto(target,field);box.remove();state.currentField=target;select(state,target.closest('.bcpe-block'));queueDraft(state);return}
 if(!field.textContent.trim()){
  box.remove();const fallback=prevBox.querySelector('[data-bcpe-edit]');
  select(state,prevBox);if(fallback){state.currentField=fallback;placeCaret(fallback,true)}queueDraft(state);
  return;
 }
 select(state,prevBox);notify('O bloco de cima é especial (imagem, tabela ou card) e não pode ser unido a este parágrafo.');
}
// Apaga uma seleção que atravessa vários parágrafos/blocos, como no Word:
// o começo e o fim viram um parágrafo só e os blocos do meio somem.
function deleteAcross(state,range){
 const parts=partsOf(state,range);
 if(!parts.length)return null;
 const first=parts[0],last=parts[parts.length-1];
 const firstBox=first.field.closest('.bcpe-block');
 let kept=0;
 blocks(state).forEach(function(box){
  if(box===firstBox)return;
  const whole=document.createRange();whole.selectNode(box);
  if(range.compareBoundaryPoints(Range.START_TO_START,whole)>0||range.compareBoundaryPoints(Range.END_TO_END,whole)<0)return;
  // Componentes protegidos e imagens (para quem não é administrador) nunca são apagados por seleção.
  if(box.querySelector('[data-bc-editor-preserve]')||(!isAdmin&&box.querySelector('img,picture,svg'))){kept++;return}
  box.remove();
 });
 first.range.deleteContents();
 const mark=document.createElement('span');
 const caret=first.range.cloneRange();caret.collapse(true);caret.insertNode(mark);
 parts.slice(1,-1).forEach(function(x){
  if(!x.field.isConnected)return;
  if(x.field.tagName==='LI'){x.field.remove();return}
  if(x.field.classList.contains('bcpe-node')){x.field.closest('.bcpe-block').remove();return}
  x.field.replaceChildren();fillEmpty(x.field);
 });
 if(last!==first&&last.field.isConnected){
  last.range.deleteContents();
  const joinable=f=>f.tagName==='LI'||(textField(f)&&(f.classList.contains('bcpe-node')||f===first.field));
  if(joinable(first.field)&&(last.field.tagName==='LI'||(textField(last.field)&&last.field.classList.contains('bcpe-node')))){
   if(first.field.lastChild&&first.field.lastChild.nodeName==='BR')first.field.lastChild.remove();
   while(last.field.firstChild){const n=last.field.firstChild;if(n.nodeName==='BR'&&last.field.childNodes.length===1){n.remove();break}first.field.appendChild(n)}
   if(last.field.tagName==='LI')last.field.remove();else last.field.closest('.bcpe-block').remove();
  }else fillEmpty(last.field);
 }
 state.workspace.querySelectorAll('ul.bcpe-node,ol.bcpe-node').forEach(function(list){if(!list.querySelector('li'))list.closest('.bcpe-block').remove()});
 const at=document.createRange();at.setStartBefore(mark);at.collapse(true);mark.remove();
 if(!first.field.textContent&&!first.field.querySelector('img,svg,br'))first.field.appendChild(document.createElement('br'));
 focusHost(first.field);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(at);
 state.currentField=first.field;state.savedRange=null;
 const box=first.field.closest('.bcpe-block');if(box)select(state,box);
 if(kept)notify(kept+' bloco(s) protegido(s) ou com imagem foram mantidos.');
 return {field:first.field,range:at};
}
function insertText(range,text){
 const node=document.createTextNode(text);range.insertNode(node);
 const after=document.createRange();after.setStartAfter(node);after.collapse(true);
 const sel=window.getSelection();sel.removeAllRanges();sel.addRange(after);
}
// Cursor fora de um campo (entre blocos): leva para o texto mais próximo.
function snapCaret(state,range){
 const node=range.startContainer.nodeType===1?range.startContainer:range.startContainer.parentElement;
 const box=node&&node.closest('.bcpe-block');
 const target=(box&&box.querySelector('[data-bcpe-edit]'))||fields(state)[0];
 if(target){placeCaret(target,true);state.currentField=target;updateContext(state)}
}
// Delete no fim junta o parágrafo de baixo, como no Word.
function pressDelete(state,field,e){
 const list=fields(state),next=list[list.indexOf(field)+1];if(!next)return;
 const sameList=field.tagName==='LI'&&next.tagName==='LI'&&next.parentElement===field.parentElement;
 const topText=f=>textField(f)&&f.classList.contains('bcpe-node');
 if(!sameList&&!((topText(field)||field.tagName==='LI')&&topText(next)))return;
 e.preventDefault();checkpoint(state);
 mergeInto(field,next);
 if(next.tagName==='LI')next.remove();else next.closest('.bcpe-block').remove();
 state.currentField=field;queueDraft(state);
}
function editingKeys(state,e){
 const range=liveRange(state);if(!range)return;
 const field=fieldOf(state,range.startContainer);
 const printable=e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey;
 if(!field||!field.contains(range.endContainer)){
  if(e.isComposing)return;
  if(!printable&&!['Enter','Backspace','Delete'].includes(e.key))return;
  e.preventDefault();
  if(range.collapsed)return snapCaret(state,range);
  checkpoint(state);
  const at=deleteAcross(state,range);
  if(at){
   if(printable)insertText(at.range,e.key);
   else if(e.key==='Enter'){if(e.shiftKey)insertBreak(at.range);else pressEnter(state,at.field,at.range)}
  }
  queueDraft(state);updateContext(state);return;
 }
 if(e.key==='Delete'&&range.collapsed&&caretAt(field,range,'end')){pressDelete(state,field,e);return}
 if(e.key==='Enter'&&!e.isComposing){
  e.preventDefault();checkpoint(state);
  if(e.shiftKey){insertBreak(range);queueDraft(state);return}
  pressEnter(state,field,range);return;
 }
 if(e.key==='Backspace'&&range.collapsed&&caretAt(field,range,'start')){pressBackspace(state,field,range,e);return}
 // Setas passam de um parágrafo para o outro sem precisar clicar.
 if(e.shiftKey||e.ctrlKey||e.metaKey||e.altKey||!range.collapsed)return;
 const list=fields(state),index=list.indexOf(field);
 const back=e.key==='ArrowLeft'||e.key==='ArrowUp',fwd=e.key==='ArrowRight'||e.key==='ArrowDown';
 if(!back&&!fwd)return;
 let edge=back?caretAt(field,range,'start'):caretAt(field,range,'end');
 if(!edge&&(e.key==='ArrowUp'||e.key==='ArrowDown')){
  const caret=range.getClientRects?range.getClientRects()[0]:null,box=field.getBoundingClientRect();
  const line=parseFloat(getComputedStyle(field).lineHeight)||20;
  if(caret&&box.height)edge=e.key==='ArrowUp'?caret.top-box.top<line*.8:box.bottom-caret.bottom<line*.8;
 }
 if(!edge)return;
 const target=list[index+(back?-1:1)];if(!target)return;
 e.preventDefault();placeCaret(target,!!back);state.currentField=target;select(state,target.closest('.bcpe-block'));
}
function spellMap(state){
 let text='';const map=[];
 fields(state).forEach(function(field){
  const walker=document.createTreeWalker(field,NodeFilter.SHOW_TEXT);let n;
  while((n=walker.nextNode())){
   if(!n.nodeValue||!n.nodeValue.trim())continue;
   if(text&&!/\s$/.test(text))text+=' ';
   const start=text.length;text+=n.nodeValue;map.push({node:n,start,end:text.length});
  }
 });
 return {text,map};
}
async function spellCheck(state,button){
 const data=spellMap(state);if(!data.text.trim())return notify('Não há texto para revisar.');
 const old=button.textContent;button.disabled=true;button.textContent='Revisando…';
 try{
  const result=await api('/api/spellcheck',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:data.text,language:'pt-BR'})});
  const fixes=(result.matches||[]).filter(m=>m.replacements&&m.replacements[0]&&m.length>0);
  if(!fixes.length)return notify((result.matches||[]).length?(result.matches.length+' ponto(s) para conferir, sem sugestão automática.'):'Nenhum erro encontrado.');
  const sample=fixes.slice(0,8).map(m=>'• '+data.text.substr(m.offset,m.length)+' → '+m.replacements[0].value).join('\n');
  if(!window.confirm(fixes.length+' sugestão(ões) de correção:\n'+sample+(fixes.length>8?'\n…':'')+'\n\nAplicar todas?'))return;
  checkpoint(state);let applied=0;
  fixes.sort((a,b)=>b.offset-a.offset).forEach(function(m){
   const s=Number(m.offset)||0,e=s+Number(m.length||0);
   const item=data.map.find(x=>s>=x.start&&e<=x.end&&x.node.isConnected);
   if(!item)return;
   const v=item.node.nodeValue;item.node.nodeValue=v.slice(0,s-item.start)+m.replacements[0].value+v.slice(e-item.start);applied++;
  });
  queueDraft(state);notify(applied+' correção(ões) aplicada(s). Confira antes de publicar.');
 }catch(err){notify(err.message||'Falha na revisão ortográfica.')}
 finally{button.disabled=false;button.textContent=old}
}
async function copyAll(state,button){
 const holder=document.createElement('div');holder.innerHTML=serialize(state);
 holder.querySelectorAll('[data-bc-editor-preserve]').forEach(n=>n.remove());
 const html=holder.innerHTML,text=holder.innerText||holder.textContent||'';
 let ok=false;
 try{
  if(navigator.clipboard&&window.ClipboardItem){await navigator.clipboard.write([new ClipboardItem({'text/html':new Blob([html],{type:'text/html'}),'text/plain':new Blob([text],{type:'text/plain'})})]);ok=true}
  else if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(text);ok=true}
 }catch(_){}
 notify(ok?'Todo o capítulo foi copiado.':'Não foi possível copiar. Selecione o texto e use Ctrl+C.');
 button.blur();
}
function tableCell(state,table){
 const field=state.currentField;
 return field&&field.isConnected&&table.contains(field)&&/^(TD|TH)$/.test(field.tagName)?field:null;
}
function tableAction(state,box,cmd){
 const table=box.querySelector('table');if(!table)return notify('Tabela não encontrada.');
 checkpoint(state);
 const cell=tableCell(state,table),row=cell?cell.parentElement:table.rows[table.rows.length-1];
 const col=cell?cell.cellIndex:(row?row.cells.length-1:0);
 // Tabelas antigas guardam o número de colunas numa variável de estilo.
 const columns=function(){if(table.style.getPropertyValue('--adm-table-columns'))table.style.setProperty('--adm-table-columns',String(table.rows[0]?table.rows[0].cells.length:1))};
 if(cmd==='table-row'){
  const model=row||table.rows[0],cols=model?model.cells.length:2;
  let section,index;
  if(row&&row.parentElement.tagName!=='THEAD'){section=row.parentElement;index=row.sectionRowIndex+1}
  else{section=table.tBodies[0]||table.createTBody();index=0}
  const tr=section.insertRow(index);
  for(let i=0;i<cols;i++){const c=makeField(tr.insertCell(-1));c.textContent='Nova célula'}
 }else if(cmd==='table-row-remove'){
  const bodyRows=Array.from(table.rows).filter(r=>r.parentElement.tagName!=='THEAD');
  if(bodyRows.length<=1||!row||row.parentElement.tagName==='THEAD')return notify('A tabela precisa manter ao menos uma linha de dados (clique numa célula da linha a excluir).');
  if(!window.confirm('Excluir esta linha da tabela?'))return;
  row.remove();state.currentField=null;
 }else if(cmd==='table-col'){
  Array.from(table.rows).forEach(function(r){
   const ref=r.cells[Math.min(col,r.cells.length-1)];
   const c=makeField(document.createElement(ref&&ref.tagName==='TH'?'th':'td'));
   if(c.tagName==='TH'&&r.parentElement.tagName==='THEAD')c.scope='col';
   c.textContent=r.parentElement.tagName==='THEAD'||(ref&&ref.tagName==='TH')?'Nova coluna':'Nova célula';
   if(ref)ref.after(c);else r.appendChild(c);
  });
  columns();
 }else if(cmd==='table-col-remove'){
  const width=table.rows[0]?table.rows[0].cells.length:0;
  if(width<=1)return notify('A tabela precisa manter ao menos uma coluna.');
  if(!window.confirm('Excluir esta coluna da tabela?'))return;
  Array.from(table.rows).forEach(r=>{const c=r.cells[Math.min(col,r.cells.length-1)];if(c)c.remove()});
  state.currentField=null;columns();
 }
 queueDraft(state);
}
function imageAction(state,box,cmd){
 const figure=box.querySelector(':scope > figure.bc-editor-image');if(!figure)return;
 if(cmd==='image-replace'){state.replaceTarget=figure;state.input.click();return}
 checkpoint(state);
 if(cmd==='image-alt'){
  const img=figure.querySelector('img');if(!img)return;
  const value=window.prompt('Descreva a imagem para quem usa leitor de tela:',img.alt||'');
  if(value!==null)img.alt=value.trim().slice(0,240);
 }else{
  figure.classList.remove('bc-editor-image-small','bc-editor-image-medium','bc-editor-image-full');
  figure.classList.add('bc-editor-image-'+cmd.slice(6));
 }
 queueDraft(state);
}
function selectionHolder(range){
 const holder=document.createElement('div');holder.appendChild(range.cloneContents());
 holder.querySelectorAll('.bcpe-block-head').forEach(n=>n.remove());
 holder.querySelectorAll('.bcpe-block').forEach(n=>n.replaceWith(...Array.from(n.childNodes)));
 holder.querySelectorAll('*').forEach(function(n){
  n.removeAttribute('data-bcpe-edit');
  n.classList.remove('bcpe-node','bcpe-field-selected');
  if(!n.classList.length)n.removeAttribute('class');
 });
 clean(holder);
 holder.querySelectorAll('[data-bc-editor-preserve]').forEach(n=>n.remove());
 return holder;
}
function plainText(holder){
 const leaves=Array.from(holder.querySelectorAll('p,h1,h2,h3,h4,h5,h6,li,blockquote,td,th,figcaption'))
  .filter(n=>!n.querySelector('p,h1,h2,h3,h4,h5,h6,li,blockquote,td,th,figcaption'));
 return leaves.length?leaves.map(n=>n.textContent.trim()).join('\n'):holder.textContent;
}
// Copiar/recortar vários blocos leva só o texto, sem as etiquetas e botões do editor.
function copySelection(state,e,cut){
 const range=liveRange(state);
 if(!range||range.collapsed||!isMulti(state,range)||!e.clipboardData)return;
 const holder=selectionHolder(range);
 e.preventDefault();
 e.clipboardData.setData('text/html',holder.innerHTML);
 e.clipboardData.setData('text/plain',plainText(holder));
 if(cut){checkpoint(state);deleteAcross(state,range);queueDraft(state)}
}
const WORD=/[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
function countWords(text){return (String(text||'').match(WORD)||[]).length}
function updateWords(state){
 if(!state.words)return;
 const total=countWords(fields(state).map(f=>f.textContent).join(' '));
 const range=liveRange(state);
 const chosen=range&&!range.collapsed?countWords(range.toString()):0;
 const fmt=n=>n.toLocaleString('pt-BR');
 state.words.textContent=chosen?fmt(chosen)+' de '+fmt(total)+' palavras':fmt(total)+(total===1?' palavra':' palavras');
}
let wordsFrame=0;
function scheduleWords(state){cancelAnimationFrame(wordsFrame);wordsFrame=requestAnimationFrame(function(){updateWords(state)})}
function fieldText(field){
 const map=[];let text='';
 const walker=document.createTreeWalker(field,NodeFilter.SHOW_TEXT);let n;
 while((n=walker.nextNode())){map.push({node:n,start:text.length});text+=n.nodeValue}
 return {text,map};
}
function locate(map,pos,isEnd){
 for(const item of map){
  const end=item.start+item.node.nodeValue.length;
  if(isEnd?(pos>item.start&&pos<=end):(pos>=item.start&&pos<end))return {node:item.node,offset:pos-item.start};
 }
 const last=map[map.length-1];return last?{node:last.node,offset:last.node.nodeValue.length}:null;
}
function findMatches(state){
 const query=state.find&&state.find.input.value;if(!query)return [];
 const escaped=query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const re=new RegExp(escaped,state.find.caseBox.checked?'g':'gi'),out=[];
 fields(state).forEach(function(field){
  const data=fieldText(field);let m;re.lastIndex=0;
  while((m=re.exec(data.text))){out.push({field,start:m.index,end:m.index+m[0].length,map:data.map});if(!m[0].length)re.lastIndex++}
 });
 return out;
}
function matchRange(m){
 const a=locate(m.map,m.start,false),b=locate(m.map,m.end,true);if(!a||!b)return null;
 const r=document.createRange();r.setStart(a.node,a.offset);r.setEnd(b.node,b.offset);return r;
}
function paintFind(state,matches){
 const f=state.find;
 if(!window.CSS||!CSS.highlights||typeof Highlight==='undefined')return;
 const ranges=matches.map(matchRange).filter(Boolean);
 CSS.highlights.set('bcpe-find',new Highlight(...ranges));
 const current=ranges[f.index];
 if(current)CSS.highlights.set('bcpe-find-current',new Highlight(current));else CSS.highlights.delete('bcpe-find-current');
}
function clearFindPaint(){if(window.CSS&&CSS.highlights){CSS.highlights.delete('bcpe-find');CSS.highlights.delete('bcpe-find-current')}}
function refreshFind(state,move){
 const f=state.find;if(!f)return [];
 const matches=findMatches(state);
 if(!matches.length){f.index=-1;f.count.textContent=f.input.value?'Nenhum resultado':'';paintFind(state,matches);return matches}
 if(f.index<0)f.index=0;
 if(move)f.index=(f.index+move+matches.length)%matches.length;
 if(f.index>=matches.length)f.index=0;
 f.count.textContent=(f.index+1)+' de '+matches.length;
 paintFind(state,matches);
 // O destaque mostra o resultado; o cursor fica na caixa de busca para o Enter não editar o texto.
 if(move!==undefined){const el=matches[f.index].field;if(el.scrollIntoView)el.scrollIntoView({block:'center'})}
 return matches;
}
function replaceMatch(range,text){range.deleteContents();if(text)range.insertNode(document.createTextNode(text))}
function openFind(state,withReplace){
 if(!state.find){
  const panel=document.createElement('div');panel.className='bcpe-find';panel.setAttribute('role','search');
  panel.innerHTML='<input type="search" data-find-input placeholder="Buscar no capítulo" aria-label="Buscar no capítulo">'+
   '<span data-find-count aria-live="polite"></span>'+
   '<button type="button" data-find="prev" title="Anterior (Shift+Enter)">↑</button><button type="button" data-find="next" title="Próximo (Enter)">↓</button>'+
   '<label><input type="checkbox" data-find-case> Maiúsc./minúsc.</label>'+
   '<input type="text" data-replace-input placeholder="Substituir por" aria-label="Substituir por">'+
   '<button type="button" data-find="replace">Substituir</button><button type="button" data-find="all">Substituir tudo</button>'+
   '<button type="button" data-find="close" title="Fechar (Esc)">×</button>';
  const f={panel,input:panel.querySelector('[data-find-input]'),replace:panel.querySelector('[data-replace-input]'),
   caseBox:panel.querySelector('[data-find-case]'),count:panel.querySelector('[data-find-count]'),index:-1};
  state.find=f;
  f.input.addEventListener('input',function(){f.index=0;refreshFind(state,0)});
  f.caseBox.addEventListener('change',function(){f.index=0;refreshFind(state,0)});
  panel.addEventListener('keydown',function(e){
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeFind(state);return}
   if(e.key==='Enter'&&e.target===f.input){e.preventDefault();refreshFind(state,e.shiftKey?-1:1)}
   if(e.key==='Enter'&&e.target===f.replace){e.preventDefault();panel.querySelector('[data-find="replace"]').click()}
  });
  panel.addEventListener('click',function(e){
   const b=e.target.closest('button[data-find]');if(!b)return;
   const cmd=b.dataset.find;
   if(cmd==='close')return closeFind(state);
   if(cmd==='next'||cmd==='prev')return refreshFind(state,cmd==='next'?1:-1);
   const matches=findMatches(state);if(!matches.length)return notify('Nada encontrado para substituir.');
   checkpoint(state);
   if(cmd==='replace'){
    const m=matches[Math.max(0,Math.min(f.index,matches.length-1))],r=matchRange(m);
    if(r)replaceMatch(r,f.replace.value);
    queueDraft(state);refreshFind(state,0);return;
   }
   matches.slice().reverse().forEach(function(m){const r=matchRange(m);if(r)replaceMatch(r,f.replace.value)});
   queueDraft(state);f.index=0;refreshFind(state);notify(matches.length+' substituição(ões) feita(s).');
  });
  state.dialog.querySelector('.bcpe-toolbar').after(panel);
 }
 const f=state.find;f.panel.hidden=false;f.panel.classList.toggle('bcpe-find-replace',!!withReplace);
 const range=liveRange(state);
 if(range&&!range.collapsed&&range.toString().length<80&&!/\n/.test(range.toString()))f.input.value=range.toString();
 (withReplace&&f.input.value?f.replace:f.input).focus();
 if(f.input.select&&!withReplace)f.input.select();
 refreshFind(state,0);
}
function closeFind(state){
 if(!state.find)return;
 const f=state.find;f.panel.hidden=true;clearFindPaint();
 // Ao fechar, o resultado atual fica selecionado no texto, como no Word.
 const matches=findMatches(state),m=matches[f.index],r=m?matchRange(m):null;
 focusHost(state.workspace);
 if(r){const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r)}
}
function showVersionsPanel(state,list){
 const backdrop=document.createElement('div');backdrop.className='bcpe-paste-dialog bcpe-versions';
 const panel=document.createElement('div');panel.className='bcpe-paste-panel';
 const title=document.createElement('h3');title.textContent='Versões publicadas';
 const hint=document.createElement('p');hint.textContent='Escolha uma versão para abrir como rascunho. Ela só chega aos alunos se você clicar em Publicar conteúdo.';
 const ul=document.createElement('ul');ul.className='bcpe-version-list';
 list.forEach(function(v){
  const li=document.createElement('li');
  const label=document.createElement('span');label.textContent='Versão '+v.revision+' · '+new Date(v.archivedAt).toLocaleString('pt-BR');
  const b=document.createElement('button');b.type='button';b.dataset.revision=String(v.revision);b.textContent='Abrir como rascunho';
  li.append(label,b);ul.appendChild(li);
 });
 const actions=document.createElement('div');actions.className='bcpe-paste-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Fechar';cancel.onclick=function(){backdrop.remove()};
 actions.appendChild(cancel);panel.append(title,hint,ul,actions);backdrop.appendChild(panel);
 backdrop.addEventListener('click',async function(e){
  if(e.target===backdrop)return backdrop.remove();
  const b=e.target.closest('button[data-revision]');if(!b)return;
  const revision=Number(b.dataset.revision);
  try{
   b.disabled=true;
   const version=await api('/api/content-editor?action=history&id='+encodeURIComponent(state.id)+'&revision='+revision);
   checkpoint(state);renderSnapshot(state,version.html);historyPush(state);
   backdrop.remove();notify('Versão '+revision+' aberta como rascunho. Nada foi publicado.');
  }catch(err){b.disabled=false;notify(err.message||'Não foi possível abrir esta versão.')}
 });
 state.dialog.appendChild(backdrop);
 const firstButton=ul.querySelector('button');if(firstButton)firstButton.focus();
}
function makeToolbar(state){
 const bar=document.createElement('div');bar.className='bcpe-toolbar';
 bar.innerHTML='<div class="bcpe-row"><strong>BASE COMPLETA <span>· Editor Premium</span></strong><span class="bcpe-spacer"></span><span data-words class="bcpe-words" aria-live="off"></span><span data-status aria-live="polite">Edição não publicada</span><button data-action="close">Fechar</button></div>'+
 '<div class="bcpe-row"><select data-style aria-label="Estilo"><option value="">Estilo do bloco</option><option value="p">Texto normal</option><option value="h1">Título 1</option><option value="h2">Título 2</option><option value="h3">Título 3</option><option value="blockquote">Citação</option></select>'+
 '<select data-font aria-label="Fonte"><option value="">Fonte</option><option value="Arial">Arial</option><option value="Georgia">Georgia</option><option value="Verdana">Verdana</option><option value="Tahoma">Tahoma</option></select>'+
 '<select data-size aria-label="Tamanho"><option value="">Tamanho</option><option value="12">12</option><option value="14">14</option><option value="16">16</option><option value="18">18</option><option value="20">20</option><option value="24">24</option></select>'+
 '<button data-format="strong" title="Negrito (Ctrl+B)" aria-pressed="false"><b>B</b></button><button data-format="em" title="Itálico (Ctrl+I)" aria-pressed="false"><i>I</i></button><button data-format="u" title="Sublinhado (Ctrl+U)" aria-pressed="false"><u>U</u></button><button data-format="mark" aria-pressed="false">Destaque</button><button data-action="clear-format" title="Remover formatação de fonte do parágrafo atual">Limpar formatação</button>'+
 '<label class="bcpe-color">Cor <input type="color" data-color value="#17293e"></label><button data-action="color-again" title="Aplicar novamente a cor escolhida ao trecho selecionado">Aplicar cor</button>'+
 '<select data-align aria-label="Alinhamento"><option value="">Alinhar</option><option value="left">Esquerda</option><option value="center">Centro</option><option value="right">Direita</option><option value="justify">Justificado</option></select>'+
 '<select data-line aria-label="Espaçamento"><option value="">Linhas</option><option value="1.3">1,3</option><option value="1.5">1,5</option><option value="1.8">1,8</option><option value="2">2,0</option></select><span data-context aria-live="polite">Clique em um parágrafo para editar</span></div>'+
 '<div class="bcpe-row"><select data-insert><option value="">+ Inserir</option><option value="p">Parágrafo</option><option value="h2">Título</option><option value="h3">Subtítulo</option><option value="ul">Lista</option><option value="ol">Lista numerada</option><option value="table">Tabela</option><option value="atencao">Card ATENÇÃO</option><option value="decore">Card DECORE</option><option value="pegadinha">Card PEGADINHA</option><option value="exemplo">Card EXEMPLO</option><option value="resumo">Card RESUMO</option><option value="image">Imagem</option><option value="law">Lei Seca</option></select>'+
 '<button data-action="paste">Colar capítulo</button><button data-action="undo" title="Desfazer (Ctrl+Z)">↶ Desfazer</button><button data-action="redo" title="Refazer (Ctrl+Y)">↷ Refazer</button><button data-action="spell" title="Revisar a ortografia do capítulo">Ortografia</button><button data-action="copy-all" title="Copiar todo o capítulo">Copiar tudo</button><button data-action="find" title="Buscar e substituir (Ctrl+F / Ctrl+H)">Buscar</button>'+
 '<button class="bcpe-remove-law" data-action="edit-law" title="Editar título e artigos da Lei Seca em campos separados">Editar Lei Seca</button><button class="bcpe-remove-law" data-action="remove-law" title="Selecionar artigos ou quadros específicos para remover da Lei Seca">Remover trechos</button>'+ 
 '<span class="bcpe-spacer"></span><button data-action="versions">Versões</button><button data-action="preview">Prévia</button><button class="bcpe-primary" data-action="publish">Publicar conteúdo</button></div>';
 if(!isAdmin){const imageOption=bar.querySelector('[data-insert] option[value="image"]');if(imageOption)imageOption.remove()}
 if(state.overlay.matches('.bc-guided-overlay')&&/Direito Constitucional/.test(state.overlay.getAttribute('aria-label')||'')){const oldButton=bar.querySelector('[data-action="remove-law"]');if(oldButton)oldButton.remove()}
 else if(state.overlay.id!=='cf-native-reader') {const b=bar.querySelector('[data-action="edit-law"]');if(b)b.remove()}
 state.status=bar.querySelector('[data-status]');state.words=bar.querySelector('[data-words]');state.typeSelect=bar.querySelector('[data-style]');state.context=bar.querySelector('[data-context]');
 bar.addEventListener('pointerdown',function(e){
  rememberSelection(state);
  if(e.target.closest('button'))e.preventDefault()
 });
 bar.addEventListener('change',function(e){
  const t=e.target;
  if(t.matches('[data-style]')&&t.value){checkpoint(state);changeType(state,t.value)}
  if(t.matches('[data-insert]')&&t.value){
   const v=t.value;t.value='';
   if(v==='image'){state.replaceTarget=null;state.input.click();return}
   if(v==='law'){insertLawDialog(state);return}
   checkpoint(state);
   let box;
   if(v==='table')box=addAtSelectedPoint(state,tableNode());
   else if(['atencao','decore','pegadinha','exemplo','resumo'].includes(v))box=addAtSelectedPoint(state,cardNode(v));
   else if(v==='ul'||v==='ol'){const node=document.createElement(v);node.innerHTML='<li>Novo item</li>';box=addAtSelectedPoint(state,node)}
   else box=addAtSelectedPoint(state,richNode(v));
   // O texto de exemplo fica selecionado: basta digitar para substituí-lo.
   const field=box&&Array.from(box.querySelectorAll('[data-bcpe-edit]')).find(f=>!/^H4$/.test(f.tagName))||box&&(box.querySelector('[data-bcpe-edit]')||(box.matches('[data-bcpe-edit]')?box:null));
   if(field){const r=document.createRange();r.selectNodeContents(field);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);state.currentField=field;updateContext(state)}
  }
  if(t.matches('[data-align]')&&t.value){checkpoint(state);applyParagraphStyle(state,'textAlign',t.value)}
  if(t.matches('[data-line]')&&t.value){checkpoint(state);applyParagraphStyle(state,'lineHeight',t.value)}
  if(t.matches('[data-color]')){checkpoint(state);styleSelected(state,'span',{color:t.value})}
  if(t.matches('[data-font]')&&t.value){checkpoint(state);styleSelected(state,'span',{fontFamily:t.value})}
  if(t.matches('[data-size]')&&t.value){checkpoint(state);styleSelected(state,'span',{fontSize:t.value+'px'})}
  // Volta o menu ao rótulo para que a mesma opção possa ser aplicada no próximo trecho.
  if(t.matches('[data-align],[data-line],[data-font],[data-size]'))t.value='';
 });
 bar.addEventListener('click',async function(e){
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.format){toggleInline(state,b.dataset.format);return}
  const action=b.dataset.action;
  if(action==='clear-format'){checkpoint(state);clearParagraphFormatting(state)}
  if(action==='color-again'){checkpoint(state);styleSelected(state,'span',{color:bar.querySelector('[data-color]').value})}
  if(action==='spell')await spellCheck(state,b);
  if(action==='copy-all')await copyAll(state,b);
  if(action==='find')openFind(state,true);
  if(action==='close')close(state);
  if(action==='undo')undo(state,-1);
  if(action==='redo')undo(state,1);
  if(action==='paste')showPasteDialog(state);
  if(action==='remove-law')removeLawSections(state);
  if(action==='edit-law'){
   if(state.overlay.id==='cf-native-reader')editConstitutionalLaw(state);
   else editLawSections(state);
  }
  if(action==='versions')await showVersions(state);
  if(action==='preview'){
   state.dialog.classList.toggle('bcpe-preview');
   b.textContent=state.dialog.classList.contains('bcpe-preview')?'Voltar a editar':'Prévia';
  }
  if(action==='publish'&&window.confirm('Publicar esta versão para os alunos?'))await publish(state,b);
 });
 return bar;
}
function makeDialog(state,html){
 const dialog=document.createElement('div');dialog.className='bcpe-screen';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');
 dialog.setAttribute('aria-label','Editor Premium do módulo');
 state.dialog=dialog;
 const toolbar=makeToolbar(state);
 const scroll=document.createElement('div');scroll.className='bcpe-scroll';
 const paper=document.createElement('div');paper.className='bcpe-paper';
 const title=document.createElement('h2');title.className='bcpe-document-title';title.textContent=state.label.split('|').slice(-2).join(' · ');
 const workspace=document.createElement('div');workspace.className='bcpe-workspace';state.workspace=workspace;
 // Um único documento editável permite selecionar vários parágrafos de uma vez, como no Word.
 workspace.setAttribute('contenteditable','true');workspace.setAttribute('spellcheck','true');workspace.setAttribute('lang','pt-BR');
 workspace.setAttribute('role','textbox');workspace.setAttribute('aria-multiline','true');workspace.setAttribute('aria-label','Texto do capítulo');
 const nodes=parseNodes(html);
 const source=document.createElement('div');source.replaceChildren(...nodes);
 if(state.overlay.id==='cf-native-reader'){
  // Exibe no editor os dispositivos mesmo quando a revisão publicada é antiga.
  window.CfApostilaReading?.ensureInline?.(source);
  source.querySelectorAll('[data-bc-cf-auto-law]').forEach(function(law){
   if(!law.hasAttribute('data-bc-cf-original'))law.setAttribute('data-bc-cf-original',hash(law.innerHTML));
  });
 }
 if(state.overlay.matches('.bc-guided-overlay')&&state.overlay.getAttribute('aria-label')==='Teoria guiada de Direito Constitucional, módulo 1')window.BcCfGuidedReader?.reconcileM01Dom?.(source,state.revision);
 workspace.replaceChildren(...Array.from(source.children).map(block));
 refreshDragHandles(state);
 paper.append(title,workspace);scroll.appendChild(paper);
 const input=document.createElement('input');input.type='file';input.accept='image/png,image/jpeg,image/webp';input.hidden=true;state.input=input;
 input.addEventListener('change',function(){if(input.files&&input.files[0])uploadImage(state,input.files[0]);else state.replaceTarget=null;input.value=''});
 dialog.append(toolbar,scroll,input);
 workspace.addEventListener('focusin',function(e){
  const box=e.target.closest('.bcpe-block');if(box)select(state,box);
  const field=e.target.closest('[data-bcpe-edit]');
  if(field&&workspace.contains(field)){state.currentField=field;state.insertionField=field;state.savedRange=null;updateContext(state)}
 });
 workspace.addEventListener('pointerdown',function(e){
  if(e.target.closest('.bcpe-block-head'))return;
  const box=e.target.closest('.bcpe-block');if(box)select(state,box);
  state.savedRange=null;
  const field=e.target.closest('[data-bcpe-edit]');
  if(field&&workspace.contains(field)){state.currentField=field;state.insertionField=field;updateContext(state)}
 });
 installDragReorder(state);
 workspace.addEventListener('click',function(e){
  const summary=e.target.closest('summary[data-bcpe-edit]');
  if(summary&&(isLawSection(summary.parentElement)||summary.closest('.bc-m01-lei-seca')))e.preventDefault();
 });
 workspace.addEventListener('copy',function(e){copySelection(state,e,false)});
 workspace.addEventListener('cut',function(e){copySelection(state,e,true)});
 // Rede de segurança para teclados de celular, corretor e IME: nada escreve fora dos campos.
 workspace.addEventListener('beforeinput',function(e){
  if(e.inputType==='historyUndo'||e.inputType==='historyRedo'){e.preventDefault();undo(state,e.inputType==='historyUndo'?-1:1);return}
  const range=liveRange(state);if(!range)return;
  const field=fieldOf(state,range.startContainer);
  if(field&&field.contains(range.endContainer)){
   if(e.inputType==='insertParagraph'){e.preventDefault();checkpoint(state);pressEnter(state,field,range)}
   else if(e.inputType==='insertLineBreak'){e.preventDefault();checkpoint(state);insertBreak(range);queueDraft(state)}
   return;
  }
  if(/^(insertFromPaste|insertFromDrop|deleteByDrag|deleteByCut)$/.test(e.inputType)){e.preventDefault();return}
  e.preventDefault();
  if(range.collapsed)return snapCaret(state,range);
  if(/^(insert|delete)/.test(e.inputType)){
   checkpoint(state);const at=deleteAcross(state,range);
   if(at&&e.data&&/^insert/.test(e.inputType))insertText(at.range,e.data);
   if(at&&e.inputType==='insertParagraph')pressEnter(state,at.field,at.range);
   queueDraft(state);
  }
 });
 workspace.addEventListener('keyup',function(){rememberSelection(state)});
 workspace.addEventListener('mouseup',function(){rememberSelection(state)});
 state.onSelectionChange=function(){
  const range=liveRange(state);
  if(range){
   const field=fieldOf(state,range.startContainer);
   if(field&&field!==state.currentField){
    const box=field.closest('.bcpe-block');if(box&&box!==state.selected)select(state,box);
    state.currentField=field;state.insertionField=field;updateContext(state);
   }
  }
  rememberSelection(state);updateFormatButtons(state);scheduleWords(state);
 };
 document.addEventListener('selectionchange',state.onSelectionChange);
 workspace.addEventListener('input',function(){queueDraft(state)});
 workspace.addEventListener('paste',function(e){safeInlinePaste(state,e)});
 workspace.addEventListener('click',function(e){
  const b=e.target.closest('button[data-action]');if(!b)return;
  const box=b.closest('.bcpe-block');if(!box)return;
  select(state,box);
  const cmd=b.dataset.action, list=blocks(state),idx=list.indexOf(box);
  if(cmd.startsWith('table-'))return tableAction(state,box,cmd);
  if(cmd.startsWith('image-'))return imageAction(state,box,cmd);
  if(['delete','duplicate','up','down'].includes(cmd))checkpoint(state);
  if(cmd==='delete'){
   if(box.querySelector('[data-bc-editor-preserve]'))return notify('Este componente não pode ser removido.');
   if(!window.confirm('Excluir este bloco do rascunho?'))return;
   box.remove();select(state,blocks(state)[Math.max(0,idx-1)]);queueDraft(state);
  }
  if(cmd==='duplicate'){
   if(box.querySelector('[data-bc-editor-preserve]'))return notify('Este componente não pode ser duplicado.');
   const clone=box.querySelector(':scope > .bcpe-node').cloneNode(true);add(state,clone,box);
  }
  if((cmd==='up'||cmd==='down')&&box.querySelector('[data-bc-editor-preserve]'))return notify('Componentes protegidos não podem ser movidos.');
  if(cmd==='up'&&idx>0){list[idx-1].before(box);select(state,box);queueDraft(state)}
  if(cmd==='down'&&idx<list.length-1){list[idx+1].after(box);select(state,box);queueDraft(state)}
 });
 dialog.addEventListener('keydown',function(e){
  // Esc só fecha janelas internas (importação, versões, busca); o editor nunca fecha por acidente.
  if(e.key==='Escape'){
   const box=dialog.querySelector('.bcpe-paste-dialog');if(box){e.preventDefault();box.remove();return}
   if(state.find&&!state.find.panel.hidden){e.preventDefault();closeFind(state)}
   return;
  }
  const mod=e.ctrlKey||e.metaKey,key=e.key.toLowerCase();
  if(mod&&(key==='f'||key==='h')){e.preventDefault();openFind(state,key==='h');return}
  // Campos de texto da barra (busca, importação) usam o comportamento normal do navegador.
  const typing=e.target.closest&&e.target.closest('input,textarea,select');
  // Ctrl+S guarda o rascunho, como no Word; publicar para os alunos é sempre pelo botão.
  if(mod&&key==='s'){e.preventDefault();checkpoint(state);draftWrite(state);state.status.textContent='Rascunho salvo neste navegador';notify('Rascunho salvo. Para os alunos verem, clique em Publicar conteúdo.');return}
  if(typing)return;
  if(mod&&key==='z'){e.preventDefault();undo(state,e.shiftKey?1:-1);return}
  if(mod&&key==='y'){e.preventDefault();undo(state,1);return}
  if(!liveRange(state))return;
  if(mod&&!e.shiftKey&&!e.altKey){
   const tag={b:'strong',i:'em',u:'u'}[key];
   if(tag){e.preventDefault();toggleInline(state,tag);return}
  }
  editingKeys(state,e);
 });
 document.body.appendChild(dialog);document.body.classList.add('bcpe-open');select(state,blocks(state)[0]);
 state.snapshots=[serialize(state)];state.cursor=0;
 const first=workspace.querySelector('[data-bcpe-edit]');if(first)placeCaret(first,false);
 updateWords(state);
}
function close(state){
 if(state!==active)return;
 if(state.dirty&&!window.confirm('Fechar o editor? O rascunho ficará salvo neste navegador, mas não será publicado.'))return;
 clearTimeout(editorTimer);if(state.dirty)draftWrite(state);
 if(state.onSelectionChange)document.removeEventListener('selectionchange',state.onSelectionChange);
 clearFindPaint();state.dialog.remove();document.body.classList.remove('bcpe-open');active=null;
}
async function publish(state,button){
 if(state.saving)return;
 clearTimeout(editorTimer);historyPush(state);draftWrite(state);
 const html=serialize(state,true);
 if(!html.trim())return notify('O capítulo não pode ficar vazio.');
 state.saving=true;button.disabled=true;button.textContent='Publicando...';
 try{
  const result=await api('/api/content-editor',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({id:state.id,label:state.label,html,expectedRevision:state.revision,baseGen:window.BCContentGeneration?window.BCContentGeneration.current(window.BCContentGeneration.disciplineOf(state.overlay)):0,moduleKey:window.BCModuleReview?.keyOf(state.overlay)||undefined})});
  state.revision=Number(result.revision||0);state.dirty=false;draftClear(state.id);draftClear(legacyContentId(state.overlay));
  applySnapshot(state.article,html);state.status.textContent='Publicado · revisão '+state.revision;
  notify('Capítulo publicado com sucesso.');
  window.dispatchEvent(new CustomEvent('bc:module-published',{detail:{key:window.BCModuleReview?.keyOf(state.overlay)||''}}));
  if(state.onSelectionChange)document.removeEventListener('selectionchange',state.onSelectionChange);
  state.dialog.remove();document.body.classList.remove('bcpe-open');active=null;
 }catch(err){
  if(err.status===409){state.status.textContent='Conflito: outra alteração foi publicada';notify('O conteúdo foi atualizado em outra sessão. Seu rascunho está preservado; feche e recarregue para comparar.')}
  else notify(err.message||'Erro ao publicar.');
 }finally{state.saving=false;button.disabled=false;button.textContent='Publicar conteúdo'}
}
async function open(overlay){
 if(active)return notify('Conclua ou feche o capítulo que está sendo editado.');
 const article=articleFor(overlay);if(!article)return;
 const state={overlay,article,id:contentId(overlay),label:identity(overlay),revision:0,selected:null,currentField:null,savedRange:null,dirty:false,saving:false,snapshots:[],cursor:0};
 let html=capture(article);
 try{
  const remote=await api('/api/content-editor?id='+encodeURIComponent(state.id)+'&legacyId='+encodeURIComponent(legacyContentId(overlay)));
  if(remote.exists){
   state.revision=Number(remote.revision||0);
   const G=window.BCContentGeneration;
   // Edição salva antes da última correção do conteúdo no código: o editor abre sobre o conteúdo NOVO (o que está na tela),
   // senão republicaria o texto antigo por cima. A edição antiga continua no histórico.
   if(G&&!G.isCurrent(G.disciplineOf(overlay),remote.baseGen))notify('Havia uma edição salva antes da atualização deste conteúdo. O editor abriu sobre a versão nova; a edição antiga está no histórico.');
   else html=remote.html;
  }
 }catch(err){return notify('Não foi possível carregar a versão atual. Por segurança, a edição foi cancelada.')}
 const draft=draftRead(state.id)||draftRead(legacyContentId(overlay));
 if(draft&&draft.html&&draft.html!==html){
  if(draft.revision!==state.revision)notify('Há um rascunho criado sobre outra revisão.');
  if(window.confirm('Existe um rascunho local não publicado. Deseja recuperá-lo?'))html=draft.html;
 }
 active=state;makeDialog(state,html);
 if(draft&&html===draft.html){state.dirty=true;state.status.textContent='Rascunho recuperado'}
}
function mount(overlay){
 if(mounted.has(overlay))return;
 const article=articleFor(overlay),tools=toolsFor(overlay);if(!article||!tools)return;
 mounted.add(overlay);
 const button=document.createElement('button');button.type='button';
 button.className='bcpe-launch';button.textContent='✦ Editor Premium';
 button.title='Abrir o editor de capítulos em tela inteira';
 button.addEventListener('click',function(){open(overlay)});
 tools.appendChild(button);
}
function scan(){document.querySelectorAll('.bc-native-reader-overlay,.cf-native-overlay,.bc-guided-overlay').forEach(mount)}
let scheduled=false;
function schedule(){if(scheduled)return;scheduled=true;requestAnimationFrame(function(){scheduled=false;scan()})}
async function start(){
 try{const auth=await api('/api/auth?action=me');authorized=!!(auth.authenticated&&auth.user&&['admin','editor'].includes(auth.user.role));isAdmin=authorized&&auth.user.role==='admin'}catch(_){authorized=false}
 if(!authorized)return;
 scan();new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});
 window.addEventListener('central-cloud-applied',schedule);
}
window.BCPremiumEditor={textToNodes,htmlToNodes,contentId};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
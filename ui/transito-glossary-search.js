/* Search and render the canonical CTB Annex I glossary inside Central readers. */
(function (global) {
  'use strict';
  const DATA_URL = '/content/transito/transito-anexo-i-glossario.json?v=20261130glossary1';
  let dataPromise;
  const normalize = value => String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/[^a-z0-9]+/g, ' ').trim();
  function load() {
    if (!dataPromise) dataPromise = fetch(DATA_URL, { credentials: 'same-origin' }).then(response => {
      if (!response.ok) throw new Error('Glossário CTB indisponível (' + response.status + ')');
      return response.json();
    }).then(data => {
      if (!Array.isArray(data.entries)) throw new Error('Formato do glossário CTB inválido');
      return data;
    }).catch(error => { dataPromise = null; throw error; });
    return dataPromise;
  }
  async function search(query, filters) {
    const data = await load(), options = filters || {}, terms = normalize(query).split(/\s+/).filter(Boolean);
    return data.entries.filter(entry => {
      if (options.theme && entry.theme !== options.theme) return false;
      if (options.status && entry.status !== options.status) return false;
      if (options.moduleId && !(entry.moduleIds || []).includes(options.moduleId)) return false;
      const haystack = normalize([entry.name, entry.legalDefinition, entry.historicalDefinition, entry.plainExplanation, entry.theme, entry.searchText].join(' '));
      return terms.every(term => haystack.includes(term));
    });
  }
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function renderResults(root, entries) {
    const results = root.querySelector('[data-glossary-results]');
    results.replaceChildren();
    root.querySelector('[data-glossary-count]').textContent = entries.length + (entries.length === 1 ? ' conceito' : ' conceitos');
    if (!entries.length) { results.appendChild(el('p', 'bc-glossary-empty', 'Nenhum conceito encontrado.')); return; }
    entries.forEach(entry => {
      const card = el('article', 'bc-glossary-entry');
      card.dataset.glossaryId = entry.id;
      const heading = el('h4', 'bc-glossary-name', entry.name);
      if (entry.status === 'revogado') heading.appendChild(el('span', 'bc-glossary-status', 'Revogado — histórico'));
      card.appendChild(heading);
      card.appendChild(el('p', 'bc-glossary-legal', entry.legalDefinition || entry.historicalDefinition || 'Sem definição vigente.'));
      card.appendChild(el('p', 'bc-glossary-explanation', entry.plainExplanation));
      const meta = el('p', 'bc-glossary-meta', 'Tema: ' + entry.theme.replace(/_/g, ' ') + ' · ' + (entry.moduleIds || []).join(', '));
      card.appendChild(meta);
      const source = el('a', 'bc-glossary-source', 'Fonte oficial: CTB, Anexo I');
      source.href = entry.status === 'revogado' && entry.revocationReference ? entry.revocationReference.url : entry.officialReference.url;
      source.target = '_blank'; source.rel = 'noopener noreferrer';
      card.appendChild(source); results.appendChild(card);
    });
  }
  async function mount(container, options) {
    if (!container) throw new TypeError('Contêiner do glossário não informado');
    const root = el('section', 'bc-transito-glossary'); root.setAttribute('aria-label', 'Glossário pesquisável do Anexo I do CTB');
    const title = el('h3', 'bc-glossary-title', 'Glossário do Anexo I');
    const intro = el('p', 'bc-glossary-intro', 'Pesquise os conceitos legais e compare termos próximos.');
    const controls = el('div', 'bc-glossary-controls');
    const input = el('input', 'bc-glossary-search'); input.type = 'search'; input.placeholder = 'Buscar termo ou expressão'; input.setAttribute('aria-label', 'Buscar no glossário');
    const theme = el('select', 'bc-glossary-theme'); theme.setAttribute('aria-label', 'Filtrar por tema');
    const all = el('option', '', 'Todos os temas'); all.value = ''; theme.appendChild(all);
    const counter = el('p', 'bc-glossary-count', 'Carregando conceitos…'); counter.dataset.glossaryCount = '';
    const list = el('div', 'bc-glossary-results'); list.dataset.glossaryResults = '';
    controls.append(input, theme); root.append(title, intro, controls, counter, list); container.replaceChildren(root);
    const data = await load();
    [...new Set(data.entries.map(x => x.theme))].sort().forEach(name => { const opt = el('option', '', name.replace(/_/g, ' ')); opt.value = name; theme.appendChild(opt); });
    const run = async () => renderResults(root, await search(input.value, Object.assign({}, options || {}, {theme: theme.value})));
    input.addEventListener('input', run); theme.addEventListener('change', run); await run();
    return { search: run, element: root };
  }
  const style = document.createElement('style');
  style.textContent = '.bc-transito-glossary{color:var(--text,#302b28);font:inherit}.bc-glossary-title{margin:0 0 .35rem;font-family:inherit;font-size:1.2rem;font-weight:600;line-height:1.3}.bc-glossary-intro,.bc-glossary-meta{color:var(--muted,#766d67)}.bc-glossary-controls{display:grid;grid-template-columns:minmax(0,2fr) minmax(12rem,1fr);gap:.7rem;margin:.8rem 0}.bc-glossary-controls input,.bc-glossary-controls select{box-sizing:border-box;min-height:44px;padding:.65rem .75rem;border:1px solid #d8d2cb;border-radius:.6rem;background:var(--surface,#fff);color:inherit;font:inherit}.bc-glossary-count{font-size:.875rem;color:var(--muted,#766d67)}.bc-glossary-results{display:grid;gap:.75rem}.bc-glossary-entry{padding:1rem;border:1px solid #e4dfd9;border-radius:.75rem;background:var(--surface,#fff)}.bc-glossary-entry h4{display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:0 0 .6rem;font-size:1rem}.bc-glossary-legal,.bc-glossary-explanation{margin:.5rem 0;line-height:1.55}.bc-glossary-meta,.bc-glossary-source{font-size:.82rem}.bc-glossary-status{padding:.2rem .5rem;border-radius:999px;background:#f5e8d8;color:#71451d;font-size:.75rem}.bc-glossary-empty{padding:1rem;border:1px dashed #d8d2cb;border-radius:.6rem}@media(max-width:640px){.bc-glossary-controls{grid-template-columns:1fr}.bc-glossary-entry{padding:.85rem}}';
  document.head.appendChild(style);
  global.TransitoGlossary = { load, search, mount, normalize };
})(window);

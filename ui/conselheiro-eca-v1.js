/* Conselheiro Tutelar — módulos da legislação da criança e do adolescente (eca).
   Abre, a partir do Edital Vertical, a Lei em Dia do módulo e as questões de letra da lei.
   Sem innerHTML com dados: todo texto entra por textContent. */
(function (global) {
  'use strict';
  const URL_LEI = '/content/conselheiro-tutelar/eca-lei-em-dia.json?v=20261209eca1';
  let cache = null, host = null, anterior = null;
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; };
  const nn = (n) => String(n).padStart(2, '0');
  async function carregar() {
    if (cache) return cache;
    try { const r = await fetch(URL_LEI, { credentials: 'same-origin' }); if (!r.ok) throw new Error('http ' + r.status); cache = await r.json(); }
    catch (_) { cache = { modules: {} }; }
    return cache;
  }
  function fechar() { if (host) host.hidden = true; document.documentElement.classList.remove('conselheiro-eca-open'); try { anterior?.focus?.(); } catch (_) {} }
  function garantirHost() {
    if (host) return host;
    host = el('div', null, 'conselheiro-eca-backdrop'); host.id = 'conselheiroEcaDialog'; host.hidden = true;
    const css = document.createElement('style');
    css.textContent = '.conselheiro-eca-backdrop{position:fixed;inset:0;z-index:2147483000;background:rgba(10,18,32,.55);display:flex;align-items:flex-end;justify-content:center}'
      + '.conselheiro-eca-backdrop[hidden]{display:none}.conselheiro-eca-panel{background:var(--surface,#fff);color:var(--text,#14213d);width:min(720px,100%);max-height:92vh;overflow:auto;border-radius:18px 18px 0 0;padding:18px 16px 24px}'
      + '.conselheiro-eca-panel h2{margin:.2rem 0 .4rem;font-size:1.15rem}.conselheiro-eca-panel p{margin:.3rem 0;line-height:1.45}'
      + '.conselheiro-eca-panel ul{list-style:none;margin:.6rem 0;padding:0;display:grid;gap:.6rem}.conselheiro-eca-panel li{border:1px solid rgba(120,130,150,.35);border-radius:12px;padding:10px 12px}'
      + '.conselheiro-eca-panel li b{display:block;font-size:.88rem;margin-bottom:.25rem}.conselheiro-eca-actions{display:flex;gap:.6rem;flex-wrap:wrap;margin-top:.8rem}'
      + '.conselheiro-eca-actions button{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid rgba(120,130,150,.5);background:transparent;color:inherit;font:inherit;cursor:pointer}'
      + '.conselheiro-eca-actions button.primary{background:#1d4ed8;border-color:#1d4ed8;color:#fff}';
    document.head.appendChild(css);
    host.addEventListener('click', (e) => { if (e.target === host) fechar(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && host && !host.hidden) fechar(); });
    document.body.appendChild(host);
    return host;
  }
  async function abrir(n) {
    n = Number(n); if (!n) return false;
    anterior = document.activeElement;
    const dados = await carregar();
    const mod = (dados.modules || {})['eca-m' + nn(n)] || null;
    const titulo = mod?.title || (global.BC_QUESTOES_TITULOS?.eca?.[n]) || ('Módulo ' + nn(n));
    const h = garantirHost(); h.textContent = '';
    const panel = el('section', null, 'conselheiro-eca-panel'); panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-labelledby', 'conselheiroEcaTitulo');
    const h2 = el('h2', titulo); h2.id = 'conselheiroEcaTitulo';
    panel.append(el('small', 'Conselheiro Tutelar · Lei em Dia'), h2);
    if (mod?.items?.length) {
      panel.append(el('p', 'Dispositivos alterados recentemente que costumam ser cobrados. Conferido em ' + (dados.verifiedAt || '') + ' no texto oficial do Planalto.'));
      const ul = el('ul');
      mod.items.forEach((it) => { const li = el('li'); li.append(el('b', it.article), el('span', it.text)); ul.append(li); });
      panel.append(ul);
    } else panel.append(el('p', 'A lista de alterações recentes deste módulo ainda não está disponível. As questões já podem ser feitas.'));
    const acoes = el('div', null, 'conselheiro-eca-actions');
    const bq = el('button', 'Fazer as questões do módulo', 'primary'); bq.type = 'button';
    bq.addEventListener('click', () => { fechar(); try { global.BCQuestoesArea?.openModule?.('eca', n); } catch (_) {} });
    const bf = el('button', 'Voltar ao edital'); bf.type = 'button'; bf.addEventListener('click', () => { fechar(); try { global.CentralUnifiedVertical?.open?.(); } catch (_) {} });
    acoes.append(bq, bf); panel.append(acoes); h.append(panel);
    h.hidden = false; document.documentElement.classList.add('conselheiro-eca-open'); bq.focus();
    return true;
  }
  global.ConselheiroECA = Object.freeze({ open: abrir, close: fechar });
})(window);

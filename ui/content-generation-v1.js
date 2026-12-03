/* Geração do conteúdo por disciplina — regra que impede edição antiga de esconder correção nova.
 *
 * O Editor Premium salva o texto INTEIRO do módulo. Se o conteúdo for corrigido depois no código, a edição salva antes
 * continuaria vencendo e o aluno veria a versão antiga (às vezes sim, às vezes não, conforme o aparelho).
 * Por isso cada edição guarda a "geração" do conteúdo em que foi feita (base_gen). Quando o conteúdo de uma disciplina é
 * corrigido no código, a geração dela sobe, e as edições de geração menor deixam de ser aplicadas: continuam guardadas no
 * histórico do Editor Premium e quem edita é avisado.
 *
 * Quem sobe o número: `npm run nova-versao -- content/<disciplina>/arquivo.js` (sobe sozinho). O verificador cobra se esquecer. */
(function (g) {
  'use strict';
  if (g.BCContentGeneration) return;
  var GEN = { adm: 1, cf: 1, civil: 1, cpc: 1, cpp: 1, penal: 1, pt: 1, rlm: 1, info: 1, gmf: 1 };
  var NAMES = {
    'direito penal': 'penal', 'direito processual penal': 'cpp', 'direito constitucional': 'cf', 'direito administrativo': 'adm',
    'direito civil': 'civil', 'direito processual civil': 'cpc', 'portugues': 'pt', 'lingua portuguesa': 'pt',
    'raciocinio logico-matematico': 'rlm', 'raciocinio logico matematico': 'rlm', 'informatica': 'info',
    'atualidades': 'gmf', 'conhecimentos sobre fortaleza': 'gmf', 'legislacao extravagante': 'gmf', 'direitos humanos': 'gmf'
  };
  var plain = function (s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim(); };

  /** Código da disciplina do leitor aberto ('penal', 'cf'...), ou '' se não souber (sem regra de geração). */
  function disciplineOf(overlay) {
    if (!overlay || !overlay.querySelector) return '';
    var small = overlay.querySelector('.bc-native-reader-title small, .cf-native-shell > header small');
    var first = plain(String(small && small.textContent || '').split(/[·•\-—–|]/)[0]);
    if (NAMES[first]) return NAMES[first];
    var label = plain(overlay.getAttribute && overlay.getAttribute('aria-label') || '');
    for (var name in NAMES) if (label.indexOf(name) >= 0) return NAMES[name];
    var std = g.CentralReaderStandard && g.CentralReaderStandard.identify && g.CentralReaderStandard.identify(overlay);
    return std && GEN[std.subject] !== undefined ? std.subject : '';
  }
  function current(code) { return Object.prototype.hasOwnProperty.call(GEN, code) ? GEN[code] : 0; }
  /** A edição (baseGen) ainda vale? Sem disciplina conhecida, vale sempre. */
  function isCurrent(code, baseGen) { return Number(baseGen || 0) >= current(code); }

  g.BCContentGeneration = Object.freeze({ gen: Object.freeze(Object.assign({}, GEN)), disciplineOf: disciplineOf, current: current, isCurrent: isCurrent });
})(window);

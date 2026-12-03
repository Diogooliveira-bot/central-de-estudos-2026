/* Geração do conteúdo por disciplina (ui/content-generation-v1.js): leitura, subida de número e regra de qual arquivo
 * pertence a qual disciplina. Usado por `npm run nova-versao` (sobe sozinho) e por `npm run verificar` (cobra). */
import { readFileSync, writeFileSync } from 'node:fs';

export const GEN_FILE = 'ui/content-generation-v1.js';
const GEN_RE = /var GEN = \{([^}]*)\};/;

// Arquivos de texto das disciplinas (o que o aluno lê). Questões e o catálogo do GMF não entram.
const REGRAS = [
  [/^content\/penal\//, 'penal'], [/^content\/cpp\//, 'cpp'], [/^content\/cf\//, 'cf'], [/^content\/adm\//, 'adm'],
  [/^content\/civil\//, 'civil'], [/^content\/cpc\//, 'cpc'], [/^content\/informatica\//, 'info'],
  [/^content\/rlm-tjce-2026\//, 'rlm'], [/^content\/gmf\/(?!course-catalog)/, 'gmf'],
  [/^portugues[^/]*\.(?:js|txt|json)$/, 'pt'], [/^portugues-native-data\//, 'pt'],
  [/^adm-m\d+-[^/]*\.js$/, 'adm'], [/^cpp-course-[^/]*\.js$/, 'cpp'], [/^cpc-[^/]*(?:apostila|theory|native)[^/]*\.js$/, 'cpc'],
];
export function disciplinaDoArquivo(arquivo) {
  if (/^content\/questoes\//.test(arquivo)) return '';
  for (const [re, codigo] of REGRAS) if (re.test(arquivo)) return codigo;
  return '';
}

export function lerGeracoes(texto) {
  const m = GEN_RE.exec(texto);
  if (!m) return null;
  const out = {};
  for (const par of m[1].split(',')) {
    const x = /^\s*([a-z]+)\s*:\s*(\d+)\s*$/.exec(par);
    if (x) out[x[1]] = Number(x[2]);
  }
  return out;
}

/** Sobe +1 na geração das disciplinas dadas. Devolve quais subiram. */
export function subirGeracao(codigos, arquivo = GEN_FILE) {
  const texto = readFileSync(arquivo, 'utf8');
  const atuais = lerGeracoes(texto);
  if (!atuais) throw new Error('Não achei "var GEN" em ' + arquivo);
  const subiu = [];
  for (const c of new Set(codigos)) if (c in atuais) { atuais[c] += 1; subiu.push(c); }
  if (!subiu.length) return [];
  const linha = 'var GEN = { ' + Object.entries(atuais).map(([k, v]) => `${k}: ${v}`).join(', ') + ' };';
  writeFileSync(arquivo, texto.replace(GEN_RE, linha));
  return subiu;
}

import { readFile, writeFile } from "node:fs/promises";
import { gzipSync, gunzipSync } from "node:zlib";

const VadePath = new URL("../tools/vade.html", import.meta.url);
const ManifestPath = new URL("../data/vade-conselheiro-tutelar-maracanau.json", import.meta.url);

const SOURCES = {
  eca: "https://www.planalto.gov.br/ccivil_03/leis/l8069compilado.htm",
  "alienacao-parental": "https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/lei/l12318.htm",
  loas: "https://www.planalto.gov.br/ccivil_03/leis/l8742compilado.htm",
  ldb: "https://www.planalto.gov.br/ccivil_03/leis/l9394compilado.htm",
  "henry-borel": "https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14344.htm",
  "menino-bernardo": "https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l13010.htm",
  "primeira-infancia": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2016/lei/l13257.htm",
  "escuta-protegida": "https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2017/lei/l13431.htm",
  sus: "https://www.planalto.gov.br/ccivil_03/leis/l8080.htm"
};

function decodeHtml(value) {
  return value
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&ordm;|&#186;/gi, "º")
    .replace(/&ordf;|&#170;/gi, "ª")
    .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}
function plainText(html) {
  return decodeHtml(html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(?:p|div|li|h[1-6]|tr)>/gi, "\n").replace(/<[^>]+>/g, " "))
    .replace(/[\t\u00a0 ]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{2,}/g, "\n").trim();
}
function extractArticles(html, lawId) {
  const articles = [];
  let current = null;
  let quoteDepth = 0;
  const tokens = /<blockquote\b[^>]*>|<\/blockquote>|<(p|li|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  for (const token of html.matchAll(tokens)) {
    if (/^<blockquote\b/i.test(token[0])) { quoteDepth++; continue; }
    if (/^<\/blockquote/i.test(token[0])) { quoteDepth = Math.max(0, quoteDepth - 1); continue; }
    const text = plainText(token[2]);
    if (!text) continue;
    const articleMatch = quoteDepth === 0
      ? text.match(/^(Art\.?\s*\d+[º°o]?\s*(?:-[A-Z])?\.?)(?:\s+|$)([\s\S]*)$/i)
      : null;
    if (articleMatch) {
      if (current) articles.push(current);
      const label = articleMatch[1].replace(/\s+/g, " ").trim();
      current = {
        id: lawId + "-" + label.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        label,
        heading: "",
        paragraphs: articleMatch[2] ? [articleMatch[2].trim()] : []
      };
    } else if (current && !/^(?:TÍTULO|CAPÍTULO|SEÇÃO|SUBSEÇÃO|BRASÍLIA,|ESTE TEXTO NÃO SUBSTITUI)\b/i.test(text)) {
      current.paragraphs.push(text);
    }
  }
  if (current) articles.push(current);
  return articles.filter(article => article.paragraphs.length);
}
function findMatching(source, start, open, close) {
  let depth = 0, quote = "", escaped = false;
  for (let i = start; i < source.length; i++) {
    const c = source[i];
    if (quote) { if (escaped) escaped = false; else if (c === "\\") escaped = true; else if (c === quote) quote = ""; continue; }
    if (c === '"' || c === "'" || c === "`") { quote = c; continue; }
    if (c === open) depth++;
    if (c === close && --depth === 0) return i + 1;
  }
  throw new Error("Estrutura JavaScript não balanceada.");
}
async function main() {
  const [html, manifest] = await Promise.all([readFile(VadePath, "utf8"), readFile(ManifestPath, "utf8").then(JSON.parse)]);
  const groupsStart = html.indexOf("const LAW_GROUPS=");
  if (groupsStart < 0) throw new Error("LAW_GROUPS não encontrado em tools/vade.html.");
  const arrayStart = html.indexOf("[", groupsStart);
  const groupsEnd = findMatching(html, arrayStart, "[", "]");
  const groups = JSON.parse(html.slice(arrayStart, groupsEnd));
  const dataMatch = html.match(/<script id="vm-offline-law-data" type="text\/plain">([^<]+)<\/script>/);
  if (!dataMatch) throw new Error("Payload offline do Vade Mecum não encontrado.");
  const data = JSON.parse(gunzipSync(Buffer.from(dataMatch[1], "base64")).toString("utf8"));
  const category = { id: "infancia-assistencia-saude", label: "Infância, Assistência Social e Saúde", laws: [] };
  const fetchedAt = new Date().toISOString();
  for (const meta of manifest.laws) {
    const url = SOURCES[meta.id];
    if (!url) throw new Error("Fonte oficial não configurada para " + meta.id);
    const response = await fetch(url, { headers: { "user-agent": "BaseCompleta-VadeMecum/1.0 (legislation indexing)" } });
    if (!response.ok) throw new Error("Falha ao obter " + meta.number + ": HTTP " + response.status);
    const sourceBytes = Buffer.from(await response.arrayBuffer());
    const declaredCharset = (response.headers.get("content-type") || "").match(/charset=([^;]+)/i)?.[1]?.trim().replace(/["']/g, "").toLowerCase();
    const charset = declaredCharset && ["windows-1252", "iso-8859-1", "latin1"].includes(declaredCharset) ? "windows-1252" : "utf-8";
    const sourceHtml = new TextDecoder(charset).decode(sourceBytes);
    const articles = extractArticles(sourceHtml, meta.id);
    if (!articles.length) throw new Error("Nenhum artigo foi extraído de " + meta.number + "; não será publicado texto vazio.");
    const lawMeta = {
      id: meta.id, shortName: meta.shortName, title: meta.title, displayTitle: meta.shortName,
      subtitle: "Lei nº " + meta.number, abstract: meta.treatment, officialUrl: url,
      sourceUrl: url, group: "infancia-assistencia-saude",
      verification: { status: "inventory", inventoriedAt: fetchedAt.slice(0, 10), sources: [url] },
      legalNotes: ["Texto importado automaticamente da fonte oficial em " + fetchedAt + ". Conferência editorial artigo por artigo pendente.", meta.treatment]
    };
    category.laws.push(lawMeta);
    data[meta.id] = { law: lawMeta, introduction: ["Texto extraído do Portal da Legislação da Presidência da República. A conferência jurídica artigo por artigo permanece pendente."], articles };
  }
  const oldGroupIndex = groups.findIndex(g => g.id === category.id);
  if (oldGroupIndex >= 0) groups[oldGroupIndex] = category; else groups.push(category);
  const newPayload = gzipSync(Buffer.from(JSON.stringify(data), "utf8"), { level: 9 }).toString("base64");
  const updated = html.slice(0, groupsStart) + "const LAW_GROUPS=" + JSON.stringify(groups) + html.slice(groupsEnd);
  const finalHtml = updated.replace(dataMatch[0], '<script id="vm-offline-law-data" type="text/plain">' + newPayload + "</script>");
  await writeFile(VadePath, finalHtml);
  console.log(JSON.stringify({ laws: category.laws.length, articles: category.laws.map(l => ({ id: l.id, count: data[l.id].articles.length })), fetchedAt, payloadBytes: newPayload.length }, null, 2));
}
main().catch(error => { console.error(error); process.exitCode = 1; });

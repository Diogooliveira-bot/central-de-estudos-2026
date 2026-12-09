import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const manifest = JSON.parse(await readFile(new URL("../data/vade-conselheiro-tutelar-maracanau.json", import.meta.url), "utf8"));
const importer = await readFile(new URL("../scripts/build-vade-conselheiro-laws.mjs", import.meta.url), "utf8");
const html = await readFile(new URL("../tools/vade.html", import.meta.url), "utf8");

test("importador cobre as nove leis do edital e usa fontes oficiais", () => {
  for (const law of manifest.laws) assert.ok(importer.includes(law.id + ":"), "Fonte ausente para " + law.id);
  assert.match(importer, /planalto\.gov\.br/);
  assert.match(importer, /gunzipSync/);
  assert.match(importer, /gzipSync/);
  assert.match(importer, /quoteDepth/);
  assert.match(importer, /articleMatch = quoteDepth === 0/);
});

test("Vade Mecum mantém o carregador offline e a estrutura esperada", () => {
  assert.match(html, /id="vm-offline-law-data"/);
  assert.match(html, /DecompressionStream\('gzip'\)/);
  assert.match(html, /function vmArticle\(a\)/);
  assert.match(importer, /law: lawMeta, introduction:/);
  assert.match(importer, /label, heading: "", paragraphs:/);
});

test("importador não marca automaticamente textos como integralmente conferidos", () => {
  assert.match(importer, /status: "inventory"/);
  assert.match(importer, /conferência editorial artigo por artigo pendente/);
});

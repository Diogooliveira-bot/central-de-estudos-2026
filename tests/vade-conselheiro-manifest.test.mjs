import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync(new URL("../data/vade-conselheiro-tutelar-maracanau.json", import.meta.url), "utf8"));
assert.equal(manifest.collectionId, "conselho-tutelar-maracanau");
assert.equal(manifest.laws.length, 9, "O inventário deve conter os nove diplomas-base do edital.");
const ids = manifest.laws.map((law) => law.id);
assert.equal(new Set(ids).size, ids.length, "IDs de leis devem ser únicos.");
for (const law of manifest.laws) {
  assert.ok(law.id && law.number && law.title, "Cada lei precisa de id, número e título.");
  assert.ok(law.officialUrl.startsWith("https://www.planalto.gov.br/"), `Fonte oficial ausente para ${law.number}`);
  assert.equal(law.status, "official_source_checked");
}
assert.ok(manifest.supportingContent.some((item) => item.id === "sipia" && item.type === "system_reference"));
assert.ok(manifest.editorialRules.some((rule) => rule.includes("SIPIA")));
console.log("OK — inventário do edital validado.");

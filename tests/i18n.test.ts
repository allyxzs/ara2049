import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { I18N, paginaHtml } from "../src/pagina.ts";

test("three dictionaries share the exact same keys", () => {
  const en = Object.keys(I18N.en).sort();
  assert.deepEqual(Object.keys(I18N.pt).sort(), en);
  assert.deepEqual(Object.keys(I18N.es).sort(), en);
  for (const lang of ["en", "pt", "es"] as const)
    for (const k of en) assert.ok(String((I18N[lang] as any)[k]).length > 0, `${lang}.${k}`);
});
test("page has selector, localStorage and English default", () => {
  const html = paginaHtml();
  for (const s of ['data-lang="en"', 'data-lang="pt"', 'data-lang="es"', "localStorage", "ara2049-lang", '<html lang="en">'])
    assert.ok(html.includes(s), s);
});
test("three READMEs exist and link each other", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) assert.ok(existsSync(f), f);
  assert.ok(readFileSync("README.md", "utf-8").includes("README.pt-BR.md"));
  assert.ok(readFileSync("README.md", "utf-8").includes("README.es.md"));
  assert.ok(readFileSync("README.pt-BR.md", "utf-8").includes("README.md"));
  assert.ok(readFileSync("README.es.md", "utf-8").includes("README.md"));
});

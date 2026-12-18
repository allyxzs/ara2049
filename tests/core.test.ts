import { test } from "node:test";
import assert from "node:assert/strict";
import { analyze, bandOf, demoResult, graficoSvg, scoreItem, DEMO } from "../src/core.ts";

test("demo is deterministic and complete", () => {
  const a = demoResult(), b = demoResult();
  assert.deepEqual(a, b);
  assert.equal(a.items.length, 6);
  assert.equal(a.summary.count, 6);
});
test("perfect and zero items bound the score", () => {
  const keys = Object.keys(DEMO[0]).filter((k) => k !== "name");
  const hi: any = { name: "hi" }, lo: any = { name: "lo" };
  for (const k of keys) { hi[k] = 100; lo[k] = 0; }
  assert.ok(scoreItem(hi).score >= 0 && scoreItem(hi).score <= 100);
  assert.ok(scoreItem(lo).score >= 0 && scoreItem(lo).score <= 100);
  assert.notEqual(scoreItem(hi).score, scoreItem(lo).score);
});
test("bands at thresholds", () => {
  assert.equal(bandOf(80), "excellent"); assert.equal(bandOf(65), "good");
  assert.equal(bandOf(50), "watch"); assert.equal(bandOf(49.9), "critical");
});
test("invalid input throws", () => {
  assert.throws(() => analyze({ items: [] }));
  assert.throws(() => scoreItem({ name: "x" } as any));
  assert.throws(() => analyze(null));
});
test("grafico is deterministic svg with accent", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.ok(graficoSvg().includes("#818cf8"));
});

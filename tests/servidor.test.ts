import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { makeServer } from "../src/servidor.ts";
import { DEMO } from "../src/core.ts";

let server: any,
  base = "";
before(async () => {
  server = makeServer();
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test("health, demo, page and POST score", async () => {
  const health = await (await fetch(base + "/api/health")).json();
  assert.deepEqual(health, { ok: true, agente: "ara2049", porta: 20490 });
  const demo = await (await fetch(base + "/api/demo")).json();
  assert.equal(demo.items.length, 6);
  const page = await (await fetch(base + "/")).text();
  assert.ok(page.includes('data-lang="es"'));
  const post = await fetch(base + "/api/score", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: [DEMO[0]] }),
  });
  assert.equal(post.status, 200);
  assert.equal((await post.json()).items[0].name, DEMO[0].name);
  const bad = await fetch(base + "/api/score", { method: "POST", body: "{}" });
  assert.equal(bad.status, 400);
});

test("pack preview, local replay and origin protection", async () => {
  const { pack, preview } = await (
    await fetch(base + "/api/pack?lang=pt")
  ).json();
  assert.equal(preview.lang, "pt");
  const post = (origin: string) =>
    fetch(base + "/api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify({ pack, save: false }),
    });
  assert.equal((await post("https://example.com")).status, 403);
  assert.deepEqual((await (await post(base)).json()).rows, preview.rows);
  assert.equal((await fetch(base + "/api/pack?lang=invalid")).status, 400);
  assert.ok(
    (await (await fetch(base + "/cards")).text()).includes("ara2049-lang"),
  );
});

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { compare, builtin, validate, matches } from "../src/lab.ts";
import { ollama } from "../src/experiment.ts";

for (const lang of ["pt", "en", "es"]) {
  test(
    lang + " catches a date regression even when the total improves",
    async () => {
      const result = await compare(builtin(lang));
      assert.deepEqual(result.summary, {
        total: 8,
        a: 5,
        b: 7,
        improved: 3,
        regressed: 1,
        passed: 4,
        failed: 0,
      });
      assert.deepEqual(
        result.rows.find((r) => r.id === "deadline")?.b.failures,
        [{ equals: "2027-03-05" }],
      );
    },
  );
}

test("strict checks, unicode code points and structural JSON equality", () => {
  assert.ok(matches("€", { anyOf: ["EUR", "€"] }));
  assert.ok(!matches(" EUR", { anyOf: ["EUR", "€"] }));
  assert.ok(matches("🌎", { maxChars: 1 }));
  assert.ok(matches('{"b":2, "a":1}', { json: { a: 1, b: 2 } }));
  assert.ok(!matches("no", { json: null }));
  assert.ok(!matches('{"a":"1"}', { json: { a: 1 } }));
  assert.ok(!matches("ab", { excludes: "a" }));
  assert.ok(!matches("ab", { contains: "A" }));
});

test("invalid packs fail before generation", async () => {
  for (const checks of [
    [],
    [{ anyOf: [] }],
    [{ equals: "x", contains: "x" }],
    [{ bla: 1 }],
    [{ maxChars: 0 }],
  ]) {
    const p = builtin("pt");
    p.cases.at(-1)!.checks = checks as any;
    await assert.rejects(
      compare(p, async () => assert.fail()),
      /invalid or empty/,
    );
  }
  const p = builtin("en");
  p.cases.push(p.cases[0]);
  assert.throws(() => validate(p), /unique/);
  assert.throws(() => builtin("../src"), /Unknown/);
});

test("Ollama gets one request per prompt and case, never the fixtures", async () => {
  const p = builtin("es");
  p.cases = p.cases.slice(0, 1);
  delete p.cases[0].answers;
  await assert.rejects(compare(p), /answers/);
  const prompts: string[] = [];
  const generate = ollama("local:1", async (url, opts) => {
    assert.equal(url, "http://127.0.0.1:11434/api/generate");
    assert.equal(opts?.redirect, "error");
    const body = JSON.parse(String(opts?.body));
    assert.equal(body.stream, false);
    prompts.push(body.prompt);
    return Response.json({ response: "bad" });
  });
  assert.equal((await compare(p, generate)).summary.failed, 1);
  assert.deepEqual(
    prompts,
    p.prompts.map((v) => v + "\n\n" + p.cases[0].input),
  );
  assert.throws(() => ollama("model:cloud"));
  await assert.rejects(
    ollama("m", async () => Response.json({ error: "bad" }))("x"),
    /Invalid/,
  );
  await assert.rejects(
    ollama("m", async () => new Response("", { status: 404 }))("x"),
    /404/,
  );
});

test("CLI exit codes, private history and report files", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "ara-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const exec = (...args: string[]) =>
    spawnSync(process.execPath, ["src/main.ts", ...args], {
      encoding: "utf8",
      env: { ...process.env, ARA2049_HOME: join(dir, "runs") },
    });
  const file = join(dir, "pack.json"),
    json = join(dir, "out.json"),
    md = join(dir, "out.md");
  assert.equal(
    exec("run", "--pack", "pt", "--json", json, "--md", md).status,
    1,
  );
  const out = JSON.parse(readFileSync(json, "utf8"));
  assert.equal(out.summary.regressed, 1);
  assert.ok(readFileSync(md, "utf8").includes("05/03/2027"));
  assert.ok(exec("history").stdout.includes(out.id));
  const p = builtin("pt");
  p.cases[4].answers = ["bad", "bad"];
  writeFileSync(file, JSON.stringify(p));
  assert.equal(exec("run", "--pack", file, "--no-save").status, 0);
  assert.equal(exec("run", "--pack", file, "--no-save", "--strict").status, 1);
  assert.equal(exec("run", "--pack", "unknown").status, 2);
  assert.equal(readdirSync(join(dir, "runs")).length, 1);
});

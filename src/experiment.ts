import {
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  renameSync,
} from "node:fs";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { compare, type Pack } from "./lab.ts";
import { VERSION } from "./core.ts";

export function ollama(model: string, request = fetch) {
  if (
    typeof model !== "string" ||
    !/^[a-zA-Z0-9][\w.:/-]*$/.test(model) ||
    /cloud/i.test(model)
  )
    throw Error("Specify a local Ollama model");
  return async (prompt: string) => {
    const response = await request("http://127.0.0.1:11434/api/generate", {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(120000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        options: { temperature: 0, seed: 42 },
      }),
    }).catch(() => {
      throw Error("Ollama unavailable or timed out on 127.0.0.1:11434");
    });
    if (!response.ok)
      throw Error("Ollama HTTP " + response.status + " — check local model");
    const data = await response.json();
    if (typeof data.response !== "string" || data.error || data.done === false)
      throw Error("Invalid Ollama response");
    return data.response;
  };
}

const directory = () =>
  process.env.ARA2049_HOME || join(homedir(), ".ara2049", "runs");
export function history() {
  const dir = directory();
  let files;
  try {
    files = readdirSync(dir);
  } catch (err: any) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
  return files
    .filter((f) => /^\d{13}-[a-f0-9-]{36}\.json$/.test(f))
    .sort()
    .reverse()
    .slice(0, 30)
    .map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
}

export async function experiment(pack: Pack, model?: string, save = true) {
  const result = await compare(
    pack,
    model === undefined ? undefined : ollama(model),
  );
  const id = Date.now() + "-" + randomUUID();
  const report = {
    id,
    version: VERSION,
    date: new Date().toISOString(),
    engine: model === undefined ? "replay" : "ollama",
    model,
    ...result,
  };
  if (save) {
    const dir = directory();
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const path = join(dir, id);
    writeFileSync(path, JSON.stringify(report), { flag: "wx", mode: 0o600 });
    renameSync(path, path + ".json");
  }
  return report;
}

export function markdown(report: Awaited<ReturnType<typeof experiment>>) {
  const s = report.summary;
  const block = (data: unknown) =>
    JSON.stringify(data, null, 2).replace(/^/gm, "    ");
  return [
    "# ARA 2049 · " + report.date,
    "",
    "A: " + s.a + "/" + s.total + " → B: " + s.b + "/" + s.total,
    "",
    "Improvements: " + s.improved + " · Regressions: " + s.regressed,
    "",
    block({ ...report, rows: undefined }),
    ...report.rows.flatMap((row, i) => [
      "",
      "## " + (i + 1) + " · " + row.change,
      "",
      block(row),
    ]),
    "",
  ].join("\n");
}

import { readFileSync, writeFileSync } from "node:fs";
import { builtin } from "./lab.ts";
import { history, experiment, markdown } from "./experiment.ts";

export async function run(args: string[]) {
  const options = new Map<string, string>();
  while (args.length) {
    const key = args.shift()!;
    if (options.has(key)) throw Error("Duplicate option " + key);
    if (["--strict", "--no-save"].includes(key)) options.set(key, "true");
    else if (
      ["--pack", "--model", "--json", "--md"].includes(key) &&
      args[0] &&
      !args[0].startsWith("--")
    )
      options.set(key, args.shift()!);
    else throw Error("Unknown option or missing value: " + key);
  }
  const source = options.get("--pack") ?? "en";
  const pack = source.endsWith(".json")
    ? JSON.parse(readFileSync(source, "utf8"))
    : builtin(source);
  const report = await experiment(
    pack,
    options.get("--model"),
    !options.has("--no-save"),
  );
  const s = report.summary;
  console.log(report.name, report.engine, report.model ?? "", report.id);
  for (const r of report.rows) {
    console.log(r.change.padEnd(10), JSON.stringify(r.id));
    if (!r.b.pass)
      console.log(JSON.stringify({ actual: r.b.output, failed: r.b.failures }));
  }
  console.log(
    "A %d/%d → B %d/%d | +%d improvements | -%d regressions",
    s.a,
    s.total,
    s.b,
    s.total,
    s.improved,
    s.regressed,
  );
  if (options.has("--json"))
    writeFileSync(options.get("--json")!, JSON.stringify(report, null, 2), {
      mode: 0o600,
    });
  if (options.has("--md"))
    writeFileSync(options.get("--md")!, markdown(report), { mode: 0o600 });
  if (s.regressed || (options.has("--strict") && s.b < s.total))
    process.exitCode = 1;
}

export function list() {
  for (const r of history())
    console.log(r.date, r.id, JSON.stringify(r.name), r.engine, r.summary);
}

import { run, list } from "./cli.ts";
import { readFileSync, writeFileSync } from "node:fs";
import {
  AGENT,
  PORT,
  VERSION,
  analyze,
  demoResult,
  graficoSvg,
} from "./core.ts";
import { serve } from "./servidor.ts";

const args = process.argv
  .slice(2)
  .filter((a, i, arr) => a !== "--lang" && arr[i - 1] !== "--lang");
const cmd = args[0] || "demo";
try {
  if (cmd === "--version" || cmd === "version")
    console.log(`${AGENT} ${VERSION}`);
  else if (cmd === "--help" || cmd === "help")
    console.log(
      "Usage: ara2049 run [--pack en|pt|es|file.json] [--model NAME] [--json FILE] [--md FILE] [--no-save] [--strict] | history | demo | score <file.json> | grafico [path] | serve [--port N] | --version [--lang en|pt|es]",
    );
  else if (cmd === "run") await run(process.argv.slice(3));
  else if (cmd === "history") list();
  else if (cmd === "demo") console.log(JSON.stringify(demoResult(), null, 2));
  else if (cmd === "score") {
    if (!args[1]) throw new Error("usage: ara2049 score <file.json>");
    console.log(
      JSON.stringify(
        analyze(JSON.parse(readFileSync(args[1], "utf-8"))),
        null,
        2,
      ),
    );
  } else if (cmd === "grafico") {
    if (args[1]) writeFileSync(args[1], graficoSvg());
    else process.stdout.write(graficoSvg());
  } else if (cmd === "serve") {
    const i = args.indexOf("--port");
    serve(i >= 0 ? Number(args[i + 1]) : PORT);
  } else throw new Error(`unknown command: ${cmd}`);
} catch (e) {
  console.error(String((e as Error).message || e));
  process.exitCode = 2;
}

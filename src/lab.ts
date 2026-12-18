import { isDeepStrictEqual } from "node:util";
import { readFileSync } from "node:fs";

type Check =
  | { equals: string }
  | { anyOf: string[] }
  | { contains: string }
  | { excludes: string }
  | { json: unknown }
  | { maxChars: number };
type Case = {
  id: string;
  input: string;
  checks: Check[];
  answers?: [string, string];
};
export type Pack = {
  name: string;
  lang: string;
  prompts: [string, string];
  cases: Case[];
};
export type Generator = (prompt: string) => Promise<string>;

const nonempty = (s: unknown) => typeof s === "string" && !!s.trim();
const pair = (a: unknown, valid: (s: unknown) => boolean) =>
  Array.isArray(a) && a.length === 2 && a.every(valid);

function validCheck(c: any) {
  if (!c || typeof c !== "object" || Object.keys(c).length !== 1) return false;
  const [key] = Object.keys(c);
  switch (key) {
    case "equals":
    case "contains":
    case "excludes":
      return nonempty(c[key]);
    case "anyOf":
      return (
        Array.isArray(c.anyOf) && c.anyOf.length && c.anyOf.every(nonempty)
      );
    case "maxChars":
      return Number.isSafeInteger(c.maxChars) && c.maxChars > 0;
    case "json":
      return true;
    default:
      return false;
  }
}

export function validate(p: Pack, replay = true) {
  if (
    !p ||
    !nonempty(p.name) ||
    !nonempty(p.lang) ||
    !pair(p.prompts, nonempty)
  )
    throw Error("Expected name, lang and two non-empty prompts");
  if (!Array.isArray(p.cases) || !p.cases.length)
    throw Error("Expected non-empty cases");
  const ids = new Set<string>();
  for (const c of p.cases) {
    if (!c || !nonempty(c.id) || ids.has(c.id) || !nonempty(c.input))
      throw Error("Each case needs a unique id and input");
    ids.add(c.id);
    if (
      !Array.isArray(c.checks) ||
      !c.checks.length ||
      !c.checks.every(validCheck)
    )
      throw Error(c.id + ": invalid or empty checks");
    if (
      (replay || c.answers !== undefined) &&
      !pair(c.answers, (s) => typeof s === "string")
    )
      throw Error(c.id + ": expected two string answers for replay");
  }
  return p;
}

export function matches(output: string, check: Check): boolean {
  if ("equals" in check) return output === check.equals;
  if ("contains" in check) return output.includes(check.contains);
  if ("excludes" in check) return !output.includes(check.excludes);
  if ("anyOf" in check) return check.anyOf.includes(output);
  if ("maxChars" in check) return [...output].length <= check.maxChars;
  try {
    return isDeepStrictEqual(JSON.parse(output), check.json);
  } catch {
    return false;
  }
}

export async function compare(pack: Pack, generate?: Generator) {
  validate(pack, !generate);
  const rows = [];
  const summary = {
    total: pack.cases.length,
    a: 0,
    b: 0,
    improved: 0,
    regressed: 0,
    passed: 0,
    failed: 0,
  };
  for (const c of pack.cases) {
    async function evaluate(i: number) {
      const output = generate
        ? await generate(pack.prompts[i] + "\n\n" + c.input)
        : c.answers![i];
      const failures = c.checks.filter((rule) => !matches(output, rule));
      return { output, failures, pass: !failures.length };
    }
    const a = await evaluate(0),
      b = await evaluate(1);
    const change = a.pass
      ? b.pass
        ? "passed"
        : "regressed"
      : b.pass
        ? "improved"
        : "failed";
    summary.a += Number(a.pass);
    summary.b += Number(b.pass);
    summary[change]++;
    rows.push({ id: c.id, input: c.input, checks: c.checks, a, b, change });
  }
  return {
    name: pack.name,
    lang: pack.lang,
    prompts: pack.prompts,
    summary,
    rows,
  };
}

export function builtin(lang: string): Pack {
  if (!["pt", "en", "es"].includes(lang)) throw Error("Unknown pack: " + lang);
  return JSON.parse(
    readFileSync(
      new URL("../packs/" + lang + ".json", import.meta.url),
      "utf8",
    ),
  );
}

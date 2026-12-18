// core.ts — ARA 2049 Prompt Engineering Lab: pure scoring core, zero dependencies.
export const AGENT = "ara2049";
export const PORT = 20490;
export const VERSION = "1.0.0";
export const METRICS = [{"key": "clarity", "weight": 0.3, "invert": false}, {"key": "context", "weight": 0.25, "invert": false}, {"key": "constraints", "weight": 0.2, "invert": false}, {"key": "examples", "weight": 0.25, "invert": false}] as const;
export const DEMO = [
  {
    "name": "Summarizer",
    "clarity": 92,
    "context": 84,
    "constraints": 78,
    "examples": 88
  },
  {
    "name": "Code Reviewer",
    "clarity": 88,
    "context": 91,
    "constraints": 83,
    "examples": 76
  },
  {
    "name": "Translator",
    "clarity": 85,
    "context": 72,
    "constraints": 94,
    "examples": 69
  },
  {
    "name": "Brainstormer",
    "clarity": 74,
    "context": 58,
    "constraints": 41,
    "examples": 63
  },
  {
    "name": "Data Extractor",
    "clarity": 90,
    "context": 86,
    "constraints": 95,
    "examples": 92
  },
  {
    "name": "Story Coach",
    "clarity": 81,
    "context": 77,
    "constraints": 52,
    "examples": 84
  }
];

export type Item = { name: string } & Record<string, unknown>;

const round1 = (x: number): number => Math.round(x * 10) / 10;
export function bandOf(score: number): string {
  return score >= 80 ? "excellent" : score >= 65 ? "good" : score >= 50 ? "watch" : "critical";
}

export function scoreItem(item: Item) {
  if (!item || typeof item.name !== "string" || !item.name.trim()) throw new Error("item.name is required");
  let total = 0;
  const metrics: Record<string, number> = {};
  const flags: string[] = [];
  for (const m of METRICS) {
    const raw = Number(item[m.key]);
    if (!Number.isFinite(raw) || raw < 0 || raw > 100) throw new Error(`metric ${m.key} must be 0-100`);
    metrics[m.key] = raw;
    const eff = m.invert ? 100 - raw : raw;
    total += m.weight * eff;
    if (eff < 40) flags.push(m.key);
  }
  const score = round1(total);
  return { name: item.name, score, band: bandOf(score), level: Math.min(5, Math.floor(score / 20)), flags, metrics };
}

export function analyze(input: unknown) {
  const items = Array.isArray(input) ? input : (input as { items?: unknown } | null)?.items;
  if (!Array.isArray(items) || items.length === 0) throw new Error("expected {items:[...]} with at least one item");
  const scored = items.map((it) => scoreItem(it as Item));
  const average = round1(scored.reduce((a, b) => a + b.score, 0) / scored.length);
  const sorted = [...scored].sort((a, b) => b.score - a.score);
  const recommendations: string[] = [];
  if (scored.some((s) => s.band === "critical")) recommendations.push("rec_critical");
  if (scored.some((s) => s.flags.length > 0)) recommendations.push("rec_flags");
  recommendations.push(average >= 80 ? "rec_routine" : "rec_improve");
  return {
    agent: AGENT,
    items: scored,
    summary: { count: scored.length, average, best: sorted[0].name, worst: sorted[sorted.length - 1].name,
                flagged: scored.filter((s) => s.flags.length > 0).length },
    recommendations,
  };
}

export function demoResult() { return analyze({ items: DEMO }); }

export function graficoSvg(): string {
  const r = demoResult();
  const rows = r.items.map((it, i) => {
    const y = 56 + i * 44, w = Math.round(it.score * 4.4);
    return `<text x="24" y="${y + 16}" font-size="15" fill="#e5ebf5">${it.name}</text>` +
      `<rect x="230" y="${y}" width="440" height="20" rx="6" fill="#1c2436"/>` +
      `<rect x="230" y="${y}" width="${w}" height="20" rx="6" fill="#818cf8"/>` +
      `<text x="682" y="${y + 16}" font-size="15" font-weight="bold" fill="#818cf8">${it.score.toFixed(1)}</text>`;
  }).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${76 + r.items.length * 44}" viewBox="0 0 760 ${76 + r.items.length * 44}">\n` +
    `<rect width="760" height="${76 + r.items.length * 44}" fill="#07090f"/>\n` +
    `<text x="24" y="34" font-size="20" font-weight="bold" fill="#f3f6fb">ARA 2049 · Prompt Engineering Lab — demo scores</text>\n${rows}\n</svg>\n`;
}

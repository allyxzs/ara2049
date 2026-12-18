const labels = {
  title: [
    "Prompt experiments",
    "Experimentos de prompts",
    "Experimentos de prompts",
  ],
  setup: ["Experiment setup", "Configuração", "Configuración"],
  pack: ["Community pack", "Pacote comunitário", "Paquete comunitario"],
  mode: ["Engine", "Motor", "Motor"],
  replay: [
    "Replay · saved answers",
    "Replay · respostas salvas",
    "Replay · respuestas guardadas",
  ],
  base: ["A / Baseline", "A / Referência", "A / Referencia"],
  next: ["B / Candidate", "B / Candidata", "B / Candidata"],
  import: ["↑ Import JSON", "↑ Importar JSON", "↑ Importar JSON"],
  template: ["↓ Pack", "↓ Pacote", "↓ Paquete"],
  save: ["Save locally", "Salvar localmente", "Guardar localmente"],
  lock: [
    "Replay checks the answers in the pack. Use Ollama to test edited prompts.",
    "O replay verifica as respostas do pacote. Use o Ollama para testar prompts editados.",
    "El replay verifica las respuestas del paquete. Usa Ollama para probar prompts editados.",
  ],
  live: [
    "Both prompts go to local Ollama. Use an installed offline model.",
    "Os dois prompts vão para o Ollama local. Use um modelo offline instalado.",
    "Ambos prompts se envían a Ollama local. Usa un modelo sin conexión instalado.",
  ],
  run: ["Run experiment", "Executar experimento", "Ejecutar experimento"],
  wait: ["Running…", "Executando…", "Ejecutando…"],
  results: ["Test cases", "Casos de teste", "Casos de prueba"],
  history: ["History", "Histórico", "Historial"],
  cards: ["Score cards", "Cartões", "Tarjetas"],
  preview: ["Preview", "Prévia", "Vista previa"],
  all: ["All", "Todos", "Todos"],
  improved: ["Improved", "Melhorias", "Mejoras"],
  regressed: ["Regressed", "Regressões", "Regresiones"],
  passed: ["Both pass", "Ambas passam", "Ambas pasan"],
  failed: ["Both fail", "Ambas falham", "Ambas fallan"],
  empty: [
    "No saved runs",
    "Nenhuma execução salva",
    "Sin ejecuciones guardadas",
  ],
  expected: ["Checks", "Validações", "Validaciones"],
  prompts: [
    "Show tested prompts",
    "Ver prompts testados",
    "Ver prompts probados",
  ],
};
const $ = (id) => document.getElementById(id);
const languages = ["en", "pt", "es"];
let lang = localStorage.getItem("ara2049-lang");
if (!languages.includes(lang)) lang = "en";
const t = (key) => labels[key][languages.indexOf(lang)];
let pack,
  report,
  filter = "all",
  loading = false;

function node(tag, text, cls) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
}

async function api(path, data) {
  const res = await fetch(
    "/api/" + path,
    data && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
  const result = await res.json();
  if (!res.ok) throw Error(result.error);
  return result;
}

function download(data, name) {
  const a = node("a", "");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  a.download = name + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Two independent square waves. High = pass, low = fail.
function trace(rows) {
  const width = Math.max(660, rows.length * 40);
  const dx = (width - 36) / rows.length;
  const parts = [];
  for (const [key, y, color] of [
    ["a", 17, "#a6cbff"],
    ["b", 59, "#b4f49c"],
  ]) {
    let d = "M 31 " + y;
    rows.forEach((r, i) => {
      const level = y + (r[key].pass ? -8 : 10);
      d += " V " + level + " H " + (31 + (i + 1) * dx);
      const x = 31 + (i + 0.5) * dx;
      parts.push(
        `<circle cx="${x}" cy="${level}" r="4" fill="${r[key].pass ? color : "#ffad8a"}"/>`,
      );
      if (key === "b")
        parts.push(
          `<text x="${x}" y="94" text-anchor="middle" fill="#abccc9">${i + 1}</text>`,
        );
    });
    parts.push(
      `<text x="6" y="${y + 5}" fill="${color}">${key.toUpperCase()}</text><path d="${d}" fill="none" stroke="${color}" stroke-width="2"/>`,
    );
  }
  $("trace").innerHTML =
    `<svg aria-hidden="true" style="min-width:${width / 1.6}px" viewBox="0 0 ${width} 100" font-family="monospace" font-size="13">${parts.join("")}</svg>`;
}

function results() {
  if (!report) return;
  const s = report.summary;
  $("source").textContent =
    report.lang +
    " / " +
    report.name +
    " · " +
    (report.date ? new Date(report.date).toLocaleString(lang) : t("preview"));
  $("tag").textContent = report.engine || "replay";
  $("stats").replaceChildren();
  for (const [label, value] of [
    [t("base"), s.a + "/" + s.total],
    [t("next"), s.b + "/" + s.total],
    [t("improved"), "+" + s.improved],
    [t("regressed"), s.regressed],
  ]) {
    const div = node("div", "");
    div.append(node("small", label), node("b", value));
    $("stats").append(div);
  }
  trace(report.rows);
  $("filters").replaceChildren();
  for (const k of ["all", "improved", "regressed", "passed", "failed"]) {
    const btn = node(
      "button",
      t(k) + " " + (k === "all" ? s.total : s[k]),
      filter === k ? "active" : "",
    );
    btn.onclick = () => {
      filter = k;
      results();
    };
    $("filters").append(btn);
  }
  $("rows").replaceChildren();
  report.rows.forEach((r, i) => {
    if (filter !== "all" && r.change !== filter) return;
    const item = node("details", "");
    const summary = node("summary", "");
    summary.append(node("b", String(i + 1).padStart(2, "0") + " / " + r.id));
    for (const k of ["a", "b"])
      summary.append(
        node(
          "span",
          k.toUpperCase() + (r[k].pass ? " ✓" : " ×"),
          r[k].pass ? "ok" : "bad",
        ),
      );
    summary.append(node("em", t(r.change), r.change));
    const info = node("div", r.input, "info");
    info.append(node("code", t("expected") + " · " + JSON.stringify(r.checks)));
    for (const k of ["a", "b"]) {
      const v = r[k];
      info.append(
        node(
          "code",
          k.toUpperCase() +
            " → " +
            JSON.stringify(v.output) +
            (v.pass ? "" : "\n× " + JSON.stringify(v.failures)),
          v.pass ? "ok" : "bad",
        ),
      );
    }
    item.append(summary, info);
    $("rows").append(item);
  });
  const prompts = node("details", "");
  prompts.append(
    node("summary", t("prompts")),
    node(
      "div",
      (report.model || "Replay") +
        "\nA · " +
        report.prompts[0] +
        "\nB · " +
        report.prompts[1],
      "info",
    ),
  );
  $("rows").append(prompts);
}

function translate() {
  document.documentElement.lang = lang;
  document
    .querySelectorAll("[data-t]")
    .forEach((el) => (el.textContent = t(el.dataset.t)));
  document
    .querySelectorAll("[data-lang]")
    .forEach((el) => el.classList.toggle("active", el.dataset.lang === lang));
  $("notice").textContent = t($("mode").value === "replay" ? "lock" : "live");
  $("run").textContent = loading ? t("wait") : "▷  " + t("run");
  results();
}

function configure() {
  const replay = $("mode").value === "replay";
  $("model").hidden = replay;
  $("model").required = !replay;
  $("a").readOnly = $("b").readOnly = replay;
  [$("a").value, $("b").value] = pack.prompts;
  translate();
}

async function task(action) {
  if (loading) return;
  loading = true;
  $("error").textContent = "";
  document.querySelector("fieldset").disabled = true;
  $("history").disabled = true;
  $("run").textContent = t("wait");
  try {
    await action();
  } catch (e) {
    $("error").textContent = e.message;
  } finally {
    loading = false;
    document.querySelector("fieldset").disabled = false;
    $("history").disabled = false;
    $("run").textContent = "▷  " + t("run");
  }
}

function show(data) {
  report = data;
  filter = "all";
  results();
}

function loadPack() {
  task(async () => {
    const data = await api("pack?lang=" + $("pack").value);
    pack = data.pack;
    show(data.preview);
    configure();
  });
}
$("pack").value = lang;
$("pack").onchange = loadPack;
$("mode").onchange = configure;
$("file").onchange = () =>
  task(async () => {
    const file = $("file").files[0];
    $("file").value = "";
    if (!file) return;
    const custom = JSON.parse(await file.text());
    const preview = await api("run", { pack: custom, save: false });
    pack = custom;
    $("pack").querySelector('[value="custom"]')?.remove();
    $("pack").add(new Option(custom.name, "custom", false, true));
    $("pack").lastChild.disabled = true;
    delete preview.date;
    show(preview);
    configure();
  });
$("setup").onsubmit = (event) => {
  event.preventDefault();
  task(async () => {
    const data = { pack, save: $("save").checked };
    if ($("mode").value === "ollama") {
      data.model = $("model").value.trim();
      data.pack = { ...pack, prompts: [$("a").value, $("b").value] };
    }
    show(await api("run", data));
    $("scope").scrollIntoView({ block: "nearest" });
  });
};
$("history").onclick = () =>
  task(async () => {
    const runs = await api("history");
    $("runs").replaceChildren();
    if (!runs.length) $("runs").append(node("p", t("empty")));
    for (const r of runs) {
      const s = r.summary;
      const button = node(
        "button",
        new Date(r.date).toLocaleString(lang) +
          " · " +
          r.name +
          " / " +
          r.lang +
          "\n" +
          (r.model || r.engine) +
          " · A " +
          s.a +
          "/" +
          s.total +
          " → B " +
          s.b +
          "/" +
          s.total +
          " · " +
          t("regressed") +
          " " +
          s.regressed,
      );
      button.onclick = () => {
        show(r);
        document.querySelector("dialog").close();
      };
      $("runs").append(button);
    }
    document.querySelector("dialog").showModal();
  });
$("close").onclick = () => document.querySelector("dialog").close();
$("download").onclick = () => download(pack, "pack");
$("export").onclick = () => download(report, report.id || "preview");
document.querySelectorAll("[data-lang]").forEach(
  (btn) =>
    (btn.onclick = () => {
      lang = btn.dataset.lang;
      localStorage.setItem("ara2049-lang", lang);
      translate();
    }),
);
translate();
loadPack();

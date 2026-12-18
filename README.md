# ARA 2049 · Prompt Lab 1.1

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

<img src="assets/logo.svg" width="80" alt="ARA 2049">

**Can a better score hide a broken prompt?**

Three fixes, one new failure. B passes seven of eight support tasks but changes an ISO date to `05/03/2027`. Open the regression to see both answers and the exact check that failed.

![ARA 2049 · A/B](assets/run-en.gif)

## First experiment

Node.js ≥ 22.18 · TypeScript · MIT · Zero runtime dependencies

```sh
node src/main.ts serve
```

Visit [127.0.0.1:20490](http://127.0.0.1:20490). Select a language for the interface and a pack for the inputs. Run the experiment, filter changes, expand a case and download JSON. Each signal shows pass (high) or fail (low) by case number. The initial preview does not write history.

![Prompt Lab](assets/lab-en.png)

## Replay & Ollama

**Replay** checks two saved answers per case. The 24 examples in [English](packs/en.json), [Portuguese](packs/pt.json) and [Spanish](packs/es.json) use synthetic support data. They cover extraction, routing, refunds, privacy, dates, currencies, inventory and delivery. Changing only prompt text cannot change a replay result.

**Ollama** generates fresh answers. Start Ollama with cloud features disabled and an installed local model. Select Ollama, enter its name and edit A and B. The adapter sends each prompt followed by two newlines and the input to `127.0.0.1:11434/api/generate` sequentially. Temperature 0, seed 42, timeout 120 s per call. Results can vary by model and hardware.

```sh
./bin/ara2049 run --pack en --json report.json --md report.md
./bin/ara2049 history
./bin/ara2049 run --pack en --model qwen2.5:3b --no-save
```

![A/B · deadline](assets/diff-en.png)

## CI/CD

```sh
npm test
./bin/ara2049 run --pack exemplo/ci.json --strict --no-save --json report.json
```

Exit **0** passes, **1** signals any pass → fail transition, **2** indicates a configuration or runtime error. With `--strict`, any B failure returns 1. The built-in demos deliberately exit 1. The [CI example](exemplo/ci.json) passes. Replace its answers with actual outputs from both versions in your pipeline or run with a local model.

## Your own pack

Download a pack, edit it and import the JSON. Use unique IDs and two answers in A/B order. Every check must pass. Text checks preserve case and whitespace. JSON compares parsed values, ignoring object key order. `maxChars` counts Unicode code points. These checks measure explicit requirements only.

```json
{
  "name": "Currency",
  "lang": "en",
  "prompts": ["Currency?", "Return only the currency code or symbol."],
  "cases": [{
    "id": "euro",
    "input": "Euro",
    "answers": ["Euro (EUR)", "€"],
    "checks": [{"anyOf":["€","EUR"]}, {"maxChars":3}]
  }]
}
```

`equals` · `anyOf` · `contains` · `excludes` · `maxChars` · `json`

## History & privacy

The server listens on loopback. No accounts or telemetry. The CLI and UI show the last 30 saved runs. Full reports remain as plaintext in `~/.ara2049/runs` (override with `ARA2049_HOME`) until you remove the files. Disable saving or use `--no-save` for sensitive experiments. Exports and terminal logs may contain inputs and outputs. Review before sharing.

## API · v1.1

- `GET /api/pack?lang=en` → `{pack, preview}`
- `POST /api/run` · `application/json` → `{"pack": …, "save": false}` · `model` (Ollama)
- `GET /api/history` → JSON
- v1.0 · [Cards](http://127.0.0.1:20490/cards) · `GET /api/health` · `GET /api/demo` · `POST /api/score` → `{"items":[…]}`

The original manual score uses clarity (30%), context (25%), constraints (20%) and examples (25%). It stays separate from response validation.

```sh
./bin/ara2049 demo
./bin/ara2049 score exemplo/items.json
./bin/ara2049 grafico chart.svg
```

[Contribute](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [MIT](LICENSE) · [allyxzs](https://github.com/allyxzs)

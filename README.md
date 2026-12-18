# ARA 2049 · Prompt Engineering Lab

[Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo">

**Stack the cards, sharpen the prompt.**

A local-first ARA agent. It runs only on your machine, with zero dependencies and no external network.

## What it does

Score prompt patterns before you run them: clarity, context, constraints and examples turn a draft prompt into a comparable lab card.

## How scoring works

Each item is scored 0–100 as a weighted mean of its four metrics (inverted metrics count as `100 − value`). Bands: ≥80 excellent, ≥65 good, ≥50 watch, below that critical. Any metric whose effective value is under 40 is flagged.

Clarity 30%, Context 25%, Constraints 20%, Examples 25%.

## Demo (deterministic, offline)

`./bin/ara2049 demo` — fixed fictional data, same output every run:

| Prompt cards | Clarity | Context | Constraints | Examples | Score | Band |
|---|---|---|---|---|---|---|
| Summarizer | 92 | 84 | 78 | 88 | **86.2** | Excellent |
| Code Reviewer | 88 | 91 | 83 | 76 | **84.8** | Excellent |
| Translator | 85 | 72 | 94 | 69 | **79.6** | Good |
| Brainstormer | 74 | 58 | 41 | 63 | **60.7** | Watch |
| Data Extractor | 90 | 86 | 95 | 92 | **90.5** | Excellent |
| Story Coach | 81 | 77 | 52 | 84 | **75.0** | Good |

## Screenshot

![print](assets/print.png)

## Chart

![grafico](assets/grafico.svg)

## Run it

```sh
./bin/ara2049 demo
./bin/ara2049 score exemplo/items.json
./bin/ara2049 grafico assets/grafico.svg
./bin/ara2049 serve          # http://127.0.0.1:20490
./bin/ara2049 --version
```

The web interface is trilingual (EN/PT/ES) with a visible selector; English is
the default and your choice is saved in `localStorage`.

## API

- `GET /api/health` → `{"ok":true,"agente":"ara2049","porta":20490}`
- `GET /api/demo` → scored demo items as JSON
- `POST /api/score` with `{"items":[{"name":"…", …metrics 0–100}]}` → scored result

## Tests

```sh
make check   # tests (incl. EN/PT/ES i18n) + deterministic chart diff + demo + example
```

## Privacy

The server binds only to `127.0.0.1`. No account, no telemetry, no CDN, no external requests: your inputs never leave this machine.

## Honest limits

Honest limits: prompt scores are heuristics from your ratings, not measurements from a model. This lab calls no AI service; test prompts on your own system. Demo cards are fictional.

## License

MIT © 2026 allyxzs — see [LICENSE](LICENSE).

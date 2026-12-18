# ARA 2049 · Laboratorio de Ingeniería de Prompts

[English](README.md) · [Português](README.pt-BR.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo">

**Apila las tarjetas, afila el prompt.**

Un agente ARA local-first. Se ejecuta solo en tu máquina, con cero dependencias y sin red externa.

## Qué hace

Puntúa patrones de prompt antes de ejecutarlos: claridad, contexto, restricciones y ejemplos convierten un borrador en una tarjeta de laboratorio comparable.

## Cómo funciona la puntuación

Cada elemento recibe 0–100 como media ponderada de sus cuatro métricas (las invertidas cuentan como `100 − valor`). Bandas: ≥80 excelente, ≥65 bueno, ≥50 atención, por debajo crítico. Toda métrica con valor efectivo bajo 40 se marca.

Claridad 30%, Contexto 25%, Restricciones 20%, Ejemplos 25%.

## Demo (determinista, sin conexión)

`./bin/ara2049 demo` — fixed fictional data, same output every run:

| Tarjetas de prompt | Claridad | Contexto | Restricciones | Ejemplos | Score | Band |
|---|---|---|---|---|---|---|
| Summarizer | 92 | 84 | 78 | 88 | **86.2** | Excelente |
| Code Reviewer | 88 | 91 | 83 | 76 | **84.8** | Excelente |
| Translator | 85 | 72 | 94 | 69 | **79.6** | Bueno |
| Brainstormer | 74 | 58 | 41 | 63 | **60.7** | Atención |
| Data Extractor | 90 | 86 | 95 | 92 | **90.5** | Excelente |
| Story Coach | 81 | 77 | 52 | 84 | **75.0** | Bueno |

## Captura de pantalla

![print](assets/print.png)

## Gráfico

![grafico](assets/grafico.svg)

## Cómo ejecutarlo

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

## Pruebas

```sh
make check   # tests (incl. EN/PT/ES i18n) + deterministic chart diff + demo + example
```

## Privacidad

El servidor escucha solo en `127.0.0.1`. Sin cuenta, sin telemetría, sin CDN, sin solicitudes externas: tus entradas nunca salen de esta máquina.

## Límites honestos

Límites honestos: las puntuaciones son heurísticas de tus valoraciones, no mediciones de un modelo. Este laboratorio no llama a ningún servicio de IA; prueba los prompts en tu propio sistema. Las tarjetas de la demo son ficticias.

## Licencia

MIT © 2026 allyxzs — see [LICENSE](LICENSE).

# ARA 2049 · Laboratório de Engenharia de Prompts

[English](README.md) · [Español](README.es.md)

![demo](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="logo">

**Empilhe os cartões, afie o prompt.**

Um agente ARA local-first. Roda só na sua máquina, com zero dependências e sem rede externa.

## O que faz

Pontue padrões de prompt antes de executar: clareza, contexto, restrições e exemplos transformam um rascunho de prompt num cartão de laboratório comparável.

## Como funciona a pontuação

Cada item recebe 0–100 como média ponderada das quatro métricas (métricas invertidas contam como `100 − valor`). Faixas: ≥80 excelente, ≥65 bom, ≥50 atenção, abaixo disso crítico. Qualquer métrica com valor efetivo abaixo de 40 é sinalizada.

Clareza 30%, Contexto 25%, Restrições 20%, Exemplos 25%.

## Demo (determinística, offline)

`./bin/ara2049 demo` — fixed fictional data, same output every run:

| Cartões de prompt | Clareza | Contexto | Restrições | Exemplos | Score | Band |
|---|---|---|---|---|---|---|
| Summarizer | 92 | 84 | 78 | 88 | **86.2** | Excelente |
| Code Reviewer | 88 | 91 | 83 | 76 | **84.8** | Excelente |
| Translator | 85 | 72 | 94 | 69 | **79.6** | Bom |
| Brainstormer | 74 | 58 | 41 | 63 | **60.7** | Atenção |
| Data Extractor | 90 | 86 | 95 | 92 | **90.5** | Excelente |
| Story Coach | 81 | 77 | 52 | 84 | **75.0** | Bom |

## Print da interface

![print](assets/print.png)

## Gráfico

![grafico](assets/grafico.svg)

## Como rodar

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

## Testes

```sh
make check   # tests (incl. EN/PT/ES i18n) + deterministic chart diff + demo + example
```

## Privacidade

O servidor escuta só em `127.0.0.1`. Sem conta, sem telemetria, sem CDN, sem requisições externas: suas entradas nunca saem desta máquina.

## Limites honestos

Limites honestos: pontuações de prompt são heurísticas das suas avaliações, não medições de um modelo. Este laboratório não chama nenhum serviço de IA; teste prompts no seu próprio sistema. Os cartões da demo são fictícios.

## Licença

MIT © 2026 allyxzs — see [LICENSE](LICENSE).

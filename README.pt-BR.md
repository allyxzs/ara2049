# ARA 2049 · Prompt Lab 1.1

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

<img src="assets/logo.svg" width="80" alt="ARA 2049">

**Uma nota melhor pode esconder uma regressão?**

Três melhorias e uma nova falha. B passa em sete das oito tarefas de atendimento, mas troca a data ISO por `05/03/2027`. Abra a regressão para ver as duas respostas e a regra que falhou.

![ARA 2049 · A/B](assets/run-pt.gif)

## Primeiro experimento

Node.js ≥ 22.18 · TypeScript · MIT · Sem dependências de execução

```sh
node src/main.ts serve
```

Abra [127.0.0.1:20490](http://127.0.0.1:20490). Escolha o idioma da interface e o pacote de entradas. Execute, filtre as mudanças, expanda um caso e baixe o JSON. Cada sinal mostra aprovação (alto) ou falha (baixo) pelo número do caso. A prévia inicial não grava histórico.

![Prompt Lab](assets/lab-pt.png)

## Replay e Ollama

**Replay** avalia duas respostas salvas por caso. Os 24 exemplos em [inglês](packs/en.json), [português](packs/pt.json) e [espanhol](packs/es.json) usam dados sintéticos de atendimento. Cobrem extração, triagem, reembolsos, privacidade, datas, moedas, estoque e entrega. Alterar apenas o texto do prompt não muda o resultado do replay.

**Ollama** gera respostas novas. Inicie o Ollama com a nuvem desativada e um modelo local instalado. Selecione Ollama, informe o modelo e edite A e B. O adaptador envia cada prompt seguido de duas quebras de linha e da entrada para `127.0.0.1:11434/api/generate`, em sequência. Temperatura 0, semente 42 e limite de 120 s por chamada. Os resultados podem variar conforme o modelo e o hardware.

```sh
./bin/ara2049 run --pack pt --json report.json --md report.md
./bin/ara2049 history
./bin/ara2049 run --pack pt --model qwen2.5:3b --no-save
```

![A/B · deadline](assets/diff-pt.png)

## CI/CD

```sh
npm test
./bin/ara2049 run --pack exemplo/ci.json --strict --no-save --json report.json
```

Saída **0** indica sucesso, **1** aponta qualquer transição de aprovação para falha e **2** indica erro de configuração ou execução. Com `--strict`, qualquer falha em B retorna 1. As demos integradas retornam 1 de propósito. O [exemplo de CI](exemplo/ci.json) passa. Substitua as respostas pelas saídas reais das duas versões no pipeline ou execute com um modelo local.

## Seu próprio pacote

Baixe um pacote, edite e importe o JSON. Use IDs únicos e duas respostas na ordem A/B. Todas as regras precisam passar. As comparações de texto preservam maiúsculas e espaços. JSON compara os valores interpretados e ignora a ordem das chaves. `maxChars` conta pontos de código Unicode. As regras medem apenas requisitos explícitos.

```json
{
  "name": "Currency",
  "lang": "pt",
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

## Histórico e privacidade

O servidor escuta apenas na máquina local. Sem contas ou telemetria. A CLI e a interface mostram as últimas 30 execuções salvas. Relatórios completos ficam em texto simples em `~/.ara2049/runs` (configure com `ARA2049_HOME`) até você remover os arquivos. Desmarque a gravação ou use `--no-save` para experimentos sensíveis. Exportações e logs podem conter entradas e respostas. Revise antes de compartilhar.

## API · v1.1

- `GET /api/pack?lang=pt` → `{pack, preview}`
- `POST /api/run` · `application/json` → `{"pack": …, "save": false}` · `model` (Ollama)
- `GET /api/history` → JSON
- v1.0 · [Cards](http://127.0.0.1:20490/cards) · `GET /api/health` · `GET /api/demo` · `POST /api/score` → `{"items":[…]}`

A nota manual original pondera clareza (30%), contexto (25%), restrições (20%) e exemplos (25%). Ela permanece separada da validação de respostas.

```sh
./bin/ara2049 demo
./bin/ara2049 score exemplo/items.json
./bin/ara2049 grafico chart.svg
```

[Como contribuir](CONTRIBUTING.md) · [Novidades](CHANGELOG.md) · [MIT](LICENSE) · [allyxzs](https://github.com/allyxzs)

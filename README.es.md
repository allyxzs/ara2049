# ARA 2049 · Prompt Lab 1.1

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

<img src="assets/logo.svg" width="80" alt="ARA 2049">

**¿Una puntuación mejor puede ocultar una regresión?**

Tres mejoras y un nuevo fallo. B supera siete de las ocho tareas de atención al cliente, pero cambia una fecha ISO a `05/03/2027`. Abre la regresión para ver ambas respuestas y la regla que falló.

![ARA 2049 · A/B](assets/run-es.gif)

## Primer experimento

Node.js ≥ 22.18 · TypeScript · MIT · Sin dependencias de ejecución

```sh
node src/main.ts serve
```

Abre [127.0.0.1:20490](http://127.0.0.1:20490). Elige el idioma de la interfaz y el paquete de entradas. Ejecuta, filtra los cambios, abre un caso y descarga el JSON. Cada señal indica éxito (alto) o fallo (bajo) por número de caso. La vista previa inicial no guarda el historial.

![Prompt Lab](assets/lab-es.png)

## Replay y Ollama

**Replay** evalúa dos respuestas guardadas por caso. Los 24 ejemplos en [inglés](packs/en.json), [portugués](packs/pt.json) y [español](packs/es.json) usan datos sintéticos. Cubren extracción, clasificación, reembolsos, privacidad, fechas, monedas, inventario y entrega. Cambiar solo el texto del prompt no cambia el resultado del replay.

**Ollama** genera respuestas nuevas. Inicia Ollama con la nube desactivada y un modelo local instalado. Selecciona Ollama, indica el modelo y edita A y B. El adaptador envía cada prompt seguido de dos saltos de línea y la entrada a `127.0.0.1:11434/api/generate` en secuencia. Temperatura 0, semilla 42 y límite de 120 s por llamada. Los resultados pueden variar según el modelo y el equipo.

```sh
./bin/ara2049 run --pack es --json report.json --md report.md
./bin/ara2049 history
./bin/ara2049 run --pack es --model qwen2.5:3b --no-save
```

![A/B · deadline](assets/diff-es.png)

## CI/CD

```sh
npm test
./bin/ara2049 run --pack exemplo/ci.json --strict --no-save --json report.json
```

El código **0** indica éxito, **1** señala cualquier transición de éxito a fallo y **2** indica un error de configuración o ejecución. Con `--strict`, cualquier fallo en B devuelve 1. Las demos integradas devuelven 1 a propósito. El [ejemplo de CI](exemplo/ci.json) pasa. Sustituye las respuestas por las salidas reales de ambas versiones en tu pipeline o usa un modelo local.

## Tu propio paquete

Descarga un paquete, edítalo e importa el JSON. Usa identificadores únicos y dos respuestas en orden A/B. Todas las reglas deben cumplirse. El texto distingue mayúsculas y espacios. JSON compara valores y omite el orden de las claves del objeto. `maxChars` cuenta puntos de código Unicode. Las reglas solo miden requisitos explícitos.

```json
{
  "name": "Currency",
  "lang": "es",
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

## Historial y privacidad

El servidor solo escucha en la máquina local. Sin cuentas ni telemetría. La CLI y la interfaz muestran las últimas 30 ejecuciones guardadas. Los informes completos quedan en texto plano en `~/.ara2049/runs` (configurable con `ARA2049_HOME`) hasta que elimines los archivos. Desactiva el guardado o usa `--no-save` para datos sensibles. Las exportaciones y los registros pueden contener entradas y respuestas. Revísalos antes de compartir.

## API · v1.1

- `GET /api/pack?lang=es` → `{pack, preview}`
- `POST /api/run` · `application/json` → `{"pack": …, "save": false}` · `model` (Ollama)
- `GET /api/history` → JSON
- v1.0 · [Cards](http://127.0.0.1:20490/cards) · `GET /api/health` · `GET /api/demo` · `POST /api/score` → `{"items":[…]}`

La puntuación manual original pondera claridad (30%), contexto (25%), restricciones (20%) y ejemplos (25%). Se mantiene separada de la validación de respuestas.

```sh
./bin/ara2049 demo
./bin/ara2049 score exemplo/items.json
./bin/ara2049 grafico chart.svg
```

[Cómo contribuir](CONTRIBUTING.md) · [Novedades](CHANGELOG.md) · [MIT](LICENSE) · [allyxzs](https://github.com/allyxzs)

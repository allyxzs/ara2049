# Contributing to ARA 2049

Issues and pull requests are welcome in English, Portuguese and Spanish.
Aceitamos casos de teste em português. También aceptamos casos en español.

## Share a pack

1. Copy [the small CI pack](exemplo/ci.json) to `packs/<language>-<topic>.json`. A standalone pack works by path or browser import.
2. Choose two prompts, realistic inputs and clear expectations. Keep IDs stable and unique. Use invented data and content you can license under MIT. Never commit customer records, credentials or private logs.
3. Include both answers in A/B order. Label their provenance in your PR (handwritten fixture or model, version and settings). Explain why each check matters. Text is case-sensitive. Include at least one negative example.
4. Run `./bin/ara2049 run --pack packs/<language>-<topic>.json --no-save`. Document intentional failures. Add assertions for expected transitions in tests/lab.test.ts.
5. Run `make check` on Node ≥22.18. Describe the expected result and any limitations in the PR.

## Extend the lab

- Add checks in src/lab.ts. Update the type, validation, comparison and all three guides. Keep imported JSON inert. Never run code from a pack.
- Implement a generator with the asynchronous string-to-string interface in src/lab.ts. Test it with an injected transport. Preserve offline replay as the default.
- For interface changes, keep web/lab.js translations aligned. Test keyboard navigation, small screens, pass and fail cases.
- Screenshots and GIFs come from real browser interactions. Optional tooling for `make assets` is Python 3, Pillow, Playwright and its Chromium browser. Use CHROMIUM to specify an existing executable. Captures use a temporary history directory.

Keep changes focused. Explain any runtime dependency or new network access before introducing it.

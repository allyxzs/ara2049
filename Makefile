.PHONY: build test demo grafico serve assets check clean
build:
	./bin/ara2049 --version
test:
	node --test tests/*.test.ts
demo:
	./bin/ara2049 demo
grafico:
	./bin/ara2049 grafico assets/grafico.svg
serve:
	./bin/ara2049 serve
assets:
	python3 tools/make_assets.py
check: test
	./bin/ara2049 grafico /tmp/ara2049-grafico-check.svg
	diff assets/grafico.svg /tmp/ara2049-grafico-check.svg
	./bin/ara2049 demo > /dev/null
	./bin/ara2049 score exemplo/items.json > /dev/null
clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__

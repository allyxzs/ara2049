"""Run from the repo root with Python, Pillow, Playwright and Chromium installed."""
import io
import json
import os
import subprocess
import tempfile
import time
from urllib.request import urlopen

from PIL import Image
from playwright.sync_api import sync_playwright

URL = "http://127.0.0.1:20493"


def capture(page, lang):
    page.click(f'[data-lang="{lang}"]')
    page.select_option("#pack", lang)
    page.wait_for_function("lang => document.querySelector('#source').textContent.startsWith(lang)", arg=lang)
    page.mouse.move(0, 0)
    page.screenshot(path=f"assets/lab-{lang}.png", full_page=True)
    frames = []

    def frame():
        page.mouse.move(0, 0)
        shot = Image.open(io.BytesIO(page.screenshot()))
        frames.append(shot.resize((990, 750), Image.Resampling.LANCZOS))

    frame()
    with page.expect_response(URL + "/api/run"):
        page.click("#run")
    page.wait_for_selector("#run:enabled")
    frame()
    page.click("#filters button:nth-child(3)")
    page.locator("#rows summary").first.click()
    assert "05/03/2027" in page.inner_text(".info")
    frame()
    page.screenshot(path=f"assets/diff-{lang}.png")
    with page.expect_download() as dl:
        page.click("#export")
    assert json.loads(dl.value.path().read_text())["summary"]["regressed"] == 1
    page.click("#filters button:nth-child(2)")
    page.locator("#rows summary").first.click()
    frame()
    page.click("#history")
    page.wait_for_selector("#runs button")
    frame()
    page.locator("#runs button").first.click()
    frame()
    palette = frames[0].convert("RGB").quantize(128)
    frames = [f.convert("RGB").quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
    frames[0].save(f"assets/run-{lang}.gif", save_all=True, append_images=frames[1:],
                   duration=[1100, 1200, 2500, 1900, 1700, 1000], loop=0, optimize=False)


def main():
    with tempfile.TemporaryDirectory() as folder, sync_playwright() as pw:
        server = subprocess.Popen(["node", "src/main.ts", "serve", "--port", "20493"],
                                  env={**os.environ, "ARA2049_HOME": folder})
        try:
            for _ in range(50):
                if server.poll() is not None:
                    raise RuntimeError("Cannot start capture server")
                try:
                    urlopen(URL + "/api/health").close()
                    break
                except OSError:
                    time.sleep(.1)
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                         args=os.getenv("CHROME_ARGS", "").split())
            page = browser.new_page(viewport={"width": 1320, "height": 1000})
            page.set_default_timeout(5000)
            errors = []
            page.on("pageerror", lambda e: errors.append(str(e)))
            page.goto(URL)
            page.wait_for_selector("details")
            for lang in ("en", "pt", "es"):
                capture(page, lang)
            page.set_input_files("#file", "exemplo/ci.json")
            page.wait_for_selector("#source:has-text('corrected date')")
            page.select_option("#mode", "ollama")
            assert page.is_editable("#a")
            page.select_option("#mode", "replay")
            assert not page.is_editable("#a")
            page.set_viewport_size({"width": 375, "height": 820})
            assert page.evaluate("document.body.scrollWidth <= innerWidth")
            assert not errors, errors
            browser.close()
        finally:
            server.terminate()
            server.wait()


if __name__ == "__main__":
    main()

from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5201'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(
    ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5201', '--strictPort'],
    cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup,
)

try:
    for _ in range(100):
        if server.poll() is not None:
            raise RuntimeError('Vite exited before becoming ready')
        try:
            with urllib.request.urlopen(BASE, timeout=1):
                break
        except Exception:
            time.sleep(.2)
    else:
        raise RuntimeError('Vite did not start')

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            headless=True, args=['--no-proxy-server'],
            executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        )
        page = browser.new_page(viewport={'width': 375, 'height': 640}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'{BASE}/tests/motion.html', wait_until='networkidle')
        page.wait_for_timeout(100)

        assert page.locator('.q-switch').evaluate('(el) => getComputedStyle(el).transitionDuration') == '0s'
        switch_thumb = page.locator('.q-switch span')
        assert switch_thumb.evaluate('(el) => getComputedStyle(el).transitionDuration') == '0s'
        assert switch_thumb.evaluate('(el) => getComputedStyle(el).transform') != 'none', 'Reduced motion should preserve the checked switch position without animating it'
        assert page.locator('.q-spinner').evaluate('(el) => getComputedStyle(el).animationName') == 'none'
        logo = page.locator('.q-logo-loader').first
        assert logo.evaluate('(el) => getComputedStyle(el).animationName') == 'none'
        assert logo.evaluate('(el) => getComputedStyle(el).opacity') == '1'
        assert page.locator('.q-loading').get_by_text('Loading report').count() == 1
        assert not errors, errors
        browser.close()

    print('Reduced-motion checks passed: switch state remains visible without movement and loaders stay static.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

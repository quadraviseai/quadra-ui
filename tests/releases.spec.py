from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5206'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5206', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)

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
        browser = playwright.chromium.launch(headless=True, args=['--no-proxy-server'], executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
        for width in (320, 768, 1280):
            page = browser.new_page(viewport={'width': width, 'height': 820})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(f'{BASE}/#releases', wait_until='networkidle')
            assert page.get_by_role('heading', name='A calmer focus, still easy to find.').is_visible()
            assert page.get_by_role('heading', name='Version 0.2.1').is_visible()
            assert page.locator('.release-page__status--published').is_visible()
            assert page.get_by_text('Latest on npm').is_visible()
            assert page.locator('.release-page__latest').get_by_text('Version 0.2.1').is_visible()
            assert page.get_by_text('npm install @quadravise/quadraui@0.2.1').is_visible()

            page.get_by_role('link', name='v0.2.0 Published on npm').click()
            assert page.url.endswith('#releases/0.2.0')
            assert page.get_by_role('heading', name='A fuller visual language for every product.').is_visible()
            assert page.get_by_role('heading', name='Version 0.2.0').is_visible()
            assert page.locator('.release-page__status--published').is_visible()
            assert page.get_by_text('npm install @quadravise/quadraui@0.2.0').is_visible()

            page.get_by_role('link', name='v0.1.2 Published on npm').click()
            assert page.url.endswith('#releases/0.1.2')
            assert page.get_by_role('heading', name='Version 0.1.2').is_visible()
            assert page.get_by_role('heading', name='Ready for the realities of product work.').is_visible()
            assert page.locator('.release-page__status--published').is_visible()
            assert page.get_by_text('npm install @quadravise/quadraui@0.1.2').is_visible()

            page.get_by_role('link', name='v0.1.1 Published on npm').click()
            assert page.url.endswith('#releases/0.1.1')
            assert page.get_by_role('heading', name='Version 0.1.1').is_visible()
            assert page.get_by_role('heading', name='Easier to find, easier to adopt.').is_visible()
            assert page.get_by_text('npm install @quadravise/quadraui@0.1.1').is_visible()

            page.get_by_role('link', name='v0.1.0 Initial release').click()
            assert page.url.endswith('#releases/0.1.0')
            assert page.get_by_role('heading', name='Version 0.1.0').is_visible()
            assert page.get_by_role('heading', name='A shared starting point for every product.').is_visible()

            page.goto(f'{BASE}/#releases/0.2.0', wait_until='networkidle')
            assert page.get_by_role('heading', name='Version 0.2.0').is_visible()
            overflow = page.evaluate('''() => [...document.querySelectorAll("body *")].filter(el => { const r = el.getBoundingClientRect(); return r.right > innerWidth + 1 && getComputedStyle(el).position !== "fixed"; }).map(el => `${el.tagName}.${el.className} right=${Math.round(el.getBoundingClientRect().right)} width=${Math.round(el.getBoundingClientRect().width)}`).slice(0, 8)''')
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow at {width}px: {overflow}'
            assert not errors, errors
            if width == 1280:
                page.screenshot(path=str(ROOT / 'artifacts' / 'release-notes-preview.png'), full_page=True)
            page.close()
        browser.close()
    print('Release notes passed: version selection, direct links, published states, install command, and 320/768/1280px widths.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

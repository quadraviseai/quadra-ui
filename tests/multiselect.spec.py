from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5196'
startup = subprocess.STARTUPINFO(); startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5196', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Vite server exited before becoming ready')
        try:
            with urllib.request.urlopen(BASE, timeout=1): break
        except Exception: time.sleep(.2)
    else: raise RuntimeError('Vite did not start')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-proxy-server'], executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
        for width in (320, 375):
            page = browser.new_page(viewport={'width':width,'height':600}, is_mobile=True, has_touch=True)
            errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
            page.goto(BASE + '/tests/multiselect.html', wait_until='networkidle')
            field = page.get_by_role('combobox', name='Members'); field.focus()
            popup = page.get_by_role('listbox', name='Members options'); popup.wait_for(state='visible')
            assert popup.get_attribute('aria-multiselectable') == 'true'
            assert popup.evaluate("el => el.closest('[style*=overflow]') === null")
            box = popup.bounding_box(); assert box and box['x'] >= 0 and box['y'] >= 0 and box['x'] + box['width'] <= width + 1 and box['y'] + box['height'] <= 601, str(box)
            field.press('ArrowDown'); field.press('Enter'); assert page.get_by_test_id('value').inner_text() == 'a'
            field.press('ArrowDown'); field.press('Enter'); assert page.get_by_test_id('value').inner_text() == 'a,c', 'Arrow keys must skip disabled options'
            assert page.locator('input[type=hidden][name=members]').count() == 2
            assert page.locator('form').evaluate("el => new FormData(el).getAll('members')") == ['a', 'c']
            field.fill('dia'); assert page.get_by_role('option').count() == 1
            page.get_by_role('option', name='Diana').tap(); assert page.get_by_test_id('value').inner_text() == 'a,c,d'
            field.press('Escape'); assert field.get_attribute('aria-expanded') == 'false'
            page.get_by_role('button', name='Remove Alice').tap(); assert page.get_by_test_id('value').inner_text() == 'c,d'
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            assert not errors, errors
            page.close()
        browser.close()
        print('MultiSelect passed: mobile positioning, keyboard, touch, filtering, selection, removal and form submission.')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()

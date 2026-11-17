from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5194'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5194', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Vite server exited before becoming ready')
        try:
            with urllib.request.urlopen(BASE, timeout=1): break
        except Exception: time.sleep(.2)
    else: raise RuntimeError('Vite did not start')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--no-proxy-server'], executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
        page = browser.new_page(viewport={'width': 900, 'height': 700})
        page.goto(BASE + '/?component=Combobox#playground', wait_until='networkidle')
        field = page.get_by_role('combobox', name='Assignee')
        field.focus()
        assert field.get_attribute('aria-expanded') == 'true'
        field.fill('sam')
        assert page.get_by_role('option').count() == 1
        assert page.get_by_role('option', name='Sam Lee Engineering').is_visible()
        field.press('ArrowDown')
        assert field.get_attribute('aria-activedescendant')
        field.press('Enter')
        assert field.input_value() == 'Sam Lee'
        assert field.get_attribute('aria-expanded') == 'false'
        field.press('ArrowDown')
        field.press('Escape')
        assert field.get_attribute('aria-expanded') == 'false'
        page.goto(BASE + '/tests/combobox.html', wait_until='networkidle')
        field = page.get_by_role('combobox', name='Owner')
        assert page.get_by_role('combobox', name='Locked').is_disabled()
        field.focus()
        popup = page.get_by_role('listbox')
        assert popup.is_visible()
        assert popup.evaluate("el => el.closest('[style*=overflow]') === null"), 'Listbox is clipped by the parent'
        disabled = page.get_by_role('option', name='Beta')
        assert disabled.get_attribute('aria-disabled') == 'true'
        field.press('ArrowDown')
        field.press('ArrowDown')
        active_id = field.get_attribute('aria-activedescendant')
        assert page.locator('[id="' + active_id + '"]').inner_text() == 'Charlie', 'Keyboard navigation must skip disabled option'
        field.press('Enter')
        assert page.get_by_test_id('value').inner_text() == 'c'
        field.fill('missing')
        assert page.get_by_text('No results found.').is_visible()
        field.press('Escape')
        assert field.input_value() == 'Charlie', 'Escape should restore selection'
        assert field.get_attribute('aria-expanded') == 'false'
        # Open near the viewport bottom: the menu must fit by flipping or scrolling.
        page.evaluate('window.scrollTo(0, 0)')
        page.locator('.q-combobox').first.evaluate("el => el.parentElement.style.marginTop = '620px'")
        field.scroll_into_view_if_needed()
        field.focus()
        field.press('ArrowDown')
        popup = page.get_by_role('listbox')
        popup.wait_for(state='visible')
        box = popup.bounding_box()
        assert box and box['x'] >= 0 and box['y'] >= 0 and box['x'] + box['width'] <= 901 and box['y'] + box['height'] <= 701, str(box)
        browser.close()
        print('Combobox browser checks passed: filtering, keyboard selection, disabled options, Escape, clipping and viewport positioning.')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()

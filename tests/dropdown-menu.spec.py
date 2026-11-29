from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5199'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(
    ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5199', '--strictPort'],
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
        for width in (320, 375, 768):
            page = browser.new_page(viewport={'width': width, 'height': 640}, is_mobile=width < 500, has_touch=width < 500)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(f'{BASE}/tests/dropdown-menu.html', wait_until='networkidle')
            trigger = page.get_by_role('button', name='Project actions')
            trigger.focus()
            page.keyboard.press('ArrowDown')
            menu = page.get_by_role('menu', name='Project actions')
            menu.wait_for(state='visible')
            assert trigger.get_attribute('aria-haspopup') == 'menu'
            assert trigger.get_attribute('aria-expanded') == 'true'
            open_item = page.get_by_role('menuitem', name='Open project')
            assert open_item.evaluate('(el) => document.activeElement === el')
            assert open_item.get_attribute('tabindex') == '-1'

            page.keyboard.press('ArrowDown')
            export_item = page.get_by_role('menuitem', name='Export project')
            assert export_item.evaluate('(el) => document.activeElement === el'), 'ArrowDown should skip disabled items'
            page.keyboard.press('ArrowUp')
            assert open_item.evaluate('(el) => document.activeElement === el')
            page.keyboard.press('ArrowUp')
            delete_item = page.get_by_role('menuitem', name='Delete project')
            assert delete_item.evaluate('(el) => document.activeElement === el'), 'ArrowUp should wrap to the last enabled item'
            page.keyboard.press('Home')
            assert open_item.evaluate('(el) => document.activeElement === el')
            page.keyboard.press('End')
            assert delete_item.evaluate('(el) => document.activeElement === el')
            page.keyboard.press('e')
            assert export_item.evaluate('(el) => document.activeElement === el'), 'Typeahead should focus a matching action'
            page.keyboard.press('Enter')
            assert not menu.is_visible()
            assert trigger.get_attribute('aria-expanded') == 'false'
            assert trigger.evaluate('(el) => document.activeElement === el'), 'Selecting an item should restore trigger focus'
            assert page.get_by_test_id('selected').inner_text() == 'export'

            page.keyboard.press('ArrowUp')
            page.get_by_role('menu').wait_for(state='visible')
            assert delete_item.evaluate('(el) => document.activeElement === el'), 'ArrowUp on the trigger should open at the last action'
            page.keyboard.press('Escape')
            assert not page.get_by_role('menu').count()
            assert trigger.evaluate('(el) => document.activeElement === el'), 'Escape should restore trigger focus'

            trigger.click()
            outside = page.get_by_role('button', name='Outside action')
            outside.click()
            assert not page.get_by_role('menu').count()
            assert outside.evaluate('(el) => document.activeElement === el'), 'Outside interaction must not steal focus'
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow at {width}px'
            assert not errors, errors
            page.close()
        browser.close()

    print('DropdownMenu passed: semantics, keyboard navigation, typeahead, focus restoration, outside click, and responsive widths.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

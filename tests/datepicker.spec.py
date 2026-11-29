from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5202'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(
    ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5202', '--strictPort'],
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
            page = browser.new_page(viewport={'width': width, 'height': 700}, is_mobile=width < 500, has_touch=width < 500)
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(f'{BASE}/tests/datepicker.html', wait_until='networkidle')
            trigger = page.locator('.q-date-trigger')
            trigger.click()
            calendar = page.get_by_role('grid')
            calendar.wait_for(state='visible')
            assert page.get_by_role('columnheader').all_text_contents() == ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

            def day(day_id):
                return page.locator(f'[id$="-day-{day_id}"]')

            selected = day('2024-04-15')
            assert selected.get_attribute('tabindex') == '0'
            assert selected.evaluate('(el) => document.activeElement === el'), 'Opening should focus the selected date'
            assert page.locator('.q-date-table button[tabindex="0"]').count() == 1, 'Calendar should expose one tab stop'

            page.keyboard.press('ArrowRight')
            page.wait_for_function("document.activeElement?.id.endsWith('day-2024-04-16')")
            assert day('2024-04-16').evaluate('(el) => document.activeElement === el')
            page.keyboard.press('ArrowDown')
            assert day('2024-04-23').evaluate('(el) => document.activeElement === el')
            page.keyboard.press('Home')
            assert day('2024-04-22').evaluate('(el) => document.activeElement === el'), 'Home should move to Monday with this locale configuration'
            page.keyboard.press('End')
            assert day('2024-04-28').evaluate('(el) => document.activeElement === el')
            page.keyboard.press('PageUp')
            assert day('2024-03-28').evaluate('(el) => document.activeElement === el')
            page.keyboard.press('Shift+PageDown')
            assert day('2025-03-28').evaluate('(el) => document.activeElement === el')
            page.keyboard.press('PageDown')
            assert day('2025-04-28').evaluate('(el) => document.activeElement === el')
            assert page.locator('#' + calendar.get_attribute('aria-labelledby')).inner_text() == 'April 2025'

            page.get_by_role('button', name='Wednesday, 30 April 2025').click()
            assert page.get_by_test_id('value').inner_text() == '2025-04-30'
            assert page.locator('form').evaluate("form => new FormData(form).get('deliveryDate')") == '2025-04-30'
            assert not page.get_by_role('grid').count()
            assert trigger.evaluate('(el) => document.activeElement === el'), 'Selecting a day should restore trigger focus'

            trigger.click()
            page.keyboard.press('Escape')
            assert not page.get_by_role('grid').count()
            assert trigger.evaluate('(el) => document.activeElement === el'), 'Escape should restore trigger focus'
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow at {width}px'
            assert not errors, errors
            page.close()
        browser.close()

    print('DatePicker passed: locale/week start, roving focus, arrow/Home/End/Page keys, form value, Escape, and responsive widths.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

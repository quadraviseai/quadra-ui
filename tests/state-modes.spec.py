from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5203'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(
    ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5203', '--strictPort'],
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
        page = browser.new_page(viewport={'width': 375, 'height': 760})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'{BASE}/tests/state-modes.html', wait_until='networkidle')

        page.get_by_role('tab', name='Controlled settings').click()
        assert page.get_by_test_id('controlled-tab').inner_text() == 'settings'
        assert page.get_by_role('tabpanel', name='Controlled settings').is_visible()
        page.get_by_role('tab', name='Settings', exact=True).click()
        assert page.get_by_role('tabpanel', name='Settings', exact=True).is_visible(), 'Tabs should update internally when defaultValue is used'

        combo = page.get_by_role('combobox', name='Owner')
        combo.fill('Beta')
        combo.press('ArrowDown')
        combo.press('Enter')
        assert page.locator('form').evaluate("form => new FormData(form).get('owner')") == 'beta'
        assert page.get_by_test_id('combo-change').inner_text() == 'beta'

        multi = page.get_by_role('combobox', name='Members')
        multi.fill('Beta')
        multi.press('ArrowDown')
        multi.press('Enter')
        assert page.locator('form').evaluate("form => new FormData(form).getAll('members')") == ['alpha', 'beta']
        assert page.get_by_test_id('multi-change').inner_text() == 'alpha,beta'
        multi.press('Escape')

        date_trigger = page.get_by_role('button', name='Due date 15 Apr 2024')
        date_trigger.click()
        page.get_by_role('button', name='Tuesday, 16 April 2024').click()
        assert page.locator('form').evaluate("form => new FormData(form).get('dueDate')") == '2024-04-16'
        assert page.get_by_test_id('date-change').inner_text() == '2024-04-16'

        menu_trigger = page.get_by_role('button', name='Actions')
        menu_trigger.click()
        assert page.get_by_test_id('menu-open').inner_text() == 'true'
        page.get_by_role('menuitem', name='Archive').click()
        assert page.get_by_test_id('menu-open').inner_text() == 'false'
        assert page.get_by_test_id('menu-action').inner_text() == 'archive'
        assert not errors, errors
        browser.close()

    print('Controlled/uncontrolled state checks passed for Tabs, Combobox, MultiSelect, DatePicker, and DropdownMenu.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

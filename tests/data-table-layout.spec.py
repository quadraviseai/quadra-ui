from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5203'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5203', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)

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
        for width in (320, 375, 768):
            page = browser.new_page(viewport={'width': width, 'height': 700})
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(f'{BASE}/tests/data-table-layout.html', wait_until='networkidle')
            grid = page.get_by_test_id('grid')
            count = grid.locator(':scope > *').count()
            assert count == 3
            first_top = grid.locator(':scope > *').nth(0).evaluate('(el) => el.getBoundingClientRect().top')
            second_top = grid.locator(':scope > *').nth(1).evaluate('(el) => el.getBoundingClientRect().top')
            assert (first_top == second_top) == (width == 768), f'Grid should fit columns to its parent at {width}px'
            stack = page.get_by_test_id('stack')
            if width < 500:
                page.wait_for_function("document.querySelector('[data-testid=stack]').dataset.compact === 'true'")
                assert stack.evaluate("el => getComputedStyle(el).flexDirection") == 'column'
            else:
                assert stack.evaluate("el => getComputedStyle(el).flexDirection") == 'row'
            assert page.locator('.q-data-table--sticky .q-table-wrap').count() == 1
            assert not page.get_by_role('columnheader', name='Amount').count()
            page.get_by_text('Columns', exact=True).click()
            page.get_by_role('checkbox', name='Amount').check()
            assert page.get_by_role('columnheader', name='Amount').is_visible()
            page.get_by_role('checkbox', name='Select row 1').check()
            assert page.get_by_test_id('selected').inner_text() == '1'
            assert page.get_by_role('button', name='Archive 1').is_visible()
            page.get_by_role('button', name='Page 2').click()
            assert page.get_by_role('row').filter(has_text='Gamma').count() == 1
            page.get_by_role('button', name='Page 1').click()
            with page.expect_download() as download_info:
                page.get_by_role('button', name='Export CSV').click()
            download = download_info.value
            assert download.suggested_filename.endswith('.csv')
            contents = download.path().read_text(encoding='utf-8-sig')
            assert 'Name' in contents and 'Amount' in contents
            assert "'=SUM(1,1)" in contents, 'CSV export neutralizes spreadsheet formula input'
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow at {width}px'
            assert not errors, errors
            page.close()
        browser.close()
    print('DataTable and layout passed: width-aware fixed-column grid, measured Stack collapse, column visibility, sticky mode, selection/bulk action, server pagination, formula-safe CSV, and 320/375/768px overflow checks.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

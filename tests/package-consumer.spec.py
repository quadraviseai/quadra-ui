from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5205'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5205', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)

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
            page.goto(f'{BASE}/artifacts/release-consumer/consumer.html', wait_until='networkidle')
            assert page.get_by_role('heading', name='Consumer smoke').is_visible(), errors
            page.locator('input[name="password"]').fill('release-smoke')
            assert page.get_by_role('group', name='Verification code').is_visible()
            assert page.locator('input[name="verificationCode"]').count() == 1
            page.get_by_role('checkbox', name='Select row u1').check()
            assert page.get_by_test_id('selected').inner_text() == 'u1'
            page.get_by_role('button', name='Confirm action').click()
            assert page.get_by_role('dialog', name='Confirm release?').is_visible()
            page.get_by_role('button', name='Confirm', exact=True).click()
            assert not page.get_by_role('dialog').count()
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Page overflow at {width}px'
            assert not errors, errors
            page.close()
        browser.close()
    print('Installed tarball browser smoke passed at 320/375/768px: package CSS, layout, OTPInput, PasswordInput, row selection and ConfirmDialog.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

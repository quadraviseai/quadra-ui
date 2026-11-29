from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5204'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5204', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)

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
            page.goto(f'{BASE}/tests/product-controls.html', wait_until='networkidle')
            password = page.locator('input[name="secret"]')
            assert password.get_attribute('type') == 'password'
            password.fill('sensitive-value')
            page.get_by_role('button', name='Show password').click()
            assert password.get_attribute('type') == 'text'
            assert password.input_value() == 'sensitive-value'
            assert page.locator('form').evaluate("form => new FormData(form).get('secret')") == 'sensitive-value'
            first_digit = page.get_by_label('Verification code, digit 1 of 6')
            first_digit.focus()
            page.keyboard.type('123456')
            assert page.get_by_test_id('otp-value').inner_text() == '123456'
            assert page.locator('form').evaluate("form => new FormData(form).get('verificationCode')") == '123456'
            first_digit.evaluate("el => { const data = new DataTransfer(); data.setData('text', '987654'); el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: data })); }")
            assert page.get_by_test_id('otp-value').inner_text() == '987654'
            page.evaluate("document.documentElement.dir = 'rtl'")
            toggle = page.get_by_role('button', name='Hide password')
            toggle_box = toggle.bounding_box()
            password_box = password.bounding_box()
            assert toggle_box and password_box and toggle_box['x'] + toggle_box['width'] < password_box['x'] + password_box['width'] / 2, 'Password toggle should follow the RTL inline end'
            page.emulate_media(forced_colors='active')
            toggle.focus()
            page.keyboard.press('Shift+Tab')
            focus_style = password.evaluate("el => getComputedStyle(el).outlineWidth + '/' + getComputedStyle(el).outlineStyle")
            assert focus_style == '2px/solid', f'Forced-colors focus indicator missing: {focus_style}'
            page.emulate_media(forced_colors='none')
            page.get_by_role('button', name='Open confirmation').click()
            dialog = page.get_by_role('dialog', name='Delete project?')
            page.get_by_role('button', name='Delete').click()
            assert page.get_by_role('alert').inner_text() == 'Please retry.'
            assert dialog.is_visible()
            page.get_by_role('button', name='Delete').click()
            page.wait_for_function("!document.querySelector('dialog')?.open")
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
            assert not errors, errors
            page.close()
        browser.close()
    print('OTPInput, PasswordInput, and ConfirmDialog passed: code entry/paste/form submission, visibility toggle, async retry/success, RTL positioning, forced-colors focus, and responsive widths.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

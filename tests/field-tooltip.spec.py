from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5200'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(
    ['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5200', '--strictPort'],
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
        page = browser.new_page(viewport={'width': 375, 'height': 640})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(f'{BASE}/tests/field-tooltip.html', wait_until='networkidle')

        field = page.get_by_role('textbox', name='Work email')
        assert field.get_attribute('id') == 'work-email', 'Field should preserve a consumer-supplied control id'
        assert field.get_attribute('aria-invalid') == 'true', 'Field should preserve consumer invalid state when no Field error is supplied'
        described_by = field.get_attribute('aria-describedby').split()
        assert set(described_by) == {'external-note', 'work-email-description'}
        assert page.locator('#work-email-description').inner_text() == 'Enter your company email.'
        assert page.locator('label[for="work-email"]').inner_text() == 'Work email'

        invalid_focus = field.evaluate('(el) => { el.focus(); const style = getComputedStyle(el); return { outline: style.outlineStyle, shadow: style.boxShadow, border: style.borderColor }; }')
        assert invalid_focus['outline'] == 'none', f'Invalid input should not use a harsh outline: {invalid_focus}'
        assert '194, 65, 12' not in invalid_focus['shadow'], 'Invalid input focus halo should use the error color'
        assert invalid_focus['shadow'] != 'none', 'Invalid input still needs a visible focus indicator'
        assert invalid_focus['border'] == 'rgb(184, 63, 63)', f'Focus must preserve the invalid border: {invalid_focus}'

        valid_field = page.get_by_role('textbox', name='Project name')
        valid_focus = valid_field.evaluate('(el) => { el.focus(); const style = getComputedStyle(el); return { outline: style.outlineStyle, shadow: style.boxShadow, border: style.borderColor }; }')
        assert valid_focus['outline'] == 'none', f'Input should use the softer focus treatment: {valid_focus}'
        assert valid_focus['shadow'] != 'none' and '194, 65, 12' in valid_focus['shadow'], f'Input focus halo should use the QuadraUI accent: {valid_focus}'
        assert valid_focus['border'] == 'rgb(194, 65, 12)', f'Input focus border should use the QuadraUI accent: {valid_focus}'

        tooltip_button = page.get_by_role('button', name='Help action', description='Opens the project help panel.')
        description_id = tooltip_button.get_attribute('aria-describedby').split()[0]
        assert page.locator(f'#{description_id}').inner_text() == 'Opens the project help panel.'
        assert page.locator(f'#{description_id}').evaluate('(el) => getComputedStyle(el).clipPath') == 'inset(50%)', 'Tooltip description should remain visually hidden before activation'
        tooltip_button.focus()
        visual_tooltip = page.locator('.q-tooltip.q-floating')
        visual_tooltip.wait_for(state='visible')
        assert visual_tooltip.get_attribute('aria-hidden') == 'true', 'Visible tooltip text should not be announced twice'
        assert page.get_by_role('button', name='Help action', description='Opens the project help panel.').count() == 1
        assert not errors, errors
        browser.close()

    print('Field and Tooltip passed: label/id association, merged descriptions, invalid-state preservation, and stable tooltip description.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

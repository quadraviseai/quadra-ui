from pathlib import Path
import json
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5207'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5207', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)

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
        fixture = browser.new_page(viewport={'width': 800, 'height': 700})
        errors = []
        fixture.on('pageerror', lambda error: errors.append(str(error)))
        fixture.goto(f'{BASE}/tests/icons.html', wait_until='networkidle')
        icon_total = fixture.locator('[data-testid="all-icons"] svg').count()
        assert icon_total >= 100, f'Expected a broad icon pack, found {icon_total}'
        coverage = json.loads(fixture.locator('[data-testid="group-coverage"]').inner_text())
        assert coverage['total'] == coverage['grouped'] and not coverage['duplicates'] and not coverage['missing'] and not coverage['unknown'], coverage
        assert fixture.locator('[data-testid="settings-icon"] path').count() == 1
        assert fixture.locator('[data-testid="zap-icon"] path').count() == 1
        assert fixture.locator('[data-testid="pin-icon"] path').count() == 2
        assert fixture.locator('[data-testid="rocket-icon"] path').count() == 4
        zoom_out_path = fixture.locator('[data-testid="zoom-out-icon"] path').get_attribute('d')
        assert zoom_out_path == 'm16 16 5 5M8 11h6', f'ZoomOut must show a minus-only lens: {zoom_out_path}'
        assert fixture.locator('[data-testid="decorative"]').get_attribute('aria-hidden') == 'true'
        assert fixture.locator('[data-testid="named"]').get_attribute('role') == 'img'
        assert fixture.get_by_role('img', name='Find things').is_visible()
        assert fixture.locator('[data-testid="named"]').get_attribute('width') == '20'
        assert fixture.locator('[data-testid="ref-icon"]').get_attribute('class') == 'custom-icon'
        assert fixture.locator('[data-testid="ref-status"]').inner_text() == 'true'
        assert not errors, errors
        fixture.close()

        nav_page = browser.new_page(viewport={'width': 1280, 'height': 820})
        nav_page.goto(f'{BASE}/#docs', wait_until='networkidle')
        nav_page.locator('.sidebar').get_by_role('button', name='Icons').click()
        assert nav_page.url.endswith('#icons')
        assert nav_page.get_by_role('heading', name='One clear visual language.').is_visible()
        nav_page.close()

        for route, promo in (('', 'A clear visual language, down to the icons.'), ('#docs', 'Icons, ready to use.'), ('#playground', 'Need icons for your interface?'), ('#releases', None)):
            page = browser.new_page(viewport={'width': 375, 'height': 820})
            page.goto(f'{BASE}/{route}', wait_until='networkidle')
            assert page.get_by_role('link', name='Icons', exact=True).is_visible(), f'Icon navigation missing on {route or "home"}'
            if promo:
                assert page.get_by_text(promo, exact=True).is_visible(), f'Icon promotion missing on {route or "home"}'
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow on {route or "home"}'
            page.get_by_role('link', name='Icons', exact=True).click()
            assert page.url.endswith('#icons'), f'Icon navigation failed from {route or "home"}'
            page.close()

        for width in (320, 375, 768, 1280):
            page = browser.new_page(viewport={'width': width, 'height': 820})
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.goto(f'{BASE}/#icons', wait_until='networkidle')
            assert page.get_by_role('heading', name='One clear visual language.').is_visible()
            assert page.locator('.icon-gallery__card').count() == icon_total
            assert page.get_by_role('button', name='Icons').get_attribute('class') == 'active'
            page.get_by_role('button', name='32').click()
            assert page.locator('.icon-gallery__preview svg').first.get_attribute('width') == '32'
            search = page.get_by_role('textbox', name='Search icons')
            search.fill('calendar')
            assert page.locator('.icon-gallery__card').count() == 1
            assert page.get_by_text('1 icon found').is_visible()
            assert page.get_by_text('Calendar', exact=True).is_visible()
            page.context.grant_permissions(['clipboard-read', 'clipboard-write'], origin=BASE)
            page.get_by_role('button', name='Copy Calendar icon usage').click()
            page.get_by_role('button', name='Copied Calendar icon usage').wait_for()
            copied = page.evaluate('navigator.clipboard.readText()').replace('\r\n', '\n')
            assert copied == "import { CalendarIcon } from '@quadravise/quadraui/icons';\n\n<CalendarIcon aria-label=\"Calendar\" />", repr(copied)
            search.fill('no-such-icon')
            assert page.get_by_text('No icons match "no-such-icon"').is_visible()
            search.fill('')
            assert page.locator('.icon-gallery__card').count() == icon_total
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'Horizontal overflow at {width}px'
            assert not errors, errors
            if width == 1280:
                page.screenshot(path=str(ROOT / 'artifacts' / 'icon-gallery-preview.png'), full_page=True)
            page.close()
        browser.close()
    print('QuadraUI icons passed: SVG exports, accessible naming, forwarded props/ref, searchable gallery, size controls, direct route, and 320/375/768/1280px layouts.')
finally:
    server.terminate()
    try:
        server.wait(timeout=5)
    except subprocess.TimeoutExpired:
        server.kill()

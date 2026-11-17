"""Exercise theme tokens and contrast on a small product-like page."""
from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5196'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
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
        page = browser.new_page(viewport={'width':320,'height':700})
        errors=[]
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(BASE + '/tests/theme-fixture.html',wait_until='networkidle')
        page.add_style_tag(content='*,*::before,*::after{transition:none!important;animation:none!important}')
        page.evaluate("document.documentElement.setAttribute('data-q-theme','dark')")
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Theme fixture horizontally overflows at 320px'
        primary=page.get_by_role('button',name='Primary action')
        assert primary.evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(194, 65, 12)'
        assert page.locator('.q-combobox-input').evaluate('e => getComputedStyle(e).fontSize') == '16px', 'Mobile text fields should avoid iOS focus zoom'
        # A product's theme override must reach controls, including under the dark theme.
        page.evaluate("document.documentElement.style.setProperty('--q-brand','#6d28d9')")
        expect(primary).to_have_css('background-color', 'rgb(109, 40, 217)')
        page.evaluate("document.documentElement.style.removeProperty('--q-brand')")
        expect(primary).to_have_css('background-color', 'rgb(194, 65, 12)')
        # Check text against its effective painted background, including inherited surfaces.
        contrast_js = '''e => {
          const parse=s=>{let a=s.match(/[\\d.]+/g);return a?a.slice(0,3).map(Number):[0,0,0]};
          const lum=c=>{let a=c.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
          const fg=parse(getComputedStyle(e).color);let p=e,bg;
          while(p){const c=getComputedStyle(p).backgroundColor;if(c!=='rgba(0, 0, 0, 0)' && c!=='transparent'){bg=parse(c);break}p=p.parentElement}
          const a=lum(fg),b=lum(bg||[255,255,255]);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
        }'''
        for selector in ['.q-button--primary','.q-button--secondary','.q-field__error','.q-combobox-error','.q-badge--success','.q-alert--success','.q-upload__instructions strong','.q-tabs-list button[aria-selected=true]']:
            ratio=page.locator(selector).first.evaluate(contrast_js)
            assert ratio >= 4.5, f'{selector} dark contrast {ratio:.2f}'
        page.get_by_role('combobox',name='Owner').click()
        box=page.get_by_role('listbox').bounding_box()
        assert box and box['x']>=0 and box['x']+box['width']<=320 and box['y']>=0 and box['y']+box['height']<=700, str(box)
        assert page.locator('.q-combobox-popup').evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(30, 41, 59)'
        page.keyboard.press('Escape')
        page.get_by_role('button',name='Show toast').click()
        toast=page.locator('.q-toast-item')
        toast.wait_for(state='visible')
        assert toast.evaluate("e => getComputedStyle(e).backgroundColor") == 'rgb(30, 41, 59)'
        for _ in range(10): page.get_by_role('button',name='Show toast').dispatch_event('click')
        stack=page.locator('.q-toast-stack')
        box=stack.bounding_box()
        assert box and box['y'] >= 0 and box['height'] <= 700, f'Toast stack escapes viewport: {box}'
        assert stack.evaluate('e => e.scrollHeight > e.clientHeight'), 'Overflowing notices should remain scrollable'
        page.evaluate("document.documentElement.removeAttribute('data-q-theme')")
        page.set_viewport_size({'width':375,'height':700})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), 'Theme fixture horizontally overflows at 375px'
        for selector in ['.q-button--primary','.q-button--secondary','.q-field__error','.q-combobox-error','.q-badge--success','.q-alert--success']:
            ratio=page.locator(selector).first.evaluate(contrast_js)
            assert ratio >= 4.5, f"{selector} light contrast {ratio:.2f}: {page.locator(selector).first.evaluate('e => [getComputedStyle(e).color,getComputedStyle(e).backgroundColor]')}"
        assert not errors, errors
        browser.close()
        print('Theme checks passed: dark tokens, brand override, contrast, 320px reflow, popup and toast.')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()

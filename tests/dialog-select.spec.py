from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
BASE = 'http://127.0.0.1:5197'
startup = subprocess.STARTUPINFO(); startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node',str(ROOT/'node_modules/vite/bin/vite.js'),'--configLoader','runner','--host','127.0.0.1','--port','5197','--strictPort'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,startupinfo=startup)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Vite exited')
        try:
            with urllib.request.urlopen(BASE,timeout=1): break
        except Exception: time.sleep(.2)
    else: raise RuntimeError('Vite did not start')
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True,args=['--no-proxy-server'],executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
        for width in (320,375,900):
            page=browser.new_page(viewport={'width':width,'height':600})
            errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
            page.goto(BASE+'/tests/dialog-select.html',wait_until='networkidle');page.get_by_role('button',name='Open dialog').click()
            dialog=page.locator('dialog')
            for name,expected in [('Owner','v0|'),('Members','v0|v0')]:
                field=page.get_by_role('combobox',name=name);field.scroll_into_view_if_needed();field.focus()
                popup=page.get_by_role('listbox',name=f'{name} options');popup.wait_for(state='visible')
                page.wait_for_timeout(200)
                coords=popup.evaluate('el => { const d = el.closest("dialog").getBoundingClientRect(); const p = el.parentElement.getBoundingClientRect(); return { left:p.left, right:p.right, top:p.top, bottom:p.bottom, dl:d.left, dr:d.right, dt:d.top, db:d.bottom }; }')
                assert coords['left'] >= coords['dl'] and coords['right'] <= coords['dr'] and coords['top'] >= coords['dt'] and coords['bottom'] <= coords['db'], str(coords)
                field.press('ArrowDown');field.press('Enter');assert page.get_by_test_id('value').inner_text()==expected
                if name=='Members': field.press('Escape')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth');assert not errors,errors
            page.close()
        browser.close();print('Dialog-contained Combobox and MultiSelect passed viewport/scrollport, keyboard and selection checks at 320, 375 and 900px.')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()

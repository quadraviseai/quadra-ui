from pathlib import Path
import subprocess, time, urllib.request
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE='http://127.0.0.1:5197'
startup=subprocess.STARTUPINFO(); startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server=subprocess.Popen(['node',str(ROOT/'node_modules/vite/bin/vite.js'),'--configLoader','runner','--host','127.0.0.1','--port','5197','--strictPort'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,startupinfo=startup)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Vite exited')
        try:
            with urllib.request.urlopen(BASE,timeout=1): break
        except Exception: time.sleep(.2)
    else: raise RuntimeError('Vite did not start')
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=['--no-proxy-server'],executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
        for width in (320,375,1024):
            page=browser.new_page(viewport={'width':width,'height':650})
            errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
            page.goto(BASE+'/?component=CommandPalette#playground',wait_until='networkidle')
            trigger=page.get_by_role('button',name='Open commands');trigger.click()
            dialog=page.get_by_role('dialog',name='Command palette');assert dialog.is_visible()
            box=dialog.bounding_box();assert box and box['x']>=0 and box['x']+box['width']<=width and box['y']>=0 and box['y']+box['height']<=650
            search=page.get_by_role('combobox',name='Command palette');assert search.evaluate('(el) => document.activeElement === el')
            search.fill('settings');assert page.get_by_role('option').count()==1
            search.press('ArrowDown');assert search.get_attribute('aria-activedescendant')
            search.press('Enter');assert not dialog.is_visible();assert trigger.evaluate('(el) => document.activeElement === el')
            assert page.get_by_text('Settings selected').is_visible()
            trigger.click();search.fill('no such command');assert page.get_by_text('No commands found.').is_visible();search.press('Escape');assert not dialog.is_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), 'Horizontal overflow'
            assert not errors,errors
            page.close()
        browser.close()
    print('CommandPalette passed: mobile sizing, filtering, keyboard selection, focus restoration and Escape')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()

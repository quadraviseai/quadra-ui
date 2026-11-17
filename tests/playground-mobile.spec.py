from pathlib import Path
import subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; BASE='http://127.0.0.1:5198'
startup=subprocess.STARTUPINFO();startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server=subprocess.Popen(['node',str(ROOT/'node_modules/vite/bin/vite.js'),'--configLoader','runner','--host','127.0.0.1','--port','5198','--strictPort'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,startupinfo=startup)
try:
 for _ in range(100):
  if server.poll() is not None: raise RuntimeError('Vite exited')
  try:
   with urllib.request.urlopen(BASE,timeout=1): break
  except Exception: time.sleep(.2)
 else: raise RuntimeError('Vite did not start')
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-proxy-server'],executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
  for width in (320,375):
   page=browser.new_page(viewport={'width':width,'height':650},is_mobile=True,has_touch=True)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(BASE+'/#playground',wait_until='domcontentloaded');page.locator('.catalog-nav button').first.wait_for()
   names=page.locator('.catalog-nav button').all_inner_texts()
   for name in names:
    nav=page.locator('.catalog-nav').get_by_role('button',name=name.strip(),exact=True);nav.scroll_into_view_if_needed();nav.click()
    example=page.locator('.catalog-canvas .catalog-example');example.wait_for(state='visible')
    assert example.bounding_box()['width']<=width, f"{name}: preview {example.bounding_box()} too wide at {width}; canvas={page.locator('.catalog-canvas').bounding_box()}"
    assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'), f'{name}: page overflow at {width}'
   assert not errors,errors
   page.close()
  browser.close()
 print('All Playground examples render without page overflow at 320px and 375px')
finally:
 server.terminate()
 try:server.wait(timeout=5)
 except subprocess.TimeoutExpired:server.kill()

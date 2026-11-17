from pathlib import Path
import subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];BASE='http://127.0.0.1:5199'
startup=subprocess.STARTUPINFO();startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server=subprocess.Popen(['node',str(ROOT/'node_modules/vite/bin/vite.js'),'--configLoader','runner','--host','127.0.0.1','--port','5199','--strictPort'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,startupinfo=startup)
try:
 for _ in range(100):
  if server.poll() is not None:raise RuntimeError('Vite exited')
  try:
   with urllib.request.urlopen(BASE,timeout=1):break
  except Exception:time.sleep(.2)
 else:raise RuntimeError('Vite did not start')
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-proxy-server'],executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
  for width in (320,375):
   page=browser.new_page(viewport={'width':width,'height':600},is_mobile=True,has_touch=True)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(BASE+'/tests/packaged-demo.html',wait_until='networkidle')
   page.get_by_role('button',name='Due date Choose a date').click()
   calendar=page.locator('.q-date-popover');assert calendar.is_visible();box=calendar.bounding_box();assert box and box['x']>=0 and box['x']+box['width']<=width and box['y']>=0 and box['y']+box['height']<=600
   page.keyboard.press('Escape')
   field=page.get_by_role('combobox',name='Team');field.focus();field.fill('Alex');field.press('ArrowDown');field.press('Enter')
   assert page.get_by_text('Alex',exact=True).count()>=1
   field.press('Escape')
   page.get_by_role('button',name='Open commands').click();dialog=page.get_by_role('dialog',name='Command palette');assert dialog.is_visible();box=dialog.bounding_box();assert box and box['x']>=0 and box['x']+box['width']<=width
   page.keyboard.press('Escape');assert not dialog.is_visible()
   assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth');assert not errors,errors
   page.close()
  browser.close()
 print('Built package sample passed at 320px and 375px')
finally:
 server.terminate()
 try:server.wait(timeout=5)
 except subprocess.TimeoutExpired:server.kill()

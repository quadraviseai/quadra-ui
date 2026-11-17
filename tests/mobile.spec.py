from pathlib import Path
import subprocess,time,urllib.request
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]; BASE='http://127.0.0.1:5197'
startup=subprocess.STARTUPINFO();startup.dwFlags|=subprocess.STARTF_USESHOWWINDOW
server=subprocess.Popen(['node',str(ROOT/'node_modules/vite/bin/vite.js'),'--configLoader','runner','--host','127.0.0.1','--port','5197','--strictPort'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,startupinfo=startup)
try:
 for _ in range(100):
  if server.poll() is not None: raise RuntimeError('Vite server exited')
  try:
   with urllib.request.urlopen(BASE,timeout=1): break
  except Exception:time.sleep(.2)
 else:raise RuntimeError('Vite did not start')
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,args=['--no-proxy-server'],executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
  for width in (320,375):
   page=browser.new_page(viewport={'width':width,'height':650},is_mobile=True,has_touch=True)
   page.goto(BASE+'/tests/mobile-fixture.html',wait_until='networkidle')
   assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth'),f'Horizontal page overflow at {width}px'
   def in_view(locator,name):
    locator.wait_for(state='visible'); page.wait_for_timeout(150)
    box=locator.bounding_box(); assert box and box['x']>=-1 and box['y']>=-1 and box['x']+box['width']<=width+1 and box['y']+box['height']<=651, f'{name} {width}: {box}'
   menu=page.get_by_role('button',name='Project actions');menu.scroll_into_view_if_needed();menu.click();popup=page.locator('.q-dropdown-content');in_view(popup,'dropdown');assert popup.evaluate("el => !el.closest('[data-testid=clipped]')")
   page.keyboard.press('Escape')
   date=page.get_by_role('button',name='Due date Choose a date');date.scroll_into_view_if_needed();date.click();popup=page.locator('.q-date-popover');in_view(popup,'calendar');assert popup.evaluate("el => !el.closest('[data-testid=date-holder]')")
   page.keyboard.press('Escape')
   select=page.get_by_role('combobox',name='Team role');select.scroll_into_view_if_needed();select.click();in_view(page.get_by_role('listbox'),'select');assert page.get_by_role('listbox').get_attribute('data-q-theme') == 'dark';assert page.get_by_role('listbox').evaluate("el => getComputedStyle(el).getPropertyValue('--q-surface').trim()") == '#112233';page.keyboard.press('Escape')
   table=page.locator('.q-table-wrap');assert table.evaluate('(el) => el.clientWidth <= window.innerWidth'), 'table wrapper must fit viewport'
   page.get_by_role('button',name='Open dialog').click();dialog=page.get_by_role('dialog');assert dialog.is_visible();inside=page.get_by_role('button',name='Dialog date Choose a date');inside.scroll_into_view_if_needed();inside.click();popup=page.locator('.q-date-popover');in_view(popup,'dialog calendar')
   d=dialog.bounding_box();b=popup.bounding_box();assert b['x']>=d['x']-1 and b['x']+b['width']<=d['x']+d['width']+1 and b['y']>=d['y']-1 and b['y']+b['height']<=d['y']+d['height']+1, f'calendar clipped by dialog at {width}: dialog {d}, popup {b}'
   page.keyboard.press('Escape')
   dialog_select=page.get_by_role('combobox',name='Dialog role');dialog_select.scroll_into_view_if_needed();dialog_select.click();select_popup=page.get_by_role('listbox');in_view(select_popup,'dialog select');assert select_popup.evaluate("el => Boolean(el.closest('dialog[open]'))"), 'Select portal must remain within the modal top layer';page.get_by_role('option',name='Developer').click();assert dialog_select.inner_text() == 'Developer'
   page.close()
  browser.close()
 print('Mobile checks passed at 320px and 375px: page reflow, dropdown, date picker, select, table and nested-dialog overlay.')
finally:
 server.terminate()
 try:server.wait(timeout=5)
 except subprocess.TimeoutExpired:server.kill()

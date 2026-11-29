from pathlib import Path
import subprocess
import time
import urllib.request
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = 'http://127.0.0.1:5192/tests/file-upload.html'
startup = subprocess.STARTUPINFO()
startup.dwFlags |= subprocess.STARTF_USESHOWWINDOW
server = subprocess.Popen(['node', str(ROOT / 'node_modules/vite/bin/vite.js'), '--configLoader', 'runner', '--host', '127.0.0.1', '--port', '5192', '--strictPort'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, startupinfo=startup)
try:
    for _ in range(100):
        if server.poll() is not None: raise RuntimeError('Vite server exited before becoming ready')
        try:
            with urllib.request.urlopen(URL, timeout=1): break
        except Exception: time.sleep(.2)
    else: raise RuntimeError('Vite did not start')
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True, args=['--no-proxy-server'], executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
        page = browser.new_page()
        page.goto(URL, wait_until='domcontentloaded', timeout=15000)
        input = page.get_by_label('Attachments')
        page.keyboard.press('Tab')
        assert input.evaluate('(node) => document.activeElement === node'), 'File picker is not reachable by keyboard'
        assert input.evaluate("(node) => getComputedStyle(node.nextElementSibling).outlineStyle !== 'none'"), 'Focused file picker has no visible focus'
        input.set_input_files([{'name':'notes.txt','mimeType':'text/plain','buffer':b'hello'}])
        assert page.get_by_test_id('state').inner_text() == 'notes.txt'
        assert page.locator('.q-upload__status').inner_text() == '1 attachment(s) ready'
        assert page.locator('form').evaluate("form => new FormData(form).get('attachments').name") == 'notes.txt'
        page.get_by_role('button', name='Clear selection').click()
        assert page.get_by_test_id('state').inner_text() == ''
        input.set_input_files([{'name':'image.png','mimeType':'image/png','buffer':b'123'}])
        assert 'not an accepted file type' in page.locator('.q-upload__status').inner_text()
        assert input.get_attribute('aria-invalid') == 'true'
        input.set_input_files([{'name':'big.txt','mimeType':'text/plain','buffer':b'12345678901'}])
        assert 'exceeds' in page.locator('.q-upload__status').inner_text()
        input.set_input_files([{'name':'one.txt','mimeType':'text/plain','buffer':b'1'},{'name':'two.txt','mimeType':'text/plain','buffer':b'2'},{'name':'three.txt','mimeType':'text/plain','buffer':b'3'}])
        assert 'no more than 2 files' in page.locator('.q-upload__status').inner_text()
        page.locator('.q-upload__dropzone').evaluate("element => { const data = new DataTransfer(); data.items.add(new File(['abc'], 'drop.txt', {type:'text/plain'})); element.dispatchEvent(new DragEvent('drop', { bubbles:true, cancelable:true, dataTransfer:data })); }")
        assert page.get_by_test_id('state').inner_text() == 'drop.txt'
        assert page.locator('form').evaluate("form => new FormData(form).get('attachments').name") == 'drop.txt'
        browser.close()
        print('FileUpload browser checks passed: keyboard focus, selection, validation, clearing, drop, and form submission.')
finally:
    server.terminate()
    try: server.wait(timeout=5)
    except subprocess.TimeoutExpired: server.kill()

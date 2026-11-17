"""Smoke check for the ToastProvider Playground example (requires Python Playwright)."""
import os
from playwright.sync_api import sync_playwright

url = os.environ.get('QUADRAUI_TEST_URL', 'http://localhost:5175')
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True, executable_path=r'C:\Program Files\Google\Chrome\Application\chrome.exe')
    page = browser.new_page()
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(f'{url}/?component=ToastProvider#playground', wait_until='networkidle')
    trigger = page.get_by_role('button', name='Show notification')
    trigger.click()
    trigger.click()
    assert page.get_by_role('button', name='Dismiss Changes saved').count() == 2
    page.get_by_role('status').get_by_text('Changes saved. Your project is up to date.').wait_for()
    page.get_by_role('button', name='Dismiss Changes saved').first.click()
    assert page.get_by_role('button', name='Dismiss Changes saved').count() == 1
    page.get_by_role('button', name='Dismiss Changes saved').click()
    assert page.get_by_role('button', name='Dismiss Changes saved').count() == 0
    assert not errors, errors
    browser.close()
print('ToastProvider: stacking, announcements, dismissals and runtime errors passed')

"""Verify a real in-place service-worker upgrade and offline CHR-01 fix.

Usage: python scripts/test_indicator_update.py /path/to/previous/chronos
Set CHROMIUM_PATH to a compatible Chromium executable if necessary.
"""
import hashlib
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import sys
import re
import shutil
from tempfile import TemporaryDirectory
import time
from threading import Thread
from playwright.sync_api import sync_playwright, expect

previous = Path(sys.argv[1]).resolve()
candidate = Path(__file__).resolve().parent.parent
assert previous != candidate and (previous / 'sw.js').is_file()
current = previous


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(current), **kwargs)

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(('127.0.0.1', 0), Handler)
Thread(target=server.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH', '/usr/bin/chromium'))
        ctx = b.new_context()
        page = ctx.new_page()
        page.goto(url)
        page.wait_for_function('navigator.serviceWorker.controller !== null', timeout=60000)
        old_keys = page.evaluate('caches.keys()')
        assert len(old_keys) == 1
        app_hash = """async () => {
            const cached = await caches.match('./app.js');
            const bytes = await cached.arrayBuffer();
            const hash = await crypto.subtle.digest('SHA-256', bytes);
            return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('');
        }"""
        assert page.evaluate(app_hash) == hashlib.sha256((previous / 'app.js').read_bytes()).hexdigest()
        page.click('#more')
        page.locator('#panel button').first.click()
        expect(page.locator('#plot')).to_be_visible()
        assert 'NaN' in page.locator('#plot').inner_html()
        print(f'PASS installed previous version: {old_keys[0]}, previous defect reproduced', flush=True)
        # Deploy new bytes to exactly the same origin/scope without clearing any
        # caches, storage, service workers or browsing data.
        current = candidate
        page.evaluate('''async () => {
            const reg = await navigator.serviceWorker.ready;
            window.upgraded = false;
            navigator.serviceWorker.addEventListener('controllerchange', () => window.upgraded = true);
            await reg.update();
        }''')
        page.wait_for_function('window.upgraded === true', timeout=60000)
        deadline = time.monotonic() + 60
        while time.monotonic() < deadline:
            keys = page.evaluate('caches.keys()')
            if len(keys) == 1 and keys != old_keys:
                break
            page.wait_for_timeout(100)
        else:
            raise AssertionError(f'New cache not activated: {keys}')
        print("updated app SHA", page.evaluate(app_hash), "expected", hashlib.sha256((candidate / "app.js").read_bytes()).hexdigest(), flush=True)
        assert page.evaluate(app_hash) == hashlib.sha256((candidate / 'app.js').read_bytes()).hexdigest()
        print(f'PASS updated service worker, replaced cache: {page.evaluate("caches.keys()")}', flush=True)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        ctx.set_offline(True)
        page.reload()
        page.click('#more')
        page.locator('#panel button').first.click()
        expect(page.locator('#value')).to_have_text('2024 · 1,28 °C')
        assert 'NaN' not in page.locator('#plot').inner_html()
        assert not errors, errors
        print('PASS newly cached corrected application works on offline reload, no errors', flush=True)
        # A rollback needs fresh versioned cache bytes, not a Git history reset.
        # Exercise that recovery locally with the prior app and a newer cache ID.
        with TemporaryDirectory() as tmp:
            rollback = Path(tmp) / 'rollback'
            shutil.copytree(previous, rollback, ignore=shutil.ignore_patterns('.git'))
            sw = rollback / 'sw.js'
            sw.write_text(re.sub(r"const version = 'chronos-\d+'", "const version = 'chronos-5'", sw.read_text()))
            ctx.set_offline(False)
            current = rollback
            page.evaluate('''async () => {
                const reg = await navigator.serviceWorker.ready;
                window.rolledBack = false;
                navigator.serviceWorker.addEventListener('controllerchange', () => window.rolledBack = true);
                await reg.update();
            }''')
            page.wait_for_function('window.rolledBack === true', timeout=60000)
            deadline = time.monotonic() + 60
            while time.monotonic() < deadline:
                if page.evaluate('caches.keys()') == ['chronos-5']:
                    break
                page.wait_for_timeout(100)
            else:
                raise AssertionError('Rollback cache not activated')
            assert page.evaluate(app_hash) == hashlib.sha256((previous / 'app.js').read_bytes()).hexdigest()
            ctx.set_offline(True)
            page.reload()
            page.click('#graph')
            expect(page.locator('#value')).to_have_text('2024 · 1,28 °C')
            assert not errors, errors
            print('PASS local rollback restored previous application bytes with fresh cache chronos-5, offline global graph works', flush=True)
        b.close()
finally:
    server.shutdown()
    server.server_close()

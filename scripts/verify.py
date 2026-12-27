"""Verify every deployed runtime resource byte for byte."""
import concurrent.futures
import json
import pathlib
import urllib.request
import sys

root = sys.argv[1]
def verify(path):
    local = pathlib.Path('index.html' if path == './' else path).read_bytes()
    with urllib.request.urlopen(root + path, timeout=40) as res:
        if res.read() != local:
            raise ValueError(path)

paths = json.loads(pathlib.Path('assets.json').read_text()) + ['assets.json', 'sw.js']
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
    list(pool.map(verify, paths))
print('Verified', len(paths), 'URLs on', root)

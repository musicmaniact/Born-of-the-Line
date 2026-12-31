#!/usr/bin/env python3
"""Puts the game back together: src/ -> index.html (one file that runs anywhere).

  python3 build.py          write index.html
  python3 build.py --check  only tell whether index.html matches src/
"""
import base64, pathlib, re, sys

root = pathlib.Path(__file__).parent
src = root / 'src'


def read(name):
    return (src / name).read_bytes().decode('utf-8')


def embed(match):
    return base64.b64encode((src / 'assets' / match[1]).read_bytes()).decode()


# order.txt lists every piece, top to bottom. The pieces share one scope, so order matters.
page = ''.join(read(line) for line in (src / 'order.txt').read_text().split())
# {{music-theme.mp3}} in the code becomes the file itself
page = re.sub(r'\{\{([\w-]+\.\w+)\}\}', embed, page).encode('utf-8')

out = root / 'index.html'
if '--check' in sys.argv:
    same = out.exists() and out.read_bytes() == page
    print('index.html matches src/' if same else 'index.html is out of date: run python3 build.py')
    sys.exit(0 if same else 1)
out.write_bytes(page)
print(f'index.html written, {len(page) / 1e6:.2f} MB')

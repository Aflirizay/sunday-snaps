#!/bin/sh
# Joins the page and its scripts into one file: dist/index.html
cd "$(dirname "$0")" && mkdir -p dist && python3 - <<'P'
import re
h=open('index.html').read();js='\n'.join(open(f).read() for f in ['data.js','engine.js','help.js','game.js','mp.js','career.js','ui.js'])
assert '</script' not in js
h=re.sub(r'(<script src="[^"]+"></script>)+',lambda m:'<script>{\n'+js+'\n}</script>',h);open('dist/index.html','w').write(h)
P

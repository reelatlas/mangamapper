"""Builds index.html for the RM56 names exploration from template.html, catalog.json, romaji.json and the product's
own colors in src/index.css ([data-theme='syntax']), read when the page is built (kit F115).

    python3 -I docs/restructure/2026-12-10-rm56-names/build.py

catalog.json is the public catalog's names as the site reads them (2026-12-10): id, the display title, the native
title, the hidden search names, the episode count. romaji.json is typed by hand (its _note says why).
"""
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]

css = (ROOT / 'src/index.css').read_text()
start = css.index("[data-theme='syntax'] {")
block = css[start:css.index('\n  }', start)]
tokens = '\n'.join(f'  {k}: {v};' for k, v in re.findall(r'(--[a-z0-9-]+):\s*([^;]+);', block))

romaji = {k: v for k, v in json.loads((HERE / 'romaji.json').read_text()).items() if not k.startswith('_')}
catalog = json.loads((HERE / 'catalog.json').read_text())
ids = {s['id'] for s in catalog}
missing = sorted(set(romaji) - ids)
if missing:
    sys.exit(f'romaji.json names ids the catalog lacks: {missing}')
data = [{**s, 'romaji': romaji.get(s['id'])} for s in catalog]

page = (HERE / 'template.html').read_text()
for marker, value in (('/*TOKENS*/', tokens), ('/*DATA*/', json.dumps(data, ensure_ascii=False, separators=(',', ':')))):
    if page.count(marker) != 1:
        sys.exit(f'{marker} must stand once in template.html')
    page = page.replace(marker, value)
(HERE / 'index.html').write_text(page)
print(f'index.html: {len(data)} series, {len(romaji)} with romaji, {len(page):,} bytes')

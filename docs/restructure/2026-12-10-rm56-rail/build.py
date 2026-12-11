"""Builds index.html for RM56's rail exploration from template.html, the names batch's catalog.json, the list batch's status.json and the product's own colors in src/index.css ([data-theme='syntax']), read when the page is
built (kit F115).

    python3 -I docs/restructure/2026-12-10-rm56-rail/build.py

status.json is each public series' status as the site reads it (2026-12-10: 333 finished, 5 upcoming, 3 airing).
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

catalog = json.loads((HERE.parent / '2026-12-10-rm56-names' / 'catalog.json').read_text())
status = json.loads((HERE.parent / '2026-12-10-rm56-list' / 'status.json').read_text())
missing = [s['id'] for s in catalog if s['id'] not in status]
if missing:
    sys.exit(f'status.json lacks: {missing[:5]}')
data = [{'id': s['id'], 'en': s['en'], 'native': s['native'], 'search': s['search'], 'status': status[s['id']]} for s in catalog]

page = (HERE / 'template.html').read_text()
for marker, value in (('/*TOKENS*/', tokens), ('/*DATA*/', json.dumps(data, ensure_ascii=False, separators=(',', ':')))):
    if page.count(marker) != 1:
        sys.exit(f'{marker} must stand once in template.html')
    page = page.replace(marker, value)
(HERE / 'index.html').write_text(page)
print(f'index.html: {len(data)} series, {len(page):,} bytes')

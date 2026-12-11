"""RM57 round 4, the error wording lo-fi: writes index.html from template.html with the app's own colors read from
src/index.css (the default palette, syntax), then the kit's page-kit fills the page's own chrome.
    python3 -I docs/restructure/2026-12-11-rm57/lofi/build.py   (from the repo root)
"""
import re, subprocess, sys
from pathlib import Path

here = Path(__file__).resolve().parent
root = here.parents[3]
css = (root / 'src/index.css').read_text()
block = css[css.index("[data-theme='syntax'] {"):]
block = block[: block.index('\n  }')]
want = ['background', 'foreground', 'card', 'border', 'primary', 'muted-foreground', 'destructive',
        'syntax-key', 'syntax-string', 'syntax-number', 'syntax-mark', 'syntax-keyword']
vals = {}
for name in want:
    m = re.search(rf'^\s*--{re.escape(name)}:\s*([^;]+);', block, re.M)
    if not m:
        sys.exit(f'no --{name} in the syntax palette')
    vals[name] = m.group(1).strip()
tokens = '\n'.join(f'  --app-{k}: hsl({v});' for k, v in vals.items())
page = (here / 'template.html').read_text().replace("<!--PAGE-KIT: build.py puts the page kit's marker here-->", '<style data-from="page-kit"></style>').replace('/*APP-TOKENS*/', f'/* from src/index.css, the syntax palette, by build.py */\n{tokens}')
(here / 'index.html').write_text(page)
subprocess.run([sys.executable, '-I', str(Path.home() / 'Projects/claude-kit/tooling/page-kit.py'), 'build', str(here / 'index.html')], check=True)
print('built', here / 'index.html')

# RM45: the five hue-named colors renamed for their jobs (Sean's names, 2026-12-10). Run from the repo root:
#   python3 -I docs/restructure/2026-12-10-rm45/rename.py            apply
#   python3 -I docs/restructure/2026-12-10-rm45/rename.py --reverse  the map backward (F126's second proof)
import re, subprocess, sys
MAP = {'cyan': 'key', 'green': 'string', 'amber': 'number', 'purple': 'keyword', 'pink': 'mark'}
rev = '--reverse' in sys.argv
pairs = {('syntax-' + (v if rev else k)): ('syntax-' + (k if rev else v)) for k, v in MAP.items()}
pat = re.compile(r'syntax-(' + '|'.join(re.escape(p.split('-', 1)[1]) for p in pairs) + r')\b')
files = [f for f in subprocess.run(['git', 'ls-files', 'src', 'DESIGN_SYSTEM.md'], capture_output=True, text=True, check=True).stdout.split() if f.endswith(('.ts', '.tsx', '.css', '.md'))]
n = 0
for f in files:
    s = open(f, encoding='utf-8').read()
    t, k = pat.subn(lambda m: pairs[m.group(0)], s)
    if k:
        open(f, 'w', encoding='utf-8').write(t); n += k; print(f'{k:4}  {f}')
print(f'{n} replaced')

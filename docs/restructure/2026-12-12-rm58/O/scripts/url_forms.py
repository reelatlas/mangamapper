# Of the fandom.com URLs under the two folders, how many go through api.php and how many are /wiki/ page links.
# usage: python3 -I url_forms.py
import os, re, collections
ROOT = '/Users/sean/Projects/mangamapper'
pat = re.compile(r'https?://[a-z0-9-]+\.fandom\.com/[^\s"\'<>)\]]*', re.I)
c = collections.Counter()
for d in ['scripts/ingest/research', 'docs']:
    for dp, dn, fn in os.walk(os.path.join(ROOT, d)):
        for f in fn:
            try: t = open(os.path.join(dp, f), encoding='utf-8', errors='ignore').read()
            except Exception: continue
            for m in pat.finditer(t):
                u = m.group(0)
                k = 'api.php' if '/api.php' in u else ('wiki' if '/wiki/' in u else 'other')
                c[(d, k)] += 1
for (d, k), n in sorted(c.items()):
    print(f'folder {d} form {k} urls {n}')

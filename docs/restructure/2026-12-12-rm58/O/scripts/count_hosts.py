# Counts mentions of each <name>.fandom.com host under the two repo folders the brief names.
# usage: python3 -I count_hosts.py <out.jsonl>
import os, re, sys, json, collections
ROOT = '/Users/sean/Projects/mangamapper'
DIRS = ['scripts/ingest/research', 'docs']
pat = re.compile(r'\b([a-z0-9][a-z0-9-]*)\.fandom\.com', re.I)
per = {d: collections.Counter() for d in DIRS}
files = {d: 0 for d in DIRS}
for d in DIRS:
    for dp, dn, fn in os.walk(os.path.join(ROOT, d)):
        dn[:] = [x for x in dn if x not in ('.git', 'node_modules')]
        for f in fn:
            p = os.path.join(dp, f)
            try:
                t = open(p, encoding='utf-8', errors='ignore').read()
            except Exception:
                continue
            files[d] += 1
            for m in pat.finditer(t):
                per[d][m.group(1).lower() + '.fandom.com'] += 1
tot = collections.Counter()
for d in DIRS: tot.update(per[d])
with open(sys.argv[1], 'w') as o:
    for h, n in tot.most_common():
        o.write(json.dumps({'host': h, 'total': n, 'research': per[DIRS[0]][h], 'docs': per[DIRS[1]][h]}) + '\n')
print('files read', files)
print('hosts', len(tot), 'mentions', sum(tot.values()))
for h, n in tot.most_common(25):
    print(f'host {h} total {n} research {per[DIRS[0]][h]} docs {per[DIRS[1]][h]}')

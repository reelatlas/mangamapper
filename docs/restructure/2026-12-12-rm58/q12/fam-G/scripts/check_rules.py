"""fam-G: rules.jsonl holds every id of g.ts once, only the brief's keys and words, and every cited row exists."""
import json, re, sys

pad, gts = sys.argv[1], sys.argv[2]
ids = re.findall(r"^    id: '(G\d+)',", open(gts).read(), re.M)
KEYS = ['id', 'says', 'held_by', 'held_by_checked', 'verdict', 'with', 'why', 'reaches_reader', 'rows']
HB = {'gate', 'audit', 'both', 'prose', 'nothing'}
V = {'sound', 'overlaps', 'contradicts', 'stale', 'unheld', 'judgment', 'unclear'}
rowids = {json.loads(l)['id'] for l in open(pad + '/rows.jsonl') if l.strip()}
bad = []
seen = []
for n, l in enumerate(open(pad + '/rules.jsonl'), 1):
    o = json.loads(l)
    if list(o.keys()) != KEYS: bad.append(f'{n}: keys {list(o.keys())}')
    if o['held_by'] not in HB: bad.append(f'{n}: held_by {o["held_by"]}')
    if o['held_by_checked'] not in (True, False, None): bad.append(f'{n}: held_by_checked')
    if o['verdict'] not in V: bad.append(f'{n}: verdict {o["verdict"]}')
    if o['verdict'] in ('overlaps', 'contradicts') and not o['with']: bad.append(f'{n}: {o["verdict"]} with no with')
    for x in o['rows']:
        if x not in rowids: bad.append(f'{n}: row {x} missing')
    seen.append(o['id'])
for n, l in enumerate(open(pad + '/questions.jsonl'), 1):
    for x in json.loads(l)['rows']:
        if x not in rowids: bad.append(f'question {n}: row {x} missing')
missing = [i for i in ids if i not in seen]
extra = [i for i in seen if i not in ids]
dups = sorted({i for i in seen if seen.count(i) > 1})
print('g.ts ids', len(ids), 'rules.jsonl lines', len(seen), 'missing', missing, 'extra', extra, 'duplicated', dups)
print('\n'.join(bad) if bad else 'rules ok' if not (missing or extra or dups) else 'rules failing')

"""fam-CV: rules.jsonl holds every id of c.ts and v.ts once, only the brief's keys and words; every cited row exists."""
import json, re, sys, collections
P = sys.argv[1]; L = '/Users/sean/Projects/mangamapper/scripts/ingest/lib/ledger/'
ids = []
for f in ('c.ts', 'v.ts'):
    ids += re.findall(r"^\s{4}id: '([A-Z]\d+)'", open(L + f).read(), re.M)
rules = [json.loads(l) for l in open(P + '/rules.jsonl')]
rowids = {json.loads(l)['id'] for l in open(P + '/rows.jsonl')}
c = collections.Counter(r['id'] for r in rules)
keys = {'id', 'says', 'held_by', 'held_by_checked', 'verdict', 'with', 'why', 'reaches_reader', 'rows'}
bad = [f'missing {i}' for i in ids if c[i] != 1] + [f'extra {i}' for i in c if i not in ids]
for r in rules:
    if set(r) != keys: bad.append(f"{r['id']} keys")
    if r['held_by'] not in ('gate', 'audit', 'both', 'prose', 'nothing'): bad.append(f"{r['id']} held_by")
    if r['verdict'] not in ('sound', 'overlaps', 'contradicts', 'stale', 'unheld', 'judgment', 'unclear'): bad.append(f"{r['id']} verdict")
    if r['held_by_checked'] not in (True, False, None): bad.append(f"{r['id']} checked")
    bad += [f"{r['id']} row {x}" for x in r['rows'] if x not in rowids]
for q in map(json.loads, open(P + '/questions.jsonl')):
    bad += [f"q {q['rule']} row {x}" for x in q['rows'] if x not in rowids]
print(f"ledger ids {len(ids)} (c.ts + v.ts); rules.jsonl lines {len(rules)}; " + ('ok' if not bad else 'FAIL ' + ', '.join(bad)))

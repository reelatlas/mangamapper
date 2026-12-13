"""fam-A: rules.jsonl holds every id of a.ts once, only the brief's keys and words; every cited row exists.
Run: python3 -I check.py <PAD>."""
import json, re, sys

P = sys.argv[1]
src = open('/Users/sean/Projects/mangamapper/scripts/ingest/lib/ledger/a.ts').read()
ids = re.findall(r"^\s+id: '(A\d+)',", src, re.M)
rules = [json.loads(l) for l in open(f'{P}/rules.jsonl') if l.strip()]
rows = {json.loads(l)['id'] for l in open(f'{P}/rows.jsonl') if l.strip()}
qs = [json.loads(l) for l in open(f'{P}/questions.jsonl') if l.strip()]
KEYS = {'id', 'says', 'held_by', 'held_by_checked', 'verdict', 'with', 'why', 'reaches_reader', 'rows'}
QKEYS = {'rule', 'question', 'example', 'ways', 'rows'}
bad = []
got = [r['id'] for r in rules]
if sorted(got) != sorted(ids) or len(got) != len(set(got)):
    bad.append(f'ids: file {len(ids)}, rules {len(got)}, missing {sorted(set(ids) - set(got))}, extra {sorted(set(got) - set(ids))}, dup {len(got) - len(set(got))}')
for r in rules:
    if set(r) != KEYS: bad.append(f"{r['id']} keys {sorted(set(r) ^ KEYS)}")
    if r['held_by'] not in {'gate', 'audit', 'both', 'prose', 'nothing'}: bad.append(f"{r['id']} held_by {r['held_by']}")
    if r['held_by_checked'] not in (True, False, None): bad.append(f"{r['id']} held_by_checked")
    if r['verdict'] not in {'sound', 'overlaps', 'contradicts', 'stale', 'unheld', 'judgment', 'unclear'}: bad.append(f"{r['id']} verdict")
    if r['verdict'] in ('overlaps', 'contradicts') and not r['with']: bad.append(f"{r['id']} with empty")
    for x in r['with']:
        if not re.match(r'^[ACTNIGVRP]\d+$', x): bad.append(f"{r['id']} with {x}")
    for x in r['rows']:
        if x not in rows: bad.append(f"{r['id']} row {x} missing")
for q in qs:
    if set(q) != QKEYS: bad.append(f"question {q.get('rule')} keys")
    for x in q['rows']:
        if x not in rows: bad.append(f"question {q['rule']} row {x} missing")
print('\n'.join(bad) if bad else f'rules ok: {len(rules)} of {len(ids)} ids in a.ts, each once; {len(qs)} questions; rows cited all exist')

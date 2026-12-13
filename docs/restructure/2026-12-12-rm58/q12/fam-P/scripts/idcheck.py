# Checks rules.jsonl holds every id of p.ts exactly once, only the allowed keys and words, and rows that exist.
import json, re
PAD = '/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P'
src = open('/Users/sean/Projects/mangamapper/scripts/ingest/lib/ledger/p.ts', encoding='utf-8').read()
ids = re.findall(r"\n    id: '(P\d+)',", src)
rules = [json.loads(l) for l in open(PAD + '/rules.jsonl', encoding='utf-8')]
rows = {json.loads(l)['id'] for l in open(PAD + '/rows.jsonl', encoding='utf-8')}
KEYS = {'id', 'says', 'held_by', 'held_by_checked', 'verdict', 'with', 'why', 'reaches_reader', 'rows'}
HB = {'gate', 'audit', 'both', 'prose', 'nothing'}
V = {'sound', 'overlaps', 'contradicts', 'stale', 'unheld', 'judgment', 'unclear'}
bad = []
got = [x['id'] for x in rules]
for i in ids:
    if got.count(i) != 1: bad.append(f'{i} appears {got.count(i)} times')
for x in rules:
    if x['id'] not in ids: bad.append(f"{x['id']} not in p.ts")
    if set(x) != KEYS: bad.append(f"{x['id']} keys {sorted(set(x) ^ KEYS)}")
    if x['held_by'] not in HB: bad.append(f"{x['id']} held_by {x['held_by']}")
    if x['verdict'] not in V: bad.append(f"{x['id']} verdict {x['verdict']}")
    if x['held_by_checked'] not in (True, False, None): bad.append(f"{x['id']} held_by_checked")
    if x['verdict'] in ('overlaps', 'contradicts') and not x['with']: bad.append(f"{x['id']} {x['verdict']} with empty with")
    for rid in x['rows']:
        if rid not in rows: bad.append(f"{x['id']} cites missing row {rid}")
for l in open(PAD + '/questions.jsonl', encoding='utf-8'):
    q = json.loads(l)
    for rid in q['rows']:
        if rid not in rows: bad.append(f"question {q['rule']} cites missing row {rid}")
print(f'p.ts ids {len(ids)}, rules.jsonl lines {len(rules)}')
print('\n'.join(bad) if bad else 'idcheck ok')

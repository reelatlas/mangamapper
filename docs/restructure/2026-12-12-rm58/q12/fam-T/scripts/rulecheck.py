# rules.jsonl holds every id of t.ts once, only the allowed words, and rows that exist: python3 -I rulecheck.py PAD LEDGER_FILE
import json, re, sys
P, L = sys.argv[1], sys.argv[2]
ids = re.findall(r"^\s*id: '(T\d+)',", open(L).read(), re.M)
rules = [json.loads(l) for l in open(f'{P}/rules.jsonl') if l.strip()]
rowids = {json.loads(l)['id'] for l in open(f'{P}/rows.jsonl') if l.strip()}
bad = []
got = [r['id'] for r in rules]
if sorted(got) != sorted(ids) or len(set(got)) != len(got): bad.append(f'ids differ: ledger {len(ids)} rules {len(got)}')
V = {'sound','overlaps','contradicts','stale','unheld','judgment','unclear'}; H = {'gate','audit','both','prose','nothing'}
KEYS = ['id','says','held_by','held_by_checked','verdict','with','why','reaches_reader','rows']
for r in rules:
    if list(r) != KEYS: bad.append(f"{r['id']}: keys {list(r)}")
    if r['verdict'] not in V: bad.append(f"{r['id']}: verdict {r['verdict']}")
    if r['held_by'] not in H: bad.append(f"{r['id']}: held_by {r['held_by']}")
    c = r['held_by_checked']
    if not (c is True or c is None or (isinstance(c, str) and c.startswith('false: '))): bad.append(f"{r['id']}: held_by_checked {c}")
    if r['verdict'] in ('overlaps','contradicts') and not r['with']: bad.append(f"{r['id']}: with empty")
    for x in r['rows']:
        if x not in rowids: bad.append(f"{r['id']}: row {x} missing")
for l in open(f'{P}/questions.jsonl'):
    q = json.loads(l)
    for x in q['rows']:
        if x not in rowids: bad.append(f"question {q['rule']}: row {x} missing")
print('\n'.join(bad) if bad else f'ok: {len(ids)} ledger ids, {len(rules)} rules, each once')

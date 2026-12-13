# Checks rules.jsonl holds every id of r.ts once, only allowed words, and rows that exist. Usage: python3 -I idcheck.py <r.ts> <pad>
import sys, re, json, os
ids = re.findall(r"^\s+id: '([A-Z]\d+)',", open(sys.argv[1]).read(), re.M)
pad = sys.argv[2]
rules = [json.loads(l) for l in open(os.path.join(pad, 'rules.jsonl'))]
rowids = {json.loads(l)['id'] for l in open(os.path.join(pad, 'rows.jsonl'))}
got = [r['id'] for r in rules]; bad = []
HB = {'gate','audit','both','prose','nothing'}; V = {'sound','overlaps','contradicts','stale','unheld','judgment','unclear'}
KEYS = ['id','says','held_by','held_by_checked','verdict','with','why','reaches_reader','rows']
for r in rules:
    if list(r) != KEYS: bad.append(f"{r['id']}: keys {list(r)}")
    if r['held_by'] not in HB: bad.append(f"{r['id']}: held_by {r['held_by']}")
    if r['verdict'] not in V: bad.append(f"{r['id']}: verdict {r['verdict']}")
    hbc = r['held_by_checked']
    if not (hbc is True or hbc is None or (isinstance(hbc, str) and hbc.startswith('false:'))): bad.append(f"{r['id']}: held_by_checked {hbc!r}")
    if r['verdict'] in ('overlaps','contradicts') and not r['with']: bad.append(f"{r['id']}: {r['verdict']} without with")
    for x in r['rows']:
        if x not in rowids: bad.append(f"{r['id']}: row {x} missing")
missing = sorted(set(ids) - set(got), key=lambda s:int(s[1:])); extra = sorted(set(got) - set(ids)); dup = sorted({x for x in got if got.count(x) > 1})
print(f"family ids {len(ids)}; rules.jsonl lines {len(got)}; missing {missing}; extra {extra}; duplicate {dup}")
for b in bad: print('bad', b)
print('ok' if not (missing or extra or dup or bad) else 'failing')

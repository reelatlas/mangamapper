# usage: python3 -I add.py PAD < rows-as-json-lines (each: id, claim, kind, source, line, quote, level, check, [saved])
import json, sys, os
pad = sys.argv[1]
out = os.path.join(pad, 'rows.jsonl')
have = set()
if os.path.exists(out):
    for l in open(out):
        if l.strip(): have.add(json.loads(l)['id'])
with open(out, 'a') as f:
    for l in sys.stdin:
        if not l.strip(): continue
        r = json.loads(l)
        if r['id'] in have: print('dup', r['id']); continue
        row = {'id': r['id'], 'q': 12, 'claim': r['claim'], 'kind': r['kind'], 'source': r['source'],
               'line': r.get('line'), 'quote': r['quote'], 'saved': r.get('saved'),
               'date': '2026-12-12', 'level': r['level'], 'check': r['check']}
        f.write(json.dumps(row, ensure_ascii=False) + '\n'); have.add(r['id'])
print(len(have), 'rows')

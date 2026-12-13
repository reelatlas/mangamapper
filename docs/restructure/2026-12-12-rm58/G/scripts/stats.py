# RM58 worker G: spreads and counts from the saved data and per_series.jsonl (run conditions.py first).
# Run: python3 -I stats.py <folder>
# Writes data/spreads.jsonl, counts.jsonl, and data/count_rows.jsonl (rows g-101.. for each count, appended to rows.jsonl by hand-run writer).
import json, sys, os, collections, re
G = sys.argv[1]; D = os.path.join(G, 'data')
def load(n): return [json.loads(l) for l in open(os.path.join(D, n)) if l.strip()]
S = load('series.jsonl'); P = load('per_series.jsonl'); FL = load('flags_open.jsonl'); CR = load('counts_raw.jsonl')
ids = {s['id'] for s in S}
sp = []
sp.append({'spread': 'permanence', 'values': dict(collections.Counter(str(s['permanence']) for s in S))})
sp.append({'spread': 'asterisk_review', 'values': dict(collections.Counter(str(s['asterisk_review']) for s in S))})
sp.append({'spread': 'light_novel status/manga_status', 'values': {f'{a}/{b}': n for (a, b), n in collections.Counter((s['status'], s['manga_status']) for s in S if s['source_type'] == 'light_novel').items()}})
fin = [p for p in P if p['both_finished']]
sp.append({'spread': 'both_finished by source_type', 'values': dict(collections.Counter(p['_source_type'] for p in fin))})
keys = {f['series_key'] for f in FL}
sp.append({'spread': 'open flags', 'values': {'rows': len(FL), 'distinct_series_key': len(keys), 'keys_not_a_series_id': len(keys - ids)}})
fin_ids = {p['series_id'] for p in fin}
sp.append({'spread': 'open flags on both_finished series', 'values': {'rows': sum(1 for f in FL if f['series_key'] in fin_ids), 'by_kind': dict(collections.Counter(f['kind'] for f in FL if f['series_key'] in fin_ids))}})
src = open('/Users/sean/Projects/mangamapper/scripts/ingest/audit-ui-truth.ts').read().splitlines()
oc = [l for l in src if 'const OPEN_CLASSES = [' in l][0]
sp.append({'spread': 'OPEN_CLASSES entries in audit-ui-truth.ts', 'values': {'n': len(re.findall(r"'([a-z_]+)'", oc))}})
conds = [k for k in P[0] if not k.startswith('_') and k not in ('series_id', 'both_finished', 'anime_finished', 'source_kind_ruled', 'source_finished_where_instrument', 'locked', 'no_open_flag')]
sp.append({'spread': 'both_finished meeting every countable condition except no_open_flag and locked', 'values': {'n': sum(1 for p in fin if all(p[k] for k in conds))}})
with open(os.path.join(D, 'spreads.jsonl'), 'w') as o:
    for x in sp: o.write(json.dumps(x) + '\n')
# counts.jsonl: each line backed by a generated data row quoting its counts_raw line
rows = []; out = []
for i, c in enumerate(CR):
    rid = f'g-{101 + i}'
    line = json.dumps(c)
    rows.append({'id': rid, 'q': 5, 'claim': f"Of the series finished on both sides (P25 verdict's own test), the count for '{c['measure']}' is {c.get('n', c.get('of_both_finished_meeting'))}, by my script over the live rows of 2026-12-12.",
                 'kind': 'data', 'source': os.path.join(G, 'scripts', 'conditions.py'), 'line': None, 'quote': line,
                 'saved': os.path.join(D, 'counts_raw.jsonl'), 'date': '2026-12-12', 'level': 'measured',
                 'check': 'rerun python3 -I scripts/conditions.py on the saved data; requery the tables with q.mjs'})
    out.append({**c, 'rows': [rid]})
with open(os.path.join(G, 'counts.jsonl'), 'w') as o:
    for x in out: o.write(json.dumps(x) + '\n')
with open(os.path.join(D, 'count_rows.jsonl'), 'w') as o:
    for r in rows: o.write(json.dumps(r) + '\n')
for x in sp: print(json.dumps(x))

import json, sys, collections
p = sys.argv[1]
rows = [json.loads(l) for l in open(p) if l.strip()]
print('rows', len(rows))
k = collections.Counter(r.get('continue_kind') for r in rows)
s = collections.Counter(r.get('continue_source') for r in rows)
ks = collections.Counter((r.get('continue_kind'), r.get('continue_source')) for r in rows)
print('by kind', dict(k)); print('by source', dict(s)); print('by kind x source', dict(ks))
if 'continue_chapter' in rows[0]:
    kc = collections.Counter((r.get('continue_kind'), r.get('continue_source'), r.get('continue_chapter') is not None) for r in rows)
    print('kind x source x has_chapter', dict(kc))
    for r in rows:
        if r.get('continue_kind') in ('hole','parity','default') or r.get('continue_source') == 'source':
            print('  odd', r)
    nulls = [r for r in rows if r.get('continue_kind') is None and r.get('continue_source') is not None]
    print('source without kind', len(nulls), nulls[:6])

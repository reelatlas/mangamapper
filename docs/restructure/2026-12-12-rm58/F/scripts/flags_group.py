import json, sys, collections
src = sys.argv[1]
rows = [json.loads(l) for l in open(src) if l.strip()]
by = collections.Counter((r['kind'], r['status']) for r in rows)
kinds = sorted({r['kind'] for r in rows})
oldest = {}
newest_any = {}
for r in rows:
    k = r['kind']
    if r['status'] == 'open':
        if k not in oldest or r['created_at'] < oldest[k]['created_at']:
            oldest[k] = r
    if k not in newest_any or r['created_at'] > newest_any[k]:
        newest_any[k] = r['created_at']
print('total', len(rows), 'open', sum(1 for r in rows if r['status'] == 'open'))
for st in sorted({r['status'] for r in rows}):
    print('status', st, sum(1 for r in rows if r['status'] == st))
for k in kinds:
    o = oldest.get(k)
    print(f"kind={k} open={by[(k,'open')]} confirmed={by[(k,'confirmed')]} dismissed={by[(k,'dismissed')]} other={sum(v for (kk,s),v in by.items() if kk==k and s not in ('open','confirmed','dismissed'))} oldest_open={o['created_at'][:10] if o else None} oldest_open_id={o['id'] if o else None} newest_any={newest_any[k][:10]}")
srcs = collections.Counter((r['source'], r['kind']) for r in rows if r['status']=='open')
for (s,k),v in sorted(srcs.items()):
    print(f"open_by_source source={s} kind={k} n={v}")

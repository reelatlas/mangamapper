import json, sys, collections
rows=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{')]
print('count', len(rows))
print('by source', collections.Counter(r['source'] for r in rows))
print('min episode', min(r['episode'] for r in rows))
by_day=collections.Counter((r['created_at'][:16], r['source']) for r in rows)
for k,v in sorted(by_day.items(), key=lambda x:x[0][0])[-12:]: print('created', k, v)
for r in rows[:6]: print(json.dumps(r))

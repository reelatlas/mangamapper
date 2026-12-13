import json, sys, collections
rows=[json.loads(l) for l in open(sys.argv[1]) if l.startswith('{')]
afg=[r for r in rows if r['source']=='afg']
print('afg episodes', [r['episode'] for r in afg])
print('afg created_at distinct', sorted(set(r['created_at'][:19] for r in afg))[:3], '...', sorted(set(r['created_at'][:19] for r in afg))[-1])
print('afg created_at min/max', min(r['created_at'] for r in afg), max(r['created_at'] for r in afg))
print('all created_at newest', max(r['created_at'] for r in rows))
print('lowest 5 episodes', sorted(r['episode'] for r in rows)[:5])
for r in afg[:3]: print(json.dumps(r))

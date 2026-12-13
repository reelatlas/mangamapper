import json, sys, collections
rows=[json.loads(l) for l in open(sys.argv[1]) if l.strip().startswith('{')]
print('series rows', len(rows))
c=collections.Counter(r.get('permanence') for r in rows)
for k,v in c.items(): print('permanence', k, v)
c2=collections.Counter((r.get('status'), r.get('manga_status')) for r in rows)
for k,v in sorted(c2.items(), key=str): print('status/manga_status', k, v)
c3=collections.Counter(r.get('source_type') for r in rows)
for k,v in sorted(c3.items(), key=str): print('source_type', k, v)

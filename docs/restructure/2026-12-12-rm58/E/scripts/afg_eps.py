import json, sys
d=json.loads(open(sys.argv[1]).readline()); eps=d['raw']['episodes']
for e in eps:
    if e['number']<=40: print(e['number'], e['type'], e['chapters'], e.get('afgLabel'), e.get('canonStart'))
print('continua', json.dumps(d['raw'].get('continua'))[:300])
print('seasons', json.dumps(d['raw'].get('seasons'))[:300])

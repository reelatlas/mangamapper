import json, sys
f = sys.argv[1]; L = int(sys.argv[2]); want = {}
for a in sys.argv[3:]:
    s, eps = a.split(':'); want[s] = {float(x) for x in eps.split(',')}
for l in open(f):
    r = json.loads(l)
    if r['series'] in want and float(r['n']) in want[r['series']]:
        print('##', r['series'], r['n'])
        for a in r.get('annotations') or []:
            print('  A', a.get('kind'), '|', (a.get('note') or '')[:L])
        an = r.get('anchor')
        if an: print('  N', an.get('chapters_adapted'), '|', (an.get('note') or '')[:L])

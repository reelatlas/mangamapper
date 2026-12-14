import json, sys, collections, math
rows = [json.loads(l) for l in open(sys.argv[1]) if l.strip()]
c = collections.Counter()
for r in rows:
    k, v, e = r['continue_kind'], r['continue_chapter'], r['chapter']
    if v is None: c[(k, 'no point')] += 1; continue
    e = float(e); v = float(v)
    case = 'same chapter (END)' if v == e else 'END+1' if v == math.floor(e) + 1 else 'further on' if v > e else 'below END'
    c[(k, r['continue_source'], case)] += 1
for key in sorted(c, key=str): print(key, c[key])

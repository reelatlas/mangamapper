import json, sys, collections
sys.path.insert(0, '/private/tmp/claude-501/s/012739196640/scratchpad/calib')
from common import *

pages, anchors, series, lists, eps = load()
sids = [s['id'] for s in series]
afl = {s['id']: s.get('afl_slug') for s in series}
RULED = {'bishoujo-senshi-sailor-moon': 'sailor-moon', 'digimon-adventure': 'digimon-digital-monsters'}  # rulings/afg-registrations.ts:18,27

res = []
cand_log = []
for p in pages:
    if not p['episodes']:
        res.append({'slug': p['slug'], 'status': 'empty page'}); continue
    chart = {e['n']: sorted(float(c) for c in e['ch']) for e in p['episodes']}
    cands = []
    for sid in sids:
        how = None
        if p['slug'] == sid: how = 'equal'
        elif RULED.get(p['slug']) == sid: how = 'ruled'
        elif sid.startswith(p['slug']) or p['slug'].startswith(sid): how = 'prefix'
        elif afl.get(sid) == p['slug']: how = 'afl_slug'
        if how: cands.append((sid, how))
    if not cands:
        res.append({'slug': p['slug'], 'status': 'no slug candidate'}); continue
    tested = []
    for sid, how in cands:
        rows = [a for a in anchors[sid].values() if a['source'] == 'afg']
        if not rows:
            tested.append({'sid': sid, 'how': how, 'afg_rows': 0, 'agree': None}); continue
        ok = sum(1 for a in rows if chart.get(a['episode']) is not None and sorted(set(chart[a['episode']])) == sorted(set(parse_plain(a['chapters_adapted']) or [])))
        tested.append({'sid': sid, 'how': how, 'afg_rows': len(rows), 'agree': ok / len(rows), 'ok': ok,
                       'manual': sum(1 for a in anchors[sid].values() if a['source'] in ('manual', 'wiki'))})
    res.append({'slug': p['slug'], 'status': 'tested', 'cands': tested})

json.dump(res, open(BASE + 'calib/match.json', 'w'), indent=1)
# pick: each page -> passing candidates; a series taken once (best agreement)
best = {}
for r in res:
    for c in r.get('cands', []):
        if c['agree'] is not None and c['agree'] >= 0.9:
            if c['sid'] not in best or c['agree'] > best[c['sid']][1]:
                best[c['sid']] = (r['slug'], c['agree'], c['how'], c['afg_rows'], c['manual'])
json.dump(best, open(BASE + 'calib/matched.json', 'w'), indent=1)
st = collections.Counter(r['status'] for r in res)
print(st)
print('matched series', len(best), collections.Counter(v[2] for v in best.values()))
print('pages matched', len(set(v[0] for v in best.values())))
fail = []
for r in res:
    if r['status'] != 'tested': continue
    if not any(c['sid'] in best and best[c['sid']][0] == r['slug'] for c in r['cands']):
        fail.append((r['slug'], [(c['sid'], c['how'], c['afg_rows'], None if c['agree'] is None else round(c['agree'], 2), c.get('manual')) for c in r['cands']]))
print('tested pages unmatched', len(fail))
for f in fail: print(' ', f)
for s, v in sorted(best.items()): print(s, v)

import json, collections, sys, os, re
D = sys.argv[1]
def load(n): return [json.loads(l) for l in open(os.path.join(D, 'data', n)) if l.strip().startswith('{')]
comp = load('components.jsonl'); woe = load('woe.jsonl')
C = collections.Counter
ns = [c for c in comp if c['kind'] != 'season' and c['episode_start'] is None]
norm = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
for c in sorted(ns, key=lambda c: (c['series_id'], c['season_order'])):
    m = [w for w in woe if w['series_id'] == c['series_id'] and (norm(c['label']) and (norm(c['label']) in norm(w['title']) or norm(w['title']) in norm(c['label'])))]
    print('NS', c['series_id'], c['anilist_id'], c['kind'], 'so', c['season_order'], 'wp', c['watch_position'], repr(c['label']), '| ledger title match:', [(w['position'], w['origin'], w['standing']) for w in m])
halo = [w for w in woe if w['origin']=='halo']
def bucket(n):
    m = re.match(r'^\s*\[?([a-z_ ]+?)[\]:—-]', n or '')
    return m.group(1) if m else (n or '')[:30]
print('halo note heads x standing', sorted(C((bucket(w['note']), w['standing']) for w in halo).items(), key=str)[:40])
print('series with ledger rows', len({w['series_id'] for w in woe}))
print('ledger positions integer?', C(float(w['position']).is_integer() for w in woe))

import json, collections, sys, os
D = sys.argv[1]
def load(n): return [json.loads(l) for l in open(os.path.join(D, 'data', n)) if l.strip().startswith('{')]
comp = load('components.jsonl'); woe = load('woe.jsonl'); eps = load('episodes_nontv.jsonl'); ser = {s['id']: s for s in load('series.jsonl')}
C = collections.Counter
print('components', len(comp))
print('comp kind x span x watch_position', sorted(C((c['kind'], c['episode_start'] is not None, c['watch_position'] is not None, c['air_date'] is not None) for c in comp).items()))
print('woe', len(woe))
print('woe kind x origin x standing x label', sorted(C((w['kind'], w['origin'], w['standing'], w['display_label'] is not None) for w in woe).items(), key=str))
print('woe anilist null by origin', sorted(C((w['origin'], w['anilist_id'] is None) for w in woe).items()))
print('woe relation', sorted(C(w['relation'] for w in woe).items(), key=str))
print('woe chapter/ch_adapted set', sorted(C((w['origin'], w['chapter'] is not None, w['chapters_adapted'] is not None) for w in woe).items()))
print('eps', len(eps))
print('eps format x type x minted_by', sorted(C((e['format'], e['type'], e['minted_by']) for e in eps).items(), key=str))
# episode inside a component span, which kind
spans = collections.defaultdict(list)
for c in comp:
    if c['episode_start'] is not None: spans[c['series_id']].append(c)
def compof(e):
    for c in spans[e['series_id']]:
        if c['episode_start'] <= e['number'] <= (c['episode_end'] if c['episode_end'] is not None else 10**9): return c['kind']
    return None
print('eps format x containing comp kind', sorted(C((e['format'], compof(e)) for e in eps).items(), key=str))
# same work in two shapes
compids = {(c['series_id'], c['anilist_id']): c for c in comp if c['kind'] != 'season'}
both = [(k, compids[k]['episode_start'] is not None) for k in compids if any((w['series_id'], w['anilist_id']) == k for w in woe)]
print('extra components also a ledger row (same series, anilist id)', len(both), C(b[1] for b in both))
nullspan_extra = [c for c in comp if c['kind'] != 'season' and c['episode_start'] is None]
print('null-span extra comps', len(nullspan_extra), 'in series', len({c['series_id'] for c in nullspan_extra}))
nsboth = [c for c in nullspan_extra if any((w['series_id'], w['anilist_id']) == (c['series_id'], c['anilist_id']) for w in woe)]
print('null-span extras also ledger by id', len(nsboth))
nsdate = [c for c in nullspan_extra if any(w['series_id'] == c['series_id'] and w['air_date'] and w['air_date'] == c['air_date'] for w in woe)]
print('null-span extras with a same-series ledger row of same air_date', len(nsdate))
print('null-span season comps', sum(1 for c in comp if c['kind']=='season' and c['episode_start'] is None))

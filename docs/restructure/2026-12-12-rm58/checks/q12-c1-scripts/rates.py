import json, collections, sys
P = sys.argv[1]
J = lambda n: [json.loads(l) for l in open(f'{P}/data/{n}.jsonl')]
R = json.load(open(f'{P}/data/rulings.json'))
ov = {s: {int(k): v for k, v in m.items()} for s, m in R['etMap'].items()}
shifts = R['ns']['SOURCE_NUMBERING_SHIFTS']
S = {s['id']: s for s in J('series')}
afl = {r['slug']: r['raw'] for r in J('afl')}
afg = {r['slug']: r['raw'] for r in J('afg')}
comps = collections.defaultdict(list)
for c in J('components'): comps[c['series_id']].append(c)
afgids = collections.defaultdict(list)
for e in J('extids'):
    if e['source'] == 'afg': afgids[e['series_id']].append(e['external_id'])
afgusers = collections.Counter(x for v in afgids.values() for x in v)
norm = lambda t: 'canon' if t == 'anime-only-canon' else t
total = sum(len(m) for m in ov.values())
print('overrides_total', total, 'entries', len(R['et']), 'series', len(ov))
# AFL join variants
def afl_rows(sid, variant):
    s = S.get(sid)
    if not s or not s['afl_slug'] or s['afl_slug'] not in afl: return None
    cs = [c for c in comps[sid] if c['afl_slug']]
    if variant >= 1 and any(c['afl_slug'] != s['afl_slug'] or c['afl_offset'] for c in cs): return None
    return {e['number']: e['type'] for e in afl[s['afl_slug']]['episodes']}
for variant in (0, 1):
    settled = differ = nj = aoc = 0; ser = set(); missing = 0
    for sid, m in ov.items():
        rows = afl_rows(sid, variant)
        if rows is None: nj += len(m); continue
        for ep, t in m.items():
            if ep not in rows: missing += 1; continue
            settled += 1
            if norm(rows[ep]) != t:
                differ += 1; ser.add(sid)
                if rows[ep] == 'anime-only-canon': aoc += 1
    print(f'AFL v{variant}: not_joinable={nj} missing_ep={missing} settled={settled} differ={differ} rate={differ/max(settled,1):.4f} series={len(ser)} aoc_in_differ={aoc}')
# AFG
def afg_rows(sid, variant):
    ids = afgids.get(sid, [])
    if len(ids) != 1 or ids[0] not in afg: return None
    if variant >= 1 and afgusers[ids[0]] > 1: return None
    return {e['number']: e for e in afg[ids[0]]['episodes']}
claims = lambda e: e['type'] != 'canon' or bool(e.get('chapters'))
for variant in (0, 1):
    settled = differ = nj = none = 0; ser = set(); noneser = set(); shapes = collections.Counter(); shser = collections.defaultdict(set)
    for sid, m in ov.items():
        rows = afg_rows(sid, variant)
        if rows is None: nj += len(m); continue
        for ep, t in m.items():
            e = rows.get(ep)
            if not e or not claims(e): none += 1; noneser.add(sid); continue
            settled += 1
            if e['type'] != t:
                differ += 1; ser.add(sid)
                k = 'type_' + '_vs_'.join(sorted([e['type'], t]))
                shapes[k] += 1; shser[k].add(sid)
    print(f'AFG v{variant}: not_joinable={nj} settled={settled} differ={differ} rate={differ/max(settled,1):.4f} series={len(ser)} none={none} noneser={len(noneser)}')
    print('  shapes', {k: (v, len(shser[k])) for k, v in shapes.items()})

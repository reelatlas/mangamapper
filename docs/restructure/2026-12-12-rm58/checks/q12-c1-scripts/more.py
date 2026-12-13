import json, collections, sys, re
P = sys.argv[1]
J = lambda n: [json.loads(l) for l in open(f'{P}/data/{n}.jsonl')]
R = json.load(open(f'{P}/data/rulings.json'))
ov = {s: {int(k): v for k, v in m.items()} for s, m in R['etMap'].items()}
shifted = set(R['ns']['SOURCE_NUMBERING_SHIFTS'])
S = {s['id']: s for s in J('series')}
afl = {r['slug']: r['raw'] for r in J('afl')}
afg = {r['slug']: r['raw'] for r in J('afg')}
afgids = collections.defaultdict(list)
for e in J('extids'):
    if e['source'] == 'afg': afgids[e['series_id']].append(e['external_id'])
users = collections.Counter(x for v in afgids.values() for x in v)
norm = lambda t: 'canon' if t == 'anime-only-canon' else t
def aflrows(sid):
    s = S.get(sid)
    if s and s['afl_slug'] in afl: return {e['number']: e['type'] for e in afl[s['afl_slug']]['episodes']}
def afgpage(sid):
    ids = afgids.get(sid, [])
    if len(ids) == 1 and ids[0] in afg: return ids[0]
def afgrows(sid):
    p = afgpage(sid)
    if p: return {e['number']: e for e in afg[p]['episodes']}
claims = lambda e: e['type'] != 'canon' or bool(e.get('chapters'))
# AFL shapes
sh = collections.Counter(); ss = collections.defaultdict(set)
for sid, m in ov.items():
    r = aflrows(sid)
    if not r: continue
    for ep, t in m.items():
        if ep in r and norm(r[ep]) != t:
            k = '_vs_'.join(sorted([norm(r[ep]), t])); sh[k] += 1; ss[k].add(sid)
print('AFL shapes', {k: (v, len(ss[k])) for k, v in sh.items()})
# o-30, o-31
st = {(e['series_id'], e['number']): e['type'] for e in J('episodes')}
held = sum(1 for sid, m in ov.items() for ep, t in m.items() if st.get((sid, ep)) == t)
nostored = sum(1 for sid, m in ov.items() for ep in m if (sid, ep) not in st)
print('o-31 held', held, 'nostored', nostored)
c = collections.Counter()
for sid in S:
    r = aflrows(sid)
    if not r: continue
    for ep, t in r.items():
        if t == 'anime-only-canon' and ep not in ov.get(sid, {}) and (sid, ep) in st: c[st[(sid, ep)]] += 1
print('o-30 aoc stored', dict(c))
# pairs
def pairs(mode, skip=()):
    out = collections.Counter(); bys = collections.Counter(); shs = collections.Counter(); kinds = collections.Counter(); ser = set()
    for sid, m in ov.items():
        if sid in shifted or sid in skip: continue
        a, g = aflrows(sid), afgrows(sid)
        if not a or not g: continue
        for ep, t in m.items():
            if ep not in a or ep not in g: continue
            if mode != 'all' and not claims(g[ep]): continue
            x = a[ep] if mode == 'exact' else norm(a[ep]); y = g[ep]['type']
            out['compared'] += 1; bys[sid] += 1; ser.add(sid)
            if x == y: out['agree'] += 1
            if x != t and y != t: out['both_differ'] += 1
            if x == y and x != t: out['shared'] += 1; shs[sid] += 1; kinds[f'{x}->{t}'] += 1
            if x != t and y == t: out['only_afl'] += 1
            if y != t and x == t: out['only_afg'] += 1
            if x == t and y == t: out['both_right'] += 1
    print(mode, skip, dict(out), 'series', len(ser), 'top', bys.most_common(2), 'shared_by', shs.most_common(2), 'kinds', dict(kinds))
pairs('claims'); pairs('claims', ('boruto-naruto-next-generations',)); pairs('all'); pairs('exact')
# chart vs manual/wiki
A = {(a['series_id'], a['episode']): a for a in J('anchors')}
res = collections.defaultdict(set)
for (sid, ep), a in A.items():
    if a['source'] in ('manual', 'wiki'): res[sid].add(ep)
settled = differ = 0; ser = set(); shp = collections.Counter(); shs = collections.defaultdict(set); none1 = none2 = 0; n1s = set(); n2s = set(); byser = collections.Counter()
for sid in S:
    g = afgrows(sid)
    if not g: continue
    for ep in res[sid]:
        e = g.get(ep); ch = A[(sid, ep)]['chapter']
        if not e or not e.get('chapters'):
            none1 += 1; n1s.add(sid)
            if e: none2 += 1; n2s.add(sid)
            continue
        end = max(e['chapters']); settled += 1
        if float(end) != float(ch):
            differ += 1; ser.add(sid); byser[sid] += 1; d = float(end) - float(ch)
            k = 'later' if d > 0 else 'earlier'; shp[k] += 1; shs[k].add(sid)
            k2 = 'off_by_one' if abs(d) <= 1 else ('two_to_five' if abs(d) <= 5 else 'over_five'); shp[k2] += 1; shs[k2].add(sid)
print(f'chart settled={settled} differ={differ} series={len(ser)} none_all={none1}/{len(n1s)} none_row={none2}/{len(n2s)}', {k: (v, len(shs[k])) for k, v in shp.items()})
print(' chart differ by series', byser.most_common(5))
# continua
cs = 0; skip = 0; dif = 0; cser = set(); rows = []
for sid in S:
    p = afgpage(sid)
    if not p: continue
    c = afg[p]['continua']
    if not c or c.get('endEpisode') is None or c.get('endChapter') is None: continue
    if (c.get('endSeason') not in (None, 1)) or users[p] > 1: skip += 1; continue
    ep = c['endEpisode']
    if ep in res[sid]:
        cs += 1; ch = A[(sid, ep)]['chapter']
        if float(c['endChapter']) != float(ch): dif += 1; cser.add(sid); rows.append((sid, ep, c['endChapter'], ch))
print(f'continua settled={cs} differ={dif} series={len(cser)} skipped={skip}', rows)
# pairs on chapters (staged chart vs mu/afg-continua anchors)
for src in ('mu', 'afg-continua'):
    n = 0
    for (sid, ep), a in A.items():
        if a['source'] != src: continue
        g = afgrows(sid)
        if g and g.get(ep) and g[ep].get('chapters'): n += 1
    print('chart beside', src, 'anchor:', n)

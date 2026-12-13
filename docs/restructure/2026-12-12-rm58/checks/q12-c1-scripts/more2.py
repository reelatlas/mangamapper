import json, collections, sys, re, glob, os
P, F = sys.argv[1], sys.argv[2]
exec(open(f'{P}/scripts/common.py').read()) if os.path.exists(f'{P}/scripts/common.py') else None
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
print('AFG types', collections.Counter(e['type'] for g in afg.values() for e in g['episodes']))
def aflrows(sid):
    s = S.get(sid)
    if s and s['afl_slug'] in afl: return {e['number']: e['type'] for e in afl[s['afl_slug']]['episodes']}
def afgrows(sid):
    ids = afgids.get(sid, [])
    if len(ids) == 1 and ids[0] in afg: return {e['number']: e for e in afg[ids[0]]['episodes']}
# r-8 exact over all rows
o = collections.Counter(); aocmatch = 0
for sid, m in ov.items():
    if sid in shifted: continue
    a, g = aflrows(sid), afgrows(sid)
    if not a or not g: continue
    for ep, t in m.items():
        if ep in a and ep in g:
            x, y = a[ep], g[ep]['type']; o['compared'] += 1
            if x == y and x != t: o['shared'] += 1
            if x == 'anime-only-canon' and y == x: aocmatch += 1
print('r-8 exact all', dict(o), 'aoc matches', aocmatch)
# r-9 detail
A = {(a['series_id'], a['episode']): a for a in J('anchors')}
for (sid, ep), a in A.items():
    if a['source'] == 'mu':
        g = afgrows(sid)
        if g and g.get(ep) and g[ep].get('chapters'): print(' r-9 mu+chart', sid, ep, a['chapter'], max(g[ep]['chapters']), 'ids', afgids[sid])
# o-32 split
for sid in ('naruto-shippuden', 'inuyasha', 'one-piece'):
    g = afgrows(sid); c = collections.Counter()
    for (s2, ep), a in A.items():
        if s2 != sid or a['source'] not in ('manual', 'wiki'): continue
        e = g.get(ep) if g else None
        if e and e.get('chapters'):
            d = float(max(e['chapters'])) - float(a['chapter'])
            if d: c['one' if abs(d) <= 1 else ('2to5' if abs(d) <= 5 else 'over5')] += 1
    print(' o-32', sid, dict(c))
# r-16 reasons
ents = R['et']; rs = [e.get('reason', '') for e in ents]
na = sum(1 for r in rs if re.search(r'\bAFL\b', r)); ng = sum(1 for r in rs if re.search(r'\bAFG\b', r)); nb = sum(1 for r in rs if re.search(r'\bAFL\b', r) and re.search(r'\bAFG\b', r))
nd = sum(1 for r in rs if re.search(r'disagree|split|differ|conflict', r, re.I))
na2 = sum(1 for r in rs if re.search(r'AFL|animefillerlist', r, re.I)); ng2 = sum(1 for r in rs if re.search(r'AFG|animefillerguide', r, re.I))
print('r-16 entries', len(ents), 'afl', na, 'afg', ng, 'both', nb, 'disagree', nd, '| loose afl', na2, 'afg', ng2)
# MU
mu = J('mu'); bym = collections.Counter(s['manga_anilist_id'] for s in S.values() if s['manga_anilist_id'])
last = {}
for (sid, ep), a in A.items():
    if sid not in last or ep > last[sid][0]: last[sid] = (ep, a)
tok = lambda s: len(re.findall(r'\bChap\b', s))
skipped_all = sum(1 for m in mu if (m['raw'].get('anime') or {}).get('end') and tok(m['raw']['anime']['end']) != 1)
settled = []; skipped_j = 0
for m in mu:
    end = (m['raw'].get('anime') or {}).get('end')
    if not end: continue
    if tok(end) != 1: continue
    if bym[m['manga_anilist_id']] != 1: continue
    sid = [s['id'] for s in S.values() if s['manga_anilist_id'] == m['manga_anilist_id']][0]
    if sid not in last or last[sid][1]['source'] not in ('manual', 'wiki'): continue
    v = float(re.search(r'\bChap\s+([\d.]+)', end).group(1)); st = float(last[sid][1]['chapter'])
    settled.append((sid, last[sid][0], st, v, end))
dif = [x for x in settled if x[2] != x[3]]
print(f'MU settled={len(settled)} differ={len(dif)} series={len(set(x[0] for x in dif))} skipped(all with end)={skipped_all} mu_rows={len(mu)}')
sh = collections.Counter()
for x in dif:
    d = x[3] - x[2]; sh['later' if d > 0 else 'earlier'] += 1
    sh['one' if abs(d) <= 1 else ('2to5' if abs(d) <= 5 else 'over5')] += 1
    rest = re.sub(r'^\s*(Vol\s+[\d.]+,\s*)?Chap\s+[\d.]+\s*', '', x[4]).strip()
    sh['qual' if rest else 'bare'] += 1
    print('  ', x[0], x[1], x[2], repr(x[4]))
print(' MU shapes', dict(sh))
# m-23
files = [f for b in range(14, 25) for f in glob.glob(f'{F}/scripts/ingest/research/batch{b}/out*/*.json')]
files1 = [f for b in range(14, 25) for f in glob.glob(f'{F}/scripts/ingest/research/batch{b}/out/*.json')]
def keys(o, acc):
    if isinstance(o, dict):
        for k, v in o.items(): acc.add(k); keys(v, acc)
    elif isinstance(o, list):
        for v in o: keys(v, acc)
pin = 0; bad = 0; kk = collections.Counter()
for f in files:
    try: d = json.load(open(f))
    except Exception: bad += 1; continue
    acc = set(); keys(d, acc)
    hit = [k for k in acc if re.search(r'protocol|pin|hash', k, re.I)]
    if hit: pin += 1; kk.update(hit)
print('m-23 files(out*)', len(files), 'files(out/)', len(files1), 'unparsable', bad, 'with protocol/pin/hash key', pin, kk.most_common(5))

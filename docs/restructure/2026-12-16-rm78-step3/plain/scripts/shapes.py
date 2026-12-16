import json, re, collections, sys
REPO = '/Users/sean/Projects/mangamapper/'
OUT = '/private/tmp/claude-501/s/012739196640/scratchpad/plain/'
L = json.load(open(REPO + 'docs/restructure/2026-12-16-rm78-step3/packets/plain.json'))
R = [json.loads(l) for l in open(OUT + 'anchors.jsonl')]
by = collections.defaultdict(list)
for r in R: by[r['series_id']].append(r)
for s in by: by[s].sort(key=lambda r: r['episode'])
row = {(r['series_id'], r['episode']): r for r in R}
handset_series = {r['series_id'] for r in R if r['continue_source'] == 'manual'}

PLAIN = re.compile(r'^\s*(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+(?:\.\d+)?))?\s*$')
def segs(s):
    return [x.strip() for x in re.split(r'[,;](?![^()]*\))|\s·\s', s or '') if x.strip()]
def entry_chs(e):
    m = PLAIN.match(e)
    if not m: return None
    a = float(m.group(1)); b = float(m.group(2)) if m.group(2) else a
    if m.group(2) and (a != int(a) or b != int(b)): return [a, b]
    out = []; x = a
    while x <= b and b - a < 400: out.append(x); x += 1
    return out
def parse(s):
    """(chapters in order, all-plain?)"""
    out = []; plain = True
    for e in segs(s):
        c = entry_chs(e)
        if c is None:
            plain = False
            c = [float(n) for n in re.findall(r'(?<![\d.])(\d+(?:\.\d+)?)(?![\d.])', re.sub(r'\([^)]*\)', ' ', e))]
        out += c
    return out, plain
def fmt(x):
    return None if x is None else (int(x) if float(x) == int(float(x)) else x)
def rowtxt(r):
    return '%s ep %s "%s" S%s E%s %s' % ('', r['episode'], r['chapters_adapted'], fmt(r['start_chapter']), fmt(r['chapter']), r['source'])

def listed(sid):
    return [r for r in by[sid] if r['chapters_adapted']]
def neigh(sid, ep, step):
    ls = listed(sid); idx = [i for i, r in enumerate(ls) if r['episode'] == ep][0]
    k = idx + step
    return ls[k] if 0 <= k < len(ls) else None

recs = []
for l in L:
    sid, ep = l['series_id'], l['episode']
    me = row[(sid, ep)]
    chs, plain = parse(me['chapters_adapted'])
    S, E = me['start_chapter'], me['chapter']
    base = dict(series=sid, ep=ep, sentence=me['chapters_adapted'], S=fmt(S), E=fmt(E), writer=me['source'], wait=l['wait'],
                handset_series=sid in handset_series, cont=me['continue_chapter'] is not None, cont_src=me['continue_source'],
                stored_matches_packet=(l['start'] == S and l['end'] == E and l['sentence'] == me['chapters_adapted']))
    prev, nxt = neigh(sid, ep, -1), neigh(sid, ep, 1)
    base['prev'] = rowtxt(prev) if prev else None
    base['next'] = rowtxt(nxt) if nxt else None
    keys = []
    if l['wait'] == 'outside_start_end':
        below = [c for c in chs if S is not None and c < S]
        above = [c for c in chs if E is not None and c > E]
        if below:
            m = max(below); gap = S - m
            if m != int(m): keys.append('below START: decimal')
            elif gap == 1:
                pc, _ = parse(prev['chapters_adapted']) if prev else ([], True)
                if prev and m in pc:
                    if prev['chapter'] == S and pc and pc[-1] == S: keys.append('below START adj: held by prev, prev ends on START (2-chapter overlap)')
                    else: keys.append('below START adj: held by prev, other overlap')
                else: keys.append('below START adj: not held by prev')
            else:
                band = '2-5' if gap <= 5 else '>5'
                held = []
                for c in below:
                    h = any(r['episode'] < ep and r['start_chapter'] is not None and r['start_chapter'] <= c <= r['chapter'] and c in parse(r['chapters_adapted'])[0] for r in listed(sid))
                    h2 = any(r['episode'] < ep and c in parse(r['chapters_adapted'])[0] for r in listed(sid))
                    held.append('in' if h else 'listed-outside' if h2 else 'none')
                hk = 'held inside an earlier START-END' if all(x == 'in' for x in held) else 'held by none earlier' if all(x == 'none' for x in held) else 'mixed/earlier lists it outside its own START-END'
                keys.append('below START gap %s: %s' % (band, hk))
        if above:
            dec = [c for c in above if c != int(c)]; ints = [c for c in above if c == int(c)]
            if dec and not ints: keys.append('above END: decimal only')
            if ints:
                gap = min(ints) - E; band = '1' if gap == 1 else '2-5' if gap <= 5 else '>5'
                held = []
                for c in ints:
                    h = any(r['episode'] > ep and r['start_chapter'] is not None and r['start_chapter'] <= c <= r['chapter'] and c in parse(r['chapters_adapted'])[0] for r in listed(sid))
                    h2 = any(r['episode'] > ep and c in parse(r['chapters_adapted'])[0] for r in listed(sid))
                    held.append('in' if h else 'listed-outside' if h2 else 'none')
                hk = 'held inside a later START-END' if all(x == 'in' for x in held) else 'held by none later' if all(x == 'none' for x in held) else 'mixed/later lists it outside its own START-END'
                keys.append('above END gap %s: %s%s' % (band, hk, ' (+decimal)' if dec else ''))
        if not keys: keys.append('START or END empty / other')
    elif l['wait'] == 'shared_chapter':
        mine = set(chs)
        ls = listed(sid); pos = {r['episode']: i for i, r in enumerate(ls)}
        parts = []
        for r in ls:
            if r['episode'] == ep: continue
            pc, pplain = parse(r['chapters_adapted'])
            com = sorted(mine & set(pc))
            if com: parts.append((r, pc, pplain, com))
        base['partners'] = [(rowtxt(r), [fmt(c) for c in com]) for r, pc, pp, com in parts[:4]]
        if not parts:
            keys.append('shared: no partner by number parse (greedy-only name)')
        else:
            namers = collections.Counter(c for _, _, _, com in parts for c in com)
            ident = any(set(pc) == mine for _, pc, _, _ in parts)
            adj = [p for p in parts if abs(pos[p[0]['episode']] - pos[ep]) == 1]
            if ident: keys.append('shared: identical lists')
            elif max(namers.values()) >= 2: keys.append('shared: a chapter 3+ positions name')
            elif adj and len(adj[0][3]) == 1:
                r, pc, pplain, com = adj[0]; c = com[0]
                A, B = (r, me) if r['episode'] < ep else (me, r)
                ac, ap = parse(A['chapters_adapted']); bc, bp = parse(B['chapters_adapted'])
                fails = []
                if not (ap and bp): fails.append('plain entry (a partner is worded)')
                if ac.count(c) != 1 or bc.count(c) != 1: fails.append('listed once')
                if not (ac and ac[-1] == c): fails.append('A lists it last')
                if not (ac and max(ac) == c): fails.append("A's highest")
                if A['chapter'] != c: fails.append("A's END is it (A END %s)" % fmt(A['chapter']))
                if not (bc and bc[0] == c): fails.append('B lists it first')
                if not (bc and min(bc) == c): fails.append("B's lowest")
                if not (B['start_chapter'] is None or B['start_chapter'] == c): fails.append("B's START is it or empty (B START %s)" % fmt(B['start_chapter']))
                if B['episode'] - A['episode'] > 1: fails.append('[only filler between: unverified, %d eps apart]' % (B['episode'] - A['episode']))
                if not fails: fails.append('none found by this script')
                base['fails'] = fails
                keys.append('shared: adjacent, exactly one chapter')
            elif adj: keys.append('shared: adjacent, two or more chapters')
            else:
                d = min(abs(p[0]['episode'] - ep) for p in parts)
                n = min(len(p[3]) for p in parts)
                keys.append('shared: non-adjacent, %s eps apart, %s' % ('2-3' if d <= 3 else '>3', 'one chapter' if n == 1 else 'two+ chapters'))
    elif l['wait'] == 'neighbor_uncountable':
        for nb in (prev, nxt):
            if not nb: continue
            nc, np_ = parse(nb['chapters_adapted'])
            s = nb['chapters_adapted']
            if re.search(r'\d,\d{3}(?!\d)', re.sub(r'\([^)]*\)', ' ', s)): kind = 'thousands comma'
            elif re.search(r'(?<![\d.])0\d', s) or re.search(r'\.\d*0(?!\d)', s): kind = 'odd number (leading/trailing zero)'
            elif re.search(r'[A-Za-z?]', s): kind = 'words or marks'
            else: kind = None
            if kind:
                keys.append('neighbor: ' + kind); base['neighbor'] = rowtxt(nb); break
        if not keys: keys.append('neighbor: other (script could not name)')
    else:
        keys.append('listed_twice')
    base['shape'] = ' + '.join(keys)
    recs.append(base)

json.dump(recs, open(OUT + 'shapes.json', 'w'), indent=1)
tab = collections.defaultdict(list)
for r in recs: tab[(r['wait'], r['shape'])].append(r)
for (w, k), rs in sorted(tab.items(), key=lambda kv: (kv[0][0], -len(kv[1]))):
    wc = collections.Counter(r['writer'] for r in rs)
    print('%-20s %4d | %s | %s | handset-series %d | cont %d' % (w, len(rs), k, dict(wc), sum(r['handset_series'] for r in rs), sum(r['cont'] for r in rs)))
print('stored matches packet:', collections.Counter(r['stored_matches_packet'] for r in recs))
print('handset series of 90:', len(handset_series & {l['series_id'] for l in L}))

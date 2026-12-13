"""fam-A live reads. Run: python3 -I analyze.py <PAD>. Reads PAD/data/*.jsonl and the repo's
anchor-suppressed.ts (text only), prints one line a figure."""
import json, re, sys, collections

P = sys.argv[1]
REPO = '/Users/sean/Projects/mangamapper'

def load(n):
    out = []
    with open(f'{P}/data/{n}.jsonl') as f:
        for line in f:
            line = line.strip()
            if line.startswith('{'):
                out.append(json.loads(line))
    return out

A = load('anchors'); E = load('episodes'); S = load('series'); N = load('annotations')
typ = {(e['series_id'], e['number']): e['type'] for e in E}
loose = {s['id'] for s in S if s['mapping_mode'] == 'loose'}
parallel = {s['id'] for s in S if s.get('source_relation') == 'parallel'}
off = {(a['series_id'], a['episode']) for a in N if a['kind'] in ('adopted', 'side_source')}
reorder = {(a['series_id'], a['episode']) for a in N if a['kind'] in ('rearranged', 'graft')}

# suppressed rows, from the ruling map's text
txt = open(f'{REPO}/scripts/ingest/lib/rulings/anchor-suppressed.ts').read()
supp = set()
for m in re.finditer(r"seriesId: '([^']+)',\s*ruleId: 'A44',\s*value: \[([^\]]*)\]", txt):
    for v in m.group(2).split(','):
        if v.strip():
            supp.add((m.group(1), float(v)))
print(f'suppressed rows in map: {len(supp)}')

# 1. A1 / A40: anchors on non-canon rows, split loose / not
nc = [a for a in A if typ.get((a['series_id'], a['episode'])) not in (None, 'canon', 'mixed')]
ncl = [a for a in nc if a['series_id'] in loose]
print(f'A1 anchors on noncanon rows: {len(nc)}; on loose series: {len(ncl)}; on non-loose: {len(nc) - len(ncl)}')
for a in ncl[:8]:
    print('  A1-loose', a['series_id'], a['episode'], a['chapter'], a['source'], typ.get((a['series_id'], a['episode'])))
for a in [x for x in nc if x['series_id'] not in loose][:5]:
    print('  A1-nonloose', a['series_id'], a['episode'], a['chapter'], a['source'], typ.get((a['series_id'], a['episode'])))

# 2. anchors on suppressed, off-source, parallel
print(f'A44 anchors on suppressed rows: {sum(1 for a in A if (a["series_id"], float(a["episode"])) in supp)}')
print(f'T26 anchors on adopted/side_source rows: {sum(1 for a in A if (a["series_id"], a["episode"]) in off)}')
print(f'A46 anchors on parallel series: {sum(1 for a in A if a["series_id"] in parallel)} (parallel series {len(parallel)})')

# 3. A4 / A8 / A47: END vs the highest integer chapter in chapters_adapted
def ints(s):
    s = re.sub(r'\([^)]*\)', '', s or '')
    out = []
    for part in s.split(','):
        part = part.strip()
        m = re.match(r'^(\d+)\s*-\s*(\d+)', part)
        if m:
            out += [int(m.group(1)), int(m.group(2))]; continue
        m = re.match(r'^(\d+)(?![.\d])', part)
        if m:
            out.append(int(m.group(1)))
    return out
withrec = [a for a in A if a['chapters_adapted'] and ints(a['chapters_adapted'])]
below = [a for a in withrec if max(ints(a['chapters_adapted'])) > a['chapter']]
print(f'A8 anchors with a chapters_adapted record: {len(withrec)}; END below the record max: {len(below)}')
by_src = collections.Counter(a['source'] for a in below)
print(f'  by source: {dict(by_src)}')
big = sorted(below, key=lambda a: a['chapter'] - max(ints(a['chapters_adapted'])))
for a in big[:10]:
    print('  END<max', a['series_id'], a['episode'], 'END', a['chapter'], 'max', max(ints(a['chapters_adapted'])), repr(a['chapters_adapted'][:60]))

# 3b. coverage (max END) vs the max chapter in any record, per series (A4)
cov = collections.defaultdict(lambda: [0, 0])
for a in A:
    cov[a['series_id']][0] = max(cov[a['series_id']][0], a['chapter'])
    if a['chapters_adapted'] and ints(a['chapters_adapted']):
        cov[a['series_id']][1] = max(cov[a['series_id']][1], max(ints(a['chapters_adapted'])))
under = {k: v for k, v in cov.items() if v[1] > v[0] and k not in loose and k not in parallel}
print(f'A4 series whose coverage (max END) sits below a chapter their records list: {len(under)}')
for k, v in sorted(under.items(), key=lambda kv: kv[1][0] - kv[1][1])[:8]:
    print('  cov<rec', k, 'max END', v[0], 'max listed', v[1])

# 4. A9: END below START standing
lo = [a for a in A if a['start_chapter'] is not None and a['chapter'] < a['start_chapter']]
print(f'A9 anchors whose END sits below START: {len(lo)}')
for a in lo[:6]:
    print('  END<START', a['series_id'], a['episode'], a['start_chapter'], a['chapter'], a['source'])

# 5. A44 display: suppressed canon/mixed rows that sit BETWEEN two anchors of their series (interpolated, not carried)
eps_by = collections.defaultdict(list)
for a in A:
    eps_by[a['series_id']].append(a['episode'])
inside = []
for (sid, ep) in sorted(supp):
    xs = eps_by.get(sid, [])
    if xs and min(xs) < ep < max(xs) and typ.get((sid, int(ep))) in ('canon', 'mixed'):
        prev = max(x for x in xs if x < ep); nxt = min(x for x in xs if x > ep)
        pa = next(a for a in A if a['series_id'] == sid and a['episode'] == prev)
        na = next(a for a in A if a['series_id'] == sid and a['episode'] == nxt)
        inside.append((sid, int(ep), prev, pa['chapter'], nxt, na['chapter'], na['start_chapter']))
print(f'A44 suppressed canon/mixed rows inside their frontier: {len(inside)}')
for t in inside:
    print('  supp-inside', t[0], 'ep', t[1], '| prev ep', t[2], 'END', t[3], '| next ep', t[4], 'END', t[5], 'START', t[6])

# 6. A41: rearranged/graft annotations on loose or on rows with no anchor and no chapters
print(f'A41 rearranged/graft annotated rows: {len(reorder)}')
print(f'anchor sources: {dict(collections.Counter(a["source"] for a in A))}')
print(f'episode types: {dict(collections.Counter(e["type"] for e in E))}')

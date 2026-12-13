"""RM58 q12 worker `edges`: sort the stored episodes whose type is not decided one way, and count the signals.
Run: python3 -I edges.py   (reads INPUT, the frozen repo and the PAD pulls; writes into PAD only)"""
import collections, json, os, re

BASE = '/private/tmp/claude-501/s/222588466362/scratchpad/classify'
IN, PAD, REPO = BASE + '/input', BASE + '/edges', BASE + '/frozen'
FIT = REPO + '/docs/restructure/2026-12-12-rm58/model/fit/combos.jsonl'
LOG = []


def say(*a):
    s = ' '.join(str(x) for x in a)
    LOG.append(s)
    print(s)


def L(p):
    return [json.loads(l) for l in open(p, encoding='utf-8') if l.startswith('{')]


eps = L(IN + '/episodes.jsonl')
ann = L(IN + '/annotations.jsonl')
anc = L(IN + '/anchors.jsonl')
ser = {s['id']: s for s in L(IN + '/series.jsonl')}
ents = L(IN + '/entries.jsonl')
cor = L(PAD + '/correspondence.jsonl')
afl_pages = {r['slug']: r['raw'] for r in L(PAD + '/afl_shows.jsonl')}
afg_pages = {r['slug']: r['raw'] for r in L(PAD + '/afg_pages.jsonl')}
afg_links = L(PAD + '/afg_links.jsonl')
slugs = {s['id']: s.get('afl_slug') for s in L(PAD + '/series_slugs.jsonl')}
census = open(IN + '/census.txt', encoding='utf-8').read().split('\n')

import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shifts import SH, tr  # numbering-shifts.ts parsed, translateEpisodeNumber
SUPPRESSED = {'ranma-1-2'}  # AFG_CHART_SUPPRESSED, afg-chart-suppressed.ts:14


say(f'loaded: episodes {len(eps)} | annotations {len(ann)} | anchors {len(anc)} | series {len(ser)} | entries {len(ents)} | correspondence {len(cor)} | afl pages {len(afl_pages)} | afg pages {len(afg_pages)} | afg links {len(afg_links)} | numbering shifts {len(SH)}')

E = {(e['series_id'], e['number']): e for e in eps}
PIN = {}
for en in ents:
    for n, t in en['episodes']: PIN[(en['series'], n)] = (t, en['case'], en['rule'])
A = collections.defaultdict(list)
for a in ann: A[(a['series_id'], a['episode'])].append(a)
N = collections.defaultdict(set)
for a in anc: N[(a['series_id'], a['episode'])].add(a['source'])
C = collections.defaultdict(set)
for c in cor: C[(c['series_id'], c['episode'])].add(c['alignment'])

# AFL labels on stored numbers (series.afl_slug, the census's join; translate in the afl space; first of a duplicate kept)
AFL = {}
afl_nums = collections.defaultdict(set)
title_same = title_n = 0
norm = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
for sid, slug in slugs.items():
    p = afl_pages.get(slug or '')
    if not p: continue
    for ep in p.get('episodes', []):
        n = tr(sid, ep['number'], 'afl')
        if n is None: continue
        afl_nums[sid].add(n)
        if (sid, n) in AFL: continue
        AFL[(sid, n)] = ep
        if (sid, n) in E:
            title_n += 1; title_same += norm(ep.get('title')) == norm(E[(sid, n)]['title'])
say(f'afl join: {sum(1 for k in AFL if k in E)} stored episodes carry an AFL label (of {len(AFL)} AFL rows on linked series); titles equal after folding on {title_same} of {title_n}')

AFG = {}
for l in afg_links:
    sid = l['series_id']
    if sid in SUPPRESSED: continue
    p = afg_pages.get(l['external_id'])
    if not p: continue
    for ep in p.get('episodes', []):
        n = tr(sid, ep['number'], 'afg')
        if n is None or (sid, n) in AFG: continue
        AFG[(sid, n)] = ep
say(f'afg join: {sum(1 for k in AFG if k in E)} stored episodes carry an AFG row (of {len(AFG)} AFG rows on linked series)')

# ---------------- candidates per episode ----------------
CAND = collections.defaultdict(list)
RANK = ['default_only', 'sources_split', 'fact_missing', 'rules_collide', 'no_rule', 'word_missing', 'other', 'stored_fault']


def add(k, kind, what, settle, frm):
    if k not in E: return False
    if any(c['kind'] == kind and c['what'] == what for c in CAND[k]):
        for c in CAND[k]:
            if c['kind'] == kind and c['what'] == what and frm not in c['from']: c['from'].append(frm)
        return True
    CAND[k].append({'kind': kind, 'what': what, 'settle': settle, 'from': [frm]})
    return True


def census_count(cls):
    for l in census:
        m = re.match(rf'{cls}: (\d+)', l)
        if m: return int(m.group(1))


def census_series(cls):
    out, on = {}, False
    for l in census:
        if re.match(r'[a-z_]+: \d+', l): on = l.startswith(cls + ':'); continue
        m = re.match(r'   ([a-z0-9-]+): (\d+) ', l)
        if on and m: out[m.group(1)] = int(m.group(2))
    return out


# 1. type_default_unclassified (audit-ui-truth.ts:206-223, recomputed)
owed = collections.defaultdict(list)
for e in eps:
    if e['minted_by'] not in ('wiki', 'anilist'): continue
    k = (e['series_id'], e['number'])
    if k in PIN: continue
    n = tr(k[0], k[1], 'afl')
    if n is not None and n in afl_nums.get(k[0], set()): continue
    owed[k[0]].append(k[1])
    add(k, 'default_only', 'a wiki / anilist-minted row typed by the canon-tier default: no AFL classification and no T6 ruling (G59, T4)', 'research', 'type_default_unclassified')
cs = census_series('type_default_unclassified')
diff = {s: (len(owed.get(s, [])), cs.get(s)) for s in set(owed) | set(cs) if len(owed.get(s, [])) != cs.get(s)}
say(f'type_default_unclassified: {sum(len(v) for v in owed.values())} episodes on {len(owed)} series recomputed; census lists {len(cs)} series, {sum(cs.values())} episodes; series that differ: {len(diff)} {json.dumps(dict(sorted(diff.items())))}')

# 2. afl_anime_canon_unruled (audit-ui-truth.ts:584-603, recomputed)
unr = collections.defaultdict(list)
for (sid, n), ep in AFL.items():
    if ep.get('type') != 'anime-only-canon' or not ep.get('airDate'): continue
    e = E.get((sid, n))
    if not e or e['type'] != 'filler' or (sid, n) in PIN or A.get((sid, n)): continue
    unr[sid].append(n)
    add((sid, n), 'fact_missing', "whether AFL's anime-canon material is adopted or ruled (T27's batch-18 review: the row is filler by source kind, unreviewed)", 'research', 'afl_anime_canon_unruled')
cs = census_series('afl_anime_canon_unruled')
say(f'afl_anime_canon_unruled: recomputed {json.dumps({s: sorted(v) for s, v in sorted(unr.items())})}; census series counts {json.dumps(cs)}')

# 3. type_source_disagreement (audit-ui-truth.ts:153-186, recomputed)
strong, weak = collections.defaultdict(list), collections.defaultdict(list)
for (sid, n), a in AFG.items():
    if (sid, n) in PIN: continue
    e = E.get((sid, n))
    if not e or e['minted_by'] != 'afl': continue
    if not (a['type'] != 'canon' or (a.get('chapters') or [])): continue
    if e['type'] == a['type']: continue
    if e['type'] == 'mixed' and a['type'] == 'canon':
        weak[sid].append(n)
        add((sid, n), 'sources_split', 'AFL mixed against AFG canon with chapters (T4; the census parks it as granularity, not contradiction)', 'research', 'type_source_disagreement (weak)')
    else:
        strong[sid].append(n)
        add((sid, n), 'sources_split', f"AFL {e['type']} against AFG {a['type']}{' with chapters' if a['type'] == 'canon' else ''} (T4: a sitting, never an auto-flip)", 'research', 'type_source_disagreement (strong)')
say(f'type_source_disagreement: strong {json.dumps({s: sorted(v) for s, v in strong.items()})}; weak {sum(len(v) for v in weak.values())} episodes on {len(weak)} series {json.dumps({s: len(v) for s, v in sorted(weak.items())})}')
wl = [l for l in census if l.startswith('   (weak only')][0]
cw = {m.group(1): int(m.group(2)) for m in re.finditer(r'([a-z0-9-]+) (\d+)', wl.split('):', 1)[1])}
wd = {s: (len(weak.get(s, [])), cw.get(s)) for s in set(weak) | set(cw) if len(weak.get(s, [])) != cw.get(s) and s not in strong}
say(f'weak against the census line: census {sum(cw.values())} episodes on {len(cw)} series; series that differ (strong series aside): {len(wd)} {json.dumps(dict(sorted(wd.items())))}')

# 4. classes the census lists whole: mixed_fragment_only, unverified_share
for l in census:
    m = re.match(r'   ([a-z0-9-]+): \d+ mixed row\(s\) with only fragment ties and no anchor — (.*?) — T28', l)
    if m:
        for n in re.findall(r'(\d+) \[', m.group(2)):
            add((m.group(1), int(n)), 'fact_missing', "whether the fragment is the sole adaptation of a load-bearing source beat (T28's exception; otherwise filler + annotation)", 'research', 'mixed_fragment_only')
    m = re.match(r'   ([a-z0-9-]+): ep (\d+) — ch .* cited, share unverified', l)
    if m:
        add((m.group(1), int(m.group(2))), 'fact_missing', 'the share of the cited chapter (unverified, T28)', 'research', 'unverified_share')

# 5. format_missing (recomputed), anchors on filler
fm = [k for k, e in E.items() if e['format'] is None]
for k in fm: add(k, 'fact_missing', 'the format: no component covers the row and no FORMAT_OVERRIDES ruling (T29; format is never inferred into a type)', 'research', 'format_missing')
say(f'format_missing: {len(fm)} rows with a null format {sorted(f"{s} {n}" for s, n in fm)}')
fa = [(k, sorted(N[k])) for k, e in E.items() if e['type'] == 'filler' and k in N]
say(f'filler rows with an anchor: {[f"{s} {n} {t}" for (s, n), t in sorted(fa)]}')

# 6. fam-T questions (questions.jsonl, findings.md)
for k in [('fist-of-the-north-star', 130), ('detective-conan', 128), ('detective-conan', 1000), ('detective-conan', 1001)]:
    add(k, 'rules_collide', "T8 (a rehash is mixed only when it also holds new canon) against T28's recap clause (a pure-source remainder makes the row canon)", 'my ruling', 'fam-T question T8')
add(('claymore', 26), 'rules_collide', "T7 (any real canon in it, not filler) against T28 (a quoted fragment leaves the row filler + graft)", 'my ruling', 'fam-T findings T7/T28')
for n in (25, 26):
    add(('neon-genesis-evangelion', n), 'stored_fault', 'T13: a final-episode debate is not annotated', 'my ruling', 'fam-T question T13')

# 6b. the replay (replay.py): the stored type is not what the typing chain gives; shugo-chara's resort span is the join's limit, not a finding
for m in L(PAD + '/replay_mismatch.jsonl'):
    k = (m['series'], m['episode'])
    if m['series'] == 'shugo-chara' and m['lane'] == 'default':
        continue
    if m['lane'] == 'afg':
        add(k, 'sources_split', f"AFG {m['replay']} against the stored {m['stored']} default (T4: AFG fills the numbers AFL lacks)", 'research', 'replay (afg lane)')
    else:
        add(k, 'stored_fault', f"T6: stored {m['stored']} on a {m['minted_by']}-minted row that no list classifies and no ruling pins (the chain gives {m['replay']})", 'my ruling', 'replay (default lane)')

# 7. the combinations that are not `one` (fit.py's key, rebuilt on INPUT)
combos = {}
for c in L(FIT):
    key = json.dumps({k: c[k] for k in ['type', 'kinds', 'anchor', 'format', 'series_source_type', 'series_mapping_mode', 'series_visibility', 'series_source_relation', 'alignments']}, sort_keys=True)
    combos[key] = c
SEG = [
    ('staged series is the unclassified default', 'default_only', 'canon on a staged series is the unclassified default (T31, P39): nothing classified the row', 'research'),
    ('divergence on a mixed row', 'word_missing', 'which part of a mixed row a divergence note describes: a faithful alteration (T28) or a departure (T27)', 'a new word'),
    ('no-instrument series the anime is its own source', 'no_rule', 'what mixed means on a no-instrument series, where the anime is its own source (T27, T31)', 'a rule'),
    ('side_story is a weight-bearing tie', 'fact_missing', 'how much of the episode the side story fills: T26 counts side_story as weight-bearing, and the row is typed filler', 'research'),
    ('loose_parallel tracks a source arc', 'rules_collide', "T28 (loose_parallel records a fragment on a filler row) against the row's canon / mixed type", 'my ruling'),
    ('recap segment', 'word_missing', 'how much of the episode is recap: no closed list of words', 'a new word'),
    ('format null', 'fact_missing', 'the format: no component covers the row and no FORMAT_OVERRIDES ruling (T29; format is never inferred into a type)', 'research'),
    ('timeline B, the outline', 'word_missing', 'timeline B, the outline told only by the anime (T30): adapts has no word for it', 'a new word'),
    ("['other', 'source']", 'word_missing', 'a second adapted work: the row adapts the source and another work, and adapts holds one', 'a new word'),
    ("['none', 'source']", 'word_missing', 'an adopted row that also carries a source anchor: adapts holds one value', 'a new word'),
    ('faithful: two firm words set it differently', 'other', 'two stored annotations say two faithfulness values', 'research'),
    ('anime_only part of a mixed parallel row', 'word_missing', 'whether the anime_only part of a mixed parallel row is timeline B or D (T26, T30)', 'a new word'),
    ('share: unverified', 'fact_missing', 'the share of the cited chapter (unverified, T28)', 'research'),
    ('T28: unverified on a row not typed mixed', 'stored_fault', 'T28: an unverified share on a row not typed mixed (the anchor lands as mixed)', 'my ruling'),
    ('A1: a filler row carries a chapter anchor', 'stored_fault', 'A1: a filler row carries a chapter anchor', 'my ruling'),
]
unseen = collections.Counter(); seen_not_one = collections.Counter(); unmatched_seg = collections.Counter()
for e in sorted(eps, key=lambda e: (e['series_id'], e['number'])):
    k = (e['series_id'], e['number']); s = ser[e['series_id']]
    kinds = sorted(a['kind'] + (':' + a['basis'] if a['basis'] else '') for a in A.get(k, []))
    c = {'type': e['type'], 'kinds': kinds, 'anchor': '+'.join(sorted(N[k])) if k in N else 'none', 'format': e['format'],
         'series_source_type': s['source_type'], 'series_mapping_mode': s['mapping_mode'],
         'series_visibility': s['visibility'], 'series_source_relation': s['source_relation'], 'alignments': sorted(C.get(k, []))}
    cb = combos.get(json.dumps(c, sort_keys=True))
    if not cb: unseen[e['series_id']] += 1; continue
    if cb['fit'] == 'one': continue
    seen_not_one[cb['fit']] += 1
    hit = False
    for pat, kind, what, settle in SEG:
        if pat in cb['why']:
            add(k, kind, what, settle, cb['id']); hit = True
    if not hit: unmatched_seg[cb['id']] += 1
say(f'combinations: episodes whose key is in combos.jsonl and not `one`: {json.dumps(dict(seen_not_one))} (combos.jsonl says two 282, none 317, fault 5); episodes whose key is not in combos.jsonl: {sum(unseen.values())} {json.dumps(dict(unseen))}; not-one combos with no matched reason: {dict(unmatched_seg)}')

# ---------------- edges ----------------
groups = collections.OrderedDict()
for k in sorted(CAND):
    cs_ = sorted(CAND[k], key=lambda c: RANK.index(c['kind']))
    p = cs_[0]
    also = sorted({c['kind'] for c in cs_[1:] if c['kind'] != p['kind']}, key=RANK.index)
    frm = sorted({f for c in cs_ for f in c['from']})
    pin = PIN.get(k)
    g = (k[0], E[k]['type'], p['kind'], tuple(also), p['what'], p['settle'], tuple(frm), pin[0] if pin else None)
    groups.setdefault(g, []).append(k[1])
ROWMAP = {'type_default_unclassified': 'e-1', 'afl_anime_canon_unruled': 'e-2', 'type_source_disagreement (strong)': 'e-3', 'type_source_disagreement (weak)': 'e-4',
          'mixed_fragment_only': 'e-5', 'unverified_share': 'e-6', 'format_missing': 'e-7', 'fam-T question T8': 'e-8', 'fam-T findings T7/T28': 'e-9', 'fam-T question T13': 'e-10', 'replay (afg lane)': 'e-12', 'replay (default lane)': 'e-12'}
with open(PAD + '/edges.jsonl', 'w', encoding='utf-8') as f:
    for (sid, st, kind, also, what, settle, frm, pin), nums in groups.items():
        rows = sorted({ROWMAP.get(x, 'e-11') for x in frm}, key=lambda r: int(r[2:]))
        f.write(json.dumps({'series': sid, 'episodes': sorted(nums), 'stored_type': st, 'kind': kind, 'also': list(also), 'what': what,
                            'would_settle': settle, 'from': list(frm), 'pinned_type': pin, 'rows': rows}, ensure_ascii=False) + '\n')
say(f'edges: {len(CAND)} episodes in {len(groups)} lines')

kinds_out = []
for kind in RANK:
    gs = [(g, n) for g, n in groups.items() if g[2] == kind]
    if not gs: continue
    ne = sum(len(n) for _, n in gs); nser = len({g[0] for g, _ in gs})
    byw = collections.Counter()
    for g, n in gs: byw[g[4]] += len(n)
    ex = [f'{g[0]} {n[0]}' for g, n in sorted(gs, key=lambda x: -len(x[1]))[:3]]
    kinds_out.append({'kind': kind, 'episodes': ne, 'series': nser, 'examples': ex, 'largest_groups': [{'what': w, 'episodes': c} for w, c in byw.most_common(3)]})
    say(f'kind {kind}: {ne} episodes on {nser} series')
with open(PAD + '/kinds.jsonl', 'w', encoding='utf-8') as f:
    for r in kinds_out: f.write(json.dumps(r, ensure_ascii=False) + '\n')
pinned_edges = sum(1 for k in CAND if k in PIN)
say(f'edges on episodes a ruling pins: {pinned_edges}')

# ---------------- signals ----------------
def table(fn):
    t = collections.defaultdict(collections.Counter); p = collections.defaultdict(collections.Counter)
    for k, e in E.items():
        for v in fn(k, e):
            t[v][e['type']] += 1
            if k in PIN: p[v][PIN[k][0]] += 1
    return {v: dict(c) for v, c in sorted(t.items())}, {v: dict(c) for v, c in sorted(p.items())}


def afl_v(k, e):
    a = AFL.get(k); return [a['type'] if a else '(no AFL row)']


def afg_v(k, e):
    a = AFG.get(k)
    if not a: return ['(no AFG row)']
    v = a['type'] + (' + note ' + a['afgLabel'] if a.get('afgLabel') else '')
    return [v + (' with chapters' if a['type'] == 'canon' and a.get('chapters') else (' no chapters' if a['type'] == 'canon' else ''))]


def both_v(k, e): return [afl_v(k, e)[0] + ' | ' + afg_v(k, e)[0]]
def fmt_v(k, e): return [e['format'] or '(null)']
def ann_v(k, e): return sorted({a['kind'] for a in A.get(k, [])}) or ['(no annotation)']


WORDS = ['recap', 'special', 'summary', 'ova', 'movie', 'omake', 'digest', 'compilation', 'review', 'chibi', 'picture drama', 'bonus']
def word_v(k, e):
    t = (e['title'] or '').lower()
    return [w for w in WORDS if re.search(r'\b' + w + r'\b', t)] or ['(none of the words)']
def src_v(k, e):
    s = ser[k[0]]; return [f"{s['source_type']} / {s['source_relation']}"]
def mint_v(k, e): return [e['minted_by'] or '(null)']


USED = {
    "Anime Filler List's label": ('yes', REPO + '/scripts/ingest/lib/resolve.ts:171 and lib/ledger/t.ts:80 (T4: AFL first wherever it classifies)'),
    "Anime Filler Guide's label": ('partly', REPO + '/scripts/ingest/lib/afg.ts:125 and lib/ledger/t.ts:80 (T4: only where AFL has no page or lacks the number)'),
    'the two lists together': ('no', REPO + '/scripts/ingest/audit-ui-truth.ts:153 (listed for a sitting, never an auto-flip)'),
    "the episode's format": ('no', REPO + '/scripts/ingest/lib/ledger/t.ts:657 (T29: NEVER inferred into a type)'),
    'each annotation kind': ('partly', REPO + '/scripts/ingest/lib/side-source.ts:63 (side_source, adopted and the weight-bearing kinds only, via resolve.ts:176-184; the other kinds are read by the census, not the writer)'),
    'a word in the title': (None, None),
    "the series' source type and relation": ('partly', REPO + '/scripts/ingest/lib/resolve.ts:170 (source kind maps AFL anime-canon, T27) and lib/side-source.ts:82 (relation: parallel series only)'),
    'minted_by (who made the row)': ('partly', REPO + '/scripts/ingest/audit-ui-truth.ts:206 (wiki / anilist rows take the canon default; read by the census)'),
}
sig = [("Anime Filler List's label", afl_v), ("Anime Filler Guide's label", afg_v), ('the two lists together', both_v), ("the episode's format", fmt_v),
       ('each annotation kind', ann_v), ('a word in the title', word_v), ("the series' source type and relation", src_v), ('minted_by (who made the row)', mint_v)]
with open(PAD + '/signals.jsonl', 'w', encoding='utf-8') as f:
    for i, (name, fn) in enumerate(sig):
        t, p = table(fn)
        u = USED[name]
        f.write(json.dumps({'signal': name, 'against': 'stored_type', 'table': t, 'used_by_typing_today': u[0], 'shown_by': u[1], 'rows': [f'e-{21 + i}']}, ensure_ascii=False) + '\n')
        f.write(json.dumps({'signal': name, 'against': 'pinned_type', 'table': p, 'used_by_typing_today': u[0], 'shown_by': u[1], 'rows': [f'e-{21 + i}']}, ensure_ascii=False) + '\n')
        say(f'signal {name} vs stored_type: ' + json.dumps(t, ensure_ascii=False))
        say(f'signal {name} vs pinned_type: ' + json.dumps(p, ensure_ascii=False))

# check: no episode twice in edges.jsonl
seen, twice = set(), []
tot = 0
for l in open(PAD + '/edges.jsonl', encoding='utf-8'):
    r = json.loads(l)
    for n in r['episodes']:
        tot += 1
        if (r['series'], n) in seen: twice.append((r['series'], n))
        seen.add((r['series'], n))
say(f'check: {tot} episode entries in edges.jsonl, {len(seen)} distinct, {len(twice)} twice -> ' + ('ok: no episode twice' if not twice else 'FAIL ' + str(twice[:10])))
open(PAD + '/edges_out.txt', 'w', encoding='utf-8').write('\n'.join(LOG) + '\n')

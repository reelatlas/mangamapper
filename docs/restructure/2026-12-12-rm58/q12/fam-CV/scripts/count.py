"""fam-CV counts over the saved live reads (anchors, bounds, episodes, series). Prints labeled lines."""
import json, sys, collections, os
D = os.path.join(sys.argv[1], 'data')
def load(n):
    return [json.loads(l) for l in open(os.path.join(D, n)) if l.strip().startswith('{')]
A = load('anchors.jsonl'); B = load('bounds.jsonl'); E = load('episodes.jsonl'); S = load('series.jsonl')
typ = {(e['series_id'], e['number']): e['type'] for e in E}
ser = {s['id']: s for s in S}

withc = [a for a in A if a['continue_chapter'] is not None]
print(f"anchors {len(A)}; with continue_chapter {len(withc)}")
ks = collections.Counter((a['continue_source'], a['continue_kind']) for a in withc)
for k, v in sorted(ks.items(), key=lambda x: -x[1]):
    print(f"source/kind {k[0]}/{k[1]}: {v}")
# C1 straddles: continue == own END
st = [a for a in withc if float(a['continue_chapter']) == float(a['chapter'])]
sk = collections.Counter((a['continue_source'], a['continue_kind']) for a in st)
print(f"continue == END rows {len(st)}: " + ", ".join(f"{k[0]}/{k[1]}={v}" for k, v in sk.most_common()))
for a in [x for x in st if x['continue_source'] == 'manual'][:3]:
    print(f"  straddle example {a['series_id']} ep {a['episode']} END {a['chapter']} continue {a['continue_chapter']} kind {a['continue_kind']} note {str(a['continue_note'])[:120]!r}")
# healer rows equal END+1 and not post_series (C6 says the healer never stores END+1)
he = [a for a in withc if a['continue_source'] == 'healer' and float(a['continue_chapter']) == float(a['chapter']) + 1 and a['continue_kind'] != 'post_series']
print(f"healer rows storing END+1 outside post_series: {len(he)}")
# continue on rows the walk never visits (episode typed other than canon/mixed)
off = [a for a in withc if typ.get((a['series_id'], a['episode'])) not in (None, 'canon', 'mixed')]
oc = collections.Counter((typ.get((a['series_id'], a['episode'])), a['continue_source']) for a in off)
print(f"continue on non-canon/mixed episode rows: {len(off)}: " + ", ".join(f"{k[0]}/{k[1]}={v}" for k, v in oc.most_common()))
for a in off[:3]:
    print(f"  offwalk example {a['series_id']} ep {a['episode']} type {typ.get((a['series_id'], a['episode']))} END {a['chapter']} continue {a['continue_chapter']} source {a['continue_source']} kind {a['continue_kind']}")
# continue on a row with null chapter (unanchored; walk skips)
nul = [a for a in withc if a['chapter'] is None]
print(f"continue on rows with null END: {len(nul)}")
# series-level continue_from_chapter
cf = [s for s in S if s.get('continue_from_chapter') is not None]
print(f"series with continue_from_chapter {len(cf)} of {len(S)}")

# boundaries
bs = collections.Counter(b['source'] for b in B)
print("bounds by source: " + ", ".join(f"{k}={v}" for k, v in bs.most_common()))
byM = collections.defaultdict(list)
for b in B: byM[b['manga_anilist_id']].append(b)
nonmono_all, nonmono_wiki, mixed_tables = [], [], 0
for m, rs in byM.items():
    rs = sorted(rs, key=lambda b: b['volume'])
    if len({b['source'] for b in rs}) > 1: mixed_tables += 1
    for i in range(1, len(rs)):
        if rs[i]['chapter_start'] is not None and rs[i-1]['chapter_start'] is not None and rs[i]['chapter_start'] <= rs[i-1]['chapter_start']:
            nonmono_all.append((m, rs[i-1], rs[i]))
    w = [b for b in rs if b['source'] == 'wikipedia']
    for i in range(1, len(w)):
        if w[i]['chapter_start'] <= w[i-1]['chapter_start']: nonmono_wiki.append(m)
print(f"manga with boundaries {len(byM)}; tables with more than one source {mixed_tables}")
print(f"non-monotonic adjacent pairs, all sources together {len(nonmono_all)}; within wikipedia rows only {len(nonmono_wiki)}")
for m, p, q in nonmono_all[:4]:
    print(f"  nonmono example manga {m}: v{p['volume']} start {p['chapter_start']} ({p['source']}) then v{q['volume']} start {q['chapter_start']} ({q['source']})")
# overlaps: end >= next start
ov = 0
for m, rs in byM.items():
    rs = sorted(rs, key=lambda b: b['volume'])
    for i in range(1, len(rs)):
        if rs[i-1]['chapter_end'] is not None and rs[i]['chapter_start'] is not None and rs[i-1]['chapter_end'] >= rs[i]['chapter_start']: ov += 1
print(f"adjacent pairs where an end reaches the next start (overlap) {ov}")

# V11: anchor stored volume vs table volume (table-derived only)
mangaOf = {s['id']: s['manga_anilist_id'] for s in S}
mm, checked = [], 0
for a in A:
    if a['volume'] is None or a['chapter'] is None: continue
    rs = byM.get(mangaOf.get(a['series_id']))
    if not rs: continue
    tv = next((b['volume'] for b in rs if a['chapter'] >= b['chapter_start'] and (b['chapter_end'] is None or a['chapter'] <= b['chapter_end'])), None)
    if tv is None: continue
    checked += 1
    if tv != a['volume']: mm.append((a, tv))
print(f"V11 anchors checked against a table {checked}; mismatches {len(mm)}")
for a, tv in mm[:3]:
    print(f"  mismatch {a['series_id']} ep {a['episode']} ch {a['chapter']} stored v{a['volume']} table v{tv} source {a['source']}")
nullvol = sum(1 for a in A if a['volume'] is None and a['chapter'] is not None and byM.get(mangaOf.get(a['series_id'])))
print(f"anchors with a chapter, a table, and a null stored volume {nullvol}")

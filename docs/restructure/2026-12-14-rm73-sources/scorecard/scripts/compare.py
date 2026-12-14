# Part 2 (agreement) and part 3 (whose copy). Reads only files in data/. Writes rows to rows.jsonl and the full
# disagreement lists to data/cmp_*.json.
import json, sys, re, collections
D = sys.argv[1]; sys.path.insert(0, D + '/scripts')
from afgindex import load
J = lambda n: json.load(open(f'{D}/data/{n}'))
shifts = {e['seriesId']: e['value'] for e in J('numbering_shifts.json')}
def translate(sid, n, space):
    t = shifts.get(sid)
    if not t or (t.get('spaces') and space not in t['spaces']): return n
    if t.get('resort') and t['resort']['from'] <= n <= t['resort']['to']: return None  # resort spans are not replayed: excluded
    if n in t['drop']: return None
    return n + sum(x['offset'] for x in t['shifts'] if n >= x['from'])
series = {s['id']: s for s in load(D, 'series')}
# AFG cells in our numbering
pages = {r['slug']: r for r in load(D, 'ingest_afg_pages')}
afg = {}
for e in load(D, 'series_external_ids'):
    if e['source'] != 'afg' or e['external_id'] not in pages: continue
    for c in pages[e['external_id']]['raw'].get('episodes') or []:
        n = translate(e['series_id'], c['number'], 'afg')
        if n is not None: afg[(e['series_id'], n)] = c
# AFL rows in our numbering: every distinct (series, afl_slug) of series_components; a number two slugs both give is dropped
afl_pages = {r['slug']: r for r in load(D, 'ingest_afl_shows')}
afl = {}; afl_coll = set()
for sid, slug in sorted({(c['series_id'], c['afl_slug']) for c in load(D, 'series_components') if c.get('afl_slug')}):
    p = afl_pages.get(slug)
    if not p: continue
    for r in p['raw']['episodes']:
        n = translate(sid, r['number'], 'afl')
        if n is None: continue
        k = (sid, n)
        if k in afl and afl[k]['slug'] != slug: afl_coll.add(k)
        afl[k] = {'type': r['type'], 'title': r['title'], 'slug': slug}
for k in afl_coll: afl.pop(k, None)
anchors = {(r['series_id'], r['episode']): r for r in load(D, 'chapter_anchors')}
episodes = {(r['series_id'], r['number']): r for r in load(D, 'episodes')}
# ---- verified anchors: the latest verdict's END, and the stored row is source 'manual' with the same END
va = {tuple([k.rsplit('#', 1)[0], float(k.rsplit('#', 1)[1])]): v for k, v in J('verdict_anchors.json').items()}
va = {(s, int(e) if e.is_integer() else e): v for (s, e), v in va.items()}
vstat = collections.Counter(); verified = {}
for k, v in va.items():
    a = anchors.get(k)
    if not a: vstat['verdict key, no stored anchor'] += 1
    elif a['source'] != 'manual': vstat[f"verdict key, stored source {a['source']}"] += 1
    elif a['chapter'] is not None and v['end'] is not None and float(a['chapter']) == float(v['end']): vstat['verified (stored manual END = verdict END)'] += 1; verified[k] = v
    else: vstat['verdict key, stored manual END differs from verdict'] += 1
manual = [k for k, a in anchors.items() if a['source'] == 'manual']
vstat['stored manual anchors with no verdict key'] = sum(1 for k in manual if k not in va)
print('verified anchors', dict(vstat))
def num(x):
    try: return float(x)
    except Exception: return None
def parse_set(s):
    if s is None: return None
    out = set()
    for tok in str(s).split(','):
        tok = tok.strip()
        if re.fullmatch(r'\d+(\.\d+)?', tok): out.add(float(tok))
        elif re.fullmatch(r'(\d+)\s*[-–]\s*(\d+)', tok):
            a, b = map(int, re.split(r'\s*[-–]\s*', tok)); out |= {float(i) for i in range(a, b + 1)}
        else: return None
    return out or None
rows = []
def emit(**kw): rows.append(kw)
def pick(dis, n=10, per=2):
    seen = collections.Counter(); out = []
    for d in sorted(dis, key=lambda d: (d['key'][0], d['key'][1])):
        if seen[d['key'][0]] < per: out.append(d); seen[d['key'][0]] += 1
        if len(out) == n: break
    return out
# ---- C1: AFG chart cell vs verified anchor
end_s = end_d = st_s = st_d = set_s = set_d = set_x = nomain = 0; dis_end = []; dis_set = []
for k, v in verified.items():
    c = afg.get(k)
    if not c: continue
    ml = [x for x in c['chapters'] if float(x).is_integer()]
    if not ml: nomain += 1; continue
    a = anchors[k]
    ex = {'key': [k[0], k[1]], 'afg_cell_chapters': c['chapters'], 'stored_anchor': {'chapter': a['chapter'], 'start_chapter': a['start_chapter'], 'chapters_adapted': a['chapters_adapted'], 'source': a['source']}, 'verdict': {'end_chapter': v['end'], 'start_chapter': v.get('start'), 'chapters_adapted': v.get('ca'), 'file': v['file'], 'how': v['how']}}
    if float(max(ml)) == float(v['end']): end_s += 1
    else: end_d += 1; dis_end.append(ex)
    if v.get('start') is not None:
        if float(min(ml)) == float(v['start']): st_s += 1
        else: st_d += 1
    vs = parse_set(v.get('ca'))
    if vs is None: set_x += 1
    elif set(float(x) for x in c['chapters']) == vs: set_s += 1
    else: set_d += 1; dis_set.append(ex)
json.dump({'end': dis_end, 'set': dis_set}, open(f'{D}/data/cmp_afg_chapters.json', 'w'))
R_END = ("key (series_id, episode) in our numbering; AFG's number translated by lib/rulings/numbering-shifts.ts for the 'afg' space (drop, then shifts); "
         "AFG's END = the highest integer chapter in its cell (as lib/afg.ts deriveAnchors takes it, without its spike filter); same = numerically equal to the verified END")
emit(part='comparison', source='animefillerguide.com chart (END)', table='ingest_afg_pages', column='raw.episodes[].chapters', rows=end_s + end_d,
     compared_with='verified anchor END (chapter_anchors.chapter, source manual, equal to the latest verdict end_chapter)', same=end_s, differ=end_d, rule=R_END, examples=pick(dis_end), bonus_only_cells_skipped=nomain)
emit(part='comparison', source='animefillerguide.com chart (START)', table='ingest_afg_pages', column='raw.episodes[].chapters', rows=st_s + st_d,
     compared_with='the same verified rows, the verdict start_chapter', same=st_s, differ=st_d, rule='same key; AFG START = the lowest integer chapter in its cell (raw, no on-trend correction); same = equal to the verdict start_chapter; rows with no verdict start left out', examples=None)
emit(part='comparison', source='animefillerguide.com chart (whole cell)', table='ingest_afg_pages', column='raw.episodes[].chapters', rows=set_s + set_d,
     compared_with="the same verified rows, the verdict chapters_adapted", same=set_s, differ=set_d,
     rule=("same key; the verdict's chapters_adapted split on commas, a token 'a-b' expanded to every integer a..b, a bare number (fraction kept) taken as itself; "
           f"a cell with any other token (words, 'v17 ch 5') is left out ({set_x} left out); same = the two SETS equal (order and repeats ignored; AFG's fractions kept)"),
     examples=pick(dis_set), unparseable_verdict_cells=set_x)
# ---- types
T6 = {(s, int(e)): t for s, m in J('episode_types_map.json')['overrides'].items() for e, t in m.items()}
VT = {}
for k, v in J('verdict_types.json').items():
    s, e = k.rsplit('#', 1); e = float(e); VT[(s, int(e) if e.is_integer() else e)] = v
def afl_std(sid, t):
    if t != 'anime-only-canon': return t
    return 'canon' if (series.get(sid) or {}).get('source_type') in ('original', 'video_game') else 'filler'
def cmp_types(name, src, getter, ruled, ruled_name, table, column, rule_extra):
    s = d = 0; dis = []
    for k, rt in ruled.items():
        x = src.get(k)
        if x is None: continue
        raw, val = getter(k, x)
        st = episodes.get(k, {}).get('type')
        if val == rt: s += 1
        else: d += 1; dis.append({'key': [k[0], k[1]], f'{name}_as_stored': raw, f'{name}_read_as': val, 'ruled': rt, 'episodes.type_stored': st})
    emit(part='comparison', source=name, table=table, column=column, rows=s + d, compared_with=ruled_name, same=s, differ=d, rule=rule_extra, examples=pick(dis))
    return dis
AFL_RULE = ("key (series_id, episode) in our numbering: every distinct (series_id, afl_slug) of series_components (afl_offset is 0 on all 615), AFL's number translated for the 'afl' space; a number two slugs give is left out; "
            "the token compared exactly after the one mapping the writer applies (lib/resolve.ts T27): 'anime-only-canon' read as canon when series.source_type is original or video_game, else filler")
AFG_RULE = "key as for the AFG chart (series_external_ids afg, numbering shifts for 'afg'); AFG's token (canon / mixed / filler) compared exactly"
T6_NAME = 'ruled type: EPISODE_TYPE_OVERRIDES (lib/rulings/episode-types.ts, T6 / T10 / T11 / T30 entries)'
d_afl = cmp_types('animefillerlist.com type', afl, lambda k, x: (x['type'], afl_std(k[0], x['type'])), T6, T6_NAME, 'ingest_afl_shows', 'raw.episodes[].type', AFL_RULE)
d_afg = cmp_types('animefillerguide.com type', afg, lambda k, x: (x['type'], x['type']), T6, T6_NAME, 'ingest_afg_pages', 'raw.episodes[].type', AFG_RULE)
VTn = {k: v['type'] for k, v in VT.items() if k not in T6 and v['type'] in ('canon', 'mixed', 'filler')}
cmp_types('animefillerlist.com type', afl, lambda k, x: (x['type'], afl_std(k[0], x['type'])), VTn, "verdict type_corrections[] (latest verdict; keys with no T6 entry; types canon / mixed / filler only)", 'ingest_afl_shows', 'raw.episodes[].type', AFL_RULE)
cmp_types('animefillerguide.com type', afg, lambda k, x: (x['type'], x['type']), VTn, "verdict type_corrections[] (latest verdict; keys with no T6 entry; types canon / mixed / filler only)", 'ingest_afg_pages', 'raw.episodes[].type', AFG_RULE)
# AFL vs AFG on every shared key (no verified row): the two filler lists beside each other
s = d = 0; dis = []
for k, c in afg.items():
    x = afl.get(k)
    if not x: continue
    a = afl_std(k[0], x['type'])
    if a == c['type']: s += 1
    else: d += 1; dis.append({'key': [k[0], k[1]], 'afl_as_stored': x['type'], 'afl_read_as': a, 'afg_as_stored': c['type']})
emit(part='comparison', source='animefillerlist.com type', table='ingest_afl_shows', column='raw.episodes[].type', rows=s + d, compared_with='animefillerguide.com type (ingest_afg_pages raw.episodes[].type), every key both give; neither is a verified row', same=s, differ=d, rule=AFL_RULE + '; AFG token as stored', examples=pick(dis))
# ---- whose copy: on T6 keys both lists give, do they agree with each other against the ruling?
both = collections.Counter(); ex = collections.defaultdict(list)
for k, rt in T6.items():
    if k in afl and k in afg:
        a = afl_std(k[0], afl[k]['type']); g = afg[k]['type']
        cls = ('both right' if a == rt and g == rt else 'both wrong, same value' if a == g else 'both wrong, different values' if a != rt and g != rt else 'AFL right, AFG wrong' if a == rt else 'AFG right, AFL wrong')
        both[cls] += 1
        if len(ex[cls]) < 10 and cls != 'both right': ex[cls].append({'key': [k[0], k[1]], 'afl_as_stored': afl[k]['type'], 'afg_as_stored': g, 'ruled': rt})
for cls, n in both.items():
    emit(part='copy', source='animefillerlist.com + animefillerguide.com type', table='ingest_afl_shows, ingest_afg_pages', column='raw.episodes[].type', rows=n,
         compared_with=T6_NAME, same=None, differ=None, rule=f"T6 keys both lists give ({sum(both.values())}); class '{cls}' (AFL read through T27 as above)", examples=pick(ex[cls]) if ex[cls] else None)
print('copy classes', dict(both))
out = open(f'{D}/rows.jsonl', 'a')
for r in rows:
    out.write(json.dumps(r) + '\n'); print(r['source'], '|', r['compared_with'][:50], '| rows', r['rows'], 'same', r['same'], 'differ', r['differ'])
json.dump({'verified_status': vstat, 'afl_collisions': len(afl_coll), 'afg_keys': len(afg), 'afl_keys': len(afl), 'T6_keys': len(T6), 'verdict_type_keys_no_T6': len(VTn)}, open(f'{D}/data/compare_meta.json', 'w'))
print('afl keys', len(afl), 'collisions', len(afl_coll), 'afg keys', len(afg))

"""works: every stored film / OVA / special / recap shape, the facts each carries, and the rows behind them."""
import json, collections, sys, os, re
D, F = sys.argv[1], sys.argv[2]   # PAD, frozen REPO
SCRIPT = os.path.join(D, 'scripts', 'build.py'); TODAY = '2026-12-12'
def load(n): return [json.loads(l) for l in open(os.path.join(D, 'data', n)) if l.startswith('{')]
comp = load('components.jsonl'); woe = load('woe.jsonl'); eps = load('episodes_nontv.jsonl')
C = collections.Counter
EV = os.path.join(D, 'data', 'works.txt'); ev = open(EV, 'w')
rows = []
def row(claim, quote, level='measured', check=None, kind='data', source=SCRIPT, line=None, saved='data/works.txt'):
    rid = f'w-{len(rows)+1}'
    rows.append({'id': rid, 'q': 12, 'claim': claim, 'kind': kind, 'source': source, 'line': line, 'quote': quote,
                 'saved': saved if kind == 'data' else None, 'read_by': None, 'date': TODAY, 'level': level,
                 'check': check or 'rerun scripts/build.py on the saved pulls and read the line'})
    return rid
def say(s):
    ev.write(s + '\n'); return s
def code(path, quote, claim, level='asserted', kind='code'):
    first = quote.split('...')[0].strip()
    for i, l in enumerate(open(path, encoding='utf-8'), 1):
        if first in l:
            return row(claim, quote, level, f'open {os.path.basename(path)} at line {i}', kind, path, i)
    raise SystemExit(f'quote not found: {first} in {path}')
spans = collections.defaultdict(list)
for c in comp:
    if c['episode_start'] is not None: spans[c['series_id']].append(c)
def compof(e):
    for c in spans[e['series_id']]:
        if c['episode_start'] <= e['number'] <= (c['episode_end'] if c['episode_end'] is not None else 10**9): return c
    return None
works = []
def ex2(items, f): return [f(x) for x in items[:2]]
# 1. components, by kind x span x watch_position
for kind in ('movie', 'ova', 'special'):
    sel = [c for c in comp if c['kind'] == kind and c['episode_start'] is not None]
    types = C(e['type'] for e in eps if (compof(e) or {}).get('kind') == kind)
    r = row(f'{len(sel)} {kind} components carry an episode span; their episode rows carry standing {dict(types)}',
            say(f'component span kind={kind} count={len(sel)} episode types inside={dict(sorted(types.items()))} examples={ex2(sel, lambda c: (c["series_id"], c["anilist_id"], c["episode_start"], c["episode_end"]))}'))
    works.append({'stored_as': 'a component with a span', 'kind': kind, 'standing': f'none on the component; its episode rows carry episodes.type {dict(types)}',
                  'has_position': 'true: series_components.season_order, and episodes.number for each row in the span', 'counted': True,
                  'shown': 'in the list: its rows are episode rows (supabaseSource.ts:25 reads number, title, type, air_date, format); the component itself is read by nothing in src, and format is carried (assemble.ts:129) but drawn by no component',
                  'count': len(sel), 'examples': ex2(sel, lambda c: f'{c["series_id"]} component {c["anilist_id"]} eps {c["episode_start"]}-{c["episode_end"]}'), 'rows': [r]})
for wp in (True, False):
    for kind in ('movie', 'ova', 'special'):
        sel = [c for c in comp if c['kind'] == kind and c['episode_start'] is None and (c['watch_position'] is not None) == wp]
        r = row(f'{len(sel)} {kind} components hold no episode span and {"a" if wp else "no"} watch_position',
                say(f'component nospan kind={kind} watch_position={"set" if wp else "null"} count={len(sel)} examples={ex2(sel, lambda c: (c["series_id"], c["anilist_id"], c["season_order"], c["watch_position"], c["label"][:40]))}'))
        works.append({'stored_as': 'a component with none', 'kind': kind, 'standing': None,
                      'has_position': ('true: series_components.season_order and series_components.watch_position' if wp else 'in part: series_components.season_order orders it among components only; watch_position is null, so no place among the episodes is stated'),
                      'counted': False, 'shown': 'nothing: no file in src reads series_components, season_order or watch_position (data/src_readers.txt)',
                      'count': len(sel), 'examples': ex2(sel, lambda c: f'{c["series_id"]} component {c["anilist_id"]} season_order {c["season_order"]} watch_position {c["watch_position"]}'), 'rows': [r]})
# 2. ledger rows, by origin x kind
for origin in ('halo', 'wiki'):
    for kind in ('movie', 'ova', 'special', 'recap', None):
        sel = [w for w in woe if w['origin'] == origin and w['kind'] == kind]
        if not sel: continue
        st = C(w['standing'] for w in sel); lab = sum(1 for w in sel if w['display_label'] is not None)
        r = row(f'{len(sel)} ledger rows of origin {origin}, kind {kind}: standing {dict(st)}, {lab} labeled',
                say(f'ledger origin={origin} kind={kind} count={len(sel)} standing={dict(sorted(st.items(), key=str))} display_label_set={lab} anilist_id_null={sum(1 for w in sel if w["anilist_id"] is None)} examples={ex2(sel, lambda w: (w["series_id"], float(w["position"]), w["title"][:40]))}'))
        works.append({'stored_as': 'a ledger row', 'kind': kind, 'standing': {str(k): v for k, v in st.items()},
                      'has_position': 'true: watch_order_entries.position (part of the key), a fractional seat after an episode', 'counted': False,
                      'shown': f'nothing: {lab} of {len(sel)} carry display_label and supabaseSource.ts:98 reads only labeled rows; standing is not in that select (supabaseSource.ts:96)',
                      'count': len(sel), 'examples': ex2(sel, lambda w: f'{w["series_id"]} position {float(w["position"])} {w["title"][:50]}'), 'rows': [r]})
# 3. episode rows by format
for fmt in ('movie', 'ova', 'special', 'recap', None):
    sel = [e for e in eps if e['format'] == fmt]
    st = C(e['type'] for e in sel); incomp = C((compof(e) or {}).get('kind') for e in sel)
    r = row(f'{len(sel)} episode rows of format {fmt}: type {dict(st)}; containing component kind {dict(incomp)}',
            say(f'episode format={fmt} count={len(sel)} type={dict(sorted(st.items()))} containing_component={dict(sorted(incomp.items(), key=str))} examples={ex2(sel, lambda e: (e["series_id"], e["number"], (e["title"] or "")[:40]))}'))
    works.append({'stored_as': f'an episode row by its format ({fmt})', 'kind': fmt, 'standing': dict(st),
                  'has_position': 'true: episodes.number', 'counted': True,
                  'shown': 'in the list as an episode row with its type badge; episodes.format is carried (assemble.ts:129) and drawn by no component (data/src_readers.txt)' + ('; format null: no component covers it (T29 format_missing)' if fmt is None else ''),
                  'count': len(sel), 'examples': ex2(sel, lambda e: f'{e["series_id"]} ep {e["number"]}'), 'rows': [r]})
tot = sum(w['count'] for w in works)
rt = row('the shapes in works.jsonl add up to the extras components, ledger rows and non-tv episode rows pulled',
         say(f'total shapes={len(works)} sum={tot} = extra components {sum(1 for c in comp if c["kind"]!="season")} + ledger {len(woe)} + episodes non-tv-or-null {len(eps)}'))
assert tot == sum(1 for c in comp if c['kind'] != 'season') + len(woe) + len(eps)
# 4. one work in two shapes, same series: a null-span component and a wiki ledger row of the same title
norm = lambda s: re.sub(r'[^a-z0-9]', '', (s or '').lower())
twins = []
for c in comp:
    if c['kind'] == 'season' or c['episode_start'] is not None: continue
    for w in woe:
        if w['series_id'] == c['series_id'] and w['origin'] == 'wiki' and norm(w['title']) and (norm(w['title']) in norm(c['label']) or norm(c['label']) in norm(w['title'])):
            twins.append((c, w))
for c, w in twins: say(f'twin {c["series_id"]} component {c["anilist_id"]} season_order {c["season_order"]} watch_position {c["watch_position"]} label {c["label"][:45]!r} | wiki row position {float(w["position"])} title {w["title"][:45]!r} standing {w["standing"]}')
r_tw = row(f'{len(twins)} null-span extra components have a wiki ledger row of the same title in the same series: one work, two shapes, two position keys',
           say(f'twins component+wiki-ledger same series by title={len(twins)} in series={len({c["series_id"] for c, w in twins})}'), check='read the twin lines in data/works.txt; a title containment test, so a checker reads each pair')
yg = [w for w in woe if w['series_id'] == 'yu-gi-oh-2000' and float(w['position']) == 224.5]
r_yg = row('yu-gi-oh-2000 holds the Dark Side of Dimensions film as component 21265 (null span) and as a wiki ledger row at 224.5 titled "(untitled)", which a title test misses',
           say(f'yu-gi-oh-2000 ledger 224.5 title={yg[0]["title"]!r} note={yg[0]["note"][:80]!r}; component 21265 season_order 2 watch_position 224.5'))
compby = {c['anilist_id']: c for c in comp}
cross = [w for w in woe if w['anilist_id'] in compby and compby[w['anilist_id']]['series_id'] != w['series_id']]
r_cross = row(f'{len(cross)} ledger rows name a work another series holds as a component (I13 skip-split)',
              say(f'ledger rows whose anilist_id is another series component={len(cross)} examples={[(w["series_id"], float(w["position"]), compby[w["anilist_id"]]["series_id"]) for w in cross[:2]]}'))
# 5. what a null standing means, told apart only by the note's prose
def bucket(n):
    m = re.match(r'^\s*([^(—·:]+)', n or ''); return (m.group(1).strip() if m else '')[:40]
halo = [w for w in woe if w['origin'] == 'halo']
bk = C((bucket(w['note']), w['standing']) for w in halo if w['standing'] is None)
r_null = row(f'{sum(bk.values())} halo rows carry standing null; the bucket that says why (pending, held, not a question) is only the start of the note prose',
             say(f'halo standing null by note head={dict(sorted(bk.items(), key=str))}'))
mia = [w for w in woe if w['series_id'] == 'made-in-abyss']
r_mia = row('made-in-abyss holds Dawn of the Deep Soul as a canon movie at 13.52 with no display_label, and Mezameru Shinpi at 13.53 with standing null',
            say('made-in-abyss ledger ' + ' | '.join(f'{float(w["position"])} {w["kind"]} {w["standing"]} label={w["display_label"]} {w["title"][:40]!r} note={bucket(w["note"])!r}' for w in mia)))
kz = [c for c in comp if c['series_id'] == 'monogatari-series' and c['kind'] == 'movie']
r_kz = row('the three Kizumonogatari films are monogatari-series components 9260, 21399, 21400 at season_order 9-11, watch_position 89.25-89.75, with no standing column',
           say('monogatari-series films ' + ' | '.join(f'{c["anilist_id"]} so {c["season_order"]} wp {c["watch_position"]} span {c["episode_start"]} {c["label"][:30]!r}' for c in kz)))
bb = [c for c in comp if c['series_id'] == 'black-butler' and c['kind'] != 'season']
r_bb = row('black-butler holds Book of Murder (ova, season_order 4) and Book of the Atlantic (movie, season_order 5) as null-span components with no watch_position',
           say('black-butler extras ' + ' | '.join(f'{c["anilist_id"]} {c["kind"]} so {c["season_order"]} wp {c["watch_position"]} {c["label"][:34]!r}' for c in bb)))
r_cw = row('three position keys hold a work\'s place: episodes.number, series_components.season_order + watch_position, watch_order_entries.position',
           say(f'position keys: components with watch_position={sum(1 for c in comp if c["watch_position"] is not None)} of {len(comp)}; ledger rows with position={len(woe)}; non-tv episode rows with number={len(eps)}'))
ev.close()
# code and doc rows
L = os.path.join(F, 'scripts/ingest/lib/ledger'); S = os.path.join(F, 'src')
r_98 = code(f'{S}/data/catalog/supabaseSource.ts', ".not('display_label', 'is', null) // N31 / I45: only RULED (labeled) entries reach the page", 'the app reads a ledger row only when display_label is set')
r_96 = code(f'{S}/data/catalog/supabaseSource.ts', ".select('position, title, air_date, kind, display_label, chapter, volume, chapters_adapted')", 'the app\'s ledger read takes no standing, origin or relation: a labeled row would draw without its standing')
r_el = code(f'{S}/components/EpisodeList.tsx', "watch-order entries slot in AFTER their position's episode", 'a labeled entry draws inside the episode list after its position\'s episode; no other placement (beside the list) exists')
r_fmt = code(f'{S}/types/anime.ts', 'Stored now, surfaced at the UI pass.', 'episodes.format reaches the app type but is not drawn yet')
r_i19 = code(f'{L}/i.ts', 'Since 2026-09-05 only extras that COUNT keep a component (N4): every other related work', 'I19 says an uncounted extra lives in the ledger, never as a component')
r_n4 = code(f'{L}/n.ts', 'Un-numbered in-flow content holds a season_order position with a NULL episode range', 'N4 says an uncounted in-flow extra holds a null-span component')
r_n8 = code(f'{L}/n.ts', 'is excluded from the numbered episode count AND from the watch order (disposition excluded_recap)', 'N8 says a recap is out of the watch order, while 72 recap ledger rows stand')
r_st = code(f'{L}/i.ts', 'a STANDING in the episode vocabulary (canon | mixed | filler', 'I45 gives a ledger row a standing in the episode vocabulary')
r_sp = code(f'{L}/i.ts', 'a story_position beside position is the shape IF a franchise page ever needs a chronological sort', 'I45 keeps position as watch order and defers an in-story order')
r_n31 = code(f'{L}/n.ts', 'Surfacing is PARKED', 'N31 parks surfacing: every ledger row stays unlabeled')
r_t29 = code(f'{L}/t.ts', 'is a second, independent axis beside standing (T27)', 'T29 makes format an axis beside standing on episode rows')
r_i40 = code(f'{L}/i.ts', 'and is NULL when the series has no source (T25 original)', 'I40 defines source_relation null as the original case, which source_type already says')
r_fi = code(f'{F}/docs/restructure/2026-12-12-rm58/q12/fam-I/findings.md', 'What is stored: 34 movie, OVA and special components with a null span, in 20 series (fI-8).', 'fam-I found the 34 null-span extras; this pass counts the same', kind='doc')
r_fn = code(f'{F}/docs/restructure/2026-12-12-rm58/q12/fam-N/crossing.jsonl', 'watch_order_entries.kind holds movie 300, special 281, ova 198, recap 72, null 3, with no check', 'fam-N found three kind sets for one format axis', kind='doc')
# src readers (a saved command output)
src_lines = open(os.path.join(D, 'data/src_readers.txt')).read().splitlines()
r_src = row('no file in src reads series_components (the same file lists season_order, watch_position, series_relations and franchises at 0)', src_lines[0],
            source=os.path.join(D, 'scripts/src_readers.py'), saved='data/src_readers.txt', check='rerun scripts/src_readers.py on the frozen src')
r_src2 = row('no file in src reads a ledger standing', src_lines[6], source=os.path.join(D, 'scripts/src_readers.py'), saved='data/src_readers.txt')
r_src3 = row('format is read only to be copied onto the episode', src_lines[8], source=os.path.join(D, 'scripts/src_readers.py'), saved='data/src_readers.txt')
for w in works:
    if w['stored_as'] == 'a component with a span': w['rows'] += [r_src3, r_fmt]
    elif w['stored_as'] == 'a component with none': w['rows'] += [r_src, r_n4, r_i19, r_fi]
    elif w['stored_as'] == 'a ledger row': w['rows'] += [r_98, r_96, r_n31, r_st]
    else: w['rows'] += [r_src3, r_t29]
with open(os.path.join(D, 'works.jsonl'), 'w') as o:
    for w in works: o.write(json.dumps(w, ensure_ascii=False) + '\n')
# series words
sw = json.load(open(os.path.join(D, 'data/series_combos.json')))
swl = open(os.path.join(D, 'data/series_words.txt')).read().splitlines()
r_eq = row('source_type original and source_relation null mark the same 39 series', next(l for l in swl if l.startswith('equiv')),
           source=os.path.join(D, 'scripts/series_words.py'), saved='data/series_words.txt', check='rerun scripts/series_words.py')
r_perm = row('permanence is null on all 375 series', next(l for l in swl if l.startswith('word permanence')), source=os.path.join(D, 'scripts/series_words.py'), saved='data/series_words.txt')
r_ms = row('manga_status none covers light-novel, visual-novel and video-game series as well as one manga series, so it states "no manga linked", not a status of the source', next(l for l in swl if l.startswith('combo') and '"dragon-ball-gt"' in l.replace("'", '"')),
           level='reasoned', source=os.path.join(D, 'scripts/series_words.py'), saved='data/series_words.txt')
r_os = row('outlaw-star is original with manga_status publishing', next(l for l in swl if 'outlaw-star' in l), source=os.path.join(D, 'scripts/series_words.py'), saved='data/series_words.txt')
with open(os.path.join(D, 'series_words.jsonl'), 'w') as o:
    for s in sw:
        key = f'combo {json.dumps({k: s[k] for k in ("source_type","source_relation","mapping_mode","manga_status","visibility")})}'
        rid = row(f'{s["count"]} series carry this combination of series-level words', next(l for l in swl if l.startswith(key)),
                  source=os.path.join(D, 'scripts/series_words.py'), saved='data/series_words.txt')
        s['rows'] = [rid] + ([r_eq, r_i40] if s['says_twice'] else [])
        o.write(json.dumps(s, ensure_ascii=False) + '\n')
qs = [
 {'question': 'Where is the canon standing of a film or OVA held as a component with no episode span, when the component has no standing column?',
  'example': 'monogatari-series component 9260, Kizumonogatari I: Tekketsu-hen, season_order 9, watch_position 89.25, no standing anywhere', 'ways': ['a standing on the component', 'the work moves to a ledger row, which carries standing (I19)', 'standing derived from the series\' own canon, stated nowhere'], 'rows': [r_kz, r_i19, r_n4]},
 {'question': 'How does the data say "shown beside the episode list as a related work", when display_label is one switch and it means "inside the list"?',
  'example': 'made-in-abyss ledger 13.52, Dawn of the Deep Soul, movie, canon, display_label null', 'ways': ['one surfacing word: in the list, beside it, hidden', 'display_label for in the list and a separate beside flag', 'derived by a rule from standing and kind, no stored word'], 'rows': [r_mia, r_98, r_el, r_n31]},
 {'question': 'When one work is a null-span component and a wiki ledger row of the same series, which one is its place in the order?',
  'example': 'golden-kamuy component 101830 Golden Kamuy OVA, season_order 2, watch_position null, beside wiki ledger row 12.1', 'ways': ['the ledger row (I19)', 'the component (N4)', 'one record of the work with both keys'], 'rows': [r_tw, r_yg, r_i19, r_n4]},
 {'question': 'Is the canonical order a film is placed in its watch order or its place in the story, when the two split?',
  'example': 'monogatari-series Kizumonogatari films seated at 89.25 to 89.75 by watch order, a story set before the series opens', 'ways': ['watch order only, chronology a note (I45 today)', 'a story position beside the watch position', 'the story order on the franchise page only'], 'rows': [r_kz, r_sp]},
 {'question': 'Should a null standing say why it is null (awaiting research, held for me, not a question), which today only the note prose tells apart?',
  'example': 'made-in-abyss ledger 13.53, Mezameru Shinpi, movie, standing null', 'ways': ['a word for the standing\'s state', 'the bucket as its own column', 'leave it in the note'], 'rows': [r_null, r_mia]},
 {'question': 'Where does a null-span extra with no watch_position stand among the episodes?',
  'example': 'black-butler component 21425, Book of the Atlantic, season_order 5, watch_position null', 'ways': ['watch_position required on every such component', 'inferred from the neighboring components\' spans', 'the work moves to the ledger, whose position is its key'], 'rows': [r_bb, r_cw]},
]
with open(os.path.join(D, 'questions.jsonl'), 'w') as o:
    for q in qs: o.write(json.dumps(q, ensure_ascii=False) + '\n')
row('the recap rule and the ledger disagree: N8 keeps a recap out of the watch order and 72 recap rows stand in it (fam-N claim 3)', next(l for l in open(EV) if l.startswith('ledger origin=halo kind=recap')).strip())
rows[-1]['rows_also'] = None; del rows[-1]['rows_also']
with open(os.path.join(D, 'rows.jsonl'), 'w') as o:
    for r in rows: o.write(json.dumps(r, ensure_ascii=False) + '\n')
print('rows', len(rows), 'works', len(works), 'sum', tot, 'series combos', len(sw), 'questions', len(qs), 'twins', len(twins), 'cross', len(cross))

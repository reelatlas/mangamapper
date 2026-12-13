"""Follow-ups on crossings: prints data/follow.txt."""
import json, os
from collections import Counter, defaultdict

PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(PAD, 'data')


def load(name):
    with open(os.path.join(D, name + '.jsonl')) as f:
        return [json.loads(l) for l in f if l.strip().startswith('{')]


eps = load('episodes'); anc = load('anchors'); ann = load('annotations'); cor = load('correspondence'); ser = load('series')
etype = {(e['series_id'], e['number']): e['type'] for e in eps}
anchor = {(a['series_id'], a['episode']): a for a in anc}
kinds = defaultdict(set)
for a in ann:
    kinds[(a['series_id'], a['episode'])].add(a['kind'])
corr = {(r['series_id'], r['episode']): r['alignment'] for r in cor}
sr = {s['id']: s for s in ser}
out = []


def put(name, val):
    out.append(f'{name}: {val}')


for k in [('beelzebub', 49), ('dragon-ball-super', 6), ('fullmetal-alchemist', 37), ('rurouni-kenshin-2023', 34),
          ('blood-blockade-battlefront', 12), ('my-dress-up-darling', 13)]:
    a = anchor.get(k)
    put(f'row {k[0]} {k[1]}', f"type={etype.get(k)} kinds={sorted(kinds.get(k, []))} anchor={(a['source'], a['chapter']) if a else None} correspondence={corr.get(k)} relation={sr[k[0]]['source_relation']} mode={sr[k[0]]['mapping_mode']}")

put('series original+publishing', [(s['id'], s['manga_status']) for s in ser if s['source_type'] == 'original' and s['manga_status'] != 'none'])
put('series manga+none', [s['id'] for s in ser if s['source_type'] == 'manga' and s['manga_status'] == 'none'])
put('series video_game+finished', [s['id'] for s in ser if s['source_type'] == 'video_game' and s['manga_status'] == 'finished'])
put('series light_novel+publishing', [s['id'] for s in ser if s['source_type'] == 'light_novel' and s['manga_status'] == 'publishing'])

noep = Counter(s for (s, e) in kinds if (s, e) not in etype)
put('annotation rows with no episode row, by series', dict(noep))
put('annotations with no episode row', sum(1 for a in ann if (a['series_id'], a['episode']) not in etype))

mixed_orig = Counter(e['series_id'] for e in eps if sr[e['series_id']]['source_type'] == 'original' and e['type'] == 'mixed')
fill_orig = Counter(e['series_id'] for e in eps if sr[e['series_id']]['source_type'] == 'original' and e['type'] == 'filler')
put('mixed rows on original series, by series', dict(mixed_orig))
put('filler rows on original series, by series', dict(fill_orig))

loose_anch = Counter(k[0] for k in anchor if sr[k[0]]['mapping_mode'] == 'loose')
put('anchors on loose series, by series', dict(loose_anch))

div_filler = Counter(s for (s, e), v in kinds.items() if 'divergence' in v and etype.get((s, e)) == 'filler')
put('divergence on filler rows, series count', len(div_filler))
put('divergence on filler rows, top series', div_filler.most_common(6))
div_canon = Counter(s for (s, e), v in kinds.items() if 'divergence' in v and etype.get((s, e)) == 'canon')
put('divergence on canon rows, series count', len(div_canon))
put('series with divergence on both canon and filler', len(set(div_filler) & set(div_canon)))

rec = [(s, e, etype.get((s, e))) for (s, e), v in kinds.items() if 'recap' in v and etype.get((s, e)) == 'canon']
put('recap annotation on canon rows', rec)
ss = Counter(etype.get(k) for k, v in kinds.items() if 'side_story' in v)
put('side_story by type', dict(ss))
cont_nokind = [(a['series_id'], a['episode'], a['continue_source']) for a in anc if a['continue_kind'] is None and a['continue_source']]
put('continue_source set with no continue_kind', cont_nokind)

with open(os.path.join(D, 'follow.txt'), 'w') as f:
    f.write('\n'.join(out) + '\n')
print('\n'.join(out))

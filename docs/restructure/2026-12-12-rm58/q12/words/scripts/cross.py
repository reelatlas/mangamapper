"""Cross the classifier columns in the saved pulls. Writes data/cross.txt, one figure a line, 'name: value'."""
import json, os
from collections import Counter, defaultdict

PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(PAD, 'data')


def load(name):
    with open(os.path.join(D, name + '.jsonl')) as f:
        return [json.loads(l) for l in f if l.strip().startswith('{')]


eps = load('episodes'); anc = load('anchors'); ann = load('annotations'); cor = load('correspondence')
wat = load('watch'); arcs = load('arcs'); comp = load('components'); rel = load('relations'); ser = load('series')

etype = {(e['series_id'], e['number']): e['type'] for e in eps}
efmt = {(e['series_id'], e['number']): e['format'] for e in eps}
anchor = {(a['series_id'], a['episode']): a for a in anc}
kinds = defaultdict(set)
for a in ann:
    kinds[(a['series_id'], a['episode'])].add(a['kind'])
sr = {s['id']: s for s in ser}
out = []


def put(name, val):
    out.append(f'{name}: {val}')


def ex(keys, n=3):
    return ', '.join(f'{s} {e}' for s, e in sorted(keys)[:n])


# 1 annotation kind x episode type
c = Counter()
for a in ann:
    c[(a['kind'], etype.get((a['series_id'], a['episode']), 'NO_EPISODE_ROW'))] += 1
for (k, t), n in sorted(c.items()):
    put(f'annotation {k} on type {t}', n)

# 2 offSource rows (adopted or side_source) that carry a stored anchor: the app hides the anchor
off = {k for k, v in kinds.items() if v & {'adopted', 'side_source'}}
off_anch = [k for k in off if k in anchor]
put('rows with adopted or side_source', len(off))
put('of them with a stored chapter anchor (app draws no mapping)', len(off_anch))
put('  by type', dict(Counter(etype.get(k) for k in off_anch)))
put('  examples', ex(off_anch))
adopted_anch = [k for k in off_anch if 'adopted' in kinds[k]]
put('adopted rows with a stored anchor', len(adopted_anch)); put('  examples', ex(adopted_anch))
ss_canon_noadopt = [k for k, v in kinds.items() if 'side_source' in v and 'adopted' not in v and etype.get(k) in ('canon', 'mixed')]
put('side_source without adopted on canon/mixed rows', len(ss_canon_noadopt)); put('  examples', ex(ss_canon_noadopt))
adopted_filler = [k for k, v in kinds.items() if 'adopted' in v and etype.get(k) == 'filler']
put('adopted on filler rows', len(adopted_filler)); put('  examples', ex(adopted_filler))

# 3 chain_source rows: position-less by A44 but not offSource in the app
ch = [k for k, v in kinds.items() if 'chain_source' in v]
ch_anch = [k for k in ch if k in anchor]
put('chain_source rows', len(ch)); put('chain_source rows with a stored anchor', len(ch_anch)); put('  examples', ex(ch_anch))
put('chain_source rows by type', dict(Counter(etype.get(k) for k in ch)))

# 4 anchors on filler rows (A1)
fa = [k for k in anchor if etype.get(k) == 'filler']
put('anchors on filler rows', len(fa)); put('  examples', ex(fa))
na = [k for k in anchor if k not in etype]
put('anchors with no episode row', len(na)); put('  examples', ex(na))
put('anchor source by episode type', dict(Counter((anchor[k]['source'], etype.get(k)) for k in anchor)))

# 5 recap word across sets
put('episodes.format recap', [k for k, v in efmt.items() if v == 'recap'])
rec_ann = [k for k, v in kinds.items() if 'recap' in v]
put('annotation recap rows by type', dict(Counter(etype.get(k) for k in rec_ann)))
put('annotation recap rows by format', dict(Counter(efmt.get(k) for k in rec_ann)))
put('  examples', ex(rec_ann))
put('episodes with format recap: their annotation kinds', [sorted(kinds.get(k, [])) for k, v in efmt.items() if v == 'recap'])

# 6 format x component kind / watch kind
put('watch kind by standing', dict(Counter((w['kind'], w['standing']) for w in wat)))
put('watch recap standing', dict(Counter(w['standing'] for w in wat if w['kind'] == 'recap')))
put('episodes format by type', dict(Counter((e['format'], e['type']) for e in eps)))

# 7 alignment x type, arcs
put('correspondence alignment by type', dict(Counter((r['alignment'], etype.get((r['series_id'], r['episode']))) for r in cor)))
put('correspondence series', dict(Counter(r['series_id'] for r in cor)))
put('correspondence series source_relation', dict(Counter(sr.get(r['series_id'], {}).get('source_relation') for r in cor)))
put('arcs', [(a['series_id'], a['ordinal'], a['kind'], a['label']) for a in arcs])
divergence_on_div = [(r['series_id'], r['episode']) for r in cor if 'divergence' in kinds.get((r['series_id'], r['episode']), set())]
put('correspondence rows whose episode also carries a divergence annotation', len(divergence_on_div))
put('correspondence anime_only rows with a side_source or adopted annotation',
    sum(1 for r in cor if r['alignment'] == 'anime_only' and kinds.get((r['series_id'], r['episode']), set()) & {'adopted', 'side_source'}))

# 8 series-level crossings
put('source_type x source_relation', dict(Counter((s['source_type'], s['source_relation']) for s in ser)))
put('source_type x manga_status', dict(Counter((s['source_type'], s['manga_status']) for s in ser)))
put('source_relation x mapping_mode', dict(Counter((s['source_relation'], s['mapping_mode']) for s in ser)))
put('parallel series', [s['id'] for s in ser if s['source_relation'] == 'parallel'])
put('loose series', [s['id'] for s in ser if s['mapping_mode'] == 'loose'])
put('manga_status none and source_type not original', [(s['id'], s['source_type']) for s in ser if s['manga_status'] == 'none' and s['source_type'] != 'original'][:8])
put('count manga_status none and source_type not original', sum(1 for s in ser if s['manga_status'] == 'none' and s['source_type'] != 'original'))
put('source_origin_country null x manga_status', dict(Counter(s['manga_status'] for s in ser if s['source_origin_country'] is None)))
put('series.format x source_type original', dict(Counter(s['format'] for s in ser if s['source_type'] == 'original')))
# series with no source but filler rows, and filler share on original series
fil_orig = Counter(e['type'] for e in eps if sr.get(e['series_id'], {}).get('source_type') == 'original')
put('episode types on original series', dict(fil_orig))
put('episode types on parallel series', dict(Counter(e['type'] for e in eps if sr.get(e['series_id'], {}).get('source_relation') == 'parallel')))
put('episode types on loose series', dict(Counter(e['type'] for e in eps if sr.get(e['series_id'], {}).get('mapping_mode') == 'loose')))
put('anchors on loose series', sum(1 for k in anchor if sr.get(k[0], {}).get('mapping_mode') == 'loose'))
put('anchors on original-source series', sum(1 for k in anchor if sr.get(k[0], {}).get('source_type') == 'original'))

# 9 continue kind x source
put('continue_kind x continue_source', dict(Counter((a['continue_kind'], a['continue_source']) for a in anc)))
par = [(a['series_id'], a['episode']) for a in anc if a['continue_kind'] == 'parity']
put('parity rows', ex(par, 11)); put('parity series', dict(Counter(s for s, _ in par)))
put('continue_kind by episode type', dict(Counter((a['continue_kind'], etype.get((a['series_id'], a['episode']))) for a in anc if a['continue_kind'])))

# 10 relation sets: series_relations.kind vs watch.relation tokens
tok = Counter()
for w in wat:
    for t in (w['relation'] or '').split('/'):
        if t:
            tok[t] += 1
put('watch relation tokens', dict(tok))
put('series_relations kinds', dict(Counter(r['kind'] for r in rel)))
put('components kind x episode format inside span', 'see below')
cmap = defaultdict(list)
put('watch origin x standing', dict(Counter((w['origin'], w['standing']) for w in wat)))

with open(os.path.join(D, 'cross.txt'), 'w') as f:
    f.write('\n'.join(out) + '\n')
print('\n'.join(out))

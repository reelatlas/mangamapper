# RM58 fit: does the six-fact sketch carry every stored episode?
# Run from anywhere: python3 -I <this file> <PAD>. Reads PAD/data/*.jsonl (q.mjs pulls), writes
# PAD/mapping.jsonl (MAPPING below, printed whole), PAD/combos.jsonl, PAD/left_out.jsonl,
# PAD/data/fit.txt (the printout data rows quote) and PAD/rows.jsonl. Change the mapping HERE, in MAPPING.
import json, sys, os, collections, re

PAD = sys.argv[1]
D = os.path.join(PAD, 'data')
FROZEN = '/private/tmp/claude-501/s/012847902297/scratchpad/model/frozen'
TTS = FROZEN + '/scripts/ingest/lib/ledger/t.ts'
ANN = FROZEN + '/scripts/ingest/lib/annotations.ts'
SKETCH = FROZEN + '/docs/restructure/2026-12-12-rm58/q12/fam-T/crossing.jsonl'
WORDS = FROZEN + '/docs/restructure/2026-12-12-rm58/q12/words/findings.md'
ME = os.path.abspath(__file__)
DATE = '2026-12-12'

FACTS = ['adapts', 'share', 'faithful', 'standing', 'dropped', 'format']
SKETCH_WORDS = {
    'adapts': ['source', 'chain', 'other', 'none'],
    'share': ['whole', 'substantial', 'sliver', 'none'],
    'faithful': ['faithful', 'altered', 'departs'],
    'standing': ['author', 'studio', 'community', 'none'],
    'dropped': ['yes', 'no'],
    'format': ['tv', 'ova', 'special', 'movie', 'recap'],
}

# ---- the code rows the mapping stands on (file, line, exact words) ----
K = {
    'k-1': (TTS, 570, "Consensus canon that is not in the source = canon + adopted + a null mapping", "T26: adopted canon not in the source carries a null mapping."),
    'k-2': (TTS, 570, "a canon or mixed standing on a row whose only source tie is a side_source REQUIRES an adopted{basis} record", "T26: canon or mixed on a row whose only tie is side_source needs an adopted record."),
    'k-3': (TTS, 570, "a chapter anchor (A1), chain_source (I41), side_story, unverified (T28); sliver kinds (graft / partial / loose_parallel / divergence / abridged / rearranged / recap) weigh nothing", "T26 names the weight-bearing ties and the weightless sliver kinds."),
    'k-4': (TTS, 570, "'retconned' (material later dropped from canon)", "T26: retconned is material later dropped from canon."),
    'k-5': (TTS, 570, "weighed like any adaptation (canon / mixed by the standing), and POSITION-LESS", "T26: chain_source material is position-less."),
    'k-6': (TTS, 604, "A1 stands: filler never anchors", "T27: a filler row never carries an anchor (A1)."),
    'k-7': (TTS, 604, "original and video_game → canon because the anime IS that source's story", "T27: on an original or a game the anime is the source's story."),
    'k-8': (TTS, 606, "the A-7 endings → filler + divergence on the review list", "T27's why: studio endings were typed filler + divergence."),
    'k-9': (TTS, 630, "alterations, cuts, reorders and omissions of the source's own events keep the row CANON as long as the telling stays faithful to the source", "T28: alterations, cuts and reorders keep a faithful row canon."),
    'k-10': (TTS, 630, "a recap segment (re-shown footage) does not progress the story and counts for NOTHING in the standing", "T28: a recap segment counts for nothing in the standing."),
    'k-11': (TTS, 630, "the anchor LANDS (mixed) with an `unverified` annotation naming the chapter and the gap", "T28: an unsized share lands as mixed with unverified."),
    'k-12': (TTS, 630, "the episode is `filler` and the tie to the source is RECORDED as an annotation (graft / partial / loose_parallel with the chapters and the why)", "T28: a fragment on a filler row is recorded as graft, partial or loose_parallel."),
    'k-13': (TTS, 657, "a row no component covers and no ruling names stays NULL", "T29: a format no component or ruling gives stays null."),
    'k-14': (TTS, 682, "canon = the story in ANY official telling (timeline A manga-only, B anime-only, C both); filler = timeline D", "T30: on a parallel series canon is any official telling, filler is studio padding."),
    'k-15': (TTS, 570, "alignment cannot separate B from D", "T26: on a parallel series alignment cannot separate timeline B from D."),
    'k-16': (TTS, 706, "its rows type as the story's own (canon by a classifier or the default", "T31: a no-instrument series' rows are canon by a classifier or by the default."),
    'k-17': (ANN, 24, "a side story / pilot one-shot outside the mainline", "annotations.ts: side_story is outside the mainline."),
    'k-18': (ANN, 21, "adapts part of its chapters (a partial finale, a cut arc)", "annotations.ts: partial adapts part of its chapters."),
    'k-19': (ANN, 22, "scenes from elsewhere in the source woven in", "annotations.ts: graft weaves in scenes from elsewhere in the source."),
    'k-20': (ANN, 25, "an original stretch that tracks a source arc's shape without adapting it", "annotations.ts: loose_parallel tracks a source arc without adapting it."),
    'k-21': (ANN, 23, "adapts source out of the source's order", "annotations.ts: rearranged adapts source out of its order."),
    'k-22': (TTS, 604, "episodes.type is exactly canon | mixed | filler, each relative to the series' identified source", "T27: the type is canon, mixed or filler relative to the source."),
    'k-23': (TTS, 657, "episodes.format ∈ tv | ova | special | movie | recap", "T29: the format words are tv, ova, special, movie, recap."),
    'k-24': (TTS, 570, "kind 'adopted' (REQUIRED basis: author | studio | community", "T26: adopted requires a basis of author, studio or community."),
    'k-25': (TTS, 630, "An episode is `mixed` only when a SUBSTANTIAL share of its own plot is the source", "T28: mixed needs a substantial source share."),
    'k-26': (ANN, 20, "the episode departs from the source material it adapts", "annotations.ts: divergence departs from the source it adapts."),
    'k-27': (ANN, 26, "compresses source material", "annotations.ts: abridged compresses source."),
}
DOCROWS = {
    'k-28': (SKETCH, 7, "Six facts per episode.", "The sketch under test is fam-T's last crossing line: six facts an episode."),
    'k-29': (WORDS, 16, "All 258 rows on the 34 staged series are canon", "The words worker found every staged row canon, the unclassified default."),
    'k-30': (WORDS, 17, "70 rows on six originals are mixed", "The words worker found 70 mixed rows on six studio originals."),
}

# ---- THE MAPPING: stored word -> fact values. One entry a line; for a stored word the FIRST entry whose `if` holds applies.
# field: type | format | kind | anchor | alignment. strength: base (the type and format; a firm value overrides it) or firm
# (an annotation, an anchor, an alignment; two firm values that differ on one fact = fit two). A list value = two values.
# null in `sets` clears the fact (the stored words do not say). `flag` marks the combination none / two whatever else holds.
SRC = {'adapts': 'source'}
MAPPING = [
    {'id': 'm1', 'field': 'type', 'word': 'canon', 'if': {'visibility': 'staged'}, 'strength': 'base', 'sets': {},
     'flag': ['none', 'canon on a staged series is the unclassified default (T31): the sketch has no word for not yet classified'], 'rows': ['k-16', 'k-29']},
    {'id': 'm2', 'field': 'type', 'word': 'canon', 'if': {'mapping_mode': 'loose'}, 'strength': 'base',
     'sets': {'adapts': 'source', 'share': 'whole', 'faithful': None, 'standing': 'none', 'dropped': 'no'},
     'note': 'loose: the series says no chapter mapping is meaningful; altered or departs is not said per episode', 'rows': ['k-22']},
    {'id': 'm3', 'field': 'type', 'word': 'canon', 'strength': 'base',
     'sets': {'adapts': 'source', 'share': 'whole', 'faithful': 'faithful', 'standing': 'none', 'dropped': 'no'},
     'note': 'standing none = no override; an original or a game is its own source (T27)', 'rows': ['k-22', 'k-7']},
    {'id': 'm4', 'field': 'type', 'word': 'mixed', 'if': {'source_type': ['original', 'video_game', 'visual_novel']}, 'strength': 'base',
     'sets': {'adapts': 'source', 'share': ['whole', 'substantial'], 'faithful': 'faithful', 'standing': 'none', 'dropped': 'no'},
     'flag': ['two', 'adapts and share: on a no-instrument series the anime is its own source (T27), so the original rest of a mixed row is source too'], 'rows': ['k-7', 'k-25', 'k-30']},
    {'id': 'm5', 'field': 'type', 'word': 'mixed', 'if': {'mapping_mode': 'loose'}, 'strength': 'base',
     'sets': {'adapts': 'source', 'share': 'substantial', 'faithful': None, 'standing': 'none', 'dropped': 'no'}, 'rows': ['k-25']},
    {'id': 'm6', 'field': 'type', 'word': 'mixed', 'strength': 'base',
     'sets': {'adapts': 'source', 'share': 'substantial', 'faithful': 'faithful', 'standing': 'none', 'dropped': 'no'}, 'rows': ['k-25']},
    {'id': 'm7', 'field': 'type', 'word': 'filler', 'strength': 'base',
     'sets': {'adapts': 'none', 'share': 'none', 'faithful': 'departs', 'standing': 'none', 'dropped': 'no'},
     'note': 'the sketch: departs plus none gives filler', 'rows': ['k-22', 'k-28']},
    {'id': 'm8', 'field': 'format', 'word': None, 'strength': 'base', 'sets': {},
     'flag': ['none', 'format null (format_missing, T29): the sketch has no word for not yet known'], 'rows': ['k-13']},
    {'id': 'm9', 'field': 'format', 'word': '*', 'strength': 'base', 'sets': {'format': '$word'}, 'rows': ['k-23']},
    # annotations
    {'id': 'm10', 'field': 'kind', 'word': 'divergence', 'if': {'type': ['canon']}, 'strength': 'firm', 'sets': {'faithful': 'altered'}, 'rows': ['k-9']},
    {'id': 'm11', 'field': 'kind', 'word': 'divergence', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'faithful': 'departs'}, 'rows': ['k-8', 'k-26']},
    {'id': 'm12', 'field': 'kind', 'word': 'divergence', 'if': {'type': ['mixed']}, 'strength': 'firm', 'sets': {'faithful': ['altered', 'departs']},
     'flag': ['two', 'faithful: divergence on a mixed row is a faithful alteration (T28) or a departure (T27), the row holds both parts and the word does not say which'], 'rows': ['k-9', 'k-8']},
    {'id': 'm13', 'field': 'kind', 'word': 'abridged', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'adapts': 'source', 'share': 'sliver', 'faithful': 'altered'}, 'rows': ['k-3', 'k-27']},
    {'id': 'm14', 'field': 'kind', 'word': 'abridged', 'strength': 'firm', 'sets': {'faithful': 'altered'}, 'rows': ['k-9']},
    {'id': 'm15', 'field': 'kind', 'word': 'rearranged', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'adapts': 'source', 'share': 'sliver', 'faithful': 'altered'}, 'rows': ['k-3', 'k-21']},
    {'id': 'm16', 'field': 'kind', 'word': 'rearranged', 'strength': 'firm', 'sets': {'faithful': 'altered'}, 'note': 'the order itself has no fact (left_out)', 'rows': ['k-9', 'k-21']},
    {'id': 'm17', 'field': 'kind', 'word': 'graft', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'adapts': 'source', 'share': 'sliver'}, 'rows': ['k-12']},
    {'id': 'm18', 'field': 'kind', 'word': 'graft', 'strength': 'firm', 'sets': {'faithful': 'altered'}, 'rows': ['k-19', 'k-9']},
    {'id': 'm19', 'field': 'kind', 'word': 'partial', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'adapts': 'source', 'share': 'sliver'}, 'rows': ['k-12']},
    {'id': 'm20', 'field': 'kind', 'word': 'partial', 'strength': 'firm', 'sets': {}, 'note': 'which part of the chapters is a page range: left_out', 'rows': ['k-18']},
    {'id': 'm21', 'field': 'kind', 'word': 'loose_parallel', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'adapts': 'source', 'share': 'sliver'}, 'rows': ['k-12', 'k-20']},
    {'id': 'm22', 'field': 'kind', 'word': 'loose_parallel', 'strength': 'firm', 'sets': {'faithful': ['altered', 'departs']},
     'flag': ['two', 'faithful: loose_parallel tracks a source arc without adapting it (departs) on a row typed as source (faithful or altered, T28)'], 'rows': ['k-20', 'k-9']},
    {'id': 'm23', 'field': 'kind', 'word': 'side_story', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'adapts': 'source', 'share': ['sliver', 'substantial']},
     'flag': ['two', 'share: side_story is a weight-bearing tie (T26) on a row typed filler (no weight-bearing share)'], 'rows': ['k-3', 'k-17']},
    {'id': 'm24', 'field': 'kind', 'word': 'side_story', 'strength': 'firm', 'sets': {'adapts': 'source'}, 'note': 'outside the mainline has no fact (left_out)', 'rows': ['k-17']},
    {'id': 'm25', 'field': 'kind', 'word': 'adopted', 'if': {'without': ['side_source', 'chain_source']}, 'strength': 'firm',
     'sets': {'adapts': 'none', 'share': 'none', 'faithful': None, 'standing': '$basis'}, 'note': 'consensus canon not in the source (T26): nothing adapted, so faithful is not said', 'rows': ['k-1', 'k-24']},
    {'id': 'm26', 'field': 'kind', 'word': 'adopted', 'strength': 'firm', 'sets': {'standing': '$basis'}, 'rows': ['k-24']},
    {'id': 'm27', 'field': 'kind', 'word': 'retconned', 'strength': 'firm', 'sets': {'dropped': 'yes'}, 'rows': ['k-4']},
    {'id': 'm28', 'field': 'kind', 'word': 'side_source', 'strength': 'firm', 'sets': {'adapts': 'other', 'share': None},
     'note': 'how much of the episode the other work is: not stored', 'rows': ['k-2']},
    {'id': 'm29', 'field': 'kind', 'word': 'chain_source', 'strength': 'firm', 'sets': {'adapts': 'chain'}, 'rows': ['k-5']},
    {'id': 'm30', 'field': 'kind', 'word': 'recap', 'strength': 'firm', 'sets': {},
     'flag': ['none', 'recap segment: the sketch names how much is recap but gives it no closed list of words'], 'rows': ['k-10', 'k-28']},
    {'id': 'm31', 'field': 'kind', 'word': 'unverified', 'strength': 'firm', 'sets': {'share': None},
     'flag': ['none', 'share: unverified (a chapter certainly in, its share unsized, T28) has no word in share'], 'rows': ['k-11']},
    # anchors (any tier) and the parallel series' correspondence rows
    {'id': 'm32', 'field': 'anchor', 'word': '*', 'strength': 'firm', 'sets': {'adapts': 'source'}, 'note': 'the tier (afg, manual, ...) is provenance: left_out', 'rows': ['k-6', 'k-3']},
    {'id': 'm33', 'field': 'alignment', 'word': 'anime_only', 'if': {'type': ['canon']}, 'strength': 'firm', 'sets': {'adapts': None},
     'flag': ['none', 'adapts: timeline B, the outline told only by the anime (T30), has no word'], 'rows': ['k-14', 'k-15']},
    {'id': 'm34', 'field': 'alignment', 'word': 'anime_only', 'if': {'type': ['mixed']}, 'strength': 'firm', 'sets': {},
     'flag': ['two', 'adapts: an anime_only part of a mixed parallel row is timeline B or D, and alignment cannot separate them (T26, T30)'], 'rows': ['k-15']},
    {'id': 'm35', 'field': 'alignment', 'word': 'anime_only', 'strength': 'firm', 'sets': {}, 'note': 'filler = timeline D', 'rows': ['k-14']},
    {'id': 'm36', 'field': 'alignment', 'word': 'divergent', 'if': {'type': ['filler']}, 'strength': 'firm', 'sets': {'faithful': 'departs'}, 'rows': ['k-14']},
    {'id': 'm37', 'field': 'alignment', 'word': 'divergent', 'strength': 'firm', 'sets': {'faithful': 'altered'}, 'rows': ['k-14']},
    {'id': 'm38', 'field': 'alignment', 'word': 'aligned', 'strength': 'firm', 'sets': {'faithful': 'faithful'}, 'rows': ['k-14']},
]
# combination checks: a rule of ours the words break (fit fault). Predicates are in check() below, by id.
CHECKS = [
    {'id': 'x1', 'rule': 'A1', 'what': 'a filler row carries a chapter anchor', 'rows': ['k-6']},
    {'id': 'x2', 'rule': 'T26', 'what': 'canon or mixed with side_source, no adopted, and no weight-bearing tie (anchor, chain_source, side_story, unverified, a correspondence on a parallel series)', 'rows': ['k-2', 'k-3']},
    {'id': 'x3', 'rule': 'T26 / A44', 'what': 'a chain_source row (position-less) carries an anchor', 'rows': ['k-5']},
    {'id': 'x4', 'rule': 'T28', 'what': 'unverified on a row not typed mixed (the anchor lands as mixed)', 'rows': ['k-11']},
    {'id': 'x5', 'rule': 'T26', 'what': 'adopted with no basis', 'rows': ['k-24']},
]


def check(c):
    kinds = {k.split(':')[0] for k in c['kinds']}
    out = []
    if c['type'] == 'filler' and c['anchor'] != 'none': out.append('x1')
    if c['type'] in ('canon', 'mixed') and 'side_source' in kinds and 'adopted' not in kinds:
        tie = c['anchor'] != 'none' or kinds & {'chain_source', 'side_story', 'unverified'} or (c['series_source_relation'] == 'parallel' and c['alignments'])
        if not tie: out.append('x2')
    if 'chain_source' in kinds and c['anchor'] != 'none': out.append('x3')
    if 'unverified' in kinds and c['type'] != 'mixed': out.append('x4')
    if 'adopted' in c['kinds']: out.append('x5')
    return out


DERIVE = 'standing author / studio / community -> canon; else adapts source or chain: share whole -> canon, substantial -> mixed, sliver or none -> filler; adapts other or none -> filler (T26: a licence is not adoption). Not derived when a fact it reads is open or two-valued.'
def derive(f):
    if any(f[k] is None or isinstance(f[k], list) for k in ('adapts', 'share', 'standing')): return None
    if f['standing'] in ('author', 'studio', 'community'): return 'canon'
    if f['adapts'] in ('source', 'chain'): return {'whole': 'canon', 'substantial': 'mixed'}.get(f['share'], 'filler')
    return 'filler'


def holds(e, c, kinds):
    for k, v in (e.get('if') or {}).items():
        if k == 'visibility' and c['series_visibility'] != v: return False
        if k == 'mapping_mode' and c['series_mapping_mode'] != v: return False
        if k == 'source_type' and c['series_source_type'] not in v: return False
        if k == 'type' and c['type'] not in v: return False
        if k == 'without' and kinds & set(v): return False
    return True


def facts_of(c):
    kinds = {k.split(':')[0] for k in c['kinds']}
    words = [('type', c['type'], None), ('format', c['format'], None)]
    for k in c['kinds']:
        w, _, b = k.partition(':')
        words.append(('kind', w, b or None))
    if c['anchor'] != 'none': words.append(('anchor', c['anchor'], None))
    for a in c['alignments']: words.append(('alignment', a, None))
    base, firm, flags, used = {}, collections.defaultdict(set), [], []
    for field, w, basis in words:
        e = next((e for e in MAPPING if e['field'] == field and (e['word'] == w or (e['word'] == '*' and w is not None)) and holds(e, c, kinds)), None)
        if e is None:
            flags.append(('none', f'{field} {w!r} has no entry in the mapping')); continue
        used.append(e['id'])
        if e.get('flag'): flags.append(tuple(e['flag']))
        for f, v in e['sets'].items():
            v = w if v == '$word' else (basis if v == '$basis' else v)
            vals = tuple(v) if isinstance(v, list) else (v,)
            if e['strength'] == 'base': base[f] = vals
            else: firm[f].add(vals)
    facts, two = {}, []
    for f in FACTS:
        if firm.get(f):
            vs = firm[f] if all(None in t for t in firm[f]) else {t for t in firm[f] if None not in t}
            flat = sorted({x for t in vs for x in t if x is not None}) if any(None not in t for t in vs) else []
            if len(vs) > 1 and len({x for t in vs for x in t}) > 1:
                two.append(f); facts[f] = sorted({str(x) for t in vs for x in t})
            else:
                t = next(iter(vs)); facts[f] = list(t) if len(t) > 1 else t[0]
        elif f in base:
            t = base[f]; facts[f] = list(t) if len(t) > 1 else t[0]
        else: facts[f] = None
    for f, v in facts.items():
        if isinstance(v, str) and v not in SKETCH_WORDS[f]: flags.append(('none', f'{f} {v!r} is not a word of the sketch'))
    d = derive(facts)
    if d and d != c['type']: flags.append(('two', f"type: the sketch derives {d} from these facts, the row is stored {c['type']}"))
    faults = check(c)
    why = []
    for x in faults:
        ch = next(k for k in CHECKS if k['id'] == x); why.append(f"{ch['rule']}: {ch['what']}")
    why += [w for t, w in flags if t == 'none']
    tw = [w for t, w in flags if t == 'two'] + [f'{f}: two firm words set it differently ({facts[f]})' for f in two if not any(w.startswith(f + ':') for t, w in flags)]
    why += tw
    if faults: fit = 'fault'
    elif any(t == 'none' for t, _ in flags): fit = 'none'
    elif tw: fit = 'two'
    else: fit = 'one'
    open_ = [f for f in FACTS if facts[f] is None]
    if open_: why.append('open (the stored words do not say): ' + ', '.join(open_))
    return facts, fit, '; '.join(why) or None, used, faults


def L(n): return [json.loads(l) for l in open(os.path.join(D, n)) if l.startswith('{')]


eps, ann, anc, cor, arcs = L('episodes.jsonl'), L('annotations.jsonl'), L('anchors.jsonl'), L('correspondence.jsonl'), L('arcs.jsonl')
ser = {s['id']: s for s in L('series.jsonl')}
anx, notes = L('anchors_extra.jsonl'), L('annotations_notes.jsonl')
A = collections.defaultdict(list); [A[(a['series_id'], a['episode'])].append(a) for a in ann]
N = collections.defaultdict(set); [N[(a['series_id'], a['episode'])].add(a['source']) for a in anc]
C = collections.defaultdict(set); [C[(c['series_id'], c['episode'])].add(c['alignment']) for c in cor]
combos = {}
for e in sorted(eps, key=lambda e: (e['series_id'], e['number'])):
    key = (e['series_id'], e['number']); s = ser[e['series_id']]
    kinds = sorted(a['kind'] + (':' + a['basis'] if a['basis'] else '') for a in A.get(key, []))
    c = {'type': e['type'], 'kinds': kinds, 'anchor': '+'.join(sorted(N[key])) if key in N else 'none', 'format': e['format'],
         'series_source_type': s['source_type'], 'series_mapping_mode': s['mapping_mode'],
         'series_visibility': s['visibility'], 'series_source_relation': s['source_relation'], 'alignments': sorted(C.get(key, []))}
    k = json.dumps(c, sort_keys=True)
    if k not in combos: combos[k] = dict(c, count=0, examples=[])
    combos[k]['count'] += 1
    if len(combos[k]['examples']) < 2: combos[k]['examples'].append(f"{e['series_id']} {e['number']}")

out = sorted(combos.values(), key=lambda c: (-c['count'], json.dumps(c, sort_keys=True)))
txt, rows = [], []
def row(claim, quote, level='measured', check='rerun scripts/fit.py on the same pulls and read data/fit.txt', kind='data', source=ME, line=None, saved='data/fit.txt'):
    rid = f'f-{len(rows) + 1}'
    rows.append({'id': rid, 'q': 12, 'claim': claim, 'kind': kind, 'source': source, 'line': line, 'quote': quote, 'saved': saved, 'date': DATE, 'level': level, 'check': check})
    return rid
for kid, (p, ln, q, cl) in list(K.items()) + list(DOCROWS.items()):
    rows.append({'id': kid, 'q': 12, 'claim': cl, 'kind': 'code' if p.endswith('.ts') else 'doc', 'source': p, 'line': ln, 'quote': q, 'saved': None, 'date': DATE, 'level': 'asserted', 'check': 'read the line in the frozen copy'})

byfit = collections.Counter(); cbyfit = collections.Counter()
for i, c in enumerate(out, 1):
    c['id'] = f'c-{i}'
    c['facts'], c['fit'], c['why'], used, faults = facts_of(c)
    byfit[c['fit']] += c['count']; cbyfit[c['fit']] += 1
    line = f"{c['id']} | count {c['count']} | fit {c['fit']} | {c['type']} | {','.join(c['kinds']) or '-'} | anchor {c['anchor']} | format {c['format']} | {c['series_source_type']} {c['series_mapping_mode']} {c['series_visibility']} {c['series_source_relation']} | align {','.join(c['alignments']) or '-'} | e.g. {'; '.join(c['examples'])}"
    txt.append(line)
    c['_line'] = line; c['_used'] = used; c['_faults'] = faults
total = sum(c['count'] for c in out)
txt.append('')
for f in ('one', 'two', 'none', 'fault'): txt.append(f'fit {f}: {byfit[f]} episodes in {cbyfit[f]} combinations')
dn = [c for c in out if derive(c['facts'])]
txt.append(f"type derived from the facts: {sum(c['count'] for c in dn)} episodes in {len(dn)} combinations, {sum(c['count'] for c in dn if derive(c['facts']) != c['type'])} differ from the stored type")
open_one = sum(c['count'] for c in out if c['fit'] == 'one' and c['why'] and 'open' in c['why'])
txt.append(f'fit one with a fact open: {open_one} episodes')

# per-fact-value census over all episodes, for the report
fv = collections.Counter()
for c in out:
    for f in FACTS: fv[(f, json.dumps(c['facts'][f]))] += c['count']
for (f, v), n in sorted(fv.items()): txt.append(f'fact {f} = {v}: {n} episodes')

# ---- left out: stored things about an episode none of the six facts has a place for ----
epk = {(e['series_id'], e['number']) for e in eps}
TYPE = {(e['series_id'], e['number']): e['type'] for e in eps}
lo = []
def nn(rs, k): return [r for r in rs if r.get(k) not in (None, '')]
def lo_add(what, where, count, example, why):
    t = f'left_out | {what} | {where} | count {count} | e.g. {example}'
    txt.append(t); rid = row(f'{what} ({where}): {count} stored, with no place among the six facts.', t)
    lo.append({'what': what, 'where': where, 'count': count, 'example': example, 'why_no_fact': why, 'rows': [rid]})
ex = lambda r, *ks: ' '.join(str(r[k]) for k in ks)
tiers = collections.Counter(a['source'] for a in anc)
lo_add('the anchor tier (who placed the position)', 'chapter_anchors.source', len(anc), ex(anc[0], 'series_id', 'episode', 'source') + ' ' + json.dumps(dict(tiers)), 'provenance, not classification; an anchor maps to adapts=source whatever its tier')
r = nn(anc, 'chapter'); lo_add('the position: end chapter', 'chapter_anchors.chapter', len(r), ex(r[0], 'series_id', 'episode', 'chapter'), 'a position, the A family; no fact holds a chapter')
r = nn(anc, 'start_chapter'); lo_add('the position: start chapter', 'chapter_anchors.start_chapter', len(r), ex(r[0], 'series_id', 'episode', 'start_chapter'), 'a position')
prose = [a for a in anc if a['chapters_adapted'] and not all(ch in '0123456789.-, ' for ch in a['chapters_adapted'])]
lo_add('the prose in chapters_adapted (parts, pages, words)', 'chapter_anchors.chapters_adapted', len(prose), ex(prose[0], 'series_id', 'episode') + ' ' + prose[0]['chapters_adapted'][:60], 'a sub-chapter share in prose; share has four words for the episode, none for part of a chapter')
r = nn(anc, 'continue_kind'); lo_add('the continue kind', 'chapter_anchors.continue_kind', len(r), ex(r[0], 'series_id', 'episode', 'continue_kind') + ' ' + json.dumps(dict(collections.Counter(a['continue_kind'] for a in r))), 'a continue-read fact (C family), not an episode fact')
for k, what in (('volume', 'the volume'), ('continue_chapter', 'the continue chapter'), ('continue_source', 'who set the continue point'), ('note', 'the anchor note'), ('continue_note', 'the continue note')):
    r = nn(anx, k); lo_add(what, 'chapter_anchors.' + k, len(r), ex(r[0], 'series_id', 'episode') + ' ' + str(r[0][k])[:50] if r else '-', 'position or prose, not classification')
og = collections.Counter(a['origin'] for a in ann)
lo_add('how an annotation was settled', 'episode_annotations.origin', len(ann), json.dumps(dict(og)), 'provenance')
pr = [a for a in ann if a['chapters'] and 'p.' in a['chapters']]
lo_add('a page range on an annotation', 'episode_annotations.chapters (with p.)', len(pr), ex(pr[0], 'series_id', 'episode', 'kind') + ' ' + pr[0]['chapters'], 'a sub-chapter position')
r = nn(ann, 'chapters'); lo_add('the chapters an annotation names', 'episode_annotations.chapters', len(r), ex(r[0], 'series_id', 'episode', 'kind') + ' ' + r[0]['chapters'][:50], 'which chapters (or which work: the label of side_source / chain_source) has no fact; adapts says only the kind of work')
r = nn(notes, 'note'); lo_add('the annotation note (the why, the named work)', 'episode_annotations.note', len(r), ex(r[0], 'series_id', 'episode', 'kind'), 'prose')
for kind, why in (('rearranged', 'the order: out of the source order (A42) has no fact; it maps only to faithful=altered'), ('side_story', 'outside the mainline has no fact; it maps to adapts=source'), ('partial', 'which part of the chapters (canon and mixed rows) has no fact'), ('unverified', 'an unsized share has no word in share'), ('recap', 'how much is recap has no words')):
    r = [a for a in ann if a['kind'] == kind and (kind != 'partial' or TYPE.get((a['series_id'], a['episode'])) in ('canon', 'mixed'))]
    lo_add(f'{kind}: ' + why.split(' has')[0].split(':')[0], 'episode_annotations.kind = ' + kind, len(r), ex(r[0], 'series_id', 'episode'), why)
lo_add('a weight on an annotation (significant or sliver, T28)', 'no column: episode_annotations holds series_id, episode, kind, chapters, note, created_at, basis, origin', 0, '-', 'not stored: the weight is read from the kind and the type, so share=sliver is inferred, never stored')
lo_add('a correspondence row (the manga node an episode tells, its alignment)', 'episode_correspondence', len(cor), ex(cor[0], 'series_id', 'episode', 'alignment', 'ch_start', 'ch_end'), 'the alignment feeds faithful and adapts above; the node, its chapters and timeline B or C have no fact')
lo_add('an arc and its kind', 'series_arcs', len(arcs), ex(arcs[0], 'series_id', 'label', 'kind', 'ep_start', 'ep_end'), 'a range of episodes, not one episode')
mb = collections.Counter(e['minted_by'] for e in eps)
lo_add('who minted the episode row', 'episodes.minted_by', len(eps), json.dumps(dict(mb)), 'provenance')
oa = [a for a in anc if (a['series_id'], a['episode']) not in epk]; on = [a for a in ann if (a['series_id'], a['episode']) not in epk]
lo_add('anchors keyed to no episode row', 'chapter_anchors', len(oa), ex(oa[0], 'series_id', 'episode', 'source') if oa else '-', 'no episode to carry facts; outside every combination')
lo_add('annotations keyed to no episode row', 'episode_annotations', len(on), ex(on[0], 'series_id', 'episode', 'kind') if on else '-', 'no episode to carry facts; outside every combination')

txt.append(f'episodes {len(eps)} | combinations {len(out)} | sum of counts {total} | ' + ('ok: the counts add up to the episodes table' if total == len(eps) else 'MISMATCH'))

# rows for the totals and every combination that is not one
r_total = row(f'The combinations count {total} episodes, the episodes table holds {len(eps)}.', txt[-1])
r_fit = {f: row(f'fit {f}: {byfit[f]} episodes in {cbyfit[f]} combinations.', f'fit {f}: {byfit[f]} episodes in {cbyfit[f]} combinations') for f in ('one', 'two', 'none', 'fault')}
row(f"Where every fact the type rests on is single and said, the sketch's derivation gives back the stored type on all but {sum(c['count'] for c in dn if derive(c['facts']) != c['type'])} episodes.", txt[len(out) + 5], level='measured')
row(f'{open_one} episodes fit one set with at least one fact left open.', f'fit one with a fact open: {open_one} episodes')
for c in out:
    base_rows = sorted({k for e in MAPPING if e['id'] in c['_used'] for k in e['rows']} | {k for x in CHECKS if x['id'] in c['_faults'] for k in x['rows']}, key=lambda s: int(s[2:]))
    if c['fit'] != 'one':
        rid = row(f"{c['id']}: {c['count']} episodes ({c['examples'][0]}) fit {c['fit']}: {c['why'][:200]}", c['_line'], level='reasoned')
        c['rows'] = [rid, r_total] + base_rows
    else:
        c['rows'] = [r_fit['one'], r_total] + base_rows
with open(os.path.join(D, 'fit.txt'), 'w') as f: f.write('\n'.join(txt) + '\n')
keys = ['id', 'type', 'kinds', 'anchor', 'format', 'series_source_type', 'series_mapping_mode', 'series_visibility', 'series_source_relation', 'alignments', 'count', 'examples', 'facts', 'fit', 'why', 'rows']
with open(os.path.join(PAD, 'combos.jsonl'), 'w') as f:
    for c in out: f.write(json.dumps({k: c[k] for k in keys}, ensure_ascii=False) + '\n')
with open(os.path.join(PAD, 'mapping.jsonl'), 'w') as f:
    f.write(json.dumps({'facts': SKETCH_WORDS, 'read': 'for a stored word the first entry whose if holds applies; base = the type and format, firm (annotation, anchor, alignment) overrides base; two firm values that differ = fit two; a list = two values; null = not said; checks = fit fault', 'rows': ['k-28']}, ensure_ascii=False) + '\n')
    f.write(json.dumps({'derive': DERIVE, 'rows': ['k-28', 'k-2']}, ensure_ascii=False) + '\n')
    for e in MAPPING: f.write(json.dumps(e, ensure_ascii=False) + '\n')
    for x in CHECKS: f.write(json.dumps(x, ensure_ascii=False) + '\n')
with open(os.path.join(PAD, 'left_out.jsonl'), 'w') as f:
    for l in lo: f.write(json.dumps(l, ensure_ascii=False) + '\n')
with open(os.path.join(PAD, 'rows.jsonl'), 'w') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False) + '\n')
for l in txt[len(out) + 1:]: print(l)

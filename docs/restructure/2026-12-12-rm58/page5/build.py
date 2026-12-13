#!/usr/bin/env python3
"""Builds the page "What each stored word really does" (RM58 wave 4b, before stage 2).

Usage:  sh ../page3/scripts/pull.sh <data dir>
        sh scripts/pull-more.sh <data dir>
        python3 -I build.py <data dir>
        python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

The rows are in words.py. This file checks them and counts: a row count typed in words.py is read against the
pulled rows where the word is one stored value, and the build stops on a difference; a row names a group, a
verdict, a kind and a call the page knows. Nothing here writes to the database.
"""
import collections
import json
import math
import re
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import words  # noqa: E402

D = pathlib.Path(sys.argv[1])


def rows(name):
    return [json.loads(x) for x in open(D / f'{name}.jsonl') if x.strip()]


T = {n: rows(n) for n in ('episodes', 'annotations', 'anchors', 'series', 'components', 'works', 'relations', 'correspondence', 'arcs', 'boundaries')}


def count(table, **want):
    return sum(1 for r in T[table] if all(r[k] == v for k, v in want.items()))


# the stored value behind a row's count, where it is one value of one column
COUNTED = {
    'walk': count('anchors', continue_kind='walk'), 'post_series': count('anchors', continue_kind='post_series'), 'hole': count('anchors', continue_kind='hole'),
    'adopted, by the studio': count('annotations', kind='adopted', basis='studio'), 'adopted, by the community': count('annotations', kind='adopted', basis='community'),
    'adopted, by the author': count('annotations', kind='adopted', basis='author'), 'retconned': count('annotations', kind='retconned'),
    'side_story': count('annotations', kind='side_story'), 'unverified': count('annotations', kind='unverified'), 'graft': count('annotations', kind='graft'),
    'partial': count('annotations', kind='partial'), 'divergence': count('annotations', kind='divergence'), 'chain_source': count('annotations', kind='chain_source'),
    'loose_parallel': count('annotations', kind='loose_parallel'), 'side_source': count('annotations', kind='side_source'),
    'loose': count('series', mapping_mode='loose'), 'chapter': count('series', mapping_mode='chapter'), 'no relation set': count('series', source_relation=None),
    'original': count('series', source_type='original'), 'manga_status none': count('series', manga_status='none'), 'upcoming': count('series', status='upcoming'),
    'finished': count('series', status='finished'), 'staged': count('series', visibility='staged'), 'locked': count('series', permanence='locked'),
    'parallel': count('series', source_relation='parallel'), 'webtoon': count('series', source_type='webtoon'),
    'anime_only, on an arc': count('arcs', kind='anime_only'), 'a series relation\'s direction': len(T['relations']), 'filler': count('episodes', type='filler'),
    'canon': count('episodes', type='canon'), 'mixed': count('episodes', type='mixed'), 'filler, on a related work': count('works', standing='filler'),
    'no standing, on a related work': count('works', standing=None), 'season': count('components', kind='season'), 'special, on a related work': count('works', kind='special'),
    'special, on an episode': count('episodes', format='special'), 'recap, on a related work': count('works', kind='recap'), 'parent': count('relations', kind='parent'),
    'side_story, between series': count('relations', kind='side_story'), 'side_source, on an arc': count('arcs', kind='side_source'),
    'anime_only, on an episode': count('correspondence', alignment='anime_only'), 'remake': count('relations', kind='remake'),
    'wiki, on a chapter position': count('anchors', source='wiki'), 'healer': count('anchors', continue_source='healer'), 'manual, on an episode row': count('episodes', minted_by='manual'),
    'manual, on a chapter position': count('anchors', source='manual'), 'manual, on a continue point': count('anchors', continue_source='manual'),
    'research, on a note': count('annotations', origin='research'), 'wiki, on a related work': count('works', origin='wiki'), 'halo': count('works', origin='halo'),
    'wikipedia, on a volume boundary': count('boundaries', source='wikipedia'),
}
VERDICTS = {'different': 'Says something else', 'wider': 'Claims more than the word means', 'narrower': 'Covers less than the word does', 'gap': 'No place for it'}
KINDS = {'meaning': 'Fix the meaning', 'label': 'Change the label', 'add': 'Add a value', 'data': 'Repair the rows', 'keep': 'Keep as it is'}
calls = {c[0] for c in words.CALLS}
groups = {g[0] for g in words.GROUPS}

# ---- round 2: the continue point, counted, and every figure a card states read against the pulled rows
FULL = {n: rows(n) for n in ('anchors-full', 'series-full', 'notes-full', 'works-full')}
SER = {r['id']: r for r in FULL['series-full']}
LOOSE = {k for k, v in SER.items() if v['mapping_mode'] == 'loose'}
SITS = ['next', 'same', 'earlier', 'further']


def sits(r):
    """Where a continue point sits against the episode's last chapter. Nothing stored: the screen's rule, the chapter after."""
    if r['continue_chapter'] is None:
        return 'next'
    e, v = float(r['chapter']), float(r['continue_chapter'])
    return 'same' if v == e else 'next' if v == math.floor(e) + 1 else 'further' if v > e else 'earlier'


STORED = [['', 'Nothing stored', 'The plain case. The screen works out the chapter after the last one'],
          ['open', 'open', 'The episode stopped inside its last chapter'],
          ['hole', 'hole', 'The episode jumped over a chapter inside the stretch it adapts'],
          ['walk', 'walk', 'The next chapters were adapted earlier, or the row is frozen as hand-set'],
          ['post_series', 'post_series', 'The last mapped episode of a finished anime, whatever its case'],
          ['parity', 'parity', 'Retired on 2026-09-07: the chapter the next episode opens on. Rosario + Vampire only; its repair is written'],
          ['?', 'A point with no word', 'A stored point whose word is missing. The census lists these']]
grid = collections.defaultdict(collections.Counter)
no_point = 0
for r in FULL['anchors-full']:
    k = r['continue_kind'] or ('' if r['continue_chapter'] is None else '?')
    if k == '' and r['series_id'] in LOOSE:
        no_point += 1
        continue
    grid[k][sits(r)] += 1
cont = [{'word': w, 'name': name, 'means': means, 'n': sum(grid[w].values()), 'sits': [grid[w][x] for x in SITS]} for w, name, means in STORED]
if sum(c['n'] for c in cont) + no_point != len(FULL['anchors-full']):
    raise SystemExit('the continue cases do not add up to the positions')

by_series = collections.defaultdict(list)
for r in FULL['anchors-full']:
    by_series[r['series_id']].append(r)
fw = {r['episode']: r for r in by_series['food-wars']}
foodwars = []
for ep, end, point, adapts, why in words.FOODWARS:
    r = fw[ep]
    got = float(r['continue_chapter']) if r['continue_chapter'] is not None else math.floor(float(r['chapter'])) + 1
    if float(r['chapter']) != end or got != point:
        raise SystemExit(f'Food Wars {ep}: typed {end} then {point}, the rows hold {r["chapter"]} then {got}')
    foodwars.append({'ep': ep, 'end': end, 'point': point, 'adapts': adapts, 'why': why, 'word': r['continue_kind'] or 'nothing stored', 'sits': sits(r)})

anchored = collections.Counter(r['series_id'] for r in FULL['anchors-full'])
chap = [s for s in FULL['series-full'] if s['mapping_mode'] == 'chapter']
NOTHING = ('original', 'visual_novel', 'video_game')
none = [s for s in FULL['series-full'] if s['manga_status'] == 'none']
finale = [r for r in FULL['anchors-full'] if r['continue_kind'] == 'post_series']
holes = [r for r in FULL['anchors-full'] if r['continue_kind'] == 'hole']
nostand = [w for w in FULL['works-full'] if w['standing'] is None]
ns = {r['episode'] for r in by_series['naruto-shippuden']}
# figures the cards state, each read here: name -> [typed, read]
FIGURES = {
    'W1 walk further, next, same': [[190, 198, 3], [grid['walk']['further'], grid['walk']['next'], grid['walk']['same']]],
    'W1 nothing stored': [5792, grid['']['next']],
    'W16 finale next, same, earlier, further': [[163, 26, 7, 9], [grid['post_series'][x] for x in SITS]],
    'W16 past the last chapter held': [18, sum(1 for r in finale if SER[r['series_id']]['total_chapters'] is not None and float(r['continue_chapter']) > float(SER[r['series_id']]['total_chapters']))],
    'W17 skipped: later adapted, never so far': [[147, 198], [sum(1 for r in holes if 'never adapted so far' not in (r['continue_note'] or '')), sum(1 for r in holes if 'never adapted so far' in (r['continue_note'] or ''))]],
    'W1 next-chapter walk points worked out by the conversion': [70, sum(1 for r in FULL['anchors-full'] if r['continue_kind'] == 'walk' and sits(r) == 'next' and 'CONVERTED' in (r['continue_note'] or ''))],
    'W18 Naruto Shippuden 1 to 42, the episodes that hold a position': [[32], sorted(ns & set(range(1, 43)))],
    'W18 Naruto Shippuden 120 is frozen as hand-set': ['manual', next(r['continue_source'] for r in by_series['naruto-shippuden'] if r['episode'] == 120)],
    'W2 positions on loose series, series that hold one': [[47, 7], [sum(anchored[s] for s in LOOSE), sum(1 for s in LOOSE if anchored[s])]],
    'W2 by who wrote them': [{'manual': 45, 'mu': 2}, dict(collections.Counter(r['source'] for r in FULL['anchors-full'] if r['series_id'] in LOOSE))],
    'W3 mapped, nothing to map, not yet': [[216, 51, 98], [sum(1 for s in chap if anchored[s['id']]), sum(1 for s in chap if not anchored[s['id']] and s['source_type'] in NOTHING), sum(1 for s in chap if not anchored[s['id']] and s['source_type'] not in NOTHING)]],
    'W7 none: anime-first, the rest': [[38, 57], [sum(1 for s in none if s['source_type'] == 'original'), sum(1 for s in none if s['source_type'] != 'original')]],
    'W7 the rest by source': [{'light_novel': 43, 'visual_novel': 9, 'video_game': 3, 'webtoon': 1, 'manga': 1}, dict(collections.Counter(s['source_type'] for s in none if s['source_type'] != 'original'))],
    'W12 the four reasons, by how each note opens': [[209, 141, 71, 38], [sum(1 for w in nostand if w['origin'] != 'wiki' and (w['note'] or '').startswith(x)) for x in ('a source with no named instrument', 'adapts', 'an alternative adaptation')] + [sum(1 for w in nostand if w['origin'] == 'wiki')]],
    'W14 the two named recap notes': [2, sum(1 for r in FULL['notes-full'] if r['kind'] == 'divergence' and (r['series_id'], r['episode']) in (('naruto-shippuden', 388), ('x', 17)) and re.search('recap', r.get('note') or '', re.I))],
    'W7 the one manga with no record': [['dragon-ball-gt'], [s['id'] for s in none if s['source_type'] == 'manga']],
    'W15 rows whose label stays': [21, sum(1 for r in words.ROWS if r[8] == 'W15' and words.AFTER[r[1]][0] == words.AFTER[r[1]][1])],
}
FIGURES['W15 rows'] = [27, sum(1 for r in words.ROWS if r[8] == 'W15')]
for name, (typed, read) in FIGURES.items():
    if typed != read:
        raise SystemExit(f'{name}: the card says {typed}, the pulled rows hold {read}')
for w in (r[1] for r in words.ROWS):
    if w not in words.AFTER:
        raise SystemExit(f'{w}: no label before and after')
for c in words.CALLS:
    if c[0] not in words.CARDS:
        raise SystemExit(f'{c[0]}: no card')

out = []
for group, word, n, really, agreed, verdict, kind, rec, call, read_back in words.ROWS:
    if group not in groups or verdict not in VERDICTS or kind not in KINDS or (call and call not in calls):
        raise SystemExit(f'{word}: a group, a verdict, a kind or a call the page does not know')
    if n is not None:
        if word not in COUNTED:
            raise SystemExit(f'{word}: a count with nothing to read it against')
        if COUNTED[word] != n:
            raise SystemExit(f'{word}: words.py says {n} rows, the pulled rows hold {COUNTED[word]}')
    out.append({'group': group, 'word': word, 'n': n, 'really': really, 'agreed': agreed, 'verdict': verdict, 'kind': kind, 'rec': rec, 'call': call, 'read_back': read_back,
                'now': words.AFTER[word][0], 'after': words.AFTER[word][1], 'action': words.AFTER[word][2]})
used = {r['call'] for r in out if r['call']} | {'W17', 'W18', 'W19'}
if calls - used:
    raise SystemExit(f'calls no row belongs to: {sorted(calls - used)}')

# what the four checkers read, from their reports (../words/*.md): rows checked, and rows that hold as agreed
CHECKED = {'notes': [16, 5], 'series': [22, 10], 'what': [27, 10], 'from': [23, 8]}
checked = sum(v[0] for v in CHECKED.values())
same = sum(v[1] for v in CHECKED.values())

data = {'read': '2026-12-13', 'groups': words.GROUPS, 'calls': words.CALLS, 'rows': out, 'verdicts': VERDICTS, 'kinds': KINDS,
        'checked': checked, 'same': same, 'by_verdict': dict(collections.Counter(r['verdict'] for r in out)), 'by_kind': dict(collections.Counter(r['kind'] for r in out)),
        'read_back': sum(1 for r in out if r['read_back']), 'cards': words.CARDS, 'drafts': words.DRAFTS, 'cont': cont, 'sits': SITS,
        'no_point': no_point, 'positions': len(FULL['anchors-full']), 'foodwars': foodwars}
text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
if '</' in text:
    text = text.replace('</', '<\\/')
template = (HERE / 'template.html').read_text()
for marker in ('/*DATA*/null', '<!--PAGE-KIT-->'):
    if template.count(marker) != 1:
        raise SystemExit(f'template.html: the marker {marker} must stand exactly once')
template = template.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(template.replace('/*DATA*/null', text))
print('index.html', len(template) + len(text), 'bytes |', len(out), 'rows |', data['by_verdict'], '|', data['by_kind'], '| calls', len(words.CALLS), '| checked', checked, 'same', same)

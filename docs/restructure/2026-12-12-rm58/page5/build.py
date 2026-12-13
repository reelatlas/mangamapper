#!/usr/bin/env python3
"""Builds the page "What each stored word really does" (RM58 wave 4b, before stage 2).

Usage:  sh ../page3/scripts/pull.sh <data dir>
        python3 -I build.py <data dir>
        python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

The rows are in words.py. This file checks them and counts: a row count typed in words.py is read against the
pulled rows where the word is one stored value, and the build stops on a difference; a row names a group, a
verdict, a kind and a call the page knows. Nothing here writes to the database.
"""
import collections
import json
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

out = []
for group, word, n, really, agreed, verdict, kind, rec, call, read_back in words.ROWS:
    if group not in groups or verdict not in VERDICTS or kind not in KINDS or (call and call not in calls):
        raise SystemExit(f'{word}: a group, a verdict, a kind or a call the page does not know')
    if n is not None:
        if word not in COUNTED:
            raise SystemExit(f'{word}: a count with nothing to read it against')
        if COUNTED[word] != n:
            raise SystemExit(f'{word}: words.py says {n} rows, the pulled rows hold {COUNTED[word]}')
    out.append({'group': group, 'word': word, 'n': n, 'really': really, 'agreed': agreed, 'verdict': verdict, 'kind': kind, 'rec': rec, 'call': call, 'read_back': read_back})
used = {r['call'] for r in out if r['call']}
if calls - used:
    raise SystemExit(f'calls no row belongs to: {sorted(calls - used)}')

# what the four checkers read, from their reports (../words/*.md): rows checked, and rows that hold as agreed
CHECKED = {'notes': [16, 5], 'series': [22, 10], 'what': [27, 10], 'from': [23, 8]}
checked = sum(v[0] for v in CHECKED.values())
same = sum(v[1] for v in CHECKED.values())

data = {'read': '2026-12-13', 'groups': words.GROUPS, 'calls': words.CALLS, 'rows': out, 'verdicts': VERDICTS, 'kinds': KINDS,
        'checked': checked, 'same': same, 'by_verdict': dict(collections.Counter(r['verdict'] for r in out)), 'by_kind': dict(collections.Counter(r['kind'] for r in out)),
        'read_back': sum(1 for r in out if r['read_back'])}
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

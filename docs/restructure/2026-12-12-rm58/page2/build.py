#!/usr/bin/env python3
"""Builds the page for my eye on how an episode gets its type (RM58, the classification pass).

Usage:  python3 -I build.py <input dir>
        then: python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

<input dir> holds entries.jsonl (the typing rulings as exported by classify/scripts/export.ts) and series.jsonl
(a read-only pull). Everything else is read from ../classify/: table.json (classify/scripts/table.py), proof2.jsonl
(recheck.py: the table run on the facts as two blind checkers read them, under both readings of when a source scene
counts), cases.jsonl (merge.py), behind.json (behind.py), the edges worker's kinds and the field worker's rows.
It writes index.html: template.html with scripts/logic.js and the data put in. Nothing here writes to the database.
Every episode on the page is a ruling of mine as written; the facts of its parts are the workers' reading of the
ruling's reason, mapped to the proposed words by table.py, and a checker's own reading where one read the group (128 of
295); the words and the table are the session's proposal.
"""
import collections
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
C = HERE.parent / 'classify'
D = pathlib.Path(sys.argv[1])


def lines(path):
    return [json.loads(line) for line in open(path) if line.strip()]


table = json.load(open(C / 'table.json'))
proof = lines(C / 'proof2.jsonl')
cases = {g['g']: g for g in lines(C / 'cases.jsonl')}
behind = json.load(open(C / 'behind.json'))
entries = {e['case']: e for e in lines(D / 'entries.jsonl')}
titles = {s['id']: s['title'] for s in lines(D / 'series.jsonl')}
OWN = {'outlaw-star'}

VERDICT = [
    ('agrees', 'The table agrees'),
    ('differs', 'The table differs'),
    ('the reason names', 'One part named'),
    ('cannot say: fact', 'A fact unsaid'),
    ('confirmation', 'Confirmation only'),
    ('cannot say: no_rule', 'No row covers it'),
]


def verdict_key(v):
    for key, _ in VERDICT:
        if v.startswith(key):
            return key
    raise SystemExit('a verdict the page has no word for: ' + v)


groups = []
tally = {rule: collections.OrderedDict((k, {'words': w, 'groups': 0, 'episodes': 0}) for k, w in VERDICT) for rule in ('scene', 'story')}
by_day = {rule: {'before': [0, 0], 'after': [0, 0]} for rule in ('scene', 'story')}   # agrees, differs: rulings before and from 2026-09-04, the day of T28's sliver clause
for p in proof:
    g = cases[p['g']]
    e = entries[p['case']]
    k = verdict_key(p['verdict'])
    k2 = verdict_key(p['story_rule']['verdict'])
    for rule, key in (('scene', k), ('story', k2)):
        tally[rule][key]['groups'] += 1
        tally[rule][key]['episodes'] += len(p['episodes'])
        if key in ('agrees', 'differs'):
            by_day[rule]['before' if p['ruled_on'] < '2026-09-04' else 'after'][0 if key == 'agrees' else 1] += len(p['episodes'])
    quotes = [q.get('quote') or '' for q in g['parts']]
    if p.get('checked'):
        parts = [{'what': a['what'], 'from': a['from'], 'here': a['here'], 'role': a['role'], 'story': a['story'], 'how': a['how'],
                  'quote': (a.get('quote') or '')[:260]} for a in p['parts']]
    else:
        parts = [{'what': a['what'], 'from': a['from'], 'here': a['here'], 'role': a['role'], 'story': a['story'], 'how': a['how'],
                  'quote': (quotes[i] if i < len(quotes) and quotes[i] != 'not_said' else '')[:260]} for i, a in enumerate(p['parts'])]
    groups.append({
        'g': p['g'], 'series': p['series'], 'title': titles.get(p['series'], p['series']), 'eps': p['episodes'], 'ruled': p['ruled'],
        'on': p['ruled_on'], 'k': k, 'k2': k2, 'checked': bool(p.get('checked')), 'adopted': p['adopted'], 'own': p['series'] in OWN, 'parts': parts,
        'reason': e['reason'][:520], 'cut': len(e['reason']) in (813, 823), 'decided': (g.get('decided_by') or '')[:240],
        'fits': g['fits'], 'unseen': (g.get('unseen') or '')[:240],
    })

# the words my rulings use today, counted over the groups in force (a group once per term), and the fact each belongs to
TERMS = [
    ('sliver', r'sliver', 'role', 'A moment; or adapted elsewhere'),
    ('fragment, cameo, graft, tease, tag', r'fragment|cameo|graft|tease|\btag\b|coda', 'role', 'A moment'),
    ('significant', r'significant', 'role', 'Carries the episode; or a whole scene adapted here'),
    ('substantial, a real share', r'substantial|a real share', 'role', 'Carries the episode'),
    ('spine, core, story-carrying, premise', r'spine|\bcore\b|story-carrying|a-story|premise', 'role', 'Carries the episode'),
    ('scene, act, segment', r'\bscene|\bact\b|segment', 'role', 'A whole scene'),
    ('frame, framing, bookend', r'\bfram|bookend', 'role', 'No word of its own yet'),
    ('weightless, counts for nothing', r'weightless|counts for nothing|no weight', 'here', 'Adapted elsewhere; or earlier episodes'),
    ('sole, only adaptation, first-time, nowhere else', r'\bsole\b|only adaptation|first-time|no other ep|nowhere else', 'here', 'Adapted here'),
    ('duplicate, already animated, adapted properly later', r'duplicat|already animated|adapted properly later|re-?stag', 'here', 'Adapted elsewhere'),
    ('load-bearing, major plot point, arc close', r'load-bearing|major plot point|arc close|central reveal', 'story', 'The story turns on it'),
    ('echo, parallel, slot', r'\becho|parallel|\bslot\b', 'how', 'Loosely followed'),
    ('recap, clip show, montage', r'recap|clip.show|montage', 'from', 'Earlier episodes'),
    ('minutes, timestamps, halves, thirds', r'\d\s?min|\d:\d\d|\bhalf\b|third|\d\s?%', 'length', 'A number kept as evidence, never a label'),
    ('pages of a chapter', r'\bpp?\.?\s?\d|\bpages?\b', 'length', 'Measures the chapter, not the episode'),
]
terms = []
for words, pattern, fact, becomes in TERMS:
    rx = re.compile(pattern, re.I)
    n = 0
    for p in proof:
        g = cases[p['g']]
        text = ' '.join(str(q.get(k) or '') for q in g['parts'] for k in ('measure_words', 'quote')) + ' ' + str(g.get('decided_by') or '')
        if rx.search(text):
            n += 1
    terms.append({'words': words, 'fact': fact, 'becomes': becomes, 'groups': n})

lanes = []
SETTLES = {'default_only': 'Research, or a list\'s label read', 'sources_split': 'My ruling, after research', 'fact_missing': 'Research',
           'rules_collide': 'A rule', 'no_rule': 'A rule', 'word_missing': 'A new word', 'stored_fault': 'A script', 'other': 'My ruling'}
NAMES = {'default_only': 'A default nothing classified', 'sources_split': 'Two lists disagree, no ruling', 'fact_missing': 'A fact nobody recorded',
         'rules_collide': 'Two rules give two types', 'no_rule': 'No rule covers it', 'word_missing': 'No word can say it',
         'stored_fault': 'The row breaks a rule', 'other': 'Two notes disagree'}
for r in lines(C / 'edges' / 'kinds.jsonl'):
    lanes.append({'kind': NAMES[r['kind']], 'episodes': r['episodes'], 'series': r['series'], 'settles': SETTLES[r['kind']],
                  'largest': [{'what': x['what'][:150], 'episodes': x['episodes']} for x in r['largest_groups'][:2]]})
lanes.sort(key=lambda r: -r['episodes'])

field = [{'who': r['who'], 'apart': r['keeps_apart'], 'how': r['how'][:200]} for r in lines(C / 'field' / 'two_questions.jsonl')]

SHAPES = [
    ['Weight ruled apart from size', 'A share of 2m30s ruled a sliver; one closing scene ruled significant', 'Two facts: its role in the episode, and whether it is adapted here. A length stays a number', 'answered'],
    ['The author\'s own material, in no published work', 'akame-ga-kill 23 and 24, kenichi 51, the Sword Art Online film', 'A word of its own: the author, unpublished', 'answered'],
    ['The source\'s events with another outcome', 'the-promised-neverland 23', 'A word of its own: outcome changed. The table reads it as mixed', 'my call'],
    ['A thread of the source followed, no scene adapted', 'chrono-crusade 14 and 17', 'A word of its own: loosely followed. It never counts', 'answered'],
    ['A hand named and refused', 'black-butler 37, kinnikuman 120 to 137', 'Taken in, and named and refused, are two words, each a ruling of mine', 'answered'],
    ['Two facts deciding together', 'The only adaptation and a turning point: fist-of-the-north-star 57', 'The table reads both: a moment counts only when both hold', 'answered'],
    ['A recap, and a retelling with new scenes', 'naruto-shippuden 388, detective-conan 1000', 'Two words: old footage, and retold newly animated', 'my call'],
    ['A parallel telling', 'dragon-ball-super', 'A word of its own: the author\'s outline. Which telling stays with the correspondence rows', 'partly'],
    ['A studio original: the anime is its own source', 'outlaw-star; 70 stored mixed rows on such series', 'A fact of the series. What mixed means there is open', 'my call'],
    ['An original episode that bridges the source\'s story', 'chrono-crusade 5, 7, 11 and 12, ruled mixed', 'No word yet. A candidate fact: what an original episode does for the story around it', 'open'],
    ['A wrapper around other material', 'Frame, framing, bookend', 'No word of its own yet: read as a moment', 'open'],
    ['First shown here, or shown only here', 'zatch-bell 139, dragon-ball-super 91', 'Not told apart yet: adapted here covers both', 'open'],
]

# what two blind checkers found hard to apply, in their words made short (classify/check-1/findings.md, check-2/findings.md)
HARD = [
    ['A whole scene, a moment', 'My notes say beat, sliver and fragment for things that read as scenes. Sliver is a weight in the ruling, not a size on screen'],
    ['The story turns on it', '"Weight: significant" and "sole adaptation" weigh a part in the episode, and were read as the story turning'],
    ['Outcome changed', 'It describes an event of the source. It was put on material made for the anime five times'],
    ['As written', '"In order" says the order was kept, not the staging. No word says only that'],
    ['Adapted here', 'Fits badly on a thread loosely followed. True by definition of material made for the anime'],
    ['The author\'s outline', 'Read three ways: a shared premise, a chapter summary, a plan the manga later changed'],
    ['Beside the story', 'Read once as outside the source'],
    ['Who stands behind it', 'A hand is named and no ruling on it is stated'],
    ['Earlier episodes', 'A recap fills most of an episode and weighs nothing: its role has no word'],
]

data = {
    'read': '2026-12-13', 'words': table['words'], 'S': table['S'], 'O': table['O'], 'rows': table['rows'],
    'groups': groups, 'tally': {rule: list(t.values()) for rule, t in tally.items()}, 'keys': [k for k, _ in VERDICT], 'pins': len({(p['series'], n) for p in proof for n in p['episodes']}),
    'by_day': by_day, 'checked': sum(1 for g in groups if g['checked']), 'hard': HARD,
    'behind': behind['buckets'], 'episodes': behind['episodes'], 'lanes': lanes, 'field': field, 'terms': terms, 'shapes': SHAPES,
}
for rule in ('scene', 'story'):
    total = sum(t['episodes'] for t in data['tally'][rule])
    if total != data['pins']:
        raise SystemExit(f'the tally ({rule}) holds {total} episodes and the pins in force are {data["pins"]}')
text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
if '</' in text:
    text = text.replace('</', '<\\/')
template = (HERE / 'template.html').read_text()
for marker in ('/*DATA*/null', '<!--PAGE-KIT-->', '/*LOGIC*/'):
    if template.count(marker) != 1:
        raise SystemExit(f'template.html: the marker {marker} must stand exactly once')
# the template holds a comment where the page kit's marker goes, so the template itself is no unbuilt page
template = template.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
template = template.replace('/*LOGIC*/', (HERE / 'scripts' / 'logic.js').read_text())
(HERE / 'index.html').write_text(template.replace('/*DATA*/null', text))
print('index.html', len(template) + len(text), 'bytes; data', len(text), '|', len(groups), 'groups,', total, 'episodes |', {rule: {t['words']: t['episodes'] for t in data['tally'][rule]} for rule in data['tally']}, '|', by_day)

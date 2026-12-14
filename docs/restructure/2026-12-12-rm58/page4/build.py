#!/usr/bin/env python3
"""Builds the evaluation page (RM58): every stored label mapped to its place in the settled structure, then my calls.

Usage:  sh ../page3/scripts/pull.sh <data dir>      (read-only pulls of the classifying columns)
        python3 -I build.py <data dir>
        python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

The stored labels, their counts and the structure are read from ../page3/build.py (its lists G and STRUCT), run
here up to its own checks, so this page and the labels page cannot name a label differently. The map below says
where each label lands. The build stops when a stored label has no line in the map, when a line names a question
or a value the structure does not have, and when a label's targets do not add up to the rows that carry it.
It also writes map.jsonl, the same map as data, for the builds that follow. Nothing here writes to the database.
"""
import collections
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
PAGE3 = HERE.parent / 'page3' / 'build.py'
D = pathlib.Path(sys.argv[1])

# the labels page's lists and checks, without its write
source = PAGE3.read_text().split('\nrecs = collections.Counter()')[0]
L = {'__file__': str(PAGE3), '__name__': 'labels'}
exec(compile(source, str(PAGE3), 'exec'), L)
T, groups, structure, SECTIONS = L['T'], L['groups'], L['structure'], L['SECTIONS']
FIELDS = {f['name']: {v[0] for v in f['values']} for b in structure for f in b['fields']}
BLOCK = {f['name']: b['title'] for b in structure for f in b['fields']}

behind = json.loads((HERE.parent / 'classify' / 'behind.json').read_text())
default_only = next(b['episodes'] for b in behind['buckets'] if 'default_only' in b['what'])

series = {s['id']: s for s in T['series']}
episodes = {(e['series_id'], e['number']): e for e in T['episodes']}


def notes(kind, type_=None):
    n = 0
    for a in T['annotations']:
        if a['kind'] != kind:
            continue
        e = episodes.get((a['series_id'], a['episode']))
        if type_ is None or (e and e['type'] == type_) or (type_ == 'other' and (not e or e['type'] not in ('canon', 'filler'))):
            n += 1
    return n


def count(table, **want):
    return sum(1 for r in T[table] if all(r[k] == v for k, v in want.items()))


anime_first = {s['id'] for s in T['series'] if s['source_type'] == 'original'}
none_right = sum(1 for s in T['series'] if s['manga_status'] == 'none' and s['id'] in anime_first)
none_wrong = sum(1 for s in T['series'] if s['manga_status'] == 'none' and s['id'] not in anime_first)
publishing_wrong = sum(1 for s in T['series'] if s['manga_status'] == 'publishing' and s['id'] in anime_first)
joined = sum(1 for w in T['works'] if w['relation'] and '/' in w['relation'])

# The map. (list id on the labels page, the stored word as that page names it) -> targets.
# A target: [question, value, rows (None = every row of the label), who places the rows, a few words on how].
# Who places: 'rule' a script places every row; 'look' each row is read by someone; 'fix' a repair, dry run first.
# A question that is not one of the 28: 'Retired', 'Left empty', "AniList's own words" (the structure leaves them).
R, LOOK, FIX = 'rule', 'look', 'fix'
M = {
    ('type', 'canon'): [['Type', 'Canon', len(T['episodes']) and count('episodes', type='canon') - default_only, R, 'A list or a ruling classified it'],
                        ['Type', 'Not classified yet', default_only, R, 'The row sits at the default: no list and no ruling classified it']],
    ('type', 'mixed'): [['Type', 'Mixed', None, R, '']],
    ('type', 'filler'): [['Type', 'Filler', None, R, '']],
    ('kind', 'tv'): [['Format', 'TV', None, R, 'TV short and ONA come later, from AniList\'s format']],
    ('kind', 'ova'): [['Format', 'OVA', None, R, '']],
    ('kind', 'special'): [['Format', 'Special', None, R, '']],
    ('kind', 'movie'): [['Format', 'Movie', None, R, '']],
    ('kind', 'recap'): [['Format', 'Recap', None, R, '']],
    ('kind', 'nothing set'): [['Format', 'Not known yet', None, R, '']],

    ('elsewhere', 'side_source'): [['From', 'Another work', None, LOOK, 'The work\'s name and medium are in the note\'s words, not stored apart']],
    ('elsewhere', 'chain_source'): [['From', 'Same story, other series', None, R, '']],
    ('elsewhere', 'side_story'): [['Story weight', 'Side story', None, R, 'Moves from a note to its own answer']],
    ('elsewhere', 'graft'): [['Treated', 'Moved scene', None, R, '']],
    ('elsewhere', 'recap'): [['From', 'Recap of earlier episodes', None, R, 'Each is also read once: is the whole episode a recap']],
    ('treated', 'rearranged'): [['Treated', 'Out of order', None, R, '']],
    ('treated', 'abridged'): [['Treated', 'Shortened', None, R, '']],
    ('treated', 'partial'): [['Treated', 'Part of the chapter', None, R, '']],
    ('treated', 'divergence'): [['Treated', 'Minor changes or Different events', None, LOOK, f'{notes("divergence", "canon")} on a canon episode, {notes("divergence", "filler")} on a filler one, {notes("divergence", "other")} on a mixed one. The type alone cannot say which']],
    ('treated', 'loose_parallel'): [['Treated', 'Loosely follows', None, R, '']],
    ('behind', 'adopted'): [['Accepted as canon', 'Accepted, by the author', count('annotations', kind='adopted', basis='author'), R, 'Who took it in is stored beside the note today'],
                            ['Accepted as canon', 'Accepted, by the studio', count('annotations', kind='adopted', basis='studio'), R, ''],
                            ['Accepted as canon', 'Accepted, by the fans', count('annotations', kind='adopted', basis='community'), R, '']],
    ('behind', 'retconned'): [['Accepted as canon', 'Rejected later', None, R, '']],
    ('basis', 'author'): [['Accepted as canon', 'Accepted, by the author', None, R, 'The same rows as adopted: one value where there are two today']],
    ('basis', 'studio'): [['Accepted as canon', 'Accepted, by the studio', None, R, 'The same row as adopted: one value where there are two today']],
    ('basis', 'community'): [['Accepted as canon', 'Accepted, by the fans', None, R, 'The same rows as adopted: one value where there are two today']],
    ('basis', 'nothing set'): [['Left empty', '', None, R, 'The note is not an acceptance']],
    ('unsure', 'unverified'): [['Look again', 'Look again', None, R, 'With its reason kept']],
    ('ruled', 'sliver'): [['How much is canon', 'A moment', None, LOOK, 'With Affects the type: No. Read from the pass\'s file of my rulings']],
    ('ruled', 'significant'): [['Affects the type', 'Yes', None, LOOK, 'Worked out, once Adapted and Story weight are recorded']],
    ('ruled', 'substantial'): [['How much is canon', 'About half', None, LOOK, 'About half or Most, ruling by ruling']],
    ('ruled', 'load-bearing'): [['Story weight', 'Turning point', None, LOOK, '']],
    ('ruled', 'sole adaptation'): [['Adapted', 'Only here', None, LOOK, '']],
    ('ruled', 'weightless'): [['Adapted', 'Also elsewhere', None, LOOK, 'Or From: Recap of earlier episodes, ruling by ruling']],

    ('continue', 'open'): [['Continue point', 'Mid-chapter', None, R, '']],
    ('continue', 'walk'): [['Continue point', 'Next chapter', None, R, '']],
    ('continue', 'hole'): [['Continue point', 'Skipped chapter', None, R, '']],
    ('continue', 'post_series'): [['Continue point', 'After the finale', None, R, '']],
    ('continue', 'parity'): [['Retired', '', None, FIX, 'Its healer is written; the dry run comes to me first']],
    ('continue', 'nothing set'): [['Left empty', '', None, R, 'No continue point on that position']],

    ('source_type', 'manga'): [['Source type', 'Manga', None, R, '']],
    ('source_type', 'light_novel'): [['Source type', 'Light novel', None, R, '']],
    ('source_type', 'original'): [['Source type', 'Anime', None, R, '']],
    ('source_type', 'visual_novel'): [['Source type', 'Visual novel', None, R, '']],
    ('source_type', 'video_game'): [['Source type', 'Video game', None, R, '']],
    ('source_type', 'manhwa'): [['Source type', 'Manhwa', None, R, '']],
    ('source_type', 'webtoon'): [['Source type', 'Webtoon', None, R, '']],
    ('relation', 'adaptation'): [['Relation to its source', 'Adaptation', None, R, '']],
    ('relation', 'parallel'): [['Relation to its source', 'Parallel telling', None, R, '']],
    ('relation', 'nothing set'): [['Relation to its source', 'Anime-first', None, R, 'The same series as source type Anime']],
    ('mapping', 'chapter'): [['Chapters', 'Mapped', None, R, '']],
    ('mapping', 'loose'): [['Chapters', 'Unmapped', None, R, '']],
    ('source_status', 'finished'): [['Source status', 'Finished', None, R, '']],
    ('source_status', 'publishing'): [['Source status', 'Publishing', count('series', manga_status='publishing') - publishing_wrong, R, ''],
                                      ['Source status', 'None', publishing_wrong, FIX, 'An anime-first series whose source says publishing']],
    ('source_status', 'none'): [['Source status', 'None', none_right, R, 'Anime-first: no separate source'],
                                ['Source status', 'Finished or Publishing or Hiatus', none_wrong, FIX, 'A series with a source: read from the source']],
    ('source_status', 'hiatus'): [['Source status', 'Hiatus', None, R, 'On no series today']],
    ('status', 'finished'): [['The anime\'s run', 'Finished', None, R, '']],
    ('status', 'airing'): [['The anime\'s run', 'Airing', None, R, '']],
    ('status', 'upcoming'): [['The anime\'s run', 'Upcoming', None, R, '']],
    ('visibility', 'public'): [['Shown', 'Public', None, R, '']],
    ('visibility', 'staged'): [['Shown', 'Staged', None, R, '']],
    ('permanence', 'nothing set'): [['Locked', 'Open', None, R, 'No series is locked yet']],
    ('component', 'season'): [['Format', 'TV', None, R, 'A season is a TV run']],
    ('component', 'ova'): [['Format', 'OVA', None, R, '']],
    ('component', 'movie'): [['Format', 'Movie', None, R, '']],
    ('component', 'special'): [['Format', 'Special', None, R, '']],
    ('series_relation', 'sequel'): [['Series relation', 'Sequel', None, R, '']],
    ('series_relation', 'prequel'): [['Series relation', 'Prequel', None, R, '']],
    ('series_relation', 'alternative'): [['Series relation', 'Alternative', None, R, '']],
    ('series_relation', 'parent'): [['Series relation', 'Parent', None, R, '']],
    ('series_relation', 'spin_off'): [['Series relation', 'Spin-off', None, R, '']],
    ('series_relation', 'side_story'): [['Series relation', 'Side story', None, R, '']],
    ('series_relation', 'remake'): [['Series relation', 'Remake', None, R, '']],
    ('arc', 'shared'): [['A parallel telling: an arc', 'Both', None, R, '']],
    ('arc', 'anime_only'): [['A parallel telling: an arc', 'Anime alone', None, R, '']],
    ('arc', 'manga_only'): [['A parallel telling: an arc', 'Manga alone', None, R, '']],
    ('arc', 'side_source'): [['A parallel telling: an arc', 'From a film', None, R, '']],
    ('alignment', 'divergent'): [['A parallel telling: an episode', 'Told differently', None, R, '']],
    ('alignment', 'anime_only'): [['A parallel telling: an episode', 'No manga version', None, R, '']],
    ('alignment', 'aligned'): [['A parallel telling: an episode', 'Same', None, R, '']],
    ('alignment', 'manga_only'): [['Retired', '', None, R, 'On no row; the arc\'s "Manga alone" says it']],

    ('work_kind', 'movie'): [['Format', 'Movie', None, R, '']],
    ('work_kind', 'special'): [['Format', 'Special', None, R, '']],
    ('work_kind', 'ova'): [['Format', 'OVA', None, R, '']],
    ('work_kind', 'recap'): [['Format', 'Recap', None, R, '']],
    ('work_kind', 'nothing set'): [['Format', 'Not known yet', None, R, '']],
    ('work_standing', 'filler'): [['Type', 'Filler', None, R, '"Standing" becomes Type']],
    ('work_standing', 'canon'): [['Type', 'Canon', None, R, '']],
    ('work_standing', 'mixed'): [['Type', 'Mixed', None, R, '']],
    ('work_standing', 'nothing set'): [['Type', 'Not classified yet', None, R, 'With its reason stored as a value of its own']],
    ('work_relation', 'several joined'): [['AniList\'s own words', '', None, R, 'Split on the slash into a list']],
    ('work_relation', 'nothing set'): [['Left empty', '', None, R, '']],

    ('anchor_source', 'manual'): [['Certainty', 'Researched or Ruled', None, R, 'Ruled where one of my rulings maps holds the position. Not counted yet']],
    ('anchor_source', 'afg'): [['Source', 'Anime Filler Guide', None, R, 'Certainty: Derived']],
    ('anchor_source', 'afg-continua'): [['Source', 'Anime Filler Guide', None, R, 'One name on screen, two stored: each table is re-derived on its own']],
    ('anchor_source', 'mu'): [['Source', 'MangaUpdates', None, R, 'Certainty: Derived']],
    ('anchor_source', 'wiki'): [['Source', 'Wikipedia', None, R, 'Certainty: Derived']],
    ('minted', 'afl'): [['Source', 'Anime Filler List', None, R, '']],
    ('minted', 'stitch'): [['Source', 'Anime Filler List', None, R, 'Two sources on one row: Anime Filler List for the type, AniList for the seasons its one page was joined from']],
    ('minted', 'wiki'): [['Source', 'Wikipedia', None, R, '']],
    ('minted', 'anilist'): [['Source', 'AniList', None, R, '']],
    ('minted', 'manual'): [['Certainty', 'Ruled', None, R, 'A list of mine: no source to name']],
    ('minted', 'afg'): [['Source', 'Anime Filler Guide', None, R, '']],
    ('origin', 'research'): [['Certainty', 'Researched', None, R, '']],
    ('origin', 'ruling'): [['Certainty', 'Ruled', None, R, '']],
    ('continue_source', 'healer'): [['Certainty', 'Derived', None, R, '']],
    ('continue_source', 'manual'): [['Certainty', 'Researched or Ruled', None, R, 'As on the chapter position. Not counted yet']],
    ('continue_source', 'nothing set'): [['Left empty', '', None, R, '']],
    ('work_origin', 'halo'): [['Source', 'AniList', None, R, '']],
    ('work_origin', 'wiki'): [['Source', 'Wikipedia', None, R, '']],
    ('boundary', 'wikipedia'): [['Source', 'Wikipedia', None, R, '']],
    ('boundary', 'research'): [['Certainty', 'Researched', None, R, '']],
}
for w in ('SIDE_STORY', 'SEQUEL', 'OTHER', 'ALTERNATIVE', 'SUMMARY', 'SPIN_OFF', 'PREQUEL', 'CHARACTER', 'PARENT'):
    M[('work_relation', w)] = [['AniList\'s own words', '', None, R, 'Kept as AniList gives it']]
OUTSIDE = ('Retired', 'Left empty', 'AniList\'s own words')

rows, seen = [], set()
tally = collections.Counter()
fills = collections.defaultdict(lambda: collections.Counter())
for g in groups:
    for l in g['labels']:
        key = (g['id'], l['word'])
        if key not in M:
            raise SystemExit(f'the map has no line for {key}')
        seen.add(key)
        targets = []
        for question, value, n, who, how in M[key]:
            if question not in OUTSIDE:
                if question not in FIELDS:
                    raise SystemExit(f'{key}: the structure has no question {question!r}')
                for one in value.split(' or '):
                    if one not in FIELDS[question]:
                        raise SystemExit(f'{key}: {question} has no value {one!r}')
            targets.append({'question': question, 'value': value, 'n': l['n'] if n is None else n, 'who': who, 'how': how, 'block': BLOCK.get(question, '')})
        total = sum(t['n'] for t in targets)
        if total != l['n']:
            raise SystemExit(f'{key}: {l["n"]} rows carry it and its targets add up to {total}')
        first = targets[0]
        same = first['value'].lower().replace(' ', '_').replace('-', '_') == l['word'].lower().replace('-', '_')
        change = ('retired' if first['question'] == 'Retired' else 'kept' if first['question'] in OUTSIDE else 'split' if len({(t['question'], t['value']) for t in targets}) > 1 or ' or ' in first['value']
                  else 'same' if same and g['title'] in (first['question'],) else 'moved' if same else 'renamed')
        who = 'look' if any(t['who'] == LOOK for t in targets) else 'fix' if any(t['who'] == FIX for t in targets) else 'rule'
        if g['stored']:
            tally[change] += 1
            tally['who:' + who] += 1
            for t in targets:
                if t['question'] not in OUTSIDE and t['n'] and 'one value where there are two' not in t['how']:
                    fills[t['question']][t['value']] += t['n']
                    if t['question'] == 'Source':
                        fills['Certainty']['Derived'] += t['n']    # a value read from a source by a script
        rows.append({'list': g['id'], 'word': l['word'], 'code': l['code'], 'stored': g['stored'], 'n': l['n'], 'targets': targets, 'change': change, 'who': who})
if set(M) - seen:
    raise SystemExit(f'the map has lines for labels the labels page does not hold: {sorted(set(M) - seen)}')

# the 28 questions, and what fills each today
questions = []
for b in structure:
    for f in b['fields']:
        questions.append({'block': b['title'], 'name': f['name'], 'answers': f['answers'], 'many': f['many'], 'said': f['said'],
                          'values': [[v[0], fills[f['name']].get(v[0], 0)] for v in f['values']], 'worked': 'Worked out' in f['many'],
                          'unsplit': [[k, v] for k, v in fills[f['name']].items() if ' or ' in k]})
for q in questions:
    waiting = {one for k, _ in q['unsplit'] for one in k.split(' or ')}
    waiting |= {'Watch order'} if q['name'] == 'Order' else set()    # a number every related work carries today, not a label
    q['values'] = [[name, rows_, name in waiting] for name, rows_ in q['values']]    # a value an unsplit label will fill is not new
new_values = sum(1 for q in questions if not q['worked'] for v in q['values'] if v[1] == 0 and not v[2])
new_questions = [q['name'] for q in questions if not q['worked'] and all(v[1] == 0 and not v[2] for v in q['values'])]

# what a script cannot place
div = {t: notes('divergence', t) for t in ('canon', 'filler', 'other')}
looks = [
    ['divergence', sum(div.values()), 'notes', 'Minor changes or Different events', f'{div["canon"]} on a canon episode, {div["filler"]} on a filler one, {div["other"]} on a mixed one', 'By my call 13: read each note, or split by the type'],
    ['manual, on a chapter position', count('anchors', source='manual'), 'positions', 'Researched or Ruled', 'Ruled where one of my rulings maps holds the position', 'A script; its count comes with the dry run'],
    ['manual, on a continue point', count('anchors', continue_source='manual'), 'continue points', 'Researched or Ruled', 'Ruled where the curated list holds it', 'A script; its count comes with the dry run'],
    ['none, on a series with a source', none_wrong, 'series', 'Finished, Publishing or Hiatus', 'Light novels, visual novels and games mostly: the name said manga', 'A healer reads the source; dry run first'],
    ['side_source', count('annotations', kind='side_source'), 'notes', 'The other work\'s name and medium', 'In the note\'s words today', 'Read each note'],
    ['recap, as a note', count('annotations', kind='recap'), 'notes', 'A recap part, or Format: Recap', 'Is the whole episode a recap', 'Read each episode once'],
    ['Not ruled, on a related work', count('works', standing=None), 'works', 'Why it is not classified', 'Four reasons, told apart today by a note\'s first words', 'A script on the note\'s words'],
    ['My rulings\' own words', len(L['cases']), 'ruling groups', 'How much, Adapted, Story weight', 'Sliver, significant, substantial, load-bearing', 'The pass\'s file already reads them into facts; checked again'],
]

# found while mapping
orphan_notes = [a for a in T['annotations'] if (a['series_id'], a['episode']) not in episodes]
orphan_pos = [a for a in T['anchors'] if (a['series_id'], a['episode']) not in episodes]
no_kind = sum(1 for a in T['anchors'] if a['continue_source'] and not a['continue_kind'])
on_filler = [a for a in T['anchors'] if (e := episodes.get((a['series_id'], a['episode']))) and e['type'] == 'filler']
faults = [
    ['Notes on an episode that has no row yet', len(orphan_notes), f'{len({a["series_id"] for a in orphan_notes})} series: ' + ', '.join(f'{s} {n}' for s, n in collections.Counter(a['series_id'] for a in orphan_notes).most_common(3)) + '. Not a new fault: the census already lists these, and the note waits for a source to supply the row'],
    ['Chapter positions on an episode that has no row yet', len(orphan_pos), f'{len({a["series_id"] for a in orphan_pos})} series: ' + ', '.join(f'{s} {n}' for s, n in collections.Counter(a['series_id'] for a in orphan_pos).most_common(3)) + '. Not a new fault: the census already lists these, mostly airing series a list has not caught up with'],
    ['Chapter positions on a filler episode', len(on_filler), ', '.join(sorted({f'{a["series_id"]} {a["episode"]}' for a in on_filler})) + '. The census listed the second and missed the first, on a series it skipped. It reads every series since 2026-12-13'],
    ['A continue point\'s source with no continue point', no_kind, 'Set by a script or by hand, and nothing to set'],
    ['An anime-first series whose source says publishing', publishing_wrong, ', '.join(s['id'] for s in T['series'] if s['manga_status'] == 'publishing' and s['id'] in anime_first)],
    ['The retired continue word parity', count('anchors', continue_kind='parity'), 'Its healer waits on a dry run'],
]
faults = [f for f in faults if f[1]]
# read in supabase/migrations (the rule in force for each column) and scripts/ingest/lib, 2026-12-13
allowed = [['Source types the database allows, on no series', 5, 'manhua, doujinshi, web_novel, novel, other. Not on the labels page, which counted rows: call 14'],
           ['Other words the database allows, on no row', 3, '"source" on a continue point, "ruling" on a related work\'s origin, "locked" on a series']]
for what, n, detail in allowed:
    faults.append([what, n, detail])

# my calls, in the settled words. The stored state of each example is read here, never typed.


def stored(sid, *nums):
    out = []
    for n in nums:
        e = episodes.get((sid, n))
        out.append(f'{n} {e["type"] if e else "no row"}')
    return sid + ' ' + ', '.join(out)


af_types = collections.Counter(e['type'] for e in T['episodes'] if e['series_id'] in anime_first)
af_mixed = collections.Counter(e['series_id'] for e in T['episodes'] if e['type'] == 'mixed' and e['series_id'] in anime_first)
recap_types = L['recap']['by_type']
default_groups = next(b for b in [json.loads(x) for x in open(HERE.parent / 'classify' / 'edges' / 'kinds.jsonl')] if b['kind'] == 'default_only')
CANNOT = ('needed fact unsaid', 'fact_missing', 'word_missing', 'sources_split', 'rules_collide')
cannot = sum(b['episodes'] for b in behind['buckets'] if any(w in b['what'] for w in CANNOT))
if sum(1 for b in behind['buckets'] if any(w in b['what'] for w in CANNOT)) != len(CANNOT):
    raise SystemExit('behind.json: a bucket call 7 names is missing or named twice')

# the ruled groups the rule does not reproduce, as the checked proof holds them (call 9)
proof = [json.loads(x) for x in open(HERE.parent / 'classify' / 'proof2.jsonl') if x.strip()]
differs = [{'series': p['series'], 'episodes': p['episodes'], 'ruled': p['ruled'], 'on': p['ruled_on'], 'rule': p['verdict'].split('table ')[1].split(',')[0], 'why': p['why']}
           for p in proof if p['verdict'].startswith('differs')]
differ_eps = sum(len(d['episodes']) for d in differs)
differ_old = sum(len(d['episodes']) for d in differs if d['on'] < '2026-09-04')
rulings_in_force = behind['pins_in_force']

# A call: its number (kept from the first page), the question, where it stands (open, answered, reopened), my words on
# it, the situation in plain lines, the options (a rule, then example episodes with the labels each would carry),
# why the pick, what changes in the data. A label is [question, value] in the structure's own words, checked below;
# [question, value, 'new'] is one the labels page does not have yet.
frames = L['ruled'](r'\bfram|bookend')
A, B, C = 'Option A', 'Option B', 'Option C'
calls = [
    {'n': 1, 'state': 'answered', 'answer': "For number one, yeah, that makes sense. So I guess, okay, yeah, we're gonna have to reassess all our data based on that, and I think those labels are the ones that will help.", 'settled': ['The five stand: From, Adapted, Treated, Story weight, and Affects the type worked out from them', 'All the data is read again against them'], 'picked': 'Option A', 'labels': [],  'ask': 'Each part of an episode answers five questions. Are these the five?',
     'said': '1 and 10 need more clarification on what is meant',
     'situation': ['An episode is one part or several', 'A part is a stretch that comes from one place: 18 minutes the studio added, then 4 minutes from chapter 52',
                   'Every part answers the same questions, and the episode\'s Type is worked out from the answers',
                   'The five: From, Adapted, Treated, Story weight, and Affects the type, which is worked out from the others'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'Yes: these five, as the labels page has them', 'cases': [
             ['Part 1, 18 minutes', [['From', 'Added by the studio'], ['Story weight', 'Side story']]],
             ['Part 2, 4 minutes', [['From', 'The source'], ['Adapted', 'Only here'], ['Treated', 'As written'], ['Story weight', 'Main story'], ['Affects the type', 'Yes']]],
             ['So the episode is', [['Type', 'Mixed'], ['How much is canon', 'A scene']]]]},
         {'name': B, 'rule': 'A word changed or a question added: I say which', 'cases': []}],
     'why': 'I called the labels page "a great shape now". This only asks me to confirm that covers the five',
     'changes': 'Nothing stored. It fixes the words the builds use'},
    {'n': 2, 'state': 'answered', 'answer': "For number two, you're recommended makes sense. And if there is a gag or cameo scene or like one brief canon thing that doesn't move the story at all, even if we label it as filler, we still have a way to note that ... it'd be cool to give users the ability in the UI to only show filler, but then within that they can maybe toggle on notes or see any extra info", 'settled': ['Mixed only when the scene is adapted only here and the story moves in it', 'A Filler episode with one source scene keeps the scene on record: How much is canon, and the part with its chapter and its Story weight', 'So a later screen can show "filler with a canon scene" from what is stored. No extra label is needed', "Research records the scene's Story weight from here on. The old rulings that do not say it are read again"], 'picked': 'Option A', 'labels': [['Type', 'Filler'], ['How much is canon', 'A scene'], ['From', 'The source'], ['Story weight', 'Side story']],  'ask': 'An episode the studio added, with one scene from the source: Filler or Mixed?',
     'said': 'like a source scene inside an episode the studio added so youre saying other than the source scene its all filler right? and asking when is it ocnsidered strong enough for mixed?',
     'situation': ['Yes: everything in the episode is added by the studio, except one scene that adapts a source chapter',
                   'The question is when that one scene is enough to make the episode Mixed'],
     'terms': [['Adapted: Only here', 'No other episode adapts this scene. A label on the labels page, under "Each part of an episode". New: no row carries it yet'],
               ['Adapted: Also elsewhere', 'Another episode adapts the same scene, so this one is a repeat or a preview'],
               ['The story moves in it', 'The scene\'s Story weight is Main story or Turning point, and not Side story']],
     'options': [
         {'name': A, 'pick': True, 'rule': 'Mixed only when the scene is adapted only here, and the story moves in it', 'cases': [
             ['The scene is only here, and the story moves in it', [['Type', 'Mixed'], ['How much is canon', 'A scene'], ['Adapted', 'Only here'], ['Story weight', 'Main story']]],
             ['The scene is only here, and nothing moves: a gag, a cameo', [['Type', 'Filler'], ['How much is canon', 'A scene'], ['Adapted', 'Only here'], ['Story weight', 'Side story']]],
             ['Another episode adapts the scene too', [['Type', 'Filler'], ['How much is canon', 'A scene'], ['Adapted', 'Also elsewhere']]]]},
         {'name': B, 'rule': 'Mixed whenever the scene is adapted only here, whatever happens in it', 'cases': [
             ['The scene is only here: story or gag alike', [['Type', 'Mixed'], ['How much is canon', 'A scene'], ['Adapted', 'Only here']]],
             ['Another episode adapts the scene too', [['Type', 'Filler'], ['How much is canon', 'A scene'], ['Adapted', 'Also elsewhere']]]]}],
     'why': f'Run against my {rulings_in_force} rulings, A contradicts 15 and B contradicts 24. A costs research one more fact a scene: its Story weight',
     'changes': 'No stored Type by itself. It sets how a Type is worked out from here on, and which of my rulings come up in call 9'},
    {'n': 3, 'state': 'answered', 'ask': 'Are Type and Story weight two answers, stored apart?',
     'said': '3 yes your recommend',
     'settled': ['Type says where the story comes from', 'Story weight says what it is to the story', 'Whether a screen shows Story weight is a later design call'],
     'labels': [['Type', 'Filler'], ['Story weight', 'Main story']], 'changes': 'Nothing stored changes by this'},
    {'n': 4, 'state': 'answered', 'answer': "when there's nothing new, we keep the type as a recap, and we can show it, and that way the UI user can decide if they want to toggle on recaps or toggle them off ... So yeah, do not classify that as a filler unless it actually has filler in it. And yeah, for your note where there's canon with recap in it, the recap would be the noted part.", 'settled': ['What is new decides the Type', 'A recap never makes an episode Mixed, and is never Filler unless the studio added something new', 'Canon with a recap stretch is Canon, the recap noted as a part'], 'picked': 'Option A', 'labels': [['Format', 'Recap'], ['From', 'Recap of earlier episodes']],  'ask': 'A recap: what decides its Type?',
     'said': 'if its a recap with nothing new (meaning no filler no mixed no canon) then it stays as type recap? if it has canon is it canon+recap ? or is it mixed? I think mixed does not work cause we use that for filler can canon',
     'situation': ['Yes, two labels: Format says it is a recap, Type says what is new in it',
                   'The recap itself never counts toward the Type',
                   'Mixed keeps its one meaning: part from the source, part added by the studio. A recap never makes an episode Mixed',
                   'Format is Recap when most of the episode is recap. A regular episode with a recap stretch stays TV, with the stretch noted as a part'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'What is new decides the Type', 'cases': [
             ['A recap with new scenes from the source: "Recap / Canon", always shown', [['Format', 'Recap'], ['Type', 'Canon']]],
             ['A recap with new scenes added by the studio: "Recap / Filler"', [['Format', 'Recap'], ['Type', 'Filler']]],
             ['A recap with new scenes of both kinds: "Recap / Mixed"', [['Format', 'Recap'], ['Type', 'Mixed']]],
             ['A recap with nothing new: call 15', [['Format', 'Recap']]],
             ['A regular episode, half recap, half new source: fist-of-the-north-star 57', [['Format', 'TV'], ['Type', 'Canon'], ['From', 'Recap of earlier episodes']]]]},
         {'name': B, 'rule': 'The recap counts as non-source material, as stored today', 'cases': [
             ['fist-of-the-north-star 57, as I ruled it', [['Format', 'TV'], ['Type', 'Mixed']]]]}],
     'why': 'One rule, and it matches how I described it on the labels page: canon inside a recap cannot be toggled off',
     'changes': f'{stored("fist-of-the-north-star", 57)} becomes Canon, its recap noted. detective-conan 128, 1000 and 1001 go to research for what is new in each. Each shown to me before it writes'},
    {'n': 5, 'state': 'answered', 'answer': 'For number 5, I agree with your recommended.', 'settled': ['Mixed when the changed outcome is a Turning point', 'Otherwise Canon, with Different events noted', 'Minor changes stay Canon'], 'picked': 'Option A', 'labels': [['Treated', 'Different events'], ['Story weight', 'Turning point']],  'ask': 'An episode adapts the source, but something happens differently: Canon or Mixed?',
     'said': 'can you better break down what is meant here and help me work through how we decide the logic of this',
     'situation': ['The episode adapts source chapters, so its material is from the source',
                   'But an outcome differs from the source: someone lives who dies, a fight ends another way',
                   'Small differences in staging or detail are not this call: they are Minor changes, and the episode is Canon',
                   'This call is Different events: what happens is not what the source has'],
     'steps': ['Is the event in the source at all? No: it is a part added by the studio, and calls 2 and 6 decide',
               'The same events, with small differences? Treated: Minor changes. Canon',
               'The same event, with another outcome? Treated: Different events. Then one more question',
               'Does the story after it depend on that outcome? Yes: it is a Turning point. Mixed',
               'No: Canon, with Different events noted'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'Mixed when the changed outcome is a Turning point. Otherwise Canon, noted', 'cases': [
             ['the-promised-neverland 23: chapters 172 to 178 beat for beat, but Isabella lives and Emma keeps her memories', [['Type', 'Mixed'], ['Treated', 'Different events'], ['Story weight', 'Turning point']]],
             ['A changed outcome the story never returns to', [['Type', 'Canon'], ['Treated', 'Different events'], ['Story weight', 'Main story']]],
             ['The same events, staged differently', [['Type', 'Canon'], ['Treated', 'Minor changes']]]]},
         {'name': B, 'rule': 'Always Canon, with Different events noted: Type only says where the material comes from', 'cases': [
             ['the-promised-neverland 23', [['Type', 'Canon'], ['Treated', 'Different events']]]]},
         {'name': C, 'rule': 'Always Mixed, however small the changed outcome', 'cases': [
             ['A changed outcome the story never returns to', [['Type', 'Mixed'], ['Treated', 'Different events']]]]}],
     'why': 'Type tells a reader whether the episode is the source\'s story. When a turning point is changed, a reader who goes on to the manga meets a different story, and Canon alone would not be true',
     'changes': f'{stored("the-promised-neverland", 23)} stays as I ruled it. {stored("soul-eater", 36)} is read again in call 9\'s sitting. New research records Treated and Story weight on a changed outcome'},
    {'n': 6, 'state': 'answered', 'ask': 'An episode added by the studio that bridges the main story: Filler or Mixed?',
     'said': 'if its all filler but starts to bridge the main story wihtout canon we still classify it as filler but also have a main story weight? i think that makes sense to me',
     'settled': ['Yes: nothing in it is from the source, and it still carries the main story forward', 'Filler, with Story weight: Main story', 'If it held a source scene, call 2 would decide'],
     'labels': [['Type', 'Filler'], ['From', 'Added by the studio'], ['Story weight', 'Main story']],
     'changes': f'{stored("chrono-crusade", 5, 7, 11, 12)}: the four go to Filler. Shown to me before it writes'},
    {'n': 7, 'state': 'answered', 'ask': 'When the recorded facts cannot work out a Type, what does a visitor see?',
     'said': 'okay so youre saying if there is a stored type we keep it with the label it has then on the backend the look again tag means we will investigate it at some point? i think that works',
     'settled': ['Yes: the stored Type stays, and a visitor sees it as today', 'Look again is ours: a queue the census counts and research works through',
                 'Whether a visitor ever sees a mark for it is a later design call',
                 f'{cannot:,} episodes are in that queue today: a needed fact is unsaid, a word is missing, two sources split or two rules collide'],
     'labels': [['Look again', 'Look again']],
     'changes': f'Nothing a visitor sees. Apart from this: the {default_only:,} episodes that say canon only by default become Not classified yet, as on the labels page, and that dry run comes to me first'},
    {'n': 8, 'state': 'answered', 'answer': "For number 8, the recommended, I think that's right ... it's kind of like a community decided thing ... definitely in our classification, like, that is something I would 100% we would rule as filler, just because I've watched the series and you can tell it does not fit at all ... So this is definitely a case where 8, 9, and 10 would be filler.", 'settled': ['On an anime-first series, Type is read against the story its creators tell', 'A Filler there says who placed it outside the story: the creator, the studio, the fans', 'A creator calling episodes side-story-like, with the fans reading them as filler, is enough for Filler: my ruling decides such a case', 'Paranoia Agent 8, 9 and 10 are Filler, ruled 2026-12-13: placed outside the main line by the creator in his own notes, called filler by the fans and by me. Kept for the day the series is added', 'Episode 5 is not one of them: main-story material runs through it', 'Why this matters, in my words: "that\'s why we have an edge here, because we go the extra mile to really verify the accuracy of info"'], 'picked': 'Option A', 'labels': [['Type', 'Filler'], ['Story weight', 'Side story'], ['Placed outside the story', 'By the creator', 'new']],  'ask': 'An anime-first series: what do Filler and Mixed mean there?',
     'said': 'i think there is a consideration where it can be mixed -- satoshi kon\'s shonen bat ... 3 episodes before the last few episodes are most definitely filler ... so just to say an anime first series can potentially be mixed or filler although its likely rare and uncommon',
     'situation': ['The page recommended retiring Mixed on anime-first series. My note reverses that',
                   'On an anime-first series the anime is the source, so "from the source" cannot be the test',
                   'The test there is the story its creators set out to tell: an episode is in it, outside it, or part of each',
                   'Outside it needs someone who says so. I asked for a way to say who: "like filler author decided"'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'Type is read against the creators\' own story, and a Filler there says who placed it outside', 'cases': [
             ['Part of the story its creators tell', [['Type', 'Canon']]],
             ['Stand-alone, the main story does not need it, and the creator says so', [['Type', 'Filler'], ['Story weight', 'Side story'], ['Placed outside the story', 'By the creator', 'new']]],
             ['The same, said only by fans or critics', [['Type', 'Filler'], ['Story weight', 'Side story'], ['Placed outside the story', 'By the fans', 'new'], ['Confidence', 'Medium']]],
             ['Part of each: rare', [['Type', 'Mixed']]]]},
         {'name': B, 'rule': 'The same test, with no new label: the cited source and Confidence carry who says so', 'cases': [
             ['Stand-alone, and the creator says so', [['Type', 'Filler'], ['Story weight', 'Side story'], ['Confidence', 'High']]]]},
         {'name': C, 'rule': 'Mixed and Filler retired on anime-first series: what the page said before my note', 'cases': []}],
     'why': 'It mirrors "Accepted as canon", which already says by the author, the studio or the fans. Who says it is what separates a creator\'s word from a feeling',
     'changes': f'The {af_types["mixed"]} mixed and {af_types["filler"]} filler episodes on the {len(anime_first)} anime-first series are each read under the rule, with who says so recorded. Paranoia Agent is not in the catalog: its three episodes are researched above as the rule\'s test case, and adding the series is a discovery sitting of its own'},
    {'n': 9, 'state': 'answered', 'answer': "For number 9, you're recommended, like all the rulings that I made ... will need to be evaluated just because they are made with much more inferior logic and data shape. So we'll need to evaluate if, under the new shape and the new labeling, if the rule even makes sense. And if we can't determine that, with some of the logics we've defined, then let's make sure that we kind of rule on them and try to work through them. So that fits with A.", 'settled': ['One sitting for the episodes below, each shown before and after', 'Wider than these: every ruling of mine is read against the new shape and labels', 'A ruling the logic cannot decide comes back to me to rule', 'The count stays a census class, run again whenever a rule changes'], 'picked': 'Option A', 'labels': [],  'ask': 'My rulings the new rule does not reproduce: what happens to them?',
     'said': 'can you better explain this one i think i agree but want to understand better',
     'situation': [f'The classification pass ran the new rule over my {rulings_in_force} rulings in force',
                   'Most come out the way I ruled',
                   f'{differ_eps} episodes in {len(differs)} groups do not: I ruled one Type, the rule works out another. They are listed below',
                   f'{differ_old} of the {differ_eps} I ruled before 2026-09-04, on older logic',
                   'With Option A of call 2 the count is 15, since some of these turn on that call',
                   'In my answer on call 13 I said every ruling has to be read against the new logic. That reads as yes to Option A here, and wider than these'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'One sitting on a page. For each episode: my ruling and its reason, what the rule gives, the labels either way. I pick one of three, episode by episode', 'cases': [
             ['Follow the rule: the stored Type changes', []], ['Keep mine, as a named exception with its reason', []], ['The rule is wrong: it is fixed, and everything is run again', []]]},
         {'name': B, 'rule': 'Left as ruled, each marked as an exception. Nothing changes, and the catalog keeps rulings made on two logics', 'cases': []}],
     'why': 'And a standing check with it: whenever a rule changes, this list is counted again by the census, so a ruling and a rule can never drift apart unseen',
     'changes': f'Up to {differ_eps} episodes, each on my word. Then the wider read of every ruling, with the builds',
     'list': differs},
    {'n': 10, 'state': 'answered', 'answer': "maybe if you think your recommendation is best, I'm okay with whatever you decide is the best strategy here ... If it's something that shows up a lot, then, it might be something worth considering.", 'settled': ['No word of its own for a frame: the bookend is a part like any other', f'It shows up in {frames} of my {len(L["cases"])} ruled groups today', 'The census counts it, and a word is put to me again if it grows'], 'picked': 'Option A', 'labels': [['From', 'Added by the studio']],  'ask': 'Three words the first page left open. Does "a frame" need a word?',
     'said': '1 and 10 need more clarification on what is meant',
     'situation': ['The first page listed three words it had not settled',
                   '"First here against only here": settled on the labels page as Adapted, Only here or Also elsewhere',
                   '"What an original episode does for the story": settled as Story weight. Call 6 is its example',
                   '"A frame" is the one left: new bookend scenes wrapped around other material. Two characters sit down and remember, then old clips play'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'No word of its own: the bookend is a part like any other', 'cases': [
             ['The bookend scenes', [['From', 'Added by the studio'], ['Story weight', 'Side story']]],
             ['The clips between them', [['From', 'Recap of earlier episodes']]],
             ['So the episode is a recap whose only new part is a moment', [['Format', 'Recap'], ['How much is canon', 'A moment']]]]},
         {'name': B, 'rule': 'A value of its own, "Frame", under Treated', 'cases': []}],
     'why': 'A frame is always a small part that comes from somewhere. From and Story weight already say what it is',
     'changes': 'Nothing stored'},
    {'n': 11, 'state': 'answered', 'ask': '"Between episodes" as the name for a 12.5 or an unnumbered entry in the list?',
     'said': '11 yes agree w recommended', 'settled': ['The name is "Between episodes"'], 'labels': [['Place in the series', 'Between episodes']], 'changes': 'A word only'},
    {'n': 12, 'state': 'answered', 'ask': 'TV short, ONA, Hiatus, Cancelled, Confidence and Re-edit: now, or with the builds?',
     'said': '12 yes we need to update all these or whatever you recommend',
     'settled': ['All six join their lists with the builds', 'ONA and TV short reach rows by a script from AniList, a dry run first', 'Re-edit by my ruling, series by series', 'Confidence on research from here on'],
     'labels': [['Format', 'TV short'], ['Format', 'ONA'], ['The anime\'s run', 'Hiatus'], ['The anime\'s run', 'Cancelled'], ['Confidence', 'High'], ['Series relation', 'Re-edit']],
     'changes': 'No row until its dry run'},
    {'n': 13, 'state': 'answered', 'ask': f'The {sum(div.values())} divergence notes: split by a rule, or read one by one?',
     'said': '13 yes your recommended is good and in general yes as we apply all our new labels and ids to all our data for our shapes we will have to evaluate any rulings as they were all made with a more immature logic and when i was not able to be as consistent so if we have the data and notes that can still be useful, but need to make sure the rulings match up with our new logics and shape for the data',
     'settled': ['Each note is read: a script on its words first, workers on the rest, a checker after', 'Until a note is read it stays as it is today, with Look again',
                 'And wider, in my words: every ruling is read against the new logic as the labels are applied. That is call 9'],
     'labels': [['Treated', 'Minor changes'], ['Treated', 'Different events']],
     'changes': f'{div["canon"]} notes on a canon episode, {div["filler"]} on a filler one, {div["other"]} on a mixed one'},
    {'n': 14, 'state': 'answered', 'ask': 'Five source types the database allows and no series carries: on the list, or off?',
     'said': '14 yes i think initially i was trying to avoid complicating the data shape but its cause i didnt have a good straegy for labeling so i think now its okay to include the source types we have and make sure theyre respresented if we have the data and figure out best strategy here',
     'settled': ['Manhua, Doujinshi, Web novel and Novel join Source type', 'Other is retired, on my word: "Yeah, so for now we retire other, right?"', 'A source kind the list does not have is flagged by the census for a ruling, and a new kind is added by that route: "so that like our database can flag it"',
                 'The strategy: a kind is on the list once its handling is written, and a series gets it only from a source or a ruling'],
     'labels': [['Source type', 'Manhua', 'new'], ['Source type', 'Doujinshi', 'new'], ['Source type', 'Web novel', 'new'], ['Source type', 'Novel', 'new']],
     'changes': 'No row. The list of allowed words only'},
    {'n': 15, 'state': 'answered', 'answer': "when there's nothing new, we keep the type as a recap ... do not classify that as a filler unless it actually has filler in it.", 'settled': ['A recap with nothing new has no Type: it shows as "Recap" alone, and a toggle can show or hide recaps', 'Type may be empty only when the Format is Recap'], 'picked': 'Option A', 'labels': [['Format', 'Recap'], ['Type', 'No type', 'new']],  'ask': 'A recap with nothing new in it: what is stored as its Type?',
     'said': 'if its a recap with nothing new (meaning no filler no mixed no canon) then it stays as type recap?',
     'situation': ['New, from my question on call 4', 'Recap is the Format. The Type says what is new, and here nothing is',
                   f'Today such a recap is stored filler: the {L["recap"]["kind"]} recap episode and the {L["recap"]["works"]} recap works'],
     'options': [
         {'name': A, 'pick': True, 'rule': 'No Type at all: it shows as "Recap" alone, and a toggle can hide it', 'cases': [
             ['Old footage only', [['Format', 'Recap'], ['Type', 'No type', 'new']]]]},
         {'name': B, 'rule': 'Filler, as stored today', 'cases': [
             ['Old footage only', [['Format', 'Recap'], ['Type', 'Filler']]]]}],
     'why': 'Filler would say the studio added a story, and there is no new story. An empty Type is the true answer, allowed only when the Format is Recap',
     'changes': f'{L["recap"]["kind"] + L["recap"]["works"]} rows from filler to no Type, a dry run first. The app\'s filler counts and filters learn the empty case'},
]
NEW_OK = {('Placed outside the story', 'By the creator'), ('Placed outside the story', 'By the fans'), ('Type', 'No type'),
          ('Source type', 'Manhua'), ('Source type', 'Doujinshi'), ('Source type', 'Web novel'), ('Source type', 'Novel')}
for c in calls:
    if c['state'] not in ('open', 'answered', 'reopened'):
        raise SystemExit(f'call {c["n"]}: a state the page has no word for')
    named = list(c.get('labels', [])) + [l for o in c.get('options', []) for _, ls in o['cases'] for l in ls]
    for l in named:
        if len(l) == 3:
            if (l[0], l[1]) not in NEW_OK:
                raise SystemExit(f'call {c["n"]}: {l[:2]} is marked new and is not on the list of new words')
        elif l[0] not in FIELDS or (l[1] not in FIELDS[l[0]] and l[0] != 'Affects the type'):
            raise SystemExit(f'call {c["n"]}: the structure has no {l[0]!r}: {l[1]!r}')
    if c.get('picked') and c['picked'] not in [o['name'] for o in c['options']]:
        raise SystemExit(f'call {c["n"]}: the picked option is not one of its options')
    if c['state'] != 'answered' and sum(1 for o in c['options'] if o.get('pick')) != 1:
        raise SystemExit(f'call {c["n"]}: one option is the pick')
call_tally = collections.Counter(c['state'] for c in calls)
settled = []

# where the old words are read, from the two inventories (their rows checked by the session)
inv = HERE / 'sites.json'
sites = json.loads(inv.read_text()) if inv.exists() else None

# a research note under a call, when its file is there: {call, title, lines: [...], sources: [[name, address]...]}
note = HERE / 'research.json'
research = json.loads(note.read_text()) if note.exists() else []

listed = [{'id': g['id'], 'section': g['section'], 'title': g['title'], 'answers': g['answers'], 'stored': g['stored']} for g in groups]
data = {'read': L['data']['read'] if 'data' in L else '2026-12-13', 'sections': SECTIONS, 'lists': listed, 'rows': rows, 'tally': dict(tally),
        'stored_labels': sum(1 for r in rows if r['stored']), 'ruling_words': sum(1 for r in rows if not r['stored']),
        'questions': questions, 'new_values': new_values, 'new_questions': new_questions, 'blocks': [b['title'] for b in structure],
        'looks': looks, 'faults': faults, 'calls': calls, 'call_tally': dict(call_tally), 'research': research, 'sites': sites,
        'totals': {'episodes': len(T['episodes']), 'series': len(T['series']), 'works': len(T['works']), 'notes': len(T['annotations']), 'positions': len(T['anchors'])}}
data['read'] = '2026-12-13'
# the 28 questions as data, with the values the calls added since the labels page, for the builds that follow
AGREED_SINCE = [
    ['Type', 'No type', 'A recap with nothing new: the Type is empty, allowed only when the Format is Recap', 'call 15'],
    ['Source type', 'Manhua', 'A Chinese comic', 'call 14'], ['Source type', 'Doujinshi', 'A self-published comic', 'call 14'],
    ['Source type', 'Web novel', 'A novel published online', 'call 14'], ['Source type', 'Novel', 'A novel', 'call 14'],
]
NEW_QUESTIONS = [{'block': 'Material that is not in the source', 'name': 'Placed outside the story', 'many': 'When it applies, on an anime-first series',
                  'answers': 'Who placed a Filler episode outside the story its creators tell?', 'said': 'New, from call 8. Nothing stored today',
                  'values': [['By the creator', 'The creator says it stands outside the main line. Paranoia Agent 8 to 10'], ['By the studio', 'The studio says so'], ['By the fans', 'Read as filler by viewers and critics, with nothing from the makers']]}]
out = []
for b in structure:
    for f in b['fields']:
        out.append({'block': b['title'], 'name': f['name'], 'many': f['many'], 'answers': f['answers'], 'said': f['said'], 'today': f['today'],
                    'values': [[v[0], v[1], 'labels page'] for v in f['values']] + [[v, m, c] for q, v, m, c in AGREED_SINCE if q == f['name']]})
for q in NEW_QUESTIONS:
    out.append({**q, 'today': [], 'values': [[v[0], v[1], 'call 8'] for v in q['values']]})
(HERE / 'structure.json').write_text(json.dumps({'settled': '2026-12-13', 'retired_since': [['Source type', 'other', 'call 14: a source kind the list lacks is flagged for a ruling']], 'questions': out}, indent=1, ensure_ascii=False) + '\n')
with open(HERE / 'map.jsonl', 'w') as f:
    for r in rows:
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
if '</' in text:
    text = text.replace('</', '<\\/')
template = (HERE / 'template.html').read_text()
for marker in ('/*DATA*/null', '<!--PAGE-KIT-->'):
    if template.count(marker) != 1:
        raise SystemExit(f'template.html: the marker {marker} must stand exactly once')
template = template.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(template.replace('/*DATA*/null', text))
print('index.html', len(template) + len(text), 'bytes |', len(rows), 'labels |', dict(tally), '| questions', len(questions), 'new values', new_values, 'new questions', new_questions)
print('looks', [(l[0], l[1]) for l in looks])
print('faults', [(f[0], f[1], f[2]) for f in faults])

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
    ['Notes on an episode that has no row', len(orphan_notes), f'{len({a["series_id"] for a in orphan_notes})} series: ' + ', '.join(f'{s} {n}' for s, n in collections.Counter(a['series_id'] for a in orphan_notes).most_common(3))],
    ['Chapter positions on an episode that has no row', len(orphan_pos), f'{len({a["series_id"] for a in orphan_pos})} series: ' + ', '.join(f'{s} {n}' for s, n in collections.Counter(a['series_id'] for a in orphan_pos).most_common(3))],
    ['Chapter positions on a filler episode', len(on_filler), ', '.join(sorted({f'{a["series_id"]} {a["episode"]}' for a in on_filler}))],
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
calls = [
    {'n': 2, 'ask': 'A source scene inside an episode the studio mostly added: when does it make the episode Mixed?',
     'today': ['Nothing stored: my rulings say sliver or significant', 'Read against my 902 rulings in force by the classification pass'],
     'pick': 'Only when it is adapted only here and the story moves in it', 'why': 'Closest to how I ruled: 725 agree, 15 differ. Research records one more fact, Story weight',
     'other': 'Whenever it is adapted only here: no new fact, 737 agree, 24 differ', 'moves': 'How Affects the type is worked out. No stored type changes by this alone'},
    {'n': 3, 'ask': 'Are Type and Story weight two answers, stored apart?',
     'today': ['One label does both jobs: filler means "not from the source" and "does not matter"', f'Story weight today: one note, side_story, on {count("annotations", kind="side_story")} episodes'],
     'pick': 'Yes, as the labels page has it', 'why': 'Type says where the story comes from. Story weight says what it is to the story',
     'other': 'One label, as the two filler lists do', 'moves': 'Nothing stored changes. Whether a screen shows Story weight is a later design call'},
    {'n': 4, 'ask': 'Does a recap count for nothing, so that what is new decides the Type?',
     'today': [f'{L["recap"]["note"]} episodes carry a recap note: ' + ', '.join(f'{c} {t}' for t, c in sorted(recap_types.items(), key=lambda x: -x[1])), stored('fist-of-the-north-star', 57), stored('detective-conan', 128, 1000, 1001),
               'The recap in these four is in my rulings: none carries a stored recap note'],
     'pick': 'Yes: one rule', 'why': 'A recap part never affects the Type. The parts that are new decide it',
     'other': 'A recap keeps the episode Mixed or Filler by itself', 'moves': 'fist-of-the-north-star 57 becomes Canon with its recap noted. detective-conan 128, 1000 and 1001 go to research for what is new'},
    {'n': 5, 'ask': 'Source material with Different events: Canon or Mixed?',
     'today': [stored('the-promised-neverland', 23), stored('soul-eater', 36), 'The two rulings go opposite ways'],
     'pick': 'Mixed when the changed event is a Turning point. Otherwise Canon, with Different events noted', 'why': 'One rule for both, and the reader is told either way',
     'other': 'Always Canon, noted. Or always Mixed', 'moves': 'Each of the two is read again under the rule and shown to me before and after'},
    {'n': 6, 'ask': 'An episode added by the studio that bridges the main story: Filler or Mixed?',
     'today': [stored('chrono-crusade', 5, 7, 11, 12), 'Ruled mixed, with nothing from the source in them'],
     'pick': 'Filler, with Story weight: Main story', 'why': 'Type says where it comes from. Story weight says the story needs it',
     'other': 'Mixed, as ruled', 'moves': '4 episodes from Mixed to Filler, shown to me first'},
    {'n': 7, 'ask': 'When the recorded facts cannot work out a Type, what does a visitor see?',
     'today': [f'{cannot:,} episodes where a needed fact is unsaid, a word is missing, two sources split or two rules collide',
               f'{default_only:,} more say canon only by default: {default_groups["largest_groups"][0]["episodes"]:,} on rows made from Wikipedia or AniList that no list classified, {default_groups["largest_groups"][1]["episodes"]} on staged series'],
     'pick': 'The stored Type stays, with Look again. Never a dash where a list has a label', 'why': 'A list\'s label is still the best reading until the fact is recorded',
     'other': 'A dash until it is settled', 'moves': f'Nothing for the first group. The {default_only:,} at the default become Not classified yet, as the labels page has it: a dry run first, since it changes what a visitor sees'},
    {'n': 8, 'ask': 'Can an episode of an anime-first series be Mixed?',
     'today': [f'{af_types["mixed"]} mixed episodes on {len(af_mixed)} anime-first series: ' + ', '.join(f'{s} {n}' for s, n in af_mixed.most_common(3)), f'All {len(anime_first)} anime-first series together hold {af_types["filler"]} filler episodes and {af_types["canon"]:,} canon'],
     'pick': 'No: Mixed is retired there, and the rows go to research', 'why': 'With no separate source, nothing is "added by the studio". Recap and Side story say what those episodes are',
     'other': 'Keep Mixed there, with its own meaning', 'moves': f'{af_types["mixed"]} episodes to research. The {af_types["filler"]} filler ones on anime-first series are read in the same sitting'},
    {'n': 9, 'ask': 'My rulings the rule does not reproduce: looked at again?',
     'today': ['24 episodes in 17 groups, 22 of them ruled before 2026-09-04: counted under the other way of call 2', 'Under the recommended way of call 2: 15 episodes'],
     'pick': 'One sitting, each shown before and after', 'why': 'And the count kept as a census class, run again whenever a rule changes',
     'other': 'Left as ruled, each marked as an exception', 'moves': 'Up to 24 episodes, each on my word'},
    {'n': 11, 'ask': '"Between episodes" as the name for a 12.5 or an unnumbered entry in the list?',
     'today': ['Nothing stored says it', 'The value is on the labels page under Place in the series'],
     'pick': 'Keep "Between episodes"', 'why': 'It says where the entry sits, whatever its number looks like',
     'other': 'A name of mine', 'moves': 'A word only'},
    {'n': 12, 'ask': 'TV short, ONA, Hiatus, Cancelled, Confidence and Re-edit: now, or with the builds?',
     'today': ['No row carries any of them', 'AniList gives ONA for 153 and TV short for 14 of the works we hold'],
     'pick': 'With the builds: the words join the lists, and rows get them as a source gives them', 'why': 'ONA and TV short by a script from AniList, a dry run first. Re-edit by my ruling, series by series',
     'other': 'Later, as a pass of their own', 'moves': 'No row until its dry run'},
    {'n': 13, 'ask': f'The {sum(div.values())} divergence notes: split by a rule, or read one by one?',
     'today': [f'{div["canon"]} on a canon episode, {div["filler"]} on a filler one, {div["other"]} on a mixed one', 'One word for a small change and for different events'],
     'pick': 'Read: a script on each note\'s words first, workers on the rest, a checker after', 'why': 'A rule from the Type would call soul-eater 36 Minor changes. An honest gap beats a guess',
     'other': 'By the Type: canon is Minor changes, filler is Different events', 'moves': 'Until a note is read it stays as it is today, with Look again'},
    {'n': 14, 'ask': 'Five source types the database allows and no series carries: on the list, or off?',
     'today': ['Manhua, Doujinshi, Web novel, Novel and Other are allowed, each with its own handling written', f'No series carries one. The labels page listed the {len(FIELDS["Source type"])} that have rows'],
     'pick': 'Manhua, Doujinshi, Web novel and Novel join Source type. Other is retired', 'why': 'The four are real kinds the catalog will meet. "Other" names nothing: Not known yet is the honest gap',
     'other': 'Only the seven with rows, and a new kind is added the day a series needs it', 'moves': 'No row. The list of allowed words only'},
]
settled = [
    [1, 'The five facts and their words', 'On the labels page as From, Adapted, Affects the type, Treated and Story weight, with A moment and A scene as sizes. Mine to confirm'],
    [10, 'Words still open', 'Only here and Also elsewhere are on the labels page. What an added episode does for the story is Story weight. "A frame" has no word: recommended none, since a frame is a part like any other. Mine to confirm'],
]

# where the old words are read, from the two inventories (their rows checked by the session)
inv = HERE / 'sites.json'
sites = json.loads(inv.read_text()) if inv.exists() else None

listed = [{'id': g['id'], 'section': g['section'], 'title': g['title'], 'answers': g['answers'], 'stored': g['stored']} for g in groups]
data = {'read': L['data']['read'] if 'data' in L else '2026-12-13', 'sections': SECTIONS, 'lists': listed, 'rows': rows, 'tally': dict(tally),
        'stored_labels': sum(1 for r in rows if r['stored']), 'ruling_words': sum(1 for r in rows if not r['stored']),
        'questions': questions, 'new_values': new_values, 'new_questions': new_questions, 'blocks': [b['title'] for b in structure],
        'looks': looks, 'faults': faults, 'calls': calls, 'settled': settled, 'sites': sites,
        'totals': {'episodes': len(T['episodes']), 'series': len(T['series']), 'works': len(T['works']), 'notes': len(T['annotations']), 'positions': len(T['anchors'])}}
data['read'] = '2026-12-13'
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

#!/usr/bin/env python3
"""Builds the page that lists every label we use to classify an episode, a series and a related work (RM58).

Usage:  sh scripts/pull.sh <data dir>          (read-only pulls of the classifying columns)
        python3 -I build.py <data dir>
        python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

Every count is counted here from the pulled rows; a label whose count is not found in the data stops the build,
and so does a stored value the page has no line for. The words a label "says", the other names and the lists of
what is missing or could go are the session's, for my eye. The counts of the words my rulings use are read from
../classify/cases.jsonl (the groups in force). Nothing here writes to the database.
"""
import collections
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).resolve().parent
D = pathlib.Path(sys.argv[1])


def lines(path):
    return [json.loads(line) for line in open(path) if line.strip()]


T = {name: lines(D / f'{name}.jsonl') for name in ('episodes', 'annotations', 'anchors', 'series', 'components', 'works', 'relations', 'correspondence', 'arcs', 'boundaries')}
COUNT = {}


def tally(table, column):
    key = (table, column)
    if key not in COUNT:
        COUNT[key] = collections.Counter('' if r[column] is None else str(r[column]) for r in T[table])
    return COUNT[key]


cases = [g for g in lines(HERE.parent / 'classify' / 'cases.jsonl') if g['live']]


def ruled(pattern):
    rx = re.compile(pattern, re.I)
    n = 0
    for g in cases:
        text = ' '.join(str(q.get(k) or '') for q in g['parts'] for k in ('measure_words', 'quote')) + ' ' + str(g.get('decided_by') or '')
        n += bool(rx.search(text))
    return n


# A group: id, section, title, one line on what it answers, how many a thing carries and where it is stored,
# (table, column) or None, labels [stored word, what it says, other names], missing, remove or merge.
# A stored word '' is "nothing set". Every value found in the column must have a line.
G = [
    ['type', 'episode', 'Type', 'Where an episode\'s story comes from', 'One an episode', ('episodes', 'type'), [
        ['canon', 'Adapts the series\' source', ['source', 'manga canon']],
        ['mixed', 'Part source, part made for the anime', ['part canon', 'canon + anime-only']],
        ['filler', 'Made for the anime, not in the source', ['anime-only', 'studio-made']],
    ], [
        'Not classified yet: 1,904 episodes say canon only because nothing ever looked',
        'Anime-only material that counts as canon: today a note (adopted), on 122 episodes, never shown',
    ], ['Nothing. One older word, anime-only-canon, was retired on 2026-08-26']],
    ['kind', 'episode', 'Kind', 'What kind of release an episode is', 'One an episode. Stored as "format"', ('episodes', 'format'), [
        ['tv', 'A regular TV episode', ['episode']],
        ['ova', 'Released on video, not broadcast', []],
        ['special', 'A special outside the regular run', []],
        ['movie', 'A film numbered into the run', ['film']],
        ['recap', 'The whole episode is a recap', []],
        ['', 'Not set: nothing says what it is', ['not known yet']],
    ], [
        'Recap used as a kind: 29 episodes carry a recap note and 1 has the kind',
        'A recap\'s own type inside the kind: recap only, canon, mixed or filler',
        'The group\'s own name: "kind" reads plainer than "format"',
    ], ['The same four words (ova, special, movie, recap) are stored in three places: here, parts of a series, related works. One list']],

    ['elsewhere', 'made', 'Material from somewhere else', 'A note that part of the episode comes from another place', 'Any number an episode', ('annotations', 'kind'), [
        ['side_source', 'Adapts another work: a novel, a game, a film', ['another work']],
        ['chain_source', 'Adapts another series of the same story', ['same story, other series']],
        ['side_story', 'A side story or one-shot outside the main line', ['side story', 'one-shot']],
        ['graft', 'A scene moved in from another chapter', ['moved-in scene', 'borrowed scene']],
        ['recap', 'A stretch that re-shows or retells earlier episodes', ['recap segment']],
    ], [
        'Whether a canon scene is shown here and nowhere else, or is a repeat',
        'Material the source\'s author made that is in no published work',
    ], ['recap is both a kind and a note: one home, the kind, with the note kept for a segment inside a regular episode']],
    ['treated', 'made', 'How the source is treated', 'A note on how an episode handles the chapters it adapts', 'Any number an episode', ('annotations', 'kind'), [
        ['rearranged', 'Source told out of its order', ['out of order']],
        ['abridged', 'Source shortened', ['shortened']],
        ['partial', 'Only part of its chapters adapted', ['part of the chapter']],
        ['divergence', 'Departs from the source', ['changed', 'departs']],
        ['loose_parallel', 'Follows a source arc loosely, adapts no scene', ['loosely follows']],
    ], [
        'The source\'s events kept with another outcome',
        'Which part of the episode a note is about',
    ], ['divergence means two things: a faithful change on a canon episode (430) and a departure on a filler one (282). Two words']],
    ['behind', 'made', 'Who stands behind it', 'A note that material outside the source counts, or stopped counting', 'Any number an episode', ('annotations', 'kind'), [
        ['adopted', 'Not in the source, ruled canon', ['taken in as canon', 'anime canon']],
        ['retconned', 'Dropped from canon later', ['dropped later']],
    ], ['A hand that is named and does not count: a script credit, a blanket supervision'], []],
    ['basis', 'made', 'Who took it in', 'Whose act makes adopted material count', 'One on each adopted note', ('annotations', 'basis'), [
        ['author', 'The source\'s author wrote it or took it in', []],
        ['studio', 'The studio\'s own ending or act', []],
        ['community', 'Accepted as canon for lack of anything else', []],
        ['', 'No basis: the note is not an adoption', []],
    ], [], []],
    ['unsure', 'made', 'Not sure yet', 'A note that something is known to be there and not sized', 'Any number an episode', ('annotations', 'kind'), [
        ['unverified', 'A chapter is in the episode; how much is not known', ['not sized yet']],
    ], ['One general "look again" mark, with its reason, on any value (ruled in question 12)'], []],
    ['ruled', 'made', 'How much, and does it count', 'Words my rulings use. None is stored anywhere', 'Counted in ruling groups that use the word', None, [
        ['sliver', 'A source piece ruled not to count', ['a glimpse', 'does not count'], r'sliver'],
        ['significant', 'A source piece ruled to count', ['counts'], r'significant'],
        ['substantial', 'Enough of the episode to make it mixed', ['a main part'], r'substantial|a real share'],
        ['load-bearing', 'The story turns on it', ['key event', 'turning point'], r'load-bearing|major plot point|arc close|central reveal'],
        ['sole adaptation', 'Adapted here and nowhere else', ['only here'], r'\bsole\b|only adaptation|first-time|no other ep|nowhere else'],
        ['weightless', 'Counts for nothing: a repeat or a recap', ['a repeat'], r'weightless|counts for nothing|no weight'],
    ], [
        'A stored size, in plain words: a moment, a scene, about half, most, all',
        'Minutes, where a source prints them (Anime Filler Guide does)',
        'A stored yes or no: does this piece count toward the type',
    ], ['These as loose words inside notes: each becomes a stored value']],

    ['continue', 'position', 'Continue point', 'Where to pick up the source after an episode', 'One on an episode\'s chapter position', ('anchors', 'continue_kind'), [
        ['open', 'The episode ends inside a chapter: continue in it', ['mid-chapter']],
        ['walk', 'Continue at the next chapter', ['next chapter']],
        ['hole', 'A chapter this episode skipped', ['skipped chapter']],
        ['post_series', 'After the anime\'s finale', ['after the finale']],
        ['parity', 'A retired word, still on a few rows', []],
        ['', 'No continue point stored', []],
    ], ['Nothing. No screen reads these words yet'], ['parity: retired, its rows waiting on a healer']],

    ['source_type', 'series', 'Source type', 'What a series adapts', 'One a series', ('series', 'source_type'), [
        ['manga', 'A Japanese manga', []],
        ['light_novel', 'A light novel, mapped by volume', []],
        ['original', 'The anime is its own source', ['anime-first', 'no source', 'studio original']],
        ['visual_novel', 'A visual novel: nothing to map chapters to', []],
        ['video_game', 'A video game: nothing to map chapters to', []],
        ['manhwa', 'A Korean comic', []],
        ['webtoon', 'A webcomic', []],
    ], [], ['"Original" means two things: here the anime is the canon; in research notes "anime-original" means filler. Never the word alone']],
    ['relation', 'series', 'How it relates to its source', 'Whether the anime adapts the source or tells the same story beside it', 'One a series', ('series', 'source_relation'), [
        ['adaptation', 'The anime adapts its source', []],
        ['parallel', 'The anime and the manga each tell one outline', ['two tellings']],
        ['', 'No source to relate to', []],
    ], [], []],
    ['mapping', 'series', 'Can chapters be mapped', 'Whether an episode can be tied to chapters at all', 'One a series', ('series', 'mapping_mode'), [
        ['chapter', 'Episodes map to chapters', ['mapped']],
        ['loose', 'Too loose an adaptation to map', ['not mappable']],
    ], [], []],
    ['source_status', 'series', 'The source\'s publication', 'Whether the source is still coming out', 'One a series. Stored as "manga_status"', ('series', 'manga_status'), [
        ['finished', 'The source has ended', []],
        ['publishing', 'The source is still running', ['ongoing']],
        ['none', 'No source publication attached', []],
        ['hiatus', 'On hiatus', []],
    ], [], ['The name says manga and 44 series are light novels: "source status"', 'none is wrong on 57 series that have a source', 'hiatus is on no series']],
    ['status', 'series', 'The anime\'s run', 'Whether the anime is still airing', 'One a series', ('series', 'status'), [
        ['finished', 'The anime has ended', []],
        ['airing', 'New episodes are coming out', []],
        ['upcoming', 'Announced, not aired', []],
    ], [], []],
    ['visibility', 'series', 'Shown or held back', 'Whether a series is in the catalog a visitor sees', 'One a series', ('series', 'visibility'), [
        ['public', 'In the list and the search', []],
        ['staged', 'Held back: its types are only defaults', ['not published yet']],
    ], [], []],
    ['permanence', 'series', 'Locked', 'Whether a finished series is closed to refreshes', 'One a series', ('series', 'permanence'), [
        ['', 'Not locked: no series is yet', []],
    ], ['The lock itself, with its monthly look (ruled, not built)'], []],
    ['component', 'series', 'Parts of a series', 'What each stretch of a series is', 'Any number a series', ('components', 'kind'), [
        ['season', 'A TV season', []],
        ['ova', 'An OVA', []],
        ['movie', 'A film', []],
        ['special', 'A special', []],
    ], ['recap, which the other two lists of these words have'], ['One list for kind, shared with episodes and related works']],
    ['series_relation', 'series', 'Series to series', 'How one series in the catalog relates to another', 'Any number a pair of series', ('relations', 'kind'), [
        ['sequel', 'Continues the other', []],
        ['prequel', 'Comes before the other', []],
        ['alternative', 'Another version of the same story', ['remake or retelling']],
        ['parent', 'The work the other grew from', []],
        ['spin_off', 'A spin-off of the other', []],
        ['side_story', 'A side story of the other', []],
        ['remake', 'A remake of the other', []],
    ], [], ['Each pair is stored both ways, 86 pairs: one direction stored, the mirror worked out (ruled)']],
    ['arc', 'series', 'Arcs of a parallel telling', 'Which telling carries an arc. Dragon Ball Super only', 'Any number a series', ('arcs', 'kind'), [
        ['shared', 'Both the anime and the manga tell it', []],
        ['anime_only', 'Only the anime tells it', ['anime telling only']],
        ['manga_only', 'Only the manga tells it', ['manga telling only']],
        ['side_source', 'It comes from another work', []],
    ], [], ['anime_only here means "only the anime tells it", a third sense of anime-only']],
    ['alignment', 'series', 'An episode against the manga\'s telling', 'How an episode of a parallel telling lines up', 'One on a paired episode', ('correspondence', 'alignment'), [
        ['divergent', 'Tells the same event differently', []],
        ['anime_only', 'No manga counterpart', []],
        ['aligned', 'The same telling', []],
        ['manga_only', 'In the manga, no episode', []],
    ], [], []],

    ['work_kind', 'work', 'Kind', 'What kind of release a related work is', 'One a work', ('works', 'kind'), [
        ['movie', 'A film', []],
        ['special', 'A special', []],
        ['ova', 'An OVA', []],
        ['recap', 'A recap or compilation', ['compilation']],
        ['', 'Not known', []],
    ], [], ['One list for kind, shared with episodes and parts of a series']],
    ['work_standing', 'work', 'Type', 'Where a related work\'s story comes from', 'One a work. Stored as "standing"', ('works', 'standing'), [
        ['filler', 'Made for the anime', []],
        ['canon', 'Adapts the source', []],
        ['mixed', 'Part of each', []],
        ['', 'Not ruled: 459 works', ['not classified yet']],
    ], [
        'Where it sits in watch order, and in story order where that differs',
        'Whether it shows in the episode list or beside it',
        'Whether it counts toward the series\' episodes',
    ], ['"Not ruled" means four different things today, told apart only by a note\'s first words']],
    ['work_relation', 'work', 'Relation', 'How AniList says a work relates to its series', 'One a work. AniList\'s own words', ('works', 'relation'), [
        ['SIDE_STORY', 'A side story', []],
        ['SEQUEL', 'A sequel', []],
        ['OTHER', 'Something else', []],
        ['ALTERNATIVE', 'Another version', []],
        ['SUMMARY', 'A summary or compilation', []],
        ['SPIN_OFF', 'A spin-off', []],
        ['PREQUEL', 'A prequel', []],
        ['CHARACTER', 'Shares a character', []],
        ['PARENT', 'The work it grew from', []],
        ['*', 'Several joined, such as ALTERNATIVE/SEQUEL', []],
        ['', 'Not set', []],
    ], [], ['Joined values such as ALTERNATIVE/SEQUEL: a list, not a string']],

    ['anchor_source', 'record', 'Chapter position, read from', 'Which source a chapter position came from', 'One a position', ('anchors', 'source'), [
        ['manual', 'Research, or a ruling of mine', ['research', 'ruled']],
        ['afg', 'Anime Filler Guide\'s chart', []],
        ['afg-continua', 'Anime Filler Guide\'s continue table', []],
        ['mu', 'MangaUpdates', []],
        ['wiki', 'Wikipedia', []],
    ], [], ['manual holds research and my rulings as one word: two (ruled)']],
    ['minted', 'record', 'Episode row, made by', 'Which source an episode row came from', 'One an episode', ('episodes', 'minted_by'), [
        ['afl', 'Anime Filler List', []],
        ['stitch', 'Joined from two lists', []],
        ['wiki', 'Wikipedia', []],
        ['anilist', 'AniList', []],
        ['manual', 'A ruled list of mine', []],
        ['afg', 'Anime Filler Guide', []],
    ], [], []],
    ['origin', 'record', 'Note, written by', 'Who wrote a note on an episode', 'One a note', ('annotations', 'origin'), [
        ['research', 'A research batch', []],
        ['ruling', 'A ruling of mine', []],
    ], [], []],
    ['continue_source', 'record', 'Continue point, set by', 'What set a continue point', 'One a continue point', ('anchors', 'continue_source'), [
        ['healer', 'Worked out by a script', ['worked out']],
        ['manual', 'Set by hand', []],
        ['', 'No continue point', []],
    ], [], []],
    ['work_origin', 'record', 'Related work, written by', 'What wrote a related work\'s row', 'One a work', ('works', 'origin'), [
        ['halo', 'Read from AniList\'s relations', ['anilist']],
        ['wiki', 'Read from Wikipedia', []],
    ], [], []],
    ['boundary', 'record', 'Volume boundary, read from', 'Where a volume\'s chapter range came from', 'One a volume', ('boundaries', 'source'), [
        ['wikipedia', 'Wikipedia\'s volume list', []],
        ['research', 'Researched', []],
    ], [], ['Wikipedia is "wiki" in one table and "wikipedia" in another; research is "manual" in a third: one list of sources']],
]

SECTIONS = [
    ['episode', 'An episode', 'What an episode is. One label of each an episode'],
    ['made', 'What it is made of', 'Notes on an episode. An episode can carry several'],
    ['position', 'Where the reader is', 'Labels on an episode\'s chapter position'],
    ['series', 'A series', 'What a series is, and how series relate'],
    ['work', 'A related work', 'Films, OVAs and specials that sit beside a series'],
    ['record', 'Where a value came from', 'Records of who wrote what. They sort no episode'],
]

groups = []
shared = collections.defaultdict(set)
for gid, section, title, answers, how, where, labels, missing, remove in G:
    out = []
    if where:
        counts = tally(*where)
        shared[where].update(l[0] for l in labels)
        star = [l for l in labels if l[0] == '*']
        named = {l[0] for l in labels if l[0] != '*'}
        for word, says, other in ((l[0], l[1], l[2]) for l in labels):
            if word == '*':
                n = sum(v for k, v in counts.items() if '/' in k)
            else:
                n = counts.get(word, 0)
            if n == 0 and word not in ('hiatus', 'manga_only', ''):
                raise SystemExit(f'{gid}: no row carries {word!r} in {where}')
            out.append({'word': word or 'nothing set', 'code': bool(word) and word != '*', 'says': says, 'other': other, 'n': n})
        if star:
            out = [o for o in out if o['word'] != '*'] + [{'word': 'several joined', 'code': False, 'says': star[0][1], 'other': [], 'n': sum(v for k, v in counts.items() if '/' in k)}]
    else:
        for word, says, other, pattern in labels:
            out.append({'word': word, 'code': False, 'says': says, 'other': other, 'n': ruled(pattern)})
    groups.append({'id': gid, 'section': section, 'title': title, 'answers': answers, 'how': how, 'stored': f'{where[0]}.{where[1]}' if where else None,
                   'labels': out, 'missing': missing, 'remove': remove})
# every stored value has a line somewhere
for where, named in shared.items():
    for value in tally(*where):
        if value in named or ('*' in named and '/' in value):
            continue
        raise SystemExit(f'{where}: the stored value {value!r} has no line on the page')

recap = {
    'kind': tally('episodes', 'format').get('recap', 0),
    'note': sum(1 for r in T['annotations'] if r['kind'] == 'recap'),
    'works': tally('works', 'kind').get('recap', 0),
}
note_types = collections.Counter()
notes = {(r['series_id'], r['episode']) for r in T['annotations'] if r['kind'] == 'recap'}
for e in T['episodes']:
    if (e['series_id'], e['number']) in notes:
        note_types[e['type']] += 1
recap['by_type'] = dict(note_types)

original = {'series': tally('series', 'source_type').get('original', 0), 'tellings': tally('arcs', 'kind').get('anime_only', 0) + tally('correspondence', 'alignment').get('anime_only', 0),
            'rulings': ruled(r'anime-original|anime original|anime-only'), 'groups': len(cases)}
data = {'read': '2026-12-13', 'sections': SECTIONS, 'groups': groups, 'recap': recap, 'original': original,
        'totals': {'episodes': len(T['episodes']), 'series': len(T['series']), 'works': len(T['works']), 'notes': len(T['annotations']), 'positions': len(T['anchors'])},
        'labels': sum(len(g['labels']) for g in groups), 'lists': len(groups)}
text = json.dumps(data, ensure_ascii=False, separators=(',', ':'))
if '</' in text:
    text = text.replace('</', '<\\/')
template = (HERE / 'template.html').read_text()
for marker in ('/*DATA*/null', '<!--PAGE-KIT-->'):
    if template.count(marker) != 1:
        raise SystemExit(f'template.html: the marker {marker} must stand exactly once')
template = template.replace('<!--PAGE-KIT-->', '<style data-from="page-kit"></style>')
(HERE / 'index.html').write_text(template.replace('/*DATA*/null', text))
print('index.html', len(template) + len(text), 'bytes |', data['lists'], 'lists,', data['labels'], 'labels | recap', recap)

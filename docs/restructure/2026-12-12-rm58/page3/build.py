#!/usr/bin/env python3
"""Builds the page that lists every label we use to classify an episode, a series and a related work (RM58).

Usage:  sh scripts/pull.sh <data dir>          (read-only pulls of the classifying columns)
        python3 -I build.py <data dir>
        python3 -I ~/Projects/claude-kit/tooling/page-kit.py build index.html

Every count is counted here from the pulled rows; a label whose count is not found in the data stops the build,
and so does a stored value the page has no line for. The words a label "says", the other names and the lists of
what is missing or could go, and the recommendation on each, are the session's, for my eye. The counts of the words my rulings use are read from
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
# (table, column) or None, labels [stored word, what it says, other names, (a pattern, for a word my rulings use), my
# recommendation], missing [what, recommendation, why], remove or merge [the same].
# A stored word '' is "nothing set". Every value found in the column must have a line.
# A recommendation is [kind, words, why]. Kinds for a label: keep, rename, split, replace, retire.
# For a missing item: add, later, no. For a remove-or-merge item: do, later, no.
K, RN, SP, RP, RT = 'keep', 'rename', 'split', 'replace', 'retire'
G = [
    ['type', 'episode', 'Type', 'Where does an episode\'s story come from?', 'One an episode', ('episodes', 'type'), [
        ['canon', 'Adapts the series\' source', ['source', 'manga canon'], [K, '', 'The word every viewer knows']],
        ['mixed', 'Part source, part made for the anime', ['part canon', 'canon + anime-only'], [K, '', 'Short, and the lists use it too']],
        ['filler', 'Made for the anime, not in the source', ['anime-only', 'studio-made'], [K, '', 'What viewers search for; say "anime-only" when describing material']],
    ], [
        ['Not classified yet: 1,904 episodes say canon only because nothing ever looked', 'add', 'An honest gap beats a guessed canon'],
        ['Anime-only material that counts as canon: today a note (adopted), on 122 episodes, never shown', 'add', 'As a shown note beside the type, never a fourth type'],
    ], [['Nothing. One older word, anime-only-canon, was retired on 2026-08-26', 'no', 'Already done']]],
    ['kind', 'episode', 'Format', 'What kind of release is an episode?', 'One an episode', ('episodes', 'format'), [
        ['tv', 'A regular TV episode', ['episode'], [K, '', 'AniList\'s word, and the list is named Format']],
        ['ova', 'Released on video, not broadcast', [], [K, '', 'The field\'s own word']],
        ['special', 'A special outside the regular run', [], [K, '', 'The field\'s own word']],
        ['movie', 'A film numbered into the run', ['film'], [K, '', 'AniList\'s word']],
        ['recap', 'The whole episode is a recap', [], [K, '', 'And use it: 1 episode has it today']],
        ['', 'Not set: nothing says what it is', ['not known yet'], [K, '', 'Left empty; shown as "Not known yet"']],
    ], [
        ['Recap used as a kind: 29 episodes carry a recap note and 1 has the kind', 'add', 'Your example; each of the 29 looked at once'],
        ['A recap\'s own type inside the kind: recap only, canon, mixed or filler', 'add', 'No new field: the type, read on a recap'],
        ['ONA, released online first: AniList gives it for 153 of the 1,724 works we hold, and we have no word for it', 'add', 'AniList\'s own word; today those sit under another format'],
        ['TV short, under 15 minutes: AniList gives it for 14 works we hold', 'add', 'AniList\'s own word'],
        ['Music video: AniList gives it for 1 work we hold', 'later', 'One work; nothing to map'],
    ], [['The same four words (ova, special, movie, recap) are stored in three places: here, parts of a series, related works. One list', 'do', 'One list, read by all three']]],

    ['elsewhere', 'made', 'Material from somewhere else', 'Does part of the episode come from another place?', 'Any number an episode', ('annotations', 'kind'), [
        ['side_source', 'Adapts another work: a novel, a game, a film', ['another work'], [RN, 'other_work', '"Side" reads like side story']],
        ['chain_source', 'Adapts another series of the same story', ['same story, other series'], [RN, 'same_story', '"Chain" is our own jargon']],
        ['side_story', 'A side story or one-shot outside the main line', ['side story', 'one-shot'], [K, '', 'Plain already']],
        ['graft', 'A scene moved in from another chapter', ['moved-in scene', 'borrowed scene'], [RN, 'moved_scene', '"Graft" is jargon']],
        ['recap', 'A stretch that re-shows or retells earlier episodes', ['recap segment'], [RN, 'recap_segment', 'So it is never read as the kind']],
    ], [
        ['Whether a canon scene is shown here and nowhere else, or is a repeat', 'add', 'It decides mixed against filler in my rulings'],
        ['Material the source\'s author made that is in no published work', 'later', 'Three cases so far'],
    ], [['recap is both a kind and a note: one home, the kind, with the note kept for a segment inside a regular episode', 'do', 'As the rename above']]],
    ['treated', 'made', 'How the source is treated', 'How does an episode handle the chapters it adapts?', 'Any number an episode', ('annotations', 'kind'), [
        ['rearranged', 'Source told out of its order', ['out of order'], [K, '', 'Plain already']],
        ['abridged', 'Source shortened', ['shortened'], [K, '', 'Clear enough; 245 rows']],
        ['partial', 'Only part of its chapters adapted', ['part of the chapter'], [K, '', 'Plain already']],
        ['divergence', 'Departs from the source', ['minor changes', 'different events'], [SP, 'minor_changes, different_events', 'One word, two meanings']],
        ['loose_parallel', 'Follows a source arc loosely, adapts no scene', ['loosely follows'], [RN, 'loosely_follows', 'Says what it does']],
    ], [
        ['The source\'s events kept with another outcome', 'later', 'Two of my rulings go opposite ways: my call first'],
        ['Which part of the episode a note is about', 'add', '133 mixed episodes cannot say today'],
    ], [['divergence means two things: a faithful change on a canon episode (430) and a departure on a filler one (282). Two words', 'do', 'As the split above']]],
    ['behind', 'made', 'Who stands behind it', 'Does material outside the source count, or has it stopped counting?', 'Any number an episode', ('annotations', 'kind'), [
        ['adopted', 'Not in the source, ruled canon', ['accepted as canon', 'anime canon'], [K, '', 'Shown as "Accepted as canon"; Anime Filler List\'s "Anime Canon" means something else']],
        ['retconned', 'Dropped from canon later', ['rejected later'], [K, '', 'A word fans use; shown as "Rejected later"']],
    ], [['A hand that is named and does not count: a script credit, a blanket supervision', 'add', 'My rulings refuse a hand as often as they accept one']], []],
    ['basis', 'made', 'Who took it in', 'Whose act makes adopted material count?', 'One on each adopted note', ('annotations', 'basis'), [
        ['author', 'The source\'s author wrote it or took it in', [], [K, '', '']],
        ['studio', 'The studio\'s own ending or act', [], [K, '', '']],
        ['community', 'Accepted as canon for lack of anything else', [], [K, '', '']],
        ['', 'No basis: the note is not an adoption', [], [K, '', '']],
    ], [], []],
    ['unsure', 'made', 'Not sure yet', 'Is something known to be there and not sized?', 'Any number an episode', ('annotations', 'kind'), [
        ['unverified', 'A chapter is in the episode; how much is not known', ['not sized yet'], [RT, '', 'Into the general "look again" mark']],
    ], [['One general "look again" mark, with its reason, on any value (ruled in question 12)', 'add', 'Already ruled; built with the fact model']], []],
    ['ruled', 'made', 'How much, and does it count', 'How much is it, and does it count?', 'Words my rulings use, stored nowhere. Counted in ruling groups that use the word', None, [
        ['sliver', 'A source piece ruled not to count', ['a glimpse', 'does not count'], r'sliver', [RP, 'does not count, with its size', 'It is a ruling, never a size']],
        ['significant', 'A source piece ruled to count', ['counts'], r'significant', [RP, 'counts', 'The same ruling, the other way']],
        ['substantial', 'Enough of the episode to make it mixed', ['a main part'], r'substantial|a real share', [RP, 'a size: about half or more', 'A size, said as one']],
        ['load-bearing', 'The story turns on it', ['key event', 'turning point'], r'load-bearing|major plot point|arc close|central reveal', [RN, 'turning point', 'Plain words for the same thing']],
        ['sole adaptation', 'Adapted here and nowhere else', ['only here'], r'\bsole\b|only adaptation|first-time|no other ep|nowhere else', [RN, 'only here', 'Plain words for the same thing']],
        ['weightless', 'Counts for nothing: a repeat or a recap', ['a repeat'], r'weightless|counts for nothing|no weight', [RP, 'a repeat, or a recap segment', 'Say which of the two it is']],
    ], [
        ['A stored size, in plain words: a moment, a scene, about half, most, all', 'add', 'Your level 2; nothing stores it today'],
        ['Minutes, where a source prints them (Anime Filler Guide does)', 'later', 'Only some episodes have them'],
        ['A stored yes or no: does this piece count toward the type', 'add', 'It is what "sliver" and "significant" were saying'],
    ], [['These as loose words inside notes: each becomes a stored value', 'do', 'With the fact model']]],

    ['continue', 'position', 'Continue point', 'Where does the reader pick up the source after an episode?', 'One on an episode\'s chapter position', ('anchors', 'continue_kind'), [
        ['open', 'The episode ends inside a chapter: continue in it', ['mid-chapter'], [RN, 'mid_chapter', 'No screen reads these yet: cheap to rename now']],
        ['walk', 'Continue at the next chapter', ['next chapter'], [RN, 'next_chapter', 'Says what it is']],
        ['hole', 'A chapter this episode skipped', ['skipped chapter'], [RN, 'skipped_chapter', 'Says what it is']],
        ['post_series', 'After the anime\'s finale', ['after the finale'], [RN, 'after_finale', 'Says what it is']],
        ['parity', 'A retired word, still on a few rows', [], [RT, '', 'Already ruled; its healer waits on a dry run']],
        ['', 'No continue point stored', [], [K, '', '']],
    ], [['Nothing. No screen reads these words yet', 'no', '']], [['parity: retired, its rows waiting on a healer', 'do', 'The dry run comes to me first']]],

    ['source_type', 'series', 'Source type', 'What does a series adapt?', 'One a series', ('series', 'source_type'), [
        ['manga', 'A Japanese manga', [], [K, '', '']],
        ['light_novel', 'A light novel, mapped by volume', [], [K, '', '']],
        ['original', 'The anime is its own source', ['anime', 'anime-first', 'studio original'], [RN, 'anime', 'The word you found confusing; "anime-first" becomes its relation']],
        ['visual_novel', 'A visual novel: nothing to map chapters to', [], [K, '', '']],
        ['video_game', 'A video game: nothing to map chapters to', [], [K, '', '']],
        ['manhwa', 'A Korean comic', [], [K, '', '']],
        ['webtoon', 'A webcomic', [], [K, '', '']],
    ], [], [['"Original" means two things: here the anime is the canon; in research notes "anime-original" means filler. Never the word alone', 'do', '"Anime-first" for a series; "added by the studio" for material']]],
    ['relation', 'series', 'How it relates to its source', 'Does the anime adapt the source, or tell the same story beside it?', 'One a series', ('series', 'source_relation'), [
        ['adaptation', 'The anime adapts its source', [], [K, '', '']],
        ['parallel', 'The anime and the manga each tell one outline', ['two tellings'], [K, '', 'One series; fine as it is']],
        ['', 'No source to relate to', ['anime-first'], [RN, 'anime_first', 'The 39 series stored as original']],
    ], [], []],
    ['mapping', 'series', 'Can chapters be mapped', 'Can an episode be tied to chapters at all?', 'One a series', ('series', 'mapping_mode'), [
        ['chapter', 'Episodes map to chapters', ['mapped'], [K, '', '']],
        ['loose', 'Too loose an adaptation to map', ['not mappable'], [RN, 'unmapped', '"Loose" is also in a note\'s name']],
    ], [], []],
    ['source_status', 'series', 'The source\'s publication', 'Is the source still coming out?', 'One a series. Stored as "manga_status"', ('series', 'manga_status'), [
        ['finished', 'The source has ended', [], [K, '', '']],
        ['publishing', 'The source is still running', ['ongoing'], [K, '', '']],
        ['none', 'No source publication attached', [], [K, '', 'The word stays; its wrong rows are fixed']],
        ['hiatus', 'On hiatus', [], [K, '', 'A real state, on no series today']],
    ], [], [
        ['The name says manga and 44 series are light novels: "source status"', 'do', 'Renamed with the other stored names'],
        ['none is wrong on 57 series that have a source', 'do', 'A healer; its dry run comes to me first'],
        ['hiatus is on no series', 'no', 'Keep the word for when one is'],
    ]],
    ['status', 'series', 'The anime\'s run', 'Is the anime still airing?', 'One a series', ('series', 'status'), [
        ['finished', 'The anime has ended', [], [K, '', '']],
        ['airing', 'New episodes are coming out', [], [K, '', '']],
        ['upcoming', 'Announced, not aired', [], [K, '', '']],
    ], [
        ['Hiatus: AniList has the status; no series we hold is on one today', 'add', 'A real state, and not the same as upcoming'],
        ['Cancelled: AniList gives it for 1 work we hold', 'add', 'A real state'],
    ], []],
    ['visibility', 'series', 'Shown or held back', 'Is a series in the catalog a visitor sees?', 'One a series', ('series', 'visibility'), [
        ['public', 'In the list and the search', [], [K, '', '']],
        ['staged', 'Held back: its types are only defaults', ['not published yet'], [K, '', 'Ours alone; no visitor sees the word']],
    ], [], []],
    ['permanence', 'series', 'Locked', 'Is a finished series closed to refreshes?', 'One a series', ('series', 'permanence'), [
        ['', 'Not locked: no series is yet', [], [K, '', '']],
    ], [['The lock itself, with its monthly look (ruled, not built)', 'add', 'Already ruled; built next']], []],
    ['component', 'series', 'Parts of a series', 'What is each stretch of a series?', 'Any number a series', ('components', 'kind'), [
        ['season', 'A TV season', [], [K, '', '']],
        ['ova', 'An OVA', [], [K, '', '']],
        ['movie', 'A film', [], [K, '', '']],
        ['special', 'A special', [], [K, '', '']],
    ], [['recap, which the other two lists of these words have', 'add', 'Comes with the one shared list']], [['One list for format, shared with episodes and related works', 'do', '']]],
    ['series_relation', 'series', 'Series relation', 'How does one series in the catalog relate to another?', 'Any number a pair of series', ('relations', 'kind'), [
        ['sequel', 'Continues the other', [], [K, '', 'AniList\'s words, kept as they are']],
        ['prequel', 'Comes before the other', [], [K, '', '']],
        ['alternative', 'Another version of the same story', ['remake or retelling'], [K, '', '']],
        ['parent', 'The work the other grew from', [], [K, '', '']],
        ['spin_off', 'A spin-off of the other', [], [K, '', '']],
        ['side_story', 'A side story of the other', [], [K, '', '']],
        ['remake', 'A remake of the other', [], [K, '', '']],
    ], [], [['Each pair is stored both ways, 86 pairs: one direction stored, the mirror worked out (ruled)', 'do', 'Already ruled']]],
    ['arc', 'series', 'Arcs of a parallel telling', 'Which telling carries an arc?', 'Any number a series. Dragon Ball Super only', ('arcs', 'kind'), [
        ['shared', 'Both the anime and the manga tell it', [], [K, '', '']],
        ['anime_only', 'Only the anime tells it', ['anime telling only'], [RN, 'anime_telling', 'Not the "anime-only" that means filler']],
        ['manga_only', 'Only the manga tells it', ['manga telling only'], [RN, 'manga_telling', 'To match']],
        ['side_source', 'It comes from another work', [], [RN, 'other_work', 'The same rename as the note']],
    ], [], [['anime_only here means "only the anime tells it", a third sense of anime-only', 'do', 'As the renames above']]],
    ['alignment', 'series', 'An episode against the manga\'s telling', 'How does an episode of a parallel telling line up with the manga\'s?', 'One on a paired episode', ('correspondence', 'alignment'), [
        ['divergent', 'Tells the same event differently', [], [RN, 'told_differently', 'Too near "divergence"']],
        ['anime_only', 'No manga counterpart', [], [RN, 'anime_telling', 'As on the arcs']],
        ['aligned', 'The same telling', [], [K, '', '']],
        ['manga_only', 'In the manga, no episode', [], [RN, 'manga_telling', 'As on the arcs']],
    ], [], []],

    ['work_kind', 'work', 'Format', 'What kind of release is a related work?', 'One a work. Stored as "kind"', ('works', 'kind'), [
        ['movie', 'A film', [], [K, '', '']],
        ['special', 'A special', [], [K, '', '']],
        ['ova', 'An OVA', [], [K, '', '']],
        ['recap', 'A recap or compilation', ['compilation'], [K, '', '']],
        ['', 'Not known', [], [K, '', 'Three works; shown as "Not known yet"']],
    ], [], [['One list for format, shared with episodes and parts of a series', 'do', '']]],
    ['work_standing', 'work', 'Type', 'Where does a related work\'s story come from?', 'One a work. Stored as "standing"', ('works', 'standing'), [
        ['filler', 'Made for the anime', [], [K, '', 'The episode\'s own three words']],
        ['canon', 'Adapts the source', [], [K, '', '']],
        ['mixed', 'Part of each', [], [K, '', '']],
        ['', 'Not ruled: 459 works', ['not classified yet'], [K, '', 'Shown as "Not classified yet", with why']],
    ], [
        ['Where it sits in watch order, and in story order where that differs', 'add', 'Films and where they fit: your words on question 12'],
        ['Whether it shows in the episode list or beside it', 'add', 'Nothing can say "beside the list" today'],
        ['Whether it counts toward the series\' episodes', 'add', 'So a count is never a guess'],
    ], [
        ['"Not ruled" means four different things today, told apart only by a note\'s first words', 'do', 'The reason stored as its own value'],
        ['"Standing" here and "type" on an episode are one list under two names', 'do', 'One name: type'],
    ]],
    ['work_relation', 'work', 'Relation', 'How does AniList say a work relates to its series?', 'One a work. AniList\'s own words', ('works', 'relation'), [
        ['SIDE_STORY', 'A side story', [], [K, '', 'AniList\'s words, kept as they are']],
        ['SEQUEL', 'A sequel', [], [K, '', '']],
        ['OTHER', 'Something else', [], [K, '', '']],
        ['ALTERNATIVE', 'Another version', [], [K, '', '']],
        ['SUMMARY', 'A summary or compilation', [], [K, '', '']],
        ['SPIN_OFF', 'A spin-off', [], [K, '', '']],
        ['PREQUEL', 'A prequel', [], [K, '', '']],
        ['CHARACTER', 'Shares a character', [], [K, '', '']],
        ['PARENT', 'The work it grew from', [], [K, '', '']],
        ['*', 'Several joined, such as ALTERNATIVE/SEQUEL', [], [SP, 'a list of relations', 'A joined string cannot be searched']],
        ['', 'Not set', [], [K, '', '']],
    ], [], [['Joined values such as ALTERNATIVE/SEQUEL: a list, not a string', 'do', 'As the split above']]],

    ['anchor_source', 'record', 'Chapter position, read from', 'Which source did a chapter position come from?', 'One a position', ('anchors', 'source'), [
        ['manual', 'Research, or a ruling of mine', ['research', 'ruled'], [SP, 'research, ruled', 'Two things under one word; already ruled']],
        ['afg', 'Anime Filler Guide\'s chart', [], [K, '', '']],
        ['afg-continua', 'Anime Filler Guide\'s continue table', [], [K, '', '']],
        ['mu', 'MangaUpdates', [], [K, '', '']],
        ['wiki', 'Wikipedia', [], [RN, 'wikipedia', 'One spelling everywhere']],
    ], [], [['manual holds research and my rulings as one word: two (ruled)', 'do', 'Already ruled']]],
    ['minted', 'record', 'Episode row, made by', 'Which source did an episode row come from?', 'One an episode', ('episodes', 'minted_by'), [
        ['afl', 'Anime Filler List', [], [K, '', '']],
        ['stitch', 'Joined from two lists', [], [K, '', '']],
        ['wiki', 'Wikipedia', [], [RN, 'wikipedia', 'One spelling everywhere']],
        ['anilist', 'AniList', [], [K, '', '']],
        ['manual', 'A ruled list of mine', [], [RN, 'ruled', 'It is a ruling, so say so']],
        ['afg', 'Anime Filler Guide', [], [K, '', '']],
    ], [], []],
    ['origin', 'record', 'Note, written by', 'Who wrote a note on an episode?', 'One a note', ('annotations', 'origin'), [
        ['research', 'A research batch', [], [K, '', '']],
        ['ruling', 'A ruling of mine', [], [RN, 'ruled', 'The same word as everywhere else']],
    ], [], []],
    ['continue_source', 'record', 'Continue point, set by', 'What set a continue point?', 'One a continue point', ('anchors', 'continue_source'), [
        ['healer', 'Worked out by a script', ['worked out'], [RN, 'derived', '"Healer" is our own jargon']],
        ['manual', 'Set by hand', [], [SP, 'research, ruled', 'As on the chapter position']],
        ['', 'No continue point', [], [K, '', '']],
    ], [], []],
    ['work_origin', 'record', 'Related work, written by', 'What wrote a related work\'s row?', 'One a work', ('works', 'origin'), [
        ['halo', 'Read from AniList\'s relations', ['anilist'], [RN, 'anilist', '"Halo" is our own jargon']],
        ['wiki', 'Read from Wikipedia', [], [RN, 'wikipedia', 'One spelling everywhere']],
    ], [], []],
    ['boundary', 'record', 'Volume boundary, read from', 'Where did a volume\'s chapter range come from?', 'One a volume', ('boundaries', 'source'), [
        ['wikipedia', 'Wikipedia\'s volume list', [], [K, '', '']],
        ['research', 'Researched', [], [K, '', '']],
    ], [], [['Wikipedia is "wiki" in one table and "wikipedia" in another; research is "manual" in a third: one list of sources', 'do', 'Already ruled; built with the fact model']]],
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
        for word, says, other, rec in ((l[0], l[1], l[2], l[3]) for l in labels):
            if word == '*':
                n = sum(v for k, v in counts.items() if '/' in k)
            else:
                n = counts.get(word, 0)
            if n == 0 and word not in ('hiatus', 'manga_only', ''):
                raise SystemExit(f'{gid}: no row carries {word!r} in {where}')
            out.append({'word': word or 'nothing set', 'code': bool(word) and word != '*', 'says': says, 'other': other, 'n': n, 'rec': rec})
        if star:
            out = [o for o in out if o['word'] != '*'] + [{'word': 'several joined', 'code': False, 'says': star[0][1], 'other': [], 'n': sum(v for k, v in counts.items() if '/' in k), 'rec': star[0][3]}]
    else:
        for word, says, other, pattern, rec in labels:
            out.append({'word': word, 'code': False, 'says': says, 'other': other, 'n': ruled(pattern), 'rec': rec})
    if not answers.endswith('?'):
        raise SystemExit(f'{gid}: its line is not asked as a question: {answers!r}')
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
# The structure I recommend, whole: a block, its one line, then its fields: [name, how many, what it answers, the values,
# today's stored words that land here (each must be a label on this page), a note on what is there today].
STRUCT = [
    ['An episode, and a related work', 'The same answers for both, in this order', [
        ['Format', 'One', 'What kind of release is it?', [['TV', 'Broadcast on television'], ['TV short', 'Under 15 minutes, on television'], ['ONA', 'Released online first'], ['OVA', 'Released on disc, not broadcast'], ['Special', 'Outside the regular run'], ['Movie', 'A film'], ['Recap', 'The whole thing is a recap'], ['Not known yet', 'Nothing says']], ['tv', 'ova', 'special', 'movie', 'recap', 'season'], 'Three lists today (an episode\'s format, a part of a series, a related work): one list. TV short and ONA are new'],
        ['Type', 'One', 'Where does its story come from?', [['Canon', 'From the source'], ['Mixed', 'Part source, part added by the studio'], ['Filler', 'Added by the studio'], ['Not classified yet', 'Nobody has looked']], ['canon', 'mixed', 'filler'], '"Type" on an episode and "standing" on a related work: one name'],
        ['How much is canon', 'One, when it is not all or none', 'How much of it is canon?', [['A moment', 'A few panels, a cameo, a line'], ['A scene', 'One whole scene'], ['About half', ''], ['Most', '']], [], 'A size in plain words, with minutes where a source prints them. Nothing stored today; my rulings say sliver and substantial'],
        ['Order', 'Two numbers', 'Where does it sit?', [['Watch order', 'Its place in the order to watch'], ['Story order', 'Its place in the story\'s own timeline, stored only where it differs']], [], 'Watch order only today'],
        ['Place in the series', 'One', 'How does it sit in the series?', [['Numbered episode', 'Has its own whole number, counts toward the total, shows in the list'], ['Between episodes', 'Shows in the list between two episodes, with a number such as 12.5 or none; does not count toward the total'], ['Related work', 'Under related works. A view by watch order can still slot it between episodes, since its watch order is stored either way']], [], 'Two things today, neither stored on the work: whether it counts is worked out from a table, and nothing can say "under related works"'],
    ]],
    ['Each part of an episode', 'An episode is one part or several. Each part answers five things', [
        ['From', 'One', 'Where does the material come from?', [['The source', 'The manga or novel the series adapts'], ['Same story, other series', 'A sequel or prequel manga of the same story'], ['Another work', 'A different work, with two sub-values: its name, and its medium (a novel, a game, a film)'], ['The author, unpublished', 'Written by the source\'s author, in no published book'], ['Added by the studio', 'Not in the source: made by the studio'], ['Recap of earlier episodes', 'Footage or events already shown']], ['side_source', 'chain_source', 'recap'], 'Three notes today; the rest is unsaid'],
        ['Adapted', 'One', 'Is this where that material is adapted?', [['Only here', 'No other episode adapts it'], ['Also elsewhere', 'Another episode adapts it too: this is a repeat or a preview']], [], 'Nothing stored today. My rulings say sole adaptation and duplicate'],
        ['Affects the type', 'Worked out, not stored', 'Is the part enough to change the episode\'s type?', [['Yes', 'Adapted only here, and the story moves in it'], ['No', 'A glimpse or a repeat: noted, and the type ignores it']], [], 'Worked out from Adapted and Story weight. My rulings say significant, sliver and weightless'],
        ['Treated', 'Any number', 'How is the material handled?', [['As written', 'Follows the chapter as it is'], ['Out of order', 'The source\'s events in another order'], ['Shortened', 'Chapters cut down'], ['Part of the chapter', 'Only some of its pages'], ['Minor changes', 'The same events, with small differences in staging or detail'], ['Different events', 'What happens is not what the source has'], ['Loosely follows', 'The arc\'s shape, and no actual scene'], ['Moved scene', 'A scene from another chapter, placed here']], ['rearranged', 'abridged', 'partial', 'divergence', 'loose_parallel', 'graft'], 'divergence splits into Minor changes and Different events'],
        ['Story weight', 'One', 'What is it to the story?', [['Turning point', 'The story turns on it: a death, a reveal, an arc\'s end'], ['Main story', 'Ordinary main-story material'], ['Side story', 'Outside the main line: skipping it loses nothing']], ['side_story'], 'One note today. My rulings say load-bearing'],
    ]],
    ['Material that is not in the source', 'Sometimes it is accepted as canon anyway. This says so, and by whom', [
        ['Accepted as canon', 'When it applies', 'Is it accepted as canon though the source does not have it?', [
            ['Accepted, by the author', 'The source\'s author wrote it, supervised it, or later put its events in the source. Black Clover 130 to 157'],
            ['Accepted, by the studio', 'The studio\'s own ending where the source has none. Beastars 44, the one case today'],
            ['Accepted, by the fans', 'Taken as canon for lack of anything else. Boruto 221 to 281'],
            ['Credited, not canon', 'The author\'s name is on it and it still does not count. Black Butler 37: the author wrote the script, and it stayed filler'],
            ['Rejected later', 'It was treated as canon, and the source later rejected it. World Trigger 49 to 63']], ['adopted', 'author', 'studio', 'community', 'retconned'], 'One value with who as a sub-value today (adopted, with author, studio or community). "Credited, not canon" has no home today'],
    ]],
    ['Any stored value', 'Every value carries the same things', [
        ['Source', 'One or several', 'Where was it read?', [['Anime Filler List', ''], ['Anime Filler Guide', ''], ['AniList', ''], ['MangaUpdates', ''], ['Wikipedia', 'One site, spelled two ways today'], ['A fan wiki', 'Named: the One Piece Wiki, Narutopedia'], ['Another site', 'Kept by its address, with its class in the source register']], ['afl', 'afg', 'afg-continua', 'anilist', 'mu', 'wiki', 'wikipedia', 'halo', 'stitch', 'research'], 'Six lists today; "research" is how a value was settled, not where it was read'],
        ['Certainty', 'One', 'How settled is it?', [['Derived', 'Read straight from a source by a script'], ['Researched', 'Settled by reading several sources'], ['Ruled', 'Decided by me']], ['manual', 'healer', 'ruling'], 'manual splits into Researched and Ruled. A lock is not here: it is a fact of the series'],
        ['Confidence', 'One, on a researched value', 'How sure was the research?', [['High', ''], ['Medium', '']], [], 'Research states it, and no stored value keeps it today'],
        ['Differs from its source', 'When it applies', 'Did we correct the source?', [['Adjusted', 'With what the source said, and why ours differs']], [], 'Nothing stored today: a corrected value looks like any other'],
        ['Look again', 'When it applies', 'Was it accepted only for now, and why?', [['Look again', '']], ['unverified'], 'One note today, for one case'],
    ]],
    ['A chapter position', 'Where the reader is after an episode. The chapter number is stored too: this says why it is that number', [
        ['Continue point', 'One', 'Where does the reader pick up the source?', [['Mid-chapter', 'The episode stopped partway through: start that chapter again'], ['Next chapter', 'The episode ended on a chapter\'s last page'], ['Skipped chapter', 'The anime jumped over a chapter: read it first'], ['After the finale', 'The anime is over, and the source goes on from here']], ['open', 'walk', 'hole', 'post_series'], 'Renamed; no screen reads them yet'],
        ['Source beyond the anime', 'Worked out, not stored', 'Which chapters has the anime not reached?', [['Not animated yet', 'Source chapters after the last one adapted']], [], 'Shown today as "manga only" on a series\' page'],
    ]],
    ['A series', 'One of each a series', [
        ['Source type', 'One', 'What does it adapt?', [['Manga', ''], ['Light novel', ''], ['Manhwa', ''], ['Webtoon', ''], ['Visual novel', ''], ['Video game', ''], ['Anime', 'The story\'s first form is the anime itself']], ['manga', 'light_novel', 'manhwa', 'webtoon', 'visual_novel', 'video_game', 'original'], 'original becomes Anime; that the anime came first is said by the relation below'],
        ['Relation to its source', 'One', 'Which came first, the source or the anime?', [['Adaptation', 'The source came first, and the anime adapts it'], ['Anime-first', 'The anime came first. A manga or novel made later adapts the anime, and is not its source'], ['Parallel telling', 'Both were made at the same time from the author\'s outline; neither adapts the other']], ['adaptation', 'parallel'], 'Anime-first is new as a value: the 39 series with no relation today are the 39 stored as original'],
        ['Chapters', 'One', 'Can episodes be tied to chapters?', [['Mapped', ''], ['Unmapped', 'Too loose an adaptation to tie to chapters']], ['chapter', 'loose'], 'loose becomes Unmapped'],
        ['Source status', 'One', 'Is the source still coming out?', [['Finished', ''], ['Publishing', ''], ['Hiatus', ''], ['None', 'No separate source: an anime-first series']], ['finished', 'publishing', 'hiatus', 'none'], 'Stored as "manga_status" today; None is wrong on 57 series that have a source'],
        ['The anime\'s run', 'One', 'Is the anime still airing?', [['Finished', ''], ['Airing', ''], ['Upcoming', 'Announced, not aired'], ['Hiatus', 'Started, and paused'], ['Cancelled', '']], ['airing', 'upcoming'], 'Hiatus and Cancelled are new'],
        ['Shown', 'One', 'Does a visitor see it?', [['Public', ''], ['Staged', 'Held back until its types are classified']], ['public', 'staged'], 'As today'],
        ['Locked', 'One', 'Is it closed to refreshes, by my ruling?', [['Locked', 'Every value in the series is closed, however it was settled'], ['Open', '']], [], 'Nothing set today'],
        ['Series relation', 'Any number', 'How do two series in the catalog relate?', [['Sequel', 'Continues it'], ['Prequel', 'Comes before it'], ['Alternative', 'Another version of the same story'], ['Parent', 'The main series a side story belongs to'], ['Side story', 'A side story of its parent'], ['Spin-off', 'The same world, another focus'], ['Remake', ''], ['Re-edit', 'The same episodes recut: One Piece Log, Dragon Ball Kai. New']], ['sequel', 'prequel', 'alternative', 'parent', 'spin_off', 'remake'], 'AniList\'s words; one direction stored'],
        ['A parallel telling: an arc', 'One an arc', 'Who tells this arc?', [['Both', 'The anime and the manga each tell it'], ['Anime alone', 'Only the anime has it. It is still canon: the anime is one of the two tellings'], ['Manga alone', 'Only the manga has it'], ['From a film', 'The arc retells a film']], ['shared', 'anime_only', 'manga_only'], 'Dragon Ball Super only, today. anime_only here is not the anime-only that means filler'],
        ['A parallel telling: an episode', 'One an episode', 'Does this episode match the manga\'s version of the same event?', [['Same', 'Both tell it the same way'], ['Told differently', 'The same event, told another way'], ['No manga version', 'The manga does not have this event']], ['aligned', 'divergent'], 'Dragon Ball Super only, today. Stored as aligned, divergent and anime_only'],
    ]],
]
GOES = [
    'The retired continue word parity',
    'unverified, into Look again',
    'Three lists of format words, into one',
    '"Standing" as a second name for type',
    'manual, split into Researched and Ruled',
    'Sliver, significant, substantial and weightless as loose words in notes',
    '"Original" and "anime-only" used three ways',
    '"manga_status" as a name: Source status',
]
known = {l['word'] for g in groups for l in g['labels']}
structure = []
placed = set()
for title, note, fields in STRUCT:
    out = []
    for name, many, answers, values, today, said in fields:
        for w in today:
            if w not in known:
                raise SystemExit(f'the structure names {w!r} under {name}, and no label on the page is that word')
            placed.add(w)
        if not answers.endswith('?'):
            raise SystemExit(f'the structure: {name} is not asked as a question: {answers!r}')
        out.append({'name': name, 'many': many, 'answers': answers, 'values': values, 'today': today, 'said': said})
    structure.append({'title': title, 'note': note, 'fields': out})
# every stored label lands somewhere in the structure, or is one the structure leaves as it is or lets go
LEFT = {'nothing set', 'several joined', 'parity', 'side_story', 'SIDE_STORY', 'SEQUEL', 'OTHER', 'ALTERNATIVE', 'SUMMARY', 'SPIN_OFF', 'PREQUEL', 'CHARACTER', 'PARENT'}
unplaced = sorted(w for g in groups if g['stored'] for l in g['labels'] if (w := l['word']) not in placed and w not in LEFT)
if unplaced:
    raise SystemExit(f'stored labels with no place in the recommended structure: {unplaced}')

recs = collections.Counter()
for g in groups:
    for l in g['labels']:
        if l['rec'][0] not in ('keep', 'rename', 'split', 'replace', 'retire'):
            raise SystemExit(f"{g['id']} {l['word']}: a recommendation the page has no word for")
        recs[l['rec'][0]] += 1
    for kind, allowed in (('missing', ('add', 'later', 'no')), ('remove', ('do', 'later', 'no'))):
        for item in g[kind]:
            if item[1] not in allowed:
                raise SystemExit(f"{g['id']} {kind}: {item[1]!r} is not one of {allowed}")
            recs[kind + ':' + item[1]] += 1
data = {'read': '2026-12-13', 'recs': dict(recs), 'structure': structure, 'goes': GOES, 'sections': SECTIONS, 'groups': groups, 'recap': recap, 'original': original,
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
print('index.html', len(template) + len(text), 'bytes |', data['lists'], 'lists,', data['labels'], 'labels | recap', recap, '|', dict(recs))

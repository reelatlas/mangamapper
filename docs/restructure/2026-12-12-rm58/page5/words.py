"""The rows of the page "What each stored word really does" (RM58 wave 4b, before stage 2).

Each row is the session's reading of one finding of the four blind checkers (../words/*.md), read back in the file
the checker cites where the row says "read back". A row: the group, the stored word as stored, the rows that carry
it (None where the pull did not count it), what the code and the rules make the word do, the label and meaning I
agreed on 2026-12-13, the verdict, the kind of change recommended, the recommendation, and the call it belongs to.

Verdicts: different (says something else), wider (the label claims more than the word means), narrower (the label
covers less than the word does), gap (the registry has no place for it).
Kinds: meaning (the label stays, its one line is corrected), label (another label), add (a value or an answer
added), data (the rows or the code are wrong: a repair with a dry run), keep (stays as it is, as machinery).
"""

GROUPS = [
    ['continue', 'Where the reader picks up', 'The four words on a continue point'],
    ['notes', 'Notes on an episode', 'What an episode is made of, and what is accepted as canon'],
    ['series', 'A series', 'What a series adapts, and where it stands'],
    ['what', 'Type, format and relations', 'What an episode or a work is, and how series relate'],
    ['from', 'Where a value came from', 'The words that say who wrote a row'],
]

# call id -> the question put to me, the recommendation in a line
CALLS = [
    ['W1', 'The continue word walk is not "Next chapter"', 'Call it "Past adapted chapters". "Next chapter" is the plain case, worked out and never stored'],
    ['W2', 'A loose series is not "Unmapped"', 'Call it "Loosely mapped": it keeps its chapter positions, without a series-wide order'],
    ['W3', 'Chapters needs more than two answers', 'Worked out, four values: Mapped, Loosely mapped, Nothing to map, Not mapped yet'],
    ['W4', 'partial is not only "some of its pages"', 'Call it "Part adapted": part of a chapter, or part of a run of chapters'],
    ['W5', 'A value our own script works out is not "read from a source"', 'Add a Certainty value, "Worked out", beside Derived'],
    ['W6', 'The words that say who wrote a row also say who may overwrite it', 'Keep them as they are, as "Written by", and add Source and Certainty beside them'],
    ['W7', 'Source status "None" is not wrong on 57 series', 'Add "Not read yet" for a source whose status no pull reads. Outlaw Star keeps its status, as I ruled'],
    ['W8', '"Anime-first" is not true of every series with no source', 'Keep the label, with the meaning "the anime is its own source". A kind not known yet gets its own value'],
    ['W9', 'An arc only the anime tells is studio padding, not canon', 'Fix the meaning. And "From a film" becomes "From another work"'],
    ['W10', 'A season is not a format', 'Keep "Season" as a part of a series. Its Format (TV, TV short, ONA) is read from AniList'],
    ['W11', 'A compilation film: Recap or Movie?', 'Keep Format: Recap, as I asked on the labels page, and accept that it no longer says "film"'],
    ['W12', 'A related work with no Type has five reasons, not one', 'Store the reason: Waiting for research, Held for my ruling, Not a question, Not fetched'],
    ['W13', 'graft is a moved scene and also a bonus chapter a script found', 'One value with the wider meaning now. Split it when the notes are read'],
    ['W14', 'divergence has a third use: a recap inside a canon episode', 'Those notes land on "Recap of earlier episodes" when the 845 are read'],
    ['W15', 'Every corrected meaning below, as drafted', 'Yes to all, or the numbers of the ones to change'],
]

D, WI, N, G = 'different', 'wider', 'narrower', 'gap'
ROWS = [
    # the continue point
    ['continue', 'walk', 391, 'The chapters right after this episode\'s end were already adapted by earlier episodes, so the reader continues past them. On a hand-set row it is also the catch-all',
     'Next chapter: "The episode ended on a chapter\'s last page"', D, 'label', 'Past adapted chapters: "The next chapters were already adapted by earlier episodes: pick up after them"', 'W1', True],
    ['continue', 'post_series', 205, 'The last mapped episode of a finished series, whatever the walk found: it can point at a skipped chapter, at the same chapter again, or one past the source\'s end',
     'After the finale: "The anime is over, and the source goes on from here"', WI, 'meaning', 'After the finale: "The anime\'s last mapped episode: where the reader goes on, or what to read first"', 'W15', False],
    ['continue', 'hole', 345, 'A chapter inside the stretch this one episode adapts, which it skipped and no earlier episode covered. A skip between two episodes never shows as this',
     'Skipped chapter: "The anime jumped over a chapter: read it first"', N, 'meaning', 'Skipped chapter: "This episode skipped a chapter inside the stretch it adapts: read it first"', 'W15', False],

    # notes
    ['notes', 'adopted, by the studio', 1, 'Ruled canon on the studio\'s own act. Beastars 44 is a bridge episode the later episodes build on, and the source does have an ending',
     'Accepted, by the studio: "The studio\'s own ending where the source has none. Beastars 44, the one case today"', D, 'meaning', 'Accepted, by the studio: "The studio\'s own addition, ruled canon. Beastars 44: a bridge the later episodes build on"', 'W15', True],
    ['notes', 'adopted, by the community', 61, 'Ruled canon because the fans and the later story treat the stretch as having happened',
     'Accepted, by the fans: "Taken as canon for lack of anything else. Boruto 221 to 281"', D, 'meaning', 'Accepted, by the fans: "The fans and the later story treat it as having happened. Boruto 221 to 281"', 'W15', True],
    ['notes', 'retconned', 17, 'Dropped from canon later, by the source or by a later season of the anime. World Trigger 49 to 63 was dropped by the anime\'s own season 2',
     'Rejected later: "It was treated as canon, and the source later rejected it. World Trigger 49 to 63"', D, 'meaning', 'Rejected later: "Dropped later, by the source or by a later season. World Trigger 49 to 63: season 2 goes on as if it never happened"', 'W15', True],
    ['notes', 'side_story', 116, 'Source material outside the main line, often the whole plot of the episode, and it counts toward the Type',
     'Side story: "Outside the main line: skipping it loses nothing"', WI, 'meaning', 'Side story: "From the source, outside the main line: a one-shot, an extra chapter"', 'W15', False],
    ['notes', 'unverified', 4, 'A known chapter is in the episode and how much of it is not known. The chapter position stands and the episode is mixed',
     'Look again: no meaning written', WI, 'meaning', 'Look again keeps its reason. This one: "A chapter is in the episode; how much is not known"', 'W15', False],
    ['notes', 'graft', 304, 'A scene woven in from another chapter, or a bonus chapter a script read off Anime Filler Guide\'s chart. It also marks a position ruled to jump back',
     'Moved scene: "A scene from another chapter, placed here"', N, 'meaning', 'Moved scene: "A scene or a bonus chapter from elsewhere in the source, placed here"', 'W13', False],
    ['notes', 'partial', 622, 'Part of one chapter, or part of a run of chapters: a cut arc, a partial finale',
     'Part of the chapter: "Only some of its pages"', N, 'label', 'Part adapted: "Only part of the chapter, or of the chapters, it covers"', 'W4', False],
    ['notes', 'divergence', 845, 'Three uses: the same events with small changes, events the source does not have, and a recap inside a canon episode. The research agent is still told to write the third',
     'Minor changes or Different events', N, 'add', 'A third landing when the notes are read: "Recap of earlier episodes". The agent\'s two instructions that disagree are made one', 'W14', False],
    ['notes', 'chain_source', 14, 'A manga on this series\' reading chain, as my chain map names it: canon, told out of order, with no chapter position',
     'Same story, other series: "A sequel or prequel manga of the same story"', WI, 'meaning', 'Same story, other series: "Another manga on this series\' reading chain, as my chain map names it"', 'W15', False],
    ['notes', 'adopted, by the author', 60, 'Ruled canon on one specific act of the source\'s author. A blanket credit was refused (Boruto\'s supervision)',
     'Accepted, by the author: "wrote it, supervised it, or later put its events in the source"', WI, 'meaning', 'Accepted, by the author: "By a specific act: wrote it, supervised it, declared it, or later put its events in the source. Never a blanket credit"', 'W15', False],
    ['notes', 'loose_parallel', 85, 'Echoes an arc\'s shape, or one beat, or an outcome, and adapts no scene',
     'Loosely follows: "The arc\'s shape, and no actual scene"', N, 'meaning', 'Loosely follows: "Echoes the arc\'s shape, a beat or an outcome, and adapts no scene"', 'W15', False],
    ['notes', 'side_source', 54, 'The registry said the other work\'s name is only in the note\'s words. The writer refuses a note whose chapters field does not start with the work\'s name, so the name is stored',
     'Another work: its name and its medium', G, 'keep', 'Good news: only the medium is missing on the 54, not the name', '', False],

    # a series
    ['series', 'loose', 10, 'The series keeps its chapter positions as stored, but they are not an ordered line. Switched off for it: the order checks, the gap and tail audits, the continue healers, the series-wide position',
     'Unmapped: "Too loose an adaptation to tie to chapters"', D, 'label', 'Loosely mapped: "Episodes are tied to chapters, out of the source\'s order: no series-wide position or continue point"', 'W2', True],
    ['series', 'chapter', 365, 'The column\'s default: not ruled loose. It does not say a mapping exists: an anime-first series, a visual novel and a series still waiting all carry it',
     'Mapped: no meaning written', WI, 'add', 'Chapters is worked out, not stored: Mapped (positions exist), Loosely mapped, Nothing to map, Not mapped yet', 'W3', False],
    ['series', 'no relation set', 39, 'No adapted work is known: the source type is original, or the kind is not known yet. Outlaw Star\'s manga started before the broadcast, as a lead-in',
     'Anime-first: "The anime came first. A manga or novel made later adapts the anime"', D, 'meaning', 'Anime-first: "The anime is its own source. A manga made beside it or after it is not its source". A kind not known yet is its own value', 'W8', True],
    ['series', 'original', 39, 'The anime is its own source, a co-made media mix and a re-cut of earlier anime films included, each by my ruling',
     'Anime: "The story\'s first form is the anime itself"', N, 'meaning', 'Anime: "The anime is its own source"', 'W8', True],
    ['series', 'manga_status none', 95, 'No manga is attached to read a status from. That is by design on novels, visual novels and games: the status of a novel is not read at all today',
     'None: "No separate source: an anime-first series". And "None is wrong on 57 series"', D, 'add', 'None stays for no source. The 57 get "Not read yet". Outlaw Star, anime-first, keeps the status of its manga, which I ruled a sibling', 'W7', True],
    ['series', 'manga_status, on a light novel', None, 'Two writers disagree: one attaches the status of the manga made from the novel, the other attaches none. So on some light-novel series the status is the manga\'s, not the novel\'s',
     'Source status: "Is the source still coming out?"', WI, 'data', 'One rule: the status is of the source itself. The rows are counted and repaired with a dry run', 'W7', False],
    ['series', 'upcoming', 7, 'Nothing is airing and something is announced. That includes a series with seasons already aired',
     'Upcoming: "Announced, not aired"', WI, 'meaning', 'Upcoming: "A new season, or the series itself, is announced, and nothing is airing"', 'W15', False],
    ['series', 'finished', 365, 'Ended. Also what AniList calls cancelled, and any status the pull does not know',
     'Finished: no meaning written. Cancelled agreed as new', WI, 'data', 'Cancelled is read again from AniList\'s stored record. A status the pull does not know is flagged, never called finished', 'W15', False],
    ['series', 'staged', 34, 'Not in the list or the search, and reachable by its address. A series is public only with a filler list\'s page, a ruled type, or my ruling to publish',
     'Staged: "Held back until its types are classified"', N, 'meaning', 'Staged: "Not in the list or the search yet, and reachable by its address"', 'W15', False],
    ['series', 'locked', 0, 'Signed by me: routine rescans and research lists skip the series. Every writer and refresh still runs, and the census catches a value that drifts',
     'Locked: "Every value in the series is closed, however it was settled"', D, 'keep', 'The label says the lock I ruled on, which is not built. Today\'s code does less. The lock is built to the label in wave 4c', '', True],
    ['series', 'parallel', 1, 'Two official tellings of one outline that was never published, by my ruling. Dragon Ball Super only. The code\'s comments also say "parallel telling" for a loose series',
     'Parallel telling: "Both were made at the same time from the author\'s outline; neither adapts the other"', WI, 'meaning', 'Parallel telling: "Two official tellings of one outline that was never published, by my ruling". The other use of the phrase is cleaned out', 'W15', False],
    ['series', 'webtoon', 1, 'A webcomic from outside Japan, Korea and China. A Korean vertical-scroll comic is stored as manhwa',
     'Webtoon: no meaning written', D, 'meaning', 'Webtoon: "A webcomic from outside Japan, Korea and China"', 'W15', False],

    # type, format, relations
    ['what', 'anime_only, on an arc', 2, 'Studio padding that no other telling carries. A canon episode inside it is a conflict the census lists',
     'Anime alone: "Only the anime has it. It is still canon: the anime is one of the two tellings"', D, 'meaning', 'Anime alone: "Only the anime has it: studio padding. Its episodes are filler unless the author took them in"', 'W9', True],
    ['what', 'a series relation\'s direction', 186, 'Stored in both directions, and the kind points a different way by who wrote the row. A ruling removes only its own direction, so Naruto and Shippuden are each the other\'s sequel',
     'Series relation: "one direction stored"', D, 'data', 'One direction stored and the mirror worked out, as I already ruled. The rows are repaired with a dry run', 'W15', True],
    ['what', 'filler', 3380, 'Nothing in it from the source that counts. That takes in a rehash or a recap, and filler the source itself has',
     'Filler: "Added by the studio"', D, 'meaning', 'Filler: "No source material that counts: added by the studio". Recaps leave it when they are read (call 15)', 'W15', False],
    ['what', 'canon', 15930, 'From the source. Also studio-made canon: on an anime-first series, where material is accepted as canon, and on a parallel telling',
     'Canon: "From the source"', N, 'meaning', 'Canon: "From the source, or accepted as canon"', 'W15', False],
    ['what', 'mixed', 1055, 'A source share that counts and carries story, beside material the studio added. An episode with one source scene can still be filler',
     'Mixed: "Part source, part added by the studio"', WI, 'meaning', 'Mixed: "Part from the source that counts, part added by the studio"', 'W15', False],
    ['what', 'filler, on a related work', 368, 'Filler by rule for a recap, a work with an original story, or a crossover, whatever the series itself adapts',
     'Filler: "Added by the studio"', D, 'data', 'Read again in stage 4 under calls 8 and 15: a recap has no Type, and an anime-first series\' own film is not filler by rule', '', False],
    ['what', 'no standing, on a related work', 459, 'Five reasons: waiting for research, held for me, an alternative adaptation where the question does not apply, not fetched, a row its writer never types',
     'Not classified yet: "Nobody has looked"', D, 'add', 'The reason stored as a value: Waiting for research, Held for my ruling, Not a question, Not fetched', 'W12', False],
    ['what', 'season', 631, 'A run of a series: AniList\'s TV, TV short and ONA are all stored as a season',
     'Format: TV: "Broadcast on television"', WI, 'keep', 'Season stays the word for a part of a series. Its Format is read from AniList, a dry run first', 'W10', False],
    ['what', 'special, on a related work', 281, 'A catch-all: a related work AniList calls TV, TV short or ONA is stored as special too',
     'Special: "Outside the regular run"', WI, 'data', 'Related works take AniList\'s own format, a dry run first', 'W10', False],
    ['what', 'special, on an episode', 29, 'What AniList calls a special, or what I ruled one. The meaning as written fits every OVA and film too',
     'Special: "Outside the regular run"', WI, 'meaning', 'Special: "A one-off outside the numbered run, as AniList lists it or as I ruled"', 'W15', False],
    ['what', 'recap, on a related work', 72, 'What AniList relates as a summary or a compilation, or a title that matches a pattern, checked before movie. Nothing reads its content',
     'Recap: "The whole thing is a recap"', WI, 'keep', 'A compilation film is Format: Recap and no longer says film. Mine to keep or change', 'W11', False],
    ['what', 'parent', 24, 'The main series a spin-off or a side story hangs from',
     'Parent: "The main series a side story belongs to"', N, 'meaning', 'Parent: "The main series a side story or a spin-off belongs to"', 'W15', False],
    ['what', 'side_story, between series', 16, 'Two senses by who wrote the row: mine is "the same events from another point of view"; AniList\'s is broader',
     'Side story: "A side story of its parent"', WI, 'meaning', 'Side story: "The same events from another point of view, where I ruled it; AniList\'s broader sense where it wrote the row"', 'W15', False],
    ['what', 'side_source, on an arc', 1, 'Another licensed work, named in the note. The one row today is a film',
     'From a film: "The arc retells a film"', N, 'label', 'From another work, the same words as on a part of an episode', 'W9', False],
    ['what', 'anime_only, on an episode', 19, 'Inside an arc both tell, the anime has an event the manga does not. It is canon. Padding carries no such row',
     'No manga version: "The manga does not have this event"', WI, 'meaning', 'No manga version: "Inside an arc both tell, the anime has an event the manga does not. Canon"', 'W15', False],
    ['what', 'remake', 6, 'A re-adaptation that replaces the earlier one. It holds Dragon Ball Kai today',
     'Remake: no meaning written. Re-edit, new, names Kai as its example', G, 'data', 'Kai moves from Remake to Re-edit by my ruling when Re-edit is built', '', False],

    # where a value came from
    ['from', 'wiki, on a chapter position', 5, 'Five positions of Berserk, researched by hand from the Berserk fan wiki. They are research tier, and the pipeline protects them from a script\'s rows',
     'Source: Wikipedia, Certainty: Derived', D, 'meaning', 'Source: A fan wiki (the Berserk Wiki). Certainty: Researched', 'W15', True],
    ['from', 'healer', 2693, 'Worked out by our own walk over the positions we store, of any tier. No source is read. Rewritten or cleared on every pass',
     'Derived: "Read straight from a source by a script"', D, 'add', 'A Certainty value of its own: "Worked out: computed by a script from our own stored values"', 'W5', False],
    ['from', 'manual, on an episode row', 64, 'A list kept in one of my rulings maps, minted by its own script. The ruling names its source: a filler list\'s page and research',
     'Ruled: "A list of mine: no source to name"', D, 'meaning', 'Certainty: Ruled, with the source the ruling cites', 'W15', False],
    ['from', 'manual, on a chapter position', 4819, 'Research tier: written by any apply (a research batch, a repair, a ruling\'s apply, a promoted MangaUpdates pin), never re-derived. No rulings map holds a chapter position',
     'Researched or Ruled: "Ruled where one of my rulings maps holds the position"', WI, 'meaning', 'Researched, all of them. Ruled is written from here on, when a ruling of mine sets a position', 'W15', False],
    ['from', 'manual, on a continue point', 899, 'Frozen: no healer may overwrite it. It includes values the walk worked out, frozen when the curated continues were converted on 2026-09-07',
     'Researched or Ruled', WI, 'keep', 'What the word says is "frozen", a right. It stays as "Written by"; the split is not in anything stored', 'W6', False],
    ['from', 'research, on a note', 3148, 'Any note my rulings map did not write. That includes notes a script wrote from Anime Filler Guide\'s chart',
     'Researched: "Settled by reading several sources"', WI, 'data', 'The script\'s own notes become Derived, told apart by how their text opens. A dry run first', 'W15', False],
    ['from', 'wiki, on a related work', 39, 'A row owned by the watch-order script: a between-episodes entry from any source, its fields from my rulings maps',
     'Source: Wikipedia', WI, 'meaning', 'Its source is read from the entry\'s own record, not assumed', 'W15', False],
    ['from', 'halo', 815, 'A row reached through AniList\'s relation links. Its identity, relation and format are AniList\'s; its Type comes from a rule or my ruling',
     'Source: AniList', N, 'meaning', 'The row\'s Source is AniList; its Type carries its own Certainty. A value, not a row, says where it came from', 'W6', False],
    ['from', 'wikipedia, on a volume boundary', 3012, 'Rows the volumes script owns. Some are Anime Filler Guide\'s, stored before 2026-12-12 under the column\'s default',
     'Source: Wikipedia', WI, 'data', 'The healer for those rows is written. Its dry run comes to me', '', False],
    ['from', 'every one of these words', None, 'Each also says which writer may overwrite or delete the row: a script\'s rows are wiped and read again, research and rulings are never touched, each writer removes only its own. Two answers, Source and Certainty, cannot hold that',
     'One list of sources, and Certainty', G, 'keep', 'Three things, kept apart: Source and Certainty for a reader, and "Written by" for the machinery, which keeps today\'s words', 'W6', True],
]

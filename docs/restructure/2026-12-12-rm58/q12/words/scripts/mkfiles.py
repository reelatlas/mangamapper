"""Write sets.jsonl, crossings.jsonl, questions.jsonl; then check every row id they name exists."""
import json, os

PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = lambda *a: {'word': a[0], 'means': a[1], 'stored': a[2]}

sets = [
 dict(set='EpisodeType', sorts='an episode', words=[W('canon', 'adapts the identified source (T27)', 15930), W('mixed', 'a substantial share is source, the rest original (T28)', 1055), W('filler', 'no weight-bearing source share (T27, T28)', 3380)],
      held_by='constraint episodes_type_check; type EpisodeType; T27', stored_in='episodes.type', shown_as='the literal words in strip spans and badges (MappingStrip.tsx SPAN_LABELS, MangaMappingDisplay.tsx KIND)', rows=['w-1', 'w-69']),
 dict(set='TypeBadgeKind', sorts='an episode', words=[W('canon', 'as stored', None), W('mixed', 'as stored', None), W('filler', 'as stored', None), W('source_only', 'the unadapted source tail, drawn as the registry tailBadge ({noun} only)', 0)],
      held_by='a type', stored_in='nowhere: display only', shown_as='TypeBadge.tsx; tailBadge from SOURCE_KINDS', rows=['w-83']),
 dict(set='FORMATS', sorts='an episode', words=[W('tv', 'inside a season component', 20122), W('ova', 'an OVA', 180), W('special', 'a special', 29), W('movie', 'a film', 15), W('recap', 'the whole episode is a recap', 1), W('null', 'no component covers it (format_missing)', 18)],
      held_by='constraint (episode_format migration); FORMATS type; T29', stored_in='episodes.format', shown_as=None, rows=['w-2', 'w-73', 'w-89']),
 dict(set='ANNOTATION_KINDS', sorts='an annotation', words=[W('rearranged', 'source out of order', 1081), W('divergence', 'departs from the source it adapts', 845), W('partial', 'part of its chapters', 622), W('graft', 'scenes from elsewhere woven in', 304), W('abridged', 'compresses source', 245), W('adopted', 'outside the source, ruled canon; basis required', 122), W('side_story', 'a side story outside the mainline', 116), W('loose_parallel', 'tracks a source arc without adapting it', 85), W('side_source', 'adapts a work other than the source', 54), W('recap', 'a weightless retold segment', 29), W('retconned', 'later dropped from canon', 17), W('chain_source', 'another work on the reading chain, position-less', 14), W('unverified', 'a chapter whose share is unsized', 4)],
      held_by='constraint episode_annotations_kind_check; ANNOTATION_KINDS; T26, A43', stored_in='episode_annotations.kind',
      shown_as='adopted and side_source only, as offSource: no mapping, the honest dash (assemble.ts toEpisodes); the other eleven are not drawn', rows=['w-3', 'w-24', 'w-31', 'w-32', 'w-87', 'w-95']),
 dict(set='ADOPTED_BASES', sorts='an annotation', words=[W('author', "the source's author's act", 60), W('studio', "the studio's act", 1), W('community', 'community acceptance', 61)],
      held_by='constraint; ADOPTED_BASES type; T26', stored_in='episode_annotations.basis', shown_as=None, rows=['w-4', 'w-94']),
 dict(set='annotation origin', sorts='an annotation', words=[W('research', 'landed by research', 3148), W('ruling', 'from a typed ruling map', 390)],
      held_by='constraint', stored_in='episode_annotations.origin', shown_as=None, rows=['w-4', 'w-96']),
 dict(set='anchor source (tier)', sorts='an anchor', words=[W('manual', 'research tier', 4819), W('afg', 'AFG chart', 4519), W('afg-continua', 'AFG continue table', 54), W('mu', 'MangaUpdates frontier', 18), W('wiki', 'Wikipedia, research tier', 5)],
      held_by='constraint (afg_continua_source migration); A24 prose', stored_in='chapter_anchors.source', shown_as=None, rows=['w-5', 'w-104', 'w-63']),
 dict(set='continue_kind', sorts='a continue point', words=[W('open', 'END chapter still open', 2636), W('walk', 'END + 1 stepped over finished chapters', 391), W('hole', 'a chapter this episode jumped over', 345), W('post_series', 'after the finale', 206), W('parity', 'retired by C6, outside the set', 11), W('null', 'no stored continue', 5826)],
      held_by='C6; STORED_CONTINUE_KINDS type; no constraint', stored_in='chapter_anchors.continue_kind', shown_as=None, rows=['w-6', 'w-67', 'w-92', 'w-63', 'w-88']),
 dict(set='ContinueSource', sorts='a continue point', words=[W('healer', 'the coverage healer', 2694), W('manual', 'curated', 899), W('source', 'afg-continua parsed', 0)],
      held_by='constraint; type', stored_in='chapter_anchors.continue_source', shown_as=None, rows=['w-21', 'w-68']),
 dict(set='ALIGNMENTS', sorts='an episode', words=[W('divergent', "this episode's telling of a shared node departs from the manga's", 43), W('anime_only', 'no manga counterpart (timeline B or D)', 19), W('aligned', 'same telling', 1), W('manga_only', 'manga with no episode', 0)],
      held_by='constraint; ALIGNMENTS type; A46, T30', stored_in='episode_correspondence.alignment', shown_as=None, rows=['w-7', 'w-48', 'w-45', 'w-88']),
 dict(set='arc kind', sorts='a series', words=[W('shared', 'both tellings', 4), W('anime_only', 'anime-only arc', 2), W('side_source', 'an arc from another work', 1), W('manga_only', 'manga-only arc', 1)],
      held_by='constraint; A46', stored_in='series_arcs.kind', shown_as=None, rows=['w-12', 'w-47', 'w-98', 'w-88']),
 dict(set='watch-order kind', sorts='a related work', words=[W('movie', 'a film', 300), W('special', 'a special', 281), W('ova', 'an OVA', 198), W('recap', 'a recap or compilation', 72), W('null', 'unknown (watch_order_kind_missing)', 3)],
      held_by='T29 prose only; the column has no check', stored_in='watch_order_entries.kind', shown_as='carried as WatchOrderEntry.kind for labeled entries (anime.ts); its drawing not read', rows=['w-8', 'w-73']),
 dict(set='related-work standing', sorts='a related work', words=[W('filler', 'as the episode word', 368), W('canon', 'as the episode word', 17), W('mixed', 'as the episode word', 10), W('null', 'unruled', 459)],
      held_by='constraint (related_works migration); I45', stored_in='watch_order_entries.standing', shown_as=None, rows=['w-9', 'w-70', 'w-88']),
 dict(set='related-work relation', sorts='a related work', words=[W('SIDE_STORY', "AniList's relation", 407), W('SEQUEL', "AniList's relation", 87), W('OTHER', "AniList's relation", 85), W('slash composites', 'several relations joined, e.g. ALTERNATIVE/SEQUEL 9', None)],
      held_by='nothing', stored_in='watch_order_entries.relation', shown_as=None, rows=['w-10']),
 dict(set='related-work origin', sorts='a related work', words=[W('halo', 'sync-related-works wrote it', 815), W('wiki', 'sync-watch-order wrote it', 39), W('ruling', 'a ruling wrote it', 0)],
      held_by='constraint', stored_in='watch_order_entries.origin', shown_as=None, rows=['w-20', 'w-71']),
 dict(set='ComponentKind', sorts='a series', words=[W('season', 'a TV season', 631), W('ova', 'an OVA', 54), W('movie', 'a film', 29), W('special', 'a special', 24)],
      held_by='constraint; ComponentKind type', stored_in='series_components.kind', shown_as=None, rows=['w-13', 'w-72']),
 dict(set='series relation kind', sorts='a series', words=[W('sequel', 'AniList, verbatim', 50), W('alternative', 'AniList', 44), W('prequel', 'AniList', 28), W('parent', 'AniList', 24), W('spin_off', 'AniList', 18), W('side_story', 'AniList', 16), W('remake', 'AniList', 6)],
      held_by='nothing', stored_in='series_relations.kind', shown_as=None, rows=['w-11', 'w-74']),
 dict(set='SOURCE_KINDS', sorts='a series', words=[W('manga', 'JP manga', 276), W('light_novel', 'novel, volume unit', 44), W('original', 'the anime is the source', 39), W('visual_novel', 'no instrument', 9), W('video_game', 'no instrument', 4), W('manhwa', 'KR', 2), W('webtoon', 'webcomic by origin', 1)],
      held_by='constraint series_source_type_check; SOURCE_KINDS registry; T25', stored_in='series.source_type', shown_as="tailBadge '{noun} only' and the series label ('studio original')", rows=['w-14', 'w-84', 'w-83']),
 dict(set='MANGA_STATUS_VALUES', sorts='a series', words=[W('finished', "attached publication finished", 209), W('none', 'no source publication attached', 95), W('publishing', 'attached publication running', 71), W('hiatus', 'on hiatus', 0)],
      held_by='constraint series_manga_status_check; T22', stored_in='series.manga_status', shown_as='hasManga, which gates the library read-progress fields (SeriesCard.tsx)', rows=['w-15', 'w-54', 'w-56', 'w-82']),
 dict(set='SOURCE_RELATIONS', sorts='a series', words=[W('adaptation', 'the anime adapts its source', 335), W('parallel', 'a parallel telling of one outline (I40)', 1), W('null', 'no source', 39)],
      held_by='constraint; type; I40', stored_in='series.source_relation', shown_as=None, rows=['w-16', 'w-51']),
 dict(set='mapping mode', sorts='a series', words=[W('chapter', 'chapter mapping meaningful', 365), W('loose', 'no chapter mapping meaningful', 10)],
      held_by='constraint; mapping-modes map', stored_in='series.mapping_mode', shown_as="'// loose_adaptation' in the position row (InlinePositionRow.tsx)", rows=['w-17', 'w-58']),
 dict(set='Visibility', sorts='a series', words=[W('public', 'types come from a classifier or a ruling', 341), W('staged', 'default types, hidden from list and search', 34)],
      held_by='constraint; deriveVisibility', stored_in='series.visibility', shown_as='staged series absent from list and search', rows=['w-17', 'w-78']),
 dict(set='MINTERS', sorts='an episode', words=[W('afl', 'AFL', 16611), W('stitch', 'stitched', 1650), W('wiki', 'Wikipedia', 1366), W('anilist', 'AniList', 650), W('manual', 'a ruled grid', 64), W('afg', 'AFG', 24)],
      held_by='constraint (episode_minted_by migration); MINTERS', stored_in='episodes.minted_by', shown_as=None, rows=['w-18']),
 dict(set='boundary source', sorts='a source', words=[W('wikipedia', 'Wikipedia volume list', 3012), W('research', 'researched', 182)],
      held_by='nothing read', stored_in='volume_boundaries.source', shown_as=None, rows=['w-19']),
]

X = lambda sets_, how, case, rows: dict(sets=sets_, how=how, case=case, rows=rows)
crossings = [
 X(['ANNOTATION_KINDS', 'EpisodeType'], 'one_word_two_meanings', 'divergence marks a faithful alteration on a canon row (T28) and a studio departure on a filler row (T27): blood-blockade-battlefront 12 is filler + divergence; 28 series carry both', ['w-22', 'w-23', 'w-24', 'w-25', 'w-26', 'w-41']),
 X(['ANNOTATION_KINDS', 'ALIGNMENTS'], 'one_word_two_meanings', 'divergence (annotation) and divergent (alignment) on the same row 20 times on dragon-ball-super', ['w-46', 'w-48']),
 X(['FORMATS', 'ANNOTATION_KINDS', 'watch-order kind'], 'one_word_two_meanings', 'recap is a whole episode in format (clannad-after-story 24, filler, no recap annotation), a weightless segment in annotations (my-hero-academia 160 canon + recap), a related work in watch order (72, all filler)', ['w-27', 'w-105', 'w-28', 'w-97', 'w-29', 'w-30', 'w-31']),
 X(['FORMATS', 'ComponentKind'], 'derived_one_from_other', 'T29: format is the containing component kind, season read as tv; components have no recap, so the one recap format is a ruling', ['w-73', 'w-72', 'w-2', 'w-13']),
 X(['FORMATS', 'watch-order kind'], 'same_thing_two_sets', 'ova / special / movie / recap sort an episode row in episodes.format and a related work in watch_order_entries.kind; only the first has a check', ['w-2', 'w-8']),
 X(['EpisodeType', 'related-work standing'], 'same_thing_two_sets', 'the canon / mixed / filler words under two column names, type and standing; 72 watch-order recaps are filler by rule', ['w-1', 'w-9', 'w-70']),
 X(['ANNOTATION_KINDS', 'EpisodeType'], 'derived_one_from_other', 'offSource is worked out from adopted or side_source (T14, T26) and nulls the mapping', ['w-32', 'w-33', 'w-93']),
 X(['ANNOTATION_KINDS', 'anchor source (tier)'], 'shown_differently_than_stored', 'rurouni-kenshin-2023 34: canon + adopted + graft with an afg anchor at ch 81; the app draws no chapter. T26 says an adoption puts material into the source line, T14 that adopted rows have no counterpart', ['w-34', 'w-35', 'w-93', 'w-33']),
 X(['ANNOTATION_KINDS'], 'derived_one_from_other', 'chain_source is position-less by T26 but not in the app off-source set; no chain_source row has an anchor, so nothing differs on screen today', ['w-39', 'w-40']),
 X(['ANNOTATION_KINDS', 'EpisodeType', 'ALIGNMENTS'], 'derived_one_from_other', 'side_source without adopted forces filler unless a weight-bearing tie stands: beelzebub 49 and fullmetal-alchemist 37 (side_story), dragon-ball-super 6 (correspondence); all three hold', ['w-36', 'w-37', 'w-38']),
 X(['EpisodeType', 'anchor source (tier)'], 'value_outside_its_set', 'an anchor on a filler row against A1: blood-blockade-battlefront 12 (manual ch 14), my-dress-up-darling 13 (afg ch 47); the app hides both', ['w-41', 'w-42', 'w-33']),
 X(['EpisodeType', 'ANNOTATION_KINDS', 'anchor source (tier)'], 'value_outside_its_set', '59 anchors and 31 annotations are keyed to episode numbers with no episode row, so no type stands beside them (to-love-ru, we-never-learn-bokuben, one-piece-log-fish-man-island-saga)', ['w-43', 'w-44']),
 X(['ALIGNMENTS', 'arc kind'], 'same_thing_two_sets', 'anime_only and manga_only sort an episode in correspondence and an arc in series_arcs (dragon-ball-super Copy-Vegeta arc)', ['w-47', 'w-48', 'w-98']),
 X(['arc kind', 'ANNOTATION_KINDS'], 'same_thing_two_sets', "side_source sorts an arc (Resurrection 'F') and an annotation", ['w-98', 'w-3']),
 X(['ALIGNMENTS', 'EpisodeType'], 'one_word_two_meanings', 'anime_only alignment sits on 11 canon, 4 mixed and 4 filler rows: it does not tell timeline B from D; the type does (T30)', ['w-45', 'w-49']),
 X(['SOURCE_RELATIONS', 'SOURCE_KINDS'], 'derived_one_from_other', 'source_relation is null exactly on the 39 originals (deriveSourceRelation)', ['w-50', 'w-51']),
 X(['MANGA_STATUS_VALUES', 'SOURCE_KINDS'], 'same_thing_two_sets', 'whether there is a source to read: saga-of-tanya-the-evil is light_novel with none (57 such); outlaw-star is original with publishing; the app reads hasManga in the library, hasInstrument on the card', ['w-52', 'w-53', 'w-54', 'w-55', 'w-56', 'w-102']),
 X(['MANGA_STATUS_VALUES'], 'derived_one_from_other', 'manga_status none and a null source_origin_country fall on the same 95 series (both read from the picked manga node, reasoned)', ['w-57']),
 X(['mapping mode', 'SOURCE_RELATIONS'], 'one_word_two_meanings', "the app calls loose a 'parallel telling'; parallel is a source_relation of one series, dragon-ball-super, which is mapping_mode chapter", ['w-58', 'w-59', 'w-16']),
 X(['mapping mode', 'anchor source (tier)'], 'shown_differently_than_stored', 'to-love-ru 44 holds a manual anchor at ch 162 on a loose series; 47 such; the app drops the latest-known position on loose but not the per-episode mapping', ['w-60', 'w-61', 'w-103']),
 X(['continue_kind', 'EpisodeType'], 'shown_differently_than_stored', 'a-couple-of-cuckoos 24 stores continue_kind hole; the app never reads continue_kind and draws continue-from as coverage + 1', ['w-99', 'w-63', 'w-64', 'w-88']),
 X(['continue_kind'], 'value_outside_its_set', 'parity on rosario-vampire 1 to 12, manual; the column has no constraint', ['w-66', 'w-67', 'w-92']),
 X(['continue_kind', 'ContinueSource'], 'value_outside_its_set', 'four anchors carry a continue_source with no continue_kind, all on loose series', ['w-65']),
 X(['EpisodeType', 'Visibility', 'MINTERS'], 'one_word_two_meanings', 'canon is a classified standing on public series and the unclassified default on staged ones: attack-on-titan-lost-girls 1 is canon, manual; all 258 staged rows are canon', ['w-77', 'w-78', 'w-101']),
 X(['Visibility', 'EpisodeType'], 'derived_one_from_other', 'visibility is worked out from whether a classifier or a ruling typed the rows (deriveVisibility)', ['w-78']),
 X(['EpisodeType'], 'value_outside_its_set', "T17 still pads originals with anime-only-canon; the app pads canon; the constraint holds three values", ['w-79', 'w-80', 'w-69']),
 X(['MANGA_STATUS_VALUES'], 'value_outside_its_set', "T21 still says manga_status 'anime_only'; the migration rewrote it to none", ['w-81', 'w-82']),
 X(['TypeBadgeKind', 'SOURCE_KINDS'], 'derived_one_from_other', 'source_only is never stored: it is drawn from the registry tailBadge where the source runs ahead', ['w-83', 'w-84']),
 X(['EpisodeType', 'SOURCE_KINDS'], 'one_word_two_meanings', 'mixed is canon plus original relative to the source, yet on an original the anime is its own source: yu-gi-oh-gx 5 is mixed (70 such rows on six originals)', ['w-84', 'w-85', 'w-86', 'w-100']),
 X(['ANNOTATION_KINDS', 'related-work relation', 'series relation kind'], 'one_word_two_meanings', "side_story is an episode's annotation and AniList's relation for a related work", ['w-90', 'w-10', 'w-11']),
 X(['related-work relation', 'series relation kind'], 'same_thing_two_sets', "AniList's relation stored upper-case with composites in watch order, lower-case verbatim in series_relations; neither checked", ['w-10', 'w-11', 'w-74']),
 X(['annotation origin', 'related-work origin'], 'one_word_two_meanings', 'origin is how a fact was settled (ruling / research) on annotations, correspondence and arcs, and which writer made the row (wiki / halo / ruling) on watch order', ['w-96', 'w-71', 'w-20']),
 X(['boundary source', 'anchor source (tier)', 'MINTERS'], 'same_thing_two_sets', 'Wikipedia is wikipedia in volume_boundaries.source and wiki in anchors and minted_by', ['w-19', 'w-5', 'w-18']),
 X(['boundary source', 'anchor source (tier)', 'annotation origin'], 'same_thing_two_sets', 'a researched value is research in volume_boundaries and annotation origin, manual in chapter_anchors.source', ['w-19', 'w-5', 'w-96']),
]

Q = lambda rule, q, ex, ways, rows: dict(rule=rule, question=q, example=ex, ways=ways, rows=rows)
questions = [
 Q('T28', 'Should one word, divergence, mark both a faithful alteration on a canon row and a studio departure on a filler row?', 'blood-blockade-battlefront 12: filler + divergence; 430 canon and 282 filler rows carry it', ['keep one word, read with the type', 'two kinds, one per meaning', 'keep it and say the meaning in the note'], ['w-22', 'w-23', 'w-24', 'w-25', 'w-26', 'w-41']),
 Q('T14', 'When an adopted row also has a stored anchor, should the screen show its chapter?', 'rurouni-kenshin-2023 34: canon + adopted + graft, afg anchor ch 81, drawn with no chapter', ['hide it, as now (T14)', 'show the anchor where one stands', 'remove the anchor'], ['w-34', 'w-35', 'w-93', 'w-32']),
 Q('T22', 'Which word should decide whether a series has a source to read: manga_status or source_type?', 'saga-of-tanya-the-evil: light_novel, manga_status none, so the library takes no read volume', ['source_type everywhere (hasInstrument)', 'manga_status everywhere', 'keep both, each where it is'], ['w-52', 'w-54', 'w-55', 'w-56', 'w-102']),
 Q('C6', 'Should the stored continue kinds reach the screen, or stay data-side while the app works out continue-from itself?', 'a-couple-of-cuckoos 24: continue_kind hole, END 60; the app draws coverage + 1', ['stay data-side', 'the app reads the stored continue', 'draw the kind as a note'], ['w-99', 'w-63', 'w-64', 'w-6']),
 Q('T30', "Should loose keep the label 'parallel telling' when parallel is also a source relation?", 'to-love-ru: loose, 17 anchors; dragon-ball-super: parallel, mapping_mode chapter', ['keep both as they are', 'one word for each, kept apart', 'fold loose into source_relation'], ['w-58', 'w-59', 'w-60', 'w-103']),
 Q('T27', 'What does mixed mean on a series whose source is the anime itself?', 'yu-gi-oh-gx 5: mixed on source_type original; 70 such rows on six series', ['as stored, AFL mixed taken as is', 'canon by the source kind, as anime_canon is', 'a ruling per series'], ['w-85', 'w-86', 'w-84', 'w-100']),
 Q('T17', 'Should a default canon on a staged series be told apart from a classified canon in the data?', 'attack-on-titan-lost-girls 1: canon, manual, on a staged series; all 258 staged rows are canon', ['visibility alone tells them apart, as now', 'a per-row provenance the app reads', 'no type until classified'], ['w-77', 'w-78', 'w-101']),
 Q('T29', 'Should recap as a whole episode (format), as a segment (annotation) and as a related work (watch order) stay three facts?', 'clannad-after-story 24: format recap, filler, no recap annotation; my-hero-academia 160: canon + recap annotation', ['three facts, as now', 'a recap format implies a recap annotation', 'one set for recap'], ['w-27', 'w-105', 'w-97', 'w-29']),
]

ids = {json.loads(l)['id'] for l in open(os.path.join(PAD, 'rows.jsonl'))}
bad = [r for f in (sets, crossings, questions) for x in f for r in x['rows'] if r not in ids]
hows = {'same_thing_two_sets', 'one_word_two_meanings', 'value_outside_its_set', 'derived_one_from_other', 'shown_differently_than_stored'}
badhow = [c['how'] for c in crossings if c['how'] not in hows]
names = {s['set'] for s in sets}
badset = [n for c in crossings for n in c['sets'] if n not in names]
for name, rows_ in (('sets', sets), ('crossings', crossings), ('questions', questions)):
    with open(os.path.join(PAD, name + '.jsonl'), 'w') as f:
        for x in rows_:
            f.write(json.dumps(x, ensure_ascii=False) + '\n')
print(f'sets {len(sets)} crossings {len(crossings)} questions {len(questions)}; unknown row ids {bad}; bad how {badhow}; unknown set names {badset}')

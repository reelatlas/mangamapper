"""Write rows.jsonl. Code rows find their own line from the quote's first part."""
import json, os

PAD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = '/Users/sean/Projects/mangamapper/'
DATE = '2026-12-12'
rows = []


def line_of(path, quote):
    first = quote.split('...')[0].strip()
    with open(path, encoding='utf-8') as f:
        for i, l in enumerate(f, 1):
            if first in l:
                return i
    raise SystemExit(f'not found in {path}: {first!r}')


def code(claim, rel, quote, check, level='measured', kind='code'):
    p = R + rel
    rows.append(dict(claim=claim, kind=kind, source=p, line=line_of(p, quote), quote=quote, saved=None,
                     date=DATE, level=level, check=check))


def data(claim, script, saved, quote, check, level='measured'):
    p = os.path.join(PAD, saved)
    for part in quote.split('...'):
        if part.strip() not in open(p).read():
            raise SystemExit(f'not in {saved}: {part!r}')
    rows.append(dict(claim=claim, kind='data', source=os.path.join(PAD, 'scripts', script), line=None, quote=quote,
                     saved=p, date=DATE, level=level, check=check))


C = 'counts.py'; X = 'cross.py'; F = 'follow.py'
ck = 'rerun the script over a fresh pull'
# ---- stored counts, one set a row (w-1 .. w-24)
data('episodes.type holds three values: canon 15,930, filler 3,380, mixed 1,055.', C, 'data/counts.txt',
     'episodes.type canon 15930...episodes.type filler 3380...episodes.type mixed 1055', ck)
data('episodes.format holds tv 20,122, ova 180, special 29, movie 15, recap 1 and 18 nulls.', C, 'data/counts.txt',
     'episodes.format tv 20122...episodes.format ova 180...episodes.format special 29...episodes.format None 18...episodes.format movie 15...episodes.format recap 1', ck)
data('episode_annotations.kind holds all 13 kinds, from rearranged 1,081 down to unverified 4.', C, 'data/counts.txt',
     'annotations.kind rearranged 1081...annotations.kind divergence 845...annotations.kind partial 622...annotations.kind graft 304...annotations.kind abridged 245...annotations.kind adopted 122...annotations.kind side_story 116...annotations.kind loose_parallel 85...annotations.kind side_source 54...annotations.kind recap 29...annotations.kind retconned 17...annotations.kind chain_source 14...annotations.kind unverified 4', ck)
data('episode_annotations.basis is set on 122 rows (community 61, author 60, studio 1), the same count as the 122 adopted rows; origin is research 3,148, ruling 390.', C, 'data/counts.txt',
     'annotations.basis community 61...annotations.basis author 60...annotations.basis studio 1...annotations.origin research 3148...annotations.origin ruling 390', ck)
data('chapter_anchors.source holds manual 4,819, afg 4,519, afg-continua 54, mu 18, wiki 5.', C, 'data/counts.txt',
     'anchors.source manual 4819...anchors.source afg 4519...anchors.source afg-continua 54...anchors.source mu 18...anchors.source wiki 5', ck)
data('chapter_anchors.continue_kind holds open 2,636, walk 391, hole 345, post_series 206 and the retired parity on 11 rows; 5,826 are null.', C, 'data/counts.txt',
     'anchors.continue_kind None 5826...anchors.continue_kind open 2636...anchors.continue_kind walk 391...anchors.continue_kind hole 345...anchors.continue_kind post_series 206...anchors.continue_kind parity 11', ck)
data('episode_correspondence.alignment holds divergent 43, anime_only 19, aligned 1; origin is research on all 63.', C, 'data/counts.txt',
     'correspondence.alignment divergent 43...correspondence.alignment anime_only 19...correspondence.alignment aligned 1...correspondence.origin research 63', ck)
data('watch_order_entries.kind holds movie 300, special 281, ova 198, recap 72 and 3 nulls.', C, 'data/counts.txt',
     'watch.kind movie 300...watch.kind special 281...watch.kind ova 198...watch.kind recap 72...watch.kind None 3', ck)
data('watch_order_entries.standing uses the episode words: null 459, filler 368, canon 17, mixed 10.', C, 'data/counts.txt',
     'watch.standing None 459...watch.standing filler 368...watch.standing canon 17...watch.standing mixed 10', ck)
data('watch_order_entries.relation stores AniList upper-case relations and slash-joined composites (SIDE_STORY 407, SEQUEL 87, ALTERNATIVE/SEQUEL 9, SIDE_STORY/ALTERNATIVE/SEQUEL 6).', C, 'data/counts.txt',
     'watch.relation SIDE_STORY 407...watch.relation SEQUEL 87...watch.relation ALTERNATIVE/SEQUEL 9...watch.relation SIDE_STORY/ALTERNATIVE/SEQUEL 6', ck)
data('series_relations.kind stores the same AniList relations lower-case, with remake, which watch_order_entries never carries (sequel 50, alternative 44, side_story 16, remake 6).', C, 'data/counts.txt',
     'relations.kind sequel 50...relations.kind alternative 44...relations.kind side_story 16...relations.kind remake 6', ck)
data('series_arcs.kind holds shared 4, anime_only 2, side_source 1, manga_only 1, all origin ruling.', C, 'data/counts.txt',
     'arcs.kind shared 4...arcs.kind anime_only 2...arcs.kind side_source 1...arcs.kind manga_only 1...arcs.origin ruling 8', ck)
data('series_components.kind holds season 631, ova 54, movie 29, special 24.', C, 'data/counts.txt',
     'components.kind season 631...components.kind ova 54...components.kind movie 29...components.kind special 24', ck)
data('series.source_type holds manga 276, light_novel 44, original 39, visual_novel 9, video_game 4, manhwa 2, webtoon 1.', C, 'data/counts.txt',
     'series.source_type manga 276...series.source_type light_novel 44...series.source_type original 39...series.source_type visual_novel 9...series.source_type video_game 4...series.source_type manhwa 2...series.source_type webtoon 1', ck)
data('series.manga_status holds finished 209, none 95, publishing 71.', C, 'data/counts.txt',
     'series.manga_status finished 209...series.manga_status none 95...series.manga_status publishing 71', ck)
data('series.source_relation holds adaptation 335, parallel 1, null 39.', C, 'data/counts.txt',
     'series.source_relation adaptation 335...series.source_relation None 39...series.source_relation parallel 1', ck)
data('series.mapping_mode holds chapter 365 and loose 10; visibility public 341 and staged 34.', C, 'data/counts.txt',
     'series.mapping_mode chapter 365...series.mapping_mode loose 10...series.visibility public 341...series.visibility staged 34', ck)
data('episodes.minted_by holds afl 16,611, stitch 1,650, wiki 1,366, anilist 650, manual 64, afg 24.', C, 'data/counts.txt',
     'episodes.minted_by afl 16611...episodes.minted_by stitch 1650...episodes.minted_by wiki 1366...episodes.minted_by anilist 650...episodes.minted_by manual 64...episodes.minted_by afg 24', ck)
data('volume_boundaries.source spells Wikipedia in full (wikipedia 3,012) beside research 182.', C, 'data/counts.txt',
     'vb.source wikipedia 3012...vb.source research 182', ck)
data('watch_order_entries.origin holds halo 815 and wiki 39; related_work_external_ids.registered_by holds halo 1,535 and adoption 33.', C, 'data/counts.txt',
     'watch.origin halo 815...watch.origin wiki 39...rwext.registered_by halo 1535...rwext.registered_by adoption 33', ck)
data('chapter_anchors.continue_source holds healer 2,694 and manual 899; 5,822 are null.', C, 'data/counts.txt',
     'anchors.continue_source None 5822...anchors.continue_source healer 2694...anchors.continue_source manual 899', ck)

# ---- crossings in the data (w-22 ..)
data('divergence is stored on 282 filler rows, 430 canon rows and 133 mixed rows.', X, 'data/cross.txt',
     'annotation divergence on type canon: 430...annotation divergence on type filler: 282...annotation divergence on type mixed: 133', ck)
data('divergence on filler rows spans 47 series, and 28 series carry it on both canon and filler rows.', F, 'data/follow.txt',
     'divergence on filler rows, series count: 47...series with divergence on both canon and filler: 28', ck)
code('The annotation list defines divergence as a departure from the source the episode adapts.', 'scripts/ingest/lib/annotations.ts',
     "'divergence', // the episode departs from the source material it adapts", 'open the file at the line')
code('T28 makes divergence the mark of a canon row: faithful alterations keep the row canon.', 'scripts/ingest/lib/ledger/t.ts',
     "alterations, cuts, reorders and omissions of the source's own events keep the row CANON as long as the telling stays faithful to the source — they are `divergence` / `abridged` / `rearranged` annotations", 'read T28 statement')
code('T27 records that studio endings were flipped to filler and marked divergence, the second meaning.', 'scripts/ingest/lib/ledger/t.ts',
     'the A-7 endings → filler + divergence on the review list', 'read T27 why')
data('episodes.format recap is on one row, clannad-after-story 24, which carries no recap annotation.', X, 'data/cross.txt',
     "episodes.format recap: [('clannad-after-story', 24)]...episodes with format recap: their annotation kinds: [[]]", ck)
data('The 29 recap annotations sit on tv-format rows: 16 filler, 8 canon, 5 mixed.', X, 'data/cross.txt',
     "annotation recap rows by type: {'canon': 8, 'filler': 16, 'mixed': 5}...annotation recap rows by format: {'tv': 29}", ck)
data('Every recap in watch_order_entries is filler (72 of 72).', X, 'data/cross.txt', "watch recap standing: {'filler': 72}", ck)
code('T8 types a recap with nothing new as filler.', 'scripts/ingest/lib/ledger/t.ts',
     'An episode that re-stages chapters already animated earlier and adds nothing new (a recap, a re-run, a rehash) adapts zero canon and is typed filler.', 'read T8')
code('The recap annotation means a weightless segment of retold material, not a whole episode.', 'scripts/ingest/lib/annotations.ts',
     "'recap', // T28 (2026-09-04): re-shown / retold material of chapters already covered — weightless in the standing", 'open the file at the line')
code('The app marks a row off-source from exactly two annotation kinds, adopted and side_source.', 'src/data/catalog/assemble.ts',
     "const off = new Set(annotations.filter((a) => a.kind === 'adopted' || a.kind === 'side_source').map((a) => a.episode));", 'open the file at the line')
code('A row gets a chapter mapping on screen only when canon or mixed and not off-source.', 'src/data/catalog/assemble.ts',
     "const mappable = (type === 'canon' || type === 'mixed') && !offSource;", 'open the file at the line')
data('rurouni-kenshin-2023 34 is canon with adopted and graft and a stored afg anchor at chapter 81, which the app does not draw.', F, 'data/follow.txt',
     "row rurouni-kenshin-2023 34: type=canon kinds=['adopted', 'graft'] anchor=('afg', 81)", ck)
code("T26 says an adoption puts material into the source line, so an adopted row can have chapters.", 'scripts/ingest/lib/ledger/t.ts',
     'an adoption puts material INTO the source line', 'read T26')
data('Three canon or mixed rows carry side_source without adopted: beelzebub 49, dragon-ball-super 6, fullmetal-alchemist 37.', X, 'data/cross.txt',
     'side_source without adopted on canon/mixed rows: 3...examples: beelzebub 49, dragon-ball-super 6, fullmetal-alchemist 37', ck)
data('Each of the three carries a tie T26 counts as weight-bearing: side_story on beelzebub 49 and fullmetal-alchemist 37, a correspondence row on dragon-ball-super 6.', F, 'data/follow.txt',
     "row beelzebub 49: type=mixed kinds=['divergence', 'recap', 'side_source', 'side_story']...row dragon-ball-super 6: type=canon kinds=['divergence', 'side_source'] anchor=None correspondence=anime_only...row fullmetal-alchemist 37: type=mixed kinds=['divergence', 'side_source', 'side_story']", ck, level='reasoned')
code('T26 names side_story and a correspondence row among the ties that hold a standing beside an unadopted side_source.', 'scripts/ingest/lib/ledger/t.ts',
     "the ties that hold a standing beside an unadopted side_source are the catalog's own weight-bearing mechanisms — a chapter anchor (A1), chain_source (I41), side_story, unverified (T28)", 'read T26')
data('The 14 chain_source rows (11 canon, 3 mixed) carry no anchor.', X, 'data/cross.txt',
     "chain_source rows: 14...chain_source rows with a stored anchor: 0...chain_source rows by type: {'mixed': 3, 'canon': 11}", ck)
code('T26 calls chain_source material position-less, yet the app off-source set leaves chain_source out, so on screen a chain_source row is an ordinary unanchored canon row.', 'src/data/catalog/assemble.ts',
     "a.kind === 'adopted' || a.kind === 'side_source'", 'read mapping.ts derivation for an unanchored canon row', level='reasoned')
data('Two filler rows carry a stored anchor: blood-blockade-battlefront 12 (manual, ch 14) and my-dress-up-darling 13 (afg, ch 47).', F, 'data/follow.txt',
     "row blood-blockade-battlefront 12: type=filler kinds=['divergence'] anchor=('manual', 14)...row my-dress-up-darling 13: type=filler kinds=[] anchor=('afg', 47)", ck)
code('A1 says an anchor attaches only to a canon or mixed row.', 'scripts/ingest/lib/ledger/a.ts',
     'A chapter anchor attaches only to an episode typed canon or mixed.', 'read A1')
data('59 anchors stand on episode numbers with no episode row.', X, 'data/cross.txt',
     'anchors with no episode row: 59', ck)
data('The 31 row-less annotations are on to-love-ru (5), we-never-learn-bokuben (9) and one-piece-log-fish-man-island-saga (15).', F, 'data/follow.txt',
     "annotation rows with no episode row, by series: {'to-love-ru': 5, 'we-never-learn-bokuben': 9, 'one-piece-log-fish-man-island-saga': 15}...annotations with no episode row: 31", ck)
data('All 63 correspondence rows are on dragon-ball-super; anime_only sits on 11 canon, 4 mixed and 4 filler rows.', X, 'data/cross.txt',
     "correspondence alignment by type: {('divergent', 'mixed'): 6, ('anime_only', 'mixed'): 4, ('aligned', 'canon'): 1, ('divergent', 'canon'): 36, ('anime_only', 'canon'): 11, ('anime_only', 'filler'): 4, ('divergent', 'filler'): 1}...correspondence series: {'dragon-ball-super': 63}", ck)
data('20 correspondence rows sit on episodes that also carry a divergence annotation, so one row can be divergent by alignment and divergence by annotation.', X, 'data/cross.txt',
     'correspondence rows whose episode also carries a divergence annotation: 20', ck)
code('The arc kinds and the alignments share the words anime_only and manga_only.', 'supabase/migrations/20260829100000_source_relation_correspondence.sql',
     "kind text not null check (kind in ('shared', 'anime_only', 'manga_only', 'side_source')),", 'open the migration')
code('The alignment constraint lists aligned, divergent, anime_only, manga_only.', 'supabase/migrations/20260829100000_source_relation_correspondence.sql',
     "alignment text not null check (alignment in ('aligned', 'divergent', 'anime_only', 'manga_only')),", 'open the migration')
code('T30 puts which timeline a canon row belongs to in the correspondence rows, not in the type.', 'scripts/ingest/lib/ledger/t.ts',
     'Which of C / B a canon row is lives in the correspondence rows', 'read T30')
data('source_relation is null on exactly the 39 original series and set on every other.', X, 'data/cross.txt',
     "('original', None): 39", ck)
code('source_relation is derived from source_type: null without a source, else the ruling or adaptation.', 'scripts/ingest/lib/rulings/source-relations.ts',
     "hasSource ? SOURCE_RELATION_OVERRIDES[seriesId]?.relation ?? 'adaptation' : null;", 'open the file at the line')
data('manga_status is none on 57 series that have a source: 43 light_novel, 9 visual_novel, 3 video_game, 1 webtoon, 1 manga.', X, 'data/cross.txt',
     "('visual_novel', 'none'): 9, ('light_novel', 'none'): 43, ('webtoon', 'none'): 1...('manga', 'none'): 1...('video_game', 'none'): 3...count manga_status none and source_type not original: 57", ck)
data('outlaw-star is an original with manga_status publishing; dragon-ball-gt is manga with none; that-time-i-got-reincarnated-as-a-slime is a light novel with publishing.', F, 'data/follow.txt',
     "series original+publishing: [('outlaw-star', 'publishing')]...series manga+none: ['dragon-ball-gt']...series light_novel+publishing: ['that-time-i-got-reincarnated-as-a-slime']", ck)
code('The app derives hasManga from manga_status alone.', 'src/data/catalog/assemble.ts',
     "hasManga: row.manga_status !== null && row.manga_status !== 'none',", 'open the file at the line')
code('The card falls back to hasManga where the mapping carries hasInstrument from source_type.', 'src/components/AnimeCard.tsx',
     'const hasSource = mapping ? mapping.hasInstrument : anime.hasManga;', 'open the file at the line')
code('The library card saves a read volume only when hasManga, so a light-novel series with none takes no volume there.', 'src/components/library/SeriesCard.tsx',
     'if (anime.hasManga) {...progressUpdate.last_read_volume', 'open the file at the line', level='reasoned')
data('manga_status none and a null source_origin_country fall on the same 95 series.', X, 'data/cross.txt',
     "source_origin_country null x manga_status: {'none': 95}", ck)
code("The app draws loose as // loose_adaptation and calls it a parallel telling.", 'src/components/InlinePositionRow.tsx',
     "hasSource && anime.mappingMode === 'loose' ? (...// parallel telling — an honest verdict, not a data gap...// loose_adaptation", 'open the file at the line')
data('The one parallel series, dragon-ball-super, has mapping_mode chapter; the 10 loose series are adaptation (9) or null (1).', X, 'data/cross.txt',
     "('adaptation', 'loose'): 9...(None, 'loose'): 1...('parallel', 'chapter'): 1...parallel series: ['dragon-ball-super']", ck)
data('47 anchors stand on loose series, 17 on to-love-ru and 14 on rosario-vampire.', F, 'data/follow.txt',
     "anchors on loose series, by series: {'blood-blockade-battlefront': 4, 'to-love-ru': 17, 'ouran-high-school-host-club': 5, 'we-never-learn-bokuben': 5, 'rosario-vampire': 14, 'city-hunter': 1, 'urusei-yatsura': 1}", ck)
code('The app skips the latest-known position on a loose series but its per-episode mapping does not check loose.', 'src/data/catalog/assemble.ts',
     'hasInstrument && !loose && latestAnchor && coverageAnchor', 'compare with the mappable line, which has no loose term', level='reasoned')
data('A46 holds in the data: no anchor and no continue kind on the parallel series.', 'dbs.py', 'data/dbs.txt',
     'anchors on parallel series: 0...continue kinds on parallel series: 0', ck)
code('The app reads only episode, volume, chapter and start_chapter from chapter_anchors, never continue_kind or continue_source.', 'src/data/catalog/supabaseSource.ts',
     ".select('episode, volume, chapter, start_chapter')", 'open the file at the line')
code('The app computes continue-from as coverage plus one.', 'src/data/catalog/assemble.ts',
     'chapters: String(Number(latestKnown.chapters) + 1),', 'open the file at the line')
data('Four anchors carry a continue_source with no continue_kind, all on loose series.', F, 'data/follow.txt',
     "continue_source set with no continue_kind: [('to-love-ru', 32, 'healer'), ('we-never-learn-bokuben', 26, 'healer'), ('blood-blockade-battlefront', 12, 'manual'), ('ouran-high-school-host-club', 26, 'manual')]", ck)
data('The 11 parity rows are rosario-vampire 1 to 12 (no 4), all continue_source manual.', X, 'data/cross.txt',
     "('parity', 'manual'): 11...parity series: {'rosario-vampire': 11}", ck)
code('continue_kind was added with no check constraint.', 'supabase/migrations/20260825200000_continue_metadata.sql',
     'alter table chapter_anchors add column if not exists continue_kind text;', 'search later migrations for a continue_kind check')
code('continue_source has a check constraint.', 'supabase/migrations/20260827100000_continue_source.sql',
     "check (continue_source in ('manual', 'healer', 'source'));", 'open the migration')
code('The episode-type constraint the J worker could not see stands in the migrations as episodes_type_check.', 'supabase/migrations/20260826200000_three_standings.sql',
     "alter table public.episodes add constraint episodes_type_check check (type in ('canon', 'mixed', 'filler'));", 'open the migration')
code('watch_order_entries.standing is the episode vocabulary under another column name, and recaps and originals are filler by rule.', 'supabase/migrations/20260905170000_related_works.sql',
     'its STANDING in the episode vocabulary (canon | mixed | filler — never...a third axis; recaps and originals are filler by rule', 'open the migration')
code('watch_order_entries.origin names the writer (wiki, ruling, halo).', 'supabase/migrations/20260905170000_related_works.sql',
     "check (origin in ('wiki', 'ruling', 'halo'));", 'open the migration')
code('Component kinds are season, movie, ova, special.', 'supabase/migrations/20260822200000_component_kind.sql',
     "check (kind in ('season', 'movie', 'ova', 'special'));", 'open the migration')
code("T29 derives episodes.format from the component kind, season becoming tv.", 'scripts/ingest/lib/ledger/t.ts',
     "else the containing component's kind (season → tv; ova / special / movie carry their own)", 'read T29')
code('series_relations.kind is kept verbatim from AniList and has no check.', 'supabase/migrations/20260822120000_franchise_structure.sql',
     '-- Relations between canonical series, kind kept verbatim from AniList', 'open the migration')
code('The episode-type ruling map is typed as plain strings, not EpisodeType.', 'scripts/ingest/lib/rulings/episode-types.ts',
     'export type EpisodeTypes = Record<number, string>;', 'open the file at the line')
data("The type ruling file's quoted type words are only canon 84, filler 186, mixed 122.", 'greps (command in data/greps.txt)', 'data/greps.txt',
     "84 'canon'...186 'filler'...122 'mixed'", 'rerun the grep')
data('On the 34 staged series every one of 258 rows is canon (wiki 181, anilist 18, manual 59).', 'minted.py', 'data/minted.txt',
     "type on staged series: {('wiki', 'canon'): 181, ('anilist', 'canon'): 18, ('manual', 'canon'): 59}...staged series count: 34", ck)
code('visibility.ts says a seeded series carries rows typed by the canon-tier default, unclassified.', 'scripts/ingest/lib/rulings/visibility.ts',
     'carries wiki-minted rows typed by the canon-tier default', 'open the file')
code('T17 still says an original pads with anime-only-canon.', 'scripts/ingest/lib/ledger/t.ts',
     'anime-only-canon when source_type is original', 'read T17')
code("The app pads every series with canon.", 'src/data/catalog/assemble.ts',
     "const spans = buildSpans(eps, aired, 'canon');", 'open the file at the line')
code("T21 still says manga_status is 'anime_only' for a source-less original.", 'scripts/ingest/lib/ledger/t.ts',
     "so no manga is attached and manga_status is 'anime_only'", 'read T21')
code("The manga_status constraint has no anime_only; the migration rewrote it to none.", 'supabase/migrations/20260826000000_source_kinds.sql',
     "update public.series set manga_status = 'none' where manga_status = 'anime_only';", 'open the migration')
code('The display adds a fourth badge kind, source_only, which no stored column holds.', 'src/components/TypeBadge.tsx',
     "export type TypeBadgeKind = 'canon' | 'mixed' | 'filler' | 'source_only';", 'open the file at the line')
code("An original's registry record calls the anime its own source.", 'scripts/ingest/lib/rulings/source-kinds.ts',
     "the anime IS the source — hasSource false, no tail", 'open the file at the line')
data('Original series hold 1,501 canon, 138 filler and 70 mixed rows.', X, 'data/cross.txt',
     "episode types on original series: {'canon': 1501, 'filler': 138, 'mixed': 70}", ck)
data('The mixed rows on originals are on six series, yu-gi-oh-gx 32 the most.', F, 'data/follow.txt',
     "mixed rows on original series, by series: {'yu-gi-oh-gx': 32", ck)
code('The app reads only episode and kind from episode_annotations.', 'src/data/catalog/supabaseSource.ts',
     ".select('episode, kind')", 'open the file at the line')
data('No component, page or interface file reads a continue_kind, a standing, series_arcs or episode_correspondence.', 'greps (command in data/greps.txt)', 'data/greps.txt',
     'files in components pages interfaces matching continue_kind: 0...files in components pages interfaces matching \\.standing: 0...files in components pages interfaces matching series_arcs: 0...files in components pages interfaces matching episode_correspondence: 0', 'rerun the grep')
code("The client type says format is stored now and surfaced at the UI pass.", 'src/types/anime.ts',
     'Stored now, surfaced at the UI pass.', 'open the file at the line')
code("The annotation list defines side_story as an episode's side story outside the mainline, the word AniList also uses for a related work.", 'scripts/ingest/lib/annotations.ts',
     "'side_story', // a side story / pilot one-shot outside the mainline", 'open the file at the line')
code('A46 forbids any anchor or continue point on a parallel series.', 'scripts/ingest/lib/ledger/a.ts',
     'no anchor and no continue point ever stands on it', 'read A46')
code('C6 lists four continue kinds.', 'scripts/ingest/lib/ledger/c.ts',
     'takes exactly one of: hole (this episode jumped over the chapter), open', 'read C6')
code('T14 says adopted and side_source rows have no source counterpart by design.', 'scripts/ingest/lib/ledger/t.ts',
     'Rows carrying an adopted or side_source annotation (T26; before T4.3 the type anime-only-canon) have no source counterpart BY DESIGN', 'read T14')
code('The annotation basis is checked to author, studio, community.', 'supabase/migrations/20260826100000_annotation_kinds.sql',
     "check (basis is null or basis in ('author', 'studio', 'community'));", 'open the migration')
code('The last annotation-kind constraint lists all 13 kinds.', 'supabase/migrations/20260904120000_annotation_kind_chain_source.sql',
     "kind in ('divergence', 'partial', 'graft', 'rearranged', 'side_story', 'loose_parallel', 'abridged', 'adopted', 'retconned', 'side_source', 'recap', 'unverified', 'chain_source')", 'open the migration')
code('The origin column of annotations means how the fact was settled (ruling or research).', 'supabase/migrations/20260826300000_annotation_origin.sql',
     "check (origin in ('ruling', 'research'));", 'open the migration')

E = 'examples.py'
data('Eight recap annotations sit on canon rows, my-hero-academia 160 among them.', F, 'data/follow.txt',
     "recap annotation on canon rows: [('my-hero-academia', 160, 'canon')", ck)
data("dragon-ball-super's arcs include side_source (Resurrection 'F') and anime_only (Copy-Vegeta), the words the annotations and alignments also use.", X, 'data/cross.txt',
     "('dragon-ball-super', 2, 'side_source', \"Resurrection 'F'\")...('dragon-ball-super', 4, 'anime_only', 'Copy-Vegeta')", ck)
data('a-couple-of-cuckoos 24 carries continue_kind hole, written by the healer, with END chapter 60.', E, 'data/examples.txt',
     'hole example: a-couple-of-cuckoos 24 chapter=60 kind=hole source=healer', ck)
data('yu-gi-oh-gx 5 is mixed on a series whose source_type is original.', E, 'data/examples.txt',
     'original mixed example: yu-gi-oh-gx 5 type=mixed minted_by=afl source_type=original', ck)
data('attack-on-titan-lost-girls 1, on a staged series, is canon and minted manual.', E, 'data/examples.txt',
     'staged example: attack-on-titan-lost-girls 1 type=canon minted_by=manual', ck)
data('saga-of-tanya-the-evil is a light novel with manga_status none.', E, 'data/examples.txt',
     'tanya: source_type=light_novel manga_status=none source_origin_country=None', ck)
data('to-love-ru 44, on a loose series, has a manual anchor at chapter 162.', E, 'data/examples.txt',
     'loose anchor example: to-love-ru 44 chapter=162 source=manual', ck)
code('The anchor source constraint lists afg, manual, wiki, mu, afg-continua.', 'supabase/migrations/20260825000000_afg_continua_source.sql',
     "check (source in ('afg', 'manual', 'wiki', 'mu', 'afg-continua'));", 'open the migration')
data('The one recap-format row, clannad-after-story 24, is typed filler.', X, 'data/cross.txt', "('recap', 'filler'): 1", ck)

with open(os.path.join(PAD, 'rows.jsonl'), 'w') as f:
    for i, r in enumerate(rows, 1):
        r = {'id': f'w-{i}', 'q': 12, **r}
        f.write(json.dumps(r, ensure_ascii=False) + '\n')
for i, r in enumerate(rows, 1):
    print(f'w-{i}', r['claim'][:90])

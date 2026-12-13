# builds rows.jsonl: for code/doc rows the line is found by the quote's first part
import json, sys, os
J = sys.argv[1]
R = '/Users/sean/Projects/mangamapper/'
K = '/Users/sean/Projects/claude-kit/'
S = J + '/scripts/'
D = '2026-12-12'
rows = []
def code(id, claim, path, quote, level='measured', check=None, kind='code'):
    parts = quote.split('...')
    lines = open(path, encoding='utf8').read().split('\n')
    p0 = parts[0].strip()
    ln = next((i+1 for i,l in enumerate(lines) if p0 in l), None)
    if ln is None: raise SystemExit(f'{id}: not found: {p0!r} in {path}')
    rows.append(dict(id=id, q=7, claim=claim, kind=kind, source=path, line=ln, quote=quote, saved=None, date=D, level=level, check=check or f'read {os.path.basename(path)} at line {ln}'))
def doc(*a, **k): code(*a, kind='doc', **k)
def data(id, claim, script, saved, quote, level='measured', check=None):
    txt = open(J+'/'+saved, encoding='utf8').read()
    pos = 0
    for p in quote.split('...'):
        p = p.strip(); i = txt.find(p, pos)
        if i < 0: raise SystemExit(f'{id}: data part not found: {p!r}')
        pos = i + len(p)
    rows.append(dict(id=id, q=7, claim=claim, kind='data', source=script, line=None, quote=quote, saved=saved, date=D, level=level, check=check or f'rerun {os.path.basename(script)} and read {saved}'))
CC = S+'count.py'; CK = S+'codecounts.py'; QM = R+'docs/restructure/2026-12-12-rm58/tools/q.mjs'; IDS = K+'tooling/ids.py'
L = R+'scripts/ingest/lib/'
# --- the ledger
data('j-1', 'The ledger holds 294 rule records across nine family files, A=45 C=9 G=50 I=48 N=32 P=38 R=30 T=31 V=11.', CK, 'data/codecounts.txt', 'ledger records total=294 by family: A=45 C=9 G=50 I=48 N=32 P=38 R=30 T=31 V=11')
data('j-2', 'Of the 294 records, 280 are live, 7 planned and 7 superseded.', CK, 'data/codecounts.txt', 'ledger status: live=280 planned=7 superseded=7')
data('j-3', 'The ledger records carry 1,388 aliases between them.', CK, 'data/codecounts.txt', 'ledger aliases total=1388')
doc('j-4', 'docs/rules.md is generated from the ledger records by gen-docs.ts and is not edited by hand.', R+'docs/rules.md', 'GENERATED from `scripts/ingest/lib/ledger/*.ts` by `scripts/restructure/gen-docs.ts` — do not edit by hand.')
code('j-5', 'ledger-check refuses a bad id format, duplicate ids and colliding aliases, so the rule-id list is held by a gate.', R+'scripts/restructure/ledger-check.ts', 'Refuses: bad id format, duplicate ids, aliases that collide with ids or')
code('j-6', 'system-census fails when docs/rules.md or docs/rulings.md differs from what the generators reproduce.', R+'scripts/restructure/system-census.ts', 'generated docs are not stale: gen-docs + gen-rulings reproduce docs/rules.md and docs/rulings.md byte-for-byte')
doc('j-7', 'The gates family takes the letter G because S is the season shorthand.', R+'CLAUDE.md', 'G gates & freshness (sources — not "S": season shorthand)')
data('j-8', 'The family strip in docs/rules.md carries the same nine family counts as the records.', CK, 'data/codecounts.txt', 'rules.md family strip: A Anchors & position (45) | C Continue-read regimes (9) | T Typing & taxonomy (31) | N Numbering, counts & chapter spaces (32) | I Identity, franchise & structure (48) | G Gates & freshness (sources) (50) | V Volumes & boundaries (11) | R Research protocol (30) | P Process & pipeline (38)')
# --- continue_kind / continue_source
code('j-9', 'C6 names the stored continue_kind vocabulary hole, open, walk, post_series and retires parity and unseen.', L+'ledger/c.ts', 'chapter_anchors.continue_kind names the walk...and takes exactly one of: hole...Retired 2026-09-07: parity')
code('j-10', 'STORED_CONTINUE_KINDS in coverage.ts is the code list for a stored continue_kind, four values.', L+'coverage.ts', "export const STORED_CONTINUE_KINDS = ['hole', 'open', 'walk', 'post_series'] as const;")
data('j-11', 'chapter_anchors.continue_kind holds 11 rows of the retired value parity, outside STORED_CONTINUE_KINDS.', CC, 'data/counts.txt', 'chapter_anchors.continue_kind n=9415 distinct=6: None=5826 open=2636 walk=391 hole=345 post_series=206 parity=11')
code('j-12', 'The coverage type ContinueKind has a fifth value default that is never stored, so the kind has two code lists of different length.', L+'coverage.ts', "export type ContinueKind = 'hole' | 'open' | 'walk' | 'default' | 'post_series';...'default' is never stored")
code('j-13', 'The CuratedContinue type keeps parity and unseen so history scripts compile; the writer refuses them at runtime.', L+'continues.ts', "'parity' / 'unseen' stay in the TYPE so the history scripts that once wrote them still compile; the writer refuses them at runtime")
code('j-14', 'ContinueSource is typed manual, healer, source.', L+'continues.ts', "export type ContinueSource = 'manual' | 'healer' | 'source';")
data('j-15', 'chapter_anchors.continue_source holds healer and manual only; no row carries source.', CC, 'data/counts.txt', 'chapter_anchors.continue_source n=9415 distinct=3: None=5822 healer=2694 manual=899')
code('j-16', 'A comment in continues.ts still names the healer by its old file heal-parity-continues.', L+'continues.ts', "healer — heal-parity-continues' own C2/C3 derivation")
code('j-17', 'The roster says heal-parity-continues.ts is history; the live healer is heal-coverage-continues.ts.', R+'scripts/ingest/rosters.ts', 'heal-parity-continues.ts is history')
# --- flags
code('j-18', 'FlagKind types eight flag kinds.', L+'db.ts', "export type FlagKind = 'parse_integrity' | 'taxonomy_conflict' | 'match_ambiguous' | 'count_mismatch' | 'large_diff' | 'airdate_withheld' | 'source_kind_unknown' | 'adoption_held';")
data('j-19', 'ingest_flags.kind holds five of the eight typed kinds and nothing outside them.', CC, 'data/counts.txt', 'ingest_flags.kind n=1159 distinct=5: count_mismatch=645 match_ambiguous=278 parse_integrity=154 taxonomy_conflict=78 large_diff=4')
code('j-20', 'fileFlag takes its source as an untyped string, so no code list holds ingest_flags.source.', L+'db.ts', 'source: string,')
data('j-21', 'ingest_flags.source holds six values, spelling the sources wikipedia and mangaupdates in full.', CC, 'data/counts.txt', 'ingest_flags.source n=1159 distinct=6: resolve=411 afl=272 wikipedia=186 mangaupdates=122 afg=108 research=60')
data('j-22', 'ingest_flags.status holds dismissed, open, confirmed.', CC, 'data/counts.txt', 'ingest_flags.status n=1159 distinct=3: dismissed=747 open=399 confirmed=13')
code('j-23', 'cleanup-flags writes the status dismissed as a literal.', R+'scripts/ingest/cleanup-flags.ts', ".update({ status: 'dismissed', resolved_at: new Date().toISOString() })")
# --- anchors
code('j-24', 'A24 names the anchor tiers in a sentence: manual/wiki (research) over afg-continua over afg chart / mu.', L+'ledger/a.ts', 'Tiers: manual/wiki (research) > afg-continua > afg chart / mu.')
data('j-25', 'chapter_anchors.source holds five values, all among the tiers A24 names.', CC, 'data/counts.txt', 'chapter_anchors.source n=9415 distinct=5: manual=4819 afg=4519 afg-continua=54 mu=18 wiki=5')
doc('j-26', 'CLAUDE.md calls the manual/wiki tier the manual tier and mu/afg/afg-continua the derivation tier.', R+'CLAUDE.md', 'Repairs live at the manual tier...derivation-tier row (`mu`, `afg`, `afg-continua`)')
# --- episodes
code('j-27', 'The client types EpisodeType as three values canon, mixed, filler.', R+'src/types/anime.ts', "export type EpisodeType = 'canon' | 'mixed' | 'filler';")
code('j-28', 'Rule T1, status live, is titled four stored tokens and says episodes.type takes four values including anime-only-canon.', L+'ledger/t.ts', "title: 'Episode-type vocabulary: four stored tokens',...takes exactly four values — canon, mixed, filler, anime-only-canon")
code('j-29', 'T27 says episodes.type is exactly canon, mixed, filler and anime-only-canon is not a stored value.', L+'ledger/t.ts', "episodes.type is exactly canon | mixed | filler, each relative to the series' identified source (T25); 'anime-only-canon' is not a stored value")
data('j-30', 'episodes.type holds the three values only.', CC, 'data/counts.txt', 'episodes.type n=20365 distinct=3: canon=15930 filler=3380 mixed=1055')
code('j-31', 'FORMATS in format.ts lists the five episode formats.', L+'format.ts', "export const FORMATS = ['tv', 'ova', 'special', 'movie', 'recap'] as const;")
code('j-32', 'format-overrides.ts types the same five formats a second time as FormatValue.', L+'rulings/format-overrides.ts', "export type FormatValue = 'tv' | 'ova' | 'special' | 'movie' | 'recap';")
code('j-33', 'The client types the same five formats a third time.', R+'src/types/anime.ts', "format?: 'tv' | 'ova' | 'special' | 'movie' | 'recap' | null;")
data('j-34', 'episodes.format holds the five formats and 18 nulls.', CC, 'data/counts.txt', 'episodes.format n=20365 distinct=6: tv=20122 ova=180 special=29 None=18 movie=15 recap=1')
code('j-35', 'MINTERS lists six row minters, spelling Wikipedia as wiki.', L+'minted.ts', "export const MINTERS = ['afl', 'afg', 'wiki', 'stitch', 'anilist', 'manual'] as const;")
data('j-36', 'episodes.minted_by holds the six minters and nothing else.', CC, 'data/counts.txt', 'episodes.minted_by n=20365 distinct=6: afl=16611 stitch=1650 wiki=1366 anilist=650 manual=64 afg=24')
# --- runs
code('j-37', 'startRun types the run source as afl, afg, anilist, resolve.', L+'db.ts', "export async function startRun(source: 'afl' | 'afg' | 'anilist' | 'resolve'): Promise<number> {")
code('j-38', 'finishRun types the closing status as ok or error.', L+'db.ts', "export async function finishRun(id: number, status: 'ok' | 'error', counters: RunCounters, note?: string) {")
code('j-39', 'heal-stuck-runs stores a killed run as status error with a note; killed is not a status value.', R+'scripts/ingest/heal-stuck-runs.ts', "KILLED — it will never close itself. Mark it (status 'error', a note that")
code('j-40', 'The roster calls the same runs marked killed.', R+'scripts/ingest/rosters.ts', 'are marked killed (G58)')
data('j-41', 'ingest_runs.source and status hold only typed values (no run is running now).', CC, 'data/counts.txt', 'ingest_runs.source n=4113 distinct=4: afl=2705 resolve=1057 afg=215 anilist=136...ingest_runs.status n=4113 distinct=2: ok=4027 error=86')
# --- series
code('j-42', 'The client types series status as airing, finished, hiatus, upcoming.', R+'src/types/anime.ts', "export type AnimeStatus = 'airing' | 'finished' | 'hiatus' | 'upcoming';")
data('j-43', 'series.status holds finished, upcoming, airing.', CC, 'data/counts.txt', 'series.status n=375 distinct=3: finished=365 upcoming=7 airing=3')
code('j-44', 'SERIES_FORMATS (TV, TV_SHORT, ONA) is declared in chain.ts.', L+'chain.ts', "export const SERIES_FORMATS = new Set(['TV', 'TV_SHORT', 'ONA']);")
code('j-45', 'The same SERIES_FORMATS set is declared again in discovery.ts.', L+'discovery.ts', "export const SERIES_FORMATS = new Set(['TV', 'TV_SHORT', 'ONA']);")
data('j-46', 'series.format holds AniList upper-case formats, three of them (OVA, MOVIE, SPECIAL) outside SERIES_FORMATS.', CC, 'data/counts.txt', 'series.format n=375 distinct=6: TV=332 ONA=15 OVA=14 MOVIE=7 SPECIAL=6 TV_SHORT=1')
code('j-47', 'The client types mappingMode as chapter or loose.', R+'src/types/anime.ts', "mappingMode?: 'chapter' | 'loose';")
data('j-48', 'series.mapping_mode holds chapter 365 and loose 10, matching the ten loose entries of mapping-modes.ts.', CC, 'data/counts.txt', 'series.mapping_mode n=375 distinct=2: chapter=365 loose=10')
data('j-49', 'mapping-modes.ts carries ten loose entries.', 'grep -c', 'data/loose-count.txt', 'mapping-modes.ts loose entries=10')
code('j-50', 'The permanence map takes the one value locked and holds no entry by ruling.', L+'rulings/permanence.ts', "export const ENTRIES: RulingEntry<'locked'>[] = [...NONE BY RULING (Sean, 2026-08-26)")
data('j-51', 'series.permanence is null on all 375 series.', CC, 'data/counts.txt', 'series.permanence n=375 distinct=1: None=375')
code('j-52', 'Visibility is typed public or staged and is derived.', L+'rulings/visibility.ts', "export type Visibility = 'public' | 'staged';")
data('j-53', 'series.visibility holds public 341 and staged 34.', CC, 'data/counts.txt', 'series.visibility n=375 distinct=2: public=341 staged=34')
code('j-54', 'anchors.ts writes asterisk_review pending as a literal; I found no type for the column.', L+'anchors.ts', "update({ asterisk_review: 'pending' })", level='measured')
data('j-55', 'series.asterisk_review holds pending 181 and null 194.', CC, 'data/counts.txt', 'series.asterisk_review n=375 distinct=2: None=194 pending=181')
code('j-56', 'SOURCE_RELATIONS lists adaptation and parallel.', L+'rulings/source-relations.ts', "export const SOURCE_RELATIONS = ['adaptation', 'parallel'] as const;")
data('j-57', 'series.source_relation holds adaptation 335, parallel 1, null 39.', CC, 'data/counts.txt', 'series.source_relation n=375 distinct=3: adaptation=335 None=39 parallel=1')
# --- source_map
code('j-58', 'match.ts types the match method as four values.', L+'match.ts', "method: 'anifiller_seed' | 'exact_title' | 'synonym' | 'manual';")
data('j-59', 'source_map.match_method holds the four typed values.', CC, 'data/counts.txt', 'source_map.match_method n=364 distinct=4: exact_title=158 anifiller_seed=123 manual=78 synonym=5')
data('j-60', 'source_map.disposition holds active, excluded, duplicate, merged.', CC, 'data/counts.txt', 'source_map.disposition n=364 distinct=4: active=303 excluded=44 duplicate=16 merged=1')
code('j-61', 'A different disposition list, for discovery rulings, is typed series, excluded, deferred, related_work.', L+'rulings/discovery.ts', "export type DiscoveryDisposition = 'series' | 'excluded' | 'deferred' | 'related_work';")
# --- correspondence
code('j-62', 'ALIGNMENTS lists aligned, divergent, anime_only, manga_only.', L+'rulings/correspondence.ts', "export const ALIGNMENTS = ['aligned', 'divergent', 'anime_only', 'manga_only'] as const;")
code('j-63', 'The correspondence file names each alignment a second way, by timeline letter: anime_only is timeline B.', L+'rulings/correspondence.ts', 'anime_only — timeline B: the anime')
code('j-64', 'upsertCorrespondence types origin as ruling or research.', L+'rulings/correspondence.ts', "origin: 'ruling' | 'research' = 'research'")
data('j-65', 'episode_correspondence holds 19 anime_only rows, no manga_only, and origin research on all 63.', CC, 'data/counts.txt', 'episode_correspondence.alignment n=63 distinct=3: divergent=43 anime_only=19 aligned=1...episode_correspondence.origin n=63 distinct=1: research=63')
doc('j-66', 'The T4 glossary retired anime_only everywhere, code and types included.', R+'docs/restructure/T4-GLOSSARY.md', '**Retired everywhere** (code, badges, docs, agent text, types): `anime...`anime_only`')
doc('j-67', 'The ledger keeps a rule for the anime_only homonym of manga_status.', R+'docs/rules.md', "`T22` manga_status vocabulary and the 'anime_only' homonym")
# --- census
code('j-68', 'A census class has one of three kinds: violation, queue, listing.', L+'census-kinds.ts', "export type CensusClassKind = 'violation' | 'queue' | 'listing';")
data('j-69', 'CENSUS_CLASS_KINDS kinds 34 classes: 12 violations, 9 queues, 13 listings.', CK, 'data/codecounts.txt', 'CENSUS_CLASS_KINDS keys=34 listing=13 queue=9 violation=12')
data('j-70', 'By ledger-check s own classes.<name> pattern the three audits name 98 classes, 89 of them not in CENSUS_CLASS_KINDS.', CK, 'data/codecounts.txt', 'audit classes by classes.<name> in the 3 audits=98; of them in CENSUS_CLASS_KINDS=9; unkinded=89', level='measured', check='a checker compares this count with the set auditClasses() in ledger-check.ts builds (its object-literal and afg: parts are not counted here)')
code('j-71', 'The kind map is adopted by the UI-truth census only as its classes are touched; an unkinded class prints a reminder, nothing fails.', L+'census-kinds.ts', 'the UI-truth census adopts the map as its classes are touched')
code('j-72', 'censusKindMark prints unkinded for a class the map lacks.', L+'census-kinds.ts', '[unkinded — add it to lib/census-kinds.ts]')
code('j-73', 'ledger-check refuses an audit class a rule cites that no audit computes.', R+'scripts/restructure/ledger-check.ts', 'symbols not found in their file, audit classes that no audit computes,')
# --- rosters and scripts
code('j-74', 'Every script under scripts/ingest is one of PULL, HEAL, CENSUS, LIB_SUPPORT or HISTORY.', R+'scripts/ingest/rosters.ts', 'PULL (fetches/stages from a source), HEAL (idempotent rescan of stored')
data('j-75', 'The rosters hold 10 PULL, 28 HEAL and 5 CENSUS entries.', CK, 'data/codecounts.txt', 'roster PULL entries=10 event=6 standard=4...roster HEAL entries=28 event=10 standard=18...roster CENSUS entries=5 event=1 standard=4')
code('j-76', 'system-census checks every scripts/ingest/*.ts is on a roster, lib-support, or in history/.', R+'scripts/restructure/system-census.ts', 'rosters: every scripts/ingest/*.ts is on a roster, lib-support, or in history/')
data('j-77', 'Only 8 of the 47 script names begin heal, against 28 HEAL entries: a script name does not carry its roster.', CK, 'data/codecounts.txt', 'scripts/ingest/*.ts files=47 history/*.ts=66...script name first words: heal=8 afg=6 audit=4', level='reasoned')
code('j-78', 'audit-manga-coverage sits on HEAL and the roster says it self-heals despite its name.', R+'scripts/ingest/rosters.ts', 'SELF-HEALING despite the name')
code('j-79', 'wiki-episodes-backfill.ts is on PULL and, with --ruled, on HEAL.', R+'scripts/ingest/rosters.ts', "{ file: 'wiki-episodes-backfill.ts', args: ['--ruled'], when: 'standard'")
# --- rulings
data('j-80', 'lib/rulings holds 46 .ts files, 39 of them maps, exporting 95 upper-case constants, 38 named ENTRIES.', CK, 'data/codecounts.txt', 'rulings .ts files=46 tests=5 map files (not index/types/test)=39...rulings exported UPPER_CASE consts=95; named ENTRIES=38')
code('j-81', 'system-census checks every rulings file is imported by the rulings index.', R+'scripts/restructure/system-census.ts', 'rulings index: every file under lib/rulings/ (except index/types) is imported by index.ts')
doc('j-82', 'A ruling is a typed map entry and docs/rulings.md is generated, keyed by series.', R+'docs/rules.md', 'a typed map in `scripts/ingest/lib/rulings/` → `docs/rulings.md` (generated, keyed by series)')
# --- mint and staged
doc('j-83', 'CLAUDE.md calls the creation of a series or component from a discovery ruling the mint.', R+'CLAUDE.md', 'then the mint — the ONLY')
code('j-84', 'mint-grids mints episode rows, stamped minted_by manual.', R+'scripts/ingest/rosters.ts', 'minted / asserted for entries AFL and the wiki cannot serve (minted_by manual)')
code('j-85', 'seed.ts, not a mint script, is the writer that creates the series.', R+'scripts/ingest/rosters.ts', 'THE SEED WRITER (G52 rostered form)')
code('j-86', 'A series hidden from browse is called STAGED.', L+'rulings/visibility.ts', 'So it is STAGED')
code('j-87', 'Staging also names the raw ingest tables writers re-derive from.', R+'scripts/ingest/rosters.ts', 're-derived from staging through SOURCE_KINDS')
# --- schema
data('j-88', 'The episode number column is episode in chapter_anchors and number in episodes.', QM, 'data/schema.jsonl', '{"table":"chapter_anchors","column":"episode","type":"integer"...{"table":"episodes","column":"number","type":"integer"')
data('j-89', 'The staging tables spell the sources ingest_mangaupdates and ingest_wikipedia_chapters.', QM, 'data/schema.jsonl', '{"table":"ingest_mangaupdates","column":"manga_anilist_id"...{"table":"ingest_wikipedia_chapters","column":"manga_anilist_id"')
data('j-90', 'Every fixed-set column I read is plain text in the schema the tool returns; none is an enum type.', QM, 'data/schema.jsonl', '{"table":"chapter_anchors","column":"source","type":"text"', level='reasoned', check='read each target column in data/schema.jsonl; a check constraint would not show in this schema')
# --- the kit
doc('j-91', 'Kit R40 is one way to name, index and split everything documented: an id grammar, scopes, generated indexes and one resolver.', K+'docs/PLAN.md', 'an id grammar with scopes that never collide, families for every kind of item and for kinds not made yet, generated indexes and one resolver')
doc('j-92', 'R40 left the conversion in the other repos; for mangamapper it converted the design rules DS, MO, IX.', K+'docs/PLAN.md', "mangamapper's design rules (`DS`, `MO`, `IX`)...Left: my two lines in my standing rules, the conversion in the other repos")
data('j-93', 'ids.py show resolves an id to its title, kind, status and home path:line.', IDS, 'data/ids-usage.txt', 'an item: its id, title, kind, status and home (path:line)')
data('j-94', 'ids.py check verifies every citation in a repo resolves and no id is defined twice.', IDS, 'data/ids-usage.txt', "every citation in the repo's own scope resolves and no id is")
data('j-95', 'ids.py index writes a repo generated index, one line an item.', IDS, 'data/ids-usage.txt', "the repo's generated index, one line an item (D70)")
data('j-96', 'ids.py next gives the next free number of a family, counting ids that have left.', IDS, 'data/ids-usage.txt', 'one past the highest number the family has used, in use or left')
data('j-97', 'ids.py new-kind makes a new kind with its register line, home and gate lines.', IDS, 'data/ids-usage.txt', 'a new kind of item (D72): its register line, its home from')
data('j-98', 'ids.py retire, merge, move, supersede and split change an item life by its address and repoint citations.', IDS, 'data/ids-usage.txt', "an item's life changed by its address (D69)...each citation of an id whose trail ends one for one rewritten to")
data('j-99', 'The id grammar is scope:FAMILY+number; convert turns old citation forms into addresses.', IDS, 'data/ids-usage.txt', 'the old forms of a citation become addresses, once (D66):...`kit testing T52` is `kit:T52`')
data('j-100', 'show mm:MO13 resolves to Glyph push, a motion pattern in use at DESIGN_SYSTEM/motion.md:23.', IDS, 'data/ids-show-MO13.txt', 'mm:MO13  Glyph push...kind: motion pattern · status: in use · home: DESIGN_SYSTEM/motion.md:23 (mangamapper)')
doc('j-101', 'CLAUDE.md points the resolver at the design families DS, MO, IX.', R+'CLAUDE.md', 'IX interaction law; `python3 -I ~/Projects/claude-kit/tooling/ids.py show mm:MO13` reads any of them.')
with open(J+'/rows.jsonl','w') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False)+'\n')
print(len(rows), 'rows')

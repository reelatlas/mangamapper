The stored sentence is the column `chapter_anchors.chapters_adapted`, as the brief names it. It is `text`, nullable, with no check constraint (`supabase/migrations/20260825180000_chapters_adapted.sql:11`). Today 9,091 of 9,415 positions hold a list, across 223 series. Two more columns hold the same kind of list: `watch_order_entries.chapters_adapted` (29 lists) and `episode_annotations.chapters` (3,132 lists). One table already stores an episode's chapters as rows: `episode_correspondence`, with 63 rows on one series. The app never reads the sentence. Six lib functions do, and the walk's reader takes a fair share of worded entries as "whole".

The `count` figures below are from the live database, read today through `q.mjs` (GET only), unless a row says otherwise. The 100 rows are in `rows.jsonl`. My check script found every line parses, has all seven fields, and has its quote verbatim at its stated line (2 line numbers fixed, then 0 failing).

## (1) Tables and columns that hold a chapter for an episode or a position

| item | where | type and constraint | count |
|---|---|---|---|
| `chapter_anchors.chapters_adapted` | migration 20260825180000:11 | text, nullable, no check | 9,091 of 9,415 rows; 223 series |
| `chapter_anchors.chapter` (END) | 20260822000000:111 | numeric NOT NULL; PK (series_id, episode) | 9,415; 3 fractional |
| `chapter_anchors.start_chapter` | 20260825170000:8 | numeric, no check | 9,087; 1 fractional |
| `chapter_anchors.volume` | 20260822000000:110 | integer | 8,209 |
| `chapter_anchors.source` | 20260825000000:7-8 | check in (afg, manual, wiki, mu, afg-continua); one value for the whole row | manual 4,819 · afg 4,519 · afg-continua 54 · mu 18 · wiki 5 |
| `chapter_anchors.note` | 20260822000000:113 | text | 6,698 |
| `chapter_anchors.continue_chapter` | 20260825160000:9 | numeric | 3,886 |
| `chapter_anchors.continue_kind` | 20260825200000:16 | text, **no check in any migration**; the migration comment lists parity, unseen, post_series | open 2,719 · walk 946 · post_series 206 · parity 11 · null 5,533 |
| `chapter_anchors.continue_note` | 20260825200000:17 | text | 3,319 |
| `chapter_anchors.continue_source` | 20260827100000:14-15 | check in (manual, healer, source) | healer 2,987 · manual 899 · source 0 |
| `watch_order_entries.chapters_adapted` | 20260825190000:18 ("same serialization as chapter_anchors") | text; PK (series_id, position) | 29 of 854 (halo 26, wiki 3; movie 18, ova 7, special 4) |
| `watch_order_entries.chapter` / `.volume` | 20260825190000:16-17 | numeric / integer | 21 / 27 |
| `episode_annotations.chapters` | 20260825100000:11; kind check at 20260904120000:7-9 | text; PK (series_id, episode, kind); 13 kinds; `adopted` needs `basis`; `side_source` needs a note | 3,132 of 3,538 (research 3,148, ruling 390) |
| `episode_correspondence` | 20260829100000:47-63 | episode integer, ch_start / ch_end numeric, alignment in (aligned, divergent, anime_only, manga_only), checks per alignment, ch_end ≥ ch_start, a unique index; several rows per episode allowed | 63 rows, 1 series (divergent 43, anime_only 19, aligned 1) |
| `series_arcs` ch_start / ch_end | 20260829100000:17-33 | numeric; checks by kind | 8 rows |
| `ingest_afg_pages.raw.episodes[].chapters` | staging, written by refresh-afg | jsonb, an integer array per episode | 266 pages, 7,631 episode objects, 5,994 with chapters |

These hold series-level numbers, not an episode's chapters:
- `series` total_chapters 215, latest_known_chapters 219, continue_from_chapter 86, manga_start_chapter 7, max_adapted_chapter 2
- `series_scopes`: 13 rows
- `volume_boundaries`: 3,194 rows
- `anime_progress.last_read_chapter`: text, 17 users' own rows

Lists by source on `chapter_anchors`:
- afg: 4,519 of 4,519 rows
- manual: 4,572 of 4,819 rows
- afg-continua, mu and wiki: none

## (2) Functions that read the sentence's words or split it

| function | where | what it looks for |
|---|---|---|
| `allSegments` | `lib/sliver.ts:91-92` | splits on `,` or `;` outside parentheses, or ` · ` |
| `leadingSegment` | `lib/sliver.ts:41-42` | splits on commas only, so it can disagree with `allSegments` on the same sentence |
| `volumeUnit` | `lib/sliver.ts:35-38` | `v` / `vol.` / `volume` + number (T24) |
| `sliverStart` (A10) | `lib/sliver.ts:29-30, 45-63` | WORDY `half\|most\|bulk\|remainder\|rest of\|majority\|through`; SCRAPPY sliver … replay; pages ≥ 6 is substantive |
| `sliverEnd` (A47) | `lib/sliver.ts:95-125` | trailing entry; a page marker `p` / `pp` / `pages` / `pg`; ≤ 5 pages or SCRAPPY means a tail owned by the next row |
| `spanContributions` | `lib/coverage.ts:45-47, 61-102` | head = text before the first `(`. SCRAP words (sliver … wrap-up) give "never" unless WHOLE_WORDS (complete, in full, whole, entire, full chapter). A single chapter with PARTIAL_WORDS (p., pp., pages, partial, half, opening, closing, first, last, remainder, rest of, beats, only, through …) gives "part". A bare head or range gives "whole". Anything else gives "part". Two or more words before the first number mean another work, which counts for nothing. |
| `annotationChapters` | `lib/coverage.ts:105-114` | strips parentheses and a leading `label:`, then takes the integers |
| `buildCoverage` / `rowFacts` | `lib/coverage.ts:156-344` | annotations: abridged = whole, partial = part, graft and recap = never; anything above END goes down to part |
| `continueNote` / `formatNumbers` | `lib/coverage.ts:348, 373-405` | writes "Skips ch …", "Ch … previously adapted in ep …" |
| `c3Ahead` / `hasSkipLanguage` | `lib/c3.ts:14-22` | retired; "No live consumer" (line 2) |
| audit `sliver_only_anchor` | `audit-ui-truth.ts:150-156` | one chapter outside the parentheses plus `sliver\|scrap\|1 panel\|one panel\|p.N only\|approx. p` |
| audit start / end sliver classes | `audit-ui-truth.ts:798-830` | runs `sliverStart` / `sliverEnd` again on stored rows |
| `annotationWorkLabel` | `lib/rulings/source-chains.ts:157-160` | `^…:` work label (I41) |
| `parseChapters` (AFG cell, before storing) | `lib/afg.ts:33-49`; also `lib/anchors.ts:655` | `, ` or `;`; ranges with -, – or "to"; skips timestamps |
| census checks | `lib/census-checks.ts:7, 108, 132, 154` | go through `rowFacts`, not the words |

The app: `src/lib/mapping.ts:160-587` splits only the string `assemble.ts` builds from `start_chapter` and `chapter`. It never reads the stored sentence.

## (3) Writers

| writer | where | writes | rows today |
|---|---|---|---|
| `syncAnchors` (cron) | `lib/anchors.ts:369-560`; bundle `refresh-afg/index.ts:39623` | afg rows: `chapters_adapted` via `serializeChapters` (`afg.ts:146-169`, ", "-joined, runs as a-b); carries `continue_*` over (C7) | 4,519 |
| AFG bonus chapters | `lib/anchors.ts:540-552` | `graft` annotations, chapters = fractions | – |
| `applyContinua` | `lib/anchors.ts:60-250` | END-only afg-continua rows | 54 |
| `applyMuFrontier` | `lib/mu-frontier.ts:59-290`; `_src/refresh-mu.ts` | mu rows | 18 |
| per-batch apply scripts | 13 `research/*/apply-*.ts` (10 name the column); 41 of 67 `history/*.ts`; e.g. `batch24/apply-w2.ts:55-69` | manual rows, sentence as delivered, END and START normalized by sliver | 4,572 manual lists |
| `writeCuratedContinue` | `lib/continues.ts:62-66` | manual continues | 899 |
| `heal-coverage-continues` | `:37-75` | healer continues; on curated rows only the kind | 2,987 |
| `convert-curated-continues` | `:36-80` | continue_note; kind 'default' → 'walk' | – |
| `heal-retired-continue-kinds` | `:15-28` | parity → walk | 11 still parity |
| `upsertAnnotation` | `lib/annotations.ts:67-73` | annotations | 3,538 |
| `assert-overrides` | `:154-376` | deletes anchors, annotations and correspondence by ruling maps | – |
| `upsertCorrespondence` | `lib/rulings/correspondence.ts:86-97` | correspondence | 63 |
| `sync-watch-order` / `sync-related-works` | `:64` / `:183, 217` (from `related-works.ts`, 27 entries) | watch-order lists | 29 |
| volume writers | `volumes-backfill.ts`, `heal-anchor-volumes.ts` | `volume` | 8,209 |

No single lib function writes a manual row's sentence: each apply script has its own upsert. The verdict JSONs (`research/batchNN/out/`) are the record of what was delivered; `lib/rulings/applied/*.ts` (32 files) points to them.

## (4) The shapes of the stored lists

**How I counted.** Each list is split exactly as `allSegments` splits it. Each entry then gets the first rule below it matches (`scripts/shapes.py`):

```
NUM = r'\d+(?:\.\d+)?'
bare chapter                  ^{NUM}$
range                         ^{NUM}\s*[-–]\s*{NUM}$
unit word + number            ^[A-Za-z][\w'’.-]*\s+{NUM}(?:\s*[-–]\s*{NUM})?$
volume-space (T24)            ^v(?:ol\.?|olume)?\s*\d+\b   (case-insensitive)
number + page parenthetical   ^{NUM}(?:\s*[-–]\s*{NUM})?\s*\((?:[^()]*\b(?:pp?\.|pages?|p\s*\d)[^()]*)\)$   (case-insensitive)
number + worded parenthetical ^{NUM}(?:\s*[-–]\s*{NUM})?\s*\([^()]*\)$
number + words                ^(?:[A-Za-z][\w'’.-]*\s+)?{NUM}\b.*\S
free prose                    anything else
```

**`chapter_anchors.chapters_adapted`:** 9,091 lists, 12,508 entries; 1,924 lists hold at least one entry that is not bare or a range.

| shape | entries | lists | three examples as stored |
|---|---|---|---|
| bare chapter | 3,786 | 2,771 | `1` · `2` · `3` |
| range | 5,827 | 5,760 | `12-13` · `26-27` · `3-5` |
| unit word + number | 1 | 1 | `flashback 50-51` |
| volume-space | 162 | 79 | `v1 ch 1-2` · `v1 ch 3 (its opening — the respawn and the 'Satella' taboo)` · `v1 ch 3 (from the respawn)` |
| number + page parenthetical | 1,245 | 797 | `25 (tail pages)` · `28 (first pages + a couple of mid pages)` · `28 (bulk: remaining pages)` |
| number + worded parenthetical | 1,224 | 896 | `1-16 (Level Upper main story)` · `32 (first half)` · `32 (second half)` |
| number + words | 175 | 169 | `4 (most) + minor ch-5 pulls` · `10-12 + partial 14 pulled forward` · `ch 82 = the unrelated 'Embalming' one-shot` |
| free prose | 88 | 68 | `NOT adapted` · `+ ending of 53 grafted` · `65b` |

**How the walk's own reader takes each entry.** I passed each entry alone to `spanContributions` (`scripts/reader-touch.ts`, which imports the pure lib).
- Totals: whole 10,492 · part 1,731 · never 220 · nothing 65
- Worded entries it reads as **whole**: 879 (worded parenthetical 773, page parenthetical 36, number + words 70). Examples: `56 (tail: Kuroko/Saten Bank list)`, `4 (most) + minor ch-5 pulls`, `141 (part) + anime-original`, `47-49 (to penultimate page of 49)`.
- Free prose: 65 give nothing; 17 give part (`65b`); 6 give never (`sliver: 64 (p1)`).

**The other two columns.**
- `watch_order_entries.chapters_adapted`: 29 lists, 79 entries. 44 are free prose, 16 number + words, 8 worded parenthetical, 3 page parenthetical, 4 bare, 1 range, 2 unit word, 1 volume-space. Example: `54 (from p. 5 — pp. 1-4 are ep 26's) to 66, vols 7-8`.
- `episode_annotations.chapters`: 3,132 lists, 4,564 entries. 1,512 bare, 1,435 range, 481 volume-space, 386 number + words, 355 free prose, 230 page parenthetical, 148 worded parenthetical, 17 unit word. 1,096 lists hold a worded entry.

**Against the counts of 2026-12-14** (`wave4b.md:1254-1257`):

| measure | then | now |
|---|---|---|
| lists | 9,091 | 9,091 (matches) |
| entries | 12,490 | 12,508 with `allSegments`; 12,435 with commas only |
| bare or range | 9,598 | 9,613 |
| lists with a worded entry | 1,935 | 1,924 |
| nested parentheses | 46 | 6 |

Neither split I tried gives 12,490. That record does not say how it split the lists or what it called prose. "382 free prose the reader's pattern does not take" may have been every entry whose head is not a number or range: my count of that is 140 plus 162 volume-space. The differences stay open. The method of the earlier count would settle them.

## (5) The words that already name a kind

**The labels registry: each part of an episode** (`lib/labels/episode-parts.ts`)
- **From** (lines 11-45): The source; Same story, other series = `chain_source` (14); Another work = `side_source` (54); The author, unpublished; Added by the studio; Recap of earlier episodes = `recap` (29), and divergence by a look.
- **Adapted** (46-63): Only here, ruled word "sole adaptation"; Also elsewhere, ruled word "weightless". The record says "Nothing stored today. My rulings say sole adaptation and duplicate".
- **Affects the type** (64-80): Yes / No, worked out, not stored.
- **Treated** (81-128), any number per part: As written; Out of order = `rearranged` (1,081); Shortened = `abridged` (245); Partially adapted = `partial` (622), "Only part of the chapter, or of the chapters, it covers"; Minor changes and Different events = `divergence` (845); Loosely follows = `loose_parallel` (85); Moved scene = `graft` (304).
- **Story weight** (129-150): Turning point, ruled word "load-bearing"; Main story; Side story = `side_story` (116).

**The labels registry: a chapter position** (`lib/labels/chapter-position.ts`)
- **Continue point:** Mid-chapter = `open`, Next chapter = `walk`, Skipped chapter = `hole` (0 stored), After the finale = `post_series`; `parity` retired, 11 still stored.
- **Source beyond the anime:** Not animated yet, worked out, not stored.

**The labels registry: any value** (`lib/labels/any-value.ts:12-108`)
- Source values: Anime Filler List, Anime Filler Guide, AniList, MangaUpdates, Wikipedia, A fan wiki, Another site. There is no "scan reader" value.
- Certainty: Derived, Worked out, Researched, Ruled.
- Confidence: High, Medium.

**The research agent** (`.claude/agents/research-agent.md`)
- Line 283: "Deliver `chapters_adapted` as a COMMA-SEPARATED chapter list … never prose"
- Lines 96-124: A4, A10, A12, A47, `anchor_hostile` for A44 rows, "page splits live in `chapters_adapted`"; covered means finished
- Lines 32-69: canon, mixed, filler; adopted{basis}, side_source, retconned; T28; the sole-adaptation exception

**Batch 25** (`scripts/ingest/research/batch25/`)
- `PROTOCOL.md:24-29`: a first-time chapter is bare; a touch takes a parenthetical saying what kind of touch (a tail, a fragment, a flashback or re-shown material naming the first episode, a half or a page range).
- Verdict shape (7 files, 65 anchors): each anchor is `{episode, end_chapter, start_chapter, chapters_adapted, volume, confidence, why, sources}`.
- Each annotation is `{episodes, kind, chapters, note}`, and its note opens "weight: <word>".
- Example as stored: `110 (pp 6-8 only: Hermit's Three-of-Cards warning, a fragment; the chapter's story is in ep 41), 113-114`.

## (6) What my answers of 2026-12-14 add

All three are in `docs/restructure/2026-12-14-rm73-sources/READERS.md`:
- **Call 7** (line 293): "each fact storing "scan reader" as its kind of source", used when RM78's source kind exists.
- **Call 9** (line 297): "the Media Arts Database is the base chapter list to 2017," by printed number and order, "a part of RM78's design".
- **Call 11** (lines 302-305, ruled at 320): "hand-set continue points retire with RM78". Until then the converted rows stay and the census lists drift. 899 manual continues stand today.

**Ledger `C7`** (`lib/ledger/c.ts:163-189`), "Curated continue metadata survives writers and healers": live. A manual or source continue is never overwritten. It is enforced in `syncAnchors`, `applyContinua`, the healer and `continues.ts`, with audit classes `ruling_violation`, `continue_provenance_missing`, `continue_offwalk_curated` and `continue_source_without_kind`. Call 11 changes it through `/add-rule` (PLAN RM78).

## (7) Screens and app files

- `src/components/MangaMappingDisplay.tsx:37-47` (on `AnimeDetail.tsx:272, 292`) shows "vol · ch:" from a string built at `assemble.ts:119-123`.
- That string comes from `supabaseSource.ts:41`, which selects `'episode, volume, chapter, start_chapter'`, never the sentence.
- `EpisodeList.tsx:713-718` shows `row.ch` from `lib/mapping.ts`.
- `EpisodeList.tsx:651-656` shows a watch-order entry's chapter and volume.
- `watch_order_entries.chapters_adapted` is selected (`supabaseSource.ts:96`) and carried (`assemble.ts:188`, `types/anime.ts:80`), but no component draws it.
- The app reads annotations as `'episode, kind'` only (`supabaseSource.ts:59`).
- Outside the app: 10 files under `docs/restructure/2026-12-12-rm58/page*/` name the list, among them `page/index.html` and `page6/index.html`. I did not open them.

---

- Answer: the sentence is `chapter_anchors.chapters_adapted` (9,091 lists, 12,508 entries); `watch_order_entries.chapters_adapted` (29) and `episode_annotations.chapters` (3,132) hold the same kind of list.
- Finding 1: the walk's reader takes 879 worded entries as whole, e.g. `56 (tail: …)` and `4 (most)` (`coverage.ts:46-47`, `data/cross.txt`).
- Finding 2: `episode_correspondence` already stores one row per episode and span with a kind, but only 63 rows on one series (migration 20260829100000:47-63).
- Finding 3: the database checks no `continue_kind` value (11 `parity` stored), and no single lib writer exists for a manual row's sentence: each apply script upserts its own (`batch24/apply-w2.ts:68`).
- Not reached: nothing refused me. Not settled: how the counts of 2026-12-14 were made (`wave4b.md:1254`); where `sync-watch-order`'s `rec` comes from; the RM58 page files; how many watch-order entries are surfaced.
- Tool calls: 67.
- Files written: `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/rows.jsonl`
- Scripts: `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/scripts/shapes.py`, `recount.py`, `reader-touch.ts`, `cross.py`, `g4.py`, `emit.py`, `check.py`
- Data: `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/B/data/` (`anchors.jsonl`, `woe.jsonl`, `ann.jsonl`, `corr.jsonl`, `afg.jsonl`, `schema.jsonl`, `shapes-*.json`, `cross.txt`, `reader-touch.json`, `entry-touch.jsonl`, `recount.txt`, `g*.json`)
- The repo was only read; nothing in it was written.
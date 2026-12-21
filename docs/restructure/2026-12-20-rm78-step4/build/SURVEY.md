# RM78 step 4 survey: the walk and the note read the rows (read-only, 2026-12-20)

Repo `/Users/sean/Projects/mangamapper` at `9f14f18f`. Every path is from the repo root. I read files, `grep` and `git log` only. No script was run and no database was read. A count of tests means `grep -cE '^\s*(it|test)(\.each)?\('` on the file. A `.each` call counts as one, so it understates the cases it generates. Raw notes: `step4-survey-rawnotes.md` beside this file.

**The answer first.** Today the walk reads only the hand-written sentence (`chapter_anchors.chapters_adapted`), plus the stored START/END and annotations. Nothing in the walk reads `episode_chapters`. Rows are read in three places only, and all three are gates or census checks: START/END checks (`episode-edges.ts`), a census that compares the sentence with the rows (`walkTouchOffRows`), and the re-shown check. Four separate call sites build the walk, each with its own reads. A hand-set point is `chapter_anchors.continue_source = 'manual'`. The browser app shows no per-episode continue point or note at all.

## 1. The walk today

| file:symbol | inputs (what it reads) | outputs | callers | tests |
|---|---|---|---|---|
| `scripts/ingest/lib/coverage.ts:269` `buildCoverage` | `CoverageAnchor[]` (`:35-45`: `episode, chapter, start_chapter, chapters_adapted, continue_*`). Each row's **sentence** is read through `spanReadings(r.chapters_adapted)` `:293`. Annotations `abridged/partial/graft/recap` are read in a fixed precedence `:313-327`. A START is derived for an END-only row `:303-307`. Position A47 governs a unit above END `:330` | `CoverageIndex` `:231-256` (`byChapter`, `finishedAt`, `endOpenAt` `:343`, `finishedBy` `:358`, `finishedLaterBy` `:366`, `startOf`, `notMapped`) | `continues.ts:259`, `heal-coverage-continues.ts:60`, `audit-ui-truth.ts:788`, `convert-curated-continues.ts:65` (EVENT) | `coverage.test.ts` 104 (761 lines) |
| `coverage.ts:158` `spanReadings` / `:151` `spanContributions` | the sentence's words: SCRAP `:59`, WHOLE_WORDS `:60`, share words `:130-135` | per unit `{touch, segment, closes, share}` | buildCoverage, rowFacts `:423`, `census-checks.ts:192` | in coverage.test |
| `coverage.ts:415` `rowFacts` | row + index. `cell` = the **stored list** less scraps and anything above END `:420-429`. Skips `:441-461`. Value: `endOpenAt` ? END : END+1, stepping over finished chapters `:463-466` | `RowFacts` `:385-400` (`cell, skips, unclaimed, steppedOver, partial, value`) | walkContinue; `census-checks.ts:116,140,162` | coverage.test |
| `coverage.ts:505` `continueNote` | `skips, steppedOver, partial` | the note string, cut at 600 `:518` | walkContinue `:540` | coverage.test |
| `coverage.ts:535` `walkContinue` | row, index, `{finale, unit}` | `WalkResult` `:521-532` (`value, kind open/walk/default/post_series, stored, facts, note`) | `continues.ts:263`, healer `:66`, audit `:795`, convert `:70`, `census-checks.ts:128` | coverage.test |
| `coverage.ts:209` `EXTENT_TOUCH` | `episode_chapters.extent` → Touch (`whole`/`shortened` → whole, `partially_adapted` → part, `moved_scene` → never) `:210` | — | **only** `census-checks.ts:198` (walk_touch_offrows). The walk does not use it | — |
| `scripts/ingest/lib/continues.ts:247` `walkSeries` | series, anchors, annotations, types. Skips loose series `:255`; in healer scope also an empty mode or no instrument `:256`; A44 suppressed `:259` | `{walks, indexes}` | readContinueRulingInput `:279`; `walksOf` `:268` | `continue-rulings.test.ts` 41; `continue-rulings-blind.test.ts` 52 |
| `continues.ts:272` `readContinueRulingInput` | `series` `:275`; `chapter_anchors` (`chapters_adapted, start_chapter, chapter, continue_*`) `:276`; `episodes.type` `:277`; `episode_annotations` `:278`. **No `episode_chapters`** | `ContinueRulingInput` + totals `:280` | page `cases.ts:19`, `counts.ts`; research applies `batch26/apply-w5-continues.ts`, `apply-w6-continues.ts`, `rm101/apply-continues.ts`, `rm81/apply-jujutsu-kaisen.ts`, `rm81/w2-package.ts`, `rm99/apply-soul-eater-not.ts` | — |
| `continues.ts:168` `planContinueRulings`, `:286` `applyContinueRulings` | rulings plus the walk. Refuses a release whose value is not the walk's `:190`. Curate gates `:202-216` | plan with hash `:222` | the research applies above | continue-rulings tests |
| `scripts/ingest/heal-coverage-continues.ts` (100 lines) | its **own** reads: `chapter_anchors` with the sentence `:55`, `episodes` `:57`, annotations `:59`, then `buildCoverage` `:60` and `walkContinue` `:66`. It does **not** go through `readContinueRulingInput` | writes `continue_chapter/kind/note` with `continue_source='healer'` `:89-91`; clears `:81`, and clears off-walk series `:47`; restamps a curated row's kind `:69-71` | run by hand / consolidate | none of its own |
| `scripts/ingest/lib/episode-edges.ts:66` `deriveStart`, `:78` `deriveEnd`, `:32` `edgeRowsOf`, `:45` `isStoryRow` | **rows** (`unit, extent, reshown, story_weight`). `isStoryRow` excludes re-shown, `moved_scene` and `glimpse` `:45-46` | a verdict that moves the edge one unit; `beyond` reported | `anchor-research-write.ts:279-287` (a **gate** on a research change; it reads rows `:440-441`); `census-checks.ts:358-364` `edgesOffRows`; `research/rm101/apply-edges.ts` | `episode-edges.test.ts` 25 |
| `src/lib/mapping.ts` | the app's `AnimeSeries`/`MappingSummary`; the chapters string is `START-END` | the app's position math: `lastChapterNumber` `:15`, `canonEpToCh` `:213`, `canonEpStartCh` `:248`, `chapterForEpisode` `:322` | the app | `src/lib/mapping.test.ts` 11, plus `mapping.position.test.ts` |

**What reads rows already:** START/END are checked against rows, and only as gates and census (`deriveStart`/`deriveEnd`). The walk itself still reads the **stored** `start_chapter` and `chapter` (`coverage.ts:295-296`). A position with no rows keeps its stored edges (`episode-edges.ts:144-146`; `anchor-research-write.ts:25-27`: "RM78 step 4 brings the rest").

**What still reads the hand-written list:** chapters adapted (`rowFacts.cell`), finished/open (`spanReadings` → `byChapter`, `endOpenAt`), skips, the value, and the note. That is everything in the coverage walk. The header lists what it cannot read in the words: "RM78 step 4 reads the rows instead" (`coverage.ts:19-30`).

**Four call sites build the walk, each with its own reads:** `continues.ts:259`, `heal-coverage-continues.ts:55-66`, `audit-ui-truth.ts:66,788,795` and `convert-curated-continues.ts:60-70` (EVENT). The census also calls `rowFacts`/`walkContinue` directly (`census-checks.ts:116,128,140,162`).

## 2. Hand-set continue points

- **Storage:** `chapter_anchors.continue_source`, with `check in ('manual','healer','source')` (`supabase/migrations/20260827100000_continue_source.sql:14-15`). The backfill sets it at `:16-22`. Types are at `continues.ts:23`.
  - `manual` means hand-set ("an apply / ruling", `continues.ts:9`): `isCuratedContinue` `:34`.
  - `healer` means the walk's own.
  - `source` means afg-continua's (`:9-12`).
- **Labels:** `manual` lands on both Researched and Ruled, "Hand-set and frozen: no healer may overwrite it" (`lib/labels/any-value.ts:149,160`). `healer` lands on **Best estimate** (`any-value.ts:139-142`).
- **The ruled map:** `lib/rulings/curated-continues.ts` holds 2 entries: eyeshield-21 57→115 `:13-21`, and naruto-shippuden 154→410 `:23-32`, whose `retiresWhen` names RM78 step 4 `:31`. `curatedStandsByRuling` (`coverage.ts:557-566`) also lets a curated value stand when it is a named C1 (`NAMED_C1` `:556`) or a finale above an unknown.
- **The 877:** **not found as a figure in any file.** It appears only as words in `RULES.md:21`, `RECORD.md:71` and `docs/STATE.md:11`. The page's `counts.ts:53` counts `notes_by_hand` (`continue_note && continue_source==='manual'`), which is 430 in `counts.json`. `notes_by_rule` is 3025. The likely source is `chapter_anchors` where `continue_chapter is not null and continue_source='manual'`. That is **unverified**: no database was read.
- **Writers and healers of continue points:**
  - `writeCuratedContinue` `continues.ts:68`, used by about 20 `history/` and batch23/24 applies.
  - `planContinueRulings`/`applyContinueRulings` `:168,:286`.
  - `heal-coverage-continues.ts` (the healer).
  - `heal-retired-continue-kinds.ts` (36 lines, restamps kinds).
  - `convert-curated-continues.ts` (104 lines, the one-time EVENT that writes `:96`).
  - The C7 carry-over on a cron rebuild: `lib/anchors.ts:234-245` (applyContinua), `:461,:528` (syncAnchors).

| id | title | enforcement paths | auditClass |
|---|---|---|---|
| C1 `c.ts:12` | "C1: a mid-chapter ending continues in the straddled chapter" | batch17/PROTOCOL.md; coverage.ts#endOpenAt; heal-coverage-continues.ts (`:23-27`) | continue_offwalk_healer, continue_offwalk_curated (`:30`) |
| C2 `c.ts:36` | "C2: continue-read flows forward (the coverage walk)" | coverage.ts#walkContinue, #rowFacts, #buildCoverage, #curatedStandsByRuling, #healerRowSettled, #curatedListedOffWalk, #spanReadings; heal-coverage-continues.ts; audit classes.continue_offwalk_healer/curated, walk_touch_offrows; rulings/curated-continues.ts#CURATED_CONTINUES; census-checks.ts#walkTouchOffRows (`:46-60`) | continue_offwalk_healer, continue_offwalk_curated, jump_across_unmapped, continue_behind_unmapped, second_showing_unexplained, walk_touch_offrows (`:64`) |
| C6 `c.ts:139` | "continue_kind: open \| walk \| post_series; the ruled note" | coverage.ts#STORED_CONTINUE_KINDS, #continueNote, #formatNumbers; continues.ts#UNWRITTEN_CONTINUE_KINDS, #CuratedContinue, #restampedKind; heal-coverage-continues.ts; heal-retired-continue-kinds.ts (`:149-158`) | continue_offwalk_healer (`:162`) |
| C7 `c.ts:168` | "Curated continue metadata survives writers and healers" | anchors.ts#syncAnchors, #applyContinua; history/apply-research-batch-17.ts#CURATED_CONTINUES; heal-coverage-continues.ts; continues.ts#isCuratedContinue, #writeCuratedContinue, #planContinueRulings, #applyContinueRulings; audit classes.continue_provenance_missing, continue_offwalk_curated (`:178-189`) | ruling_violation, continue_provenance_missing, continue_offwalk_curated, continue_source_without_kind (`:193`) |

C6's statement also says "A curated one may stand for the facts its note carries, its kind walk". C5 (`c.ts:112`) shares the continue classes and adds `anchor_beyond_display_total` (`:132`).

## 3. The note today

- **Generated:** only `continueNote` (`coverage.ts:505-519`). It emits:
  - "Skips ch N, previously adapted in ep …"
  - "…, not adapted until ep …"
  - "…, partly adapted in ep …" (`PARTLY_ADAPTED` `:488`)
  - "…, not adapted in later ep"
  - multi-outcome "Skips ch A-B: …; …" `:511-513`
  - "Ch X previously adapted in ep …" (stepped over) `:516`
  - "Ch N partially adapted", for the open END only `:517`
  - The parts are joined by " · " and sorted by first chapter `:518`.
  - Explicitly not written: "End of ch" and "Scene from ch" ("not ruled yet", `:503-504`).
- **Stored in:** `chapter_anchors.continue_note`. The healer writes `w.note || null` (`heal-coverage-continues.ts:90`; `continues.ts:129-130`). A hand note is the note of a `manual` row, at most 600 characters (`continues.ts:120,210-213`). The old healer prefixes are still recognized (`continues.ts:30`).
- **Other note columns, not the continue note:** `chapter_anchors.note` (`census-checks.ts:61`) and `episode_chapters.note` (a row's own words).
- **The browser app:** it reads `chapter_anchors` columns `episode, volume, chapter, start_chapter` **only** (`src/data/catalog/supabaseSource.ts:40-41`).
  - Per-episode chapters = `"START-END"` or the END alone (`src/data/catalog/assemble.ts:120-123,148`).
  - The series-level `continueFrom` = the furthest END + 1 (`assemble.ts:305,337-344`).
  - `chaptersAdapted` comes from `watch_order_entries` only (`supabaseSource.ts:96`, `assemble.ts:188`, `src/types/anime.ts:80`).
  - No `.tsx` reads `continue_chapter`, `continue_note` or `chapters_adapted`; only the generated `src/integrations/supabase/types.ts:57-91` names them.
  - **No per-episode continue point or note is on screen today.**

## 4. The row's shape

- **Columns** (`lib/episode-chapters.ts:68-87`): series_id, episode, watch_position, seq, work, volume, chapter, extent, pages_from, pages_to, reshown, first_episode, note, written_by, source_kind, certainty, verdict, story_weight. Their kinds are at `:117-136`.
- **Extents** `:10`: whole, shortened, partially_adapted, moved_scene. `few_pages` retired 2026-12-20 `:7-9`.
- **`EPISODE_CHAPTER_STORY_WEIGHTS`** `:16`: turning_point, main_story, side_story, glimpse.
- **Certainties** `:48`: derived, worked_out, researched, ruled. **Writers** `:21`.
- **"Moved scene" today** is the extent value `moved_scene` alone. Edges skip it (`episode-edges.ts:46`) and the walk would read it as never (`coverage.ts:210`). It is the one out-of-place mark (`RULES.md:32`).
- **Migrations on the table:**
  - `20261215100000_episode_chapters.sql` (create; checks `:31-40`; extent `:35`)
  - `20261216100000_replace_episode_chapters.sql`
  - `20261217100000_episode_chapters_source_kind_thirteen.sql`
  - `20261217100100_episode_chapters_read_from.sql`
  - `20261217100200_replace_episode_chapters_read_from.sql`
  - `20261217100300_replace_episode_chapters_with_read_from.sql`
  - `20261217100400_episode_chapters_read_from_tells_nullable.sql`
  - `20261219200000_empty_episode_chapters.sql`
  - `20261220100000_episode_chapters_story_weight.sql`: adds the column `:18-21`, moves few_pages `:27`, re-makes the extent check `:32-34`.
- **A new column must re-make both SQL functions** as that migration did:
  - `replace_episode_chapters`: key allow-list `:124`, insert `:152-153`.
  - `empty_episode_chapters`: key lists `:278-279`, compare `:329-330`.
  - See `:13-14`. `episode-chapters.test.ts` holds the lib lists to the migrations in order (`:35-60,182`; 26 cases).
- **Naming:** `YYYYMMDDHHMMSS_snake_case.sql`.
- **The one row writer**, `lib/episode-chapters-write.ts` (1004 lines; tests 99), refuses:
  - bad flags `:65-72,568-586`
  - a column of the wrong kind `:330-331`
  - a word outside `WORDS` `:162` (written_by, extent, story_weight, certainty, source_kind)
  - the table's own checks (`tableFaults` `:179-200`): no chapter and no volume, first_episode without reshown, pages reversed, empty text, NUL or lone surrogate, integer bounds, episode below 0
  - a bad or repeated position, an empty list, a row at another position, a seq that is not 1..n (`listFaults` `:319-339`)
  - read_from faults `:247-299`
  - P8: a derivation list over research rows refuses the run `:434-450`
  - a new or touched re-shown-over-a-part fault (`reshownFaults` `:411-422`)
  - count, plan or hash mismatches, and P32 short reads `:520`
  - The SQL function refuses rows changed since the read (`20261220100000:148-150`).
- **`lib/rulings/edge-holds.ts`:** an entry is `{episode, edge: 'start'|'end', value, rows_say}` (`:13`), with a reason, cite and retiresWhen. **3 entries**, all dragon-quest-the-adventure-of-dai END holds (eps 70, 80, 87) (`:21-23`). `RECORD.md:72` says "5 edge holds", which does not match. They are read by `edgesOffRows` via `edgeHold` (`audit-ui-truth.ts:850`). No orphan listing (`:6-10`; RM103 (f)).

## 5. The labels registry

- **How a value is registered:** a question in `lib/labels/<block>.ts` holds values. Each value has `stored: [{table, column, key, who, how?}]`. An empty or null value is recorded in `outside.ts`.
- **`episode_chapters.extent`:** question "Treated" in `episode-parts.ts`:
  - `whole` → Whole chapter `:95`
  - `shortened` `:106`
  - `partially_adapted` `:112`
  - `few_pages`, retired `:118-121`
  - `moved_scene` → Moved scene `:142`
  - `reshown='true'` → Re-shown `:149`
  - "Out of order" `:98` exists, stored only as `episode_annotations.kind='rearranged'`.
- **`episode_chapters.story_weight`:** question `story_weight` `:155-183`. Only `glimpse` is stored (`:179`). turning_point, main_story and side_story have `stored: []` or annotation-only (`:162-173`; RM103 (i)). Null is `left_empty` (`outside.ts:25`).
- **Held by:**
  - `labels.test.ts` in `npm test`. The registry is checked against `baseline/<LABELS_BASELINE>/structure.json` and `map.jsonl` (`:30-114`). "every word lib/episode-chapters.ts allows" covers extent, written_by, source_kind and certainty (`:283-291`). **story_weight is not in that list** (it is tested separately, `:242-245`).
  - The baseline `LABELS_BASELINE='2026-12-20-glimpse'` (`labels/index.ts:25`) moves only on Sean's word, by a kept `scripts/restructure/labels-baseline-<date>.ts` (`:23-24`; 9 exist).
  - Census class `label_outside_list` (`audit-ui-truth.ts:1302`).
- **`npm run ledger:check`** (`scripts/restructure/ledger-check.ts`, 175 lines) checks no labels. It checks enforcement paths exist (`:52-55`) and that each auditClass exists (`:61`).
- **A new column's values need:** a value with `stored` (or a new question), a map.jsonl line in a new baseline (Sean's word), `outside.ts` for null, and a line in `labels.test.ts:284`.

## 6. Audit classes

All are declared at `audit-ui-truth.ts:120-132`; kinds are in `lib/census-kinds.ts`.

| class | kind | what it lists | where |
|---|---|---|---|
| continue_offwalk_healer | violation `:35` | a healer row whose value, kind or note is not the walk's; a healer leftover on an unwalked series | audit `:785,:804` |
| continue_offwalk_curated | queue `:35` | a manual or source row off the walk, unruled | audit `:800`; `continues.ts:231` |
| continue_provenance_missing | violation `:49` | a value with no source | audit `:478` |
| continue_source_without_kind | violation `:68` | a source with no kind | audit `:480` |
| ruling_violation (C7) | violation `:49` | a curated row carrying a healer note | audit `:477` |
| continue_behind_unmapped | listing `:90` | a value behind a not-mapped episode | `census-checks.ts:124`; audit `:790` |
| jump_across_unmapped | listing | an unclaimed skip across a not-mapped episode | `census-checks.ts:137`; audit `:791` |
| second_showing_unexplained | listing | cell chapters more than 5 below START already finished | `census-checks.ts:156`; audit `:792` |
| walk_touch_offrows | listing `:93` ("the size of RM78 step 4") | the sentence's reading vs the rows' extent, per chapter | `census-checks.ts:185`; audit `:778-781` |
| start_off_rows / end_off_rows | queue `:47` | an edge the rows would move, unless held | `census-checks.ts:358-363` |
| edge_beyond_rows | queue | a story row two or more chapters beyond an edge | `:360,:364` |
| edges_without_rows | queue | a manual position with a START and no rows | `:355` |
| reshown_over_a_part | queue | a re-shown row over earlier parts | `episode-edges.ts:110`; audit `:855` |
| anchor_beyond_display_total | (C5) | a continue past the display total + 1 | audit `:922` |
| label_outside_list | queue `:71` | a stored word no label names | audit `:1302` |

## 7. The edge functions

- `supabase/functions/_src/`: refresh-afg, -afl, -anilist, -discovery, -mu. **None imports coverage, continues or episode-edges** (imports at `_src/*.ts:8-17`).
- refresh-afg imports `applyContinua, syncAnchors` (`_src/refresh-afg.ts:14`). That code carries `continue_*` across rebuilds (C7; `anchors.ts:234-245,461,528`).
- **Every bundle is still rebuilt on any `lib/` change:** `libHash` covers all of `scripts/ingest/lib` except `ledger/` and `fixtures/` (`scripts/ingest/lib-hash.ts:16-22`; P3).
- Build: `npx tsx scripts/ingest/build-functions.ts` (`:4`). Deploy: `npm run deploy:functions` = `tsx scripts/ingest/deploy-functions.ts` (`package.json:18`). Migrations: `supabase db push --remote --yes` (`CLAUDE.md` Profile).

## 8. The sketch (`page/sketch.ts`, 152 lines)

- **Exports:** `SRow` `:20`, `Rec` `:21`, `BEGUN_WINDOW = 5` `:29`, `sketchSeries(rows, ends, starts, story_episodes)` `:31`. It returns `{episode(ep, today)}` `:151`.
- **Internals:**
  - `afterGlimpse` `:38-44`.
  - `finishedAt`: first whole, else the last part when there are 2 or more part episodes, else never unless earlier story exists `:47-55`.
  - The list in order `:66`; START/END `:67`.
  - Open per C1, through the next stored START `:69-74`; value `:80-85`.
  - Phrases: scene `:89-90`, re-shown `:92-94`, glimpse `:96-97`, partially adapted near and far `:102-110`, shortened `:112-113`, skips `:114-139`.
  - "(best estimate)" when every row is `worked_out` `:60`.
- **Distance from lib quality:**
  - No lib reader. `cases.ts:20` selects `episode_chapters` through `selectAll` directly. `ends`/`starts` come from **stored** chapter_anchors (`cases.ts:31-32`).
  - Chapter-null rows are dropped (T24 volumes; `cases.ts:27`). `work` is ignored.
  - `assume` overrides an extent for the page (`cases.ts:28`).
  - No annotations, no A44, no loose or instrument scope, no `post_series`, no `vol` unit.
  - Its kinds are labels, not `open/walk/post_series`. No 600 cap. Magic `<=100` and `+500`.
  - **Its skip note is copied from today's note when the cell agrees** (`:115-120`).
  - No tests.

## 9. RULES.md lines against the ledger

Keyword search: `scratchpad/scripts/ledger_kw.py`, which splits the records by `id:`.

| line | rule # | new record or amends | evidence |
|---|---|---|---|
| 10 | 1 list (whole, shortened, part, in order) | new record; the code is `rowFacts.cell` | `coverage.ts:404-406,420-429`; app shows START-END `assemble.ts:120-123` |
| 11 | 2 scene, glimpse, re-shown out of the list; in the note | amends C6, plus the list record; the edges are already A10/A47 | `isStoryRow` `episode-edges.ts:45-46`; scene words unwritten `coverage.ts:503-504`; "glimpse"/"moved scene" hits only A10, A47, T28 |
| 12 | 3 bigger piece is a part | new | no hit; A47's statement: a pulled-forward scene "stored as a moved scene" never sets END; ties to #23 |
| 13 | 4 glimpse | stands: T28 sliver clause, A10 | T28 and A10 statements; `episode-parts.ts:177` |
| 14 | 5 rest after a glimpse = whole | new (amends C2's FINISHED) | no hit for "rest of"; `sketch.ts:38-45`; `coverage.ts:14-18` |
| 15 | 6 START/END | stands: A10, A47 | `episode-edges.ts:66-86`; but the walk reads the stored edges `coverage.ts:295-296` |
| 16-18 | 7-9 C1 | stands: C1, re-implemented on rows | `endOpenAt` `coverage.ts:343-357`; closing share `:135,:335` |
| 19-20 | 10-11 C2 | stands: C2; #11's "out of order" needs #23 | `coverage.ts:463-466` |
| 21 | 12 no hand-set point | amends C7 ("a change to C7 through /add-rule", `PLAN.md:18`), plus C2's curated clauses and C6's "a curated one may stand" | `coverage.ts:557`; `curated-continues.ts`; `continues.ts:34`; `any-value.ts:149,160` |
| 22 | 13 every note by rule | amends C6 | `coverage.ts:505`; 430 hand notes (`counts.ts:53`) |
| 23 | 14 every part "partially adapted" | amends C6 (today the open END only) | `coverage.ts:517`; "partially adapted" hits only C6 |
| 24 | 15 "begun in ep N" past 5 episodes | amends C6 (a new phrase) | no hit; `sketch.ts:29,102-110` |
| 25 | 16 scene, glimpse, re-shown, shortened phrases | amends C6 | `coverage.ts:503-504`; no hit for "shortened" |
| 26 | 17 "(best estimate)" | new; no hit for "best estimate" or "worked_out". The labels' Best estimate = `certainty worked_out` and `continue_source healer` | `any-value.ts:139-142`; `sketch.ts:60` |
| 27 | 18 skips, stepped over | stands: C6 | `coverage.ts:508-516` |
| 28 | 19 each row's share; finished at first whole, else last part | amends C2's FINISHED (ruled 2026-12-14) | `PLAN.md:18`; `coverage.ts:14-18` |
| 29 | 20 shortened vs partially | stands in the labels; no ledger record | `episode-parts.ts:103-114`; `coverage.ts:210` |
| 30 | 21 every short first showing weighted, with a reason | new (gate plus audit); the column exists | `20261220100000:18-20`; RM103 (h)(i) |
| 31 | 22 neighbors sharing a chapter each hold a part | new (gate plus audit); touches A10/A47 ("A chapter split between two episodes is in both") and C1 (next START = END) | `sketch.ts:70-73`; `coverage.ts:346-347` |
| 32 | 23 in order / out of place stored apart | new record plus migration. The label "Out of order" exists (`episode-parts.ts:98`, annotation only); A41/R10 govern `rearranged` | `episode-chapters.ts:10`; "out of order" hits G54, I41, T26 only |
| 33 | 24 pause, then a rule, an adjustment or an exception | applies or amends P9 ("The sanctioned exception shape is a declarative per-series record carrying its reasoning and its retiring condition") | P9 statement |

## 10. What step 4 must also carry, or must not break

- **No hand-set point, the healer owning them all:** "no continue point is set by hand once the rows hold what a hand-set point was set for, the healer owning them all (call 11, a change to `C7` through `/add-rule`)" (`docs/PLAN.md:18`).
- **The sentence is not regenerated here.** RM78 says "the sentence is kept as display text, generated from the rows" (`PLAN.md:18`). Step 3's record puts that at step 5 ("Before step 5 writes the sentence from the rows, the count is put to me", `2026-12-16-rm78-step3/RECORD.md:566-567`).
- **The dry run comes before any apply:** "a dry run of every value that moves" (`PLAN.md:18`; `RECORD.md:60`).
- **The edge weights come in RM81's waves**, not here (`PLAN.md:18`; `RECORD.md:14`).
- **RM103 (f):** edge-hold orphans are listed nowhere (`PLAN.md:73`; `edge-holds.ts:6-10`).
- **RM103 (h):** `research/rm81/PROTOCOL.md` and the verifier ask no weight for a short edge piece: "with step 4" (`PLAN.md:73`).
- **RM103 (i):** `story_weight` labels map only `glimpse`: "with the same step" (`PLAN.md:73`; `episode-parts.ts:162-179`).
- **Step 3, `RECORD.md:570-571`:** "a `whole` row far outside its list's run finishes its chapter and must not pull END backward".
- **Step 3, `RECORD.md:693`:** "a chapter a waiting list names is never counted finished by one partial row".
- **Step 3, `RECORD.md:565-567`:** titled bonus chapters have no row (they come back at step 7).
- **`curated-continues.ts:31`:** naruto-shippuden 154 retires with this step.
- **`RECORD.md:68-69`:** FotNS 144 (195 → 196) and D.Gray-man 98 wait on wave 3.
- **725 positioned episodes have no rows** (`RECORD.md:25`). Their stored edges stand (`episode-edges.ts:144-146`), so the walk needs a stated behavior for them.
- **`coverage.ts:25-30`:** the walk's LEFT cases point to step 4 (hunter-x-hunter 36/62, record-of-ragnarok 18, naruto-shippuden 155, oshi-no-ko 14).
- **`walk_touch_offrows`** is "the size of RM78 step 4" (`census-kinds.ts:91-93`; `census-checks.ts:183-184`). C2's enforcement and auditClass name it (`c.ts:58-59,64`).
- **P3:** all five bundles are rebuilt and deployed (`CLAUDE.md` invariant 2; `lib-hash.ts`).

## Open questions the code does not answer

- **The 877:** what it counts. It is not in any file; the nearest stored figure is 430 hand notes (`counts.json`).
- **Edge holds:** 5 (`RECORD.md:72`) or 3 (`edge-holds.ts:21-23`).
- **A chapter shown once as a part:** the sketch never finishes it (`sketch.ts:53-54`). RULES #19 says "else at its last part".
- **T24 volume series** on rows: the sketch drops them (`cases.ts:27`); the walk has a `vol` unit (`continues.ts:261`).
- **Another work's rows (`work`):** the census excludes them (`census-checks.ts:187`); the sketch does not.
- **Annotations** (`abridged/partial/graft/recap`, `coverage.ts:313-327`): do they still feed the walk?
- **`continue_source='source'`** (afg-continua, C7): does it survive #12?
- **Labels:** every point becoming `healer` lands on Best estimate (`any-value.ts:141`), which collides with #17's "(best estimate)" on `worked_out` rows.
- **START/END:** does step 4 write them from rows, or keep the stored ones as gated today?
- **The out-of-place flag:** a new `episode_chapters` column (both SQL functions re-made) or an extent split. Its stored words and labels question are unnamed.
- **Display:** no app surface shows a per-episode continue point or note (`supabaseSource.ts:41`). What shows the "on screen" lines (#1, #3)?
- **The six research applies calling `readContinueRulingInput`:** are they records or live? Their behavior changes with the reader.

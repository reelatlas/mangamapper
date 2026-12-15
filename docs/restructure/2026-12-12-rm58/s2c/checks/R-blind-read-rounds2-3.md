**Verdict**

1. **The migration: apply it.** It only adds, the four changed lines are sound, and nothing in it can damage existing data; what I found there are notes.
2. **The rows: do not write them yet.** Two rule faults can write a wrong row (question 3 fault A, question 4 fault B), the `1,144` shape is not held, four of the twelve checks cannot fail, and the failure message can be lost.
3. **After the fixes, a new dry run:** the 15,637 will move, so `--expect-rows 15637` is stale by design.

"My" below means Sean's (my START, my continue point). Everything was read by hand from `git show 20e76bad:<path>` in `/Users/sean/Projects/mangamapper`; no test, script or query was run. No command was refused by the hook.

## The eleven rows

| # | question | result | evidence and case | how serious |
|---|---|---|---|---|
| 1 | The migration as changed | **holds**, with notes | The diff is the nullable `chapter` plus `episode_chapters_unit_check` and `episode_chapters_work_check`. It is one `create table`, three indexes, RLS, one policy and grants. It is the newest migration on the branch and `main` has none later. It fails cleanly only if the table already exists. The unique indexes are on `(series_id, episode, seq)` and `(series_id, watch_position, seq)`, so the nullable `chapter` does not touch them. `(series_id, chapter)` is not unique, so a null is harmless. | note |
| | Shapes the checks let in | note | `work = ' '` passes `work <> ''`. A volume-only row may carry any extent and pages, though the comment says "a row a volume names whole". `first_episode` may equal its own episode or be later. `reshown` may be true with no `first_episode`. Pages may be zero or negative. `chapter` may be negative. No check ties `written_by` to `certainty` or `source_kind`. `pages_from` without `pages_to` is allowed and needed: `62 (p.7-)` is real. | note; none blocks applying |
| 2 | Whole or wait | **holds** | `episode-chapters-convert.ts` 267-292: every waiting branch is `return wait(...)`, and rows are pushed only after the last one. `ownReason` (204-215) gives the first five in order, then lines 271, 274, 276, 279, 281 follow. One `lists.push` a position. | none |
| 3 | Each waiting rule by hand | **fault** (A, C) | **A, the neighbor rule reads the neighbor's first reason, not its entries.** Line 256: `hides = ... ownReasons[k]?.reason === UNCOUNTABLE_ENTRY \|\| ... ODD_NUMBER`. A neighbor with a worded entry and an uncountable one waits as `worded_entry`, so it hides nothing. Case: ep 3 `2 (tail), 4 (most) + minor ch-5 pulls`, ep 4 `5-6` → ep 4 writes 5 and 6 `whole`, though ep 3 pulls from chapter 5. The same holds for a worded entry whose span cannot be read (`012 (part)`, `10.5-12 (part)`: `chapters: null`, line 157). At most 165 lists hide this way (426 uncountable entries, 261 lists waiting for one). | **fix before any row is written** |
| | | | **C, `1,144` is not held.** Only a group starting with zero is caught (line 118, by the split at the comma). `1,144` splits to `1` and `144`, both plain. With START set it waits as `outside_start_end`, the wrong reason. With START null it writes chapters 1 and 144 `whole`, and every check passes. The dry run shows 0 odd numbers today. | fix before any row is written; one query settles today's exposure |
| | | note | Line 141 says "a range of 400 chapters or more", but `1-400` (400 chapters) converts and `1-401` waits. A non-breaking space at an entry's edge is trimmed by `allSegments` and the entry reads plain. | note |
| 4 | The boundary case by hand | **fault** (B), one call for me | **B, a partner whose own START or END disputes the shared chapter still makes the other's row.** `boundaryChapters` (227-246) never reads START or END. Case: ep 47 `136-138`, ep 48 `138-141` with START 139 → ep 48 waits (`138 outside 139 to 141`, a real example), ep 47 writes 138 `partially_adapted`, `worked_out`. My C1 reads a chapter open when "the next canon / mixed row starts on it", and by START ep 48 does not. So "as my continue point reads it today" is not true there. Four of the ten outside examples have this shape (jujutsu-kaisen 48, one-piece 556, ragna-crimson 10, the-seven-deadly-sins 82). | **fix before any row is written**, or rule it |
| | | call | "Last chapter of A's list" is the last listed, not the highest (line 190). A `12, 10`, B `10-11` → 10 is the boundary chapter, though A's END is 12. Out-of-order lists are real (`65, 64, 68, 49`). Recommendation: the boundary chapter must also be A's highest and B's lowest. | my call |
| | | holds | The other cases come out as the rules say; see the paper runs. A missing episode number blocks (line 198). An unknown type word passes as filler, which contradicts "unknown is never filler" in the comment, but none can be stored. | note |
| 5 | Episode types | **holds** | `episodes.type` is held to `canon`, `mixed`, `filler` by `20260826200000_three_standings.sql`:12. `anime-only-canon` is staging only. Canon and mixed block, filler passes. `episodes.format` (recap, special) is not read. A canon episode with no source pages blocks, which is the safe direction. No type is treated wrongly. | note: fail closed with `t !== 'filler'` |
| 6 | The source kind rule | **holds** | Line 60: `sourceKindOf(sourceType)?.unit !== 'chapter'`. Null, unknown, a missing series row, the three novels, `visual_novel`, `video_game`, `original` and `other` wait. Manga, manhwa, manhua, webtoon and doujinshi convert. One function, called once (script line 67). The words "the source is not a manga" are loose, since a manhwa converts. | note |
| 7 | Writer, certainty, source kind | **holds**, unchanged | `lib/episode-chapters.ts` is not in the diff. Lines 287-289 are the same three expressions as `0ec3bfee` lines 231-233. `any-value.ts` 27, 40, 52, 78 match `WRITER_PROVENANCE`. | none |
| 8 | The script | **fault** (D, E), rest holds | Holds: `--dry-run` returns at line 108 before `startRun`, and the client refuses every non-GET. `--apply` without a whole-number `--expect-rows` is refused at 51-55 before any read. The mismatch (111), the non-empty table (113) and a failed check (107) all stop before `startRun` (115), in both modes. | |
| | | | **D, four checks cannot fail.** "rows = rows by extent / writer / certainty" count the same loop twice (`tally` 323-327). "lists read = converted + waiting" is the same (318-319). No check reads a value: a wrong chapter number with the right count, a wrong extent, a wrong `seq`, or a list that should have waited all pass twelve of twelve. Faults A, B and C all pass. | fix before any row is written |
| | | | **E, the "what is left" line can be lost.** Lines 131-132: `finishRun` runs before the `throw` that carries `said`. If it fails (the network case), I see only `finishRun(n): ...`. The delete's error is not read, though the re-count covers that. | fix before any row is written (two lines) |
| 9 | The tests | **fault** | Rules with no case that fails on removal are listed below. The script has no test at all. Tests that cannot fail on behavior: line 210 (`WAIT_ORDER` compared with its own literal) and line 263 (`DESIGN_FIGURES` the same). | fix with A to E |
| 10 | The docs | **fault** | Five sentences the code does not bear out, quoted below. | note; fix with the code |
| 11 | The real dry run | **holds**, three could not tell | All 20 converted examples and every waiting example sit in the class the rules give, as far as one list shows. No example looks wrongly converted on its face. Three waiting examples have the boundary shape and I could not see why they wait. | none; one print would settle it |

## Paper runs

**One entry, then the list**

| sentence | split and read | outcome | right? |
|---|---|---|---|
| `1,044` | `1` plain, `044` leading zero | waits, `odd_number` | yes |
| `1,144` | `1` plain, `144` plain | START set: `outside_start_end`; START null: rows 1 and 144 `whole` | **no (C)** |
| `012` | leading zero | waits, `odd_number` | yes |
| `12.50` | trailing zero | waits, `odd_number` | yes |
| `10.5` | plain | one row, 10.5 `whole` | yes |
| `12–13` (en dash) | not plain, number-like | waits, `odd_number` | yes |
| `12` nbsp `-` nbsp `13` | number-like | waits, `odd_number` | yes |
| `12,` nbsp `13` | trimmed to `12`, `13` | two rows | note |
| `0` | plain | row 0 `whole` if inside START to END | yes |
| `1-400` | 13 − x rule: difference 399 | 400 rows | yes; the wording says otherwise |
| `1-401` | difference 400 | waits, `uncountable_entry` | yes |
| `5`, START 5, END 5 | equal to both | converts | yes |
| `4-5`, START 5 | 4 below START | waits, `outside_start_end` | yes |
| `4-5`, START null, END 5 | no lower bound | converts | yes |
| `5-7, 6` | 5, 6, 7, 6 | waits, `listed_twice` (6) | yes |

**Each reason: one that waits, one just inside**

| reason | waits | converts |
|---|---|---|
| no sentence | null, an empty string, spaces | `3` |
| writer | `7` written by `research` | `7` written by `afg` |
| worded | `25 (tail pages), 26-27` | `25, 26-27` |
| uncountable | `3, 4 (most) + minor ch-5 pulls`; `10.5-12`; `13-12` | `3, 4` |
| odd | `012` | `12` |
| source kind | `3-4` on a light novel, or a null kind | `3-4` on a manhwa |
| START to END | `11-13` with START 12 | `12-13` with START 12, END 13 |
| twice | `12, 12` | `12, 13` |
| shared | ep 1 `11-12`, ep 2 `20`, ep 3 `12-13`: 1 and 3 wait | ep 1 `11-12`, ep 2 `12-13` |
| shared, worded span | ep 5 `10-12`, ep 6 `12 (second half), 13`: ep 5 waits `12, also ep 6` | |
| neighbor | ep 3 `3, 4 (most) + minor ch-5 pulls`, ep 4 `5-6`: ep 4 waits | the same with a canon episode between |
| neighbor, **fault A** | should wait: ep 3 `2 (tail), 4 (most) + minor ch-5 pulls`, ep 4 `5-6` | **it converts**: 5 and 6 `whole` |

**The boundary case**

| case | outcome | right? |
|---|---|---|
| A(5) `10-12`, B(6) `12-14` | 12 `partially_adapted` on both, the rest `whole` | yes |
| the same, filler ep between | the same | yes |
| canon ep between, no row | both wait, `shared_chapter` | yes |
| canon ep between, a row with no sentence | both wait; the middle waits `no_sentence` | yes |
| mixed ep between | both wait | yes |
| A `10-12`, B `12`, C `12-14` | 12 `partially_adapted` on all three | yes |
| A `10-14`, B `12-16` | both wait | yes |
| A `10-12`, B `11-13` | both wait | yes |
| A `12, 10`, B `10-11` | 10 is the boundary chapter: A gets 12 `whole` and 10 partial | last listed; my call |
| A, B adjacent, D(50) `12` | all three wait | yes, the safe direction |
| partner worded elsewhere: B `12, 13 (first half)` | B waits; A writes 12 partial | sound by "both entries are plain" |
| partner uncountable: B `12, 13 + bits of 14` | A waits, `neighbor_uncountable` | yes |
| partner outside its START: B `138-141`, START 139 | B waits; A writes 138 partial | **no (B)** |
| episode number missing between | blocks | yes |
| unknown type word between | passes as filler | cannot be stored today |

## Tests: rules with no case that would fail

- **B starts its list on the shared chapter** (line 238): no case has B holding it elsewhere while all else passes.
- **Sharing that chapter and no other** (line 242): the overlap test `10-14` / `12-16` already fails on the edges.
- **Last listed against highest:** `12, 15` fails either way.
- **A partner waiting for another reason:** no case.
- **The order of reasons as the code tries them:** only worded before uncountable, uncountable before odd, and twice before shared have a case. Writer before worded, odd before source kind, source kind before START to END, START to END before twice, and shared before neighbor have none.
- **The neighbor rule with a worded and an uncountable entry together:** line 187 holds only the worded-alone case.
- **The range cap's edge:** only `1-500`; nothing at 400 or 401.
- **A thousands comma outside `1,0xx`; an unknown type word; a non-breaking space at an entry's edge:** none.
- **The four checks of fault D:** never made to fail, and cannot be.
- **The script:** the two flags, `--expect-rows`, the three refusals and the take-back have no test.

## Docs: sentences the code does not bear out

- **DESIGN §3:** "a neighbor (no canon or mixed episode between) whose own entries cannot be counted". The code asks whether the neighbor's first reason is uncountable or odd (fault A).
- **DESIGN §3:** "a number written oddly (a leading zero, `1,044` split at its comma, ...)". It omits the trailing zero the code holds, and reads as if any thousands comma were caught (fault C).
- **DESIGN §3:** "Partially adapted, Worked out, on each, as my continue point reads it today". Not true where the partner's START is past the shared chapter (fault B).
- **DESIGN §2**, the `chapter` row: "a number; 10.5 is allowed". The migration now lets it be empty on a volume-only row. Step 2's line still says "The 9,613 plain entries converted by script", but lists convert, and 890 all-plain lists wait.
- **`docs/architecture.md`:** "step 2: a list whose every entry is plain, written whole; every other list waits". An all-plain list also waits for five other reasons.

The runbook entry and the roster note match the code. Two things they leave out: both flags together are refused too, and the dry run also prints the lists the two passes split differently.

## The dry run's examples

- **A boundary chapter (10):** every partial row is the first or the last of its list, as the rule needs. 07-ghost 23, boruto 62, dragon-ball 118, fairy-tail 167, hunter-x-hunter-2011 102, my-hero-academia 68, one-piece 387 and 853, one-punch-man 28, slam-dunk 79. Boruto 62 and one-piece 853 are partial at both ends, which is right only if both neighbors meet them.
- **Every row whole (10):** all plain, rows equal chapters, in listed order.
- **Waiting classes:** each of the 55 I read fits its reason. The re-zero lists wait as uncountable, not as source kind, which is the order.
- **Could not tell (3):** one-piece 324 (`439-440`, 440 also ep 325), the-seven-deadly-sins 89 (309 also ep 90) and a-certain-scientific-railgun 53 (49 also ep 52). Each is adjacent and shares one edge chapter, so it waits rightly only if the partner's entry is worded or not at its edge.
- **The figures add up:** 6,278 + 3,139 = 9,417 lists; 12,881 + 2,756 = 15,637 rows; afg 2,513 and manual 243 make the 2,756 boundary rows.

## Outside the questions

- `--expect-rows` holds the count only. A sentence the cron rewrites from `12-13` to `13-14` between my read and the apply keeps the count and changes the rows.
- `updated_at` has a default and nothing that moves it on a later update.
- The dry run would be easier to check if a `shared_chapter` or boundary example printed the partner's sentence.

## What I could not determine

- **How many live lists faults A, B and C touch.** It takes three read-only counts: lists with both a worded and an uncountable entry whose neighbor converted; converted lists whose boundary partner waits `outside_start_end` on the shared chapter; sentences matching a digit, a comma and three digits.
- **Whether the tests pass at `20e76bad`:** nothing was run.
- **The three waiting examples above:** their partners' sentences.
- **Why no `mu`, `wiki` or `afg-continua` row converts** (77 positions by DESIGN §1): likely no sentence or a waiting list; one count by writer would show it.

## Counts

- Holds: 5 (questions 2, 5, 6, 7, 11), plus question 1 with notes.
- Fault: 5 (questions 3, 4, 8, 9, 10).
- Could not tell: none as a whole row; four items inside, listed above.
- Tool calls: 17 of 60.
- Read for yourself: fault A (line 256 against the test at 187-189), fault B (lines 227-246 against 273-274 and C1 in `scripts/ingest/lib/ledger/c.ts`:17), fault D (`tally` 316-331 against checks 2, 10, 11, 12 at 411-424).

The dry run I read: `/private/tmp/claude-501/s/500411379476/scratchpad/s2c/R-dry-run-round3.txt`
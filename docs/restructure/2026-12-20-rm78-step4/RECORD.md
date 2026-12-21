# RM78 step 4: the walk and the note read the rows (the workshop)

Opened 2026-12-20, the twelfth sitting, on my yes of that day. The plan and my words: `docs/FINDINGS.md` ▸ Thirteenth
pass ▸ "The workshop". What is agreed: the rows are the truth; the chapters list, START, END, the continue point and
the note are worked out from them; every note is generated; a glimpse is shown in the note; and the continue point
follows the main continuity (round 4: my yes to "the earliest chapter an episode leaves open" was reversed the same
day, and the rule stays as it stands, C1 and C2).

| step | what | where it stands |
|---|---|---|
| 1 | Page 1, what exists: each kind of fact a row holds, its count, one real episode for each | published 2026-12-20; my reaction the same day: good, more context and the recommendation wanted |
| 2 | The words: one recommended phrase a case, and their order | folded into the same page at round 2, on my word (https://claude.ai/artifact/4RFQMKKLzMtmdszKeuwyTt, source: `page/`); ruled through round 6, every call below closed, the rules in `RULES.md` |
| 3 | The build: the walk and the note read the rows; a dry run of every value that moves, by kind | after the words |
| 4 | The weights: the edges on a piece of one or two pages, in RM81's waves | with wave 3 |

## Page 1

Built by `page/build.py` from `page/spec.json` (every word), `page/counts.ts` (every number, read from the database)
and `page/cases.ts` (each episode's chapters, continue point and note, from the repo's own walk,
`lib/continues.ts#readContinueRulingInput`). `page/scripts/shots.mjs` renders it at 1280 and 390 px in both themes and
checks it (nine checks, all passing before it was published).

What the page found, read 2026-12-20:

- 23,817 rows on 8,708 episodes; 725 episodes with a position have no rows yet.
- On 395 of 8,667 episodes the chapters the walk reads from the hand-written list differ from the chapters the rows
  hold as adapted (first shown, not a glimpse, not a moved scene, up to the END). Twelve of them are on the page:
  an empty list (Saint Seiya 40, Bleach: Thousand-Year Blood War 31, Ajin 1), a re-shown chapter counted as adapted
  (Kingdom 82, My Hero Academia 169), a moved scene counted (Beastars 27 and 47, A Couple of Cuckoos 36), the two
  skipped chapters shown as the list (Kimi ni Todoke 39), prose read as nothing (Fist of the North Star 144).
- The stored column for a row's story weight already admits `turning_point`, `main_story`, `side_story` and
  `glimpse` (`lib/episode-chapters.ts#EPISODE_CHAPTER_STORY_WEIGHTS`); only `glimpse` is written, on 6 rows.
- The opened row was sketched in words on 2026-12-16 (`../2026-12-16-rm78-step3/examples/`, my answers as
  recommended): a part with its pages, "finished here", a moved scene, a re-shown chapter with its first episode,
  shortened, best estimate. None of it is built. One of its answers meets my words of 2026-12-20: there, a moved
  scene shows when the row is opened; my words of today put an out-of-order chapter in the list with a note
  (150, 172 to 175). Page 2 puts the two side by side.

Cases my words of 2026-12-20 add, each on the page: several episodes starting on one chapter (case 5), the rest of a
chapter after a glimpse (case 7), a chapter far out of order in the list (case 10).

## Rounds

**Round 1, what exists** (2026-12-20, the page). Built and published as above. Picture: `page/shots/round-1-1280-light.jpg`.

**Round 2, today and recommended side by side** (2026-12-20, the page). My note: "I need a little help understanding what is the column. Oh, rule words it today ... And then your column sketched ... if you have like a recommended in there ... how we'll potentially showcase it in the UI with episode, chapter, continue point, and note. Then anything that's just ... to help me understand the back end, that can be in like a column next to it ... only on back end"; and examples with a range of chapters and chapters out of place. The cause: the page listed what exists and held the recommendation back for a second page (S70), and two column heads were the session's shorthand. The change: the heads are "Note written automatically today" and "Recommended note", with a legend; a list "What I recommend"; each case draws two tables in the screen's four columns, today (the repo's walk, read from the list) and recommended (`page/sketch.ts`, a sketch of the rules run on the stored rows), each with a fifth column, back end only; the continue point is the chapter alone and the note carries the rest; a line for every episode whose chapters or continue point the recommendation moves; the stored list and rows fold away under each case; one case added (a skipped chapter adapted later, whole: Jujutsu Kaisen 30). The evidence: 11 checks pass at 1280 and 390 px in both themes (`page/scripts/shots.mjs`); the page kit's check passes; the live file is the built one by its hash (`17ee0337ccad`, 119,979 bytes, the artifact's file list against `shasum`). The page has no script, so there was no script to check or smoke-call. Not read back in a browser tab after the publish. Picture: `page/shots/round-2-1280-light.jpg`.

**Round 3, Naruto 96 to 100 in case 2** (2026-12-20, the page). My note: "Okay, as I'm reading through this, I realize I need a little bit more context on some of these. For number 2, chapters left open, can I see in the Naruto examples, can I see what episodes 96, 97, and we have 98, and then also 99 and 100 look like? That way I can just kind of understand like, yeah, basically the today and the recommended, but including like that list, so I can have a better context of how it will flow, because I think I just need more context to be able to make understand like what will be helpful to our users or not." The change: case 2 shows episodes 96 to 100 in both tables; an episode with no position draws a dash for its chapters and its continue point (97, filler; 99, mixed, no position stored, its annotation in the back-end column); every row carries its type beside its number. What the run shows: after episode 98 the recommended continue point is 173 (today 174), and after episode 100 it is 179 (today 181), since chapter 179 is held there as a part (its Lee scenes) and nothing later is stored as finishing it. The evidence: 11 checks pass at both widths and themes; the page kit's check passes; the live file is the built one by its hash (`ebbfe0db6515`, 125,112 bytes). Not read back in a browser tab after the publish. Picture: `page/shots/round-3-1280-light.jpg`.

**Round 4, the continue point follows the main continuity** (2026-12-20, the page). My note: "we've been overthinking it ... wherever ... the chapter ended, if the chapter ended on something that was partially adapted, then the continue point can start from that same chapter. If the chapter ended on something that was fully adapted, then the continue point should logically flow into the next chapter ... chapters that are out of order ... would not influence the continue point ... we should not be trying to navigate if something is still open or closed" (whole in `docs/FINDINGS.md` ▸ Thirteenth pass). The cause: round 2's sketch sent the continue point back to the earliest chapter an episode leaves open, the session's proposal of the morning, which I had agreed to for Fist of the North Star 144 and here saw on a run of rows (Naruto 98 to 173, Naruto 100 to 179). The change: the sketch's continue point is the rule as it stands (C1, C2), read from the rows: the last chapter in order where the episode stops partway through it (its own part, or the next episode starting on it), else the next chapter not yet adapted, stepping past chapters adapted earlier; a chapter left open earlier in the episode, a scene and a skip never move it. The notes are as round 2: every chapter left open is still named. The evidence: the recommended point equals today's on 37 of the page's 39 positioned episodes; the two that differ are set by hand today (Fist of the North Star 144, 195 against 196, on rows assumed until wave 3; D.Gray-man 98, 143 against 144, where chapter 144's page is a glimpse). 11 checks pass; the live file is the built one by its hash (`05ad000a1655`, 124,882 bytes). Not read back in a browser tab after the publish. Picture: `page/shots/round-4-1280-light.jpg`.

**Round 5, the rules in one table; a scene out of the list; a part named once** (2026-12-20, the page). My notes (whole in `docs/FINDINGS.md` ▸ Thirteenth pass): the three clauses kept at round 4 are sound and are to be rules, "not just 1 off hand notes"; Fist of the North Star 144 follows the rule, 196; a glimpse is "worth mentioning in the notes" and "not something we include in our chapter listing"; "just let me know what was partially adapted", without "begun in" where it is the episode before; "ep 25 here would not list ch 53 if its just a scene"; and "solid rules in place that dont rely on hand notes". The change: `RULES.md` holds the rules as one table of 20 lines, each marked a rule today (its ledger id) or new, and the page draws it in place of the list of recommendations; a scene from another chapter leaves the chapters list (my answer of 2026-12-16 again; round 2 had put it in); every part is named "partially adapted" whether the episode leaves it open or finishes it, and "begun in ep N" stays only where the earlier part is not in the episode before (Naruto 107, Beastars 27). The evidence: 12 checks pass; the live file is the built one by its hash (`cee807ca1866`, 128,457 bytes). Not read back in a browser tab after the publish. Picture: `page/shots/round-5-1280-light.jpg`.

**Round 6, a window of five for where a part began** (2026-12-20, the page). My note: "instead of just like one previous episode ... a canon/mixed episode list ... if it's like within the last like 5 episodes ... we don't need to specify ... where it begun" (whole in `docs/FINDINGS.md` ▸ Thirteenth pass), with my yes to no hand-set continue points and to the out-of-place column, "(best estimate)" kept in the note on my second word of the same message, and two questions answered in the reply (a part in one episode and whole in another; shortened against partially adapted). The change: the sketch says where a part began only when its earlier part stands further back than the last five canon or mixed episodes, filler not counted (`page/sketch.ts#BEGUN_WINDOW`); Naruto 107 and Beastars 27 lose the words, and Naruto Shippuden 112 joins case 6 as the one that keeps them ("Ch 317, 318 partially adapted, begun in ep 56"). `RULES.md` is 24 lines. Measured on the table, read 2026-12-20: of 5,845 parts, 2,731 have an earlier part; it stands further back than one canon or mixed episode on 126, than three on 53, than five on 23, than ten on 10. The evidence: 12 checks pass; the live file is the built one by its hash (`41da3287a688`, 130,916 bytes). Not read back in a browser tab after the publish. Picture: `page/shots/round-6-1280-light.jpg`.

What the sketch gave at rounds 2 and 3, before round 4 (kept as the record of what was tried), on the page's 41 episodes (37 at round 2): the chapters differ from today's reading on 12, and the continue point moves on 9 (Naruto 98, 174 to 173; A Couple of Cuckoos 34, 105 to 104; Jujutsu Kaisen 30, 80 to 79; Beastars 27, 114 to 107, and 47, 176 to 177; D.Gray-man 98, 143 to 144; Dragon Ball Z 19, 211 to 212; Fist of the North Star 144 stays 195 with nothing set by hand, on rows assumed until wave 3).

The recommended phrases, each written by rule from the rows: "Ch 173, 174 partially adapted" (every chapter left open); "Ch 51 begun in ep 25" (a part whose first part is in an earlier episode); "Ch 28 partially adapted, begun in ep 39" (both); "Glimpse of ch 62"; "Ch 276 re-shown from ep 81"; "Scene from ch 184"; "Ch 172-176 shortened"; "(best estimate)" after the words it qualifies; the skip and stepped-over notes as today.

Resume: the build (step 3) on my go to its plan card (the section "Step 3, the build" below, with calls 12 and 13), then its dry run of every value and note that moves. No call of the rounds is open (my yes of 2026-12-20 to every recommendation of round 6).

| my call | the recommendation first, then the other choice | where it stands |
|---|---|---|
| 1. The phrases | As listed above, one a fact, in chapter order, joined by " · ". The other choice: my own words for any of them | my yes ("all the recommendations you've made on the page are good", round 4; confirmed after the read-back, "I agree with all your recommendations") |
| 2. A moved scene's chapter in the chapters list | In the list, the note saying it is a scene. The other choice: out of the list, named in the note only | RULED 2026-12-20, the other choice: out of the list, named in the note (my answer of 2026-12-16 again; a bigger piece from elsewhere is a part, and a part is in the list) |
| 3. The rest of a chapter after a glimpse | Counts as the whole chapter (Demon Slayer 32's chapter 62). The other choice: a part, noted | my yes (round 4; confirmed after the read-back) |
| 4. A chapter shown once, as a part, and never again | Stays open: the continue point is that chapter (Jujutsu Kaisen 30 reads 79). The other choice: counted finished where no later episode goes on in it | closed by round 4: the continue point never goes back for a chapter left open, so Jujutsu Kaisen 30 reads 80 as today and the note names 79 |
| 7. Fist of the North Star 144, which I set by hand at 195 (2026-09-02) | The rule's 196, the note naming 195 and 196 as partially adapted | RULED 2026-12-20: the rule, 196; my hand value retires. It lands with the build, once wave 3 has read the two episodes (released today, the walk would read the list's prose and write 197) |
| 8. D.Gray-man 98, set by hand at 143 with "partially adapted" | The rule, with no hand value | RULED 2026-12-20: the rule; the glimpse of chapter 144 is named and stays out of the list. Which chapter the rule gives rests on one fact wave 3 reads: chapter 143 whole in episode 98 (the row: 144) or a part (the stored words "shared with ep 99": 143) |
| 9. The last part of a chapter begun in an earlier episode, at an episode's end | The chapter counts as finished there and the point is the next chapter | RULED 2026-12-20: yes (C1's closing share, as it stands) |
| 10. No continue point set by hand (`RULES.md` line 12) | At the build, each of the 877 hand-set points is read against the rule: equal, it is released to the rule; different, the row or the rule is put right, and the list of them comes to me | RULED 2026-12-20: yes. Where a hand value seems needed, the work pauses and a rule is looked for first (`RULES.md` line 24) |
| 11. In order or out of place, stored apart from how much (`RULES.md` line 20) | A column of its own, so a whole chapter adapted out of order is in the list and never moves START, END or the continue point, with no hand hold. The other choice: as today, "moved scene" the one mark, and such chapters held by hand (5 edge holds, 88 positions queued) | RULED 2026-12-20: yes, the column |
| 5. "(best estimate)" on screen | Shown in the note, as I answered on 2026-12-16. The other choice: back end only for the first pass | RULED 2026-12-20: shown in the note (my second word of round 6's message, after "not in the note" in its first half): a reader who knows better can tell us |
| 6. Demon Slayer 32's two pages | Keep them a glimpse. The other choice: a part, END back to 64 | my yes (round 4; confirmed after the read-back) |


## Step 3, the build: its plan card (put to me 2026-12-20, the thirteenth sitting; my go the same day: "3 yes looks good and ready to porceed as you recommend")

What the code holds today, from a read-only survey of it (`build/SURVEY.md`, every claim with its file and line; one
figure read from the database the same day: 877 continue points are `continue_source = 'manual'`, 3,143 `healer`,
none `source`):

- The walk and the note read only the hand-written sentence and the stored START and END (`lib/coverage.ts`). The
  rows are read by gates and the census alone (`lib/episode-edges.ts`, `lib/census-checks.ts`).
- The walk is built in four places, each with its own reads (`lib/continues.ts`, `heal-coverage-continues.ts`,
  `audit-ui-truth.ts`, `convert-curated-continues.ts`).
- No per-episode continue point or note reaches the app: it shows START to END and one continue point a series
  (`src/data/catalog/supabaseSource.ts`, `assemble.ts`).
- 725 positioned episodes have no rows.
- A new column on `episode_chapters` re-makes both of its SQL functions (the precedent: migration `20261220100000`).
- The page's sketch (`page/sketch.ts`, 152 lines, no tests) is a reference, not lib code; it never finishes a chapter
  shown once as a part, where line 19 of `RULES.md` finishes it at its last part. The build follows `RULES.md`.
- `edge-holds.ts` holds 3 entries; this record's call 11 says 5.

The pieces, each a checkpoint (a row here, the state's pick-up line, committed and pushed):

| # | piece | who | closes when |
|---|---|---|---|
| 1 | One reader for the walk's input (anchors, episodes, annotations, the series, and the rows, paged), used by the four places | a builder | the census by class reads the same before and after |
| 2 | The column for in order or out of place: the migration, the writer, the labels, the tests | a builder, beside piece 1 | the gate; the migration applied and read back |
| 3 | The walk reads the rows: the chapters list, where a chapter is finished, START and END, the continue point (lines 1 to 12, 19, 20, 22). An episode with no rows keeps today's reading. The page's 41 episodes with their ruled answers are its cases, written first | the session writes the cases; a builder on the session's model builds to them; a checker on another model reads the walk against `RULES.md` | every case passes; the checker's faults are cases too |
| 4 | Every note written by rule (lines 13 to 18) | the same builder, after piece 3 | the same |
| 5 | Each new line a ledger record with its gate and audit class (`/add-rule`): seven new records, and C2, C6, C7 amended; RM103 (f), a hold whose edge moved is listed | the session | `ledger:check`, the census classes read |
| 6 | The dry run: every chapters list, continue point, note and edge that would move, by kind, with its count; each of the 877 hand-set points equal to the rule or different; nothing written | the session, a script | the list is in front of me |
| 7 | On my yes: the apply, the heal, the census, the five bundles deployed, `/consolidate deep` (P21) | the session | read back |

The estimate for pieces 1 to 6: about 5 hours, 25% of the session's window, 1.5M agent tokens (its basis: this
sitting's two builders, 90k and 318k tokens for five small pieces; the walk's 267 test cases move).

What would move the lineup: more than 300 of the 877 hand-set points differing from the rule adds a sampling
checker before the list comes to me; two rules disagreeing on a case pauses the piece (`RULES.md` line 24).

| my call | the recommendation first, then the other choice | where it stands |
|---|---|---|
| 12. The column's words. What exists: the label "Out of order", stored today only as an episode's `rearranged` annotation; my ruling's words were "in order or out of place" | One name for one idea: the column is `placement`, its values `in_order` and `out_of_order` under the label that exists, empty where no one has read it yet. The other choice: `out_of_place`, a second label beside "Out of order" | RULED 2026-12-20, the recommendation (my words: "for the calls 1 yes as recommended") |
| 13. The screen | The build changes the stored data and the notes; the opened row that shows an episode's chapters, continue point and note is a piece of its own after the dry run, a mock first. The other choice: the build draws them in the same piece | RULED 2026-12-20, the recommendation ("2 yes as you recommend") |

### The build's checkpoints

- **Piece 1, done 2026-12-20** (`041a7cee`, builder A on Opus: 158k tokens, 42 calls, 12 minutes): `lib/walk-input.ts#readWalkInput` reads the series, the anchors, the types, the annotations and the rows; the plan, the healer, the census and the convert event build the walk through `continues.ts#walkFromInput`. Closed on its test: the data census after the merge is the census before it, line for line, in all 134 classes (`npm run census` on `cae1b5ae` and on `041a7cee`). Each place's scope is kept as a named option; the four differences are RM100 (a)'s.
- **Piece 2, done 2026-12-20** (`a5283817`, builder B on Opus: 201k tokens, 66 calls, 13 minutes; types `1b22b91b`): migration `20261220200000` applied to production and read back (the column text and nullable, its check `in_order` or `out_of_order`, 23,817 rows and none with a value); the writer refuses a third word and a moved scene said in order; the SQL functions' cases, 160 of 160 on a throwaway local Postgres. The labels' baseline is `2026-12-20-placement`: `out_of_order` lands on "Out of order"; "In order" is a new label beside it, its meaning line the builder's words ("The source's events in their own order"), mine to change. `placement` may be left out of a row sent to the writer and is then empty, the one column so. Found, for my eye: a second "Out of order" stands in a series-level question (RM58: "Over half its mapped episodes go back in the source"), two meanings under one label (S29).
- **Pieces 3 and 4, built and held on a side branch** (`rm78-step4-walk`, pushed, head `42424001` on 2026-12-20; never merged to `main` before my yes, since the healer's next run would write its values): builder C on the session's model, from `a5283817`, its brief kept at `build/BRIEF-pieces-3-4.md`; four rounds, 535k tokens. Settled before it started, from my words of round 4 and the page I ruled on: one part alone never finishes its chapter (line 19's "last part" is of two or more); the walk reads the stored START and END and moves no edge (the 29 edges the rows would move and the 88 positions beyond an edge stay in their queues for wave 3).
- **Beside them**: builder D on Opus, the census check that every script in `history/` says where its rulings live (P34; my yes of 2026-12-20), with RM103 (m).
- **The walk's checks, 2026-12-20.** (1) The page's ruled answers: 47 of 47 (`lib/coverage-rows-page.test.ts`, its input read from the database and committed), with one answer changed on my call 8: D.Gray-man 98 reads 143 and "Ch 143 partially adapted · Glimpse of ch 144" until wave 3 reads whether chapter 143 is whole there (the page's 144 is kept beside it). (2) A blind read of the code against `RULES.md` by a checker on Opus: 15 of 22 lines held, 6 faults reproduced by running it (skips counted only inside START to END; the rest after a glimpse read whole though a later episode held more; a whole after parts; "begun in" naming a whole; a contradictory pair of phrases; a census helper dropping a stretch) and four tests that could not fail; each fixed with its case first. (3) A blind sample: a second checker derived 30 moved continue points by hand from the rules and the stored rows, without the tool's answers: 29 the same, the 30th undecided on a data fault (Mashle 24, START 73 above END 72). Reports: the session's scratchpad, their findings in the builder's commits on the side branch.
- **Two readings settled by the session and put to me on the page** (`RULES.md` line 24, the rule looked at first): one part alone never finishes its chapter; and where an episode's `partial` or `abridged` annotation and its row disagree, the annotation keeps the precedence it has over a sentence until research settles the row (498 chapters, 188 at an END: the census class `annotation_against_row`), since the rows alone moved 78 continue points on it, 57 past a chapter research called partly adapted. `graft` and `recap` are left to the rows, and the note speaks from the rows.
- **Piece 5's audits, built** (builder F on Opus, merged into the side branch): the census classes `neighbors_share_whole` (line 22: 216 rows), `short_showing_unweighted` (21), `row_outside_run_unplaced` (23), `continue_hand_set` (12) and `annotation_against_row`; the edges read `placement`. The ledger records are not written yet: the record is last, after my answers (`/add-rule` step 7).
- **Piece 6, the dry run, in front of me** (2026-12-20): https://claude.ai/artifact/LdiH7wYoGXomagc7dDcHDX, built by `dry/build.py` from `dry/before.json` (plan `146434f73aad`, today's walk) and `dry/after.json` (plan `70161d193547`, the side branch), 19 checks passing at 1280 and 390 px in both themes, the live file the built one by its hash (`d84d8c08a431`, 1,201,784 bytes). What it shows: 108 healer-owned continue points move the reader (24 held open today move later, 68 are held open on the episode's last chapter, 4 step further, 12 step less far); of 877 hand-set points 831 equal the rule, 29 differ, 5 stand by a ruling, 12 are not walked; 2,101 notes change and 1,374 appear; 2,403 of 3,475 notes written carry "(best estimate)". Nothing is written. My six calls are on the page.


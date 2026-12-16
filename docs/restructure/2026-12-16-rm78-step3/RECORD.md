# RM78 step 3: the waiting lists read into rows (from 2026-12-16)

My go: call 13 of 2026-12-16 ("Call 13, yes"), on the card drafted in
`docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "Stage 2d". My words at the start of this sitting: "ready to proceed
as you recommend ... if we can run lots of parallel tasks, let's really push the limits". This file is the step's
record: the card, the shape a reading comes back in, every brief, then what ran.

## The card

- **What:** the lists that wait in `chapter_anchors.chapters_adapted`, read into `episode_chapters` rows
- **Counted today, from the rows (2026-12-16 01:4x UTC):** 3,285 waiting; 324 hold no sentence and 85 wait for RM80, so 2,876 are for reading, on 165 series
- **By reason:** a worded entry 1,664; a chapter another position names 580 (131 by the greedy naming alone); outside START to END 298; cannot be counted 261; its neighbor cannot be counted 70; listed twice 3
- **Depth:** standard for the three builds; full for the reading
- **Order:** three builders now; a blind read of each before it is leaned on; the top-up's dry run to me; the trial of 12 series on two models; the wave
- **Lineup, builds:** three builders (Opus), each in its own worktree from the commit this file is pushed in
- **Budgets:** N 70 calls, X 150, W 150; about 0.7 million agent tokens; blind reads 0.3 million
- **Stops:** nothing merges red; no row is written before I have seen its dry run; the migration is applied by the session

## Decided by the session, by principle (mine to reverse)

1. **The greedy naming is narrowed by one rule, the page list.** Inside one parenthesis, once a page marker has set
   a number aside, the numbers after it are pages too for as long as only digits, hyphens, commas, spaces and `~`
   stand between them: `17 (p.1-2, 6-23, 33-37, 39-40)` names 17 and nothing else. A letter ends the list. Read
   from the 131 lists the greedy naming alone holds (`greedy-held.jsonl`): about 85 are held by such a list and
   nothing else. Not narrowed, because one or two lists do not earn a rule (S69): a count of pages (`last 5
   pages`), a season (`S1`), a part (`pt.1`), a page total (`of 18`); those stay held and go to the agents.
2. **A reading keeps its position's owner.** A row read from a stored sentence is `written_by` that position's
   `source`, its `source_kind` and `certainty` as `WRITER_PROVENANCE` gives them (the fact is still the guide's or
   the researcher's), and its `verdict` names the reading's file. The model's reading is a way of reading the same
   words, not a new source.
3. **A position's rows are written whole by one database function.** One call replaces every row of a position in
   one transaction, so a list is never half-written (the platform's own mechanism: a function, since the REST
   layer has no transactions). A derivation writer (`afg`, `afg-continua`, `mu`) never replaces rows a `manual` or
   `wiki` writer owns (`P8`).
4. **An agent reads only the words.** No outside source. A list its own words do not settle comes back as
   `needs_research` with the question.

## The shape of a reading (the contract between the packets, the agents, the check and the writer)

A packet is what an agent is given, one file a series. A reading is what it returns, one file a series:

```json
{
  "series_id": "world-trigger",
  "lists": [
    {
      "episode": 85,
      "sentence": "157 (p.10-19), 158-159, 160 (p.1-11, 14-16)",
      "outcome": "rows",
      "rows": [
        { "chapter": 157, "extent": "partially_adapted", "pages_from": 10, "pages_to": 19, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "157 (p.10-19)" },
        { "chapter": 158, "extent": "whole", "pages_from": null, "pages_to": null, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "158-159" },
        { "chapter": 159, "extent": "whole", "pages_from": null, "pages_to": null, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "158-159" },
        { "chapter": 160, "extent": "partially_adapted", "pages_from": 1, "pages_to": 11, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "160 (p.1-11, 14-16)" },
        { "chapter": 160, "extent": "partially_adapted", "pages_from": 14, "pages_to": 16, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "160 (p.1-11, 14-16)" }
      ],
      "left_out": [],
      "question": null,
      "remark": null
    }
  ]
}
```

- `sentence` is the packet's sentence, copied character for character
- `outcome` is `rows` or `needs_research`; the second has no rows and a `question`
- the order of `rows` is the list's order (`seq` is made from it)
- `extent` is one of the table's five words; `reshown` with `first_episode` where the words name the earlier episode
- `read_from` is the exact stretch of the sentence a row was read from
- `left_out` names a chapter the sentence mentions that this episode does not adapt, each with a `why` (`{ "chapter": 79, "why": "held back to ep 32" }`), and a `work` where it is another work's chapter
- Since the third sitting (builder Z): a `left_out` entry may instead be `{ "chapter": null, "work": "<the title as written>", "why": … }` for a chapter the sentence names by its title alone; it answers for no number. A worded span whose dash is set off by spaces (`36 (cont.; …) - 38`) names its inner chapters as the tight form does
- `remark` is free: a disagreement between the sentence and the stored START and END goes there
- Tightened after the blind read of the check (2026-12-16): a field the contract does not name fails the reading; a row with pages may be `whole` ("6 (complete — pp.106-146)"; the first fix round's opposite rule was wrong) but is never `few_pages`, which the lib sets by count; `read_from` holds the row's own chapter as written; a chapter that is not a whole number passes only where the sentence writes it out; a row counted in volumes has `chapter: null`, its `volume`, and the volume written in the sentence

## Every builder

1. **Start.** Your worktree begins at the commit this file was pushed in; read `git log -1` first. Run `npm ci`
   once. Read `CLAUDE.md` (the hard invariants, the commits section) and
   `docs/restructure/2026-12-14-rm78/DESIGN.md` §2 and §3 before your first edit.
2. **Not yours.** Another builder's files (the table below); `supabase/functions/refresh-*/index.ts` (the built
   bundles: never run `build-functions.ts`; the session rebuilds them at the merge); the database (you have no
   `.env.ingest`: no script of `scripts/ingest/` is run against anything, a dry run included; the session runs
   every dry run); `main`; a push. If your piece needs a line in another builder's file, do not write it: say the
   exact line in your reply.
3. **Rules.** A rule lives in `scripts/ingest/lib/` and is never inlined at a call site (`P2`). No fix that works
   for one series only (`P9`). A new script is registered where `convert-episode-chapters.ts` is
   (`scripts/ingest/rosters.ts`, `docs/runbook.md`) and described where the table is (`docs/architecture.md`).
4. **Tests.** Each rule has a case that fails before it and passes after, beside the file's existing tests
   (`*.test.ts`, run by `npm test`). A new file of cases is run 20 times before the gate.
5. **Commits.** One change a commit, conventional prefix, subject under 72 characters, `RM78 step 3` and the
   ledger ids in the body. Each commit is made on the gate's exit status, in one line, the gate taking a slot:
   `python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c 'npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs' > <your folder>/gate-<n>.txt 2>&1 && npx tsc -b --noEmit && git add -A && git commit -m "..."`
   (the second `npx tsc` is on purpose: the commit hook looks for the gate's first step in the line). Your folder
   is `/private/tmp/claude-501/s/201709156859/scratchpad/step3/<your letter>/` (make it). A timeout in the browser
   suite is read as load first: look at the file, wait a minute, run the line again once; a second failure is
   reported, not retried.
6. **Stop** at your budget of tool calls and report what stands. What you could not finish is left out of the
   commits, and said.
7. **Reply**, as text, ten lines: what was built; each commit's hash and subject; the gate's last result word for
   word; what the brief asked that was not done, and why; every line you need in another builder's file; every
   migration you wrote (its file, and what it changes in the live database); what a dry run of any script you
   changed would now print, in a line; the files changed; your tool-call count. American spelling; where you
   write words I will read, they are in my voice ("my yes", "my ruling"), never "he".

| builder | what | files it owns | budget |
|---|---|---|---|
| N | the greedy naming narrowed | `scripts/ingest/lib/episode-chapters-convert.ts`, `episode-chapters-convert.test.ts` | 70 calls |
| X | the writer of a position's rows, and the converter's top-up | `scripts/ingest/lib/episode-chapters-write.ts` and its test, `scripts/ingest/lib/episode-chapters.ts` and its test, `scripts/ingest/convert-episode-chapters.ts`, one new migration under `supabase/migrations/`, `src/integrations/supabase/types.ts` if the function must be typed there, `scripts/ingest/lib/db.ts` only if a dry run must refuse the new call | 150 calls |
| W | the packets, the reading's check, the reading turned into rows | new `scripts/ingest/lib/episode-chapter-readings.ts` and its test, new `scripts/ingest/episode-chapter-packets.ts`, new `scripts/ingest/check-episode-chapter-readings.ts` | 150 calls |

X and W each add a line to `scripts/ingest/rosters.ts`, `docs/runbook.md` and `docs/architecture.md`: merged one
after the other, the second by hand where the lines meet.

## Builder N: the greedy naming narrowed

**Goal.** `chaptersNamedAnywhere` and the proof's second reading of the same thing (written by hand, apart from
it: check 9, "whole rows whose chapter any other position's sentence names anywhere = 0") both stop reading the
numbers of a page list as chapters, by decision 1 above, and nothing else about either changes.

**The rule, in its words.** Inside one parenthesis, once a page marker (`p`, `pp`, `page`, `pages`, each with or
without a dot and a space, as the reading already knows them) has set a number aside, each number after it is a
page too for as long as only digits, hyphens, commas, spaces and `~` stand between it and the number before. The
first letter, or the closing parenthesis, ends the list; a number after that is read as before.

| sentence | names before | names after |
|---|---|---|
| `16, 14 (p.21-24), 15 (p.10), 17 (p.1-2, 6-23, 33-37, 39-40)` | 16, 14, 15, 17, and 6 to 23, 33 to 37, 39, 40 | 16, 14, 15, 17 |
| `32 (pp.1-5, 9-29, 33-38), 33 (pp.1-26), 34 (pp.28-30), 35, 36 (pp.1-14)` | 32 to 36, and 9 to 29, 33 to 38 | 32, 33, 34, 35, 36 |
| `91 (p1-2, 6-19), 92, 93` | 91, 92, 93, and 6 to 19 | 91, 92, 93 |
| `1 (graft: p25, 36, 44-65 — bulk of ch 1 backstory as flashback), 11` | 1, 11, 36, 44 to 65 | 1, 11 |
| `169-171 + ch 172 pp 3-6 (the Shachi/Lin exchange at the shore)` | 169, 170, 171, 172 | the same (no parenthesis holds the list; unchanged) |
| `56 (+start of 57; ch-55 recap; ch-60 bit)` | 56, 57, 55, 60 | the same |
| `58 (last 5 pages), 59-60` | 58, 59, 60, 5 | the same (a count of pages is not narrowed) |
| `212 (pp. 2-10 of 18 — first-time pages)` | 212, 18 | the same (`of` is a letter: the list has ended) |
| `68, 69 (p.2, 4, 6-8, 10, 11), Kalego Gaiden 1` | 68, 69, 4, 6, 7, 8, 10, 11, 1 | 68, 69, 1 |

Each row is a test case, for both readings. The 131 lists the greedy naming alone holds today, each with the
sentences that hold it, are `docs/restructure/2026-12-16-rm78-step3/greedy-held.jsonl`: a test reads that file and
holds, list by list, whether it is still held by the greedy reading of its partners' sentences (commit the
expected answer as a second fixture beside your test, made by your code and then read by you, every line: a list
that stops being held must be one whose every holding number sat in a page list). Say the count that clears.

**Ruled out.** Any other narrowing (a count of pages, `S1`, `pt.1`, `of 18`); any change to what the converter
writes for a list it already converts; `DESIGN.md` (the session amends §3's words).

## Builder X: the writer of a position's rows, and the converter's top-up

**Goal.** One writer through which every later write of `episode_chapters` goes: a position's rows written whole
or replaced whole in one transaction, held to a dry run's counts; and a top-up mode of
`convert-episode-chapters.ts` that writes the lists the converter converts and the table does not hold yet.

1. **The row type.** `EpisodeChapterRow` in `lib/episode-chapters-convert.ts` types `pages_from`, `note`, `work`
   and others as `null` because step 2 wrote none. Add the stored row's full type to `lib/episode-chapters.ts`
   (every column of the migration `20261215100000` but the key and the times, each with the type the column
   holds) and have the writer take it; do not edit `episode-chapters-convert.ts` (N's file): its narrow type is
   assignable to the full one.
2. **The function.** A migration that only adds one Postgres function taking a batch of lists (each: the series,
   the episode or the watch position, and its rows in order). For each list, in the one transaction of the call:
   delete that position's rows, insert the new ones with `seq` 1, 2, 3 in the order given, and return for each
   list how many rows were deleted and inserted. It runs with the caller's rights, and `execute` is revoked from
   `public`, `anon` and `authenticated` and granted to `service_role` only: read `~/Projects/claude-kit/practices/backend-and-data.md`
   (its headings, then the sections on functions and grants) and `~/Projects/claude-kit/practices/pitfalls.md` ▸
   supabase before writing it. An empty list of rows for a position is refused (this writer never empties a
   position). The table's own checks stay the judge of a row.
3. **The lib writer** (`lib/episode-chapters-write.ts`, tested over a fake client as `writeRows` is): given the
   lists to write and the mode. A dry run reads the table's rows for those positions and says, list by list:
   new (the position holds no row), the same (its stored rows equal the new ones, column for column: skipped,
   never rewritten), or a replacement (old rows beside new). `--apply` needs `--expect-rows N` and
   `--expect-lists M` from the dry run that was read, refuses on any difference before a write, sends chunks of
   lists through the function, reads the answer of each, and reads the table back at the end; a replacement is
   refused unless `--replace` is given too. `P8`: a list whose new rows are `written_by` `afg`, `afg-continua` or
   `mu` never replaces stored rows `written_by` `manual` or `wiki`; that list is refused and named, and nothing of
   the run is written. One ingest run opened and closed, as `writeRows` does. Keep `writeRows` only if something
   still calls it.
4. **The top-up** (`convert-episode-chapters.ts --top-up`, with `--dry-run` or `--apply --expect-rows N
   --expect-lists M`): compute every list as today; for a position the table already holds, the stored rows must
   equal the computed ones (a difference is listed, and stops the run: the top-up never replaces); write only the
   lists the table does not hold. The dry run prints the counts, and every new list with its sentence and rows
   (there will be about a hundred, and I read each). The existing `--dry-run` and `--apply` of the empty table
   keep working as they do.

**Ruled out.** Any reader of the table; the readings (W's); the bundles.

## Builder W: the packets, the reading's check, the reading turned into rows

**Goal.** What the step 3 agents are handed and what holds their answer: a read-only exporter of one packet a
series, a check that holds a reading to its packet, and a pure function that turns a checked reading into the
table's rows. The shape of a reading is "The shape of a reading" above; its type lives in your lib file.

1. **The packet** (`episode-chapter-packets.ts --out <folder>`, read-only; no default folder; `--series a,b` to
   narrow): for every series with a list that waits for a reading (every wait reason of the converter but
   `no_sentence` and `work_not_stored`), one JSON file: the series' id, its title and its kind of source, and each
   waiting list with its episode, the episode's title and type, its sentence, its wait reason and the converter's
   `why`, its stored START and END, the notes stored on that position (find where the app reads an episode's
   notes from, and read the same place), the sentences of the two positions before and the two after with their
   START and END, and the sentence of every position the converter names as holding it (`partners`). It also
   writes `index.json`: every series with its count of lists by reason. Use `convertSeries` for the waiting lists:
   no second reading of what waits.
2. **The check** (`lib/episode-chapter-readings.ts`, pure; the script `check-episode-chapter-readings.ts --packets
   <folder> --readings <folder>` prints a line a list and exits nonzero on any failure). A reading passes when:
   every list of its packet is answered once and no other; `sentence` equals the packet's, character for
   character; `outcome` is one of the two, with rows on one and a question on the other; each row's `extent` is
   one of the table's five, its pages in order, `first_episode` only with `reshown` and lower than the episode;
   each `read_from` is a stretch of the sentence; every chapter the sentence could name is a row or is in
   `left_out` with a `why`, and no row holds a chapter the sentence could not name. "Could name" is
   `chaptersNamedAnywhere` of the sentence together with every whole number inside a span the sentence writes
   (`12-15` could name 12, 13, 14, 15) and every number with a decimal it writes out (`34.5`). The same chapter
   twice in one list is allowed only where the two rows differ in pages, extent or `reshown`. A failure names the
   list and the rule it broke, in words an agent can act on.
3. **Rows from a reading** (pure): a checked reading and its packet give the stored rows: `seq` from the order,
   `written_by` the position's `source`, `source_kind` and `certainty` from `WRITER_PROVENANCE`, `verdict` the
   reading file's path as given by the caller, `watch_position` null. Its row type: until X's full type lands,
   declare the type you need in your own file and say so in your reply; the session joins the two at the merge.

`chaptersNamedAnywhere` is N's to change while you build: import it, do not copy it, and write no test that
depends on what it names for a page list.

**Ruled out.** Any write to the database; the writer (X's); the agents' brief (the session's).

## The reading agents' brief, as the trial ran it (replaced for the wave by the section at the end)

One agent a series. It is given its packet's path, the folder to write its reading in, and this:

**Goal.** Read each waiting list of one series from its own words into rows, one row a chapter the episode
touches, in the shape of "The shape of a reading" (`docs/restructure/2026-12-16-rm78-step3/RECORD.md`). You read
only the packet: no web, no database, no other file of the repo but that section. An honest "needs research"
beats a plausible guess, always.

**The words.** `extent` says how much of the chapter this episode adapts:

| extent | when |
|---|---|
| `whole` | the chapter is adapted in full here: a bare number, or a number inside a plain span |
| `shortened` | the words say it is cut down, abridged, condensed or compressed, yet covered end to end |
| `partially_adapted` | the words say only part of it is here (a half, a named scene range, page numbers, "start of", "up to", "from", "cont.", "finished from ep N") and that part is more than a few pages or its size is not said |
| `few_pages` | the words say five pages or fewer, or name it a tail, an opening, a closing teaser, a cold open, a snippet, a gag only: a scrap at the episode's edge that belongs to the neighboring episode |
| `moved_scene` | a scene or a bonus chapter from elsewhere in the source placed here: "grafted", "pulled forward", "lifted", "flashback to", "interleaved from", a side story or bonus chapter |

- `reshown: true` when the words say this material was already adapted and is shown again (a recap, a replay, "re-shown", "previously adapted in ep N"); `first_episode` is that episode where the words or the packet's other sentences name it, else `null`. A re-shown row keeps the extent its words give, `whole` when they give none
- Page numbers the words give go in `pages_from` and `pages_to`; a chapter shown in two stretches of pages is two rows, in the order written
- A span `12-15` is four rows. A worded span (`24 (2nd half)-28`) is a row a chapter, the words applied to the chapter they sit on
- A chapter of another work (a side story, a spin-off, a novel, "Kanna ch 12") has `work` set to that work's name as the sentence writes it; a row counted in volumes has `volume` and no `chapter`
- Words that are not structure (a scene's name, a reason) go in `note`, short, in the sentence's own words
- A chapter the sentence names only to say it is not here ("ch 79 held back to ep 32", "186-190 relocated to ep 44") is not a row: it goes in `left_out` with the words as its `why`
- `read_from` is the exact stretch of the sentence a row came from, copied

**When the words do not settle it.** The list is `needs_research` with a `question` that says what one would
have to look at. That includes: a chapter this list shares with a far-off episode (the packet's `partners`)
where neither sentence says who has which part; an approximate span (`~178-185`); a sentence that contradicts
its stored START and END with no words to explain it (say so in `remark`); anything you would be guessing.
Where a partner's words do settle it ("65 pulled into ep 23", "ch 79 held back to ep 32"), use them, and quote
them in `remark`.

**Before you reply,** run the check and fix what it names, at most three rounds:
`npx tsx scripts/ingest/check-episode-chapter-readings.ts --packets <packets folder> --readings <your folder> --series <id>`
(the exact line comes with the trial; a list you cannot make pass is turned into `needs_research` with the
check's words in `remark`, never forced).

**Reply,** as text, five lines: lists read; rows written; lists sent to research, with the commonest reason; the
one list you were least sure of and why; your tool-call count.

## As it ran

### The builds and their blind reads (2026-12-16, 01:26 to 02:10 UTC)

| piece | calls | tokens | what came back | then |
|---|---|---|---|---|
| N, the greedy naming narrowed | 24, then 15 | 0.12 M | `8abc272c`: the page list in both readings; 85 of the 131 lists clear, 46 stay held, each read line by line | a blind read (Opus, 10 calls, 0.06 M): merge; two cases closed in a fix round (`ccfadcfc`: a number a page marker follows is a chapter and ends the list; a marker glued to a letter, a digit or an underscore is no marker); merged `62664a3b` |
| W, the packets, the check, the rows | 38, then 7 | 0.16 M | `7f72a015`, then `3962fc44` (no packet for a series not counted in chapters, its count shown) | a blind read (Opus, 12 calls, 0.09 M): merge after a fix. Wrong readings that passed: a page number as a chapter, a decimal the sentence never writes, `first_episode` below 1, `read_from` taken from another chapter, unknown fields. Right readings that failed: a row counted in volumes, a left-out chapter of another work. A second fix round of eleven decisions is out |
| X, the writer and the top-up | 47 | 0.16 M | `b0f4d47e`, `f702bbeb`: the function `replace_episode_chapters`, the lib writer, `--top-up`; proven on a throwaway Postgres, 13 cases | a blind read (Fable, 21 calls, 0.12 M): merge after a fix, the migration not applied. The guard against a stale plan held a count, not the rows: a research write of equal size between a derivation writer's read and its call passed it, and `P8` was bypassed (shown on Postgres). Also: a difference of representation planned as a replacement; a failing list not named; a held position the converter no longer converts not listed; the apply tied to its dry run by two counts only. A fix round of six decisions is out |

**The rule's accepted risk (decision 1), mine to reverse:** `157 (p.18-20, 158)` names 157 alone: a bare number after a page list, inside the same parenthesis, with no page marker of its own, is read as a page. None of the 131 lists or their partners has that shape.

**What the briefs got wrong.** W's brief worded "could name" as every whole number inside any span the sentence writes, which let a page span's numbers through: the check was built to the brief, and the blind read found it. X's brief asked for a guard held to "a dry run's counts" and did not say what a stale plan is: the builder added a count of rows read, which is the same weakness one level down. A brief for a guard names the thing guarded against, with the case that defeats a weaker guard.

### Landed: the writer's function, the bundles, `main` (2026-12-16)

| Step | When (UTC) | Read back |
|---|---|---|
| N merged | 01:5x | `62664a3b`; the converter's dry run from `main`: 6,217 lists to 15,458 rows (85 lists and 195 rows more), 3,200 waiting, thirteen checks ok |
| W merged, after three fix rounds and three blind reads | 02:0x | `8190fb75`; the third read's faults go to builder Y (W had its three rounds) |
| X merged, after a fix round and a second blind read (Fable: merge, apply the migration) | 02:1x | `cc23fc6f`; 26 of 26 cases on a throwaway Postgres, 6 fail with the guard removed |
| The bundles rebuilt; test files out of the lib hash (R30 call 15) | 02:11 | `2723ae8d`; lib hash `feaf983e7594…` current in every bundle; the system census green |
| `supabase db push --remote` | 02:12:40 | one migration, `20261216100000_replace_episode_chapters.sql`; the function read back: security invoker, `search_path=""`, execute for `postgres` and `service_role` only |
| Deploy of the five functions | 02:12:47 | exit 0, 22 minutes after the hourly run of 01:40 |
| One real run (`refresh-mu`) | 02:13:03 | `ingest_runs` 4209: ok |
| Push of `main` | 02:14 | `2723ae8d` on `origin/main`; `episode_chapters` still 15,263 rows |

**No stored value changed.**

### The top-up's dry run, for my eye (2026-12-16 02:15 UTC; nothing written)

`top-up-dry-2026-12-16.txt` beside this file: 6,217 lists the converter converts; 6,132 held the same; **85 not held yet, 195 rows** (whole 154, partially adapted on a true boundary 41), on 16 series (Rave Master 11, My Hero Academia 11, Hajime no Ippo 9, Iruma-kun 8, Record of Ragnarok 7, Blue Exorcist 7, Sket Dance 6, Rurouni Kenshin 2023 6, Jujutsu Kaisen 4, Hunter x Hunter 2011 4, Yu Yu Hakusho 3, World Trigger 3, Oshi no Ko 2, Edens Zero 2, One Piece 1, Golden Kamuy 1); held otherwise 0; held but no longer converted 0. The apply, on my yes, after a dry run made the same minute says the same: `--top-up --apply --expect-rows 195 --expect-lists 85 --expect-plan bb63d1f193d8`.

### The trial: 12 series, two models, 278 lists (2026-12-16, 02:0x UTC)

| | Sonnet | Haiku |
|---|---|---|
| lists that passed the check | 278 of 278 | 278 of 278 |
| rows written | 683 | 581 |
| lists sent to research | 104 | 119 |
| tokens a series (12 agents) | 36 to 69 k, about 44 k | 45 to 113 k, about 80 k |
| time a series | 16 to 85 s | 43 to 214 s |

- **Agreement:** 204 of 278 lists the same (117 the same rows, 87 both to research); 49 where one wrote rows and the other asked for research; 25 with different rows. Read by the session, list by list for the 25 and a sample of 16 of the 49
- **Misreads found:** one (Sonnet, Record of Ragnarok 29: the pages of chapter 54 copied onto chapter 55). Every other difference traces to the brief
- **What the brief left open, and each model filled its own way:** whether a part of a chapter far outside the episode's run is a moved scene (Sonnet) or partially adapted (Haiku), nine lists of Beastars alone; whether five pages or fewer is judged a stretch or a chapter; another work's chapter (`Kanna ch 12`) as whole or as a moved scene; a bare chapter whose neighbor takes a scrap of it; a hedge on the episode ("loosely", "mostly anime-original"); two adjacent lists that both name a chapter bare
- **A rule of the session's that was wrong:** "a row with pages is never whole" (`6 (complete — pp.106-146)` says a whole chapter and where it sits in its volume). Taken out
- **The model for the wave: Sonnet.** Half the tokens, a third of the time, and where the brief was silent it read by the label's meaning; Haiku sent a list to research wherever a neighbor's words touched it (13 of 35 on Beastars against 6)
- **The pile is two piles** (counted over all 2,659 lists of the packets): 1,797 lists have words of their own; 862 are plain numbers that wait because of another position (a chapter shared 495, outside START to END 298, a neighbor that cannot be counted 66, listed twice 3). Of the 862, 226 have a partner whose sentence carries words that may settle them, and 636 have no word anywhere to read. The wave reads 1,797 + 226; the 636 are a decision of their own, a rule or research, put to me with examples
- **Found by the agents:** the packet's `partners` leaves out a neighbor that names the same chapter where the converter gave the list another reason first; the check reads `OVA 1`, `Section 6` and `2030` as chapters (the agents put them in `left_out`, which holds); a sentence that writes one chapter twice with words (`40 (part) … 40 (end)`) is refused

### Decided by the session after the trial (mine to reverse)

5. **Five pages or fewer is a rule, not a reading.** An agent writes pages as it reads them and never picks `few_pages` from numbers. The lib sets it: a chapter whose rows in a list all carry both page ends, together five pages or fewer, and that is the first or the last chapter of its list. Words (a tail, an opening, a closing teaser, a cold open, a snippet, a gag, "start of", "end of", first or last pages) are still the agent's
6. **A part of a chapter outside the episode's stored START to END is a moved scene**; inside it, partially adapted. The label's own meaning ("from elsewhere in the source, placed here")
7. **Another work's chapter keeps the extent its words give**, whole when bare, with `work` set; it is not a moved scene for being another work's
8. **A bare chapter stays whole where a neighbor takes only a scrap of it** (a few pages, a scene, "opens on the tail of 98"): the scrap is the neighbor's row
9. **A hedge on the episode sizes nothing** ("loosely", "mostly anime-original"): the row is what the entry says without it, the hedge in `note`
10. **Two lists that both name a chapter bare, with no word on either side, are never an agent's to settle**: they are not sent
11. **A row with pages may be whole** (the rule of the first fix round, taken back)

## Builder Y: the check's fourth round, what the trial taught, and the readings' apply

A fresh builder, since W had its three rounds (the kit's rule). "Every builder" above binds it. From the commit this
section is pushed in. Budget: 170 calls. Its folder: `…/scratchpad/step3/Y/`.

**Files it owns:** `scripts/ingest/lib/episode-chapter-readings.ts` and its test; `scripts/ingest/episode-chapter-packets.ts`;
`scripts/ingest/check-episode-chapter-readings.ts`; a new `scripts/ingest/apply-episode-chapter-readings.ts`;
`scripts/ingest/lib/episode-chapters-write.ts` and its test; `scripts/ingest/lib/episode-chapters-convert.ts` and its test
(decisions 1 and 2 only); `supabase/tests/replace-episode-chapters.sh` and `.sql`; the lines for its scripts in
`scripts/ingest/rosters.ts`, `docs/runbook.md`, `docs/architecture.md`. After any change under `scripts/ingest/lib/` that is
not a test, it runs `npx tsx scripts/ingest/build-functions.ts` last and commits the five rebuilt bundles with it (`P3`; the
session deploys).

**The one reading, with places.**
1. `chaptersNamedAnywhere` gains a second answer beside `has`: the list of what it names, each with its place in the
   sentence (a number, or a span with both ends, and the index where it starts and ends). `has` is unchanged, and so is
   every existing test and the fixture of the 131 lists. The hand-written second reading stays apart and untouched.
2. The set-aside words gain `vols` and `volumes` (with or without a dot), in both readings: `10, Volumes 2-3` names 10 only.
   If a line of the fixture or an old expectation moves, stop and say which.

**The check, on that list of places** (each with a test that fails before and passes after; `157 (p.10-19), 158` style
sentences from the blind reads are in the three checkers' replies, summarized under "The builds and their blind reads"):
3. "Could name", "must answer" and `read_from` all come from the places: the lib's own scan of numbers between numbers is
   removed. A row's chapter must be named at a place inside its `read_from` stretch, taken where the stretch sits in the
   sentence (so a stretch that is a page list names nothing: `14 (p.10-19), 15` with row 15 read from `10-19` fails).
4. Every whole number of a named span must be answered, a worded span too: `24 (2nd half)-28` needs 24, 25, 26, 27 and 28
   each as a row or left out. A decimal removes no whole number a span names: `10-20, 15.5` must answer 15 and 15.5.
   A span that starts on a decimal (`10.5-12`) names 10.5, 11 and 12, never 10.
5. A row counted in volumes answers for its volume only, never for a chapter: `12, vol 12` with one volume-12 row fails.
6. Two rows of one list with the same chapter pass where they differ in pages, extent, `reshown`, `first_episode`, `work`,
   or in where their `read_from` stretches sit in the sentence (`40 (part), 38, 40 (end)`: two rows for 40).
7. A row with pages may be `whole` (decision 11).
8. The check of one list is linear in its rows: a list of 9,999 rows passes in under two seconds (a test with a generous bound).

**Rules that move from the agent to the lib** (`rowsFromReading`, pure, each with tests):
9. Decision 5: the extent `few_pages` by page count, as worded there. The reading itself must not use `few_pages` on a row
   that carries pages: the check fails it with words that say the lib decides.

**The packets.**
10. `partners` is every other position of the series whose sentence names a chapter this list's sentence names (by the
    places), nearest episode first, at most twelve with the count of the rest, each with the chapters in common.
11. What goes to an agent: a list whose own sentence has words (anything but digits, spaces, commas, dots, hyphens and en
    dashes), or a plain list with a partner whose sentence has words. A plain list with no worded partner gets no packet
    entry; `index.json` counts those by reason (`left_out_plain`), and `plain.json` lists each (series, episode, sentence,
    reason, START, END, partners) for the session.
12. `--max-lists N` (default 60): a series with more lists is written as parts, `<series>.part-1.json` and on, each a
    packet of its own. `manifest.json` packs the packet files into batches of at most N lists, in series order, each batch
    a list of file names: one agent a batch. A reading file is named as its packet file is.

**The readings' apply** (`apply-episode-chapter-readings.ts`, the one path a reading takes to the table):
13. `--packets <folder> --readings <folder> [--series a,b] --verdict <repo path of the readings' kept folder>`, with
    `--dry-run` or `--apply --expect-rows N --expect-lists M --expect-plan H` (and `--replace` where a position holds rows).
    Every reading is checked first, and one failing list stops the run. Lists with `outcome: rows` become rows through
    `rowsFromReading` (the row's `verdict` is the kept folder's path and the file's name) and go through `planWrite` and
    `applyPlan`, nothing else. The dry run prints the counts (lists, rows, by extent, by writer, by series, new against
    replacement), the lists sent to research by series, and writes to `--out <file>` every list as sentence and rows, and
    to `--research-out <file>` every list sent to research with its question. No default folders.

**The writer** (from its second blind read; none blocked the merge):
14. A row is refused before any read unless each word column holds a word of its vocabulary (`written_by`, `extent`,
    `certainty`, `source_kind` or null) and the row meets the table's own checks (a chapter or a volume; `first_episode`
    only with `reshown`; pages in order; whole numbers below 2,147,483,648; `work`, `note` and `verdict` null or not
    empty; a series id; an episode of 0 or more), so nothing the table would refuse reaches the function after earlier
    chunks have been written. The kept Postgres script gains a case that deletes through the watch-position branch.

**Ruled out.** The agents' brief (the session's); any write to the database; `main`; a push.

## The reading agents' brief, for the wave (2026-12-16, after the trial)

One agent a batch of packets (`manifest.json`). It is given the packet files' paths, the folder to write its readings
in (one file a packet, named as the packet is), the section "The shape of a reading", and this:

**Goal.** Read each list of each packet from its own words into rows, one row a chapter the episode touches. You read
only the packets: no web, no database, no other file. An honest "needs research" beats a plausible guess, always.

**The extent of a row**, decided in this order:

1. **The words on the entry.** `shortened`: cut down, abridged, condensed, compressed, yet covered end to end.
   `partially_adapted`: only part is here (a half, a part, most, the bulk, up to, from, cont., finished from ep N, an
   `a` or `b` after the number, a named scene range, page numbers). `whole`: a bare number, a number inside a plain
   span, or the words "complete", "full", "all of".
2. **A scrap, from words only.** `few_pages` where the words name a scrap at the episode's edge: a tail, an opening,
   closing pages, a closing teaser, a cold open, a snippet, a gag only, "start of", "end of", first or last pages.
   Never from numbers: a row that carries page numbers is `partially_adapted` (or `moved_scene`) with its pages, and a
   script decides afterward whether five pages or fewer make it a scrap.
3. **Where the chapter sits.** A part, a scene or pages of a chapter outside the episode's stored START to END is a
   `moved_scene` (it comes from elsewhere in the source and is placed here), and so is anything the words call a
   graft, pulled forward, lifted, a flashback to, interleaved from, or a bonus chapter out of its order. A bare
   chapter outside START to END stays `whole`: the list jumps, and you say so in `remark`.
4. **Another work's chapter** (a side story, a spin-off, a novel: "Kanna ch 12", "Side Story 3") keeps the extent its
   own words give, `whole` when bare, with `work` set to the name as written. It is not a moved scene for being
   another work's.

**What another episode's words change** (the packet's `partners`, and the positions before and after):

- **A scrap elsewhere changes nothing here.** Where another episode takes only a scrap of a chapter this list has
  bare ("99 (opens on the tail of 98)", "30 (+ Enzio scene from 29)", "168 (+ opening of 169)"), this list's chapter
  stays `whole`: the scrap is that episode's row.
- **A split at the boundary.** Where this list's last chapter is the next episode's first (or its first is the
  previous episode's last), and that neighbor's words give its share as a part or as pages that are not a scrap
  ("166 (part), 167-170" after "163-166"), the chapter is split: `partially_adapted` here too. Quote the neighbor's
  words in `remark`.
- **Anything else** another episode says about a chapter this list has (a far-off part, a flashback, a re-showing)
  changes nothing here: write this list as its own words say, and name the overlap in `remark`.
- **Words that move a chapter** settle it: "65 pulled into ep 23", "ch 79 held back to ep 32", "186-190 relocated to
  ep 44". The chapter is a row where the words put it and `left_out`, with those words as its `why`, where they take
  it away.

**The rest.**

- `reshown: true` where the words say the material was adapted before and is shown again (a recap, a replay,
  "re-shown from ep 27"); `first_episode` where the words or the packet name it, else `null`. A re-shown row keeps
  the extent its words give.
- A hedge on the episode ("loosely", "mostly anime-original", "possibly") sizes nothing: the row is what the entry
  says without it, and the hedge goes in `note`. Where the hedge is all the entry says, the list is
  `needs_research`.
- Pages as written: `pages_from` and `pages_to`; a chapter shown in two stretches is two rows, in the order written;
  "from p.148" is `pages_from` alone.
- A span `12-15` is four rows; a worded span (`24 (2nd half)-28`) is a row a chapter, 24 to 28, the words applied to
  the chapter they sit on.
- A number that is a name and not a chapter ("Section 6", "OVA 1", the year 2030) goes in `left_out` with a `why`
  that says so.
- `read_from` is the exact stretch of the sentence the row came from, and it holds the row's own chapter.
- `note` is short and in the sentence's own words; `remark` is yours.

**`needs_research`, with the `question` one would have to answer:** an approximate span (`~178-185`); a chapter the
sentence writes twice with no word to tell the two apart; a sentence that contradicts its stored START and END with no
word to explain it and no jump the list itself shows; an entry whose only content is a hedge; anything you would be
guessing.

**Before you reply,** run the check from the repo's root and fix what it names, at most three rounds (the exact line
comes in your prompt). A list you cannot make pass becomes `needs_research` with the check's words in `remark`, never
forced: the check holds a reading to its sentence, it does not know what is true.

**Reply,** as text, five lines: lists read; rows written; lists sent to research, with the commonest reason; the one
list you were least sure of and why; your tool-call count. No footer, no recommendation.

## The wave (2026-12-16, 03:1x UTC)

### Builder Y, as it ran

| piece | calls | tokens | what came back | then |
|---|---|---|---|---|
| Y, fourteen decisions in five commits | 74 | 0.26 M | `0dc42761` to `98fd501d`; both models' trial readings pass 278 of 278 once the page-count rule is the lib's (it agrees with the agents' `few_pages` on about half the rows they marked) | two blind reads (Opus, 17 and 19 calls, 0.22 M): merge after a fix. A duplicate row passed when its `read_from` started one character off; a number continuing a marker's list (`eps 5, 6`) could be a chapter row; a run where every list went to research exited ok without comparing its counts or writing the questions; a sentence rewritten after the packets were made went unnoticed |
| Y's fix round, eight decisions, and one narrowing it raised itself | 20, then 8 | 0.05 M more | `51359c3d` to `6e803935`, `faa54eef`; merged `b2322411`; the bundles deployed 03:10:26 UTC, `ingest_runs` 4211 ok; `main` pushed | read by the session; the wave is its trial at scale, and no row is written from it before its dry run is mine |

The top-up's dry run made again after the merge: the same 85 lists, 195 rows, the same plan `bb63d1f193d8`.

### The card

- **What:** the lists with words to read, by `episode-chapter-packets.ts` at `d292a6e5`: 2,056 lists on 133 series in 141 packet files (a worded entry 1,611; an entry that cannot be counted 182; a chapter another position names, with a worded partner, 233; outside START to END with a worded partner 24; its neighbor 5; listed twice 1)
- **Left out, counted:** 603 plain lists with no worded partner (`plain.json`: outside START to END 274, a shared chapter 262, a neighbor 65, listed twice 2); 217 lists on three series not counted in chapters (RM80)
- **Lineup:** 45 readers on Sonnet 5.5, one a batch of at most 60 lists (`manifest.json`), six at a time, by the Workflow tool (my standing yes for a wave of more than 20 pieces of one shape with a check a piece, and my words of the day on width); each holds its readings to the check before it replies
- **Then:** the check over every reading by the session; a blind checker's sample of every extent, of re-shown rows, of other works' rows and of the lists sent to research (Opus); the apply's dry run, put to me
- **Estimate:** 2 to 2.5 million tokens for the readers (45 agents at about 30 k before the first list, then under 1 k a list); 0.3 million for the checkers
- **Stops:** an error rate above 1 row in 20 in the checkers' sample stops the apply for a better brief; no row is written before its dry run is mine

### The wave, as it ran (2026-12-16, 03:13 to 03:30 UTC; nothing written to the database)

| piece | agents | tokens | what came back |
|---|---|---|---|
| the readers | 45 on Sonnet, six at a time, 10 minutes | 2.50 M | 141 reading files, 2,056 lists, every one passing the check: 2,016 with rows, 40 sent to research |
| 170 lists read again | 4 on Sonnet | 0.27 M | the session's rule 3 was wrong at the edge: the stored START to END leaves out a sliver on purpose, so a part of the chapter next to it is the episode's own boundary, and the readers had split (190 rows a moved scene, 169 partially adapted, on one shape). The brief corrected (`checks/READING-BRIEF-as-sent.md`), those lists read again and laid over the first reading: next to the range, 340 rows partially adapted, 120 a few pages, 14 a moved scene where the words say graft or flashback |
| the check over all of it, by the session | | | `2056 lists: 2056 ok, 0 failed` |
| the apply's dry run, read-only | | | 2,015 lists to 6,785 rows, every position new, none replaced, every packet's sentence still the stored one; whole 4,011, partially adapted 1,923, a few pages 510 (273 by the words, 237 by the lib's count of pages), moved scene 287, shortened 54; `manual` 6,597, `afg` 188. `wave-dry-2026-12-16.txt` (every list, its sentence and rows) and `wave-research-2026-12-16.txt` (41 lists with their questions) beside this file. The apply line it prints is not to be run: see below |
| the blind check | 4 on Opus, a sample of 195 lists drawn across every extent, re-shown rows, other works' rows, left-out chapters, plain lists with a worded partner and the lists sent to research | 0.37 M | 154 right, 32 arguable, 9 wrong; 17 rows wrong of 566, 3.0% (`checks/verdicts-1.jsonl` to `-4.jsonl`) |

**Under the stop line (1 row in 20), and still not put to me for the apply.** The errors have one cause: 1,127 of the
2,056 lists carry stored notes (rearranged 541, partial 401, divergence 253, graft 134, abridged 90, side story 16,
recap 9), the brief said "the words" and never said whether a note is among them, and the readers split: some set a
bare chapter's extent from a note ("grafted", "condensed adaptation"), some did not. The design note says the notes
that say how much are folded into the rows (`docs/restructure/2026-12-14-rm78/DESIGN.md` §2, "What stays, and what
goes later"); how is not written. It is the next decision, with real rows on both sides, before these rows are mine
to approve.

**Also found by the checkers, for the same next round:** the check refuses the middle of a worded span written with
a spaced dash (`36 (cont.; …) - 38`), so four sampled lists went to research that the words settle; words the brief's
lists lack ("head", "sliver", "interlude", "merged", "partly pre-shown"); a bonus chapter named only by its title has
no row shape; whether "recap" or "flashback to" sets `reshown`; which chapter the words after a plain span sit on.

**Kept:** `packets/` (141 packet files, the index, the manifest, `plain.json` with the 603 plain lists), `readings/`
(141 files, the readings as merged), `checks/` (the checkers' verdicts, the brief as sent, the session's three
scripts). The scratchpad's per-batch folders are not kept.

**Cost of the sitting's step 3, in agent tokens:** the builds 1.4 M (N, W, X, Y with their fix rounds), nine blind
reads 0.9 M, the trial 1.45 M, the wave 2.8 M, the checkers 0.37 M.


## The third sitting (2026-12-16, from 04:1x UTC)

My words at its start: "I agree with all of your calls and recommendations ... If there's a potential conflict, let's
try to evaluate and see if there's a better way to approach it. Otherwise, just keep going forward and trying to
create this consistent shape." Read back to me as a yes to calls 16 to 23 of the eighth pass, each as recommended.

### The top-up, applied (call 20)

| Step | When (UTC) | Read back |
|---|---|---|
| The dry run made again | 04:2x | the same 85 lists, 195 rows, plan `bb63d1f193d8`; thirteen checks ok |
| `--top-up --apply --expect-rows 195 --expect-lists 85 --expect-plan bb63d1f193d8` | 04:2x | "wrote 85 lists, 195 rows, read back" |
| A third dry run | after | 6,217 lists held the same, 0 not held yet, 0 held otherwise: `episode_chapters` holds 15,458 rows |

### How a stored note folds into rows: by its words, never by how it was filed (mine to reverse)

Read from the wave's own rows before deciding (`a1.py`, `a2.py` in the session's scratch; the counts are of the 2,056
lists): 1,127 lists carry notes, and 1,255 bare rows sit inside the chapters some note names. The readers left 1,185
of those whole and set 70 from the note. A fold by script (the note's kind onto every chapter its `chapters` field
names) would be wrong often, because the kind and the field are a filing that covers a stretch of episodes:

- Naruto Shippuden 391, `partial` on "656, 657": the words say 656 is picked up mid-chapter and 657 is adapted whole
- Tokyo Ghoul:re 19, `abridged` on "121-164": the words say whole chapters were cut from the run, not that each is shortened
- Bleach 120, `partial` on "206-209": the words say "206 stretched with padding", one chapter
- To Love Ru Darkness 24, `partial` on "42": the words say the season ends mid-arc at 42, no chapter is split
- Jujutsu Kaisen 30, `graft` on "64, 79-80": the words say a chapter skipped in season 1 is adapted here
- Golden Kamuy 37, `graft` on "171-172": the words say two chapters are interleaved with the run, whole

So, by principle (the row says how much of the chapter the viewer has seen; the label "Moved scene" is "a scene or a
bonus chapter from elsewhere in the source, placed here"):

12. **A note's words count as the sentence's words do; how the note was filed sizes nothing.** No script fold. The
    kind and the `chapters` field never set an extent or `reshown` alone
13. **A whole main-line chapter is never a moved scene.** A chapter skipped earlier and adapted here, or chapters
    interleaved with the run, are `whole` (the viewer has seen them), and that they are out of order is told by
    their numbers. `moved_scene` needs a word for a piece, page numbers, or a bonus chapter. A `moved_scene` row
    never finishes a chapter (`DESIGN.md` §2), so the wave's reading of Golden Kamuy 171 and 172 would have listed
    two adapted chapters as never adapted
14. **A graft note that does not say piece or whole**, on a bare chapter: where another episode names the chapter in
    its own run, this one is the piece; where none does, the list goes to research with that one question
15. **Explicit words on the entry win over a note; a bare entry is set by a note's explicit words; two explicit
    statements that disagree go to research.** A note never adds a row
16. **A parenthesis that only says what happens in a chapter sizes nothing**, unless another episode names the same
    chapter with a description of its own: then each is that episode's share
17. **Words after a plain span:** a word about the telling covers every chapter; a word about a part sits on the
    chapter it is said of
18. **Order words size nothing** ("interleaved", "reordered" with no "from")
19. **A moved word beats a scrap word on one entry** ("grafted in as cold open" is a moved scene)
20. **A neighbor's share of five pages or fewer is a scrap** for the split rule too, as the lib's count has it
21. **`reshown` only where the words say an earlier episode adapted this material.** A chapter adapted here of which
    a part was shown earlier is not re-shown; an in-story recap of material never adapted is not re-shown
22. **`first_episode` only where the words name the episode**; a script works out the rest from the rows
23. **A chapter written twice, once with words and once bare, is two rows**
24. **A special numbered inside the series' own numbering is the series' own row**, `work` empty
25. **A bonus chapter named only by its title has no row** (a row needs a chapter or a volume): it is left out by
    name, counted, and comes back when `source_chapters` gives it an identity (step 7). Before step 5 writes the
    sentence from the rows, the count is put to me: a titled row may need a shape
26. **A suspected typo and an approximate span go to research**, never read

For step 4 (the function that reads the rows): a `whole` row far outside its list's run finishes its chapter and
must not pull END backward; the count of such rows is read from the second reading's dry run.

### The second reading (its card)

- **What:** the same 2,056 lists of the kept `packets/`, read again, blind to the first reading, under `checks/READING-BRIEF-second.md` (the first brief with decisions 12 to 26 and the words it lacked)
- **Why all of them:** the new brief can change any worded list, and two readings that agree are worth more than one
- **Then:** the two readings compared list by list; where they agree, the rows stand; where they differ, an adjudicator on a stronger model reads both against the brief and the packet and writes the list once; the check over all of it; four blind checkers on a fresh sample; the apply's dry run and a page of every list that moved, to me
- **Lineup:** readers on Sonnet 5.5, one a batch of at most 60 lists, six at a time (the Workflow tool, my standing yes for a wave of more than 20 pieces of one shape with a check a piece); adjudicators and checkers on Opus
- **Before it:** builder Z's two fixes on `main` (a worded span with a spaced dash; a titled entry in `left_out`), since the readers run the check
- **Estimate:** 2.5 million tokens for the readers, up to 0.8 for the adjudicators, 0.4 for the checkers
- **Stops:** an error rate above 1 row in 20 in the checkers' sample; no row is written before its dry run is mine

### The 603 plain lists: measured, then ruled (mine to reverse)

Two workers, read-only. `plain/SHAPES.md`: where a stored START and END come from, and every list by shape.
`plain/CALIBRATION.md`: what a chart overlap turned out to be wherever the catalog also holds a researched record of
the same episodes (414 instances on 90 series whose chart page matches the stored rows 100%).

**What the first found.** A derived row's START is not read from the chart: it is the lowest listed chapter at or
above the previous row's END (`lib/afg.ts:231-238`, `A21`). So "outside its START to END" on a derived row is no
evidence about the chapter; on a researched row it is the researcher's own value (`A10`, `A47`). The old reader
counts a chapter two lists share as finished by both.

**What the second found**, counting only instances where the researched side carries pages or a part word (so it
cannot be the chart copied):

| the chart's shape | instances, series | split across both | the next most common |
|---|---|---|---|
| adjacent lists share one chapter | 168, 19 | 59% | one side not researched 25% |
| adjacent lists share two | 29, 7 | 55% | earlier whole and later a scrap 14% |
| adjacent lists share three or more | 16, 3 | 38% | a moved scene 25% |
| a stray chapter an earlier list holds | 34, 12 | 21% | a moved scene 56% |
| a stray chapter no earlier list holds | 8, 3 | 0% | a moved scene 62%; too few to rule on |

Its limits, said: 86% of the plain researched sentences equal the chart's own list, so "whole in both" may be the
chart copied; Naruto Shippuden gives 118 of the 414 and My Hero Academia 56; the researched episodes are not a
random sample.

**The rules, each `worked_out`, for the converter's second round** (a list is still written whole or waits whole):

27. **Two neighboring lists (no list between) that share one or two chapters at their facing edges** (the end of
    the earlier, the start of the later), and two identical neighboring lists: each shared chapter is
    `partially_adapted` in both. The boundary case, extended; measured as the commonest truth by far, and the safe
    side (the reader is sent back a chapter, never past one)
28. **A researched range is evidence.** Where a `manual` row's START leaves out a chapter the previous position
    ends on (the chapter is START − 1), it is `few_pages` there and stays `whole` in the previous one (`A10`: a
    researched START leaves out only scraps); the mirror at a researched END (`A47`)
29. **A stray chapter an earlier list already holds** (apart from the later list's run, or shared but not at the
    facing edges): a `moved_scene` in the later list; the earlier list keeps it as it has it
30. **A derived row's stored START holds nothing back** (it is computed). A decimal chapter is a row
31. **A number a derived list names twice is one row**
32. **A list held only by a neighbor's words is converted once that neighbor's reading is applied**, the
    neighbor's rows standing in for its sentence (65 lists; after the wave's apply)
33. **Not ruled, kept waiting for research, counted by reason:** a stray chapter no earlier list holds (about 90
    lists; a flashback to a chapter never adapted, or a skipped chapter adapted late, and eight instances cannot
    say which); three or more shared chapters; a chapter outside a researched range that rule 28 does not cover
34. **Found, a repair of its own:** on 22 Saint Seiya rows the sentence reads one chapter above its START and END
    (a shift of batch 20 moved the numbers and not the sentence): put to me with each before and after

### The second reading, as it ran (2026-12-16, 04:35 to 05:10 UTC; nothing written to the database)

| piece | agents | tokens | what came back |
|---|---|---|---|
| builder Z, before it | 1 on Opus, 30 calls | 0.09 M | `21b9cb85`, `dec3c587`, merged `17f15953`: the check reads a worded span with a spaced dash; a `left_out` entry may name a chapter by its title. The first reading still passed, 2,056 of 2,056 |
| the readers | 45 on Sonnet, six at a time, 13 minutes | 4.09 M (estimated 2.5) | 141 reading files, 2,056 lists, every one passing the check: 2,008 with rows (6,724 rows), 48 sent to research; 585 lists whose remark quotes a note |
| the two readings compared, by script (`checks/compare.py`) | | | 1,827 lists the same rows; 4 the same but for `first_episode`; 20 both sent to research; 154 the same chapters with a field differing (whole to partially adapted 61, whole to shortened 25, moved scene to whole 18, a few pages to partially adapted 17); 49 where one wrote rows and the other asked for research; 2 with different chapters. 205 to settle (`checks/second-disagreements.json`) |
| the adjudicators (`checks/ADJUDICATE-BRIEF.md`) | 8 on Opus, at most 28 lists each | 0.95 M | 205 settled, each passing the check: 158 as the second reading had them, 32 as the first, 15 as neither; 23 of them sent to research |
| the final reading, the second with the 205 laid over (`readings/`; the first is at `d8c28c58`) | | | `2056 lists: 2056 ok, 0 failed`; 2,013 with rows, 43 to research |
| the apply's dry run, read-only | | | 2,013 lists to 6,743 rows, every position new, none replaced: whole 3,919, partially adapted 1,964, a few pages 492 (256 by the words, 236 by the lib's count of pages), moved scene 291, shortened 77; `manual` 6,560, `afg` 183; plan `b280578987b9`. `wave-dry-2026-12-16.txt` and `wave-research-2026-12-16.txt` beside this file, replacing the first reading's |
| the blind check (`checks/CHECK-BRIEF.md`) | 5 on Opus, a fresh sample of 200 lists, 634 rows, drawn across every extent, re-shown rows, other works' rows, lists a note set, lists a note did not set, settled lists and the lists sent to research | 0.56 M | 168 right, 31 arguable, 1 wrong; 1 row wrong of 634 (0.2%; the first reading's sample read 3.0%), and none where the reading and the brief differ on whether the viewer has seen the chapter (`checks/verdicts-second-1.jsonl` to `-5.jsonl`). The one wrong: World Trigger 86, chapter 160's pages marked re-shown where the note says the earlier episode skipped them |

**What the adjudicators found in the brief itself** (two places where it says two things): "interlude" is listed
as a moved word while a moved scene "needs a word for a piece" (The Prince of Tennis 8, kept whole); "beginning"
is not said to be a scrap word or a part word (Gintama 357, 363).

**Under the stop line, and put to me.** The page: https://claude.ai/artifact/GsV8VBzJ1mUbnof8jpUdMu (its source in
`page/`; built from the page kit by a worker on Sonnet, 23 assertions passing, seen at 1280 and 390 px in both
themes before it was published). The apply waits for my yes: `--apply --expect-rows 6743 --expect-lists 2013
--expect-plan b280578987b9`, after a dry run of the same minute says the same.

**What the checkers' arguable rows share:** two of the brief's rules meeting on one entry with no word on which
wins (a scrap word on a chapter away from the run; "interlude"; "beginning"; "merged" against a graft note; a
graft note whose words are about something else). None crosses "seen". They are the next brief's work, not this
apply's.

### Written, on my word (2026-12-16, 05:36 UTC)

My words on the page: "there's no way I'm going to be able to figure out if all these rows are good or not, so I guess
I'm kind of leaving it to you to make sure that we have a solid logic in place ... keep all these results, but maybe
surface like 5 to 10 examples if it can help us inform our results better." Taken as: the judgment of the rows is the
session's, by the rule and the checks; what comes to me is the handful of patterns where the rule itself is a choice.

| Step | Read back |
|---|---|
| A gap found while picking the examples: a note is stored on one episode and often describes its neighbors (One Piece 303, cut across episodes 195, 203, 207 and 225, the note on 203 only; episode 207 had read 303 whole). 64 lists hold a chapter whole or shortened that a neighbor's note names this episode's share of (`checks/third-neighbor-notes.json`) | by script over the packets and the final reading |
| An adjudicator (Opus, 10 calls, 0.12 M) read the 64 with the neighbor's note, under one added rule: a note stored on another episode that says, of this episode by its number, what it holds of a chapter counts as this list's own note for that chapter | 12 lists changed rows (One Piece 94, 207, 208, 417; Dragon Ball Z 18, 19, 107; Naruto Shippuden 56; Saint Seiya 25; Dai 41; My Hero Academia 31; D.Gray-man 99), 2 sent to research where the neighbor's note contradicts the list's own words (A Certain Scientific Railgun 40, Ajin 13); `64 lists: 64 ok, 0 failed` |
| The one row the blind check called wrong, corrected: World Trigger 86, chapter 160's pages not re-shown | 1 row |
| The check over all of it; the dry run made again | `2056 lists: 2056 ok, 0 failed`; 2,011 lists to 6,720 rows, 45 sent to research; whole 3,881, partially adapted 1,978, a few pages 493, moved scene 291, shortened 77; `manual` 6,535, `afg` 185; plan `14a31c349da4` |
| `apply-episode-chapter-readings.ts --apply --expect-rows 6720 --expect-lists 2011 --expect-plan 14a31c349da4` | "wrote 2011 lists, 6720 rows, read back"; a dry run after: 0 to write, 2,011 held the same |
| The table, read by query | 22,178 rows on 8,228 lists (15,458 and 6,217 before). By certainty: researched 11,961; derived 7,478; worked out 2,739 |

Nothing reads the table yet (step 4). A list is replaced whole by the same script with `--replace`.

**The two pages.** Every list as written, filterable: https://claude.ai/artifact/GsV8VBzJ1mUbnof8jpUdMu (`page/`).
Nine real cases, each with what is stored, its rows, what decided them and how it would read in the app, three of
them ending in a call for me: https://claude.ai/artifact/JsbMeYEexqQi3uiQfZFctS (`examples/`, every word in
`spec.json`). The three calls: a chapter skipped at its place and adapted whole later is Whole (case 1); a chapter
described in words with no part word is whole unless another episode describes it too (case 6); chart-only lists
are written as a measured presumption, stored and shown as worked out (case 9).

**For the next brief** (decision 35): a note stored on another episode that names this episode counts here; the
packets carry it as `partner_notes`.

### The converter's second round, landed; its dry run for my call 26 (2026-12-16, 06:26 UTC; nothing written)

| piece | calls | tokens | what came back | then |
|---|---|---|---|---|
| builder P, rules 27 to 31 and 33 | 64 | 0.28 M | six commits; on the dumps 396 of the 603 convert | two faults it raised itself in the rules as briefed: a stray chapter hid a real boundary (30 lists); a later list's real adaptation was a moved scene because an earlier list's flash-forward named the chapter first (6) |
| fix round 1, decisions A and B | 23 | | `bba0718f`, `4360977e`: 391 convert; seams 30 to 2, moved scenes on an earlier stray 6 to 0 | a blind read (Opus, 11 calls, 0.11 M), cases run against the branch: merge after a fix. The edge was taken by arithmetic and not by rank (`10, 12` then `10, 12-13`); a derived list above its stored END was converted and then rejected by the proof; a researched range was ignored on one side of a pair; the new checks judged first-round rows; no check compared the rounds |
| fix round 2, decisions C to H | 23 | | `df405de5`: the edge by rank; a derived list above its END waits; rule 28 with a derived neighbor; rule 27 only inside a researched range; adjacency skips filler rows; the first round held row for row | a second blind read (Opus, 13 calls, 0.12 M): all six faults closed, 21 new cases hold, 39,000 fuzzed series with 0 first-round lists changed and 0 check failures; two gaps in the proof (no check on certainty or the writer; three checks that cannot fire alone) |
| fix round 3, decisions I and J | 6 | 0.41 M in all | `effcf614`: a check on who wrote each row and how sure; the three redundant checks labeled with the checks that also hold them | merged `4dee1f1a`; bundles `2c4b8f59` (lib hash `ad71b21b4eca…`); the system census OK; deployed 06:25:45 to 06:26:01, run 4231 ok; `main` pushed |

**Decided by the session, mine to reverse.** A list is written though its partner at a rule 27 or 28 edge waits (42 lists: the partner holds a stray for research, or a neighbor with words): the row says only that this episode shows part of the chapter, which stays true whatever research finds of the partner. For step 4: a chapter a waiting list names is never counted finished by one partial row.

**The dry run against the live rows** (`top-up-round2-dry-2026-12-16.txt` beside this file; 28 checks ok): of 6,608 lists the converter now converts, 6,217 held the same, **391 not held yet, 1,286 rows** (whole 605, partially adapted 603, moved scene 74, a few pages 4), held otherwise 0. By rule: 27, the boundary, 333 lists; 29, a stray an earlier list holds, 134; 28, a researched range, 8; 30, 8; 31, 2. Waiting for research by the second round's own reasons: a stray no earlier list holds 68, outside a researched range 54, three or more shared 20. The apply, on my yes to call 26, after a dry run of the same minute says the same: `--top-up --apply --expect-rows 1286 --expect-lists 391 --expect-plan f6a5090ae57f`.

### My answers on the nine cases, and what they wrote (2026-12-16, 06:30 to 06:50 UTC)

Cases 1 to 9 stand as recommended (`docs/FINDINGS.md` ▸ Ninth pass has my words). Two things came of them:

36. **Size decides, wherever the piece comes from** (my rule: "a large piece from elsewhere -- it'd be classified as
    partially adapted or whole depending on how much is adapted basically, and because we just show the ch number a
    user can infer from context that something is out of place or moved"; the session had said a large piece from
    elsewhere stays a moved scene, and mine replaces it). A piece from elsewhere that is more than a scene (over five
    pages on that chapter in the list, or the words say a half, most, the bulk, the remainder) is `partially_adapted`
    and counts; a scene-sized piece, or one whose size nothing tells, stays a `moved_scene`; the whole chapter is
    `whole`. The next brief's rule 3 says so.

| Step | Read back |
|---|---|
| Call 26, my yes ("i think we can write that on them"): the second round's dry run made again, the same 391 lists, 1,286 rows, plan `f6a5090ae57f`; then `--top-up --apply --expect-rows 1286 --expect-lists 391 --expect-plan f6a5090ae57f` | "wrote 391 lists, 1286 rows, read back"; a dry run after: 6,608 held the same, 0 not held yet, 0 held otherwise |
| Decision 36 on the rows as written: 26 lists held a moved scene bigger than a scene (17 chapters by pages, about 10 by words: `checks/fourth-size.json`). An adjudicator (Opus, 10 calls, 0.11 M) read them under the rule | 24 lists changed, 32 rows from moved scene to partially adapted (Record of Ragnarok 13's chapter 24, pp.1-26, split with episode 14 by its note; Attack on Titan 87's "first half" of 123; Rave Master 4's "bulk of ch 1"); none became whole; 2 left as they were (Naruto Shippuden 127 and 128: "flashback panels"); `26 lists: 26 ok, 0 failed` |
| The check over all the readings; the apply's dry run; `--apply --replace --expect-rows 117 --expect-lists 24 --expect-plan de05937ec92f` | `2056 ok, 0 failed`; 24 positions replaced, 117 rows for 117; a dry run after: 0 to write |
| The table, read by query | 23,464 rows on 8,619 lists: whole 17,205, partially adapted 5,352, a few pages 497, moved scene 333, shortened 77; 3,420 rows a best estimate |

**The label.** "Worked out" was not clear to me ("what does worked out mean? that is not clear to me"); it becomes
"Best estimate": inferred by our own rule from what is stored, no source says it, replaced when research reaches
it. The stored word `worked_out` keeps its name. The look-again pass over these rows is `docs/PLAN.md` RM89.

**Still waiting, counted from the live rows:** 45 worded lists in research; of the plain lists, a stray chapter no
earlier list holds 68, outside a researched range 54, three or more shared chapters 20; and the lists a neighbor's
reading unlocks (rule 32, not built): `shared_chapter` 223 and `neighbor_uncountable` 40 in the second round's dry run.

**Verdict**

Write the rows, on one condition: a read-only count of one open boundary case comes back zero (row 2). I could not run that count without a database.
The five fixes do what they say, nothing they touched broke, 101 tests pass, and the dry run's figures add up; everything else I found is a note or a count for step 4.

"My" below means Sean's (my START, my continue point). All line numbers are the files on disk at `e9339a9c`; the code files are identical to `8b1ef62c`, and only `docs/architecture.md` and `docs/runbook.md` changed after it.

## The ten rows

| # | question | result | evidence, case, how serious |
|---|---|---|---|
| 1 | Fault A as fixed | **holds** | `episode-chapters-convert.ts`:315 reads entries, not the first reason: `read[k].entries.some(({ read: r }) => r.kind === 'uncountable' \|\| r.kind === 'odd' \|\| (r.kind === 'worded' && r.chapters === null))`, plus `thousandsMark`. Line 341 tries both sides: `[neighbor(i, -1), neighbor(i, 1)]`. Line 321 passes filler only (`onlyFillerBetween`, 235-238: `!== 'filler'` blocks, a missing number included). A canon episode between lets the list convert: that is the rule as written, and the row it lets through is kind K1 in row 4. |
| 2 | Fault B as fixed | **fault**, one open case | Stored END and START are now read (292-294): A needs `s.last === c && Math.max(...s.chapters) === c && s.end === c`; B needs `s.first === c && Math.min(...s.chapters) === c && startsOn(s)`; a middle needs `s.chapters.length === 1 && s.end === c && startsOn(s)`. Every case asked comes out right (paper runs). **Open case:** B's END is never read, nor A's START. A `10-12` END 12; B `12-13`, START empty, END 11 → B waits `outside_start_end` ("12 outside … to 11"), and A still writes 12 `partially_adapted`, `worked_out`. Today's reader calls a chapter listed above END "a tail the next row owns, a teaser, an echo or a graft" (`coverage.ts`:215-217), so B disputes the chapter. No test covers it; check 10 does not read END. **Serious only if live data holds it:** the script runs once, so a zero count closes it with no code change; otherwise fix 293 first (B: `s.end >= c`; A: `s.start === null \|\| s.start <= c`). |
| 3 | Fault C as fixed | **holds** | `thousandsMark` (242-250) blanks parentheses, then `/\d,\d{3}(?!\d)/`; `ownReason`:263 returns `odd_number`, "a thousands comma". Every shape asked comes out as the rule says (paper runs). The cap reads `if (y - x >= WIDEST_RANGE)` (143): `1-400` gives 400 rows, `1-401` waits. A comma list with no spaces (`369,372`) would wait as odd: the safe side, and the dry run shows 0. |
| 4 | The widened naming | **holds** as written; six kinds remain | `namedBy` (205-216) can only hold a list, never write one, and a lead-only naming also breaks a boundary (284). Sentences it would hold wrongly: `1 (the pilot one-shot) + 2-3` names 1; `3 (vol. 3 omake) + 46` names 3, a volume. A far plain `1` or `3` then waits `shared_chapter`. The namings both passes miss, and the count of kinds, are below the table. Note. |
| 5 | The twelve checks | **fault**, note level | Table below. Faults A, B and C would each pass all twelve if put back: no check reads episode types, START or END at a boundary, or an oddly written number (the plain pass reads `012` as 12 and `1,144` as 1 and 144). Only the unit tests hold them. Check 11 calls the converter's own `sourceKindOf` (499 against 61). Write the rows and fix after. |
| 6 | The write | **holds**, three notes | Refusals before any write or run row: flags `episode-chapters-write.ts`:26-31 and script 37-41; failed check script 104-105; mismatch write:46; non-empty table 47-48; `run.start()` only at 49. Take-back deletes only ids its own inserts returned (55, 64), so it cannot delete a row it did not write. The message is true in each branch (65, 70, 72), logged at 75 before `finish` at 77, and a failed `finish` is caught (78-80). Chunk 3 of 32 fails → 1,000 rows written, both chunks deleted by id, re-count 0, "insert at row 1000: …; 1000 rows were written; the table holds no row again", run closed `error`, exit 1. Notes below. |
| 7 | What the fixes broke | **holds** | No rule of section 2 that held at `20e76bad` fails now; every change is stricter (`noCanonBetween` → `onlyFillerBetween`; the boundary group built from `names`). Two tests removed: the `WAIT_ORDER` literal, replaced by the nine pairs (207-223); the `DESIGN_FIGURES` literal, not replaced, and it compared a constant with itself. The four checks that could not fail are now printed as tallies. |
| 8 | The tests | **holds**; some rules have no failing case | 2 files, 101 passed, 0 failed. Rules with no case are listed below. Note. |
| 9 | The real dry run | **holds** | Every figure adds up (below). 20 converted and 73 waiting examples read: each sits in the class the rules give, as far as the sentences show. Stored START and END are not printed, so the fault-B conditions cannot be seen on a real boundary example. Two converted lists a careful reader would doubt (below). |
| 10 | The docs | **fault**, note level | Four sentences the code does not bear out (below). The runbook entry holds. |

### Row 2: does each waiting reason dispute the shared chapter?

| partner waits as | disputes it? | the other's row |
|---|---|---|
| no sentence | cannot share | n/a |
| unknown writer | no | written partial (0 lists today) |
| worded entry elsewhere in its list | no; if the worded entry is on the chapter or moves the edge, the boundary fails | written partial |
| uncountable or odd entry | may hide it | the other waits `neighbor_uncountable` whenever the partner is its nearest position |
| source not counted in chapters | whole series waits | n/a |
| outside START to END, another chapter | no | written partial |
| **outside START to END, the shared chapter itself** (B: START empty, END below it) | **yes** | **written partial: the open case** |
| listed twice, another chapter | no; twice on the shared chapter fails at 290 | written partial |
| shared, another chapter | no | written partial |
| neighbor uncountable (its far neighbor) | no | written partial |

"A partner that waits for a reason that does not dispute it leaves the other's row" is implemented as stated: the boundary is computed from the lists before any reason is tried (310).

### Row 4: wrong `whole` rows no check catches (six kinds)

Both passes name the same chapters by separate code, so check 9 catches a coding slip, not a shared blind spot. A `whole` row can be wrong where another position took part of the chapter and names it only:

- **K1, in words after the first span:** `+ minor ch-5 pulls`, `19 + opening of 20 (…)`, `+ slivers of 29-30`.
- **K2, as the far end of a range broken by words:** `24 (2nd half)-28`, `81 (…) - 82 (…)`, `186(cont)-188`.
- **K3, in an entry with no bare numeric lead:** `135-139 + vol-34 extended-ending pages`, `677-678 + Itachi Shinden novel v1`, `graft: 62 (p1-5)`, `74+107 (merged)`, `flashback 50-51`. The whole span goes unnamed.
- **K4, inside a readable worded entry's parenthesis:** `12 (first half; 11's last page)`. This one does not hide from neighbors either.
- **K5, with an odd dash and no words:** `12–13` names nothing in either pass.
- **K6, by the stored position, not the sentence:** the next canon or mixed position's stored START is this list's END, and its sentence is empty or does not list it. Today's reader holds that chapter open (`coverage.ts`:230); the row says `whole`.

K1, K2, K3 and K5 are caught only when the naming position is the nearest one with only filler between. The dry run shows two live instances caught that way: fist-of-the-north-star 145, naruto-shippuden 426.

What would catch them:
- **K1 to K5:** a third, greedy reading listed as information; `ints()` at `coverage.ts`:52-60 already reads every number and range in a sentence.
- **K6:** a comparison with the stored START.
- **Any that moves a continue point:** step 4's old-beside-new dry run.

### Row 5: the twelve checks

| # | compares | independent? | a wrong row it catches |
|---|---|---|---|
| 1 | positions stored = lists the converter made | yes | a position dropped |
| 2 | sentences not blank = lists minus `no_sentence` | yes | `,` read as no sentence |
| 3 | entry text, where both split to the same count | yes, two splitters | an entry trimmed differently |
| 4 | converted lists split differently = 0 | yes | a nested-parenthesis list converted |
| 5 | converted lists the plain pass finds not plain = 0 | yes | a worded list converted |
| 6 | rows = plain pass's chapter count | yes | a row dropped |
| 7 | rows = plain pass's chapters, in order, seq 1..n | yes | chapter 13 written as 14; a skipped seq |
| 8 | rows on a waiting list = 0 | yes | a half-written list |
| 9 | `whole` rows another position names = 0 | separate code, same blind spots | 12 `whole` while ep 9 holds `12 (rest)` |
| 10 | partial rows not at an edge the partner's edge meets = 0 | partly: reads no START, END, episode type, highest or lowest, or plainness | a partial row mid-list |
| 11 | converted lists of a non-chapter kind = 0 | no: the same `sourceKindOf` on the same value | only a converter that ignores the flag |
| 12 | converted chapters outside stored START to END = 0 | separate code, same stored values | `12-130` on 12 to 13 |

Wrong rows that pass all twelve:
- A wrong extent on an unshared chapter.
- K1 to K6.
- A partial row whose stored positions disagree or that has a canon episode between (check 10 reads neither).
- A wrong `written_by`, `certainty` or `source_kind`; no check reads them.
- A list with a chapter twice, or an oddly written number, if that rule regressed.
- A row from a sentence that is itself wrong.
- A wrong `episodes.type`.

On provenance, the tallies do agree by arithmetic: `worked_out` 2,751 equals partial 2,751, and derived 7,316 plus researched 5,500 equals whole 12,816.

### Row 6: notes on the write

- **Run counter:** after a clean take-back the run row says `changed: written.length` (77) while the table holds 0; the note's words are right.
- **Finish failing after a full write:** if `run.finish` fails on the success path (83), I see exit 1 and a `finishRun` error though all rows are in. A rerun is refused, so it is safe.
- **A delete that rejects:** if a delete rejects instead of returning an error (64), the message and the run close are skipped. The dry-run client hands a refusal back as `error` (`dry-run.ts`:7-8); I did not read the client library to confirm a network failure does the same.
- **A killed process:** leaves its rows and an open run, and the rerun is refused.

### Row 8: rules with no case that fails when the rule is removed

- **A's "last listed", apart from "highest":** needs A `12, 10` END 12, then B `12-13`.
- **B's "lowest", apart from "first listed":** needs B `12, 10`.
- **A middle position's END and START:** only the passing case exists (149).
- **A far third position naming a valid adjacent boundary's chapter**, through `convertSeries`.
- **The open case of row 2.**
- **A thousands comma "outside parentheses":** `437 (p.1-2,7-end)` holds no three-digit group, so the test passes with or without the parenthesis rule.
- **"Says what is left before closing the run":** the test's title says it, but its assertions read two separate arrays and never the order.
- **A `finish` that fails.**
- **The script:** a failed check stopping before the write has no test.

### Row 9: the dry run

Counts:
- Lists: 6,258 + 3,159 = 9,417.
- Waiting reasons: 324 + 1,664 + 261 + 85 + 298 + 3 + 449 + 75 = 3,159; by writer 2,543 + 539 + 54 + 18 + 5 = 3,159.
- Rows: 12,816 + 2,751 = 9,828 + 5,739 = 7,316 + 5,500 + 2,751 = 15,567.
- Classes: 2,163 + 4,095 = 6,258.
- Entries: 9,615 + 2,469 + 426 = 12,510; the plain pass's 12,492 is 18 fewer, exactly the seven split lists (3+3+2+1+2+3+4), and 12,492 − 15 = 12,477, check 3's figure.

| class | read | right by the rules? |
|---|---|---|
| boundary, partial | 10 | yes: every partial row is first or last of its list and meets the partner's edge |
| every row whole | 10 | yes: all plain, in order |
| shared chapter | 10, with partners | yes. One could not tell: one-piece 425 `528, 530` \| 431 `530` \| 432 `530-531` has the three-in-a-row shape, so it waits only if an episode in 426-430 is not filler or a stored END or START disagrees |
| listed twice | 3 | yes |
| outside START to END | 10 | yes |
| worded | 10 | yes (`271(1/2)`, and `129(cont)` as a partner, read as worded) |
| uncountable | 10 | yes; re-zero waits as uncountable before source kind, which is the order |
| neighbor | 10 | yes |
| no sentence, source kind | 10 each | yes |

Converted lists a careful reader would doubt:
- **07-ghost 23 `24` with ep 24 `24`, ep 25 empty:** two episodes that are each only the same last chapter before a sentence-less finale looks like a guide repeating its last chapter, not a measured split. Both are written `partially_adapted`, `worked_out`.
- **detective-conan 358 `404-406`, three `whole` rows:** from memory, unverified, 358 is the first half of a two-part case. If so, 359 holds no sentence naming them, which is K6's shape.

### Row 10: sentences the code does not bear out

- **DESIGN §3, line 170:** "It is Partially adapted, Worked out, on each, as my continue point reads it today". With B's START empty, today's reader does not hold the chapter open: `if (g && g.start_chapter != null && Number(g.start_chapter) === end …) return true` (`coverage.ts`:230). For that branch the rows will differ from today, and step 4 will show each as a move.
- **DESIGN §3, lines 160-166:** "with the first reason that applies" lists eight of the ten reasons (no sentence and unknown writer are missing). "A chapter another position also lists" leaves out the lead of an unreadable entry; the converter's header comment, line 20, does too.
- **DESIGN §2, lines 140-141:** "The lists whose every entry is plain converted" reads as all of them, but 910 all-plain lists wait (85 + 298 + 3 + 449 + 75). Step 3 is not only "the 2,895 worded entries".
- **`docs/architecture.md`:238:** "Filled by `convert-episode-chapters.ts`" while the table is empty until the apply. "Nothing reads it yet" holds: no file under `src/` names the table.

## Paper runs

| input | outcome | right? |
|---|---|---|
| ep 3 `2 (tail), 4 (most) + minor ch-5 pulls`, ep 4 `5-6` | ep 3 `worded_entry`; ep 4 `neighbor_uncountable`; no rows | yes |
| the same, a filler episode between | the later list waits `neighbor_uncountable` | yes |
| the same, a canon episode between | the later list writes 5 and 6 `whole` | as the rule says; K1 |
| neighbor `5 (first half)`, then `12-13` | converts | yes |
| neighbor `12 (rest)`, then `12-13` | `shared_chapter` | yes |
| neighbor `012 (part)`, then `13-14` | `neighbor_uncountable` (span unreadable) | yes |
| ep 47 `136-138` END 138, ep 48 `138-141` START 139 | 47 `shared_chapter`, 48 `outside_start_end` | yes |
| the same, START 138 | both convert, 138 partial on each | yes |
| the same, START empty | both convert, 138 partial on each | by the rule; see row 10 |
| A `12, 10`, B `10-11` | A END 10: `outside_start_end`; A END 12: `shared_chapter`; B `shared_chapter` | yes |
| A `10-12` END 11, B `12-14` | A `outside_start_end`, B `shared_chapter` | yes |
| A `10-12`, middle `12` END 12 START 13, C `12-14` | middle `outside_start_end`, A and C `shared_chapter` | yes |
| A `10-12` END 12, `12` START 12 END 12, C `12-14` | 12 partial on all three | yes |
| A `10-12` END 12, B `12-13` START empty END 11 | B `outside_start_end`; **A writes 12 partial** | **no (row 2)** |
| A `11-12` END 12, B `12-13, 14 (first half)` START 12 | B `worded_entry`; A writes 12 partial | yes |
| `1,144` | `odd_number`, "a thousands comma" | yes |
| `1, 144` | rows 1 and 144 `whole` | yes, as written |
| `437 (p.1-2,7-end)` | `worded_entry`; hides nothing | yes |
| `12,345 (part)` | `worded_entry` (first in order); hides its neighbors | yes |
| `1,044` | `odd_number`, a leading zero | yes |
| `12`, nbsp, `, `, nbsp, `13` | trimmed; rows 12 and 13 | yes, as written |
| `1-400` / `1-401` | 400 rows / `uncountable_entry` | yes |

## Outside the questions

- **The entries line misleads:** "entries: 12492 now · 12508 in the note · difference -16" compares the plain pass with a figure the other splitter made. The real drift is +2 (12,510 against 12,508).
- **`--expect-rows` holds the count only**, and the cron rewrites sentences daily: the apply needs a dry run read the same day.
- **No range cap in `namedBy` or the plain pass's `expand`:** a lead like `1-99999999` would allocate it. No such sentence is in the examples.
- **END cannot be empty:** `chapter_anchors.chapter` is `numeric not null` in `20260822000000_catalog_pipeline.sql`:111, so every sentence-less position still holds an END; I did not read later migrations.

## What I could not determine, and what it takes

Four read-only counts; the first decides the write, the rest are for me and step 4.

1. **The open case:** converted lists with a `partially_adapted` row whose partner waits `outside_start_end` on that same chapter. Zero means write.
2. **Boundary pairs resting on an empty START:** how many of the 2,163 lists.
3. **K6:** converted lists whose END is written `whole` while the next canon or mixed position's stored START is that chapter.
4. **K1 to K5:** `whole` rows whose chapter appears as a number or inside a range anywhere in another position's sentence, page talk aside.

Also: the stored START and END of the boundary examples (print them beside each), why one-piece 425 waits, and the conan 358 doubt (ep 359's row).

## Counts

- Holds: 6 (rows 1, 3, 4, 6, 7, 9), plus row 8 with its list.
- Fault: 3 (row 2, one open case; rows 5 and 10, note level).
- Could not tell: no whole row; the four counts above.
- Tool calls: 21 of 60. No command was refused.
- Read for yourself: row 2 (`episode-chapters-convert.ts`:292-294 against `coverage.ts`:215-217 and 230) and row 5's check 10 (505-513).

Files read:
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/episode-chapters-convert.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/episode-chapters-write.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/convert-episode-chapters.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/coverage.ts`
- `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-14-rm78/DESIGN.md`
- `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-12-rm58/s2c/R-dry-run-final-2026-12-15.txt`
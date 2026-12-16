# Builder P: the converter's second round (RM78 step 3, RECORD.md rules 27 to 33)

The newest round's section comes first; the sections after it are the earlier rounds as they stood.

## The third fix round (2026-12-16): decisions I and J

**Commit.** `effcf614 fix: the proof holds who wrote each row, and labels its redundant checks`, on the gate's exit status. Gate, last: `34 passed (48.7s)` · `ok   the repo has the kit's shape: profile, learnings, roadmap` · `DUE  21 lessons in the log since the last audit: the blind audit is due (every 10)`. The test file passed 20 runs, the last ten under two busy loops, none left.

**I.** A new check reads `written_by`, `source_kind` and `certainty` by hand, from its own table of the five writers rather than `WRITER_PROVENANCE`:
- **Every converted list, both rounds:** the row is the position's own writer and place of reading.
- **Second-round lists:** `worked_out` exactly on partially_adapted, few_pages and moved_scene rows, the writer's own certainty on whole rows (including the whole rows rule 28 or 29 freed).
- **First-round lists:** `worked_out` exactly on the partially_adapted row, the first round's rule at 51f9f909 (`certainty: part ? 'worked_out' : own.certainty`).

Tests forge the blind read's three faults (partially_adapted marked `derived`, whole marked `worked_out`, an afg row marked `manual`), plus a wrong `source_kind`, on a second-round list; each fires this check alone. A first-round forgery fires it alone when the row-for-row check is not given (with it given, that check fires too, by construction). D2 and D3 of 51f9f909 now also see it fire, since their forged rows keep the old certainty. Their expectations add the check by name, and their forgeries are unchanged.

**J.** All three are labeled redundant; none got a case of its own, because every fault each could catch is caught elsewhere by construction:
- **The second round's rows count:** held also by its order check, which compares each list's row count.
- **`whole2`:** a whole row whose hand extent is not whole fires rule 27, 28 or 29 by hand. A whole row the hand reading also calls whole always has an excuse, unless the list does not hold the chapter in its run (the stray or outside check) or the namer is a filler row (the words-or-filler check).
- **`anywhere2`:** the same, over the wider namer set the hand extent already reads.

The labels and the runbook say so; a test shows each firing with the checks its label names.

**Offline (`offline-final-4.txt`), unchanged:** 391 converted, 212 waiting (neighbor_uncountable 70, stray_unheld 68, outside_researched_range 54, overlap 20), 0 first-round lists changed (ec-all and the row-for-row check, of 6,217), 28 checks ok, one-sided 42.

## The second fix round (2026-12-16): decisions C to H

**Commits.** `2c1aea14 chore: merge main into builder P's branch` (main's timing-test fix), then `df405de5 fix: the second round's edge by rank, its stale ENDs and its checks apart` (C to H in one commit: each decision's hand reading in the proof had to change with it, so no decision gates green alone). Gate, last: `34 passed (50.3s)` · `ok   the repo has the kit's shape: profile, learnings, roadmap` · `DUE  21 lessons in the log since the last audit: the blind audit is due (every 10)`. The test file passed 20 runs, the last ten under two busy loops, none left. Offline: `offline-final-3.txt`.

**As implemented.**
- **C:** `facingPair` ranks the earlier's whole-number chapters and the decimals both lists share. It takes the largest k of 2 and 1 whose top k the later lists as its k lowest among those not below them. *Not as written:* a shared decimal still ranks, so blue-exorcist 69/70 at 116.1 still faces, as in every earlier round; an unshared decimal does not.
- **D:** a derived list with a whole number above its stored END waits as `outside_start_end`, right after rule 31's dedupe.
- **E:** `researchedEdge` takes both lists' chapters. A derived earlier agrees when the chapter is its highest whole number; a derived later agrees when the chapter is its lowest chapter.
- **F:** before any row is sized, each neighbor pair's rule-27 chapters (not rule 28's) must sit inside every researched list's range; else the list waits as `outside_researched_range`, its partner the same on its own read. `oneSided` is counted and printed, never held.
- **G:** positions are rows with a sentence whose type is not filler (an unknown type is a position). *Not as written:* the first round's own definition differs by more than a word, since `onlyFillerBetween` also breaks adjacency on a canon or mixed episode without a sentence and on an episode number the series lacks. Using it would undo decision A's own case: one-piece 316/320 have canon 317 to 319 without sentences between them. I kept G's wording. The 23 pairs written across such a gap are still counted.
- **G, beyond its words:** a list a filler row names waits as `shared_chapter` ("named in filler ep N"), and a row with a sentence between a list and its neighbor that cannot be counted holds it as `neighbor_uncountable`.
- **H:**
  - The 13 first-round checks are back word for word, over first-round lists only. "rows = the converted lists’ chapters" now counts first-round rows, the second round's being apart.
  - `secondRoundProof` holds 13 second-round checks plus the row-for-row check (the script passes `{ first, episodeTypes }`).
  - The hand edge is a different formulation from `facingPair` (every ranked chapter outside the edge below it, every later chapter not below the edge's low end above its high end).
  - The whole check passes a row only with one of three excuses found by hand: the earlier holder of a later stray, the untouched side of rule 28, or the other list's own stray (decision B).

**Tests added:** C (the blind read's `10, 12` then `10, 12-13`, and the four named pairs), D (both blind cases), E (manual `8-10` END 9 then afg `10-12`), F (both manual lists wait), G (filler `50` between; a filler row naming the chapter). For H, each check fires on a forgery: H1 (the blind read's W), H2 (a changed and a held first-round list), H3, H4 (rank), the stray (the blind read's S), D, F and G. And the fuzz: seeds 1 and 7, 2,000 series each, every converted list passing every check (27 of them).

### The 603: last run → now

| | last run (`offline-final-2.txt`) | now (`offline-final-3.txt`) |
|---|---|---|
| converted | 391 | 391 |
| rule 27 / 28 / 29 / 30 / 31 (lists) | 334 / 8 / 133 / 7 / 2 | 333 / 8 / 134 / 8 / 2 |
| rows | 1,286: whole 601 · partially_adapted 607 · moved_scene 74 · few_pages 4 | 1,286: whole 605 · partially_adapted 603 · moved_scene 74 · few_pages 4 |
| waiting: neighbor_uncountable / stray_unheld / outside_researched_range / overlap | 70 / 69 / 53 / 20 | 70 / 68 / 54 / 20 |
| first-round lists changed (ec-all and the row-for-row check) | 0 | 0 of 6,217 |
| checks | 20 ok | 27 ok |
| one-sided | (not counted) | 42 |

One-sided partners wait for: stray_unheld 30, shared_chapter 4, outside_researched_range 4, neighbor_uncountable 2, overlap 2. Five:
- the-seven-deadly-sins 37 (130 by rule 28) / ep 36 `127-130` (neighbor_uncountable: ep 35 `Side Story 3`)
- chained-soldier 10 `30-33, 35` (35 by rule 27) / ep 11 `34-40` (stray_unheld)
- hells-paradise 19 `63-67` (66) / ep 20 `66-67, 71-74` (shared_chapter: 71 named with words in ep 25)
- tougen-anki 18 `49, 51-53` (51) / ep 17 `46-51` (overlap with ep 16)
- sakamoto-days 7 `19-22, 24` (24) / ep 8 `20, 23-27` (stray_unheld)

**The two seams, under C:** unchanged, both still moved scenes. haikyu 27 `72-74` after 26 `71-72, 76-77`: 26's two highest whole numbers by rank are 77 and 76, which 27 does not list, so no edge; 26 holds 72 inside its range (71 to 72), so 72 is a moved scene in 27. cardcaptor-sakura 9 `8-9` after 8 `8, 10`: 8's highest is 10 (its own flash-forward), so no edge; 8 holds 8 in its run, so 8 is a moved scene. On an earlier stray: 0.


Worktree: `/Users/sean/Projects/mangamapper/.claude/worktrees/agent-a2cab6759de9c8c0b`, branch `worktree-agent-a2cab6759de9c8c0b`, from `51f9f909`. Nothing pushed, nothing run against the database, `build-functions.ts` not run.

## Commits (each on the gate's exit status, the gate line of "Every builder" rule 5)

| commit | subject |
|---|---|
| a8e9bd09 | feat: the converter's second round, rules 30 and 31 |
| 4145bb8a | feat: rule 27, the boundary extended, in the second round |
| de6be824 | feat: rule 28, a researched range is evidence, in the second round |
| e7a673e7 | feat: rule 29 and the second round's three waiting reasons |
| bd3d62a3 | feat: the second round's checks and its dry run |
| 87335674 | docs: the converter's second round in architecture and the runbook |

The gate's last lines, each run (gate-1.txt to gate-6.txt in this folder): `34 passed (50.1s)` · `ok   the repo has the kit's shape: profile, learnings, roadmap` · `DUE  16 lessons in the log since the last audit: the blind audit is due (every 10)` (the DUE line is information, the gate's exit was 0). Gate 4 failed once on my own test's expectation (rule 30 also freed 104 when ep 35 is read alone); the expectation was fixed and nothing was committed on the red run.

The new cases were run 20 times in a row before gate 5, the last ten under three busy loops: 20 passed, 325 tests each; the three loops were killed by their own ids and none was left (`runs-1.txt` to `runs-20.txt`).

## The fix round (2026-12-16): decisions A and B

Commits, each on the gate's exit status: `bba0718f fix: facing edges judged with strays and decimals set aside` (decision A; its first gate run timed out in `episode-chapter-readings.test.ts`'s timing case, read as load, run once again after a minute: green) and `4360977e fix: an earlier list holds a chapter only inside its own run` (decision B, amended once on the gate to bring the runbook's count to 391). Gate, last: `34 passed (49.7s)` · `ok   the repo has the kit's shape: profile, learnings, roadmap` · `DUE  16 lessons in the log since the last audit: the blind audit is due (every 10)`. The test file passed 20 runs, the last ten under two busy loops, none left. Offline: `offline-final.txt` (first run) beside `offline-final-2.txt` (now).

**As implemented.** A: the edge is what both list at or above the earlier's highest whole-number chapter minus 1. The two face when the edge is the earlier's highest whole-number chapters and the later's lowest chapters not below the edge. A shared decimal stays among the earlier's chapters, so blue-exorcist 69/70 (`116.1`) still faces; every pair that faced before still faces. Rule 27 sizes the edge chapters only. A shared chapter below the edge is the later list's stray (haikyu 12's 25: rule 29). B: an earlier position holds a chapter, for rule 29 and for `stray_unheld`, only inside its own run: a researched row with the whole part inside its stored START to END, a derived row at or above the highest chapter of the position with a sentence before it.

**Restated checks:** 9 and 10 (excuse also a row an earlier list names only outside its own run), 11 and 14 (facing as decision A), 16 (moved_scene where an earlier position holds it in its run), 18 (`stray_unheld`: no earlier position holds it). All 20 hold on the offline run.

### The 603, first run → now

| | first run | now |
|---|---|---|
| converted | 396 | 391 |
| rule 27 | 280 lists | 334 |
| rule 28 | 7 | 8 |
| rule 29 | 176 | 133 |
| rule 30 | 7 | 7 |
| rule 31 | 2 | 2 |
| rows | 1,304: whole 664 · partially_adapted 510 · moved_scene 126 · few_pages 4 | 1,286: whole 601 · partially_adapted 607 · moved_scene 74 · few_pages 4 |
| waiting `neighbor_uncountable` | 70 | 70 |
| waiting `stray_unheld` | 66 | 69 |
| waiting `outside_researched_range` | 51 | 53 |
| waiting `overlap_three_or_more` | 20 | 20 |
| moved scenes on a seam | 30 | 2 |
| moved scenes on an earlier list's own stray or flash-forward | 6 | 0 |
| rule 27/28 pairs across a non-filler episode without a sentence | 17 | 23 |
| first-round lists changed against `ec-all.jsonl` | 0 | 0 |

The 5 lists no longer converted had a moved scene that only an earlier stray held. They now wait: 3 as `stray_unheld` (e.g. hells-paradise 14 `35-36, 45, 47-48, 50`: 36 is ep 13's own stray), 2 as `outside_researched_range`.

**Still on a seam (2), for your eye:** haikyu 27 `72-74` (manual, START 72) after 26 `71-72, 76-77` (manual, END 72), and cardcaptor-sakura 9 `8-9` (START 8) after 8 `8, 10` (END 8). In both, the earlier list's highest whole number is its own flash-forward (76-77, 10) above its stored END, so the edge at its END is empty and the seam chapter is a moved scene. Reading "the earlier's END" as its stored END on a researched row would make both rule 27. Decision A's words do not say that, so I left it.

The six flash-forward cases had no derived earlier list (all six earlier lists are `manual`). The derived test is hells-paradise 12/13/14, a real pair from the dumps.

## The shape (first run)

- `convertSeries(seriesId, positions, facts, rounds = 1)`. `rounds` 2 adds the second round; the script passes 2 in every mode. The default stays the first round, because `lib/episode-chapter-readings.ts` (not mine, untouched) calls `convertSeries` and filters by `PACKET_REASONS` built from `WAIT_ORDER`: with the second round in the default, its packets would lose lists silently under the three new reasons and its tests (`outside_start_end` expected at line 207) would fail.
- `WAIT_ORDER` is unchanged; `SECOND_ROUND_WAITS` holds the three new reasons and `WAIT_REASONS` both; `WaitReason` is their union.
- `ListOutcome.second` on every list the second round read again: `first` (the first round's reason), `read`, `rules`, `sized` (each sized row with its rule and partner episode, and `gap` where a rule 27 or 28 pair has a canon, mixed or unknown episode without a sentence between).
- New pure exports: `plainSentence`, `facingPair`, `rule27`, `researchedEdge`, `sizedRowsText`. `chaptersNamedAnywhere`, the 131-list fixture and the readings lib are untouched.

## The offline run (dumps of 2026-12-16, read-only, outside the repo)

Script: `offline.ts` in this folder; its full output `offline-final.txt`.

- First round: 6,217 lists converted, 15,458 rows; `ec-all.jsonl` holds 6,217 lists, 15,458 rows. **Lists whose rows differ from `ec-all.jsonl`: 0** (round one alone, and with the second round among the stored lists).
- Second round: 796 lists read again (every one of them: none has a sentence that is not plain characters), 396 newly converted, **all 396 among the 603 plain lists**.

### The 603, now

| | lists |
|---|---|
| converted | 396 |
| still waiting: `neighbor_uncountable` | 70 (the 65 kept, plus 5 the second round holds: a sentence-neighbor that cannot be counted across a canon episode) |
| still waiting: `stray_unheld` (new) | 66 |
| still waiting: `outside_researched_range` (new) | 51 |
| still waiting: `overlap_three_or_more` (new) | 20 |

First reason to now: shared_chapter → converted 250 · outside_start_end → converted 144 · outside_start_end → stray_unheld 65 · neighbor_uncountable → neighbor_uncountable 65 · outside_start_end → outside_researched_range 51 · shared_chapter → overlap 10 · outside_start_end → overlap 10 · outside_start_end → neighbor_uncountable 4 · listed_twice → converted 2 · shared_chapter → stray_unheld 1 · shared_chapter → neighbor_uncountable 1.

### Converted, by rule (a list counted under every rule that sized or freed a row of it)

| rule | lists | rows by extent |
|---|---|---|
| all 396 | 396 | 1,304: whole 664 · partially_adapted 510 · moved_scene 126 · few_pages 4 |
| 27 | 280 | partially_adapted 510 · whole 376 · moved_scene 45 |
| 28 | 7 | whole 20 · few_pages 4 · moved_scene 2 |
| 29 | 176 | whole 395 · moved_scene 126 · partially_adapted 74 · few_pages 2 |
| 30 | 7 | whole 21 · partially_adapted 7 |
| 31 | 2 | whole 6 · partially_adapted 1 |

By set of rules: 27 alone 208 · 29 alone 107 · 27+29 65 · 28 5 · 27+30 4 · 28+29 2 · 27+29+30 2 · 31 1 · 27+31 1 · 30 1. Rule 29 counts the earlier list a later stray no longer holds (its row whole, marked rule 29) as well as the moved scenes.

Neighbor pairs a rule 27 or 28 row is written across with a canon, mixed or unknown episode and no sentence between: 17.

The top-up's dry run should therefore read, on today's data: held the same 6217 · not held yet 396 (1,304 rows) · held otherwise 0. The live data may have moved since the dumps.

### Ten real examples a rule, across series (from `offline-final.txt`)

Rule 27: shangri-la-frontier 9 `17-19` → 17 p [ep 8] · 18 p · 19 p [ep 10]; fire-force 19 `66-70` → 66 p · 67 · 68 · 69 p · 70 p; naruto 98 `172, 173, 174` (manual) → 172 · 173 p · 174 p [ep 107 `173-175, 184`]; vinland-saga 39 `82-84` → 82 · 83 p · 84 p; ayakashi-triangle 1 `1-2` → 1 p · 2 p [ep 2 `1-3`]; a-couple-of-cuckoos 34 `100-105` → 104 p · 105 p [ep 35]; one-piece 685/686 identical `749-750` → all p; detective-conan 1178/1179 identical `1116-1118` (manual) → all p; demon-slayer 25 `50-51, 53` → 50 p [ep 24]; the-case-study-of-vanitas 12 `19, 22-23` → 19 moved [ep 11] · 23 p [ep 13].

Rule 28: the-seven-deadly-sins 82 `277-280` START 278 → 277 few_pages, 81 `274-277` untouched (all whole); the-seven-deadly-sins 37 `130-131, 138-139` START 131 → 130 few_pages; zatch-bell 121 `186-187` END 186 → 187 few_pages, 124 `187` whole; x 6 `15-21` → 21 whole, untouched side of ep 8. (7 lists on 3 series: fewer than ten exist.)

Rule 29: a-couple-of-cuckoos 36 `108, 110-112` → 108 moved [ep 35]; haikyu 12 `25, 27-30` → 25, 27 moved [ep 11]; one-piece 320 `358, 435` → 358 moved [ep 256], 435 moved [ep 316]; my-dress-up-darling 6 `11, 15-17` → 11 moved; the-summer-hikaru-died 6 `13-16` → 13, 14 moved; one-piece 19 `5, 42` → 5 moved [ep 3]; earlier lists freed: oshi-no-ko 1 `1-10`, hunter-x-hunter-2011 1 `1-2` (ep 76 `1, 185-186`), black-clover 38 `54, 56`, delicious-in-dungeon 7 `14-16`.

Rule 30: jujutsu-kaisen 48 `138-141` START 139; black-clover 171 `270-275` START 272; naruto-shippuden 340 `589-592` START 590; spy-x-family 39 `61, 62.1, 62.2` END 61; blue-exorcist 47 `61-64, 64.5`; chained-soldier 15 `52, 54, 56.5`; one-piece 459 `549-551` START 551. (7 lists.)

Rule 31: to-your-eternity 12 `28, 28, 30-31` → 28 · 30 · 31; tougen-anki 3 `6-7, 6, 9-10` → 6 · 7 · 9 · 10 p. (2 lists.)

Still waiting: stray_unheld black-clover 39 `55-56` (55 below ep 38's 56), hells-paradise 24 `68-70, 85` (68 below 85), a-couple-of-cuckoos 25 `57-58, 61`; overlap cardcaptor-sakura 70 `47-50` / 71 `46-50` (4), beelzebub 20 `30-35` / 21 (3); outside_researched_range beelzebub 46 `97-101` START 98, saint-seiya 48 `33` START=END 32 (the +1 shift of rule 34).

## The checks, one by one

Twenty now; each a second way (the plain pass and the stored values, never the converter's Seen, pairs or researchedEdge). All 20 hold on the offline second round; all 20 hold on every test fixture of the second round.

1. positions read = lists read: unchanged.
2. lists with a sentence = lists read − no sentence: unchanged.
3. entries agree: unchanged.
4. converted lists split differently = 0: unchanged.
5. converted lists the plain pass does not read as plain = 0: unchanged.
6. **restated** rows = the converted lists' chapters, a number a list names twice counted once (rule 31).
7. **restated** rows are the plain pass's chapters in seq order, a repeat at its first place.
8. rows on a waiting list = 0: unchanged.
9. **restated** whole rows another position names (plain pass) = 0, but exactly the earlier list of a later stray (rule 29: the other is later and the pair is no rule-27 pair) or the untouched side of a rule 28 pair, computed by hand per namer.
10. **restated** whole rows any other sentence names anywhere (by hand) = 0, with the same two excuses, and a namer whose sentence has words is never excused.
11. **restated** partially_adapted rows: at the old boundary edge, or (new) at a facing edge of one or two chapters or on identical neighbors, by hand.
12. converted lists of a series not counted in chapters = 0: unchanged.
13. **restated** outside START to END (rule 30): a derived row only by an integer above END; a researched row by its whole part, except a few pages (rule 28) or a moved scene (rule 29).
14. **new** rule 27 by hand: partially_adapted exactly where neighbors face on one or two chapters or are identical (and rule 28 does not apply), both ways.
15. **new** rule 28 by hand: few_pages exactly where a researched START or END leaves out the chapter its neighbor ends or starts on, both ways.
16. **new** rule 29 by hand: moved_scene exactly where an earlier position names the chapter and no rule above sizes it, both ways.
17. **new** rule 31: no converted list with two rows of one chapter, and no researched list naming a number twice.
18. **new** rule 33: no second-round derived whole row below the previous position's highest that no earlier position names (scoped to the second round: the first round's lists are never re-read, and three of them would offend, e.g. the-seven-deadly-sins 54 `198-201` after ep 53 `197, 219, 225`).
19. **new** rule 33: no converted list sharing three chapters or more with a neighbor, not identical.
20. **new** no second-round list converted with a chapter a sentence with words names.

Checks 14 to 16 apply to every converted row, first round too: they hold there (the boundary case is a rule-27 pair by hand). Each new check has a test that makes it fail on a deliberately wrong row.

## Each definition as implemented, where it differs from the brief

1. **Three or more shared, not facing** (brief: "facing edges with |S| of 3 or more"): I hold every neighbor pair sharing three or more, not identical, as `overlap_three_or_more`, facing or not, as RECORD.md rule 33 says ("three or more shared chapters"). Of the 20, 8 face and 12 do not; the brief's words would send those 12 to rule 29 as moved scenes. Waiting is the safe side; yours to reverse.
2. **"Names plainly"** is sentence-level: every position naming any chapter of the list must have a plain sentence (digits, spaces, commas, dots, hyphens, every entry plain), the packets' own test (`hasWords`) made narrower by the en dash. An entry-level reading would convert lists whose partner has words elsewhere, which went to the reading agents. Checked: all 396 converted lists are among the 603.
3. **A neighbor that cannot be counted**: the second round asks it of the sentence-neighbor whatever stands between (the first round asked it only across filler), because its pairs ignore episode types. 5 lists of the 603 newly wait there; the 65 are unchanged.
4. **Rule 28's untouched side and rule 29's freed earlier list** carry a rule marker on their whole row (`[rule 28, ep 82]`, `[rule 29, ep 36]`), so the dry run can say which rule freed them.
5. **A derived integer above END** (cannot happen on a chart row) still waits as `outside_start_end`; 0 on the data.
6. **Who names a chapter** reuses the first round's two readings (`seen.names` and `chaptersNamedAnywhere`), so `56.5` names 56 (chained-soldier 15 / 16).

## For your eye (findings that may reverse the reason for a rule; nothing changed for them)

1. **30 moved_scene rows sit on a seam.** The later list's stored START equals the chapter and the earlier partner's stored END equals it too. It fails "facing edges" only because the later list also holds a stray lower chapter or the earlier a decimal: one-piece 320 `358, 435` / 316 `433-435` (435), haikyu 12 `25, 27-30` / 11 `25-27` (27), blue-exorcist 48 `64-66` / 47 `61-64, 64.5` (64), attack-on-titan 41 `57, 59-61` / 39 `54-59` (59), one-piece 79, 86, 103, 325, 504. Today's continue point reads each as open (SHAPES.md trace 2: ep 316 continues at 435 `open`); as written, the earlier list has it whole and step 4 would move those continues one chapter on. Reading "facing" on the later list's run without its strays (RECORD.md rule 29: "apart from the later list's run") would make these rule 27.
2. **6 moved_scene rows come from an earlier list's own flash-forward**, e.g. the-seven-deadly-sins 61 `219-223` / 53 `197, 219, 225` END 197 (219), haikyu 28 `75-76` / 26 `71-72, 76-77` END 72 (76), cardcaptor-sakura 8 `8, 10` / 2 `2, 10` END 2. The earlier mention lies above that list's own stored END, so the earlier one is the moved scene and the later one is the adaptation, the reverse of what the rule writes.

## What I could not do as the brief has it, and lines for another builder's file

- The packets (`lib/episode-chapter-readings.ts`, builder W's) still read the first round: two lines there would make them see the second round: `convertSeries(id, bySeries.get(id)!, { workNotStored: workNot, episodeTypes: types }, 2)` at line 155, and `WAIT_REASONS` in place of `WAIT_ORDER` at line 47; its tests' `none` objects would gain the three reasons. Not done: not my file, and the brief says untouched.
- No migration. The labels registry is unchanged: no word of it is false.

## Files changed

- `scripts/ingest/lib/episode-chapters-convert.ts`
- `scripts/ingest/lib/episode-chapters-convert.test.ts`
- `scripts/ingest/convert-episode-chapters.ts`
- `docs/architecture.md`
- `docs/runbook.md`

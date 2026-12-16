# The 603 plain lists: where START and END come from, their shapes, what the reader does

Read 2026-12-15 from code and local files only. Data: `docs/restructure/2026-12-16-rm78-step3/packets/plain.json` joined to
`scratchpad/plain/anchors.jsonl`. All 603 packet rows match the dump on sentence, START and END (shapes.py, `stored_matches_packet`: 603 True).
Scripts and outputs: `scratchpad/plain/shapes.py`, `check_afg.py`, `more.py`, `none.py`, `run/trace.ts`, `shapes.json`, `examples.txt`, `run/trace.out`.

## Question 1: where the stored START and END come from

### Derived rows, `afg` (the chart)
- The chart gives only a chapter list per episode (`scripts/ingest/lib/afg.ts:122`, `parseChapters`). It gives no START and no END.
- END = the highest integer chapter of the list (`afg.ts:185`, `afg.ts:189`). A decimal (64.5, 116.1, 56.5) never sets END. Verified in data: all 427 afg lists among the 603 have END = their highest integer (check_afg.py).
- START is computed, not read: first the lowest integer (`afg.ts:190`), then overwritten by the start-sanity pass. It is the lowest listed integer that is at or above the previous kept chart row's END and at or below its own END; if none, START = END (`afg.ts:231-238`). Ledger `A21` (`docs/rules.md:619`): "a value below the previous end is chart double-listing noise". So START depends on the neighbor's END.
- Hence `104-109` after `100-105`: the previous END is 105, so 104 is dropped and START = 105 (`afg.ts:235-236`). The previous END 105 is the max of `100-105` (`afg.ts:189`). It is the same mechanism for `57, 59-61` (attack-on-titan ep 41, previous ep 39 `54-59` END 59: START 59) and `9, 17-18` (barakamon ep 5, previous ep 2 `4, 6, 16` END 16: START 17).
- Verified in data: 205 of the 209 afg lists with a chapter below START have START = the lowest listed integer at or above the previous stored row's END (check_afg.py). The 4 that do not: beelzebub 40, black-clover 171 (previous stored row is `afg-continua`), jujutsu-kaisen 48 (previous is `manual`), one-piece 459 (previous stored row 7 episodes back). Inferred, not verified: the "previous kept row" in `afg.ts:233` is the previous chart row before the filler (`A1`) and curated-precedence filters, which run later in `planAnchorSync` (`lib/anchors.ts:35` derives, `anchors.ts:463-498` filters). So a chart row that is never stored, or that a curated row replaced, can set prevEnd.
- The spike filter (`afg.ts:196-220`, `A20`/LNDS) can drop a whole chart row before START is computed.
- `A10`/`A47` (`lib/sliver.ts:52`, `:101`) are not called on the afg path (`anchors.ts:515-533` writes `a.startChapter`, `a.chapter`, `a.chaptersAdapted` as derived).

### Derived rows, `afg-continua` and `mu`
- `applyContinua` writes END only (`chapter: continua.endChapter`, `anchors.ts:237`): no `start_chapter`, no sentence. `mu` writes END only (`lib/mu-frontier.ts:279-286`). In the dump all 25 afg-continua and 6 mu rows have null START and null sentence. None of the 603 lists is written by either.

### Researched rows, `manual`
- START and END are the values a research verdict delivered, written by a per-batch apply script, e.g. `research/batch24/apply-w1.ts:86` (`chapter: end, start_chapter: start, chapters_adapted`). The same script runs `sliverEnd` (A47) and `sliverStart` (A10) and throws if either would move the value (`apply-w1.ts:76-80`). No code computes a manual START from a neighbor.
- `A10` (`docs/rules.md:462`): START is the first chapter animated; a leading partial of START-1 is the START unless it is scraps (`sliver.ts:52-63`). A leading chapter that is not START-1 is "not-preceding" and never the START (`sliver.ts:58`).
- `A47` (`docs/rules.md:953`): END is the furthest mainline chapter (A4), but does not advance on an owned tail of at most 5 pages when the next row starts on it (`sliver.ts:101-125`).
- Why a manual END stops short, from the rows' own notes (inferred from notes, not code): cardcaptor-sakura ep 2 `2, 10` END 2, "the Shadow capture itself is ch 10 ... relocated here"; seven-deadly-sins ep 53 `197, 219, 225` END 197, "flash-forward grafts ... END kept at mainline". Why a manual START skips: seven-deadly-sins ep 82 `277-280` START 278, "start = first full chapter 278 per majority rule" (A11, superseded by A10, `docs/rules.md:477`).
- `N29` (`docs/rules.md:1913`) is a display rule: the trailing chapter of a chapter string is its end (`src/lib/mapping.ts:15`). It does not set a stored START or END.
- The display START fallback `A15` (`docs/rules.md:535`, `mapping.ts#canonEpStartCh`) applies only to an end-only row.

### What rewrites these rows
- Daily path: the `refresh-afg` edge function calls `syncAnchors` (`supabase/functions/_src/refresh-afg.ts:103`). That rewrites every afg row's END, START and sentence together in one upsert (`anchors.ts:515-533`), so on an afg row none of the three is newer than the others. START is recomputed from the neighbor each run. Curated rows (`manual`, `wiki`) win and their episodes are skipped (`anchors.ts:463-465`).
- Continue fields are carried over on an afg rewrite (`anchors.ts:458`, `:525-528`, `C7`).
- The healers write volume or continue fields only: `heal-anchor-volumes.ts:28` (volume), `heal-coverage-continues.ts:53,63` and `heal-retired-continue-kinds.ts:28` (continue), `lib/continues.ts:66` (continue). A grep for `chapter_anchors').update|upsert` across `scripts/ingest/*.ts` and `lib/*.ts` found no healer that writes `start_chapter`, `chapter` or `chapters_adapted`.
- One-off apply scripts did rewrite researched START and END. Example: batch 20 wave 2's Saint Seiya re-migration "30 rows shifted −1 on chapter/start/continue ≥ 30" (`research/batch20/WAVE2-RECOVERY.md:69`; the sentence is not named there). Data: on 22 of the 25 Saint Seiya lists among the 603, the sentence's lowest and highest chapters are START+1 and END+1 (`'35'` START 34 END 34). That is 27 of the series' 72 rows with a sentence (more.py). Inferred: there the END and START are newer than the sentence.
- The converter waits a list as `outside_start_end` when any of its chapters is below START or above END (`lib/episode-chapters-convert.ts:392-393`).

## Question 2: the 603 by shape

"Prev" and "next" are the nearest rows with a sentence. "Adjacent" means no other row with a sentence sits between. Episode types are not in the dump, so "only filler between" is not checked. "Hand-set series" counts lists on one of the 50 series (of 90) with any row whose `continue_source` = `manual`; the labels call that "Hand-set and frozen" (`lib/labels/any-value.ts:102`). "Cont" counts lists whose own row has a non-null `continue_chapter`. "Held" for a gap means an earlier (or later) row lists the chapter and has it inside its own START to END. Counts are from shapes.py.

### outside_start_end (274): 235 have chapters below START, 43 above END, 4 both

| shape | lists | afg / manual | hand-set series | cont |
|---|---|---|---|---|
| below START, adjacent, the previous row holds it and ends on START (two-chapter overlap) | 78 | 77 / 1 | 49 | 45 |
| below START, adjacent, previous holds it, another overlap | 5 | 1 / 4 | 5 | 4 |
| below START, adjacent, previous does not hold it | 29 | 26 / 3 | 19 | 18 |
| below START, gap 2-5, held by an earlier row | 30 | 30 / 0 | 16 | 30 |
| below START, gap 2-5, held by no earlier row | 25 | 20 / 5 | 12 | 24 |
| below START, gap 2-5, earlier lists it outside its own START-END, or mixed | 6 | 6 / 0 | 3 | 6 |
| below START, gap >5, held by an earlier row | 20 | 20 / 0 | 12 | 19 |
| below START, gap >5, held by no earlier row | 36 | 24 / 12 | 19 | 34 |
| below START, gap >5, mixed | 5 | 4 / 1 | 4 | 3 |
| below START, a decimal | 1 | 1 / 0 | 1 | 0 |
| above END, gap 1, held by no later row | 12 | 0 / 12 | 12 | 1 |
| above END, gap 1, later lists it outside its own START-END | 12 | 0 / 12 | 12 | 12 |
| above END, gap 1, held by a later row | 2 | 0 / 2 | 2 | 2 |
| above END, gap 2-5 (none 4, held 1, mixed 1) | 6 | 0 / 6 | 5 | 3 |
| above END, gap >5 (none 3, held 2, mixed 1) | 6 | 0 / 6 | 6 | 3 |
| above END, a decimal only | 5 | 4 / 1 | 3 | 3 |

The four lists that have both: nisekoi 28, relife 1, seraph 15 and tokyo-ghoul-re 7. Each is counted in one below row and one above row. Of the 26 lists with a chapter one above END, 23 are Saint Seiya (the +1 sentence above).

Examples (sentence, START, END, writer; then the neighbors that matter):
- **Two-chapter overlap**: a-couple-of-cuckoos 35 `104-109` 105 109 afg (prev 34 `100-105` 100 105 afg). hunter-x-hunter-2011 45 `76-79` 77 79 afg (prev 44 `75-77` 75 77 afg). one-piece 641 `711-712` 712 712 afg (prev 640 `710-712` 710 712 afg).
- **Adjacent, other overlap**: beelzebub 40 `82-84` 83 84 afg (prev 38 `79-82` 80 82). seven-deadly-sins 37 `130-131, 138-139` 131 139 manual (prev 36 `127-130` 127 130 manual). seven-deadly-sins 82 `277-280` 278 280 manual (prev 81 `274-277` 274 277 manual).
- **Adjacent, previous does not hold it**: black-clover 39 `55-56` 56 56 afg (prev 38 `54, 56` 54 56). hunter-x-hunter-2011 67 `151-155` 152 155 afg (prev 66 `148-150, 152` 148 152). one-piece 512 `593-594` 594 594 afg (prev 511 `594` 594 594). In each, START = the previous END.
- **Gap 2-5, held earlier**: a-couple-of-cuckoos 36 `108, 110-112` 110 112 afg (prev 35 `104-109` 105 109). haikyu 12 `25, 27-30` 27 30 afg (prev 11 `25-27` 25 27). one-piece 567 `645, 647` 647 647 afg (prev 566 `645-646` 645 646).
- **Gap 2-5, held by none**: a-couple-of-cuckoos 25 `57-58, 61` 61 61 afg (prev 24 `56, 59-60` 56 60). hunter-x-hunter-2011 126 `292, 296-298` 296 298 afg (prev 125 `290-291, 293-295` 294 295). rurouni-kenshin 3 `2, 4` 4 4 afg (prev 2 `3` 3 3).
- **Gap 2-5, mixed**: black-clover 111 `183-184, 186-188` 186 188 afg (prev 110 `182-183, 186` 182 186). blue-exorcist 39 `39-42, 44` 44 44 afg (prev 38 `38-39, 41, 43` 38 43). the-summer-hikaru-died 5 `10-12, 14` 14 14 afg (prev 2 `3-5, 12-13` 12 13).
- **Gap >5, held earlier**: attack-on-titan 43 `54, 62-65` 62 65 afg (prev 42 `53, 62, 62` 62 62). inuyasha 152 `304, 311-313` 311 313 afg (prev 151 `309-310` 309 310). one-piece 320 `358, 435` 435 435 afg (prev 316 `433-435` 433 435).
- **Gap >5, held by none**: attack-on-titan 42 `53, 62, 62` 62 62 afg (prev 41 `57, 59-61` 59 61). hells-paradise 24 `68-70, 85` 85 85 afg (prev 23 `82-85` 82 85). the-100-girlfriends 36 `135, 85, 56` 135 135 afg (prev 35 `79, 134` 134 134).
- **Gap >5, mixed**: blue-exorcist 68 `97, 99-100, 114` 114 114 afg. hells-paradise 14 `35-36, 45, 47-48, 50` 45 50 afg (prev 13 `36, 41-45` 41 45). inuyasha 185 `494, 512, 519-520` 519 520 manual (prev 184 `494, 512, 513-518` 513 518 manual).
- **Below START, a decimal**: blue-exorcist 70 `116.1, 117` 117 117 afg (prev 69 `115-116, 116.1` 115 116).
- **Above END, gap 1, none later**: saint-seiya 58 `35` 34 34 manual (next 59 `36` 35 35). saint-seiya 70 `42` 41 41 manual. dagashi-kashi 6 `27, 43, 45, 42` 27 42 manual (next 7 `53-55`).
- **Above END, gap 1, later outside**: saint-seiya 45 `31-32` 30 31 (next 46 `32` 31 31). saint-seiya 51 `34` 33 33. saint-seiya 60 `36-37` 35 36.
- **Above END, gap 1, held later**: saint-seiya 59 `36` 35 35 (next 60 `36-37` 35 36). zatch-bell 121 `186-187` 186 186 manual (next 124 `187` 187 187).
- **Above END, gap 2-5 or >5**: cardcaptor-sakura 8 `8, 10` 8 8 manual (next 9 `8-9`). cardcaptor-sakura 2 `2, 10` 2 2 manual (next 3 `3`). naruto 107 `173-175, 184` 173 175 manual (next 108 `176-177`).
- **Above END, a decimal only**: blue-exorcist 47 `61-64, 64.5` 61 64 afg (next 48 `64-66` 64 66). blue-exorcist 69 `115-116, 116.1` 115 116 afg. chained-soldier 15 `52, 54, 56.5` 52 54 afg.

### shared_chapter (262)

| shape | lists | afg / manual | hand-set series | cont |
|---|---|---|---|---|
| adjacent, exactly one chapter, not the boundary case | 102 | 78 / 24 | 76 | 72 |
| adjacent, two or more chapters (2: 49, 3: 5, 4: 3; 1 list where a second adjacent partner shares more) | 58 | 46 / 12 | 32 | 53 |
| a chapter three or more rows name | 68 | 58 / 10 | 62 | 50 |
| identical lists | 15 | 10 / 5 | 14 | 11 |
| non-adjacent, 2-3 episodes apart, one chapter | 12 | 10 / 2 | 7 | 3 |
| non-adjacent, more than 3 episodes apart, one chapter | 7 | 5 / 2 | 3 | 2 |

No non-adjacent pair shares two or more chapters. Precedence when a list fits several: identical, then three or more, then adjacent.

The adjacent one-chapter lists, by the first clause of `boundaryChapters` (`episode-chapters-convert.ts:347-356`) the script found failing for the first adjacent partner (A = earlier, B = later):

| clause failed | lists | example |
|---|---|---|
| another chapter of the same list is shared with a second row (that pair fails instead) | 46 | boruto 208 `43-44` 43 44: 43 with ep 207 `41-43` passes; 44 with ep 212 `44-45` START 45 fails "B's START is it or empty" (`:351`) |
| B lists it first / B's lowest (`:351`) | 21 | black-clover 38 `54, 56` / ep 39 `55-56` START 56; call-of-the-night 5 `12-13, 15-16` / ep 6 `14, 16-18`; witch-watch 5 `13, 15-16` / ep 6 `16, 12, 17` |
| only filler between: the pair is 2 to 9 episodes apart and the types are not in the dump (`:356`); the script found no other failure | 21 | beelzebub 48 `106-110` / ep 50 `110-113`; one-piece 52 `98-99` / ep 48 `96-98`; inuyasha 54 `190-192` / ep 60 `192-194` |
| A lists it last / A's highest (`:350`), a decimal or a later chapter after it | 9 | blue-exorcist 48 `64-66` / ep 47 `61-64, 64.5`; call-of-the-night 14 `47, 51-53` / ep 15 `48-51, 54` |
| B's START is it or empty (`:351`) | 3 | seven-deadly-sins 36 `127-130` / ep 37 START 131; seven-deadly-sins 81 `274-277` / ep 82 START 278; one-piece 452 `549` / ep 459 START 551 |
| A's END is it (`:350`) | 1 | zatch-bell 124 `187` / ep 121 `186-187` END 186 |
| none found; inferred: the greedy read of `56.5` as 56 in ep 15 `52, 54, 56.5` (DESIGN §3) | 1 | chained-soldier 16 `55-59` / ep 17 `59-62` START 59 |

Examples, other shared shapes:
- **Adjacent, two or more**: a-couple-of-cuckoos 34 `100-105` 100 105 afg / ep 35 `104-109` 105 109 (104, 105). cardcaptor-sakura 70 `47-50` 47 50 manual / ep 71 `46-50` 46 50 manual (47-50). naruto-shippuden 199 `454, 455, 456, 457` 454 457 manual / ep 198 `453-455` 453 455 afg (454, 455).
- **Three or more**: boruto 210 `45` 45 45 afg, also ep 212 `44-45` 45 45 and ep 213 `45-46` 45 46. one-piece 6 `11-15` 11 15 / ep 5 `8-11` / ep 7 `15-18`. one-piece 687 `750-751` 750 751, also ep 685 `749-750` 749 750 and ep 686 `749-750` 750 750.
- **Identical**: detective-conan 1178 and 1179, both `1116-1118` 1116 1118 manual. one-piece 358 `463-464` 463 464 and 359 `463-464` 464 464. one-piece 920 `927-928` 927 928 and 921 `927-928` 928 928.
- **Non-adjacent, 2-3 apart**: cardcaptor-sakura 69 `44-46` 44 46 / ep 71 `46-50` 46 50. one-piece 539 `620` 620 620 / ep 541 `620-622` 622 622. ragna-crimson 20 `46-47` 46 47 / ep 23 `46, 52-54` 52 54.
- **Non-adjacent, more than 3**: boruto 188 `24` / ep 192 `24, 26` 26 26. delicious-in-dungeon 7 `14-16` 14 16 / ep 14 `15, 31-33` 31 33. kenichi 8 `20-22` / ep 12 `21, 30, 32-34` 30 34.

### neighbor_uncountable (65; waiting lists: 60 manual, 5 afg; the neighbor that holds them is manual in all 65): hand-set series 57, cont 12

| the neighbor's sentence | lists | example (list / neighbor) |
|---|---|---|
| words outside parentheses | 34 | bleach 165 `278-280` / ep 164 `275-277, Colorful Bleach omake Part 21`; beastars 19 / ep 18 `65b, 66b, 67, 68a, 69b`; eyeshield-21 107 `171` / ep 106 `169-170; flashback 50-51` |
| words inside parentheses only | 26 | attack-on-titan 88 `131-134` / ep 87 `123 (first half, relocated flashback), 130 (remainder)`; fist-of-the-north-star 25 / ep 24 `26 (cont.)-27`; fist 45 / ep 44 `61 (the Ryuken tiger test in full) - 62` |
| a `~` mark | 3 | golden-kamuy 25 / ep 24 `~135-139 (...)`; project-arms 47 and 49 / ep 48 `~178-185, 191-192 (186-190 relocated to ep 44)` |
| a `+` | 2 | black-lagoon 27 / ep 28 `64-69 + 72-73 (interleaved)`; iruma-kun 28 / ep 27 `51 (p.4-19) + 52-53` |

### listed_twice (2, both afg, both cont)
to-your-eternity 12 `28, 28, 30-31` 28 31; tougen-anki 3 `6-7, 6, 9-10` 6 10.

Rows whose own `continue_source` is `manual`: 17 of the 603 (6 adjacent-one, 2 neighbor, 2 adjacent-two, 2 gap >5 none, 1 each in five other shapes; more.py).

## Question 3: what the old reader computes today

These were run with the real `buildCoverage` and `walkContinue` (`run/trace.ts`), with no annotations and no episode types (neither is in the dump), then checked line by line. The stored continue matched the computed one on every row compared.

**Coverage rules used** (`scripts/ingest/lib/coverage.ts`):
- A plain range is whole: `if (range) { ... for (let n = a; n <= b; n++) put(n, 'whole')` (`:90-93`). A single number is whole (`:95-99`).
- START and END are whole if the list lacks them (`:199-200`). A chapter above END is demoted: `for (const [c, t] of span) if (c > end && t === 'whole') span.set(c, 'part');` (`:217`).
- "Finished" = `k.touch === 'whole' || k.isStart` (`:242`). Nothing excludes a chapter below START, so it is finished by both episodes.
- The END is open when the next row starts on it: `if (g && g.start_chapter != null && Number(g.start_chapter) === end && g.episode > episode) return true;` (`:230`).
- The value: `const value = open ? end : walk;` (`:341`). Skips inside the cell are claimed when the gap is at most 100 (`:318-321`).

**Trace 1, below START adjacent** (a-couple-of-cuckoos 34 `100-105` 100 105; 35 `104-109` 105 109; 36 `108, 110-112` 110 112):
- Chapter 104 is whole for ep 34 and ep 35. Chapter 105 is whole for both: ep 34 holds it as END, ep 35 as START. `finishedBy(104, 35)` = [34, 35].
- Ep 34: ep 35 starts on 105, so END 105 is open. Continue 105, `open`, note "Ch 105 partially adapted" (stored the same).
- Ep 35: END 109 is not open. The walk finds 110 unfinished, so continue 110, `default`, no note (stored null). The jump loop runs from the top END 105 + 1 to the first listed chapter 104, so nothing is claimed (`:324-334`).
- Ep 36: 108 is whole for both 35 and 36. 109 is a skip "previously adapted in ep 35". Value 113 (stored 113 `post_series`, the finale kind).

**Trace 2, below START far** (one-piece 320 `358, 435` 435 435; prev 316 `433-435` 433 435; next 321 `436` 436 436):
- Ep 320's cell is 358 and 435. 435 − 358 = 77 ≤ 100, so 359-434 are claimed as skips: all "previously adapted in ep 251-316" except 377, "not adapted in later ep".
- Chapter 358 counts as finished by eps 250, 251, 256 and 320. Chapter 435 counts as finished by 316 and 320.
- Ep 320: continue 436. The kind is `default` by value, but it is stored because the note is not empty (`:417`). Stored 436 `walk` with the same note.
- Ep 316: END 435 is open because ep 320 starts on 435 (`:230`). Continue 435, `open`.

**Trace 3, non-adjacent shared** (delicious-in-dungeon 7 `14-16` 14 16; 14 `15, 31-33` 31 33; 15 `33-34` 33 34):
- Chapter 15 is whole for ep 7 and ep 14 (`byChapter 15` = [7, 14]).
- Ep 7: continue 17, `default`, no note.
- Ep 14: cell 15, 31, 32, 33. 16-30 are skips "previously adapted in ep 7-13". END 33 is open because ep 15 starts on 33. Continue 33, `open`, note "Skips ch 16-30, previously adapted in ep 7-13 · Ch 33 partially adapted" (stored the same).

**The app.** The episode's displayed chapters are built from START and END, not from the sentence: `anchor.start_chapter != null && anchor.start_chapter !== anchor.chapter ? \`${anchor.start_chapter}-${anchor.chapter}\` : String(anchor.chapter)` (`src/data/catalog/assemble.ts:120-123`). `mapping.ts` reads that string (`lastChapterNumber`, `mapping.ts:15`). `mapping.ts` has no reference to `chapters_adapted`.

## Not established
- "Only filler between" for any pair: episode types are not in the dump. 21 adjacent one-chapter lists 2 to 9 episodes apart are unsettled on that clause, and "adjacent" here ignores episode types throughout.
- Which chart row was "previous kept" for the 4 afg lists whose START does not follow the stored previous END. It would need the AFG page or the `episodes` types.
- Whether the Saint Seiya sentences were left in the +1 space by the batch 20 wave 2 re-migration, or written so later. The record names chapter, start and continue but not the sentence (`WAVE2-RECOVERY.md:69`). The row notes say "prose re-spaced −1 with the values"; the data shows +1.
- Why each manual START or END was chosen beyond what its note says. The verdict files were not read.
- The traces ran with no annotations. That they agree with the stored continues suggests none applies, but this is not verified.
- Whether `src/data/catalog/supabaseSource.ts` shows the sentence anywhere (it names `chapters_adapted`; not read).
- The 46 "another chapter shared with a second row" lists were not each split by which clause or distance the second pair fails.
- Inferred, not checked: the greedy `56.5` reading as the cause for chained-soldier 16.

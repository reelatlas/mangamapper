# Chart overlaps against the researched record (calibration, 2026-12-15)

Read-only measure on the dumps in `scratchpad/plain/` and the readings in `scratchpad/second/all/`. Scripts: `match.py`, `measure.py`, `analyze.py`, `examples.py` in this folder; full tables in `tables.md`, every instance in `instances.json`.

An instance is one shared (or stray) chapter of one chart pair where at least one of the two catalog rows is `manual` or `wiki` with a sentence. S2 and S3 count each shared chapter, so S2 46 = 23 pairs.

## Table 2: what happened, by shape

All instances:

| outcome | S1 | S2 | S3 | S4a | S4b | S5 |
|---|---|---|---|---|---|---|
| instances | 238 | 46 | 19 | 59 | 46 | 6 |
| series | 28 | 10 | 3 | 13 | 9 | 4 |
| split across both | 99 (42%) | 16 (35%) | 6 (32%) | 7 (12%) | 0 (0%) | 1 (17%) |
| earlier whole, later scrap or re-shown | 5 (2%) | 4 (9%) | 1 (5%) | 2 (3%) | 0 (0%) | 0 (0%) |
| later whole, earlier scrap | 6 (3%) | 1 (2%) | 1 (5%) | 0 (0%) | 0 (0%) | 0 (0%) |
| later lacks it (chart noise) | 10 (4%) | 1 (2%) | 1 (5%) | 1 (2%) | 0 (0%) | 0 (0%) |
| other: whole in both | 30 (13%) | 7 (15%) | 0 (0%) | 19 (32%) | 0 (0%) | 0 (0%) |
| other: earlier lacks it, later whole | 3 (1%) | 0 (0%) | 1 (5%) | 0 (0%) | 38 (83%) | 0 (0%) |
| other: a moved scene | 5 (2%) | 3 (7%) | 4 (21%) | 19 (32%) | 5 (11%) | 0 (0%) |
| other: one side not researched | 63 (26%) | 10 (22%) | 0 (0%) | 6 (10%) | 0 (0%) | 5 (83%) |
| other: rest | 17 (7%) | 4 (9%) | 5 (26%) | 5 (8%) | 3 (7%) | 0 (0%) |
| (both sides researched) | 175 | 36 | 19 | 53 | 46 | 1 |

Only instances where a researched side carries pages or a part, scrap, moved, re-shown or shortened word (cannot be the chart copied; this filter removes "whole in both" and "chart noise" by construction):

| outcome | S1 | S2 | S3 | S4a | S4b | S5 |
|---|---|---|---|---|---|---|
| instances | 168 | 29 | 16 | 34 | 8 | 6 |
| series | 19 | 7 | 3 | 12 | 3 | 4 |
| split across both | 99 (59%) | 16 (55%) | 6 (38%) | 7 (21%) | 0 (0%) | 1 (17%) |
| earlier whole, later scrap or re-shown | 5 (3%) | 4 (14%) | 1 (6%) | 2 (6%) | 0 (0%) | 0 (0%) |
| later whole, earlier scrap | 6 (4%) | 1 (3%) | 1 (6%) | 0 (0%) | 0 (0%) | 0 (0%) |
| later lacks it (chart noise) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| other: whole in both | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| other: earlier lacks it, later whole | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| other: a moved scene | 5 (3%) | 3 (10%) | 4 (25%) | 19 (56%) | 5 (62%) | 0 (0%) |
| other: one side not researched | 42 (25%) | 3 (10%) | 0 (0%) | 6 (18%) | 0 (0%) | 5 (83%) |
| other: rest | 11 (7%) | 2 (7%) | 4 (25%) | 0 (0%) | 3 (38%) | 0 (0%) |
| (both sides researched) | 126 | 26 | 16 | 28 | 8 | 1 |

Only instances where both episodes are researched rows:

| outcome | S1 | S2 | S3 | S4a | S4b | S5 |
|---|---|---|---|---|---|---|
| instances | 164 | 34 | 16 | 51 | 0 | 1 |
| series | 20 | 6 | 2 | 10 | 0 | 1 |
| split across both | 99 (60%) | 16 (47%) | 6 (38%) | 7 (14%) | - | 1 (100%) |
| earlier whole, later scrap or re-shown | 5 (3%) | 4 (12%) | 1 (6%) | 2 (4%) | - | 0 (0%) |
| later whole, earlier scrap | 6 (4%) | 1 (3%) | 1 (6%) | 0 (0%) | - | 0 (0%) |
| later lacks it (chart noise) | 7 (4%) | 1 (3%) | 0 (0%) | 1 (2%) | - | 0 (0%) |
| other: whole in both | 30 (18%) | 7 (21%) | 0 (0%) | 19 (37%) | - | 0 (0%) |
| other: earlier lacks it, later whole | 3 (2%) | 0 (0%) | 1 (6%) | 0 (0%) | - | 0 (0%) |
| other: a moved scene | 5 (3%) | 3 (9%) | 3 (19%) | 19 (37%) | - | 0 (0%) |
| other: one side not researched | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | - | 0 (0%) |
| other: rest | 9 (5%) | 2 (6%) | 4 (25%) | 3 (6%) | - | 0 (0%) |
| (both sides researched) | 164 | 34 | 16 | 51 | 0 | 1 |

The largest series of each shape left out (all instances, then qualified only):

| outcome | S1 | S2 | S3 | S4a | S4b | S5 |
|---|---|---|---|---|---|---|
| left out | naruto-shippuden (57) | naruto-shippuden (16) | naruto-shippuden (12) | inuyasha (14) | inuyasha (28) | dragon-ball-z (2) |
| instances left | 181 | 30 | 7 | 45 | 18 | 4 |
| split across both | 82 (45%) | 12 (40%) | 0 (0%) | 7 (16%) | 0 (0%) | 1 (25%) |
| earlier whole, later scrap or re-shown | 1 (1%) | 2 (7%) | 0 (0%) | 2 (4%) | 0 (0%) | 0 (0%) |
| later whole, earlier scrap | 3 (2%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| later lacks it (chart noise) | 9 (5%) | 1 (3%) | 1 (14%) | 1 (2%) | 0 (0%) | 0 (0%) |
| other: whole in both | 16 (9%) | 1 (3%) | 0 (0%) | 9 (20%) | 0 (0%) | 0 (0%) |
| other: earlier lacks it, later whole | 3 (2%) | 0 (0%) | 0 (0%) | 0 (0%) | 10 (56%) | 0 (0%) |
| other: a moved scene | 4 (2%) | 2 (7%) | 1 (14%) | 18 (40%) | 5 (28%) | 0 (0%) |
| other: one side not researched | 49 (27%) | 8 (27%) | 0 (0%) | 6 (13%) | 0 (0%) | 3 (75%) |
| other: rest | 14 (8%) | 4 (13%) | 5 (71%) | 2 (4%) | 3 (17%) | 0 (0%) |

| outcome | S1 | S2 | S3 | S4a | S4b | S5 |
|---|---|---|---|---|---|---|
| left out | my-hero-academia | naruto-shippuden | naruto-shippuden | naruto-shippuden | my-hero-academia | dragon-ball-z |
| instances left | 133 | 21 | 5 | 26 | 4 | 4 |
| split across both | 75 (56%) | 12 (57%) | 0 (0%) | 7 (27%) | 0 (0%) | 1 (25%) |
| earlier whole, later scrap or re-shown | 5 (4%) | 2 (10%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| later whole, earlier scrap | 6 (5%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| later lacks it (chart noise) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| other: whole in both | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| other: earlier lacks it, later whole | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) | 0 (0%) |
| other: a moved scene | 3 (2%) | 2 (10%) | 1 (20%) | 14 (54%) | 3 (75%) | 0 (0%) |
| other: one side not researched | 34 (26%) | 3 (14%) | 0 (0%) | 5 (19%) | 0 (0%) | 3 (75%) |
| other: rest | 10 (8%) | 2 (10%) | 4 (80%) | 0 (0%) | 1 (25%) | 0 (0%) |

Categories: "split" = a part on one side and a part, scrap or whole on the other. "Chart noise" = the later researched row does not list the chapter. For S4b the earlier side is the latest earlier catalog episode whose record lists the chapter; "earlier lacks it" there means no earlier episode lists it at all.

## Table 1: the (earlier, later) class pairs, most common first

Top pairs per shape; every pair is in `tables.md`. "not researched" = an `afg` row; "empty sentence" = a `manual` row with no `chapters_adapted`; "unsettled" = the reading is `needs_research`.

| shape | n | pairs (earlier / later: count) |
|---|---|---|
| S1 | 238 | part / part: 55; whole / whole: 30; part / scrap: 28; scrap / part: 15; not researched / scrap: 14; not researched / part: 11; part / not researched: 10; not researched / whole: 9; 30 other pairs: 66 |
| S2 lower | 23 | not researched / whole: 3; part / part: 3; whole / whole: 3; whole / scrap: 2; part / scrap: 2; whole / re-shown: 2; 7 other pairs: 8 |
| S2 higher | 23 | part / part: 5; not researched / whole: 4; whole / whole: 4; scrap / part: 4; not researched / re-shown: 1; scrap / whole: 1; 4 other pairs: 4 |
| S3 lower | 6 | empty sentence / moved: 1; scrap / whole: 1; whole / scrap: 1; moved / part: 1; part / part: 1; scrap / unsettled: 1 |
| S3 higher | 6 | part / part: 3; empty sentence / whole: 1; moved / moved: 1; part / unsettled: 1 |
| S4a | 59 | whole / whole: 19; part / moved: 9; unsettled / moved: 4; not researched / re-shown: 3; unsettled / whole: 3; part / scrap: 3; moved / moved: 2; whole / moved: 2; 12 other pairs: 14 |
| S4b | 46 | nowhere earlier / whole: 38; nowhere earlier / moved: 5; nowhere earlier / part: 3 |
| S5 | 6 | no catalog row / scrap: 1; not researched / scrap: 1; scrap / no catalog row: 1; part / part: 1; scrap / not researched: 1; part / not researched: 1 |

## Table 3: real examples

Chosen by script (`examples.py`): the three commonest outcomes first (4, 3, 2), then one of each rarer outcome, spread across series. Sentences cut at 150 characters; `instances.json` has them whole.

**S1 examples** (12, 12 series; outcomes by frequency: split across both 99, other: one side not researched 63, other: whole in both 30, other: rest 17, later lacks it (chart noise) 10, later whole, earlier scrap 6, other: a moved scene 5, earlier whole, later scrap or re-shown 5, other: earlier lacks it, later whole 3)

| series | shape | ch | earlier ep: chart / researched | later ep: chart / researched | classes | outcome |
|---|---|---|---|---|---|---|
| attack-on-titan | S1 | 97 | ep 62: `94,95,96,97` / manual: 94 (flashback part: Reiner's childhood, Warrior-candidate years), 95 (flashback part: selection, parade, father, journey to the Wall, Marcel's death),... | ep 63: `97,95,98` / manual: 97 (leftover sliver: Falco's letter-errand frame for Kruger), 95 (fragment: Warrior HQ discussion beats, likely relocated from ch 95's meeting), 98 | part  / scrap few_pages | split across both |
| boruto-naruto-next-generations | S1 | 63 | ep 290: `61,62,63` / manual: 61-63 (63 partial) | ep 291: `63,64,65` / manual: 63-65 (65 partial) | part  / part  | split across both |
| hajime-no-ippo-the-fighting | S1 | 357 | ep 89: `355,356,357` / manual: 355, 356 (p.2-18), 357 (p.1-17) | ep 90: `357,358,359,360,361` / manual: 357 (p.18-19), 358, 359 (p.1-13, 15-19), 360 (p.1-16), 361 (p.1-15) | part 17pp / scrap 2pp | split across both |
| jujutsu-kaisen | S1 | 106 | ep 37: `100,101,102,103,104,105,106` / manual: 100 (p.17-21), 101 (p.9-19), 102 (p.2-4), 103-105, 106 (p.1-7) | ep 38: `102,106,107,111,108,109` / manual: 102 (p.5-21), 106 (p.8-19), 107, 111 (p.12-13), 108-109 | part 7pp / part 12pp | split across both |
| black-clover | S1 | 102 | ep 65: `101,102` / afg: 101-102 | ep 67: `102,103` / manual: 102 (p.9-18), 103 (p.1-14) | not researched afg / part 10pp | other: one side not researched |
| blue-exorcist | S1 | 17 | ep 26: `14,16,17` / manual: 16, 14 (p.21-24), 15 (p.10), 17 (p.1-2, 6-23, 33-37, 39-40) | ep 27: `17,18,19` / afg: 17-19 | part 27pp / not researched afg | other: one side not researched |
| dragon-ball-z | S1 | 323 | ep 100: `323` / manual: 323 (p.1-11, altered form) | ep 101: `323,324` / afg: 323-324 | part 11pp / not researched afg | other: one side not researched |
| beelzebub | S1 | 110 | ep 48: `106,107,108,109,110` / manual: 106-110 | ep 50: `110,111,112,113` / manual: 110-113 | whole bare / whole bare | other: whole in both |
| inuyasha | S1 | 439 | ep 172: `409,438,439,416,418,419,420,403,401,399,425,426,427,428,429,430,431` / manual: 409, 438-439, 416, 418-420, 403, 401, 399, 425-431 (non-linear) | ep 173: `439,440,441,442,443,444,445,446,447,448` / manual: 439-448 | whole  / whole  | other: whole in both |
| kimi-ni-todoke-from-me-to-you | S1 | 46 | ep 38: `42,43,46` / manual: 42 (tail), 43, 46 — 44-45 skipped | ep 39: `46,47,48,49,52,53` / manual: 46 (reprise), 47-49, 52, 53 — 50-51 skipped | whole  / unsettled needs_research | other: rest |
| haikyu | S1 | 215 | ep 63: `212,213,214,215` / -: (none) | ep 64: `215,216,217` / manual: 210-212 | no catalog row  / not listed bare | later lacks it (chart noise) |
| naruto-shippuden | S1 | 351 | ep 117: `349,350,351` / manual: 349 (Karin's warning about Jūgo on the road — the willing prisoner, the enzyme the cursed seals were made from — and the first rampaging cursed-seal p... | ep 118: `351,352` / manual: 351-352 | scrap few_pages / whole  | later whole, earlier scrap |

**S2 examples** (12, 8 series; outcomes by frequency: split across both 16, other: one side not researched 10, other: whole in both 7, earlier whole, later scrap or re-shown 4, other: rest 4, other: a moved scene 3, later whole, earlier scrap 1, later lacks it (chart noise) 1)

| series | shape | ch | earlier ep: chart / researched | later ep: chart / researched | classes | outcome |
|---|---|---|---|---|---|---|
| attack-on-titan | S2 | 94 | ep 61: `93,94,95` / manual: 93, 94 (present-day part: Liberio arrival, family reunions, Braun dinner), 95 (present-day part: internment-zone walk, Zeke's HQ briefing on the festi... | ep 62: `94,95,96,97` / manual: 94 (flashback part: Reiner's childhood, Warrior-candidate years), 95 (flashback part: selection, parade, father, journey to the Wall, Marcel's death),... | part  / part  | split across both |
| fire-force | S2 | 213 | ep 59: `211,212,213,214` / manual: 211-212, 213-215 (Titanic Infernal thread; the Shō/Arrow vs Faerie pages of 213-215 are deferred to ep 60) | ep 60: `213,214,215,216` / manual: 213-215 (Shō/Arrow vs Faerie thread — re-tread of chapters already partially shown in ep 59), 216 | part  / part  | split across both |
| jujutsu-kaisen | S2 | 100 | ep 36: `98,99,100,101` / manual: 98-99, 100 (p.2-17), 101 (p.1-13) | ep 37: `100,101,102,103,104,105,106` / manual: 100 (p.17-21), 101 (p.9-19), 102 (p.2-4), 103-105, 106 (p.1-7) | part 16pp / scrap 5pp | split across both |
| my-hero-academia | S2 | 66 | ep 35: `61,63,64,66,67` / manual: 61 (p.13-15), 63 (p.6-19), 64 (p.1-15), 66 (p.3-10), 67 (p.2-5) | ep 36: `64,66,67` / manual: 64 (p.16-17), 66 (p.10-19), 67 (p.5-17) | part 8pp / part 10pp | split across both |
| beelzebub | S2 | 97 | ep 45: `95,96,97,98` / afg: 95-98 | ep 46: `97,98,99,100,101,115` / manual: 97-101 | not researched afg / whole bare | other: one side not researched |
| inuyasha | S2 | 488 | ep 179: `482,483,484,485,486,487,488,489` / afg: 482-489 | ep 180: `488,489,490,491,492,493` / manual: 488-493 | not researched afg / whole bare | other: one side not researched |
| naruto-shippuden | S2 | 454 | ep 198: `453,454,455` / afg: 453-455 | ep 199: `454,455,456,457` / manual: 454, 455, 456, 457 | not researched afg / whole bare | other: one side not researched |
| attack-on-titan | S2 | 118 | ep 76: `115,116,117,118` / manual: 115 (paths flashback), 117-118 | ep 77: `117,118,119` / manual: 117 (tail sliver), 118, 119 (part) | whole  / whole  | other: whole in both |
| naruto-shippuden | S2 | 489 | ep 221: `487,489,490` / manual: 487 (leftover tail: Kabuto's corpse trail and Anko's squad tracking him), 489-490 (Gerotora and the Eight Trigrams seal contract; Kabuto's Edo Tensei ... | ep 222: `489,490,491` / manual: 489, 490, 491 | whole  / whole  | other: whole in both |
| my-hero-academia | S2 | 425 | ep 168: `424,425,426` / manual: 424-425, 426 (p.1-13, 15) | ep 169: `425,426,427,428,429` / manual: 425 (p.13-14), 426 (p.13-14), 427-428, 429 (p.3, 5-14) | whole  / re-shown  | earlier whole, later scrap or re-shown |
| record-of-ragnarok | S2 | 54 | ep 28: `54,55` / manual: 55 (pp.1-18) | ep 29: `54,55,56` / manual: 54 (pp.17-24, recap — re-shown from ep 27), 55 (pp.19-34), 56 | not listed  / re-shown  | other: rest |
| my-hero-academia | S2 | 269 | ep 117: `267,268,269,270` / manual: 267 (p.1-18, 20), 268, 269 (p.1-14, 17), 270 (p.1-18) | ep 118: `267,269,270,271,272,273` / manual: 267 (p.19), 269 (p.15-16), 270 (p.2, 19), 271-272, 273 (p.1-11) | part 15pp / moved  | other: a moved scene |

**S4 examples** (12, 11 series; outcomes by frequency: other: earlier lacks it, later whole 38, other: a moved scene 24, other: whole in both 19, other: rest 8, split across both 7, other: one side not researched 6, earlier whole, later scrap or re-shown 2, later lacks it (chart noise) 1)

| series | shape | ch | earlier ep: chart / researched | later ep: chart / researched | classes | outcome |
|---|---|---|---|---|---|---|
| inuyasha | S4b | 365 | ep None: `-` / -: (none) | ep 169: `375,376,377,380,381,382,400,403,371,372,374,404,365,366,405,406,407` / manual: 375-377, 380-382, 400, 403, 371-372, 374, 404, 365-366, 405-407 | nowhere earlier  / whole  | other: earlier lacks it, later whole |
| jujutsu-kaisen | S4b | 64 | ep None: `-` / -: (none) | ep 30: `64,79,80` / manual: 64, 79 (p.8-21), 80 (p.1-13) | nowhere earlier  / whole  | other: earlier lacks it, later whole |
| oshi-no-ko | S4b | 98 | ep None: `-` / -: (none) | ep 31: `104,105,106,97,98` / manual: 104, 105, 106 (p.1-4) + backfills 97 (p.15-18), 98 | nowhere earlier  / whole  | other: earlier lacks it, later whole |
| record-of-ragnarok | S4b | 31 | ep None: `-` / -: (none) | ep 18: `31,34` / manual: 31, 34 (pp.1-27) | nowhere earlier  / whole  | other: earlier lacks it, later whole |
| attack-on-titan | S4a | 95 | ep 62: `94,95,96,97` / manual: 94 (flashback part: Reiner's childhood, Warrior-candidate years), 95 (flashback part: selection, parade, father, journey to the Wall, Marcel's death),... | ep 63: `97,95,98` / manual: 97 (leftover sliver: Falco's letter-errand frame for Kruger), 95 (fragment: Warrior HQ discussion beats, likely relocated from ch 95's meeting), 98 | part  / moved  | other: a moved scene |
| hajime-no-ippo-the-fighting | S4a | 418 | ep 102: `416,417,418,419,420` / manual: 416-420 (page-split) | ep 103: `418,419,425,426,427,428,429,430,503,504` / manual: 418 (p.7-8), 419 (p.11-14), 425 (p.5-11), 426 (p.3, 10-19), 427-430, 503 (p.16-19), 504 (p.2-16) | unsettled needs_research / moved  | other: a moved scene |
| my-hero-academia | S4b | 34.5 | ep None: `-` / -: (none) | ep 34: `34.5,60,61,67` / manual: 34.5, 60, 61 (p.1-12), 67 (p.1-2) | nowhere earlier  / moved  | other: a moved scene |
| the-seven-deadly-sins | S4a | 104 | ep 29: `102,103,104,105,106,107,109` / manual: 102-107, 109 | ep 30: `104,105,108,109,110,111,112` / manual: 104-105, 108-112 | whole bare / whole bare | other: whole in both |
| inuyasha | S4a | 380 | ep 169: `375,376,377,380,381,382,400,403,371,372,374,404,365,366,405,406,407` / manual: 375-377, 380-382, 400, 403, 371-372, 374, 404, 365-366, 405-407 | ep 170: `409,411,380,512,505,506,383,384,385,410` / manual: 409, 411, 380, 512, 505-506, 383-385, 410 | whole  / whole  | other: whole in both |
| naruto-shippuden | S4b | 343 | ep None: `-` / -: (none) | ep 90: `343,346,347` / manual: 343 (Konoha thread only: Team 7 at Ramen Ichiraku, Naruto's cast arm, Sai then Kakashi trying to feed him - 343's Sasuke thread opens ep 113), 346 (Ko... | nowhere earlier  / part  | other: rest |
| welcome-to-demon-school-iruma-kun | S4a | 76 | ep 38: `75,76,77,78` / manual: 75, 76 (p.1-11), 77 (p.1-10, 20), 78 | ep 39: `76,77,79,80,81,82` / manual: 76 (p.12-20), 77 (p.11-19), 79-81, 82 (p.1-2) | part 11pp / part 9pp | split across both |
| blue-exorcist | S4a | 14 | ep 16: `14` / afg: 14 | ep 26: `14,16,17` / manual: 16, 14 (p.21-24), 15 (p.10), 17 (p.1-2, 6-23, 33-37, 39-40) | not researched afg / re-shown  | other: one side not researched |

## Table 4: where the instances come from

| series | S1 | S2 | S3 | S4a | S4b | S5 | total | qualified |
|---|---|---|---|---|---|---|---|---|
| naruto-shippuden | 57 | 16 | 12 | 8 | 3 | 1 | 97 | 64 |
| my-hero-academia | 35 | 8 |  | 8 | 4 |  | 55 | 55 |
| inuyasha | 3 | 2 |  | 14 | 28 |  | 47 | 1 |
| the-seven-deadly-sins | 11 | 2 |  | 12 | 6 |  | 31 | 1 |
| world-trigger | 16 | 2 |  | 2 |  |  | 20 | 19 |
| attack-on-titan | 11 | 4 | 3 | 2 |  |  | 20 | 13 |
| record-of-ragnarok | 14 | 4 |  |  | 1 |  | 19 | 17 |
| oshi-no-ko | 7 |  | 4 | 4 | 1 |  | 16 | 15 |
| hajime-no-ippo-the-fighting | 12 |  |  | 2 |  |  | 14 | 14 |
| rurouni-kenshin | 12 |  |  |  |  |  | 12 | 6 |
| welcome-to-demon-school-iruma-kun | 9 |  |  | 2 | 1 |  | 12 | 12 |
| jujutsu-kaisen | 4 | 4 |  | 1 | 1 |  | 10 | 8 |
| one-piece | 8 |  |  |  |  | 2 | 10 | 10 |
| haikyu | 9 |  |  | 1 |  |  | 10 | 0 |
| 17 more series | 30 | 4 |  | 3 | 1 | 3 | 41 | 26 |

## How pages were matched (the fallback; the repo's mapping is in the database)

- The repo keeps the chart slug in the database, not in code: `syncAnchors(runId, seriesId, afgSlug, page)` is handed the pair and stores it by `registerIds(seriesId, { afg: afgSlug })` (`scripts/ingest/lib/anchors.ts:369-373`, `:556`). The only slug pairs in code are two rulings (`scripts/ingest/lib/rulings/afg-registrations.ts:18,27`). No dump holds the registrations, so I used the brief's fallback.
- Episode offsets are translated by `translateEpisodeNumber(seriesId, a.episode, 'afg')` (`anchors.ts:469-473`), from the shifts in `rulings/numbering-shifts.ts` (15 entries). The 90% test stands in for this: an offset series fails it.
- 266 pages: 162 have no episodes, 104 do. 84 had a slug candidate (equal, prefix either way, the series' `afl_slug`, or a ruled pair); 78 passed: 67 equal, 8 prefix, 3 `afl_slug`. 6 failed: `bleach` and `tokyo-ghoul` (the series hold 0 `afg` rows, so nothing to test), three pages that match only a series with the id `k`, and `dr-stone` (39%; an N11 numbering shift, `numbering-shifts.ts:3`).
- 20 pages had no slug candidate (Japanese romanized slugs). I added a content-only route outside the brief's rule: the same 90% test against every unmatched series with 5 or more `afg` rows. 12 passed, each at 100% and each plainly the same title (`yakusoku-no-neverland` to `the-promised-neverland`, `jigokuraku` to `hells-paradise`; list in `match.out` and the run log). 8 stayed unmatched (`blue-period`, `ranma-½`, `bocchi-the-rock`, `witch-craft-works`, `wotaku-ni-koi-wa-muzukashii`, `boku-dake-ga-inai-machi`, `yamada-kun-to-lv999-no-koi-wo-suru`, `watashi-no-yuri-wa-oshigoto-desu`).
- 90 series matched, every one at 100% agreement.

## Staleness and copying

- In the 90 series, 4,384 chart rows sit at an `afg` row; 0 differ from the stored sentence. 250 chart rows with chapters have no catalog row (fillers dropped by A1, or rows not stored), 50 sit at `afg-continua` rows, 1 at a `mu` row.
- Chart rows at a researched row: 365 have a structured reading; of the 227 with a plain-number sentence, 195 (86%) equal the chart's list exactly and 32 differ; 120 are neither (an empty sentence, or a worded sentence with no reading, such as `re-zero`'s volume-chapter form).

## What the shapes left out

- The chart's own order was kept for reading; shapes were found on the sorted list. The row's run is its longest run of consecutive chapters (the later one on a tie); a stray is a chapter outside it below the previous row's highest.
- Pairs that fit no shape, with a researched side: 32 where the later run overlaps the previous row but not at its head, 37 where the later run starts below the previous highest with nothing shared (two strands interleaved, `the-seven-deadly-sins` 37 to 38: `130,131,138,139` then `132,133,140`), 39 where the whole later row sits below the previous highest (a forward stray in the previous row, or `inuyasha`'s non-linear rows). 108 in all; not classified.
- 69 instances were dropped because their only researched side is a `manual` row with no sentence (247 such rows in the catalog).
- The whole population in the 90 series, researched or not: S1 1,737, S2 178 (chapter instances), S3 34, S4a 172, S4b 106, S5 73. The measured sets are 14% (S1), 26%, 56%, 34%, 43% and 8% of those.

## What could bias the result

- **Copying.** 86% of plain researched sentences equal the chart's list. "Whole in both", "earlier lacks it, later whole" (S4b) and "chart noise" rest on bare numbers, which may be the chart copied rather than found. The qualified tables avoid this, but by construction they cannot contain those three outcomes, so they overstate "split".
- **Concentration.** Two series carry a large part: `naruto-shippuden` 118 of 414 instances, `my-hero-academia` 56; `inuyasha` 28 of the 46 S4b and 28 of its 38 "earlier lacks it, later whole"; S4a's 19 "whole in both" are all `inuyasha` (10) and `the-seven-deadly-sins` (9), both from plain lists. Most qualified instances come from series read with page ranges (`my-hero-academia` 55 of 56, `naruto-shippuden`, `world-trigger`, `hajime-no-ippo`, `jujutsu-kaisen`, `oshi-no-ko`).
- **Selection.** Researched episodes are not a random sample of chart rows. I did not read why each was researched (unverified whether overlaps drew research).
- **Classing choices.** `shortened` counts as whole. Pages sum across a chapter's rows, and 5 or fewer is a scrap. A row marked `reshown` counts as re-shown only when no other row of that chapter is new. A described parenthesis is whole, as the reading brief rules. "Chart noise" in a plain sentence can also be a numbering difference (`haikyu` ep 64: chart `215,216,217`, stored `210-212`).
- **S4b's earlier side** comes from the catalog, not the chart, so it inherits the catalog's own gaps.

## What I could not establish

- The repo's real slug-to-series registrations (database only), so the 14 unmatched pages and their series are not measured.
- Which 603 lists are the chart-only ones the answer is for; I did not identify them or compare their mix of shapes with the measured set.
- Whether a bare researched number was found or copied; only the 86% equality rate bounds it.

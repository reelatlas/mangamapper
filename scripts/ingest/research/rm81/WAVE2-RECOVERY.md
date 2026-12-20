# RM81 wave 2: recovery record

Wave 2 of my earlier rulings read again (`PROTOCOL.md` ▸ Waves, ▸ Held positions), sent 2026-12-20 on my go ("Yep,
proceed as you recommend"). Eight research agents (Opus, `research-agent`), each checked by `verdict-verifier` on
another model (Fable), in halves as the verdicts landed. Contexts: `context.ts <dir> 2` (the three series and the held
files) and `context.ts <dir> 1` (the held series' whole state). Nothing is written to the data before my rulings.

## Landed

| file | asks | keep | change | retire | not settled | repairs | flags |
|---|---|---|---|---|---|---|---|
| `fullmetal-alchemist-brotherhood.json` | 4 | 3 | 1 | 0 | 0 | 0 | 4 |
| `my-hero-academia-a.json` (eps 1-64) | 27 | 18 | 7 | 2 | 0 | 11 | 7 |
| `my-hero-academia-b.json` (eps 66-113) | 26 | 14 | 10 | 2 | 0 | 0 | 9 |
| `my-hero-academia-c.json` (eps 117-171, specials, chain) | 23 | 17 | 6 | 0 | 0 | 0 | 6 |
| `naruto-a.json` (eps 37-100) | 21 | 5 | 14 | 1 | 1 | 8 | 7 |
| `naruto-b.json` (eps 107-135, films, records) | 24 | 16 | 3 | 5 | 0 | 7 | 9 |
| `jujutsu-kaisen-held.json` | 5 | 0 | 5 | 0 | 0 | 2 | 7 |
| `hunter-x-hunter-2011-held.json` | 3 | 0 | 3 | 0 | 0 | 1 | 5 |
| `demon-slayer-kimetsu-no-yaiba-held.json` | 4 | 0 | 4 | 0 | 0 | 6 | 4 |
| `the-promised-neverland-held.json` | 1 | 0 | 1 | 0 | 0 | 0 | 3 |
| **total** | **138** | **73** | **54** | **10** | **1** | **35** | **61** |

`validate.py` reports 0 faults on every file.

## Checks

| file | report | result |
|---|---|---|
| fullmetal-alchemist-brotherhood | `verify/fullmetal-alchemist-brotherhood.md` | holds; ask 1's adoption question is mine (Irie's ANN interview: the author checked the first episodes' scripts), wording fixes |
| my-hero-academia-a | `verify/my-hero-academia-a.md` | holds but ep 61's START 117 is refuted (118, the ruling as stored); ep 37's list must close ch 67; ep 59's continue chosen, not silent; ep 35's END three readings |
| my-hero-academia-c | `verify/my-hero-academia-c.md` | holds; the Eri special is one package in five places; ep 160's abridged drop lands as an A45; 432 → 431 only as a chapter-space entry |
| jujutsu-kaisen-held | `verify/jujutsu-kaisen-held.md` | holds; ep 32's END 87 or 88 is mine (the checker leans 87: A8, and the list's order decides `sliverEnd`); ep 37's "the rest" lands character for character |
| naruto-b | `verify/naruto-b.md` | holds but ask 34 (ep 114 START 190) is refuted: the share of ch 189 starts on p.14, so START 189 stands; the new lists for eps 107, 114, 135 read as whole chapters to the walk until their words say part; ask 29's kept volume 25 is 24 |
| my-hero-academia-b | `verify/my-hero-academia-b.md` | holds, nothing refuted; ask 16's A45 on eps 109-112 must not land (A25's running-maximum reading needs their rearranged; which reading is mine); ask 5 names the wrong scene for ch 174 p.9; asks 18 and 35 each move a stored continue the verdict did not say; ep 82 END 174 → 172 is worth landing |
| the held three | `verify/held-three.md` | HxH's three hold (ep 82 on the scan itself); Demon Slayer's four and the eps 25/26 package hold with notes (one write of four or none; END 51 rests on A8, not A12; mine); TPN 16's START 72 holds, its END 106 is refuted as written (ch 112's beats are as close): could_not_settle, a watch |
| naruto-a | `verify/naruto-a.md` | no END refuted; three page claims are (eps 87 and 67 read one scan image and assumed 20 pages: both chapters are whole here; ep 94 START 166 missed p.14's last tier, so 165); ep 57's START 96 passes only in screen order (95 in chapter order, no rearranged); eps 92-93 need anchors for ep 94's note to be true; naruto-a and -b are curated together (eps 107, 108) |

## Traps this wave paid for

- **A shared tool's state folder is named in every brief.** No brief named `wcget.py`'s clock folder; agents made
  `rm81w2/wcget` themselves, and one first used another agent's folder and, moving, overwrote the log's lines of
  about 19:01 to 19:05 local (the waits between requests were kept; the lines are lost). Wave 3's briefs name it.
- **The MHA fandom wiki's `api.php` answered one agent 402** ("Please contact the site owner for access.") while two
  others read it the same day; the agent read the Internet Archive's copies, labeled (S57's one route). A note for its
  register record.
- **The aggregators are the wiki.** listfist and animefillerguide copy Narutopedia's fields (before its edit of
  2026-12-04), so they are one lineage with it, never the second; animestoryguide.com is a parked domain. listfist's
  robots file allows its pages (crawl delay 20), animestoryguide's allows all: their records can be written.
- **A list's order decides `sliverEnd`** (JJK 32): it reads the last segment, so the same facts give END 88 written
  in running order and 87 in chapter order. A rule question (`/add-rule`), not a row's.
- **Two lib readers disagree on a closing word** (JJK 37): `coverage.ts` CLOSING reads "the rest" as finishing a
  chapter, `sliver.ts` WORDY reads "rest of" as a substantive lead. A rule question.
- **`sliverStart` never sizes a lead equal to START** (`lead-is-start`), so the census missed MHA eps 60 and 62 and
  would miss ep 61 at START 117. A class finding.
- **Every new chapter list is read through `spanReadings` before it goes to Sean** (batch 26's protocol; naruto-b
  skipped it): a share named only by its scenes, "191 (Jirōbō's death …)", reads as the whole chapter; "opening:",
  "a part:" or a page range says part. Wave 3's briefs say to run it.
- **The ledger reads "the anchors that jump" two ways** (MHA ask 16): pairwise (A41, the census) and against the
  running maximum (A25, `lib/rearrangement.ts`, the writers). An annotation narrowed to the pairwise rows locks the
  others out of the only legal maker. A rule question.
- **A change's effect on the walk is read before it goes to Sean** (MHA asks 18, 35): a narrowed graft or a page
  mark on an END can store a new continue note the verdict never states.
- **`statedPages` drops single pages once a range is present** (`lib/sliver.ts`, HxH 82): "194 (p.1, 4-5, 8-9)"
  reads 4, not 5. Same answer here; a six-page list could move an END wrongly. A lib defect, queued.
- **A verdict never writes a continue the walk derives** (HxH 82, DS 26, 31, 32, 45 wrote "walk" values the healer
  reads as plain END + 1): the apply drops them (C2, C6).
- **A share is counted against the chapter's printed folios, never an assumed length** (Naruto eps 87, 67: one image
  read, "of 20" assumed; both chapters end a page earlier on a bonus page). Batch 26's protocol already says it;
  wave 3's briefs quote it.
- **The research briefs carried no budget** (kit W12); the verifiers' did. Wave 3's carry one.

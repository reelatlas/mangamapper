# Verification w6-scan-6: Ranking of Kings, eps 11 and 18

**Ep 11: holds with fixes.** The boundaries stand and END 68 is defensible. The finding's claim that no summary places 69 pp.2-10 is wrong, a source line is tied to a page its own `shows` contradicts, and the `could_not_reach` list carries entries an agent can read.

**Ep 18: holds with fixes.** START 111 and END 120 stand, subject to Sean's A10 fork. Several chapters are written whole on first-page reads. The 118 page labels are image numbers, not story pages. Some stale notes and `could_not_reach` entries contradict pages other parts of the same file already read.

## Fetch note

**Requests.**
- Robots files, each read first and alone:
  - osama-ranking.com returned 404.
  - lostinanime.com, inasianspaces.com and animenewsnetwork.com each name no Anthropic agent.
  - The fetch tool summarizes robots files, so I did not read them verbatim.
- Pages fetched:
  - osama-ranking.com: ep 11, 12 and 18.
  - Lost in Anime: eps 11, 17, 18, 19.
  - ANN: eps 11, 12, 18.
  - In Asian Spaces: eps 11 and 19.
  - I did not re-fetch In Asian Spaces ep 12 or In Asian Spaces' stills.
- Weeb Central only through `wcget.py`: no refusals, no exit 3 or 4.
- My slip: the first launch of my ep 11 fetch loop ran in the background as well as the second, so each ep 11 image was fetched twice (count 32 for 16 distinct images; cap 40). For ep 18 I printed each chapter's image list twice, which cost 12 page-list requests where 6 were needed (image count 19).

**Images read** (story page; image number where it differs).

| list | chapter | pages |
|---|---|---|
| 11 | 63 | p.1, 2, 8, 12, 13, 14 |
| 11 | 68 | p.13, 14 |
| 11 | 69 | p.1 (img 4), 2 (img 5), 8, 9, 10, 11, 12, 13 (imgs 11-16) |
| 18 | 111 | p.8, 9, 10, 11, 12, 13, 14 |
| 18 | 114 | p.6, 10, 13 |
| 18 | 115 | p.4 |
| 18 | 119 | p.1, 4, 8 |
| 18 | 120 | p.8, 9, 14 |
| 18 | 121 | p.1, 2 |

Total: 35 distinct images (16 for ep 11, 19 for ep 18). I deleted all of them, and `pages/` is empty.

## Ranking of Kings, ep 11

**Stored and proposed.** Stored sentence "~63-68" → verdict `sentence_after` "63 (part…) … 69 (p.11 …; Hilling's march, pp.1-2, one source only)", `repairs: []`, medium → verifier: END 68 holds under A47, but the finding's reasoning does not (points 1 and 2).

**1. MUST FIX: "69 pp.2-10 placed by no summary" is false.**
- Where it appears: `reading.remark`, the 69 row note, the 69 p.7 and p.8 `shows`, and `could_not_reach` #7.
- Lost in Anime ep 11 (fetched): "He arranges for Bojji to ride along with the king's guard… to get home more quickly." This is ep 11.
- In Asian Spaces ep 11 (fetched): its first event is "Bojji and Kage head home just as multiple coups rise".
- The pages match Lost in Anime:
  - 69 p.8: the captain beckons Bojji ("Please ride with me").
  - pp.9-10: the ride ("we'll get back way faster").
  - p.10, bottom panel: Desha's face cuts in.
  - p.11: Desha's order.
  - p.12: the ride continues, with Kage asking the captain about the convicts.
  - p.13: the roll-call, which is ANN ep 12.
- Three sources therefore give ep 11 the ride and Desha's order. Only the licensor opens ep 12 on "帰国の途につくボッジたち".
- Change: replace "ep 11's one proven page of it" with a statement that Lost in Anime and In Asian Spaces place the ride and Desha's order in ep 11 (pp.8-11, four pages), In Asian Spaces alone places the march (pp.1-2), and pp.3-7 (the camp, Despa's lesson) are unsized. State that the licensor is the only source placing the journey in ep 12.

**2. MUST FIX (Sean's ruling): END 68 versus 69 is a real fork, and `for_sean` is null.**
- A47 needs evidence that the tail is five pages or fewer.
- Proven: pp.8-11 at four pages (Lost in Anime plus In Asian Spaces). In Asian Spaces alone adds pp.1-2, which the existence clause keeps out of the END. In Asian Spaces' "Despa still taught Bojji secret techniques" may also reach into pp.2-7.
- END 68 holds if ep 11's share is pp.8-11 (4 pages). If In Asian Spaces' camp and ride scenes are counted, it is up to 11 pages, and the unproven-tail convention advances END to 69.
- Change:
  - Set `for_sean` on this list: "END 68 (A47, share 4 pages: 69 pp.8-11) or 69 (share unsized, In Asian Spaces' reading)".
  - Recommendation: keep END 68.
  - Rewrite the sentence as `69 (pp.8-11: the ride with the king's guard and Desha's order; pp.1-2: Hilling's march)` and move "one source only" to the row note.
- On the sentence naming 69 with END 68: that is consistent. A47 keeps the tail in `chapters_adapted` with a `partial` annotation, and the existence clause does the same for the single-source march.

**3. MUST FIX: internal contradiction on 67 p.8.**
- The Weeb Central 67 p.8 source `shows`: "no ep 11 or ep 12 source names it; not bound".
- The row note and the In Asian Spaces still source say p.8 is In Asian Spaces' ep 11 still ("Apeas guards the portal").
- The sentence writes 67 "part: the gate … under Apeas's guard".
- Change: correct the p.8 `shows` to say In Asian Spaces' still matches the page. I did not view 67 p.8 or 68 p.2. The p.8 text names "Apeas and two other guards", and the 68 p.2 `shows` has Apeas alone, so the match to p.8 is the better one.

**4. SHOULD FIX: 68 pp.3-13 rest on a line the verdict's own `shows` says does not place them.**
- The 68 p.10 source says ANN's line "does not place the scene in ep 11". The ANN source says the match is "mine". The finding says pp.2-13 are "matched to… ANN 11's".
- I confirmed the ANN line sits in the "what we know" list and does not name the episode that showed it.
- Only In Asian Spaces' still (the gate, Apeas) supports p.2.
- Change: mark 68 pp.3-13 as "inferred from one in-list line" in the row note, and soften the finding.

**5. SHOULD FIX: 63's share is larger than the row note says.**
- 63 p.1 prints CHAPTER 63 (Dorshe slaps Hilling). p.2 (folio 105) is the throne room with Daida.
- Daida is already alone in the black void at p.8 ("HELP ME"). p.12 (folio 115) and p.13 (folio 116) are in the dark. p.14 ("a space where I can see nothing") is the licensor's beat.
- Change: the note should say "pp.8-14 in the dark; the darkness begins between p.3 and p.8", not only "p.14". "part: Daida in the dark" is fine.

**6. NOTE: 68 p.14 is not wholly the march.** The first two panels show a curly-haired man smirking and a bald spearman crouching with a spear ("CLENCH"), which is the pair's scene continuing. The march is the lower two panels, under "VOLUME 5 FIN.". The "p.14, Hilling's march" row is slightly broad.

**7. Wording.**
- Clauses that belong in the notes, not the sentence: "one source only" (twice, at 68 p.14 and 69 pp.1-2).
- 64 and 65 are correctly written "from p.1 through p.N" because they were read at the ends only. The 63, 66 and 67 "part:" forms are fine.
- 66's "from Daida among Miranjo's victims" is an open-ended start, which is acceptable.

**8. Page numbers: sound.**
- 63 and 68 image N equals story page N (folios 105, 115, 116, 196 match).
- 69 p.1 is image 4, and p.8 is image 11. I verified "CHAPTER 69" on image 4, and p.2, p.8 and p.11 match the text quoted in the sources.

**9. `could_not_reach`: remove entries 4, 5 and 6** (Weeb Central 67, 66 and 63). Each says "agent-readable… so not a run-sheet entry", so they do not belong in the list. Entry 7 (the streamed episode, needs Sean's browser) is legitimate. Entries 1-3 are robots refusals, and #3 concerns ep 19 and is out of place here.

**10. Quotes: all that I fetched match the pages.**
- osama-ranking ep 11 and 12 (verbatim).
- ANN 11 (all three lines) and ANN 12 ("fallen royalty").
- Lost in Anime 11 (three lines).
- In Asian Spaces 11 (the Desha line, both captions).
- Source agreement:

| boundary | licensor | Lost in Anime | In Asian Spaces | ANN |
|---|---|---|---|---|
| Desha's order | silent | ep 11 | ep 11 | ep 11 |
| Hilling's march | ep 12 | silent | ep 11 | silent |
| Bojji's ride | ep 12 (opens it) | ep 11 | ep 11 ("head home") | silent |
| roll-call (69 p.13) | ep 12 synopsis (criminals brought in) | silent | silent | ep 12 |

## Ranking of Kings, ep 18

**Stored and proposed.** Stored START 106, END 117, sentence "~106-117" → verdict START 111 and END 120, `sentence_after` "111 (part…), 112-113, 114 (part…), 115 (part…), 116-118, 119 (part…), 120 (part…)", medium → verifier: the two endpoints stand, the sentence overclaims whole chapters, and several notes are stale.

**1. MUST FIX: bare numbers earned on first-page reads.**
- "112-113" and "116-118" are written `whole` on these notes: 112 and 113 "first page read; bracketed by…", 116 and 117 "first page read", 118 pages 6, 13 and 19.
- A chapter bracketed by two ep 18 pages, with no episode source covering the whole chapter, does not earn `whole`. Only paging through does.
- Change: write them as "from p.1" or as specific pages, or mark them `partially_adapted`. The protocol allows "from… through…" at most.
- Example: `112 (from p.1), 113 (from p.1), 116 (from p.1), 117 (from p.1), 118 (pp.1, 8 and 14 read)`.

**2. MUST FIX: 118 uses image numbers, not story pages.**
- The 118 row note says "pp.6, 13 and 19 (its first, a middle and its last story page)". The 118 sources' `shows` say "p.6", "p.13", "p.19".
- The file's own flags say these are image numbers and the story pages are 1, 8 and 14.
- Change: use story pp.1, 8 and 14 in the row and both `shows`, or label them "image 6, 13, 19". I did not fetch 118 and could not recheck the story-page mapping myself.
- Pages I read: 111, 114, 115, 119, 120 and 121 are 16 images each with image N equal to story page N. I saw CHAPTER 119 and CHAPTER 121 printed on image 1.

**3. MUST FIX (Sean's call): A10 on 111 is a closer fork than "at most six".**
- p.8 (image 8): Kage asks the mirror "HOW'D YOU KNOW HE'S IMMORTAL?".
- p.9: top two panels are Kage ("WHO… …ARE YOU?") and the mirror, still that exchange. Only the last panel row is Bebin walking to the cell.
- p.10: "AND WHAT DO YOU REALLY WANT?", the licensor's "真意を問いかける".
- pp.11-13: the cell talk, ending with "THE MIRROR'S NAME IS… …MIRANJO."
- p.14: "She's the person who means most to me."
- The share is pp.10-14 (five whole pages) plus a strip of p.9. It is not "at most pp.9-14 (six pages)", and the verdict never read p.9.
- Change:
  - Restate the share as "p.9's last row and pp.10-14".
  - Put the fork in `for_sean` (currently null): START 111 versus START 112 under A10.
  - Recommendation: hold 112 only if Sean counts whole pages; otherwise 111.
- NOTE: the claim "p.8 is ep 17's (Lost in Anime)" matches Lost in Anime ep 17 only loosely. That line is "why did Miranjo offer Kage advice to have Bojji save himself", not "how do I beat him". The START does not depend on it, because the licensor opens ep 18 on Bebin's visit (p.9 bottom or p.10).

**4. MUST FIX: stale notes contradicting pages already read.**
- Row 119 note: "pp.2-7 unread may hold Kage's swallowing, ep 19's first beat". Two `could_not_reach` entries (119 pp.2-7 and 120 pp.9-13) ask "whether the swallowing is here".
- I read 121 p.2: the swallowing is there ("CHOMP", "ULP"). The file's own flags say the same.
- 119 p.4 is the fight (Ouken's sword, "BOJJI!").
- 120 p.9 is Hilling's party (Domas and Hokuro: "PARDON US! WE'VE NO TIME TO LOSE!").
- Change: delete the "may hold swallowing" clause and the 119 and 120 entries.

**5. MUST FIX: `could_not_reach` entries for 114, 119 and 120.** Each says "an agent can read this with a fresh image budget", so a page an agent can read is not a run-sheet entry. Delete them, and the 114 entry too. Instead, read 114 pp.7-9 now to find the murder of Miranjo's mother, which is where ep 18's share of 114 stops.

**6. SHOULD FIX: END 117 to 120 evidence, and the `shows` that mislocate it.**
- The Lost in Anime line "Domas and Hokuro… are off to try and help" is at 120 p.9. The `shows` places it at "119 p.8 to 120 p.8", and calls 120 p.8 "the last ep 18 page read".
- 120 p.9 is also in Hilling's party, so the last ep 18 page read is at least p.9.
- The END repair `why` says "ep 18 closes… before the swallowing that opens ep 19". Neither Lost in Anime ep 19 nor In Asian Spaces ep 19 says the swallowing opens ep 19. Lost in Anime ep 19 describes its outcome (Ouken "slices his way out"), and Kage's "new side" in Lost in Anime ep 18 may well be the swallowing.
- 121 p.1 is Bebin's cell ("I FORBID IT!") and 121 p.2 is the swallowing. So ep 18's share of 121 is at most pp.1-2.
- A47 keeps END at 120 whichever way that reads, provided ep 19 starts on 121 or earlier. Lost in Anime places "Bebin on his way to help" (120 pp.12-14 and 121 p.1) in ep 19, so ep 19 may start at 120. That is the other reader's list and does not affect END 120.
- Change: rewrite the `why` to "END 120 by A8 (Hilling's party through 120 p.9, Lost in Anime ep 18); any ep 18 share of 121 is at most pp.1-2, held by A47". Drop "before the swallowing that opens ep 19".

**7. SHOULD FIX: 114 and 115 notes.**
- 114: the note says "p.14 (Bosse's revenge, the sack of bodies) is not ep 18's". The file's flags say 114 pp.9-13 are ep 19's. I saw the telling at p.6 (the gods, "Houman resistance") and the revenge at p.10 and p.13 (Bosse killing, the dead).
- So ep 18's share of 114 ends between p.6 and p.10, with pp.7-9 unread. The note should say that, not "p.14".
- 115: p.1 is "not ep 18's" and pp.8 and 14 are, but p.4 is the Kage and mirror scene ("I AM… …MIRANJO", "YOU CAUSED ALL THIS!"). That page is unplaced and not "the fight". "part: the fight, to Despa's arrival" has no proven lower bound, so the 115 start is unsized.

**8. NOTE: Lost in Anime's ep 18 order.** In Lost in Anime ep 18 the Ouken fight (with Domas and Hokuro's "off to help"), then Hilling's healing, then Despa's fall and Kage's new side. That matches the manga's order better than the flag says ("Hilling's party before Despa's arrival"). The pages put Hilling's party after Despa's fall. The "rearranged" note should say so, as a fact for the row's note, not a sentence.

**9. Wording.**
- The sentence says "(part: its opening, the Gyakuza turning on the Houma)" for 114, and "pp.2-7" is not stated. That is acceptable, since 114 was read at p.1 and I read pp.6, 10 and 13.
- No clause in the ep 18 sentence says what is not adapted, so none needs moving. The "Hilling before Despa" fact is correctly in `remark`.

**10. `could_not_reach` and flags.** Remove #3-5. #1 and #2 (MAL, animefillerguide) are robots refusals, not run-sheet entries. `for_sean` is null while the A10 fork and Hilling-order note sit only in file-level flags; add them to the list. The label and confidence (medium) are fine.

**11. Quotes fetched and matched.**
- osama-ranking ep 18 (verbatim).
- Lost in Anime ep 18: "most dear", the murder of Miranjo's mother, Domas and Hokuro, Despa's arrival, "despa-rate".
- Lost in Anime ep 19 (the swallowing line).
- Lost in Anime ep 17.
- ANN 18 ("The battle against Ouken…").
- In Asian Spaces ep 19 caption "Bosse finds Miranjo…".
- The ANN 18 `shows` ("carries the fight to Bojji's and Despa's injuries") is supported.

## Files

- Verdict: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/ranking-of-kings.json`
- My pages folder (empty): `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/ranking-of-kings/v11-18/pages/`

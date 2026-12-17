# Second read (verification) of batch 26, list 3: ranking-of-kings ep 23 and we-never-learn-bokuben ep 15

Both lists hold with fixes. Neither falls back.

- **Ranking of Kings ep 23: holds with fixes.** I confirmed the page facts, the chapter numbering and the label. `whole` for 150-154 and the "from" in the 149 wording go beyond what the pages show.
- **We Never Learn ep 15: holds with fixes.** I paged through all of chapter 54. Plain "54" may stand. The only fixes are stale text in the verdict.

## Fetch note, Ranking of Kings ep 23 (list `ranking-of-kings-23-verify`)

- **Weeb Central and its image hosts.** I went only through `wcget.py`.
  - The tool read both robots files itself, and every call exited 0.
  - I did not read those robots files separately.
  - Page lists came for 149, 150, 151, 152, 153, 154 and 155 (7 reader pages).
  - The tool paced every request at 11 s or more across all agents.
- **Other hosts.** Client name `mangamapper-research/1.0`, no Referer, robots file first and alone each time.

| host | robots answer | pages fetched |
|---|---|---|
| osama-ranking.com | 404 | story ep22, ep23 |
| lostinanime.com | 200, only `/wp-admin/` disallowed | the ep 23 review |
| animenewsnetwork.com | 200, no Anthropic agent | the review of episodes 22-23, as an extra source |
| tvguide.com | 200, no Anthropic agent | none, robots only |

**Quotes against their pages.** I grepped each in the fetched bytes.
- The osama-ranking ep 23 and ep 22 lines are on their pages.
- Both Lost in Anime lines are on their page.

**Images read (20 of 40; each deleted after reading)**

| ch | scan page | printed or identifying content |
|---|---|---|
| 149 | 1 | "CHAPTER 149"; "IN THAT CASE... SEE THAT YOU BRING ME PROPER COMPENSATION." |
| 149 | 10 | Daida to Hilling: "Mother, I could hear your voice... the whole time!" |
| 149 | 14 | "HOLD YOUR TONGUE!", Hilling and the infant Bojji |
| 149 | 17 | Miranjo prostrate, "Forgive me"; Daida: "She was the mastermind... the one who imprisoned me" |
| 149 | 19 | Daida slapping the prostrate Miranjo |
| 149 | 20 | the slapping goes on |
| 149 | 21 | "DAIDA! ENOUGH! / I'M GOING... ...TO MARRY THIS WOMAN. / MOTHER." |
| 149 | 22 | framed full-page picture, no words: a figure on the throne steps under a club, a head in the foreground |
| 150 | 1 | "CHAPTER 150"; "She has done wrong. But she's already suffered enough. I'll shoulder her burden." |
| 150 | 15 | framed picture: Daida and Miranjo hand in hand over the mirror memories |
| 151 | 1 | "CHAPTER 151"; "I ALREADY PLAN TO." |
| 152 | 1 | "CHAPTER 152"; Premier Sorii and Minister of Justice Sandeo: "I hear we have a new king!" |
| 152 | 15 | crowned Bojji running down a street away from the castle |
| 153 | 1 | "CHAPTER 153"; searchers: "He is Shadow clan... people often go their separate ways" |
| 153 | 15 | framed picture: a crawling headless armored body, "we should find his head if we follow his body" |
| 154 | 1 | "CHAPTER 154"; Kage's head by a hut: "I'm a whole new me... time to find a job" |
| 154 | 15 | framed picture: a man seated among snakes, thought bubbles of Kage's head |
| 155 | 1 | "CHAPTER 155"; "KING BOJJI IS STILL SO GLUM." |
| 155 | 15 | cast portrait, "THANK YOU! TILL WE MEET AGAIN!", "PART 1: THE END" |
| 155 | 16 | framed Desha: "WHAT DID DESHA SEE IN THE TREASURY OF THE GODS?" |

- **Pages folder.** None of my files remain in `work/ranking-of-kings/pages/`. The folder holds one file I did not write: another agent's `ch129_p01of16.png`. The brief's shared folder is not empty for that reason.
- **Mistake of mine.** I saved into the shared `pages/` folder under distinct names instead of making a subfolder.

## Fetch note, We Never Learn ep 15 (list `we-never-learn-15-verify`)

- **Weeb Central.** Through the tool only: one page list for ch 54 (22 images, exit 0), then 22 images, every one exit 0.
- **Other hosts.** Client name `mangamapper-research/1.0`, robots file first and alone, no Referer.

| host | robots answer | pages fetched |
|---|---|---|
| web.archive.org | 404, no rules | the fandom wiki's Episode 15, capture 2026-02-12 |
| en.wikipedia.org | 200, no Anthropic agent | the episode list, through the API |
| bokuben-anime.com | 404 | story/2nd/02 |

**Images read (22 of 40; all deleted)**

| scan page | folio | content |
|---|---|---|
| 1 | | title page: "Question 54: At Times, an Elder's Pride Is in Direct Opposition to [X]'s Circumstances" |
| 2 | | talking sweets, Kirisu: "Today's White Day"; Nariyuki cleaning her garbage-pile room |
| 3 | | Asumi's scooter, Nariyuki holding on, "Several hours... earlier..." |
| 4 | | High Stage: "A maid housekeeping service?"; Nariyuki asked to support Asumi |
| 5 | 51 | "End of flashback..."; first address on the list; apartment block |
| 6 | 52 | Kirisu at the door: "It says 'Kirisu' on the order sheet" |
| 7 | 53 | Kirisu offers a bribe note; Asumi: "I take pride in my work" |
| 8 | 54 | door slams, "Just give me 30 minutes"; Nariyuki hears the mess |
| 9 | 55 | "Thirty minutes later..." Kirisu: "You may clean now"; the room is spotless |
| 10 | | Uruka's mother in bed with a mask; Uruka: "I called a housekeeping service" |
| 11 | | Uruka opens the door to Nariyuki and Asumi in her swim top |
| 12 | | Uruka panics and does all the work |
| 13 | 59 | Uruka's meal; "Wait... why are we getting served?!"; "Next!!" |
| 14 | | Furuhashi house |
| 15 | 61 | Fumino: "the kitchen is a total disaster"; a bank note |
| 16 | | "That will be all"; Fumino's stomach; "I refuse to leave a client hungry" |
| 17 | 63 | Rizu: "Three orders of udon"; "This udon is delicious" |
| 18 | 64 | "What a total bust... we didn't do anything"; Asumi pulls Nariyuki's sleeve; Nariyuki's house and the twins |
| 19 | 65 | Asumi flips in, twins: "When're you gonna marry her?"; "Let me be useful!"; Asumi starts ear cleaning |
| 20 | 66 | "Your turn"; ear cleaning of Nariyuki, "Normally this service costs a lot" |
| 21 | 67 | "I'll do it for free any day"; "The next day..." the friends ask about the maid job |
| 22 | | end-of-chapter sketch, "Big Bro's ears are all clean!" |

The `pages/` folder of `work/we-never-learn-bokuben/` is empty (listed, 0 entries).

---

## Task 1: ranking-of-kings, list ep 23

Series: Ranking of Kings.

| ep | stored | verdict proposes | verifier |
|---|---|---|---|
| 23 | canon; sentence "~150-155"; START 150, END 155; note: divergence "150-155", "finale has an original epilogue expansion" (I37, A43) | `149 (part: from Daida's marriage announcement), 150-154, 155 (part: to the end of part one)`; repair START 150 to 149; medium; "fan scan only" flagged | holds with fixes (points 1-6) |

1. **MUST FIX: `whole` for 150-154, and the finding's wording, go past what was read.**
   - **Read by the author.** Only p.1 and the closing picture of 150 and 151. 152, 153 and 154 are "bracketed ... an inference from neighbors, not a reading".
   - **The wording.** The finding still says 150 and 151 "are inside the episode from first to last page", which reads as paged through.
   - **The rows.** The sentence is bare "150-154", so by the brief's default every chapter is `whole`. The scan rule in the brief and `SCAN-BRIEF.md` allows "whole" only for a chapter paged through. Both ends and spot checks "earn 'from … through …' wording at most".
   - **What I read at both ends.**
     - 152: p.1 is the premier and justice minister's return. Lost in Anime independently has them "showing up", so 152's opening is placed.
     - 153: p.1 is the search for the missing Kage. Lost in Anime ("Kage choosing to leave") and Anime News Network ("Kage takes off ... in the final moments") fit.
     - 154: p.1 is Kage's head building a hut ("time to find a job") and p.15 is a seated man among snakes. No episode source describes either; Lost in Anime and Anime News Network name only Kage's departure.
   - **What this means for the stored note.** The stored note says the finale holds an original epilogue expansion, so the anime may well have moved or cut the 153-154 gag.
   - **Change.**
     - Put to Sean as the same ruling as orange ep 13 (`w6-scan-1.md` point 3). Allow "whole" only if both ends read, an episode summary in the chapter's order and a bracket count.
     - If he does not allow it, `sentence_after` becomes `149 (part: ...), 150-151, 152-154 (first and last story pages read, middles unread; no episode source places 154's Kage-head and snake scenes), 155 (part: ...)`.
     - Either way, change the finding to "150 and 151 read at first and last story pages". The reading rows then say "ends read, middle unread".

2. **MUST FIX: "149 (part: from Daida's marriage announcement)" claims a start the pages do not show.**
   - **The announcement.** It is p.21 of 22, and p.22 is a framed picture. That is two pages.
   - **The scene before it.** The same scene runs back to p.17, where Miranjo prostrates ("Forgive me") and Daida says "She was the mastermind". Then comes Daida's accusation to Hilling, Daida's slaps (pp.19-20) and Hilling's "DAIDA! ENOUGH!" (p.21).
   - **Before that.** The Daida-Hilling reunion sits at pp.10-14 and Desha's "compensation" at p.1.
   - **What no source does.** None places the episode boundary anywhere inside 149. The licensor's opening line only fixes that ep 23 includes the announcement.
   - **The tension.** "From the announcement" claims a 2-page share, and a 2-page share is the A10 scrap exception, which would keep START at 150. The repair argues the opposite: "unsized, exception not shown".
   - **Which side is right.** The repair is right by the A47 unproven-tail convention: position language proves no size, so START advances. The sentence is the part that is wrong.
   - **Change.** `149 (part: its last pages, from Daida's marriage announcement at the latest)`. Add to the 149 row note that the scene opens at p.17 and the share is unsized.

3. **SHOULD FIX: the START 150 to 149 repair was not checked against ep 22, and the stored note still says 150-155.**
   - **Ep 22 is not in the context.** I was told its stored END and sentence are there. Only eps 1, 2, 11, 18, 19, 20 and 23 are, and ep 23's `before` list is 19 and 20. I could not compare 149 against ep 22's stored END.
   - **What the sources give.** The ep 22 licensor line ends on Daida telling the demon his wish. No source puts any of 149 pp.1-20 in ep 22 or in ep 23.
   - **What the repair needs.** It must say what ep 22's END is today. If ep 22 ends at 149 the overlap is a straddle, fine under C1. If it ends at 148, then 149's front pages belong to no episode.
   - **The note.** Ep 23's stored note, the A43 "divergence 150-155" and the I37 chapters field name "150-155". A START of 149 leaves them one chapter short.
   - **Change.** The repair adds "ep 22's stored END is X (not shown in this context)". It names the A43/I37 chapters field, or flags it, as a follow-on edit.

4. **SHOULD FIX: the `could_not_reach` entries are not refusals, and most are now closed.**
   - Four entries say "out of budget" for 152-154 and for 149 pp.17-20. The protocol's run sheet is for pages an agent could not read and Sean must open.
   - I read 152 p.1 and p.15, 153 p.1 and p.15, 154 p.1 and p.15, and 149 pp.17, 19, 20 (and 21, 22).
   - **Change.** Drop those entries. The live gap is the unread middle pages of 150-155 and 149 pp.2-9, 11-13, 15-16 and 18. Those are readable by an agent, so they go in the finding rather than the run sheet.
   - The MyAnimeList and animefillerguide entries are correct as written.

5. **SHOULD FIX: the scan sources' `lineage` says "'DIGITAL EDITION' on the vol 6 cover".**
   - Chapters 149-155 are volume 12 (I36, ja-WP). The pages I read carry no volume folio.
   - A vol 6 cover cannot evidence these pages. It looks copied from another list's lineage.
   - **Change.** Say what was seen on these pages: the printed "CHAPTER n" captions and the English lettering. Drop the cover claim unless it was seen on vol 12.

6. **NOTE: the calibration and numbering checks hold.**
   - **Calibration.** The ep 23 entry carries no calibration line. The only one is the lineage's "calibrated on ch 8 in the first pass".
   - **Numbering.** The printed numbers on p.1 of seven chapters match their ids: 149, 150, 151, 152, 153, 154 and 155. The "PART 1: THE END" caption on 155 p.15 matches ja-WP's end of part one at ch 155 (I36, I37). That is a stronger numbering check than the calibration.
   - **Change.** Add a sentence saying so.

7. **NOTE: a second episode-side lineage is available and the verdict does not use it.**
   - **Anime News Network.** The review of episodes 22-23 reads: "We see Bojji accepted as king ... Kage takes off ... in the final moments ... he goes off on the journey ... with his best friend". It names no chapter.
   - **Lost in Anime.** Its "prime minister and justice minister showing up" matches 152 p.1.
   - **What they do not do.** They are events only and do not change `medium`.
   - **The p.16 teaser.** Anime News Network also calls Desha's choice to accept a gift from the vault an "enticing cliffhanger". It does not say which episode shows it, so p.16 stays unplaced.

8. **NOTE: the label, the flag and the quotes are right.** `medium` is correct. "fan scan only" is in `flags_for_sean`, and the finding says the chapter side rests on the scan alone. Every cited scan line I re-read is on the page I read. I did not re-read 149 p.18, 150 p.16 or 151 p.17. My reading of 149 p.22 is a framed throne picture with no words; the figures are not identifiable, so "Bosse" is the author's identification.

---

## Task 2: we-never-learn-bokuben, list ep 15

Series: We Never Learn.

| ep | stored | verdict proposes | verifier |
|---|---|---|---|
| 15 | sentence "54, 56 (heavy skipping)", START 44 | `54, 56`; ch 54 `whole` (bare number); ch 56 `whole` | the word "54" holds; ch 54 is now paged through (22 of 22); points 1-5 |

1. **Plain "54" may stand: ch 54 is paged through and none of it is shown cut or in another episode.**
   - **The sources.** Four tie to the chapter: the wiki's Episode 15 page, en-WP, the licensor's synopsis and the episode title. The title is ch 54's own title.
   - **Matched to ch 54.** The housekeeping day maps scene by scene onto my read of every page.
     - pp.3-5: the High Stage service starts. The licensor has "The maid café where Asumi works is starting a housekeeping service".
     - pp.6-9: the Kirisu job. The wiki has Kirisu bribing Asumi, Nariyuki cleaning, and "30 minutes later ... immaculate".
     - pp.10-13: the Uruka job and her sick mother, as in the wiki and en-WP.
     - pp.14-17: the Fumino kitchen disaster and the udon ordered from Rizu's.
     - pp.18-19: Asumi insists on cleaning Nariyuki's home, and the twins ask when he will marry her.
   - **Not placed by any source.** Page 2 (the White Day sweets gag around Kirisu's cluttered room), pp.19-21 (the ear cleaning and "I'll do it for free any day"), and the closing "The next day..." panel on p.21.
   - **What that means.** Those pages are unplaced, not cut. A quote shows what is in it, never what is absent. The scan rule for `whole` (every page read) is met, and the brief's default for a bare chapter number is whole. No page of 54 belongs to ep 14, 16 or another episode by any source I read. I did not read ch 54's neighbors.
   - **Change.** Keep "54, 56". The ch 54 row note reads: "paged through pp.1-22 (p.1 title, pp.2-21 story, p.22 sketch) by the second reader; p.2, pp.19-21 and the p.21 'next day' panel are placed by no episode summary and none says cut".

2. **SHOULD FIX: stale text on ch 54 in the verdict.**
   - **The scan source `shows` field.** It says "Pages 2-20 were not read". The row note says "pp.1 and 21 read". The finding says "ch 54 is a bare number, whole by the reading brief's default, with pp.1 and 21 read".
   - **Change.** Replace all three with the full read once it is in the record, so the verdict does not contradict its own `whole`. The full read is the second reader's (`verify/w6-scan-3.md`), not the author's. The finding should say that. The author's own page count for 54 stays 2.

3. **NOTE: the wiki's synopsis opens on a paragraph that no page of ch 54 or ch 56 places.**
   - "Being able to finish correctly a physics problem all by herself, Fumino makes the egregious mistake of trying to cook something." Fumino's kitchen disaster on pp.14-16 of 54 is a different beat.
   - It may be an anime lead-in or another chapter. Nothing I read points at 55, so I do not add one.
   - **Change.** One line in `flags_for_sean`: ep 15's opening paragraph is not placed in 54 or 56.

4. **NOTE: nothing of ch 55 is in ep 15 by what I read.**
   - **What I read.** I paged through 54 only, and none of 55.
   - **What the sources say.** The wiki field lists "Question 54 Question 56". No ep 15 summary tells an "I love you" game, which is what the author reports 55 holds.
   - **Change.** None. I do not claim the absence is proved.

5. **NOTE: the earlier second read's open points are unchanged by this pass.**
   - These are the lineage label, the calibration, the single-lineage matching sentence, and the run-sheet entries for ch 56 and ch 55 (`w6-scan-1.md`, we-never-learn points 1-7).
   - I did not re-read ch 56. The ch 56 scenes I met only as the later sources' text are consistent with the wiki synopsis I fetched again. The wiki's Episode 15 text and en-WP both match the verdict's quotes.

## Files

- Verdicts: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/ranking-of-kings.json` and `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/we-never-learn-bokuben.json`
- The earlier read: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/verify/w6-scan-1.md`
- My scratch (no page images remain): `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/ranking-of-kings/v/` and `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/we-never-learn-bokuben/v/`

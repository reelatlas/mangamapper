# Verification of batch 26 episode 12: Heaven's Lost Property and Btooom

**Heaven's Lost Property ep 12: does not hold as written.** The chapter set (14, 15's opening, 20) is probably right, but three rows claim more than was read, END 14→20 conflicts with A8, and the summary claims a negative the pages do not support. Fixable without new research.

**Btooom ep 12: holds with fixes.** The page arithmetic and every scan quote I re-read are correct. Chapter 49 "whole" is contradicted by the last story page and by a source the verdict itself cites.

## Fetch note: Heaven's Lost Property (`heavens-lost-property-12-verify`)

- **Robots:** the shared tool read weebcentral.com and scans.lastation.us itself. I made no request outside the tool to those hosts.
- **Requests through the tool:** 4 chapter page-lists, then 17 page images (the tool's count, 17 of 40).
- **Other hosts, plain client name `mangamapper-research/1.0`:**
  - en.wikipedia.org API, episode list wikitext.
  - api.mangadex.org chapter feed only. Its robots file reads `Disallow: /at-home/`, and I did not touch the page endpoint.
  - web.archive.org capture of the fan wiki's "Chains of No Escape" page. The archive's robots.txt returns 404.
- **Pages folder** `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/heavens-lost-property/pages/`: listed after deletion, empty.

| Chapter (id) | Scan page | What it showed |
|---|---|---|
| 14 `…EEYFTX0DTB5VARSX7` | 1 | Title "#14 笑撃!!", Ikaros at a mirror, "*BLEEP*". |
| 14 | 17 | Landscape with Nymph's chick, printed folio 180. |
| 14 | 33 | The beam hits and Nymph lies on the ground. A voice says "Where do you think you're going…? Beta…". |
| 14 | 34 | Harpies "type Gamma", "#14 笑撃!! END". |
| 15 `…ECNRQD7J3N298KPN5` | 6 | **Vol 4 contents page** ("#15 001, #16 045 …"). It is not a story page. |
| 15 | 7 | Sugata at the door, Tomoki scrubbing a face, "chemical paint to form a mask… can't wash this off". |
| 15 | 8 | Printed folio 6. Harpies plan the ambush, Nymph is told "Master wishes Beta to return". No mask scene. |
| 15 | 9 | Harpy with "prometheus", "In the blink of an eye it's night". |
| 15 | 10 | Printed folio 8. Harpy taunts Nymph, "You're being dumped". |
| 15 | 12 | Printed folio 10. Same Harpy scene. |
| 20 `…EB8NWDSZ24MF2R519` | 1 | "#20 DATE!!", "DAYTIME DRAMA", "Madam!! I can't hold myself back". |
| 20 | 10 | Amusement park, Tomoki collapsed, "this date with Master… is fun… but missing something". |
| 20 | 28 | Printed folio 76. "Okay, date's over!! We're going home!!" |
| 20 | 38 | "Why does my… reactor… hurt…?", "#20 逢瀬!! END". |
| 13 `…EDVV1W4Z8HG4RRG0S` | 1 | Sakurai house, spring flower-viewing, folio 299. |
| 13 | 10 | Nymph in a black-and-white fight scene: "The only reason I came down here was to bring you back!!". Ikaros's "Light bending device, activate!". |
| 13 | 37 | "Her termination… has already been decided", "#13 増殖!! END". |

Chapters were identified by the printed title on pages 1 and END, and by the scan's own page counts. Scan page counts against MangaDex: ch 13 39/39, ch 15 43/44, ch 20 38/38, ch 14 36 vs 42.

## Fetch note: Btooom (`btooom-12-verify`)

- **Robots:** same as above. I made no request outside the tool to weebcentral.com or official.lowee.us.
- **Requests through the tool:** 5 chapter page-lists, then 16 page images (the tool's count, 16 of 40). My first batch of fetches pointed one page too early. I killed it while it was still waiting, before any request went out, and redid it.
- **Other hosts, plain client name:**
  - en.wikipedia.org API, episode list.
  - api.mangadex.org chapter feed only.
  - Three web.archive.org captures of btooom.fandom.com: the Kiyoshi Taira page, the Bonds page, and the Chapters list.
- **Pages folder** `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/btooom/pages/`: listed after deletion, empty.

| Chapter | Image | Folio | What it showed |
|---|---|---|---|
| 46 | 6 | none | Vol 8 contents: 46→007, 47→053, 48→099, 49→147. |
| 46 | 7 | 7 | First story page, Ryota "…Still alive…". |
| 46 | 51 | 52 | Taira alone by the suitcase, "I swear I'm comin' home…". No apparition. |
| 47 | 1 | none | Title "47 Prelude to Collapse", the Taira family at dinner. |
| 47 | 30 | 82 | Taira's grin, then Ryota: "No way!! …He's the only possibility!!". |
| 47 | 31 | 83 | Tower, Taira: "Thought I felt a chill. Gotta be the fog rollin' in". |
| 47 | 32 | 84 | Voice "Daddy…", "Coulda sworn I heard Yuzuhiko just now…". |
| 47 | 33 | 85 | "Daddy." Child apparition below the tower. |
| 47 | 34 | none | Child's face, Taira aghast. |
| 47 | 40 | 92 | Akiko's apparition: "That's not true, now is it?", "Akiko!!". |
| 47 | 46 | 98 | Manic grin, "I can go right home… I can go home…". |
| 48 | 1 | none | Title "48 Thin Air". |
| 48 | 20 | none | Ryota on the ladder, propeller Homing BIM approaching. |
| 48 | 21 | none | "Eh!?", "It's locked onto me!?". |
| 49 | 44 | none | **Yuzuhiko with a heavy object against Yakuza: "Don't you dare bully… my mom…". "Yuzuhiko… grow up strong for me." "To be continued in BTOOOM! 9."** |
| 49 | 45 | none | "A NEW ARC!!!" preview of vol 9. |

## Heaven's Lost Property, ep 12

Stored: `14 (+capture-arc setup from 13/15; double-date segment possibly ch 20 'Date')`, START 14, END 14, type mixed, note `rearranged 13-15`.
Verdict: `14, 15 (opening: the painted-on smile mask washed off Ikaros's face), 20`, repair END 14→20.

**1. MUST FIX. Ch 14 and ch 20 are "whole" in the rows and the summary, but not paged through.**
- Ch 14 pages read by the author: 1, 34, 35, 36. By me, additionally: 17, 33.
- Ch 20 pages read by the author: 1, 2, 19, 37, 38. By me: 1, 10, 28, 38.
- The verdict's own `remark` says "14 is whole on its first page … middle pages were not read", and the 20 source says "pages 3-18 and 20-36 were not read".
- The summary still says "ch 14 and ch 20 'Date' whole". The brief says a scan earns `whole` only for a chapter paged through. Both ends and spot checks earn "from … through …" at most.
- Change:
  - Summary: replace "ch 14 and ch 20 'Date' whole" with "ch 14 from p.1 through p.34 and ch 20 from p.1 through p.38, middle pages sampled only".
  - Rows 14 and 20: keep `whole` only with this in `note`: "inferred from both ends plus two en-WP/fan wiki summaries; not paged through".
  - Or, if Sean will not take an inference, set both rows to the ruling's "needs research".

**2. MUST FIX. END 14→20 is justified by A4, but A8 governs END.**
- The repair `why` says "the episode's furthest mainline chapter is 20 (A4)". A4 is coverage (`coverage = max`) and does not set END.
- A8 (`docs/rules.md` line 438) says END is "the last mainline chapter in RUNNING ORDER … not the numerically largest chapter it touches". Its own `Why` line says "The sket-dance 'END = max(adapted)' note conflated this with A4 coverage."
- The verdict's own running order, in its `remark`, is "14's smile attempts, 15's mask wash, all of 20, then 14's last page". The episode ends on the Harpies' arrival, which is ch 14 p.33-34. Under A8 the last mainline chapter in running order is 14 and END would stay 14. Ch 20 is a relocated block from vol 5.
- The ep 10 precedent (`21 (relocated from vol 5)`, START and END 21) is not the same shape, because ep 10 has no other chapter.
- Ep 13's START 15 then sits below END 20, which is an A18 back-jump the verdict does not discuss.
- Change: cite A8, not A4. State the A8 reading (END is the last chapter in running order, which is 14) and put it to Sean as a ruling with the alternative END 20. Or withdraw the repair and keep END 14 with ch 20 in the sentence only.

**3. SHOULD FIX. Ch 15's opening is bounded, and the verdict says its size is unknown.**
- Ch 15 scan p.6 is the contents page, not a story page. The verdict lists it as unread, "whether p.6 is a story page is not known".
- p.7 is the mask-wash page. p.8, the very next page, is already the Harpies planning the ambush with Nymph. Pages 9, 10 and 12 continue that scene with no Tomoki-Ikaros mask scene.
- So the opening piece is one page, p.7.
- Change:
  - Row 15 `note`: replace "its size is not known (scan p.6 and pp.8-23 unread)" with "scan p.7 only: p.6 is vol 4's contents page and p.8 is already the Harpies' ambush planning".
  - Set `pages_from` and `pages_to` to the first story page.
  - Remove the p.6 item from `could_not_reach`.
  - `moved_scene` stays right for a one-page piece, but the page count must be recorded. The script decides afterward whether five pages or fewer make it a few-pages row.

**4. SHOULD FIX. The summary's flat negative about ch 13 contradicts the finding's own hedge.**
- The summary says "nothing of ch 13 (a spring flower-viewing chapter) is shown in the episode".
- The finding says "nothing of 13 is established here", and only 5 of 39 pages were read.
- Ch 13 p.10 (which I read) is a black-and-white fight scene with Nymph, not flower-viewing. So "a spring flower-viewing chapter" does not describe pp.3-18.
- Change: summary becomes "ch 13: pages 1, 2, 19, 36, 37 read; no ep 12 beat on them; pp.3-18 and 20-35 unread, so ch 13's absence is not proven".
- Also reconsider `answer: settled` for the 13 half of the question, which the question names. "Settled, not shown on the pages read" is the most the pages give.

**5. SHOULD FIX. Calibration claim: the Harpies' "first strike" is not "the last page of ch 14".**
- The strike (the beam hitting Nymph) is on scan p.33. p.34 is the Harpies' arrival and "END".
- The chapter assignment still holds.
- Change: replace "The Harpies' first strike on Nymph is the last page of ch 14" with "the beam strike is p.33 and the Harpies' arrival is p.34, the last story page".

**6. SHOULD FIX. The numbering-match line omits ch 14.**
- The `shows` text says the "page counts agree within the credit pages too (39/39, 43/44, 38/38)". Ch 14 is not in the list. MangaDex gives 42 pages and the scan has 36 images (34 story plus 2 credit pages), a 6-page gap.
- The END page and title match, so the calibration stands.
- Change: add "ch 14: scan 36 images against MangaDex 42, unexplained; the scan ends on '#14 END'".

**7. SHOULD FIX. The stored note `rearranged 13-15` is left stale.**
- It says the "spring cherry-tree capture/Harpies climax becomes the Christmas-set S1 finale". After the verdict, the sentence names 14, 15 and 20, and the note names 13.
- The verdict flags it in `flags_for_sean` but proposes no repair.
- Change: add a note repair to `repairs`, with old and new, so the row does not contradict its own sentence. Suggested new `chapters`: "14-15, 20".

**8. NOTE. Lineage and label format.**
- The brief wants `lineage` to begin `fan scan: <group>, weebcentral.com (images on <host>), read 2026-12-17`. The verdict writes "read 2026-12-16" and puts the host later. Today's date is 2026-12-16, so the date is a judgment call.
- Fixing the order to match the brief is cosmetic.
- "30 s apart" does not match the tool's 11 s rule. Say "one image at a time through the shared tool".

**9. NOTE. Non-scan quotes.**
- en-WP episode list (API): the ep 12 quotes appear verbatim.
- Fan wiki archive capture: all four quoted passages appear verbatim. It reads as machine-translated text ("because they also have long could no longer smile"), a thin source for the face-wash beat. It is the verdict's only non-scan statement of that beat.
- MangaDex feed: titles, pages and groups match (13 Multiply 39 Hidoi~!, 14 Smile Attack 42 Hidoi~!, 15 Toy 44 Hidoi~!, 20 Date 38 "4chan").
- Calibration and wording: `confidence: medium` and the "fan scan only" flag are present. The `could_not_reach` entries name a page and a thing to look for, except one entry that reads "out of budget" (see point 5 under Btooom). One more bounding fix: for the `mangadex.org/chapter/f72a…` entry (ch 15 pp 6-8), point 3 here has already read pp.6-8.

## Btooom, ep 12

Stored: `47 (closing pages ~86-98, relocated), 48 (from ~p 118), 49, 50 (complete, to its last page)`, START 47, END 50, type canon.
Verdict: `47 (p.31-46 of the chapter = vol 8 pp.83-98 …), 48 (from p.20 = vol 8 p.118 …), 49, 50 (complete, to its last page)`, no repairs.

**1. MUST FIX. Ch 49 "whole" is contradicted by the last story page and by a source the verdict cites.**
- The verdict says 49's last story page "was not read" and its `could_not_reach` expects it to show "Taira's death and its aftermath".
- Image 44 of ch 49 is the last story page, and I read it. It is not an ep 12 beat. It is a Yakuza flashback: Yuzuhiko against the thugs, "Don't you dare bully… my mom…", "Yuzuhiko… grow up strong for me", then "To be continued in BTOOOM! 9".
- The verdict cites the archived fan wiki Bonds page, and I re-fetched it. Under "Manga & Anime Differences" it says: "Compared to the manga, the anime did not reveal any flashbacks of Taira's family or scenes of his son fighting back Yazuka punks from demanding money from Akiko."
- The stored ep 12 `abridged` note says the same about this episode.
- So the end of ch 49 is a scene the fan wiki says the anime left out, and bare `49 whole` overstates what the episode adapts.
- Change:
  - Row 49: `partially_adapted` (or `shortened` if Sean reads the flashback as an omission within a covered chapter).
  - Its `note` quotes the fan wiki's difference line and records "ch 49 image 44 is the Yakuza flashback, not an episode beat".
  - Sentence: `49 (… except the closing Yakuza flashback)`.
  - Replace the `could_not_reach` entry for 49 ("an agent can read this") with this finding.

**2. MUST FIX. The summary and the finding disagree on where ep 12's Homing BIM attack starts.**
- The summary says "the Homing BIM attack that begins on p 118". The finding says "p 118 is the ladder and the approaching Homing BIM that end ep 11 … and p 119 the lock-on that ep 12's attack continues". The `remark` says "p 118 is ep 11's last beat … whether ep 12 re-shows p 118 or picks up at p 119 is not shown".
- The sentence and the row (`pages_from: 20`, `from vol 8 p.118`) take p.118 as ep 12's start.
- I read both pages. Image 20 (p.118) is the approach, the same beat as en-WP's last ep 11 sentence. Image 21 (p.119) is the lock-on, "It's locked onto me!?".
- The verdict's own evidence puts p.118 in ep 11.
- Change: make the row `pages_from: 21` ("from p.21 = vol 8 p.119") and say "p.118 is ep 11's last beat". Or keep p.118 and say in the sentence "(p.118 reshown or not, unknown)". Do not state both.

**3. SHOULD FIX. Ch 50 "complete, to its last page" and ch 49 had almost nothing read.**
- Ch 50 images 1, 6 and 51 (a cover, the contents, and the last page) were read by the author. The sentence words "complete, to its last page" come from the stored sentence, not from a reading.
- Per the rule, `whole` for 50 on this scan is an inference from its two ends plus the en-WP summary.
- Change: row 50 `note`: "whole = inferred from the cover, contents and last page; pages 2-50 not read". Do not call it a reading.

**4. SHOULD FIX. The `lineage` does not start with "fan scan:".**
- All Btooom `lineage` entries for scan pages start "scan site's copy of the official translation (Yen Press, … ebook)". The brief requires the lineage to begin `fan scan: <rip or group, else "uploader not shown">, weebcentral.com (images on official.lowee.us), read …`.
- This is a copy of Yen's ebook on a scan site, so the fan-scan rules apply. The verdict says so but does not label it that way.
- Change: begin each scan lineage `fan scan: uploader not shown (a rip of Yen Press's English digital vol 8), weebcentral.com (images on official.lowee.us), read 2026-12-16`.
- I did not re-read the copyright page (image 46 of ch 49), so the ISBN and "First Yen Press Edition" wording are unchecked by me. The contents page's chapter titles ("Resurrection", "Prelude to Collapse", "Thin Air", "Parting") do match the verdict.

**5. SHOULD FIX. "Out of budget" is not a reason; the cap was not reached.**
- Two `could_not_reach` entries say "an agent can read this: out of budget". The author's own list totals 22 page images (3+9+4+3+3), under the cap of 40.
- I read ch 47 image 40 (p.92) and ch 49 image 44 inside the cap.
- Change: delete the two entries, or say "not read" and cite the cap honestly. The 47 pp.87-97 entry now has one page read (p.92 shows Akiko's apparition, so the strand continues through p.92). Pages 87-91 and 93-97 remain unread.

**6. NOTE. The arithmetic between the two countings is correct, on the Yen digital edition.**
- Ch 47 = vol 8 pp.53-98 = 46 pages, and the scan's ch 47 has 46 images. Image k = vol p.52+k; image 30 prints folio 82, image 46 folio 98, image 1 is the title page = folio 53. So chapter p.31-46 = vol pp.83-98.
- Ch 48 = vol 8 pp.99-146 = 48 pages, and the scan's ch 48 has 48 images. Image k = vol p.98+k, so image 20 = p.118 and image 21 = p.119. No folio is printed on these two pages, so this is arithmetic from image 1 = p.99, not a reading.
- Ch 46 is the exception: images 7-51 are 45 images for folios 7-52 (46 pages), so one folio has no image. Image 51 prints folio 52, so the count there is not one-to-one.
- The numbers belong to Yen Press's English digital vol 8 (folios include the cover, title and contents front matter, so ch 46 starts on p.7).
- A printed Japanese Shinchosha vol 8 (ISBN 978-4-10-771665-1, the same chapters 46-49, per the archived wiki chapter list) would probably carry the same chapter-internal page numbers (31-46, and 20 onward), because a chapter's pages are the work's own. Its volume folios may differ by a few pages. The evidence for that is the stored note's "ch 47 starts p ~52" against Yen's 53.
- Neither edition's printed pagination was checked against a Japanese volume, because none was seen.
- Change: make the volume folios "(Yen Press English digital vol 8)" wherever they appear in the sentence, as the verdict mostly does, and say "chapter p.31-46 is the edition-independent figure". The note is already there in `flags_for_sean`.

**7. NOTE. Ch 47 row boundary.**
- Image 31 (p.83) is the tower establishing shot and Taira's "Thought I felt a chill". The first delusion beat is p.84 ("Daddy…"). Whether p.83 belongs to ep 11's end or ep 12's start rests on the verdict's own reading. Say "from p.83, the cut to the tower, before the first voice on p.84".
- Verified: the voice is p.84, the apparition appears on p.85 and p.86, Akiko appears on p.92, and p.98 is the chapter's last page ("I can go home…").

**8. NOTE. Non-scan quotes, all verified.**
- en-WP ep 11 and ep 12 quotes: verbatim.
- Archived fan wiki Kiyoshi Taira page (captured 2026-02-06): "he gives into his delusions of his family telling him to survive. [11] He attacks Ryōta and Himiko who arrive at the abandoned communications tower. [12]" is present, with the footnotes "chapters 46-47", "chapters 48-49", "chapter 49" and "anime episode 12".
- Archived Bonds page: "Yuzuhiko's illusion tells his father that he misses him, and Taira states that he does not have eight chips" and "He apologizes to Ryōta, Himiko, his son, and his wife before targeting himself with the Homing BIM" are present.
- Archived Chapters page (captured 2025-10-13): "46. 'RESURRECTION' 47. 'PRELUDE TO COLLAPSE' 48. 'THIN AIR' 49. 'PARTING'" under vol 8, with no chapter-page links for 46-51, consistent with the verdict.
- MangaDex's English listing for ch 46-50 comes from fan groups (Japanzai, White Team) with different titles ("Revive", "Prelude to a Fall"), so it is a weaker numbering cross-check than it looks. The verdict does not use it.

## Open and unchanged by me

- Ep 11's stored sentence (`44-46`) leaves out ch 47 p.82 and ch 48 p.118, which the scan shows ep 11 ends on. That is the verdict's flag, outside this ask, and I agree.
- The Cloudflare fan-wiki pages, the BookWalker trial reader, MyAnimeList and randomc.net are carried as not requested. I did not touch them. The Kadokawa and BookWalker claim (a robots file that names ClaudeBot) rests on the survey, not on a fresh read by me.

Files reviewed:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/heavens-lost-property.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/btooom.json`
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/context/heavens-lost-property.json`
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/context/btooom.json`

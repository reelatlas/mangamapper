**Verdict: holds with fixes.** The track reading and the episode 14 scene list are sound. The track and the Weeb Central pages disagree with the author on one point that matters. Episode 15's START can be earned now, and it is 143, not "141 at the earliest". Three smaller fixes follow in points 3 to 5.

## Fetch note

- **subf2m.co:** 3 of 6 requests: robots file, the entry page (`/subtitles/relife-kanketsu-hen/english/2930735`) and the download. The download gave a 302 to isubcdn.com.
- **isubcdn.com:** 2 of 3 requests: robots file, then the zip.
  - Its robots file holds comments only (content signals), no `Disallow` rules and no agent named.
  - I followed the redirect after reading it.
  - No sign-in, challenge, 403 or 429. Client `mangamapper-research/1.0`, 12 s apart, no cookies.
- **The zip:** four `.ass` files. Episode 1 (357 events) is our 14, episode 2 (360 events) is our 15, both Crunchyroll's track as ripped (HorribleSubs script).
- **Weeb Central:** all through `wcget.py`, list `relife-14-v4`, cap 40. Every call exited 0. I fetched the chapter list, 8 image listings and 36 page images, and read and deleted them.
- **Scan group:** Whiteout Scans, named on the pages.
- **Other hosts:**
  - web.archive.org robots file is a 404 (none).
  - The archive's Report_109, 110, 111, 118, 125 and 126 pages answered 404 under both `/web/20221219115406/` and `/web/2/`. These are captures that do not exist, not refusals.
  - The archive's CDX index answered "Temporarily Offline" once. I did not retry it another way.
  - BookLive robots file: 200, names no Anthropic agent. I fetched vol_no 115 and 116 (titles only).
- **Not fetched by me:** the en-WP ep 13 row. I read the author's saved copy of the MediaWiki API response (`.../relife/enwp-relife.txt`).
- **Folders:** `v4/subs` and `v4/pages` are listed empty (0 files). The extracted text files are deleted too. Only my code folder remains.

## Scene table, episode 14

My list was built from the track before I opened the author's.

| my scene, track minutes | author's placement | verdict |
|---|---|---|
| 00:05-00:34 job-hunting despair, then the selection as first subject | 112 (part), moved to the head | same |
| 00:34-00:48 no lines | 113 slice 12 (school life going wrong) | not checked by track; it has no lines |
| 00:48-01:07 Yoake: "chance", involve yourself with people | unplaced | still unplaced, see point 5 |
| 01:27-02:47 opening song | not a scene | same |
| 02:49-05:46 cafeteria: second-semester results, Kariu's challenge, the fireworks | 124 (part), played early | same. The track plays it before the call-out |
| 05:54-06:21 "clear things up", call-out | 111 slice 22 | same |
| 06:21-07:52 "is Kaizaki also a test subject?", Yoake's deflection, "you've changed" | 116 (part) | same |
| 07:52-09:50 An's entrance, reasons for the change | 117 (part) | same |
| 09:55-11:05 pressing Yoake, An's challenge | 118 (part) | same |
| 11:20-12:12 Yoake's haircut and second-year memory | 116's haircut beat | same |
| 12:24-14:07 homeroom, officers, her name on the board | 125, 126 (part) | same |
| 14:11-14:24 class picked an English-style café | one line, no scene | same |
| 14:25-15:30 why she volunteered, "make friends, fall in love…" heard again | 128 (part) | same |
| 15:41-16:01 her paperwork shown to Oga | 130 (part) | same |
| 16:02-19:58 Oga, Kariu and his shut-in brother; Kaizaki says "act normal" | unplaced | still unplaced, see point 5 |
| 20:02-21:23 prep: building, curtains, Tamarai's costume, "Rena, try yours" | 140 (part), costumes only | same. Curtains and fasteners unplaced |
| 22:10-23:22 "she wore herself out", he finds her asleep, "I'm in love with her" | 139 (part, slices 14-25) | same |
| 23:25-23:40 next-episode skit | not a scene | same |

I found no scene the author places wrongly or misses.

## Numbered points

**1. NOTE. START 116 is earned, and START 111 is the defensible alternative.**
- **Stored:** START 109.
- **Author:** START 116, because 111 is a scrap and 112, 113 and 124 are out of order.
- **Mine:** the same.
- 111's share is slices 22-25, four story slices, so a scrap by A10.
- `sliverStart` gives `not-preceding` at 116 and `lead-is-start` at 111, so the code does not force either one.
- 116 is the first chapter of the run that sits on screen in running order.
- Putting 111 first in the sentence is also correct on content. It is the first chapter whose scene is on trend.

**2. MUST FIX. Episode 15's START: the author's "NOT EARNED, 141 at the earliest" can be earned now, and the answer is 143.**
- **Stored:** "129-156", START 129.
- **Author:** START and sentence "NOT EARNED"; the for_sean asks for a read of 141's last slices and 142's first.
- **Mine:** "143-156" and START 143.
- **What I read:**

| scan page | what it shows | track match |
|---|---|---|
| 141 slices 21, 23 | the eve: Yoake at the lockers, "I'll have to make the next move" | none |
| 142 slices 1-3, 5 | a translation-correction page; "take Hishiro-san for myself" (Yoake to Kaizaki); his "if she becomes mine… all her first times" | none, in neither track |
| 143 slice 1 | cold open: Tamarai takes the costumes | none |
| 143 slices 4, 7, 10 | Tamarai thanks the committee; "Tomorrow is finally the day"; Yoake's report dated September 24th, "the day before the Aoba Festival" | none |
| 143 slice 13 | "September 25th, The Aoba festival has begun", with the festival gate | the track's opening at 00:00-00:07 ("Aoba Fest" sign, "Aoba Festival is about to begin") |
| 143 slices 15, 17, 19 | Kariu, red-faced, hiding the maid outfit under a jacket: "It doesn't suit me!" | the track's 00:19-01:09 (the sweatshirt over the maid uniform) |
| 143 slice 21 | "Hishiron is still missing" | a beat the track does not carry |
| 143 slice 24 | the end card | — |
| 144 slice 2 | the title card "report144. Visible Smoke", after a cold-open slice | — |
| 144 slice 3 | Kaizaki in butler dress, the maid whispering "Hishiro-san is pretty cute isn't she" | the café at the track's 03:41 onward |
| 144 slice 7 | "Let's take one… you have to be in this one, Kaizaki-kun" | the photo at 04:32-05:07 |
| 145 slice 1, 146 slice 1 | the rooftop scene and its aftermath | not placed |
| 146 slice 23 | "this unpleasant feeling was…" | — |
| 147 slices 1-4 | the festival's afternoon, Kaizaki hunting for Hishiro | not placed |

- **Ep 15 opens on report 143, at the festival-day half:** slice 13 to about 23, around ten story slices. That is more than 5, so A10 and A47 are not triggered. START 143.
- **The eve is in neither track:** 141's last slices, all of 142 (Yoake and Kaizaki at the lockers) and 143's first twelve slices have no line in either track.
- **Weeb numbering note:** a folder's first slices carry the previous report's tail or a correction page. The title card sits after a cold open. A "report N" card is therefore not always on slice 1.
- **The sentence:** "143 (part: from the festival morning)" is read, and "143-156" is as far as I can honestly state it. How far ep 15 goes inside 143 (does it stop before slice 21?) is unread, and 156 is unchecked, kept as stored.
- **The author's note that 148 is on Sept 25 is wrong.** September 25 begins inside report 143.
- **The earlier second read's reading C is now closed.** No beat of 129-138 is in ep 15, and 139 is not a moved scene. END 139 with START 143 is a forward skip, not a back-jump.

**3. SHOULD FIX. END 139 is earned by the tracks. The sentence is right to put 139 last.**
- **Stored:** END 128. **Author:** END 139 (A8). **Mine:** END 139.
- **Tracks:** ep 14's last scene is 139's close (22:10-23:22). Episode 15's track opens on the festival day and holds no beat of 129-138, and none of 139. Of reports 129-138, the track has only a 20-second scene matched to 130 (15:41-16:01), plus a one-line report at 14:11 that the class chose a café.
- **Order of the sentence matters:**

| ordering | `sliverEnd` result | effect |
|---|---|---|
| "... 140, 139" | END 139, `next-not-on-end` | stands |
| tail 128, 130 or 140 against END 139 | `tail-not-end` | would be flagged |

  So "140, 139" is what lets END 139 stand. It changes nothing else.
- **A41:** "140 before 139" is a one-step back-jump inside the run. The apply must add a `rearranged` annotation for 112, 113, 124 and for 140/139. The author has this.
- **Cluster:** ep 14's END and ep 15's START must land in one apply. The author already says so.

**4. SHOULD FIX. The sentence and rows.**
- **Run:** `spanReadings` on the author's `sentence_after`, and on my "plain parts" version, gives `part/share` for every chapter (111, 112, 113, 116, 117, 118, 124, 125, 126, 128, 130, 140, 139). None reads whole, none reads never, none reads closes.
- **139 does not close:** "(part: the closing scene…)" starts with "part:", and the CLOSING pattern accepts "closing scene" only as the first words. So END 139 stays open and the walk's continue after ep 14 is 139. Writing "139 (closing scene: …)" would close it, and the walk would then step to 140.
- **The walk, my derivation:** I read the rules and ran the sliver check; I did not run the continue walk itself.

| after | continue | what a reader is told |
|---|---|---|
| ep 14, as written | 139 (open end) | read 139's first half, which no track shows: correct and honest |
| ep 14, with a closing-scene word | 140 | then 140-142 are skipped on the way to ep 15's 143 |
| ep 15 (START 143) | derives from its END 156 as stored | unchecked |

  I recommend the author's wording as is (139 open): a reader sent to 139 re-reads a closing scene and also gets the unadapted first half.
- **Rows:** 111, 112, 113 and 140 are `few_pages` / `moved_scene` rows under "(part …)" words. That is the `walk_touch_offrows` shape the earlier second read named. It was put to Sean as his choice; I note it again, not as a new defect.
- **Is "part" just caution for 116, 117, 118, 124, 125, 126, 128?** The track shows the main event of 118 (pressing Yoake, An's challenge) and of 125 and 126 (the officer vote). It shows one scene of each of 116, 117, 124 and 128. How much of each chapter that is remains unproven. The author read only slices 1, 10 or 12 of 125 and 126, and slice 1 of 117 and 118.
  - I could not read the wiki report pages for 117, 118, 124, 125, 126 or 128. The archive has no capture of 118, 125 or 126 (404); I did not try 117, 124 or 128.
  - "Part" is the right wording because the `whole` bar needs a quote about the whole chapter, which nobody has. It is not a claim that the chapter holds more.

**5. NOTE. The unplaced scenes.**
- **16:02-19:58, Oga's brother scene:** placed by no page read. The track's wiki reading lists nothing of it. Episode 15's career guidance (later in that track) recalls the same brother and Kaizaki's "act normal", so the scene is plausibly from a chapter near 157-188 (the C3 ruling's "OVA jumped 157-188 (Oga/Kariu arc)") shown early. This is a lead, not a placement. It does not move START or END.
- **00:48 Yoake "chance":** not on any slice of 113 read (5, 7, 9, 12, 13, 14) or 114 (slice 6), per the author. I did not read those chapters further, so it stays unplaced.
- **The costume scene:** 140 slice 2 is the author's placement. The curtains and fasteners in the same track scene are unplaced.

**6. SHOULD FIX. 109 and 110.**
- **Stored (ep 14):** START 109, "109-111". **Author:** both out of the sentence. **Mine:** both out, but not proven as "adapted nowhere".
- **What they hold:**
  - 109 is BookLive vol_no 115, "report109. 2度目の18" ("Second 18").
    - Slice 6: a gift of cookies in class, "eat them while you study".
    - Slice 24, a night scene: "Everything will disappear… all the memories of us", Kaizaki and Yoake.
  - 110 is vol_no 116, "report110. 変調".
    - Slice 12: Yoake with another speaker, "I just want them to have the best ReLIFE possible… by any means necessary".
    - Slice 20: the three girls in a café, "if Rena hadn't confessed, would Ohga-kun have?"
- **In the tracks?** Neither track has these lines. Ep 14 has the second-semester results scene, which mentions the fireworks but quotes none of them. Episode 15 has Yoake on memories vanishing at 08:59-09:49, with different words.
- **In ep 13?** en-WP's ep 13 summary ends with: "After informing An that she will be Chizuru's supervisor starting next semester, Ryō documents that Arata causes profound change…". That could be 110's Yoake-and-An material. I could not match it. **I could not read the archive's report pages, so I cannot settle it.**
- **Ep 13's END 108 is therefore a neighbor question to flag**, not a finding. It would be settled by ep 13's last three minutes against 110 slices 12-13, or by the TV series' track if subf2m carries it under another slug. I did not hunt for it.

**7. NOTE. Calibration and quotes.** The three calibration lines match the file: 00:05.35 "Another rejection.", 00:24.60 the test-subject line, 23:22.39 "I'm in love with her." The author's scene minutes for 00:05-23:40 match the file I fetched. The `shows` text for ep 15's track also matches: opens at 00:00 on the festival day, the Aoba Fest sign, gates at 10, the class photo, and the story ending at 22:06 (I did not check the 22:06 mark line by line).

## What I would put to Sean

| ep | field | stored | author | mine | earned? |
|---|---|---|---|---|---|
| 14 | sentence | "109-111, 116-128 (112-115 omitted/condensed)" | parts only, ending "140 (part: …), 139 (part: the closing scene …)" | the author's, with 109, 110, 119-123, 127, 129 left out; keep "140" before "139" and no closing word on 139 | earned (medium, tracks plus a single scan) |
| 14 | START | 109 | 116 | 116 (111 the alternative) | earned |
| 14 | END | 128 | 139 | 139 | earned; lands in one apply with ep 15 |
| 15 | sentence | "129-156" | "NOT EARNED: <first>-156" | "143 (part: from the festival morning), 144-156", or "143-156" if the ep 15 share of 143 is not worth stating; 156 as stored, unchecked | 143 earned; 156 not earned |
| 15 | START | 129 | NOT EARNED | 143 | earned |

**Must land in one apply:**
- ep 14 END 139
- ep 15 START 143 and its sentence
- `rearranged` on ep 14 (112, 113, 124 and 140 before 139)

**Left open:**
- Ep 13's END 108 against 109-110, not proven either way.
- The Oga-brother scene, the 00:48 line and the curtains, unplaced.
- Ep 15's real last chapter (156 unchecked).

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/relife.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/coverage.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts`
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/relife/v4/code/sr.ts` (my `spanReadings` / sliver script)
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/relife/v4/code/sa.txt` (the author's sentence as fed to it)

Pages that refused or were absent, two addresses each:
- Before: `https://web.archive.org/robots.txt` (404). Missing: `https://web.archive.org/web/20221219115406/https://relife.fandom.com/wiki/Report_109` (and 110, 111, 118, 125, 126): 404.
- Before: `https://web.archive.org/web/20221219115406/https://relife.fandom.com/wiki/Report_126`. Offline: `https://web.archive.org/cdx/search/cdx?url=relife.fandom.com/wiki/Report_1*` ("Temporarily Offline").

*recommend: author edits ep 15's START and sentence to 143 and ep 14's order and annotation per points 2-4 → one apply landing both rows together (~30 min) → ep 13's last three minutes against 110 (~15 min)*

*context: 62% · saved: not applicable, read-only run, nothing written to the repo · the verify record is this message*

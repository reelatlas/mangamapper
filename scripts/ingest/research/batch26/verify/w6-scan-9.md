**Verdict: holds with fixes.** START 4 and END 6 for ep 2 stand. Their page boundaries all agree on the Chinese copy. Two wording points on ch 5 and ch 6 and the two neighbor repairs should change, and the fan-scan flag needs updating.

## Fetch note

- **Requests to twbzmg.com:** robots file first and alone (200; it disallows `/search`, `/user/`, `/api/`, `/squery/`, `/imgJump/`), then reader parts `0_0.html` and `0_0_2.html` (both 200). `0_0_3.html` was not needed.
- **Requests to s1.bzcdn.net:** its robots file (404 "Source is unreachable", so no rules), then 38 images, all 200 `image/webp`.
- **Client and pacing:** `curl` with `mangamapper-research/1.0`, no cookies, one request at a time, 13 seconds apart. No timeout, no refusal.
- **Other hosts:** Wikipedia API (en and ja), the Shogakukan book page and the MangaDex feed listing (no page images), each a few requests. I did not request i1.mangakatana.com.
- **Image numbering:** image n holds printed pages 2(n-2) on the right and 2(n-2)+1 on the left.
- **Folio check:** the printed folios and the small chapter-page tags both agree with the verdict's numbers.
- **Pages folder:** `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/project-arms/v2/pages/` is empty (listed).

| image | printed pages | what it shows |
|---|---|---|
| 3 | 2-3 | contents: No.3 p.61, 4 p.79, 5 p.97, 6 p.115, 7 p.133 |
| 32-37 | 60-71 | ch 3 title page p.61, then Hayato and Katsumi, Claw not yet seen |
| 38 | 72-73 | Claw holds Katsumi (p.72, tag 12); Claw names himself 「爪子」 (p.73) |
| 39 | 74-75 | p.74, tag 14: "他和你一樣是ARMS". p.75: Katsumi breaks free |
| 40 | 76-77 | Claw lunges; Hayato takes the blow (two-page spread, no folios) |
| 41 | 78-79 | p.78, tag 18: Hayato "你們快逃". p.79 is the No.4 title page, the same moment continuing |
| 42-49 | 80-95 | all of ch 4 |
| 50 | 96-97 | p.96: the arm strikes Claw (ch 4's last page). p.97: No.5 title and first page |
| 51-58 | 98-113 | rest of ch 5 |
| 59 | 114-115 | p.114: escape, tag 18. p.115: No.6 title and first page (Katsumi at the door) |
| 60-62 | 116-121 | p.116-117 and 118 police at the building; p.119 school bench; p.120 Hayato at school; p.121 "your family and friends were killed" |
| 63-67 | 122-131 | the village flashback and the "ARMS = nanomachines" talk |
| 68 | 132-133 | p.132 last page (find the other ARMS users); p.133 No.7 first page |

I paged through all of ch 3 (p.61-78), ch 4, ch 5 and ch 6 on this copy.

## Numbered points

**1. SHOULD FIX. The `ch 6 (from p.7 …)` clause claims more than any source shows.**
- **Stored and proposed:** ep 2 — stored: 3-4 (bulk = 4), START 3, END 4 → verdict: …6 (from p.7 through p.18…) → verifier: wording only.
- **What the Chinese pages show:** p.1 is Katsumi at her family's door. p.2-4 (printed 116-118) are the police at the building, ending with "he will drive you to school". p.5-6 (printed 119-120) are the school bench talk. The village exposition that en-WP's "next day" sentence describes starts at p.7 (printed 121).
- **Why it matters:** p.1-6 come after the escape and before the village talk, so ep 2 cannot have skipped past them into ep 3. Either ep 2 adapts them or drops them. No source places them, and "from p.7" reads as if they were excluded. The row note already says "p.1 … placed by no summary", but the sentence does not.
- **Change:** word it `6 (through p.18: the school talk about Hayato's village and nanotechnology, to Ryo's 'partners')`, and move "p.1-4 (home, police at the building) not placed" into the row note. Or keep `from p.7` and add "p.1-6 not placed" to the note.
- **Anchors:** START and END are unaffected. `sliverEnd` returns "next-not-on-end" with ep 3 START 7.

**2. SHOULD FIX. Ch 5 can now be bare `5`.**
- **Stored and proposed:** ep 2 — stored: 3-4 (bulk = 4), START 3, END 4 → verdict: 5 (from p.1 through p.18…) → verifier: bare `5`.
- **What I read:** I paged through all 18 pages of ch 5 (printed 97-114) on the Chinese copy, including the four the author could not read (109, 110, 112, 113).
  - p.97-105: the rampage.
  - p.106-108: "your right hand finally moved too" (Hayato's welcome).
  - p.109-110: Claw says there are four ARMS users in total.
  - p.111: armed men surround the building.
  - p.112-114: the garbage-chute escape.
- **Why it holds:** this runs in order through en-WP's ep 2 beats: Claw is flung, Hayato appraises Ryo, four teens, police raid, escape. Nothing falls outside ep 2.
- **Change:** `5` bare, with a row note "paged through on a second edition (twbzmg), printed 97-114". The author's own scan had 14 of 18.
- **Caveat:** this is a different edition and a different reader. The author may prefer to keep "from … through" until the page-by-page read is theirs.

**3. SHOULD FIX. The ep 3 repair is earned only as a removal.**
- **Stored and proposed:** ep 3 — stored: canon, "5-7", START 5, END 7 → verdict: "7", START 7 → verifier: START 7 earned; sentence "7" inherited and unread.
- **What the stored "5-7" rested on:** the batch 17 row (`scripts/ingest/research/batch17/out/project-arms.json`) is title inference:
  - "Takeshi's ARMS runs wild = ch5 Out of Control"
  - "ten-years-ago traffic accident = ch6 The Past"
  - "Jeff & Al take Maya = ch7"
  - Its sources are Kinokuniya, the MangaDex listing and en-WP. None of them gives chapter content.
- **What the pages show:** both title guesses are wrong. Ch 5 is Ryo's arm and the Claw fight. Ch 6 is the police aftermath and Hayato's village. No page of ch 5 or ch 6 (I read every one) holds anything from en-WP's ep 3: the Takeshi transfer-student talk, the White Rabbit, the hospital, the traffic accident, or the twins taking Maya.
- **Collision:** if the ep 3 repair is not applied, ep 3 START 5 sits below ep 2 END 6. The ep 2 and ep 3 repairs are one cluster and must land together.
- **Change:**
  - Keep START 5 → 7, and apply it with the sentence change in the same cluster.
  - Say in the note that "7" is the surviving leg of an unproven title inference.
  - Ch 7 was not read except its first page (printed 133, an Egrigori-side interrogation scene that is in neither episode's synopsis).
  - Add a flag for Sean: ep 3's eight beats against one 18-page chapter is thin, and ch 8 or a ch 7 tail may belong to ep 3 or ep 4.
  - Do not give "7" more weight than "stored, not read".
- **Own sources:** the repair cites en-WP's ep 3 opening line, which is only events. A neighbor repair needs its own chapter-side source. The pages refute ch 5 and ch 6; nothing confirms ch 7.

**4. SHOULD FIX. Ep 1's repair is half earned; downgrade the wording.**
- **Stored and proposed:** ep 1 — stored: canon, "1-3", START 1, END 3 → verdict: `1-2, 3 (p.1-13: to Claw taking Katsumi hostage)` → verifier: "through p.13" is earned; "p.1-" is the weaker half.
- **What I read:** I read all of ch 3 on the Chinese copy (printed 61-71, then 72-73). The beats before p.72 match en-WP ep 1: Hayato holding Katsumi, Katsumi leaving, Hayato's transformation. The hostage-taking is p.72 and Claw names himself on p.73.
- **Why "through p.13" holds:** en-WP's ep 1 ends "taken hostage by … Claw", and the name 「爪子」 is given on p.73. That puts p.73 in ep 1.
- **The rest of the ep 1 sentence:** "1-2" is unread. The English scan covered 7 of ch 3's 13 pages. No anchor depends on this repair. START 4 and ep 1's END 3 are unaffected either way.
- **Change:** word it `1-2, 3 (through p.13: to Claw taking Katsumi hostage)`, or file it as a flag rather than a repair. Ch 1-2 stay "as stored, not read".

**5. NOTE. A10 holds, with zero margin.**
- **Stored and proposed:** ep 2 — stored: START 3, END 4 → verdict: START 4, END 6 → verifier: both hold.
- **Page count:** ch 3's share is p.14-18, which is 5 pages. `sliverStart` returns "scraps", START 4, reason "scraps", pages 5, and no wordy term trips (`WORDY = half|most|bulk|remainder|rest of|majority|through`).
- **Where the cut falls:** the boundary between p.13 (Claw names himself) and p.14 (the "same kin" reveal) sits between en-WP's two episode summaries. If ep 2 opened on p.13, the share would be 6 pages and START would stay 3. The assignment of p.13 to ep 1 rests on en-WP naming Claw in ep 1's last line. The pages say the name falls on p.73. That is good, but still an inference. It deserves one clause in the note.
- **END:** END 6 is right under A8 (ch 6 is the last chapter in running order). The repair's `why` cites "A4" for END, but A8 is the rule that governs it. `sliverEnd` against the new ep 3 START 7 gives no owned tail, so A47 does not move END.

**6. NOTE. Episode side (en-WP via the MediaWiki API), every quote matched the wikitext.**

| series | episode | opens | closes |
|---|---|---|---|
| Project ARMS | 1 (Vibrations; stored 1-3) | Ryo's past surgery | "Katsumi is soon taken hostage by a member of the Egrigori named Claw." |
| Project ARMS | 2 (Trance; stored 3-4 bulk = 4) | "Claw reveals that Ryo is the same kin as Hayato." Katsumi frees herself. | "…he declares that Hayato is his comrade in arms." |
| Project ARMS | 3 (Nightmare; stored 5-7) | "Both Ryo and Hayato sense that there might be another teen with ARMS technology at the school." | the twins capture Maya as bait |

- The ja-WP Claw quote, the Shogakukan contents quote (vol 1 = ch 1-10, ch 3 共振 through ch 7 蠢動) and the MangaDex page counts all check.
- **Not a quote:** MangaDex shows 18, 19, 19, 18 and 18 pages for ch 3 to ch 7. The listed "quote" string for that source is the author's paraphrase of API fields. It will not grep, and should be labeled a listing.

**7. NOTE. Reading the pages.**
- Every page the verdict names agrees on the Chinese copy, with identical printed folios.
- The English line "Partners? Let's go find those other ARMS guys together!!" has no word-for-word match on p.132. The last panel there is Hayato's 「不過試試看吧，找尋剩下的同伴」, with the same beat and the same last page. Do not quote the English line as the Chinese edition's.
- Lettering differs by edition. The Chinese copy supports where the beats fall, not the English wording.
- I did not re-fetch the English pages, as instructed, so the English quotes are unchecked by me.

**8. NOTE. Wording against the rules.**
- **Clean:** bare `4` is earned. Ch 4 was paged through on the English copy, and I paged through it on the Chinese copy (p.79-96). No "not adapted" clause sits in the sentence; the "p.1-13 are ep 1's" line is correctly in a note.
- **Internal consistency:** nothing contradicts. The finding, rows, repairs and `shows` lines agree on every page and printed number.
- **Cluster seats:** the ep 2 START and END repairs and the ep 3 START and sentence repairs form one cluster. That is the one place a half-applied write would collide.

**9. NOTE. Label, confidence and flags.**
- **Type and confidence:** ep 2 stays canon (no type change proposed). Medium confidence is right and should not rise.
- **Fan-scan flag:** the flag "Fan scan only … a second check is owed" is now partly answered. The chapter side now rests on two independent copies of different editions: Viz's English edition (mangakatana) and a Traditional Chinese edition (twbzmg, DM5 watermark, baozimh banner, images on s1.bzcdn.net), both fan scans. The second copy was read by a verifier, not the author.
- **Flag update:** it should read "fan scan only; a second edition (twbzmg, Chinese) confirms every boundary page". It stays medium because no publisher page or Sean's own read has seen it.
- **`could_not_reach`:** the mangakatana ch 5 and ch 6 entry can be closed for ep 2. The Chinese copy has now read printed p.109, 110, 112, 113 (ch 5) and p.116-120, 122-127, 129, 131 (ch 6). It also answers "where ch 6's home scene ends": it is p.1-2, then the police at p.3-4.
- **Refusal entry:** the mangakatana entry gives one address, not the two-address pair. The host stopped answering rather than refusing, so there is no refused address to record; say so.
- **Dates:** the lineages print "read 2026-12-17", which is the brief's own template and the UTC date. My local date for these reads is 2026-12-16 (UTC 12-17). Mine should read `fan scan: uploader not shown (DM5.com watermark), www.twbzmg.com (images on s1.bzcdn.net), read 2026-12-16`.

**10. NOTE. Not read.**
- The stored DB rows for ep 1, 2 and 3 were not read. I relied on the context file and the batch 17 output, so origin and `air_date` are unchecked.
- I did not check the tameshiyo quote.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/project-arms.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch17/out/project-arms.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts`
- `/Users/sean/Projects/mangamapper/docs/rules.md`

<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as they stood after call 40 -->

# Second read: hajime-no-ippo-the-fighting ep 102, kingdom ep 44 (ep 16 not settled, one note)

## Hajime no Ippo: The Fighting

### Fetch note
- `web.archive.org/robots.txt` answered 404 (no restrictions).
- I read the archived `ippo.fandom.com/robots.txt` (2024 capture). It names no Anthropic agent, only `User-agent: *` with sitemaps. The verdict never read this file, only the live one, which was challenged. It does no harm, but the verdict should say that it was read.
- The archive refused nothing, but it dropped my connection on and off ("Failed to connect"). Retries a few seconds apart worked.
- I fetched these with a plain `curl` client under a descriptive name: Episode_26_(Season_2), Chapter_416 to 420, Episode_1_(Season_3), and the NTV page.
- NTV: the `ntv.co.jp` robots file is `Allow: /` for everyone. The live story page redirects to a 404 (`https://www.ntv.co.jp/ippo/newchallenger/story/26.html`). The archived copy is Shift_JIS.

Series: hajime-no-ippo-the-fighting

| ep | stored | verdict | verifier |
|---|---|---|---|
| 102 | canon, "416-420 (page-split)", START 416, END 420, writer manual, ruling A3 | "416 (p.1-19), 417 (p.1-15), 418 (p.1-5, 16-17), 419 (p.16-19), 420 (p.1-15, 19)", no repairs | sentence and quotes hold. Two overclaims, one route question (points 1 to 3). |

### Points
1. **SHOULD FIX: NTV is claimed for all five chapters, and it covers three.** I read the archived NTV synopsis. It has the spring schedule and Miyata's grab (416), the Dempsey Roll as a fatal weakness (417), the faster Dempsey Roll, and Kamogawa deciding to rebuild it (420).
   - It has nothing that I can tie to 419, which is the Shimabukuro video and the "similar fighter" talk. The 419 p.16-19 share rests on the wiki's field alone.
   - Edit the `finding` and the `summary`. Replace "places events from each of 416-420" with "places events from 416, 417 and 420 (and the Dempsey Roll training of 418); 419 rests on the wiki field only". Edit the NTV `shows` the same way: it says "(418/419)", and the quote does not name 419.

2. **SHOULD FIX: the NTV archive read falls outside the ruling's words.** Sean's 2026-12-16 route covers a live host that answers a challenge, a 403 or a country block.
   - NTV's live page is not refused. It is gone (404) and its robots allow reading. The lineage line says so honestly.
   - This source is what gets the list past "medium needs two kinds of page", because without it only one lineage (Wiki Ippo) is left. So the route question matters.
   - Add a flag for Sean: "the second kind rests on an archived copy of a page that is gone, which is not one of the ruled cases". If he does not accept it, the list falls back to `could_not_settle`.

3. **SHOULD FIX: the page numbers for 416 and 417 rest on the episode field alone.**
   - My fetch of Chapter_416 shows "Episode Round 26 ( Season 2 )" with no pages.
   - Chapter_417 shows "Round 26 ( New Challenger )" with no pages. That capture is from 2023, and it is the older page style.
   - So "416 (p.1-19)" and "417 (p.1-15)" have no chapter-page confirmation.
   - The `finding` does say that no page is given there. Add one clause: "416 and 417 pages rest on the episode field alone".

4. **NOTE: quotes and the 418/419 disagreement check out.**
   - Every Wiki Ippo quote appears word for word: the episode page, the Chapter 418, 419, 420 and 416 pages, and Rising ep 1.
   - The ep 102 date (June 30, 2009) matches.
   - 418 shows p.16-19 on the chapter page against p.16-17 on the episode page. 419 shows p.15-19 against p.16-19. The verdict keeps the narrower pages and says so. That is conservative and honest.
   - The `finding` says the five chapters are "not whole". The 20-page chapters with p.1-19 and p.1-15 leave pages unadapted, but only the wiki's range says so (absence, not a quote). The remark already hedges this.

5. **NOTE: no conflicts.** START and END (416 and 420) still hold. The repairs list is empty and correct. Ep 103's own sentence ("418 (p.7-8), 419 (p.11-14)") is consistent with the archived Rising ep 1 page. The ruling A3 value for ep 102 is Sean's own stored sentence. The verdict replaces its "(page-split)" word, and that is the ask. `hold.py` printed "ok".

6. **Missing ask, NOTE.** None needed. The verdict already flags the ep 103 recap-sliver wording.

**Verdict: can go after the SHOULD FIX points 1 and 2.** There is no MUST FIX. The sentence is fully backed by the wiki fields at medium confidence. Point 2 is the one to put to Sean.

---

## Kingdom

### Fetch note
- `web.archive.org/robots.txt`: 404.
- Archived `kingdom.fandom.com/robots.txt` (2024 capture): it disallows SemrushBot, serpstatbot, GPTBot, Google-Extended, ImagesiftBot and others. It names no Anthropic agent. The verdict's claim holds.
- `programming-cafe.com/robots.txt`: 200, and the page read live is fine.
- `www9.nhk.or.jp`: the verdict says the live host answers 403, so it read the archive. That is inside the ruling. I fetched `archive/06.html` of kingdom2 and the quote is there word for word.
- Wiki fetches succeeded: Episodes 44, 45, 43 and 48; Chapters 74 and 184; and Episode 16 for the 16 note.
- I did not fetch Chapter 75 or the ch 98-100 pages.

Series: kingdom

| ep | stored | verdict | verifier |
|---|---|---|---|
| 44 | canon, "74, 184-185", START 184, END 185, graft note on 74-82 | "74 (Kou attending the king at night), 184-185"; rows 74 `moved_scene`, 184 and 185 `whole`; no repairs; medium | the 74 row is an honest scene row, and the quotes hold. The `whole` rows for 184-185 are unsupported (point 1). |
| 16 | canon, "48, 96-100" | `could_not_settle` | not mine to settle; one note below. |

### Points
1. **SHOULD FIX (bordering on MUST): 184 and 185 are read `whole` with no whole-chapter quote, and the verdict dismisses the neighbors.**
   - The only support is the wiki's "Adapted From" field and programming-cafe's table (184 and 185 both to S2 ep 6). I fetched the table and it says so. Both list chapters touched, not size.
   - The wiki's own pages overlap. Episode 43's trivia says "This episode covers the 182nd to 184th chapters". Episode 48 has "Chapter 82, Chapter 185 to Chapter 187". So 184 appears in eps 43 and 44, and 185 in eps 44 and 48.
   - Our stored 43 ("184 (head)") and 48 ("185 (tail)") say these are pieces.
   - The remark's "scraps there and change nothing here" is not a finding. If 185's tail is in ep 48, then a `whole` 185 in ep 44 asserts that the viewer has seen it all.
   - Change: either keep "184-185" as stored and put in the reading remark "unsized: both neighbors name pieces of the same chapters", or put a `flags_for_sean` line: "wiki Ep 43 trivia says 182-184, Ep 48 says 185-187, so 184 and 185 are shared; whether ep 44 holds them whole is not shown". Do not cite "the wiki and programming-cafe both name them" as support for `whole`. Protocol wave-1 rule: "A wiki's 'chapters adapted' field lists chapters touched; it does not say each is adapted whole."

2. **SHOULD FIX: the 74 scene label is wider than what the sources join.**
   - The wiki ep 44 synopsis reads "Ei Sei spends time with Kou and asks him to tell her about his mother." NHK's synopsis for the episode names no Kou scene at all (only Sei going alone to the harem).
   - The wiki's Chapter 74 summary has Kou summoned, her shyness, the rumors, and Kou asking why she is called. It has no conversation about the mother. The verdict admits this in `finding`.
   - So "Kou attending the king at night" is a reasonable label from one wiki lineage, but the episode scene (the mother question) is not in the chapter summary.
   - The conservative edit is to drop the descriptive parenthesis and use the stored note's own word: "74 (intro)". Alternatively keep the label and mark in the remark that the match is on Kou's presence only.
   - Either way it stays a `moved_scene`, which is right.

3. **SHOULD FIX: the ep 45 `shows` claims a content the cited quote lacks.**
   - It says "the flashback proper (ch 75, 'Ei Sei tells Kou his history') is ep 45's". The quote is only "Adapted From Chapter 75 to Chapter 76". The wiki's Episode 45 synopsis I read is about Haku Ki and the merchants and has no "tells Kou". The "setup only" size claim is the author's inference, not a quote.
   - Cite Chapter 75's page for that line, or shorten the `shows` to what the quote says.

4. **NOTE: the stored note conflicts with the verdict and is only half surfaced.**
   - The stored batch-14 note says subculview: "Sei's Past 7巻74話〜8巻81話 -> S2 eps 7-9", which would not put 74 in ep 44. The verdict's remark mentions this, but `flags_for_sean` does not.
   - Programming-cafe leaves ch 74 with no episode, and the table agrees with the wiki on ch 75 (S2 ep 7, our 45).
   - Ruling A18 says "ep 22 skips 74-81 (adapted later in S2)". Putting 74's first scene in ep 44 does not contradict it. State it in a flag.

5. **NOTE: all other quotes verified verbatim.** These are Episode_44 (Adapted From and synopsis), Chapter_74 (summary lines), Chapter_184 (mother reveals her face; "Kou, who is there"), Episode_45, NHK kingdom2 06, and the programming-cafe table (74 blank; 75 → 2-7; 184 and 185 → 2-6; 96-100 and 48 → 1-16). The lineage statements are accurate, the confidence of `medium` is right, no repairs are needed, and `hold.py` printed "ok". No A1, T26 or T27 problems.

6. **Bearing on the ep 16 list (`could_not_settle`).** Nothing I read contradicts it.
   - The wiki's Episode 16 field ("Adapted From Chapter 48, Chapter 96 to Chapter 100") and programming-cafe both list chapters touched, with no size.
   - The Episode 16 page has no per-chapter note, so nothing there settles the extent.
   - The `for_sean` line "no assassination attempt preceded this episode, so ch 98's admission cannot be adapted as printed" is the author's inference. It is not a finding.

**Verdict: can go after the SHOULD FIX points.** There is no MUST FIX. Point 1 is the one to settle before the row for 184-185 is written, because it decides the reading.

---

**Close, one line per list**
- hajime-no-ippo-the-fighting ep 102: can go to Sean after the NTV points (1, 2). The route question in point 2 is his call.
- kingdom ep 44: can go after the SHOULD FIX points (1 to 3).

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/hajime-no-ippo-the-fighting.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/kingdom.json`

Used about 36 tool calls.

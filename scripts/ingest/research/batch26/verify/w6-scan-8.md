**Holds with fixes.** The episode side checks out against the fetched bytes. The END repair rests on a reading of A8 that the verdict presents as forced, and it isn't.

## Fetch note

- **Client and robots:** every request used the client name `descriptive-verifier/1.0 (research read)`. Each host's robots file came first and alone. Neither names an Anthropic agent or disallows `/entry/` or `/post/`.
  - perry-r.hatenablog.com disallows only `/api/`, `/draft/`, `/preview` and `/iframe/…`.
  - www.dancing-shigeko.com has `Allow: /`. Its sitemap gave the 第15話, 第16話 and 第17話 post addresses, as the verdict says.
- **Pages read, all HTTP 200:** perry-r entries 20120910/p2, 20120918/p3 and 20120924/p5 (episodes 15, 16 and 17), and the three dancing-shigeko posts for 第15話, 第16話 and 第17話.
- **Archive copy:** I read the NHK episode 16 page from the Internet Archive's raw copy. `web.archive.org/robots.txt` answered 404, as the protocol's archive case allows. It is labeled archive of www9.nhk.or.jp, captured 2012-11-16.
- **Not fetched:** no scan page, and no wiki page.
- **Quotes:** every Japanese quote in the verdict's `sources` for the two blogs is present in the fetched text. That covers the episode 15, 16 and 17 quotes from both. The `datePublished` of 2026-02-14 and perry-r's `published_time` of 2012-09-17T15:00:02Z also match.
- **One odd date:** the scan lineages say "read 2026-12-17", but my clock and the blog reads say 2026-12-16. The repo's own protocol also cites 2026-12-17, so this is probably a timezone or sheet-date matter. Worth a glance, not a defect I can prove.

## Point 1: the episode side (ep 16, kingdom)

**Independence.** The blogs are independent. They have different authors, hosts and years (2012 and 2026), and I found no shared phrasing between them. The NHK synopsis (which I read) has no call-up beat and shares no phrasing with either. perry-r's あらすじ is the author's own paraphrase, not NHK's. Both blogs are personal recaps, so `medium` is the right ceiling.

Order the blogs give, and what the verdict's row says for each stretch:

| series: kingdom, ep 16 | stored → verdict → verifier |
|---|---|
| granary work | stored: canon, sentence "48, 96-100" → verdict: "48 (part: Shin's granary work)" → **one** (dancing-shigeko: 信が米俵を運ぶ仕事). perry-r has only "少し後". The wiki's Chapter 48 summary says "granary", but the scan between pp.120 and 124 was not read. Verdict wording is honest. |
| 96 last scene, "news of Ryo Fui's arrival" | verdict: moved_scene, "both recaps" → **both name the arrival, but neither says ch 96.** perry-r says the palace was in uproar at the return. dancing-shigeko says 呂不韋の一団が訪れる, which is as likely ch 97's entrance as ch 96's messenger. The placement in 96 comes only from the wiki's Chapter 96 page. The note's "(both recaps …)" overstates. |
| 97 entrance with the four pillars | verdict: moved_scene → **both** (perry-r 四柱…圧倒される; dancing-shigeko 四柱の実力は、信が手を出せない). Holds. |
| 98 p.26-32 admission, "Sei holding back" | **one.** dancing-shigeko names the declaration (堂々と宣言) and 嬴政 being 大人しく. perry-r never names an admission; it says only that 政 could say nothing. perry-r's 政 "could say nothing" could equally be ch 97. Both blogs are consistent with ch 98 but only one states it. |
| 100 p.65-74 outburst + wall talk | **one each, never one blog for both.** The outburst is perry-r's comment only (蹴り飛ばしていた). The roof talk is dancing-shigeko only. One stretch joins two single-blog beats. |
| 48 p.130-132 call-up, last | perry-r: **yes**, explicitly (やがて…, closing the あらすじ). dancing-shigeko: **only by prose adjacency** (see below). |

**Is the notice the last beat in both?** It is explicit in perry-r. In dancing-shigeko the 内容 summary ends before the roof talk or the notice. Its 感想 is three themed headings (平穏な生活 / 圧倒的実力？ / 新たな戦), not a timeline. Its 新たな戦 paragraph says the roof talk happens, then that a war with Wei begins, then that conscription is on. So "last beat in both" is supported by one explicit order and one thematic paragraph. It is still the best reading, and both ep 17 recaps open on the march. perry-r 17 ("信も歩兵として参加することになった") and dancing-shigeko 17 ("信は魏に向かって…進んでいた") are quoted correctly.

**Other episode-side gaps:**
- Ten's trip to the palace with Shin is in both recaps and is placed in no chapter. The remark says so.
- The blogs differ from the scan on how Ten feels. perry-r has her glum (浮かない顔); the scan has her cheering on p.132. The row notes it.
- The roof (屋上, dancing-shigeko), balcony (wiki) and wall (scan, sentence) are three words for one scene. The match rests on content, not words.

## Numbered points

1. **MUST FIX: the END repair is not "forced" by A8, and the verdict does not weigh A8's own clause.**
   - A8 says an END is "the last mainline chapter … as its main content", and also that "a first-time out-of-order adaptation anchors truthfully at what it adapts, with the reorder annotated". By the verdict's own account, 97-100 are named by no other episode. Ep 23's stored START and END are 104 with sentence "94-96 (per fandom), 104 (part)".
   - So ep 16 is the first and only episode that shows 97-100. The second clause reads in favor of keeping 100, the stored batch-17 shape (A18 regime, A41 exemption).
   - A repair's `why` must say which ask forces it, and "the sources contradict" a stored value. No source contradicts END 100. This is a rule-choice fork (A8 versus A8's reorder clause).
   - Change the repair's `why` from "Forced by this ask" to "an A8 reading, a fork for Sean's call", and add the first-time-out-of-order clause to `for_sean`. END 48 is monotone and defensible (ep 15 END 47, then ep 16 START and END 48, then ep 17 START 49 and END 52). So the fork should be stated honestly rather than closed.
   - No gap is claimed beyond what the sources show.

2. **SHOULD FIX: the rearranged note's fate is flagged but not ruled.**
   - The note reads "Ryo Fui-faction intro (96-100, manga-later) grafted onto ch 48 aftermath … mainline resumes at 49". The last `flags_for_sean` item says the note names 99 while the sentence does not.
   - Add a proposed rewording to the flag, since notes are not repairs. For example: "chapters 96 (part), 97 (part), 98 (p.26-32), 100 (p.65-74) are moved in; 99 placed by no episode source read; mainline resumes at 49 in ep 17".
   - If END goes to 48, ep 16 no longer jumps. A41 says the annotation should come from anchors that actually jump, so say whether the note stays as a record of the graft or is retired.
   - Nothing in the sentence is contradicted by a later episode: ep 17 starts at 49, and ep 23 is stored at 104.

3. **SHOULD FIX: "Sei holding back" for ch 98 p.26-32.** The scan quotes show p.29 "Zheng waves it off, Xin sees the gap" and p.32 "Changwen restrains Xin". The p.32 beat is Shin being held back. dancing-shigeko's 嬴政 being 大人しく is Sei's meek answer. Reword the span to "Ryo Fui's admission, Sei's meek answer" or name both. Also `shows` for perry-r says "ch 98 pp.24-32" while the sentence says p.26-32. Make them agree.

4. **SHOULD FIX: the 96 row claims "both recaps" and the unverified ep 23 split.**
   - Neither blog names ch 96. Say "both recaps give Ryo Fui's arrival; placed in ch 96 by the wiki's Chapter 96 page".
   - "the rest of ch 96 is ep 23's" is stated as fact. The verdict's own flag says ep 23's page was not read. Reword to "the rest of ch 96 is named by ep 23's stored sentence ('per fandom'), not checked".

5. **NOTE: the 48-twice shape is a form the catalog already uses.**
   - `lib/coverage.ts` line 161 names it: "a unit written twice keeps the stronger touch; of two parts, a CLOSING one decides (beastars 10: '40 (part), 38, 40 (end)')". Two 48 stretches are therefore legal. A single "48 (granary work; p.130-132 the Wei call-up)" would lose the running order. The order is what lets the END come out as 48 under A8.
   - `hold.py` returns "ok kingdom ep 16".
   - The 96 and 97 rows as unsized `moved_scene` are what the evidence supports. The blogs give no size and the chapter pages were not read for 96 and 97.
   - No clause in `sentence_after` says what is not adapted. Absences ("placed by no episode source read") are in notes and `finding`, as the protocol wants.

6. **NOTE: the first 48 stretch is thin.** "Shin's granary work" is placed in ch 48 by the wiki's Chapter 48 summary and by dancing-shigeko, with the scan page span unread (pp.121-123). It is a part word resting on a chapter quote and an episode summary together, so it passes. It is the weakest stretch, and the run sheet doesn't list it.

7. **SHOULD FIX: the run-sheet entry.**
   - It is checkable: the five scenes are named with pages. But the protocol wants one thing to look for per entry, and this one holds five.
   - It doesn't say whether an account alone opens the page or a paid plan is needed.
   - It doesn't ask to confirm the order the verdict rests on (the roof talk before the notice, the outburst before the wall talk) or the first stretch (the granary).
   - Add a sixth item: "the order of the court block against the call-up, and whether the granary scene is in the episode". Split or label the entry per page, and say account versus paid.

8. **NOTE: confidence, flags and labels.** `medium` is right. `fan scan only` is present in `flags_for_sean`, with a second check named. The lineages carry "fan scan: … read" and "archive of …" labels. One wording point: the `finding` says the chapter side "rests on a fan scan alone", but the wiki chapter pages also state the scenes. The page map and sizes are scan-only, so "the page map rests on a fan scan alone" would be exact, as the flag already says. `for_sean` is a clear fork: the 100 versus 48 choice, a recommendation, and the unplaced list. It should carry the A8 clause from point 1.

Files: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/kingdom.json`; my fetched copies are in `/private/tmp/claude-501/s/476717970923/scratchpad/fx/`.

# My Hero Academia (split a, eps 1-64) — RM81 wave 2 verdict, adversarial read

No END, type or retire is refuted, but two things must be fixed before it lands: ep 61's START 117 is not shown, and ep 37's repaired list as written moves its continue from 68 to 67. Every quote I fetched is on its cited page; no page refused.

| ask | row (stored → verdict → verifier) | kind | result | why, with the URL and words |
|---|---|---|---|---|
| 24 | ep 61 — stored: canon, END 120 [117] {117 (p10-15), 118, 119, 120, 121 (p1-9)}; the ruling itself holds START 118 → verdict: END 121, START 117 → verifier: END 121 holds; START 117 is not shown | change | END: HOLDS. START: REFUTED at high | **END.** Wiki API `Episode 61`: 「[[Chapter 121]] (p. 1 - 9)」; `Chapter 121`: 「[[Episode 61]] <small>(p. 1 – 9)</small>」. `https://programming-cafe.com/amazon/primevideo/anime/anicomi-heroaca-list/`: 「第61話 デクVSかっちゃん2 … 118 第14巻 119～121」. Ep 61 track: 20:01 「爆豪は４日間 緑谷は３日間の寮内謹慎！」, 22:19 「爆豪 仮免の補習どうすんだ？」, 22:39 「シュートスタイルさ…」. Nine pages, so A47 does not hold it back; `sliverEnd` returns 121 (substantive, 9p). **START.** See note 1. |
| 59 | ep 60 — stored: canon, END 117 [113] {113 (p17), 114, …} → verdict: START 114 → verifier: sound | change | HOLDS WITH NOTE | `Chapter 113` (17 pages): 「[[Episode 59]] (p. 1 – 16) / [[Episode 60]] (p. 17)」. programming-cafe: 「第60話 … 114～117」. Track 00:01 「ヒーロー仮免許取得試験が 終わり―」, title music at 00:27. `sliverStart` returns 114 (scraps, 1p). Note 3: ep 59's continue moves. |
| 60 | ep 62 — stored: canon, END 122 [115] {115 (p1-14), 121 (p10-17), 122} → verdict: START 121 → verifier: right under A12 | change | HOLDS | A12 today: "START is the first ON-TREND chapter. A far-earlier relocation … never becomes start_chapter", scoped to "an opener that PRECEDES on-trend content in the same episode". Track: Twice block 00:08–09:17 (「大事なのは 自分が誰なのか よく知ることだ」 to 「（オーバーホール） 大の大人が何人もそろって―」), then ch 121 at 10:56 「みんな いいか？」 and 11:09 「（物間）２名！ そちら仮免落ちが」. programming-cafe: 「第62話 … 第13巻 115 第14巻 121～122」. Same shape as the stored ep 126 (295 [294] {220 (p.1-11), 294 (p.8-17), 295}). `sliverStart` returns 121 (not-preceding). The walk: note 2. |
| 27 | eps 60, 62 rearranged — stored: {113-122} → verdict: {115} → verifier: the fact holds; two wording tensions | change | HOLDS WITH NOTE | `Chapter 115` (17 pages): 「[[Episode 60]] (p. 15 – 17) / [[Episode 62]] (p. 1 – 14)」. Ep 60 track: Tartarus 09:59–10:16 (「けじめをつけるだけさ」 「オール･フォー･ワン」), after the Toga scene. Note 5. |
| 26 | ep 58 — stored: filler, graft{null} → verdict: divergence{null}, graft retired (A45) → verifier: the retire is proven; the replacement is a shape choice | change | HOLDS WITH NOTE | Wiki: 「adapted from = ''[[My Hero Academia: Two Heroes]]''」. ja-WP (rev 2026-12-11): 「本作の宣伝も兼ねたオリジナルアニメ「特別編・愛で地球を救え！」が放送された」. en-WP season 3: "In this anime-exclusive story taking place before the summer training camp". programming-cafe: empty cell. Track 04:35 「状況判断力 対応力を 鍛える訓練を行ってもらう」, 08:41 「ヴィランが死んでる」. Note 6. |
| 46 | ep 32 — stored: filler, graft{null} → verdict: divergence{null}, graft retired → verifier: as ask 26 | change | HOLDS WITH NOTE | Wiki `Episode 32`: no `adapted from` field. ja-WP: 「それぞれの職場体験{{Efn2\|name="aniori"\|アニメオリジナルエピソード}}」. en-WP season 2: "Anime-original episode showing what some of the other characters did during their internships". Ep 32 track opens 「保須事件から２日」 and closes 21:24 「フロッピーは免許こそないが もう立派なヒーローだ」; ep 33 opens 00:01 「短い間でしたが お世話になりました」, which is ch 58's first scene. programming-cafe's 「第32話 … 58」 is a dissent the tracks refute. Note 6. |
| 73 | ep 39 recap move — stored: keepFrom true → verdict: keepFrom false → verifier: a record-only edit, no row moves | change | HOLDS WITH NOTE | Track 12:22 「ここが 君のヒーローアカデミアだ」. Wiki: 「[[Chapter 49.5]] (partial) / Season 1 / Season 2」. en-WP: "…while reminiscing about the main events of the previous seasons." Note 7. |
| 7 | ep 64 divergence record (batch 10) — stored rows: filler, recap{the series so far (…)} only → verdict: retire → verifier: sound | retire | HOLDS | `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/applied/batch-20-waves-9-16.ts:596` holds the `recap(…, 64, 'divergence', …, false, …)` entry as quoted. `/Users/sean/Projects/mangamapper/scripts/ingest/history/rekind-recaps.ts:37` is the delete `if (!m.keepFrom && cur)`. The header comment reads "old row is deleted unless keepFrom" (line 588; "The" sits on the line above). |
| 25 | ep 39 partial{49.5 (partial) + recap} record (batch 12) — stored rows: filler, graft{49.5} + recap → verdict: retire → verifier: sound | retire | HOLDS | `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/applied/batch-21.ts:31` holds `{ episode: 39, deletedKind: 'partial' }`, "replaced by graft{49.5} weight sliver…", `ruledBy: 'Sean'`. `/Users/sean/Projects/mangamapper/scripts/ingest/history/batch21-apply-wave2.ts:26` is its delete entry. `Chapter 49.5`: 「pages = 2」, 「[[Episode 39]]」. Track 09:20 「ふだんとは違う 女子の新たな魅力を―」. |
| repair | ep 22 — stored: canon, 38 [36] {36-38} (afg), continue 38/open → verdict: 37 [36] {36, 37, 38 (p.1-2)} manual + partial{38} → verifier: A47 holds as written | repair | HOLDS | Wiki `Episode 22`: 「[[Chapter 38]] (p. 1 - 2)」; `Chapter 38`: ep 22 p.1–2, ep 23 p.3–19. programming-cafe: 「第22話 … 第5巻 36～37」, 「第23話 … 38～40」. Two lineages, page-marked, two pages, ep 23 starts on 38. `sliverEnd(…, 38, 38)` returns 37 (owned-tail). The continue value stays 38; its kind goes from stored open to derived END + 1. |
| repair | ep 51 — stored: canon, 99 [97] {97-99} (afg) → verdict: 99 [98] {97 (p.16-19), 98, 99 (p.1-17)} manual → verifier: sound | repair | HOLDS | Wiki `Episode 51` as quoted; `Chapter 97`: ep 50 p.1–15, ep 51 p.16–19. programming-cafe: 「第51話 入れ寮 … 98～99」. `sliverStart` returns 98 (scraps, 4p). Eps 50 and 51 keep 97/open and 99/open. |
| repair | ep 52 — stored: canon, 101 [99] {99-101} (afg) → verdict: 101 [100] {99 (p.18-19), 100, 101} manual → verifier: sound | repair | HOLDS | Wiki `Episode 52` as quoted; `Chapter 99`: ep 51 p.1–17, ep 52 p.18–19. programming-cafe: 「第52話 … 第12巻 100～101」. `sliverStart` returns 100 (scraps, 2p). |
| repair | ep 37 — stored: canon, END 67, no START, no list → verdict: START 62, list 61 (p.16-19), 62, 63 (p.1-6), 64 (p.18-19), 65, 66 (p.1-2), 67 (p.18-19) → verifier: the pages hold; the list as worded breaks the continue | repair | HOLDS WITH NOTE (blocking wording) | Wiki `Episode 37` as quoted. programming-cafe: 「第37話 … 第7巻 62 第8巻 65～66」. Track 19:12 「緑谷･爆豪チーム 条件達成」, 19:19 「演習試験の全演習 終了」, 21:06 「（義爛）死柄木さん」. `sliverStart` returns 62 (scraps, 4p). Note 4. |
| repair | ep 25 — stored: canon, END 44, no START → verdict: START 42, {42 (p.13-19), 43, 44} → verifier: sound | repair | HOLDS WITH NOTE | Wiki `Episode 25` as quoted; `Chapter 42` (19 pages): ep 24 p.1–12, ep 25 p.13–19. programming-cafe: 「第25話 … 42～44」. Seven pages, START 42. Note 3: ep 24's continue moves. |
| repair | eps 18, 21, 29, 33, 38, 63 — stored: canon, END only (30, 35, 53, 59, 70, 124) → verdict: STARTs 29, 35, 51, 58, 68, 123 with lists → verifier: sound | repair | HOLDS | Wiki fields: 18 = 29, 30; 21 = 35; 29 = 51–53; 33 = 58, 59; 38 = 68, 69, 70 (p. 1 - 6); 63 = 123, 124. programming-cafe: 29～30, 35, 51～53, 58～59, 68～70, 「第巻 123～124」. The walk reads the same value on all six. |
| 21 | ep 50 — stored: canon, 97 [95] {94 (p18-22), 95, 96, 97 (p1-15)} → verdict: keep → verifier: sound | keep (sampled) | HOLDS | Wiki `Episode 50` as quoted; `Chapter 94`: 「pages = 19 / 22 (Volume)」, ep 49 p.1–17, ep 50 p.18–22. programming-cafe: 「第50話 … 94～97」. Five pages is exactly the scrap ceiling; `sliverStart` returns 95 (scraps, 5p). |
| 33 | ep 38 — stored: canon, END 70 → verdict: keep → verifier: sound; one phrase wrong | keep (sampled) | HOLDS WITH NOTE | `Chapter 70`: ep 38 p.1–6, ep 40 p.9–19. programming-cafe: 「第38話 … 68～70」, 「第40話 … 70～71」. `sliverEnd(…, 70, 70)` returns 70 (substantive, 6p). The finding's "the finale's tail stands besides" does not apply: ep 40 is anchored and starts on 70, so only the six-page count holds the END. |
| flag 3 | ep 35 — stored: canon, 64 [63] {61 (p.13-15), 63 (p.6-19), 64 (p.1-15), 66 (p.3-10), 67 (p.2-5)} → verdict: "END would be 67 today", your call → verifier: accurate by the letter; one candidate missing | flag | HOLDS WITH NOTE | `sliverEnd` on that list: END 67 with ep 36's START 66 returns 67 (next-not-on-end). The census is silent on the stored 64 (tail-not-end). Note 8. |
| flag 4 | `lib/sliver.ts` START sizing → verdict: a lead equal to START is never sized → verifier: true | flag | HOLDS | `/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts`: `if (leadNum === start) return { start, lead, leadChapter: null, pages: 0, reason: 'lead-is-start' };`. `audit-ui-truth.ts` skips `anchor_start_offtrend` when the row or its predecessor is annotated rearranged. Stored ep 60 (START 113) and ep 62 (START 115) both return lead-is-start. |

## Notes for landing

1. **Ask 24, START: put 118 back or put it to Sean; 117 is one lineage on a double-counted page.**
   - The ruling as stored says START 118. The finding says "START 117 holds" and `value_after` flips the ruling to 117 without calling it a change.
   - The wiki gives ep 60 「[[Chapter 117]] (p. 1 - 10)」 and ep 61 「(p. 10 - 15)」: page 10 is claimed by both, so the first-time share is p.11–15, five pages.
   - The tracks show why: ep 60 ends at 21:44 on 「戦えや」, and ep 61's cold open replays 「ずっと考えてた」 to 「戦えや」 at 00:01–00:38. The new material is 00:38–01:17 and 03:13–03:45; ch 118 opens at 03:47 with the security bot (the wiki's `Chapter 118` summary).
   - programming-cafe opens ep 61 on 118, yet it keeps five-page leads elsewhere (ep 50 「94～97」, ep 27 「46～48」), so its omission of 117 is a real dissent.
   - A10 reads "at most 5 pages, or … cold-open/recap … wording": five first-time pages plus a replay gives 118.
   - To land 118 past the census the list must read `117 (p.11-15; p.10 replayed as the cold open), …`; `sliverStart` then returns 118 (scraps, 5p). The stored `117 (p10-15)` returns 117 (substantive, 6p).
   - What would settle it: the page of ch 117 where 「戦えや」 falls, from a scan.
   - This is flag 4's own class: with START 117 the lead equals START and the census cannot size it.

2. **What the walk reads after the eps 60–62 changes** (simulated through `lib/coverage.ts` on the context's rows, no database).

   | ep | stored continue | after |
   |---|---|---|
   | 59 | 113 / open | 114, derived, nothing stored |
   | 60 | 117 / open | 117 / open |
   | 61 | none (walk 121, derived) | 121 / open, "Ch 121 partially adapted" |
   | 62 | 123 / walk, "Skips ch 116-120, previously adapted in ep 60, 61" | the same |

   - Ep 61's 121/open is the value the overtaken batch-12 continue held ("ends inside 121 p1-9").
   - On screen ep 62's START changes from 115 to 121: `src/lib/mapping.ts` shows the stored START first.
   - Ch 115 is then finished by no row in the index, since both shares are page-ranged. No row's note reads it, so nothing wrong shows.
   - If Sean keeps START 115 on ep 62, the walk values are identical; only the displayed START differs.

3. **Two neighbors move that the verdict does not name.**
   - Ep 59 (afg, {111-113}): its continue drops from 113/open to 114 once ep 60 starts on 114. The wiki has 「[[Chapter 113]] (p. 1 - 16)」 for ep 59. A list `111, 112, 113 (p.1-16)` at the manual tier keeps 113/open; otherwise the reader skips one page. Either is defensible; it should be chosen, not silent.
   - Ep 24 (afg, {40-42}): its continue becomes 42/open once ep 25 starts on 42. That is true (wiki `Episode 24`: 「[[Chapter 42]] (p. 1 - 12)」) and an improvement.

4. **Ep 37's list must say that it closes ch 67.**
   - As written, `67 (p.18-19)` reads as an open share: ep 37's continue goes from 68 (today, derived) to 67/open "Ch 67 partially adapted".
   - Ask 45's own finding says "Ch 67 is finished in ep 37 and ep 38 opens on 68"; the repair contradicts it.
   - `67 (p.18-end)` or `67 (closing pages, p.18-19)` makes the walk read 68; I ran both. Wave 1's curation set the same precedent on Attack on Titan ep 77.
   - The repair is worth landing: with it, eps 35 and 36 stop reading "Skips ch 62 / 65, not adapted in later ep" and read "not adapted until ep 37".
   - The list takes `64 (p.18-19)` from the chapter page; the episode page says p.17–19. This wiki double-claims boundary pages routinely, so say "p.17 also ep 36's" in the row's note.

5. **Ask 27: two tensions in the narrowed annotation.**
   - The value keeps episodes [60, 62], but its own note says ep 60 airs 115's pages "in running order". After the START changes neither row's anchors jump; only ep 62's list lead does. Whether ep 60 keeps an "Out of order" record is Sean's call.
   - Asks 47 and 48 keep zone-style values (`60-67 (+34.5)`, `46-50 (+57 p.4)`) under the same A41 sentence. By ask 27's reading, ask 48 would narrow to the moved pieces (47, 57). One convention for the field.
   - No audit depends on the old span: the exemption keys on the episode, not on `chapters`.

6. **Asks 26 and 46: the graft retire is proven; divergence{null} is a choice.**
   - It passes the gate (`annotationProblem` has no chapters rule for divergence), and the retirement key is (series, episode, kind), so nothing else is blocked.
   - `/Users/sean/Projects/mangamapper/docs/labels.md` marks `divergence` `[look]` and counts 282 on filler rows; these add two more that say only what the filler type says.
   - The alternative is to retire the graft and put nothing in its place. Ep 104 is the in-series precedent for divergence.

7. **Ask 73: nothing reads `keepFrom`.**
   - Only `rekind-recaps.ts` consumed it, and that has run. The stored pair already composes to today's rows: 73 kept the partial, 75 deleted it.
   - With keepFrom false, ask 75's `deletedKind: 'partial'` deletes a row 73 says was never kept. If the change lands, 75's reason should say it carries the graft{49.5} replacement.

8. **Ep 35's END: three candidates, not two.**

   | END | basis | walk reads |
   |---|---|---|
   | 64 (stored) | the bulk | 64 / open |
   | 66 | furthest share that is not a scrap (p.3–10, eight pages) | 66 / open |
   | 67 | the letter of A4 and `sliverEnd`, on four pages | 67 / open; eps 35, 36, 37 all END 67 |

   Ep 34's `67 (p.1-2)` has the same letter-reading, but its stored note calls it pulled-forward framing.

9. **Mechanical scan.** I ran every wiki episode page 17–66 against the stored STARTs and ENDs under A10 and A47. It finds exactly the verdict's set (eps 22, 51, 52, 60, 61) plus the interleave rows A12 governs. No repair of this class was missed, and all 27 `value_stored` strings match the context character for character.

10. **Lineages.** programming-cafe is independent of the wiki: they differ on eps 32, 37 and 61, and it has its own slips (「第巻」 on ep 63). en-WP is used only for sentences the wiki lacks.

## Summary

Nineteen rows attacked: one component refuted (ep 61's START 117), nine hold with notes, the rest hold clean, including both retires and both sampled keeps.
Fix before it reaches Sean: ep 61's START (note 1), ep 37's closing words (note 4), and the choice on ep 59's continue (note 3).
No page refused, so there are no could-not-reach pairs; `programming-cafe.com/robots.txt` allows the list page and `raw.githubusercontent.com/robots.txt` answers 404.
Not read: the database (stored notes, origins, air dates, `episode_chapters` rows, which the list repairs must also reach), animefillerguide (the claim that its chart copies the wiki), the changelog cites, any scan.
About 41 tool calls; downloads removed; no repo file changed. The walk simulations are `/private/tmp/claude-501/s/818849672816/scratchpad/rm81w2/verify-mha-a/walk.ts` and `/private/tmp/claude-501/s/818849672816/scratchpad/rm81w2/verify-mha-a/walk2.ts`.

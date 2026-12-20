# Naruto (split a, eps 37-100) — RM81 wave 2 verdict, adversarial read

No END is refuted, but three page claims are, and each would write a wrong value: ep 87's "152 (p.1-18)", ep 67's "114 (p.1-18)", and ep 94's START 166. A fourth, ep 57's START 96 with `rearranged`, passes the gate only because its list is written in screen order. Every quote I checked is on its cited page (146 Narutopedia and subtitle segments, the ja-WP, en-WP and listfist lines); one page refused, a robots file.

How I read each kind of source:
- **Narutopedia:** `https://naruto.fandom.com/api.php?action=query&prop=revisions&rvprop=content|timestamp&rvslots=main&format=json&titles=<page>`, cited below by page title.
- **Track:** the Hulu Japanese file for that episode under `https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/subtitles/anime_tv/NARUTO/`.
- **Scan:** `https://hot.planeptune.us/manga/Naruto/<chapter>-<image>.png`, through `wcget.py` on the wave's clock.

| ask | row (stored → verdict → verifier) | kind | result | why, with the URL and words |
|---|---|---|---|---|
| 2 | ep 87 — stored: canon, END 151 [151] {151} v17 → verdict: END 152 [151] {151, 152 (p.1-18: …)}, "152's last two pages, the palm mark, open ep 88" → verifier: END 152 holds; ch 152 is whole here | change | END: HOLDS. "p.1-18" and the open END: REFUTED | Scan `0152-019.png` is folio 165 and the chapter's last story page: "Congratulations for getting this far on your own!", "Shall we try something out...?", "Give me your right hand.", the brush on the palm, "What is it?". `0152-020.png` is not story: "The World of Kishimoto Masashi, My Personal History, Part 26". Ep 87's track holds that page line for line after the quoted 20:19: 20:34 「自力で よくここまで来たのう」, 20:47 「そうだ ちょいと試してみるかのう」, 20:52 「右手 貸してみ」, 21:03 「なんだ これ？」. Ep 88's 03:37-05:22 is ch 153: `0153-001.png` is the title page "Number 153: The Searchers!!", `0153-002.png` (folio 168) has "There you go..." "Look.". Narutopedia `The Searchers!!`: "The mark on Naruto's hand is meant to give him a focal point". Note 1. |
| 21 | ep 67 — stored: canon, END 114, no START, no list → verdict: END 114 [113] {113, 114 (p.1-18: …)}, "114's p.19-20 ('Commence operation!!!') open ep 68" → verifier: START 113 holds; ch 114 is whole here | change | START: HOLDS. "p.1-18" and the open END: REFUTED | Scan `0114-019.png` is folio 123: "Commence operation!!!". `0114-020.png` is not story: "Meet Kishimoto Masashi's assistants, part 5". Ep 67's own last line is 20:49 「《作戦開始》」, which the verdict does not quote (it stops at 20:17 「合図だ」). Ep 68's 01:38 「作戦開始」 re-shows it. START 113: ep 67's 01:56 「無駄に遅れてきたわけじゃないさ」 is first-time, not re-shown. Narutopedia `Sasuke's Taijutsu…!!` (ch 112) ends "Kakashi promises that there was a good reason for why they were late". It is a scrap either way. `0113-001.png` (folio 87): "The third eye... there's no mistake, it's that jutsu!!" = 02:17-02:20. Note 2. |
| 4 | ep 94 — stored: canon, END 167 [165] {165, 166, 167} v19, continue 168/walk → verdict: START 166, {165 (closing pages, p.15-19: …), 166, 167} → verifier: the share starts on p.14, so the stored START 165 stands by A10's letter | change | END: HOLDS. START 166: REFUTED as written | Scan `0165-014.png`: after "Shizune, you take four-eyes." "Orochimaru is mine.", the page's last tier reads "...But before that... I need Tsunade to do something about my condition...", "...That medicine will probably affect you for several more hours.", "I'll just have to make do...". Ep 93's track ends 20:35 「大蛇丸は わしがやる！」. That tier is first shown in ep 94: 02:42 「…と その前に綱手に この体を どうにかしてもらいたいんだがのう」, 02:48, 03:00 「これで やるしかねえか」. `0165-015.png` (folio 62) is "Hey! What about me?" at 03:07. The chapter has 19 images. Note 3. |
| 19 | ep 57 — stored: mixed, END 96 v11, no START, no list → verdict: END 96 [96] {96 (its opening: …), 95 (p.6-12: …)} + rearranged {95 (p.6-12)} → verifier: the facts hold; the START does not come out of A10 | change + repair | HOLDS WITH NOTE (blocking: START and shape) | Scan `0095-006.png` (folio 92): "Half a day earlier, in the Land of Wind...", "...Good job, Baki." `0095-012.png`: "Gaara, this mission... its success depends heavily on you..." "I know." `0095-013.png` is Naruto in the sewer. So the scene is seven pages. Ep 57 15:32 「ご苦労だな バキよ」 to 16:48; ep 56's track has no line with バキ or 風影. Ep 57 ends 20:43 「あそこに連れてくのが 1番じゃわい」; ep 58 02:41 「こいつ よく寝るなあ」. Narutopedia `He Flies! …`: 「\|chapters=95, 96」. Note 4. |
| 20 | ep 62 — stored: canon, END 105 v12 → verdict: END 104 [103] {103, 104} → verifier: sound | change | HOLDS | Narutopedia `A Failure's True Power`: 「\|chapters=103, 104」; `Hit it or Quit it…`: 「\|chapters=105, 106」. Ep 62's last line is 20:50 「勝者 うずまきナルト」; ep 63 opens 01:55 「や やったああああ～！」. Scan `0105-001.png` (folio 107): the title "Number 105: The Great Flight!!" and a wordless panel of Genma between the two; `0105-002.png`: "Naruto won!" "Yes!" "What a great battle!!". listfist (`https://listfist.com/list-of-naruto-episode-to-chapter-conversion`) dissents, 「103 \| 104 \| 105」. |
| 13 | ep 80 — stored: canon, END 138 v16 → verdict: END 139 [138] {138, 139} v16 → verifier: sound | change | HOLDS WITH NOTE | Narutopedia `The Third Hokage, Forever…`: 「\|chapters=138, 139」; `That Person's Name is…!!`: "Two days after the failed Konoha Crush, a funeral for the Third Hokage is held." Track 12:29-12:34; 20:33 「とりあえず壊滅は免れたものの 被害は甚大のようですね」 to 20:56 「まるでないよ…」 = scan `0139-001.png`: "They've escaped complete annihilation…" to "No... none at all." listfist agrees, 「138 \| 139」. Note 9. |
| 6 | ep 98 — stored: mixed, END 174 [172] {172, 173, 174} v20 (the ruling says v19), continue 175/walk → verdict: {172, 173 (its opening: …), 174 (p.1-7: …)}, v20 → verifier: sound | change | HOLDS WITH NOTE | Track: Iruka's lunch 15:31-17:19 (16:23 「三代目をはじめ 多くの優秀な忍を失って」), Lee's diagnosis 17:26-20:50. No line names チョウジ or アスマ. Scan `0174-007.png`: "All right! Here I come!"; `0174-008.png` (folio 54): "You're lucky Choji...". Narutopedia `Those Suffering`: "The part of Team 10 having lunch was adapted to episode 107". Notes 4 and 6. |
| 7 | ep 98 continue — stored: 175/walk → verdict: 174, "lands as a release" → verifier: the walk gives 174 with no hand-set value | change | HOLDS WITH NOTE | Simulated on the context's rows through `lib/coverage.ts`: stored list gives 175; ask 6's list gives 174/open, "Ch 174 partially adapted". Note 6. |
| 14 | ep 100 — stored: mixed, END 180 v20, no START, no list → verdict: END 180 [179] {179 (its Lee scenes, p.11-19: …), 180} → verifier: sound; the page label is the image number | change | HOLDS WITH NOTE | Track 03:58 「分身の術！」, 04:06 「変化の術！」, 04:48 「あのとき初めて ガイ先生に出会ったんです」; no line with サスケ, 大蛇丸 or 呪印. Scan `0179-011.png` (folio 158): "Bunshin no jutsu!", "Henge no jutsu!", "Young man...". Narutopedia `Sensei and Student…`: 「\|chapters=179, 180」. `spanReadings` reads `179:part, 180:whole`. Note 8. |
| 16 | ep 37 — stored: mixed, END 65 v8 → verdict: END 65 [64] {64, 65 (p.1-14: …)} → verifier: sound | change | HOLDS WITH NOTE | Ep 36 20:12 = ep 37 01:47 (the poem re-shown). Scan `0065-014.png` (folio 41): "...to me, Gekko Hayate, proctor of the third exam." "Go ahead." Ep 37 runs two panels into p.15: 20:41-20:48 「皆さんには 第三の試験前に やってもらいたいことが あるんですね」 = `0065-015.png` "Uhhh... before we start the exam... I must ask you all to do something for me...". Worth saying in the row's note. |
| 24 | ep 38 — stored: mixed, no anchor, partial {65-67} → verdict: partial {65, 67}; anchor END 67 [66] {65 (closing pages, p.15-19: …), 66, 67 (its opening: …)} → verifier: sound | change + repair | HOLDS | Ep 38's first new line is 02:30 「それは本戦の出場をかけた 第三の試験 予選です」 = `0065-015.png` third panel, "there are some preliminaries". The chapter has 19 images and `0065-019.png` is a one-panel page, so the share is under five pages; `sliverStart` returns 66 (scraps, 5p). `0067-012.png`: "Wh-why...? Where did all my strength go?" = 20:21. Narutopedia: 「\|chapters=65, 66, 67」. |
| 17 | ep 47 — stored: mixed, END 81 v9 (the ruling says v10) → verdict: END 81 [80] {79 (closing pages, p.16-19: …), 80, 81 (p.1-8: …)} v9 → verifier: sound | change | HOLDS | Ep 46 ends 20:44 「《やったのか？》」; ep 47's first new lines are 03:28 and 04:01, then 04:28 「まさか… それじゃ 最初から？」 = `0079-016.png` (folio 138) "You mean... from the very beginning...?". Ep 47 ends 21:00 「ぜってえ勝つ！」; `0081-009.png` is the Suna team's reaction, not in ep 47. Volume 9: en-WP has 「<li value="73">」 under 「VolumeNumber=9」, nine entries. |
| 23 | eps 52-55 — stored: mixed, no anchors, partial {89-93} on all four → verdict: partial {91} on 53-54 only; anchors 52: 90 [90] {90}; 53: 91 [91] {91 (its opening: …)}; 54: 92 [92] {91 (closing scene: …), 92}; 55: 93 [93] {93} → verifier: sound; the removals need A45 | change + 6 repairs | HOLDS WITH NOTE | Narutopedia fields: 90; 91; 91, 92; 93. Ep 52 ends 20:50 「《むっつりスケベが負けた…？》」; ep 53 opens 01:52 「完全にのびてるってばよ」. Ep 54: 02:47 「君をここで たたいておこうと思いまして」 to 03:54. Scan `0091-023.png` is the scene's first page (Gaara on the roof under the moon); `0091-027.png` is a one-panel filler page, so the scene is images 23-26, four pages. I did not read ep 55's track against ch 93. Note 7. |
| 9 | ep 97 — stored: filler, graft {null} → verdict: retire, nothing in its place → verifier: the fact is proven; it lands as an A45 entry | retire | HOLDS WITH NOTE | ja-WP (`https://ja.wikipedia.org/w/api.php…titles=NARUTO_-ナルト-_(アニメ)`, rev 2026-11-13): 「\|8月18日\|\|97\|\|colspan="2"\|'''ナルトの湯けむり珍道中'''」 and 「サブタイトルが'''太字'''の回はアニメ版オリジナルストーリー。」. Narutopedia's page has no `chapters` line. The context's row: `[filler \| AFL: filler]`. Both `retire_why` quotes are in the repo as written (`docs/labels.md` line 132; `scripts/ingest/lib/coverage.ts` line 57). Note 7. |
| 10 | ep 99 — stored: mixed, partial {177 (175, 176, 178 skipped)} → verdict: could not settle → verifier: right to hold | not settled | HOLDS | Narutopedia `The Will of Fire Still Burns!` has 「\|chapters=177」, yet its own synopsis names no ch 177 scene (Konohamaru's blockade, Sakura and Lee, "finds her studying healing powers"). `The Oto Four` is all Kakashi, Sasuke and the Sound Four. The track names サスケ twice, both Sakura being told he left hospital (05:24, 07:35). ja-WP bolds ep 99. A person watching, or my ruling on the type, settles it. |
| 1 | ep 84 — stored: canon, END 146 [145] {145, 146} v17 (the ruling says v16) → verdict: v17 → verifier: sound | change | HOLDS | en-WP `List of Naruto chapters (Part I)` (rev 2026-08-30): 「<li value="145">{{nihongo\|"Memories of Despair"…」 under 「VolumeNumber=17」. The stored row already holds v17; only the ruling's value moves. |
| 22 | ep 73 — stored: canon, END 124 v14, no list → verdict: keep → verifier: the facts hold; the keep rests on A47's sense | keep (sampled) | HOLDS WITH NOTE | Ep 73 ends 20:47-20:52 「俺を倒し さっきのヤツを追えば 嫌でも知ることになる / それが できればの話だけどよ」 = scan `0125-004.png`, second tier. That page's last panel, "Kugutsu no jutsu!", is ep 74's 03:14 「傀儡の術」. So the tail is p.1-4, as the verdict counts. Narutopedia: 「\|chapters=123, 124, 125」. Note 10. |
| 3 | ep 91 — stored: canon, END 160 [159] {159, 160} v18 → verdict: keep → verifier: sound | keep (sampled) | HOLDS | Ep 91's last 45 seconds re-show earlier lines: 19:55 「お前の愛した弟と男を 生き返らせてあげるわ」, 20:36 「里から お前に 五代目火影就任の要請が出た」. Narutopedia `Tsunade's Decision!!`: "Tsunade thinks about Orochimaru's offer". Ep 92 opens 02:23 「ぜってえ今度こそは！」. It is flashback-worded, so A47 holds the END. |
| 18 | ep 51 — stored: canon, END 89 v10 → verdict: keep → verifier: sound | keep (sampled) | HOLDS | Ep 51 ends 20:53-21:03 「誰だってばよ？ / 私だ！ / …むっつりスケベ！」; ep 52 re-shows it at 01:45-02:27. Narutopedia `Naruto's Wish…!!`: "Kakashi offers Ebisu as an alternative." |

## Notes for landing

1. **Ask 2: write ep 87 as {151, 152}, not "152 (p.1-18)".**
   - The author read one image of ch 152 (`0152-018`, per the shared log) and took the chapter as 20 story pages; it has 19.
   - As written the walk gives 152/open, "Ch 152 partially adapted". Corrected it gives 153, which is where the book resumes.
   - The row's note and `reason_after` both carry the false split and need rewriting.
   - Narutopedia's field also lists 153 for ep 87. At most that is ep 87's last line against `0153-002`'s first panel ("...What is this?"), a scrap; ep 88 owns 153.

2. **Ask 21: write ep 67 as {113, 114}, not "114 (p.1-18)".**
   - Same fault: one image read (`0114-019`), "of 20" assumed. The last story page is p.19, and ep 67 airs it.
   - As written the walk moves ep 67 from today's 115 to 114/open, a regression. Corrected it stays 115.
   - The flag "ep 68 START 115 (ch 114's p.19-20 are a two-page lead)" falls with it.
   - If the list should honor Narutopedia's 112, `112 (closing lines, a scrap), 113, 114` reads 112 as never finished here and keeps START 113. I ran it. I did not read ch 112's last page.

3. **Ask 4: keep START 165, or put the tier to Sean.**
   - The first-time share is p.14's last tier plus p.15-19: five pages and three panels. The author never fetched image 14.
   - Written as `p.14-19`, `sliverStart` returns 165 (substantive, 6p). Written as `p.15-19` it returns 166 (scraps, 5p). The whole change turns on that tier.
   - A10 says "at most 5 pages". Unlike MHA ep 61's replayed page, this tier is first-time, so I would count it and keep 165.
   - Either way the list and the note change: "majority of 165 here" is wrong, since p.1-14 are ep 93's.

4. **Ask 19: one convention for a scene aired out of order inside an episode.**
   - The verdict's list is in screen order (`96 …, 95 (p.6-12)`), so the gate sees `lead-is-start` and passes START 96.
   - In numeric order, as every other list in this series is written, `sliverStart` returns 95 (substantive, 7p). A10: a substantive partial of the immediately preceding chapter is the START.
   - A12 does not apply: the piece is not far-earlier and does not open the episode.
   - With START 95 no anchor jumps, so A41 asks for no `rearranged`.
   - The same verdict treats ep 98 the other way: screen order 172, 174, 173; list numeric; no `rearranged`.
   - My recommendation: {95 (p.6-12: …), 96 (its opening: …)}, START 95, no annotation. The walk reads 96/open either way.

5. **What the walk reads** (context rows through `lib/coverage.ts`, no database).

   | ep | today | verdict as written | with notes 1-4 |
   |---|---|---|---|
   | 37 | 66 | 65/open | same |
   | 38 | no anchor | 67/open | same |
   | 47 | 82 | 81/open | same |
   | 52 / 53 / 54 / 55 | no anchors | 91 / 91/open / 93 / 94 | same |
   | 57 | 97 | 96/open | same |
   | 62 | 106 | 105 | same |
   | 67 | 115 | 114/open | 115 |
   | 80 | 139 | 140 | same |
   | 87 | 152 | 152/open | 153 |
   | 94 | 168/walk, "Skips ch 161-164, not adapted in later ep" | same | same |
   | 98 | 175/walk | 174/open | same |
   | 100 | 181 | 181, "Skips ch 175-178, not adapted until ep 107-109" | same |
   | 107 | 181/walk | 176 | same |
   | 108 | 181/walk | 178 | same |

   - Ep 94's note is false today and stays false: eps 92 and 93 adapt 161-165 (Narutopedia: 161-163 and 163-165). The walk claims the skip because their partial {163} counts as "says what it adapts". Ask 4's own finding puts 165 p.1-14 in ep 93, so I would make the eps 92-93 anchors repairs, not a flag.
   - Eps 107 and 108 are naruto-b's rows. Its verifier found "181/walk unchanged" because it did not have ask 14's change. The two files must be curated together.

6. **Ask 7 lands as a release, after ask 6.**
   - `lib/continues.ts` refuses a curated value that restates the walk ("dead weight: release it") and refuses a release whose ruled value is not the walk's today. So the order is ask 6's list first, then release {was 175, ruled 174}.
   - The rule gives 174, but ch 173 is open too: only its diagnosis scene aired. A reader opening at 174 skips Team 10's lunch, Sasuke's brooding and the Sound Four being sent, all first aired in ep 107. If Sean wants the earliest open chapter, 173 is the only reason left to hand-set a value.
   - naruto-b puts ch 172 p.11-12 in ep 107. The bare "172" here still reads finished at ep 98, which is right for two pages; keep it bare.

7. **Annotations: three landings.**
   - **Ep 97.** The stored row still stands, and `lib/annotations.ts` has no rule that a graft needs chapters, so no gate removes it. It lands as an entry in `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/retired-annotations.ts`. MHA eps 32 and 58 proposed divergence {null} in the graft's place; this verdict proposes nothing. One convention for both series, Sean's pick. The type stays filler, and `high` is fair here.
   - **Eps 52 and 55.** "Removed" needs the same A45 entry (partial). Eps 53, 54 and 38 are edits in place.
   - **Open ENDs.** Eps 38, 53 and 54 carry a `partial` for their split chapter; eps 37, 47, 57, 98 and 100 get none. MHA ep 22's repair added one. Pick one.
   - Ep 53's "its opening" covers all but the last four pages of ch 91. It reads `part`, which is right; the words undersell it.
   - ja-WP bolds ep 52 as anime-original. The track and Narutopedia both show ch 90, so mixed stands, as the verdict flags.

8. **Page numbers on three rows are image numbers.**
   - Ch 179: `0179-010.png` is a two-page spread, so folio 158 is story p.12 if p.1 is folio 147 (ch 177's image 10 is folio 116). The Lee share is nine pages either way; cite "folio 158 on".
   - Ch 152 and ch 114 end on a bonus page; ch 91 and ch 65 end on a one-panel filler page. Batch 26's protocol asks for the story page from a printed folio and for paging through before a share is called closing.

9. **Ask 13: Narutopedia also puts 139 in ep 83.**
   - `Jiraiya: Naruto's Potential Disaster!`: 「\|chapters=139, 144」. Ch 139's summary has "Jiraiya watches them and thinks about his time under the Third's tutelage"; ep 83's synopsis has Jiraiya recalling the bell test.
   - Unsized, one lineage. It does not move END 139, but the row's note should say it.
   - The scan titles ch 139 "Eulogy...!!"; Narutopedia titles it "That Person's Name is…!!". I matched by the printed number and the events.

10. **Asks 22 and 3: the keeps lean on rows that do not exist yet.**
    - A47's letter needs the next anchored episode to start on the tail's chapter. Ep 74 is unanchored, so `sliverEnd` on {123, 124, 125 (p.1-4)} with next START 138 returns 125 (`next-not-on-end`); with next START 125 it returns 124 (`owned-tail`).
    - The stored row has no list, so the census cannot see the question. Anchoring ep 74 [125] in the same package makes END 124 exact.

11. **R3 and `medium`.**
    - By batch 26's reading no change here has two independent lineages. Narutopedia's field and its chapter pages are one. The track names no chapter and the scan names no episode; together they are the author's own match, which that protocol caps at `medium`. `medium` is honest on every change.
    - Where the verdict departs from Narutopedia's field, no written lineage states the value: 153 dropped on ep 87, 112 on ep 67, 161 on ep 91, 125 on ep 73, and the STARTs on eps 38, 47, 54 and 94. The findings should say so.
    - Every page range rests on the fan scan alone. The protocol's "fan scan only" line is missing from `flags_for_sean`; naruto-b carries it.
    - The track is not calibrated against a viewing of Sean's, as the verdict flags. Its lines do match the scan's printed lines in order at six seams I read, which shows the files are these episodes. That is not the calibration the protocol names.
    - listfist differs from today's Narutopedia on eps 37, 38, 52, 55, 62, 73, 87, 88 and 91. naruto-b's verifier dated it as an old Narutopedia snapshot, so it is a cross-check and never a second lineage.

12. **The shared scan log has no line for ch 65 or ch 67.**
    - The verdict cites both for asks 16 and 24. The log starts at 03:04:41Z though the folder's robots file for the image host is stamped 03:01Z, so the reads may sit in three missing minutes.
    - I read ch 65 images 14, 15 and 19 and ch 67 image 12 myself; the verdict's captions match the pages.

13. **Mechanical checks.**
    - All 21 `value_stored` strings match the context character for character.
    - Every `value_after` volume matches the table.
    - The counts (5 kept, 14 changed, 1 retired, 1 not settled) match the rows.
    - `reason_after` on ask 13 says "ch 122 trivia", and the quoted page `The Inherited Will!!` is ch 122.

## Summary

Twenty-six rows attacked. Three claims are refuted: the shares on eps 87 and 67, and ep 94's START as written. Ep 57's START holds only as a blocking shape question, and the remaining rows hold, nine of them with notes, including the retire, the not-settled and three sampled keeps.
Fix before it reaches Sean: notes 1 to 4, and the eps 92-93 anchors in note 5.
Could not reach, one pair: before, none (the first request to the host); refused, `https://naruto.fandom.com/robots.txt` (403, a Cloudflare "Just a moment..." page). I did not try it another way; the wiki was read through its api.php, as its record says.
Not read:
- the database
- animestoryguide
- the tracks of eps 55, 95 and 96
- ch 104's and ch 112's last pages
- asks 5 and 8
- the changelog cites

About 86 tool calls. Thirty-three page images and three page lists went through the shared clock, all 200, the largest list five images; every image, track and fetched response is removed, and no repo file changed.
Scripts are in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81w2/verify-naruto-a/`; the walk is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81w2/verify-naruto-a/walk.ts` (run with `fixed` for the corrected rows).

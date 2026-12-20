# JUJUTSU KAISEN, held positions: RM81 wave 2 verdict, adversarial read

No row is refuted, but ep 32's END 88 should not land as the default. The lib keeps 88 only because the verdict wrote the list in running order; the same facts in chapter order give END 87, and A8, which the verdict does not weigh, points to 87 too. Eps 26 and 27 hold clean, eps 37 and 44 hold with wording notes, and every quote I grepped or read is on its cited page.

**Sources, as abbreviated below**
- F: `https://jujutsu-kaisen.fandom.com/api.php?action=query&prop=revisions&rvprop=content|timestamp&rvslots=main&format=json&titles=<page>`, 21 titles in one request
- PC: `https://programming-cafe.com/amazon/primevideo/anime/anicomi-jujutsu-list/`
- SUB: the Netflix ja[cc] files on the kitsunekko mirror, S02E26, 27, 32, 33, 36, 37, 44
- WC: `https://hot.planeptune.us/manga/Jujutsu-Kaisen/<chapter>-<image>.png`, through `wcget.py`

Every row below is stored `canon`.

| ep | row (stored → verdict → verifier) | change | result | why, with the URL and the words |
|---|---|---|---|---|
| 26 | stored: canon, no anchor → verdict: END 69 [67] {67, 74 (p.11), 68, 69} v8, manual, `graft {74 (p.11)}` → verifier: sound | change | HOLDS | F Episode 26 `[[Chapter 67]]<br/>[[Chapter 74]] (p. 11)<br/>[[Chapter 68]]<br/>[[Chapter 69]]`; F Chapters 67, 68, 69 `anime episode = [[Episode 26]]`. PC `第26話 懐玉-弐- … 67〜69` and `67 … 2-2(26)`, `68 … 2-2(26)`, `69 … 2-2(26)`. Opening: F Chapter 67 "Suguru effortlessly immobilizes [[Q]] member [[Kokun]] with a [[Cursed Spirit\|curse]] that wants to kiss him" is SUB 00:37 「チューしよ」. Close: F Chapter 69 "Suddenly she gets a text with a picture of Kuroi captured by the enemy." is SUB 21:55 「黒井からじゃ」, 22:01 「黒井が！」, ending song 22:06. Graft: WC 0074-011 "YOU JUST FWOOSH. THEN FWISH." is SUB 04:56 「ひゅーっとやって ひょいっだよ」; F Chapter 74 `[[Episode 26]] (p. 11)<br/>[[Episode 28]]`; PC `74 … 2-4(28)`. Neighbors: ep 25 END 66, ep 27 START 70. The walk gives cell 67-69, continue 70 unstored, ch 74 `26:never, 28:whole`. |
| 27 | stored: canon, no anchor → verdict: END 72 [70] {70-72} v9, manual → verifier: sound | change | HOLDS | F Episode 27 `[[Chapter 70]]<br/>[[Chapter 71]]<br/>[[Chapter 72]]`; F Chapters 70, 71, 72 `anime episode = [[Episode 27]]`. PC `第27話 懐玉-参- … 70 第9巻 71〜72`. Opening: F Chapter 70 "Suguru apologizes to Riko and Satoru for leaving Kuroi behind" is SUB 00:47 「すまない 私のミスだ」; 00:26-00:34 re-shows ep 26's last lines. Close: F Chapter 72 "Suguru believes him and brings out two of his strongest cursed spirits immediately." is SUB 21:44 「五条 悟は 俺が殺した」, 22:02 「死ね」. The volume table has v8 62-70 and v9 71-79, so END 72 is v9. Ep 28 stored START 73 follows on; continue 73 unstored. |
| 32 | stored: canon, END 88 [83] {83-88} v10, afg, continue 88/open, `partial {85 (p.20-22), 88 (p.8-10)}` → verdict: END 88 kept, list rewritten in running order "83 (p.10-19), 85 (p.20-22), 86, 87, 88 (p.8-10), 84", manual, `rearranged {84-88}`, END 87 put to Sean as the alternative → verifier: the facts hold; the END should be ruled as 87, not defaulted to 88 | change | HOLDS WITH NOTE | Share and size: F Episode 32 `[[Chapter 88]] (p. 8 - 10)`; F Chapter 88 `[[Episode 32]] (p. 8 - 10)<br/>[[Episode 33]] (pp. 1 - 7, 10 - 19)`; PC `88 渋谷事変⑥ 2-8(32) 2-9(33)`. WC 0088-008 (folio 176) "YOU'RE AMAZING, ITADORI." is SUB 15:46 「すごいね 虎杖君」; 0088-010 (folio 178) "ARE YOU OKAY? WHERE IS EVERYONE?" is SUB 16:22, and its lower panels "EVERYONE... MONSTERS..." are ep 33 SUB 10:07; 0088-007 "…TOO EASY FOR SATORU GOJO." is ep 33 SUB 09:44. Order: F Episode 32 has "Team Mei Mei regroups…" before "Back at the Fukutoshin line, Hanami blocks the atrium above the tracks with wooden roots."; SUB runs 16:36 「んなことしなくたって逃げないよ」 to 21:57 「私と"獄門疆"の出番だ」, ending song 22:06. Why not 88 by default: notes 1 to 4. |
| 37 | stored: canon, END 106 [100] {100 (p.17-21), 101 (p.9-19), 102 (p.2-4), 103-105, 106 (p.1-7)} v12, manual, continue 106/open, `rearranged {98-112}` → verdict: START 101, lead reworded "100 (the rest, p.17-21)" → verifier: lands; the wording is load-bearing | change | HOLDS WITH NOTE | F Chapter 100 `pages = 21`, `[[Episode 36]] (p. 2 - 17)<br/>[[Episode 37]] (p. 17 - 21)`; PC `第37話 赫鱗 … 101〜106` and `100 渋谷事変⑱ 2-12(36)`. WC 0100-017 "LET'S GO FIND NITTA." is ep 36 SUB 18:23, and its last panel (Yuji on the overpass) is ep 37 SUB 00:07. WC 0100-021 ""DON'T MOVE."" and "10:10 P.M. YUJI ITADORI ENTERS SHIBUYA STATION" is ep 37 SUB 01:04 「"動くな"」; 0100-022 is a bonus page. `sliverStart` gives 101 (scraps, 5 pages). `spanReadings` reads "100 (the rest, p.17-21)" as part and closing, so ch 100 is `36:part, 37:part:C`, finished at ep 37. With "100 (p.17-21, its close)" it is `36:part, 37:part`, finished by no episode, as the verdict's flag says. Notes 5 and 6. |
| 44 | stored: canon, END 128 [126] {126, 133 (p.1-3), 127-128} v15, manual, note "Ch 133 p.1-3 (Yuji/Megumi/Nobara flashback)", `rearranged {126-128 + 133 p.1-3}` → verdict: anchor as stored, note rewritten → verifier: sound | change (note only) | HOLDS | WC 0133-001 "11:09 P.M. FLOOR B5, FUKUTOSHIN LINE PLATFORM", "THESE PEOPLE...", "THEY'RE ALIVE, RIGHT?" is SUB 06:38-06:41. WC 0133-003 "LET'S HURRY. KNOWING BROTHER, HE'S NEARBY." is SUB 07:11, then "11:28 P.M. IN FRONT OF SHIBUYA STREAM". F Chapter 133 `[[Episode 44]] (p. 1 - 3)<br/>[[Episode 46]] (p. 3 - 19)`. The trio memory is WC 0126-001 "YOU'VE DONE IT NOW, KUGISAKI." under "CHAPTER 126", SUB 00:15, and F Chapter 126 "Nobara knocked over her drink onto a shirt belonging to their sensei." PC `第44話 理非 -参- 126〜128`. Note 7. |

## Notes for landing

**Ep 32**

1. **The gate's answer depends on the order the list is written in.** `sliverEnd` reads the last segment only.
   - Verdict's order, "…, 88 (p.8-10), 84", END 88, next START 88: `tail-not-end`, END stays 88.
   - Chapter order, "83 (p.10-19), 84, 85 (p.20-22), 86, 87, 88 (p.8-10)", as the fandom's field and the stored list give it: `owned-tail`, 3 pages, END 87.
   - The census class `end_sliver_mismatch` and the writer's A47 gate in `lib/anchor-research-write.ts` read the same way. Landed as written, the row passes because of its formatting, not because the rule was answered.
2. **`for_sean` leaves out A8.** A8 reads: END is "the last chapter it adapts as its main content, not the numerically largest chapter it touches".
   - The verdict uses running order to switch A47 off, then chapter order ("END 88 stands (A4)") to keep the END.
   - Running order applied consistently gives 84. The furthest chapter adapted as main content is 87. Nothing in A8 gives 88.
3. **A47's operative test is met.** At most 5 pages of chapter X (3, on the scan and the captions); the next anchored episode starts on X (ep 33, with 16 of its 19 pages); X-1 is adapted here (87, whole).
   - `sliver.test.ts` already moves an END back on an out-of-order piece: 'v18 ch 5, v19 ch 6 (out-of-order fragment)', END 19, gives 18.
   - Ep 33 (91 pp. 1-2, END 90) and ep 47 were ruled this way in wave 1.
   - My recommendation is END 87; the call is Sean's. The ruling should be on the rule ("tail" means the END chapter's only share, wherever it airs), so the next such row is not decided by list order.
4. **What END 87 lands as.**
   - The walk gives continue 88, unstored, so the stored 88/open is released.
   - Ch 88 becomes `32:part, 33:whole:S`.
   - The stored partial and ep 33's START 88 stand.
   - The running-order list can stay: with END 87 it also reads `tail-not-end`.
5. **The row contradicts its own note on ch 84.** The list holds "84" bare, which the walk reads whole. The note says "Ch 84's last beat (Gojo naming Hanami first) airs at ep 33 02:36".
   - F Chapter 84 ends "…the weed is getting cut first."; ep 33 SUB 02:36 is 「そこの雑草 会うのは３度目だな？」.
   - This is batch 26's last tightened bullet: "a row called `whole` beside a remark that its last beat is another episode's".
   - Wording 84 as a part on ep 32 alone leaves it finished by no episode. It needs a closing share on ep 33's list in the same package, or the bare 84 kept with the remark dropped from the note.
6. **Smaller points on ep 32.**
   - Flag 3 says the fandom's ep 33 field "gives 85 p.4-19". It opens `[[Volume 10]] (p. 188 - 191)<br/>[[Chapter 85]] (p. 4 - 19)`; the volume-extras entry is left out.
   - PC omits every other small share (74 on ep 26, 85 on ep 32, 100 on ep 37, 133 on ep 44) but lists 88 on ep 32. The three-page size rests on the fandom plus the scan against the captions. Medium is honest.
   - "[folio 177]" is not printed on image 0088-009; 176 and 178 are.
   - `rearranged {84-88}` sits on a row whose anchors do not jump (31 END 83, 32 [83] to 88, 33 [88]). A41 then clears the pair checks on 31/32 and 32/33. It has no effect on the walk and matches the within-episode use on eps 36-39 and 44.

**Ep 37**

7. **"the rest," passes two gates through a gap between them.**
   - `coverage.ts` CLOSING reads "the rest" as finishing the chapter.
   - `sliver.ts` WORDY (`remainder|rest of`) would call the same lead substantive: "100 (rest of the chapter, p.17-21)" with START 101 returns START 100.
   - The string must land character for character; "rest of" or "remainder" makes the writer hold the position.
   - The general question, whether a counted lead of at most 5 pages or a closing word wins, is one for `/add-rule`, not this row.
8. **A side effect the verdict does not claim.** Today ch 101 is finished by no episode (`36:part:E, 37:part`). With START 101 it is finished at ep 37. No continue value moves: ep 36 stays 101/open and ep 37 stays 106/open.
   - Ep 36's stored note still says "the honest resume point is 100, not 101" against its stored continue 101; that note is not this verdict's to change, but it will read oddly beside the new row.

**Eps 44, 26, 27**

9. **Ep 44's change is a note rewrite on a row whose anchor does not move.** It goes through the corrections path. The F Chapter 133 quote is given with the link markup stripped (`[[Shibuya/Tokyo Metro#Fukutoshin Line Platform|Fukutoshin Line Platform]]`); the words are there.
10. **"Whole" for 67-69 and 70-72 rests on the wiki's no-range convention plus PC's single assignment.** Both ends of each episode are pinned by a chapter-side quote matched to a caption, so END and START do not depend on it. High stands for the positions.
11. **Eps 26 and 27 are first positions.**
    - The writer's gates pass: `lead-is-start`; A47 against the planned START 70 and the stored START 73.
    - Ep 25's END 66 holds against START 67.
    - The two must land in one plan so ep 26's END is read against ep 27's planned START.
    - `graft {74 (p.11)}` can sit beside any other kind: the store keys series, episode, kind.

## Summary

Five rows attacked: none refuted; three hold clean (eps 26, 27, 44) and two hold with notes (eps 32, 37). The one position at stake is ep 32's END, 88 or 87.

- **Lineages:** the fandom and programming-cafe are independent; PC splits 83, 88 and 101 across episodes and omits the small shares the fandom pages carry.
- **Could not reach:** no page refused, so there are no pairs. One address of my own guess answered 404, which is not a refusal: before `https://hot.planeptune.us/manga/Jujutsu-Kaisen/0126-001.png`, then `https://hot.planeptune.us/manga/Jujutsu-Kaisen/0084-019.png`. Ch 84's last page was therefore not read; note 5 rests on the fandom's chapter summary and the caption.
- **How I read:** the fandom API through `scripts/ingest/lib/request.ts`, one request; programming-cafe and GitHub raw by `curl` under a plain client name, each robots file first and alone (PC 200, GitHub raw 404); 12 scan images through `wcget.py` on the wave's shared clock (`rm81w2/wcget`, list `verify-jjk-held`).
- **Not checked:** the database, including the `episode_chapters` rows for eps 26, 27 and 37; Anime Filler Guide's chart behind flag 5; ch 84's scan.
- **Housekeeping:** about 40 tool calls; scans, caption files and the list page removed; no repo file changed.

The walk and sliver runs are in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81w2/verify-jjk-held/walk.ts`; the verdict is `/Users/sean/Projects/mangamapper/scripts/ingest/research/rm81/out/jujutsu-kaisen-held.json`.

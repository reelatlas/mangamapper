The `change` on ask 2 stands: ep 33 ends on ch 66 and chapters 67-69 are ep 34's. Every quote I fetched is on its page (wiki quotes match once link markup is stripped), no page refused, and nothing is refuted. The notes are mostly about landing: what is undisclosed, what cannot land alone, and where a fix has no home yet.

## Demon Slayer: Kimetsu no Yaiba (`demon-slayer-kimetsu-no-yaiba`)

| row | stored | verdict proposes | kind | result | why |
|---|---|---|---|---|---|
| ask 2 / ep 33 | canon; END 69, START null, chapters null, vol null (manual) | END 66, START 64, "64 (pp. 3-18), 65, 66", vol 8 | change | HOLDS WITH NOTE | See "Ask 2" below. |
| ask 1 / ep 27 | filler + loose_parallel{53-54}, note "(adapted properly in ep 28)" | keep; the station arrival is ep 26's pp. 1-4 | keep + wording | HOLDS WITH NOTE | See "Ask 1" below. |
| ep 32 | canon; END 64 [62] {62-64} (afg), no continue | END 63, ch 64 (pp. 1-2) as a partial, under A47 | flag | HOLDS WITH NOTE | See "Ep 32" below. |
| ep 26 | canon; END 54 [53] {51-54} (afg), continue 54/open "Ch 54 partially adapted" | END 53, START 51, under A47 and A10 | flag | END: HOLDS. START: HOLDS WITH NOTE | See "Ep 26" below. |
| asks 3, 4 / eps 44, 55 | canon; END 97 and END 127, vol null (manual) | volumes would be 11 and 15 | flag | HOLDS WITH NOTE | See "Volumes" below. |
| ask 3 / ep 44 | canon; END 97 (manual) | keep | keep (sample) | HOLDS | See "Sampled keeps" below. |
| ask 7 / film 178788 | canon; ch 157, vol 18, "140-157 (157 pp. 1-6, partial)" | keep | keep (sample) | HOLDS | See "Sampled keeps" below. |

### Ask 2 (ep 33)
- **Wiki** (`kimetsu-no-yaiba.fandom.com/api.php`, Episode_33 and Episode_34): "|chapters = [[Chapter 64|64]] (p. 3-18), [[Chapter 65|65]], [[Chapter 66|66]]" and "[[Chapter 67|67]], [[Chapter 68|68]], [[Chapter 69|69]], [[Chapter 70|70]]". Its Mugen_Train_Arc page reads "|chapters = [[Chapter 54|54]] - [[Chapter 66|66]]".
- **programming-cafe** (`https://programming-cafe.com/amazon/primevideo/anime/anicomi-kimetsu-list/`): "第七話 | 心を燃やせ | 65〜66", "第一話 | 音柱・宇髄天元 | 67〜70", "無限列車編 原作 7巻(54話)～8巻(66話)".
- **Ep 33 captions** (S02E07): 21:20 "200人の乗客は 一人として死ななかったか", 21:31 "寂しくはないよ 私も もう長くは生きられない". That is the last scene of the wiki's Chapter_66 summary; credits run 22:11-26:27 with no cue after.
- **Ep 34 captions** (S03E01): 06:27 "まあ 本当に利発そうな子ですわね", 08:14 "青い彼岸花は見つかりませんでした" (ch 67), 14:02 "千寿郎… 君？", 25:42 "兄の日輪刀の鍔です", 36:39 "人さらいです！".
- **Note, START 64:** programming-cafe dissents and the verdict does not say so. Its ep 32 row is "第六話 | 猗窩座 | 第8巻 | 62〜64" and its chapter table files 第64話 under 2-6 alone. The captions decide for the wiki: ep 33 02:12 "潰れた左目 砕けたあばら骨 傷ついた内臓", 03:17 "炎の呼吸 奥義", 03:56 "玖ノ型 煉獄！", 05:53 the mother's question, all in the wiki's Chapter_64 summary. So END is two lineages plus the captions; START is the wiki plus captions matched against the wiki's own chapter summary.
- **Note, vol 8:** the fact is right (wiki Chapter_66 "|volume = [[Volume 8|8]]", programming-cafe 8巻). By V11's wording the writer derives volume from the boundary table, which holds one row (v18: 152-160), so I expect it to store null; I did not run the writer.
- **Note, shape:** `anchor()` in `applied/batch-5.ts` holds four keys; `value_after` has six.

### Ask 1 (ep 27 wording)
- **Wiki** Episode_26: "… [[Chapter 54|54]] (p. 1-4)", and its summary "In front of all, Inosuke headbutts the train's carriage". Chapter_54: "|anime episode = [[Episode 26|26]], [[Episode 28|28]]".
- **MangaUpdates** (`https://api.mangaupdates.com/v1/series/36271319846`): "Vol 7, Chap 54 Page 4 (S1)" / "Vol 7, Chap 54 Page 5 (S2)".
- **Captions:** S01E26 18:04 "なんだ この生き物は！", 18:08 "この土地の主", 18:58 "やめろ 恥ずかしい！". The same two lines recur in ep 27 at 22:21 and 22:34.
- **Note, landing:** `value_after` still carries "(adapted properly in ep 28)". A keep lands nothing, so the fix exists only in `for_sean` and `reason_after`; it needs an edit to the map's note and to the stored annotation (origin `ruling`).
- **Note, "only source tie":** the verdict's own file contradicts it. Ep 27 23:10-23:24 has "では ありがたく いただこう / うまい！", Rengoku with the bentos on the train, a lead-in to the "Delicious!" beat the wiki's Episode_28 summary places in ep 28. It is still a sliver; kind and chapters are unchanged.

### Ep 32 flag
- **Wiki** Episode_32: "[[Chapter 62|62]] (p. 3-19), [[Chapter 63|63]], [[Chapter 64|64]] (p.1-2)".
- **Ep 32 captions** (S02E06): 20:03 "伍ノ型 炎虎！", 20:09 "乱式！" (ch 63's close in the wiki), 21:26 "死ぬな 杏寿郎" (ch 64's opening: "telling Kyojuro not to die yet"), credits at 21:34. The line at 23:36, "俺は 俺の責務を全うする！", is a post-credits teaser of ep 33's 03:05.
- **One package with ask 2:** ep 33 has no stored START today, so A47's "next anchored episode STARTS on X" is met only once ask 2 lands.
- **Tier:** the row is afg, so the ruling has to sit at the manual tier (P8).
- **Size:** the two-page count is the wiki's alone; programming-cafe gives ep 32 all of 62〜64.
- **Same shape, unflagged:** ep 31 (wiki "62 (p.1-2)", stored END 62, stored continue note "Ch 62 partially adapted", programming-cafe 60〜61) and ep 45 (wiki "102 (p. 1-2)", stored END 102, programming-cafe 98〜101). This is a class, not two rows.

### Ep 26 flag
- **END 53:** wiki "[[Chapter 54|54]] (p. 1-4)", MangaUpdates "Chap 54 Page 4 (S1)", captions 18:04-19:57, and ep 28's stored START 54.
- **START 51, existence:** ch 51 is in ep 26. Captions 00:57 (biwa), 01:46 "十二鬼月の下弦のみ集められている", 02:16 "こうべを垂れて つくばえ" match the close of the wiki's Chapter_51 summary ("a biwa-wielding demon strums…").
- **START 51, size:** the 8 pages ("p. 12-19") are the episode field alone. The wiki's own Chapter_51 infobox reads "|anime episode = [[Episode 25|25]]", and programming-cafe starts ep 26 at 52 ("第二十六話 | 新たなる任務 | 52 | 第7巻 | 53〜54"). The captions go from the reflex test straight to the biwa, so the share shown may be under A10's five-page line; that is not established.
- **Cluster with ep 25:** wiki Episode_25 has "[[Chapter 53|53]] (p. 1-4)", and the stored row is END 53 {50-51, 53} with the note "Skips ch 52, not adapted until ep 26". START 51 makes a 53 → 51 back-jump that is a real reorder. The flag does not say so, and it cannot land alone.

### Volumes on asks 3 and 4
- **Facts right:** wiki Chapter_97 "|volume = [[Volume 11|11]]", Chapter_127 "|volume= [[Volume 15|15]]"; programming-cafe "8巻(67話)～11巻(97話)", "12巻(98話)～15巻(127話)".
- **Wrong home:** volume is null on all ten anchors I read back (eps 25-55). The fix is the volume table for the manga, not typed values on anchors. The same applies to ask 2's vol 8.

### Sampled keeps
- **Ask 3:** wiki Episode_44 "|chapters =[[Chapter 95|95]], [[Chapter 96|96]], [[Chapter 97|97]]"; Episode_45 opens "[[Chapter 98|98]]"; the Chapter_97 quote is on the page. programming-cafe "第十一話 | 何度生まれ変わっても | 95〜97". MangaUpdates "Vol 11, Chap 97 (S2)" / "Vol 12, Chap 98 (S3)". Captions 28:32 "異空間 無限城", 28:42 "上弦が鬼狩りに殺られた", then the reunion and credits at 29:44.
- **Ask 7:** wiki film infobox "|episodes = [[Chapter 140|140]]-[[Chapter 157|157]] (p. 1-6)"; the plot quote is on the page; Episode_63 "chapters=[[Chapter 137|137]], [[Chapter 138|138]], [[Chapter 139|139]]". programming-cafe "劇場版は第16巻の第140話から18巻の第157話冒頭です。" MangaUpdates "Vol 16, Chap 140  (Infinity Castle Movie 1)" / "Vol 18, Chap 156 (Infinity Castle Movie 1)". AniList was not re-read.

## Summary
1. Ep 33's END 66 holds on three readings (the wiki's field and arc page, programming-cafe's row and arc line, the episode's own captions), and ep 34's captions carry chapters 67-70. The ep 27 wording fix holds the same way.
2. The verdict leaves three things unsaid:
   - programming-cafe contradicts START 64;
   - the ep 26 START flag is contradicted by the wiki's own Chapter_51 infobox and by programming-cafe, and is a cluster with ep 25;
   - eps 31 and 45 have the same A47 shape as ep 32.
3. Landing: ask 2 and ep 32 are one package at the manual tier; the ep 27 wording needs its own edit; volumes 8, 11 and 15 are a volume-table backfill.

**What stands behind this:**
- **Lineages:** the wiki is one lineage across all its pages. programming-cafe is independent of it (they differ at eps 25, 26, 27, 28, 31, 32, 33, 45). MangaUpdates is independent. The Netflix captions are the episodes' own words.
- **Routes:** Fandom through `api.php` (5 requests), programming-cafe's robots file first and alone, then the list page, `raw.githubusercontent.com`'s robots address (404), then 6 caption files, the MangaUpdates API, and the ja-WP API (the ep 27 quote is on the page). All plain client; downloads removed.
- **Local checks:** `validate.py` reports 0 faults on `/Users/sean/Projects/mangamapper/scripts/ingest/research/rm81/out/demon-slayer-kimetsu-no-yaiba.json`. A read-only readback of ten anchors and the ep 27 annotation matches the context.
- **Not read:** asks 4, 5 and 6 beyond quotes shared with the rows above; the ja-WP film article; the 2026-09 film verdict's A47 hold; ep 28's captions.
- **Calls:** about 34 tool calls.

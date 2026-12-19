# Attack on Titan: RM81 verdict A (asks 1-16, 18-33), adversarial read

Every changed position (END or START) survives its sources, but four things should be fixed before this reaches Sean: the two chapter 118 lists are refuted by the verdict's own cited pages, two page facts are wrong, and the scan labeling the protocol asks for is missing. No page refused me, so there are no pairs to report.

Short names used below:
- **wiki:Title** = `https://attackontitan.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=<Title>`
- **pc** = `https://programming-cafe.com/amazon/primevideo/anime/anicomi-shingeki-list/`
- **en-WP** = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Attack_on_Titan_season_4`
- **scan NNNN-PPP** = `https://hot.planeptune.us/manga/Shingeki-No-Kyojin/NNNN-PPP.png`, read through `batch26/wcget.py`
- **track** = the kitsunekko mirror's Japanese file on `raw.githubusercontent.com`

## Rows attacked

| row | stored | verdict proposes | verifier |
|---|---|---|---|
| ep 37 (ask 18) | canon; END 50, no START, no list, v12 | END 51, START 50, list, v13 | holds |
| eps 61-63 (ask 28) | canon; rearranged {93-98} already stored | map value 92-98 → 93-98 | holds |
| ep 66 (repair) | canon; `102-104`, afg tier | `102-103, 104 (to the Armored Titan rising again)` | holds with note |
| ep 67 (ask 30 + repair) | canon; START 105, `105` | START 104, list opens on 104's close | holds with note |
| ep 68 (ask 25) | canon; END 106, `106`, v26 | END 107, list, v27 | holds |
| ep 74 (ask 27) | canon; END 114, `114`, v28 | END 115, list, v29 | holds |
| ep 75 (2 repairs) | canon; END 116 only | START 115; list `115 (present-day scenes), 116` | START holds; list refuted as incomplete |
| ep 76 (ask 3) | canon; START 117, END 118, `115 (paths flashback), 117-118` | same positions, new list | positions hold; the 118 segment is refuted |
| ep 77 (ask 4) | canon; START 118, END 119, v30 | START 117, END 118, v29, new list | END holds; START holds with note; list refuted |
| ep 80 (asks 7, 14) | canon; END 124, `…, 124 (opening)`; rearranged {123 (second half only)} | END 123; 124 struck; note reworded | END holds; striking 124 is unproven |
| ep 86 (ask 13) | canon; END 130, `129, 130 (first part)` | END 129, `129, 130 (pp.1-4, …)` | holds with note |
| ep 87 (ask 15 + repair) | canon; `123 (first half, relocated flashback), 130 (remainder)` | `123 (its Marley flashback, relocated), 130 (from p.5)` | holds with note |
| ep 89 (ask 2) | canon; row already holds the batch-26 sentence | map value brought to it | holds |
| eps 64, 68, 73, 74 (asks 29, 31-33) | canon; START 99, 106, 112, 114 with lists | retire the seeds | hold with note |

## One line per attacked row

- **ask 2 | change | HOLDS** | The proposed sentence is the stored row's, character for character, so nothing moves in the database.
  - wiki:Toward the Tree on That Hill (Chapter): "were not present in the original publication on {{w|Bessatsu Shōnen Magazine}}. They were later added with the release of Volume 34." The verdict's quote drops the template, nothing else.
- **ask 3 (ep 76 list) | change | REFUTED in part** | "118 (its prison scenes: Onyankopon frees the Survey Corps and their debate)" overstates; ep 76 holds only the scene's first part.
  - wiki:Judgment (Episode) ends: "Armin suggests that Eren might be going along with the plan … but the response is silence."
  - The 115 and 117 segments hold: en-WP "find Zeke as he emerges from the dying Pure Titan fully healed"; wiki "Reiner breaks free and runs Eren through with the spike".
  - pc does not place 115 in ep 76; it reads "#76 断罪 | 116〜118". That is ep 76 retelling 116's close (wiki:Judgment (Episode): "Eren finishes his transformation … get revenge for the raid on Liberio"). The verdict does not say so.
- **ask 4 (ep 77) END 119 → 118 | change | HOLDS** | pc has no 119 in ep 77 ("#77 騙し討ち | 117〜118"), and the share is two pages.
  - Track: 21:35 「ブラウン！ 獣と始祖を接触させるな！」, then credits at 22:10.
- **ask 4 (ep 77) "119 (p.1)" | change | REFUTED on the page** | The share is pp.1-2, not p.1.
  - Track 21:48-21:51: 「この世で一番 それを持っちゃいけねえのは エレン お前だ！」
  - Scan 0119-006 (story p.2, which the author did not open): "The last person in the world who should have that power... is you, Eren."
  - Ask 5's "ch 119 from p.2" moves with it.
- **ask 4 (ep 77) START 118 → 117 | change | HOLDS WITH NOTE** | Chapter 117's close is in ep 77 and is at least seven pages, so the stored "tail sliver" is wrong.
  - Scan 0117-039 (the pin: "Enough... already. Just... sleep."), 0117-040 (the jaw torn), 0117-045 ("Now just leave the rest... to your big brother.").
  - wiki:Sneak Attack (Episode): "Reiner manages to pin the Attack Titan to the ground"; pc: "第117話 断罪 | 4-2-1(76)/4-2-2(77)".
  - The note: the episode opens on chapter 118, not 117 (wiki: "Armin Arlelt asks Mikasa Ackermann if she wants to help Eren"; en-WP: "The freed Survey Corps eventually decide to help Eren"). A10 says a leading partial; this one is not leading. The list puts 117 first, against A30's adaptation order and the verdict's own finding. START 117 is a call for Sean, not a mechanical A10 result.
- **ask 4 (ep 77) "118 (all but its prison scenes)" | change | REFUTED** | The verdict's own sources put most of the prison material in ep 77.
  - wiki:Sneak Attack (Episode): "they agree to go out and save him", "Conny calls for all the cells to be opened up", "She puts down her carefully folded scarf".
  - en-WP ep 77: "force the Jaegerists to free Commandant Shadis … Mikasa puts her scarf down". wiki:Sneak Attack (Chapter) holds all of it in chapter 118.
  - It lands wrong: in an in-memory run of `walkContinue`, ep 77's continue goes from 119/open to 118/open "Ch 118 partially adapted", though 118 is complete after ep 77.
- **ask 7 (ep 80) END 124 → 123 | change | HOLDS** | Three sources end the episode on chapter 123's last scene.
  - pc: "#80 二千年前の君から | 121〜122 / 第31巻 / 123"; wiki summary ends "trample every inch of the world beyond the island".
  - Track (my addition): last line at 22:05 「この世から駆逐するまで」, credits at 22:10.
- **ask 7 (ep 80) striking "124 (opening)" | change | HOLDS WITH NOTE, unproven** | The strike rests on a summary's silence.
  - The wiki names the pair both ways: wiki:Thaw (Chapter) "Anime episode = From You, 2,000 Years Ago … Thaw". The staged filler-guide page lists 121-124 for ep 80.
  - Chapter 124's p.1 is wordless (scan 0124-001: Annie's father kneeling in the Paths sand), so no summary or track can show it.
  - Settle by eye: ep 80, 21:01-22:05. Or keep it as a one-lineage partial; END 123 stands either way (A47's existence clause).
- **ask 13 (ep 86) END 130 → 129 | change | HOLDS WITH NOTE** | The share is the chapter's first four pages, after the credits.
  - Scan 0130-001 ("Episode 130: The Dawn of Humanity", "We decided with Magath that we'd go to Odiha."), 0130-004 ("Not even with Eren..."), 0130-005 ("I wonder where it all started.").
  - Track: 21:43 「オディハへの航路は マガトと私たちで決めた」 to 23:31 「エレンとも」. en-WP: "In a post-credits scene on the ship".
  - The note: the page count is the scan's alone and the verdict does not flag it.
- **ask 14 (ep 80 note) | change | HOLDS WITH NOTE** | "Not a half" is right, but the author's evidence (image 36) only bounded it.
  - I read the turn: scan 0123-028 is still the forum ("It is only the devils of that island"), 0123-032 is the spread back in Shiganshina ("Then, maybe it wouldn't have come to this..."). The flashback is about two thirds of the chapter.
  - The stored annotation is origin `research`, so it lands through the correction path; the writer refuses an upsert over one of its kind.
- **ask 15 (ep 87 note) | change | HOLDS WITH NOTE** | Same evidence and the same landing as ask 14.
  - pc is not a second voice here: "第123話 島の悪魔 | 4-2-5(80)/4-2-/6(81)", "#87 人類の夜明け | 130". It rests on the wiki and en-WP ("Months before the assault on Liberio"), as its `medium` says.
- **ask 18 (ep 37) | change | HOLDS** | Chapter 51 is in ep 37 up to Erwin's smile on three sources.
  - wiki:Scream (Episode): "Squad Levi" in the field, and "Erwin cannot help but smile at the news"; pc: "第51話 リヴァイ班 | 2-12(37)".
  - Track: 20:04 「今回 出現した巨人の正体が ラガコ村の住人…」, 20:59 「笑ってやがる？」.
- **ask 25 (ep 68) | change | HOLDS** | Chapter 107's grave, serum and forest scenes are in ep 68.
  - wiki:Brave Volunteers (Episode): "The \"hotel\" for Zeke turns out to be a forest of giant trees"; pc: "第107話 来客 | 4-1-9(68)/4-1-/10(69)"; en-WP: "Commander Pyxis has the Anti-Marleyan Volunteers detained".
- **ask 27 (ep 74) | change | HOLDS** | Chapter 115's memory block is in ep 74, before 114's explosion.
  - wiki:Sole Salvation (Episode): "Later on, Xaver reveals how to get around Karl Fritz's vow"; pc: "第115話 支え | 4-1-15(74)/4-1-/16(75)".
  - Track: 17:03 「不戦の契りを打ち破る方法だ」 to 20:41 「代わりに これを受け取ってくれ」.
- **ask 28 (eps 61-63) | change | HOLDS** | pc: "#60 海の向こう側 | 第23巻 / 91〜92". The wiki fields for eps 61, 62 and 63 name 93-98 only.
- **ask 30 (ep 67) | change | HOLDS WITH NOTE** | Ep 67 opens on chapter 104's last pages.
  - wiki:Assault (Episode) ends "Reiner transforms into the Armored Titan … saving Porco's life"; wiki:Assassin's Bullet (Episode) opens "he is repelled and his jaw destroyed by the Attack Titan's hardened fist".
  - pc: "#67 凶弾 | 104〜105"; scan 0104-036 is the punch spread.
  - The note: this is a `change` to a seed whose map entry already reads "RETIRED 2026-08-26", while its four siblings are retired. What lands is an anchor edit on ep 67 with the two list repairs, as one package.
- **asks 29, 31, 32, 33 | retire | HOLD WITH NOTE** | `sliver.ts` confirms each stored START against its stored list; it does not derive one from the list.
  - `sliverStart(list, start)` takes the stored START as input. I ran it: `99-100`/99, `106`/106, `112 (half), 113`/112 and `114`/114 all return the stored value with `lead-is-start`.
  - Handed a wrong start it returns the wrong start: `sliverStart('99-100', 50)` gives 50. Only ep 73's list would correct one (113 → 112, `substantive`).
  - So "A10/A14 now derive it" is too strong. The real ground is that the row holds START and list, and the census re-proves it (`audit-ui-truth.ts:839`).
  - The display's fallback (`src/lib/mapping.ts:163`) gives 99 and 112 from the stored lists, but nothing for a bare `106` or `114`.
- **ep 66 | repair | HOLDS WITH NOTE** | The sources hold (see ask 30).
  - The row is afg tier, so the repair must be a manual-tier record or the next re-derive undoes it (P8). The verdict does not say so.
  - `spanReadings` reads "104 (to the Armored Titan rising again)" as whole; "up to" reads as part. The walk still opens 104 through ep 67's share.
- **ep 67 | repair | HOLDS** | It reads "part, closes", and START 104 passes the writer's A10 gate.
- **ep 75 START null → 115 | repair | HOLDS** | pc: "#75 天地 | 115〜116". The wiki's ep 75 and chapter 115 open on the same sentence ("they hear an explosion off in the distance").
- **ep 75 list | repair | REFUTED as incomplete** | Two pieces are missing.
  - Chapter 117 p.1 is in ep 75. Track 20:58-21:01: 「…始まったんだ。巨人たちが… 動きだした。」 Scan 0117-001: "...It's begun. The Titans... have started to move."
  - Chapter 115's closing cell scene is ep 75's too (wiki:Above and Below (Episode): "In a prison cell, Gabi Braun is surprised when Eren Jaeger appears").
  - So the stored note "ep 75 animated 117's opening pages" is true for p.1. Ask 21's "over-names" sentence and the two flags that say the sources contradict it are wrong on this boundary. END 116 still holds as an owned tail.
- **ep 87 list | repair | HOLDS** | Evidence as ask 13. "130 (from p.5)" reads "part, closes".
- **ask 8 (keep, sampled) | HOLDS WITH NOTE** | wiki:Thaw (Episode) field is "Thaw" alone. pc's forward row is "#81 氷解 | 123〜124", which the verdict does not disclose; it is the reprise (ep 81 track 0:28-1:24, then 「大丈夫かい？ レオンハートさん」 at 3:16).
- **ask 19 (keep, sampled) | HOLDS** | pc: "第72話 奪還作戦の夜 | 3-1-12(49)", "第84話 白夜 | 3-2-6(55)". wiki field: 70, 72, 84.
- **ask 21 (keep, sampled) | HOLDS WITH NOTE** | END 116 holds. One finding sentence is false (see the ep 75 list), and pc's "第116話 天地 | 4-1-16(75)/4-2-1(76)" is not disclosed.
- **ask 5 (keep, seen in passing) | HOLDS WITH NOTE** | The value keeps "115 (fragment)" while the finding says no source names it. The staged filler-guide page does (ep 78: 115, 119, 120), and that guide is this ruling's own old cite, marked "not opened today".

## The fan scans and the two lineages

- **"Fan scan only" is missing.** The phrase appears nowhere in the file. The page figures written into lists ("p.1", "pp.1-4", "from p.5", "about 8 pages", "6 single pages") rest on the scan alone, backed only by uncalibrated tracks.
- **Calibration is not stated.** The site was calibrated on this very series on 2026-12-17 (`batch26/SCAN-CALIBRATION.md` §A); the verdict neither cites it nor says it lined up.
- **Identification is half done.** Chapters 115, 119 and 130 are matched by printed title. For 104, 117 and 123 the fetch log shows no title page opened, and the verdict does not say how they were matched.
  - I matched 117 by title (scan 0117-002: "Episode 117: Judgment") and 104 and 123 by events against the wiki's chapter pages.
  - The lineage line "story pages counted from the printed chapter title page" is untrue for those three; in 117 the title is on p.2.
- **The wiki and programming-cafe are independent.** They disagree at eleven places (ep 75/117, 76/115-116, 77/119, 80/124, 81/123, 86/130, 87/123, 49/70 and 84, 38/51, 70/107), so pc is no copy of the wiki's fields.
- **The filler guide is not a third lineage.** Its staged lists match the wiki's closely (ep 49: 70, 72, 84; ep 75: 115-117).

## What the changes do to the continue point

In-memory run of `buildCoverage` and `walkContinue` over the stored anchors, before and after; nothing written.

| ep | stored continue | walk after the verdict | true? |
|---|---|---|---|
| 37 | none | 51/open | yes |
| 66 | none | 104/open | yes |
| 68 | none | 107/open | yes |
| 74 | none | 115/open | yes |
| 77 | 119/open | 118/open | no: 118 is finished after ep 77 |
| 80 | 124/open | 123/open | yes: the flashback is unseen |
| 86 | 130/open | 130, default | yes |
| 76 | 118/open | 118/open | Sean's call: chapter 117's last seven pages are unseen after ep 76 |

## Summary

1. All eight END and START moves hold on two independent lineages, each with a track or scan page I read myself. Ep 77's START 117 is the one that needs Sean's word, because the episode opens on 118.
2. Fix before it goes to him:
   - the chapter 118 split on eps 76 and 77, which sends ep 77's continue back to 118;
   - "119 (p.1)" → pp.1-2;
   - ep 75's list, which lacks 117 p.1 and 115's cell scene, with ask 21's sentence and two flags corrected;
   - the "fan scan only" flag, and how chapters 104, 117 and 123 were identified.
3. Ep 80's struck "124 (opening)" is not settled by any source. The retires stand as "already retired, row guarded by the census", not as "derived".

## What stands behind this

- **Fetched:**
  - pc's robots file alone, then its page;
  - 41 wiki pages in two API calls;
  - en-WP in one API call; all 13 of its quotes are in the page;
  - the raw host's robots file (404), then seven tracks: the four cited, plus eps 75, 80 and 81;
  - 16 scan images through `wcget.py` (list `verify-aot-a`), each read and removed.
- **Read from the database, read-only:** anchors, annotations, episode rows, and the staged filler-guide page.
- **Not read:**
  - the wiki pages for eps 82-85 (asks 9-12) and chapters 70, 120, 121 and 134;
  - a second group's scan;
  - any viewing of an episode; the tracks stay uncalibrated.
- **Not run:** the writer's own dry run. The neighbor gate on ep 77's START 117 after ep 76's END 118 will show there.
- **Tool calls:** about 60. Everything downloaded is removed; the repo is untouched.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/rm81/out/attack-on-titan-a.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/coverage.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/anchor-research-write.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/applied/start-chapters.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/SCAN-CALIBRATION.md`
- `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/w1/wcget/log.tsv`
- `/private/tmp/claude-501/s/818849672816/scratchpad/verify-aot-a/land.ts`
- `/private/tmp/claude-501/s/818849672816/scratchpad/verify-aot-a/walk.ts`

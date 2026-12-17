**Holds with fixes.** Episode 10 = our chapter 14 stands. Two of the note's statements are wrong or soft, and episode 1 needs a different reading than "not checked".

## Fetch note

- **Wikipedia (en, ja):** robots files read first and answered. I used the client name `mangamapper-research/1.0` and made 3 API requests.
- **Archive (web.archive.org):** robots answered 404. I made 24 requests for fan-wiki pages (Chapter 1-6, 8, 9, 11-14; Episode 1-11), under the protocol's archive case. The live fan wiki was not requested.
- **Bandai Channel (b-ch.com):** robots 404. I fetched #010 and #011, then #001-#009 for titles.
- **Official site (kekkaisensen.com):** robots 404. I fetched `story/010/t_001.png` and `story/011/t_001.png`. They are byte-identical to the author's saved copies (`cmp`). I read the text on the author's black-backed composite, because my tools could not composite the transparent PNG.
- **Weeb Central:** only through `wcget.py`, list `blood-blockade-10-verify` (cap 40). 6 page images fetched, 6 read, 0 refusals.
  - I also fetched one chapter-list page and one image list.
  - The tool's count for the list reads 6.
- **MAL robots (the author's saved copy):** it does list `ClaudeBot` and `Claude-Web`, so the not-requested entry is sound. I did not re-fetch it.
- **Pages folder:** every image I downloaded was deleted. `v10/p` is removed, and the author's `work/blood-blockade-battlefront/pages/` is empty (0 entries).

| scan image | printed page | what it shows | a beat of episode 10? |
|---|---|---|---|
| 8 (first story page) | – | Leo: "LET'S GET SOME LUNCH"; Zapp: "WHY ARE YOU INVITING HIM… SMELLS LIKE FISH" | Yes. Fan wiki ep 10 opens the lunch story with exactly this. |
| 62 (last page) | 065 | Sushi bar, Zed: "I DON'T LIKE RAW FISH"; "LUNGE! LAUNCH!! LUNCH!!! END" | The sushi bar, yes. The raw-fish line is not named by any episode source (point 3). |
| 14 (spot) | 012 | Daniel Law's briefing: a thousand used Chinese powered suits, "mobilize a thousand people" | Yes (official #10, fan wiki). |
| 24 (spot) | 022 | The briefing's file page: "People's Flower Star, Model 3" | Yes (same). |
| 36 (spot) | – | A fancy restaurant, "NOW DIG IN", then "ARTIE!" shouted | Yes. This is the drunk-lover restaurant scene in the fan wiki. |
| 46 (spot) | – | Vivian's diner, "ANYONE JEALOUS OF YOU?" | Yes. The fan wiki has Vivian's place before the burgers. |

Chapter identity was settled on page 62's printed title, "LUNGE! LAUNCH!! LUNCH!!! END". The offset reading is in point 1.

## Quotes re-fetched and grepped

All quotes in the note's episode 10 and 11 source lists were checked. Each was found in the fetched bytes (the official-site images were read by eye):

- en-WP vol 6 list
- ja-WP: ep 10 row, the LHOS entry, the White entry, and the King of Despair entry
- fan wiki Episode 10, Chapter 14 and Episode 11
- b-ch #10 and #11
- official #10 and #11

No quote is struck.

## Table for point 4

Episode-side titles are ja-WP, backed by b-ch. Chapter-side titles are en-WP, backed by the fan wiki's Japanese title field. Fan-wiki chapter summaries are empty for chapters 3-13 except ch 2, so events cannot be matched on the chapter side for those. Every "same title" row below rests on titles alone.

| ep | episode title | chapter (ours) | chapter title | how matched | two lineages? |
|---|---|---|---|---|---|
| 1 | 魔封街結社 | 1 and 2 matched; 3 unconfirmed | 1 "Those Shrouded In Fog" (霧に烟ぶるものども); 2 "Watchman Leo"; 3 "Catastrophe" (カタストロフシティ) | Events, not title. The title is vol 1's subtitle. | **No.** The fan wiki's ep 1 summary against its ch 1 plot and ch 2 summary is one lineage; b-ch #01 is coarse. |
| 2 | 幻のゴーストワゴンを追え!! | 4 | "Follow That Phantom Ghost Wagon!" (幻の幽霊車両(ゴーストワゴン)を追え!!) | Same title, ruby variant. Events: the van with vacuum-packed humans. | Yes (title) |
| 3 | 世界と世界のゲーム | 5 | "A Game Between Worlds" (世界と世界のゲーム) | Same title in the fan wiki. en-WP's Japanese field reads 二つの世界の間のゲーム, which does not match. | Yes. en-WP's Japanese field is the odd one. |
| 4 | BLOOD LINE FEVER | 6 | "Bloodline Fever" (BLOOD LINE FEVER) | Same title | Yes |
| 5 | 震撃の血槌 | 8 | "The Tremorous Blood Hammer" (en-WP 震撃の血槌; fan wiki 震激の血槌) | Same title, one kanji variant | Yes |
| 6 | Don't forget to Don't forget me | 11 | "Don't Forget To Don't Forget Me" | Same title. Events: Nej and the burgers. | Yes |
| 7 | 拳客のエデン | 9 | "E-den of Master Fighters" (拳客のエデン) | Same title | Yes |
| 8 | Zの一番長い日 前編 | 12 | "Zapp's Longest Day Part 1" (Ｚの一番長い日（前編）) | Same title, full-width variant | Yes |
| 9 | Zの一番長い日 後編 | 13 | Part 2 (Ｚの一番長い日（後編）) | Same title, full-width variant | Yes |

**Episode 1, chapters 1 to 3.**

- **Chapter 1:** the fan wiki's ch 1 plot (letter to Michella, diner, monkey, Johnny Landis, Libra HQ, Femt's game) matches its ep 1 summary and b-ch #01 point for point.
- **Chapter 2:** the fan wiki's ch 2 summary also appears in ep 1, and is substantial, not an "element". The events are:
  - the sliced building
  - Chain chasing the monkey
  - Leo's eyes backstory
  - the police
  - Klaus
- **Chapter 3:** the fan wiki has no plot for it. Ep 1's last beats (the flea, Femt's rage, Klaus and Steven) are probably ch 3 but unconfirmed.
- **Stored value:** "1 (+2-3 elem.)" understates it.

## Numbered points

**1. SHOULD FIX: the numbering sentence is wrong at its start.**

- The note says "from its chapter 13 on its number is ours + 3". Weeb Central's chapter 13 is our extra 10.5. The offset is +3 from our 11 (= Weeb Central 14) on.
- The offset is not constant across the season. Derived from en-WP's list order with the three extras counted in line:

| our chapters | Weeb Central number | offset |
|---|---|---|
| 1-5 | same | 0 |
| 6-7 | +1 | +1 |
| 8-10 | +2 | +2 |
| 11-30 | +3 | +3 |

- Weeb Central has 33 chapters, which equals 30 + 3 extras. Its list carries no titles, so only 17 = our 14 (page 62's printed title) and 28 = our 25 (the author's calibration page) were read on pages. The rest is inferred. Say so.
- **Our numbering is pinnable by title.** The en-WP chapter list (vol 1: 1-4; vol 2: 5, 5.5, 6; vol 3: 7, 7.5, 8; vol 4: 9, 10, 10.5; vol 5: 11-13; vol 6: 14-16) and the fan wiki's chapter navigation agree. ja-WP has volume subtitles only, no chapter list.
- Ours 1-14 by title: 1 Those Shrouded In Fog, 2 Watchman Leo, 3 Catastrophe, 4 Follow That Phantom Ghost Wagon!, 5 A Game Between Worlds, 6 Bloodline Fever, 7 Day In, Day Out, 8 The Tremorous Blood Hammer, 9 E-den of Master Fighters, 10 One Butler's Blitzkrieg, 11 Don't Forget To Don't Forget Me, 12 Zapp's Longest Day Part 1, 13 Part 2, 14 Lunge!! Launch!! Lunch!!. The stored order (S2's ch 25 on ep 22) also matches en-WP numbering.
- **Calibration:** the en-WP episode list gives S2 ep 10 "Bratatat Mom", which is ep 22, so 28 = 25 lines up.

**2. SHOULD FIX: the open question on chapter 14's extent is settled by my pages.**

- Daniel Law's powered-suit briefing is in chapter 14 (images 14 and 24, printed 012 and 022). The restaurant scene with the "ARTIE!" shout is in chapter 14 (image 36), and Vivian's diner is too (image 46).
- Drop the run-sheet item "Daniel Law… drunk lover… not established". Replace it with: "seen in ch 14, images 14, 24, 36, 46".
- No scene I read is missing from the episode sources.
- The 4 anime-original scenes (the League meeting, Elder's barrier account, the King of Despair in the alley, the chapel with White) were not on any page read by either of us. A scan read cannot show absence. That standing rests on ja-WP's LHOS entry and the fan wiki's order.
- **Placement:** the lunch story runs from the first to the last beat, with the League meeting inside it and Daniel's briefing split by it. The Elder, King of Despair alley and chapel scenes come after the chapter's sushi bar. So the manga story is interleaved with and then followed by anime-original scenes. The "mixed" reading holds.

**3. SHOULD FIX: tone down "both ends are beats of the episode".**

- The first page matches. The last page is the sushi bar, which the episode has.
- But the last page's beat is Zed revealing he dislikes raw fish. The episode sources have Zapp sick from tuna and then going to the hospital. No source names Zed's line.
- Write "the sushi bar, as an episode beat", not "both ends match". The note's alternative sentence (`14 (from the lunch invitation through the closing sushi-bar page)`) is the safer one to write.
- Pages 57-61 would settle whether Zapp's tuna gag is in the chapter.

**4. SHOULD FIX: the episode 1 row says "not checked", but there is a finding.**

- Chapters 1 and 2 are both substantially in ep 1, and chapter 3 is unconfirmed. See the table above.
- Write the stored "1 (+2-3 elem.)" as "1-2 matched, 3 unconfirmed", not "1 plus elements".
- Before splitting the season's list onto its own episodes, do not put ch 3 on ep 1. Mark that row unconfirmed from two lineages.

**5. SHOULD FIX: episode 11 "no chapter" is earned. Add the stronger source.**

- Sources: official #11, b-ch #11, the fan wiki and en-WP all place the episode wholly in the White/Black/King of Despair thread. No title in the full list of 30 chapters (not only vols 1-6) names Paint, Black, White, Macbeth or Halloween.
- ja-WP's "テレビアニメ" section says the White thread is a character the anime added to link the self-contained episodes: 「レオとアニメオリジナルキャラクターであるホワイトの関わりがエピソードとエピソードを繋ぐ縦軸として随所に挿入され」. The note's "they cannot prove that no manga scene is in the episode" is true, but this ja-WP line and the stored A43 divergence row both back the filler reading. Cite them. Confidence stays medium.

**6. NOTE: label, flag and confidence are right.**

- Medium for chapter 14 on episode 10 holds.
- The "fan scan only" flag should apply only to the extent. The identity of chapter 14 rests on two title lineages and on events.
- Every could_not_reach entry is right. The empty Daniel_Law capture entry is irrelevant now.

**7. NOTE: the stored C1 reason has a second clause.**

- The stored C1 reason reads "ep 10 covered 14 partially; WDTALO recommends restarting from ch 1 after S1".
- The note's "ep 12 has no reason to keep continue 14" ignores the second clause. Whether the continue is 14 or 1 is Sean's ruling.
- S2's stored positions do not continue at 15 (ep 14 sits at 21-22).

**8. NOTE: types of episodes 10 and 11.**

- Ep 10 as mixed holds. Ep 11 as filler holds. Both are consistent with ja-WP, the official synopses and the fan wiki.

Files: `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/blood-blockade-battlefront/ep10-11.md` (the note), `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/blood-blockade-battlefront/v10/` (my fetches; text only, no images).

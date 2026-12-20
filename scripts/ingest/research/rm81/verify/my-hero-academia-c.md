# My Hero Academia — RM81 wave 2 verdict (split c), adversarial read

No attacked row is refuted: all six changes hold, three with landing notes, and the 432-to-431 flag is right as a flag. Every quote I fetched is on its cited page.

The validator passes on the file (`change 6, keep 17`, 0 faults).

| ask | row (stored → verdict → verifier) | change/keep | result | why, with the URL and words |
|---|---|---|---|---|
| 70 | Eri special @ 171.5 — stored: order-only watch-order entry, record `{chapter 431.5, volume 42, chapters_adapted "431.5", kind special}` → verdict: chapter, volume and chapters_adapted null, kind special → verifier: right, and volume 42 is positively refuted | change | HOLDS WITH NOTE | Fandom API `Chapter_431.5`: 「\|chapter title = Special One-Shot」, 「\|volume = ''[[My Hero Academia: Ultra Age: The Final Fan Book]]''」, 「\|pages = 5」, 「\|date = May 2, 2025」; no number in the infobox. AniList 218980: `ONE_SHOT`, 「僕のヒーローアカデミア 特別読切」, start 2025-05-02, "Note: Included in My Hero Academia: Ultra Age: The Final Fan Book", relation to 85486 `SIDE_STORY`. En-WP `List_of_My_Hero_Academia_chapters`: vol 42 「OriginalRelDate = December 4, 2024」, `Numbered list\|start=423`, nine entries ending 「"More"」. |
| 66 | Eri special @ 171.5 — stored: applied record, `adapts "ch 431.5"`, air_date 2026-08-03, anilist 211711, order_only → verdict: `adapts` names the one-shot, the rest kept → verifier: every other field holds | change | HOLDS WITH NOTE | AniList 211711: `SPECIAL`, 1 episode, 6 minutes, start 2026-08-03, `ADAPTATION 218980`, `PREQUEL 204356`. Fandom `I_am_a_hero_too`: 「\|jp air date = July 3, 2026 (Anime Expo 2026, Limited)<br> August 3, 2026」, 「\|adapted from = [[Chapter 431.5]]」. |
| 68 | override chain — stored: eight season ids, extras 204356 and 211711 after 182896, ruledExtent "…matching the manga's .5 bonus format" → verdict: ids and extras kept, that clause reworded → verifier: structure holds; the words are Sean's | change | HOLDS | AniList 204356: `PREQUEL 182896`, `SEQUEL 211711`, native title 「僕のヒーローアカデミア No. 170+1 「More」」, so "170+1" is the special's own title. The verdict puts the reworded clause in `for_sean`, where it belongs. |
| 55 | eps 117, 118 — stored: canon, 117→270 [267], 118→273 [271] (manual), each with rearranged {267-273} → verdict: rearranged {267-270} → verifier: right | change | HOLDS | Fandom `Episode_118`: 「[[Chapter 267]] (p. 19)<br>[[Chapter 269]] (p. 15 - 16)<br>[[Chapter 270]] (p. 2, 19)<br>[[Chapter 271]]<br>[[Chapter 272]]<br>[[Chapter 273]] (p. 1 - 11)」. `Chapter_270`: 「[[Episode 117]] (p. 1 - 18)<br>[[Episode 118]] (p. 2, 19)」. Netflix ja track, ep 118: 00:23 「踵半月輪(ルナアーク)！」, 02:27 「（エクスレス）壊しとこう」, 02:49 「（死柄木）寒い」, opening song at 02:52. Programming-cafe: 「第117話 継承 … 267 第28巻 268～270」, 「第118話 … 271～273」. Medium is the right confidence: the page split is the fandom's alone. |
| 56 | ep 126 — stored: canon, END 295 [294] {220 (p.1-11), 294 (p.8-17), 295}, graft {220 + 294-295} noted "Twice backstory" → verdict: graft {220 (p.1-11)}, Mr. Compress's memory → verifier: right | change | HOLDS | Fandom `Episode_126` summary: "Mr. Compress recalls back to six months before … remembering how no one in the League asked him about his past"; its differences: "The League of Villains' encounter with the CRC and their following conversation that was omitted from Season 5 is added here in a flashback." `Chapter_220`: 「[[Episode 108]] (p. 8, 12 - 15)<br>[[Episode 126]] (p. 1 - 11)」. Track: 03:38 「（Mr.コンプレス） 誰も過去を詮索したりしなかった」, 07:14 「（Mr.コンプレス）半年前まで」. Twice has six lines in the scene. |
| 74 | ep 160 — stored: canon, END 400 [399] {377 (p.1), 399-400} (manual); abridged {396-398 (recap) + 399-400}, recap {396-398}, rearranged {377 (p.1)} → verdict: the abridged note dropped, recap kept → verifier: right, on a stronger quote than the one cited | change | HOLDS WITH NOTE | My count: 124 of ep 160's 173 caption lines before 10:10 are word for word ep 159's, from its 10:45 to 21:25; two match after 10:10. Fandom `Episode_160` differences: "The battle between All Might and All For One is extended in the anime", and one omission only: "The anime omits the Quirk combination that All For One uses to attack All Might". Programming-cafe: 「第160話 八木俊典：ライジングオリジン … 396～398 第40巻 399～400」. |
| flag 2 | series total — stored: total_chapters 432, latest_known 431, v42 "423-?" → verdict: a flag, 431 under N36 → verifier: accurate | flag | HOLDS WITH NOTE | Programming-cafe: 「第42巻 完結 全431話」 and 「431 \| No.431 More」. Fandom `Chapter_431`: vol 42, 38 pages, December 4, 2024. En-WP: vol 42 runs 423 to 431. AniList 85486: `chapters: 432`, the stored figure's source. N36: "a numbered chapter of the main story printed only in a volume counts". |
| 49 | ep 122 — stored: canon, END 285 [282] v29 (manual) → verdict: keep → verifier: sound | keep (sampled) | HOLDS | Fandom `Episode_122`: 「[[Chapter 282]] (p. 5 - 17) … [[Chapter 285]]」; `Chapter_285` closes "Katsuki, without even thinking, pushes Deku out of the way". Programming-cafe: 「第122話 爆豪勝己：ライジング \| 282～285」, 第30巻 at ep 123. Track: 21:46 「体が勝手に動いてた」, ending song 21:51. |
| 54 | ep 136 — stored: canon, END 322 [320] v33 (manual) → verdict: keep, high → verifier: sound; the second lineage gives a bound, as the verdict says | keep (sampled) | HOLDS | Fandom `Episode_136`: 320, 321, 322; `Chapter_322` closes "Ochaco stops him … everyone is determined to not let him go". Programming-cafe: 「第136話 デクvsA組 \| 320～」, 「第137話 未成年の主張 \| 323～325」. Track: 21:35 「私たちは もう 君を離さない 離されない」. |
| 38 | ep 159 — stored: canon, END 398 [395] v39 (manual) → verdict: keep, "±1" dropped → verifier: sound | keep (sampled) | HOLDS | Fandom `Episode_159`: 395 to 398; `Chapter_398` closes "the vestige of All Might within One For All senses the battle nearby". Programming-cafe: 「第159話 "個性"無き戦い \| 395～398」, 「第7期 \| 第34巻(No.329)～第39巻(No.398)」. Track: 20:37 「スラスター "ウラビティ" "インゲニウム" 出力全開！」, 21:25 「オールマイト！」; the last line is 21:28 「なあ 勝とうぜ 緑谷少年！」. |
| 32 | batch 15 record — stored: `{file …/batch15/out/my-hero-academia.json, anchors 7, zoneAcks 0}` → verdict: keep → verifier: exact | keep (sampled) | HOLDS | The file holds seven anchors (eps 27, 28, 34, 35, 36, 76, 104) and `zone_level_only: []`. Six match the stored rows on END, START, list and volume; ep 104 is stored filler with no anchor. |
| 28, 29 | batch 14 records — stored: 38 and 32 anchors → verdict: keep → verifier: exact | keep | HOLDS | Compared by script, every anchor: file a differs from the stored rows only on the STARTs of eps 119 and 135; file b only on ep 141's END (338 → 337) and the six STARTs the verdict lists. |

## Notes for landing

**The Eri special (asks 66, 68, 70)**

1. **It is one package in five places.** A half-applied set leaves "ch 431.5" on the entry.
   - The applied record: `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/applied/rulings-20260824.ts:72`.
   - The live record, edited in place: `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/watch-order-labels.ts:35`.
   - The chain's `ruledExtent`, its reason and the comment "ch 431.5": `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/override-chains.ts:302`.
   - The watch-order row's three columns, which the sync writes from the record.
   - The stored note at position 171.5.
2. **`repairs: []` is unchecked for that note.** The context prints no watch-order rows. The August script wrote "Adapts ch 431.5 (Ultra Age fan-book Eri one-shot). … the .5 matches the manga's bonus-chapter format" (`/Users/sean/Projects/mangamapper/scripts/ingest/history/apply-rulings-20260824.ts:131`). Read the stored row before applying; I did not read the database.
3. **The nulls land.** `WatchOrderRecord` allows null or absent fields, and `sync-watch-order.ts:64` writes `rec?.chapter ?? null`. A kind-only record is the T29 precedent.
4. **Cite A44 beside N35.** N35's "never numbered" clause sits in its source-shifts sentence about a series' chapter list. A44's base "a side story with no chapter number" says the same for a row, and AniList files the one-shot as a `SIDE_STORY` of the main manga.
5. **"Unnumbered" is two fan-curated lineages printing no number.** The fan book's own contents page was not read (Shueisha's book pages are closed; heroaca.com answered a challenge). The change does not depend on it: the one-shot came out five months after volume 42 and in another book.
6. **Ask 66's `reason_after` drops a ground that still holds.** The stored reason gives two grounds for the .5; "the special's shorter length" stands (6 minutes against 23 on AniList). Keep it in the reason and in the question to Sean.
7. **The special runs past the one-shot.** The fandom's chapter summary ends on Eri "pulling out her guitar"; its synopsis of the special adds the street performance ("The following weekend…"). "Adapts the one-shot, with the performance added" is the accurate wording for a note.
8. **The air date holds on two lineages.** The fandom also gives the Anime Expo screening of July 3 and a dub date of 2026-08-02; I found no rule on event screenings.

**Ask 74 (ep 160)**

9. **`keepFrom: false` alone removes nothing.** It is a field of a finished script's record. The drop lands as an A45 retirement in `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/retired-annotations.ts` (episodes [160], kind abridged), as wave 1 did for Jujutsu Kaisen ep 30.
10. **Replace the absence claim with the quote.** "No page sizes 399-400 as cut" shows nothing; the fandom's "extended in the anime" line is the evidence.
11. **"A Commission-room minute" is the police command room.** Lines 00:44 to 01:39 are 「（警察官）」 and 「（塚内）」. None is in ep 159's track; whether they are new or come from ep 158 I did not read.
12. **The count differs slightly.** I get 124 lines to the verdict's 117; the conclusion is the same.
13. **The title warning survives the drop.** Ep 160's anchor note also carries "Its title reuses ch 398's title".

**Asks 55, 56**

14. **Ask 55 is two corrections.** Eps 117 and 118 each hold a rearranged {267-273} row; both go through the corrections path.
15. **Ask 55, not read.** I did not read ep 117's captions, so I cannot say whether ep 118's cold open partly replays it. The fandom's own split puts page 2 of chapter 270 in both episodes.
16. **Ask 56 corrects the note as well as the chapters.** "Twice backstory" goes with it; the kind stays graft.
17. **Ask 56: "The chapter's opening" overstates it.** Pages 1 to 11 of 15 are most of chapter 220, and Spinner's outburst is the fifth of the summary's seven paragraphs.

**The total (flag 2)**

18. **It lands only as a chapter-space entry.** `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/chapter-spaces.ts` has none for this series, and a bare repair would not survive the next re-derive (P8).
19. **No publisher page stands behind 431.** All three sources are secondary; en-WP's volume 42 entry cites Shueisha. RM82 sorted the series `mu_not_a_total` and never read its total against the publisher (`/Users/sean/Projects/mangamapper/docs/restructure/2026-12-15-rm82/sort/rows.jsonl:73`).
20. **Volume 42's open end closes with it.** "v42: 423-?" becomes 423-431.

**Process**

21. **The verdict's heroaca.com pair names two refused addresses.** If the sitemap was asked after the home page's challenge, that is a second try on a refused host. The verdict rests nothing on the site.

## Could not reach

| before | refused | what it would show |
|---|---|---|
| `https://graphql.anilist.co` | `https://myheroacademia.fandom.com/robots.txt` (403, Cloudflare "Just a moment...") | The wiki's robots file. Its `api.php`, the fandom record's first route, answered 200 and is what I read, a second or more apart. |
| `https://heroaca.com/robots.txt` (the verdict's pair; I did not try the host) | `https://heroaca.com/` and `https://heroaca.com/wp-sitemap.xml` (Cloudflare challenge, 403) | The official site's dates and numbering for the two specials. |

## Summary

Thirteen asks and one flag were attacked: none refuted. Asks 66, 70 and 74 and the flag hold with notes; asks 28, 29, 32, 38, 49, 54, 55, 56 and 68 hold clean. The points to settle before this reaches Sean are the stored note at 171.5, the A45 route for ep 160's abridged row, and the "shorter length" ground restored to ask 66.

Read today: AniList's API, the fandom's `api.php`, en-WP's API, programming-cafe (robots file first: 200, nothing closed for the list page), and the Netflix ja captions from the kitsunekko mirror (both GitHub robots addresses answer 404; the season 6 folder's `anilist_id` is 139630).

Not read: Shueisha's pages, heroaca.com, Sportskeeda, ep 117's captions, the database, and the five endpoint keeps outside the sample (eps 124, 126, 131, 133, 138).

About 39 tool calls. Downloads are removed and no repo file changed.

# Fullmetal Alchemist: Brotherhood — RM81 wave 2 verdict, adversarial read

Nothing is refuted: every quote I fetched is on its cited page, and no row, standing or position moves. The one change (ask 1) holds with notes, and one of them is yours to rule on: the Irie interview touches a leg of the reason you ruled "no adoption" on 2026-08-26, and the verdict settles that inside a note with no `for_sean`. The verdict carries four flags, not three; all four are true against the repo, two with small corrections.

| ask | row (stored → verdict → verifier) | change/keep | result | why, with the URL and words |
|---|---|---|---|---|
| 1 | ep 1 — stored: filler + divergence (note "…ja-WP: faithful except episode 1… commissioned, not declared"), no anchor, AFL: anime canon → verdict: filler + divergence, note reworded, "Not adopted (T26)" → verifier: quotes and facts hold; three wording overreaches, and the adoption conclusion goes to Sean | change | HOLDS WITH NOTE | ja-WP API (revid 111587399): 「本作品は第1話・第27話{{Efn2\|第27話は所謂[[総集編]]となっており…}}を除けば、ほぼ原作に沿った展開や内容でストーリーが進行する。」 The compare API (111468851 → 111587399) shows the old 「第1話を除けば」; the revisions API dates the edit 2026-10-31T09:46:41Z. Same page: 「キャラクターデザインは、原作者のラフイラストを基にして…{{R\|#1}}」 (#1 = the official guidebook) and 「原作者自ら何度か脚本会議に出席しており」 (ref: Nintendo DREAM, 2009-08-21). `https://www.animenewsnetwork.com/feature/2017-11-30/interview-yasuhiro-irie/.124659` (dated 2017-11-30T13:00:00-05:00): "Arakawa-sensei, did attend first meetings, and of course she also checked the storyboards and the scripts at that time … so she and the editor just attended the meetings for the first episodes. They were there to sort of check and see what kind of direction the production was heading". The interview never names Isaac or episode 1. fma.fandom `Episode 1 (2009 Anime)`: "It features an anime-original story and is almost entirely noncanonical to the original manga." `Isaac McDougal`: "an original character exclusive to the [[…\|2009 anime series]]". No anchor, no adopted or side_source record, type vocabulary intact (A1, T26, T27 clean). |
| 2 | ep 1 — stored: filler (T6 pin) → verdict: keep, reason rewritten → verifier: sound; quotes read in passing | keep | HOLDS | `https://www.b-ch.com/titles/2887/001`: 「多くの人を殺めながらも、何かを企みセントラルで暗躍するアイザック。その狙いとは…？」. Subtitle track (kitsunekko mirror, `.kitsuinfo` anilist_id 5114): 0:00:11 「氷結の錬金術師　ですか」, 0:05:38 「名前はアイザック·マクドゥーガル」, 0:21:56 「そう　アイザックは死んだのね」. en-WP's episode list credits ep 1 "WrittenBy = [[Hiroshi Ōnogi]]", storyboard Yasuhiro Irie: no Arakawa credit. Its reason leans on the same "a design and a check" sentence as ask 1 (note 1). |
| 3 | Brotherhood → fullmetal-alchemist — stored: alternative (I17, ruled) → verdict: keep → verifier: the kind holds on four lineages; the tie-breaker is the verdict's own, and keep-or-retire is not put to Sean | keep (sampled) | HOLDS WITH NOTE | ja-WP (2009 article): 「…独自の完全オリジナルストーリーとなっており、本作品との関係性はない。」 ja-WP (2003 article): 「中盤以降は完全アニメオリジナルのストーリーとなり…」 and 「最終話の後日談を描く完結編として、『劇場版 鋼の錬金術師 シャンバラを征く者』」. `https://www.b-ch.com/titles/215/`: 「後半から終盤は完全オリジナルとなっている。…最終回後の物語は『劇場版 鋼の錬金術師 シャンバラを征く者』に続いている【アニメ評論家 氷川竜介】」. en-WP: "is the second independent [[anime]] television series adaptation". AniList GraphQL today: 5114 ALTERNATIVE 121; 121 ALTERNATIVE 5114 and SEQUEL 430. |
| flag 1 | relation kinds, same shape — stored: Brotherhood alternative; fruits-basket-2019 and shaman-king-2021 remake → verdict: a flag → verifier: true | flag | HOLDS | `scripts/ingest/lib/rulings/relations.ts:174, 183, 192`. AniList today: 105334 "ALTERNATIVE 120 ANIME TV Fruits Basket 2001"; 119675 "ALTERNATIVE 154 ANIME TV Shaman King 2001". The flag states AniList's kind for all three while saying two "were not read"; I read them and the claim is right. |
| flag 2 | I17's why line — verdict: does not hold for FMA → verifier: true; quote cut, file misnamed | flag | HOLDS WITH NOTE | `scripts/ingest/lib/ledger/i.ts:356`: '"remake" is not an AniList concept — Sword Oratoria, Railgun, HxH 2011 and FMA 2003 vs Brotherhood each needed a kind AniList cannot express.' `scripts/ingest/relations.ts:14` has 'ALTERNATIVE' in `AUTO_KINDS`. Witnesses: `['hunter-x-hunter', 'fullmetal-alchemist']`. |
| flag 3 | the reverse auto row beside a ruled pair — verdict: a code reading → verifier: the reading is right; the list is one short | flag | HOLDS WITH NOTE | `scripts/ingest/relations.ts:57-59`: `if (key.startsWith(`${from}→${to}→`)) rows.delete(key);` clears one direction only; the auto loop above it writes both. The flag lists five ruled remake pairs; the map holds six (`dragon-ball-z-kai → dragon-ball-z`, `lib/rulings/relations.ts:73-75`). |
| flag 4 | ep 27 — stored: filler, AFL: filler → verdict: agrees with ja-WP's new exception, no repair → verifier: true | flag | HOLDS | ja-WP's footnote: 「第27話は所謂[[総集編]]となっており、キャストは新作パートの出演者とナレーションのみが表記された。」 The context prints "27 [filler \| AFL: filler] Interlude Party". |

## Notes to fix before it reaches Sean

**Ask 1**

1. **The adoption conclusion is Sean's, and the new evidence touches his reason.** Batch 18 put the call to him with "AGAINST = no declaration, no per-episode supervision credit", and added "if Sean reads author-supplied design + script-meeting attendance as supervision, the alternative is canon + adopted{author} at medium".
   - Irie now says she "checked the storyboards and the scripts" of the first episodes, episode 1 among them.
   - T26's author basis lists "supervised" beside "incorporated". The note answers only the second ("never an act writing this episode's events into the manga").
   - The case for filler is still the stronger one: the check covered the opening episodes as a whole, canon ones included, which is the Kodachi shape ("blanket supervision … REJECTED … because it also covers undisputed filler", `standing-annotations.ts:60`).
   - Add a `for_sean` line with both readings, and have the note name the blanket reason in words.
2. **"No manga pages are adapted" is more than either source says.** fma.fandom says "almost entirely noncanonical"; ja-WP says the series mostly follows the manga outside episodes 1 and 27.
   - The track carries a recall of the failed transmutation: 0:17:06 「錬金術師最大の禁忌　人体錬成をやったんだな」, 0:17:22 「持っていかれたぁ」 (words only; I cannot size the scene).
   - Filler is not at risk: T28 types a recall as filler.
   - Write "an anime-original story". That also sits better with the kind's own definition, "the episode departs from the source material it adapts" (`scripts/ingest/lib/annotations.ts:20`).
3. **One parenthetical carries two sources for a claim only one makes.** "(Irie, ANN 2017-11-30; Nintendo DREAM 2009 via ja-WP)" hangs on "attended the first episodes' meetings and checked their scripts and storyboards". Nintendo DREAM, through ja-WP, says only 「何度か脚本会議に出席」 (attended script meetings several times). The first-episodes limit and the checking are Irie alone, in ANN's English. Split the attribution.
4. **"(the manga starts at ep 2)" is cited to the wrong page.** The Episode 1 page says skipping it "makes it so that the anime starts at the exact same point in the story as the manga". The plain statement is on the uncited `Episode 2 (2009 Anime)` page: "the first episode which is canon to the manga", "adapted from content in [[Chapter 1: The Two Alchemists]], [[Chapter 2: The Price of Life]], [[Chapter 21…]], [[Chapter 23…]] and [[Chapter 24…]]". Cite that page, or use the Episode 1 page's own words.
5. **"Whose only Isaac is an unseen name" — "only" is the verdict's word.** fandom has "a man named Isaac, who is never seen". ja-WP's own line, which the verdict did not quote, is more careful: 「原作の漫画では…「アイザック隊」が名称のみ登場しているが、基になったキャラクターかは不明。」 (a unit's name only; unknown whether it is the basis). Quote ja-WP's line and drop "only".
6. **Small fixes.**
   - The compare source's lineage says `action=parse`; the URL is `action=compare`.
   - The ja-WP quote's ellipses put 脚本会議 after the characters section; on the page it comes before.
   - 'except episodes 1 and 27' in single quotes is a translation, not the page's words; "faithful" stands for ほぼ原作に沿った (mostly follows the original).
   - The findings call Bandai Channel "the licensor"; its lineage line rightly says the licensed streaming service.
   - The finding runs four sentences against the protocol's three.
   - The track is "not calibrated against a viewing of Sean's", as the verdict says; it backs the pages and is not leaned on alone.
7. **The change lands.**
   - One map entry, edited in place at `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/standing-annotations.ts:470-479`; the store keys series, episode and kind, so nothing collides.
   - The note grows from 216 to 662 characters; I found no cap in `annotations.ts`.
   - Ask 2's reason at `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/episode-types.ts:798-805` still quotes 'except episode 1' and takes its `reason_after`.
   - The note keeps the stored opening "Anime-original prologue". T19 retires 'anime-original' from strings a user reads; 23 notes in the map carry it today and no gate holds notes to it. That is a catalog question, not this verdict's fault.

**Ask 3**

8. **The "own sequel film" tie-breaker is not I17's test.** I17 separates "mutually divergent tellings" from "superseding re-adaptation". The sources prove the first directly (ja-WP and Hikawa: wholly original from the midpoint). The film argument adds nothing the rule asks for and is the line flag 1 then questions.
9. **The verdict's own quote elides a counter-word.** The ja-WP 2003 article, between the two quoted sentences, calls Brotherhood 「2009年に再アニメ化された」 (re-adapted in 2009), the remake-leaning word. Flag 1 should carry it.
10. **Keep or retire is not put to Sean.** The finding admits the auto layer "would write the same kind". The protocol's `retire` covers a value that "a gate derives … without it". Keeping it as a pin is defensible, but it is a call and has no `for_sean`.
11. **Small fixes.** The ja-WP 2003 source's lineage is copied from the 2009 article ("citing the official guidebook, Animage and Nintendo DREAM"); that article's cites are others. The finding runs seven sentences against three.

**Flags**

12. **Flags 2 and 3 name the wrong file.** `AUTO_KINDS` and the ruled loop are in `/Users/sean/Projects/mangamapper/scripts/ingest/relations.ts`, the writer. `/Users/sean/Projects/mangamapper/scripts/ingest/lib/rulings/relations.ts` is the map.
13. **Flag 2's quote drops "Sword Oratoria, Railgun," with no ellipsis.** The point stands.
14. **Flag 3's list omits dragon-ball-z-kai → dragon-ball-z.** It stays a code reading: neither the author nor I read the stored relation rows.

## Summary

Eight rows attacked: none refuted; four hold with notes (ask 1's change, ask 3's keep, flags 2 and 3) and four hold clean (ask 2, flags 1 and 4).

The one thing that needs Sean before landing is note 1. The rest are wording fixes: "an anime-original story" for "no manga pages are adapted", the split attribution, the Episode 2 cite, and ja-WP's own line on the manga's Isaac.

**What stands behind this**
- Checked: 16 quotes against fetched bytes (ja-WP 2009 and 2003 articles, the compare and revisions APIs, two fma.fandom pages plus Episodes 2 and 3, the ANN interview, two Bandai Channel pages, en-WP's episode list, AniList for four entries, the subtitle file). `validate.py` on the file: 0 faults.
- Cross-check only: `https://www.slashfilm.com/947775/how-fullmetal-alchemist-brotherhood-created-an-original-villain-for-its-first-episode/` (2022-08-01), "an entirely original story featuring an anime-exclusive villain"; it cites no interview.
- Not read: ask 4's sources (hagaren.jp), animefillerlist, the guidebook and Nintendo DREAM themselves (both only through ja-WP), the database, and the episode itself.

**Could not reach**
- Mine: none. No page refused; slashfilm answered a same-host trailing-slash redirect.
- The verdict's own, ask 2, not retried: before `https://www.hagaren.jp/fa/story/` (404, page gone); refused `https://web.archive.org/cdx/search/cdx?url=hagaren.jp/fa/&matchType=prefix&collapse=urlkey&fl=timestamp,original,statuscode&limit=300` ("Internet Archive: Temporarily Offline").

**Hosts for the read-from record**
- `www.animenewsnetwork.com`: recorded as not surveyed; robots read first and alone today, 200, `/feature/` not disallowed, Crawl-delay 2.
- `www.slashfilm.com`: no record; robots 200, the article path not disallowed.
- `www.b-ch.com` and `raw.githubusercontent.com`: robots 404, as their records say.

About 35 tool calls; the subtitle file and every download removed; no repo file changed.

Sources:
- [ja.wikipedia: 鋼の錬金術師 FULLMETAL ALCHEMIST (API)](https://ja.wikipedia.org/w/api.php?action=parse&page=%E9%8B%BC%E3%81%AE%E9%8C%AC%E9%87%91%E8%A1%93%E5%B8%AB_FULLMETAL_ALCHEMIST&prop=wikitext&format=json&formatversion=2)
- [ja.wikipedia: revision compare 111468851 → 111587399](https://ja.wikipedia.org/w/api.php?action=compare&fromrev=111468851&torev=111587399&format=json&formatversion=2)
- [ja.wikipedia: 鋼の錬金術師 (アニメ) (API)](https://ja.wikipedia.org/w/api.php?action=parse&page=%E9%8B%BC%E3%81%AE%E9%8C%AC%E9%87%91%E8%A1%93%E5%B8%AB_(%E3%82%A2%E3%83%8B%E3%83%A1)&prop=wikitext&format=json&formatversion=2)
- [fma.fandom: Episode 1 (2009 Anime) (API)](https://fma.fandom.com/api.php?action=parse&page=Episode%201%20(2009%20Anime)&prop=wikitext&format=json&formatversion=2)
- [fma.fandom: Episode 2 (2009 Anime) (API)](https://fma.fandom.com/api.php?action=parse&page=Episode%202%20(2009%20Anime)&prop=wikitext&format=json&formatversion=2)
- [fma.fandom: Isaac McDougal (API)](https://fma.fandom.com/api.php?action=parse&page=Isaac%20McDougal&prop=wikitext&format=json&formatversion=2)
- [Anime News Network: Interview: Yasuhiro Irie](https://www.animenewsnetwork.com/feature/2017-11-30/interview-yasuhiro-irie/.124659)
- [Bandai Channel: 鋼の錬金術師 FULLMETAL ALCHEMIST 第1話](https://www.b-ch.com/titles/2887/001)
- [Bandai Channel: 鋼の錬金術師 (2003)](https://www.b-ch.com/titles/215/)
- [en.wikipedia: List of Fullmetal Alchemist: Brotherhood episodes (API)](https://en.wikipedia.org/w/api.php?action=parse&page=List_of_Fullmetal_Alchemist:_Brotherhood_episodes&prop=wikitext&format=json&formatversion=2)
- [AniList GraphQL](https://graphql.anilist.co)
- [SlashFilm: How Fullmetal Alchemist: Brotherhood Created An Original Villain For Its First Episode](https://www.slashfilm.com/947775/how-fullmetal-alchemist-brotherhood-created-an-original-villain-for-its-first-episode/)

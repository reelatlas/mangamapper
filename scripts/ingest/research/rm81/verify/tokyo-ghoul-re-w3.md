# Tokyo Ghoul:re — RM81 wave 3a positions, adversarial read

The rows and the retired annotation hold on the sources cited: every caption and wiki quote is on its page, and all five sampled chapters are parts. One position does not land: ep 20's continue point regresses once the annotation is gone.

Sources, by short name:
- **captions**: `https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/subtitles/anime_tv/Tokyo%20Ghoul.re%202/…S03E17` to `…S03E20…Netflix.ja[cc].srt`.
- **wiki**: `https://tokyoghoul.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=Re: …` (API only).
- **walk**: as in the Kingdom report.

| ask | row | kind | result | why, with the URL and the words |
|---|---|---|---|---|
| 1 | ep 18 — stored: canon, END 118 [100], continue 118/open set by hand, `rearranged{99-120}` → verdict: keep, question for Sean on 118 p.9-16 → verifier: facts are on the sources; one leaned-on source is uncited | keep | HOLDS WITH NOTE | Captions ep 18: 20:46 「えー 局長でーす」, 21:00 「彼らの名は“オッガイ”」, 21:53 「さあ パーティーの始まりだ！」. Wiki `Re: Chapter 118` in order: the speech, "At :re, Shuu Tsukiyama …", "Takizawa then tosses Amon's cross necklace to Kaneki", "Akira Mado wakes up". Wiki `Re: Episode 18`: "[[Re: Chapter 118]] (Pages 1-8)"; `Re: Episode 17`: "(Pages 17-18)". Eps 19 and 20's lists hold no 118. `value_after` equals the stored value. The finding leans on ep 17's captions without citing them. I read that file: 滝澤 appears only at 7:05 and 7:47, there is no cross line, and 12:55-14:45 is Amon with Kaneki. The infobox says 118 has 19 pages and the map tops out at 18. I did not check eps 1-16 or 21-24. Walk: 121/walk. |
| 2 | ep 19 — stored: canon, END 132 [121], `abridged{121-164}` → verdict: annotation retired, weights and placement added → verifier: sound, and it lands | change | HOLDS | Sampled 121, 126, 131. Ch 121: captions 0:07-1:16 (「次は よけるなよ」) is the wiki's second scene, "Akira then meets Koutarou Amon … a kiss"; 3:31 「あんた 童貞？」 is its last, "she inquires about his virginity"; the opening Akira and Kaneki talk has no line in eps 17-20. Ch 126: 12:35 cheers, 13:10 「父さんと母さんの」「宝物だから あんたにあげる」 is "she tosses him a ring"; wiki `Re: Episode 19` lists the bouquet and "A conservation between Mutsuki and Urie" as cut. Ch 131: 17:50 「子ども できた」 is its last paragraph. The stored annotation's own note is a skip list: "whole chapters cut inside linear runs (127, 140-142, …)". Walk: 133 unchanged; the note gains "Ch 121, 126, 128-131 partially adapted". |
| 3 | ep 20 (rows, annotation) — stored: canon, END 144 [133], `abridged{121-164}` → verdict: annotation retired, rows stand → verifier: sound | change | HOLDS | Sampled 139, 144. Ch 139: 7:14 「いきますよ」, 7:17 「シオ リは左を ユは右」 is "Hirako blocks while giving orders for Shio and Rikai to attack Hajime and for Yusa to attack Ui"; the episode page says "Yomo never faces off with Mutsuki and Shinsanpei". Ch 144: 19:28-19:55 the Kanekis (「ムカデみたいに」), 21:25 「僕の勝ちだ」, 22:10 「かわいい かわいい 僕の竜」; the episode page says "Most of the conversation between Kaneki's personalities is cut". |
| 3 | ep 20 (as delivered) — stored: continue 145/walk → verdict: list unchanged, `continue_facts` "which finishes it" → verifier: the position contradicts its own facts | change | REFUTED | Walk with the verdict: ep 20 goes 145/walk → 144/open, "Ch 135, 138, 139, 143, 144 partially adapted". `read-list.ts` prints "144: part (a share)" for "144 (p.6, 13-19)", with no "closes its chapter". The annotation was what made 144 count as finished. "The chapter's last page" is not on the cited source either: the infobox says "page = 20", and the summary's last line ("Throughout Tokyo, explosions erupt") comes after Furuta's. Five wordings with pages all read as an open part; only "144 (tail)" closes. |

## Notes for landing

1. **Ep 20 lands only with a closing share on 144**, in words the walk reads as closing. That is the session's wording to find; a page range blocks every closing word I tried. Otherwise the reader of ep 20 is sent back to 144.
2. **Page numbers are one lineage**, as the verdict says. The lineage disagrees with itself by a page: ch 126 is mapped "17-19" with an 18-page infobox; ch 144 "13-19" with 20; ch 118 "17-18" with 19.
3. **Two short rows keep no weight** (129 p.18, 144 p.6, "weight unread"). The rule asks a weight on every short first showing.
4. **Eps 21 and 22 still carry `abridged{121-164}`.** Their rows are all whole, so nothing conflicts today (157 and 165). I did not run the walk without it there.
5. **The question for Sean on ep 18 is fairly put.** The walk's 121 arises because ep 18 airs after ep 17; the part it calls "last" is the chapter's first eight pages.

Not read: animefillerguide; Wikipedia; any scan of these chapters; chs 128, 129, 130, 135, 138, 143 against the captions beyond the lines the verdict quotes.

The verifier returned this report in its reply; the session saved it here word for word (2026-12-21).

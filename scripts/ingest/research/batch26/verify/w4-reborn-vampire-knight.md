<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written -->

# Batch 26, wave 4: verification of reborn and vampire-knight

Neither verdict contradicts a ruling. The Reborn context's rulings (G53, R21, T6, T28, T29, A1, A4, C1, P24) do not touch ep 29. The Vampire Knight context's only ruling is G53, an air date for ep 19.

`hold.py` passes both (ok, 1 of 1 each). It checks the reading against the sentence, not whether the sentence is true.

## reborn (REBORN!)

Stored for ep 29: mixed, sentence "41 (loosely, per fandom 'possibly')", START 41, END 41.

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 29 | Moegirl (`zh.moegirl.org.cn/…HITMAN_REBORN!`): the 使用原作 column pairs anime ep 29 with 目标41(5卷), aired 4月28日 | **holds** | I read the page myself. The row "目标29 \| 恋人はブロッコリー？ \| 情人是花椰菜？ \| 目标41(5卷) \| 4月28日" is there as quoted. "目标29" is the episode label and "目标41" is the manga chapter. The next row, ep 30, reads 目标48-50(6卷), so the table is aligned. |
| 29 | How Moegirl marks episodes it calls original | **holds** | Original episodes carry a prefix: ep 27 reads "原创+目标20(3卷)", ep 71 "原创+目标40(5卷)", and others read "原创+目标…" or bare "原创". Ep 29 has no prefix, so Moegirl does not call it original. |
| 29 | en-WP chapter list: "Target 041 Malfunction/故障", with the vol 5 summary ending "Lambo also turns into a teenager, whom Kyoko's friend tries to have a date with, but Lambo still retains his childish behavior" | **holds in part** | Both are on the page as quoted, and the title sits between 040 "Dojo Busters" and 042 "The Zoo". The summary is for the whole of vol 5 (ch 34-42). It is not a ch 41 summary. The verdict says so in `shows`, but `sentence_after` still places the scene in ch 41. |
| 29 | en-WP characters: Hana's crush on the 15-year-old Lambo, cited to "Reborn!, Vol. 5 … chapter = Target 41" | **holds** | Found as quoted. This is the only chapter-level quote. It supports Hana's crush on teen Lambo in ch 41, not a date or a malfunction. |
| 29 | Bandai Channel `b-ch.com/titles/5045/029` and en-WP season 1 ep 29 | **holds** | Both found as quoted. Both are episode-only (no chapter named) and the verdict says so. |
| 29 | Independence and lineage | **holds** | Moegirl and en-WP are separate wikis. Each `lineage` says how the page was read. Moegirl's robots file has no ClaudeBot or anthropic-ai entry. I never touched the Fandom host. |
| 29 | `sentence_after` "41 (the Ten-Year Bazooka malfunction: Hana's date with a teenage Lambo who keeps child Lambo's behavior)" | **holds in part** | The crush is chapter-supported. The "date" and "keeps child behavior" come from the vol 5 summary, which names no chapter. The "bazooka malfunction" comes from the chapter title plus the episode summary. Under the tightened rule that an episode summary alone does not place a scene in a chapter, these should be struck or reduced to the title and the crush. |
| 29 | `reading`: ch 41 as `partially_adapted` | **does not hold** | The brief says "a parenthesis that only says what happens in the chapter sizes nothing: `78 (Komaku's report to Yuda)` is whole". This parenthesis only describes events, and ch 41 is the episode's only chapter (START = END = 41). By the brief, the row is `whole` with the words in `note`. The remark's "a part inside the range (rule 3)" does not apply, because rule 3 covers a chapter next to or away from the range. `partially_adapted` with no source for "part" is a size claim that nothing proves. The verdict itself says the share is unsized. |
| 29 | `confidence: medium` | **holds** | Moegirl is the one lineage that states the chapter. The author matched the episode synopses to en-WP's chapter material, which is two kinds of page. High is not claimed. |
| 29 | `repairs: []` | **holds** | Nothing forces a repair. Two of the three flags are fine. The third, that the loose_parallel note no longer fits, is correctly a flag and not a repair. |
| 29 | Summary against finding and flags | **holds in part** | The summary says the sentence "stops short of 'whole'". The reading nevertheless gives a row that the brief would call whole, or else a partial with no source for it. |

## vampire-knight

Stored for ep 25: canon, sentence "41-43 (partial/rearranged: Artemis scythe ch 41, battle ch 42, senate destruction ch 43 grafted in)", START 41, END 43. Ep 24 is "40" and ep 26 is "44-46 (heavily condensed; …)".

What kind of page each cited address is:

- **`…/List_of_Vampire_Knight_episodes`**: a mainspace article. It carries the episode summaries and no chapter numbers. The quotes are found as quoted: Guilty ep 12 "World's End" (aired 2008-12-22) and ep 11 "Two Souls" (aired 2008-12-15).
- **`…/List_of_Vampire_Knight_chapters`**: a mainspace list article. The vol 9 chapter list (39th to 43rd Night; 41st "Artemis", 42nd "Bloody Rose", 43rd "Vampire Night") and the volume summary are found as quoted.
- **`…/List_of_Vampire_Knight_characters`**: a mainspace article. The refs are found as quoted. They are "book 9, Chapter 42" on the Rido/Juri sentence and "Chapter 43" on the Ichio sentence.
- **`…/User:Hyakurei/Workpage`**: a draft in a user's space (namespace 2), not an article. Hyakurei created it on 2008-08-05, TedderBot made a bot edit in 2010, and Bruce1ee fixed lint errors in 2022. The current text is that 2008 draft. It is not a reviewed page.

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 25 | Episode-list quotes (scythe and Zero arrives; the Council and Takuma vs Ichijo; Night Class paralyzed) | **holds** | All found as quoted. They are events only, and `shows` says so. |
| 25 | Draft: "In chapter 41 … Artemis Rod … morphs into … scythe", shown as "page-cited from the manga" | **holds in part** | The words are on the page. The paragraph has no `<ref>` after it. The draft has 20 refs elsewhere (for example "chapter 35, pages 25-27"), but none on the ch 41 and ch 42 prose. "Page-cited" is therefore wrong for these passages. The mainspace characters article carries no "chapter 41" text. The scythe-in-41 placement rests on this unreferenced 2008 user draft alone. The vol 9 summary also has the scythe, but names no chapter. |
| 25 | Draft: Shiki regains consciousness in "Chapter 41" | **holds in part** | The words are on the page, with no ref. The use is to show ch 41 is split with ep 24 (ep 24's "Senri, now recovered…" was found). That is an inference from an unreferenced user draft. |
| 25 | Draft: "In chapter 42, Yuuki finally meets her uncle Rido … Yuuki protected Zero with her sycthe" | **holds in part** | Found as quoted. It is unreferenced. The characters article's ch 42 cite supports only Rido taking Yuki as a replacement for Juri. Neither source says Zero arrives in ch 42. The draft only says Yuki protected Zero once they were fighting. |
| 25 | Characters ch 43 cite (Takuma killed Ichio) | **holds in part** | The cite is on the "later killed by his grandson" sentence. That shows ch 43 holds the killing. It does not show that ep 25 reaches the killing as opposed to the confrontation. Ep 25's summary says Takuma "indicates he intends for both of them to die". The vol 9 summary's "Ichijo steps in" has no chapter. |
| 25 | Vol 9 summary: the Senate destruction is placed in vol 9 only | **holds** | Found as quoted. It also says "Zero comes in, having developed a new power to control … Bloody Rose" in the same volume. That fits the 42nd Night title but states no chapter. |
| 25 | Independence | **holds** | The verdict itself calls it one lineage. The `lineage` fields are honest, though "page-cited from the manga" overstates the draft. |
| 25 | `finding`: "each chapter is here only in part and none is shown whole" | **does not hold** | The `finding` closes "No page read sizes 42's share". "Not shown whole" does not prove "only in part". A quote shows what is in it, never what is absent. Only ch 41 has any sizing evidence (the Shiki beat sits in ep 24). |
| 25 | `sentence_after` "41 (part: the Artemis scythe), 42 (part: Yuki confronts Rido; Zero arrives), 43 (part: Takuma confronts Ichio)" | **does not hold in part** | "Zero arrives" is placed in ch 42 by no chapter quote. It comes from the ep 25 summary plus an inference from the draft. It should be struck. The "part" in 42 and 43 is a size that nothing proves. "Takuma confronts Ichio" in 43 is the killing cite read as a confrontation. |
| 25 | `reading`: three `partially_adapted` rows | **holds in part** | It follows `sentence_after` under the brief (named parts, "part"). Because "part" is unproven for 42 and 43, the rows are only as good as that. Ch 41's partial status has some support, since ep 24 shows the Shiki beat. |
| 25 | `confidence: medium` | **holds in part** | One lineage is medium at most. The protocol's condition is a match from two kinds of page. The chapter-side page for 41 and the 42 Zero beat is an unreferenced user draft. I would call the 41 placement weak medium, and 42 and 43 medium only for the cited beats. |
| 25 | `repairs: []` and the stored-sentence disagreement | **holds** | No repair is forced. The senate-in-43 claim is dropped and put in a remark, marked as the author's guess. The ep 24 and ep 26 flags are correctly flags. |
| 25 | `could_not_reach` | **holds** | The Fandom host answered a challenge at its robots file. `randomc.net` named the Anthropic agents with Disallow, so it was not fetched. The `before` fields are coherent. |

## What I would send back

**reborn**
1. Reconcile the reading with the brief's rule that a parenthesis which only says what happens sizes nothing. Either give ch 41 `whole` with the words in `note`, or drop the descriptive parenthesis and keep the chapter in `sentence_after` as a bare 41 with the doubt in `remark`. Do not keep `partially_adapted` with no source for "part", while the `finding` says nothing sizes it.
2. In `sentence_after`, cut to what a chapter-level quote shows: Hana's crush on the teen Lambo (characters, "Target 41") and the title "Malfunction". Strike "Hana's date" and "keeps child Lambo's behavior" (vol 5 summary, not chapter-level) and the bazooka-malfunction clause (title plus episode summary).
3. Say in the Moegirl `lineage` that its 使用原作 column carries the "原创+" prefix and ep 29 has none. That is the strongest part of this verdict.

**vampire-knight**
1. Strike "Zero arrives" from the ch 42 part. No chapter-level source places it there.
2. Drop "part" as a size from 42 and 43, or give a quote that sizes them. The `finding` says nothing sizes ch 42. Name only the beats a chapter quote supports: the Rido meeting in 42, and Takuma/Ichio in 43 as the killing the characters article cites.
3. Correct "page-cited from the manga" for the two draft passages. They carry no ref. Say in `lineage` that the page is a user-space draft from 2008-08-05 with no mainspace counterpart for the ch 41 and 42 prose.
4. Re-grade confidence for ch 41 and the 42 Zero beat as weak. A user draft with no refs can place a scene in a chapter only as a lead. It can bear the Shiki-in-41 inference only with a second chapter-level source. The mainspace characters cites for 42 (Rido/Juri) and 43 (Ichio) are the better-grounded ones.
5. Add the chapter list's own vol 9 sentence, "she grabs her Artemis rod, which transforms into a giant scythe". It sits beside the ch 41 title "Artemis", so volume-level corroboration of the scythe is already in hand. It still names no chapter.

## Pages that refused

I met no refusal.

- `zh.moegirl.org.cn/robots.txt` (read first and alone, with no Anthropic-agent entry), then the article page: 200.
- `en.wikipedia.org` (MediaWiki API) and `www.b-ch.com/titles/5045/029`: 200.
- I did not fetch `reborn.fandom.com`, `vampireknight.fandom.com` or `randomc.net`, because the authors recorded refusals on them.
- Not checked: the Viz product page, and the Moegirl and Wikipedia revision histories beyond the user draft's.

Tool calls: 18 (budget 55).

Files:
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/reborn.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/vampire-knight.json

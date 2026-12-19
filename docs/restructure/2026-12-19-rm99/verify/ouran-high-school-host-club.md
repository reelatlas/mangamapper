# Verifier's report: ouran-high-school-host-club (RM99 wave 2, 2026-12-19; 38 tool calls, 183k tokens)

The agent's reply, whole, as it was returned (kept by the session; the agent writes no file).

# Ouran High School Host Club: verification of the RM99 wave 1 verdict

**Answer: sound with fixes.** The facts hold and every quote that decides a proposal is on its page. Three of the seven proposals do not land as written: the reading point, the episode 23 anchor and the episode 26 annotation.

## Recap baseline

| row | stored | verdict | verifier |
|---|---|---|---|
| ep 26 type | canon (wiki-minted; the filler list stages only eps 1-24) | filler | Holds under T28. Lands only as a type ruling, in one package with the anchor's removal. |
| ep 26 anchor | start 34, end 36, vol 8, manual; three `whole` chapter rows | removed | Holds. 34, 35 and 36 are each a Kasanoda chapter on the wiki's Volume 08 page. |
| ep 26 annotation | divergence "anime-original (parallels 25-26)" | add loose_parallel {26}, "weight: sliver" | Chapter set is wrong: {25-26} as stored. The stored divergence is not addressed, and no weight field exists. |
| ep 26 continue | 37, manual, no kind | healer-derived 38, post_series, 22-27 named never adapted | Does not land: a loose series is not walked. 38 as a fact holds at medium. |
| ep 20 | canon, no anchor, graft "37 + vol-7 extra" | anchor 37/37, rearranged {37}, side_story {vol-7 extra} | Chapter 37 confirmed on a page the verdict did not cite; medium holds. The A4 reason does not operate here. |
| ep 23 | canon, no anchor | anchor end 36, "34-36 shared with ep 22, split not read" | Refuse as written. The split is readable: 36 alone. |
| ep 22 | canon, no anchor | nothing proposed | The wiki puts 34-35 here; this is the row left out. |
| ep 25 | canon, divergence | flag only: may be mixed | Flag stands; it carries both the ch 25 and ch 26 beats. Outside the ask. |
| ep 13 | filler | flag only | Flag stands: en-WP's vol 4 (chs 13-16) retells Alice as an "off-continuity story". |
| F3 (unadapted chapters) | n/a | could_not_settle | The label is right, but the fact is used as settled in two places. |
| air dates | each one day before ja-WP | flag only | Confirmed: ep 20 stored 2006-08-15, ja-WP 8月16日. |

## Findings, by damage

**1. The reading point of 38 has no writer.** Proposal 5 says the healer derives 38 with 22-27 named as never adapted.
- The healer skips a loose series (`scripts/ingest/lib/continues.ts:255`).
- A release is refused on a loose series, and separately on a row whose stored kind is empty (`continues.ts:87-90`); this row is both.
- The client builds no series-level continue for a loose series (`src/data/catalog/assemble.ts:316-340`).
- Removing ep 26's anchor removes the row the 37 lives on, and `writeCuratedContinue` updates by episode, so it would match no row and raise no error.
- Applied as written, the series ends with no reading point at all, not 38.
- The proposal also rests on F3, which is could_not_settle; "nothing from 28 to 37 is unfinished" is stated in no fact.
- What would settle it: my ruling on where a loose series' reading point lives (an honest dash, a curated value on a named row, or lifting loose once every episode is mapped).

**2. Episode 23's anchor is beyond its evidence, and the evidence gives a different answer.** The wiki's Volume 08 page summarizes each chapter:
- Ch 34: Kasanoda asks to become Mori's disciple.
- Ch 35: "someone is cruelly targeting Ritsu".
- Ch 36: "After discovering Haruhi is a girl, Ritsu grows feelings for her."
- Read against en-WP's and Bandai Channel's synopses, that is ep 22 = 34-35 and ep 23 = 36. This is one lineage matched to two kinds of episode page, so medium.
- "34-36 shared, split not read" would put 34 and 35 on the wrong episode and leave ep 22 empty.
- No ask forces this row; it reads better as a flag or a follow-up than a proposal.

**3. The loose_parallel chapter is wrong, and the verdict contradicts itself on it.**
- F1 places "Haruhi meets Yoshio and Yuzuru at the fair" in ch 26, on Shizue's debut field alone.
- The same fact's fourth source says the manga gives Yoshio "chapters 23 and 77 only".
- The wiki's Volume 06 page says ch 25 is where "Haruhi meets the parents of the twins and Kyoya, as well as Tamaki's father and his distant grandmother", and ch 26 is where she "learns about Tamaki's past and his family situation".
- The stored "parallels 25-26" is the supported value; no page shows the narrowing to {26}.
- The proposal also leaves the stored divergence standing beside the new annotation, with a different chapter set. That divergence is one ruling entry covering eps 25 and 26, so it needs an edit in place.

**4. One quote does not show what the verdict says it shows.**
- F2's fourth source quotes Series Differences on Michelle of Monale. The words are on the page.
- They say Michelle exists in the manga, in volumes the anime covers. They do not say she is in no episode.
- "So nothing past ch 37 is adapted" is struck as support. F2 does not need it.

**5. Episode 20's reason and cleanup.**
- "The series' frontier row (the max-chapter anchor, A4)" drives nothing on a loose series; the anchor would only render on its row.
- The stored graft is not named for retirement, so it would stand beside the new rearranged annotation.
- That the vol-7 extra is the maid story is shown by no quote. The wiki says only that the twins "share the heart-wrenching tale of the first time they cried in public", and the MangaDex "31.1" has no source entry.

**6. F3 is could_not_settle but is leaned on as settled.**
- The C2 check says "the ruling's 'vol 6 never adapted' half does hold (F3)", and proposal 5 rests on it.
- The wiki's Volume 06 page would have settled vol 6: 22-24 the football contest, 25-26 the festival, 27 the soup.

**7. A half-applied package would be silent.** A loose series is exempt from the anchor-on-filler audit (A40), so typing ep 26 filler without removing its anchor would not surface.

## Checked and found sound

- **Proposals' `old` values:** all seven match the context character for character, and the database holds nothing more on these rows than the context prints.
- **Quotes:** all 20 quotes behind F1, F2 and F4 are on their pages (en-WP ×7, the Ouran wiki ×7, Bandai Channel ×3 pages, MangaUpdates, ja-WP ×2, Epicstream, WDTALO ×4). Two wiki quotes needed whitespace normalized; two infobox quotes join two lines without an ellipsis.
- **F1, high holds:** the plot being the anime's own rests on two lineages that say so (the wiki, ja-WP) and two that show the events (en-WP, Bandai Channel). Bandai's 026 line "ハルヒは初めて、環の家庭の事情を知る" could read as a first telling in ep 26, but en-WP and the wiki's ep 25 page both put the family story in ep 25, so "duplicate" holds and the sole-adaptation test is not met.
- **F2, medium holds:** MangaUpdates gives the anime's end as "Vol 9, Chap 37", en-WP opens vol 9 on the recruitment flashback, and the wiki's Volume 09 page says ch 37 is Tamaki recruiting the junior-high twins. No page says "episode 20 adapts chapter 37" outright.
- **F4, medium holds:** both resume pages say 37 and cite nothing. WDTALO's "Chapter 87" may be another numbering, not a miscount; nothing rests on it.
- **Vocabulary:** nothing writes `anime-only-canon`, no anchor is proposed on a filler row, and `unverified`, `loose_parallel`, `rearranged` and `side_story` are all in the annotation vocabulary.

**What the verdict should have asked:** the wiki's Volume NN pages, which carry a line for each chapter and would likely settle F3's chs 11, 15 and 17 too; and whether a loose series is walked at all before promising a derived 38.

## Ten lines

1. Answer: sound with fixes.
2. Strongest finding: 38 cannot be derived or released on a loose series (`continues.ts:87-90`, `:255`; `assemble.ts:316-340`); as written the series loses its reading point.
3. Second: ep 23's "34-36 shared" is contradicted by the wiki's Volume 08 page, which gives ep 22 = 34-35 and ep 23 = 36.
4. Third: the parallel is chs 25-26 as stored, not 26; the verdict's own Yoshio source contradicts its placement.
5. Lineages: F1 two stating plus two showing events (high holds); F2 three by inference (medium holds); F4 two content farms plus MangaUpdates (medium holds).
6. Five stored ruling entries need edits in place: the batch-10 A3 and C2 entries for ep 26, the A43 entries for eps 25-26 and ep 20, and the A40 reason's "MU pin → continue point 37".
7. Could not reach: nothing refused.
8. Bandai Channel's robots address returned an HTML document, not a robots file; my command cut off its status code. I read the five pages on the host's record ("read by a plain script").
9. Not re-read: myanimepulse (no record, no proposal rests on it), MangaDex, the Weeb Central scans.
10. Tool calls: 38 of 40.

Files:
- /Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/ouran-high-school-host-club.json
- /private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/ouran-high-school-host-club.json
- /Users/sean/Projects/mangamapper/scripts/ingest/lib/continues.ts
- /Users/sean/Projects/mangamapper/src/data/catalog/assemble.ts
- /private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/verify-ouran-high-school-host-club/dl/ (the fetched pages)

Sources:
- [English Wikipedia, chapter list](https://en.wikipedia.org/wiki/List_of_Ouran_High_School_Host_Club_chapters)
- [English Wikipedia, episode list](https://en.wikipedia.org/wiki/List_of_Ouran_High_School_Host_Club_episodes)
- [Ouran wiki, Volume 09](https://ouran.fandom.com/wiki/Volume_09) (read through the wiki's api.php, as were Volume 06, 07, 08, Series Differences and the character and episode pages)
- [Bandai Channel, episode 26](https://www.b-ch.com/titles/3439/026)
- [MangaUpdates API record](https://api.mangaupdates.com/v1/series/71865329587)
- [Japanese Wikipedia, 桜蘭高校ホスト部](https://ja.wikipedia.org/wiki/桜蘭高校ホスト部)
- [Epicstream](https://epicstream.com/article/what-chapter-in-the-manga-did-ouran-high-school-host-club-end)
- [Where Does the Anime Leave Off](https://wheredoestheanimeleaveoff.com/where-does-the-ouran-high-school-host-club-anime-leave-off-in-the-manga/)

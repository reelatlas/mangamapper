<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written -->

# Batch 26 waves 3 and 4: verification of inuyasha and world-trigger

Neither verdict contradicts a standing ruling. Inuyasha's rulings are A3/A43 pins on other episodes, and ep 168's A43 "rearranged" note agrees with the verdict. World-trigger's rulings (T26, C1, T6) do not touch ep 73.

Both verdicts fetched their cited pages as quoted. The defects are in what the sentences are allowed to say.

## inuyasha (ep 168 sentence: `361-362, 392, 411, 378, 359-361, 367-373, 375, 417 (p.5)`)

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 168 | Ch 361 is two rows: its last scene (Goryomaru in his cell, Kagura looks on, Hakudoshi appears) is moved to open the episode, and the Kohaku/Taichi strand sits in the 359-361 run | holds (medium) | furinkan manga/37 has both strands in ch 361, credited "The Final Act Episode 1: Naraku's Heart". furinkan anime/tv8 summary opens on the cell scene, and Kohaku and Taichi come later. The summary does say Kagura slays the demon, where ch 361 has Sango's powder expel it, so the "Kohaku frees Taichi of the root" label is the author's own matching. |
| 168 | 392 is a scene, "Shippo poses as Miroku" | holds | manga/40 has "Miroku convinces Shippo to transform into a duplicate ... Sango bashes Miroku". It also credits ch 392 to Final Act ep 19. The tv8 summary matches the gag. |
| 168 | 411 is a scene, "Kagome's make-up test" | holds in part | manga/42 has the make-up test and credits ch 411 to ep 3 as well. The tv8 summary shows more of the school scene than the test: Inuyasha at school, the "sit", Kagome passing out, and Inuyasha carrying her home. All of that sits inside ch 411's school scene. The page count of the scene is unknown, so `moved_scene` follows the size ruling, but the part word undersells what is shown. |
| 168 | 375 is a part, "Kikyo in the forest" | holds in part | manga/38 credits ch 375 to eps 1 and 2. The ch 375 summary has the monks finding Kikyo in a tree. tv8's notes list the Master Monk's first appearance in ep 1. The tv8 closing scene ("weakened Kikyo waits with Kocho and Asuka") is not matched to ch 375 by any chapter quote, because ch 375 names neither Kocho nor Asuka. The monks scene is the better-supported part. The row's part label stays vague. |
| 168 | 362, 378 and 417 (p.5) left as stored, whole or moved scene | holds in part | manga/37 and manga/38 print "Anime Adaptation: None" for ch 362 and ch 378. manga/42 credits ch 417 to ep 5 only. No quote supports these three rows, and the one lineage that states chapters denies them. Leaving them and flagging is allowed, since a repair cannot rest on absence. But `sentence_after` and the reading then carry `whole` for 362 and 378 with nothing proving it. |
| 168 | `confidence: medium` | holds | One chapter-stating lineage (Rumic World), with its episode guide matched to its chapter guide by the author. The two en-WP quotes show events only, and their `shows` says so. The wording matches the API wikitext, apart from wikilink markup. |
| 168 | `repairs: []` | holds | No ask forces one. |
| 168 | Lineages and the could-not-reach entry | holds in part | furinkan's robots.txt is empty and I read the pages the same way. Both `lineage` fields say how the page was read. The fandom refusal is recorded and nothing was read from it. |
| 168 | Internal consistency | holds | The summary, the lists and the flags agree. Flag 1 repeats that 362, 378 and 417 are unresolved. |

## world-trigger (ep 73, `121, 121, 123-124`)

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 73 | Second "121" stands where 122 belongs, and ch 122 is in ep 73 | holds | worldtriggerwiki ep 73 "Adapted Chapters" lists 122. The ch 122 page says "Anime Episode(s) 73". programming-cafe says "第73話 未来へ 121～124" and has the index row "122 第122話 「木虎 藍⑤」 1-73". Two lineages state the chapters. |
| 73 | 121 is one piece here, p.15-19 | holds in part | The wiki ep 73 field says "Chapter 121 (pages 15-19)". The ep 72 page says "Chapter 121 (page 1-2,12-15)", and the ch 121 page says eps 72-74. The pages come from the wiki alone. p.15 appears in both ep 72's and ep 73's fields, and the remark records that. |
| 73 | 123 (p.1-8, 12-13, 17-19) and 124 (p.1-2, 6-18) | holds in part, medium | Both are in the wiki ep 73 field as quoted. The ch 123 page says 18 pages and the ch 124 page says 18 pages and eps 73-74. The author says the omitted Katori scenes and Hyuse's search "fit" the page gaps. No page of the wiki gives page numbers for scenes, so the matching cannot be checked. `finding` presents it as support. The ep 73 page is tagged "Article Under Construction" with the Long Summary missing. |
| 73 | 122 `whole` | holds in part | 122 being in ep 73 is two lineages. `whole` rests on the wiki field giving no pages for 122, which is an inference from absence. It also rests on the ch 122 first and last beats, but the ep page has no Long Summary to show either beat in the episode. The protocol says a chapters field "does not say each is adapted whole". |
| 73 | 136 (p.12, 18-19) as two `moved_scene` rows | does not hold as settled | The only support is the wiki ep 73 field, plus the stored batch-14 note. That note is the same wiki lineage, since the old Fandom wiki is the wiki's own earlier home (its About page: "In Mid-October 2022 ... moved from FANDOM.com here to Miraheze"). The wiki's own ch 136 page lists eps 77-78 only. programming-cafe puts 136 at "2-4,2-5" (ours 77-78) and not in ep 73. So the independent source contradicts it. The remark names the conflict, but `sentence_after` still carries 136. The question did not ask about 136. |
| 73 | The wiki is the old wiki's new home, counted as one lineage | holds in part | The banner is on the page ("We have completed moving the wiki here from FANDOM") and the About page confirms the move. The verdict says the Fandom site refused and was not read. It never states that the context's stored note, which came from Fandom, is the same lineage as the wiki. The line "gives the pages the note gives" therefore reads as agreement when it is one lineage, not two. |
| 73 | Robots files | holds | Miraheze's robots names no Anthropic agent and disallows /w/. programming-cafe's and thetv.jp's robots are open. `lineage` says how each page was read. |
| 73 | thetv.jp quote | holds | Found as quoted, and its `shows` says events only. |
| 73 | `repairs: []`, with the ep 72 mismatch put in `flags_for_sean` | holds | No ask forces a repair. The ep 72 flag is correct: the wiki gives 120 p.1-16 and 121 p.1-2, 12-15, and programming-cafe gives 118～121. |
| 73 | Internal consistency | holds in part | The remark says ch 136's page lists only eps 77-78, yet `sentence_after` includes 136. That is a flag kept in a remark, not in `flags_for_sean`. |

## What I would send back

### inuyasha

1. Say in `finding` that 362, 378 and 417 (p.5) have no support in any quote and that the one stating lineage prints "None" or ep 5. Keeping them in `sentence_after` is allowed, but the reading must not call 362 or 378 `whole` as if proven. Mark them as stored and unproven in `reading.remark`.
2. Ground the 375 part word in the monks-find-Kikyo scene, which the ch 375 summary and tv8's "Master Monk" note support. Do not tie the closing Kocho and Asuka scene to ch 375, because no chapter quote names them.
3. Fix the 361 part label. The tv8 summary has Kagura slaying the demon, not Sango's powder, so "Kohaku frees Taichi of the root" is the author's matching and should be marked as such.
4. Name 411's shown share as the whole school scene, or keep the label and note that it undersells what is shown.

### world-trigger

1. Take 136 (p.12, 18-19) out of `sentence_after`, or put it in `flags_for_sean` with the ch 136 page and programming-cafe both pointing at eps 77-78. It is one lineage, contradicted by the wiki's own chapter page and by the independent source, and it was not asked.
2. State in `finding` that the stored note's page splits came from the old Fandom wiki, which is this wiki's own earlier home. That makes "the wiki gives the pages the note gives" one lineage, not corroboration.
3. Drop "which I matched to those page gaps myself" from `finding`, or move it to `reading.remark` as the author's own guess. No page of the wiki ties the omitted scenes to page numbers.
4. Size 122 as the evidence allows. 122 being in ep 73 is two lineages. `whole` is one lineage and an inference from absence, and the ep page has no Long Summary.
5. Move the 136 chapter page and the 123/124 page-count mismatch (both 18 pages while the field runs to p.19) from the remark into `flags_for_sean`.

## Pages that refused, and what I did not check

- No page refused me. I read robots first for furinkan.com (empty), worldtriggerwiki.com, programming-cafe.com and thetv.jp (no Anthropic agent named). en.wikipedia.org was read through its API, and I fetched its robots.txt and only looked at its first lines (no agent named in them).
- The authors' refusals were not re-tried: fandom.com (Cloudflare), at-s.com (CAPTCHA), and animefillerguide (names ClaudeBot with `Disallow: /`).
- I did not run `hold.py`.
- I did not fetch the ep 5 guide for 417 or the ep 19 and ep 3 guides. I did not check inuyasha's 359-360 and 367-373 chapter pages or the Rumic ch 359 to 373 summaries. Those rows stand as stored.
- I did not check the world-trigger ep 74 page, the ch 136 page, or the programming-cafe ep 74 row.

Tool calls: 31

Files:
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/inuyasha.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/world-trigger.json

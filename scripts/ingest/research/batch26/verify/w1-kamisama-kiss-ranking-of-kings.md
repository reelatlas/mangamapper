<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written -->

# Batch 26 wave 1 verification: kamisama-kiss and ranking-of-kings

**Limit on this check.** Every page on `ousamaranking.fandom.com` and `kamisamahajimemashita.fandom.com` refused me. That includes the `api.php` URLs, the en/es/uk wiki pages and the ousamaranking `robots.txt`. Almost every chapter-level quote in both verdicts sits on those two wikis, so I could not check those quotes or the chapter placements. I could read Wikipedia, b-ch.com, osama-ranking.com, Wrong Every Time, Lost in Anime and ANN. The fandom claims below are marked "could not check".

## Kamisama Kiss

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 10 | Date finding: chs 96-101 were printed after ep 10 aired | holds | en.wikipedia.org/wiki/Kamisama_Kiss gives ep 10 aired 2012-12-03. It gives vol 15 (chs 86-89 + 89.5) on 2013-02-20, vol 16 (chs 90-95) on 2013-08-20 and vol 17 (chs 96-101) on 2014-01-20. The verdict's dates for vol 15 and vol 17 match; "2013" for chs 96-101 follows. |
| 10 | Omake is in vol 13, dated 2012-09-20, before the episode | holds in part | Wikipedia gives vol 13 as 2012-09-20, listed as "73–79 + 70.5". The verdict calls the omake "79.5" and places it "between chs 79 and 80". That is the fandom's number. Wikipedia writes 70.5. The omake title and summary are on fandom pages I could not read. |
| 10 | Quotes: Bandai ep 10, Wikipedia ep 10 | found as quoted | b-ch.com/titles/3451/010 has the synopsis. Wikipedia has "Mikage lectures Tomoe for letting a demon get away", "Mizuki in his white snake form inside Ami's purse" and "kicks the boy to the curb". Wikipedia's ep 10 summary does not mention a summer festival, yukata or hand-binding. |
| 10 | The flashback half is the omake | holds in part | The ep-to-omake match rests on the fandom episode page and chapter page, which I could not read. Bandai's synopsis includes the cursed Tomoe, the failed kamigami contract and Mikage's forgetting spell. The verdict itself says the forgetting-spell opening matches no chapter. `sentence_after` still labels the whole flashback half as the omake. |
| 10 | "None of chs 96-101 is in ep 10" | holds for the source claim only | The dates rule out 96-101 as a source. The scene-by-scene "none of its scenes is in the summaries" is an absence claim from two short summaries. |
| 10 | Mixer is ch 50 (Kohiruimaki, Tanaka, Sato, Yamada) | could not check | No readable source names those characters in ep 10. Wikipedia says only "A boy she meets in the mixer". The names come from the es character page, the uk chapter page and the Viz copy quoted on the en fandom, all refused. The three fandom pages are listed as separate lineages, but they are one wiki network. |
| 10 | Ch 50 row `whole` | does not hold | The finding says "no page sizes the rest of ch 50". A chapter called `whole` needs support for the whole chapter. The sentence it reads from already says "the group date". Partner ep 19 names ch 50 as skipped, so ch 50's share is only this group date. |
| 10 | Repair start_chapter 25 → 50 | does not hold as forced | `old` = 25 matches the stored start. `new` rests only on absence: no summary mentions the summer festival (I found none in Wikipedia eps 1-13 either). That shows nothing from ch 25 is named, not that ch 25 is absent. The stored sentence, and the stored note "merged with ch 25's beats", say otherwise. This is a new claim, not forced by the ask. |
| 10 | Flag: ch 25 is "adapted by no TV episode" | does not hold | It counts only our stored sentences, which the protocol says may be wrong. No page was read for ch 25. |
| 13 | Quotes: Bandai ep 12 and ep 13, Wikipedia ep 13 | found as quoted | Bandai ep 13 opens on Nanami leaving after the miasma. Bandai ep 12 opens on the festival planning. |
| 13 | Ch 30 only; chs 26-29 are ep 12's | holds in part | Wikipedia ep 12 has Otohiko releasing miasma and Nanami running away, so the miasma and the leaving are in ep 12. Ep 13 then runs from the search through the tsuchigumo to the festival day. Nothing readable places ch 29 or ch 30 in a given episode, because the fandom chapter 29 and 30 pages were refused. "Ch 29 quote: preparing for the festival" shows what is in ch 29, not that it is wholly ep 12's. |
| 13 | `sentence_after` "30 (the festival day…)" and the row `whole` | holds in part | Wikipedia ep 13 also has the contract renewal and kiss, and "Nanami recalls how she first met Tomoe". Neither is in the sentence. Whether they belong to ch 30 is unproven. `whole` has no whole-chapter support. |
| 13 | Finding: "whole-season summary filed as this episode's sentence" | does not hold | No source says this. It is the author's guess, and it sits in `finding` and in the repair `why`. |
| 13 | Repair start_chapter 1 → 30 | holds in part | `old` = 1 matches the stored start. The direction is plausible, but ch 30 and the absence of 26-29 rest on fandom pages I could not read. |
| both | `confidence` medium | holds in part | The protocol allows medium for one lineage if the author matched the episode to the chapters from two kinds of page. Here the chapter page and the character pages are one wiki family. Ep 10 as written does not meet the bar for the mixer and ch 50. |

## Ranking of Kings

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 1 | Quotes: Wrong Every Time (WET) ep 1 | found as quoted | wrongeverytime.com/2021/12/20/ranking-of-kings-episode-1/ has all four quoted phrases. Its order is: Bebin notices Kage, then Bosse's flashback, then the blood cough, then Domas's practice, then Daida spars. |
| 1 | WET "shows" that ch 3's deathbed talk is in ep 1 | found, but it does not show that | The page says "a bad case of blood cough". It names no chapter and no deathbed talk. The same goes for ch 4 being "entered at Domas venting". WET never says which chapter a scene is in. |
| 1 | "no tournament or lost-passion narration between" | does not hold | It is an absence claim. The page shows only what is there. |
| 1 | Fandom trivia, ch 3 and ch 4 quotes | could not check | Refused (402). The "Domas 3-4 cut" fork rests on the fandom episode page. WET is the only readable second source, and it names no chapters. |
| 1 | `confidence: high` (two independent lineages) | does not hold | The finding calls the fandom chapter pages "same lineage as the episode page". Only one lineage states chapters, so the protocol allows medium at most. |
| 1 | `sentence_after`: "3 (part: … deathbed talk …)", "4 (…courtyard gossip…)", graft from 8 and 11 | holds in part | "Deathbed talk" and the "courtyard gossip" (ch 4) have no quote about the chapter. The graft's move from "8-9" to "8, 11", and the claim that nothing of ch 9 is in ep 1, rest on the fandom. |
| 1 | Rows: ch 3 and ch 4 `partially_adapted`, ch 5 `few_pages`, ch 8 and ch 11 `moved_scene` | holds | Consistent with the brief and the size ruling, given the sentence. The extent of the pieces is unsized, so scene-sized `moved_scene` is the right default. |
| 2 | Quotes: WET ep 2, Lost in Anime eps 2 and 3, WET ep 3, ANN eps 1-2, osama-ranking ep 3 | found as quoted | WET ep 2's order is: recap, Kage's past, thief's death, duel and Apeas, Daida's mirror room, the sword, Kage's pledge. ANN has "Split between both episodes, the sparring match…". |
| 2 | Lineage: WET versus Lost in Anime | holds | Two separate write-ups. Neither names chapters. |
| 2 | "Chapters 9-10 are not in ep 2" | does not hold | It contradicts the ep 1 finding, which describes ch 9 as including "Daida's mirror". The ep 2 finding then says WET shows a magic-mirror scene in Daida's room that "no source ties to a chapter". That scene is probably ch 9 material. The stored ep 2 note covers "8-13". |
| 2 | Row ch 12 `whole`; ch 11 "from the clan's fall" | does not hold | No cited quote covers ch 12 or ch 11's clan-fall opening. WET's "Kage and his mother fleeing" scenes are not quoted. |
| 2 | Row ch 6 `whole` | does not hold | The author's own `remark` says ch 6's last beat (Hilling entering the sickroom) opens ep 3. The author then keeps ch 6 `whole` "as a scrap elsewhere", which contradicts the ep 3 repair text. |
| 2 | Row ch 13 `partially_adapted` | holds in part | WET ep 2 supports the man's death in a bar scuffle (the verdict ties it to ch 13). No quote supports "Kage's wandering" or that "Bebin's message" is ep 3's tail of 13. |
| 2 | Repair start_chapter 6 → 5 | holds in part | `old` = 6 matches. ANN says the duel is split across eps 1-2, and WET shows ch 5 beats in ep 2 (Bojji's blows landing with no damage). Whether the remainder is over five pages is unsized. |
| 2 | Repair for ep 3: chapters_adapted `old` "9-10, 13 (tail), 14-17" | holds in part | `old` matches. Ch 7 (healing) and ch 11 (opening) are not forced by the ask. WET ep 3 has the nightgown healing, Kage cornered by Bebin, the will and Kage escaping and being caught. The chapter numbers rest on the fandom. |
| 2 | Ep 3 `new` text: "8 (part: from Bebin cornering Kage…)" | unresolved | Ep 1's graft is a Bebin-Kage scene from ch 8, and ep 3 now claims ch 8 "from Bebin cornering Kage". These may be the same scene, shown twice. Nothing in the verdict addresses this. |
| 2 | `confidence: medium` | holds in part | See the unsupported rows above. |
| 11, 18, 19, 20, 23 | Licensor quotes, ANN ep 11 | found as quoted | osama-ranking.com ep 11, 18, 19, 20 and 23 have the quoted Japanese. ANN has "he comes to meet another, more innocent Miranjo". ANN also covers Hilling's and Bebin's lessons and the "Despa" line, so ep 11's finding is backed there. |
| 11, 18, 19, 20, 23 | `could_not_settle` states no more than it proves | holds, with one exception | The exception is the flag "ep 11 … stored ~63-68 lies wholly in vol 5 and may be early". It is zone evidence from a blurb, not a finding. "No readable page gives chapter-level content between ch 14 and ch 156" and the "fandom pages stop at 14, resume at 156" could not be checked. |
| 11, 18, 19, 20, 23 | Process | irregular | The verdict's own flag says the animefillerguide.com page body came down in the same command as its robots file, which disallows ClaudeBot. It says nothing from it is used. The protocol says a robots refusal means "never read past". |

## What I would send back to the author

1. **Kamisama ep 10, ch 50 `whole`.** Own the finding "no page sizes the rest of ch 50". Either size it from a readable chapter summary or do not call it `whole`.
2. **Kamisama ep 10, START 25 → 50.** The repair rests on absence from summaries. Drop it as forced, or find a source that places ch 25 elsewhere. Also drop the flag that ch 25 is adapted by no episode.
3. **Kamisama ep 10, names Kohiruimaki, Tanaka, Sato and Yamada in `sentence_after`.** No readable ep 10 source names them. Say which source does, or soften the sentence.
4. **Kamisama ep 10, omake number.** Wikipedia writes "70.5" in vol 13, not "79.5". Say which is right and where the omake sits.
5. **Kamisama ep 10, flashback half.** The verdict admits the opening forgetting-spell scene matches no chapter. The sentence labels the whole half as the omake. Say so in `sentence_after`.
6. **Kamisama ep 13.** Remove "a whole-season summary filed as this episode's sentence" from `finding` and from the repair `why`. Add the contract renewal and kiss from Wikipedia ep 13, and say whether ch 30 holds it. Support `whole` for ch 30, or soften it.
7. **Ranking ep 1, confidence.** `high` does not hold. WET names no chapters, and the fandom pages are one lineage. Lower to medium, or find a second source that states chapters.
8. **Ranking ep 1, ch 3 and ch 4 `shows`.** WET's quotes do not place any scene in ch 3 or ch 4. Delete "deathbed talk" and "courtyard gossip", or support them. "No tournament narration between" is an absence claim and should go.
9. **Ranking ep 2, ch 9 against the mirror scene.** Resolve the contradiction between the ep 1 description of ch 9 (including "Daida's mirror") and "chapters 9-10 are not in ep 2" with the mirror room in ep 2. Likely ch 9 belongs in `sentence_after` as a part, or the contradiction needs a source.
10. **Ranking ep 2, ch 6, ch 11 and ch 12.** The author says ch 6's last beat opens ep 3, yet the row says `whole`. Ch 12 `whole` and ch 11 "from the clan's fall" have no cited quote. Add the quotes, or soften the extents.
11. **Ranking ep 3 repair.** Ch 7 and ch 11 are not forced by ep 2's ask. Resolve whether ch 8's "Bebin cornering Kage" is the same scene as ep 1's grafted scene. Mark the ep 3 repair as a neighbor repair only where an ask forces it.
12. **Ranking, animefillerguide.com.** Record the protocol breach in the verdict, since the page was fetched before the refusal was read.
13. **Ranking ep 11 flag.** Remove "may be early", which is a claim, or label it as zone evidence only.

## Pages that refused

| page I was on before | page that refused | would show |
|---|---|---|
| Wikipedia `Kamisama_Kiss` | `kamisamahajimemashita.fandom.com/wiki/Chapter_079.5` (402) | omake summary |
| (same) | `.../wiki/Tomoe_Becomes_a_Familiar_/_The_God_Goes_to_a_Mixer` (402) | ep 10 plot and chapter field |
| `wrongeverytime.com` ep 1 | `ousamaranking.fandom.com/api.php?...page=Episode_1` (402) | the "adapted from" trivia line |
| `lostinanime.com` ep 3 | `kamisamahajimemashita.fandom.com/es/wiki/Kohirui_Maki` (402) | infobox and group-date plot |
| `osama-ranking.com/story/?id=ep3` | `ousamaranking.fandom.com/robots.txt` (403) | the fandom's robots rules |

I did not retry the other fandom citations (chapter pages 3, 4, 5, 8, 25, 30 and the Volume 5, 6, 9, 11 and 12 pages). I did not use another client, a mirror or an archive.

## Not checked

- All fandom chapter-level quotes in both verdicts.
- `hold.py` and the stored row for ep 2 and ep 3 beyond what the context print shows.
- The MangaDex tag claims.
- The sportskeeda and myanimelist `robots.txt` files.

Tool calls: about 37.

Files reviewed:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/kamisama-kiss.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/ranking-of-kings.json`

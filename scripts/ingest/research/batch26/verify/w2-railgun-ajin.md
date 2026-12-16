<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written -->

## Verification report: batch 26 wave 2 (Railgun, Ajin)

I checked each series against its context rulings and the cited pages. I fetched the live pages myself and found the quoted words on every page I could reach. The main defects are in what the verdicts build on top of those quotes. Both verdicts are correct in direction.

Fetch notes:
- **Client:** every request went out under a plain descriptive client name.
- **Robots:** I read each host's robots file first and alone.
- **Wayback robots:** it has no Claude entry.
- **randomc.net, kodansha.co.jp:** both name ClaudeBot, anthropic-ai and Claude-Web, as the verdicts say.
- **tankobonbon.com:** it reads `User-agent: * / Disallow: /`, as the verdict says.

## a-certain-scientific-railgun

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 40 | Source 1 (en-WP chapter list): vol 6 ends on ch 37 at the wind-turbine beat | holds | Found as quoted (`action=parse`, wikitext). The vol 6 `ChapterList` ends at "37. August 21, Part 5" and its Summary ends on "reverse the city's wind turbine rotations". |
| 40 | Source 2: vol 7 opens 38, 39, Special, 40; the summary beats for knockout, hospital and the special | holds in part | The list order and all the summary words are on the page. The summary names no chapter numbers. Placing "the following day... hospital" in ch 39 rather than ch 40 is the author's inference from the date titles. |
| 40 | Source 3 (en-WP ep table): ep 40 beats | holds in part | The quote is on `A_Certain_Scientific_Railgun_season_2`. The cited URL, `A_Certain_Scientific_Railgun_S`, is a one-line `#REDIRECT` to that page; the beats are the redirect target's. Ep 39 ends on the windmills with Tōma standing, as claimed. |
| 40 | Source 4 (KADOKAWA vol 7 blurb) | holds | Both quotes found, release date 2011-12-17 included. It shows events and the volume only. The step to "only August 21 chapter in vol 7 is ch 38" is inference. |
| 40 | Sources 5 and 6 (b-ch #17 and #16) | holds | Quotes found. The #16 text describes Accelerator's wind and air attack with Tōma beaten and Mikoto's appeal to 10032. That is the beat en-WP puts at the end of ep 39. The author flagged it as an open edge. |
| 40 | `sentence_after`: "38 (the fight's end: Touma's last punch fells Accelerator), 39 (the next day: hospital...), special (cookies)" | does not hold as written | The scenes are placed in ch 38 and ch 39 only by the order of a volume summary. No quote is about chapter 38 or chapter 39 themselves. The protocol says a scene is placed in a chapter only on a quote about the CHAPTER. The special's cookie content is stated at chapter level by en-WP ("A special chapter shows Mikoto's visit at Ruiko's apartment..."), so that part is supported. |
| 40 | `reading`: rows 38 `whole`, 39 `whole`; the special as a titled `left_out` | does not hold for the two `whole` rows | The remark says "no page gives a page count" and "the parentheses size nothing", then reads both whole. The rule says `whole` needs a quote about the whole chapter, and none exists. When no page sizes a chapter, the sentence should name the shown scene and the size ruling decides (`moved_scene` or `partially_adapted`). The titled `left_out` for the special is handled correctly. |
| 40 | confidence `medium` | holds | One chapter-level lineage (en-WP), with the episode summary matched to the volume summary by the author. KADOKAWA and b-ch show events only. High would be wrong. |
| 40 | repair START 18 → 38: `old` | holds | The context shows START 18 stored on the A3 row `18-39 (Sisters arc complete)`. |
| 40 | repair START 18 → 38: `new` | holds in part | Ch 38 as the first chapter is supported only as in row 40 above. START 38 depends on the two `whole` rows. |
| 40 | repair `why` | does not hold | It says "START 18 came from the arc-span wording". That is a guess about origin, unmarked. Wave 1's rule puts such a guess in `reading.remark` as the author's own, or leaves it out. |
| 40 | `finding` (3 sentences) | holds in part | "Ep 40 adapts 38 and 39 and the vol 7 special" asserts chapter placement the quotes do not give. |
| 40 | rulings against the finding | does not hold: unflagged contradiction | `flags_for_sean` names no ruling. See send-back items 1 and 2. |
| 40 | internal consistency | holds | The summary, list, repair and flag agree. |

## ajin-demi-human

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 13 | All 9 AllYourAnime quotes (7 from the ep-13 capture, 2 from the S2-ep-1 capture) | holds | All 9 found verbatim in the captures. The URLs are the two Wayback captures given. The `x-archive-orig-date` headers read 27 Sep 2020 20:40:03 and 17 Feb 2020 01:35:15 GMT, matching the verdict. The live host `www.allyouranime.net` still does not resolve for me (curl exit 6, `dig` SERVFAIL). |
| 13 | AYA header "Chapters 22-22.5" and the "major departure" quote | holds | Found as quoted. |
| 13 | weeding scene is a ch 22 scene that aligns | holds in part | Found. The walk puts it before "This forms the end of Chapter 22". The walk is a chapter-level source, but it names no scene as "ch 22" except by order. |
| 13 | trailer scene and cliff jump are in 22.5 | holds in part | Both quotes are found. Neither names 22.5. The placement comes from the walk's order, between "the manga resumes" after the 22.5 remark and the ch 23 bit. It is one lineage, which the author says. Medium is right. |
| 13 | ch 23 is "just a bit": Sato's Wave 2 video | holds | Quote found. The ep-14 capture says "incorporates Chapter 23's opening". ja-WP `5巻23話、第1期13話` is found verbatim on pageid 2815193. This is the only item with two independent lineages that state the chapter. |
| 13 | ch 24 is walked against ep 14 | holds | The ep-14 article carries the header "Chapters 23-24" and the "Chapter 24 then starts with flashback" quote. |
| 13 | en-WP quotes (Kō freed; Second Wave) | holds | Found in pageid 53863330, episode 13 `ShortSummary`. Events only, as `shows` says. |
| 13 | `sentence_after`: "22 (the weeding scene), 22.5 (freeing Kō from the trailer; the cliff jump into the sea), 23 (opening beat: the second-wave video)" | holds in part | See the scene-placement caveat above. The remark's claim that "escape heavily altered" is "kept" contradicts `sentence_after`, which drops those words (send-back 4). |
| 13 | `reading`: 22 and 22.5 `partially_adapted`, 23 `few_pages` | holds | It follows the brief: ep 12's own "22 (opening beat, grafted)" makes ch 22 partial in both. Ch 23 is an opening word at the list's edge, so `few_pages`. START 22 and END 22.5 stand. |
| 13 | confidence `medium` | holds | The scene placement within 22 and 22.5 rests on one lineage. |
| 13 | repairs `[]` | holds | None is forced by the ask. |
| 13 | rulings | holds | Flag 1 names A43 ("22-24 + later-manga material") and R12 (which agrees with the page), and does not re-decide either. |
| 13 | `could_not_reach` | holds in part | The ajin.fandom entry has a `before` and a refused page. The robots results for kodansha and tankobonbon match what I fetched. |

## What I would send back

1. **Railgun, ch 38 and ch 39 `whole`.** No quote is about either chapter's size. Give the scenes only as the sources show them, then let the size ruling set `moved_scene` or `partially_adapted`. Say that the placement of scenes in ch 38 and ch 39 rests on one en-WP volume summary's order.
2. **Railgun, rulings not flagged.** `flags_for_sean` names none. These need a flag:
   - **A44 `[41]`, ruled by Sean:** it says ep 41 adapts the "ch-39 gag special". The batch-18 output says ep 41 adapts "the vol-7 special chapter after ch 39 ('The Iron Bridge is a Sign of Love')". The verdict puts the same special in ep 40 with no mention of this ruling.
   - **A43 on eps 32-39:** it spans "27-39". The verdict has ch 38-39 in ep 40.
   - **A3 on ep 40:** it stores 18-39.
   - **A third source:** the batch-19 ja Railgun wiki map (`batch19/out/a-certain-scientific-railgun.json`) lists 妹達編 as 第4巻第18話〜第7巻第39話+「鉄橋は恋の合図」, anime S #2-#16. That is a chapter-level source the author did not use. It supports ep 40 as the arc's close and could back a second lineage for the special.
3. **Railgun repair `why`.** Strike the "came from the arc-span wording" guess, or move it to the remark and mark it as yours.
4. **Ajin remark.** It says "escape heavily altered" is "kept", but `sentence_after` drops the words. Either keep them in the sentence or say they are dropped and why.
5. **Ajin, ep 12 unreconciled.** ep 12's stored "22 (opening beat, grafted)" is not set against AllYourAnime's walk. That walk gives the ch 22 opening as the sister and nurses scene and the "moved up much earlier" bribe scene as a different one. Flag 2 says no stored sentence records the bribe scene. Check that against ep 12's graft before leaving it standing.
6. **Railgun source 3 URL.** Cite `A_Certain_Scientific_Railgun_season_2`, the page the quote is on, not the redirect.

## Pages that refused

- None for me.
- The author's refused pages were not re-tried: toarumajutsunoindex.fandom.com and ajin.fandom.com (challenge), randomc.net and kodansha.co.jp (robots naming Claude agents), tankobonbon.com (robots `*` disallow), comic-days.com.

Tool calls: about 22 of 50. I did not check the following:
- b-ch.com's robots file returned an HTML app shell, not a robots file.
- I did not re-check ep 24's hospital-room events in the S2-ep-1 capture beyond the "hospital" and "fianc" hits.
- I did not check comic-days.com.

Paths:
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/a-certain-scientific-railgun.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/ajin-demi-human.json

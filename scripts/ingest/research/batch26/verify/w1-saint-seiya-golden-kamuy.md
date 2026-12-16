<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written -->

**Batch 26 wave 1 verification: Saint Seiya and Golden Kamuy.** The Saint Seiya structural claim does not hold as the verdict states it. The verdict gets a high confidence that one lineage-split of fandom pages cannot carry, and the one page I could read that counts chapters by volume contradicts it.

Both verdicts pass `hold.py` (4 of 4 and 2 of 2). That check holds a reading to its sentence and does not test whether the sentence is true.

## Saint Seiya: Knights of the Zodiac

**The structural claim.** The claim is that the stored sentences follow en-WP's 110-chapter list, the stored START and END follow a 109-chapter tankōbon numbering, and so every sentence from ch 30 on is one too high.

- **What I confirmed on en-WP.** The chapter list has 110 entries. It numbers 金牛宮の戦闘 as 030 and 双子座の迷宮 as 031. Its own volume grouping is the part the verdict never addresses. It puts 028, 029, 030 and 031 in vol 8, and cites Shueisha's vol-8 page (ISBN 4-08-851761-X) for that volume. That grouping contradicts "the tankōbon has no Taurus chapter".
- **What I could not check.** The 109 side rests on the Spanish and French fandom wikis (vol 8 holding three chapters; tome 08 ending on ch 30). Both are Cloudflare-blocked or return 402 to me. The Shueisha contents page returns 403. I did not try another route.
- **One finding that supports the verdict.** en-WP's episode list gives ep 43 the native title ビッグバン! 金牛宮の戦闘. That fits the stored batch-17 note that Wikipedia lifted "ch 30" from the episode title.
- **The verdict contradicts itself on this.** Its own flag 2 says the French wiki files 金牛宮の戦闘 as ch 30 of the Deluxe edition (完全版). If that holds, 110 is a real edition numbering, and "tankōbon" does not name one space. The verdict still stamps `confidence: high` on all four lists and says the stored START and END "are right".
- **What the verdict can safely claim.** The stored START and END follow Sean's V6/N22 ruling (per the verdict, the 109 space). Under that ruling the conversion is internally consistent. That the 109 space is the real tankōbon is not proven.

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 43 — stored: canon, "30", START 29 / END 29 → verdict: "29 (part: …)", partially_adapted → verifier: | numbering claim, 3 sources | holds in part | en-WP chapters (030 = Taurus, 110 total) found. en-WP ep 43 and ep 44 quotes found verbatim. ES vol 8, FR template and ES ch 29 not reachable. en-WP vol 8 = 4 chapters is not discussed. |
| 43 | `sentence_after` "until he breaks the Great Horn stance" | holds in part | en-WP ep 43 says "break his posture" and mentions the "Great Horn technique". "Stance" is the author's word, not a quote's. The horn deal is struck, not won, which matches. |
| 43 | `confidence` high | does not hold | The numbering fork has a second source (en-WP volume list) pointing the other way, and flag 2 admits it. Medium, or could_not_settle, is what the protocol allows. |
| 44 — stored: canon, "30-31", START 29 / END 30 → verdict: "29 (part: close of Taurus duel…), 30 (part: Gemini maze, up to the Gemini Saint…)" → verifier: | en-WP ep 44 quotes, ES ch 29, ES ch 30, ES ep 44 | holds in part | en-WP ep 44 and 45 quotes found. The ES quotes could not be reached. |
| 44 | reading | holds | Two partially_adapted rows. ep 43 and ep 45 are named as sharing 29 and 30, so partially_adapted is correct under the brief. |
| 62 — stored: canon, "38", START 37 / END 37 → verdict: "37 (part: close of Hyoga vs Milo, Hyoga's Seventh Sense, Milo stops the bleeding and lets him go on)" → verifier: | en-WP quotes (Camus' intentions; saves Hyoga's life; 12 Cloths resonate) | holds | All found. |
| 62 | `sentence_after` words | holds in part | "Hyoga's Seventh Sense" and "the close of Hyoga against Milo" are not in any quote the verdict gives for ch 37. The en-WP ep 62 text does show Hyoga's final Diamond Dust, Antares, and his Seventh Sense, but as episode content, not as a ch 37 beat. ES ch 37 and ES ep 62 not reachable. |
| 63 — stored: canon, "38-39", START 37 / END 38 → verdict: "37 (part: Sagittarius Cloth appears, 12 Cloths resonate, it flies to the Sagittarius temple), 38 (part: Cloth aims at Seiya and fires its arrow)" → verifier: | en-WP ep 63 and ep 64 quotes | holds | Found. |
| 63 | "it flies to the Sagittarius temple" in ch 37 | does not hold | The cited ES ch 37 quote has only "appears" and "resonate". The temple beat comes from the en-WP episode text. A chapter part-word is supported only by an episode summary. |
| 63 | the Tatsumi and Aiolos story left out | holds | The verdict says it is not in the chapter summaries read. That is honest, but it means ch 37's size is unknown. Part-words are fine under the size ruling. |
| 41 — stored: canon, "28-29" → verdict: "28, 29 (part: arrival, Ptolemy's ambush, arrow)" → verifier: | repair | holds in part | en-WP ep 41 quote found. ES ep 41 and ES ch 29 not reachable. The verdict's own summary says "eps 43-44 split ch 29", but this repair and the ep 42 repair make ch 29 span eps 41 to 44. The summary understates it. |
| 42 — stored: canon, "29" → verdict: "29 (part: Ptolemy's dying words, Mu repairs the Cloths, Aldebaran met)" → verifier: | repair | holds in part | en-WP ep 42 "Mu offers to repair their Cloths." found. ES quotes not reachable. The repair is a size repair only, since "29" was already in the tankōbon space. |
| 45 — stored: canon, "31-32", START 30 / END 31 → verdict: "30 (part: …), 31 (part: Another Dimension…)" → verifier: | repair, 31-32 to 30 and 31 | holds in part | en-WP ep 45 quote found (the "Hyoga attacks … come back to them" line). ES ch 30, ch 31 and ep 45 not reachable. The split of ch 31 between eps 45 and 46 is consistent with the stored ep 46 "32" (START 31 / END 31). |
| 61 — stored: canon, "37", START 36 / END 36 → verdict: "36" → verifier: | repair | holds in part | en-WP ep 61 "Unicorn Jabu, Lionet Ban…" found, as are en-WP's 038/039 chapter titles. The ES ch 36 and ES ep 61 quotes could not be reached. Writing a bare "36" says the chapter was seen whole. The ep 60 neighbor stored "36-37" (START 35 / END 36) names 36 as well, and the verdict says ch 36's opening in ep 60 was "not settled". |
| 65 — stored: canon, "40", START 38 / END 39 → verdict: "38 (part: Capricorn temple…), 39 (part: Shura vs Shiryu, Excalibur, account)" → verifier: | repair | holds in part | en-WP ep 65 "Shura then tells Shiryu that 13 years ago…" found. ES ch 38, ch 39 and ep 65 not reachable. The `shows` of the ES ch 39 quote says "then on to Aquarius", but the quote is only Shura's explanation. The `shows` of the en-WP quote claims the Rozan Kō Ryū Ha and the Aquarius arrival "are not in it". A quote cannot show an absence, and en-WP ep 65 runs past Shura's account (Cloth sliced, the Dragon on Shiryu's back). The `why` says "only up to Shura's account", but `new` says "Excalibur". |

**Sound parts.** The en-WP chapter list and episode summaries are quoted accurately: all 13 en-WP quotes I tested are found as quoted. The stored values given as `old` match the context (ep 41 "28-29", ep 42 "29", ep 45 "31-32", ep 61 "37", ep 65 "40"). The summary agrees with the four lists, apart from the ch 29 span noted above.

**Other findings.**
- **Neighbors left in the old numbering.** The repairs leave ep 60 ("36-37", START 35 / END 36) and ep 46 ("32") written in en-WP numbering next to repaired eps 61 and 45. The flags name 45, 46, 47 and so on, but not ep 60. Ep 60's 37 in the new space would be ep 62's chapter.
- **Scope.** Repairs to eps 41, 42, 45, 61 and 65 go past what the four asks force. They are sourced (so far as I could reach) but are new rulings, not forced repairs.

## Golden Kamuy

Every non-Fandom source quote is found as quoted: kamuy-anime stories 12, 23, 24 and 25, ANN's ep 12 review, and en-WP seasons 1 and 2. All Fandom wiki quotes (the episode fields, the chapter pages and the OVA 1 page) were refused: Cloudflare challenge, and a 402 to the fetch tool. They carry the "whole" and "p.1-7" claims and I could not read them.

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 12 — stored: canon, "55-62 rearranged (56-59 → OVA 1; 63-69 → OVA 3)", START 55 / END 62, graft note "(+partial 56)" → verdict: "55, 60-62, 59 (scene: Ogata hands Hijikata the Barato skin), 70 (scene: Tsurumi's graveyard ambush)", repairs [] → verifier: | Barato close and derby in ep 12 | holds | kamuy-anime ep 12, en-WP season 1 and ANN each show the derby and Ogata joining Hijikata. These are three lineages. |
| 12 | post-credits ch 70 scene | holds in part | ANN: "he's hot on the trail of a suspicious character who wears fingerprinted gloves." en-WP season 1 and kamuy-anime do not mention it. The ch 70 mapping rests on the Fandom ch 70 page, which I could not read. |
| 12 | "no source places any page of ch 56 in ep 12", so "+partial 56" is unsupported | does not hold | Absence is not shown by the quote, and the official synopsis says more than the verdict uses. It adds that Hijikata intervened in the Hinui and Umakichi gang dispute and went after the skin, before Ogata's offer. The verdict's own OVA 1 quote says "the beginning and ending" of the Barato story were shown in ep 12. The sentence carries only the ending (59) and a "whole 55" that the Fandom ch 55 quote supports only as an opening beat. The Barato beginning may be a ch 55 or ch 56 piece. |
| 12 | 55 "whole" | holds in part | ch 55's opening is the Ienaga and Ushiyama aftermath, a hotel beat, not Barato. The verdict says OVA 1's field is 55-59, so ch 55 would also be in OVA 1. Whole in ep 12 and listed in OVA 1 is unexplained, and ch 55's size is not shown. |
| 12 | 60-62 "whole" | holds in part | The derby events are shown by kamuy-anime, ANN and en-WP. "Whole" comes only from the Fandom episode field. |
| 12 | `confidence` medium | holds | It matches the protocol: two kinds of page, and the size rests on one lineage. |
| 12 | reading | holds in part | 59 and 70 are scene-sized, so moved_scene is correct under the size ruling. If a Barato beginning exists, a row is missing. |
| 24 — stored: canon, "~135-139 (through 138 'Loss' + 139 as cliffhanger)", START 135 / END 139, repairs [] → verdict: "135 (second part: the Hijikata–Inudou duel), 136 (rest), 137-139" → verifier: | ep 24 span and the 23 / 24 split | holds in part | kamuy-anime 23 (duel about to start, Noppera-bou appears), 24 (Hijikata wins the duel, voyage to Karafuto) and 25 (arrival, stowaways) are found as quoted. en-WP season 2 quotes found. They show the order of events and that the duel ends in ep 24. |
| 24 | 139 "whole" | does not hold | The ch 139 quote says "The chapter ends with the ship arriving at Karafuto." kamuy-anime ep 24 ends at sea, and ep 25 opens with the party already having arrived. Ch 139's last beat may be ep 25's opening. The verdict's logic, "ep 25 opens on ch 140", does not exclude that. 139 may be a part. |
| 24 | 137 and 138 "whole" | could not check | Fandom only. |
| 24 | `confidence` high | does not hold | The "139 whole" and "135 p.1-7" values rest on the Fandom lineage. The independent pages show only the order of events. Medium is what the evidence supports. |
| 24 | reading | holds in part | 135 and 136 partially_adapted is fine, since ep 23 names both with its own share. 139 should be a partial if its last scene is ep 25's. |

**Other findings on Golden Kamuy.** The verdict's flag 2 asks to check ep 23's stored sentence against "135 (p.1-7), 136 (opening…)". The context does not hold ep 23's stored sentence, so that cannot be settled here. The summary agrees with the lists.

## What I would send back to the author

1. **Saint Seiya, the numbering claim.** Reconcile the verdict with en-WP's volume list, which shows 4 chapters in vol 8 and cites Shueisha, and with your own flag 2 (a published Deluxe edition numbered 110). Name which edition "tankōbon 109" is and cite a page I can read. Or drop to medium and say plainly that 109 versus 110 is edition-dependent. Flags 1 and 2 cannot both stand beside "high".
2. **Saint Seiya, `sentence_after`.** Strike or source "Hyoga's Seventh Sense" and "the close of Hyoga against Milo" (ep 62), and "it flies to the Sagittarius temple" (ep 63). Their only support is episode text, not a ch 37 quote.
3. **Saint Seiya, the ep 65 repair.** Fix the `shows` on the ES ch 39 quote ("then on to Aquarius" is not in the quote). An absence claim for "Rozan Kō Ryū Ha later" cannot rest on a presence quote. Make `why` agree with `new`, which includes Excalibur.
4. **Saint Seiya, the summary.** Say ch 29 spans eps 41 to 44. Name ep 60 ("36-37") among the neighbors left in the old numbering. Say which of the five repairs the four asks force and which are new rulings.
5. **Golden Kamuy ep 12.** Address the OVA 1 line "beginning and ending were shown in Episode 12" and the official synopsis's Hijikata intervention beat. Either place that beginning in a chapter (55 or 56) or explain why it is not a piece of ch 56. Say why ch 55 is "whole" in ep 12 when OVA 1's field lists it. Until then the "(+partial 56) is unsupported" claim is too strong.
6. **Golden Kamuy ep 24.** Settle whether ch 139's last scene, the arrival at Karafuto, is in ep 24 or opens ep 25. If it is ep 25's, 139 is partial. Lower the confidence to medium unless a second lineage gives the "whole" claim.
7. **Both verdicts.** Where a quote only shows events, say so in `shows`. "Whole" and "p.1-7" come from the Fandom lineage alone, so the `lineage` note on those rows should say it.

## Pages that refused

| series | page before | page that refused | what it would show |
|---|---|---|---|
| Saint Seiya | https://en.wikipedia.org/w/api.php?action=parse&page=List+of+Saint+Seiya+chapters+%28series%29&prop=wikitext&format=json&formatversion=2 | https://saintseiya.fandom.com/robots.txt, and the cited api.php pages (Cloudflare challenge, then 402 from the fetch tool) | ES vol 8, ES ch 29, 30, 31, 36, 37, 38, 39, ES eps 41, 42, 44, 45, 61, 62, 63, 65, FR edition template |
| Saint Seiya | the same en-WP page | https://books.shueisha.co.jp/items/contents.html?jdcn=08851761851754315501 (403) | the vol 8 contents, which would settle 109 versus 110 |
| Saint Seiya | the same en-WP page | https://www.manga-news.com/index.php/manga-vo/Saint-Seiya-jp/vol-8 (403) | Japanese vol 8 chapter list |
| Saint Seiya | the same en-WP page | https://manga.fandom.com/wiki/List_of_Saint_Seiya_manga_volumes (402) | a volume list |
| Golden Kamuy | https://kamuy-anime.com/story/12.html | https://goldenkamuy.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&titles=Episode_12&format=json&formatversion=2 (Cloudflare, 402) | the Fandom episode fields, chapter pages and OVA 1 page for both episodes |

No other route was tried for any of these. This is the pause: if Sean wants the Fandom and Shueisha pages read, they need his go in his own Chrome (S17).

**Tool calls: about 24 of 70.**

Files, all read only:
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/saint-seiya-knights-of-the-zodiac.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/golden-kamuy.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/PROTOCOL.md

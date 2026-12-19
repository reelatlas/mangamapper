# JUJUTSU KAISEN: RM81 verdict, adversarial read

Every quote I grepped is in the fetched bytes, but two rows do not land as written. Ask 16's retirement fails on a stored value the context did not print, and repair 5 denies a side effect the code produces.

**Sources, as abbreviated below**
- F: `https://jujutsu-kaisen.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=<page>`
- PC: `https://programming-cafe.com/amazon/primevideo/anime/anicomi-jujutsu-list/`
- AFG: `https://www.animefillerguide.com/anime/jujutsu-kaisen/` (open now, read through `wcget.py`)
- WC: Weeb Central page images through `wcget.py`
- SUB: the Netflix ja[cc] files on the kitsunekko mirror

Every row below is stored `canon`.

| row | kind | result | stored → verdict → verifier |
|---|---|---|---|
| ask 3 (ep 29) | change | HOLDS | stored: END 79 manual, no START or list (the ruling says 78) → verdict: END 79 v9, START 76, "76 (p.6-19), 77, 78, 79 (p.2-8)" → verifier: F Episode 29 `[[Chapter 76]] (p. 6 - 19)<br/>[[Chapter 77]]<br/>[[Chapter 78]]<br/>[[Chapter 79]] (p. 2 - 8)`. WC folio 171 "ARE YOU REALLY A FIRST GRADER?" is SUB 20:51 「君 本当に小１？」; folio 176 "WHAT'RE YOU SMILING ABOUT?" is SUB 22:05 「何笑ってんすか」. So pages 3 to 8 are in ep 29 without the wiki's count, and A47 does not hold the END back. PC `76〜78` omits 79, as it omits every small share. |
| ask 4 (ep 47) | change | HOLDS WITH NOTE | stored: END 136 manual; continue 137 [walk], `continue_source: manual` → verdict: END 137 v16, START 136, "136, 137, 138 (p.13-14), 139 (p.1-3)" → verifier: F Episode 47 field and Chapter 137 `anime episode = [[Episode 47]]`; PC `第47話 渋谷事変 閉門 136〜137` and `137 堅白 2-23(47) / 138 禪院家 3-1(48)`; SUB 19:40 「虎杖悠仁は 僕が殺します」. Notes: (1) it cannot land alone, see ask 16. (2) The finding calls the 10:26-14:31 newscasts ch 137's events, but F Episode 47 says "original scenes were added when Jujutsu Headquarters discussed how to handle the aftermath". (3) "All of 137" rests on the wiki's no-range convention; no quote says whole. (4) A47 asks for a `partial` naming the 138 and 139 tails; none is delivered. |
| ask 5 (ep 59) | change | HOLDS WITH NOTE | stored: END 180 v20 manual; continue 181 post_series → verdict: END 181 v21, START 174, list ending "181 (p.4-8, 17)" → verifier: F Episode 59 field; PC `第59話 仙台結界 173～180 / 第21巻 181` and `前編 原作 第16巻 第138話～第21巻 第181話`. WC ch 181 image 13 "...GIVE ME YOUR POINTS." / "WITHOUT THAT RULE, YOU'D HAVE KILLED US." / "UH, MAYBE." is SUB 25:56, 26:03, 26:06. Notes: (1) AFG reads "181 (p. 1-5) … start reading from Chapter 181 (p. 6)", five pages against the wiki's six. (2) The END stands only as a finale's tail. `statedPages` reads "p.4-8, 17" as 5 pages, so once a part-2 episode STARTS on 181, `sliverEnd` moves it back to 180. (3) The list makes `spanReadings` read 176, 177, 178 and 180 as `part` ("p.2-19" is the chapter less its title page), which by the walk's finishing rule no episode then finishes. (4) `partial{181}` is prose only. |
| ask 12 (ep 30) | change | HOLDS WITH NOTE | stored: `graft{64, 79-80}` → verdict: `rearranged{64}` → verifier: F Episode 30 `[[Chapter 64]]<br/>[[Chapter 79]] (p. 8 - 21)<br/>[[Chapter 80]] (p. 1 - 13)`; PC `64 そういうこと 2-6(30)`; SUB 02:36, 04:47, 08:15. The walk today gives ch 64 `30:never`, finished by no episode; after the change, `30:whole`. The stored `episode_chapters` row already says `whole`. Wrong detail: the finding says ch 79 is never finished; the walk has it finished by eps 29 and 30. |
| ask 13 (eps 31-33) | change | HOLDS WITH NOTE | stored: `partial{80-91}` on each → verdict: 31 `83 (p.1-9)`; 32 `85 (p.20-22), 88 (p.8-10)`; 33 `91 (p.1-2)` → verifier: F Episodes 31, 32, 33 fields and Chapters 85, 88, 91 agree; PC `80〜83 / 83〜84、86〜88 / 85、88 … 89〜90`. The walk today finishes none of 81, 82, 84-87, 89, 90; after, each is finished by its row. Medium is honest. Notes: (1) ep 32's END 88 rests on `[[Chapter 88]] (p. 8 - 10)`, three pages, and ep 33 STARTS on 88. That is the A47 shape the verdict repairs at ep 33 and leaves at ep 32. (2) `value_after` is three objects where the stored value is one. |
| ask 16 (ep 47 continue 138) | retire | REFUTED as written | stored: continue 137 [walk], manual, note "CONVERTED to the walk (C2 amended 2026-09-07; Sean with Cursor): open the book at ch 137 — the anime skips ahead: ep 48 opens at ch 139" → verdict: retire, "with ask 4's END 137 the healer gives 138" → verifier: today's rows give 137. After ask 4 the walk says 138, but the stored continue is curated, and C7 and `heal-coverage-continues.ts` never overwrite one. The row would read END 137, continue 137. The value 138 is right on the sources (F Chapter 138 `[[Episode 47]] (p. 13 - 14) <br/> [[Episode 48]] (pp. 1 - 12, 14 - 19)`). Settles it: a repair clearing ep 47's curated continue, in one package with ask 4. It reverses Sean's 2026-09-07 conversion, which `for_sean` does not name. |
| ask 17 (ep 34 START 91) | retire | HOLDS | stored: START 91, "90 (p.21 tail), 91-93", manual → verifier: `sliverStart` gives 91 (one page, scraps). F Episode 34 `[[Chapter 90]] (p. 21)<br/>[[Chapter 91]]…`; PC `91〜93`. |
| ask 18 (ep 35 START 94) | retire | HOLDS | stored: START 94, "94-97" → verifier: `sliverStart` 94; F Episode 35 `[[Chapter 94]]<br/>[[Chapter 95]]<br/>[[Chapter 96]]<br/>[[Chapter 97]]`; PC `94〜97`. |
| ask 19 (ep 40 START 113) | retire | HOLDS | stored: START 113, "113-116" → verifier: `sliverStart` 113; F Episode 40 opens `[[Chapter 113]]`; PC `113〜115 / 第14巻 116`. |
| ask 20 (ep 42 START 120) | retire | HOLDS | stored: START 120, "120 (p.7-19), 121-122" → verifier: `sliverStart` keeps 120, and corrects a 121 to 120 (13 pages); F Episode 42 `[[Chapter 120]] (p. 7 - 19)`; PC `120〜122`. |
| ask 21 (ep 45 START 129) | retire | HOLDS | stored: START 129, "129-132" → verifier: `sliverStart` 129; F Episode 45 opens `[[Chapter 129]]`; PC `129〜132`. |
| repair 1 (ep 33 END 91→90) | repair | HOLDS WITH NOTE | stored: afg END 91 [88] {85, 88-91} → verifier: F Episode 33 `[[Chapter 91]] (p. 1 - 2)`; PC `85、88 / 第11巻 89〜90`. Two pages, and ep 34 STARTS on 91; the walk's continue stays 91. Notes: AFG still lists 91, so its next re-derive rewrites the END unless the whole row is promoted. The same rule moves ep 32 (ask 13). |
| repair 2 (ep 25 END 76→66) | repair | HOLDS WITH NOTE | stored: afg END 76 [65] {76, 65-66} v9, healer note "64, 67-72 not adapted in later ep" → verifier: F Episode 25 field and "The episode opens with an anime original scene adapted from pages 11 - 14 of Chapter 76"; PC `65〜66`. Notes: (1) the volume must move 9 to 8 with it; the repair names one field. (2) This END is the root of repair 3 and of eps 26-27 having no anchors. `lib/afg.ts#deriveAnchors` takes a row's highest chapter as END, drops rows below the running maximum, and sets START no lower than the previous END. Eps 25-28 are one cluster; the verdict holds 26 and 27 only as a flag. (3) `graft{76 (p.11-14)}` is prose only. |
| repair 3 (ep 28 START 76→73) | repair | HOLDS WITH NOTE | stored: afg END 76 [76] {73-76} → verifier: F Episode 28 `[[Chapter 73]]<br/>[[Chapter 74]]<br/>[[Chapter 75]]<br/>[[Chapter 76]] (p. 1 - 6)`; PC `73〜75`. The stored 76 is the derivation's answer to ep 25's END. A one-field manual repair on an afg row is deleted by the next re-derive (P8). |
| repair 4 (ep 48 START 139→138) | repair | HOLDS WITH NOTE | stored: afg END 141 [139] {138-141} → verifier: F Episode 48 `[[Chapter 138]] (pp. 1 - 12, 14 - 19)<br/>[[Chapter 139]]…`; PC `第48話 執行 138～141`. Notes: (1) the verdict says no source places the cold open, but F Episode 48 does: "The opening scene of Yuji being chased by a giant cursed spirit … is anime original". (2) The stored 139 comes from AFG listing `136, 137, 138, 139` on ep 47, so a re-derive rewrites it. (3) It belongs in the ask 4 and 16 package. |
| repair 5 (ep 37 START 100→101) | repair | HOLDS WITH NOTE; one clause refuted | stored: manual START 100, "100 (p.17-21), …", note "first-run content, not a recap tail" → verifier: F Episode 37 `[[Chapter 100]] (p. 17 - 21)`; PC `101〜106`; `sliverStart` on 101 gives scraps, 5 pages. Refuted: "they still close ch 100 for the walk". With START 101 the walk has ch 100 as `36:part, 37:part`, finished by no episode. No continue value moves. It lands cleanly only with the share worded as closing (the chapter has 21 pages), or not at all. |
| ask 7 (keep, sampled) | keep | HOLDS | F Episode 34 field; PC `第34話 昏乱 五条が封印された。虎杖の打つ手は？ 91〜93`. |
| ask 14 (keep, sampled) | keep | HOLDS | F Episodes 38 and 39 fields; PC `101〜106 / 102、106 … 107～109 / 110～112`. |
| ask 15 (keep, sampled) | keep | HOLDS | F Episode 44 and Chapter 133; WC folio 174 "...THAT SUGURU GETO HAS ALREADY LEFT WITH THE PRISON REALM." is SUB 06:48. The stored "trio flashback" gloss is wrong, as the verdict says. |

**Lineages:** the fandom and programming-cafe are independent (PC puts 173 in ep 59, single-assigns its reverse table, omits small shares). AFG copies the fandom's order (`67, 74, 68, 69`), so it is not a third lineage.

**Refused pages:** none. Every host answered, after its robots file where it has no record.

**How I read:** the fandom API, programming-cafe and the GitHub raw files by `curl` under a plain client name, not through `lib/request.ts` as the Fandom record says, so no contact went out. About 53 tool calls.

**Not checked:** ask 22's AniList and ja-WP quotes, the batch-15 file behind `cites_read`, and `syncAnchors` (so how a manual ep 25 interacts with the afg re-derive is read from `deriveAnchors` alone). No repo file was changed.

**Summary**
1. Of 16 attacked rows, 6 hold, 9 hold with a note and 1 is refuted as written; all three sampled keeps hold.
2. Most damaging: asks 4 and 16 and repair 4 are one package that is missing a piece. Ep 47's hand-set continue of 137 survives the healer, so landing the verdict as written shows END 137 with "continue at 137".
3. Next: the afg-tier repairs (eps 25, 28, 33, 48) are single fields on rows the next re-derive rewrites. Eps 25-28 trace to one derivation behavior. Repair 5 un-finishes ch 100. Ep 32 is the A47 sibling the verdict passed over.

Files are in `/Users/sean/Projects/mangamapper/scripts/ingest`:
- `research/rm81/out/jujutsu-kaisen.json`
- `lib/coverage.ts`
- `lib/sliver.ts`
- `lib/afg.ts`
- `heal-coverage-continues.ts`

The walk run is `/private/tmp/claude-501/s/818849672816/scratchpad/verify-jjk/walk.ts`.

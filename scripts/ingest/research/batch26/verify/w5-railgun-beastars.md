<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as they stood after call 40 -->

# Batch 26 second read: Railgun and Beastars

I used about 36 tool calls. Every cited archive page, the en-WP pages and the three live publisher and licensor pages were fetched again. Nothing was fetched in any other way, and I made no request to randomc.net, tvtropes.org or comicvine.

## A Certain Scientific Railgun, ep 40 (list: settled, medium)

**Fetch note**
- `web.archive.org/robots.txt` answered 404 (no rules). Requests went out under a plain client name, one at a time, about 5-6 seconds apart.
- One archive request (ch 39) returned no response and succeeded on a single retry. No 429 came back.
- The live `toarumajutsunoindex.fandom.com/robots.txt` answered 403, as the verdict says. The archive's 2025 copy of that robots file, and of `beastars.fandom.com`'s, names no ClaudeBot, anthropic-ai or Claude-Web. That does not settle the live file, but nothing contradicts the verdict's route.
- `kadokawa.co.jp` robots has no Claude entry. Its page and the b-ch #17 page both carry the quoted lines word for word.
- Quotes found word for word:
  - the Toaru wiki ep 16, ch 38, ch 39, special and ep 17 pages
  - the ja wiki ストーリー page
  - the en-WP chapter list (vol 7 ChapterList and Summary, stitched with "...", faithful)
  - the en-WP season-2 ep 40 entry

**Rows named**

| ep | stored | verdict | verifier |
|---|---|---|---|
| 40 | canon; "18-39 (Sisters arc complete)"; START 18, END 39; no notes | sentence_after "38 (from Mikoto's stand ... knockout punch), 39 (all of it ...), The Iron Bridge is a Sign of Love (...)"; rows 38 partially_adapted, 39 whole, special in left_out; repair START 18→38 | direction holds (START 38 sits flush against ep 39's END 37); points 1-3 below |
| 39 | canon; "35 (tail...), 36, 37 (remainder...)" | not touched; flagged that ch 38's opening may close it | fine as a flag |
| 41 | A44 position-less; adapts the special's bit | the special is named in ep 40 and ep 41, flagged | holds; the flag is honest |

**Points**

1. **MUST FIX: ch 39 `whole` / "all of it" is not carried, and the verdict's own remark undoes it.**
   - Protocol: "`whole` needs a quote about the whole chapter".
   - The ch 39 page (archive 20251206) opens mid-scene: "A bit startled by Touma waking up, Mikoto decides ..." with no earlier beat.
   - The ep 16 page's synopsis holds beats before that line that the chapter summary lacks: "Misaka 10032 visits an injured Touma in the dead of night", and Mikoto "decides to take a closer look at Touma's sleeping face".
   - So the chapter summary is not shown to be complete.
   - The same page's Adapted To lists S ep 16 and S ep 17. The verdict's own `shows` and remark say "what of ch 39 is in ep 41 is not established" and "unexplained".
   - A row cannot be `whole` beside a remark that another episode may hold part of the chapter.
   - The reason given, "every paragraph of the chapter's summary is in the ep 16 synopsis", shows that the summary is contained in the episode. It does not show that the episode contains the chapter.
   - This is the same send-back as item 1 of `verify/w2-railgun-ajin.md`, now applied to ch 39 only.
   - Change: `sentence_after` drops "all of it", for example "39 (the hospital visit; Mikoto and her sister in the courtyard and on the playground)". The reading follows the size ruling (`partially_adapted`). Add to the remark that the share is unsized and that ep 17 is also listed.
   - If you want `whole` kept, it needs a page that sizes ch 39.

2. **SHOULD FIX: ch 38 "from Mikoto's stand" excludes the opening on absence.**
   - The ep 16 page's own gallery captions, ahead of its prose synopsis, put the plasma dissipating and the Sisters' wind turbines in ep 16: "his moment of glory becomes short-lived as the plasma gradually dissipates ... the manipulation of the many wind turbines".
   - The ch 38 page lists only S ep 16 under Adapted To.
   - The only thing pointing the other way is en-WP's ep 39 summary ending on the windmills and "Tōma gathers the s...". That is an episode summary, so it cannot place a scene in a chapter.
   - The `shows` and remark say the opening beats are "not placed". The sentence still writes "from", a part word that rests on that.
   - What the pages show is that the stand-to-knockout stretch is in ep 40, and that the opening beats are claimed by two readings of the episode boundary.
   - Change: write "38 (Mikoto's stand before Accelerator to Touma's knockout punch; whether the beats before the stand are here or in ep 39 is not established)", or drop "from". Say in the remark that the ep 16 page's own captions show the plasma and turbine beats in ep 16.
   - The repair START 38 is unaffected. The flag on ep 39 is fine, and should add that the ep 16 captions point the other way.

3. **SHOULD FIX: absence stated as a finding.**
   - `finding`: "chapters 18-37 are named by no source as ep 40's".
   - The Source 1 `shows` and the repair's source: "and no chapter of 18-37".
   - Protocol: "A quote shows what is in it, never what is absent".
   - The repair does not need it. The adaptation field naming 38, 39 and the special, plus the neighbors' own sentences (eps 32-39 hold 25-37, in the context's `partners`), carry it.
   - Change: strike those clauses.

4. **NOTE: the second lineage was left unread.**
   - The ask quotes "ANB S16: 'This episode adapts original manga chapters 38 & 39 from volume 7'". The verdict never fetches or cites it.
   - If it is an independent site that states the chapters, it would be the second lineage, and `high` might be reachable once points 1-2 are fixed.
   - Ep 32's and ep 39's notes are our own words and count for nothing here.
   - Change: either cite a fetched page for it, or say in `finding` that it was not reached.

5. **NOTE: the rulings are now flagged.** A3 (ep 40), A44 [41] and A43 (32-39) each have a flag, and none is re-decided.
   - A44's reason words the special as the "ch-39 gag special" and places its bit in ep 41. The flag handles this correctly.
   - The ja wiki arc map (第4巻第18話〜第7巻第39話+「鉄橋は恋の合図」, S #2-#16) is on the page as quoted and is used at arc level only, which is right.

6. **NOTE: `reading.remark` carries the guess about how the stored sentence came to be, marked "Mine, a guess".** That is where the protocol puts it.

**Did the verdict answer the earlier report?** (`verify/w2-railgun-ajin.md`, read only after my own read.)
- Item 1 (`whole` on 38 and 39): half answered. 38 is now `partially_adapted`, and the scenes now rest on chapter pages. 39 is still `whole` (my point 1).
- Item 2 (unflagged rulings): answered. A44, A43 and A3 are flagged, and the ja wiki map is used.
- Item 3 (the guessed `why`): answered. The `why` is now positive and the guess sits in the remark.
- Item 6 (source URL): answered. It now cites the `season_2` page.
- The earlier report's finding on the cited sources (wrong scene placed by order only) is mostly cured, because the Toaru chapter pages now state the chapter.

**Verdict:** can go after the MUST FIX point (1), with points 2-3 made in the same edit.

## BEASTARS, ep 40 (list: settled, medium)

**Fetch note**
- Archive robots: 404. The 2025 archive copy of `beastars.fandom.com/robots.txt` names no Claude agent.
- The live host was not tried by me.
- Quotes found word for word:
  - the ch 149, 148 and 150 archive pages (captures 20260130, 20250112, 20260109)
  - the en-WP ep 40 summary
- The Viz page quote is on the page after one 301 redirect. It now sits at `viz.com/manga-books/manga/beastars-volume-17/product/6995`.
- I did not fetch `tvtropes.org` or `comicvine.gamespot.com`, where the verdict says robots refuse.

**Rows named**

| ep | stored | verdict | verifier |
|---|---|---|---|
| 40 | canon; "149, 143 (part), 144 (part)"; START = END = 149; note "White-fur transformation (149) skipped; ... Shishigumi bait scheme reworks 143-144" | sentence_after "149 (part: Legoshi's morning-after panic, Haru's return, the marriage promise), 143 (part), 144 (part)"; rows 149 partially_adapted, 143 and 144 moved_scene; repairs [] | holds; the ask's answer (adapted, not skipped) is carried; points below are small |
| 39 | canon; "153, 154 (part), 150 (part), 146 (part), 147 (part), 148" | not touched | see point 3 |

**Points**

1. **SHOULD FIX: the Viz `shows` claims "(chapters 143-151)".**
   - The page I fetched names no chapter. It carries only the blurb and "Release March 15, 2022".
   - That parenthetical is attributed to a page that does not carry it.
   - Change: strike "(chapters 143-151)" in `shows`, or drop the Viz source, since it is "not relied on" anyway.

2. **SHOULD FIX: the row note for 149 states an absence.**
   - The note reads "the Melon-at-the-Shishigumi-base strand is not shown in any episode page read".
   - It ignores that the same en-WP ep 40 summary, which the verdict truncates in its quote, also says "In search of Melon, Legoshi goes to the Shishigumi" and the call to Louis.
   - ch 149 ends with Legoshi leaving determined, and its Important Events say "Legoshi infiltrates the Shishigumi base to fight Melon".
   - The verdict ties the Louis beat to ch 143 on the archived 143 page. It does not say whether ep 40's visit to the Shishigumi also contains ch 149's leaving beat or the Melon strand. That cannot be told from the pages.
   - What is shown is the three named beats. The extent `partially_adapted` rests on our own stored note about the white fur, not on a page. That is acceptable, but the remark should say so.
   - Change: reword the note to "the chapter's remaining beats (white fur, Melon at the Shishigumi base) are not established either way; the stored note says the white fur is skipped".

3. **NOTE: a neighbor was not asked about.**
   - Ep 39's stored sentence carries "150 (part)" and "148" but not 149.
   - ch 150 opens on the Melon-at-the-window scene that closes ch 149.
   - So ch 149's second strand may belong in ep 39, or the stored order is a reorder.
   - A repair is not forced by this ask. It is one flag line for Sean.

4. **NOTE: `could_not_reach` names the wrong host.**
   - It lists `beastars-eng.fandom.com/robots.txt`. Every cited page is `beastars.fandom.com`.
   - The refusal of the cited host is not recorded, and its live robots was not read.
   - Change: put the correct host, or add a second entry.

5. **NOTE: 143 and 144 (part) stand "as stored" without a reading against the episode.** The remark admits this. It should also be said in `finding`, since `sentence_after` is meant to say only what the pages prove.

6. **NOTE: the stored note and the ruled facts.**
   - Beastars' context `rulings` (T6, T26, A43, A3, C-family) say nothing of ep 40, so no contradiction exists.
   - ch 148's quote (the discovery of the blood-stained blanket) holds. The step "ch 149 opens the panic" is sound.

**Verdict:** can go to Sean as it stands. Points 1-2 are one-line strikes worth making in the same edit.

## Closing

- **a-certain-scientific-railgun, ep 40:** can go after the MUST FIX point (ch 39 `whole`; also strike the absence clauses and soften "from" on ch 38).
- **beastars, ep 40:** can go to Sean as it stands. The ask's answer is carried by two page kinds at medium, with a one-line fix on the Viz `shows`.

Paths:
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/a-certain-scientific-railgun.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/beastars.json
- /Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/verify/w2-railgun-ajin.md

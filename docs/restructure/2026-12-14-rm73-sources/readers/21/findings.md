MADB can serve as the base chapter list up to 2017 for Naruto and Kenichi, because their magazine records carry printed chapter numbers. It cannot number Cobra, whose records carry none. Counting entries in issue order alone fails: one chapter missing from the records shifts every later number. Using the printed numbers as anchors, with order filling the gaps between them, gives the right number at 19 of 20 check points for Naruto and 20 of 20 for Kenichi. Pure issue order gets 2 of 20 and 8 of 20.

| series | entries held | first – last issue | titled | numbered right by pure order | breaks by kind | agreement at 20 points |
|---|---|---|---|---|---|---|
| Naruto (C87802, Jump) | 722: 699 main chapters, 11 gaiden (the 700+N side story and the 2016 one), 11 one-page extras, 1 movie special | 1999#43 (1999-10-04) – 2016#21 (2016-05-09); main run ends 2014#50 | 721 (621 also carry a printed number, from ch.76 on) | ch.1–62 only; off by −1 from 64 to 700 | 1 chapter missing (63); 2 printed-number typos; 1 issue with two chapters (699+700); 23 non-chapter entries; 1 untitled (ch.669); 3 cover dates out of order | derived 19/20; pure order 2/20 |
| Kenichi (C92996, Sunday) | 582: 581 chapters, 1 gaiden | 2002#20 (2002-05-01) – 2014#42 (2014-09-17) | 582 (580 printed numbers) | 1–238 only; −1 for 240–255, −2 for 257–583 | 2 chapters missing (239, 256); 3 typos; 1 gaiden; 1 issue with two chapters (2008#34); label years wrong on year-end issues; 1 cover date out of order | derived 20/20 (two titles spelled differently); pure order 8/20 |
| Cobra (C87862, Jump) | 155 under one work id (149 「SPACE ADVENTURE コブラ」, 4 「SPACE HARD ROMAN コブラ」, 2 「コブラ」) | 1978#45 (1978-11-06) – 1984#48 (1984-11-12) | 153 (0 printed numbers) | cannot say: 155 entries against 157 instalments, and the 2 missing ones cannot be placed | 2 untitled 45-page entries (1981#23, 1982#52); 3 name variants; 10 rest stretches between story arcs | not possible: I found no numbered list with chapter titles |

**The two claims I was asked to test**
- **Contents stop in 2017: true.** The last issue with contents, across all magazines, is dated 2017-12-01. By year: 2015 has 259 issues with contents, 2016 has 261, 2017 has 134, and nothing comes after (`queries/q10_contents_by_year.json`).
  - Issue records do continue past 2017 without contents. Comic Flapper's run to 2022-12-05 with 0 contents (`q11`).
- **Most entries carry no chapter number: false for two of the three.** Naruto has 621 of 722 numbered, Kenichi 580 of 582. It is true for Cobra (0 of 155) and for Naruto's first 75 chapters.

**Corrections to report 03**
- Cobra is not split into separate works. All three names point to work C87862, so querying `relatedCollectionOfManga` on that id needs no creator filter.
- The dumps are not frozen at ver1.2 of 2024-01-31. There are 30 releases, the latest 1.2.22 of 2026-11-20, which says 「定期的なデータセット更新を行いました。」.

**Releases and dumps**
- No release I scanned holds contents of any date, so none holds contents after 2017.
- Release 1.2.22's magazine-issue dump has 182,579 issue records and 0 with `schema:hasPart`. Its Turtle file has 0 `hasPart` and 0 `/ref/S` contents entries.
  - I scanned only the magazine-issue file and the publication-history file. The publication-history file holds one record per work, not per chapter.
  - The other 60-odd release files were not scanned.
- The contents records are reachable only through the SPARQL endpoint. A build on MADB depends on that endpoint, not on a dump.

**Cobra's later runs**
- Japanese Wikipedia lists later runs in Super Jump (1986–88, 1995–2002), Comic Flapper (2005–06) and COMIC Hu (2019–20).
- MADB has 520 Super Jump issues and 232 Comic Flapper issues, all with 0 contents. No contents entry named コブラ exists outside Jump. The later runs cannot be read from MADB.

**Where issue order breaks: Naruto**
- **Missing chapter.**
  - Ch.63 has no entry. Jump 2001#9 is in MADB with 35 contents entries, none of them Naruto. Ch.62 is in #8 and ch.64 in #10.
  - So the issue looks like a rest week, but a chapter is actually missing. Without printed numbers, which start at ch.76, MADB alone cannot show where the count slips. The span 63–75 is flagged in `naruto.csv`.
- **Typos.** 2007#41 「364:ペインについて」 is 369, and 2012#17 「576:兄弟、共闘!!」 is 579. Each neighbor on both sides confirms it.
- **Extras inside the work.** 11 one-page items (ナルト通信, 4-koma, 「お年玉」), one 54-page 「MOVIE 9: ROAD TO NARUTO THE MOVIE」 and the 700+N gaiden.
  - Counting any of them shifts the numbers. The movie item, if counted, happens to cancel the ch.63 hole, which is how a wrong count can look right.
- **Kakashi Gaiden** (2004#52–2005#5) is printed as chapters 239–244 and counts as main chapters.
- **Two chapters in one issue.** Only 2014#50 (699 and 700).

**Where issue order breaks: Kenichi**
- **Missing chapters.**
  - BATTLE 239: Sunday 2007#22 is absent from MADB, and 2007#23 has no Kenichi entry.
  - BATTLE 256: 2007#41 is in MADB with 0 contents.
- **Typos.** 「BATTLE 20」 is 120, the first of two 「BATTLE 454」 is 453, and 「BATTLE 551」 is 511.
- **Side stories.** 2010#22 「外伝 山より来たりし男の子」 has no number.
- **Fused record.** 2008#34 holds 298 and 299, and 299's record has a 4-page side story's title fused into it.

**Where issue order breaks: sorting itself**
- Neither the cover date nor the label year sorts correctly.
  - Sunday M577648 is labeled 「2002.0 1」 and dated 2002-12-25, but it is volume 45, issue 1: the 2003 New Year issue.
  - Jump 2009#45 is dated 2009-10-04, a day before #43.
- The magazine's volume number plus the displayed issue number does sort correctly.

**Gaps in the issue sequence do not predict missing chapters**
- Naruto has 38 skipped issue numbers over 8 days apart and 34 rest weeks. Only one chapter is missing, and it sits in an issue that MADB does hold.
- A join cannot use those gaps to locate breaks. Only printed numbers or an outside list can.

**The 20-point check**
- I used 20 numbers evenly spread through each run. Japanese Wikipedia's volume lists carry volume titles only, so I checked against other lists.
- **Naruto**, against English Wikipedia's chapter lists (700 numbered, with Japanese titles): the one miss, n=75, falls in the unanchored 63–75 span.
- **Kenichi**, against the same kind of list for 15 points, and NDL Search volume contents for the 5 points where that list has no Japanese title. NDL shows 「BATTLE430 砕牙と静羽」 and so on, which matches what I derived.
- **Faults in the outside lists.**
  - English Wikipedia's Naruto list gives back-translated Japanese titles in places: ch.5 as 「堕落する前にプライドが失われる」 where MADB has 「油断大敵!!」.
  - Its Kenichi list swaps the Japanese titles of 131 and 132 against its own English titles. MADB's order agrees with the English.
  - Its Kenichi list has no Japanese title for 141 chapters.
  - NDL lists contents only for later volumes: 46–58 have them, 15 and 26 do not.

**What this means for my catalog, and what a join must handle**
- MADB works as the base list up to 2017 for a series that printed its chapter numbers in the magazine, with order filling the gaps. It is not a source of numbers on its own.
- The join has to handle:
  1. **Sort key.** Volume number plus displayed issue number, never the date.
  2. **Anchors.** The printed number. Between two anchors, count in order and require the count to land on the next anchor; a span that misses stays flagged and unnumbered (`P6`).
  3. **Typos.** A printed number that both neighbors contradict is a typo, and the number between them stands.
  4. **What to leave out.** Unnumbered items of 4 pages or fewer, and items whose title says 外伝, MOVIE or 読切. Side-story numbering such as 700+N is kept as its own space.
  5. **Missing chapters.** Kept as holes, never filled by order.
  6. **Cobra and early Naruto.** These need an outside numbered list. For Cobra I have none: Japanese Wikipedia gives only the 18 volume titles, and 6 of them match an entry exactly.
- NDL volume contents is the best second source wherever it exists, and is worth its own survey.

---
- **Answer:** MADB gives Naruto and Kenichi chapter numbers to 2017 by printed number plus order (19/20 and 20/20 at the check points), not by order alone (2/20 and 8/20); Cobra gets an order but no numbers.
- **Finding 1:** One chapter missing from the records breaks pure order for the rest of the run. Naruto ch.63 is absent though 2001#9 is held (`queries/q12_contents_M543270.json`); Kenichi 239 and 256 are absent (2007#22 not held, 2007#41 held with 0 contents).
- **Finding 2:** The claim of no chapter numbers is wrong for two series: Naruto 621/722 printed, Kenichi 580/582, Cobra 0/155 (`summary.txt`). The 2017 cutoff holds, with the last contents dated 2017-12-01 (`q10`).
- **Finding 3:** Release 1.2.22's magazine-issue dump holds 0 contents (JSON and Turtle), so the endpoint is the only way to the contents. Cobra's three names are one work, C87862 (`q06`).
- **Not reached:** nothing was refused. The endpoint answered all 14 queries with HTTP 200 in under 2 s, and Wikipedia, NDL and GitHub all answered. A numbered Cobra chapter list with titles was not found, and NDL has no contents for early Kenichi volumes (`ndl/v15.html`, `ndl/v26.html`). Neither is a refusal. A tankobon's own contents page would settle both, and that means reading the books, which the brief rules out.
- **Tool calls:** about 72.
- **Files written:** `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/naruto.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/kenichi.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/cobra.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/claims.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/sources.md`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/summary.txt`
- **Check files:** `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/check_naruto_20.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/check_kenichi_20.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/check_naruto_align.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/check_kenichi_align.csv`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/check_cobra_volumes.txt`
- **Folders:** `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/queries/` (14 queries with results, plus the releases list and README), `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/scripts/` (8 scripts), `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/dump/` (release 1.2.22: `metadata102_json` 7,679,689 B, `metadata102_ttl` 7,232,492 B, `metadata106_json` 2,250,761 B), `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/wiki/`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/ndl/`
- **Not done:** I did not survey NDL contents for Naruto, and did not try any Shueisha book pages.

Sources:
- [MADB Lab how-to](https://mediag.bunka.go.jp/madb_lab/lod/howto)
- [mediaarts-db/dataset](https://github.com/mediaarts-db/dataset) and its [Releases](https://github.com/mediaarts-db/dataset/releases)
- [NDL Search, Kenichi vol. 46](https://ndlsearch.ndl.go.jp/books/R100000002-I023494935)
- [NDL Search, Kenichi vol. 55](https://ndlsearch.ndl.go.jp/books/R100000002-I025282983)
- [List of Naruto chapters (Part I)](https://en.wikipedia.org/wiki/List_of_Naruto_chapters_(Part_I))
- [List of Kenichi: The Mightiest Disciple chapters](https://en.wikipedia.org/wiki/List_of_Kenichi:_The_Mightiest_Disciple_chapters)
- [ja: NARUTO -ナルト-](https://ja.wikipedia.org/wiki/NARUTO_-ナルト-), [ja: 史上最強の弟子ケンイチ](https://ja.wikipedia.org/wiki/史上最強の弟子ケンイチ), [ja: コブラ (漫画)](https://ja.wikipedia.org/wiki/コブラ_(漫画))
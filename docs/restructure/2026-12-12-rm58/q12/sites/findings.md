**Sites cited by the research (RM58 q12, worker `sites`)**

The research has cited 231 sites, 33,881 times. Most of that rests on two reference wikis: Fandom has 15,714 citations across 156 wikis and Wikipedia has 10,664. Reference wikis carry 80% of all citations (s-32, s-33, s-34). The rest is spread thin. 115 sites are cited three times or fewer (s-31), and official sites are the largest class by number of sites (63) but carry only 959 citations (s-34, s-35).

Most stored rows do not carry their citations. The URLs live in the verdict files (21,176 citations) and in the notes of manual-tier anchors (s-30). No derivation-tier anchor carries a URL. 1,236 manual anchors have none either; 862 of those point to a research batch and 175 name sites only in words (s-36, s-47, s-49). Annotations are nearly uncited: only 33 rows cite a site and only 10 have a URL (s-40, s-48). No boundary row has a URL: 3,012 name a Wikipedia page by its title and 182 say "research" (s-39). The stored data shows where its sources are; it is not a citation record of its own.

**How it was counted**
- **The six tables.** I pulled all six whole with `--all`: anchors 9,415 rows, annotations 3,538, correspondence 63, boundaries 3,194, watch order 854, arcs 8. I scanned every text column for URLs and for bare domains.
- **Columns that hold a site.** Only `chapter_anchors.note` and `continue_note`, `episode_annotations.note` and `watch_order_entries.note` do, plus the boundaries' `source`/`source_page` pair. `episode_correspondence` and `series_arcs` hold no URL.
- **Ruling cites.** I extracted URLs from every `cite:` array in `scripts/ingest/lib/rulings/*.ts`, each with its entry's `seriesId` and `ruledOn`.
- **Verdict files.** I took every URL in the 361 `batch*/out/*.json` files, grouped by the verdict's top-level section, and dated each file by the commit that added it.
- **Domains and repeats.** Each host is folded to its registrable domain, with `org.cn`, `co.jp` and similar handled as two-level endings. A repeat of the same URL in one text counts once. A bare domain counts only when that text has no URL of the same site.
- **What was dropped.** "ja.wiki" is our own shorthand and was not counted. The 182 boundary rows whose source is "research" were set aside because they name no site.

**What the tally shows**
- **Citations by class:**
  - reference-wiki 27,097
  - unknown 1,533
  - filler-guide 1,218
  - database 1,090
  - official 959
  - community 865
  - list-site 709
  - store 410
- **Two classes are stretched.** Filler guides are only four sites: animefillerguide (996), animefillerlist (183), animestoryguide and syou-getsu. "Where does the anime leave off" conversions fill 23 list sites.
- **Dates.** Every citation in anchors, annotations, rulings and verdicts falls between 2026-08-23 and 2026-09-07. The anchor and annotation dates are `created_at`; the rulings are by `ruledOn`, starting 2026-08-25 (s-42, s-43, s-46). Boundary rows run from 2026-08-22 to 2026-12-12 (s-44).
- **Wikipedia by language:** English 5,727, Japanese 1,918, French 6 (s-45).
- **Ruling cites mostly point inside the repo.** Of 843 cite arrays, 249 carry a URL. The rest point at verdict and verify files (615 items), docs (120) or other repo paths (422) (s-50).

**Classes, and where they strain**
- **The eight class words have no slot for news outlets or fan sites.** That is most of the 55 `unknown` sites:
  - **News and review outlets:** animenewsnetwork (64), cbr (33), animatetimes (25), realsound (15). Their URLs are reviews and release dates.
  - **sportskeeda (111):** articles like "black-butler-season-5-episode-6-release-date".
  - **Fan sites:** kanzenshuu (512, URL shape `/episode/dbz/eps-043/`), flyingomelette (99), hokutosite.sakura.ne.jp (84).

  A rule sent the rest of the uncovered sites to `list-site` when more than half their URLs were conversion-shaped (inquisitr 11 of 11, fugitives 4 of 4). Below that they stayed `unknown`. The rule is in `aggregate.py`.
- **archive.org (436) is classed `unknown`.** It is copies of other sites, mostly broadcasters: ytv.co.jp 98, tv-tokyo.co.jp 95 (s-41). Our docs send research there for a licensor page that is gone (s-16).
- **Sites that fit two classes.** The second fit is named in `class_from`:
  - MyAnimeList: database first; many of its cited pages are forum threads.
  - MangaDex: database first; a scanlation host second.
  - Bandai Channel: store first; our docs treat it as a licensor synopsis (s-14).
  - pixiv's dictionary: reference wiki first; community second.

**What our docs say of a site** (attached in `our_docs_say` for 19 sites)
- Fandom is read through the MediaWiki API (s-1), and Fandom warrants none of its content (s-20).
- animefillerguide often mirrors Fandom, so the two are one lineage (s-3). Its chapter column is a reading-position conversion (s-11), and its class is a viewing guide while its note is evidence (s-18).
- Wikipedia's volume boundaries are a strong independent source (s-4), and G5 gives Wikipedia volume boundaries to write (s-8).
- cal.syoboi.jp is the Japanese TV broadcast record (s-10).
- Storefront chapter labels are re-cuts (s-13).
- programming-cafe's anicomi list restores chapters that kingdom.fandom drops (s-17).
- MangaBaka is never a citation (s-25); it is cited nowhere.
- R4 bars content farms (s-5) but names no domain beyond the one example in its `why` line. So no site could be classed as a content farm from our own words.

**A defect the count turned up**
- 20 stored URLs are cut off mid-host, such as `https://naruto.fand` and `https://programmi`: 19 in anchors and 1 in an annotation. 16 of them sit in notes exactly 600 characters long, and 3 cannot be traced to any site (s-38).
- 415 anchor notes are exactly 600 characters and 21 exactly 900, while the longest is 1,490 (s-37). That is the shape of a writer cutting the note. Any citation past that point is lost from the row.
- This is reasoned, not shown in code. I did not open the writer, which was outside my brief. Reading whichever code writes `chapter_anchors.note` would settle it.

**Gaps**
- **Series counts mix two kinds of id.** For boundary rows the count uses `manga:<anilist id>`, so Wikipedia's 310 "series" mixes series and manga ids.
- **Annotations are matched by series and episode.** That is why "3,491 uncited" sits beside 3,538 − 33.
- **Citation dates.** A verdict file's date is its first commit, not the day it was researched. A ruling's date is its `ruledOn`.
- **Sites named only in words are not counted** (e.g. "fandom + Wikipedia" with no URL, 175 anchors); s-47 measures them as a group.
- **Nothing was fetched.** No page refused me, because I requested none.

---

1. **Answer:** 231 sites, 33,881 citations; reference wikis carry 80% (Fandom 15,714 across 156 wikis, Wikipedia 10,664), and the stored rows themselves rarely carry the URL.
2. **Strongest:** s-36: no derivation-tier anchor carries a URL, and 1,236 of 4,819 manual anchors carry none either.
3. **Strongest:** s-37 and s-38: 415 anchor notes are exactly 600 characters, and 20 URLs are cut off mid-host, 16 of them in those notes.
4. **Strongest:** s-40 and s-39: 33 of 3,538 annotations cite a site, and no boundary row carries a URL.
5. **Not reached:** where `chapter_anchors.note` is cut to 600 or 900 characters (reading its writer would settle it); classes for news and fan sites (a class word for them, from me, would settle it). No page was refused, because none was requested.
6. **Surprised me:** the eight classes leave 1,533 citations `unknown`, mostly news outlets and fan sites; and archive.org is the sixth most cited site.
7. **Tool calls:** 39.
8. **rowcheck:** `277 rows: 0 code, 25 doc, 252 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
9. **Files:** /private/tmp/claude-501/s/012847902297/scratchpad/q12/sites/rows.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/sites/sites.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/sites/oneoffs.jsonl
10. **Data and scripts:** /private/tmp/claude-501/s/012847902297/scratchpad/q12/sites/data/ (citations.jsonl, stats.txt, site_counts.txt, truncated.json, uncited.txt, rulingcites.txt), /private/tmp/claude-501/s/012847902297/scratchpad/q12/sites/scripts/
# RM73 sources, report 05: sites that state, per episode, the chapters it adapts

Gathered 2026-12-14 by one worker (52 tool calls). Every value below was read on the page or the API response named beside it on 2026-12-14. Anything not read is under "Not confirmed" at the end. Raw notes: `/private/tmp/claude-501/s/529431028730/scratchpad/notes/w05-notes.md` (scratch, not kept).

## The answer first

- **Only the per-series fan wikis state chapters per episode.** No database (ANN, MAL, AniList, Kitsu, Wikidata) and neither Wikipedia carries a chapter field for the six test episodes.
- **Two wikis print page ranges.** The One Piece Fandom wiki, from one data template (`Template:WC`, 1,152 rows, Chapter 0 to 1151), and the German OPwiki. Their page numbers differ (Chapter 528 p. 2-15 on Fandom, S. 1-15 on OPwiki), which shows they count pages independently.
- **Chapter lists without pages:** Narutopedia, the Shokugeki no Soma wiki (both directions: episode→chapters and chapter→episodes), the Sket Dance wiki, and animefillerguide.com. The Kenichi wiki has no chapter field.
- **animefillerguide.com is a copier with errors.** Its chapter sets match the Fandom wikis, title strings included. Its Kenichi list is misnumbered: its episode 40 is a different episode from the one the Kenichi wiki and en Wikipedia give.
- **animefillerlist.com gives typing only** ("Manga Canon", filler, mixed), with no chapters. **MangaUpdates** gives free-text start/end/skip lines per series, with no per-episode data.
- **Refused:** AniDB (403, twice), Fandom's terms of use (402), Fandom's robots.txt (403), the Annict API (401 without a token), and OPwiki's api.php (a PHP fatal error).

## The test grid (verbatim, as printed)

| source | OP 425 | OP 504 | NS 120 | Kenichi 40 | Sket Dance 19 | Food Wars 15 |
|---|---|---|---|---|---|---|
| One Piece Fandom | "Chapter 528 (p. 2-15) Chapter 530 (p. 5)" | "Chapter 1 (p. 48-53) Chapter 589 (p. 7-19)" | n/a | n/a | n/a | n/a |
| OPwiki (de) | "Umgesetzte Kapitel: Kapitel 528 (S. 1-15) Kapitel 530 (S. 5)" | "Umgesetzte Kapitel: Kapitel 001 (S. 47-51) Kapitel 589 (S. 7-19)" | n/a | n/a | n/a | n/a |
| Narutopedia | n/a | n/a | "chapters=242, 243, 244" | n/a | n/a | n/a |
| Kenichi wiki | n/a | n/a | n/a | no chapter field (infobox: Arc = Final Clash Arc) | n/a | n/a |
| Sket Dance wiki | n/a | n/a | n/a | n/a | "manga = Chapters [[...&#124;46]] & [[...&#124;64]]" | n/a |
| Shokugeki wiki | n/a | n/a | n/a | n/a | n/a | "chapter = ...34, ...40, ...41" |
| animefillerlist | "Manga Canon" | "Manga Canon" | "Manga Canon" | not listed (only the OVA, numbered 51-61) | "Manga Canon" | "Manga Canon" |
| animefillerguide | "528, 530" | "1, 589" | "242, 243, 244" | "110, 113, 114" (wrong episode, see below) | no page checked | title only, no chapters |
| listfist | title + date, no chapters | title + date | title + date | not checked | not checked | not checked |
| MangaUpdates | series line only | series line only | "Chap 239-244 adapted in EP 119-120" | series line only | series line only | series line only |
| ANN | title only | title only | not checked | not checked | not checked | not checked |
| MAL | title, aired, duration; no chapters | not checked | not checked | not checked | not checked | not checked |
| AniList | no episode record | no episode record | not checked | not checked | not checked | not checked |
| Kitsu | title, airdate; no chapter attribute | not checked | not checked | not checked | not checked | not checked |
| en Wikipedia | title, date, summary; 0 "chapter" words | title, date, summary | not checked | title, date, summary | title, date, summary | not read (transcluded season page) |
| ja Wikipedia | title, staff; no chapter column | title, staff | not checked | not checked | not checked | not checked |
| AniDB, Annict | refused (403 / 401) | | | | | |

---

## Entries

### 1. One Piece Wiki (Fandom)
- **Name, URL, who, languages:** One Piece Wiki, https://onepiece.fandom.com, a Fandom community wiki, English. Content license "CC-BY-SA" (API `meta=siteinfo`: `"rightsinfo":{"url":"https://www.fandom.com/licensing","text":"CC-BY-SA"}`). Statistics: 8,185 articles, 247 active users.
- **What it states:** each episode infobox has a "Chapters" row listing every chapter **with a page range**. The row is drawn from one central template, `Template:WC` ("{{WC/f|{{{1}}}|CHAPTER|ANIME|PAGES|ANIME|PAGES...}}"), which holds 77,451 bytes and 1,152 rows from Chapter 0 to Chapter 1151. The episode page's own `chapter` parameter is empty (Episode 504 wikitext: "| chapter = "), so the infobox falls back to `{{WC|{{PAGENAME}}}}`. The same table also covers films and specials ("Episode of Luffy|4-47"). Typing lives in prose: Episode 425's "Anime Notes" says the two beasts "are non-canon". The wiki covers one series.
- **Test (read on the page, `api.php?action=parse&page=Episode_425` / `Episode_504`):**
  - OP 425: "Chapters Chapter 528 (p. 2-15) Chapter 530 (p. 5)"
  - OP 504: "Chapters Chapter 1 (p. 48-53) Chapter 589 (p. 7-19)"
  - The `Template:WC` rows behind them: "Chapter 528|Episode 425|2-15|Episode 430|16-19"; "Chapter 530|Episode 431|2-19|Episode 425|5|Episode 432|19"; "Chapter 589|Episode 503|2-6|Episode 504|7-19"; and Chapter 1 includes "Episode 504|48-53".
- **Lineage:** it looks independent. Its page numbers differ from OPwiki's on both test episodes. Its kanji title and the four staff credits for 425 (菅良幸, 吉池隆司, 中谷友紀子, 渡辺純央) match ja Wikipedia's row exactly, so its credits are likely copied or share a source, but its chapter and page data are its own.
- **Access:** standard MediaWiki API, no login needed. `prop=revisions` returns raw wikitext, and `action=parse` returns the rendered page. History is public: `Template:WC` has weekly revisions ("Episode 1153", "now we wait", "finally more than one chapter"), and its last 50 revisions run from 2025-08-03 to 2026-09-27 with 0 undo or revert comments. Terms on automated reading are **not read**: https://www.fandom.com/terms-of-use returned HTTP 402, and https://onepiece.fandom.com/robots.txt returned HTTP 403.
- **How it fails:** the table carries 0 `<ref>` tags, so no page range is sourced. The page convention (does the count include the title page?) is undocumented and disagrees with OPwiki by one or two pages. The last edit was 2026-09-27, while MangaUpdates says "As of EP 1180" (staleness unconfirmed).
- **Verdict:** **mapping source** for One Piece. It is the best per-page source found, but its page-counting convention has to be pinned first.

### 2. OPwiki (German One Piece wiki)
- **Name, URL, who, languages:** OPwiki, https://opwiki.org, an independent fan MediaWiki, German.
- **What it states:** an infobox row "Umgesetzte Kapitel" listing chapters with page ranges ("S."). The category "Episoden mit einer Mangavorlage" separates episodes that have a manga source from the rest. It covers One Piece only.
- **Test (read on the page):**
  - https://opwiki.org/wiki/Episode_425: "Umgesetzte Kapitel: Kapitel 528 (S. 1-15) Kapitel 530 (S. 5)"
  - https://opwiki.org/wiki/Episode_504: "Umgesetzte Kapitel: Kapitel 001 (S. 47-51) Kapitel 589 (S. 7-19)"
- **Lineage:** independent of Fandom. It agrees on which chapters but differs on pages (528: S. 1-15 against p. 2-15; Chapter 1: S. 47-51 against p. 48-53).
- **Access:** HTML only. `https://opwiki.org/api.php?...` returned HTTP 200 with "Fatal error: Call to a member function getNamespace() on a non-object in .../extensions/WhitelistedNamespaces.php". robots.txt begins "User-agent: * / Disallow: /wiki/Spezial:Letzte_Änderungen". The history page was not checked.
- **How it fails:** both test pages were "zuletzt am 13. Mai 2021 ... geändert", so some pages may be stale. It cites no sources.
- **Verdict:** **cross-check** for One Piece page ranges. It is the only second opinion at page level.

### 3. Narutopedia (Fandom)
- **Name, URL, who, languages:** Narutopedia, https://naruto.fandom.com, a Fandom community wiki, English. Its pages are titled by the episode's English name.
- **What it states:** the infobox field `chapters=` holds a comma list with no pages, plus `arc=`. It covers Naruto, Shippuden and Boruto.
- **Test:** page "Kakashi Chronicles ~ Boys' Life on the Battlefield ~ Part 2" (revision 2025-06-13): "|episode=120 |shippuden=Yes ... |arc=Kakashi Gaiden |chapters=242, 243, 244".
- **Lineage:** it looks like the origin. animefillerguide prints the identical list and the identical title string (entry 8).
- **Access:** MediaWiki API, the same as entry 1. A chapter-side reverse field was not found: a search for "Chapter 242" returned no page.
- **How it fails:** the field is unsourced, it gives no page ranges, and it gives no filler typing in the infobox.
- **Verdict:** **mapping source** for Naruto, cross-checked against MangaUpdates ("Chap 239-244 adapted in EP 119-120", which agrees).

### 4. Kenichi wiki (Fandom)
- **Name, URL, who, languages:** https://kenichi.fandom.com, a Fandom community wiki, English.
- **What it states:** no chapter field. The `{{Template:Episodes}}` infobox carries Title, Air Date, Episode, Arc, songs, and previous/next only.
- **Test:** "Episode 40 - "The Place the Promise was Made! Everything Started Here!"" (revision 2024-03-25): "|Episode = 40 |Arc = [[Final Clash Arc]]". Its "==Summary==" section is empty.
- **Lineage:** its title and number agree with en Wikipedia (entry 18).
- **Access:** MediaWiki API. A search call to it errored in this run (no `searchinfo` came back), so chapter pages were not checked.
- **How it fails:** thin pages with empty summaries.
- **Verdict:** **lead only** for numbering and titles. **Skip** as a mapping source.

### 5. Sket Dance wiki (Fandom)
- **Name, URL, who, languages:** https://sketdance.fandom.com, a Fandom community wiki, English.
- **What it states:** the infobox `manga =` field lists chapters linked to chapter pages, with no pages.
- **Test:** "Panic and 100 Haircuts in the Principal's Office and Clubroom" (revision 2024-05-14): "|number = 19 ... |manga = Chapters [[100 Hairstyles in the Club Room|46]] & [[Panic in the Principal's Office|64]]".
- **Lineage:** it copies en Wikipedia for its other fields. Its kanji "クラブルームと校長室でパニック・イン・髪を切る100の方法" is identical to en Wikipedia's NativeTitle, and its summary ("A writer for a local newspaper is coming to interview and take a photo of the Sket Dan. Himeko demands...") is a light edit of en Wikipedia's. That Japanese title reads like a back-translation of the English one (my reading, unverified against an official listing). If it is wrong, the error is shared by both.
- **Access:** MediaWiki API.
- **How it fails:** copied fields; the chapter field is unsourced.
- **Verdict:** **cross-check.** The chapter list is usable, but its neighbors show copying.

### 6. Shokugeki no Soma wiki (Fandom)
- **Name, URL, who, languages:** https://shokugekinosoma.fandom.com, a Fandom community wiki, English.
- **What it states:** both directions. The episode infobox has `chapter =` and the chapter infobox has `ep =`. Episode pages also carry a "Manga and Anime Differences" section.
- **Test:** "Episode 15: The Man Who was Called an "Asura"" (revision 2025-06-17): "|chapter = [[Chapter 34: ...|34]], [[Chapter 40: Return|40]], [[Chapter 41: ...|41]]". The reverse, "Chapter 41: The Man Who was Called an "Asura"" (revision 2024-02-23): "|ep = [[Episode 15: ...|15]], [[Episode 16: ...|16]]". The two directions agree.
- **Lineage:** none detected. animefillerguide prints no chapters for this series.
- **Access:** MediaWiki API.
- **How it fails:** unsourced, and it gives no pages. Chapter 34 in an episode that otherwise adapts 40-41 is a flashback or reorder the field does not mark.
- **Verdict:** **mapping source** for Food Wars, both directions.

### 7. animefillerlist.com
- **Name, URL, who, languages:** Anime Filler List, https://www.animefillerlist.com, a Drupal site with registered contributors ("Register to help make the animefillerlist.com wiki even better!"), English. https://www.animefillerlist.com/shows links about 377 show slugs.
- **What it states:** columns "#", "Title", "Type", "Airdate" only. Types include "Manga Canon", plus filler, mixed and anime canon. **No chapters.**
- **Test (read on the page):**
  - One Piece: "425 | The Strongest Man in the Prison! Poison Man Magellan Appears! | Manga Canon | 2009-11-08"; "504 | To Live up to the Promise! Departures of Their Own! | Manga Canon | 2011-06-26"
  - Naruto Shippuden: "120 | Kakashi Chronicles: A Boy's Life on the Battlefield, Part 2 | Manga Canon | 2009-07-30"
  - Kenichi: /shows/kenichi-mightiest-disciple is the OVA only ("In total 11 episodes ... has no reported filler", episodes numbered 51-61). The TV episode 40 is **not listed**.
  - Sket Dance: "19 | Panic and 100 Haircuts in the Principal's Office and Club Room | Manga Canon | 2011-08-11"
  - Food Wars (/shows/shokugeki-no-soma): "15 | The Man Who was Called an "Asura" | Manga Canon | 2015-07-17"
- **Lineage:** its titles follow the English dub or simulcast titles. listfist copies its Naruto title verbatim.
- **Access:** robots.txt "User-agent: * / Crawl-delay: 10". No API seen.
- **How it fails:** coverage gaps (Kenichi TV is missing). It only types whole episodes and has no chapter data.
- **Verdict:** **cross-check** for filler typing only.

### 8. animefillerguide.com
- **Name, URL, who, languages:** Anime Filler Guide, https://www.animefillerguide.com, a WordPress site. Pages are "Published by s0uh1r0" (One Piece: "September 4, 2026"; Shippuden: "January 1, 2025"). English. https://www.animefillerguide.com/anime/ links about 260 series.
- **What it states:** a per-episode chapter list with no pages; "*Filler"; "* Mixed" with **minute ranges** (One Piece 61: "In this episode, we watch from minute 13:09 to the end"); and a series end point ("adapts the story up to chapter 1,151").
- **Test (read on the page):**
  - One Piece 425: "| 425. | (4:07) | The Prison's strongest Man! Introduction of the Poison-Man Magellan | 528, 530 |"
  - One Piece 504: "| 504. | (3:56) | To Fulfill the Promise – Separate Departures! | 1, 589 |"
  - Naruto Shippuden 120: "| 120. | (08). | Kakashi Chronicles ~ Boys' Life on the Battlefield ~ Part 2 | 242, 243, 244 |"
  - Kenichi 40: "| 40. | The Fist of Betrayal! Takeda's Sad Past | 110, 113, 114 |". This is **the wrong episode**: en Wikipedia and the Kenichi wiki both give 40 as "The Place the Promise was Made! Everything Started Here!". The list is also out of order: episode 16 is "77, 78" between 15 "39, 40" and 17 "42, 43, 44". The intro says "adapted up to chapter 197", but MangaUpdates gives the TV end as "Vol 16, Chap 143 (TV)".
  - Food Wars 15: "| 15. | "The Man Called 'Carnage'" / "The Man Called Demon" |". No chapters are printed.
  - Sket Dance: not checked.
- **Lineage:** it copies the Fandom wikis, with the pages dropped. The Naruto title is Narutopedia's exact string with its "~" marks. "To Fulfill the Promise - Separate Departures!" is Fandom's `Translation` field. Its chapter sets equal Fandom's on all three One Piece and Naruto tests. Its One Piece 425 title, with the lowercase "strongest", is shared with listfist.
- **Access:** WordPress (`/wp-json/` is linked). Terms not checked.
- **How it fails:** copied data, misnumbered lists (Kenichi), and series with no chapters at all (Food Wars).
- **Verdict:** **lead only.** Its minute ranges for mixed episodes are a lead worth checking against a primary source.

### 9. listfist.com
- **Name, URL, who, languages:** ListFist, https://listfist.com, a WordPress list blog, English.
- **What it states:** "#", "Title", "Release Date" only. **No chapters.**
- **Test:** https://listfist.com/list-of-one-piece-anime-episodes: "425 | The Prison's strongest Man! Introduction of the Poison-Man Magellan | November 8, 2009"; "504 | To Fulfill the Promise - Separate Departures! | June 26, 2011". https://listfist.com/list-of-naruto-shippuden-anime-episodes: "120 | Kakashi Chronicles: A Boy's Life on the Battlefield, Part 2 | July 30, 2009". Both pages show dateModified "2022-02-07".
- **Lineage:** it shares titles with AFG (the One Piece 425 string, lowercase "strongest" included) and AFL (the Naruto 120 string). It is not independent.
- **Verdict:** **skip.**

### 10. "Where does the anime leave off" sites (sample: Anime Corner)
- https://animecorner.me/fall-2024-anime-where-to-continue-with-the-manga/, "Written by Andrea Tran December 31, 2024". It gives one line per series ("2.5 Dimensional Seduction – Chapter 71"). It states no sourcing: "Rest assured, I've made every effort to ensure accuracy." Other sites found in the same search (anime-atelier.com, oneesports.gg, gamesradar.com) were not read.
- **Verdict:** **lead only**, for end points.

### 11. MangaUpdates
- **Name, URL, who, languages:** https://www.mangaupdates.com, with the API at https://api.mangaupdates.com/v1. English.
- **What it states:** a series-level `anime` object with free-text `start` and `end`, sometimes with episode anchors and skips. No per-episode rows.
- **Test (API `GET /v1/series/<id>`):**
  - One Piece (55099564912): start "Vol 1, Chap 1 (Chap 1 adapted in EP 4)", end "Vol 113, Chap 1150 (As of EP 1180)"
  - Naruto (17360452316): start "... Vol 28, Chap 245 (Shippuden) Chap 239-244 adapted in EP 119-120"
  - Kenichi (69769560640): end "Vol 16, Chap 143 (TV) / Vol 22, Chap 195 (OVA) Skips Chap 63-65, 152-156"
  - Sket Dance (41980627248): end "Vol 23, Chap 200 Skips Chap 68, 106,139, 151, 158-162, ..."
  - Shokugeki no Souma (77962975056): per-season start and end, with "Skips Chaps 265-272 and abridged"
- **Lineage:** independent in form. The Naruto line agrees with Narutopedia's 242-244.
- **Access (read on https://api.mangaupdates.com/):** "Search ... allows about 2 requests per second per client"; "Send a `User-Agent` that names your app and how to reach you"; "Credit MangaUpdates when you show data from this API, with a link back"; "Commercial use is discouraged but not prohibited."
- **How it fails:** free text, edited by users, with no history visible through the API (not checked).
- **Verdict:** **cross-check** for end points and skipped chapters.

### 12. Anime News Network encyclopedia
- https://www.animenewsnetwork.com/encyclopedia, API `cdn.animenewsnetwork.com/encyclopedia/api.xml?anime=836`. Run by ANN, English.
- **Test:** episode 425: `<title lang="EN">The Strongest Man in the Prison! Enter Poison Man Magellan</title>`; episode 504: "To Fulfill The Promise, Separate Departures!". The info types are titles, themes, genres, plot summary, running time and vintage. **No chapters.**
- **Access (read on encyclopedia/api.php):** "The API is rate-limited to 1 request per second per IP address"; "you must list Anime News Network as the source of the data include a link to the relevant Encyclopedia entry".
- **Verdict:** **skip** for mapping. Cross-check for episode titles at most.

### 13. AniDB
- **Refused.** https://wiki.anidb.net/HTTP_API_Definition returned HTTP 403 (page before it: https://www.animenewsnetwork.com/encyclopedia/api.php). https://anidb.net/anime/69 returned HTTP 403 (page before it: the AniDB wiki URL above). Nothing was read.
- **Verdict:** unknown. Getting in would take a read in a browser on your go.

### 14. MyAnimeList
- https://myanimelist.net/anime/21/One_Piece/episode/425: "#425 - The Strongest Man in the Prison! Poison Man Magellan Appears! Kangoku Saikyou no Otoko! Doku Ningen Mazeran Toujou (監獄最強の男！毒人間マゼラン登場) ... Duration: 00:23:54 Aired: Nov 8, 2009(JST)". The page has 0 "chapter" mentions. The episode list (`?offset=400`) carries "Filler" and "Recap" tags (10 Filler mentions on that page).
- **Access:** public HTML. API terms not read.
- **Verdict:** **cross-check** for filler and recap flags and titles. **Skip** for chapters.

### 15. AniList
- GraphQL `Media(id:21)` returned `episodes: None`, `source: MANGA`, and 69 `streamingEpisodes` (Crunchyroll titles, e.g. "Episode 130 - Scent of Danger! the Seventh Member Is Nico Robin!"), none for 425 or 504. The response header gave "x-ratelimit-limit: 30". It has no episode records.
- **Verdict:** **skip.**

### 16. Kitsu
- `kitsu.io/api/edge/anime/12/episodes?filter[number]=425`: canonicalTitle "The Strongest Man in the Prison! Poison Man Magellan Appears!", en_jp "Kangoku Saikyou no Otoko! Doku Ningen Mazeran Toujou", ja_jp "監獄最強の男! 毒人間マゼラン登場", airdate "2009-11-08", synopsis "". The attributes have no chapter field.
- **Lineage:** the romaji equals MAL's, and the ja_jp equals en Wikipedia's NativeTitle (half-width "!", no "・").
- **Verdict:** **skip.**

### 17. Annict
- `GET https://api.annict.com/v1/episodes?filter_work_id=1` returned **HTTP 401** without a token (page before it: the Kitsu API). The public search https://annict.com/search?q=ONE+PIECE returned 200, but its episode pages were not read.
- **Verdict:** unknown. It most likely carries no chapter data (unverified).

### 18. English Wikipedia
- "One Piece season 13" (revision 2026-09-07), episode 425: Title "The Strongest Man in the Prison! Poison Man Magellan Appears!", airdate 2009-11-08 with a Video Research `<ref>`. The page has 0 "chapter" words. "One Piece season 14" (revision 2026-11-17), episode 504: "To Live Up to the Promise! Departures of Their Own!", 2011-06-26.
- "List of Kenichi: The Mightiest Disciple episodes" (revision 2026-11-22), episode 40: "The Place the Promise was Made! Everything Started Here!", 2007-07-22 (the Kenichi wiki says July 21, 2007).
- "List of Sket Dance episodes" (revision 2026-05-27), episode 19 as in entry 5.
- The Food Wars list transcludes "Food Wars! Shokugeki no Soma season 1" etc., which were not read.
- **Access:** MediaWiki API, public history.
- **Verdict:** **cross-check** for numbering, titles and sourced airdates. **No chapters.**

### 19. Japanese Wikipedia
- "ONE PIECEのアニメエピソード一覧" (revision 2026-09-28): "|425||監獄最強の男！毒人間・マゼラン登場||菅良幸||渡辺純央||中谷友紀子||吉池隆司"; "|504||約束を果たすため それぞれの旅立ち！||田中仁||中島豊||中谷友紀子||白石美穂". The columns are date, number, title and staff. **No chapter column.**
- **Verdict:** **cross-check** for numbering and Japanese titles.

### 20. Wikidata
- `wbsearchentities` "Poison Man Magellan" returned 0 results. SPARQL count of TV episodes (Q21191270) with P144 pointing to a chapter (Q1980247) returned "0".
- **Verdict:** **skip.**

## Lineage map

- **Independent of each other:** the One Piece Fandom wiki and OPwiki (different page ranges), MangaUpdates (different form), and en and ja Wikipedia.
- **Copies:**
  - animefillerguide copies the Fandom wikis (identical chapter sets and title strings).
  - listfist shares title strings with AFG and AFL.
  - The Sket Dance wiki copies en Wikipedia (title, kanji, summary).
  - Kitsu shares strings with MAL and en Wikipedia.
  - Fandom's staff credits match ja Wikipedia's.

## Not confirmed

- Fandom's terms on automated reading and its robots.txt (refused: 402 and 403).
- AniDB entirely (403). The Annict API (401) and Annict's public episode pages (not read).
- Wikipedia dump availability (not read this run).
- MAL's API terms. OPwiki's terms and history page.
- Sket Dance and Food Wars on AFG.
- listfist for Kenichi, Sket Dance and Food Wars.
- en Wikipedia's Food Wars season 1 page.
- Kenichi wiki chapter pages.
- Whether the Fandom `Template:WC` page convention counts the title page.
- Whether the Sket Dance Japanese title is genuine.

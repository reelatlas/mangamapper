# 08: Structured databases and APIs (RM73 source survey)

Gathered 2026-12-14 (sean-m1). Question: which structured databases and APIs carry anime episode lists, manga chapter and volume data, and the anime-to-source links, and on what terms.

Method: public endpoints called with no key, generic client name `generic-catalog-survey/0.1`. No account made and no key asked for. Raw responses are in the scratchpad (`dl08/`, not in the repo). Every claim is tagged **[endpoint]** (returned by the endpoint, URL given) or **[page]** (read on the page, URL given). Anything else is marked **unverified**.

## Answer first

- **No open database gives a chapter-level list with titles and volume boundaries for licensed Shonen Jump series.** The closest is the Media Arts Database of Japan (MADB). It has a record for each tankōbon with its volume number and an "初出" (first printed in) line naming the magazine issues the volume collects, which gives volume boundaries in magazine-issue terms, not chapter numbers. Kitsu has a chapter list but its `volumeNumber` is a placeholder: chapter 700 of Naruto says volume 1. MangaDex's per-volume map only covers chapters that were uploaded to it.
- **The only structured anime-to-chapter coverage found is MangaUpdates' `anime` field.** It is free text giving where the anime starts and ends in the manga, plus skipped chapters. Example for Sket Dance: "Vol 23, Chap 200 Skips Chap 68, 106,139, …". Its API is open with no key, and commercial use is "discouraged but not prohibited".
- **For per-episode lists (number, title, air date, synopsis), Kitsu is the open, keyless source that answered.** The episode counts for ongoing shows disagree widely between sources. For One Piece: Kitsu 1421 (including two placeholder episodes with no title or date), Wikidata 1169, anime-offline-database 1168 (as of 2026-07-04), MADB 891 (stopped at 2019-12-22), AniList null.
- **For cross-ids:** anime-offline-database (ODbL) and Wikidata (CC0) are the two open-licensed ones. Kitsu `mappings`, AniList `idMal`, MangaDex `links` and MangaUpdates fill gaps.
- **For commercial reuse:** a plain **yes** for Wikidata (CC0), anime-offline-database (ODbL: share-alike plus attribution) and MADB (free secondary use). **Not prohibited** for MangaUpdates. **On request / separate agreement** for MAL and TMDB. **No** for MangaDex (no ads or paid services). **Paid/commercial licence** for TheTVDB. Unread (refused) for AniList, Kitsu, AniDB, Shikimori, Simkl, Trakt and Anime-Planet.

## Test matrix (what each source returned)

| source | One Piece eps / first / last | Kenichi (TV) eps / first / last | Naruto ch / vol | Sket Dance ch / vol | chapter-level list |
|---|---|---|---|---|---|
| AniList | null / 1999-10-20 / none (RELEASING) | 50 / 2006-10-07 / 2007-09-30 | 700 / 72 | 288 / 32 | no (counts only) |
| Kitsu | 1421 listed; ep 1 1999-10-20; eps 1420–1421 have no date or title | 50 / ep1 2006-10-07 / ep50 2007-09-29 | 700 / 72; chapter list 700 rows | 288 / 32; chapter list 288 rows | yes, numbers only; `volumeNumber` wrong (1) |
| MangaDex | n/a | n/a | lastCh 700 / lastVol 72 | lastCh 288 / lastVol 32 | aggregate covers only hosted chapters (Naruto 12, Sket 1) |
| MangaUpdates | n/a | n/a | latest_chapter 700, "72 Volumes (Complete)" | latest_chapter 288, "32 Volumes (Complete)" | no; releases feed is scanlation releases |
| Wikidata | 1169 / start 1999-10-20 / none; 22 seasons | 50 / 2006-10-08 / 2007-09-29 | — / 72 (P2635) | — / 32 (P2635) | no |
| anime-offline-database | 1168, ONGOING, Fall 1999 | 50, Fall 2006 | n/a (anime only) | n/a | no |
| MADB | 891 episode records / 1999-10-20 / 2019-12-22 | not found under the name tried | 73 books in the Jump Comics series, 2000-03 to 2015-02-09 | vol 30–32 found; vol 31 and 32 carry the same wrong "初出" | volume to magazine issues (初出), no chapter numbers |
| Jikan | timed out twice | timed out | — | — | — |
| Shikimori, AniDB dump, Annict | refused (403 / 403 / 401) | — | — | — | — |

---

## AniList (GraphQL)

- **Name, URL, operator, model:** AniList, `https://graphql.anilist.co`, run by AniList. A free API: the endpoint answered POST queries with no key **[endpoint: https://graphql.anilist.co]**.
- **What it carries:** episodes, chapters, volumes, status, start and end dates, `idMal`, `relations` (relationType + node), `externalLinks` **[endpoint]**. No episode list was fetched in this run, and no per-episode titles or summaries were seen (**unverified**: AniList's `airingSchedule` and `streamingEpisodes` fields were not queried). No chapter list.
- **Test [endpoint]:**
  - One Piece (id 21, MAL 21): `episodes: null`, `status: RELEASING`, start 1999-10-20, no end date.
  - Kenichi TV (id 1559): 50 episodes, 2006-10-07 to 2007-09-30. Also an OVA (11813, 11 eps, 2012-03-15 to 2014-05-16) and a SPECIAL (101928, MAL 24029, 4 eps).
  - Naruto (30011, MAL 11): 700 chapters, 72 volumes, 1999-09-21 to 2014-11-10.
  - Sket Dance (31414, MAL 1414): 288 chapters, 32 volumes, 2007-07-14 to 2013-07-08.
  - Anime to source: the One Piece anime's edge to the ONE PIECE manga came back as `relationType: ADAPTATION`, the same label the manga uses for the anime, so the direction has to be read from the node's `type`.
- **Terms:** the response headers carried `x-ratelimit-limit: 30` and `x-ratelimit-remaining` **[endpoint]**. The terms page and the rate-limit page both refused the fetch (403), so commercial use, attribution and redistribution are **not confirmed**.
- **How it fails:** an ongoing show's episode count is null, so the count has to come from elsewhere. Seasons and cours are separate media ids (Kenichi's OVA and specials are their own entries). Search returns near-name noise: Naruto returned the pilot one-shot and "Renge to Naruto!".
- **Verdict:** best for manga chapter and volume totals and the anime↔manga relation graph, all keyless.

## MyAnimeList official API v2

- **Name, URL, operator, model:** MyAnimeList API, `https://myanimelist.net/apiconfig/references/api/v2`, run by MyAnimeList. Its docs page rendered only its title through the fetcher, so whether a client id is required is **not confirmed** from the page. Not tested: no key was asked for.
- **What it carries:** **not confirmed** (the docs did not render).
- **Test:** not run. The MAL ids came from other sources: AniList `idMal`, the offline database and Wikidata (OP 21, Kenichi 1559, Naruto 11, Sket 1414).
- **Terms [page: https://myanimelist.net/static/apiagreement.html, "Last Modified: August 8, 2019"]:**
  - Commercial use is **on request**. Without prior written authorization you may not "generate, charge or earn any fees, profits, revenues or other funds or amounts through Your Commercial Applications" (§3(a)(xiv)).
  - Data may only come from the API: you must "only obtain MyAnimeList Content directly through the API as intended and authorized by the Company" (§4(i)).
  - Changing the data is barred: no "delete, translate, edit, modify or otherwise alter in any way any MyAnimeList Content" (§3(a)(xii)).
  - Rate limits are not numbered: "we reserve the right to limit or restrict the amount of data usage associated with the API" (§6).
- **How it fails:** not tested.
- **Verdict:** the id everyone keys on, but licence terms that forbid altering the data or earning from it unasked. Use it for ids, not as a store.

## Jikan (unofficial MAL API)

- **Name, URL, operator, model:** Jikan, `https://api.jikan.moe/v4`, an open-source unofficial MAL API. Keyless by design (**unverified**: its docs did not render).
- **What it carries:** **not confirmed**. `https://docs.api.jikan.moe/` and `https://jikan.moe/` both rendered empty, and the README path tried returned 404.
- **Test:** `GET https://api.jikan.moe/v4/anime/1559` returned `HTTP 000` after a 30 s timeout, twice, about 10 minutes apart **[endpoint]**. An earlier batch of eight calls also hung. Nothing was returned. This was a timeout, not a refusal.
- **Terms:** not read.
- **How it fails:** observed today: the service was unavailable.
- **Verdict:** unknown from this run. Worth re-testing for MAL's per-episode `filler` and `recap` flags (**unverified** that it carries them).

## Kitsu

- **Name, URL, operator, model:** Kitsu, `https://kitsu.io/api/edge` (the offline database now lists the site as `kitsu.app`). A free API: it answered every call with no key **[endpoint]**.
- **What it carries [endpoint]:**
  - Anime: `episodeCount`, start and end dates, `subtype`.
  - Episodes: `number`, `relativeNumber`, `seasonNumber`, `canonicalTitle`, `airdate`, `length`, `synopsis`.
  - Manga: `chapterCount` and `volumeCount`.
  - Chapters: `number` and `volumeNumber`.
  - `mappings` to other databases. For One Piece: myanimelist/anime 21, thetvdb 81797, anidb 69, trakt 37696, anilist/anime 21, aozora.
- **Test [endpoint]:**
  - One Piece (12): `episodeCount: null`, status current, start 1999-10-20. The episode list reports `meta.count: 1421`. Ep 1 is "I'm Luffy! The Man Who's Gonna Be King of the Pirates!", 1999-10-20, with a synopsis. Eps 1420 and 1421 have no airdate and no title.
  - Kenichi (1399): 50 episodes, 2006-10-07 to 2007-09-30. Ep 50 aired 2007-09-29, "The Mightiest Disciple, Kenichi!".
  - Naruto (35): 700 chapters, 72 volumes, and a 700-row chapter list.
  - Sket Dance (3033): 288 chapters and 32 volumes, but its start is 2006-08-28 (the one-shot's date) where AniList and Wikidata have 2007-07-14.
  - Chapter-level list: yes, numbers only. Chapters 700 and 699 of Naruto both say `volumeNumber: 1`, and Sket Dance 288 and 287 say the same, so the volume field is a placeholder. No chapter titles came back.
- **Terms:** the docs page `https://kitsu.docs.apiary.io/` refused the fetch (403). Terms are **not confirmed**.
- **How it fails:**
  - Placeholder episodes inflate the count of an ongoing show.
  - `sort=-number` was ignored on episodes: it returned eps 1 and 2.
  - Volume numbers on chapters are wrong.
  - Start dates can be the one-shot's.
- **Verdict:** best keyless source for per-episode titles, air dates and synopses, and a good id bridge. Its chapter volumes must not be used.

## AniDB (HTTP and UDP APIs, dumps)

- **Name, URL, operator, model:** AniDB, `https://anidb.net`. Its APIs need a registered client (**unverified**: the wiki refused).
- **What it carries:** **not confirmed** from its docs. The AniDB ids came through Kitsu and the offline database: One Piece 69 (Kitsu mapping), Kenichi 4596 (offline database).
- **Test:**
  - The public titles dump `http://anidb.net/api/anime-titles.xml.gz` returned `HTTP/1.1 403 Forbidden`, `Cf-Mitigated: challenge` (a Cloudflare challenge) **[endpoint]**.
  - The docs page `https://wiki.anidb.net/HTTP_API_Definition` refused the fetch (403).
- **Terms:** not read (refused).
- **How it fails:** not tested.
- **Verdict:** unreachable to an automated client today. AniDB is known for episode types (specials, recaps) (**unverified**), which needs a sign-in or registration to confirm.

## Annict

- **Name, URL, operator, model:** Annict, `https://api.annict.com`. It needs a token: `GET /v1/works?filter_title=kenichi` returned `401` **[endpoint]**, and getting a token takes an account.
- **What it carries:** **not confirmed**. `https://developers.annict.com/docs` and `https://developers.annict.com/` returned 404, and `https://developers.annict.jp/graphql-api/` rendered empty. A search result pointing to an open-source client says the REST API was announced deprecated in favor of GraphQL. That is a lead only (`https://www.github.com/nukosuke/annict.js`).
- **Test, terms, failures:** none run.
- **Verdict:** Japanese-side episode data behind an account, so out of scope without one.

## Shikimori

- **Name, URL, operator, model:** Shikimori, `https://shikimori.one/api`.
- **Test:**
  - `GET /api/animes/21`, `/animes/1559`, `/mangas/11`, `/mangas/1414` and `/animes/21/external_links` all returned `403 Forbidden` (nginx) **[endpoint]**.
  - The docs page `https://shikimori.one/api/doc` refused the fetch (403).
- **What it carries, terms, failures:** not confirmed.
- **Verdict:** refused this client today.

## Simkl

- **Name, URL, operator, model:** Simkl, `https://simkl.docs.apiary.io/`. The docs page refused the fetch (403). Not tested: a client id is required (**unverified**).
- **What it carries:** Simkl ids appear in the offline database (One Piece 38636, Kenichi 36245) **[endpoint: offline db]**. Nothing else confirmed.
- **Terms:** not read.
- **Verdict:** unknown.

## Trakt

- **Name, URL, operator, model:** Trakt, `https://trakt.docs.apiary.io/`. The docs page refused the fetch (403). Not tested.
- **What it carries:** the Trakt id for One Piece is 37696 (Kitsu mapping) **[endpoint]**. Nothing else confirmed.
- **Terms:** not read.
- **Verdict:** unknown. It is a TV-show model, so it shares TheTVDB's season splitting (**unverified**).

## TheTVDB

- **Name, URL, operator, model:** TheTVDB, `https://thetvdb.com/api-information`. Licensed: "Our API is available for both commercial projects and to individual developers". There is a sign-up page, no prices are shown, and "significant discounts" are offered for open-source projects **[page]**.
- **What it carries:** not confirmed. The One Piece series id is 81797 (Kitsu mapping) **[endpoint]**. The page does not mention absolute versus aired order **[page]**.
- **Terms [page]:** "attribution with a direct link to TheTVDB.com must be displayed". Commercial use: **yes, under a paid or negotiated licence**.
- **How it fails:** not tested.
- **Verdict:** the season and episode map that media servers use. It needs a licence before use.

## TMDB

- **Name, URL, operator, model:** TMDB, `https://www.themoviedb.org/api-terms-of-use`. Free with a key, non-commercial only. Not tested.
- **What it carries:** not confirmed.
- **Terms [page]:**
  - Commercial use is **no without a separate written agreement**: "The license in Paragraph 1.A above does not permit any commercial use of TMDB, the TMDB APIs, or TMDB Content."
  - "You must use the TMDB logo to identify Your use".
  - Caching beyond six months is barred: "Cache, for longer than 6 months, any information".
  - Providing "archived or cached data sets containing TMDB Content to another person or entity" is treated as commercial.
- **Verdict:** wrong licence for a stored catalog.

## MangaUpdates (API v1)

- **Name, URL, operator, model:** MangaUpdates, `https://api.mangaupdates.com/v1`, "MangaUpdates API (1.0.0)" **[page: https://api.mangaupdates.com/]**. A free API: search and series answered with no key **[endpoint]**.
- **What it carries [endpoint]:**
  - `latest_chapter`; `status` as text (volume count, edition counts).
  - `anime`, a free-text start and end of the adaptation in the manga.
  - `related_series`, `publications`, `publishers`, `licensed`, `completed`, `last_updated`.
  - `/v1/releases/search` returns scanlation releases (group, volume, chapter, date). It is not a chapter list of the work.
- **Test [endpoint]:**
  - Naruto (17360452316): `latest_chapter: 700`, status "72 Volumes (Complete) / 24 Combini-ban Volumes (Complete)". `anime`: start "Vol 1, Chap 1 (Naruto) / Vol 28, Chap 245 (Shippuden) Chap 239-244 adapted in EP 119-120", end "Vol 27, Chap 238 (Naruto) / Vol 72, Chap 699 (Shippuden) Chap 700 adapted in Boruto EP 24".
  - Sket Dance (41980627248): `latest_chapter: 288`, "32 Volumes (Complete) / 16 Bunko Volumes (Complete)". `anime` end: "Vol 23, Chap 200 Skips Chap 68, 106,139, 151, 158-162, 164-166, 168, 170-173, 181, 183-195, 197".
  - One Piece was found (55099564912). Its details were not fetched.
- **Terms [page: https://api.mangaupdates.com/]:**
  - Rate limits: "Search (series, releases, forum) allows about 2 requests per second per client", "about 5 per second per address".
  - The User-Agent must name your app and how to reach you.
  - Attribution: "Credit MangaUpdates" with a link back.
  - Commercial use: "Commercial use is discouraged but not prohibited."
  - AI training is prohibited.
  - "We may limit or block any client without notice".
  - Commercial reuse: **yes, discouraged**.
  - Note: this survey's generic User-Agent carries no contact, against their stated policy.
- **How it fails:** the `anime` field is free text, user-edited and unstructured, and the volume count lives inside a text `status`.
- **Verdict:** the only structured source of anime-to-chapter coverage found, as hints to verify, and a reliable chapter and volume total.

## MangaDex (metadata)

- **Name, URL, operator, model:** MangaDex, `https://api.mangadex.org`. A free API: it answered with no key **[endpoint]**.
- **What it carries [endpoint]:**
  - `lastVolume`, `lastChapter`, `status`, `year`.
  - `links` to other databases. For Naruto: al 30011, mu 7z3yqqk, mal 11, bw. For Sket Dance: al 31414, ap sket-dance, kt 3033, mu jaa6jao, mal 1414, and a Shonen Jump+ raw link.
  - `/manga/{id}/aggregate` maps volumes to the chapters it hosts.
- **Test [endpoint]:**
  - Naruto: lastCh 700, lastVol 72. The aggregate holds only 12 chapters (11 under volume "none" and chapter 1 under volume 1).
  - Sket Dance: lastCh 288, lastVol 32. The aggregate holds chapter 212 under volume 24 only, and the English chapter feed total is 0.
- **Terms [page: https://api.mangadex.org/docs/]:**
  - "You **CANNOT** run ads or paid services on your website and/or apps".
  - "The point is that you must not be profiting from our API".
  - "You **MUST** credit MangaDex."
  - No rate limit was found on that page.
  - Commercial reuse: **no**.
- **How it fails:** the aggregate only reflects what was uploaded, so licensed works have gaps. Here a single row (Sket Dance ch 212 in vol 24) is a true boundary point but not a map.
- **Verdict:** a good cross-id bridge (al, mu, mal, kt, ap) and last-chapter and last-volume figures. Its non-commercial licence rules out storing its data.

## Anime-Planet

- **Name, URL, operator, model:** Anime-Planet, `https://www.anime-planet.com`. The terms page `https://www.anime-planet.com/termsofuse` refused the fetch (403). No public API was found (**unverified**).
- **What it carries:** slugs appear in the offline database (`one-piece`, `historys-strongest-disciple-kenichi`) and in MangaDex `links.ap` **[endpoint]**.
- **Verdict:** a slug for cross-linking only.

## LiveChart

- **Name, URL, operator, model:** LiveChart, `https://www.livechart.me`.
  - `https://www.livechart.me/terms` returned 404, a wrong path guessed by me.
  - The home page returned 302, which was not followed.
  - `https://www.livechart.me/api/v1/anime/321` returned `404 {"error":"non-existent endpoint"}` **[endpoint]**.
- **What it carries:** ids in the offline database (One Piece 321, Kenichi 3889) **[endpoint]**.
- **Terms:** not read.
- **Verdict:** no public API found. An id only.

## anime-offline-database (manami-project), and other open cross-id sets

- **Name, URL, operator, model:** `https://github.com/manami-project/anime-offline-database`, run by the manami project. Open data: "Open Data Commons Open Database License (ODbL) v1.0 + Database Contents License (DbCL) v1.0" **[endpoint: the file's header line]**.
- **What it carries [page: README]:**
  - title, type, `episodes` ("Number of episodes, movies or parts").
  - status, `animeSeason`.
  - `sources`: URLs on MAL, AniList, AniDB, Kitsu, Anime-Planet, aniSearch, LiveChart, Simkl, animecountdown and ANN.
  - `relatedAnime`.
  - 41,537 entries.
  - Anime only: no manga and no episode list.
- **Test [endpoint: releases/latest, tag 2026-27]:**
  - One Piece: 1168 episodes, ONGOING. Sources anidb 69, anilist 21, livechart 321, mal 21, simkl 38636, kitsu.app 12.
  - Kenichi: 50 episodes, FINISHED. Sources anidb 4596, ann 6864, livechart 3889, simkl 36245.
- **Terms:** ODbL. Commercial reuse is **yes**, with attribution and share-alike on a derived database (licence text not opened: **unverified** beyond the name).
- **How it fails:** the newest release is `2026-27`, published 2026-07-04 (`lastUpdate: 2026-07-04`), about 23 weeks before today **[endpoint: https://api.github.com/repos/manami-project/anime-offline-database/releases/latest]**. The README says releases are weekly. Episode counts for ongoing shows lag accordingly.
- **Notify.moe:** not checked (budget).
- **Verdict:** the best open-licensed anime cross-id table. It is stale since July 2026.

## Wikidata

- **Name, URL, operator, model:** Wikidata, `https://www.wikidata.org` (API and SPARQL), run by the Wikimedia Foundation. Open data: structured data is "released into the public domain under Creative Commons Zero" **[page: https://www.wikidata.org/wiki/Wikidata:Licensing]**.
- **What it carries [endpoint: wbgetentities]:**
  - episodes (P1113), seasons (P2437), start and end (P580, P582).
  - number of parts / volumes (P2635), based on (P144) and derivative work (P4969).
  - AniDB (P5646), AniList (P8729 and P8731), MAL (P4086 and P4087), Kitsu (P11495).
  - No chapter count was seen.
- **Test [endpoint]:**
  - One Piece Q710324: P1113 1169, 22 seasons, start 1999-10-20.
  - Kenichi Q133230005: 50 episodes, 2006-10-08 to 2007-09-29, based on Q698229.
  - Naruto Q26971382: 72 parts, 1999-09-21 to 2014-11-10.
  - Sket Dance Q1149942: 32 parts, published 2007-07-14.
  - A SPARQL join on `query.wikidata.org` timed out at 60 s. A simpler one returned nothing.
- **Terms:** CC0. Commercial reuse: **yes**.
- **How it fails:** dates differ from other sources by a day (Kenichi start 2006-10-08 against AniList's and Kitsu's 2006-10-07), and counts are hand-updated.
- **Verdict:** the best public-domain id hub linking anime items to their manga.

## Media Arts Database of Japan (MADB, メディア芸術データベース)

- **Name, URL, operator, model:** `https://mediaarts-db.artmuseums.go.jp/`. Run by the National Center for Art Research (NCAR) since fiscal 2023, according to a search summary of `https://current.ndl.go.jp/car/209711` (**unverified**: not opened). An open SPARQL endpoint `https://mediaarts-db.artmuseums.go.jp/sparql` answered with no key **[endpoint]**.
- **What it carries [endpoint]:**
  - A `MangaBook` (one tankōbon) has `volumeNumber`, `position`, `datePublished`, ISBN, `isPartOf` its series, and a `description` "初出" line naming the source magazine issues. Naruto vol 59: "初出:「週刊少年ジャンプ」2011年42号～2011年49号、51号、2012年1号", published 2012-02-08.
  - `AnimationTVProgram` (one episode) has `episodeNumber`, a Japanese episode title and `datePublished`. NARUTO ep 22 is "気合い120!ナウでロックな挑戦状!", 2003-03-06.
  - `MangaMagazinePublication` (serialization history, "マンガ雑誌掲載履歴"). SKET DANCE C87854 is dated 2006-09-11.
- **Test [endpoint]:**
  - The Naruto Jump Comics series C295029 has 73 books, 2000-03 to 2015-02-09 (73 against 72 volumes is unexplained).
  - Sket Dance vol 30's 初出 is 2013年3号～13号, while vols 31 and 32 both say "2007033～040", a copied, wrong value.
  - Episode records: NARUTO C10296 has 221 records, 2002-10-03 to 2007-02-08. ONE PIECE C9855 has 891 records, 1999-10-20 to 2019-12-22. Kenichi was not matched under "史上最強の弟子ケンイチ".
- **Terms [page: https://github.com/mediaarts-db/dataset README, lines 16–22]:**
  - "メディア芸術データベースデータセットは、自由な二次利用が可能です" (the dataset may be freely reused).
  - Requests that are explicitly "法的な契約ではありません" (not a legal contract): note any editing, keep the free-reuse notice, cite the dataset and version.
  - Commercial reuse: **yes**.
  - The repo was last pushed 2026-11-20 **[endpoint: GitHub API]**.
- **How it fails:** episode records lag years (One Piece stops at 2019), there are copy errors in 初出, and the volume-to-issue mapping is in issue numbers that need a separate issue→chapter step.
- **Verdict:** the only open source of volume boundaries (as magazine issues) and Japanese per-episode titles and dates. It is freely reusable, but its data is patchy.

---

## Not confirmed

- AniList terms and documented rate limits: both docs pages refused (403). Only the header `x-ratelimit-limit: 30` was seen.
- MAL API v2 fields and whether a client id is needed: the docs rendered empty.
- Jikan: all of it (the endpoint timed out, the docs were empty).
- Kitsu terms: the docs refused.
- AniDB: everything (the dump and the wiki refused).
- Annict: everything (401; docs 404 or empty).
- Shikimori: everything (403).
- Simkl and Trakt: everything (docs refused).
- TheTVDB and TMDB data content: not tested (need a key).
- Anime-Planet terms: refused.
- LiveChart terms: wrong path, and the redirect was not followed.
- Notify.moe: not checked.
- The ODbL licence text itself, and MADB's own site terms page (it is a JavaScript app; only the dataset README was read).
- AniList per-episode fields (`airingSchedule`, `streamingEpisodes`): not queried.
- Why MADB has 73 Naruto books, and the cause of the one-day air-date differences (likely late-night broadcast dates, **unverified**).

## Refusals (S55: page before → page that refused)

1. `https://graphql.anilist.co` (endpoint answered) → `https://docs.anilist.co/guide/terms-of-use` and `https://docs.anilist.co/guide/rate-limiting`: 403.
2. `https://kitsu.io/api/edge/anime/12/mappings` (answered) → `https://kitsu.docs.apiary.io/`: 403.
3. `https://api.github.com/repos/manami-project/anime-offline-database/releases/latest` (answered) → `http://anidb.net/api/anime-titles.xml.gz`: 403 Cloudflare challenge; then `https://wiki.anidb.net/HTTP_API_Definition`: 403.
4. `https://kitsu.io/api/edge/...` (answered) → `https://shikimori.one/api/animes/21` (and four siblings): 403; then `https://shikimori.one/api/doc`: 403.
5. `https://developers.annict.jp/graphql-api/` (empty) → `https://api.annict.com/v1/works?filter_title=kenichi`: 401 (token required).
6. `https://thetvdb.com/api-information` (read) → `https://trakt.docs.apiary.io/` and `https://simkl.docs.apiary.io/`: 403.
7. `https://www.wikidata.org/wiki/Wikidata:Licensing` (read) → `https://www.anime-planet.com/termsofuse`: 403.
8. `https://api.jikan.moe/v4/anime/1559`: no response (timeout, not a refusal).

Getting in would take one of these: Sean reading the refused docs pages in his own browser, or a registered client or key (AniDB, Annict, MAL, Simkl, Trakt, TheTVDB, TMDB). None was asked for.

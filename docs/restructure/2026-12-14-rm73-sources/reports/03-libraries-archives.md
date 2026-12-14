# RM73 sources, report 03: libraries, archives and public bibliographic databases

Gathered 2026-12-14 · sean-m1 · one worker, 45 tool calls. Raw query outputs are in the session scratchpad (`/private/tmp/claude-501/s/529431028730/scratchpad/`) and are not kept in the repo.

## Answer first

One source in this group gives per-chapter facts: Japan's Media Arts Database (MADB). It is open and free, and it has a SPARQL endpoint and bulk dumps. For each magazine issue it records a table of contents, and each manga entry in it carries the chapter's title, its page range, the issue it ran in and the issue's cover date. Each entry also links to the manga work it belongs to. The coverage is close to a full run for six of the seven test titles, for example 558 InuYasha entries and 582 Kenichi entries. It has two limits. Most entries carry no chapter number, and the contents records stop in mid-2017.

Shogakukan's own book pages print each volume's chapter list ("▼第６話／折れた足で！▼第７話／一つ屋根の下…"). That is the cleanest per-volume chapter-to-volume source I found.

Everything else is per volume at best:
- Open Library: ISBNs and page counts, and a table of contents only rarely.
- Wikidata: One Piece volume items only, plus one chapter item.
- Internet Archive: a handful of lendable volumes.
- OverDrive/Libby and Hoopla: English volumes for loan, no chapter data.
- WorldCat: an API only for subscribing libraries.

Shueisha, Kodansha, honto and Amazon Japan refused my fetches, and the NDL Search API refused with a 429.

---

## 1. Media Arts Database (メディア芸術データベース, MADB) and MADB Lab

- **Name, URL, who runs it, regions and languages.** Records live at https://mediaarts-db.artmuseums.go.jp/. The data service is MADB Lab, https://mediag.bunka.go.jp/madb_lab/, run by the Agency for Cultural Affairs (文化庁). The terms page asks for the credit 「出典：文化庁「MADB Lab」」 (read on the page, https://mediag.bunka.go.jp/madb_lab/user_terms). The data is in Japanese, and readings are tagged `ja-hrkt` (command output below).
- **What it holds for manga.**
  - The dataset classes are マンガ単行本 (cm101), マンガ雑誌各号 (cm102), マンガ単行本シリーズ (cm104), マンガ雑誌 (cm105), マンガ雑誌掲載履歴 (cm106) and マンガ作品 (cm107). Read on the page, https://github.com/mediaarts-db/dataset.
  - Lookups below were run through the SPARQL endpoint `https://mediag.bunka.go.jp/sparql`, POST, JSON results.
  - Per-chapter magazine entries were counted by `schema:genre "マンガ作品"` and `relatedCollectionOfManga`, with the first and last cover dates of the issues they sit in:

    | title | MADB work | entries | first issue | last issue | magazine |
    |---|---|---|---|---|---|
    | NARUTO-ナルト- | C87802 | 722 | 1999-10-04 | 2016-05-09 | 週刊少年ジャンプ |
    | ONE PIECE | C87818 | 893 | 1997-08-04 | 2017-07-31 | 週刊少年ジャンプ |
    | BLEACH | C87612 | 715 | 2001-08-20 | 2016-09-05 | 週刊少年ジャンプ |
    | 史上最強の弟子ケンイチ | C92996 | 582 | 2002-05-01 | 2014-09-17 | 週刊少年サンデー |
    | SKET DANCE | C87854 | 297 | 2006-09-11 | 2013-07-22 | 週刊少年ジャンプ |
    | SPACE ADVENTURE コブラ (by creator 寺沢武一) | — | 149 | 1978-11-06 | 1984-11-12 | (Jump) |
    | 犬夜叉 | C92178 | 558 | 1996-11-27 | 2013-02-06 | 週刊少年サンデー |

    Under the bare name 「コブラ」 there are only 2 entries, from 1982. Under 「SPACE HARD ROMAN コブラ」 there are 4, from 1981. The entry counts include side stories. For example, Naruto's last entries are 「外伝～七代目火影と緋色の花つ月～ 700+10:その眼に写るもの」 (2015-07-20) and 「外伝～満ちた月が照らす道～」 (2016-05-09). All of this is command output.
  - The magazine issues of 週刊少年ジャンプ (C119459) that have contents records run from **1969-11-03 to 2017-07-31**, 2,343 issues. Across all magazines, issues with contents per year are 2014: 226, 2015: 259, 2016: 261, 2017: 134, and **nothing after 2017** (command output). One Piece's last entry is 「第872話 とろふわ」 (2017-07-31).
  - The volume records are One Piece's series C268196, which shows `numberOfItems` 92 and has 110 records `isPartOf` it, published by Shueisha and sourced from NDL (command output).
  - Wikidata links MADB through property P7886, "Media Arts Database ID", with the formatter `https://mediaarts-db.artmuseums.go.jp/id/$1`. Its One Piece item holds C268196 (Wikidata SPARQL output).
- **What facts it gives.**
  - **Per chapter**, from an issue's `schema:hasPart`. Example: 週刊少年ジャンプ 1999年43号 (M543335, cover date 1999-10-04, 456p, 220円, issueNumberDisplayed 43, totalVolumeNumber 1562, editor 鳥嶋和彦). Its part S1060804 is `name` 「NARUTO-ナルト-」, `alternativeHeadline` 「うずまきナルト!!」, pages 9–67, note 「4色カラー」. Its part S1060808 is 「ONE PIECE」, 「記録指針」, pages 71–89 (command output). The contents query is the documented one: "Query 2 retrieves a magazine issue's table of contents (いわゆる目次) through `schema:hasPart`", using `pageStart`, `pageEnd` and `alternativeHeadline` (read on the page, https://mediag.bunka.go.jp/madb_lab/lod/howto).
  - Chapter **number**: there is no separate field. Some headlines embed it (「第872話 とろふわ」, 「700+10:…」), and the 1999 entries do not (command output).
  - **Per volume**: ISBN, page count, volume title, date and NDL JP number. Example: ONE PIECE 巻87, ISBN 9784088812250, 207p, 2017-11, alternateName 「甘くない」, jpno 22973162, providerName 国立国会図書館 (command output). Volume records carry **no chapter list**.
  - The issue records name their holding institutions: NDL, 京都国際マンガミュージアム, 大阪府立中央図書館国際児童文学館, and 明治大学米沢嘉博記念図書館 (command output).
- **Access.**
  - Free, with no login.
  - MADB Lab "provides datasets, a SPARQL endpoint, and data-use examples" (read on the page, https://current.ndl.go.jp/car/45020, dated 2021-10-19).
  - Dumps come as JSON-LD and Turtle zips, version ver1.2 of 2024-01-31, and newer files go on the GitHub Releases page. The repository says "自由な二次利用が可能です。" (read on the page, https://github.com/mediaarts-db/dataset).
  - Terms: "本利用規約は，政府標準利用規約（第2.0 版）に準拠しています。", CC BY 4.0 compatible, and "商用利用も可能です。" Credit is required, and an edit must be stated (read on the page, https://mediag.bunka.go.jp/madb_lab/user_terms).
  - Limits: a query estimated to run past 60 seconds gets an error, and "同じIPアドレスから短時間で連続的な呼び出しを検知した場合、そのIPアドレスからの接続を一時的に遮断する場合があります。" (read on the page, https://mediag.bunka.go.jp/madb_lab/lod/howto).
  - The record web pages (`/id/C268196`) are a JavaScript shell that returns only 「メディア芸術データベース」 to a plain fetch (command output). The endpoint is the way in.
- **How it fails.**
  - The contents records stop in 2017, so later chapters are absent, for example One Piece after 872.
  - Chapter numbers are mostly missing, so they have to be derived by order within the work.
  - Side stories and one-shots are mixed in under the same work.
  - Title variants split a series. Cobra appears under three names, and 「SPACE ADVENTURE コブラ」 needs the creator filter.
  - The data is labeled 「メディア芸術データベースベータ版データセット」.
  - Dates are cover dates (`datePublished`, with `dayDisplayed` and `monthDisplayed`), and those are not on-sale dates.
- **Verdict:** this is the strongest per-chapter source in this survey (chapter title, issue, cover date and pages, open and dumpable), but it ends in mid-2017 and gives no chapter numbers before roughly the 2010s.

## 2. National Diet Library (NDL Search and NDL Digital Collections)

- **Name, URL, who runs it, regions and languages.** NDL Search is at https://ndlsearch.ndl.go.jp/ and NDL Digital Collections at https://dl.ndl.go.jp/. Both are run by Japan's National Diet Library, in Japanese with some English.
- **What it holds for manga.** I could not look anything up: the API refused (see Access). Indirectly, MADB's volume records list `providerName 国立国会図書館` and carry NDL JP numbers (One Piece vol. 87, jpno 22973162), so NDL is the source of MADB's volume data (command output).
- **What facts it gives.** I could not confirm what it gives for manga (see "Not confirmed").
- **Access.**
  - The APIs are SRU, OpenSearch and OpenURL for search, and OAI-PMH for harvest.
  - Non-commercial use that earns no revenue generally needs no application. Commercial use needs one. Users who access it continuously are asked to submit their details through the form.
  - "同時リクエスト数には制限を設けています。" Sustained heavy traffic may be blocked, and no numeric limit is given. A credit naming NDL Search API is required.
  - All of the above was read on the page, https://ndlsearch.ndl.go.jp/help/api.
  - The Digital Collections individual service is for "本登録" registered users **living in Japan**, and it is "not available to 簡易登録利用者 … or to people living outside Japan". It covers materials that are "絶版等の理由で入手が困難なもの". Read on the page, https://www.ndl.go.jp/use/digital_transmission_individuals. That page neither excludes nor names manga.
- **How it fails.** My first and only API call was refused (see "Refused"). Digital viewing is limited to people living in Japan.
- **Verdict:** NDL is the national record behind MADB's volume data, but this run could not confirm anything directly. Reach the data through MADB, or retry the API at a quiet hour with the contact form filed if the use is continuous.

## 3. Wikidata

- **Name, URL, who runs it, regions and languages.** https://www.wikidata.org/, run by the Wikimedia Foundation and its community. It is multilingual.
- **What it holds for manga.** These are the results of a SPARQL lookup by Japanese label on instances of a subclass of Q8274 (manga), counting items whose P179 or P361 points at the work:
  - One Piece (Q28667972): 113 "literary work" items, which are volumes, all with a publication date (P577) and **0 with an ISBN**. Example: "One Piece, Volume 94: A Soldier's Dream". It also has 2 story arcs and **1 "manga chapter" item, "Romance Dawn"**.
  - Naruto (Q26971382): 19 story arcs. Bleach (Q12685666): 5 story arcs. InuYasha (Q182056): 1 volume, "Inuyasha, Vol. 1".
  - Kenichi (Q698229), Sket Dance (Q1149942) and Cobra (Q1300619): 0 parts.
  - Only One Piece carries P7886 (MADB ID C268196).
  - Other cross-walk properties exist: P4087 MyAnimeList manga ID, P11149 MangaUpdates manga ID, and P6369 Media Arts Database manga ID (former scheme).
  - All of this is command output from https://query.wikidata.org/sparql.
- **What facts it gives.** Volumes and dates for One Piece only. No chapter lists. Its value is as an identity cross-walk (MADB, MAL, MangaUpdates IDs).
- **Access.** Free, with a SPARQL endpoint and dumps. I did not read the terms or rate-limit pages this run (see "Not confirmed").
- **How it fails.** It is very uneven: only One Piece has volume items, and chapter coverage is effectively zero. Its volume items look like the English (VIZ) editions, judging by their titles.
- **Verdict:** use it for linking IDs across sources, not as a source of chapter facts.

## 4. Open Library

- **Name, URL, who runs it, regions and languages.** https://openlibrary.org/, run by the Internet Archive. It is multilingual, and Japanese records exist.
- **What it holds for manga.** These are search API hit counts (command output, https://openlibrary.org/search.json):
  - naruto 1,592. The top work is "Naruto 01" by 岸本斉史, with 27 editions.
  - one piece 6,667. The top work is "ONE PIECE 1".
  - bleach 1,642.
  - 史上最強の弟子ケンイチ: **2**, only vols. 52 and 53, with publisher strings mangled as "ToÌ\"kyoÌ\" : ShoÌ\"gakukan".
  - sket dance 9, mostly the French KAZE editions.
  - inuyasha 301. The works carry 犬夜叉 titles.
  - space adventure cobra 32, mostly the 2004 English digital editions.
- **What facts it gives.** Per volume. Edition OL45155219M ("BLEACH Vol. 57") has ISBN-13 9784088705163, 192 pages and language jpn, and `table_of_contents` is None. Of Naruto vol. 1's 27 editions, **1** has a table of contents, and it is in German ("Naruto Uzumaki!", "Konoha-Maru!", "Sasuke Uchia!", "Kakashi Hatake!", "Höchste Vorsicht!"…) (command output). Magazine-issue data: none.
- **Access.** Free. The documented limit is "1 request per second" for unidentified requests and "3 requests per second" for identified ones. The User-Agent example is `MyLibraryApp (contact@example.org)`. "Please **do not** use our APIs to bulk download metadata." Monthly dumps are at https://openlibrary.org/developers/dumps. All read on the page, https://openlibrary.org/developers/api. I did not read the data license (see "Not confirmed").
- **How it fails.** Coverage is thin and uneven for less-translated series (Kenichi has 2 volumes). Romanization and encoding damage shows in publisher fields. Tables of contents are rare, and when present they are in whatever language the edition is.
- **Verdict:** a cross-check for ISBNs and page counts only.

## 5. Internet Archive (lending library and uploads)

- **Name, URL, who runs it, regions and languages.** https://archive.org/, run by the Internet Archive (a US non-profit). It is multilingual.
- **What it holds for manga.** These are `collection:inlibrary` (lendable) hit counts by title, from the advancedsearch API (command output):
  - naruto 10, "one piece" 29, bleach 10, kenichi 3, "sket dance" 2, inuyasha 2.
  - cobra 180, which is surely mostly unrelated books. I did not check it.
  - Examples: `bleachvol570000tait` ("BLEACH Vol. 57", the Japanese Shueisha ISBN 9784088705163, 202 page images) and `sketdancet01sket0000kent` (the French Sket Dance T01).
  - General uploads also turn up fan fiction and user-uploaded scans (e.g. `manga_Space_Adventure_Cobra`, `kenichi-t-01-matsuena-digital-1088-manga-fr-fixed`). Their rights status looks doubtful, and they are not a source to lean on.
- **What facts it gives.** Per volume: ISBN, image count, date and an Open Library edition link. The item metadata has no contents field (command output, https://archive.org/metadata/bleachvol570000tait).
- **Access.** Search and metadata are free. Borrowing needs an account: "Sign up for an archive.org account." Loans are "generally available for renewable 1-hour loans", some 14-day, with "10 books at a time" (read on the page, https://help.archive.org/help/borrowing-from-the-lending-library/). The page does not state any region limits.
- **How it fails.** Lendable coverage is a few volumes per series. Language metadata is wrong (`bleachvol570000tait` is labeled language eng on IA but jpn in Open Library). The uploads are mixed with material of unclear rights.
- **Verdict:** not a catalog source. At most it lets someone read a physical volume's contents by hand.

## 6. OverDrive / Libby

- **Name, URL, who runs it, regions and languages.** https://www.overdrive.com/ and the Libby app, run by OverDrive, Inc. The catalog is multi-region and multilingual.
- **What it holds for manga.**
  - "naruto": **339 results**. The facets include "VIZ Media 112", "eBook 322" and "English 174". Entries include "Naruto, Volume 1" (2018) and "Naruto 9 … Daruma Serveis Lingüistics (translator)" (2024, Spanish). Read on the page, https://www.overdrive.com/search?q=naruto.
  - "sket+dance": the page said "You searched for sket+dance, but did not find any matches" (https://www.overdrive.com/search?q=sket+dance). The plus sign may have been searched literally, so this is not confirmed.
  - I did not look up the other titles.
- **What facts it gives.** Per volume (title, volume number, creator, year). There are no chapter lists on the search page.
- **Access.**
  - Borrowing needs a card from a library that subscribes. I did not read OverDrive's own card page.
  - API: "Request API credentials to use OverDrive APIs." The Discovery APIs listed are "Library Account, Search, Metadata, Library Availability, Magazine Issues, and Digital Inventory". The terms and limits are not shown on the page. Read on the page, https://developer.overdrive.com/. Approval appears to be required.
- **How it fails.** It holds licensed English and other translated volumes only, with no Japanese chapter data and no chapter mapping.
- **Verdict:** gives no chapter facts. It could only tell users where a translated volume can be borrowed.

## 7. Hoopla

- **Name, URL, who runs it, regions and languages.** https://www.hoopladigital.com/, run by Hoopla Digital (Midwest Tape). US and Canadian libraries, judging by the library pages found; I did not read Hoopla's own region page.
- **What it holds for manga.** I could not look anything up. The search page https://www.hoopladigital.com/search?q=naruto returned a shell with only the header, the search box and the tagline "Books, videos, and music - all free from your public library!", because the results load with JavaScript (read on the page). Seattle Public Library describes the service as offering "Digital Comics, Graphic Novels and Manga" (read on the page, https://www.spl.org/books-and-media/books-and-ebooks/hoopla-digital-comics).
- **What facts it gives.** Not confirmed. Presumably per volume only.
- **Access.** A library card from a participating library. At SPL: "Read up to 15 titles per month for free with your Library card, with no wait", and "Comics expire automatically after 3 weeks (21 days)" (read on the page, same SPL URL). The limits vary by library. Halifax cut its limit to 3 as of 2025-09-17 (from reporting, search summary of https://www.halifaxpubliclibraries.ca/news/change-to-hoopla-borrowing-limit/, not opened). I found no public API documentation.
- **How it fails.** It cannot be searched without JavaScript, has no documented API, and has a library-by-library card requirement.
- **Verdict:** gives no catalog facts. Use it, if at all, as a "read it at your library" link.

## 8. WorldCat

- **Name, URL, who runs it, regions and languages.** https://search.worldcat.org/, run by OCLC. Global and multilingual.
- **What it holds for manga.** I could not look anything up. The search for 史上最強の弟子ケンイチ (https://search.worldcat.org/search?q=史上最強の弟子ケンイチ) returned a page with only the "Search Results" heading and no entries, because the results load with JavaScript (read on the page).
- **What facts it gives.** Not confirmed (per-volume bibliographic records, presumably).
- **Access.** The Search API is for "Libraries that maintain a OCLC Cataloging and Metadata subscription (full cataloging) and a FirstSearch/WorldCat Discovery subscription. Both are required." It is noted that "Commercial partnerships are also available". Read on the page, https://www.oclc.org/developer/api/oclc-apis/worldcat-search-api.en.html. That page states no rate limits.
- **How it fails.** There is no API for a non-library project, and the public page needs JavaScript.
- **Verdict:** out of reach for this catalog, and it would add only per-volume records.

## 9. Publisher and bookstore volume pages

- **Shogakukan** (https://www.shogakukan.co.jp/, which publishes Kenichi and InuYasha).
  - The Kenichi vol. 1 page (https://www.shogakukan.co.jp/books/09126571) carries `meta_description` 「▼第１話／殺し屋気取りの女子高生▼第２話／まずい事になった！▼第３話／まずは 防御！▼第４話／隠された意味▼第５話／防御から攻撃へ！▼第６話／ある場所へ行 …」. The same page's embedded data carries ISBN 4091265715 / 978-4-09-126571-5 (command output on the page source).
  - The embedded data for a related book, 「戦え！梁山泊史上最強の弟子 2」, has a body 「▼第６話／折れた足で！▼第７話／一つ屋根の下▼第８話／悪友！▼第９話／ガキ大将!!▼第10話／で～と▼第11話／スネイク」 (command output).
  - **So this is per volume, with chapter numbers and titles.** A WebFetch summary of the same page wrongly said that no chapter list was printed, because the text sits in page data and not the visible HTML. Read the page source.
  - Not checked: whether every Kenichi and InuYasha volume has such a list, and the page count and release date fields.
- **Shueisha** (publishes Naruto, One Piece, Bleach, Sket Dance and Cobra): the fetch was refused, HTTP 403, at https://books.shueisha.co.jp/items/contents.html?isbn=978-4-08-872840-7 (command output).
- **Kodansha** (none of the seven test titles): the fetch was refused, HTTP 403, at https://www.kodansha.co.jp/titles/1000004974.
  - A search summary claimed that Kodansha's title page lists 「第1話 二千年後の君へ」 as collected in volume 1, and episodes 122 and 123 in volumes 30 and 31 (from reporting, search result summary 2026-12-14, unverified, not read).
- **honto**: the fetch was refused, HTTP 403 "Access Denied", at https://honto.jp/netstore/search.html?k=4088728408 (command output).
- **Amazon Japan**: a bot interstitial, 「下のボタンをクリックしてショッピングを続けてください」, at https://www.amazon.co.jp/dp/4088728408 (command output). I did not go past it.
- **Verdict:** publisher pages are the right home for volume-to-chapter lists. Shogakukan's are open and structured. Shueisha's and Kodansha's refused this fetch and would need Sean's browser.

---

## Refused (S55: the page before, then the page that refused)

1. NDL Search API. The page before was https://ndlsearch.ndl.go.jp/help/api, read afterwards; the call was a first direct call. The refusal was HTTP 429 at `https://ndlsearch.ndl.go.jp/api/opensearch?title=史上最強の弟子ケンイチ&cnt=2`, with the body 「Too Many Requests/同時アクセス数の上限に達したため、リクエストの制限を行っています。」. It was not retried.
2. Shueisha. The page before was the MADB volume record giving the Naruto vol. 1 ISBN (https://mediaarts-db.artmuseums.go.jp/id/... via SPARQL). The refusal was HTTP 403 at https://books.shueisha.co.jp/items/contents.html?isbn=978-4-08-872840-7.
3. Kodansha. The page before was a web search result list (site:kodansha.co.jp). The refusal was HTTP 403 at https://www.kodansha.co.jp/titles/1000004974.
4. honto. The page before was https://www.shogakukan.co.jp/books/09126571. The refusal was HTTP 403 "Access Denied" at https://honto.jp/netstore/search.html?k=4088728408.
5. Amazon Japan. The page before was https://honto.jp/netstore/search.html?k=4088728408. The interstitial 「下のボタンをクリックしてショッピングを続けてください」 appeared at https://www.amazon.co.jp/dp/4088728408.
6. Not refusals, but JavaScript shells with no data: MADB record pages (https://mediaarts-db.artmuseums.go.jp/id/C268196), Hoopla search (https://www.hoopladigital.com/search?q=naruto) and WorldCat search (https://search.worldcat.org/search?q=…). I did not call any of their undocumented backends.

## Not confirmed

- NDL Search's actual manga holdings, and whether its records carry 目次 (contents) for manga volumes. The API refused.
- Whether NDL Digital Collections holds manga magazines, and whether they are in its transmission scope.
- What Hoopla holds for any of the seven titles, and its regions.
- OverDrive results for Kenichi, Cobra, InuYasha, One Piece and Bleach, and whether the "sket+dance" zero is real. OverDrive API terms and rate limits.
- Wikidata's query-service rate limits and its CC0 terms (I did not read them this run). Open Library's data license.
- Whether every Shogakukan Kenichi and InuYasha volume page carries its chapter list, and those pages' page-count and date fields.
- Shueisha's and Kodansha's volume pages (refused). Whether Kodansha's title pages map chapters to volumes (only a search summary says so).
- Whether MADB's dataset dumps on GitHub Releases are newer than the endpoint, or extend past 2017. I did not open the Releases page.
- Internet Archive's "cobra" lendable count of 180 is not checked against Terasawa's works.

# RM73 sources, report 04: scan readers and aggregators usable for reading a chapter today

Gathered 2026-12-14 by one worker (plain client: `curl` with its default client name for site pages, Python `urllib` with its default client name for the MangaDex API). Raw logs, probe pages and notes: `/private/tmp/claude-501/s/529431028730/scratchpad/` (`md_log.txt`, `md2_log.txt`, `md3_log.txt`, `katana_log.txt`, `srch_en.txt`, `srch_raw.txt`, `notes.md`). That folder is temporary.

## The answer first

- **Usable today as a reading copy for older series: MangaKatana (mangakatana.com).** It is the only site in this survey that answered a plain fetch with a full, numbered chapter list for six of the seven test series, and a page image by direct URL.
- **MangaDex is the best-documented source and the only one with a public API, but it has no full English list for most licensed shonen tested.** Naruto, One Piece, Bleach and InuYasha show only a few official MANGA Plus or VIZ link-outs; Sket Dance shows none. Kenichi is complete (1–583.5 across 61 volumes) and Space Adventure Cobra is complete in its own story numbering. Its page image refused this client (HTTP 403).
- **Turned away or gone:** WeebCentral, Comick (now a tracker), MangaPark, MangaSee, Bato.to, Natomanga/Manganato, MangaKakalot, Rawkuma, MangaBuddy. MangaFire, KLZ9 and Sen Manga load nothing without JavaScript.
- **Raw (Japanese) readers that answered hold only recent or very popular titles:** Raw Otaku and Rawdevart had One Piece and part of Bleach, but none of Kenichi, Sket Dance, Cobra or InuYasha. Their page images load only through JavaScript.

## Probe table (all 2026-12-14, plain fetch of the homepage unless noted)

| site | URL fetched | result |
|---|---|---|
| WeebCentral | https://weebcentral.com/ | **403**, page title "Attention Required! \| Cloudflare" |
| Comick | https://comick.io/ | 200, page "Comick has a new home — comick.dev", "your manga and anime tracker, database, and community" |
| Comick (new) | https://comick.dev/ | **403**, page title "Just a moment..." (challenge) |
| MangaPark | https://mangapark.net/ , https://mangapark.io/ | no response (curl code 000, 20 s timeout) |
| MangaSee | https://mangasee123.com/ | no response (000) |
| Bato.to | https://bato.to/ | 302 to `https://coda-cj.jp/closed.html?from=bato.to` |
| Natomanga | https://www.natomanga.com/ | homepage 200; **search page `/search/story/naruto` 403** (about 5 KB body, title not captured) |
| Manganato (.gg) | https://www.manganato.gg/ | homepage 200, title "MangaNato - MangaNato.Com"; not searched (same brand as the refused natomanga.com, so treated as the same site) |
| MangaKakalot (.gg) | https://www.mangakakalot.gg/search/story/naruto | **403**, title "Just a moment..." |
| MangaBuddy | https://mangabuddy.com/ | 502, 16 bytes |
| MangaFire | https://mangafire.to/ and `/filter?keyword=naruto` | 200, 4.7 KB page holding only a title; no list without JavaScript |
| MangaKatana | https://mangakatana.com/ | 200, 139 KB of real content |
| Rawkuma | https://rawkuma.net/ | **403**, "Attention Required! \| Cloudflare" |
| KLZ9 (KLManga) | https://klz9.com/ | 200, a JavaScript app shell (`<div id="root">`), 6 links |
| Sen Manga raw | https://raw.senmanga.com/ | 200, 648 bytes, empty `<div id="root">` plus ad scripts |
| Rawdevart | https://rawdevart.art/ | 200, real content |
| Raw Otaku | https://rawotaku.com/ | 200, real content |
| manga1001.su | https://manga1001.su/ | no response (000) |
| mangarawjp.asia, jmanga.ac | the bare domains | 302 to a parked `ww547.` page (domains lapsed) |

---

## 1. MangaDex

- **Name, URL, who runs it:** MangaDex, https://mangadex.org, API at https://api.mangadex.org.
  - Run by unpaid volunteers. It launched 2018-01-10 and moved hosts in January 2020, using `.cc` for a while. It went down after a breach on 2021-03-17, and the v5 API opened publicly on 2021-05-11. From reporting: https://en.wikipedia.org/wiki/MangaDex, read 2026-12-14.
  - "The platform is now operated by a recognized corporation called MANGADEX UK LTD", with NamiComi providing management control. From reporting: https://respawn.outlookindia.com/pop-culture/pop-culture-news/worlds-biggest-unofficial-manga-site-mangadex-goes-corporate, 2026-03-16.
  - Domain moves: one, temporary (.org to .cc and back, 2020).
- **Languages:** many. Kenichi alone lists en, pt-br, es-la, pl, ar and id. Read on the API, `md_log.txt`.
- **Scale:** read on the API (`/manga?limit=1`, every content rating), 2026-12-14.
  - `total` 116077 titles.
  - `/chapter?limit=1` gives `total` 2041110 chapters, of which `translatedLanguage[]=ja` gives 2695. Japanese raws are almost absent.
- **The seven series (read on the API, `/manga/{id}/aggregate` and `/manga/{id}/feed`, English):**

| series | MangaDex id | metadata says | English chapters present | full list? |
|---|---|---|---|---|
| Naruto | 6b1eb93e-473a-4ab3-9922-1a66d2a29a4a | lastVolume 72, lastChapter 700 | 5: ch 1–4 and 700, all `externalUrl` mangaplus.shueisha.co.jp, group "MangaPlus", pages 0 | **no** |
| One Piece | a1c7c817-4e59-43b7-9365-09675a149a6f | ongoing | 19: ch 1–4, 1148, 1188–1201, all MANGA Plus link-outs, pages 0 or 1 | **no** |
| Bleach | 239d6260-d71f-43b0-afff-074e3619e3de | lastVolume 74, lastChapter 686 | 5: ch 1–4 and 686, MANGA Plus link-outs (plus a "none" entry) | **no** |
| Kenichi (Shijou Saikyou no Deshi Kenichi) | 9d563964-e935-47d4-812a-abfd2f625384 | lastVolume 61, lastChapter 583 | feed total 696 uploads; 591 distinct numbers in 61 volumes; **no integer gap from 1 to 583**; extras 62.5, 179.5, 260.5, 334.5, 380.5, 410.5, 576.5, 583.5 | **yes** |
| Sket Dance | 566eb93d-5958-44ca-b9d3-a8335bfead5a | lastVolume 32, lastChapter 288 | 0 in English; 1 chapter across all languages | **no** |
| Space Adventure Cobra | b5a53d6b-c0f0-40b7-b5a6-f61a1ad2c5cb | lastVolume 18, lastChapter 28 | 30 entries, numbered 1–28 by story across 18 volumes (vol 4 = ch 4–7, vol 6 = ch 9–12, vol 17 = 26.2, and so on) | **yes, in its own story numbering** |
| InuYasha | 279c2494-8f85-4e5b-8bfb-a3223441fd13 | lastVolume 56, lastChapter 559 | 3: ch 1–3, `externalUrl` viz.com, group "Viz Manga (Anglosphere Only)" | **no** |

- **Facts it gives, per chapter:** read on the API, Kenichi feed in `md2_log.txt`.
  - The attributes are `chapter`, `title`, `volume`, `pages`, `publishAt`, `readableAt`, `createdAt`, `updatedAt`, `externalUrl`, `isUnavailable`, `translatedLanguage` and `version`, plus the scan group through `includes[]=scanlation_group`.
  - Example: Kenichi ch 1, "The High School Girl Who's Like An Assassin", vol 1, 52 pages, YEAR ZERO, uploaded 2025-07-13.
  - The same chapter also exists from E4ernal-Blue (43 pages, 2018-02-07) and MangaBandits (49 pages, 2018-02-21). The page count differs by upload for the same chapter, so credit and extra pages vary.
  - Volume grouping follows the printed volumes where the uploader set it: Kenichi vol 1 is ch 1–7 and vol 61 is ch 577–583.5. Numbering is whatever each uploader typed.
- **Access for a plain automated fetch:**
  - **The API answers without a browser, a login or a challenge.** Every JSON call above returned 200.
  - **The website does not.** `https://mangadex.org/title/9d563964-…` returned 200 but 5.9 KB containing only "MangaDex" and no chapter text. The list needs JavaScript.
  - **Page images:** `GET /at-home/server/{chapterId}` returned `baseUrl` `https://cmdxd98sb0x3yprd.mangadex.network`, a hash, and 52 `data` and 52 `dataSaver` filenames. The response carried `x-ratelimit-limit: 40` and `x-ratelimit-remaining: 39`.
  - **The image itself refused this client.** `https://cmdxd98sb0x3yprd.mangadex.network/data-saver/0526e4f8535df400afd9b39e1340e3ad/1-90393b7ff12d5d4c85de667c63c94a67c99c2ac8df8f1c1f29b3424d00e462e1.jpg` returned **HTTP 403** within seconds of the at-home call, so not because the 15-minute URL had expired. Page before: `https://api.mangadex.org/at-home/server/9bd2a60b-b960-4598-84ef-e3f935818324`. Not retried with another client. The cause is not settled (see "Not confirmed").
- **Terms and rate limits, read on the page:**
  - https://api.mangadex.org/docs/: "We make our API entirely public and free to use exclusively for projects that satisfy the following: You MUST credit MangaDex / You MUST credit scanlation groups (and honor their content removal requests) if you allow reading chapters / You CANNOT run ads or paid services".
  - https://api.mangadex.org/docs/2-limitations/:
    - "A global limit of approximately 5 requests per second per IP address"
    - `GET /at-home/server/{id}`: 40 per 1 minute
    - "The request MUST have a User-Agent header, and it must not be spoofed"
    - "We will serve the wrong response for any image hotlinked from our domains"
    - "If you persist in sending requests while receiving HTTP 429 responses … you will be issued a temporary IP address ban"
    - "Requests where offset + size > 10.000 will be rejected"
  - https://api.mangadex.org/docs/04-chapter/retrieving-chapter/: page URL = `baseUrl / data|data-saver / hash / filename`, and "The validity of the base URL is limited in time. We guarantee 15 minutes." It also asks clients to report image load successes and failures to the MangaDex@Home report endpoint.
- **Which licensed series it removed:**
  - From reporting: about 7,000 titles were removed "in select languages" after DMCA notices around 2025-05-16, per https://animecorner.me/mangadex-responds-no-shut-down-7000-titles-dmca-takedowns/ (2025-05-19). Its quoted statement: "that number has increased to such a degree that we can no longer handle it ourselves."
  - Wikipedia names Kodansha, Square Enix and Naver among the senders, and notes that a cited headline says "over 700" instead. The two figures conflict.
  - Seen on the API: Naruto, One Piece, Bleach (all Shueisha/MANGA Plus) and InuYasha (VIZ) keep only official link-outs, and Sket Dance has nothing. The cause per title is not confirmed.
- **How it fails:**
  - A licensed series becomes a shell of official link-outs with `pages` 0 or 1.
  - The same chapter number comes from several groups with different page counts.
  - `volume` is sometimes null; Bleach ch 686 sits under "none".
  - Numbering is the uploader's, not checked against the printed edition.
  - Watermarks are not checked.
- **Verdict: reliable reading copy where a full list exists (Kenichi, Cobra), and the best metadata cross-check everywhere through the API. Images could not be fetched by this client.**

## 2. MangaKatana

- **Name, URL, who runs it:** MangaKatana, https://mangakatana.com. The operator is unknown and the site names none.
  - Languages: English.
  - Up since at least 2018: an upload date of "Nov-01-2018" appears on the Sket Dance page (read on the page).
  - Domain moves: none found.
  - Reported up on 2026-10-06 by an automated monitor (https://www.entireweb.com/status/mangakatana, a weak source).
- **The seven series, read on the page (`katana_log.txt`):**

| series | page | chapters listed | gaps |
|---|---|---|---|
| Naruto | https://mangakatana.com/manga/naruto.1205 | 700 (1–700) | none |
| One Piece | https://mangakatana.com/manga/one-piece.49 | 1207 entries, 1–1201, newest uploaded Dec-05-2026 | none |
| Bleach | https://mangakatana.com/manga/bleach.47 | 712 entries, 0 (oneshot) to 686.5 | none |
| Kenichi | https://mangakatana.com/manga/historys-strongest-disciple-kenichi.2666 | 588 entries, 1–583.5 | none |
| Sket Dance | https://mangakatana.com/manga/sket-dance.4530 | 292 entries, 0 (oneshot) to 288 | none |
| Space Adventure Cobra | https://mangakatana.com/manga/space-adventure-cobra.9351 | **16 only**, "Vol.1 Chapter 1" to "Vol.10 Chapter 16" | **stops at volume 10** (MangaDex runs to vol 18, ch 28) |
| InuYasha | https://mangakatana.com/manga/inuyasha.4459 | 559 (1–559) | none |

- **Facts it gives:**
  - Chapter number and title ("Chapter 1: Romance Dawn") and an upload date per chapter (`update_time`).
  - Volume only where the uploader put it in the title (Cobra).
  - No page count in the list. Page count comes from the chapter page: Naruto ch 1 lists 60 image URLs. The printed ch 1 page count was not checked against it.
  - The scan group was not seen on the list (not confirmed either way).
  - Upload dates cluster on single days (Naruto "Jun-08-2019" first and last), which shows a bulk import, not original release.
- **Access:**
  - Lists and chapter pages load without JavaScript. The image URLs sit in the page source as a JavaScript array (`var thzq=[…]`, 60 entries).
  - **A page image loads by direct URL:** page 2 of Naruto ch 1, `https://i1.mangakatana.com/token/7c2597af…/1.jpg`, returned 200, 504,689 bytes, JPEG 1066×1600.
  - The search page carries hCaptcha markup but answered 200 with results. No challenge was shown.
  - One search (`?search=bleach`) came back empty (200, 0 bytes) once, and a second search form returned the list.
  - No API. No terms page was found. `https://mangakatana.com/robots.txt` reads only `User-agent: ia_archiver / Disallow: /`.
  - The image URLs carry a token, so they may expire (not tested).
- **How it fails:**
  - Incomplete runs on older or less popular titles (Cobra).
  - Bulk-import dates.
  - Credit or extra pages are not marked: 60 images for ch 1 suggests extras, not confirmed.
  - Watermarks not checked.
- **Verdict: reliable reading copy for the long shonen lists (Naruto, One Piece, Bleach, Kenichi, Sket Dance, InuYasha). For Cobra, a cross-check only.**

## 3. WeebCentral (successor to MangaSee and MangaLife)

- **History, from reporting:** MangaSee and Manga Life were to close on 2025-01-10, with Weeb Central replacing both. Per https://animehunch.com/manga-piracy-sites-mangasee-manga-life-to-shut-down-on-january-10-amid-rebranding/ (date read in the search snippet only).
- **Today:** `https://mangasee123.com/` gave no response. `https://weebcentral.com/` **refused with 403, a Cloudflare "Attention Required!" page**. Page before: none (first request to the site).
- Holdings, facts and terms: not reached.
- **Verdict: refused to a plain client; skip for automated reading.**

## 4. Comick

- **From reporting:** the owner announced a permanent shutdown (https://www.distractify.com/p/what-happened-to-comick, 2025-09-16), "citing domain bans, ad network restrictions, and legal threats".
- **Read on the page:** https://comick.io/ now says "Comick.io is now Comick.dev — your manga and anime tracker, database, and community." That is a tracker, not a reader.
- `https://comick.dev/` **refused with 403 "Just a moment..."**. Page before: https://comick.io/.
- **Verdict: no longer a reader; skip.**

## 5. MangaPark and Bato.to

- **From reporting:** TorrentFreak (https://torrentfreak.com/manga-piracy-giant-bato-to-china-coda-complaint/, 2026-01-29) says the operator ran "roughly 60 domains of manga pirate sites, including mangapark.io and Bato.to backup domains". The site "finally shut down" in January 2026, with an estimated "350 million visits in May 2025".
- **Read on the page:** `https://bato.to/` redirects to `coda-cj.jp/closed.html?from=bato.to`. `mangapark.net` and `mangapark.io` gave no response.
- A clone `mangapark.page`, registered February 2026, is flagged as unofficial (from reporting: https://tools.malwaretips.com/url-scan/mangapark.page; date not read).
- **Verdict: gone; skip, and do not trust look-alike domains.**

## 6. Natomanga / Manganato / MangaKakalot

- **Domain history, from reporting, weak sources:**
  - natomanga.com was registered 2024-11-06 (https://www.urlert.com/domains/natomanga.com).
  - A security scan calls it the rebrand of the Manganato network, "also operates under mangakakalot.gg and nelomanga.com" (https://tools.malwaretips.com/url-scan/natomanga.com).
  - The family has moved through at least manganato.com, chapmanganato.com, natomanga.com, manganato.gg and mangakakalot.gg (domain records in the search results).
- **Today:**
  - The natomanga.com homepage answered 200, but its search `/search/story/naruto` **refused with 403**. Page before: https://www.natomanga.com/.
  - mangakakalot.gg search **refused with 403 "Just a moment..."**. Page before: https://www.mangakakalot.gg/ (homepage, 200).
  - manganato.gg's homepage answered 200, but it was not searched: it carries the same "MangaNato.Com" brand as the refused domain.
- **Verdict: refused to a plain client; skip. It is also the most domain-hopping family in this survey.**

## 7. MangaFire

- https://mangafire.to/ and `/filter?keyword=naruto` both returned 200 with a 4.7 KB page holding only the title. **No chapter list without JavaScript.** No API was found.
- From reporting: "operating normally" per an automated monitor on 2026-10-06 (https://www.entireweb.com/status/mangafire, weak).
- **Verdict: unusable for plain fetching; skip (a browser-only cross-check at most).**

## 8. MangaBuddy

- `https://mangabuddy.com/` returned 502, 16 bytes.
- **Verdict: unstable, skip.**

## 9. Raw (Japanese) readers

### Raw Otaku (https://rawotaku.com)

- **Operator and setup:** unknown. Japanese interface ("キーワードを入力してください"); search at `/?q=`.
- **Holdings, read on the page (`srch_raw.txt`):**
  - Bleach: https://rawotaku.com/read/ブリーチ-bleach-raw/ lists **499 chapters, 1–484, no gaps, stopping at 484** of 686.
  - Naruto: search found only spin-offs (Boruto, Sasuke Retsuden, Konoha Shinden), not the main series.
  - One Piece: no main entry found by this search.
  - Kenichi, Sket Dance, Cobra, InuYasha: none.
- **Facts:** chapter numbers ("第15話"). No titles, volumes or page counts seen.
- **Access:** the list loads without JavaScript. A chapter page (`…/ja/chapter-1-raw/`, 300 KB) has **no page image in its source**; images load by JavaScript.
- **Verdict: unstable, skip.** Partial holdings and images only through JavaScript.

### Rawdevart (https://rawdevart.art)

- **Operator:** unknown.
- **Holdings, read on the page:**
  - One Piece at `/g/ne857458` runs to 1201.
  - Bleach at `/g/ne871760` runs to ch 484, newest dated 2026-11-01. The same stop as Raw Otaku, and both use the same `ne…` id style, which suggests one backend (not confirmed).
  - Naruto: only spin-offs.
  - "No Results Found" for SKET DANCE, コブラ and 犬夜叉. Nothing for ケンイチ.
- **Facts:** the list shows chapter, date and a number (likely views). Only about 12 chapters show before "+ Show All Chapters", which needs JavaScript.
- **Access:** the chapter page (`/read/ne871760/chapter-1`) has no page images in its source.
- **Verdict: unstable, skip.**

### Not reached

- **Rawkuma** (https://rawkuma.net/): **refused, 403 Cloudflare "Attention Required!"**. Page before: none (first request).
- **KLZ9 / KLManga** (https://klz9.com/): a JavaScript shell with no content.
- **Sen Manga** (https://raw.senmanga.com/): a JavaScript shell with no content.
- **manga1001.su:** no response. mangarawjp.asia and jmanga.ac: parked domains.
- **Status of the raw sites, from reporting:** none found for Rawkuma, KLManga or Sen Manga. One commentary piece lists Rawkuma as "a primary hub for early raw scans" (otakukart.com, date not read).
- **Verdict:** no raw reader in this survey is usable for plain automated reading of the test series. Raw cross-checks for older series would need another route, for example official Japanese e-book previews (outside this brief).

---

## Not confirmed

- **Why MangaDex@Home refused the page image (403).** It could be the client name (Python's default), the hotlink rule, or that one node. What would settle it: one fetch of the same kind of URL by `curl` from a fresh at-home call, if the owner rules that a second plain client is not "going around". I did not try it.
- **Whether MangaDex's missing Naruto, One Piece, Bleach, InuYasha and Sket Dance chapters were DMCA removals or a standing policy for MANGA Plus and VIZ titles.** Only the outcome was seen.
- **MangaKatana:** whether the 60 images of Naruto ch 1 include credit or extra pages; whether its token image URLs expire; who runs it; whether it shows the scan group; any terms page.
- **WeebCentral, Comick (now a tracker), Natomanga, MangaKakalot and Rawkuma:** holdings and terms. Each refused, so nothing past the refusal was read.
- **The MangaDex `/chapter` total (2,041,110):** read with the default filters, which may leave out some content ratings.
- **Watermarks:** not checked on any site. Only one image was fetched (MangaKatana), and it was not inspected for marks.
- **The 7,000 versus 700 titles removed from MangaDex in May 2025:** the sources conflict.
- **Raw Otaku and Rawdevart:** whether they share an operator (inferred from the id style and the same Bleach stop at 484).

## Refusals (S55: the page before, then the page that refused)

| site | page before | page that refused | how it came |
|---|---|---|---|
| MangaDex@Home image | https://api.mangadex.org/at-home/server/9bd2a60b-b960-4598-84ef-e3f935818324 | https://cmdxd98sb0x3yprd.mangadex.network/data-saver/0526e4f8535df400afd9b39e1340e3ad/1-90393b7f….jpg | HTTP 403 |
| WeebCentral | (none, first request) | https://weebcentral.com/ | 403, Cloudflare "Attention Required!" |
| Comick | https://comick.io/ | https://comick.dev/ | 403, "Just a moment..." |
| Natomanga | https://www.natomanga.com/ | https://www.natomanga.com/search/story/naruto | 403, about 5 KB |
| MangaKakalot | https://www.mangakakalot.gg/ | https://www.mangakakalot.gg/search/story/naruto | 403, "Just a moment..." |
| Rawkuma | (none, first request) | https://rawkuma.net/ | 403, Cloudflare "Attention Required!" |

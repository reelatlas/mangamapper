Every site on my list except KT9 has a public, current extension in Keiyoushi (github.com/keiyoushi/extensions-source, Apache-2.0, commit b33ebd8, 2026-12-14). The 765-byte `index.min.json` is a deliberate stub. Its two entries read "Outdated App" and "Update to Mihon 0.20.1+", and it was last changed on 2026-08-13 in the commit "Reinitialize release-based extensions repo". The live index is now `index.pb` (the README says "copy & paste the following URL: https://github.com/keiyoushi/extensions/raw/repo/index.pb"). A readable copy, `index.json` (1.79 MB), sits on the same `repo` branch at commit f08ee434. The app files themselves are GitHub release assets. That index lists **1,728 extensions and 2,838 sources in 150 language codes**: en 594, es 215, ja 210, pt-BR 167, id 127, all 121, fr 118, tr 118, zh 110, vi 106. 753 of the 1,728 extension folders run on one of 87 shared engines ("themes"), and 975 are written for one site.

## The shared engines

The theme counts come from `theme = "…"` in each `src/*/*/build.gradle.kts`, joined to the index for the source counts. 31 index packages had no matching source folder.

| engine (theme) | extensions | sources in index | how it reads (theme file) |
|---|---|---|---|
| madara (WordPress WP-Manga) | 223 (221 published) | 229 | 6 chapter-list modes: series HTML, `admin-ajax.php`, `{series}/ajax/chapters/` (MadaraBase.kt:275-281, 347); pages are `div.page-break` images in chapter HTML (:143) |
| mangathemesia | 107 (105) | 110 | chapters `#chapterlist li` in series HTML (MangaThemesia.kt:343); pages are img tags, or a base64 `ts_reader.run` script (:382-392) |
| zeistmanga | 34 | 34 | not read |
| comiciviewer | 29 (27) | 27 | not read |
| gigaviewer | 19 | 19 | not read |
| mangacatalog | 18 | 18 | not read |
| keyoapp | 16 (15) | 15 | not read |
| galleryadults | 12 | 65 | not read |
| yiimanga, initmanga, mangahub, wpcomics | 12, 11, 11, 11 | same | mangahub: GraphQL (below) |
| foolslide, pizzareader | 10 each | 12, 10 | not read |
| zing, rawspa, natsuid, mangareader | 4, 3, 3, 3 | same | below |

Full counts are in `pages/_theme_counts.txt`.

## The named sites

| site (file) | chapter list | pages | token, referer or browser view |
|---|---|---|---|
| MangaKatana (`en/mangakatana/MangaKatana.kt`) | series HTML, `tr:has(.chapter)` (:153) | chapter HTML, an image array in a script, optional `sv=` server (:171-183) | none. It retries 3 times because "The site intermittently answers a page with an empty 200" (:214) |
| MangaDex (`all/mangadex/MangaDex.kt`) | JSON `/manga/{id}/feed`, 500 per page (:555-559) | JSON `/at-home/server/{id}`, then baseUrl + `/data` or `/data-saver` + hash (:597-609) | no token. The host is refetched after 5 minutes (:874). It sets `User-Agent: "Tachiyomi " + http.agent` (:119) |
| MangaFire (`all/mangafire`) | JSON `/api/titles/{hid}/chapters` (MangaFire.kt:169) | JSON `/api/chapters/{id}` (:190-197) | **yes**: every `/api/` call is signed (VrfSigner.kt:12), and a captcha solver runs in a WebView (ChallengeSolverInterceptor.kt:70). Named only |
| Weeb Central (`en/weebcentral/WeebCentral.kt`) | HTML `/series/{id}/full-chapter-list` (:201) | HTML `{chapter}/images?is_prev=False&reading_style=long_strip` (:227-238) | none in the code. My first pass got a Cloudflare 403 on the homepage |
| Comix (`en/comix/Comix.kt`) | JSON `/api/v1/manga/{id}/chapters` (:398-405) | JSON `/api/v1/chapters/{id}` (:474-480) | **yes**: signed calls and a decrypted reply (:149, :154), a Turnstile step (:196-197). Its domain comes from the hub page mycomix.info (:77, :582). It strips the Referer on images (:491) |
| MangaDot (`all/mangadotnet/MangaDot.kt`, published as en.mangadotnet) | JSON `/api/manga/{id}/chapters/list` (:615) | JSON `/api/chapters/{id}/images` (:659) | Referer set to the chapter page (:705-708). WebView only for logging in to bookmarks |
| Atsumaru, atsu.moe (`en/atsumaru/Atsumaru.kt`) | JSON `/api/manga/allChapters?mangaId=` (:181) | JSON `/api/read/chapter` (:233) | the site can serve promo pages and a "Chapter limit reached" error (:239-242). The code's step around that limit is named only |
| Mangaball (`all/mangaball/MangaBall.kt`) | JSON POST `/api/v1/chapter/chapter-listing-by-title-id` (:214) | JSON `/api/v1/chapter-detail?chapter_id=` (:236) | none. It posts a view count afterward (:240-243) |
| MangaPill (`en/mangapill/MangaPill.kt`) | series HTML `#chapters > div > a` (:68) | chapter HTML, `picture img` data-src (:86-88) | none |
| MangaHub, mangahub.io (mangahub theme, `MangaHub.kt`) | GraphQL `/graphql` (:110, :223-230) | GraphQL chapter query (:287) | **yes**: an API key read from a cookie (:60), page lists marked `enc:v1` decrypted via `/api/chapter-crypto` (:292, :345), and a Referer (:122). Named only |
| Mangago (`en/mangago/Mangago.kt`) | series HTML (:154) | reader HTML (:260) | **yes**: an encrypted image list (Descrambler.kt:21), a deobfuscated script (:373) and descrambled images (:56). Named only |
| MangaTown (`en/mangatown/Mangatown.kt`) | series HTML (:137) | one HTML page per image (:183-198) | none |
| MangaFox, fanfox.net (`en/mangafox/MangaFox.kt`) | series HTML (:121) | mobile `/roll_manga/` HTML (:165-171) | Referer set to the mobile site (:167) |
| MangaFreak (`en/mangafreak/Mangafreak.kt`) | series HTML (:133) | chapter HTML `img#gohere` (:182-184) | none |
| Cubari (`all/cubari/Cubari.kt`) | JSON `/read/api/{source}/series/{slug}/` (:93) | the same JSON or a chapter JSON (:73-83) | WebView only for local reading history (:37) |
| Rawkuma (natsuid theme, `NatsuId.kt`) | `admin-ajax.php?action=chapter_list` returning an HTML fragment (:182-195). Comment: "keep above 3 for loading hidden chapter" | chapter HTML img tags (:213-216) | none in the code. My first pass got a Cloudflare 403 |
| KLZ9 (`ja/kisslove/KissLove.kt`, home klz9.com) | JSON `/api/manga/slug/{slug}` (:99-104) | JSON `/api/chapter/{id}` (:122-127) | **yes**: a computed `X-Client-Sig` header (:147-148). Named only |
| KLManga (zing theme; home klmanga.show) | series HTML (ZingBase.kt:61-62) | POSTs to the site's own reader AJAX, `z_do_ajax` / `decode_images` (:98-105) | error text says to open it in a WebView when the reader fields are missing (:90) |
| KT9 | no extension found | | |
| Sen Manga (`ja/senmanga/SenManga.kt`) | JSON `/api/manga/{slug}` (:75) | JSON `/api/read/{chapter}` (:90) | none. This is why my first pass saw an empty JS shell: the data comes from `/api` |
| Nicomanga (`ja/nicomanga/Nicomanga.kt`) | a key read from the HTML page, then `/ad-frame/data?k=` (:163-172) | the same | **yes**: the payload is XOR-decoded with a key in the code (:158). Named only |
| Rawdevart (rawspa theme, `RawSpa.kt`; also RawSakura and Raw UwU) | JSON `/spa/manga/{id}` (:65) | JSON `/spa/manga/{id}/{n}` (:72) | none |
| Raw Otaku (mangareader theme) | series HTML (MangaReader.kt:130) | JSON `/json/chapter?mode=vertical&id=` (RawOtaku.kt:32) | Referer and an XHR header (:237-243) |

For every row marked "named only" I recorded that the mechanism exists and where. I did not read how it works and did not reproduce it. The Keiyoushi CONTRIBUTING.md also documents a shared WebView runtime with Turnstile handling (:967), and the Madara theme has a WebShield interceptor, a reader check and a chapter protector (MadaraBase.kt:508), all named only.

## Notices, licenses, where the project moved

- **Licenses.** Keiyoushi's README says "Copyright 2015 Javier Tomás … Apache License, Version 2.0" (README.md:34-36), and its disclaimer reads "This project does not have any affiliation with the content providers available" (:50).
- **Where it moved.** tachiyomiorg/extensions is archived; its last push was 2024-01-08T22:40Z and its README says nothing about the shutdown. keiyoushi/extensions-source was created seven minutes later, at 22:47Z. tachiyomiorg/tachiyomi now returns 404.
- **Takedowns.** Keiyoushi's README and FAQ say nothing about takedowns. Its pinned issue #14260 does: "Extensions that were DMCA'd **will not be added back**". It lists six adult sites removed at FAKKU's request in 2026, and ReManga (RU) at ReComics' request in 2024. The timschneeb archive of removed extensions says "This archive repository was DMCA'd and has been erased."
- **Tachimanga.** Its guide is a copy of the old Tachiyomi guide. It has no extension repository of its own: its page says repositories are "third-party" and end in `index.pb`.
- **Yuzono.** Komikku's repository "automatically merges any updates from Keiyoushi … every 6 hours".

## What this means for my calls

The parsers confirm and explain what my first pass saw:

- **MangaKatana** is plain HTML, and its empty 200 is a known quirk the extension retries through.
- **Sen Manga, Rawdevart and Raw Otaku** looked empty only because their data comes from JSON endpoints that the extensions name.
- **Weeb Central and Rawkuma** have plain HTML or AJAX parsers, but my plain client was refused at their front door.
- **MangaDex:** the extension sends its own named User-Agent, while my first pass used Python's default. That may bear on the image 403, but it is not settled. Settling it would take one image fetch with an honest named client, and that is my call to make.
- **MangaFire, Comix, MangaHub, Mangago, KLZ9 and Nicomanga** each rest on a signed token, encryption or a captcha step. By my rules they are out of bounds for reading by script.

---
1. Answer: Keiyoushi (keiyoushi/extensions-source, Apache-2.0) is the current public home. Its index is `index.pb`, with a readable `index.json` of 1,728 extensions and 2,838 sources; madara (223 sites) and mangathemesia (107) are the big engines; every named site has an extension except KT9.
2. Finding: `index.min.json` is a stub ("Outdated App"), replaced by `index.pb` per keiyoushi/extensions README @f08ee434.
3. Finding: the readers that are clean by plain request are MangaKatana, MangaPill, MangaTown, MangaFreak, Weeb Central, Sen Manga, Rawdevart, Cubari and MangaDex (files and lines in the table above).
4. Finding: MangaFire, Comix, MangaHub, Mangago, KLZ9 and Nicomanga need signed tokens or decryption (VrfSigner.kt:12, Comix.kt:154, MangaHub.kt:345, Descrambler.kt:21, KissLove.kt:148, Nicomanga.kt:158).
5. Not reached: nothing refused. Not done: the request method for engines below the top two (zeistmanga, comiciviewer, gigaviewer and others). `index.pb` was not decoded. No KT9 extension exists.
6. MangaDex image 403 cause: unsettled. Page before https://api.mangadex.org/at-home/server/…, page that refused the mangadex.network image (report 04). Settling it takes my call on a named-client retry.
7. Tool calls: 75.
8. Files: /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/claims.csv (142 rows), /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/sources.md
9. Pages and counts: /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/pages/ (incl. ext_themes.csv, _theme_counts.txt, _theme_sources.txt, _index_counts.txt, _named_in_index.txt, src_tar/, site_tar/)
10. Scripts: /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/scripts/ (get.sh, claim.py, count_index.py, themes.py, theme_sources.py, scan.sh, html2text.py)
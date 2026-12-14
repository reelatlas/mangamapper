**Report for my seven Japanese-raw sites: none is usable, and four are worth a cross-check.**

| site | verdict | what it holds of the seven | why |
|---|---|---|---|
| spoilerplus.sc | cross-check | One Piece in full. Naruto, Bleach and Sket Dance only as short lists. | One Piece has 1204 entries, 0 to 1201, no gaps, and an upload date on each. The other three lists are 72, 74 and 32 entries labelled 第N話. Chapter-page images are not in the source. |
| mangaraw4u.com | cross-check | One Piece only. | 1200 chapters, 1 to 1201, only 1157 missing. The chapter page lists 16 image URLs in its source, and one loaded. |
| nihonkuni.com | cross-check | One Piece only, and only part of it. | 203 chapters, 999 to 1201, no gaps. Images are in the source, and one loaded. |
| rawsakura.org | cross-check | One Piece and Bleach, as headers only. | The title page says "Up to Chapter 1201" (One Piece) and "Up to Chapter 484" (Bleach). It lists 10 rows and a "Show All Chapters" control that needs a script. |
| nicomanga.com | skip | None. | Plain search works but finds only Naruto spin-offs and Kenichi 2. |
| klto9.com | skip | Unknown. | Its plain search ignores the query. |
| hachiraw.win | skip | Unknown. | Its search ignores the query, and the site is adult-oriented. |

No site refused me. Every robots file allowed the paths I read.

- **Answer:** None of the seven sites has whole lists for most of the seven series.
- **Finding 1, spoilerplus lists look like volumes:**
  - The ナルト list has 72 entries, and the page's own text says 全72巻、全700話.
  - Bleach has 74 entries and Sket Dance 32, all dated 2024-03-30 (`pages/spoilerplus.sc__series_ブリーチ.html`).
  - I only confirmed the Naruto count against the page text. That 74 and 32 are volume counts is from my own knowledge, so treat it as unverified.
  - One Piece there is a real chapter list (`pages/spoilerplus.sc__series_ワンピース.html`).
- **Finding 2, spin-offs and sequels only:**
  - Naruto: Konoha Shinden and Sasuke Retsuden (a Renge to Naruto! entry on rawsakura).
  - Kenichi: only "Kenichi 2: Tatsujin-hen", the sequel title.
  - Cobra: only COBRA OVER THE RAINBOW.
  - InuYasha: only Yashahime.
  - No site holds the original of any of these four, except Naruto's 72 entries on spoilerplus.
  - Sket Dance exists only on spoilerplus.
- **Finding 3, one catalog behind several sites:**
  - mangaraw4u and nihonkuni serve the same image file (hash `13d349bd…043.jpg`).
  - nihonkuni and klto9 share the `/app/manga/themes/` engine.
  - nihonkuni's privacy page is headed "Privacy Policy for MangaGUN … mangagun.net".
  - mangaraw4u's robots file points its sitemap at manhwas.me.
  - Together that suggests one operator or template family, so they are not independent sources.
- **Image measurements, both deleted after measuring:**
  - mangaraw4u: 200, 972,925 bytes, 1370x2000 JPEG.
  - nihonkuni: 200, 642,829 bytes, 1370x2000 JPEG.
- **What I could not read:**
  - klto9.com: I was on `https://klto9.com/manga-list.html?name=naruto` and got a 200, but the page ignored the query and returned all 9,614 titles over 401 pages. Two guessed series URLs, `/manga-one-piece-raw.html` and `/manga-one-piece.html`, gave 404. Finding the series would take a script or paging through 401 pages, which is over the 25-request cap.
  - hachiraw.win: I was on `https://hachiraw.win/` and both `/?s=` and `/search?keyword=` returned the home page unchanged. Its title is コミックシーモア, with Ecchi/Adult/Harem categories and ero-manga keywords.
  - rawsakura.org: I was on the Bleach title page `https://rawsakura.org/title/sa871760`. Its only other lead, `https://rawsakura.org/spa/manga/sa871760`, returned 404. The full chapter list and the page images need that site's script.
  - spoilerplus.sc: I was on the One Piece series page. The chapter page `https://spoilerplus.sc/…/第1201話/` has no image URLs in its source, only an obfuscated script and `window.MangaId = 18178`. I did not chase it.
  - mangaraw4u.com: `/api/search` is disallowed by its robots file, so I did not use it.
  - Terms pages: only klto9 (`/copyright-disclaimer`) and nihonkuni (`/privacy-policy/`) have one. The other five have no terms link on the home page.
- **Tool calls:** about 62.
- **Files written:** `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/17/rows.jsonl` (60 rows; `check_rows.py` exits 0), `sources.md` (100 lines), `pages/`, `scripts/` (f.sh, parse.py, mkrows.py) and an empty `img/`, all under `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/17/`.
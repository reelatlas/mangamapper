I checked seven sites; only atsu.moe gives a plain script whole numbered chapter lists and page images. `check_rows.py` exits 0.

| site | verdict | what it holds for the seven | why |
|---|---|---|---|
| atsu.moe | usable | Six of seven have full lists: Naruto, One Piece, Bleach, Kenichi, Sket Dance, InuYasha. Space Adventure Cobra is absent. | Its HTML page is an empty shell, but the JSON its own app calls answers plain GETs with no token. |
| mangadot.net | cross-check | All seven found by search (Cobra as the 1978 "Cobra"). No list read. | `/api/search?search=` is open JSON, but the chapters endpoint I tried returned 401. |
| comix.ws | skip | None found. | Title pages carry only first and last chapter links; the list API says "Missing token". |
| mangafire.to | skip | None. | Every path I fetched returned the same 4,751-byte shell; its API says "Missing token". |
| mangaball.net | skip | None. | The first request, robots.txt, got a 403 Cloudflare block page. |
| toonkotsu.com | skip | None. | Home got a Cloudflare challenge page. |
| mangago.me | skip | None. | Home got a Cloudflare challenge page. |

**atsu.moe in detail** (figures from `pages/atsu_ch_*.json`, worked out by `scripts/atsu_analyze.py` and `scripts/make_rows.py`):

| series | chapters | first → last | gaps | titles |
|---|---|---|---|---|
| Naruto | 701 | 1 → 700.5 | none | generic "Chapter N" |
| One Piece | 1,201 distinct numbers (1,505 rows) | 1 → 1201 | none | generic "Chapter N" |
| Bleach | 699 | 1 → 686.5 | none | generic "Chapter N" |
| Kenichi | 588 | 1 → 583 | none | real titles ("Battle 583") |
| Sket Dance | 288 | 1 → 288 | none | generic "Chapter N" |
| InuYasha | 558 | 1 → 558 | none | generic "Chapter N" |

- **Repeated numbers:** One Piece's 304 repeated numbers come from 7 scanlation sources inside one series. A script would have to pick one source per number.
- **Dates:** The dates are `createdAt` millisecond stamps (Naruto's are July 2025), which I read as the site's upload times, not release days. No volume field appears in the chapter rows.
- **Chapter page:** One chapter call (Naruto ch. 1, `/api/read/chapter?mangaId=rSmmf&chapterId=PxTxpyIL`) listed 59 pages with widths and heights. One image fetched from `https://cdn.atsu.moe/static/pages/rSmmf/PxTxpyIL/0.webp` came back 200, 240,748 bytes, webp 1066x1600, and I deleted it.

**Things to know about atsu.moe**
- Its robots.txt allows `*` but disallows ClaudeBot, GPTBot, anthropic-ai and others, with `Content-Signal: search=yes,ai-train=no,use=reference`. I read with curl's own name, so that applies to me as `*`, but you may want to weigh it.
- Terms: none found. The only wording is the robots comment "As a condition of accessing this website, you agree to abide by the following content signals".
- The endpoints are the app's own calls, found by reading its JavaScript source (not running it). The Typesense search at `/collections/manga/documents/search` also answered plain.
- My first image request, on atsu.moe itself, returned 410 Gone. The app's source names `https://cdn.atsu.moe` as the image host, so I used that. This is the site's own scheme, not a workaround for a block.

**Findings**
1. atsu.moe: `/api/manga/allChapters?mangaId=<id>` gave the lists above with no token. The search returned Naruto rSmmf (701), ONE PIECE sVC2A (1200 listed), Bleach uUaKY (698), Kenichi AXbqc (588), SKET DANCE k8jgQ (288), InuYasha JOVZn (558). The only Cobra hit was an unrelated title ("S.P.E.C.T.O.R", 833 chapters).
2. mangadot.net: the search is open (`/api/search?search=naruto`, from `pages/dot_api_*.json`) and gave ids with chapter_count: NARUTO 109 (792), ONE PIECE 41 (1310), BLEACH 131 (732), Kenichi 839 (603), SKET DANCE 1665 (291), InuYasha 780 (558), Cobra 5098 (36).
   - Those counts are the site's own listing figure, not a list I read, and may span languages.
   - Its title page `/manga/1021` renders only 9 chapter rows for a 172-chapter series, so the page alone is not a list.
3. comix.ws, mangafire.to: both APIs answer 403 `{"message":"Missing token.","code":"missing_token"}`. mangafire's source also names `X-t`, `X-r` and `X-Date` headers (unverified what they compute), so I stopped.

**Not reached (no second route tried)**

| refused | page just before | how it refused |
|---|---|---|
| `https://mangaball.net/robots.txt` and `https://mangaball.net/` | none, first request | 403, "Attention Required! \| Cloudflare" |
| `https://toonkotsu.com/` | `https://toonkotsu.com/robots.txt` (200) | 403, "Just a moment..." |
| `https://www.mangago.me/` | `https://www.mangago.me/robots.txt` (200) | 403, "Just a moment..." |
| `https://mangadot.net/api/manga/109/chapters` | `https://mangadot.net/api/search?search=naruto&limit=8` | 401 `auth_required` |
| `https://comix.ws/api/v1/manga/qejdm/chapters` | `https://comix.ws/title/qejdm-the-perfect-seniors-secret` | 403 `missing_token` |
| `https://mangafire.to/api/v2/filter-options` | `https://mangafire.to/` | 403 `missing_token` |

- The mangadot path was my guess; the real path may differ, but a 401 stops me there.
- Getting in would take a Cloudflare pass (your browser or a sign-in) for the three Cloudflare sites, an account or token for mangadot, and a computed token for comix and mangafire. My brief rules those out.
- Not done: comix.ws's Naruto and the other six, because there is no server-side search and its 113 slug sitemaps exceed the 25-request cap (I fetched 1); mangadot's other lists past the cap.

Tool calls: about 52.

Files, all under `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/11/`:
- `rows.jsonl`
- `sources.md`
- `pages/`
- `scripts/atsu_analyze.py`
- `scripts/make_rows.py`
- `scripts/comix_idx.txt`
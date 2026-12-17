# Reader survey 2: Project ARMS (2026-12-16; client "mangamapper-research/1.0 (reader survey)")

The answer: one site is `readable` and carries all 242 chapters. It is **mangakatana.com** (`/manga/project-arms.19022`). Its robots file bars only `ia_archiver`, and its image host's robots file answered 200 with an empty body. One page of chapter 3 was fetched and showed the series. Four more sites carry all 242 chapters but are `listing-only`: fanfox.net, mangahere.cc, mangatown.com and mangapill.com (missing 112 to 114). No second `readable` site was found, so the stop-at-two condition was never met.

Request log: /private/tmp/claude-501/s/476717970923/scratchpad/scan-survey-2/requests.log. Robots files and pages: .../scan-survey-2/dl/. Parsed lists: .../scan-survey-2/chapter-lists.json, .../chapter-lists-2.json.

| host | robots answer | names an Anthropic agent | series found | reader page (ch 3) | image host's robots | verdict |
|---|---|---|---|---|---|---|
| mangafire.to | 200, `Disallow:` (empty) | no | not seen: search page 200 but a 4,751-byte script shell with no results in HTML | not fetched | not read | not judged (script shell) |
| mangapark.net | no answer (curl 000, "SSL_ERROR_SYSCALL"), twice | n/a | n/a | n/a | n/a | not judged (no answer) |
| bato.to | 302 to `coda-cj.jp/closed.html?from=bato.to` | n/a | n/a | n/a | n/a | refused (site closed; redirect not followed) |
| comick.io → comick.dev | io: 301 to comick.dev/robots.txt; dev: 200, `Allow: /`, `Disallow: /api/` | no | search: 403 "Just a moment..." | n/a | n/a | refused |
| www.mangakakalot.com | 301 to `spinzywheel.com/` | n/a | n/a | n/a | n/a | not judged (domain now redirects to an unrelated site; not followed) |
| www.mangahere.cc | 200, disallows `/bookmark/`, `/search.php` | no | yes, `/manga/project_arms/`, 242 links | 200, `imagecount=19`, image URLs not in HTML (built by a packed script) | not reached | listing-only |
| fanfox.net | 200, same file as mangahere | no | yes, `/manga/project_arms/`, 242 links | 200, `imagecount=19`, image URLs not in HTML (packed script, `dm5_key`) | not reached | listing-only |
| www.mangatown.com | 200, disallows `/search/`, `/ajax/`, `/directory/...` | no | yes, `/manga/project_arms/`, 242 links | 200, `total_pages = 18`, image `//zjcdn.mangahere.org/store/manga/345/01-003.0/compressed/project_arms_v01c03_resonance.project_arms.jpg` | zjcdn.mangahere.org: 403 "Attention Required! \| Cloudflare" | listing-only (image host refused) |
| mangareader.to | 522 "error code: 522" | n/a | n/a | n/a | n/a | refused |
| readm.today | 200, a few `.php` disallows | no | no: home 200 is an ad shell ("Do Not Sell or Share My Personal Information"), no links or search | n/a | n/a | not a reader |
| www.mangaread.org | 200, disallows `/wp-admin/`, `/WP-manga/` | no | no ("project arms": 1 result, BLEACH; "arms": 12 unrelated) | n/a | n/a | not carried |
| mangakatana.com | 200, only `User-agent: ia_archiver Disallow: /` | no | yes, `/manga/project-arms.19022`, 242 chapters, alt names "アームズ ; ARMS" | 200, 18 page images in a script array on i1.mangakatana.com | i1.mangakatana.com: 200, empty (no rules) | **readable** |
| kissmanga.in | 200 | yes: ClaudeBot, anthropic-ai, Claude-Web, Claude-User: `Disallow: /` | not fetched | n/a | n/a | barred |
| mangapill.com | 200, comments only (no rules) | no | yes, `/manga/6312/arms`, chapters 1 to 242 minus 112, 113, 114 | 200, 18 images `cdn.readdetectiveconan.com/file/mangap/6312/10003000/<n>.jpeg` | cdn.readdetectiveconan.com: 403 "Attention Required! \| Cloudflare" | listing-only (image host refused) |
| manga4life.com | no answer (curl 000) | n/a | n/a | n/a | n/a | not judged |
| mangasee123.com | 200, `User-agent: * Disallow: /` | no | not fetched | n/a | n/a | barred |
| archive.org | 200, disallows `/control/`, `/report/` | no | 4 text items, all `access-restricted-item: true`, in `inlibrary`/`printdisabled`: `projectarms0000mina` (no volume named), `projectarmsvolum0000ryoj` (Vol. 8), `projectarmsfourt0000mina` (Vol. 14), `projectarmsvolum0016kyoi` (Vol. 16) | not used (lending only) | n/a | lending-only; no open volume |

Web search added no sites. Three searches returned only encyclopedias, stores and databases.

## mangakatana.com (readable)

- **Numbering.** The site numbers chapters by volume (`v1c1` to `v22c11`): 10 in vol 1, 12 in vol 7, 11 in every other volume, 242 in all. There are no decimals. Fanfox, mangahere and mangatown have the same volume and chapter sequence (`chapter-lists.json`, compared by script: True).
- **Mapping is mine.** The straight numbers below come from each chapter's position in the list. The site does not print them. Mangapill numbers 1 to 242 straight through, so the count agrees. Per PROTOCOL, each chapter is still matched by its title or events before it is read.
- **Uploader.** None named on the series or reader page. Every row is dated "Feb-25-2018". The lettering looks like an English print edition (the page shows printed page "61"), but the edition is unverified.
- **Address rule:** `https://mangakatana.com/manga/project-arms.19022/v{vol}c{ch}`
- **Page counts:** chapter 3 has 18 (its reader page). Other chapters were not fetched; their counts are not on the list page.

| # | address | site's label |
|---|---|---|
| 3 | …/v1c3 | Vol.01 Chapter 3 : Resonance (18 pages) |
| 4 | …/v1c4 | Activation |
| 5 | …/v1c5 | Out of Control |
| 6 | …/v1c6 | The Past |
| 139 | …/v13c7 | Proof |
| 140 | …/v13c8 | Conception |
| 144 | …/v14c1 | Goat Song |
| 145 | …/v14c2 | Fruits |
| 146 | …/v14c3 | Three Magic Words |
| 147 | …/v14c4 | Nephilim |
| 150 | …/v14c7 | Material |
| 151 | …/v14c8 | Edward |
| 154 | …/v14c11 | Transcendence |
| 177 | …/v17c1 | Breakdown |
| 178 | …/v17c2 | Dead or Alive |
| 179 | …/v17c3 | Pulse |
| 183 | …/v17c7 | Inferno |
| 184 | …/v17c8 | Prophecy |
| 185 | …/v17c9 | Destiny |

**The one image.** It came from `i1.mangakatana.com/token/.../0.jpg`: 200, served as application/octet-stream, actually a JPEG of 728x1102, grayscale, 82,736 bytes. It shows an English-lettered page with printed page number 61: a building, and the line "What've you done with Katsumi?" (Katsumi is the series' heroine). No chapter title is on the page. It was deleted.

**Page counts differ between sites for chapter 3.** Mangakatana and mangatown have 18 pages; fanfox and mangahere report `imagecount=19`, perhaps one extra page (unverified).

## Refusals met

| page before | page that refused |
|---|---|
| (none, first request) | https://bato.to/robots.txt → 302 to coda-cj.jp/closed.html |
| https://comick.dev/robots.txt | https://comick.dev/search?q=project%20arms (403 "Just a moment...") |
| (none) | https://mangareader.to/robots.txt (522) |
| https://www.mangatown.com/manga/project_arms/v01/c003/ | https://zjcdn.mangahere.org/robots.txt (403 Cloudflare) |
| https://mangapill.com/chapters/6312-10003000/arms-chapter-3 | https://cdn.readdetectiveconan.com/robots.txt (403 Cloudflare) |
| (none) | https://kissmanga.in/robots.txt (names ClaudeBot and others) |
| (none) | https://mangasee123.com/robots.txt (`Disallow: /`) |

## Requests per host

- archive.org 2, bato.to 1, cdn.readdetectiveconan.com 1, comick.io 1, comick.dev 2
- fanfox.net 4, i1.mangakatana.com 2, kissmanga.in 1, manga4life.com 1, mangafire.to 2
- mangakatana.com 4, mangapark.net 3, mangapill.com 4, mangareader.to 1, mangasee123.com 1
- readm.today 2, www.mangahere.cc 4, www.mangakakalot.com 1, www.mangaread.org 3
- www.mangatown.com 4, zjcdn.mangahere.org 1

**Brief breaches, both mine.**
- I sent a second unlogged HEAD to mangapark.net about a second after the logged retry, to read the TLS error. That breaks the 5-second spacing. Neither request got past the TLS handshake.
- I followed comick.io's robots 301 to comick.dev/robots.txt. A redirect is neither 200 nor 404, so you may count comick as refused at its first answer.

The img folder (/private/tmp/claude-501/s/476717970923/scratchpad/scan-survey-2/img/) is empty.

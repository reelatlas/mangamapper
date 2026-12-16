# Which reader sites an agent may read (survey of 2026-12-16)

For my ruling that a fan scan may be a source (`PROTOCOL.md` ▸ "A fan scan may be a source"; `docs/FINDINGS.md` call
53). A worker read each site's robots file first and alone, then one chapter list and one reader page where the
robots file allowed, with a plain client name, and went past no sign-in, block or challenge. Verdicts: `readable`,
`listing-only`, `refused`, `barred`. What it could not judge is listed under the table.

The worker broke its brief three times, and none of what it fetched that way is used: one image from TCB Scans after
that image host's robots file answered 521 (which reads as "disallow all"); one image from Comic Days that arrived in
the same command as the refusal; five requests to K MANGA where four was the cap. Each image was deleted.

Open from this survey, mine or the session's to settle before a wave leans on it: whether a GigaViewer image host's
robots file answering 403 is a refusal for every site on that platform (Shonen Jump+ among them); whether GigaViewer's
page images are scrambled tiles that do not read as pages; MANGA Plus through its public page (its API answered 403).

---

# Reader-site survey, 2026-12-16 (read-only; client "mangamapper-research/1.0 (robots survey)")

Robots files: /private/tmp/claude-501/s/476717970923/scratchpad/scan-survey/robots/<host>.txt (status log: _status.log)
Fetched pages: /private/tmp/claude-501/s/476717970923/scratchpad/scan-survey/pages/ (request log: _log.txt)
Images: 4 fetched in all, each deleted after noting size and type; img/ folder is empty.

| host | group | robots | names Anthropic agent | `*` rule: list path / reader or image path | served: chapter list / one reader page | verdict |
|---|---|---|---|---|---|---|
| mangaplus.shueisha.co.jp (+ API jumpg-webapi.tokyo-cdn.com) | official | 200; API host 404 | no | `Disallow:` (empty), all allowed; API host has no file | title page /titles/100020: 200, JS shell ("We're sorry but MANGA Plus doesn't work properly without JavaScript enabled"); API title_detailV3: 403 Forbidden (nginx), twice | refused |
| www.viz.com | official | 200 | no | list /shonenjump/chapters/ allowed; `Disallow: /manga/`, `Crawl-delay: 2` | One Piece list: 200, chapter links in HTML (ch 1201 down to ch 1); reader ch 1: 200, HTML holds `var pages = 54`, no image URLs; images built by script from assets.viz.com (its robots.txt: 403), not observed | listing-only |
| kmanga.kodansha.com (+ api.kmanga.kodansha.com) | official | 200; API host 200 | no | all allowed but /maintenance, /error/*; API host: only `User-agent: Googlebot Allow: /` | /series: 200, 107 title links; episode page: 200, payload gives "Chapter 1 The Legend Continues", page_count 38, total_episode_count 225, free_episode_count 6; no image URLs; images via API host + a .wasm module, not observed. 5 requests to this host (over the cap of 4 by one) | listing-only |
| shonenjumpplus.com | official | 404 (no rules) | no | no rules; image CDN cdn-ak-img robots: 403 "AccessDenied" (S3), no hook fired | Ichigo 100% atom feed: 200, 170 entries incl. 番外編; 第1話 page: 200, episode-json, 49 `main` pages, `choJuGiga: "baku"`; one image: 200 image/jpeg 760x1200 grayscale, 246,199 bytes, deleted unviewed | readable (caveat: scramble flag; and see Comic Days) |
| comic-days.com | official | 404 (no rules) | no | no rules; image CDN cdn-img robots: 403 "Access Denied" → hook said pause | 第１話 page: 200, 35 `main` pages, baku; one image was served 200 image/jpeg 1127x1600, 473,794 bytes, deleted unviewed | refused (by the hook on the CDN's robots answer) |
| comic-action.com | official | 200 | no (names Google-Extended, GPTBot, OAI-SearchBot, PerplexityBot: Disallow /) | no `*` group, so all allowed; image CDN robots not read | 第1話 page: 200, 8 `main` pages, baku; no image fetched | readable (HTML level; image host unchecked) |
| www.sunday-webry.com | official | 404 (no rules) | no | no rules; image CDN not read | EP.1 page: 200, 36 `main` pages, baku; no image fetched | readable (HTML level; image host unchecked) |
| tonarinoyj.jp | official | 404 (no rules) | no | no rules; image CDN not read | 第1話 page: 200, 38 `main` pages, baku | readable (HTML level; image host unchecked) |
| comic-zenon.com | official | 404 (no rules) | no | no rules; image CDN not read | 第1話 page: 200, 41 `main` pages, baku | readable (HTML level; image host unchecked) |
| www.manga-up.com (JP) | official | 200 | no | `Allow: /` | Ubel Blatt title page: 200, 10 chapter ids; chapter 165: 200, empty slide placeholders plus an end image "作品の続きはすべてアプリで公開中！"; no page images in HTML | listing-only (pages not observed) |
| www.ganganonline.com | official | 404 (no rules) | no | no rules | title 12: 200, chapter labels "Paint.1-3", "Paint.1-2"; chapter 668: 200, __NEXT_DATA__ with 16 page images (signed .webp, /secure/title/12/chapter/668/manga_page/high/...) + 3 ad link images; image not fetched (cap reached) | readable (image file not fetched) |
| comic-walker.com (KadoComi) | official | 200 | no | `Allow: /`; `Disallow: /api/`, `/auth/`, `/?` | episode page: 200, episodes list in JSON (titles, pageCount 32, 36); page data comes from /api/contents/details/episode, a disallowed path | listing-only |
| bookwalker.jp | official | 200 | yes: `User-agent: ClaudeBot Disallow: /` | `*` disallows `/de*/?sample=*` (trial reads) | not fetched: robots | barred |
| global.bookwalker.jp → bookwalker.com | official | 200; bookwalker.com 200 | no | `Disallow: /*?sample*`; bookwalker.com: `Disallow: /api/`, `/cdn-cgi/` | home: 301 to bookwalker.com/migration/; bookwalker.com not fetched | barred (trial path on old host); new host not judged |
| comic.pixiv.net | official | 200 | no (names archive.org_bot, ia_archiver, CCBot: Disallow /) | `Disallow: /images/page/` | home: 200, script shell, no work links in HTML | barred (pages) |
| www.mangahot.jp | official | 200 | no (Bytespider barred; file's comment says other UAs blocked by .htaccess) | `Disallow:` (empty) | home 200; work page z_R0256: 200, promo page, no chapter or viewer links | not judged (no web reader seen) |
| www.azuki.co → www.omoi.com | official | 200; omoi 200 (same rules) | no | account, checkout, sign-up paths only | home: 302 to omoi.com, "Omoi – Read officially licensed digital manga with a monthly subscription app", "Sign In" | not judged |
| comics.inkr.com | official | 200 | no | `Allow: /` (tracking params, /pms barred) | Star Collector title: 200, chapter links; chapter Vol.1 Star 1: 200, "FREE · This is a locked chapter · Unlock" | listing-only |
| pocket.shonenmagazine.com | official | 200 | no | `Allow: /` | not fetched (budget) | not judged |
| mangadex.org / api.mangadex.org | fan scan: aggregator of groups' uploads | 200 / 200 | no | web host `Disallow: /api`; API host `Disallow: /at-home/` (confirmed) | Rurouni Kenshin feed (en): 200, 5 chapters, all external MangaPlus links, pages 0, group "MangaPlus"; group names come with each chapter | listing-only |
| weebcentral.com (+ scans.lastation.us) | fan scan: aggregator (MangaSee's successor, per search) | 200 / 200 | no | `Crawl-delay: 10`, no disallows (both hosts) | series page: 200, 9 latest "Episode N" + full-chapter-list endpoint, no group name seen; chapter page: 200, first page image URL in HTML; image: 200, labeled image/png but a JPEG, 286,211 bytes, deleted | readable |
| tcbonepiecechapters.com (+ cdn.onepiecechapters.com) | fan scan: one group's own site (TCB Scans) | 200 (comments only, no rules); CDN 521 | no | no rules; CDN robots: 521 "error code: 521" | home: chapter links; One Piece 1201: 200, title "One Piece Chapter 1201 \| TCB Scans", 19 image files; one image fetched in error after the 521: PNG 1644x2400, 5,658,054 bytes, deleted | barred (image host's robots unreachable, 5xx) |
| mangabuddy.com | fan scan: aggregator (unverified kind) | 200 | yes: ClaudeBot, anthropic-ai, Claude-Web: Disallow / (Cloudflare managed); `*` Content-Signal ai-train=no | `*` Allow / | not fetched: robots | barred |
| asuracomic.net | fan scan: one group's site (Asura Scans; unverified kind) | 200 | yes: same Cloudflare list as mangabuddy | `*` Allow / | not fetched: robots | barred |
| www.natomanga.com (MangaNato) | fan scan: aggregator (unverified kind) | 200 | no (names DMCAAgent, CopyrightCrawler, ia_archiver etc.) | `Allow: /` | home 200; series page: 403 "Just a moment..." | refused |
| www.mangago.me | fan scan: aggregator (unverified kind) | 200 | no | `Disallow: .xml$`, `/comments/*` | home: 403 "Just a moment..." | refused |
| mangafire.to | fan scan: aggregator (its own words: "Thousands of manga, manhwa and manhua ... updated hourly") | 200 | no | `Disallow:` (empty) | home: 200, 4,751-byte script shell, no links | not judged |
| mangapark.net | fan scan | no answer (curl 000) | n/a | n/a | not fetched | not judged |

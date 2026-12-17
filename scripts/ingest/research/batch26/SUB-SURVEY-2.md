# Subtitle and transcript survey, archives and databases (not streaming sites)

2026-12-17 · survey worker · client `mangamapper-research/1.0 (subtitle survey)`, plain urllib, no cookies · 90 requests logged (requests.log, same folder) plus 13 web searches

## The answer

A plain script can read timed tracks for both test episodes from three places: the GitHub mirror of kitsunekko (Ajatt-Tools/kitsunekko-mirror, through api.github.com and raw.githubusercontent.com; Japanese, and for Kingdom a Japanese plus English file), subf2m.co (English season packs: a Netflix rip for Kingdom, a Crunchyroll rip for ReLIFE), and Subtitle Cat (the original Japanese ReLIFE file). All of Sean's calibration lines were found, at 4 to 14 seconds off his times. OpenSubtitles (both sites and the API), SubDL's files and API, SubSource, Tumblr and Fandom are barred or behind a challenge. Nothing official with captions (YouTube, Tubi, Pluto, RetroCrush) turned up for either title. Crunchyroll's terms could not be read: the page and its archive copy are an empty script shell.

## Sources

| # | source | kind | robots | names an Anthropic agent | key or sign-in | test A (Kingdom 16) | test B (ReLIFE 14) | verdict |
|---|---|---|---|---|---|---|---|---|
| 1 | Ajatt-Tools/kitsunekko-mirror (api.github.com + raw.githubusercontent.com) | mirror | api 404, raw 404; github.com: see call 1 | github.com yes (path Disallows only) | no (unauthenticated API) | yes: 3 versions (A-Destiny ja.srt + ja-en.ass, `[TV].srt`, Netflix ja[cc]) | yes: 2 versions (`ReLIFE.S02E01.srt`, `[Retimed] ReLIFE.S02E01.srt`) | readable |
| 2 | subtitles.ajatt.top (the mirror's catalog page) | mirror front | `Allow: /` | no | no | listed | listed | readable (catalog only; files are row 1's) |
| 3 | subf2m.co (+ its file host isubcdn.com) | general db (Subscene successor) | Disallows only `/subtitles/searchbytitle`; isubcdn: comments, no rules | no | no | yes: English, Netflix WEB-DL rip | yes: English, Crunchyroll rip (HorribleSubs script) | readable |
| 4 | Subtitle Cat (subtitlecat.com) | general db | `Allow: /` | no | no | not searched | yes: Japanese original (`-orig.srt`) | readable |
| 5 | Hugging Face chenrm/anime-subtitles (via datasets-server) | dataset | huggingface.co `Allow: /`; datasets-server 404 | no | no | not found by file name | yes, Chinese only (Popgo fansub) | readable, wrong language |
| 6 | Hugging Face KaraKaraWitch/AnimeSubtitle | dataset | `Allow: /` | no | no | not checked | not checked | readable; first row has speaker lines with no timestamps (untimed) |
| 7 | Kaggle jef1056/anime-subtitles | dataset | 404 | no | listing: none; download: 302 to a signed Google Storage address, no key asked | unknown (files numbered, untitled) | unknown | listing readable; contents not checked |
| 8 | Internet Archive (archive.org search API) | item packs | open (`/control/`, `/report/` only) | no | no | no | no | not carried |
| 9 | GitHub Subtitle-Archival-Initiative/anime-subtitle-archival | mirror | as row 1 | as row 1 | no | no (96 titles) | no | not carried |
| 10 | GitHub wapanese/jp-subtitles-old (jimaku retimed) | mirror | as row 1 | as row 1 | no | no (10 titles) | no | not carried |
| 11 | opensubtitles.org | general db | names ClaudeBot, anthropic-ai, Claude-Web, each `Disallow: /` | yes | — | — | — | barred |
| 12 | opensubtitles.com | general db | robots answered 403 "Just a moment..." | — | — | — | — | challenge |
| 13 | api.opensubtitles.com | API | robots answered 403 `"You cannot consume this service"` | — | key (third-party sources only) | — | — | barred (refused) |
| 14 | SubDL (subdl.com, dl.subdl.com, api.subdl.com) | general db | subdl.com: `Disallow: /*?*`, `/*.zip$`; dl. and api.: `Disallow: /` for `*` | no | free API key (its llms.txt) | — | — | barred (files and API) |
| 15 | SubSource (subsource.net) | Subscene successor | robots answered 403 "Just a moment..." | — | — | — | — | challenge |
| 16 | Addic7ed | general db | only three named bots barred | no | search: no | no (live-action Kingdom 2014/2019 only) | no ("0 results found") | not carried |
| 17 | Podnapisi | general db | DNS failure on www. and bare host | — | — | — | — | could not reach |
| 18 | TVsubtitles.net | general db | 404 | no | — | search.php answered 404 | — | could not reach (search) |
| 19 | kingdom.fandom.com | fan wiki | robots answered 403 "Just a moment..." | — | — | no transcript found by search | — | challenge |
| 20 | Tumblr "Transcribed Anime Scripts" | fan transcripts | names ClaudeBot, anthropic-ai, `Disallow: /` | yes | — | — | — | barred |
| 21 | Anime Characters Database (quote pages) | quotes | TLS error, then two timeouts | — | — | — | — | could not reach |
| 22 | Official free uploads (TMS, Muse, Ani-One YouTube; Tubi, Pluto, RetroCrush) | official captions | not fetched (search results only) | — | — | none found | none found; JustWatch lists it free with ads on Crunchyroll in some regions | not carried (by search) |
| 23 | YIFY-style sites | general db | not tried | — | — | — | — | not tried (films only, unverified) |

Width, where the page says:
- Row 1: 3,670 folders under `subtitles/anime_tv` (git tree, not truncated); the catalog page has 5,161 table rows; README: "updates every 3 hours"; the repository is 4,025,378 KB.
- Row 3: the site does not state a total. The Kingdom page lists Farsi 4, English 2, Arabic 10 and other entries.
- Row 4: "we have 18,068,761 subtitles" (search page). Most files are machine translations; the original is the `-orig.srt` file.
- Row 5: 66,996 files, 11,995,851,485 bytes (README dataset_info).
- Row 7: 103,874,640 bytes; license line "Data files © Original Authors".
- Row 14: "6,147,999 individual subtitle files across 462,545 movies and TV shows" (subdl.com/llms.txt).

## What each file holds

### Test A: Kingdom S1 episode 16

**Row 1, kitsunekko mirror: `(Hi10) Kingdom - 16 (720p) (A-Destiny).ja-en.ass`**
- Japanese and English, ASS, 79,118 bytes, 708 events.
- English: A-Destiny fansub, 282 main lines. Japanese: 280 lines (style `Default-ja`) with speaker names and ruby, like a broadcast caption. Who made the Japanese part is not stated (unverified).
- 3:13 dinner: 03:07.98 "Good work! I made us some dinner." / 03:07.90 「お疲れ ちょうどメシができたとこだぞ」
- 14:45 Cai Ze: 14:38.88 "I, Cai Ou," then 14:41.18 "only serve the strong." / 14:41.23 「強き者にのみ お仕えいたしまするぞ」
- 16:36 numb legs: 16:29.28 "has started to make my legs numb." / 16:29.27 「足が しびれてしもうたではないか」
- The track runs 4 to 7 seconds before Sean's times.
- The folder also holds `Kingdom - E16 [TV].srt` and `キングダム.S01E16.呂不韋.WEBRip.Netflix.ja[cc].srt`. These were not fetched (one file per test episode).

**Row 3, subf2m: `Kingdom.2012.S01E16.JAPANESE.WEB-DL.NF.en.srt`**
- English, SRT, 319 lines. A Netflix retail rip uploaded by "tedi" on 2022-09-22; the page says "Pure Retail NF, Not sync to any versions yet". It came in a 38-file season zip.
- Dinner: 03:06.64 "Good work. I just finished cooking."
- Cai Ze: 14:31.62 "Because I only serve people" and 14:34.21 "who are truly strong."
- Numb legs: 16:22.19 "my legs have become numb from kneeling."
- It runs 6 to 14 seconds before Sean's times.

### Test B: ReLIFE Kanketsu-hen 1 (episode 14)

**Row 1, kitsunekko mirror: `ReLIFE. Kanketsu-hen/ReLIFE.S02E01.srt`**
- Japanese, SRT, 157 cues, made by an unknown hand. Cues are merged up to 12 s long and have slips like 「あなたはは」, which reads as an unedited hand or machine transcription (unverified).
- First three:
  - 00:03.40 「またダメだった」 (rejected again)
  - 00:07.71 (nobody will ever hire me; why did my life become this)
  - 00:20.55 (congratulations; Hishiro asks what for)
- Test subject: 00:24.65 「…被験者第1号に選ばれました」
- Last three:
  - 23:00.20 「俺」
  - 23:17.36 「日代さんが」
  - 23:22.76 「好きだ」 (Kaizaki: I love Hishiro; also the file's last line)

**Row 3, subf2m: `[Moozzi2]_ReLIFE_Kankentsu-hen_-_01_(BD…).Cranchyroll.ass`**
- English, ASS, 357 events, 42,509 bytes. The script title is "HorribleSubs", so this is Crunchyroll's track, retimed to the Moozzi2 disc rip. Uploaded by "Etherious2", 2022-11-12; the page says "Transcript (By listening)", which the file contradicts.
- First three:
  - 00:05.35 "Another rejection."
  - 00:07.51 "What if nobody ever hires me?"
  - 00:13.21 "How did my life turn out like this?"
- Test subject: 00:24.60 "You've been selected as the ReLIFE Laboratory Kanto Branch's first test subject."
- Episode's last story line: 23:22.39 "I'm in love with her." (Kaizaki, italics)
- Last three (the after-credits preview skit):
  - 23:34.77 "But that's just her way of showing her affection!"
  - 23:36.87 "Then let me call you four—"
  - 23:38.64 "Don't you dare."

**Row 4, Subtitle Cat: `[Retimed] ReLIFE.S02E01-orig.srt`**
- Japanese, SRT, 327 lines, 27,675 bytes. It has speaker names and ruby, like a broadcast caption, retimed by an unknown hand. It is near-certainly the same file as row 1's `[Retimed] ReLIFE.S02E01.srt` (27,678 bytes; not compared).
- First three:
  - 00:05.65 「（日代）またダメだった」
  - 00:07.71 「もうこのまま どこも採用してくれないんじゃ」
  - 00:13.25 「私の人生 どうして こうなってしまったんだろう」
- Test subject: 00:24.65–00:30.77.
- Love line: 23:32.40 「好きだ」, about 10 s later than the other two.
- Last three (the preview skit):
  - 23:44.98 (it's her way of being friendly)
  - 23:46.69 (Yoake: then I'll call her braids too)
  - 23:48.44 「やめてください！」

**Row 5, Hugging Face chenrm:** Chinese (Popgo fansub, PopSub 2018-04-27), 364 events. Not calibrated because it is the wrong language.

## Recipes for the readable sources

**Row 1, kitsunekko mirror (Japanese, some bilingual)**
1. `GET https://api.github.com/repos/Ajatt-Tools/kitsunekko-mirror/contents/subtitles` gives the `sha` of `anime_tv` (also `anime_movie`, `drama_tv`, `unsorted`).
2. `GET https://api.github.com/repos/Ajatt-Tools/kitsunekko-mirror/git/trees/{anime_tv_sha}` gives 3,670 folders and their shas in one call.
3. `GET https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/subtitles/anime_tv/{folder}/.kitsuinfo.json` gives `anilist_id`, `english_name`, `japanese_name` (Kingdom 12031; ReLIFE Kanketsu-hen 98635). Use it to match on AniList id, not on name.
4. `GET https://api.github.com/repos/Ajatt-Tools/kitsunekko-mirror/git/trees/{folder_sha}` lists the files.
5. `GET https://raw.githubusercontent.com/Ajatt-Tools/kitsunekko-mirror/main/subtitles/anime_tv/{url-encoded folder}/{url-encoded file}`.
- Bulk alternative, the README's own words: `git clone --depth 1 "https://github.com/Ajatt-Tools/kitsunekko-mirror.git"`.

**Row 3, subf2m (English and many others)**
1. `GET https://subf2m.co/subtitles/{slug}`. Subscene-style slugs, for example `kingdom`, `relife-kanketsu-hen`. The site search `/subtitles/searchbytitle` is disallowed, so a slug must come from elsewhere.
2. Read the links `/subtitles/{slug}/{language}/{id}`. `GET` one for release info, file count and production type.
3. `GET https://subf2m.co/subtitles/{slug}/{language}/{id}/download` returns 302 to `https://isubcdn.com/subtitles/{language}/{yyyy}/{n}/{n}/{slug}_{language}-{id}.zip?md5={token}&expires={epoch}`. `GET` that address for a zip, usually a whole season.

**Row 4, Subtitle Cat (original-language file)**
1. `GET https://www.subtitlecat.com/index.php?search={query}` lists `subs/{n}/{name}.html`.
2. `GET https://www.subtitlecat.com/subs/{n}/{name}.html`. The original language is in `translate_from_server_folder('{lang}', '{name}-orig.srt', '/subs/{n}/')`.
3. `GET https://www.subtitlecat.com/subs/{n}/{name}-orig.srt`. The other languages on the page are machine translations, so do not use them.

**Row 5, Hugging Face via datasets-server (Chinese only, for the record)**
- `GET https://datasets-server.huggingface.co/filter?dataset=chenrm/anime-subtitles&config=default&split=train&where="filename" ILIKE '%{term}%'&length={n}`
- The `data` column holds the whole file text.

## Crunchyroll's terms

No quotes; the text was not read.
- `https://www.crunchyroll.com/robots.txt` (200) names no Anthropic agent and does not disallow `/tos`.
- `https://www.crunchyroll.com/tos` answered 200, but the body is a Gatsby shell. Its only visible text is the title "Crunchyroll Terms of Use"; the terms load from script files.
- A guessed page-data address, `https://www.crunchyroll.com/tos/page-data/index/page-data.json`, answered 404.
- The archive copy, `https://web.archive.org/web/20261213035843id_/https://www.crunchyroll.com/tos/` (labeled an archive), is the same shell.
- I did not download the script bundle that holds the text (`/tos/component---src-pages-index-js-79a1ec3eb1c5012c2344.js`), because it is executable.
- One web search found no first-party wording. Netflix's "robot, spider, scraper" clause turns up in its place; it is not Crunchyroll's.
- What would settle it: Sean opens https://www.crunchyroll.com/tos in his Chrome and it is read there, or Sean gives a go to read that script file as text.

## Refusals and stops (page just before, page that refused)

| host | page just before | page that refused, and how |
|---|---|---|
| opensubtitles.org | none (first request; listed in the brief) | https://www.opensubtitles.org/robots.txt: names ClaudeBot, anthropic-ai, Claude-Web with `Disallow: /` |
| opensubtitles.com | https://www.opensubtitles.org/robots.txt | https://www.opensubtitles.com/robots.txt: 403, Cloudflare "Just a moment..." |
| opensubtitles.com, archive | https://www.opensubtitles.com/robots.txt | https://web.archive.org/web/2026id_/https://www.opensubtitles.com/en/consumers: 403. The archive holds the challenge page itself ("Just a moment... Enable JavaScript and cookies to continue"), and the CDX index lists no 200 capture |
| api.opensubtitles.com | none (first request) | https://api.opensubtitles.com/robots.txt: 403 `{"message":"You cannot consume this service"}` |
| subsource.net | none (first request) | https://subsource.net/robots.txt: 403, "Just a moment..." |
| dl.subdl.com, api.subdl.com | https://subdl.com/llms.txt | https://dl.subdl.com/robots.txt and https://api.subdl.com/robots.txt: `User-agent: *` / `Disallow: /` |
| kingdom.fandom.com | https://www.kaggle.com/api/v1/datasets/list?search=anime+subtitles (same batch) | https://kingdom.fandom.com/robots.txt: 403, "Just a moment..." |
| www.tumblr.com | web search result https://www.tumblr.com/transcribedanimescripts/tagged/asks | https://www.tumblr.com/robots.txt: ClaudeBot and anthropic-ai `Disallow: /` |
| podnapisi.net | none | https://www.podnapisi.net/robots.txt and https://podnapisi.net/robots.txt: DNS "nodename nor servname provided" |
| animecharactersdatabase.com | web search result https://www.animecharactersdatabase.com/kr/quotesbyrecent.php | https://www.animecharactersdatabase.com/robots.txt: TLS decode error, then timeout, then timeout after a 2-minute wait |
| tvsubtitles.net | https://www.tvsubtitles.net/robots.txt (404) | https://www.tvsubtitles.net/search.php?q=kingdom: 404 |

## Requests per host (from requests.log, 90 lines)

| requests | host |
|---|---|
| 14 | api.github.com |
| 10 | huggingface.co |
| 8 | archive.org |
| 7 | subf2m.co |
| 6 | raw.githubusercontent.com |
| 5 | web.archive.org |
| 4 each | subtitlecat.com, kaggle.com, datasets-server.huggingface.co |
| 3 each | crunchyroll.com, animecharactersdatabase.com, addic7ed.com |
| 2 each | tvsubtitles.net, subtitles.ajatt.top, subdl.com, isubcdn.com |
| 1 each | github.com, tumblr.com, www.podnapisi.net, podnapisi.net, opensubtitles.org, opensubtitles.com, api.opensubtitles.com, subsource.net, kingdom.fandom.com, dl.subdl.com, api.subdl.com |

Every host stayed under its cap. The `#n` counters in the first two batches repeat because they ran in parallel; the line count is the true total.

## Judgment calls (for Sean to overrule)

1. **GitHub.** github.com's robots names ClaudeBot, Claude-User and Claude-SearchBot in a group with Disallows only on paths (`/*/raw/`, `/*/tree/`, `/search$`, …), not on `/`.
   - I read the brief's rule as a stop for github.com's pages and made only its robots request there.
   - I used api.github.com and raw.githubusercontent.com, whose robots answer 404. This matches the project's own reading (CLAUDE.md, "Where this project differs"): a file naming ClaudeBot bars crawling the pages, not the site's channel for programs.
2. **Mirrors of barred sites.** kitsunekko.net and jimaku.cc are closed to agents. Their GitHub mirrors (rows 1 and 10) and Subtitle Cat's copy of a kitsunekko file (row 4) carry the same files by another door. I read them because the brief named these searches, but the call on using them in the catalog is Sean's.
3. **One file per test episode per source.** For the mirror I took the A-Destiny ja-en.ass because it holds both languages. subf2m serves season zips, so each zip was one download; only the test episode was extracted and read, and the zips were deleted unread otherwise.
4. **My slip: robots order on isubcdn.com.** The first subf2m download followed a redirect to isubcdn.com before I had read that host's robots. I read it right after (comments only, no rules), then changed my client to stop at any cross-host redirect. The second file was fetched after the robots read.
5. **My slip: ACDB retry timing.** My first retry came 42 s after the TLS error, not 2 minutes. The proper retry after 2 minutes also timed out, and I stopped there.
6. **Kaggle.** The download answered with a 302 to storage.googleapis.com without asking for a key. I did not follow it (another host, robots not read), so whether those files are timed is unverified.
7. **Kind 3 is from search results only.** No official channel page was fetched, and neither title turned up as free full episodes. Reading any caption panel would be done in Sean's browser.
8. **Not tried:** YIFY (films only, unverified), Kitsu, TMDB, kitsunekko, jimaku, animetosho (closed per the brief), and the other Hugging Face anime datasets (AConsApart DialoGPT, gmongaras, mabzak, Fishball02, cilyy CN). Their names point to dialogue text or Chinese tracks.

Sources from web search (leads, not read by the client):
- [JustWatch, Kingdom S1](https://www.justwatch.com/us/tv-show/kingdom-2012/season-1)
- [JustWatch, ReLIFE (Slovakia)](https://www.justwatch.com/sk/seri%C3%A1l/relife)
- [ANN on the TMS YouTube channel](https://cdn.animenewsnetwork.com/interest/2019-04-24/tms-entertainment-opens-anniversary-youtube-channel-with-over-100-classic-anime-episodes/.146076)
- [OpenSubtitles help, About the API](https://opensubtitles.tawk.help/article/about-the-api)
- [Netflix Terms of Use](https://help.netflix.com/legal/termsofuse)

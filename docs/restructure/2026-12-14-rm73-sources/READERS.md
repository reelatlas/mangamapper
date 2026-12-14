# RM73, second pass: the reader sites, the extension repos, the databases

Status: wave 0 written 2026-12-14; wave 1 out the same hour. Nothing is adopted or dropped by this pass.

## Why

My words, 2026-12-14: "found a database index that categorizes anime/manga by type: https://everythingmoe.com/ so
here we can likely find a bunch of manga readers we can go through ... quite a few of the readers have all sorts of
series so please go through quite a few and see what you can find out". Also: "saw
https://tachimanga.app/help/guides/extensions_guide.html someone mentioning for ways to scrape with scripts
possibly", and of MangaFire, "seems to have a huge catalog". On paying: "i want to avoid paying for now". On my
browser: "if you need to borrow my browser so you can canvas and get a sense im actually okay with that".

The first pass (`SOURCES.md`, report 04) found one reader that answers a script with whole runs (MangaKatana) and
tried twenty sites. The index lists 92.

## What was read before any agent ran (the session, plain client)

- **everythingmoe.com answers a plain fetch.** Its manga section lists 92 sites, each with the index's own tags
  (Official Rips, Mostly Scans, Raws, Licensed, Scanlator Hub, Multi Language, Modern interface); its database
  section lists 44. My browser is not needed for it
- **The Tachimanga page is a guide to writing a reader extension** (Kotlin, OkHttp, JSoup): the app reads each site
  through a small open-source parser. The lead is the repositories of those parsers, which say for each site where
  its chapter list sits and how it is read
- **TV Tokyo's robots file** disallows `anthropic-ai`, `GPTBot`, `ChatGPT-User`, `CCBot`, `Google-Extended`,
  `cohere-ai` from the whole site, and allows every other agent
- **cal.syoboi.jp's robots file** names no Anthropic agent. For every agent: a crawl delay of 60 seconds, and
  `/db`, `/json`, `/rss`, `/find`, `/tid/*/summary` and `/tid/*/time*Filter` disallowed. A title's own page is not
  in the list

## The questions

1. Which reader sites on the index answer a plain client with a whole numbered chapter list, and with the page
   images, for the seven test series of the first pass
2. What the open-source reader extensions show about how each site is read, and which sites share one engine
3. Whether any site in the index's database section gives a chapter's title, date or volume, or which chapters an
   episode adapts, by an API or a dump
4. Whether the Media Arts Database's records can be given chapter numbers for three series (the test I agreed to
   before RM78's design)

## The lineup (standard depth: workers, then a checker on what a verdict rests on)

| # | piece | role, model | sites or source |
|---|---|---|---|
| 11 | readers A | worker, Sonnet 5.5 | comix.ws, mangadot.net, mangafire.to, atsu.moe, mangaball.net, toonkotsu.com, mangago.me |
| 12 | readers B | worker, Sonnet 5.5 | mkissa.to/manga, chikari.moe, onisaga.com, mangak.io, xcomic.me, webnex.cc, mangataro.org, proxy.cubari.moe |
| 13 | readers C | worker, Sonnet 5.5 | mangavyvy.com, likemanga.ink, toonz.to, mangacloud.org, swarm.ws, mangahub.io, comico.moe, mangastash.org |
| 14 | readers D | worker, Sonnet 5.5 | fanfox.net, mangafreak.me, reimanga.net, mangade.io, komix.to, mangatown.com, mangahome.com, demonicscans.org |
| 15 | readers E | worker, Sonnet 5.5 | app.ninekon.com, mangapill.com, mangakawaii.fr, oriyami.com, mgeko.cc, justmanga.cc, mangascroll.app, manga-bay.biz |
| 16 | readers F | worker, Sonnet 5.5 | mangaberri.com, mangacherri.com, readmanga.cc, manga-doom.com, mangaread.org, aquamanga.io, todaymanga.com, danke.moe, hachirumi.com, silentquill.net, mangasushi.org |
| 17 | raws A | worker, Sonnet 5.5 | spoilerplus.sc, klto9.com, hachiraw.win, mangaraw4u.com, nicomanga.com, rawsakura.org, nihonkuni.com |
| 18 | raws B | worker, Sonnet 5.5 | mangaraw.org, mangaraw.best, weloma.art, rawlazy.io, raw1001.net, rawfree.me, baozimh.org, twbzmg.com |
| 19 | the extension repos | worker, Opus 5.5 high | the open-source reader-extension repositories on GitHub |
| 20 | the databases | worker, Opus 5.5 high | the index's database, wiki, tools and schedule sections |
| 21 | the Media Arts Database test | worker, Opus 5.5 high | MADB Lab's endpoint and dumps: Naruto, Kenichi, Space Adventure Cobra |
| 22 | the check | checker, Opus 5.5 | every site a worker calls usable, its counts fetched again |

Sonnet 5.5 for the eight probes: a status code and a count, read by a script and checked by a script before the
reply, then by the checker (the depth log's row for a narrow read a checker covers; the trial I agreed to on
2026-12-13 for script-checked inventories). Opus 5.5 for the three that read and judge.

**Left out, and why.** The licensed stores (Bookwalker, Kobo, MANGA Plus, Coolmic, Omoi, JP Book Store, Pixiv
Comics, INKR, MangaPlaza, Manga Mirai): reports 01 and 02. Sites for one genre or for Korean and Chinese comics
only (yaoi.me, Yaoiscan, Dynasty, Lilymanga, Zinmanga, ManhuaPlus, GodaComic, ManhuaBuddy, Manhua Hot). Read in the
first pass: Weeb Central, MangaKatana, Manganato.gg, MangaDex, RawOtaku, Rawdevart, Rawkuma, SenManga. MangaFire is
read again on my note, at its series pages.

## The budget

| wave | estimate | actual |
|---|---|---|
| 1, eleven workers | 150 calls a worker, gathering stopped at 120; 1.9 million agent tokens; 25 minutes | |
| 2, one checker | 80 calls; 0.2 million; 10 minutes | |
| the session | 10 % of its window | |

The week stood at 41 % used when the card was written (Fable 59 % of the week), read by the gauge.

## The brief every reader worker gets (11 to 18)

1. **The goal.** For each site in your list, find out whether a plain script can read from it a whole numbered
   chapter list, and the page images, for seven series: Naruto, One Piece, Bleach, History's Strongest Disciple
   Kenichi, Sket Dance, Space Adventure Cobra, InuYasha. (Raws workers search by the Japanese titles too:
   NARUTO -ナルト-, ONE PIECE, BLEACH, 史上最強の弟子ケンイチ, SKET DANCE, コブラ, 犬夜叉.)
2. **Ruled out.** Any site not in your list. A headless browser, or anything that runs a site's scripts. Adult
   sections and adult titles. Keeping pages of manga: one image a site is fetched to see that it loads, measured
   (status, bytes, width and height if cheap), and deleted.
3. **Files to read.** None in the repo. The site list in this brief is all you need.
4. **The method.** Per site, in this order, at least 2 seconds between requests to one host and at most 25
   requests a site: `robots.txt` first (if it disallows every agent from the paths you would read, record that
   and stop at that site); the home page; a search or the series page for each test series; one chapter page; one
   image. Read with `curl` and its own default client name, nothing added to it. For each series found: how many
   chapters the list holds, the first and last number, the gaps in the numbering (worked out by a script from the
   saved page, never by eye), whether it gives chapter titles, volumes, and dates (and whether the dates are
   upload days or release days). Note what the page says about who runs the site, any terms page (quote it), and
   the engine or theme if the page source names one. Every figure you report comes from a saved page, and you say
   which.
5. **The output**, in `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/<your worker number>/`:
   `pages/` (every page fetched, as fetched), `scripts/` (yours, apart from the pages), `sources.md` (every URL
   fetched, its status and bytes), and `rows.jsonl`, one JSON object a line, three kinds:
   - `{"kind":"site","site":"<host>","url":"…","robots":"<what it says for every agent, in a few words>","home_status":200,"answers_plain":"yes|partly|no","refusal":null or {"before":"<url>","refused":"<url>","how":"<status and page title>"},"js_needed":"none|lists|images|both|unknown","platform":"<engine or theme the source names, else unknown>","terms":"<url and quote, or none found>","verdict":"usable|cross-check|skip","why":"<one line>"}`
   - `{"kind":"series","site":"<host>","series":"Naruto","page":"<url>","found":true,"count":0,"first":"1","last":"700","gaps":"none or the missing numbers","titles":true,"volumes":false,"dates":"upload|release|none","lang":"en"}`
   - `{"kind":"image","site":"<host>","chapter_page":"<url>","images_in_source":0,"image_status":200,"bytes":0}`
   `usable` means whole numbered lists for most of the series and readable without scripts; `cross-check` means it
   answers and holds some; `skip` means refused, gone, empty without scripts, or disallowed by its robots file. No
   label the page does not carry. Before you reply, this must exit 0:
   `python3 -I /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/check_rows.py <your rows.jsonl> <your sites, comma-separated, as hosts>`
6. **The budget.** 150 tool calls; stop gathering at 120 and write.
7. **Safety.** Downloads in `pages/`, scripts in `scripts/`, Python run with `python3 -I`. Nothing personal in any
   request. No bot check, captcha, login or paywall is passed: a page that refuses (a 403, a challenge page, a
   captcha, a sign-in) is recorded as refused with the page you were on just before and the page that refused,
   and is never tried another way: no other client name, no mirror, no cached or archived copy, no other domain of
   the same site. Nothing posted, no account made. The repo is read and never written.
8. **The reply.** The report as text, at most 1,500 words, the answer first (a table: site, verdict, what it
   holds, why), then ten lines: the answer; the three strongest findings with their evidence; what could not be
   reached, each with the page before and the page that refused, and what getting in would take; the tool-call
   count; the file paths written. Text I will read is in my voice ("I", "my calls"), never "he".

## Brief 19: the extension repos

1. **The goal.** Find the public repositories that hold reader extensions for Tachiyomi, Mihon, Tachimanga and
   their kin, and report what they show about reading a manga site by script: which sites they cover, which
   shared engines (multi-site themes) many sites run on, and for the sites below how the extension gets a chapter
   list and the page images (a plain page, a JSON endpoint, a token it has to compute).
2. **Ruled out.** Running any extension or app. Fetching the reader sites themselves (other workers do). Any
   method the code shows for getting past a bot check: name that it exists, do not describe how.
3. **Files to read.** `docs/restructure/2026-12-14-rm73-sources/reports/04-scan-readers.md` (what the first pass
   tried). Start from https://tachimanga.app/help/guides/extensions_guide.html and https://github.com/tachimanga.
4. **The method.** GitHub's pages and raw files by `curl` with its own client name, or the `gh` command's read
   calls. Sites to look up: MangaFire, MangaKatana, MangaDex, Weeb Central, Comix, Mangadot, Atsumaru, Mangaball,
   MangaPill, MangaHub, Mangago, MangaTown, Fanfox, MangaFreak, Cubari, Rawkuma, KLZ9 or KT9, SenManga, Nicomanga,
   Rawdevart. Every claim names the file and line it was read on, with the repository's commit.
5. **The output**, in `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/19/`: `claims.csv` (claim,
   URL of the file and line, exact words or code, date read), `sources.md`, `pages/`, `scripts/`.
6. **The budget.** 150 tool calls; stop gathering at 120 and write.
7. **Safety.** As brief 11 to 18, item 7.
8. **The reply.** The report as text, at most 1,500 words, the answer first: a table of engines with how many
   sites each serves, and a table of the named sites with how each is read. Then the ten lines of item 8 above.

## Brief 20: the databases

1. **The goal.** For each site in the database section of https://everythingmoe.com/section/database (and any
   site in its wiki, tools and schedule sections that holds per-chapter or per-episode facts), find out whether it
   gives: a manga's chapter list with titles, dates or volumes; an episode list with titles and air dates; or
   which chapters an anime episode adapts. And whether it offers an API or a dump, and what its terms say about
   automated reading.
2. **Ruled out.** MyAnimeList, AniList, MangaUpdates, AniDB, Kitsu, Anime-Planet, Shikimori, Anime News Network
   and Comick: read in the first pass (`reports/08-databases-apis.md`, `reports/05-mapping-sources.md`). Sites for
   novels, games, music, characters or doujin.
3. **Files to read.** Those two reports, for what is already known.
4. **The method.** `curl` with its own client name; a site's `robots.txt` and terms first; one test title each
   (Naruto, and Kenichi where a second is needed). Quote terms exactly.
5. **The output**, in `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/20/`: `claims.csv`,
   `sources.md`, `pages/`, `scripts/`.
6. **The budget.** 150 tool calls; stop gathering at 120 and write.
7. **Safety.** As brief 11 to 18, item 7.
8. **The reply.** As brief 19, the answer a table: site, what it gives per chapter and per episode, API or dump,
   terms, verdict.

## Brief 21: the Media Arts Database test

1. **The goal.** Find out whether the Media Arts Database's magazine-contents records can be turned into a
   numbered chapter list for three series: Naruto, History's Strongest Disciple Kenichi (史上最強の弟子ケンイチ),
   and Space Adventure Cobra (コブラ). For each: how many entries it holds, the first and last issue, how many
   carry a chapter title, and where putting them in issue order fails to give the chapter number (a week off, a
   double issue, a special, a one-shot, a two-chapter issue, a missing issue). Check the numbering you derive
   against an independent numbered list with titles (the Japanese Wikipedia's volume lists, or the publisher's
   book pages where they answer) at twenty chapters spread through each run, and say how many agree.
2. **Ruled out.** Writing to any database of ours. Reading manga pages. Guessing a number where the order breaks:
   list the break.
3. **Files to read.** `docs/restructure/2026-12-14-rm73-sources/reports/03-libraries-archives.md`, section 1 (the
   endpoint, the classes, the documented queries, the limits and the credit line).
4. **The method.** MADB Lab's SPARQL endpoint or its dumps (https://github.com/mediaarts-db/dataset), at least 3
   seconds between calls; `curl` with its own client name. Every count is a query's or a script's output, saved.
   Also read the dataset's Releases page and say whether a release holds contents records later than 2017.
5. **The output**, in `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/21/`: one CSV a series
   (issue, cover date, title in the record, chapter title, pages, the number you derive, a flag where the order
   breaks), `claims.csv`, `sources.md`, `queries/`, `scripts/`.
6. **The budget.** 150 tool calls; stop gathering at 120 and write.
7. **Safety.** As brief 11 to 18, item 7; a dump goes in a folder of its own.
8. **The reply.** As brief 19, the answer a table: series, entries, titled, numbered by order without a break,
   breaks by kind, agreement at the twenty checked.

## As it ran

(written as each wave closes)

# RM73, second pass: the reader sites, the extension repos, the databases

Status: gathered and checked 2026-12-14. Nothing is adopted or dropped yet: my calls are at the foot.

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
| 1, eleven workers | 150 calls a worker, gathering stopped at 120; 1.9 million agent tokens; 25 minutes | 37 to 79 calls a worker; 1.35 million (the eight probes 0.83, the three readers 0.52); 16 minutes, the longest worker |
| 2, one checker | 80 calls; 0.2 million; 10 minutes | 42 calls; 0.08 million; 7 minutes |
| the session | 10 % of its window | 9 % to 36 %, with the 53 points, the label calls and the conversion in the same sitting |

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

Each worker's report, rows, sources and scripts: `readers/<number>/` (`findings.md` first). The table of all 65
sites is built by `readers/build_table.py` from the workers' rows and their saved robots files (`readers/readers.json`).
The pages they fetched were not kept. A claim the checker read is marked (checked).

### What the 65 reader sites gave

9 were called usable, 22 a cross-check, 34 a skip. Then two things took sites off the list.

**21 of the 65 name Anthropic's agents in their robots file** (`ClaudeBot`, `anthropic-ai`, `Claude-Web`, four also
`Claude-User`), the wall TV Tokyo set. The brief did not make that a stop, and the workers read on under curl's own
name until the session's table showed it. Among them: atsu.moe (whole lists for six of the seven, and pages),
webnex.cc, xcomic.me, mangak.io, mangastash.org, mangadot.net, mangataro.org, reimanga.net, comico.moe,
nihonkuni.com, rawfree.me. They are off for an agent: my call 6.

**Readers that stand: they answer a plain script, their robots file names no Anthropic agent (checked for the first six)**

| reader | chapter lists, of the seven test series | pages by a plain script | what else |
|---|---|---|---|
| MangaKatana (first pass) | six whole; Cobra to volume 10 | yes | the extension's code confirms plain pages, and that it sometimes answers an empty page |
| mangafreak.me | six: Naruto 1 to 700, One Piece to 1201, Bleach 687, Kenichi 1 to 583, Sket Dance (180 missing), InuYasha 559 (checked; a worker had Kenichi as absent). A "Cobra: The Space Pirate", 28 chapters, not checked | yes: 53 images in the page, one loaded (checked) | a title on 693 of Naruto's 700 rows, a date on each |
| mangaread.org | Naruto, Kenichi, InuYasha whole (checked); Bleach 1 to 687; One Piece with 265 numbers missing (checked; a worker had it as absent) | yes | titles and dates on Naruto; robots bars `/WP-manga/` only |
| readmanga.cc | Naruto, One Piece, Bleach, Sket Dance, no whole number missing (checked for two) | yes | its terms forbid "Excessive automated scraping" (checked) |
| mangapill.com | all seven (checked for four; Cobra's 17 is 17.1 and 17.2) | no: the image host answers 403 (checked) | "Chapter N" only |
| swarm.ws | all seven, many scan groups and languages on one page | no: scripts | One Piece's page stops at a cap of 10,000 entries, so it shows 697 to 1201 only (checked) |
| mangavyvy.com | six, with titles, volumes and dates (checked for two) | no: every chapter link leaves for another site | "does NOT own or host any content" (checked) |
| fanfox.net, mangatown.com, mangahome.com | one family, the same gaps on each: lists with titles and volumes | no: scripts, or the image host answers 403 | fanfox puts Kenichi and Cobra behind an age notice |
| manga-doom.com | six, with gaps | no | |
| raw1001.net, mangaraw.best, spoilerplus.sc, mangaraw4u.com (Japanese) | One Piece whole on each; Naruto on mangaraw.best with 19 missing | raw1001 and mangaraw4u yes | no Japanese copy of Kenichi, Cobra or InuYasha on any raw site that answers |
| twbzmg.com (Chinese) | five, with gaps, volumes and chapters mixed | yes | |

**Closed to a script, by the site's own design** (the extension code names a signed token, encryption or a captcha
step; named, never read for how): MangaFire, Comix, MangaHub, Mangago, KLZ9, Nicomanga. **A bot check at the door:**
mangaball.net, toonkotsu.com, mangago.me, mangahub.io, komix.to, onisaga.com, silentquill.net, manga-bay.biz,
toonz.to. **Robots disallows every agent:** mangacloud.org, mangaraw.org. **Its terms forbid scraping:** oriyami.com
(three whole lists), mangak.io. **Gone or moved to another name:** likemanga.ink, justmanga.cc, app.ninekon.com.
**Nothing of ours:** the four scan groups' own sites, mangacherri.com, weloma.art, nicomanga.com.

### The extension repos (worker 19)

- **My lead goes to one project:** Keiyoushi (`github.com/keiyoushi/extensions-source`, Apache 2.0), the home of the
  parsers since Tachiyomi's own repository was archived in January 2024. Tachimanga has no repository of its own
- **1,728 extensions, 2,838 sources, 150 language codes** (English 594, Japanese 210). 753 run on one of 87 shared
  engines: Madara 223 sites, MangaThemesia 107. One reader written for an engine reads every site on it
- **It explains the first pass's empty pages:** Sen Manga, Rawdevart and Raw Otaku serve their lists from JSON
  addresses the code names; Weeb Central and Rawkuma are plain pages behind a bot check at the door
- **MangaDex:** the extension sends a client name of its own; the first pass sent Python's default and its image
  was refused. Not settled: my call 10

### The databases (worker 20)

- **No site on the index says which chapters an episode adapts**
- **Notify.moe:** a free API, no key, with every episode's Japanese title and air time and each show's Syoboi id;
  its terms say "Please use the API instead" of scraping. Naruto 1: 「参上！うずまきナルト」, 2002-10-03
- **Yomoru:** where each anime season ends in the manga, with a confidence word and a method close to ours (copies of
  one list count once); by season, not by episode; 956 series; one person with AI tools. A cross-check
- **MangaBaka and Kuroiru** carry MangaUpdates' adaptation text word for word (MangaBaka's own schema says so): one
  source with MangaUpdates. MangaBaka's value is its cross-ids and a daily dump; its data is CC BY-NC-SA 4.0
- **Refused, not tried another way:** anibase.net, LiveChart, Hoshika, Kurozora, SIMKL, aniSearch

### The Media Arts Database test (worker 21)

| series | entries held | printed chapter numbers | right at 20 check points: by printed number and order | by order alone |
|---|---|---|---|---|
| Naruto | 722 (699 chapters; chapter 63 missing) | 621, from chapter 76 on | 19 | 2 |
| Kenichi | 582 (chapters 239 and 256 missing) | 580 | 20 | 8 |
| Space Adventure Cobra | 155 of 157 instalments, Jump's run only | none | cannot be numbered | |

- **It works as the base list to 2017 for a series whose magazine printed its chapter numbers,** with order
  filling between two printed numbers and a span that does not land left unnumbered. By order alone one missing
  chapter shifts every later number
- **The first pass was wrong twice:** "most entries carry no chapter number" (true of Cobra and Naruto's first 75
  only), and the dumps are not frozen (30 releases, the latest 2026-11-20)
- **The contents are in no dump.** They are reached through the live endpoint only, which answered every query in
  under two seconds. The last contents record is dated 2017-12-01
- **The sort key is the magazine's volume number and issue number,** never the cover date
- **The National Diet Library's volume contents** gave chapter titles for Kenichi's later volumes: a second source
  worth its own look

### The check (worker 22, blind)

30 claims on six readers: 20 confirmed, 6 corrected, 2 wrong, none unreached. The two wrong were both "not on the
site" where a search had missed: mangafreak.me holds Kenichi, mangaread.org holds One Piece. The session read each
correction in the checker's saved pages.

### What the briefs got wrong

- **A robots file that names Anthropic's agents was not made a stop.** The brief said to read what the file says
  for every agent. 21 sites named them and were read
- **"Not on the site" was reported where a search had not found a title.** The brief's row took a yes or a no; it
  now needs a third answer, not located
- **The first pass's two findings on the Media Arts Database** were given to worker 21 as claims to test, not as
  given, and both fell

## My calls, as answered 2026-12-14

Numbered on from the five put to me the same day (`../2026-12-12-rm58/wave4b.md`, and `SOURCES.md`).

**My words.** "6 can we try to see if we can scan anything even though it says off or did we already try? / 7 yes /
8yes / 9 yes / 10 yes / 11 whatever is the bet optimal practice here for how we get data i wil ldefer to your
reocmmend ye".

6. **The 21 sites that name Anthropic's agents.** My question was whether we could still scan them. The answer:
   they were already read, before the robots lines were seen, and what each holds is in `readers/readers.json` and
   the workers' reports (atsu.moe: six whole lists and pages; webnex.cc: lists for all seven; xcomic.me, mangak.io
   and mangadot.net: totals for all seven; mangastash.org: four lists; reimanga.net: Kenichi, Sket Dance and a
   60-chapter Cobra). The session does not send agents back to a site that names Anthropic's agents; I can open
   any of them myself. What that costs: nothing the standing readers lack for six of the seven series; for Cobra,
   MangaDex holds it whole (call 10)
7. **Ruled: adopted as reading copies,** each fact storing "scan reader" as its kind of source: MangaKatana,
   mangafreak.me, mangaread.org, readmanga.cc for pages; mangapill.com, swarm.ws and the fanfox family to
   cross-check a numbering. Used when RM78's source kind exists
8. **Ruled: Notify.moe's API** for episode titles, air times and Syoboi ids
9. **Ruled: the Media Arts Database is the base chapter list to 2017,** by printed number and order, for a series
   whose magazine printed its numbers; a part of RM78's design
10. **Ruled, and run:** one MangaDex page image under the project's own client name (`lib/request.ts`):
    the at-home call 200, 52 pages listed, the image 200, `image/jpeg`, 155,494 bytes, not kept. The first pass's
    403 was the client name. MangaDex is a reading copy wherever it holds the chapters (Kenichi and Cobra whole)
11. **A converted continue point, frozen or released: I defer to the recommendation.** It is folded into RM78:
    once an episode's chapters are rows with a kind, the walk reads every fact a hand-set point was set for (a
    skip, a chapter stopped part-way), so no point is set by hand and the healer owns them all. Until then the
    converted rows stay as they are, and the census lists any that drift

## After my answers: the sites kept for my own hand, and what Fandom's robots file says (2026-12-14, later)

**My words.** "ok sounds good w 6 if we need help verifying data and none of the others work keep those in mind so i
can go through and check them manual and let you know what i find but ya wont scrape them sounds good". On Kenichi's
wiki: "no sending notes to admins will take too much time and not be sustainable however if we cannot validate in
any other way that is something we can suggest when the time comes ... yes try to throug hte wiki or just browser
or you can take control of my browser too to see what is viable". On call 11: "sounds good".

**Ruled.**

- **The 21 sites are mine to check by hand,** when a fact cannot be verified any other way: the session names the
  site and the page, I read it and say what I found. No agent reads them
- **A note to a wiki's admins is a last resort,** suggested only when nothing else can verify a thing
- **Call 11 as recommended:** hand-set continue points retire with RM78

**Found: Fandom's robots file names `ClaudeBot`.** Read in my Chrome (a plain fetch of the file is refused, 403):
`kenichi.fandom.com/robots.txt` disallows the whole site to `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `CCBot`,
`ClaudeBot`, four of xAI's and two of Meta's. It does not name `anthropic-ai`, `Claude-Web` or `Claude-User`. For
every other agent it allows `/api.php` by name and disallows `/wiki/Special:` and the user and template pages.

**What the session did with that, and its reading, put to me as call 12.** `ClaudeBot` is Anthropic's crawler that
gathers pages for training. `Claude-User` is the name for a fetch a person's own Claude makes for them, and Fandom
left it out while naming OpenAI's equivalent, `ChatGPT-User`. The session's reading: Fandom has refused the
training crawler, not a reader working for me, and it points every other program at its API. So the session read
Kenichi's wiki through the API only, under the project's own client name (`lib/request.ts`), a request a second.
This sharpens the rule of call 6: a site is off for an agent when its robots file names a token that covers a
person's own agent (`anthropic-ai`, `Claude-Web`, `Claude-User`) or bars such agents at large; where it names
`ClaudeBot` alone, the site's own channel for programs (an API, a dump) is used and its pages are not crawled.
Of the 21, that changes one: mangastash.org names `ClaudeBot` only. The other reading, mine to choose: every
Fandom wiki is off for an agent and is read from its dumps and by my hand; the cost is the per-series wikis, the
main place an episode's chapters are stated, for every series with no fresh dump.

**Call 12, ruled 2026-12-14** ("i thin fandom is a good source so whenever we can use it to help we should try the
api and dump seems like the best way so whateer is reommended there is cool"): a Fandom wiki is read through its
own API and its dumps, never by crawling its pages. That is already the research agent's bar
(`.claude/agents/research-agent.md` ▸ "The bar": "Fandom/wiki access via the MediaWiki API ... never HTML
scraping"). The rule of call 6 stands as sharpened: a site is off for an agent when its robots file names a token
that covers a person's own agent, or bars such agents at large.

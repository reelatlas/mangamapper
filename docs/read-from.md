# Read from: every site and source the research and the pipeline read

> GENERATED from `scripts/ingest/lib/read-from/*.ts` by `scripts/restructure/gen-read-from.ts` (`npm run ledger:docs`) — do not edit by hand. A site is added, or its standing moved, in its record; `npm run ledger:check` fails while this page or `tool-hosts.json` is behind the records (RM96, my call 78 of 2026-12-17).

- as of: 2026-12-17
- records: 126 · kinds: 13 · closed doors: 66 (each looked at again 90 days after its reading unless its record names a day)
- by standing: read by a plain script 22 · read through the shared tool only 2 · an API or a dump 11 · a chapter listing only 7 · ruled, not yet run 1 · held for my ruling 1 · behind a script 2 · hard-subbed or none 1 · barred by its robots file 26 · a challenge 11 · refused 10 · a sign-in 1 · lending only 1 · not carried 2 · could not reach 5 · Sean's, by hand 5 · dropped 1 · not judged 3 · not surveyed 14
- the shared fetch tool (`scripts/ingest/research/batch26/wcget.py`) reaches only: `hot.planeptune.us`, `official.lowee.us`, `s1.bzcdn.net`, `s2.bzcdn.net`, `scans.lastation.us`, `weebcentral.com`, `www.twbzmg.com`
- an archive's copy of a page (`web.archive.org/web/<stamp>/<url>`) resolves to the page's own site, labeled archived, one lineage with the live page, and is read only where that site's record and my rulings allow
- each record's homes are the repo files its facts were read from, each with a mark (a run of words found once in the file); the record also holds what this page leaves out: `serves`, `tells`, `notes`, `joinKey`, `pipeline` and the verdicts' citation count

## Due to look again

Closed doors whose day to look again is 2026-12-17 or earlier.

| day | site | standing (read) |
|---|---|---|
| 2026-11-20 | Dropped from the roster: Jikan, Simkl, the SEO clones `dropped-2026-08` | dropped (2026-08-22) |

## What each standing means

| standing | means | closed door |
|---|---|---|
| read by a plain script | a plain client read its pages and met no wall; the protocol reads its robots file first and alone each time |  |
| read through the shared tool only | read, but only through batch26/wcget.py, which paces every agent of a wave on one clock |  |
| an API or a dump | read through the site's own channel for programs (an API, a feed, a dump), never by crawling its pages |  |
| a chapter listing only | its chapter list is read; its pages are not (scripts, a refused image host, or a barred path) |  |
| ruled, not yet run | ruled usable, and a step of mine comes before the first request | yes |
| held for my ruling | a question about it is put to me; nothing more is read on it until I rule | yes |
| behind a script | what would be read (pages, a track) is built by the site's own script; no address a plain client may read | yes |
| hard-subbed or none | the video carries its words burned in, or no track at all: nothing to read as text | yes |
| barred by its robots file | its robots file names an Anthropic agent, or bars every agent from the path that would be read | yes |
| a challenge | a challenge page answered ("Just a moment...", "Attention Required!", a Turnstile, a captcha, a proof-of-work page) | yes |
| refused | a 403 or a 429 answered with no challenge page | yes |
| a sign-in | an account or a key is needed, and none is made | yes |
| lending only | the work is there to borrow under an account, never open | yes |
| not carried | the site answered and does not hold what was asked | yes |
| could not reach | no page answered: a timeout, a name that does not resolve, a failed TLS handshake, a 5xx, or every address leading elsewhere | yes |
| Sean's, by hand | not read by an agent; mine to open in my own browser | yes |
| dropped | ruled out of use on a reading of what it holds, not on a wall | yes |
| not judged | surveyed or ruled, and its reading not settled |  |
| not surveyed | cited by the verdicts, with no standing written anywhere: its robots file is read first and alone before the next read |  |

## Anime Filler List (`anime_filler_list`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Anime Filler List `anime-filler-list` | `www.animefillerlist.com`, `animefillerlist.com` | read by a plain script (2026-08-22) | the pipeline: refresh-afl hourly at :40, the 20 stalest pages, a 6-day window; server-rendered HTML parsed by row class |  | `architecture.md`, `runbook.md`, `LIST.md` |

## Anime Filler Guide (`anime_filler_guide`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Anime Filler Guide `anime-filler-guide` | `www.animefillerguide.com`, `animefillerguide.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | for an agent: not read, live or archived. The pipeline reads it: refresh-afg daily 09:20 UTC, the 25 stalest pages, a 13-day window, under the project's own client name, raw HTML kept |  | `architecture.md`, `world-trigger.json`, `fairy-tail.json`, `LIST.md`, `FINDINGS.md` |

## AniList (`anilist`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| AniList `anilist` | `graphql.anilist.co`, `anilist.co` | an API or a dump (2026-08-22) | its GraphQL endpoint, no key, at most 30 requests a minute; staged inline by every chain walk and by refresh-anilist |  | `architecture.md`, `LIST.md` |
| AniList rankings `anilist-rankings` | a kind, no host | an API or a dump (2026-09-05) | discovery-stage.ts --rankings; refresh-discovery weekly, Sunday 10:30 UTC. Read through the same endpoint as the AniList record, so it holds no host of its own |  | `runbook.md`, `LIST.md` |

## MangaUpdates (`mangaupdates`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| MangaUpdates `mangaupdates` | `api.mangaupdates.com`, `www.mangaupdates.com` | an API or a dump (2026-08-24) | its public read API, cached as its policy asks and credited; refresh-mu daily 09:50 UTC, the 20 stalest, a 7-day window |  | `architecture.md`, `LIST.md` |

## Wikipedia (`wikipedia`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Wikipedia `wikipedia` | `*.wikipedia.org` | an API or a dump (2026-08-22) | wikitext through the MediaWiki API (three dialects handled); volumes-backfill and wiki-episodes-backfill on an event, no schedule |  | `architecture.md`, `LIST.md` |

## A fan wiki (`a_fan_wiki`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Fandom wikis `fandom` | `*.fandom.com` | an API or a dump (2026-12-14); ruled: RM73 call 12, 2026-12-14 | `<wiki>.fandom.com/api.php` (action=query or parse) through scripts/ingest/lib/request.ts, a request a second; never its pages |  | `research-agent.md`, `READERS.md`, `architecture.md`, `PROTOCOL.md`, `verdict-verifier.md`, `FINDINGS.md` |
| Fandom's database dumps `fandom-dumps` | `s3.amazonaws.com/wikia_xml_dumps/…` | an API or a dump (2026-12-14) | the link read in my browser from the wiki's Special:Statistics (that page refuses a script); the file itself answers a plain fetch. Kept in the ignored `.sources/fandom/` |  | `SOURCES.md`, `architecture.md` |
| The Kingdom wiki (kingdom.fandom.com) `kingdom-fandom` | `kingdom.fandom.com` | a challenge (2026-12-17); look again 2027-03-17 | not read while its robots address answers a challenge; never its pages |  | `SUB-SURVEY-2.md`, `research-agent.md`, `FINDINGS.md` |
| The AniDB fan wiki (anidb.fandom.com) `anidb-fandom` | `anidb.fandom.com` | Sean's, by hand (2026-12-12); look again 2027-03-12 | my Chrome, on my go; a plain request answers 403 with a browser check |  | `architecture.md` |
| OPwiki (the German One Piece wiki) `opwiki` | `opwiki.org` | read by a plain script (2026-12-14) | its pages, without a login |  | `SOURCES.md`, `research-agent.md` |
| The World Trigger wiki's own new home (worldtriggerwiki.com) `worldtriggerwiki` | `worldtriggerwiki.com` | read by a plain script (2026-12-16); ruled: call 49, 2026-12-16 | its robots file first and alone (open); then its pages |  | `FINDINGS.md` |
| Moegirl (萌娘百科, zh.moegirl.org.cn) `moegirl` | `zh.moegirl.org.cn` | read by a plain script (2026-12-16) | a plain fetch of the article page; never its API (its robots file disallows action= URLs) |  | `reborn.json`, `SOURCES.md` |
| Wikis and databases that refused (Nicopedia, Aniwota Wiki, Nautiljon, Shikimori) `wikis-blocked` | a kind, no host | Sean's, by hand (2026-12-14); look again 2027-03-14 | my browser |  | `SOURCES.md` |
| The Pixiv encyclopedia (dic.pixiv.net) `pixiv-encyclopedia` | `dic.pixiv.net` | refused (2026-12-14); look again 2027-03-14 | not read: could not reach; a cross-check where it is cited, paired with a source read directly |  | `research-agent.md` |
| Detective Conan World `detective-conan-world` | `www.detectiveconanworld.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| Namu Wiki `namu-wiki` | `namu.wiki` | a challenge (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `kingdom.json` |

## Another site (`another_site`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| ID-mapping utilities (the AOD snapshot, animeapi.my.id, arm.haglund.dev) `id-mapping-utilities` | `animeapi.my.id`, `arm.haglund.dev` | not surveyed (2026-08-22) | by the pipeline when a join is needed; AniList's own idMal beside it |  | `architecture.md`, `LIST.md` |
| AniraTeam/AniFiller `anifiller-seed` | a kind, no host | not surveyed (2026-08-22) | read once as a seed; never shipped (no license) |  | `architecture.md`, `LIST.md` |
| Dropped from the roster: Jikan, Simkl, the SEO clones `dropped-2026-08` | `skipthefiller.com`, `animefillerlist.tv` | dropped (2026-08-22); look again 2026-11-20 | not read |  | `architecture.md`, `LIST.md` |
| MyAnimeList's pages (myanimelist.net) `myanimelist` | `myanimelist.net` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived; its API has its own record |  | `kingdom.json`, `SOURCES.md`, `LIST.md` |
| MyAnimeList's API (api.myanimelist.net) `myanimelist-api` | `api.myanimelist.net` | held for my ruling (2026-12-17); look again 2027-03-17 | not read until I rule; then `api.myanimelist.net/v2/…` with the X-MAL-CLIENT-ID header, my client ID in .env.ingest |  | `architecture.md`, `FINDINGS.md` |
| Annict `annict` | `api.annict.com` | an API or a dump (2026-12-14) | `api.annict.com/v1/…` with a Bearer token on my account (ANNICT_TOKEN in .env.ingest) |  | `architecture.md` |
| Notify.moe `notify-moe` | `notify.moe` | an API or a dump (2026-12-14); ruled: RM73 call 8, 2026-12-14 | `notify.moe/api/anime/<id>` and `/api/episode/<id>`, no key; its terms ask for the API, not its pages |  | `READERS.md`, `architecture.md` |
| Japan's Media Arts Database `media-arts-database` | `mediaarts-db.artmuseums.go.jp`, `mediag.bunka.go.jp` | an API or a dump (2026-12-14); ruled: RM73 call 9, 2026-12-14 | its SPARQL endpoint (`/sparql`), paced: a fast burst got a 429. The base chapter list to 2017, by printed number and order, for a series whose magazine printed its numbers |  | `READERS.md`, `architecture.md` |
| MangaBaka, Kuroiru, Yomoru (copies of MangaUpdates' text; season ends) `mu-copies-and-season-ends` | a kind, no host | not judged (2026-12-14) | MangaBaka is peek-only, never a citation; Yomoru a cross-check |  | `research-agent.md`, `READERS.md` |
| TheTVDB `thetvdb` | `thetvdb.com`, `www.thetvdb.com` | read by a plain script (2026-12-17) | its episode pages by a plain fetch, its robots file read first (it disallows /api/, edit and sign-in paths only) |  | `project-arms.json`, `relife.json`, `SOURCES.md` |
| Episode databases behind a key or an account (AniDB, Kitsu, Trakt, Anime-Planet) `episode-databases-keyed` | `anidb.net`, `wiki.anidb.net`, `kitsu.io` | a sign-in (2026-12-14); look again 2027-03-14 | an account and a key each, none made; nothing paid for now |  | `SOURCES.md`, `architecture.md` |
| Kanzenshuu `kanzenshuu` | `www.kanzenshuu.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| coco13.club `coco13` | `coco13.club` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md`, `research-agent.md` |
| rq87.flyingomelette.com `flyingomelette` | `rq87.flyingomelette.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| programming-cafe.com `programming-cafe` | `programming-cafe.com` | read by a plain script (2026-12-17); ruled: call 61, 2026-12-17 | robots file first and alone, then the list page |  | `research-agent.md`, `FINDINGS.md`, `LIST.md` |
| Anime News Network's forum `anime-news-network-forum` | `www.animenewsnetwork.com/bbs/…` | refused (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `shadows-house.json` |
| Syoboi Calendar (cal.syoboi.jp) `syoboi-calendar` | `cal.syoboi.jp` | ruled, not yet run (2026-12-14); ruled: RM73 call 2, 2026-12-14; look again 2027-03-14 | not read until the condition is met; then its API and feeds (db.php, json.php), as its page for programs asks: one request at a time, a second apart |  | `architecture.md`, `SOURCES.md`, `READERS.md`, `research-agent.md`, `LIST.md` |
| Japanese search pages and review sites that bar agents `japanese-search-and-review` | `search.yahoo.co.jp`, `www.bing.com`, `duckduckgo.com`, `filmarks.com`, `www.anikore.jp`, `detail.chiebukuro.yahoo.co.jp`, `sakuhindb.com`, `bibi-star.jp` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `PROTOCOL.md`, `jp-recaps-kingdom-16-relife-14.md` |
| Reddit `reddit` | `www.reddit.com` | refused (2026-12-14); look again 2027-03-14 | my browser, for the threads a question needs; its API was asked for on another project and not granted |  | `SOURCES.md`, `architecture.md` |
| The Internet Archive's Wayback Machine `wayback-machine` | `web.archive.org` | read by a plain script (2026-12-16); ruled: call 40, 2026-12-16 | its own robots file first and alone; only for a public page whose live host answers a challenge, a 403 or a country block, or a page that is gone (404 or no host); labeled "archive of <host>, captured <date>" ("page gone" added where it is), the url the archive's own; the live refusal still recorded in could_not_reach. Still a stop: a host whose robots file names an Anthropic agent with Disallow: /, no page of it live or archived; and no archived Fandom page until I rule (the fandom record) |  | `PROTOCOL.md`, `FINDINGS.md`, `research-agent.md`, `verdict-verifier.md`, `LIST.md` |
| The Internet Archive's lending library (archive.org) `internet-archive-lending` | `archive.org` | lending only (2026-12-17); look again 2027-03-17 | its search API reads; a volume is access-restricted (borrowed), so no page is read |  | `SCAN-SURVEY-2.md`, `SUB-SURVEY-2.md` |
| GitHub's pages (github.com) `github-pages` | `github.com` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read; a repository is read through GitHub's channels for programs (the github-api record) |  | `SUB-SURVEY-2.md` |
| GitHub's channels for programs (api.github.com, raw.githubusercontent.com) `github-api` | `api.github.com`, `raw.githubusercontent.com` | an API or a dump (2026-12-17); ruled: call 73, 2026-12-17 | the API unauthenticated and raw files; their robots files answer 404 |  | `SUB-SURVEY-2.md`, `LIST.md`, `FINDINGS.md` |
| eiga.com (アニメハック) `eiga-com` | `anime.eiga.com` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json` |
| Baidu Baike `baidu-baike` | `baike.baidu.com` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `kingdom.json` |
| Comic Vine `comic-vine` | `comicvine.gamespot.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `beastars.json` |
| tankobonbon.com `tankobonbon` | `tankobonbon.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `ajin-demi-human.json` |
| TV Tropes `tv-tropes` | `tvtropes.org` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `beastars.json` |
| IMDb `imdb` | `www.imdb.com` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json` |
| TMDB `tmdb` | `www.themoviedb.org` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json` |
| TVmaze `tvmaze` | `www.tvmaze.com` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json` |
| Kitsu (kitsu.app) `kitsu-app` | `kitsu.app` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json` |
| Natalie (natalie.mu) `natalie` | `natalie.mu` | a challenge (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `shadows-house.json` |
| AnimeClick `animeclick` | `www.animeclick.it` | a challenge (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json` |
| at-s.com (Shizuoka Shimbun) `at-s` | `www.at-s.com` | a challenge (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `world-trigger.json` |
| Grand Comics Database (comics.org) `grand-comics-database` | `www.comics.org` | a challenge (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `project-arms.json` |
| MyComicShop `mycomicshop` | `www.mycomicshop.com` | a challenge (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `project-arms.json` |
| AIPT `aipt` | `aiptcomics.com` | refused (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `we-never-learn-bokuben.json` |
| honto `honto` | `honto.jp` | refused (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `project-arms.json` |
| cmoa (コミックシーモア) `cmoa` | `www.cmoa.jp` | refused (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `project-arms.json` |

## Scan reader (`scan_reader`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| A fan scan (the kind) `fan-scan` | a kind, no host | read by a plain script (2026-12-16); ruled: call 53, 2026-12-16 | after the publisher's and the fan-written sources, never in their place; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed; the site calibrated first on a list held at high; the chapter matched by title or events before it is read | medium | `PROTOCOL.md`, `FINDINGS.md` |
| Weeb Central `weeb-central` | `weebcentral.com`, `scans.lastation.us`, `official.lowee.us`, `hot.planeptune.us` | read through the shared tool only (2026-12-17) | wcget.py alone: one shared clock across a wave, 12 s between any two requests to these hosts (the robots files ask 10 s); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed. A page in a sentence is the chapter's printed story page, never the image's number | medium | `SCAN-SURVEY.md`, `SCAN-CALIBRATION.md`, `PROTOCOL.md`, `wcget.py`, `READERS.md` |
| MangaKatana `mangakatana` | `mangakatana.com` | a chapter listing only (2026-12-16); ruled: RM73 call 7, 2026-12-14 | its chapter list (the survey read 242 chapters); its pages wait on its image host (mangakatana-images). Once that answers: one agent at a time, 8 s between requests; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed; a chapter matched by its title before it is read. Address: mangakatana.com/manga/<slug>.<id>/v{vol}c{ch} | medium | `SCAN-SURVEY-2.md`, `PROTOCOL.md`, `READERS.md`, `project-arms.json` |
| MangaKatana's image host (i1.mangakatana.com) `mangakatana-images` | `i1.mangakatana.com` | could not reach (2026-12-17); look again 2027-03-17 | surveyed again before a read: its robots file first and alone | medium | `project-arms.json` |
| twbzmg.com (a Traditional Chinese edition) `twbzmg` | `www.twbzmg.com`, `s1.bzcdn.net`, `s2.bzcdn.net` | read through the shared tool only (2026-12-17) | wcget.py alone (added 2026-12-17). Reader: www.twbzmg.com/comic/chapter/<slug>/0_{vol-1}.html, then _2 and _3; each volume's image key read from its reader page; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `SCAN-SURVEY-3.md`, `wcget.py`, `READERS.md` |
| mangafreak.me `mangafreak` | `mangafreak.me`, `ww3.mangafreak.me` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | pages by a plain script (53 images a page); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md`, `SCAN-SURVEY-3.md` |
| mangaread.org `mangaread` | `www.mangaread.org`, `mangaread.org` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | pages by a plain script; robots bars /WP-manga/ only; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md`, `SCAN-SURVEY-2.md` |
| readmanga.cc `readmanga` | `readmanga.cc` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | pages by a plain script, a few requests one at a time (its terms forbid "Excessive automated scraping"); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md`, `SCAN-SURVEY-3.md` |
| mangapill.com `mangapill` | `mangapill.com`, `cdn.readdetectiveconan.com` | a chapter listing only (2026-12-16); ruled: RM73 call 7, 2026-12-14 | its chapter list by a plain script; its image host answers a challenge ("Attention Required!"), so no page | medium | `READERS.md`, `SCAN-SURVEY-2.md` |
| swarm.ws `swarm` | `swarm.ws` | a chapter listing only (2026-12-14); ruled: RM73 call 7, 2026-12-14 | its chapter list; pages need scripts | medium | `READERS.md` |
| The fanfox family (fanfox, mangahere, mangatown, mangahome) `fanfox-family` | `fanfox.net`, `www.mangahere.cc`, `www.mangatown.com`, `mangahome.com`, `zjcdn.mangahere.org` | a chapter listing only (2026-12-16); ruled: RM73 call 7, 2026-12-14 | chapter lists by a plain script; image addresses are built by a packed script, and the image host answers a challenge ("Attention Required!") | medium | `READERS.md`, `SCAN-SURVEY-2.md`, `PROTOCOL.md` |
| Japanese raws: raw1001.net, mangaraw4u.com `raws-readable` | `raw1001.net`, `mangaraw4u.com` | read by a plain script (2026-12-16) | pages by a plain script; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md`, `SCAN-SURVEY-3.md` |
| Japanese raws: mangaraw.best, spoilerplus.sc `raws-listing` | `mangaraw.best`, `spoilerplus.sc` | a chapter listing only (2026-12-14) | chapter lists; READERS.md names pages by a plain script for raw1001 and mangaraw4u only | medium | `READERS.md` |
| The 21 reader sites whose robots files name Anthropic's agents `readers-naming-anthropic` | `atsu.moe`, `mangastash.org`, `webnex.cc`, `comico.moe`, `mangadot.net`, `mangak.io`, `mangataro.org`, `nihonkuni.com` and 13 more | barred by its robots file (2026-12-14); ruled: RM73 call 6, 2026-12-14; look again 2027-03-14 | no agent reads them, live or archived; mine to check by hand when a fact cannot be verified any other way: the session names the site and the page |  | `READERS.md`, `readers.json` |
| MangaDex `mangadex` | `mangadex.org`, `api.mangadex.org` | a chapter listing only (2026-12-16) | its API through scripts/ingest/lib/request.ts (the project's own client name), about 5 requests a second: chapter listings and ids. Never `/at-home/` (its robots file disallows it for every agent), so never its pages | medium | `SCAN-SURVEY.md`, `PROTOCOL.md`, `architecture.md`, `READERS.md`, `research-agent.md`, `LIST.md` |
| The GigaViewer readers (Shonen Jump+, Comic Days, Comic Action, Sunday Webry, Tonari no Young Jump, Comic Zenon) `gigaviewer` | `shonenjumpplus.com`, `cdn-ak-img.shonenjumpplus.com`, `comic-days.com`, `comic-action.com`, `www.sunday-webry.com`, `tonarinoyj.jp`, `comic-zenon.com` | Sean's, by hand (2026-12-16); ruled: Sean, unnumbered, 2026-12-16; look again 2027-03-16 | not read by an agent; mine to open in my browser |  | `SCAN-SURVEY.md`, `PROTOCOL.md` |
| Gangan Online `gangan-online` | `www.ganganonline.com` | read by a plain script (2026-12-16) | an agent reads it (no robots rules); the page images are signed addresses in the page's data; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed |  | `SCAN-SURVEY.md`, `PROTOCOL.md` |
| MANGA Plus, Viz, K MANGA, ComicWalker `official-readers-by-hand` | `mangaplus.shueisha.co.jp`, `jumpg-webapi.tokyo-cdn.com`, `www.viz.com`, `kmanga.kodansha.com`, `api.kmanga.kodansha.com`, `comic-walker.com` | Sean's, by hand (2026-12-16); ruled: Sean, unnumbered, 2026-12-16; look again 2027-03-16 | mine to open, signed in where needed; Viz's terms forbid any robot without written consent |  | `SCAN-SURVEY.md`, `PROTOCOL.md`, `SOURCES.md` |
| Readers whose robots files bar the path or every agent `readers-barred` | `bookwalker.jp`, `global.bookwalker.jp`, `comic.pixiv.net`, `tcbonepiecechapters.com`, `cdn.onepiecechapters.com`, `mangabuddy.com`, `asuracomic.net`, `kissmanga.in` and 3 more | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `SCAN-SURVEY.md`, `SCAN-SURVEY-2.md`, `READERS.md` |
| Readers closed to a script by their own design (MangaFire and its kind) `readers-closed-by-design` | `mangafire.to`, `nicomanga.com` | behind a script (2026-12-16); look again 2027-03-16 | not read; named, never read for how |  | `READERS.md`, `SCAN-SURVEY.md` |
| Readers behind a challenge at the door `readers-challenge` | `www.natomanga.com`, `comick.dev`, `comick.io`, `www.mangago.me`, `mangahub.io`, `mangaball.net`, `komix.to`, `silentquill.net` and 1 more | a challenge (2026-12-16); look again 2027-03-16 | not read; a challenge is a stop |  | `SCAN-SURVEY.md`, `SCAN-SURVEY-2.md`, `READERS.md` |
| Readers that did not answer, closed, or moved `readers-gone` | `bato.to`, `mangareader.to`, `mangapark.net`, `manga4life.com`, `www.mangakakalot.com`, `likemanga.ink`, `app.ninekon.com` | could not reach (2026-12-16); look again 2027-03-16 | not read; a redirect to another domain is not followed |  | `SCAN-SURVEY-2.md`, `READERS.md` |
| Official readers the survey could not judge (MangaHot, Magazine Pocket, Azuki) `official-readers-unjudged` | `www.mangahot.jp`, `pocket.shonenmagazine.com`, `www.azuki.co`, `www.omoi.com` | not judged (2026-12-16) | not read yet: surveyed first, its robots file alone |  | `SCAN-SURVEY.md` |
| Official readers that list chapters only (Manga UP!, INKR) `official-listing-only` | `www.manga-up.com`, `comics.inkr.com` | a chapter listing only (2026-12-16) | chapter lists by a plain script |  | `SCAN-SURVEY.md` |

## Licensor (`licensor`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Licensors' and broadcasters' sites (the kind) `licensor-sites` | a kind, no host | read by a plain script (2026-12-16) | each host's robots file first and alone; a page gone from the live site may be read from the Internet Archive's copy, never for a host whose robots file names an Anthropic agent; a licensor host can move, so the live site is checked before its synopses are called gone |  | `research-agent.md`, `PROTOCOL.md` |
| Bandai Channel `bandai-channel` | `www.b-ch.com` | read by a plain script (2026-12-17); ruled: call 61, 2026-12-17 | b-ch.com/titles/<id>/<NNN>, robots file first and alone; playback needs a sign-in, which is mine |  | `research-agent.md`, `FINDINGS.md`, `LIST.md` |
| TV Tokyo `tv-tokyo` | `www.tv-tokyo.co.jp` | barred by its robots file (2026-12-14); ruled: RM73 call 1, 2026-12-14; look again 2027-03-14 | no agent reads it, live or archived; I read a page and paste it |  | `READERS.md`, `SOURCES.md`, `architecture.md`, `LIST.md` |
| Toei Animation (lineup and the studio site) `toei-animation` | `lineup.toei-anim.co.jp`, `www.toei-anim.co.jp` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md`, `research-agent.md` |
| re-zero-anime.jp `re-zero-anime` | `re-zero-anime.jp` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| osama-ranking.com (Ranking of Kings, the licensor) `osama-ranking` | `osama-ranking.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| Crunchyroll `crunchyroll` | `www.crunchyroll.com` | a challenge (2026-12-17); look again 2027-03-17 | not read by an agent; I watch there. Its terms are not read: the page is a script shell, mine to open in my Chrome |  | `SUB-SURVEY-1.md`, `SUB-SURVEY-2.md` |
| Shueisha's JUMP j BOOKS `jump-j-books` | `j-books.shueisha.co.jp` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `naruto-shippuden.json` |
| Kodansha's site `kodansha` | `www.kodansha.co.jp` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `ajin-demi-human.json` |
| Shueisha's book pages (books.shueisha.co.jp, s-manga.net) `shueisha-book-pages` | `books.shueisha.co.jp`, `www.s-manga.net` | refused (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `we-never-learn-bokuben.json`, `w5-naruto-shippuden.md` |
| Seven Seas Entertainment `seven-seas` | `sevenseasentertainment.com` | refused (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `to-love-ru.json` |
| NHK (www9.nhk.or.jp) `nhk` | `www9.nhk.or.jp` | refused (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `w5-ippo-kingdom.md` |
| Shueisha's site (www.shueisha.co.jp) `shueisha-site` | `www.shueisha.co.jp` | could not reach (2026-12-16); look again 2027-03-16 | surveyed again before a read: its robots file first and alone |  | `to-love-ru.json` |

## Episode writeup (`episode_writeup`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Wrong Every Time `wrong-every-time` | `wrongeverytime.com` | read by a plain script (2026-12-17); ruled: call 61, 2026-12-17 | robots file first and alone, then the review |  | `research-agent.md`, `FINDINGS.md` |
| Anime News Network `anime-news-network` | `www.animenewsnetwork.com`, `cdn.animenewsnetwork.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| Lost in Anime `lost-in-anime` | `lostinanime.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| In Asian Spaces `in-asian-spaces` | `inasianspaces.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md` |
| AllYourAnime.net `allyouranime` | `www.allyouranime.net` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read; the verdicts cite it only through the Internet Archive's copies |  | `LIST.md`, `research-agent.md` |
| Japanese recap blogs (the kind) `japanese-recap-blogs` | a kind, no host | read by a plain script (2026-12-16) | found with quoted Japanese titles and the episode's number; each host's robots file first and alone; each host is its own record (or a group's) once read |  | `PROTOCOL.md` |
| Japanese recap blogs read in batch 26 (Kingdom 16, ReLIFE 14) `jp-recaps-read` | `perry-r.hatenablog.com`, `www.dancing-shigeko.com`, `aniban.ldblog.jp`, `industry-life.hatenablog.com`, `koshinori.hatenablog.com`, `misaki57754655.hatenadiary.com` | read by a plain script (2026-12-16) | its robots file first and alone, then the post |  | `jp-recaps-kingdom-16-relife-14.md` |
| Japanese recap blogs cited by earlier batches `jp-recaps-cited-earlier` | `nissi0725.livedoor.blog`, `ameblo.jp`, `spqr.hatenablog.com`, `karatakewarityoppu.hatenablog.com`, `anisaki.hatenadiary.com`, `rf-zwei.hatenablog.com`, `p-tenchan321.hatenablog.com`, `bokunoiroironakansou.hatenablog.com` and 4 more | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `PROTOCOL.md` |
| AstroNerdBoy's anime blog `astronerdboy` | `anime.astronerdboy.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `a-certain-scientific-railgun.json` |
| oshirukomoe.jugem.jp `oshirukomoe-jugem` | `oshirukomoe.jugem.jp` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `orange.json` |
| Random Curiosity `random-curiosity` | `randomc.net` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `a-certain-scientific-railgun.json` |
| CBR `cbr` | `www.cbr.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `shadows-house.json` |
| The Fandom Post `fandompost` | `www.fandompost.com` | refused (2026-12-16); look again 2027-03-16 | not read, live or archived |  | `kamisama-kiss.json` |

## Subtitle track (`subtitle_track`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| A subtitle track (the kind) `subtitle-track` | a kind, no host | read by a plain script (2026-12-17); ruled: call 71, 2026-12-17 | official captions first; a paid service only as its terms allow; a fan site's or an archive's file served in the clear. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on. Never a stream's video, copy protection worked around, or a disguised client | medium | `PROTOCOL.md`, `FINDINGS.md` |
| The kitsunekko mirror on GitHub (Ajatt-Tools/kitsunekko-mirror) `kitsunekko-mirror` | `api.github.com/repos/ajatt-tools/kitsunekko-mirror/…`, `raw.githubusercontent.com/ajatt-tools/kitsunekko-mirror/…`, `subtitles.ajatt.top` | an API or a dump (2026-12-17); ruled: call 73, 2026-12-17 | GitHub's channels for programs: api.github.com/repos/Ajatt-Tools/kitsunekko-mirror/contents and git/trees, raw.githubusercontent.com for a file, or a shallow clone; never github.com's pages. A folder's .kitsuinfo.json gives its anilist_id: match on it, not on a name. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on | medium | `SUB-SURVEY-2.md`, `SUB-SURVEY-3.md`, `PROTOCOL.md`, `FINDINGS.md` |
| subf2m.co `subf2m` | `subf2m.co`, `isubcdn.com` | read by a plain script (2026-12-17) | subf2m.co/subtitles/<slug>, then /<language>/<id>, then /download (302 to isubcdn.com, a zip); its search is disallowed, so the slug comes from elsewhere; a cross-host redirect is stopped until that host's robots file is read. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on | medium | `SUB-SURVEY-2.md`, `FINDINGS.md` |
| Subtitle Cat `subtitle-cat` | `www.subtitlecat.com` | read by a plain script (2026-12-17) | index.php?search=<query>, then subs/<n>/<name>.html, then subs/<n>/<name>-orig.srt; never its translated files. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on | medium | `SUB-SURVEY-2.md` |
| Subtitle datasets (Hugging Face, Kaggle) `subtitle-datasets` | `huggingface.co`, `datasets-server.huggingface.co`, `www.kaggle.com` | read by a plain script (2026-12-17) | Hugging Face's datasets-server filter by file name; Kaggle's listing (its download redirects to another host, not followed) | medium | `SUB-SURVEY-2.md` |
| Subtitle sites barred by their robots files (OpenSubtitles.org, its API, SubDL, Tumblr transcripts) `subtitle-sites-barred` | `www.opensubtitles.org`, `api.opensubtitles.com`, `subdl.com`, `dl.subdl.com`, `api.subdl.com`, `www.tumblr.com` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `SUB-SURVEY-2.md` |
| Subtitle sites behind a challenge (OpenSubtitles.com, SubSource) `subtitle-sites-challenge` | `www.opensubtitles.com`, `subsource.net` | a challenge (2026-12-17); look again 2027-03-17 | not read; a challenge is a stop |  | `SUB-SURVEY-2.md` |
| kitsunekko.net and jimaku.cc `subtitle-sites-closed` | `kitsunekko.net`, `jimaku.cc` | barred by its robots file (2026-12-17); look again 2027-03-17 | never reached, live or archived; their mirrors by another publisher are another source (call 73) |  | `SUB-SURVEY-2.md`, `FINDINGS.md` |
| Anime Tosho (animetosho.org) `animetosho` | `animetosho.org` | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived |  | `relife.json`, `SUB-SURVEY-2.md` |
| Subtitle sites that did not carry the test titles (Addic7ed, the other GitHub mirrors, official free uploads) `subtitle-sites-not-carried` | `www.addic7ed.com` | not carried (2026-12-17); look again 2027-03-17 | surveyed again before a read; the mirrors through GitHub's channels for programs, as the kitsunekko mirror |  | `SUB-SURVEY-2.md` |
| Subtitle sites that did not answer (Podnapisi, TVsubtitles, Anime Characters Database) `subtitle-sites-unreached` | `www.podnapisi.net`, `podnapisi.net`, `www.tvsubtitles.net`, `www.animecharactersdatabase.com` | could not reach (2026-12-17); look again 2027-03-17 | surveyed again before a read |  | `SUB-SURVEY-2.md` |
| Streaming sites of everythingmoe's index barred by their robots files `streaming-barred` | `gotaku.to`, `animepahe.pw`, `anizone.to`, `anime.nexus`, `animex.one`, `anv.to`, `anify.to`, `xanime.me` and 47 more | barred by its robots file (2026-12-17); look again 2027-03-17 | not read, live or archived. no agent plays a video; an agent may read a site's pages of words under the rules a reader site is read by, where this record's reason allows; where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md` |
| Streaming sites of everythingmoe's index whose track is behind the player `streaming-behind-player` | `reanime.cz`, `anikototv.bz`, `www.miruro.cx`, `anipm.pk`, `kaa.lt`, `anisnatch.to`, `anilight.live`, `www.animeonsen.xyz` and 27 more | behind a script (2026-12-17); look again 2027-03-17 | the track's address is built by the player's script, so no track is read. no agent plays a video; an agent may read a site's pages of words under the rules a reader site is read by, where this record's reason allows; where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md` |
| Streaming sites of everythingmoe's index behind a challenge `streaming-challenge` | `mgread.io`, `www.anime-loads.org`, `www.wcostream.tv`, `kimoitv.com`, `animealpha.cc`, `animetvplus.xyz`, `animegers.com`, `anime-dunya.com` | a challenge (2026-12-17); look again 2027-03-17 | not read; a challenge is a stop. no agent plays a video; an agent may read a site's pages of words under the rules a reader site is read by, where this record's reason allows; where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md` |
| Streaming sites of everythingmoe's index that did not carry the test title `streaming-not-carried` | `www.bilibili.tv`, `mmani.com`, `animei.space`, `animenosub.to`, `www.retrocrush.tv` | not carried (2026-12-17); look again 2027-03-17 | surveyed again for another title. no agent plays a video; an agent may read a site's pages of words under the rules a reader site is read by, where this record's reason allows; where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md` |
| Streaming sites of everythingmoe's index that could not be reached `streaming-unreached` | `youtube.com`, `lunarx.cz`, `otaku-streamers.com` | could not reach (2026-12-17); look again 2027-03-17 | surveyed again before a read. no agent plays a video; an agent may read a site's pages of words under the rules a reader site is read by, where this record's reason allows; where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md` |
| Streaming sites of everythingmoe's index that are hard-subbed `streaming-hard-subbed` | `www.animegg.org` | hard-subbed or none (2026-12-17); look again 2027-03-17 | no track to read. no agent plays a video; an agent may read a site's pages of words under the rules a reader site is read by, where this record's reason allows; where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md` |

## My viewing (`my_viewing`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| My viewing (the kind) `my-viewing` | a kind, no host | Sean's, by hand (2026-12-17); ruled: call 71, 2026-12-17 | a row on the run sheet says what to look for and in which minutes, with every place the episode lives (fan sites included); my words are quoted whole in the verdict |  | `PROTOCOL.md`, `FINDINGS.md` |

## Stills (`stills`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Stills of a named window (the kind) `stills` | a kind, no host | not judged (2026-12-17); ruled: call 71, 2026-12-17 | only where a fan site serves the video's address in the clear and its host's robots file allows the path: at most 6 minutes and 60 stills a list, cut at low size, each read and deleted; labeled "stills: <site>, <minutes>, read <date>" | medium | `PROTOCOL.md`, `FINDINGS.md` |

## Closed doors, by the day each is looked at again

| look again | site | standing (read) |
|---|---|---|
| 2026-11-20 | Dropped from the roster: Jikan, Simkl, the SEO clones `dropped-2026-08` | dropped (2026-08-22) |
| 2027-03-12 | The AniDB fan wiki (anidb.fandom.com) `anidb-fandom` | Sean's, by hand (2026-12-12) |
| 2027-03-14 | Episode databases behind a key or an account (AniDB, Kitsu, Trakt, Anime-Planet) `episode-databases-keyed` | a sign-in (2026-12-14) |
| 2027-03-14 | The Pixiv encyclopedia (dic.pixiv.net) `pixiv-encyclopedia` | refused (2026-12-14) |
| 2027-03-14 | The 21 reader sites whose robots files name Anthropic's agents `readers-naming-anthropic` | barred by its robots file (2026-12-14) |
| 2027-03-14 | Reddit `reddit` | refused (2026-12-14) |
| 2027-03-14 | Syoboi Calendar (cal.syoboi.jp) `syoboi-calendar` | ruled, not yet run (2026-12-14) |
| 2027-03-14 | TV Tokyo `tv-tokyo` | barred by its robots file (2026-12-14) |
| 2027-03-14 | Wikis and databases that refused (Nicopedia, Aniwota Wiki, Nautiljon, Shikimori) `wikis-blocked` | Sean's, by hand (2026-12-14) |
| 2027-03-16 | AIPT `aipt` | refused (2026-12-16) |
| 2027-03-16 | Anime Filler Guide `anime-filler-guide` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Anime News Network's forum `anime-news-network-forum` | refused (2026-12-16) |
| 2027-03-16 | AstroNerdBoy's anime blog `astronerdboy` | barred by its robots file (2026-12-16) |
| 2027-03-16 | at-s.com (Shizuoka Shimbun) `at-s` | a challenge (2026-12-16) |
| 2027-03-16 | CBR `cbr` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Comic Vine `comic-vine` | barred by its robots file (2026-12-16) |
| 2027-03-16 | The Fandom Post `fandompost` | refused (2026-12-16) |
| 2027-03-16 | The GigaViewer readers (Shonen Jump+, Comic Days, Comic Action, Sunday Webry, Tonari no Young Jump, Comic Zenon) `gigaviewer` | Sean's, by hand (2026-12-16) |
| 2027-03-16 | Japanese search pages and review sites that bar agents `japanese-search-and-review` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Shueisha's JUMP j BOOKS `jump-j-books` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Kodansha's site `kodansha` | barred by its robots file (2026-12-16) |
| 2027-03-16 | MyAnimeList's pages (myanimelist.net) `myanimelist` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Natalie (natalie.mu) `natalie` | a challenge (2026-12-16) |
| 2027-03-16 | MANGA Plus, Viz, K MANGA, ComicWalker `official-readers-by-hand` | Sean's, by hand (2026-12-16) |
| 2027-03-16 | oshirukomoe.jugem.jp `oshirukomoe-jugem` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Random Curiosity `random-curiosity` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Readers whose robots files bar the path or every agent `readers-barred` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Readers behind a challenge at the door `readers-challenge` | a challenge (2026-12-16) |
| 2027-03-16 | Readers closed to a script by their own design (MangaFire and its kind) `readers-closed-by-design` | behind a script (2026-12-16) |
| 2027-03-16 | Readers that did not answer, closed, or moved `readers-gone` | could not reach (2026-12-16) |
| 2027-03-16 | Seven Seas Entertainment `seven-seas` | refused (2026-12-16) |
| 2027-03-16 | Shueisha's book pages (books.shueisha.co.jp, s-manga.net) `shueisha-book-pages` | refused (2026-12-16) |
| 2027-03-16 | Shueisha's site (www.shueisha.co.jp) `shueisha-site` | could not reach (2026-12-16) |
| 2027-03-16 | tankobonbon.com `tankobonbon` | barred by its robots file (2026-12-16) |
| 2027-03-16 | TV Tropes `tv-tropes` | barred by its robots file (2026-12-16) |
| 2027-03-17 | AnimeClick `animeclick` | a challenge (2026-12-17) |
| 2027-03-17 | Anime Tosho (animetosho.org) `animetosho` | barred by its robots file (2026-12-17) |
| 2027-03-17 | Baidu Baike `baidu-baike` | barred by its robots file (2026-12-17) |
| 2027-03-17 | cmoa (コミックシーモア) `cmoa` | refused (2026-12-17) |
| 2027-03-17 | Crunchyroll `crunchyroll` | a challenge (2026-12-17) |
| 2027-03-17 | eiga.com (アニメハック) `eiga-com` | barred by its robots file (2026-12-17) |
| 2027-03-17 | GitHub's pages (github.com) `github-pages` | barred by its robots file (2026-12-17) |
| 2027-03-17 | Grand Comics Database (comics.org) `grand-comics-database` | a challenge (2026-12-17) |
| 2027-03-17 | honto `honto` | refused (2026-12-17) |
| 2027-03-17 | IMDb `imdb` | barred by its robots file (2026-12-17) |
| 2027-03-17 | The Internet Archive's lending library (archive.org) `internet-archive-lending` | lending only (2026-12-17) |
| 2027-03-17 | The Kingdom wiki (kingdom.fandom.com) `kingdom-fandom` | a challenge (2026-12-17) |
| 2027-03-17 | Kitsu (kitsu.app) `kitsu-app` | barred by its robots file (2026-12-17) |
| 2027-03-17 | MangaKatana's image host (i1.mangakatana.com) `mangakatana-images` | could not reach (2026-12-17) |
| 2027-03-17 | MyAnimeList's API (api.myanimelist.net) `myanimelist-api` | held for my ruling (2026-12-17) |
| 2027-03-17 | MyComicShop `mycomicshop` | a challenge (2026-12-17) |
| 2027-03-17 | Namu Wiki `namu-wiki` | a challenge (2026-12-17) |
| 2027-03-17 | NHK (www9.nhk.or.jp) `nhk` | refused (2026-12-17) |
| 2027-03-17 | Streaming sites of everythingmoe's index barred by their robots files `streaming-barred` | barred by its robots file (2026-12-17) |
| 2027-03-17 | Streaming sites of everythingmoe's index whose track is behind the player `streaming-behind-player` | behind a script (2026-12-17) |
| 2027-03-17 | Streaming sites of everythingmoe's index behind a challenge `streaming-challenge` | a challenge (2026-12-17) |
| 2027-03-17 | Streaming sites of everythingmoe's index that are hard-subbed `streaming-hard-subbed` | hard-subbed or none (2026-12-17) |
| 2027-03-17 | Streaming sites of everythingmoe's index that did not carry the test title `streaming-not-carried` | not carried (2026-12-17) |
| 2027-03-17 | Streaming sites of everythingmoe's index that could not be reached `streaming-unreached` | could not reach (2026-12-17) |
| 2027-03-17 | Subtitle sites barred by their robots files (OpenSubtitles.org, its API, SubDL, Tumblr transcripts) `subtitle-sites-barred` | barred by its robots file (2026-12-17) |
| 2027-03-17 | Subtitle sites behind a challenge (OpenSubtitles.com, SubSource) `subtitle-sites-challenge` | a challenge (2026-12-17) |
| 2027-03-17 | kitsunekko.net and jimaku.cc `subtitle-sites-closed` | barred by its robots file (2026-12-17) |
| 2027-03-17 | Subtitle sites that did not carry the test titles (Addic7ed, the other GitHub mirrors, official free uploads) `subtitle-sites-not-carried` | not carried (2026-12-17) |
| 2027-03-17 | Subtitle sites that did not answer (Podnapisi, TVsubtitles, Anime Characters Database) `subtitle-sites-unreached` | could not reach (2026-12-17) |
| 2027-03-17 | TMDB `tmdb` | barred by its robots file (2026-12-17) |
| 2027-03-17 | TVmaze `tvmaze` | barred by its robots file (2026-12-17) |

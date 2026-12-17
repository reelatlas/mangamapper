# Read from: every site and source the research and the pipeline read

> GENERATED from `scripts/ingest/lib/read-from/*.ts` by `scripts/restructure/gen-read-from.ts` (`npm run ledger:docs`) — do not edit by hand. A site is added, or its standing moved, in its record; `npm run ledger:check` fails while this page or `tool-hosts.json` is behind the records (RM96, my call 78 of 2026-12-17).

- records: 81 · kinds: 13 · closed doors: 24 (each looked at again 90 days after its reading unless its record names a day)
- by standing: read by a plain script 20 · read through the shared tool only 2 · an API or a dump 13 · a chapter listing only 6 · behind a script 1 · barred by its robots file 8 · a challenge 4 · refused 1 · a sign-in 1 · lending only 1 · not carried 1 · could not reach 1 · Sean's, by hand 5 · dropped 1 · not judged 3 · not surveyed 13
- the shared fetch tool (`scripts/ingest/research/batch26/wcget.py`) reaches only: `hot.planeptune.us`, `official.lowee.us`, `s1.bzcdn.net`, `s2.bzcdn.net`, `scans.lastation.us`, `weebcentral.com`, `www.twbzmg.com`
- an archive's copy of a page (`web.archive.org/web/<stamp>/<url>`) is read as the page's own site, labeled archived: one lineage with the live page
- each record's homes are the repo files its facts were read from; the record also holds what this page leaves out: `serves`, `tells`, `notes`, `joinKey`, `pipeline` and the verdicts' citation count

## Anime Filler List (`anime_filler_list`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Anime Filler List `anime-filler-list` | `www.animefillerlist.com`, `animefillerlist.com` | read by a plain script (2026-08-22) | the pipeline: refresh-afl hourly at :40, the 20 stalest pages, a 6-day window; server-rendered HTML parsed by row class |  | `architecture.md:41`, `runbook.md:22`, `LIST.md:313` |

## Anime Filler Guide (`anime_filler_guide`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Anime Filler Guide `anime-filler-guide` | `www.animefillerguide.com`, `animefillerguide.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | for an agent: not read, live or archived. The pipeline reads it: refresh-afg daily 09:20 UTC, the 25 stalest pages, a 13-day window, under the project's own client name, raw HTML kept |  | `architecture.md:43`, `runbook.md:25`, `world-trigger.json:183`, `fairy-tail.json:158`, `LIST.md:215, 316` |

## AniList (`anilist`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| AniList `anilist` | `graphql.anilist.co`, `anilist.co` | an API or a dump (2026-08-22) | its GraphQL endpoint, no key, at most 30 requests a minute; staged inline by every chain walk and by refresh-anilist |  | `architecture.md:42`, `runbook.md:23`, `LIST.md:314` |
| AniList rankings `anilist-rankings` | a kind, no host | an API or a dump (2026-09-05) | discovery-stage.ts --rankings; refresh-discovery weekly, Sunday 10:30 UTC. Read through the same endpoint as the AniList record, so it holds no host of its own |  | `architecture.md:42`, `runbook.md:24`, `LIST.md:315` |

## MangaUpdates (`mangaupdates`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| MangaUpdates `mangaupdates` | `api.mangaupdates.com`, `www.mangaupdates.com` | an API or a dump (2026-08-24) | its public read API, cached as its policy asks and credited; refresh-mu daily 09:50 UTC, the 20 stalest, a 7-day window |  | `architecture.md:46`, `runbook.md:26`, `LIST.md:317` |

## Wikipedia (`wikipedia`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Wikipedia `wikipedia` | `*.wikipedia.org` | an API or a dump (2026-08-22) | wikitext through the MediaWiki API (three dialects handled); volumes-backfill and wiki-episodes-backfill on an event, no schedule |  | `architecture.md:47`, `runbook.md:27`, `LIST.md:250, 318` |

## A fan wiki (`a_fan_wiki`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Fandom wikis `fandom` | `*.fandom.com` | an API or a dump (2026-12-14); ruled: RM73 call 12, 2026-12-14 | through its own MediaWiki API (`<wiki>.fandom.com/api.php`, action=query or parse) via scripts/ingest/lib/request.ts, a request a second; or its database dump; never by crawling its pages. An archive's copy of a page whose live host answers a challenge may be read, labeled an archive |  | `research-agent.md:31-32, 150`, `READERS.md:322-344`, `SOURCES.md:21, 44, 52, 67-81`, `architecture.md:422-423, 434`, `PROTOCOL.md:126-128, 163-175`, `LIST.md:247, 347` |
| Fandom's database dumps `fandom-dumps` | `s3.amazonaws.com/wikia_xml_dumps/…` | an API or a dump (2026-12-14) | the link read in my browser from the wiki's Special:Statistics (that page refuses a script); the file itself answers a plain fetch. Kept in the ignored `.sources/fandom/` |  | `SOURCES.md:52, 67-73`, `architecture.md:422` |
| The Kingdom wiki (kingdom.fandom.com) `kingdom-fandom` | `kingdom.fandom.com` | a challenge (2026-12-17); look again 2027-03-17 | not read live while its robots file answers a challenge; the Internet Archive's copy of a page is read, labeled an archive |  | `SUB-SURVEY-2.md:31, 152`, `research-agent.md:254, 296` |
| The AniDB fan wiki (anidb.fandom.com) `anidb-fandom` | `anidb.fandom.com` | Sean's, by hand (2026-12-12); look again 2027-03-12 | my Chrome, on my go; a plain request answers 403 with a browser check |  | `architecture.md:433` |
| OPwiki (the German One Piece wiki) `opwiki` | `opwiki.org` | read by a plain script (2026-12-14) | its pages, without a login |  | `SOURCES.md:22, 45, 53`, `research-agent.md:308` |
| The World Trigger wiki's own new home (worldtriggerwiki.com) `worldtriggerwiki` | `worldtriggerwiki.com` | read by a plain script (2026-12-16); ruled: call 49, 2026-12-16 | its robots file first and alone (open); then its pages |  | `FINDINGS.md:345` |
| Wikis and databases that refused (Moegirl, Nicopedia, Aniwota Wiki, Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, Shikimori) `wikis-blocked` | `zh.moegirl.org.cn` | Sean's, by hand (2026-12-14); look again 2027-03-14 | my browser |  | `SOURCES.md:41-42` |
| The Pixiv encyclopedia (dic.pixiv.net) `pixiv-encyclopedia` | `dic.pixiv.net` | a challenge (2026-12-14); look again 2027-03-14 | not read: could not reach; a cross-check where it is cited, paired with a source read directly |  | `research-agent.md:284`, `SOURCES.md:41` |
| Detective Conan World `detective-conan-world` | `www.detectiveconanworld.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:173, 341` |

## Another site (`another_site`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| ID-mapping utilities (the AOD snapshot, animeapi.my.id, arm.haglund.dev) `id-mapping-utilities` | `animeapi.my.id`, `arm.haglund.dev` | not surveyed (2026-08-22) | by the pipeline when a join is needed; AniList's own idMal beside it |  | `architecture.md:44`, `LIST.md:320` |
| AniraTeam/AniFiller `anifiller-seed` | `github.com/anirateam/anifiller/…` | not surveyed (2026-08-22) | read once as a seed; never shipped (no license) |  | `architecture.md:48`, `LIST.md:321` |
| Dropped from the roster: Jikan, Simkl, the SEO clones `dropped-2026-08` | `skipthefiller.com`, `animefillerlist.tv` | dropped (2026-08-22); look again 2026-11-20 | not read |  | `architecture.md:49`, `LIST.md:322` |
| MyAnimeList `myanimelist` | `myanimelist.net`, `api.myanimelist.net` | an API or a dump (2026-12-16) | its API only (`api.myanimelist.net/v2/…` with the X-MAL-CLIENT-ID header, my client ID in .env.ingest); never its pages |  | `architecture.md:49, 420`, `SOURCES.md:29, 37, 50`, `PROTOCOL.md:48`, `LIST.md:252, 346` |
| Annict `annict` | `api.annict.com` | an API or a dump (2026-12-14) | `api.annict.com/v1/…` with a Bearer token on my account (ANNICT_TOKEN in .env.ingest) |  | `architecture.md:421`, `SOURCES.md:51` |
| Notify.moe `notify-moe` | `notify.moe` | an API or a dump (2026-12-14); ruled: RM73 call 8, 2026-12-14 | `notify.moe/api/anime/<id>` and `/api/episode/<id>`, no key; its terms ask for the API, not its pages |  | `READERS.md:236-237, 296`, `architecture.md:426` |
| Japan's Media Arts Database `media-arts-database` | `mediaarts-db.artmuseums.go.jp`, `mediag.bunka.go.jp` | an API or a dump (2026-12-14); ruled: RM73 call 9, 2026-12-14 | its SPARQL endpoint (`/sparql`), paced: a fast burst got a 429. The base chapter list to 2017, by printed number and order, for a series whose magazine printed its numbers |  | `READERS.md:244-261, 297`, `SOURCES.md:13`, `architecture.md:424` |
| MangaBaka, Kuroiru, Yomoru (copies of MangaUpdates' text; season ends) `mu-copies-and-season-ends` | a kind, no host | not judged (2026-12-14) | MangaBaka is peek-only, never a citation; Yomoru a cross-check |  | `research-agent.md:152`, `READERS.md:238-241` |
| Episode databases behind a key or an account (AniDB, TheTVDB, TMDB, Kitsu, Trakt, Anime-Planet) `episode-databases-keyed` | `anidb.net`, `wiki.anidb.net`, `thetvdb.com`, `www.thetvdb.com`, `kitsu.io` | a sign-in (2026-12-14); look again 2027-03-14 | an account and a key each, none made; nothing paid for now |  | `SOURCES.md:26, 43-44, 96`, `architecture.md:432-433`, `LIST.md:257` |
| Kanzenshuu `kanzenshuu` | `www.kanzenshuu.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:157, 341` |
| coco13.club `coco13` | `coco13.club` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:180, 341`, `research-agent.md:327` |
| rq87.flyingomelette.com `flyingomelette` | `rq87.flyingomelette.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:208, 341` |
| programming-cafe.com `programming-cafe` | `programming-cafe.com` | read by a plain script (2026-12-17); ruled: call 61, 2026-12-17 | robots file first and alone, then the list page |  | `research-agent.md:244, 254, 296, 302`, `FINDINGS.md:357`, `LIST.md:161, 265` |
| Syoboi Calendar (cal.syoboi.jp) `syoboi-calendar` | `cal.syoboi.jp` | an API or a dump (2026-12-14); ruled: RM73 call 2, 2026-12-14 | its API and feeds (db.php, json.php), as its page for programs asks: one request at a time, a second apart, under a client name of our own with a public page that says who reads. Not run yet: the client name and the page come first, their wording shown to me |  | `architecture.md:429`, `SOURCES.md:28, 40, 86-87, 93-95`, `READERS.md:27-29`, `research-agent.md:151, 243, 290`, `LIST.md:268, 349` |
| Japanese search pages (Yahoo, Bing, DuckDuckGo); filmarks, anikore, Yahoo Chiebukuro `japanese-search-and-review` | `detail.chiebukuro.yahoo.co.jp`, `filmarks.com` | barred by its robots file (2026-12-16); look again 2027-03-16 | not read |  | `PROTOCOL.md:245-246` |
| Reddit `reddit` | `www.reddit.com`, `reddit.com` | refused (2026-12-14); look again 2027-03-14 | my browser, for the threads a question needs; its API was asked for on another project and not granted |  | `SOURCES.md:36`, `architecture.md:430` |
| The Internet Archive's Wayback Machine `wayback-machine` | `web.archive.org` | read by a plain script (2026-12-16); ruled: call 40, 2026-12-16 | its own robots file first and alone; only for a public page whose live host answers a challenge, a 403 or a country block, or a page that is gone (404 or no host); labeled "archive of <host>, captured <date>" ("page gone" added where it is), the url the archive's own; the live refusal still recorded in could_not_reach. Never for a host whose robots file names an Anthropic agent with Disallow: / |  | `PROTOCOL.md:145-180, 319-321`, `FINDINGS.md:336`, `research-agent.md:24-27, 268`, `verdict-verifier.md:25`, `LIST.md:288, 347` |
| The Internet Archive's lending library (archive.org) `internet-archive-lending` | `archive.org` | lending only (2026-12-17); look again 2027-03-17 | its search API reads; a volume is access-restricted (borrowed), so no page is read |  | `SCAN-SURVEY-2.md:25`, `SUB-SURVEY-2.md:20` |
| GitHub `github` | `github.com`, `api.github.com`, `raw.githubusercontent.com` | an API or a dump (2026-12-17) | api.github.com and raw.githubusercontent.com (their robots files answer 404), or a clone; github.com's pages are a stop |  | `SUB-SURVEY-2.md:177-180`, `LIST.md:290` |

## Scan reader (`scan_reader`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| A fan scan (the kind) `fan-scan` | a kind, no host | read by a plain script (2026-12-16); ruled: call 53, 2026-12-16 | after the publisher's and the fan-written sources, never in their place; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed; the site calibrated first on a list held at high; the chapter matched by title or events before it is read | medium | `PROTOCOL.md:181-218, 287-297`, `FINDINGS.md:349` |
| Weeb Central `weeb-central` | `weebcentral.com`, `scans.lastation.us`, `official.lowee.us`, `hot.planeptune.us` | read through the shared tool only (2026-12-17) | wcget.py alone: one shared clock across a wave, 12 s between any two requests to these hosts (the robots files ask 10 s); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed. A page in a sentence is the chapter's printed story page, never the image's number | medium | `SCAN-SURVEY.md:46`, `SCAN-CALIBRATION.md:1-26`, `PROTOCOL.md:221-225, 292-297`, `wcget.py:1-38`, `READERS.md:229` |
| MangaKatana `mangakatana` | `mangakatana.com`, `i1.mangakatana.com` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | one agent at a time, 8 s between requests, not yet through wcget.py (a second list read there teaches the tool the host); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed; a chapter matched by its title before it is read. Address: mangakatana.com/manga/<slug>.<id>/v{vol}c{ch} | medium | `SCAN-SURVEY-2.md:20, 29-35`, `PROTOCOL.md:231-236`, `READERS.md:203, 293`, `SOURCES.md:19` |
| twbzmg.com (a Traditional Chinese edition) `twbzmg` | `www.twbzmg.com`, `s1.bzcdn.net`, `s2.bzcdn.net` | read through the shared tool only (2026-12-17) | wcget.py alone (added 2026-12-17). Reader: www.twbzmg.com/comic/chapter/<slug>/0_{vol-1}.html, then _2 and _3; each volume's image key read from its reader page; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `SCAN-SURVEY-3.md:11-22, 40`, `wcget.py:3, 37-38`, `READERS.md:213`, `PROTOCOL.md:239-240` |
| mangafreak.me `mangafreak` | `mangafreak.me`, `ww3.mangafreak.me` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | pages by a plain script (53 images a page); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md:204, 293`, `SCAN-SURVEY-3.md:7, 26`, `PROTOCOL.md:239` |
| mangaread.org `mangaread` | `www.mangaread.org`, `mangaread.org` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | pages by a plain script; robots bars /WP-manga/ only; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md:205, 293`, `SCAN-SURVEY-2.md:19`, `PROTOCOL.md:239` |
| readmanga.cc `readmanga` | `readmanga.cc` | read by a plain script (2026-12-16); ruled: RM73 call 7, 2026-12-14 | pages by a plain script, a few requests one at a time (its terms forbid "Excessive automated scraping"); its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md:206, 293`, `SCAN-SURVEY-3.md:8, 28`, `PROTOCOL.md:239` |
| mangapill.com `mangapill` | `mangapill.com`, `cdn.readdetectiveconan.com` | a chapter listing only (2026-12-16); ruled: RM73 call 7, 2026-12-14 | its chapter list by a plain script; its image host answers a Cloudflare 403, so no page | medium | `READERS.md:207, 294`, `SCAN-SURVEY-2.md:22`, `PROTOCOL.md:235` |
| swarm.ws `swarm` | `swarm.ws` | a chapter listing only (2026-12-14); ruled: RM73 call 7, 2026-12-14 | its chapter list; pages need scripts | medium | `READERS.md:208, 294` |
| The fanfox family (fanfox, mangahere, mangatown, mangahome) `fanfox-family` | `fanfox.net`, `www.mangahere.cc`, `mangahere.cc`, `www.mangatown.com`, `mangatown.com`, `mangahome.com`, `zjcdn.mangahere.org` | a chapter listing only (2026-12-16); ruled: RM73 call 7, 2026-12-14 | chapter lists by a plain script; image addresses are built by a packed script, and the image host answers a Cloudflare 403 | medium | `READERS.md:210, 294`, `SCAN-SURVEY-2.md:14-16`, `PROTOCOL.md:235-236` |
| Japanese raws: raw1001.net, mangaraw4u.com `raws-readable` | `raw1001.net`, `mangaraw4u.com` | read by a plain script (2026-12-16) | pages by a plain script; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed | medium | `READERS.md:212`, `SCAN-SURVEY-3.md:9-10`, `PROTOCOL.md:239-240` |
| Japanese raws: mangaraw.best, spoilerplus.sc `raws-listing` | `mangaraw.best`, `spoilerplus.sc` | a chapter listing only (2026-12-14) | chapter lists; READERS.md names pages by a plain script for raw1001 and mangaraw4u only | medium | `READERS.md:212` |
| The 21 reader sites whose robots files name Anthropic's agents `readers-naming-anthropic` | `atsu.moe`, `mangastash.org`, `webnex.cc`, `comico.moe`, `mangadot.net`, `mangak.io`, `mangataro.org`, `nihonkuni.com` and 13 more | barred by its robots file (2026-12-14); ruled: RM73 call 6, 2026-12-14; look again 2027-03-14 | no agent reads them; mine to check by hand when a fact cannot be verified any other way: the session names the site and the page |  | `READERS.md:193-197, 286-292, 317`, `readers.json` |
| MangaDex `mangadex` | `mangadex.org`, `api.mangadex.org` | a chapter listing only (2026-12-16) | its API through scripts/ingest/lib/request.ts (the project's own client name), about 5 requests a second: chapter listings and ids. Never `/at-home/` (its robots file disallows it for every agent), so never its pages | medium | `SCAN-SURVEY.md:45`, `PROTOCOL.md:187-189, 225-226, 240-242`, `architecture.md:45, 425`, `READERS.md:230, 299-301`, `research-agent.md:311`, `LIST.md:234, 343` |
| The GigaViewer readers (Shonen Jump+, Comic Days, Comic Action, Sunday Webry, Tonari no Young Jump, Comic Zenon) `gigaviewer` | `shonenjumpplus.com`, `comic-days.com`, `comic-action.com`, `www.sunday-webry.com`, `tonarinoyj.jp`, `comic-zenon.com` | Sean's, by hand (2026-12-16); ruled: Sean, unnumbered, 2026-12-16; look again 2027-03-16 | not read by an agent; mine to open in my browser |  | `SCAN-SURVEY.md:12-14, 29-34`, `PROTOCOL.md:226-229`, `SOURCES.md:14` |
| Gangan Online `gangan-online` | `www.ganganonline.com` | read by a plain script (2026-12-16) | an agent reads it (no robots rules); the page images are signed addresses in the page's data; its robots file first and alone; labeled "fan scan: <group or uploader>, <site>, read <date>"; at most 40 page images a list, each read then removed |  | `SCAN-SURVEY.md:36`, `PROTOCOL.md:221-225` |
| MANGA Plus, Viz, K MANGA, ComicWalker `official-readers-by-hand` | `mangaplus.shueisha.co.jp`, `jumpg-webapi.tokyo-cdn.com`, `www.viz.com`, `kmanga.kodansha.com`, `api.kmanga.kodansha.com`, `comic-walker.com` | Sean's, by hand (2026-12-16); ruled: Sean, unnumbered, 2026-12-16; look again 2027-03-16 | mine to open, signed in where needed; Viz's terms forbid any robot without written consent |  | `SCAN-SURVEY.md:26-28, 37`, `PROTOCOL.md:229`, `SOURCES.md:15, 17-18, 38` |
| Readers whose robots files bar the path or every agent `readers-barred` | `bookwalker.jp`, `global.bookwalker.jp`, `comic.pixiv.net`, `tcbonepiecechapters.com`, `cdn.onepiecechapters.com`, `mangabuddy.com`, `asuracomic.net`, `kissmanga.in` and 3 more | barred by its robots file (2026-12-16); look again 2027-03-16 | not read |  | `SCAN-SURVEY.md:38-40, 47-49`, `SCAN-SURVEY-2.md:21, 24`, `READERS.md:215-217`, `PROTOCOL.md:236` |
| Readers closed to a script by their own design (MangaFire and its kind) `readers-closed-by-design` | `mangafire.to`, `nicomanga.com` | behind a script (2026-12-16); look again 2027-03-16 | not read; named, never read for how |  | `READERS.md:215-216`, `SCAN-SURVEY.md:52`, `SCAN-SURVEY-2.md:9` |
| Readers behind a bot check at the door `readers-challenge` | `www.natomanga.com`, `comick.dev`, `comick.io`, `www.mangago.me`, `mangago.me`, `mangahub.io`, `mangaball.net`, `komix.to` and 2 more | a challenge (2026-12-16); look again 2027-03-16 | not read; a challenge is a stop |  | `SCAN-SURVEY.md:50-51`, `SCAN-SURVEY-2.md:12`, `READERS.md:215-217` |
| Readers that did not answer, closed, or moved `readers-gone` | `bato.to`, `mangareader.to`, `mangapark.net`, `manga4life.com`, `www.mangakakalot.com`, `likemanga.ink`, `app.ninekon.com` | could not reach (2026-12-16); look again 2027-03-16 | not read; a redirect to another domain is not followed |  | `SCAN-SURVEY.md:53`, `SCAN-SURVEY-2.md:10-13, 17, 23`, `READERS.md:215-217` |
| Official readers the survey could not judge (MangaHot, Magazine Pocket, Azuki) `official-readers-unjudged` | `www.mangahot.jp`, `mangahot.jp`, `pocket.shonenmagazine.com`, `www.azuki.co`, `www.omoi.com` | not judged (2026-12-16) | not read yet: surveyed first, its robots file alone |  | `SCAN-SURVEY.md:41-42, 44` |
| Official readers that list chapters only (Manga UP!, INKR) `official-listing-only` | `www.manga-up.com`, `comics.inkr.com` | a chapter listing only (2026-12-16) | chapter lists by a plain script |  | `SCAN-SURVEY.md:35, 43` |

## licensor (no label yet) (`licensor`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Licensors' and broadcasters' sites (the kind) `licensor-sites` | a kind, no host | read by a plain script (2026-12-16) | each host's robots file first and alone; a page gone from the live site may be read from the Internet Archive's copy; a licensor host can move, so the live site is checked before its synopses are called gone |  | `research-agent.md:145, 243, 268, 270, 303`, `PROTOCOL.md:46, 176-180` |
| Bandai Channel `bandai-channel` | `www.b-ch.com`, `b-ch.com` | read by a plain script (2026-12-17); ruled: call 61, 2026-12-17 | b-ch.com/titles/<id>/<NNN>, robots file first and alone; playback needs a sign-in, which is mine |  | `research-agent.md:243-244, 312`, `FINDINGS.md:357`, `LIST.md:263, 351` |
| TV Tokyo `tv-tokyo` | `www.tv-tokyo.co.jp` | barred by its robots file (2026-12-14); ruled: RM73 call 1, 2026-12-14; look again 2027-03-14 | no agent reads it, live or archived; I read a page and paste it |  | `SOURCES.md:27, 35, 83-85, 91-92`, `READERS.md:25-26`, `architecture.md:428`, `LIST.md:267, 350` |
| Toei Animation (lineup and the studio site) `toei-animation` | `lineup.toei-anim.co.jp`, `www.toei-anim.co.jp` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:200, 204, 341`, `research-agent.md:250` |
| re-zero-anime.jp `re-zero-anime` | `re-zero-anime.jp` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:206` |
| osama-ranking.com (Ranking of Kings, the licensor) `osama-ranking` | `osama-ranking.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:341` |

## episode_writeup (no label yet) (`episode_writeup`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Wrong Every Time `wrong-every-time` | `wrongeverytime.com` | read by a plain script (2026-12-17); ruled: call 61, 2026-12-17 | robots file first and alone, then the review |  | `research-agent.md:244`, `FINDINGS.md:357`, `LIST.md:264, 351` |
| Anime News Network `anime-news-network` | `www.animenewsnetwork.com`, `cdn.animenewsnetwork.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:127, 199` |
| Lost in Anime `lost-in-anime` | `lostinanime.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:127, 341` |
| In Asian Spaces `in-asian-spaces` | `inasianspaces.com` | not surveyed (2026-12-17) | not surveyed: its robots file first and alone before the next read |  | `LIST.md:127, 341` |
| AllYourAnime.net `allyouranime` | `www.allyouranime.net`, `allyouranime.net` | not surveyed (2026-12-17) | read from the Internet Archive's copies (63 in the verdicts); the live host not surveyed |  | `LIST.md:211, 341`, `research-agent.md:176` |
| Japanese recap blogs (hatenablog, fc2, livedoor, ameblo) `japanese-recap-blogs` | `ameblo.jp`, `*.hatenablog.com`, `*.hatenablog.jp`, `*.fc2.com`, `*.livedoor.blog` | read by a plain script (2026-12-16) | found with quoted Japanese titles and the episode's number; each host's robots file first and alone |  | `PROTOCOL.md:243-246` |

## subtitle_track (no label yet) (`subtitle_track`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| A subtitle track (the kind) `subtitle-track` | a kind, no host | read by a plain script (2026-12-17); ruled: call 71, 2026-12-17 | official captions first; a paid service only as its terms allow; a fan site's or an archive's file served in the clear. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on. Never a stream's video, copy protection worked around, or a disguised client | medium | `PROTOCOL.md:256-274`, `FINDINGS.md:367` |
| The kitsunekko mirror on GitHub (Ajatt-Tools/kitsunekko-mirror) `kitsunekko-mirror` | `api.github.com/repos/ajatt-tools/kitsunekko-mirror/…`, `raw.githubusercontent.com/ajatt-tools/kitsunekko-mirror/…`, `github.com/ajatt-tools/kitsunekko-mirror/…`, `subtitles.ajatt.top` | an API or a dump (2026-12-17); ruled: call 73, 2026-12-17 | GitHub's channels for programs: api.github.com/repos/Ajatt-Tools/kitsunekko-mirror/contents and git/trees, raw.githubusercontent.com for a file, or a shallow clone; never github.com's pages. A folder's .kitsuinfo.json gives its anilist_id: match on it, not on a name. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on | medium | `SUB-SURVEY-2.md:13-14, 109-115, 177-180`, `SUB-SURVEY-3.md:1-30`, `PROTOCOL.md:268-273`, `FINDINGS.md:369` |
| subf2m.co `subf2m` | `subf2m.co`, `isubcdn.com` | read by a plain script (2026-12-17) | subf2m.co/subtitles/<slug>, then /<language>/<id>, then /download (302 to isubcdn.com, a zip); its search is disallowed, so the slug comes from elsewhere; a cross-host redirect is stopped until that host's robots file is read. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on | medium | `SUB-SURVEY-2.md:15, 117-120, 182`, `PROTOCOL.md:268`, `FINDINGS.md:368, 371` |
| Subtitle Cat `subtitle-cat` | `www.subtitlecat.com`, `subtitlecat.com` | read by a plain script (2026-12-17) | index.php?search=<query>, then subs/<n>/<name>.html, then subs/<n>/<name>-orig.srt; never its translated files. its robots file first and alone; the file read and never kept; labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>"; calibrated on two lines against a viewing of mine before it is leaned on | medium | `SUB-SURVEY-2.md:16, 122-125`, `PROTOCOL.md:271` |
| Subtitle datasets (Hugging Face, Kaggle) `subtitle-datasets` | `huggingface.co`, `datasets-server.huggingface.co`, `www.kaggle.com`, `kaggle.com` | read by a plain script (2026-12-17) | Hugging Face's datasets-server filter by file name; Kaggle's listing (its download redirects to another host, not followed) | medium | `SUB-SURVEY-2.md:17-19, 127-129, 184` |
| Subtitle sites barred or behind a challenge (OpenSubtitles, SubDL, SubSource, Tumblr transcripts) `subtitle-sites-barred` | `www.opensubtitles.org`, `opensubtitles.org`, `www.opensubtitles.com`, `opensubtitles.com`, `api.opensubtitles.com`, `subdl.com`, `dl.subdl.com`, `api.subdl.com` and 2 more | barred by its robots file (2026-12-17); look again 2027-03-17 | not read |  | `SUB-SURVEY-2.md:23-27, 32, 146-153` |
| kitsunekko.net and jimaku.cc `subtitle-sites-closed` | `kitsunekko.net`, `jimaku.cc` | barred by its robots file (2026-12-17); look again 2027-03-17 | never reached; their mirrors by another publisher are another source (call 73) |  | `SUB-SURVEY-2.md:180`, `PROTOCOL.md:272-273`, `FINDINGS.md:369` |
| Subtitle sites that did not carry the test titles or did not answer (Addic7ed, Podnapisi, TVsubtitles, Anime Characters Database, the other GitHub mirrors) `subtitle-sites-not-carried` | `github.com/subtitle-archival-initiative/anime-subtitle-archival/…`, `github.com/wapanese/jp-subtitles-old/…`, `www.addic7ed.com`, `addic7ed.com`, `www.podnapisi.net`, `podnapisi.net`, `www.tvsubtitles.net`, `tvsubtitles.net` and 1 more | not carried (2026-12-17); look again 2027-03-17 | surveyed again before a read |  | `SUB-SURVEY-2.md:16-21, 28-30, 33, 154-156` |
| The streaming sites of everythingmoe's index `everythingmoe-streaming` | `reanime.cz`, `anikototv.bz`, `gotaku.to`, `www.miruro.cx`, `anipm.pk`, `animepahe.pw`, `anizone.to`, `kaa.lt` and 99 more | barred by its robots file (2026-12-17); look again 2027-03-17 | no track or video address a plain script may read. An agent may read a site's pages of words under the rules a reader site is read by; no agent plays a video. Where an episode lives is named for me, a fan site included |  | `SUB-SURVEY-1.md:1-35`, `PROTOCOL.md:250-255, 274` |
| Crunchyroll `crunchyroll` | `www.crunchyroll.com`, `crunchyroll.com` | a challenge (2026-12-17); look again 2027-03-17 | not read by an agent; I watch there. Its terms are not read: the page is a script shell, mine to open in my Chrome |  | `SUB-SURVEY-1.md:18, 44`, `SUB-SURVEY-2.md:131-140`, `FINDINGS.md:363` |

## my_viewing (no label yet) (`my_viewing`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| My viewing (the kind) `my-viewing` | a kind, no host | Sean's, by hand (2026-12-17); ruled: call 71, 2026-12-17; look again 2027-03-17 | a row on the run sheet says what to look for and in which minutes, with every place the episode lives (fan sites included); my words are quoted whole in the verdict |  | `PROTOCOL.md:250-255, 266, 278`, `FINDINGS.md:367` |

## stills (no label yet) (`stills`)

| site | hosts | standing | how it is read | cap | homes |
|---|---|---|---|---|---|
| Stills of a named window (the kind) `stills` | a kind, no host | not judged (2026-12-17); ruled: call 71, 2026-12-17 | only where a fan site serves the video's address in the clear and its host's robots file allows the path: at most 6 minutes and 60 stills a list, cut at low size, each read and deleted; labeled "stills: <site>, <minutes>, read <date>" | medium | `PROTOCOL.md:275-284`, `FINDINGS.md:367` |

## Closed doors, by the day each is looked at again

| look again | site | standing (read) |
|---|---|---|
| 2026-11-20 | Dropped from the roster: Jikan, Simkl, the SEO clones `dropped-2026-08` | dropped (2026-08-22) |
| 2027-03-12 | The AniDB fan wiki (anidb.fandom.com) `anidb-fandom` | Sean's, by hand (2026-12-12) |
| 2027-03-14 | Episode databases behind a key or an account (AniDB, TheTVDB, TMDB, Kitsu, Trakt, Anime-Planet) `episode-databases-keyed` | a sign-in (2026-12-14) |
| 2027-03-14 | The Pixiv encyclopedia (dic.pixiv.net) `pixiv-encyclopedia` | a challenge (2026-12-14) |
| 2027-03-14 | The 21 reader sites whose robots files name Anthropic's agents `readers-naming-anthropic` | barred by its robots file (2026-12-14) |
| 2027-03-14 | Reddit `reddit` | refused (2026-12-14) |
| 2027-03-14 | TV Tokyo `tv-tokyo` | barred by its robots file (2026-12-14) |
| 2027-03-14 | Wikis and databases that refused (Moegirl, Nicopedia, Aniwota Wiki, Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, Shikimori) `wikis-blocked` | Sean's, by hand (2026-12-14) |
| 2027-03-16 | Anime Filler Guide `anime-filler-guide` | barred by its robots file (2026-12-16) |
| 2027-03-16 | The GigaViewer readers (Shonen Jump+, Comic Days, Comic Action, Sunday Webry, Tonari no Young Jump, Comic Zenon) `gigaviewer` | Sean's, by hand (2026-12-16) |
| 2027-03-16 | Japanese search pages (Yahoo, Bing, DuckDuckGo); filmarks, anikore, Yahoo Chiebukuro `japanese-search-and-review` | barred by its robots file (2026-12-16) |
| 2027-03-16 | MANGA Plus, Viz, K MANGA, ComicWalker `official-readers-by-hand` | Sean's, by hand (2026-12-16) |
| 2027-03-16 | Readers whose robots files bar the path or every agent `readers-barred` | barred by its robots file (2026-12-16) |
| 2027-03-16 | Readers behind a bot check at the door `readers-challenge` | a challenge (2026-12-16) |
| 2027-03-16 | Readers closed to a script by their own design (MangaFire and its kind) `readers-closed-by-design` | behind a script (2026-12-16) |
| 2027-03-16 | Readers that did not answer, closed, or moved `readers-gone` | could not reach (2026-12-16) |
| 2027-03-17 | Crunchyroll `crunchyroll` | a challenge (2026-12-17) |
| 2027-03-17 | The streaming sites of everythingmoe's index `everythingmoe-streaming` | barred by its robots file (2026-12-17) |
| 2027-03-17 | The Internet Archive's lending library (archive.org) `internet-archive-lending` | lending only (2026-12-17) |
| 2027-03-17 | The Kingdom wiki (kingdom.fandom.com) `kingdom-fandom` | a challenge (2026-12-17) |
| 2027-03-17 | My viewing (the kind) `my-viewing` | Sean's, by hand (2026-12-17) |
| 2027-03-17 | Subtitle sites barred or behind a challenge (OpenSubtitles, SubDL, SubSource, Tumblr transcripts) `subtitle-sites-barred` | barred by its robots file (2026-12-17) |
| 2027-03-17 | kitsunekko.net and jimaku.cc `subtitle-sites-closed` | barred by its robots file (2026-12-17) |
| 2027-03-17 | Subtitle sites that did not carry the test titles or did not answer (Addic7ed, Podnapisi, TVsubtitles, Anime Characters Database, the other GitHub mirrors) `subtitle-sites-not-carried` | not carried (2026-12-17) |

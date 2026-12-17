# RM96 step 1: every source I lean on, and every word for one, as it stands (2026-12-17)

Today 39 stored words in 10 columns say where a value came from or how settled it is (11 of the 33 that db-counts.txt counts are held by no row), and 7 more columns hold 20 source words no label registers; my 526 verdict files cite 526 distinct hosts across 25,203 source entries (the two 526s match by chance), and only batch 26's 926 entries say what kind of source each one is, in 292 different wordings that open 13 ways. The biggest gap: 12,601 `episode_chapters` rows hold no source kind (12,284 rows of that table are `researched`), and 24,149 of the 25,203 verdict source entries (96 %) carry no kind word at all.

Read from: the repo at `a3fd9312` (working tree; `scripts/ingest/research/batch26/out/relife.json` has uncommitted changes and was read as it is on disk); row counts from `db-counts.txt` (read 2026-12-17), used as given. Nothing below proposes anything.

---

## 1. The registered words

Every word the labels registry (`scripts/ingest/lib/labels/`, generated into `docs/labels.md`) holds for a column that says where a value was read, who wrote it, or how settled it is. "Lands on" is the label it maps to in the registry. "Who writes it" comes from the code or the runbook where they say; the label records themselves carry only `who: 'rule'` (how the word maps to its label, `labels/types.ts:24`), never a writer.

### Words registered, with rows today

| stored word | column | lands on (the label's own line) | who writes it | rows | registered at |
|---|---|---|---|---|---|
| `manual` | `chapter_anchors.source` | Certainty: Researched ("Researched, all of them. Ruled is written from here on") | the research path (`/apply-batch`) | 4,833 | `any-value.ts:102` |
| `afg` | `chapter_anchors.source` | Read from: Anime Filler Guide ("Certainty: Derived") | AFG chart writer, `syncAnchors` (runbook §1) | 4,516 | `any-value.ts:30` |
| `afg-continua` | `chapter_anchors.source` | Read from: Anime Filler Guide ("One name on screen, two stored: each table is re-derived on its own") | `applyContinua` (runbook §1) | 54 | `any-value.ts:31` |
| `mu` | `chapter_anchors.source` | Read from: MangaUpdates ("Certainty: Derived") | `applyMuFrontier` (runbook §1, `G31`) | 17 | `any-value.ts:48` |
| `wiki` | `chapter_anchors.source` | Read from: A fan wiki ("Researched by hand from the Berserk fan wiki. Certainty: Researched") | by hand | 5 | `any-value.ts:63` |
| `healer` | `chapter_anchors.continue_source` | Certainty: Best estimate ("Inferred by our own rule from what is stored; no source says it") | the healer | 3,005 | `any-value.ts:96` |
| `manual` | `chapter_anchors.continue_source` | Certainty: Researched and Ruled, both ("Hand-set and frozen: no healer may overwrite it") | by hand | 891 | `any-value.ts:104, 114` |
| nothing set | `chapter_anchors.continue_source` | no label: "left empty" | none | 5,529 | `outside.ts` (labels.md:429) |
| `research` | `episode_annotations.origin` | Certainty: Researched | the research path | 3,146 | `any-value.ts:103` |
| `ruling` | `episode_annotations.origin` | Certainty: Ruled ("Decided by me") | my rulings | 390 | `any-value.ts:113` |
| `community` | `episode_annotations.basis` | Accepted as canon: by the fans | the research path | 61 | labels.md:159 |
| `author` | `episode_annotations.basis` | Accepted as canon: by the author | the research path | 60 | labels.md:157 |
| `studio` | `episode_annotations.basis` | Accepted as canon: by the studio | the research path | 1 | labels.md:158 |
| nothing set | `episode_annotations.basis` | no label: "The note is not an acceptance" | none | 3,414 | `outside.ts` (labels.md:416) |
| `researched` | `episode_chapters.certainty` | Certainty: Researched ("Settled by reading several sources") | writer `manual` (`episode-chapters.ts:139`) | 12,284 | `any-value.ts:107` |
| `derived` | `episode_chapters.certainty` | Certainty: Derived ("Read straight from a source by a script") | writers `afg`, `afg-continua`, `mu` (`episode-chapters.ts:135-137`) | 7,961 | `any-value.ts:91` |
| `worked_out` | `episode_chapters.certainty` | Certainty: Best estimate | the conversion, on a part row (`episode-chapters-convert.ts:477, 676`) | 3,420 | `any-value.ts:97` |
| `ruled` | `episode_chapters.certainty` | Certainty: Ruled | no writer sets it in `WRITER_PROVENANCE` | 0 | `any-value.ts:115` |
| `anime_filler_guide` | `episode_chapters.source_kind` | Read from: Anime Filler Guide ("a fan-kept chart of each episode's type and chapters") | writers `afg`, `afg-continua` | 11,064 | `any-value.ts:36` |
| `anime_filler_list` | `episode_chapters.source_kind` | Read from: Anime Filler List | none today | 0 | `any-value.ts:25` |
| `anilist` | `episode_chapters.source_kind` | Read from: AniList | none today | 0 | `any-value.ts:43` |
| `mangaupdates` | `episode_chapters.source_kind` | Read from: MangaUpdates | writer `mu` | 0 | `any-value.ts:50` |
| `wikipedia` | `episode_chapters.source_kind` | Read from: Wikipedia ("One site, spelled two ways today") | none today | 0 | `any-value.ts:58` |
| `a_fan_wiki` | `episode_chapters.source_kind` | Read from: A fan wiki ("Named: the One Piece Wiki, Narutopedia") | writer `wiki` | 0 | `any-value.ts:65` |
| `another_site` | `episode_chapters.source_kind` | Read from: Another site ("Kept by its address, with its class in the source register") | none today | 0 | `any-value.ts:70` |
| `scan_reader` | `episode_chapters.source_kind` | Read from: Scan reader ("A scanned copy of the source, read to check a page") | none today | 0 | `any-value.ts:76` |
| nothing set | `episode_chapters.source_kind` | no label: "Where the row was read is not stored yet" | writer `manual` (`sourceKind: null`, `episode-chapters.ts:139`) | 12,601 | `outside.ts` (labels.md:431) |
| `manual` | `episode_chapters.written_by` | Certainty: Researched | the research path | 12,601 | `any-value.ts:106` |
| `afg` | `episode_chapters.written_by` | Read from: Anime Filler Guide | AFG writer | 11,064 | `any-value.ts:34` |
| `afg-continua` | `episode_chapters.written_by` | Read from: Anime Filler Guide | continua writer | 0 | `any-value.ts:35` |
| `mu` | `episode_chapters.written_by` | Read from: MangaUpdates | MU writer | 0 | `any-value.ts:49` |
| `wiki` | `episode_chapters.written_by` | Read from: A fan wiki | by hand | 0 | `any-value.ts:64` |
| `wikipedia` | `volume_boundaries.source` | Read from: Wikipedia | `volumes-backfill` (runbook §1) | 3,012 | `any-value.ts:57` |
| `research` | `volume_boundaries.source` | Certainty: Researched | the research path | 182 | `any-value.ts:105` |
| `halo` | `watch_order_entries.origin` | Read from: AniList ("The row is read from AniList … A value, not a row, says where it came from") | `discovery-stage.ts` (runbook §1) | 815 | `any-value.ts:42` |
| `wiki` | `watch_order_entries.origin` | Read from: Wikipedia ("Its source is read from the entry's own record, not assumed") | Wikipedia episode fill | 39 | `any-value.ts:56` |
| `afl` | `episodes.minted_by` | Read from: Anime Filler List | AFL writer | not in db-counts.txt | `any-value.ts:23` |
| `stitch` | `episodes.minted_by` | Read from: Anime Filler List ("Two sources on one row: … AniList for the seasons") | stitch | not in db-counts.txt | `any-value.ts:24` |
| `afg` | `episodes.minted_by` | Read from: Anime Filler Guide | AFG writer | not in db-counts.txt | `any-value.ts:32` |
| `anilist` | `episodes.minted_by` | Read from: AniList | AniList writer | not in db-counts.txt | `any-value.ts:41` |
| `wiki` | `episodes.minted_by` | Read from: Wikipedia | Wikipedia writer | not in db-counts.txt | `any-value.ts:55` |
| `manual` | `episodes.minted_by` | Certainty: Ruled ("with the source the ruling cites") | my rulings | not in db-counts.txt | `any-value.ts:112` |

Also registered and stored in no column: Confidence `high` ("2+ independent sources agree on the exact chapter") and `medium` ("a single strong source, or an arc-span derivation"), `any-value.ts:128-133`, "no stored value keeps it today"; and Differs from its source: `adjusted`, `any-value.ts:144`.

### Columns that hold a source word and have no registered word

The registry's table list (`labels/types.ts:11-22`) does not name these tables, or names the table and not the column.

| stored word | column | rows |
|---|---|---|
| `resolve` | `ingest_flags.source` | 411 |
| `afg` | `ingest_flags.source` | 276 |
| `afl` | `ingest_flags.source` | 272 |
| `wikipedia` | `ingest_flags.source` | 186 |
| `mangaupdates` | `ingest_flags.source` | 126 |
| `research` | `ingest_flags.source` | 60 |
| `ruling` | `ingest_fractionals.source` | 38 |
| `wikipedia` | `ingest_fractionals.source` | 16 |
| `anilist` | `series_external_ids.source` | 375 |
| `mal` | `series_external_ids.source` | 373 |
| `afl` | `series_external_ids.source` | 291 |
| `afg` | `series_external_ids.source` | 144 |
| `anilist` | `related_work_external_ids.source` | 789 |
| `mal` | `related_work_external_ids.source` | 768 |
| `wiki` | `related_work_external_ids.source` | 11 |
| `research` | `episode_correspondence.origin` | 63 |
| `ruling` | `series_arcs.origin` | 8 |
| `1` | `source_map.confidence` | 201 |
| `0.95` | `source_map.confidence` | 158 |
| `0.85` | `source_map.confidence` | 5 |

### Named "source" but about the work the anime adapts (registered, all held)

| stored word | column | rows |
|---|---|---|
| `manga` | `series.source_type` | 276 |
| `light_novel` | `series.source_type` | 44 |
| `original` | `series.source_type` (lands on "Anime") | 39 |
| `visual_novel` | `series.source_type` | 9 |
| `video_game` | `series.source_type` | 4 |
| `manhwa` | `series.source_type` | 2 |
| `webtoon` | `series.source_type` | 1 |
| `adaptation` | `series.source_relation` | 335 |
| nothing set | `series.source_relation` (lands on "Anime-first") | 39 |
| `parallel` | `series.source_relation` | 1 |

db-counts.txt ends with a pair under no heading: `"files": 164, "n": 6932` (lines 74-75). I do not know what it counts.

---

## 2. The verdicts' own words for a source

Script: `/private/tmp/claude-501/s/476717970923/scratchpad/rm96/verdict_sources.py` (run `python3 -I verdict_sources.py /Users/sean/Projects/mangamapper`); its output: `verdict-sources.txt` and `verdict-sources.json` beside it. It reads every JSON under `scripts/ingest/research/*/out*/` (recursively), takes each `sources[]` and `citations[]` entry (a plain URL string, or an object with `url`), and groups `lineage` by how it opens (its `RULES` list; the groups are by opening words only).

### Folders covered

| folder | verdict files | how a source is written |
|---|---|---|
| `batch14/out` to `batch25/out` (and `batch17/out2`) | 391 | plain URL strings; no kind |
| `batch26/out` | 28 | objects `{url, quote, shows, lineage}`: 926 entries |
| `discovery/out` | 67 | URL strings, and 128 objects `{url, what, tier}` |
| `scripts/ingest/history/` | 0 | no JSON: apply scripts only (`.ts`) |
| not read | | `*/verify/` (verifier notes), `batch26/readings-*`, `batch26/dry`, the two `.md` files in `batch26/out` |

### Lineage strings, by how they open (batch 26 only)

| opens with | what it names | entries | distinct strings | verdict files |
|---|---|---|---|---|
| `fan scan:` | a fan's scan, its group or "uploader not shown", the reader site, the day read | 281 | 40 | 9 |
| a write-up's name (`Lost in Anime`, `Wrong Every Time`, `In Asian Spaces`, `Anime News Network`, `AllYourAnime.net`, `perry-r.hatenablog.com`, `dancing-shigeko.com`, `programming-cafe.com`, `Rumic World`, `comicbook.com`, `Anime! Anime!`) | an episode review, recap blog, or comparison table | 163 | 41 | 9 |
| `en.wikipedia` / `English Wikipedia` / `Wikipedia` / `ja.wikipedia` / `en-WP` / `ja-WP` / `it.wikipedia` | Wikipedia's editors, mostly through the MediaWiki API | 134 | 46 | 25 |
| a fan wiki's host (`saintseiya.fandom.com/es`, `goldenkamuy.fandom`, `ousamaranking.fandom.com`, `kamisamahajimemashita.fandom`, `worldtriggerwiki.com`, `fan wiki (…)`) | a fan wiki read live or through its API | 128 | 20 | 8 |
| `archive of` | the Internet Archive's copy of a host, with the capture date | 123 | 88 | 14 |
| `licensor` / `official site` / a broadcaster or publisher's name (Bandai Channel, Fuji TV, Nippon TV, Coamix, KADOKAWA, Shogakukan, comico on BookLive) | the licensor's synopsis, a publisher's page | 65 | 35 | 17 |
| `subtitles:` / `subf2m.co` | a subtitle track and its host | 9 | 2 | 1 |
| other (Moegirl, TV Guide, WaniKani forum, thetv.jp, weebcentral's chapter list, ホンシェルジュ) | | 6 | 6 | 5 |
| `TheTVDB` | a user-edited episode guide | 5 | 4 | 3 |
| `MangaDex's API` | a chapter listing only | 4 | 4 | 4 |
| `Sean's viewing` | my own viewing of the episode | 3 | 3 | 3 |
| `second reader's page` | the verifier's saved read | 3 | 1 | 1 |
| `Anime Filler List` | the list's series page | 1 | 1 | 1 |
| `read in Sean's browser` | a page I opened (MangaDex, Viz's edition) | 1 | 1 | 1 |

The `discovery` verdicts use a `tier` word instead: `licensor` 73, `cross-check` 33, `ja-WP` 13, `en-WP` 9.

### Hosts by source entries (all 526 files)

Kind: the lineage group it was cited under in batch 26, or the `discovery` tier; "none" where the entry is a bare URL.

| # | host | entries | verdict files | kind it was used as |
|---|---|---|---|---|
| 1 | `en.wikipedia.org` | 4,067 | 340 | none 3,933; Wikipedia 124; tier en-WP 9; licensor 1 |
| 2 | `ja.wikipedia.org` | 1,663 | 273 | none 1,641; tier ja-WP 13; Wikipedia 9 |
| 3 | `naruto.fandom.com` | 924 | 26 | none |
| 4 | `www.animefillerguide.com` | 817 | 109 | none |
| 5 | `dragonball.fandom.com` | 643 | 24 | none |
| 6 | `web.archive.org` | 614 | 95 | none 463; archive of 123; tier licensor 15; write-up 10; tier cross-check 2; licensor 1 |
| 7 | `rezero.fandom.com` | 610 | 4 | none |
| 8 | `onepiece.fandom.com` | 589 | 13 | none |
| 9 | `gintama.fandom.com` | 372 | 3 | none |
| 10 | `www.kanzenshuu.com` | 361 | 21 | none |
| 11 | `record-of-ragnarok.fandom.com` | 342 | 3 | none |
| 12 | `dgrayman.fandom.com` | 315 | 2 | none |
| 13 | `programming-cafe.com` | 304 | 22 | none 300; write-up 4 |
| 14 | `hokuto.fandom.com` | 301 | 13 | none |
| 15 | `tensura.fandom.com` | 279 | 3 | none |
| 16 | `ranma.fandom.com` | 248 | 8 | none |
| 17 | `reborn.fandom.com` | 247 | 2 | none |
| 18 | `kinnikuman.fandom.com` | 245 | 8 | none |
| 19 | `kingdom.fandom.com` | 242 | 7 | none |
| 20 | `opwiki.org` | 240 | 6 | none |
| 21 | `myheroacademia.fandom.com` | 232 | 4 | none |
| 22 | `weebcentral.com` | 231 | 8 | fan scan 227; second reader's page 3; other 1 |
| 23 | `dragonquest.fandom.com` | 219 | 15 | none |
| 24 | `www.animefillerlist.com` | 208 | 83 | none 207; Anime Filler List 1 |
| 25 | `www.detectiveconanworld.com` | 206 | 5 | none |
| 26 | `sailormoon.fandom.com` | 205 | 6 | none |
| 27 | `myanimelist.net` | 196 | 40 | none 194; tier cross-check 2 |
| 28 | `toriko.fandom.com` | 195 | 2 | none |
| 29 | `toarumajutsunoindex.fandom.com` | 186 | 6 | none |
| 30 | `beelzebub.fandom.com` | 175 | 5 | none |
| 31 | `kenshin.fandom.com` | 175 | 4 | |
| 32 | `coco13.club` | 167 | 9 | |
| 33 | `beastars.fandom.com` | 165 | 4 | |
| 34 | `www.b-ch.com` | 165 | 28 | |
| 35 | `ccsakura.fandom.com` | 163 | 4 | |
| 36 | `sketdance.fandom.com` | 162 | 1 | |
| 37 | `saintseiya.fandom.com` | 161 | 5 | |
| 38 | `dragonballuniverse.fandom.com` | 157 | 2 | |
| 39 | `api.mangadex.org` | 154 | 35 | |
| 40 | `nanatsu-no-taizai.fandom.com` | 149 | 7 | |
| 41 | `mangadex.org` | 148 | 14 | |
| 42 | `hunterxhunter.fandom.com` | 146 | 6 | |
| 43 | `yakusokunoneverland.fandom.com` | 144 | 2 | |
| 44 | `bobobo.fandom.com` | 136 | 2 | |
| 45 | `zatchbell.fandom.com` | 132 | 3 | |
| 46 | `yuyuhakusho.fandom.com` | 131 | 4 | |
| 47 | `bleach.fandom.com` | 129 | 9 | |
| 48 | (no host: free text, not a URL) | 128 | 6 | |
| 49 | `claymorenew.fandom.com` | 116 | 3 | |
| 50 | `eyeshield21.fandom.com` | 107 | 5 | |
| 51 | `www.animenewsnetwork.com` | 107 | 42 | |
| 52 | `lineup.toei-anim.co.jp` | 105 | 15 | |
| 53 | `shugochara.fandom.com` | 104 | 2 | |
| 54 | `edenszero.fandom.com` | 102 | 2 | |
| 55 | `hikago.fandom.com` | 102 | 1 | |
| 56 | `www.toei-anim.co.jp` | 102 | 10 | |
| 57 | `diamondnoace.fandom.com` | 101 | 2 | |
| 58 | `re-zero-anime.jp` | 100 | 4 | |
| 59 | `ravemaster.fandom.com` | 98 | 1 | |
| 60 | `rq87.flyingomelette.com` | 98 | 8 | |
| | the other 466 hosts | 5,773 | | |

Together: `*.fandom.com` is 164 hosts, 12,175 entries (by substring) in 450 files. `web.archive.org`'s copies are mostly of `www.tv-tokyo.co.jp` (147 with its `:80` form), `www.allyouranime.net` (63), `www.ytv.co.jp` (54), `www.xebec-inc.co.jp` (25), `conanwiki.org` (20).

### Pages that refused, as batch 26 recorded them

145 `could_not_reach` records. Most named hosts: `myanimelist.net` 10, `www.animefillerguide.com` 10, `randomc.net` 6, `comicvine.gamespot.com` 5, `books.shueisha.co.jp` 5, then 3 each for `comic-zenon.com`, `www.tv-tokyo.co.jp`, `web.archive.org`, `www.viz.com`; 10 records hold no URL in `refused`. Full list in `verdict-sources.json` ▸ `refused_hosts`.

---

## 3. What the prose says about each host or kind

Homes, short names: PROTOCOL = `scripts/ingest/research/batch26/PROTOCOL.md`; READERS and SOURCES = `docs/restructure/2026-12-14-rm73-sources/`; SCAN-1/2/3 = `SCAN-SURVEY.md`, `-2`, `-3`; CAL = `SCAN-CALIBRATION.md`; SUB-1/2/3 = `SUB-SURVEY-*.md`; AGENT = `.claude/agents/research-agent.md`; VERIFIER = `.claude/agents/verdict-verifier.md`; ARCH = `docs/architecture.md`; RUNBOOK = `docs/runbook.md`; WCGET = `batch26/wcget.py`. "Cited" is entries and verdict files from section 2.

### Scan readers and publishers' readers

| host or kind | what it serves | standing (day) | cap | homes | cited | where two files differ |
|---|---|---|---|---|---|---|
| `weebcentral.com` (images `scans.lastation.us`, `official.lowee.us`, `hot.planeptune.us`) | fan scans, aggregator | readable (SCAN-1, 2026-12-16; `hot.planeptune.us` 2026-12-17); calibrated (CAL); 10 s crawl delay, one shared clock, reached only through WCGET | a list on a fan scan alone is medium at most; 40 images a list | PROTOCOL:221-225, 292-297; SCAN-1; CAL; WCGET:37; READERS:65, 229 | 231 / 8 | READERS:229 "Weeb Central and Rawkuma are plain pages behind a bot check at the door"; SCAN-1 "readable". CAL's heading says "read 2026-12-16", its comment and PROTOCOL:292 say 2026-12-17 |
| `mangakatana.com` (`i1.mangakatana.com`) | fan scans, numbered by volume | adopted as a reading copy (READERS call 7, 2026-12-14); readable (SCAN-2, 2026-12-16); "second reader site since 2026-12-17", 8 s, not yet in WCGET | as fan scan | READERS:203, 293; SOURCES:19; SCAN-2; PROTOCOL:231-236 | 17 / 2 | none found |
| `www.twbzmg.com` (`s1.bzcdn.net`, `s2.bzcdn.net`) | a Traditional Chinese edition, by volume | standing (READERS:213); readable (SCAN-3, 2026-12-16); in WCGET since 2026-12-17 | as fan scan | READERS:213; SCAN-3; PROTOCOL:239-240; WCGET:3, 38 | 38 / 1 | none found |
| `mangafreak.me`, `mangaread.org`, `readmanga.cc` | fan scans, pages | adopted for pages (READERS call 7, 2026-12-14); none carries Project ARMS (SCAN-2, SCAN-3); readmanga's terms forbid "Excessive automated scraping" | as fan scan | READERS:204-206, 293; PROTOCOL:239; SCAN-2; SCAN-3 | 0 | none found |
| `mangapill.com`, `swarm.ws`, the fanfox family (`fanfox.net`, `mangatown.com`, `mangahome.com`, `www.mangahere.cc`) | chapter lists | "to cross-check a numbering" (READERS call 7); listing-only (SCAN-2, 2026-12-16; image hosts refused) | | READERS:207-210, 294; SCAN-2; PROTOCOL:235 | 0 | none found |
| raws `raw1001.net`, `mangaraw4u.com` (also `mangaraw.best`, `spoilerplus.sc`) | Japanese scans | standing (READERS:212); neither carries Project ARMS (SCAN-3) | | READERS:212; PROTOCOL:240; SCAN-3 | not counted | none found |
| the 21 reader sites that name Anthropic's agents (`atsu.moe`, `webnex.cc`, `xcomic.me`, `mangak.io`, `mangastash.org`, `mangadot.net`, `mangataro.org`, `reimanga.net`, `comico.moe`, `nihonkuni.com`, `rawfree.me`, and ten more) | fan scans | off for an agent; mine to check by hand (calls 6, 12, 2026-12-14) | | READERS:193-197, 286-292, 317-318, 335 | not counted | READERS:335: under call 12's reading, `mangastash.org` (names `ClaudeBot` only) changes |
| `mangadex.org` / `api.mangadex.org` | chapter listings; pages | ID bridge, "its own chapter data: unusable coverage for licensed series" (ARCH roster, 2026-08-22); pages read, a reading copy (READERS call 10, ARCH Access, 2026-12-14); listing-only, `/at-home/` disallowed (SCAN-1, PROTOCOL, 2026-12-16) | | ARCH:45, 425; READERS:230, 241, 299-301; SCAN-1; PROTOCOL:187-189, 226, 241-242; AGENT:220-224, 311; RUNBOOK §1 (`I6`) | 332 / 47 | ARCH Access says pages work, "nothing" needed; PROTOCOL says pages are closed to agents and "the later reading stands" |
| GigaViewer readers (`shonenjumpplus.com`, `comic-days.com`, `comic-action.com`, `www.sunday-webry.com`, `tonarinoyj.jp`, `comic-zenon.com`) | publishers' free chapters | SCAN-1 (2026-12-16): readable for five, `comic-days.com` refused; PROTOCOL: "NOT read by an agent … Sean ruled a refusal", mine to open | | SCAN-1; PROTOCOL:226-229 | `comic-zenon.com` 2, `shonenjumpplus.com` 2 | SCAN-1 "readable" against PROTOCOL's ruling |
| `www.ganganonline.com` | publisher's free chapters | readable (SCAN-1, 2026-12-16); an agent reads it (PROTOCOL:225) | | SCAN-1; PROTOCOL:225 | 1 / 1 | none found |
| MANGA Plus, `www.viz.com`, K MANGA, ComicWalker | official readers | MANGA Plus refused; Viz, K MANGA, ComicWalker listing-only (SCAN-1); Viz's terms forbid robots (SOURCES:15); all mine to open (PROTOCOL:229) | | SCAN-1; SOURCES:15, 17-18, 38; PROTOCOL:229 | `viz.com` 2 / 1 | none found |
| `bookwalker.jp`, `mangabuddy.com`, `asuracomic.net`, `kissmanga.in`, `mangasee123.com`, `comic.pixiv.net` (pages), `tcbonepiecechapters.com` | various | barred by robots (SCAN-1, SCAN-2) | | SCAN-1; SCAN-2; PROTOCOL:236 | not counted | none found |
| MangaFire, Comix, MangaHub, Mangago, KLZ9, Nicomanga | readers | "closed to a script, by the site's own design" (READERS); `mangafire.to` "not judged (script shell)", `mangago.me` "refused" (SCAN-1) | | READERS:215-216; SCAN-1; SCAN-2 | not counted | none found |
| `natomanga.com`, `comick.dev`, `mangareader.to`, `bato.to` | readers | refused or closed (SCAN-1, SCAN-2) | | SCAN-1; SCAN-2 | not counted | none found |
| fan scan (the kind) | the chapter itself | a source since my call 53, 2026-12-16; after official and fan-written sources; labeled "fan scan: …"; calibrated first | medium if alone, "fan scan only" flagged; 40 images a list | PROTOCOL:181-218 | 281 entries | AGENT and VERIFIER do not mention it |

### Wikis and catalogs

| host or kind | what it serves | standing (day) | cap | homes | cited | where two files differ |
|---|---|---|---|---|---|---|
| Fandom wikis (`<name>.fandom.com`) | per-episode chapter fields | read through the MediaWiki API, never HTML (AGENT:31-32, `R6`); robots names `ClaudeBot`; API and dumps only (READERS call 12, 2026-12-14); API works (ARCH Access, 2026-12-12 and 2026-12-14); pages answer 403 | a wiki's pages in every language are one lineage (PROTOCOL:126-128; AGENT:150) | AGENT; READERS:322-344; SOURCES:21, 44, 52, 67-81; ARCH:422-423, 434; SUB-2 (`kingdom.fandom.com` robots: 403 challenge) | 12,175 / 450 | AGENT:24-27 and VERIFIER:25: a refused page is never read from "a mirror, a cached or archived copy"; PROTOCOL:163-175 replaces that for batch 26, and 123 batch-26 entries read a wiki's archive "because the live host answers a Cloudflare challenge" |
| Fandom's database dumps | every page, with history | downloaded for Naruto and One Piece; Kenichi's refused (`InvalidObjectState`) (2026-12-14) | | SOURCES:52, 67-73; ARCH:422 | | none found |
| `opwiki.org` (the German One Piece wiki) | page ranges | reads without a login (SOURCES, 2026-12-14) | | SOURCES:45, 53; AGENT:308 | 240 / 6 | none found |
| Wikipedia (`en.`, `ja.`) | volume boundaries, episode lists | a pipeline source (ARCH roster, RUNBOOK §1); read as wikitext through the API | languages: one lineage (PROTOCOL:126-128) | ARCH:47; RUNBOOK:29; AGENT:160, 191, 274 | en 4,067 / 340; ja 1,663 / 273 | none found |
| Moegirl, Nicopedia, Pixiv encyclopedia (`dic.pixiv.net`), Aniwota Wiki, Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, Shikimori | wikis and databases | blocked (SOURCES, 2026-12-14); `dic.pixiv.net` "refuses agents (Cloudflare 403)" (AGENT:284) | `dic.pixiv.net`: cross-check | SOURCES:41-42; AGENT:284 | Moegirl 1 lineage | none found |
| MyAnimeList (`myanimelist.net`, `api.myanimelist.net`) | forums, data | "Jikan/MAL … Dropped" (ARCH roster, 2026-08-22); its API works with my client ID (ARCH Access, 2026-12-14); its agreement: API only (SOURCES:29, 37) | forums are leads (PROTOCOL:48) | ARCH:49, 420; SOURCES:29, 37, 50; READERS:146 | 196 / 40; refused 10 times in batch 26 | ARCH roster "Dropped" against ARCH Access "works" |
| Annict API | Japanese broadcast data | works with my token (2026-12-14) | | ARCH:421; SOURCES:51 | 0 | none found |
| Notify.moe API | episode titles, air times, Syoboi ids | adopted (READERS call 8, 2026-12-14); works | | READERS:236-237, 296; ARCH:426 | 0 | none found |
| Japan's Media Arts Database | magazine contents to 2017 | the base chapter list to 2017 (READERS call 9, 2026-12-14); works | | READERS:244-261, 297; SOURCES:13; ARCH:424 | 0 | none found |
| MangaBaka, Kuroiru, Yomoru | copies of MangaUpdates' text; season ends | MangaBaka "peek-only, never a citation" (AGENT:152); a cross-check (READERS:238-241) | | AGENT:152; READERS:238-241 | not counted | none found |
| AniDB, TheTVDB, TMDB, Kitsu, Trakt, Anime-Planet | episode data | a key or an account (SOURCES:43); `wiki.anidb.net` refused (ARCH:432) | | SOURCES:26, 43-44; ARCH:432-433 | `thetvdb` 11 / 6 | none found |

### The episode side

| host or kind | what it serves | standing (day) | cap | homes | cited | where two files differ |
|---|---|---|---|---|---|---|
| `www.b-ch.com` (Bandai Channel) | the licensor's per-episode synopsis | regular source (call 61, 2026-12-17); playback needs a sign-in | one lineage, "events or a table, never a ruling" | AGENT:243-244, 312 | 168 / 29 | FINDINGS call 61 names blood-blockade-battlefront among its verdicts; `batch26/out/blood-blockade-battlefront.json` does not cite the host |
| `wrongeverytime.com` | scene-by-scene episode reviews | regular source (call 61, 2026-12-17) | one lineage | AGENT:244 | 16 / 1 | call 61 names three series' verdicts (kamisama-kiss, railgun, ranking-of-kings); the batch-26 JSON cites it in `ranking-of-kings.json` only |
| `programming-cafe.com` | a Japanese episode-to-chapter table | regular source (call 61, 2026-12-17) | one lineage | AGENT:244, 254, 296, 302 | 304 / 22 | none found |
| licensors' and broadcasters' sites | per-episode synopses | "decisive for multi-block episodes" (AGENT:243); may survive on the Wayback Machine (AGENT:268); a licensor host can move (AGENT:303) | | AGENT:145, 243, 268, 270, 303; PROTOCOL:46 | 65 batch-26 entries; `discovery` tier `licensor` 73 | none found |
| TV Tokyo (`www.tv-tokyo.co.jp`) | synopses for four big series | a wall: robots names `anthropic-ai` (2026-12-14); archived copies read in batch 25 stay, no agent reads more (SOURCES call 1) | | SOURCES:27, 35, 83-85, 91-92; READERS:25-26; ARCH:428 | 247 / 24 (live and archived) | none between files; see section 5 |
| `cal.syoboi.jp` | the Japanese broadcast record | its API ruled for use, "not run yet" (ARCH Access, 2026-12-14); robots disallows `/db`, `/json` | | ARCH:429; SOURCES:28, 40, 86-87, 93-95; READERS:27-29; AGENT:151, 243, 290 | 76 / 21 | AGENT:151 names its `db.php` lookup as "the instrument"; ARCH Access says the API has not been run |
| Japanese recap blogs (hatenablog, fc2, livedoor, ameblo) | an episode scene by scene | a source; two that do not copy each other are two lineages | | PROTOCOL:243-246 | `hatenablog` 16 / 10 | none found |
| Japanese search pages (Yahoo, Bing, DuckDuckGo); filmarks, anikore, Yahoo Chiebukuro | | bar agents; the last three name Anthropic's agents | | PROTOCOL:245-246 | | none found |
| Reddit | episode threads | refused, 403 (2026-12-14) | | SOURCES:36; ARCH:430 | 8 / 2 (batch 14) | none found |
| My viewing (the kind) | the episode itself | a rung of the ladder; calibration for a track | | PROTOCOL:250-255, 266, 278 | 3 entries | none found |
| Subtitles (the kind) | timed lines | a source for the episode side (my word, 2026-12-17) | medium on a fan track alone | PROTOCOL:256-274 | 9 entries | none found |
| `Ajatt-Tools/kitsunekko-mirror` (GitHub API and raw) | Japanese tracks | readable (SUB-2, 2026-12-17); 330 of 375 series have a folder (SUB-3) | as subtitles | SUB-2; SUB-3; PROTOCOL:269-273 | 0 (`kitsunekko` 8 / 1 in batch 22) | none found |
| `subf2m.co` (`isubcdn.com`) | English season packs | readable (SUB-2, 2026-12-17) | as subtitles | SUB-2; PROTOCOL:268 | 9 / 1 | none found |
| Subtitle Cat | the original-language file | readable (SUB-2) | as subtitles | SUB-2; PROTOCOL:271 | 0 | none found |
| OpenSubtitles, SubDL, SubSource, Tumblr transcripts | tracks | barred or challenge (SUB-2, 2026-12-17) | | SUB-2 | 0 | none found |
| `kitsunekko.net`, `jimaku.cc` | tracks | closed to agents; their mirrors are another source (my call 73) | | SUB-2:179; PROTOCOL:272-273 | | none found |
| the 109 streaming sites of everythingmoe | video and tracks | no track readable: 51 barred, 35 behind the player, 9 challenge (Crunchyroll among them), 5 not carried, 3 not reached, 5 barred on a path, 1 hard-subbed (SUB-1, 2026-12-17) | | SUB-1; PROTOCOL:274 | `crunchyroll` 11 / 8 | none found |
| Crunchyroll's terms | | not read: a script shell (SUB-2) | | SUB-2:131-141 | | none found |
| Stills (the kind) | frames of a named window | allowed as the last rung; "Not tried yet" | medium; 6 minutes, 60 stills a list | PROTOCOL:275-284 | 0 | none found |
| Hugging Face and Kaggle datasets | tracks | readable, wrong language or untimed, or not checked (SUB-2) | | SUB-2 | 0 | none found |

### The Internet Archive and fetching rules

| host or kind | what it serves | standing (day) | cap | homes | cited | where two files differ |
|---|---|---|---|---|---|---|
| `web.archive.org` (an archive's copy) | a page whose live host refused or is gone | one open route (my S57, 2026-12-16, kit `b6655d0`); "the same lineage as the live page" | not a second lineage | PROTOCOL:145-180; AGENT:268 | 614 / 95 | AGENT:24-27 and VERIFIER:25 bar an archived copy for a refused page; PROTOCOL:163 replaces that for batch 26 only |
| `archive.org` (lending) | books | lending only, no open volume (SCAN-2) | | SCAN-2 | | none found |
| GitHub (`github.com` robots names `ClaudeBot`, `Claude-User`) | | pages a stop; `api.github.com` and raw used (SUB-2 judgment call 1) | | SUB-2:177-180 | | none found |
| WCGET's host list | | 7 hosts: `weebcentral.com`, `scans.lastation.us`, `official.lowee.us`, `hot.planeptune.us`, `www.twbzmg.com`, `s1.bzcdn.net`, `s2.bzcdn.net` | 40 images a list | WCGET:37-38 | | `mangakatana.com` is "readable" and not on the list (PROTOCOL:234-235 says so by design) |

### The G family's records on sources (`docs/rules.md`)

| source | ids and names |
|---|---|
| all sources | `G1` the flag rule · `G3` recurring conditions flag once · `G5` authority tiers · `G9` hash gate · `G15` conditional GETs · `G16` etiquette: delay, UA, credit · `G28` restage from stored raw · `G29` validation tier is event-driven · `G47` freshness map · `G49` inline upkeep · `G50` new-source checklist · `G51` staging keeps everything · `G57` row provenance · `G58` budgeted edges |
| AFL | `G6` table and Quick List agree · `G7` row parse · `G8` alias defense · `G10` large-diff hold · `G11` empty hold · `G12` sparse guard · `G13` count mismatch flag · `G59` the mint rule |
| AFG | `G20` parse guards · `G22` continua · `G23` continua identity guard · `G26` CONTINUA_SUPPRESSED · `G27` continua END agrees (planned) · `G30` structural cross-check |
| MangaUpdates | `G31` MU frontier · `G32` D1 · `G33` sibling-scope ceiling · `G34` airing-pin · `G35` scope-consumed · `G36` A1 at the MU writer · `G37` MU_FRONTIER_SUPPRESSED · `G38` mu anchors re-derived · `G39` MU targets universal · `G41` manga-status cross-check · `G42` MU change detection · `G56` honest terminal |
| Wikipedia | `G43` page discovery · `G44` episode-list locks · `G45` fill-only · `G46` fractional rows staged · `G55` series window |
| AniList | `G60` rankings are a reader · `G61` a resolved stamp covers status and totals |
| other | `G4` permanent conditions (planned) · `G52` canon-tier creation · `G53` ruled air dates · `G54` air-date order |

The research protocol's source records are R-family, not G: `R3` two or more independent sources, `R4` instant answers and content farms are cross-check, `R5` fan mapping threads never alone, `R6` wikis through the MediaWiki API, `R7` a second wiki and the reverse index, `R16` confidence: high or medium.

---

## 4. The pipeline's automated sources

| source as the code names it | authoritative for (G5, ARCH roster) | stages in | stored under |
|---|---|---|---|
| AFL (`animefillerlist.com`) | episode types and per-episode rows | `ingest_afl_shows` | `afl` (`episodes.minted_by`; `ingest_flags.source` 272; `series_external_ids.source` 291); `stitch`; `anime_filler_list` (`source_kind`, 0 rows) |
| AniList (GraphQL) | series metadata and totals; naming | `ingest_anilist_media` | `anilist` (`episodes.minted_by`; `series_external_ids` 375; `related_work_external_ids` 789; `source_kind` 0 rows); `halo` (`watch_order_entries.origin` 815) |
| AniList rankings (`G60`) | nothing: staging only | `ingest_anilist_rankings` | none |
| AFG (`animefillerguide.com`) | chapter anchors, continua frontiers, volume boundaries, structural cross-check | `ingest_afg_pages` | `afg` (anchors 4,516; `written_by` 11,064; flags 276; external ids 144; `minted_by`); `afg-continua` (anchors 54); `anime_filler_guide` (`source_kind` 11,064) |
| MangaUpdates (MU) | frontier anchors, `latest_known_chapters`, manga-status cross-check | `ingest_mangaupdates` | `mu` (anchors 17; `written_by` 0); `mangaupdates` (flags 126; `source_kind` 0) |
| Wikipedia | volume boundaries; fill-only episode titles and dates; fractionals | `ingest_wikipedia_chapters`; `ingest_fractionals` | `wikipedia` (`volume_boundaries` 3,012; flags 186; fractionals 16; `source_kind` 0); `wiki` (`episodes.minted_by`; `watch_order_entries.origin` 39) |
| MangaDex | ID bridge (AniList, MAL, MU ids together; `I6`) | none named | no stored word |
| AOD snapshot, animeapi.my.id, arm.haglund.dev, AniList `idMal` | ID-mapping utilities | none named | `mal` (`series_external_ids` 373; `related_work_external_ids` 768) |
| AniraTeam/AniFiller | matcher validation seed only, "never shipped" | none | none |
| Jikan/MAL, Simkl, AniDB, SEO clones | dropped (ARCH, 2026-08-22) | none | none |
| the research path | not a source: how a value was settled | verdict JSON, readings files | `manual`, `research`, `researched`, `ruling` |

Sources: ARCH:37-55, 240-244; RUNBOOK:16-29; `docs/rules.md` G5.

---

## 5. The same thing under two names, and things with no name

- 12,601 `episode_chapters` rows hold no `source_kind`, the same count as `written_by` `manual`; the table has 12,284 `researched` rows. RM96 in `docs/PLAN.md:65` says 12,268 `researched` rows hold no kind; db-counts.txt does not cross the two columns, so I cannot check that figure here.
- Seven of the eight `source_kind` words are held by no row: `anime_filler_list`, `anilist`, `mangaupdates`, `wikipedia`, `a_fan_wiki`, `another_site`, `scan_reader`. `certainty` `ruled` is held by no row. `written_by` `afg-continua`, `mu` and `wiki` are held by no `episode_chapters` row, while `chapter_anchors.source` holds the same words (54, 17, 5).
- Kinds batch 26 uses with no stored word: an archive's copy (123 entries, 14 files), a write-up, review or recap (163, 9), a licensor, publisher or broadcaster (65, 17), a subtitle track (9, 1), TheTVDB (5, 3), my viewing (3, 3), a second reader's page (3, 1), a page read in my browser (1, 1). Fan scans (281 entries, 9 files) sit closest to `scan_reader`, which no row holds.
- One kind, four sets of words: batch 26 writes `lineage` prose (292 wordings); `discovery` writes `tier` (`licensor`, `cross-check`, `ja-WP`, `en-WP`); batches 14 to 25 write a bare URL; the database writes `source_kind`. 128 entries in batches 21 to 23 and `discovery` are free text with no URL (for example "MangaDex ch 109 'Sting' — 20 page images read").
- One stored word, two sources: `wiki` is Wikipedia in `episodes.minted_by` and `watch_order_entries.origin`, and a fan wiki in `chapter_anchors.source` and `episode_chapters.written_by` (`any-value.ts:55-56, 63-64`). `wiki` in `related_work_external_ids.source` (11 rows) is registered nowhere.
- One source, several words: Anime Filler Guide is `afg`, `afg-continua` and `anime_filler_guide`; Wikipedia is `wiki` and `wikipedia` (the label says "One site, spelled two ways today"); MangaUpdates is `mu` and `mangaupdates`; Anime Filler List is `afl`, `stitch` and `anime_filler_list`.
- One word, three meanings: `manual` is Researched in `chapter_anchors.source`, Ruled in `episodes.minted_by`, and hand-set (both) in `chapter_anchors.continue_source`.
- How a value was settled is stored as a source in four columns: `research` in `episode_annotations.origin`, `volume_boundaries.source`, `ingest_flags.source`, `episode_correspondence.origin`; `ruling` in `episode_annotations.origin`, `ingest_fractionals.source`, `series_arcs.origin`. The registry's own line: "'research' is how a value was settled, not where it was read".
- Seven columns hold 20 source words (4,571 rows) that no label registers: `ingest_flags.source`, `ingest_fractionals.source`, `series_external_ids.source`, `related_work_external_ids.source`, `episode_correspondence.origin`, `series_arcs.origin`, `source_map.confidence`.
- `episodes.minted_by` has six registered words and is not in db-counts.txt.
- Hosts cited heavily that none of the 15 prose homes names: `lostinanime.com` (77 entries, 6 files), In Asian Spaces (25, 2), `osama-ranking.com` (the licensor for Ranking of Kings; 19 lineage strings open with it), `www.detectiveconanworld.com` (206, 5), `rq87.flyingomelette.com` (98, 8), the Toei hosts `lineup.toei-anim.co.jp` and `www.toei-anim.co.jp` (105 and 102; AGENT:250 names "Toei 各話あらすじ" without a host). `www.kanzenshuu.com` (361, 21), `coco13.club` (167, 9) and `www.allyouranime.net` are named only in AGENT's trap notes.
- Adopted or ruled usable, and cited by no verdict: `mangafreak.me`, `mangaread.org`, `readmanga.cc` (call 7), Notify.moe (call 8), the Media Arts Database (call 9), Annict, Subtitle Cat.
- MangaDex's standing is stated three ways: an ID bridge with unusable chapter data (ARCH roster, 2026-08-22), pages readable (ARCH Access and READERS call 10, 2026-12-14), pages closed to agents (SCAN-1 and PROTOCOL, 2026-12-16).
- Weeb Central: "behind a bot check at the door" (READERS:229) and "readable" (SCAN-1).
- GigaViewer readers: "readable" for five (SCAN-1) and "NOT read by an agent" (PROTOCOL:226-229).
- MyAnimeList: "Dropped" (ARCH roster) and "works" (ARCH Access), in the same file.
- An archived copy: barred by AGENT:24-27 and VERIFIER:25, allowed by PROTOCOL:163-175 for batch 26; 123 batch-26 entries rest on one.
- Weeb Central's calibration is dated 2026-12-16 in CAL's heading and 2026-12-17 in CAL's comment and PROTOCOL:292.
- `cal.syoboi.jp`: ARCH Access says its API is ruled for use and "not run yet"; the verdicts cite the host 76 times in 21 files (batches 17 to 25 and `discovery`), and AGENT:151 calls it "the instrument".
- TV Tokyo: SOURCES call 1 and ARCH:428 say archived copies were read "in batch 25"; the verdicts cite `tv-tokyo` 247 times in 24 files across batches 20, 21, 22, 23, 25 and `discovery`, 147 of them archived copies; batch 26 cites it 0 times.
- Call 61 (FINDINGS:357) and the verdict JSON: `wrongeverytime.com` is named for three series and cited in one verdict file; `b-ch.com` is named for blood-blockade-battlefront, whose verdict JSON does not cite it.
- What I know of a host lives in 15 places for this list alone; Fandom's standing is written in AGENT, READERS, SOURCES, SUB-2 and three rows of ARCH Access (422, 423, 434); MangaDex's in 7 files.

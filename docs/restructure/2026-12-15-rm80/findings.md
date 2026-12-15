I've finished the inventory, read-only. Today nothing is stored that says which work a series' chapter numbers count in. `episode_chapters.work` is empty on all 15,263 rows, and the converter's own comment says "no stored fact says which work a series' numbers count in" (`scripts/ingest/lib/episode-chapters-convert.ts:58`). The work is known only from rulings and anchor notes. Three light novels hold positions, and each counts in a different work.

### 1. Stored words

Counts come from `q.mjs` pulls (series 375 of 375, chapter_anchors 9,417 of 9,417, episode_chapters 15,263 of 15,263, series_scopes 13 of 13, episode_annotations 3,538 of 3,538), tallied by `scripts/counts.mjs`.

| column | value | count | label and meaning (registry, word for word) |
|---|---|---|---|
| series.source_type | manga | 276 | "Manga": "A Japanese comic" (`labels/series.ts:19`) |
| | light_novel | 44 | "Light novel": "A Japanese illustrated novel, mapped by volume" |
| | original | 39 | "Anime": "The anime is its own source" (key `anime`, stored `original`) |
| | visual_novel | 9 | "Visual novel": "…no chapters to map" |
| | video_game | 4 | "Video game": "A video game: no chapters to map" |
| | manhwa | 2 | "Manhwa": "A Korean comic" |
| | webtoon | 1 | "Webtoon": "A webcomic from outside Japan, Korea and China" |
| | manhua, doujinshi, web_novel, novel | 0 | agreed (call 14), stored nowhere; `other` is retired |
| series.source_relation | adaptation | 335 | "Adaptation": "The anime adapts the source" |
| | null | 39 | "Anime-first": "The anime is its own source. A manga made beside it or after it is not its source" (the same 39 as `original`) |
| | parallel | 1 | "Parallel telling": "Two official tellings of one outline that was never published, by my ruling" |
| | not_known_yet | 0 | agreed (W8) |
| series.manga_anilist_id | set | 280 | manga 275, manhwa 2, original 1, light_novel 1, video_game 1 |
| | null | 95 | light novel 43, original 38, visual novel 9, game 3, webtoon 1, manga 1 |
| series.mapping_mode | chapter | 365 | one stored word behind three labels: "Mapped", "Nothing to map", "Not mapped yet" |
| | loose | 10 | "Loosely mapped" |
| series.manga_status | finished 214, none 95, publishing 64, discontinued 2 | 375 | question "Source status"; `none` covers both "None" and "Not read yet" |
| chapter_anchors.volume | set / null | 8,211 / 1,206 | no label |
| episode_chapters.work | null | 15,263 | `docs/architecture.md:238`: "empty means the series' own source" |
| episode_chapters.volume | null | 15,263 | |
| episode_chapters.source_kind | anime_filler_guide 9,658, null 5,605 | 15,263 | where a fact was read (`lib/episode-chapters.ts:20-28`) |
| series_scopes | rows | 13 | "the range of the source manga an entry owns" |
| episode_annotations.kind | chain_source 14, side_source 54 | 68 | "Same story, other series" and "Another work" (the work's name and medium are only in the note) |

### 2. Code words

| word | where | what it means there | same word in the registry or on screen? |
|---|---|---|---|
| SOURCE_KINDS (value, noun, unit, tailBadge, seriesLabel) | `source-kinds.ts:23-62` | the registry of source kinds | the labels file has its own words (table 5) |
| unit: chapter / volume / none | `source-kinds.ts:21` | comics count in chapters, novels in volumes; visual novel, game, original and other have none | the screen always shows "ch" |
| noun | `:26` | light_novel is "novel", video_game "game", original "anime" | no |
| tailBadge | `:30` | "manga only" … "novel only"; null when the unit is none | yes, on the card |
| seriesLabel / sourceLabel | `:60`; `assemble.ts:402` | "studio original" | nothing in `src/components` reads it |
| hasSource / hasInstrument | `:72-85` | a source exists / there are units to map to | `AnimeCard.tsx:60` passes hasInstrument as a prop named `hasSource` |
| instrument | T25; `chapter-spaces.ts`; `source-chains.ts` | the work positions count in ("the entry's instrument") | not a label |
| volume space | `chapter-spaces.ts:139`, T24 | "its positions are LN VOLUME numbers" | the label says "mapped by volume" |
| ChapterSpace / ruledChapterSpace | `chapter-spaces.ts:13,190`, N35 | 16 ruled totals | |
| SOURCE_RELATIONS | `source-relations.ts:28` | adaptation or parallel | labels add Anime-first |
| MANGA_LINK_OVERRIDES / pickMangaNode | `:81`, `:101` | 3 ruled links; the ADAPTATION edge of format MANGA | |
| SOURCE_TYPE_OVERRIDES | `source-kinds.ts:90` | 7 ruled kinds | |
| SIBLING_STATUS | `:169` | outlaw-star keeps its sibling manga's status | |
| workNotStored | `episode-chapters-convert.ts:56-60` | a series whose unit is not chapter waits | RM80 (`docs/PLAN.md:54`) |
| ChainWork.anilistMangaId | `source-chains.ts:17` | "NAMED MANGA WORKS"; "Novels… are NEVER on the chain" | Haruhi's chain lists novel volumes (`:121-137`) |
| mangaAheadChapters | `assemble.ts`, `AnimeCard.tsx:244` | the not-yet-animated tail, named "manga" for every kind | shown as "+Nch" |

### 3. Visitor's words

I read these in the code. None was rendered.

| string | file:line | what makes it appear |
|---|---|---|
| "manga" (position label) | `InlinePositionRow.tsx:124` | every card, whatever the kind |
| "vol:" "ch:" | `InlinePositionRow.tsx:127,132`; `EpisodeList.tsx:115-118,653-655,715-717`; `MangaMappingDisplay.tsx:41,46` | hasInstrument true: manga, manhwa, webtoon, light_novel |
| "// loose_adaptation" | `InlinePositionRow.tsx:138` | `loose` mode plus an instrument |
| "// mapping_pending" | `:140` | an instrument but no position |
| "// no_manga" | `:143` | original, visual_novel, video_game |
| "manga only" / "manhwa only" / "webtoon only" / "novel only" with "+Nch" | `AnimeCard.tsx:244-248` | the kind's tailBadge |
| "manga_only:+Nch" (fallback "source_only") | `AnimeDetail.tsx:193` | |
| "+Nch // manga_only (not_animated)" | `MappingStrip.tsx:126` | |
| "jp · kr manhwa" (words: manga, manhwa, manhua, webtoon, light novel, visual novel, game, else "source") | `lib/origins.ts:16-39` | the source's country differs from the anime's (KR on 2 series) |
| "ch A-B", "vol A-B" | `lib/mapping.ts:419,422,492` | an out-of-range lookup |
| "the chapter map didn't load" | `AnimeDetail.tsx:85` | the mapping fetch failed |
| "match anime episode to manga chapters" and others | `About.tsx:94-162` | static page |

### 4. Series that don't fit the simple case

There are 132 series, each with its own line in `rows.jsonl` (`scripts/odd.mjs`). "Anchors" is the row count in chapter_anchors.

| series | kind | anchors | manga | what the numbers count in | |
|---|---|---|---|---|---|
| re-zero-starting-life-in-another-world | light novel | 79 (1–24, each with a volume) | none | the novel's volumes (N35: 45 volumes; notes say "LN VOLUME space") | stated |
| that-time-i-got-reincarnated-as-a-slime | light novel | 90 (1–142, volumes up to 32) | 86399 | its manga adaptation's chapters (notes say "fandom explicit manga list") | stated |
| the-apothecary-diaries | light novel | 48 (1–85, all from the filler guide, no notes) | none | "a manga adaptation's chapters… which of its two manga not known" (RM80) | stated |
| the-beginning-after-the-end | webtoon | 17 (5–84) | none | the webcomic's chapters (T25 override) | stated |
| solo-leveling | manhwa | 25 (4–110) | 105398 | "the webtoon's chapter space" | stated |
| 14 with a ruled chapter space: sailor-moon, sailor-moon-crystal, regenesis, summer-hikaru, sacred-beasts, gits-2026, blue-box, project-arms, seraph, dai, orange, cells-black, nagatoro, gto, soul-eater-not | manga | 1–99 each | set | the manga's ruled numbering (N35) | stated |
| 13 with a scope: naruto, shippuden, bleach, bleach-tybw, dragon-ball, dbz, dbz-kai, three berserk, to-love-ru-darkness, two ranking-of-kings | manga | 1–255 each | set | the shared manga, inside the scope | stated |
| dragon-ball-super | manga, parallel | 0 | 86508 (ruled) | correspondence, no anchors (A46) | stated |
| magic-knight-rayearth-2026, attack-on-titan-no-regrets | manga | 0 | ruled link | | stated |
| jujutsu-kaisen-0, thus-spoke-rohan-kishibe | manga (override) | 0 | set | | stated |
| dragon-ball-gt | manga | 0 | none | | not stated |
| outlaw-star | original, loose | 0 | 37438 | the manga is a sibling telling | stated |
| super-dragon-ball-heroes | video game | 0 | 104311 | no ruling names why a manga is attached | not stated |
| ghost-in-the-shell-arise-alternative-architecture | original (override) | 0 | none | | stated |
| the-melancholy-of-haruhi-suzumiya | light novel | 0 | none | a chain of six novel volumes (ruled "source-derived", not by me) | stated |
| the other 40 light novels | light novel | 0 | none | | not stated |
| 9 visual novels, 3 more games, 37 more originals | | 0 | none | nothing to count | not stated |

### 5. One idea, several words

| idea | the words used, and where |
|---|---|
| the anime as its own source | `original` (stored), "Anime" (label), "anime" (noun), "studio original" (seriesLabel), "Anime-first" (relation label for null), "// no_manga" (screen), "anime_only" (T21, retired) |
| a light novel | light_novel, "Light novel", "novel" / "novel only", "light novel" (`origins.ts`) |
| a video game | video_game, "Video game", "game" |
| the position side of a card | "manga" and "ch:" for every kind, while the registry's unit for novels is volume |
| the not-yet-animated tail | tailBadge, "Not animated yet" / "Source beyond the anime" (`chapter-position.ts:61-67`), mangaAheadChapters, "source_only" |
| an instrument exists | hasInstrument, passed as the prop `hasSource` |
| the source's status | the column `manga_status`, the label "Source status" |
| "source" | what is adapted (source_type) and where a fact was read (`chapter_anchors.source`, `episode_chapters.source_kind`, the label question "Source: Where was it read?") |
| "kind" | SOURCE_KINDS, source_kind, continue_kind, series_arcs.kind, series_relations.kind |
| "parallel" | source_relation `parallel`; the comment "parallel telling" on the `loose` branch (`InlinePositionRow.tsx:137`); annotation kind `loose_parallel` (85 rows) |
| "manga" for any attached work | manga_anilist_id holds a novel's manga (Slime) and a game's manga (Super Dragon Ball Heroes); anilistMangaId holds novel volumes (Haruhi) |
| which work a number counts in | `work` empty means "the series' own source" (architecture) against "no stored fact says which work" (converter); also instrument, chapter space, volume space |
| mapping mode | stored `chapter` behind three labels; stored `loose`, labeled "Loosely mapped", shown as "// loose_adaptation" |

---

- Answer: no column says which work a series' numbers count in; the three positioned light novels count in three different works.
- Fact 1: `episode_chapters.work` and `.volume` are null on all 15,263 rows, and the architecture doc reads empty `work` as "the series' own source" (`docs/architecture.md:238`).
- Fact 2: Slime is stored as a light novel, but its 90 anchors count in manga 86399's chapters, and the code gives it the badge "novel only" (`source-kinds.ts:55`).
- Fact 3: every card's position label reads "manga" with "ch:", whatever the kind (`InlinePositionRow.tsx:124-133`), so Re:Zero's volume numbers would appear under "ch:" (read from the code, not rendered).
- Not settled: which manga Apothecary's 85 chapters belong to (needs research, RM80 step 4), and why Super Dragon Ball Heroes has a manga attached and Dragon Ball GT has none (no ruling found).
- Not counted: `series_arcs` rows (not pulled). Nothing on screen was rendered; the visitor strings are code readings. Section 4 lists the 79 no-position light novels and originals by count, not by name; their ids are in `rows.jsonl`.
- Nothing refused access.
- Tool calls: 39.
- Files: /private/tmp/claude-501/s/500411379476/scratchpad/s2d/W/rows.jsonl (215 lines, all parse, every key present), /private/tmp/claude-501/s/500411379476/scratchpad/s2d/W/scripts/counts.mjs, /private/tmp/claude-501/s/500411379476/scratchpad/s2d/W/scripts/odd.mjs, /private/tmp/claude-501/s/500411379476/scratchpad/s2d/W/scripts/rows.mjs
- Data: /private/tmp/claude-501/s/500411379476/scratchpad/s2d/W/data/ (schema.jsonl, series.jsonl, anchors.jsonl, ec.jsonl, scopes.jsonl, woe.jsonl, ann.jsonl, odd.jsonl)
I built the scorecard from our own data alone; nothing was fetched from any site. Research verified 3,950 chapter rows (the definition is below). The filler guide's chart (AFG) gives the same END chapter as 425 of the 486 verified rows it also covers. But on 346 of those 425, the verdict itself cited the filler guide, so most of that agreement is not independent. On episode types, the filler list (AFL) agrees with my type rulings on 310 of 659 shared rows and the filler guide on 321 of 520. On the 399 rows where all three meet, the two lists give the same wrong type on 105. The Naruto wiki dump I already held (the brief did not name it; it is under `.sources/`) gives a chapter test: the filler guide and the wiki gave the same wrong END on 12 of the 96 verified rows they share, and the wiki was right where the filler guide was wrong on none of them.

There is no ranking and no recommendation. Every figure below is a row in `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/rows.jsonl`, and the comparison rows hold their ten disagreements exactly as stored.

## 1. The list: where a stored value records its source

All counts were read live today (`scripts/list_db.py`, rows.jsonl lines 1–~100).

| table.column | values as stored (count) | table rows |
|---|---|---|
| chapter_anchors.source | manual 4,819 · afg 4,519 · afg-continua 54 · mu 18 · wiki 5 | 9,415 |
| chapter_anchors.continue_source | null 5,529 · healer 2,987 · manual 899 | 9,415 |
| episodes.minted_by | afl 16,614 · stitch 1,650 · wiki 1,366 · anilist 650 · manual 64 · afg 24 | 20,368 |
| episode_annotations.origin | research 3,148 · ruling 390 | 3,538 |
| episode_annotations.basis | null 3,416 · community 61 · author 60 · studio 1 | 3,538 |
| watch_order_entries.origin | halo 815 · wiki 39 | 854 |
| watch_order_entries.standing | null 459 · filler 368 · canon 17 · mixed 10 | 854 |
| series_arcs.origin | ruling 8 | 8 |
| episode_correspondence.origin | research 63 | 63 |
| ingest_fractionals.source | ruling 38 · wikipedia 16 | 54 |
| ingest_fractionals.disposition | order_only 39 · excluded_recap 9 · null 5 · modeled 1 | 54 |
| volume_boundaries.source | wikipedia 3,012 · research 182 | 3,194 |
| series_external_ids.source | anilist 375 · mal 373 · afl 291 · afg 144 | 1,183 |
| related_work_external_ids.source | anilist 789 · mal 768 · wiki 11 | 1,568 |
| related_work_external_ids.registered_by | halo 1,535 · adoption 33 | 1,568 |
| source_map.match_method | exact_title 158 · anifiller_seed 123 · manual 78 · synonym 5 | 364 |
| source_map.verified / confidence | true 201, false 163 / 1: 201, 0.95: 158, 0.85: 5 | 364 |
| source_map.disposition | active 303 · excluded 44 · duplicate 16 · merged 1 | 364 |
| ingest_flags.source | resolve 411 · afl 272 · wikipedia 186 · mangaupdates 123 · afg 109 · research 60 | 1,161 |
| ingest_runs.source | afl 2,736 · resolve 1,057 · afg 218 · anilist 138 · mu 5 · discovery 1 | 4,155 |

**Staging tables.** The whole table is the source.
- `ingest_afg_pages`: 266 pages, 104 of them with a chart. The chart has 7,631 rows: canon 6,323, filler 1,215, mixed 93.
- `ingest_afl_shows`: 327 pages, 19,213 rows: canon 13,226, filler 3,449, anime-only-canon 1,517, mixed 1,021.
- `ingest_mangaupdates`, `ingest_anilist_media`, `ingest_wikipedia_chapters` and `ingest_anilist_rankings` were not read. They have no source column of their own, and no comparison below needed them.

**Verdict files' citations.** There are 386 files under `scripts/ingest/research/batch14…25/out*/`. They cite 17,950 URLs across 350 hosts:
- `*.fandom.com`: 8,931
- `*.wikipedia.org`: 4,324
- animefillerguide.com: 655
- animefillerlist.com: 156
- every other host: 3,884
- 71 citation strings are not URLs.

The top 40 hosts are listed in the rows file (en.wikipedia 3,378, ja.wikipedia 940, AFG 655, naruto.fandom 524, …).

**The type rulings map.** `lib/rulings/episode-types.ts` has 154 entries, and its derived `EPISODE_TYPE_OVERRIDES` holds 902 episode keys. Summed over entries: ruledBy Sean 779, ruledBy session 165.

**A gap between the docs and the data.** `docs/architecture.md:237` lists `research` among `chapter_anchors.source` values, but no stored row carries it. Research lands as `manual`.

## 2. How I told a verified row

**Chapter rows.** For each (series_id, episode) I took the latest verdict across the batch 14–25 verdict files, ordered by batch number and then path.
- An `anchors[]` entry sets the END, START and `chapters_adapted`.
- A `repairs[]` entry whose field is `end_chapter` or `chapter` overrides the END.
- A row is verified when the stored `chapter_anchors` row has source `manual` and its `chapter` equals that END.

| status | count |
|---|---|
| verified (stored manual END = verdict END) | 3,950 |
| verdict key, stored manual END differs | 136 |
| verdict key, no stored anchor | 89 |
| verdict key, stored source afg | 2 |
| stored manual anchors with no verdict key (not counted verified) | 733 |

**Type rows.**
- The first set is every key of `EPISODE_TYPE_OVERRIDES` (T6, T10, T11 and T30 entries; both Sean- and session-ruled), 902 keys.
- The second set is the verdicts' `type_corrections[]` on keys with no T6 entry, canon/mixed/filler only.

I read the two maps by importing them with `npx tsx` from my own `scripts/dump-maps.mts`. Both files import only `./types`. No pipeline script was run.

## 3. The comparisons

**The AFG join.** A series maps to its AFG page through `series_external_ids` (source afg). The episode number is translated by `lib/rulings/numbering-shifts.ts` for the `afg` space. Checked without the shift, the join reproduced the END of 4,466 of the 4,519 stored `afg` anchors. The 15 differences printed were all Dr. Stone, the N11 shift.

**The AFL join.** Each distinct (series_id, afl_slug) of `series_components` is used (`afl_offset` is 0 on all 615 components). Numbers are shifted for the `afl` space. No number collided between two slugs.

| # | source (stored where) | compared with | rows | same | differ | rule |
|---|---|---|---|---|---|---|
| 1 | AFG chart END (`ingest_afg_pages.raw.episodes[].chapters`) | verified END | 486 | 425 | 61 | AFG END = highest integer in the cell (deriveAnchors without its spike filter); numerically equal |
| 2 | AFG chart START | verdict `start_chapter` | 484 | 368 | 116 | lowest integer in the cell, raw |
| 3 | AFG whole cell, strict | verdict `chapters_adapted` | 183 | 156 | 27 | verdict split on commas, `a-b` expanded, bare numbers (fractions kept); any other token (words, `(p.1-4)`) leaves the row out; the two sets equal |
| 4 | AFG whole cell, notes dropped | verdict `chapters_adapted` | 461 | 420 | 41 | as 3, after removing every `(...)`; 25 left out |
| 5 | AFL type (`ingest_afl_shows.raw.episodes[].type`) | T6 ruled type | 659 | 310 | 349 | exact token after T27 (`lib/resolve.ts:166-171`): anime-only-canon = canon when `source_type` is original or video_game, else filler |
| 6 | AFG type | T6 ruled type | 520 | 321 | 199 | exact token |
| 7 | AFL type | verdict `type_corrections` (no T6 key) | 75 | 69 | 6 | as 5 |
| 8 | AFG type | verdict `type_corrections` (no T6 key) | 23 | 19 | 4 | as 6 |
| 9 | AFL type | AFG type, every shared key (not verified) | 5,572 | 5,152 | 420 | as 5 / exact |
| 10 | Naruto wiki `\|chapters=` (held dump of 2026-12-13) | verified END | 100 | 81 | 19 | the wiki's highest integer; keyed by `\|episode=` and the `shippuden` / `boruto anime` flags |
| 11 | Naruto wiki, whole cell | verdict `chapters_adapted` | 28 | 26 | 2 | the strict rule of row 3 |
| 12 | AFG whole cell | Naruto wiki, every shared key (not verified) | 371 | 310 | 61 | sets equal; 123 keys where AFG's cell is empty left out. END alone: 334 same, 37 differ |

**What the figures rest on.**
- **Type rows (5–8) are not a random sample.** A T6 entry exists where a source had to be overridden or confirmed, so these figures describe the rulings' rows, not a list's general accuracy.
- **anime-only-canon in row 5.** Of the 659 rows, 356 are AFL anime-only-canon. On the other 303 rows (canon / mixed / filler as stored), AFL matches 88 and differs on 215.
- **Chapter rows (1–4) are the series research worked on.** They cluster on Naruto Shippuden, My Hero Academia, Ranma, Kenshin and Bleach.
- **An END mismatch is not always a different chapter list.** In several disagreements the verdict lists the same chapters but holds its END below a short tail chapter (`282 (p.1-4)`). Row 4 is the measure of the chapter lists themselves.

**Disagreements as stored.** Ten per row are in the rows file, picked in key order with at most two per series; a few:
- **Row 1, My Hero Academia 121:** AFG `[279, 280, 281, 282]`; verdict END 281, `"279-281, 282 (p.1-4)"` (batch14/out/my-hero-academia-a.json).
- **Row 1, Bleach 118:** AFG `[203, 204, 20]`; verdict `"203-205"`. The stored cell holds `20` where the range reads 205.
- **Row 1, Naruto Shippuden 152:** AFG `[403, 404, 405, 416]`; verdict END 405.
- **Row 5, 86 ep 10:** AFL `anime-only-canon` (read as filler); ruled canon.
- **Row 6, Akame ga Kill 20:** AFG `filler`; ruled mixed.
- **Row 10, Naruto 107:** wiki `"172, 173, 174, 175, 176, 184"`; verdict END 175, `"173-175, 184"` (batch15/out/naruto.json).
- **Row 12, Naruto 4:** AFG `[4, 5, 6]`; wiki `"4, 5, 6,8"`.

## 4. Whose copy (only where our data shows it)

**Types**, on the 399 T6 keys both lists give:

| class | rows |
|---|---|
| both right | 159 |
| both wrong, same value | 105 |
| both wrong, different values | 27 |
| AFL right, AFG wrong | 58 |
| AFG right, AFL wrong | 50 |

Examples: Naruto Shippuden 484 and 485 are AFL `canon` and AFG `canon`, ruled filler. Bleach 190 is `mixed` and `mixed`, ruled canon.

**Chapters**, on the 96 verified rows that both AFG and the Naruto wiki give:

| class | rows |
|---|---|
| both right | 79 (78 with identical cells) |
| both wrong, same END | 12 (8 with identical cells) |
| AFG right, wiki wrong | 5 |
| wiki right, AFG wrong | 0 |

Example: Naruto Shippuden 156 is `[417, 418, 419, 420]` on both sides; verified END 418.

**Is AFG's agreement independent of AFG?** I searched each verdict anchor row's sources, note and why for "animefillerguide":

| AFG END vs verified | verdict cites AFG | does not | repair-only |
|---|---|---|---|
| same (425) | 346 | 78 | 1 |
| differs (61) | 49 | 11 | 1 |

On rows where research did not cite AFG, its END matches on 78 and differs on 11.

**What I could not show.** SOURCES.md:21 says the fan wikis are "One lineage with the filler-guide chart, which copies them with errors". Our data show that the two agree with each other more than either agrees with research. They cannot show which copied which: that would need the edit history in the "pages with history" dumps, which I did not read.

## 5. What was not read or compared

- **Wikipedia vs research on volumes.** `volume_boundaries` holds one row per (manga, volume), so no second value sits beside the 182 research rows. The Wikipedia wikitext was not parsed.
- **MangaUpdates.** Its frontier is free text at the series level, and there is no episode key without a join of my own. Not read.
- **One Piece wiki.** The dump's chapter field reads `|chapter=auto` (grep of `onepiece_pages_current.xml`), filled when the page renders, so it gives no per-episode value.
- **Batches 1–13.** Their verdicts are not under `scripts/ingest/research/` (only batch 14–25 are). The `applied/batch-1…13.ts` rulings were not parsed, so the 733 manual anchors with no verdict key are not counted verified.
- **Excluded from "verified":** the 136 verdict keys whose stored END differs from the verdict (my later rulings or later repairs).
- **Not compared:** continue points, annotations' `basis`, and AniList's values.
- **Disk use.** Extracting the two current-page dumps put 418 MB and 437 MB into `.../D/dl/`. I deleted nothing.

---

1. **Answer:** AFG's END matches 425 of 486 verified rows, but 346 of those verdicts cited AFG. The two filler lists match my type rulings on 310 of 659 (AFL) and 321 of 520 (AFG) rows.
2. **Finding:** on the 399 T6 keys both filler lists give, they share the same wrong type on 105, more than either is wrong alone (58 and 50); rows.jsonl `part: copy`.
3. **Finding:** where research did not cite AFG, AFG's END matches 78 and differs on 11; `scripts/compare2.py`.
4. **Finding:** AFG and the Naruto wiki agree on 12 of 96 verified rows that research proves wrong (8 with identical cells); the wiki is never right where AFG is wrong; `scripts/compare_fandom.py`.
5. **Not reached:** nothing refused a read; no site was fetched. Not compared: MangaUpdates, Wikipedia volumes, One Piece wiki (`chapter=auto`), batch 1–13 rulings.
6. **Caveat:** type figures are on rulings' rows (a biased sample); an END mismatch can be research's convention for a short tail chapter (row 4 measures the lists).
7. **Tool calls:** about 54.
8. **Rows:** `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/rows.jsonl` (151 lines; `scripts/check_rows.py`: 0 failing against the 9 fields).
9. **Scripts:** `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/scripts/` (pull.sh, list_db.py, verdicts.py, afgindex.py, selfcheck.py, dump-maps.mts, compare.py, compare2.py, wiki_naruto.py, compare_fandom.py, extras.py, run_all.sh, check_rows.py, wiki_peek.py).
10. **Data:** `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/data/` (the table reads, verdict_anchors.json, verdict_types.json, episode_types_map.json, numbering_shifts.json, fandom_naruto.json, cmp_afg_chapters.json, logs); extracted dumps in `/private/tmp/claude-501/s/500411379476/scratchpad/s2b/D/dl/`.
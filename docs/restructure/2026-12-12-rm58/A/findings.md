Across all 268 live columns in 28 tables, I found no stored fact value that carries its own source, how sure it is and where it stands. The rows that do record provenance cover only part of the picture. 104 columns hold a fact value (copied, derived, researched, ruled or mixed). Of those, 70 have no column recording where the value came from, 102 have no state column, and all 104 have no confidence column (summary.json). The database's one confidence column, `source_map.confidence`, sits on an identity match, not a fact, and it is a fixed number per match method (a-19, a-60). No column holds only researched values: research always shares a column with other writers (summary.json, researched = 0).

**What the columns are.** identity 66, operational 51, copied 42, mixed 40, provenance 16, note 12, derived 12, user 10, ruled 10, state 9 (summary.json). Nothing is left as unknown. Each classification names the rows behind it.

**Where provenance does exist, and how far it reaches**
- `chapter_anchors.source` is never null (a-9). But the latest check constraint allows only afg, manual, wiki, mu and afg-continua (a-31). Architecture §6 lists "research" among the values (a-7), and no row has it. Research-batch anchors are stored as `manual`, the same value as a ruling of mine. The batch name goes only into the free-text `note` (a-36). So `source` tells sources apart, but not research from my rulings, across 4,819 rows (a-9).
- `chapter_anchors.continue_source` tells healer (2,694) from manual (899) (a-10). Manual is what makes a continue count as curated (a-35), and it too merges research with my rulings. No row says `source`, even though 54 afg-continua anchors exist (a-10). Four rows have a continue chapter but no `continue_kind` (a-11).
- `episode_annotations.origin` (research 3,148, ruling 390) does tell research from ruling (a-3, a-12). `basis` is present exactly on the 122 adopted rows, which a check constraint enforces (a-51). Citations are mixed into `note` with the prose (a-52).
- `episode_correspondence` and `series_arcs` each carry `origin`. Today all 63 correspondence rows are research and all 8 arcs are ruling (a-24).
- `volume_boundaries` carries `source` (wikipedia 3,012, research 182) and `source_page`, which is null on 41 rows (a-20, a-21, a-49).
- Several provenance columns name the writer that owns a row, not where a value came from. These are `episodes.minted_by` (a-5, a-14), `watch_order_entries.origin` (a-22, a-48) and `related_work_external_ids.registered_by` (a-26, a-54). `registered_by` has no check constraint (a-54).

**Where a stored value carries none of it.** 18 mixed columns have nothing that says which kind a row's value is (summary.json `mixed_with_no_told_apart_by`):
- **`episodes.type`** (20,365 rows). Several writes land in one column, with no mark of which one won (a-33):
  - AFL's class
  - a mapping by the series' source kind (T27)
  - the side-source default (T26)
  - a canon default on seeded rows (a-46)
  - then pins set by my rulings (T6)
  
  A per-row provenance column is named in `rulings/visibility.ts` as a "queued UI sidecar". It does not exist in the live schema (a-45).
- **`episodes.title`, `episodes.air_date`**: the source's value, or a ruled one (G53), or withheld to null (G54) (a-34). **`episodes.format`**: derived from the component's kind, or a ruled override (a-62).
- **`series` counts.** `total_episodes` and `aired_episodes` start as AniList's figure. A floor raises them and a ruled cap lowers them (a-39, a-47). `total_volumes`, `total_chapters` and the manga start fields go AniList → scope map → ruled chapter space (a-38, a-55).
- **`series.continue_from_chapter`**: the afg-continua parse, or a C8/C1 ruling from a research batch (a-41, a-53). Unlike `chapter_anchors`, nothing on the series row says which.
- **`series.source_relation`**: a ruled value (parallel) or a derived one (adaptation).
- **`watch_order_entries`**: standing, chapter, volume and chapters_adapted (a-23, a-48). `series_components`: watch_position and air_date (a-56).

The provenance of every ruling (reason, who ruled, date, citations, when it retires) is in the TypeScript `RulingEntry`, not in the database (a-32). So any ruled value in the live data can only be traced back through the code.

**Tables with no provenance column (17).** anime_progress, franchises, ingest_afg_pages, ingest_afl_shows, ingest_anilist_media, ingest_anilist_rankings, ingest_mangaupdates, ingest_runs, ingest_wikipedia_chapters, manga_reader_sites, profiles, series, series_components, series_external_ids, series_ledger, series_relations, series_scopes. For the six staging tables this is fine, because each table holds a single source. For `series`, which has 54 columns, it means nothing says which values are AniList's as they stand and which are adjusted (a-37).

**State columns.** `series.asterisk_review`: null 194, pending 181, approved 0 (a-17). `series.permanence` is null on all 375 rows, so no series is stored as locked (a-16). `series.visibility` is derived: public 341, staged 34 (a-18, a-44). `ingest_fractionals.disposition` is null on 5 rows, which are still waiting for my ruling (a-50). `ingest_flags.status`: dismissed 747, open 399, confirmed 13 (a-27). `ingest_anilist_media.resolved_at` is null on 1,053 of 1,724 rows (a-29).

**Smaller oddities.**
- `series.source_type` holds visual_novel, video_game and manhwa (a-28). I did not read the later migration that replaced the check.
- `series.status` falls back to "finished" when AniList's status has no entry in the map (a-63).

**Limits.**
- My `written_by` entries cover only `lib/` and `_src/`, by search. The healer (assert-overrides), heal-parity-continues, the Wikipedia volume writer and the writer for `watch_order_entries` chapters are outside those folders or were not found. They are marked "not read".
- Mixed kinds for `series_components.watch_position` and `air_date` rest on the migration comment alone.
- The privacy hook refused one call (cc-plugin-privacy: "it, or a script it names, holds or reads the account's email address…"). That call grepped `scripts/ingest/lib/mangaupdates.ts`, `match.ts`, `volumes.ts`, `wikipedia.ts` and `annotations.ts`. I re-ran the grep on match.ts only. I did not grep mangaupdates.ts again. The MangaUpdates staging hash ("hash of the acted-on fields", §6) is therefore classified as operational from its name alone.

---

1. Answer: of 104 fact-value columns, 70 have no source column, 102 no state column and 104 no confidence column; 18 mixed columns cannot tell their values apart at all (summary.json).
2. Strongest finding: `chapter_anchors.source` stores research and my rulings both as `manual` (4,819 rows), and "research" cannot be stored at all (a-9, a-31, a-36).
3. Strongest finding: `episodes.type` mixes five writes in one column with no per-row record of which won; the provenance column for it is "queued", not built (a-33, a-45, a-46).
4. Strongest finding: the only confidence column, `source_map.confidence`, is a fixed number per match method, and every ruling's reason and date live only in code (a-60, a-32).
5. Not reached: `scripts/ingest/lib/mangaupdates.ts`. The page before was `scripts/ingest/lib/resolve.ts` / migrations; the refusal was cc-plugin-privacy on the grep call. It would take you sharing what that file writes to `content_hash`, or a read run without that file.
6. Not settled: the writers outside lib (assert-overrides, heal-parity-continues, the Wikipedia volume writer, the `watch_order_entries` chapter writer). Reading those scripts would settle `written_by` for 12 columns.
7. Surprise: no row in `continue_source` says "source" despite 54 afg-continua anchors, and no series has approved asterisks or a lock (a-10, a-16, a-17).
8. Tool calls: 43.
9. rowcheck: `63 rows: 38 code, 2 doc, 23 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`.
10. Files are in /private/tmp/claude-501/s/538199409266/scratchpad/rm58/A/:
    - rows.jsonl, columns.jsonl, summary.json
    - scripts/addrows.py, count.py, columns.py, summary.py
    - data/schema.jsonl, counts.txt, table_counts.txt, schema_count.txt, and the per-table pulls (`data/*.jsonl`)
The app reads 8 tables in 15 places and no views. The library screens also write to their two user tables. AniList shows through most: its manga id is our manga key, all 375 covers load straight from its image host, and its link structure, its "STREAMING" word, its HTML synopsis and its genre words are kept as they came. AFL's slug is the series id for 174 of 375 series. A visitor can read 14 tables whole, and one of them is a staging table, which goes against the parked API note. None of the app's reads asks for a provenance column.

**What the app reads** (`reads.jsonl`)
- **The catalog: 10 reads, all in `supabaseSource.ts`.**
  - The episode, anchor and annotation reads are per series and fetched 1,000 rows at a time (i-1 to i-3).
  - The series row uses a fixed list of 28 of its 54 columns (i-4, i-5).
  - Volume boundaries are read by the manga's AniList id (i-6).
  - Watch-order entries are read only where a display label is set, and no row has one today, so this read returns nothing live (i-7, i-8).
  - There is a continuation read (i-9), the list (i-10), search on `search_text` (i-11), and a count that sets the rank (i-12).
- **The rank counts hidden series.** The rank's count has no filter on visibility, so the 34 staged series count toward a public series' rank. The list's rank is just the place in the filtered list, so the two ranks differ (i-12, i-13).
- **The library: 5 reads** in `CollectionSection.tsx` and `useLibraryData.ts`. All read whole rows (`select *`) of `anime_progress` and `manga_reader_sites` (i-14 to i-18, i-82).
- **The library never touches the catalog.** It looks series up in `mockAnime.ts`, whose covers are MyAnimeList's (i-19, i-20).
- **`mapping.ts` makes no database call;** it is pure math over the app's own types (i-21).

**Columns never read** (`never_read.jsonl`, counted by my script)
- **Series:** 25 of 54 columns are never named, including `anilist_id`, `mal_id`, `afl_slug`, `tags`, `studios` and `banner_url` (i-81).
- **Provenance:** no read names any provenance column. That covers `chapter_anchors.source`, `volume_boundaries.source` and `source_page`, and the annotations' `basis` and `origin` (i-79).
- **Continue-read fields:** the stored ones are never read. That covers `continue_chapter`, `continue_kind` and `continue_source` on anchors, and `continue_from_chapter` and `max_adapted_chapter` on series. The app works out "continue from" as coverage plus one instead (i-80).
- **Annotations:** of 13 kinds in 3,538 rows, the app acts on two, `adopted` (122) and `side_source` (54) (i-47).

**Where a source shows through** (`shows_through.jsonl`, 16 places)
- **IDs used as ours.**
  - `manga_anilist_id` is the manga's key, and it is part of `volume_boundaries`' primary key (i-22, i-23).
  - `series.id` equals the AFL slug for 174 of 375 series (i-24).
  - The id registry, which holds anilist, mal, afl and afg ids, is open to visitors though no read uses it (i-42, i-61).
- **Links.** Every `cover_url` (375 of 375) is on `s4.anilist.co` and goes straight into an `img` tag (i-25, i-26). This goes against the code comment "external APIs never appear on a user path" (i-27). The mock covers the library still uses are on `cdn.myanimelist.net` (i-20).
- **Shape.** `external_links` keeps AniList's structure: all 2,420 links have exactly language, site, type and url (i-28, i-29). `synopsis_html` is AniList's HTML; the app strips the tags with a regex. 291 synopses end in a "(Source: …)" credit, which the series page shows as text (i-33 to i-35).
- **Vocabulary.**
  - The code tests for AniList's word `'STREAMING'` (i-30).
  - The streaming services are found by matching six patterns against 23 stored site names (i-31, i-32).
  - The 18 genres are stored as AniList's words (i-36).
  - The list order and the rank use AniList's popularity figure (i-40).
  - `source_type` comes from what AniList names (i-44). Whether its words are AniList's own list lowercased is unverified (i-43).
- **Names.**
  - The app's model has a `ranking {mal, anilist}` field, both set to our popularity order, and no screen reads it (i-37, i-38).
  - A `TrackingSite = 'mal' | 'anilist'` type is defined and never used (i-39).
  - The About page says the backend is "supabase, aniDB api", a source the catalog does not hold (i-41, i-42).
  - A comment in `source.ts` still says "Today: mock data. Later: AniList…" (i-48).
- **Already our own words:** series status (`airing`, `finished`, `upcoming`) and the episode types (canon, mixed, filler) (i-45, i-46).

**What the parked note and the plan say**
- **The parked API note says:**
  - the API is a versioned view of canonical data under our own ids, and staging is "never served" (i-53);
  - every published field keeps its provenance, and unknown stays unknown (i-54);
  - the schema grows only by adding, and there is a known gap: `episodes.type` has no provenance column per row (i-55);
  - sign-in, rate limits, service levels and licensing belong to that later pass (i-56).
- **The plan:** RM58 asks for every value under one source-neutral name and shape (i-51). RM59's fields were named for the value so RM58 does not rename them (i-50, i-52). The registry's stated job is to map every outside id into our id (i-49).

**What a visitor may read** (`open_to_all.jsonl`, 28 tables)
- **14 tables allow anyone to read every row** (i-57 to i-71):
  - `series` (staged rows included; only the app's own filter hides them), `episodes`, `chapter_anchors`
  - `series_components`, `series_relations`, `series_external_ids`, `volume_boundaries`, `episode_annotations`
  - `watch_order_entries`, `series_arcs`, `episode_correspondence`, `franchises`, `related_work_external_ids`
  - `ingest_fractionals`: its public-read policy was made on `ingest_wiki_fractionals`, and that table was then renamed. A policy stays with its table through a rename, so a staging table is open to visitors (i-64 to i-66).
- **3 user tables** give a signed-in user their own rows and a visitor none (i-72).
- **The other 11 tables** have row-level security on and no policy (i-73 to i-75).
- **No table grant** appears in the 61 migrations; the only grant lines are two revokes on functions. So table access rests on Supabase's default grants plus row-level security (i-75). The database has no views (i-77).

---

- **Answer:** 15 reads of 8 tables, no provenance column read, AniList's ids, URLs, shapes and words reach the screen, AFL's slug is the series id for 174 series, and 14 tables (one of them staging) are readable by any visitor.
- **Finding 1:** All 375 covers are hotlinked from `s4.anilist.co`, against the code's own "external APIs never appear on a user path" (i-25, i-27).
- **Finding 2:** No read names any provenance or stored continue-read column; "continue from" is computed rather than read (i-79, i-80).
- **Finding 3:** The staging table `ingest_fractionals` is open to visitors through a policy that came with it through a rename, against "staging is never served" (i-64, i-65, i-53).
- **Not settled:** the live policies and grants. My query tool can't read `pg_policies` or the grants; a read of both in the live database would settle what a visitor really gets (i-65, i-75). Whether `source_type`'s words are AniList's own is open; reading `scripts/ingest/lib/rulings/source-kinds.ts` beside AniList's list would settle it (i-43). No page refused me; I fetched no web page.
- **Surprises:** the library screens still look series up in the mock data, not the catalog (i-19). The rank counts staged series (i-12). The watch-order read returns 0 rows live (i-8).
- **Tool calls:** 27.
- **rowcheck:** `82 rows: 51 code, 12 doc, 19 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files** (all in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/I/`):
  - findings: `rows.jsonl`, `reads.jsonl`, `shows_through.jsonl`, `never_read.jsonl`, `open_to_all.jsonl`
  - data: `data/schema.jsonl`, `data/series.jsonl`, `data/wo.jsonl`, `data/extids.jsonl`, `data/ann.jsonl`, `data/vocab.out`, `data/counts.out`, `data/samples.out`, `data/never_read.out`
  - scripts: `scripts/vocab.py`, `scripts/counts.py`, `scripts/rows.py`, `scripts/rows_add.py`, `scripts/outputs.py`
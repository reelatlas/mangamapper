The data system has about 34 kinds of named things, and the gates hold only the rule-related ones. The rule ids (294 records, 1,388 aliases, 9 families), the rosters, the ruling-map files and the audit classes a rule cites all fail a gate when they drift (j-1, j-3, j-5, j-6, j-76, j-81, j-73). Most stored word sets are held only by a TypeScript type, never by a gate. Five are held by nothing: flag source, flag status, anchor source/tier, `series.format` and `asterisk_review` (j-20, j-22, j-24, j-46, j-54). The live data stays inside the code's lists, with two exceptions: 11 anchor rows carry the retired `continue_kind` `parity` (j-11), and `series.format` holds OVA, MOVIE and SPECIAL, which no list for that column covers (j-46). I found 17 clashes of names. The sharpest: Wikipedia and MangaUpdates are each spelled two ways across tables, and `format`, `disposition`, `anime_only`, `mint`, `staged` and `tier` each mean two different things.

**The kinds, by how they are held**
- **Held by a gate.** Rule ids: 294 records, A=45 C=9 G=50 I=48 N=32 P=38 R=30 T=31 V=11; 280 live, 7 planned, 7 superseded (j-1, j-2). `ledger-check` refuses a bad id format, a duplicate or a colliding alias (j-5). `docs/rules.md` is generated and `system-census` checks it byte for byte (j-4, j-6).
  - Ruling maps: 39 map files exporting 95 upper-case constants, every file checked to be imported by the index (j-80, j-81).
  - Rosters: five classes, with 10 PULL, 28 HEAL and 5 CENSUS entries; every ingest script must be on a roster (j-74, j-75, j-76).
  - Census classes: by `ledger-check`'s own pattern the three audits name 98 classes. Only the classes a rule cites are gated (j-70, j-73).
- **Held by a type only.**
  - Census class kind: three kinds (violation, queue, listing), but only 34 classes are given a kind. 89 of the 98 have none, and a missing kind prints a reminder and fails nothing (j-68 to j-72).
  - Flag kind: 8 typed, 5 stored (j-18, j-19). Continue kind and continue source (j-10, j-14).
  - Episode type: 3 values (j-27). Episode format: 5 values, typed three separate times (j-31 to j-33).
  - Row minter: 6 values (j-35, j-36). Run source and run status (j-37, j-38). Series status (j-42).
  - Mapping mode: 10 loose rows against 10 map entries (j-47 to j-49). Permanence: one value, `locked`, and no series has it (j-50, j-51).
  - Visibility, source relation, match method, alignment and correspondence origin (j-52, j-56, j-58, j-62, j-64).
- **Held by nothing.**
  - Flag source: `fileFlag` takes `source: string` (j-20).
  - Flag status and `asterisk_review`: written as bare string values, with no type (j-23, j-54).
  - Anchor tier: exists only as a sentence in rule A24 (j-24).
  - `series.format`: the only list near it is SERIES_FORMATS. That is a filter for picking candidates, not a list for the column, and it is declared in at least two files (j-44, j-45).
  - Script names: only 8 of the 47 begin with `heal` against 28 HEAL entries (j-77).
  - Table names: 28 tables and views (j-105). Every fixed-set column is plain `text` in the schema the tool returns (j-90).

**Drift inside the lists**
- Rule T1 is still live and titled "four stored tokens", naming `anime-only-canon` as a fourth episode type (j-28). T27, the type and the data all have three values (j-29, j-30).
- `continue_kind` has three lists:
  - STORED_CONTINUE_KINDS has 4 values (j-10).
  - `ContinueKind` adds `default`, which is never stored (j-12).
  - `CuratedContinue` keeps `parity` and `unseen` so the old history scripts still compile (j-13).
  - The data still has 11 `parity` rows (j-11).

**Clashes**, in `clashes.jsonl`. "Two names" means one idea spelled two ways; "two meanings" means one word used for two ideas.

| idea or word | names and where | type | rows |
|---|---|---|---|
| Wikipedia as a source | `wiki` (anchors, `minted_by`); `wikipedia` (`ingest_flags.source`); table `ingest_wikipedia_chapters` | two names | j-21, j-25, j-35, j-89 |
| MangaUpdates as a source | `mu` (anchors, CLAUDE.md P8); `mangaupdates` (`ingest_flags.source`, table `ingest_mangaupdates`) | two names | j-21, j-25, j-26, j-89 |
| `format` | `series.format` is AniList's upper-case media format; `episodes.format` is the T29 axis | two meanings | j-46, j-31 |
| `disposition` | `source_map.disposition`; `DiscoveryDisposition`; both have `excluded` | two meanings | j-60, j-61 |
| episode number | column `episode` in `chapter_anchors`, `number` in `episodes` | two names | j-88 |
| `anime_only` | a live alignment value on 19 rows; also the word the T4 glossary retired "everywhere", and the T22 homonym | two meanings | j-62, j-65, j-66, j-67 |
| an alignment | the stored values; the timeline letters A, B, C in the code comment | two names | j-63 |
| the research tier | "manual/wiki (research)" in A24; "the manual tier" in CLAUDE.md P8 | two names | j-24, j-26 |
| `tier` | anchor tier; permanence's "LOCKED tier" | two meanings | j-102 |
| `parity` | a retired continue kind; the old healer's file name, still in a comment | two meanings | j-16, j-17 |
| a killed run | "killed" in the roster; stored as status `error`, shared with runs that really failed | two names | j-39, j-40 |
| the episode-type list | T1 and T27 | two rules for one list | j-28, j-29 |
| `mint` | "the mint" creates a series (seed.ts); `minted_by` and mint-grids create episode rows | two meanings | j-83 to j-85 |
| `staged` | hidden from browse; also the raw `ingest_*` staging tables | two meanings | j-86, j-87 |
| `source` | anchor tier; continue-source value; the pipeline that filed a flag or run; what the anime adapts | many meanings | j-103, j-104 |
| `kind` | census class kind; flag kind; continue kind | many meanings | j-9, j-18, j-68 |
| a healer | `heal-*` file names; `audit-manga-coverage` also heals | two names | j-78 |

**What the kit's id system offers** (`kit.jsonl`):
- **Id grammar:** `scope:FAMILY` plus a number, with `convert` for old forms (j-99).
- **Resolver:** `show`; `mm:MO13` resolves to "Glyph push", motion pattern, in use, `DESIGN_SYSTEM/motion.md:23` (j-93, j-100).
- **Generated index:** `index` (j-95).
- **Check:** `check`, every citation resolves and no id is defined twice (j-94).
- **Also:** `next`, `new-kind`, and the lifecycle verbs (j-96 to j-98).
- **Reach in mangamapper today:** R40 converted only the design families DS, MO and IX. The other repos are still left (j-92, j-101).

---

- Answer: about 34 kinds; the rule-related ones are gated, most stored word sets are held only by a type, five by nothing; two value sets go outside their lists (11 `parity` rows; OVA/MOVIE/SPECIAL in `series.format`); 17 clashes.
- Finding: T1, live, still says episodes have four stored types; T27 and the data have three (j-28, j-29, j-30).
- Finding: Wikipedia is `wiki` in anchors and `minted_by` but `wikipedia` in `ingest_flags.source`; MangaUpdates is `mu` against `mangaupdates` (j-21, j-25, j-89).
- Finding: 89 of 98 audit classes have no census kind, and nothing fails on it (j-70, j-71).
- Not reached: the code that writes `source_map.disposition`. The privacy hook refused my search over `scripts/ingest/backfill.ts`, `lib/afl*.ts` and `lib/match.ts` ("holds or reads the account's email address… beside what looks like a client's identity"). I had just read `rulings/correspondence.ts`; there was no web page. Settled by Sean naming that file, or a search that leaves out whichever file holds the contact address.
- Not settled: whether the database has check constraints (T27 says `episodes_type_check` exists; the schema tool shows none), settled by reading the migrations. The 98 count covers only the `classes.<name>` pattern, settled by running `ledger-check`'s own `auditClasses()` logic. Ruling-map keys are not counted.
- Surprised me: 11 retired `parity` kinds still stored; `anime_only` is alive as an alignment value after being retired "everywhere"; a killed run is stored as `error`.
- Tool calls: 34.
- rowcheck: `106 rows: 53 code, 11 doc, 42 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- Files are in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/J/`:
  - outputs: `rows.jsonl`, `kinds.jsonl`, `clashes.jsonl`, `kit.jsonl`
  - scripts: `scripts/count.py`, `scripts/codecounts.py`, `scripts/tables.py`, `scripts/mkrows.py`, `scripts/mkrest.py`
  - saved data in `data/`: `schema.jsonl`, `flags.jsonl`, `anchors.jsonl`, `episodes.jsonl`, `runs.jsonl`, `series.jsonl`, `source_map.jsonl`, `correspondence.jsonl`, `counts.txt`, `codecounts.txt`, `tables.txt`, `loose-count.txt`, `ids-usage.txt`, `ids-show-MO13.txt`, and 7 `probe-*.jsonl`
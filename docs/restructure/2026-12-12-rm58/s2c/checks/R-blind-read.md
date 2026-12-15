**Verdict**

- **Migration:** apply it as it is. It only adds, each check is the one the spec asks, and dropping the table undoes all of it.
- **Dry run:** safe to run (it cannot write), but do not trust it as it is. Six of its seven "second way" totals cannot fail, and it has no class for the cases that decide whether rows are right.
- **Before `--apply`:** fix rows 5 and 6 (a `seq` that is not final; a plain chapter written `whole` while the next episode's worded entry splits it).

Everything below was read from `git show 0ec3bfee:<path>` in `/Users/sean/Projects/mangamapper`. Nothing was run, so the gate is unverified.

## The ten rows

| # | question | result | how serious |
|---|---|---|---|
| 1 | The migration | holds | notes only |
| 2 | Uniqueness, numeric chapter | holds | none |
| 3 | The vocabulary test | holds, two weak spots | note |
| 4 | The converter, entry by entry | fault | fix before any row is written |
| 5 | `seq` and the kept places | fault | fix before any row is written |
| 6 | The shared-chapter rule | fault | fix before any row is written |
| 7 | `written_by`, `certainty`, `source_kind` | holds | note |
| 8 | The script | fault | blocks the dry run being trusted |
| 9 | The converter's tests | fault (gaps) | note |
| 10 | Docs and roster | fault | note, and a rebuild before merge |

### 1. The migration: holds
- **Only adds:** one `create table`, three indexes, one policy, grants on the new table. The only `alter table` is `alter table public.episode_chapters enable row level security` (line 51).
- **Apply risk:** none found in the repo. The name appears in no other migration, no other branch adds a migration, and `20261215100000` sorts after `20261214120000`.
- **Checks match the spec:**
  - Position: `check ((episode is null) <> (watch_position is null))` (line 31).
  - First episode: `check (first_episode is null or reshown)` (line 37).
  - Pages: `check (pages_from is null or pages_to is null or pages_from <= pages_to)` (line 38).
  - Extent: the five words of DESIGN §2 line 101.
- **`written_by` equals the newest source check, value for value:** `20260825000000_afg_continua_source.sql:8` has `check (source in ('afg', 'manual', 'wiki', 'mu', 'afg-continua'))`; migration line 34 has the same five in the same order.
- **RLS and grants:** the policy `"public read episode_chapters" ... for select using (true)` mirrors `catalog_pipeline.sql:165`. Line 54 revokes insert, update, delete and truncate from anon and authenticated, which is stricter than `chapter_anchors`.
- **Reversible:** `drop table` takes the indexes, policy, grants and identity sequence. No function, trigger or type is created.
- **Notes:**
  - `work text` (line 16) says "empty", and nothing stops both null and `''`.
  - `updated_at` has no trigger.
  - There is no key to `episodes`.
  - Rows are public through the API the moment they land.

### 2. Uniqueness: holds
- `series_id text not null` (line 12) and `seq integer not null` (line 15).
- The position check leaves exactly one of `episode` and `watch_position` set, so every row is in exactly one partial index (lines 44-45) with no null in it.
- `chapter numeric not null` (line 18) holds 10.5.
- `watch_position numeric` matches `watch_order_entries.position numeric`, whose key is `(series_id, position)`.

### 3. The vocabulary test: holds, two weak spots
- **A dropped or added value fails it:** `expect(newestCheck(name, column)).toEqual([...list])` (test line 42) is exact and ordered.
- **What it reads:** the four word lists come from the newest migration whose text matches the regex (lines 25-32). The structural checks come from this one file (`TABLE`, line 33).
- **Weak spot 1:** the regex is case-sensitive and wants the `<col> in (...)` form. A later migration written as `= any (array[...])` or in capitals is skipped, and the test passes on the old list. A later migration that drops RLS or the position check is never seen.
- **Weak spot 2:** the "only adds" test (lines 97-102) would pass with `create index ... on public.chapter_anchors`, `create policy ... on public.series` or `grant all on public.series to anon` added. It looks only at statements starting a line with drop, update, insert, delete, truncate or comment, and at `alter table`.

### 4. The converter: fault
- **Holds:** no entry carrying a letter gets a row. `BARE` and `RANGE` (convert lines 99-100) match only digits, a dot, a dash and spaces.
- **Holds:** `12-1300` leaves its list out as a wide range (line 120); backward and decimal ranges leave it out; a non-breaking space reads as a space; a full-width digit or a negative is "neither".
- **Fault a, leading zeros:** `exactChapter` strips them (line 109: `.replace(/^0+(?=\d)/, '')`), and the test pins it (`expect(exactChapter('012')).toBe(12)`, test line 96). A thousands comma then becomes two chapters: `1,044` splits to `1` and `044`, giving rows for chapter 1 and chapter 44. I could not tell whether such a sentence exists.
- **Fault b, a typo under 400:** `12-130` writes 119 rows, all `whole`. The converter never reads the position's END or START, so nothing flags a list whose rows run past its own END.
- **Note:** `12—13` (em dash), `12~13` and `Act 18` leave the list out under "an entry whose chapters cannot be counted". That is safe; the reason is loose.
- **Note:** `10.10` is stored as 10.1.

### 5. `seq`: fault
- A worded entry keeps one place per chapter of its span: `const seqs = span.chapters.map(() => ++seq);` (convert line 152).
- DESIGN §2 line 91 says: "A chapter shown in two stretches of pages is two rows."
- The preview page's reading does exactly that (`reading.mjs`, near line 138): `for (const [x, y] of pages.stretches) rows.push({ ...base, pages_from: x, pages_to: y })`.
- **Case:** `25 (pp 1-3, 7), 26` writes chapter 26 at `seq` 2. Once chapter 25 is two rows, 26 belongs at 3.
- The converter's own test pins the wrong place: `expect(chaptersOf(c)).toEqual([[1, 2, 26, 'whole']])` (test line 75).
- The same breaks where the words name another chapter (`130 (remainder; flashback to 123)`) or drop one (`40-45 (43 skipped)`).
- The dry run does not count worded entries with more than one page stretch that sit before a plain entry.

### 6. The shared-chapter rule: fault
- **Holds:**
  - Both rows are marked.
  - Three positions in a row are all marked `partially_adapted`.
  - Twice in one list is held.
  - On an apart pair the other rows keep their final `seq` (test lines 141-148).
  - A decimal episode and a film cannot occur, because `chapter_anchors.episode` is an integer and the script reads no other table.
- **Fault a, plain beside worded:** only plain listings feed the rule (convert lines 199-201 filter `e.shape === 'plain'`).
  - Case: ep 11 `11-12`, ep 12 `12 (second half), 13`. Ep 11's chapter 12 is written `whole`, `researched` or `derived`.
  - The neighbor's own words say it is split, and the converter already holds that entry's chapter (`chapters: [12]`).
  - The dry run has no class for it. This is probably the most common wrong row.
- **Fault b, "consecutive" means neighboring anchor rows, whatever the episode gap:** `p === places[i - 1] + 1` (line 183) runs on the index in the sorted positions.
  - A filler episode between two positions counts as consecutive, which matches C1's "the next canon / mixed row starts on it" (`coverage.ts:5-6`).
  - So does ep 1 `1-5` and ep 50 `5-9` with no row between.
  - A row with no sentence between sets them apart (test lines 150-154), but an episode with no row does not.
- **Fault c, every chapter of an overlap is marked:** ep 11 `10-14`, ep 12 `12-16` writes 12, 13 and 14 as `partially_adapted`, `worked_out` on both. C1 speaks only of the END chapter the next row starts on.
- **Note:** with ep 5 `12, 12` and ep 6 `12`, ep 6's row is held as "listed twice by one episode" though it lists it once.

### 7. Writer, certainty, source kind: holds
- `afg` is derived from the filler guide (`any-value.ts:27`, "Certainty: Derived").
- `mu` is derived from MangaUpdates (line 40).
- `wiki` is researched from a fan wiki (line 52, "Certainty: Researched").
- `manual` is researched with no source kind (line 78, "Researched, all of them").
- **Note:** the registry states no certainty for `afg-continua` (line 28: "One name on screen, two stored..."). `derived` is the author's inference, and the test's last branch (vocabulary test line 69) only asserts it equals `afg`.
- A source outside the five leaves its list out as `unknown_writer` (convert line 146). The check allows none today.

### 8. The script: fault on the totals and examples; the safety holds
- **Holds, a dry run cannot write:** `if (DRY) return;` (script line 83) comes before any write, and the client refuses every method but GET and HEAD under `--dry-run` (`dry-run.ts`, `readOnlyFetch`). No run row is opened.
- **Holds, neither flag is refused:** exit code 2 (lines 32-36).
- **Holds, `--apply` on a table with rows is refused** before a run opens (lines 85-87).
- **Holds, every position is read:** `selectAll` asks an exact count and throws "walk incomplete" on fewer (`db.ts:35-58`), ordered by the key.
- **Fault, the totals are the same sum twice:** of the seven identities (convert lines 294-300), six are counted in one loop by exhaustive branches and cannot fail.
  - Only "chapters of plain entries in converted lists = rows + held" compares two things, and both come from the same `listings` loop.
  - `stored.length` is never compared with `t.lists.read`.
- **Fault, the examples are the first ten met:** `if (at.length < EXAMPLES) at.push(...)` (script line 50) runs in `series_id`, episode order, so a class shows ten episodes of the alphabetically first series.
- **Fault, a lost response leaves rows:** if an insert commits and its response is lost, those ids never reach `written`.
  - The cleanup (lines 104-108) leaves up to 500 rows, and the run's note says all were taken back.
  - The next `--apply` is then refused.
  - The cleanup deletes by id only, so it cannot remove a row it did not write.
- **Note:** `--apply` recomputes from live data. The filler-guide cron rewrites its rows daily, so the rows written can differ from the dry run that was read.

### 9. The tests: gaps
- **Pass with the rule removed:**
  - "reads the list as readList does" (test lines 230-232) compares `readList` with itself.
  - "keeps every identity" (lines 197-199) passes for six of seven identities by construction.
- **Pins a fault:** line 75 (row 5) and line 96 (row 4a).
- **Checked by hand:** "counts what it read, by hand" (lines 201-212) is right on every figure; I worked the dozen positions through.
- **No test for:**
  - a plain chapter beside a worded one in the next position;
  - an episode-number gap between neighboring rows;
  - places 0, 1, 3;
  - a multi-chapter overlap;
  - twice in one list plus another position;
  - chapter 0;
  - the 399/400 boundary;
  - an em dash, a non-breaking space or a full-width digit;
  - a thousands comma;
  - the script itself (flags, refusal, cleanup).

### 10. Docs and roster: fault, note level
- **Holds, the roster:** the entry is on HEAL as `when: 'event'`, and `planRoster` runs only `.filter((e) => e.when === 'standard')` (`rosters.ts:42`). The census's roster check accepts it.
- **Holds:** `docs/architecture.md` says "66 files", which matches the tree.
- **Fault, "writes only" is not quite true:** the runbook says "`--apply` writes only into `episode_chapters`" and the roster note says "writes episode_chapters only". It also opens and closes an `ingest_runs` row (script lines 90, 109, 114).
- **Fault, DESIGN §3's added line says less than the code:** "where they follow one another ... as my continue point reads it today". The code means neighboring anchor rows at any gap and every chapter of an overlap (row 6b, 6c).
- **Fault, a stale status line:** DESIGN line 3 still reads "Nothing is built and no database change is made until my yes".
- **Fault, the census will go red on merge:** `libHash` hashes every `.ts` under `scripts/ingest/lib`, tests included (`lib-hash.ts:13-22`).
  - The change adds four such files and rebuilds no bundle; `git diff --name-only` on `supabase/functions` is empty.
  - `system-census` check 7 will then print "STALE in ... — run build-functions + deploy every bundle (P3)" (`system-census.ts:77`).
  - This is by reading, not run.

## Paper run

| sentence | rows (`seq` chapter) | left out |
|---|---|---|
| `3` | 1: 3 whole | none |
| `12-13` | 1: 12, 2: 13 whole | none |
| `25 (tail pages)` | none | worded, place 1 kept |
| `28 (bulk: remaining pages)` | none | worded, place 1 kept |
| `32 (first half)` | none | worded, place 1 kept |
| `1-16 (Level Upper main story)` | none | worded, places 1-16 kept |
| `4 (most) + minor ch-5 pulls` | none | list out: cannot be counted |
| `v1 ch 3 (from the respawn)` | none | list out: cannot be counted |
| `NOT adapted` | none | list out: cannot be counted |
| `+ ending of 53 grafted` | none | list out: cannot be counted |
| `flashback 50-51` | none | list out: cannot be counted |
| `34, 40-41` | 1: 34, 2: 40, 3: 41 | none |
| `41 (tail), 42-44, 102 (fragment)` | 2: 42, 3: 43, 4: 44 | worded at 1 and 5 |
| `10.5` | 1: 10.5 | none |
| `12-13, 14 (pp 1-6)` | 1: 12, 2: 13 | worded at 3 |
| `25 (pp 1-3, 7), 26` | 2: 26 (**should be 3**) | worded at 1 |
| `12-1300` | none | list out: wide range |
| `12-130` | 1-119: 12 to 130, all whole (**no guard**) | none |
| `13-12` / `10.5-12` | none | list out: backward / decimal range |
| `0` / `012` | 1: 0 / 1: 12 | none |
| `1,044` | 1: 1, 2: 44 (**wrong**) | none |
| `12—13` / `１２` / `-5` / `Act 18` | none | list out: cannot be counted |
| `12 - 13` with non-breaking spaces | 1: 12, 2: 13 | none |

## Outside the questions
- **A check the dry run can be read against today:** DESIGN §1's counts.
  - 9,415 lists, 324 with no sentence.
  - 12,508 entries: 9,613 plain, 2,469 worded (1,245 + 1,224), 426 neither (175 + 162 + 88 + 1).
  - The page's bare and range patterns are the converter's, so a different plain count means the data moved or a reading differs.
- **Two figures for the worded entries:** `docs/FINDINGS.md:190` on main says 2,833; DESIGN says 2,895.
- **The preview page and the converter differ:** the page keeps a shared plain chapter whole with an "also" (`settle` in `reading.mjs`); the converter writes it `partially_adapted`. The line added to DESIGN §3 does say so.
- **The rows go stale:** there is no replace, the cron keeps rewriting sentences, and new episodes get no rows until step 5.
- **A list of only worded entries counts as "converted"** though it writes no row.
- **The 400 cap is written three times:** twice in `coverage.ts`, once here (a `P2` nit).

## Could not determine
- **Whether a volume-numbered series holds a plain entry.** `source-kinds.ts:55` gives novels `unit: 'volume'`, and `coverage.ts:60` reads a unit as "chapter, or LN volume under T24". The converter takes no series fact, so a bare `5` there would be stored as chapter 5 with `volume` null. It would take the dry run counting converted lists on volume-unit series.
- **How many rows faults 4a, 5, 6a, 6b and 6c touch.** It would take one count each in the dry run.
- **Whether the live database holds a relation named as the table or its indexes, or a source check differing from the migrations.** It would take a read of the live schema.
- **Whether the gate is green on the branch.** No script was run.

Rows: 4 hold (1, 2, 3, 7), 6 fault (4, 5, 6, 8, 9, 10), 0 could not tell as a whole row.
Ranked by damage: 6a, 5, 8 (totals), 4a, 6c, 6b, 10 (census red), 4b.
Tool calls: 25 of 60.
Refusals: none; the four private files were never named in a command.
Read for yourself: row 5 (test line 75 against DESIGN line 91) and row 6a (convert lines 199-201).
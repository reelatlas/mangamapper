**Verdict: merge after named fixes.**
The code does what the seven items say; I found no logic fault in the pure functions. Three things stand between the merge and a safe deploy:
1. project-arms' verified 242 chapters would be overwritten with AniList's 241.
2. A failed scope read on the two cron paths is taken as "no scope", so the manga-wide total gets written.
3. The committed edge bundles predate both rounds.

Everything is read from `git show 59543336:<path>` and the diff; no script, database or web. Line numbers are at `59543336`.

## The ten rows

| # | Question | Result | Severity |
|---|---|---|---|
| 1 | Stitched totals equal the full resolve's | holds for a number; differs on purpose for null; one composition mismatch with the stitcher | note |
| 2 | Never a null over a number, never a default | **fault** (scope read) | fix soon |
| 3 | A hand-repaired total | **fault** (data: project-arms) | blocks the first totals write |
| 4 | The healer | holds | note |
| 5 | The census | holds | note |
| 6 | `isSourceClosed` | holds | note |
| 7 | MangaUpdates cross-check | holds | note |
| 8 | The tests | holds, with gaps | note |
| 9 | Ledger text | **fault** (three sentences) | note |
| 10 | What the commits broke | no code break; **fault**: bundles stale | named ship step |

### 1. Stitched totals against the full resolve
- **Same composition.** `lib/resolve.ts:83-85` (`scopeFields(scope, { total_volumes: node?.volumes ?? null, total_chapters: node?.chapters ?? null, … })` then `ruledChapterSpace(seriesId, scoped)`) matches the full path at `:814-820` (`applyScope` then `{ ...scoped, ...ruledChapterSpace(id, scoped) }`).
- **Scoped series, ruling with or without volumes, ruled status:** identical. A ruled status with the manga off the edges writes the status and no totals.
- **Node holds 0:** both paths store 0 (`?? null` keeps 0; `totalsWrite` takes `derived[f] != null`), so a 0 can land on a stored number on either path.
- **Node `chapters` null, `volumes` set:** the full path stores null chapters; the stitched path keeps a stored number (`:352-355`). This is the rule it was given.
- **No manga attached, stored totals present:** the full path stores null and null; the stitched path writes `manga_status: 'none'` and leaves the old totals. `stagedTotalsDrift` does not list them, since the field is not in the patch.
- **The stitcher composes the other way.** A stitched row's totals are normally stored by `lib/chain.ts:260` (`...ruledChapterSpace(seriesId, { … })`) and then `stitch.ts:181` (`applyScope(series.id, …)`), so the scope wins there and the ruling wins in the new writer. A series with both a scope end and a chapter-space ruling would flip between the two. No case covers it.

### 2. Never a null over a number
- **Null over a number:** not possible through `totalsWrite` (`:349-357`). Both stored totals are selected at `:315` and `:651`.
- **Both empty:** the patch carries a null over a null, a no-op.
- **Start fields:** `manga_start_volume` and `manga_start_chapter` are never in the patch; the tests assert it.
- **Fault: a number where a lookup cannot tell.** `readScope` (`:57-60`) drops the error: `const { data: scope } = await db.from('series_scopes')…maybeSingle(); return scope ?? null;`. The reads beside it throw (`if (eRow) throw`, `if (eh) throw`).
  - Case: a series scoped to `end_chapter` 60 of a 100-chapter manga; the scope read fails on the cron; `scope` is null; `total_chapters: 100` is written over 60 and the components are stamped resolved.
  - It stays wrong until `scopes-apply` or the healer runs.
  - `applyScope` on the full path has had the same swallow; the new writer extends it to both stitched paths.

### 3. A hand-repaired total
- **The rule is consistent.** The full resolve and `aggregate` already overwrite any stored total with the node's number. The stitched paths are looser only on null.
- **Reach and timing changed.** The healer covers every series (`lib/source-status-heal.ts:89`, `stagedTotalsDrift(rows, …)`). The roster entry (`rosters.ts:71`) has no `args`, so every `npm run heal` writes totals.
- **Concrete case: project-arms.**
  - `lib/rulings/applied/batch-17.ts:238` records `{ total_chapters: 242, … }` with "verifier-confirmed: 242 chapters (AniList's 241 = the dropped-v10-chapter parse error)".
  - It is not in `CHAPTER_SPACE_OVERRIDES` (12 ids, `chapter-spaces.ts:17-135`).
  - The dry-run record `docs/restructure/2026-12-12-rm58/s2c/S-dry-run-round2-2026-12-15.txt` (untracked, main checkout) prints `project-arms: total_chapters stored '242' → staged '241'`.
  - The census line for it reads "— run heal-source-status" (`audit-ui-truth.ts:415`).
  - Its ruling says "52 episodes (26+26)", so it is probably stitched and on the cron path too; I could not confirm that without the database.
- **What it needs:** Sean's ruling before any totals write, either a chapter-space entry for 242 or 241 accepted. Until then the healer runs `--status-only`.
- **Other maps the writer ignores:** only applied records, which no writer reads: `applied/batch-17.ts:237` (tokyo-mew-mew 27), `applied/batch-4.ts:14` (bleach-thousand-year-blood-war 686). Neither is in the dry-run list.
- **Also in the dry run:** `blue-box: 250 → 251`. I found no record of why 250 is stored.

### 4. The healer
- **Dry run writes nothing.** `run` returns 0 without `startRun` under `DRY` (`:32`), both status writes and the totals write sit behind `if (!DRY)`, and `finishRun` is behind `if (runId)`.
- **`--status-only` without dry run:** the totals block is skipped whole, the scope read included. The status write is `sourceStatusWrite`, which carries no total.
- **Written equals printed.** The write is `totalsWrite(r, stagedTotals(…))` (`:97`), the same derivation as the printed drift, plus unchanged fields.
- **A second run is a no-op** by construction.
- **Not reachable from an edge bundle:** only `heal-source-status.ts` and its test import `lib/source-status-heal.ts`.
- **Run counters mix units:** `changed` adds totals by field, not by series.

### 5. The census
- **`source_status_untold` as a queue** fits its neighbors (`series_without_source_kind: 'queue'`, `adoption_held: 'queue'`).
- **A ruled series cannot land in it:** `source-kinds.ts:369` skips it first.
- **Never in both drift and untold:** `continue` at `:374`.
- **Ruled series off its ruling:** `ruling_violation` only (`audit-ui-truth.ts:400`).
- **`source_totals_drift`** is the same function the healer writes from, over all series. Its comment says "the stitched paths' writer would change", which is narrower than what it lists.

### 6. `isSourceClosed`
- **Lock check** (`census-checks.ts:163-164`): a discontinued series is no longer blocked with "source discontinued", so it can reach `permanence_candidate`.
- **`boundariesBeyondTotal`** (`:29`): a discontinued manga with a boundary row starting past its total is now listed in `boundaries_beyond_total`, which is a violation kind.
- **`volumes-backfill.ts`** (`:67`, `:150`): for a discontinued manga with a non-zero total, Wikipedia rows starting past the total are dropped and the last end is clamped. The script then deletes and reinserts that manga's `volume_boundaries` rows where `source = 'wikipedia'`.
- **Trim safety:** null or 0 total means no trim (`volumes.ts:16`). A total smaller than a real boundary drops real volumes with only a printed action line; the "boundaries exceed known totals" flag can no longer fire for a closed manga. Finished manga already behaved this way.
- **Schedule:** by hand only. `rosters.ts:61` has `when: 'event'`, and nothing under `supabase/functions/_src` imports it.
- **Unconverted comparisons:** none found in two greps of `scripts/` and `src/`, four files excluded.

### 7. The MangaUpdates cross-check
- **Every pair matches item 1.** `mu-frontier.ts:325` skips a ruled series first; `:328` is `if (ourStatus === 'discontinued' && muStatus !== 'publishing') return null;`.
- **Pairs it no longer flags:** (discontinued, finished) and (discontinued, hiatus), by design.
- **A lead, not checked:** `muPublicationStatus` knows only complete, hiatus and ongoing. A raw status worded as cancelled with `completed === false` would map to `publishing` and flag against our `discontinued`. This was the same before the change.

### 8. The tests
Every changed case can fail.

**The fake against the real client:**
- An update matching no row returns no error, as the real client does.
- It returns every column whatever `select` names. Dropping `total_chapters, total_volumes` from the selects at `resolve.ts:315` or `:651` would make a stored number read as empty and let a null land on it, with every test still green.
- The healer test stubs `startRun` and `finishRun` outside the fake, so a run row started under a dry run would not fail it.

**The stitched-branch test:**
- It stubs `loadEpisodeTies` and `syncMintedRows`. Neither hides the status or totals write.
- It never seeds a scope.
- It never takes the path where the page's media is the head.

**No case for:**
- scope plus ruling together, a ruling with volumes, a node holding 0 (Q1, Q2);
- a failed scope read (Q2);
- the healer's error throw (Q4);
- the wiring at `volumes-backfill.ts:67`, where reverting to `=== 'finished'` passes everything (Q6);
- a total smaller than a boundary (Q6);
- any scan of who writes the totals.

### 9. The ledger text
- **`G41`:** "the check is skipped when ours is anime_only". The code is `ourStatus === 'none'` (`mu-frontier.ts:327`).
- **`G61`, first sentence:** totals "through applyScope's pure part, scopeFields, then ruledChapterSpace … on every path that marks the series resolved". `aggregate` and the stitcher compose in the other order (row 1).
- **`G61`, second sentence:** "A total the staged node does not hold is never written over a stored number, and manga_start_volume and manga_start_chapter are never touched (P6)". That is true only of the two stitched paths and the healer. The full resolve writes both (`resolve.ts:815-818`), and `aggregate` sets both start fields to null (`chain.ts:261-262`).
- **`T22`:** heal-source-status is listed as writing "through the shared lookup stagedSourceStatus". Its ruled case writes `mangaStatusFor(d.id, null)` directly (`source-status-heal.ts:49`).
- **`T32`:** borne out.

### 10. What the commits broke
- **No caller left behind.** `stagedSourceStatusDrift` now returns `{ drift, untold }`; `stagedTotalsUnstored` is gone; `StitchedVolatileInput` requires `stored` and `scope`. Every reader was updated. `applyScope` and `refreshStitchedVolatile` keep their signatures for the stitcher, the history scripts and `_src/refresh-anilist.ts`.
- **Fault: the committed bundles are stale.** `supabase/functions/refresh-anilist/index.ts` at `59543336` was last touched by `70909dd8`. It holds no `sourceStatusWrite`, `standingSourceWrite` or `totalsWrite`, and still reads `CANCELLED: "finished"` (lines 23499 and 24667).
  - Deployed as committed, the cron would keep writing `finished` for a cancelled manga while the healer writes `discontinued`.
  - `P3` needs all five rebuilt and deployed in the same ship.

## Outside the questions
- **Scope key differs by writer.** `afg-extend.ts:143` (`s.afl_slug ?? …`), `afg-expansion.ts:185` (`afg:${t.slug}`) and `reconcile-structure.ts:100` (`s.afl_slug ?? s.id`) read the scope by a key other than `series.id`, which `resolve.ts:56` says is the key since 2026-09-03. A scoped series whose slug is not its id would get unscoped totals from them and scoped totals from the new writer. This predates the change.
- **Listing kind against live writers.** `census-kinds.ts:76-77` calls `source_totals_drift` "a listing until my ruling on the totals' dry run", while the cron writer and the default healer write totals as soon as this ships.

## What I could not determine
- **Whether any series holds both a scope end and a chapter-space ruling:** needs one query of `series_scopes` against the 12 ruled ids.
- **Whether project-arms has two ranged components:** needs `series_components`.
- **Whether high-school-of-the-dead's boundaries run past its total once it reads discontinued:** needs `volume_boundaries`.
- **Whether MangaUpdates' status text ever says cancelled or discontinued:** needs the staged MangaUpdates rows.
- **Whether `ledger-check` passes with the new retired phrases:** needs the gate run.
- **Whether `tsc` would catch a column dropped from a select:** needs `lib/db.ts`'s client typing.

Tally: 6 hold, 4 faults (rows 2, 3, 9, 10); nothing was refused. Tool calls: 24 of 60. Rows 3 and 10 are worth the orchestrator reading for itself: row 3 against the dry-run record and `applied/batch-17.ts:238`, row 10 against the bundle blob.
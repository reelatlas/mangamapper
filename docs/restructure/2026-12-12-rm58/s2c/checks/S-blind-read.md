**Verdict**

- Merge after one ship step and two fix-soon items; nothing I found blocks the merge on correctness.
- Ship step: the five edge bundles are not rebuilt on the branch (`P3`), and the healer's dry run should be read before the bundles deploy, because after deploy the cron paths repair with no dry run.
- Fix soon: the MangaUpdates cross-check flags every derived `discontinued` series, and a row the lookup cannot tell is neither listed by the census nor named by the healer.

All paths are under `/Users/sean/Projects/mangamapper/`, read at `001edb67`. Nothing was run: no tests, no scripts, no database.

## The eleven rows

**1. Every path that stamps resolved — holds**

`stampResolved` is the only writer of `resolved_hash` (`scripts/ingest/lib/resolve.ts:492`), and it has three callers:

| site | writes status before the stamp? |
|---|---|
| `resolve.ts:310`, `refreshStitchedVolatile` | Yes: `...sourceStatusWrite(seriesId, i.mangaAnilistId, i.head)` in the patch, and `if (error) throw` at `:309`. |
| `resolve.ts:626`, stitched branch of `resolveSeries` | Yes: `.update({ ...sourceStatusWrite(existing.id, existing.manga_anilist_id, stitchedHead), updated_at })` at `:623`, then `if (eu) throw`. |
| `resolve.ts:797`, full path | Yes, unchanged: `manga_status: mangaStatusFor(id, manga)` at `:735` in the upsert. |

- No path stamps without reaching the write.
- Where the lookup cannot tell, the patch is `{}` and the stamp still lands. That is the rule as written, but see row 7 for what it hides.

**2. Which media is read as the head — holds, with two shapes no writer reaches (note)**

- All three standing-row writers and the healer read `series.anilist_id`.
- That is the right media by construction: `aggregate` stores `anilist_id: head.id` and picks from `head.relations.edges` (`lib/chain.ts`), the full path stores `media.id` and picks from `media`, and `seedSeries` goes through `aggregate`.
- I found no script that updates `series.anilist_id` on its own.
- A head that is not a ranged component is read from staging (`resolve.ts`, "read from staging when it is not"), and a test covers it.
- Reads none: a head with no row in `ingest_anilist_media` gives `cannotTell`, and nothing is written.
- Never reached by a writer: a series with no ranged component (`mode: 'none'` in `lib/anilist-refresh.ts` `resolveInputsOf`).
- Never queued for its head: a volatile-path series whose head is not a ranged component, since `inputs: ranged` leaves the head out.
- For those two shapes staging still moves daily, so `source_status_drift` (a violation) goes non-zero until the healer is run by hand.

**3. A wrong status where nothing was written before — holds by the code, one tension (note)**

- A node under another relation: `stagedMangaNode` matches by id only, so the status follows the manga the row stores. That is coherent with the row; re-picking is ruled out of the change.
- A real status over `none`: only for a row with a manga attached and `none` stored, which `T22` says is wrong anyway.
- `none` over a real status: any unruled row with `manga_anilist_id` null gets `none` (`if (mangaAnilistId == null) return null`, then `mangaStatusFor(…, null)`), staged head or not. Test row `no-manga-drift` pins it. Both pick writers always pair a null id with `none`, so only a hand-written row can be hit.
- Ruled series: the ruling is returned first, whether a node is found or not.
- Novel source with a link override: the row's stored id is on the edges, so it gets the same status `aggregate` gave.
- The tension: a found node whose status is null or unrecognized is written as `publishing` (`MANGA_STATUS_MAP[node.status ?? ''] ?? 'publishing'`), over whatever was stored. That is `T22`'s "unknown → publishing", pinned by the `TODAY` cases, and it sits against `G61`'s "never a default written over it". It is rare.

**4. `rekeySeries` where it cannot tell — holds**

- The new throw: `rekeySeries (${storedId}): manga … is not on the head's staged edges … refused (G61)` (`lib/chain.ts:169`).
- Callers: `afg-extend.ts:139`, `reconcile-structure.ts:96`, `stitch.ts:160` and `:168`, `afg-expansion.ts:181`.
- Each passes the same `chain` it gave `aggregate`, so `row.manga_anilist_id` is either null or a node of `chain[0].relations.edges`. I cannot construct the throw from present callers.
- If it did fire, each call sits inside a per-series `try`/`catch` and before the series upsert. A row is skipped with an `ERROR` line; nothing is half-written.
- Only staging writes precede it (`stageAniList`, and the AFG page upsert in `afg-extend`).
- In `stitch.ts` it also precedes the `DRY_RUN` branch, so a dry run would report the error instead of a `DRY` line.

**5. Refusing to stamp after a failed write — holds**

- `lib/anilist-refresh.ts` near line 105: `try { … } catch (e) { errors.push(…) }`. The run still finishes `ok` with the errors in its note, and `resolved` is not incremented.
- Next refresh: the series is still in debt, so it is queued once per run and leads the non-airing queue (oldest `resolved_at` first). That is one attempt a day, not a storm.
- A permanent failure is queued forever, but it is visible: in the note each day and in `anilist_resolve_debt` after a day. Before, it was stamped and hidden.
- The hourly caller (`supabase/functions/_src/refresh-afl.ts:73-75`) catches into `notes`. It only resolves when the page staged as `changed`, so a throw there is not retried the next hour. Episode rows are already synced by then, and the unstamped head is picked up by the daily AniList loop.

**6. `stampResolved`'s order — holds**

- `resolve.ts:489` adds `.order('anilist_id')`. Each row gets its own update with the same `now`, and no caller reads a result.
- The only difference is which subset is stamped if an update fails mid-walk, and the series is re-queued either way.

**7. The healer — holds on the four questions, two gaps (fix soon, note)**

- Dry run writes nothing: `run = async () => (runId || DRY ? runId : (runId = await startRun('resolve')))` never starts a run under `--dry-run`, both updates sit under `if (!DRY)`, and `finishRun` is under `if (runId)`.
- No unprinted value: the printed `d.staged` and the written `sourceStatusWrite(r.id, r.manga_anilist_id, headOf(r.anilist_id))` (`heal-source-status.ts:65`) come from the same function over the same in-memory rows.
- A dry run from an earlier day can differ from the real run, because staging moves at 08:10 UTC; the real run prints its own lines.
- Idempotent: a second run finds no drift, starts no run row, and writes nothing.
- Head not staged: with a manga id the row is counted as `cannotTell` and left; with a null manga id it is `none`.
- Gap, fix soon (`P5`): `cannotTell` is printed as a count only (`${cannotTell.length} cannot tell (left as stored)`). The census drops it too (`audit-ui-truth.ts:407` reads `.drift` only; the comment says "is not listed"). A row whose manga fell off its head's edges is unrepairable and named nowhere.
- Gap, note: the run row's note is only the derived line; the ruled case's note is lost when both ran.
- As before the change, `main().then(...)` has no catch, so a mid-run update error leaves the run row `running`.

**8. The census classes — fault (note)**

- Kinds are right by their neighbors: `source_status_drift: 'violation'` beside `names_origins_drift` and `ruling_violation`; `source_totals_unstored: 'listing'` beside `series_without_source_status`.
- Neither lists a series for following its ruling: a ruled series is judged against its ruling.
- Double listing: a ruled series off its ruling appears in both `ruling_violation` (`sourceStatusDrift`) and `source_status_drift`, because `stagedSourceStatusDrift(series, headOf)` gets every series. One fault, two violation counts.
- Totals under-list, never over-list: `stagedTotalsUnstored` skips a scoped or chapter-space-ruled series whole, on the premise that those "set totals of their own".
  - `ruledChapterSpace` gives `total_volumes: r.volumes ?? totals.total_volumes` (`lib/rulings/chapter-spaces.ts:153`), so volumes can still come from the manga.
  - `applyScope` gives `scope.end_volume ?? fields.total_volumes`, per field (`resolve.ts` near line 55).
  - Case: a chapter-space ruling with no `volumes`, stored `total_volumes` empty, staged manga holds 12 → not listed.

**9. The tests — fault (fix soon)**

- Would fail with the fix removed:
  - the `stitchedVolatileUpdate` cases;
  - "moves a stored status…then stamps";
  - "reads the head from staging…";
  - "stamps nothing when the series write fails";
  - the two new `rekeySeries` cases;
  - the `stagedSourceStatus` and drift cases.
- Restate the implementation as text:
  - `resolve-volatile.test.ts`, last block, greps `resolve.ts` for `sourceStatusWrite(existing.id, existing.manga_anilist_id, stitchedHead)` and its position before `stampResolved(`. The stitched branch has no behavior test.
  - `source-status.test.ts`, last block, greps the healer for its `filter`, `update(...)` and `console.log` lines. Nothing proves `--dry-run` writes nothing in the derived case.
- Does not discriminate: "holds a ruled status over staging (Outlaw Star's, from the live map)" passes with the ruled-first line removed, since the node is found. The unit case "a node found or not" does prove it. It also reads the live map, which `chain-rekey.test.ts` says its cases never do.
- "leaves the stored value where the stored manga id is not on the head's edges" passes on the old code and does not assert the stamp.
- No test for:
  - the stitched branch's head read from staging, or its two new throws;
  - the healer's dry run, run row, and idempotence;
  - the census wiring;
  - `stampResolved`'s order;
  - the refresh loop's handling of the new throws;
  - the MangaUpdates cross-check on a derived `discontinued`.
- The existing writer scan (`manga_status\??:` literals, skipping `lib/rulings/`) cannot see the new routes (`...sourceStatusWrite(` spreads, `row.manga_status = told`). `lib/rulings/source-kinds.ts` now holds a write patch inside the skipped folder.

**10. The ledger and other text — fault (note)**

- `G61` says "the stored value is left alone" for an id off the edges. In `rekeySeries` the whole row is refused with a throw; the chain.ts comment says so, the statement does not.
- `T22` still says "both writers store it through mangaStatusFor"; `docs/architecture.md` now names five.
- `T22`'s `why` keeps "inline map lacks CANCELLED → finished" beside that same phrase in `retiredPhrases`. The retired-phrase check reads title and statement only, so it should pass; I did not run it.
- `T32` matches the code.
- Still saying otherwise:
  - `supabase/migrations/20261214120000_manga_status_discontinued.sql`: "A value is stored only through the ruling map". This is history, not to be edited.
  - `docs/labels.md:320` and `scripts/ingest/lib/labels/series.ts:155`: the known line.
  - `docs/FINDINGS.md:188-189`: calls 2 and 3 still read as open.
  - The tracked bundles: `supabase/functions/refresh-anilist/index.ts:23499` has `CANCELLED: "finished"`, and no `stagedSourceStatus` (see below).

**11. Readers that now meet `discontinued` — fault (fix soon) and one call for Sean**

- The app: no change. `src/data/catalog/assemble.ts:209-210` maps the word and sets `hasManga` true for both. No component under `src/` reads `mangaStatus`.
- Rankings: nothing there reads `manga_status`.
- MangaUpdates cross-check, fix soon:
  - `muStatusConflict` (`lib/mu-frontier.ts`) returns null only when `muStatus === ourStatus`, and `muPublicationStatus` can only return `publishing`, `finished` or `hiatus`.
  - Its own comment says "MU's mapping can never say 'discontinued'", which is why ruled series are skipped. Derived ones are not.
  - Case: High School of the Dead healed to `discontinued`, MangaUpdates says anything → a `taxonomy_conflict` flag that only a ruling can silence.
- LOCK check: `if (instrument && row.manga_status !== 'finished') return \`source ${row.manga_status}\`` (`audit-ui-truth.ts:1265`). A discontinued-source series can never be a lock candidate, and a LOCKED one becomes `permanence_violation`.
- `boundariesBeyondTotal` (`lib/census-checks.ts:28`) and `volumes-backfill.ts:65/149` treat only `finished` as a closed chapter space. A discontinued manga drops out of the beyond-total check and the trim.
- Decision for Sean: does `discontinued` count as closed for the lock and boundary checks? Its meaning ("stopped without an ending") says the chapter count is final.
- `docs/FINDINGS.md:188` says one series is staged CANCELLED today, so no series moves `finished` → `discontinued` now.

## Outside the questions

- **Bundles (`P3`), a ship step.** The diff touches three `lib/` files and nothing under `supabase/`. Until the five bundles are rebuilt and deployed, the crons still read CANCELLED as finished and still stamp the volatile path without writing the status, while the healer runs the new code.
- **Order at ship.** Rebuild the bundles, run `heal-source-status.ts --dry-run` and read it, then deploy, then heal.
- **What to look for in the dry run.** Any `→ staged 'none'` line, and any `stored 'none' → staged '<word>'` line. Those are the rows where a hand repair would be undone.
- **The same class of hole, left in place and older than this change.**
  - A series with an AFL slug, exactly one ranged component, and at least one order-only component is sent to `resolveSeries` (`ranged.length <= 1`).
  - It takes the stitched branch (`compCount > 1`), which writes episode rows and now the status, then stamps the head.
  - Nothing in the daily loop recomputes its aired and total episodes, anime status, dates, or metrics.
  - Whether such a series exists needs a query.
- **Fixture name.** The tests use `witch-watch` with CANCELLED; `docs/FINDINGS.md:188` says the one CANCELLED series is High School of the Dead.

## What I could not determine

- Whether any live row has a null manga id with a real status, or a manga attached with `none`. The healer's dry run answers it.
- How many series have a head that is not a resolve input, or no ranged component. A query on `series` and `series_components` answers it.
- Whether the gate is green at `001edb67`. I ran no script and no test; the gate run from the branch answers it.
- Whether the live database has the `discontinued` check constraint. The migration is in the repo; `supabase migration list` answers it.
- Whether any of the six series is LOCKED. No match in `lib/rulings/permanence.ts` for the slugs I guessed; the stored ids may differ.

Tool calls: 30. Two scratch copies read with `git show` are at `/private/tmp/claude-501/s/500411379476/scratchpad/resolve.ts` and `/private/tmp/claude-501/s/500411379476/scratchpad/audit.ts`.
# Blind read 1 of lane A, the report whole (2026-12-19)

The agent's reply, whole, as it was returned (kept by the session; the agent writes no file).

All paths below are in the branch's tree, `W` = `/Users/sean/Projects/mangamapper/.claude/worktrees/agent-af8099755f54d43b4`.

## Findings, most damaging first

| # | Claim | Lines | Input that shows it | Fix in a line |
|---|---|---|---|---|
| 1 | A hold can land on a media row that a different series resolves, and it then exempts that series' real debt. `adoptByIdentity` returns `held` only when the id's owner is not this slug's series, so `adoption_held` always lands on the owner's row. `resolveDebt` exempts any row whose `held_hash` equals `content_hash`, whoever stamped it. Shown in code, suspected in data. | `W/scripts/ingest/lib/adoption.ts` 45-61; `W/scripts/ingest/lib/resolve.ts` 683; `W/scripts/ingest/lib/anilist-refresh.ts` 57; `W/supabase/functions/_src/refresh-afl.ts` 73 | Seeded series S holds X as a ranged component. X's structure changes and S's `refreshStitchedVolatile` errors or is deferred for over a day. A changed AFL page for the slug mapped to X makes refresh-afl call `resolveSeries`, which stamps `adoption_held` on X's new content. `anilist_resolve_debt` no longer lists S. | Exempt a row from debt only when the series it is read for was resolved by `resolveSeries` on that slug, or keep `adoption_held` off the media row. |
| 2 | The same cross-stamp runs the other way: a hold that still stands is erased. `refreshStitchedVolatile` stamps every ranged component resolved, and `stampResolved` now nulls both hold columns. | `resolve.ts` 352, 577 | Same S and X: the daily run resolves S, the adoption hold on X is cleared while the adoption is still refused, and it returns only when the AFL page next changes. Likewise an `empty_page` hold on a stitched series' head. | Same fix as 1. |
| 3 | `page_not_staged` tests only that no staged page exists. The comment's claim that the slug "serves another show's page" is not checked. A staging row lost by accident was an error in the note every day; it is now "held by rule" in a listing. The brief asked for this exit as built, so this is a finding on the brief. | `resolve.ts` 650-655 | Delete any series' `ingest_afl_shows` row: the next run reports `held: page_not_staged ×1`, no error, no flag (this is the one hold that files none). | Hold only slugs a ruling names as unstageable, and keep the throw for the rest. |
| 4 | No test reaches a writer, so the lines that decide the outcome are unguarded. Three mutants applied together pass all 15 cases: `resolveHeld` without the reason test, the loop ignoring the result (`resolved++`), and the budget back to `resolved >=`. `stampHeld`, the four exits and the clearing in `stampResolved` appear in no test. | `W/scripts/ingest/lib/anilist-refresh.test.ts` 47-90; `anilist-refresh.ts` 54, 128, 133; `resolve.ts` 577, 593-600 | Mutant copy in my scratch folder: 15 of 15 pass. If the clearing were dropped, a resolved row would list as held (probe: `resolvedHash` = `contentHash` = `heldHash` gives debt 0, held 1). | Add a writer test over the in-memory database that `resolve-volatile.test.ts` 183-213 already uses. |
| 5 | `resolveHeld` never reads `resolvedHash`, so a row can be resolved and held at once, and the audit line's "the resolver retries it daily" is then untrue. The queue skips a row whose hash equals `resolved_hash`. | `anilist-refresh.ts` 54, 59, 114; `W/scripts/ingest/audit-discovery.ts` 157 | A hold stamped by refresh-afl, `rebuild.ts`, `backfill.ts`, `refix.ts`, `heal-source-kinds.ts` or `--all` on a row whose `resolved_hash` equals `content_hash`. | Add `contentHash !== resolvedHash` to `heldNow`, or drop the retry clause from the line. |
| 6 | The hold lands on `source_map.anilist_id`, while the queue and the audit read `series.anilist_id`. Where they differ, the hold is never seen and the series stays in debt. `stampResolved` at 742 and 914 has the same pre-existing mismatch. Suspected in data. | `resolve.ts` 653, 672, 683, 793; `anilist-refresh.ts` 35; `audit-discovery.ts` 153-158 | A `source_map` row re-pointed since the last successful resolve; or a series with order-only components whose head is not the page's media (`resolve.ts` 731 expects that case). | Stamp the ids `resolveInputsOf` returns for the series, as the audit reads them. |
| 7 | When the mapped media row is not staged, `stampHeld` writes nothing, yet the exit still returns `held`. The note counts a hold the table and the audit do not have. Before, line 663 threw "not staged". | `resolve.ts` 595-599, 652-655 (ahead of 663) | Finding 6's mismatch with the mapped id never staged; probe: an unstaged row gives debt 0, held 0. | Move the `alRow` read above the `!afl` exit, or have `stampHeld` throw on zero rows. |
| 8 | A dry run's note counts every would-be hold as re-resolved and says "0 held by rule". | `anilist-refresh.ts` 130, 71 | Probe: `dry run (G58): 18 series re-resolved, 0 held by rule, of 18 queued (0 airing first)`. | Drop the held clause from the dry-run note. |
| 9 | `resolveDebt` and `resolveHeld` disagree: a row with `held_hash` set and `held_reason` null is neither debt nor held. `heldNow` is defined and not used by `resolveDebt`. No writer produces that row today. | `anilist-refresh.ts` 54 vs 57 | Probe: `heldReason` null, `heldHash` = `contentHash`, `resolvedHash` differs, past the grace gives debt 0, held 0. | `resolveDebt` uses `!heldNow(r)`. |
| 10 | The three `page_not_staged` series were errors, which never counted against the budget of 40. As holds they now take three slots. Holds also lead the non-airing queue daily because `resolved_at` never moves (pre-existing, and ruled out of this change). | `anilist-refresh.ts` 128, 42 | A mass-change day: 18 of 40 slots go to holds first. | Yours to weigh; nothing to fix inside this brief. |
| 11 | Small. `heal-source-kinds.ts` 67-69 used to crash on an unstaged slug and now prints "stitched?" after a held resolve. `G58`'s `amendedOn` still reads `['2026-09-06']`, seen as an unchanged context line in the diff, while the code cites "amended 2026-12-19". | `W/scripts/ingest/heal-source-kinds.ts` 67-69; `W/scripts/ingest/lib/ledger/g.ts` near 1056 | A ruled manga link on one of the three unstaged series. | Read `r.held` there; add the date if `ledger:check` wants it. |

## Traced and found sound

- **Plain resolve:** `stampResolved` at 914 sets `resolved_hash`, `resolved_at` and nulls both hold columns. The next day's hash is equal, so the series is not queued and the audit lists nothing.
- **Sparse and empty holds, map id equal to head id:** the flag is filed, `stampHeld` writes the reason and the staged hash, and `tallyResolve` adds to `held` and not to `resolved`. The next day the series is queued again, because line 108 reads only `resolved_hash`. The audit lists it as held and not as debt.
- **Content changes under a hold:** `stageAniList` (554-560) writes five columns, so the hold columns survive with an older hash. The same run stages before it resolves (123, then 127) and re-holds on the new hash. A deferred one becomes debt after the grace, as the brief wants.
- **Reason changes:** overwritten in place, one reason a row.
- **More than one input:** only the stitched resolver has several. The daily loop writes no hold there, and each input is judged alone.
- **Counts:** resolved, held, errors and deferred sum to queued outside a dry run. The per-reason counts sum to held.
- **`refreshStitchedVolatile`'s three early returns (320, 323, 329)** would count as resolved without a stamp, but none is reachable from the loop.
- **Other callers:** `rebuild.ts` skips unstaged slugs; `backfill.ts` and `refix.ts` stage first; all three count as before. They and refresh-afl now also write holds (findings 1, 2, 5).
- **Migration:** same form as `20260906230000_anilist_resolved_hash.sql`: two nullable text columns, `if not exists`, comments, no policy or grant change. `src/integrations/supabase/types.ts` holds neither `resolved_hash` nor the new columns, so it needs no edit.
- **Deploy order:** the migration must be applied before any bundle carrying the new `stampResolved` runs (refresh-afl and refresh-anilist both), or every resolve throws at the stamp.
- **Ledger:** `G58`'s new sentence is in `g.ts` word for word; `stampHeld`, `resolveHeld` and `anilist_resolve_held` are added.
- **Tests:** the branch's two test files pass, 24 of 24.
- **The cases that do guard their line:** the hash-equality clause in both predicates (cases 1 and 2), the fixed order, and the note's wording.

## Ten lines

1. Answer: sound with fixes. The 15 and the 3 named in the brief trace correctly through a day, provided each one's `series.anilist_id` equals its `source_map` id.
2. Strongest: a hold stamped through one slug exempts, and is erased by, another series' resolver on the same media row (findings 1 and 2).
3. Second: `page_not_staged` records an absence as a hold by rule, so a lost staging row stops showing as an error (finding 3).
4. Third: no writer is tested; three mutants of the loop and the predicate pass every case (finding 4).
5. Missing test that matters most: the four exits and `stampResolved`'s clearing, over the in-memory database.
6. Not checkable without the database: whether any series' head id differs from its `source_map` id, the three unstaged ones above all.
7. Not checkable without the database: whether any active staged slug maps to an id another series owns, which decides how live findings 1 and 2 are.
8. Not checked: the gate, the built bundles, the generated docs, and whether the discovery census registers class names anywhere beyond `census-kinds.ts`.
9. Nothing in the repo or the worktree was written (`git status` clean after my runs). My scratch files are in `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/blind-read-holds/` (`probe/probe.ts`, `mut/`).
10. Tool calls: 20 of 45.

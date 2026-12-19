# Blind read 1 of lane A (`d9d628fe`), 2026-12-19: sound with fixes

The checker's report, shortened by the session to its findings and its answer; the lines it cites are in the branch
`worktree-agent-af8099755f54d43b4` at `d9d628fe`. 20 tool calls of 45, 124k tokens. It was told nothing of the
builder's reply, and found the builder's own two doubts again, then nine more.

| # | finding | where | fix it named |
|---|---|---|---|
| 1 | A hold can land on a media row another series resolves, and then exempts that series' real debt: `adoption_held` always lands on the owner's row, and `resolveDebt` exempts any row whose `held_hash` equals `content_hash`, whoever stamped it. Shown in code, suspected in data | `lib/adoption.ts` 45-61; `lib/resolve.ts` 683; `lib/anilist-refresh.ts` 57; `_src/refresh-afl.ts` 73 | exempt a row only for the series resolved on that slug, or keep the hold off the media row |
| 2 | The other way: `refreshStitchedVolatile` stamps every ranged component resolved, and `stampResolved` now nulls the hold columns, so a hold that still stands is erased | `resolve.ts` 352, 577 | as 1 |
| 3 | `page_not_staged` tests only that no page is staged: a staging row lost by accident, an error in the note every day before, is now "held by rule" with no flag. A finding on the brief | `resolve.ts` 650-655 | hold only slugs known as unstageable; keep the throw for the rest |
| 4 | No test reaches a writer: three mutants together pass all 15 cases (`resolveHeld` without the reason test, the loop ignoring the result, the budget back to `resolved >=`) | `anilist-refresh.test.ts` 47-90 | writer tests over the in-memory database of `resolve-volatile.test.ts` |
| 5 | A row can be resolved and held at once, and the audit line's "retries it daily" is then untrue | `anilist-refresh.ts` 54, 59, 114 | read `resolvedHash` in the held test |
| 6 | The hold lands on `source_map.anilist_id`; the queue and the audit read `series.anilist_id` | `resolve.ts` 653, 672, 683, 793 | stamp the ids the audit reads |
| 7 | With the mapped media row not staged, `stampHeld` writes nothing and the exit still returns `held` | `resolve.ts` 595-599, 652-655 | read the media row before the exit, or throw on zero rows |
| 8 | A dry run's note says "0 held by rule" beside would-be holds counted as re-resolved | `anilist-refresh.ts` 130, 71 | drop the clause from the dry run's note |
| 9 | `resolveDebt` and `resolveHeld` disagree on a row with a hash and no reason | `anilist-refresh.ts` 54 vs 57 | one predicate |
| 10 | The three no-page series were errors, which took no slot of the run's 40; as holds they take three | `anilist-refresh.ts` 128, 42 | mine to weigh |
| 11 | `heal-source-kinds.ts` prints "stitched?" after a held resolve; `G58`'s `amendedOn` lacks the day | `heal-source-kinds.ts` 67-69; `ledger/g.ts` | read `held`; add the day |

Traced and found sound: a plain resolve; the sparse and empty holds where the mapped id is the head's; content that
changes under a hold; a reason that changes; the counts (resolved, held, errors and deferred sum to queued); the
migration's form; the ledger sentence, word for word. It named the deploy order: the migration before any bundle that
carries the new stamp.

**What the session did with it.** Findings 1, 2, 5, 6, 7 and 9 share one cause: the hold was recorded on a row that
is not the resolver's alone. The part is replaced by a plainer one, not patched (kit:W3's rule for a part a read
finds wrong in kind): a hold is one row in a table of its own, keyed by the slug the resolver was called with,
written and cleared by `resolveSeries` alone, and standing only while it was renewed in the last two days. Finding 3:
a slug with no staged page is a hold only where the AFL refresh has an open `aliasServes` flag on file for it.
Finding 10 stands as it is. The round's brief: `briefs/builder-holds-fix1.md`; a second blind read follows it.

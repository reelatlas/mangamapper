# Builder brief, lane A, fix round 2: the census line says only what the audit did; five unguarded lines get a case (RM99 (a), `G58`)

**Goal.** Close the second blind read's findings on commit `043b3785`. The design stands: the reader found the writer,
the clear, the exemption, the loop's counts and the migration do what was asked. What is wrong is the census line's
words, and that seven of eleven mutants pass all 37 cases.

**The findings to fix, by the reader's own numbers (each shown in the code).**
1. The held line prints `held_at` as "since", and `held_at` is overwritten at every renewal: it is the last look, not
   when the hold began.
2. The line's closing clause is decided by `holdStands` alone, not by what the audit did with the series, so it is
   untrue for a hold on a slug no series carries, for a stitched series, and for a series that is never queued.
3. No test executes the line that takes a series out of `anilist_resolve_debt`: a mutant with no lapse and no mode
   test passes 37 of 37; so does one with the two closing clauses swapped.
4. The clear at the plain resolve's end (`resolve.ts` 927) is unguarded: removing it passes 37 of 37. It is the exit
   the fifteen sparse holds lift through.
5. Renewal is unguarded: `ignoreDuplicates: true`, or `held_at` left out of the upsert, passes 37 of 37.
7. The flag test is looser than its cases prove: with no `series_key` filter, or no `source` filter, 37 of 37 pass.
12. The migration leans on default privileges for the service role, and `reason` has no check.
13. A comment in `census-kinds.ts` keeps the first design's words ("on the content staged now").

**Ruled out.** No change of design. Findings 6, 8, 9, 10 and 11 are the session's to write down or to do at the
deploy; leave them.

**The edits.**
1. **The migration** (still unapplied, so edited in place): a second column, `first_held_at timestamptz not null
   default now()`, set when the row is made and never written again; an explicit
   `grant select, insert, update, delete on table public.ingest_resolve_holds to service_role`; and
   `check (reason in ('page_alias', 'empty_page', 'adoption_held', 'sparse_classification'))`.
2. **`stampHeld`**: the upsert writes `afl_slug`, `reason` and `held_at` only, so a renewal leaves `first_held_at`
   as it was and a new row takes the default.
3. **A pure function in `lib/anilist-refresh.ts`** takes over both the exemption and the line (`P2`, `P5`), and
   `audit-discovery.ts` calls it and no longer decides either by itself. Its input: the hold rows, and for each the
   series that carries its slug, if any, with its mode; `now`. Its output: the set of series ids left out of debt, and
   one line a hold row. A series is left out only when it is in `afl` mode, carries that exact slug, and its hold
   stands. The line, with what stood replaced: `<series id, or "no series"> (<slug>): held: <reason> since
   <first_held_at, the day>, last looked at <held_at, the day>`, then exactly one closing clause, chosen by what the
   function did:
   - left out of debt: ` — the resolver retries it daily (G58)`
   - carried by an afl-mode series, the hold lapsed: ` — NOT renewed in two days: its series is debt again`
   - carried by a series not in afl mode: ` — its series is not resolved by this slug, so this hold exempts nothing`
   - no series carries the slug: ` — no series carries this slug, so nothing retries it and it exempts nothing`
4. **The comment** in `census-kinds.ts` says what a hold is now.

**The tests of the thing.** One case for each of the four closing clauses, each also asserting whether the series is
in the left-out set (afl and standing; afl and lapsed; stitched and standing; a hold on a slug no series carries);
the plain resolve's end deletes the slug's row (a hold on file, a plain series, a page with episodes: the row is
gone); a renewal changes `held_at` from a fixed old value seeded in the case and leaves `first_held_at` (no clock);
an open alias flag on ANOTHER slug makes no hold; an open flag of source `resolve` carrying `aliasServes` makes no
hold. Then prove it: the reader's mutants A, B, B2, C, D, E and J each fail a case now (A: the clear at the plain
exit removed; B: `ignoreDuplicates: true`; B2: `held_at` left out of the upsert; C: no `series_key` filter on the
flag read; D: no `source` filter; E: the exemption as `if (inp.aflSlug && holds.has(inp.aflSlug))`; J: two closing
clauses swapped). Say so mutant by mutant.

**Your worktree and branch** are the same; one new commit on top of `043b3785`; do not merge or rebase `main`.
**The gate, the commit, what is not yours, the safety rules and the reply** are as in your first brief, the gate's
output in `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/builder-holds/gate-fix2.txt`.

**Budget.** 60 tool calls.

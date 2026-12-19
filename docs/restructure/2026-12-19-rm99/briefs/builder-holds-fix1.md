# Builder brief, lane A, fix round 1: a hold is recorded by the slug, in a table of its own (RM99 (a), `G58`)

**Goal.** Replace where a hold is recorded. Today's build stamps it on the AniList media row
(`ingest_anilist_media.held_reason`, `held_hash`). A blind read of commit `d9d628fe` showed that row is shared: other
resolvers and other series read and write it, so a hold could hide another series' real debt, and another series'
resolve could erase a hold that still stands. A hold is a fact about one call of `resolveSeries(slug)`. It is
recorded by that slug, in a small table of its own, and nothing else reads or clears it.

**What the blind read found (each shown in the code; the numbers are its own).**
1. `adoption_held` always lands on a media row another series owns, and `resolveDebt` exempts any row whose
   `held_hash` equals its `content_hash`, whoever stamped it: that series' real debt disappears.
2. The other way: `refreshStitchedVolatile` stamps every ranged component resolved, and `stampResolved` now nulls the
   hold columns, so a hold that still stands is erased.
3. `page_not_staged` tests only that no page is staged. A staging row lost by accident was an error in the note
   every day; it became "held by rule", with no flag.
4. No test reaches a writer. Three mutants together pass all 15 cases: `resolveHeld` without the reason test, the
   loop ignoring the result (`resolved++`), the budget back to `resolved >=`.
5. A row can be resolved and held at once, and the audit line's "retries it daily" is then untrue.
6. The hold lands on `source_map.anilist_id` while the queue and the audit read `series.anilist_id`.
7. When the mapped media row is not staged, `stampHeld` writes nothing and the exit still returns `held`.
8. A dry run's note says "0 held by rule" beside would-be holds counted as re-resolved.
9. `resolveDebt` and `resolveHeld` disagree on a row with a hash and no reason.
11. `heal-source-kinds.ts` prints "stitched?" after a held resolve; `G58`'s `amendedOn` lacks the day.

**Ruled out.** As before: when the resolver holds does not change, the queue does not change (a held series is still
queued and tried every day), `refreshStitchedVolatile` is not touched. Nothing is patched onto the two-column design:
it is taken out whole. Finding 10 (a hold takes one of the run's 40 slots) stands as it is: say so in a comment.

**Your worktree and branch are the ones you built in** (`worktree-agent-af8099755f54d43b4`, tip `d9d628fe`). `main`
has moved since; do not merge or rebase it: I merge your branch. One new commit on top of yours.

**Your files.** The ten of your first commit, plus `scripts/ingest/heal-source-kinds.ts` (finding 11 only) and a
new test file beside `resolve.ts` for the writer cases. `src/integrations/supabase/types.ts` stays untouched.

**The edits, each with what stands and what replaces it.**

1. **The migration** (`supabase/migrations/20261219100000_anilist_resolve_held.sql`, not yet applied anywhere, so its
   content is replaced, the file name kept). Stands: two columns added to `ingest_anilist_media`. Replaces it: a new
   table `ingest_resolve_holds`: `afl_slug text primary key`, `reason text not null`,
   `held_at timestamptz not null default now()`. It is an internal pipeline table: row-level security enabled, no
   policy, and every privilege revoked from `anon` and `authenticated` in the same file, since this project's
   default privileges grant a new table in `public` to both the moment it is made. Find the newest migration that
   creates an internal table and match its form; say in your reply which one you matched.
2. **`stampResolved`.** Goes back to exactly what it was at `09134a54`: no hold column in it.
3. **`stampHeld(slug, reason)`** replaces `stampHeld(ids, reason)`: one upsert on `afl_slug` of
   `{ afl_slug: slug, reason, held_at: <now> }`. It throws on a database error and always lands a row.
   **A new `clearHeld(slug)`** deletes the row of that slug, if any.
4. **`resolveSeries`.**
   - Each exit that returns from a resolve that ran to its end (the two places it calls `stampResolved` today) also
     calls `clearHeld(slug)`. No other function calls `clearHeld`.
   - The empty page, the held adoption and the sparse classification: `stampHeld(slug, <reason>)`, the return
     carrying `held` as you built it.
   - No staged page. Stands: `stampHeld([map.anilist_id], 'page_not_staged')` and a held return for every such
     slug. Replaces it: the resolver reads whether the AFL refresh has on file why the page is not staged: an OPEN
     flag for this slug with source `afl`, kind `parse_integrity`, whose detail holds `aliasServes` (the site
     serves another show's page at that address; three slugs hold one today, opened 2026-09-05). With such a flag:
     `stampHeld(slug, 'page_alias')` and the held return. With none: it throws, as before your change, its words
     `resolve (${slug}): no staged AFL page`. `RESOLVE_HOLDS` becomes `page_alias`, `empty_page`, `adoption_held`,
     `sparse_classification`, in that order.
5. **`anilist-refresh.ts`, the pure part.** `DebtRow` and `resolveDebt` go back to exactly what they were at
   `09134a54`. `resolveHeld` over media rows goes. New, pure: `type ResolveHoldRow = { aflSlug: string; reason:
   string; heldAt: string }`; `HOLD_FRESH_MS`, two days; `holdStands(hold, now)`: true when the hold exists and
   `now - heldAt` is at most `HOLD_FRESH_MS`. A hold the daily run has not renewed in two days says the resolver has
   not looked, and the series is debt again.
6. **`anilist-refresh.ts`, the loop and the note.** As you built them, but: the dry run's note does not carry the
   "held by rule" clause (it cannot know), and the comment at the budget says a hold takes a slot, as it did when it
   was counted resolved.
7. **`audit-discovery.ts`.** It reads `ingest_resolve_holds` whole. A series in `afl` mode (`resolveInputsOf`) whose
   slug has a hold that stands (`holdStands`) contributes no line to `anilist_resolve_debt`. No other series is
   exempted by any hold: a hold on a slug no series carries exempts nobody. `anilist_resolve_held` lists every hold
   row, one line each: `<series id, or "no series" when no series carries the slug> (<slug>): held: <reason> since
   <held_at, the day> — the resolver retries it daily (G58)`, and where the hold no longer stands the line ends
   `— NOT renewed in two days: its series is listed as debt` in place of the retry clause.
8. **`heal-source-kinds.ts`** reads `held` on the result and says the series is held and why, where it printed
   "stitched?".
9. **The ledger record `G58`.** The sentence your first commit added is replaced, word for word, by: "A resolve the
   resolver HOLDS by rule (a page the site serves under another show's address, an empty page, a held adoption, a
   page under 60 % classified) is not debt: the resolver records the hold and its reason by the slug it was asked for
   (ingest_resolve_holds; lib/resolve.ts#stampHeld), anilist_resolve_held lists it, the daily run retries it and
   counts it apart, a hold not renewed in two days is debt again, and the next resolve of that slug ends it
   (2026-12-19, RM99)." Its enforcement names `stampHeld`, `clearHeld` and `holdStands`; `amendedOn` gains
   `2026-12-19`. If `npm run ledger:check` asks for a retired phrase for the sentence replaced, do what it says.
10. **`docs/architecture.md`**: your sentence, brought level with this.

**The tests of the thing, as well as the thing.** The writer cases the read asked for, over the in-memory database
`resolve-volatile.test.ts` already uses: each of the four holds writes one row for its slug with its reason; a
resolve that runs to its end deletes that slug's row and no other's; a slug with no staged page and no open
`aliasServes` flag throws and writes no row; a dismissed flag does not make a hold; `refreshStitchedVolatile` on a
series whose component's id is another slug's mapped id leaves that slug's hold untouched (finding 2's input); the
loop counts a held result as held and not as resolved, and spends the budget on it (the three mutants of finding 4
each fail a case). Pure cases: `holdStands` at the limit, a second past it, with no hold; the dry-run note without
the clause. Prove each new case can fail, as before, and say so case by case. No case turns on the clock.

**The gate, the commit, what is not yours, the safety rules and the reply** are as in your first brief
(`docs/restructure/2026-12-19-rm99/briefs/builder-holds.md` in your worktree), with the gate's output in
`/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/builder-holds/gate-fix1.txt`. In your reply, answer each numbered finding above in a line: fixed how,
or why it no longer applies.

**Budget.** 90 tool calls.

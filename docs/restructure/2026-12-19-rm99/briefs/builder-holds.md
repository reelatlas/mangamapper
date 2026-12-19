# Builder brief, lane A: a resolve the resolver holds is recorded as held (RM99 (a), `G58`)

**Goal.** When the series resolver holds a series by rule, it records the hold and its reason, so that the census
class `anilist_resolve_debt` lists only what the daily run's budget did not reach, a new listing class names what is
held, and the daily run's note counts held apart from resolved and from errors.

**Why (read to its rows on 2026-12-19; `docs/changelog.md` §12.189).** `anilist_resolve_debt` must be 0 and has stood
at 17 or 18 since 2026-12-12. None of the eighteen is debt. Fifteen are series `resolveSeries` returns from early,
without calling `stampResolved`, because it holds them by rule: fourteen whose AFL page classifies under 60 % of the
episodes AniList counts (yu-gi-oh-vrains 56 of 120, dragon-quest-the-adventure-of-dai 17 of 100, den-noh-coil 13 of
26 among them) and one whose AFL page lists no episode (shaman-king). Three are series whose AFL slug serves another
show's page on the site, so the pipeline rightly stages no page and `resolveSeries` throws "missing staging or
mapping" for each, every day (blade-dance-of-the-elementalers, slug `seirei-tsukai-no-blade-dance`;
cells-at-work-code-black, slug `cells-work-code-black`; ranking-of-kings, slug `ranking-kings`). The daily run queues
all eighteen because their staged hash is not their resolved hash, calls the fifteen "re-resolved", lists the three
as errors, and ends `ok`. A hold is retried every day by design ("it returns automatically once AFL classification
grows past the bar"): that stays.

**Ruled out.** No change to WHEN the resolver holds (the 60 % bar, the empty-page test, the adoption gate stand as
they are). No change to the queue: a held series is still queued and tried every day. No change to
`refreshStitchedVolatile`. No hold worked out a second time in the audit: the audit reads what the resolver recorded.

**Read first.** `CLAUDE.md` (the hard invariants, the Profile). `docs/rules.md` ▸ `G58`, `P2`, `P3`, `P5`, `P38`.
`scripts/ingest/lib/resolve.ts` ▸ `resolveSeries` and `stampResolved`. `scripts/ingest/lib/anilist-refresh.ts`, whole,
and its test. `scripts/ingest/audit-discovery.ts` ▸ the block commented "G58 (amended 2026-09-06) — the resolve debt".
`scripts/ingest/lib/census-kinds.ts`. The migration that created `ingest_anilist_media` and the one that added
`resolved_hash` and `resolved_at` (find them by the column names under `supabase/migrations/`): yours matches their
form. `docs/architecture.md` ▸ the rows for these files.

**Your files, and no others.** `supabase/migrations/20261219100000_anilist_resolve_held.sql` (new);
`scripts/ingest/lib/resolve.ts`; `scripts/ingest/lib/anilist-refresh.ts` and `anilist-refresh.test.ts`;
`scripts/ingest/audit-discovery.ts`; `scripts/ingest/lib/census-kinds.ts` and its test;
`scripts/ingest/lib/ledger/g.ts` (the record `G58` only); `scripts/ingest/refresh-anilist.ts` and
`supabase/functions/_src/refresh-anilist.ts` only where they read the result you change;
`src/integrations/supabase/types.ts` only as edit 1 says; a new test file beside `resolve.ts` if the holds need one;
`docs/architecture.md`, the row or sentence on the refresh loop only.

**The edits, each with what stands and what replaces it.**

1. **The migration.** `ingest_anilist_media` gains two nullable columns, `held_reason text` and `held_hash text`. The
   header comment says why, in two or three lines. No policy and no grant changes: read how the table stands (an
   internal pipeline table) and leave it so. If the typed client makes `tsc` refuse the new columns, add them to
   `src/integrations/supabase/types.ts` in exactly the generated form (Row, Insert, Update), and say so in your
   reply: I regenerate that file after I apply the migration and read the difference as none.
2. **`stampResolved`.** Stands: it writes `{ resolved_hash: r.content_hash, resolved_at: now }`. Replaces it: the same,
   plus `held_reason: null, held_hash: null`. A resolve ends a hold.
3. **A new `stampHeld(ids, reason)`** beside it, the one writer of a hold: for each staged row it writes
   `{ held_reason: reason, held_hash: r.content_hash }` and leaves `resolved_hash` and `resolved_at` as they are.
   `reason` is one of an exported `RESOLVE_HOLDS`: `page_not_staged`, `empty_page`, `adoption_held`,
   `sparse_classification`.
4. **`resolveSeries`' result** gains `held?: <one of those four>`, and its four exits change so:
   - Stands: `if (!afl || !map?.anilist_id) throw new Error(`resolve (${slug}): missing staging or mapping`)`.
     Replaces it: no `source_map` row, or one with no AniList id, still throws, its words now
     `resolve (${slug}): no source_map row`. A mapping with no staged AFL page is a hold: `stampHeld` with
     `page_not_staged`, and `return { episodes: 0, flagged: true, held: 'page_not_staged' }`.
   - The empty page (`page.episodes.length === 0`): the flag is filed as today, then `stampHeld` with `empty_page`,
     and the return gains `held: 'empty_page'`.
   - The held adoption (`adoption === 'held'`): `stampHeld` with `adoption_held`, the return gains
     `held: 'adoption_held'`.
   - The sparse classification (the 60 % test): the flag is filed as today, then `stampHeld` with
     `sparse_classification`, the return gains `held: 'sparse_classification'`.
5. **`anilist-refresh.ts`, the pure part.** `DebtRow` gains `heldReason: string | null` and `heldHash: string | null`.
   `resolveDebt` stands as it is but for one clause: a row whose `heldHash` equals its `contentHash` is not debt (the
   resolver looked at this very content and held it). A new `resolveHeld(rows)` returns the rows where `heldReason` is
   set and `heldHash` equals `contentHash`. A hold recorded on older content is not a hold of what is staged now: such
   a row is debt once it is past the grace, as today.
6. **`anilist-refresh.ts`, the loop.** Stands: `await resolveSeries(...)`, then `resolved++`. Replaces it: the result
   is read; a held one is pushed to a `held` list as `<series>: <reason>` and is not counted as resolved.
   `RefreshResult` gains `held: string[]`. The note is built by a new pure function so a test reaches it. Stands:
   `N series re-resolved of M in debt (K airing first)`. Replaces it:
   `N series re-resolved, H held by rule, of M queued (K airing first)`, then, where H is not 0,
   `; held: <reason> ×<count>` for each reason in the order of `RESOLVE_HOLDS`; the deferred and the error clauses
   stand as they are. The dry run's lines stand as they are.
7. **`audit-discovery.ts`.** The staged rows are read with `held_reason` and `held_hash` and passed to `resolveDebt`.
   A new class `anilist_resolve_held`, one line a held input:
   `<series>: anilist <id> held: <reason> — the resolver retries it daily (G58)`. In `census-kinds.ts` it is a
   `listing`. `anilist_resolve_debt` stays a `violation`.
8. **The ledger record `G58`** (`scripts/ingest/lib/ledger/g.ts`). Its statement gains, at the end, this sentence,
   word for word: "A resolve the resolver HOLDS by rule (no staged page, an empty page, a held adoption, a page under
   60 % classified) is not debt: the resolver stamps the hold and its reason on the content it saw (held_reason,
   held_hash; lib/resolve.ts#stampHeld), anilist_resolve_held lists it, the daily run retries it and counts it apart,
   and the next resolve ends it (2026-12-19, RM99)." Its enforcement gains `stampHeld` and `resolveHeld`, its audit
   classes `anilist_resolve_held`. If the statement holds a clause this replaces, `npm run ledger:check` says what a
   replaced clause needs (`P38`): do that, and say in your reply which words you retired.

**The tests of the thing, as well as the thing.** Cases, each named for what it proves: a row held on its present
content is not debt and is held; a row held on older content is debt once past the grace and is not held; a row
resolved after a hold (the hold cleared) is neither; a row never held and unresolved past the grace is debt, as
today; the note with no hold reads as it must and with holds counts them by reason in the fixed order; a held series
is not counted as resolved. No case turns on the clock: `resolveDebt` takes its "now" from the case. Then prove each
new case can fail: break the line it guards in a copy, see it fail, and say in your reply that you did, case by case.

**Budget.** 110 tool calls.

**Your worktree.** It begins at the tip of `origin/main` whose subject is "docs: RM99's plan, briefs and contexts";
read `git log -1` before your first edit, and stop and say so if it is another commit. A fresh worktree has no
`node_modules`: run `npm ci` first (without it the build names every module by another path). It has no `.env.ingest`
and needs none: you never reach the database, and the unit tests build their client on placeholder values.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, every step, through the machine's gate slots, its output in a
file of your own, the commit on its exit status and never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/builder-holds/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

Another builder may be gating beside you. A timeout in a browser case is read as load first: read the suite's
duration beside `uptime`; where the load was high, run the gate once more and report both runs. A red gate is fixed in
your own piece; never widen the scope, skip a test or weaken one to pass it.

**Commits.** Conventional prefix, subject under 72 characters, readable without the ledger; rule ids and RM99 in the
body; the body ends with the line `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`. Never push. Never touch
`main`.

**Not yours, whatever the gate says.** The generated docs (`docs/rules.md`, `docs/rulings.md`, `docs/labels.md`,
`docs/read-from.md`) and the built bundles (`supabase/functions/*/index.ts`): I regenerate and rebuild them at the
merge, so do not run `npm run ledger:docs` or `build-functions.ts`, and do not commit a change to any of them.
`docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, `docs/PLAN.md`, the skills and the agent definitions are
mine too. If your piece cannot pass the gate without one of them, stop and say which and why.

**Safety.** You write only in your worktree and in your scratch folder. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/builder-holds/`: every scratch file goes there, by its absolute path. No
request to any outside service; nothing personal anywhere. No database, no deploy, no migration applied.

**Reply.** Ten lines, as your role says: what was built; the commit hash in the worktree and the branch; the gate's
result word for word (pass, or the first failure); what this brief asked for that was not done, and why; every file
changed; anything in the code that contradicts this brief, which is the finding I most want. Then your tool-call
count.

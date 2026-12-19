# Builder brief: the chapter-rows writer learns to empty a position (RM99, call 97, Ouran 26)

**Goal.** A planned, held, hashed path that removes every `episode_chapters` row of one position (and that position's
`episode_chapters_read_from` rows, if any), only where the same apply rules that position has no chapters, through the
one writer of that table.

**Why.** My call 97 (2026-12-19, `docs/FINDINGS.md` ▸ Eleventh pass) rules ouran-high-school-host-club episode 26
filler with no chapters: it adapts no chapter, and the stored 34 to 36 are episodes 22 and 23's. The apply deletes the
episode's `chapter_anchors` position (`A1`, `A6`, through `lib/anchor-research-write.ts`, a `delete_position` entry),
but the episode also holds three `episode_chapters` rows (34, 35, 36, `written_by` `manual`), and nothing can remove
them: `listFaults` in `scripts/ingest/lib/episode-chapters-write.ts` refuses a list with no rows ("this writer never
empties a position"), and the SQL function `replace_episode_chapters` refuses one too
(`supabase/migrations/20261217100300_replace_episode_chapters_with_read_from.sql`, "an empty list is refused, this
writer never empties a position"). That refusal is right for every writer that sends lists; this is a second, narrow
path beside it. The run's plan names the gap: `docs/restructure/2026-12-19-rm99/PLAN.md` ▸ "Call 97's apply (Ouran
26)", step 3.

**Ruled out.** No change to what `replace_episode_chapters`, `listFaults`, `planLists` or `applyPlan` accept: a list
with no rows stays refused there. No direct `delete` from the client on either table: the removal is one SQL function,
held to the row ids the plan read, refusing (and writing nothing) if the position's stored ids are not exactly those.
No emptying of a position a derivation writer owns that research holds (`P8`): rows written by `afg`, `afg-continua` or
`mu` are refused by this path, and a position whose rows are of more than one writer is refused. No emptying without a
reason: each emptying carries its `why` and a `ruling` (the file and entry of the ruling that says the position has no
chapters). Nothing for Ouran itself: no ruling entry, no script that names a series. I write the apply.

**The hold, in a sentence.** A position may be emptied only where, at plan time, its episode is `filler` or the same
apply deletes its `chapter_anchors` position (both are true for Ouran 26 after the apply; the planner takes a set of the
positions the same run deletes, the way `planNoteAppends` takes `deleting`), and only to exactly the rows read: the plan
holds each row's id and its words (`rowWords`), and the apply refuses if they changed.

**Read first.** `CLAUDE.md` (the hard invariants, the Profile). `docs/rules.md` ▸ `A1`, `A6`, `A44`, `P2`, `P5`, `P8`,
`R32`. `scripts/ingest/lib/episode-chapters-write.ts`, whole (the plan, hash, flags, apply and read-back shapes you
follow). The migration above, whole (the function shape, its guards and its grants you follow). Its test,
`episode-chapters-write.test.ts`. `scripts/ingest/lib/anchor-research-write.ts` ▸ `planNoteAppends` and
`planAnchorDeletions` (the `deleting` set and how a plan is held to what it read).

**Your files, and no others.** `scripts/ingest/lib/episode-chapters-write.ts` and its test; one new migration
`supabase/migrations/20261219200000_empty_episode_chapters.sql` (a function, for example
`empty_episode_chapters(positions jsonb)`, `security definer` only if the existing function is, with the same grants);
`src/integrations/supabase/types.ts` only if the gate needs the function's type there; `scripts/ingest/lib/ledger/a.ts`
or the ledger file that holds `A6`, the record's enforcement only (one line naming the new path).

**What it does.**
- A pure planner, for example `planEmptyings(stored, emptyings, { deleting, types })`, returning positions to empty
  (each with the held row ids and words, the held source-row ids), standing (already empty), refused (each with its
  reason), and a hash that is the same for the same input in another order and differs when one held row differs.
- An apply, for example `applyEmptyings({ client, plan, expectRows, expectPlan, run, log })`: refused without the
  expects or when the plan computed differs; one call of the SQL function; reads back that each position holds no row
  and no source row; an `ingest_runs` row, as `applyPlan` does.
- A line function for a dry run: `<series>, episode <n>: rows <rowWords...> (written_by <w>) -> none · sources <n> -> 0`.

**The tests of the thing, as well as the thing.** A filler position with manual rows is planned; a position the same
run deletes is planned; a canon position the run does not delete is refused; a derivation writer's rows are refused;
a position of mixed writers is refused; an already empty position is standing; a stored row that differs from the
held words makes the apply refuse (a fake client); the witness, Ouran 26's three rows as a case (34, 35, 36, manual,
no sources). Then prove each guard can fail: break the line it guards in a copy, see the case fail, say in your reply
that you did. The SQL function's guards are read by me before the migration is applied; say in your reply which
guards it holds.

**You cannot run it against the data.** The worktree has no database key and applies no migration. I read the
migration, apply it, and run the dry run on `main` after the merge.

**Budget.** 80 tool calls.

**Your worktree.** It begins at the tip of `origin/main` whose subject is "docs: calls 95 and 96 ruled; the three
applies owed, in their order" (`3daea94a`) or the next commit after it, a docs commit of mine; read `git log -1` before
your first edit, and stop and say so if the tip is a code commit you did not expect. A fresh worktree has no
`node_modules`: run `npm ci` first. It has no `.env.ingest` and needs none.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, every step, through the machine's gate slots, its output in a
file of your own, the commit on its exit status and never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm99/agents/builder-empty/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A timeout in a browser case is read as load first: read the suite's duration beside `uptime`; where the load was high,
run the gate once more and report both runs. A red gate is fixed in your own piece; never widen the scope, skip a test
or weaken one to pass it.

**Commits.** Conventional prefix, subject under 72 characters, readable without the ledger; rule ids and RM99 in the
body; the body ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch
`main`.

**Not yours, whatever the gate says.** The generated docs (`docs/rules.md`, `docs/rulings.md`, `docs/labels.md`,
`docs/read-from.md`) and the built bundles (`supabase/functions/*/index.ts`): I regenerate and rebuild them at the
merge. `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, `docs/PLAN.md`, the skills and the agent definitions
are mine too. If your piece cannot pass the gate without one of them, stop and say which and why.

**Safety.** You write only in your worktree and in your scratch folder,
`/private/tmp/claude-501/s/818849672816/scratchpad/rm99/agents/builder-empty/`, every scratch file by its absolute
path. No request to any outside service; nothing personal anywhere. No database, no deploy, no migration applied.

**Reply.** Ten lines, as your role says: what was built; the commit hash in the worktree and the branch; the gate's
result word for word (pass, or the first failure); what this brief asked for that was not done, and why; every file
changed; the SQL function's guards; anything in the code that contradicts this brief, which is the finding I most
want. Then your tool-call count.

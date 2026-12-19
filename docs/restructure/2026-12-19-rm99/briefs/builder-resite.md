# Builder brief, lane C: an event that re-points a stored source to its record (RM99 (c), `R32`)

**Goal.** An event script that finds every stored source row (`episode_chapters_read_from`) whose `site` is no longer
the register record its address resolves to today, shows each as stored and as it would be, and on its expects
re-points them through the one writer of that table.

**Why.** The Read-from register (`scripts/ingest/lib/read-from/`, `docs/read-from.md`) gives every site one record,
and records are split and merged as sites are read again. On 2026-12-17 Yahoo Chiebukuro's host moved from the record
`japanese-search-and-review` to a new one, `japanese-reviews-robots-closes-nothing`. Two stored rows still name the
old record (silver-spoon episodes 11 and 22; source rows 10641 and 10677), and the census lists them:
`detail.chiebukuro.yahoo.co.jp: 2 row(s) — site 'japanese-search-and-review', url resolves to
'japanese-reviews-robots-closes-nothing' 2`. The back-fill's own header says "giving filled rows another kind (a
register record added later) is another event, not this one", and no such event exists. This is that event, for the
`site` column.

**Ruled out.** No second writer of the table and no direct update of it: the write goes through the writer in
`scripts/ingest/lib/episode-chapters-write.ts` (the replace function for a position's sources and the plan and apply
functions around it). No change to a row's `kind`, `tells`, `url`, `archived`, `lineage`, `chapter` or `written_by`.
No change to that lib file: if the writer as built cannot replace a position's sources with the same sources, one
`site` changed, without touching the position's chapter rows, stop and say what it would take. No row is planned whose
address resolves to no record, or whose new record would not accept the row's own `kind` and `tells` under the
writer's checks: those are listed apart, each with its reason, and left.

**Read first.** `CLAUDE.md` (the hard invariants, the Profile). `docs/rules.md` ▸ `R32`, `P2`, `P8`, `P15` to `P19`,
`P40`. `scripts/ingest/backfill-read-from.ts`, whole: it is the model for the flags, the dry run's print, the apply's
expects, the plan's hash, the one `ingest_runs` row and the read-back. `scripts/ingest/lib/episode-chapters-write.ts`
from "RM96" down. `scripts/ingest/lib/read-from/index.ts` and `scripts/ingest/lib/census-checks.ts` ▸
`readFromOutsideRegister` and the function that names its reason: your script uses the SAME function to decide that a
row names the wrong record and which record its address resolves to, never a second reading of an address (`P2`).
`scripts/ingest/rosters.ts` ▸ the entry for `backfill-read-from.ts`. `docs/runbook.md` §7.

**Your files, and no others.** `scripts/ingest/resite-read-from.ts` (new); a pure planner and its test under
`scripts/ingest/lib/read-from/` (new files, `resite.ts` and `resite.test.ts`); `scripts/ingest/rosters.ts` (one event
entry, beside the back-fill's, its trigger "read_from_outside_register lists a row whose address resolves to another
record; after its dry run is read"); `scripts/ingest/lib/ledger/r.ts` (the record `R32` only: its enforcement gains
the planner and the script); `docs/runbook.md` §7 (one line on the event); `docs/architecture.md`, a row for the new
script if its table of scripts has one for the back-fill.

**What it does.**
- `--dry-run`: reads every stored source row and, by the census's own function, each one whose `site` is not the
  record its address resolves to. Prints, a line a planned row, the stored value first:
  `<series>, episode <n> (source row <id>): site '<stored>' -> '<record>' · <url>`; then the counts by stored and new
  record; every row listed apart with its reason; the plan's hash; and the exact apply line. Writes nothing.
- `--apply --expect-rows N --expect-plan H`: writes exactly that plan through the writer, under one `ingest_runs` row,
  and reads back at the end that each planned row holds the new record, that every other source of each touched
  position is as it was, and that the positions' chapter rows are as they were. Refused with both flags, with
  neither, without both expects, or when the plan it computes is not N rows hashing H.
- With no row to re-point it says so and exits 0.

**The tests of the thing, as well as the thing.** The planner is pure and takes its rows and its register from the
case: a row whose address resolves to another record is planned, every other column unchanged; a row that names the
right record is not; an address no record holds is listed apart; an archived copy of a page is resolved as the census
resolves it; the plan's hash is the same for the same rows in another order and differs when one row differs; the
witness, the two silver-spoon rows above with the two records as they stand in the register today. Then prove each
case can fail: break the line it guards in a copy, see it fail, and say in your reply that you did.

**You cannot run it against the data.** The worktree has no database key. I run the dry run on `main` after the merge
and read it before any apply.

**Budget.** 100 tool calls.

**Your worktree.** It begins at the tip of `origin/main` whose subject is "docs: RM99's plan, briefs and contexts";
read `git log -1` before your first edit, and stop and say so if it is another commit. A fresh worktree has no
`node_modules`: run `npm ci` first (without it the build names every module by another path). It has no `.env.ingest`
and needs none: you never reach the database, and the unit tests build their client on placeholder values.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, every step, through the machine's gate slots, its output in a
file of your own, the commit on its exit status and never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/builder-resite/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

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

**Safety.** You write only in your worktree and in your scratch folder. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/builder-resite/`: every scratch file goes there, by its absolute path. No
request to any outside service; nothing personal anywhere. No database, no deploy, no migration applied.

**Reply.** Ten lines, as your role says: what was built; the commit hash in the worktree and the branch; the gate's
result word for word (pass, or the first failure); what this brief asked for that was not done, and why; every file
changed; anything in the code that contradicts this brief, which is the finding I most want. Then your tool-call
count.

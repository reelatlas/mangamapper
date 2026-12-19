# Builder brief: research volume tables through one writer, Soul Eater Not's first (RM99, call 6)

**Goal.** A typed ruling map of researched volume tables, a pure planner and an apply that write a manga's
`volume_boundaries` rows of source `research` from it, held to what is stored, and an event script with a dry run; its
first entry is Soul Eater Not!'s five volumes.

**Why.** My yes of 2026-12-19 to call 6 (`docs/FINDINGS.md` ▸ Eleventh pass, the last rows): volumes come only from
Wikipedia's chapter lists (`scripts/ingest/volumes-backfill.ts`), so a manga with no list has no volume table, and its
positions lose their volume: Soul Eater Not!'s episode 12 lost its stored "vol 5" in the apply of §12.194. The table holds
182 rows of source `research` today, written by batch scripts' own inserts (`scripts/ingest/research/batch15/seed-boundaries.ts`,
`research/batch23/apply-w1.ts`, `research/batch24/apply-w1.ts` and `apply-w2.ts`); there is no one writer for that tier,
and the curated map behind each is in the scripts, not in `lib/rulings/` (`P10`).

**Ruled out.** No change to the Wikipedia path's rows (`source` `wikipedia`) and no change to how `volumes-backfill.ts`
treats research rows, unless reading it shows it would delete or overwrite a research row: then stop and say so with the
line. No migration. No move of the 182 standing rows into the map: list them by manga in your reply (count, from the
scripts that wrote them) as the next step, nothing more. No volume table but Soul Eater Not!'s.

**Read first.** `CLAUDE.md` (the router, the invariants, the Profile). `docs/rules.md` ▸ `V1` to `V11` (V5, V6, V7 above
all: where boundaries come from, the numbering space, a second writer that writes absent-only), `P2`, `P8`, `P10`, `N35`.
`supabase/migrations/20260823100000_volume_boundaries.sql`. `scripts/ingest/volumes-backfill.ts`, whole. The four
scripts above (the precedent). `scripts/ingest/lib/anchors.ts` ▸ `boundsFor`, `boundariesBesideHeld`. `scripts/ingest/lib/rulings/types.ts`
and `chapter-spaces.ts` (a map's shape and its `'manga:<anilistId>'` key). `scripts/ingest/lib/anchor-research-write.ts`
(the plan, the hash, the compare-and-set apply, the flags: the shape your writer follows). `scripts/ingest/heal-anchor-volumes.ts`
(what derives a position's volume from the table afterward).

**Your files.** `scripts/ingest/lib/rulings/volume-tables.ts` (new map) and its test; `scripts/ingest/lib/rulings/index.ts`
(export it, as every map is); `scripts/ingest/lib/volume-research-write.ts` and its test (new: plan, hash, apply, flags,
lines); `scripts/ingest/research/rm99/apply-volume-tables.ts` (new event script, `--dry-run` and `--apply --expect-rows N
--expect-plan H`); the V record's file under `scripts/ingest/lib/ledger/` (the enforcement of V6, or of the record that fits,
gains the writer: say which); `scripts/ingest/rosters.ts` only if event scripts are listed there.

**The writer.** Plans, per manga in the map: each ruled volume as a row (`volume`, `chapter_start`, `chapter_end`,
`source` `research`, `source_page` the entry's first cite); a manga whose stored rows are wikipedia's is refused (a
ruled table does not replace a page's table: say so as a refusal, my call), a stored research row that differs is a
replacement held to its stored values, an equal one is standing; the table is checked before it is planned (V1
monotonic starts, V9 a volume ends where the next starts, the last volume closing at the N35 total when the manga is
finished). The apply writes exactly the plan, compare-and-set, under one `ingest_runs` row, and reads it back.

**The first entry.** `manga:53661` (Soul Eater Not!), ruled by Sean 2026-12-19: vol 1 chapters 1-6, vol 2 7-15, vol 3
16-20, vol 4 21-25, vol 5 26-31 (the volumes' own numbering, N35's 31; the ten JOT extras of vols 3 and 4 carry no number
and are not chapters). Cite `docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json` (F2, Yen Press's contents for
all five volumes) and `soul-eater-not-jp.json`. Read the verdict's F2 yourself and stop if it does not say those ranges.

**The tests of the thing.** A new table planned; an equal one standing; a differing research row replaced and held; a
wikipedia manga refused; each V check refusing a broken table; the hash order-free and sensitive to one value; the apply
refusing a stale plan (a fake client); Soul Eater Not!'s entry as a case. Break each guarded line in a copy and see its
case fail; say that you did.

**Budget.** 90 tool calls.

**Your worktree.** It begins at the tip of `origin/main` (`e054d1df`, "docs: the kit's worktree lesson merged"); read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed: you never reach the database.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm99/agents/builder-volumes/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate is run once more after a pause before a failure is taken as yours; report both runs. A red gate is fixed in your own piece; never skip or weaken a test.

**Commits.** Conventional prefix, subject under 72 characters; the RM id and rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs (`docs/rules.md`, `docs/rulings.md`, `docs/labels.md`, `docs/read-from.md`): do not run `npm run ledger:docs` or commit a change to them. `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, `docs/PLAN.md`, the skills, the agents and the built bundles are mine.

**Safety.** Write only in your worktree and in your scratch folder, `/private/tmp/claude-501/s/818849672816/scratchpad/rm99/agents/builder-volumes/`. No request to any outside service (a page that refuses is reported as refused, the page before it and the one that refused, never tried another way); nothing personal anywhere.

**Reply.** Ten lines: what was built; the commit and branch; the gate's result word for word; what was not done and why; every file changed; anything in the code that contradicts this brief. Then your tool-call count.
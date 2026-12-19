# Builder brief: stale ruling records marked overtaken in place (the deep consolidate of 2026-12-19, P23, P24)

**Goal.** Every ruling record listed in `docs/restructure/2026-12-19-rm81/deep/stale-continues.json` is marked in place
as overtaken, with the stored value that overtook it and the rule it moved under; and every `retiresWhen` condition the
repo itself shows as met is marked the same way. No record is deleted and no stored value changes.

**Why.** The deep consolidate (`/consolidate deep` step 9, `P23`: a ruling's reason re-read against its rule as amended)
read the 95 continue records (`C1`, `C2`) not yet marked overtaken against the rows of `chapter_anchors` on 2026-12-19:
44 match, 27 differ from what the row holds now, 10 name a row that no longer exists. `C2` was amended 2026-12-13 and
2026-12-16 (a continue is where a reader opens the book; END + 1 is never stored; the healer derives every continue),
and the curated continues were converted on 2026-12-14 (`scripts/ingest/convert-curated-continues.ts`); later batches
repaired positions. A record that still states a value the data moved past reads as live in `docs/rulings.md`. Batch
10's file shows the shape of a mark in place (`ANNOTATIONS_OVERTAKEN`, `POSITIONS_OVERTAKEN` in
`scripts/ingest/lib/rulings/applied/batch-10.ts`; `retiresWhen: 'OVERTAKEN <day> (...) — <what>'`).

**Ruled out.** No change to a ruling's `value`, `reason`, `ruleId`, `ruledOn` or `cite`; no entry removed; no record in
any map outside `scripts/ingest/lib/rulings/` (the curated maps of `lib/rulings/curated-continues.ts` are live rulings:
if one of the 37 is a live curated continue, it is NOT marked; list it). No database read: the stored values are in the
list. A condition that needs the data to judge (an AFL page appearing, a season airing, a count) is listed back, never
guessed.

**Read first.** `CLAUDE.md`. `docs/rules.md` ▸ `C1`, `C2`, `C5`, `C6`, `C7`, `P23`, `P24`. `scripts/ingest/lib/rulings/types.ts`
(`retiresWhen`), `index.ts` (which files hold the entries), `applied/batch-10.ts` (the overtaken maps).
`scripts/restructure/gen-rulings.ts` (how `retiresWhen` prints). The list file, whole.

**The marks.** For each listed record, find its entry by series, rule (`C1`/`C2`) and episode (an entry built from a
tuple is marked through a keyed map beside its builder, as batch 10 does; a literal entry gets its `retiresWhen`
field). The words: `OVERTAKEN by C2 as amended 2026-12-13 (the deep consolidate of 2026-12-19): stored <value> [<kind>]
<source> on END <n>` for a differing one; `OVERTAKEN (the deep consolidate of 2026-12-19): the position no longer
stands` for one with no row. Then the 51 rulings whose `retiresWhen` is not marked overtaken or retired (print them with
a short script over `ALL_RULINGS`): mark only those the repo itself shows as met (a cited repair in the changelog, a
re-ruling that names it, a map entry that now holds what it waits for), each with the file and line that shows it;
list every other one with what would show it.

**Your files.** The `scripts/ingest/lib/rulings/applied/*.ts` files that hold the marked entries, and any
`lib/rulings/*.ts` map whose literal entry is marked. Nothing else.

**The tests of the thing.** `npm run ledger:check` and the rulings tests pass; a short check of your own (kept in your
scratch folder, reported) that each of the 37 now prints its OVERTAKEN line through `ALL_RULINGS` and that the count of
entries per file is unchanged.

**Budget.** 70 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No
`.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line in `CLAUDE.md`, through the machine's gate slots, its output in your own file,
the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-overtaken/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate is run once more after a pause before a
failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; P23, P24 and the rule ids in the body; the body ends with
`Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs (do not run `npm run ledger:docs`), `docs/changelog.md`, `docs/STATE.md`,
`docs/FINDINGS.md`, `docs/PLAN.md`, the skills, the agents, the bundles.

**Safety.** Write only in your worktree and in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-overtaken/`.
No request to any outside service (a page that refuses is reported as refused, the page before it and the one that
refused, never tried another way); nothing personal anywhere.

**Reply.** Ten lines: marked (count, by file); listed and not marked, each with its reason (a live curated continue, a
condition that needs the data); the commit and branch; the gate's result word for word; anything in the files that
contradicts the list. Then your tool-call count.

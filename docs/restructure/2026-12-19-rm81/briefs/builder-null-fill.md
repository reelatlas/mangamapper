# Builder brief: the anchor writer fills a START or a sentence stored as NULL (RM81 wave 1)

**Goal.** A `ResearchChange` in `scripts/ingest/lib/anchor-research-write.ts` may name `old: null`, meaning the field is stored NULL; the plan holds it to a stored NULL exactly as it holds a value (a stored value refuses it, both named), every gate the writer runs on a changed position runs on it, and the apply writes it compare-and-set on `IS NULL`, which the apply already does for a NULL it read.

**Why.** The writer's header says, under "Left as it is": a stored NULL START or END cannot be filled as a change, since NULL matches no `old`. RM81 wave 1's curation (`scripts/ingest/research/rm81/CURATION.md`, my yes of 2026-12-20) fills a START and a sentence on positions that hold only an END: Hunter x Hunter eps 80, 87, 90, 94, 95, 97, 98, 99, 110, 116, 120, 136, Jujutsu Kaisen eps 47 and 59. The package builder found every one refused for this reason alone. A FIRST POSITION is for an episode that holds no row, not this case.

**Ruled out.** No other change to the plan's gates or the apply's shape. `old: ""` stays refused as now (the empty string is never NULL). An END cannot be NULL on a stored row (the column is the position), so `old: null` on END is refused by name. No database read or write.

**Read first.** `CLAUDE.md`; `docs/rules.md` ▸ `A10`, `A14`, `A41`, `A47`, `P8`; `scripts/ingest/lib/anchor-research-write.ts` whole (its header, `planResearchedChanges`, `applyResearchedPlan`) and its test; the apply-batch skill's trap on the one writer (`.claude/skills/apply-batch/SKILL.md` ▸ "A researched sentence, START or END is written by the lib's one writer").

**The tests of the thing.** Cases: a NULL START filled (A10 runs on it); a NULL sentence filled; `old: null` against a stored value refused, both named; a stored NULL against a string `old` refused as now; `old: null` on END refused; the apply's compare-and-set on IS NULL (the fake client in the test refuses when the stored value is no longer NULL); the header's "Left as it is" sentence brought up to date. Every existing case passes.

Your own folder is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-null-fill/`: your gate output goes there.

**Your files.** `scripts/ingest/lib/anchor-research-write.ts` and its test. Nothing else.

**Budget.** 50 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-null-fill/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate run once more after a pause before a failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; the rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs, `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, the skills, the bundles, the rulings maps, the research scripts.

**Report.** What changed, each case's result, the gate, your commit's sha.

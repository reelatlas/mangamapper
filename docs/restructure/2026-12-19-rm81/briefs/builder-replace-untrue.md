# Builder brief: a correction replaces the stored words new evidence invalidates (my ruling of 2026-12-20)

**Goal.** The two writers of a correction to stored words, `scripts/ingest/lib/annotation-research-write.ts#planAnnotationCorrections` and `scripts/ingest/lib/anchor-research-write.ts#planNoteAppends`, put the correction's words IN PLACE of its `untrue` words (found exactly once in the stored note; else refused, naming the count), and keep every other word of the note as stored; the plan prints the stored note and the planned one; a ledger record states the rule.

**Why.** My words, 2026-12-20: "if the stored words are wrong or no longer relevant, then we also dont need them right? the rule is keep the history if we know its correct or verfiable, or if we cant invalidate necsesarily, but if we have new evidence that invalidates it do we want to keep the hsitory? i guess we may reference wher it was came from so we know what is agood bad source but anyway if we have more accurate info i want to use that". Today both writers append after ' | ' and never write over the note, to keep earlier rulings' words (batch 24's whole-note upsert, cut to 600 characters, would have dropped them). That guard stands: only the words a correction names as untrue change. Where the replaced words came from is kept in the ruling's record (the batch's close writes it), never in the note.

**Ruled out.** No whole-note rewrite: a correction with no `untrue`, or one whose `untrue` is not in the note exactly once, is refused. No change to the chapters field's handling (an annotation's chapters are set as the correction names them, as now), to the restsOn guard, the compare-and-set apply, or the refusals that stand today. No database read or write.

**Read first.** `CLAUDE.md`; both writers' headers and their tests (and `scripts/ingest/lib/research-writes-blind-2.test.ts`, which calls `appendClause`); `.claude/skills/apply-batch/SKILL.md` ▸ the trap "A researched sentence, START or END is written by the lib's one writer" (its "APPENDED after ' | ', never written over the note") and "A ruling's stored words are read from the rows"; `scripts/ingest/lib/ledger/` (`types.ts` for a record's shape; the R family's file for the next free id); `docs/rules.md` ▸ `P2`, `R25`.

**The tests of the thing.** Cases for each writer: the untrue words replaced and the rest of the note kept, word for word; untrue found twice refused; untrue absent refused as now (or standing when the note already carries the new words in its place); a note holding several rulings' clauses keeps the others; the plan's stored and planned note both printed. Every existing case passes or is changed to the new rule with the reason in its title. The ledger record: `statement` the rule in one sentence, `why` my words, ruled by Sean on 2026-12-20, `enforcement` both writers' functions; `npm run ledger:check` passes.

Your own folder is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-replace-untrue/`: your gate output goes there.

**Your files.** The two writers and their tests, `research-writes-blind-2.test.ts` where it must change, the new ledger record's family file, and the apply-batch skill's trap sentence. Nothing else.

**Budget.** 70 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit && npm run lint && npm test && npm run build && npm run ledger:check && npm run palette:check && npm run fields:check && npm run e2e && node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-replace-untrue/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate run once more after a pause before a failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; the rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs, `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, the bundles, the rulings maps, the research scripts.

**Report.** What changed, the record's id, each case's result, the gate, your commit's sha.

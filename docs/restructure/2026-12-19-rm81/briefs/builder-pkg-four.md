# Builder brief: RM81 wave 1's package scripts for demon-slayer-kimetsu-no-yaiba, the-promised-neverland, tokyo-ghoul and one-punch-man (the curation of 2026-12-20)

**Goal.** For each of demon-slayer-kimetsu-no-yaiba, the-promised-neverland, tokyo-ghoul and one-punch-man: `scripts/ingest/research/rm81/rulings-<series>.ts` (the curated maps) and `scripts/ingest/research/rm81/apply-<series>.ts` (the package: every writer's planner called on today's stored rows, every plan printed stored value first, one hash over all the plans, `--dry-run` and `--apply --expect-plan H`), carrying exactly what `scripts/ingest/research/rm81/CURATION.md` rules for that series, and the live map edits it names for that series, so that the session's dry run is the proposal I read.

**Why.** Wave 1 re-read 107 of my rulings made through November 2026 (RM81, `docs/PLAN.md`); verifiers attacked every verdict (`scripts/ingest/research/rm81/verify/`); I ruled on the recap's six calls on 2026-12-20 (`docs/FINDINGS.md` ▸ Eleventh pass). `CURATION.md` is the ruling over the verdicts and the reports: where it and a verdict disagree, it wins.

**Ruled out.** No apply, no database read or write (you have no `.env.ingest`; the session runs every dry run). Nothing a verdict proposes that `CURATION.md` does not land (a "held" row stays out, listed in the script's head comment). No write that does not go through a lib writer. No `lib/` change but the live map entries `CURATION.md` names for your series. No record in `lib/rulings/applied/` (that is the batch's close).

**Read first.** `CLAUDE.md`; `scripts/ingest/research/rm81/CURATION.md` whole; `scripts/ingest/research/rm81/PROTOCOL.md`; your series' verdict files in `scripts/ingest/research/rm81/out/` and reports in `scripts/ingest/research/rm81/verify/`; the template pair `scripts/ingest/research/rm99/rulings-my-dress-up-darling.ts` and `apply-my-dress-up-darling.ts` (and `apply-soul-eater-not.ts`, which also releases a continue and corrects an annotation); the writers it calls (`lib/anchor-research-write.ts`, `lib/annotation-research-write.ts`, `lib/continues.ts`, `lib/episode-chapters-write.ts`) and their tests; the apply-batch skill's traps (`.claude/skills/apply-batch/SKILL.md`); `docs/rules.md` for each rule the curation cites.

**What each script holds.** Every change held to the stored value its verdict read (the writers' own compare-and-set); a researched list's sources from the verdict's sources for that episode, each with its kind, `shows` and site (R32; `lib/read-from#siteOf`); an A41 back-jump with its annotation in the same plan; the head comment naming every held row and why. Where a writer refuses something the curation asks, keep the refusal visible in the dry run (do not work around it) and list it in your report.

**The tests of the thing.** `npx tsc -b --noEmit` and the writers' tests pass; a short pure check of your own, kept in your folder, that each curated map's entries are the values `CURATION.md` and the verdicts give (one line a entry, read from the files, never typed again by hand).

Your own folder is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-pkg-four/`: your gate output and the check go there, nowhere else.

**Budget.** 120 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit \&\& npm run lint \&\& npm test \&\& npm run build \&\& npm run ledger:check \&\& npm run palette:check \&\& npm run fields:check \&\& npm run e2e \&\& node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-pkg-four/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate run once more after a pause before a failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; the rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs (do not run `npm run ledger:docs`), `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, the skills, the bundles, `lib/rulings/applied/`, any series not named in your goal.

**Report.** Each script's dry-run command, every held row, every place a writer will refuse what the curation asks, your commit's sha.

# Builder brief: a census class for a ruling that names a row no series holds (RM81 wave 1; my yes, 2026-12-20)

**Goal.** One census class lists every entry of a ruling map keyed on a row's identity (a component's AniList id, a related work's id, an episode number) that matches no row of its series today, for every such map, through one pure function in the lib; and its first reading names the entries it finds.

**Why.** `scripts/ingest/lib/rulings/reviewed-specials.ts` held `attack-on-titan:165790` from 2026-08-23 to 2026-12-19: the AniList id is "365 Days to the Wedding", no component carries it, and nothing listed it, because the audit asks only whether each component is in the map (`scripts/ingest/audit-ui-truth.ts` near line 274), never whether each map entry is a component. The related-works map already has the reverse check (`scripts/ingest/audit-discovery.ts` near lines 126-128, class `related_work_ruling_orphan` in `scripts/ingest/lib/census-kinds.ts`). P9: written once for every map of the kind. The verifier's report: `scripts/ingest/research/rm81/verify/attack-on-titan-b.md` ▸ "The suggested check".

**Ruled out.** No entry removed from any map (the session retires them with a reason); no database write. Maps keyed by series alone are not this class's.

**Read first.** `CLAUDE.md` (P2, P5, P9); `docs/rules.md` ▸ `P24`; the `add-rule` skill (`.claude/skills/add-rule/SKILL.md`): follow its steps for a census class (the census-kinds entry, the audit, the ledger record's audit class or enforcement); `scripts/ingest/lib/rulings/index.ts` and each map file, to find every map keyed on a row's identity; the two audit sites above.

**The tests of the thing.** The pure function's cases (an entry that matches, one that matches no row, a map with none) in a test under `scripts/ingest/lib/`; the census class registered and wired into the audit that reads the rows; `npm run ledger:check` passes. You cannot read the database: write, in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-orphans/maps.md`, each map the class covers with its key and the rows it is matched against, so the session's first census reads it.

**Your files.** The new lib function and its test, the audit that runs it, `scripts/ingest/lib/census-kinds.ts`, and the ledger record the add-rule skill names. Nothing else.

Your own folder is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-orphans/`: your gate output and any file the brief asks for go there, nowhere else.

**Budget.** 70 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit \&\& npm run lint \&\& npm test \&\& npm run build \&\& npm run ledger:check \&\& npm run palette:check \&\& npm run fields:check \&\& npm run e2e \&\& node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-orphans/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate run once more after a pause before a failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; the rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs (do not run `npm run ledger:docs`), `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, the skills, the bundles, any ruling map's entries.

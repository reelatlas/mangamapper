# Builder brief: walkChain keeps the sequels of a chain entered partway (RM81 wave 1, the Tokyo Ghoul verifier)

**Goal.** `scripts/ingest/lib/chain.ts#walkChain` returns the whole chain whether it is entered at its first work or partway through it, with a test for each, and the overrides that stood in for the fault are listed.

**Why.** The verifier of RM81 wave 1 ran `walkChain(20850, 24, owned)` read-only (Tokyo Ghoul: `source_map` starts the page at √A, AniList 20850): it returned 20605 alone, 12 episodes, and from 20605 it returns 20605 → 20850. Its reading: `walkChain` leaves the start id in `seen` after walking back, and `walkForward` skips any sequel already in `seen`. A chain entered partway loses the works after the start. The report: `scripts/ingest/research/rm81/verify/tokyo-ghoul.md` ▸ "ask 3 flag". The overrides in `scripts/ingest/lib/rulings/override-chains.ts` ruled 2026-08-23 on a "relation-graph gap" may stand in for this fault.

**Ruled out.** No change to any ruling map; no database read or write; no change to what a chain entered at its first work returns (a test holds it). If the fault is not as the verifier read it, say so with the case that shows it and stop.

**Read first.** `CLAUDE.md`; `docs/rules.md` ▸ the I family records that cite `chain.ts`; `scripts/ingest/lib/chain.ts` whole and its test; `scripts/ingest/stitch.ts` (how a chain is used); `scripts/ingest/lib/rulings/override-chains.ts`.

**The tests of the thing.** A case built on an in-memory relation graph shaped as Tokyo Ghoul's (20605 → 20850, entered at 20850, expected 20605 → 20850 in order) and one entered at the first work; every existing case passes. Then a list, written to `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-walkchain/overrides.md`, of every `override-chains.ts` entry whose reason names a relation-graph gap, with whether the fixed `walkChain` would build the same chain from that series' relations — read only from the fixtures or relations the repo holds; where it cannot tell without the database, say so for that entry.

**Your files.** `scripts/ingest/lib/chain.ts` and its test. Nothing else; the bundles are rebuilt by the session.

Your own folder is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-walkchain/`: your gate output and any file the brief asks for go there, nowhere else.

**Budget.** 50 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit \&\& npm run lint \&\& npm test \&\& npm run build \&\& npm run ledger:check \&\& npm run palette:check \&\& npm run fields:check \&\& npm run e2e \&\& node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-walkchain/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate run once more after a pause before a failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; the rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs, `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, the skills, the bundles, any ruling map.

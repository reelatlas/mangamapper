# Builder brief: a researched volume row held beside Wikipedia's (V6; my call 5 of RM81 wave 1, 2026-12-20)

**Goal.** A ruled volume table in `scripts/ingest/lib/rulings/volume-tables.ts` may name only some volumes of a manga (a patch), beside the manga's Wikipedia rows or with no table around it; the one writer (`scripts/ingest/lib/volume-research-write.ts`) plans a patch's volumes, and the Wikipedia writer (`scripts/ingest/volumes-backfill.ts` and whatever lib it calls) leaves the volumes a patch holds alone, so neither writer deletes the other's rows.

**Why.** 187 research rows of `volume_boundaries` stand on 17 manga. Six manga hold them as patches over a Wikipedia table (AniList 30014: 2 research rows beside 33 Wikipedia; 30042: 26 beside 16; 30092: 2 beside 13; 30658: 1 beside 29; 31045: 21 beside 7; 31512: 2 beside 31), and two hold a partial table alone (30012: volumes 28-32; 30053: volumes 6-13). The writer today refuses a manga that holds a Wikipedia row and asks for whole volumes from 1, so these rows have no writer and no ruling (RM99 item 3, `0f0acd38`). My call: they stand as held patches, the pattern the AFG continuations already use (`scripts/ingest/lib/anchors.ts#boundariesBesideHeld`, V7: a row given its own source name is given room beside the rows it shares a key with).

**Ruled out.** No database write (you cannot read it either). No entry added to the map: the session adds the eight from the stored rows. A whole table (from volume 1) keeps every check it has today. A patch's volume never overlaps a Wikipedia row of the same volume in the plan: the writer refuses the pair, naming it.

**Read first.** `CLAUDE.md`; `docs/rules.md` ▸ `V1`, `V5`, `V6`, `V7`, `V9`, `N35`; `scripts/ingest/lib/volume-research-write.ts` and its test; `scripts/ingest/lib/rulings/volume-tables.ts`; `scripts/ingest/lib/anchors.ts#boundariesBesideHeld`; `scripts/ingest/volumes-backfill.ts`; `scripts/ingest/research/rm99/apply-volume-tables.ts`.

**The checks a patch keeps.** Its volumes rise with their starts (V1) and each ends where the next named one begins or the next stored row of the manga begins (V9), read against the manga's other stored rows; the N35 total is checked only when a patch names the manga's last volume. Say in the map's head comment how a patch is told from a whole table (a field on the entry, named in the comment).

**The tests of the thing.** Cases in the writer's test: a patch beside Wikipedia rows planned; a patch overlapping a Wikipedia volume refused; a partial table alone planned; a whole table's existing cases unchanged; and a case that the Wikipedia writer's plan for a manga keeps a held patch's volume (through the lib function it calls, pure).

**Your files.** `scripts/ingest/lib/volume-research-write.ts` and its test, the head comment and type of `scripts/ingest/lib/rulings/volume-tables.ts`, the lib function the Wikipedia writer calls and its test, `scripts/ingest/volumes-backfill.ts` where it must call it, and the `V6` record's enforcement in `scripts/ingest/lib/ledger/v.ts`. Nothing else.

Your own folder is `/private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-held-volumes/`: your gate output and any file the brief asks for go there, nowhere else.

**Budget.** 80 tool calls.

**Your worktree.** It begins at the tip of `origin/main`; read `git log -1` first and say it. Run `npm ci` first. No `.env.ingest` is present or needed.

**The gate.** The Profile's `gate:` line, through the machine's gate slots, its output in your own file, the commit on its exit status, never behind a `;` or a pipe:

`git add -A && (python3 -I ~/Projects/claude-kit/tooling/gate-slot.py -- sh -c "npx tsc -b --noEmit \&\& npm run lint \&\& npm test \&\& npm run build \&\& npm run ledger:check \&\& npm run palette:check \&\& npm run fields:check \&\& npm run e2e \&\& node scripts/kit-shape.mjs") > /private/tmp/claude-501/s/818849672816/scratchpad/rm81/agents/builder-held-volumes/gate.txt 2>&1 && git commit -m "<subject>" -m "<body>"`

A 5000 ms test timeout is read beside `uptime` as load first, and the gate run once more after a pause before a failure is taken as yours; report both runs.

**Commits.** Conventional prefix, subject under 72 characters; the rule ids in the body; the body ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Never push. Never touch `main`.

**Not yours.** The generated docs (do not run `npm run ledger:docs`), `docs/changelog.md`, `docs/STATE.md`, `docs/FINDINGS.md`, the skills, the bundles, the map's entries.

# Learnings

The dated log of gotchas, workarounds and practices found while working,
newest at the bottom, each in the same commit as its surprise. This file is
the history; a lesson is followed where its `Promoted:` line says the
practice stands. The form is the kit's, the same in every project
(`claude-kit/practices/docs-and-hygiene.md`, D17a; the `lessons` skill;
`claude-kit/tooling/project-shape.py` checks it):

- an entry is a `###` heading that starts with its day, then the lessons
  as bullets
- it ends with `**Promoted:**` and, per lesson, the file and section where
  the practice now stands (a doc of this repo, a skill, the kit), or
  `nothing: <why it is history only>`; that home is edited in the same
  commit
- a lesson true of any project also goes to the kit's log the same
  sitting (`claude-kit/practices/README.md`); when it cannot, its
  Promoted line ends `kit: pending`, and the session-start hook counts
  those until the `lessons` skill has carried them
- every ten entries a blind audit checks the homes, and the line
  `Audited: <date>, through "<the last entry's title>"` moves to the end

## Where a lesson goes

| the lesson is about | its home |
|---|---|
| a universal rule over the data | a ledger record in `scripts/ingest/lib/ledger/` by `/add-rule` (`.claude/skills/add-rule/SKILL.md`), its gate in `scripts/ingest/lib/`, its audit class in `scripts/ingest/audit-ui-truth.ts`; `docs/rules.md` regenerated, never edited |
| a ruling for one series | its typed map in `scripts/ingest/lib/rulings/` with the reason inline; `docs/rulings.md` regenerated |
| a franchise or identity instance | `docs/franchise-rulings.md` (the principles are I-family rules) |
| how the system is built | `docs/architecture.md` |
| running it: freshness, cadence, rosters, a new source | `docs/runbook.md` |
| how a session works (a process fix) | the skill in `.claude/skills/<name>/SKILL.md` and its numbered entry in `docs/changelog.md`; a P-rule in the ledger where an agent must cite it |
| a source trap (a source that lies) | `.claude/agents/research-agent.md` |
| a pipeline trap | `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit" |
| a choice between options, with its reasons | the ledger record's ruled by and on, and its `docs/changelog.md` entry (no `docs/decisions/` here) |
| a look, a token, a component | the rule in its part of `DESIGN_SYSTEM/` (the index `DESIGN_SYSTEM.md` says which; each part held to 24,000 bytes), how it was reached as a dated entry in `DESIGN_LOG.md`; a value only in `src/index.css`; the list of parts is `docs/DESIGN-INVENTORY.md`, written by the kit's `inventory.py` |
| a way into an account (Supabase, Vercel, a source's API), what getting in took | `docs/architecture.md` ▸ "Access" |
| where the work stands, what awaits me | `docs/STATE.md` |
| this machine: a path, a permission, what breaks | the kit's `docs/MACHINES.md` |
| true of any project | the kit: `practices/README.md` ▸ "How a lesson gets in" |
| a lesson as it happened, and where it went | `docs/LEARNINGS.md`, a dated entry ending in its Promoted line |

## Entries

Newest at the bottom.

### 2026-12-05: The log starts; my earlier lessons stand in the ledger and the skills

- Before today no lesson was logged here: each was routed at once to one of the five kinds (`CLAUDE.md`, the router's "five kinds" paragraph; `docs/rules.md`, its first table).
- A rule stands as a ledger record in `scripts/ingest/lib/ledger/*.ts`, read in `docs/rules.md` (generated: family strip, alias index, scoreboard), with its gate in `scripts/ingest/lib/` and its audit class in `scripts/ingest/audit-ui-truth.ts`.
- A ruling for one series stands in `scripts/ingest/lib/rulings/`, read in `docs/rulings.md`; a franchise instance in `docs/franchise-rulings.md`.
- A source trap stands in `.claude/agents/research-agent.md`; a pipeline trap in `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit".
- A process fix stands in its skill under `.claude/skills/` and its numbered entry in `docs/changelog.md` (through §12.160); how the system is built in `docs/architecture.md`; how it is run in `docs/runbook.md`; planned changes to how I work in `docs/system-evolution.md`.
- From now on a lesson is a dated entry here, in the same commit as its home (a ledger record by `/add-rule`, a map entry, a skill or agent line), and ends in a Promoted line naming that home; one true of any project also goes to the kit (`practices/README.md` ▸ "How a lesson gets in").

**Promoted:** nothing: this entry points at the homes above and holds no lesson of its own Kit rules, by the origins sweep of 2026-12-07: kit:D16, kit:D51.

### 2026-12-05: What research and verification cost, carried from Claude Code's memory

Measured on 2026-09-05, 2026-09-06 and 2026-09-07; until today these figures stood only in one tool's private memory, and `docs/changelog.md` §12.134 pointed there.

- Extras wave 4a (2026-09-05, eight per-work verdicts):
  - research (Opus): 175k to 265k tokens per work, 37 to 76 tool uses, about 1.7M for eight
  - verification (Fable, ten claims per prompt): 213k to 292k per work, about 2.0M for eight
  - about 450k per work end to end; the verifier tier costs as much as the research tier
  - the seed and discovery build is script-driven in the session, with no agent fleet; it is not the cost
- My ruling after that diagnosis (2026-09-05): keep the structure, Opus research and Fable verification, no model change. The session reports usage per wave and does not re-offer the model levers.
- Extras wave 6 (2026-09-06): research about 170k to 320k per work, verification about 170k to 345k per report, about 4.2M for the wave.
- A grid ask (2026-09-06, step 2's rows pass): 130k to 240k each on Opus; no verifier tier was needed, since a grid row is a release fact the census and the count check verify.
- Batch 24 wave 1 (2026-09-07, the typing wave, the `R23` scope lever on):
  - research (lane T): 289k, 362k, 396k, 392k, about 1.44M for four works
  - verification: three scoped reports at 218k, 231k, 203k and the one full report at 248k, about 0.90M
  - the wave came to about 2.34M against an estimate of 1.0M to 1.6M
  - the finding: the scope lever saved almost nothing; a verifier's floor is about 200k whatever its scope, so the lever is the number of verifiers
- Batch 24 wave 2 (2026-09-07): a lane-A2 volume-space work is about 380k of research, and its verifier about 380k regardless of scope.
- A consolidate deep after a week of gate changes took one evening of script work and no research tokens (2026-09-06): run it before the next wave, not after three.

**Promoted:** the cost figures, the lever and my ruling on the models: `.claude/skills/research-batch/SKILL.md` ▸ "Traps this protocol has actually hit" (the verifier-floor bullet); the timing of a deep: `.claude/skills/consolidate/SKILL.md`, the "Deep trigger" bullets under the pass's opening checks Kit rules, by the origins sweep of 2026-12-07: kit:B38; kit:D11, kit:D15.

### 2026-12-05: The lab artifacts of August and September, carried from Claude Code's memory

- A listing is retried before an artifact is called gone, and no replacement is published without the retry (2026-09-05): the list call returned "no published artifacts" and a read returned 404, both transient; that was read as dead URLs, a duplicate Theme Lab was published, and the duplicate then returned 404 itself. A replacement orphans the URL every doc points at. The live Theme Lab is named in `docs/PLAN.md` RM35.
- The Clipboard API is blocked inside an artifact's iframe (2026-08-19, the Catalog Rolodex Lab): a lab's `copy_settings()` needs a select-all fallback box.
- Lab source files kept under `/private/tmp` were cleaned overnight (2026-08-21): a lab that needs editing is recovered from its artifact URL.
- History only, the August labs no doc names (ids as the memory held them, the last two shortened there):
  - Expand controls lab (X6 shipped): `f27ef2f7-697c-4910-9866-e197df1cbcbc`
  - Legend placement lab (G4 shipped): `b1874702-bde2-4353-b77a-8193348a4409`
  - Inline Position lab (P1 and Q1 shipped): `2c233a22-7bcc-4283-b60b-36f755a20577`
  - MapLookup synthesis (historical): `b428c7a6`
  - design system reference (stale): `6a683f9c`
  - the other labs are named with their rulings in `DESIGN_SYSTEM.md` and `docs/components/`

**Promoted:** the live Theme Lab and where the theming work sits: `docs/PLAN.md` ▸ "Parked" (RM35); the lab ids: nothing: history only; the three artifact lessons (retry a listing, the blocked clipboard, lab sources kept where a cleanup cannot reach): nothing in this repo, they are true of any project and stand in the kit's `practices/pitfalls.md` ▸ claude-artifacts Kit rules, by the origins sweep of 2026-12-07: kit:T27.

### 2026-12-08: A secret check that passes when the secret is missing is no check (the cron gate, `P41`)

- All five refresh functions carried `if (secret && header !== secret) return 401`: with `CRON_SECRET` unset the condition is false and the whole refresh runs for any caller. Found by the kit's backend survey on 2026-10-28, fixed today (RM9, §12.161).
- The fix is one lib function (`lib/cron-auth.ts#checkCronSecret`): unset, empty or blank refuses every call and names the cause (503); a wrong header is 401. No function reads the secret itself.
- The proof is per function, on the real file: the test imports each runner under a stubbed `Deno` with its work mocked, and a runner with no case fails the roster case. Each was run with the old check put back: its three unset and empty cases went red, the other 28 stayed green, five times.

**Promoted:** the rule: ledger `P41` (`scripts/ingest/lib/ledger/p.ts`, read in `docs/rules.md`), its gate `scripts/ingest/lib/cron-auth.ts`, its test `scripts/ingest/lib/cron-auth.test.ts`, `docs/architecture.md` §5 "Cron mechanics"; true of any project (a check on a value that may be unset fails closed, and its test is run with the old check put back): proposed for kit:B28, which names this risk and has no fix yet, beside kit:T15 and kit:T18. in the kit: kit:B28 (carried 2026-12-08, kit:R30)

### 2026-12-08: A check that fails closed is deployed only after reading that production holds what it now requires

- The gate above, deployed to a project whose functions have no `CRON_SECRET`, turns every cron call into a 503, and a refused call writes no `ingest_runs` row: the refreshes would stop with nothing in the run table to say so.
- So the deploy is not the session's to make blind: what is read first (the function's secrets list, the caller's Vault secret) and what is read back after (one cron call's status in `net._http_response`) is written beside the deploy command.
- Until I deploy, built and deployed differ on purpose, and the changelog says so. (They did not differ: the push had deployed the gate eleven minutes before this was written. The entry "A push to the deploying branch deployed what the docs called a step by hand", below.)

**Promoted:** `.claude/skills/consolidate/SKILL.md` ▸ "2. Lib → edges" (the command, the read before, the read back); `docs/changelog.md` §12.161; true of any project (before a deploy that tightens a requirement, read that the far end meets it, and say what a refusal looks like there): proposed as a new principle in kit `practices/testing-gates-and-shipping.md` ▸ "Deploys", beside T66. in the kit: kit:T107 (carried 2026-12-08, kit:R30)

### 2026-12-08: Tailwind reads every text file in the project, not what the app imports

- Deleting a component nothing imported (`CommandDialog`, `ui/dialog.tsx`, `ui/tooltip.tsx`) took the built CSS from 71,964 to 68,606 bytes, 3,358 net (about 3,410 out, and 52 in for the variable in the next line): their class strings had shipped all along.
- Writing `docs/DESIGN-INVENTORY.md`, which names `--font-serif`, made the build emit that variable where it had not before: a doc changed the stylesheet.
- So a before-and-after compare of built CSS holds the docs still, or accounts for each difference by name; and dead component files cost bytes until they are deleted.

**Promoted:** nothing in this repo beyond the compare's record (`docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ "What stands behind it"); it is a fact about Tailwind 4, true of any project: proposed as a new pitfall in kit `practices/pitfalls.md` ▸ tailwind. in the kit: kit:K150 (carried 2026-12-08, kit:R30)

### 2026-12-08: With the linter's unused-variable rule off, the compiler's is the gate

- `eslint.config.js` turns `@typescript-eslint/no-unused-vars` off, so 14 unused imports and locals in six files passed a gate that prints 456 warnings.
- `noUnusedLocals: true` in `tsconfig.app.json` holds them now, in `src/` only: `tsc -b` fails on one there. `tsconfig.scripts.json` and `tsconfig.node.json` leave it off (a blind checker counted 30 unused imports and locals in 16 files under `scripts/ingest` the same day), and unused exports and parameters are held by nothing (RM41).

**Promoted:** `tsconfig.app.json` (`noUnusedLocals`), `docs/PLAN.md` RM41 for what is left; true of any TypeScript project: proposed as a refinement of kit:T55 (strict includes unused locals where the linter does not hold them). in the kit: kit:T55 (carried 2026-12-08, kit:R30)

### 2026-12-08: A dynamic import in a Vitest test keeps a literal folder

- ``await import(`../../../${SRC}/${name}.ts`)`` failed with "Unknown variable dynamic import": Vite resolves a dynamic import with one variable in the file name only, after a literal path.
- ``await import(`../../../supabase/functions/_src/${name}.ts`)`` works.

**Promoted:** the comment at the import in `scripts/ingest/lib/cron-auth.test.ts` (the rule; the error's words are in this entry); a fact about Vite, in app code as in a test, true of any project: proposed as a new pitfall in kit `practices/pitfalls.md` ▸ vite. in the kit: kit:K151 (carried 2026-12-08, kit:R30)

### 2026-12-08: A doc cut to its number: the log is written by the script, and the proof reads the old doc from git

- `DESIGN_SYSTEM.md` went from 56,801 to 23,581 bytes. The new doc was built from a template that pulls each kept line from the old file by number, so a kept line cannot be retyped; the log was generated as every old line the new doc does not hold, in order under its old headings; the proof takes the old doc from its commit and finds each of its 231 lines.
- The state file's queue moved to the roadmap the same way (two cells, 20 lines), with its own proof.
- A proof kept as a script beside the record can be run again from any checkout, and each was run once with a character removed to see it fail.
- What the count cannot prove is that a rule's short form says what its paragraph said: the log's head says the doc is the rule and the log's detail still stands.

**Promoted:** the proofs: `docs/restructure/2026-12-08-r30-design-doc-proof.py`, `docs/restructure/2026-12-08-r30-state-queue-proof.py`, `DESIGN_LOG.md` (its head); the method (the template and the script that wrote the log were one night's scratch files and are not kept) stands only in this entry until the kit takes it; true of any project: proposed as a refinement of kit:F108's "How" and the `tidy` skill's `checklist.md` line on a design doc's history (generate the log from the lines not kept; prove from the commit). in the kit: kit:F108 (carried 2026-12-08, kit:R30)

### 2026-12-08: A commit of part of the tree is gated on the whole tree

- The dead-code commit (`c370c827`) was staged by path, leaving three pages for the footer commit after it, and the gate ran green on the working tree. One of those pages (`AnimeDetail.tsx`) held an unused import the commit meant to remove, and the commit turned `noUnusedLocals` on: checked out alone, `c370c827` fails `tsc -b`. The next commit (`930a7255`) holds the removal, both were pushed together, and the head passes.
- `gate && git commit` proves the tree the gate read, not the commit: when a commit leaves files out, either nothing it holds leans on them, or the commit is not split.

**Promoted:** `docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ "What stands behind it" (the one commit that does not pass alone); true of any project: proposed as a refinement of kit:T52. in the kit: kit:T52 (carried 2026-12-08, kit:R30)

Audited: 2026-12-08 at 52f71aaa, through "2026-12-08: A commit of part of the tree is gated on the whole tree" (ten entries, the first audit: every home and every claim of the 2026-12-08 entries read by a blind checker, 40 rows, 33 held, 7 in part and filled in 52f71aaa, 0 failed; seven lessons still `kit: pending`; all seven carried since, kit:R30; the mark moved here 2026-12-08 from the foot of the log, where three later entries stood above it, kit:D50)

### 2026-12-08: A push to the deploying branch deployed what the docs called a step by hand

- The cron gate (`P41`) was committed with its rebuilt bundles and pushed to `main` at 12:26:41 UTC. All five refresh functions show an updated time of 12:26:59 UTC, each deployed file is byte for byte the repo's bundle, and no session ran `supabase functions deploy`. `CLAUDE.md`, the skills, the changelog and that night's record all said the functions deploy by hand, and the task said nothing was to be deployed.
- So the hold on the deploy did not hold: the session kept to "no deploy command" and the push was the deploy. Whether `CRON_SECRET` was set was read only afterward (it was, and the hourly cron calls read 200). Had it not been, every refresh would have stopped at 12:40 UTC with no run row.
- What deploys on a push is not confirmed (most likely Supabase's GitHub integration; no workflow in the repo does it). (Read that evening: it is not that integration, which is not connected; most likely Lovable, still authorized on the repo and the Supabase organization. Inferred, not observed.) The reads are the kit session's, in `docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ "The push deployed the gate".
- What I do now: a commit that changes what a deploying branch ships is the deploy, so a hold is a branch that does not deploy, and what the new code requires of production is read before the push. "By hand" in a doc is a claim about the far end: it is read there (the functions' updated time against the last push that changed them) before a task leans on it.

**Promoted:** `docs/architecture.md` §5 "How a bundle reaches production"; `.claude/skills/consolidate/SKILL.md` ▸ "2. Lib → edges" (a pushed bundle is treated as deployed; the read before the push and after it); `.claude/skills/add-rule/SKILL.md` §3; `docs/runbook.md` §7 step 5; `docs/changelog.md` §12.161 and §12.162 (an added line each); true of any project (where a push deploys, the commit is the deploy, and a doc's "manual step" is checked against the far end before a hold rests on it): proposed as a new principle in kit `practices/testing-gates-and-shipping.md` ▸ "Deploys", beside T66 and T107. in the kit: kit:T107 (carried 2026-12-08, kit:R30)

### 2026-12-08: A token nothing reads can still be holding a default off

- Call 3 of the R30 record removed 27 named values no rule read. Two of them were `--shadow-2xs: none` and `--shadow-xs: none`. No rule read those either, and they were not dead: the design doc's shadow rule says "`2xs`/`xs` are literally `none`", and that is their job. With them gone, a part that wears `shadow-xs` (shadcn's default on several primitives) draws Tailwind's default shadow.
- It was found only because the next call edited the same line of the design doc. Both went back in `1c1a23e6`, before anything was pushed; no part wears either, so no pixel moved in between.
- "No rule reads it" shows a token is unread today, not that taking it out changes nothing. A token that overrides a framework's default is read against what its name resolves to once it is gone, and the design doc is searched for the token's name before it is listed as dead.

**Promoted:** `DESIGN_SYSTEM/foundations.md` ▸ "Shadows are nearly banned" (it already says what the two are for); `src/index.css`, the comment at `--shadow-2xs` (that nothing reads them and why they stay, added at the audit of 2026-12-10); `docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ My calls 3 and 13; true of any project (before an unread token is removed, read what its name falls back to, and search the design doc for it): proposed for kit `practices/frontend-and-design-system.md`, beside F16, and the `tidy` skill's line on unused tokens. in the kit: kit:F125, and the `tidy` skill's checklist ▸ "Tokens and values" (carried 2026-12-08, kit:R31)

### 2026-12-08: A test timeout on a loaded machine is read as load before it is read as a flaky test

- One gate run of the answers pass failed: `scripts/ingest/lib/cron-auth.test.ts`, the first case that imports a runner, took 6.4 s against Vitest's 5 s default. `uptime` read a load average of 242: the R30 sessions were each running their gate on this machine. The suite took 45 s; an hour earlier it took 5 s, four runs in a row.
- The first failure was read, not rerun blind: the suite's duration in each of the day's gate logs, beside the load. The next run passed at load 170 (suite 22 s) with nothing changed, and the record says so.
- The thin margin is real: that first import carries a runner's whole graph. Its fix (a warm-up import with its own allowance) is in a test file inside the lib hash, so it rebuilds the bundles and a pushed bundle is a deploy: it waits for the next lib change.

**Promoted:** `docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ My calls 15; `docs/PLAN.md` RM41; true of any project (several sessions gating at once on one machine turn timeouts into failures; the suite's duration against its usual, with the load, is the reading that tells load from a flaky test): proposed for kit `practices/testing-gates-and-shipping.md`, beside T30, and the `orchestrate` skill where it starts a session a repo on one machine. in the kit: kit:T30, and the `orchestrate` skill §5 (carried 2026-12-08, kit:R31)

### 2026-12-10: Tailwind builds CSS from the names a doc writes down

- The R31 rename was proven on a build, then its docs were written, and the next build differed: Tailwind 4 scans every file the repo does not ignore, the design doc and the run's record too. A utility's name in backticks in a doc became a utility rule in the built CSS (two, while the design doc spelled out the region spacing's gap class and the label style's class), and a theme variable named in a doc became a declaration on the root (`--text-body--font`, `--text-heading-3--font`, once the record named them).
- No element wore either, so nothing on screen moved, but the build the proof read was not the build the gate committed. The record's own sentence about the two classes generated them again until it stopped spelling them.
- What I do now: a rename's proof is read against the build the gate makes with every doc of the commit in the tree, and that build's CSS is compared with the proven one before the push (`docs/restructure/2026-12-10-r31-level-with-kit.md` ▸ "What stands behind it"). Tailwind's own mechanism for this is `@source not` on the docs; adding it changes the built CSS, so it is an offer, not part of this pass.

**Promoted:** `docs/restructure/2026-12-10-r31-level-with-kit.md` ▸ "What stands behind it"; `src/index.css`, its head (`source(none)` and the two `@source` lines, with the reason); true of any project on Tailwind 4 (a doc's words are build input; a proof reads the build with the docs in the tree, or the docs are kept out with `@source not`): proposed for kit `practices/pitfalls.md` ▸ tailwind, beside K137, and F126's way of proving a rename. in the kit: kit:K150, refined (carried 2026-12-10, claude-kit 83cb994)

### 2026-12-10: The kit's proof reads a single-page app only once it holds still

- `tooling/proof.mjs` serves files from git and reads two frames after load. This app is built, routed in the browser and fed from Supabase after load, so the proof read nothing useful until the harness gave it: the built app as files, one page a route (the route set by `history.replaceState` before the app starts), and a load held until the network had been quiet 1.5 s.
- The control read (`--null`) then failed in 7 of 28 readings and most forced states, all of it the harness: the light theme (a class here, not `data-theme`) and every forced hover and focus were read mid-fade, the scramble used `Math.random`, the jump rail's lit letter came from a scroll engine, and the 404 page logs a console error by design. Held on both sides alike (transitions off, a seeded random, the rail set apart, that one log line dropped), the control read 0 and the rename read 0.
- One Piece's detail page closed headless Chrome's connection twice before any reading; a shorter series stood in.
- What I do now: the control read comes first and each of its differences is given a cause before the rename is run, never an allowance.

**Promoted:** `docs/restructure/2026-12-10-r31-level-with-kit.md` ▸ "The harness, and what it holds still", and its scripts in `docs/restructure/2026-12-10-r31/`; true of any project with a built, routed or data-fed page: proposed for kit `tooling/proof.mjs` and F126 as a question for the kit's session (whether the tool should hold transitions in its forced states, take a theme by class, and wait for the network), not a fix from here. in the kit: kit:F126, refined; the tool holding such an app still by itself is on the kit's roadmap under R32 (carried 2026-12-10, claude-kit 83cb994)

### 2026-12-10: A list keeps your place through a sort too, and one open row at a time cannot

- The interface prototype's plain table jolted on every open, fold and sort: it redrew the whole list on each change, scrolled the focused row into view each time, and let its columns size to their rows. The kit already forbids all three (F79, F89, F118); the build had not read them.
- Rebuilt by those rules, a check measured each case: through an open, a fold and a sort the focused row moved 0 to 0.5 px, and a sort moved no column. A sort is not in F79's words: the place kept there is the focused row's distance from the top of its scroller, held across the rebuild.
- One case no scroll can hold: with one open row at a time, clicking a row below an open one folds the first and pulls the clicked row up 291 px; near the top of the list there is no scroll to give back. Each row opening and folding on its own keeps the row under the pointer (619.5 to 619.5 px).
- What I do now: a list holds the focused item's place through a sort and a filter as through an open; a list that opens rows in place lets each open on its own; and the check measures the clicked row's place, not the focused one only.

**Promoted:** `docs/interfaces.md` §3 and §4 (your place is kept; plain's rows open on their own), and its check in `docs/interfaces-prototype/check.mjs`; true of any project: proposed for kit:F79 (a sort and a filter keep the focused item's place; one open row at a time breaks F79 near the top of a list). in the kit: the kit's log of 2026-12-10, ruled a refinement of kit:F79; F79 is my standing rule, so the words added to it wait for my call (carried 2026-12-10, claude-kit b9f7add)

Tidied: 2026-12-08 at 5aab47d8, full (fixed 52, for Sean 10, logged 3)

Tidied: 2026-12-10 at 944184bb, since the last (fixed 4, for Sean 2, logged 1)

Audited: 2026-12-10 at 130793dc, through "2026-12-10: A list keeps your place through a sort too, and one open row at a time cannot" (six entries, read by a blind checker against every home their Promoted lines name: 17 held, 2 in part and 1 with no repo home, all three filled in the commit before this one; kit F79 holds it only once my call on its added words is made)
Tidied: 2026-12-10 at b76fa997, since the last (fixed 3, for Sean 2, logged 1)

### 2026-12-10: The default interface is bundled; only another loads when picked

- `vite.config.ts` reads the registry to make the pre-paint script, and the config is bundled, never transformed by Vite: an `import.meta.glob` at the registry's top level stopped the build (`(intermediate value).glob is not a function`). Written inside the function that loads an interface, the config never calls it and the app's build still sees it.
- The kit's proof read the after side of RM48 with the header only (59 elements against 111) in its 390 px reading (an iframe) and in its forced-states tab, while its 1280 px reading and a Playwright run drew the field whole: the field behind `React.lazy` and `Suspense` was never revealed there. The cause is likely a reveal that waits on a frame a hidden frame never gets; not proven, an open row.
- Loading the picked interface's chunk before the first render (`loadInterface` in `src/main.tsx`) made both sides read alike, and I wrote that nothing waited that had not waited before. That was wrong: a blind read measured it on a 150 ms, 4 Mbps link, and every route, the series pages too, drew about 300 ms later (home 968–985 ms before, 1259–1373 after), the chunk a second round of requests after the main one; a chunk that failed twice left the page on `render_failed`, its retry fetching nothing, the failure logged nowhere.
- The fix, by the session's ruling: the default interface is bundled with the page (an eager glob, a static import in the build), as the field was before RM48, and only another interface loads when picked, through a lazy the registry forgets when it rejects, inside a slot under the header that says `interface_unavailable` and retries. Measured again the same way: home 972–994 ms before, 973–1010 after; the series page 1285–1390 before, 1290–1304 after (`scripts/measure/first-render.config.ts`).
- The proof of a built page fed from Supabase took a fixture server: both builds made with `VITE_SUPABASE_URL` at a local server answering from `e2e/fixtures/`, so both read the same data, as the browser suite does through `page.route`.
- What I do now: what every visitor draws stays in the main bundle; a split is measured on a throttled link, before and after, before it is said to cost nothing; a lazily drawn part is proven in a foreground reading before its narrower readings are trusted.

**Promoted:** `docs/interfaces.md` §1 (the default bundled, another loaded when picked, the slot's failure state) and the comments in `src/interfaces/registry.ts`; the measure in `scripts/measure/`; the fixture in `e2e/fixtures/postgrest.ts`. in the kit: F152, refined 2026-12-11 with the proof's blind spot (a lazily drawn part is proven in a foreground reading first; claude-kit b7a70cd)

### 2026-12-11: A present-or-absent attribute reads "" through `dataset`, which is false

- The field marked a news status with `data-news` (present, value ""), and the paint read `status.dataset.news ? … : …`. An empty string is false, so the brighter treatment never ran for two rounds while the reply described it as live; it was found only when the brightness was measured (0.012 where 1 was meant).
- What I do now: a flag attribute is read with `el.dataset.x !== undefined` (or `'x' in el.dataset`, or `hasAttribute`), never by its truth; a look a round claims is measured on the built page before the reply says it.

**Promoted:** the comment at the check in `src/interfaces/field/CatalogField.tsx`; in the kit: K163 (pitfalls ▸ html; claude-kit b7a70cd).

### 2026-12-11: A row's place follows the scroll as it is; only its emphasis may lag

- RM56's rows opened a second line for the focus, and the opening read the lagged focus the emphasis uses (flat_basis_v1's LAG) while the rows moved with the real scroll: the titles moved forward with the scroll and back as the lag caught up, 250 reversals in 150 frames of a steady scroll, felt as a jitter. Read from the real scroll, 0.
- What I do now: geometry (where a row is drawn) reads the scroll as it is, and only a look (opacity, weight, color) may trail it; a motion note is measured by frame-to-frame positions and their reversals, before and after.

**Promoted:** the comment at `u` in `styleRows` (`src/interfaces/field/CatalogField.tsx`) and `docs/components/catalog-field.md` ▸ ROW_H; in the kit: F153 (frontend ▸ Motion; claude-kit b7a70cd).

### 2026-12-11: What a source refused may already be in our own staging

- AniList refused a read for the romaji (HTTP 403) and the step stopped there, as it should. RM59 then found every value it needed (the romaji, the anime's country, the source's country in its related works) in the AniList records the import already stages whole (`ingest_anilist_media.raw`): 375 rows filled with no new read. Keeping raw wide (kit B18) paid off.
- What I do now: before asking for a way into a source, the staged raw is searched for the value; the dry run is read from it.

**Promoted:** `docs/restructure/2026-12-10-rm59/README.md`; in the kit: B18, refined (backend ▸ Pipeline shape; claude-kit b7a70cd).

### 2026-12-11: A click beside the search must not take its focus

- The names switch and the A–Z rail took the search's focus on a click, so the arrow keys after it moved nothing (my note of 2026-12-10: "click english/all names then down arrow"). `onMouseDown={(e) => e.preventDefault()}` on both leaves the caret in the search; each still acts on its click.
- What I do now: a control beside a text field that should leave the typing where it is stops the press's default.

**Promoted:** the two handlers in `src/interfaces/field/index.tsx` and `CatalogField.tsx`, and the names switch's case in `e2e/interfaces.spec.ts`; in the kit: K165 (pitfalls ▸ html; claude-kit b7a70cd).

### 2026-12-11: Each native script takes its face by its language, and Chinese is two

- RM59 marked each native title with `lang` from the anime's country (`src/lib/origins.ts#langOf`), since Chinese and Japanese draw some shared characters differently; IBM Plex Sans JP and KR come from Google Fonts in slices, and Sans SC and TC, which Google Fonts does not serve, are hosted in `public/fonts/ibm-plex/` with the OFL and their hashes. None loads until its text shows (measured).
- What I do now: a script's face is chosen by `:lang()`, never by the characters alone. The blind audit found it held for Chinese only (Japanese and Korean took their faces by the stacks' order, so a hanja in a Korean title drew from Sans JP); `:lang(ja)` and `:lang(ko)` added on my yes the same day.

**Promoted:** `src/index.css` (the imports, the `@font-face` blocks, the `:lang()` rules), `public/fonts/ibm-plex/README.md`, `docs/PLAN.md` RM59; in the kit: F154 (frontend ▸ Type and legibility; claude-kit b7a70cd).

### 2026-12-11: The size named in an ask to download is read first

- I asked to download the Chinese fonts at 10–20 MB, a size I had estimated; IBM's releases held only archives of 523 MB (SC) and 367 MB (TC). I took the four woff2 files from the repository at the same release tags, 12.97 MB, each hash checked, inside what I had approved.
- What I do now: a size put to me in an ask is read from the source before it is named.

**Promoted:** `public/fonts/ibm-plex/README.md` (where each file came from); in the kit: K164 (pitfalls ▸ github; claude-kit b7a70cd).

### 2026-12-11: A stored value takes a name that says what it is, never its source

- RM59's three fields were named `title_romanized`, `origin_country` and `source_origin_country`, not AniList's `romaji` or `countryOfOrigin`, and the countries are ISO 3166-1 alpha-2 under a check constraint, on my note that every source should land in one shape (`docs/PLAN.md` RM58). One derivation (`scripts/ingest/lib/names.ts`) is shared by the writers, the healer and the audit.
- What I do now: a column for a value an outside source supplies is named for the value, in a standard's code where one exists.

**Promoted:** `docs/architecture.md` §6 (the `series` row), the migration `20261211000000_series_names_origins.sql`; in the kit: B56 (backend ▸ Schema and migrations; claude-kit b7a70cd).

Audited: 2026-12-11 at 5ce33cde, through "2026-12-11: A stored value takes a name that says what it is, never its source" (eight entries, read by a blind checker against every home their Promoted lines name: 17 of 25 held, 4 in part, 1 missing, 3 wrong, all filled in 5ce33cde and claude-kit 301c7e8; every piece since the last audit ruled from `upkeep.py --pieces`)

Tidied: 2026-12-11 at 65a1d77b, since the last (fixed 8, for Sean 2, logged 1)

Tidied: 2026-12-11 at 721debc0, since the last (fixed 0, for Sean 0, logged 0; RM56, RM59 and RM60 reached Done after the mark at 65a1d77b, whose tidy covered their work, and the one piece since, the :lang() rules, was its call 2)

### 2026-12-12: Two retry layers held the catalog's error back 35 s

- A database that was down showed `catalog_unavailable` after 35.2 s (measured, RM57 round 1): React Query retried three times around a Supabase client that retries three times itself. With React Query's retries off, 7.5 s.
- What I do now: one layer retries, the client's, and a browser test with Supabase answering 503 holds the error under 15 s.

**Promoted:** `src/App.tsx` (`retry: false`, its comment), `e2e/states.spec.ts` ("shows its failure within 15 s"); in the kit: F155 (frontend ▸ Errors and failure states; claude-kit 079ee34).

### 2026-12-12: A card opened inside the search's wait was closed by its late filter

- The search filters 200 ms after the last key; a row clicked inside that wait opened its card, then the filter changed the list, and the field's reset on any list change closed it (RM57 call 8). The reset now keeps an open series the new list still holds, by id (docs/interfaces.md §3).
- What I do now: a reset on a list change keeps what the new list still holds, and a test clicks inside the wait.

**Promoted:** the effect's comment in `src/interfaces/field/CatalogField.tsx`, the test in `e2e/interfaces.spec.ts` ("stays open as the filter lands"), which failed before the fix; docs/interfaces.md §3 (the open series kept by id through a change of the list, written at the check-in of 2026-12-12); project-only: the kit's F79 keeps a place through a change, and this is its case in one hook.

### 2026-12-12: Words and colors were settled on switches, not redraws

- Three rounds redrew twelve error states in the app and the wording still moved (my note: do not redraw everything, give me some examples to choose from); one lo-fi page of the cards, in the app's tokens, with a switch for the wording, the color, the retry and the line, settled it in a round, and the app was drawn once more for the pick.
- What I do now: a question of words or color goes to a switch page first.

**Promoted:** in the kit: sandbox-ux ▸ Medium (claude-kit 079ee34), the practice's one home; the run's record `docs/restructure/2026-12-11-rm57/` (`lofi/`), and the outcome DS37 (`DESIGN_SYSTEM/parts.md`).

### 2026-12-12: A template's empty page-kit marker read as a page never built

- The lo-fi's template held `<style data-from="page-kit"></style>`, and the gate's shape check read it as a working page never built. The template now holds a comment that `lofi/build.py` swaps for the marker before the page kit fills it.
- What I do now: a page written from a template keeps the marker out of the template.

**Promoted:** `docs/restructure/2026-12-11-rm57/lofi/build.py` and its `template.html`; in the kit: F116 refined (claude-kit 079ee34).


Tidied: 2026-12-12 at 64359d6e, since the last (fixed 4, for Sean 0, logged 0; RM57 reached Done: its stale names in four files, DS37 and DS31, the round-1 shot script retired, four lessons with their homes, three carried to the kit at 079ee34)

### 2026-12-12: Offline is its own state, and loads by itself when back

- A visitor offline saw `catalog_unavailable`, the words of a database that is down, and had to press retry once the network came back (RM57 call 2). The field now reads the browser's own word (`navigator.onLine`, `src/hooks/useOnline.ts`): offline says `fetch_series: offline`, "the catalog loads when you're back", and the catalog loads again on the window's `online` event.
- What I do now: a failed fetch asks the browser whether it is offline before it picks its words.

**Promoted:** `src/hooks/useOnline.ts`, `src/interfaces/field/index.tsx`, the offline test in `e2e/states.spec.ts`, DS37; in the kit: F156 (frontend ▸ Errors and failure states; claude-kit 668d58d).

Audited: 2026-12-12 at 1be9b45f, through "2026-12-12: Offline is its own state, and loads by itself when back" (five entries, read by a blind checker against all 17 homes their Promoted lines name: 15 held, 2 in part, filled in 1be9b45f; the seven pieces since the last audit ruled from `upkeep.py --pieces`: four lessons, three rules followed, kit F71, F73 and F145, and F154)

Tidied: 2026-12-12 at 840f5041, since the last (fixed 0, for Sean 0, logged 1; RM63 reached Done, a data pass with no code change: the five docs it wrote read, RM67 logged)

### 2026-12-13: A migration dated before the last one applied is refused by the push

- Lane B's migration carried an earlier timestamp than lane D's, which had been applied an hour before: `supabase db push --remote` answered "Found local migration files to be inserted before the last migration on remote database" and applied nothing; its dry run printed no list, which read as "nothing to apply" until the constraint was read back unchanged.
- What I do now: after a push of migrations I read the thing the migration changes (the constraint, the function), never the command's quiet; a migration dated before the last applied goes with `--include-all`, dry run first.

**Promoted:** `.claude/skills/consolidate/SKILL.md` §2 (the order of a deploy, `--include-all`); the kit's `practices/pitfalls.md` ▸ supabase (kit:K166, new, holds the rule; kit:K119 only gains that the first writes to a hosted project under CLI 3 ran).

### 2026-12-13: The lib's hash reads its test files, so a test edit after a build makes every bundle stale

- I fixed one line of a test under `scripts/ingest/lib/` after rebuilding the bundles; the system census then failed "edge bundles: lib-hash STALE" though no bundle's code had changed.
- What I do now: the bundles are rebuilt last, after every edit under `lib/`, tests included, and the system census is run before a deploy.

**Promoted:** `.claude/skills/consolidate/SKILL.md` §2 ("The bundles are rebuilt last"); the run's order is `docs/restructure/2026-12-12-rm58/wave4.md` ▸ "As it ran" (the bullet "The deploy"); project only.

### 2026-12-12: A file tracked for the first time passes the gate before it is added

- The page's template held an unfilled style marker; the shape check reads tracked pages only, so the gate passed with the file untracked and the commit `27175f73` landed red, found by the next gate.
- What I do now: `git add` comes before the gate, so the gate reads the tree the commit will hold.

**Promoted:** the kit's `practices/testing-gates-and-shipping.md` ▸ The gate (kit:T52, refined: a new file is staged before a gate that reads tracked files); the fault as it happened is `docs/restructure/2026-12-12-rm58/wave4.md` ▸ "As it ran" (the bullet "What the briefs got wrong").

### 2026-12-12: A census class read a column its select never asked for

- `anchor_note_repeated` checked `a.note` on rows from `selectAll<any>('chapter_anchors', '…')`, and that select did not name `note`: every note read as undefined, so the class could not fire on any row, and the `any` kept the type check quiet (RM58 fix 6c, found while widening the check from manual anchors with a start to every anchor). The select now names `note`, and a case reads the census's own select for it.
- What I do now: a census check moves into a typed function in `lib/`, and a case beside it reads that the census's select names every column the check reads.

**Promoted:** `scripts/ingest/lib/census-checks.ts` (`anchorNotesRepeated`) and its case "the census selects the note it checks" in `scripts/ingest/lib/census-checks.test.ts`; the kit's `practices/testing-gates-and-shipping.md` ▸ Proof reads the thing itself (kit:T18, refined).

### 2026-12-12: A row given its own source name must also be given room beside the rows it shares a key with

- The AFG continua's volume boundary named no source, so the column's default stored it as `wikipedia` and `volumes-backfill` deleted it with the Wikipedia rows (RM58 fix 2). Naming it `afg-continua` alone would have broken the backfill worse: the table's key is (manga, volume), so the first Wikipedia list that reached that volume would fail its insert after the delete had run, leaving the manga with no Wikipedia boundaries at all.
- What I do now: when a writer's rows get their own source, I read every other writer that deletes and reinserts the same key, and make it skip the rows it does not own (`boundariesBesideHeld`), a disagreement flagged.

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit" (the step: read every other writer on the key); the mechanism is `scripts/ingest/lib/anchors.ts#boundariesBesideHeld` in `scripts/ingest/volumes-backfill.ts`, and V7 (amended 2026-12-12) holds the outcome.

### 2026-12-12: A flag deduped by key and kind is hidden by any other flag of that kind

- `fileFlagOnce` files nothing while any open flag of the same series key and kind exists. Once `syncAnchors` stopped dismissing every open afg flag (RM58 call 8), an open continua `count_mismatch` on a slug that is also the series id would have hidden a new misalignment flag, and the volumes-staleness flag on `manga:<id>` would have hidden a boundary disagreement (the blind check of lane B, round 2).
- What I do now: a flag a writer must not lose carries a `condition` in its detail and is filed through `fileFlagByCondition`, which dedupes on the condition as well.

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit" ("A flag a writer must not lose is filed by its condition"); the mechanism is `scripts/ingest/lib/anchors.ts#fileFlagByCondition`, used under A48 and V7.

### 2026-12-13: What RM58's briefs got wrong, carried to the kit in one check-in

- Three runs of RM58 (waves 1 to 3, wave 4a, question 12) each closed with a list of what its briefs got wrong, kept in the run's own doc: `docs/restructure/2026-12-12-rm58/README.md` (wave 1), `wave4.md`, `ANSWERS12.md`, and the cross-check step in `q12.md` ▸ "As it ran". Five were new to the kit: a reading wave reads a frozen copy while anything merges; a sample a figure rests on is listed in its rows file; the builders' lane table is read against the files each piece touches; a run's kept scripts sit outside lint; a claim on a gatherer's own ground is put back to that gatherer before a checker is spent.
- Three the kit already held and the briefs did not act on: a list of words tried on a sample first (16 census classes and 1,533 citations came back with no word), a worktree's missing ignored files, a command handed to every worker run once by the session first.
- Left here as history: the reader's User-Agent with no version or contact (ended by `scripts/ingest/lib/request.ts` and `tools/fetch.mjs`, RM58 call 10), and the privacy hook met by a search across the ingest lib (a command each for four workers).
- What I do now: a brief is written with the kit's `skills/orchestrate/briefs.md` open and read against it before it is sent.

**Promoted:** the kit's `skills/orchestrate/briefs.md` ▸ What briefs got wrong (three new bullets, three origins added), `skills/orchestrate/SKILL.md` ▸ 2. Roles (the claim put back to its gatherer) and ▸ 4. Handoffs (kept scripts outside lint); claude-kit 1a92852.

Audited: 2026-12-13 at e108a601, through "2026-12-13: What RM58's briefs got wrong, carried to the kit in one check-in" (seven entries, read by a blind checker against the 21 homes their Promoted lines name: 14 held, 7 in part, each filled or its line corrected in the commit that wrote this mark: two named headings that were bullets, the step behind two fixes written into the apply's traps, the bundle order into the consolidate skill. The 32 pieces since the last audit ruled from `upkeep.py --pieces`, by wave 4a's lanes: lessons, the entries above (lane B's flag and boundary fixes, the census's select, the migration's date, the lib's hash, the untracked file); rules followed, lane B's held-and-flagged anchors and the roster's dry run (kit:T46, a writer shows what it would change), the census that only reads (`P5`), the continue kind's healer (`C6`), the latest chapter in its ruled space (`N23`, `N26`); nothing, where the piece is a ruling of mine recorded in `ANSWERS.md`: the request function with my contact (call 10), V1 without sign-in or library, the functions' retries and run names)

### 2026-12-13: A page that proposes a structure was too hard to read; the list of what exists came first

- The classification pass's first page showed a proposal: five new facts, a decision table, ten calls, on switches over 295 ruled groups. I found it too hard to understand, and asked for every label and identifier we use to classify data, each with a very short description. The second page, the 119 labels stored today in 29 lists with what each says, its count, other names, what is missing and what could go, was built in forty minutes from columns already pulled.
- What I do now: before a page proposes new words or a new shape, a page of the words that exist, grouped, in the words as stored, each with a few words on what it says and its count; the proposal follows on my reaction to that list, and calls wait until the words are agreed.

**Promoted:** `docs/restructure/2026-12-12-rm58/classify.md` ▸ "The labels page"; the kit's `global/CLAUDE.md` ▸ How Sean works (kit:S70, new, on my yes of 2026-12-13).


### 2026-12-14: A brief that reads a robots file did not say that Anthropic's agents named in it is a stop

- The reader survey's brief told eight workers to read each site's `robots.txt` first and stop where it disallows every agent. 21 of 65 sites allow every agent and then name `ClaudeBot`, `anthropic-ai` and `Claude-Web` with `Disallow: /`, the wall I had ruled on for TV Tokyo the same day. The workers read those sites under curl's own name; one called such a site its best find. The session saw it only when a script read the saved robots files into one table.
- What I do now: a brief that has an agent read the web says that a robots file naming an Anthropic agent is a refusal, recorded and never read past, and the session's table of sites reads the saved robots files for those names before any site is called usable.

**Promoted:** `docs/restructure/2026-12-14-rm73-sources/READERS.md` ▸ "What the briefs got wrong" and its call 6; the table's check is `docs/restructure/2026-12-14-rm73-sources/readers/build_table.py`; the kit's `skills/orchestrate/briefs.md` ("a robots file naming an Anthropic agent ... is a refusal", kit `d45428b`).

**Correction:** 2026-12-16, the tidy's audit: my call 12 in the same file, ruled the same day, sharpens this. A site is off for an agent when its robots file names a token that covers a person's own agent (`anthropic-ai`, `Claude-Web`, `Claude-User`) or bars such agents at large; where it names `ClaudeBot` alone, the site's own channel for programs (an API, a dump) is used and its pages are not crawled. The kit's bullet still says it without that case: carried to the kit's review. Still so after its review of 2026-12-16 (`dd457db`); the mark is on the entry's last line.

**Correction:** 2026-12-31, my ruling (kit S73, §12.207): a robots file is weighed and never stops the work alone. One that names `Claude-User` is put to me, with the other sources read meanwhile.

**Promoted:** as above. The narrowing by my call 12 stays this project's: the kit keeps its stricter bullet (`skills/orchestrate/briefs.md`), and the difference is a row of `CLAUDE.md` ▸ "Where this project differs from the kit" (my yes of 2026-12-16, `docs/FINDINGS.md` call 38).

### 2026-12-14: An event script chose a stored word by its own test and wrote one no label names

- `convert-curated-continues.ts` (2026-09-07) picked the stored continue word with a line of its own. The forward rule of 2026-12-13 made "the next chapter, with a skip to note" a stored point whose word is `walk`; the healer was written to `kindFor`, this script was not, and on 2026-12-14 it stored `default` on seven of 47 rows. Its dry run printed `[default]` and I did not read it as a stored word. `label_outside_list`, a census class added with the labels registry the day before, went 0 → 1 and named the column and the word.
- What I do now: a word a dry run prints for a stored column is read against `docs/labels.md` before the apply, and an event script takes that word from the lib function the healer uses.

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit" ("A word a dry run prints for a stored column is read against the labels registry before the apply"); the fix and the repair are in `scripts/ingest/convert-curated-continues.ts`; the record is `docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "My answers of 2026-12-14, and the 47 converted".

### 2026-12-14: A builder's brief gave no way to the env file, and named six edits by a class of rows

- Stage 2a's builder worked in a fresh worktree with no `.env`, so three test suites stopped on a missing address until it ran the gate with placeholder values (the suite answers the database from fixtures, so nothing was reached). The kit has held this lesson since 2026-11-30 and this repo's wave 4 brief missed it once before. The same brief asked for "every row whose action is `meaning`"; six of those rows had no sentence in quotes to copy, the builder left them out, and a blind check found them.
- What I do now: a builder's brief says how the gate runs without the ignored env file (the two placeholder `VITE_` values in front of the chain, the merge's gate with the real file), and names each edit with its words before and after, never a class of rows.

**Promoted:** `docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "Stage 2a, as it ran" ("What the brief got wrong"); the kit's `skills/orchestrate/briefs.md` ("names each edit with its words before and after") and `skills/orchestrate/SKILL.md` §4 (the worktree rule's origin), kit `d45428b`.

**Since then:** 2026-12-14, the same day: a third brief (RM79's builder) missed it and was told by message. The unit tests now build the database client on placeholder values from the test config (`vite.config.ts` ▸ `test.env`), read with the env folder pointed at an empty one: 3 suites failed before, 57 of 57 pass after. A builder's brief no longer carries the two values for `npm test`. The build and the browser suite still need them in a worktree, and the address must be a `.supabase.co` one (the suite answers only those and intercepts every request): with `http://localhost:54321`, the value the session first sent, 26 browser tests loaded 0 rows. The line is in `docs/restructure/2026-12-12-rm58/wave4.md` ▸ "Every builder", item 7. 2026-12-15, on my yes (call 15): the two values are tracked in `.env.production` (both public: the key's role reads `anon` and the built site already carries it), so a worktree builds and runs the browser suite with no line in a brief; proven with `.env` set aside, 34 passed and 2 skipped.

### 2026-12-14: A gate keyed by a title's slug missed the id four callers store the row under

- RM79's source status gate ran inside `lib/chain.ts#aggregate`, keyed by the title's slug, and four callers then store the row under another id (`afg-extend.ts` and `reconcile-structure.ts` the existing id, `stitch.ts` the old id or the override title's slug, `afg-expansion.ts` the slug with a year or an AniList id). A ruling on the stored id would be missed, and one on a slug would leak to a new series stored under a suffixed id. A blind read of the branch found it; the empty map hid it from every case.
- What I do now: a per-series gate is keyed by the id the row is stored under, and a caller that re-keys a row goes through one lib function that re-reads the keyed values (`rekeySeries`). The same keying flaw stands for `deriveSourceKind`, the manga pick and `ruledChapterSpace` inside `aggregate`, recorded for its own piece, since fixing it could move other stored values.

**Promoted:** `scripts/ingest/lib/chain.ts#rekeySeries` (its comment) and T32's enforcement (`scripts/ingest/lib/ledger/t.ts`).

**Correction:** 2026-12-16, the tidy's audit: T32 lists `rekeySeries` among its enforcement, and its statement does not say the general rule (a per-series gate is keyed by the id the row is stored under, and a caller that re-keys goes through one lib function). That rule stands in `chain.ts#rekeySeries`'s comment only; the three event scripts that still read the scope key by slug are in `docs/STATE.md` ▸ "found, not fixed".

### 2026-12-14: A brief said again what a note it pointed at already said, and said it wrong

- The brief for RM78's page told its builder to read the design note, then listed the readings itself: "half, part, most" as Partially adapted. The note, and my ruling behind it, put "most of the chapter" under Shortened. The builder followed the brief, and its report named the difference; 42 entries moved when it was put right. The same brief gave a count (223 series) before the checker's recount came back (211).
- What I do now: a brief points at the note's section for a rule and does not say the rule again, and it carries no figure a check has not returned yet.

**Promoted:** `docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "Landed: RM79's mechanism" ("What the briefs got wrong, this half"); the kit's `skills/orchestrate/briefs.md` ("A brief names the fact wanted, never where it is remembered to live or what it is remembered to be": the same rule, this run added to its origin).

### 2026-12-15: A refresh path that marks a series resolved without writing every field its hash covers

- Six series stored 'publishing' while the manga staged for them read FINISHED or CANCELLED. The AniList refresh sends a series with no AFL page, or with more than one ranged component, to `refreshStitchedVolatile`, which wrote the episodes, dates, status and metrics, never the source status, and then stamped the components resolved; the stitched branch of `resolveSeries` did the same. The stamp says "derived from staging as it is now", so the refresh saw no debt and never queued the series again: the stale value was hidden by the very mark meant to expose it. The same path also stamped after a failed write, which it now refuses.
- What I do now: a path that stamps resolved writes every field the hash covers that it owns, or leaves the field to a writer that does and says so; a field it keeps (the manga attached) is read again from staging through the one lookup the other writers share, and a stored value staging contradicts is a census class with a healer. The chapter and volume totals have the same gap on the same path, listed by the census and left for my decision.

**Promoted:** `G61` in `scripts/ingest/lib/ledger/g.ts` (the rule, its writers and its census class); `docs/runbook.md` ▸ "1. The freshness map" (the AniList row); `docs/architecture.md` (the writers of the source status, beside the field tiers).

**Since then:** 2026-12-15, the same day: I said yes to the same fix filling the totals, after its own dry run. The two stitched paths now write them through one patch with the status (`lib/resolve.ts#standingSourceWrite`), and the healer prints them apart, `--status-only` leaving them out (`G61` amended).

**Correction:** 2026-12-16, the tidy's audit: `G61` holds this for the source status and the two totals. The general rule (a path that stamps a series resolved writes every field the hash covers that it owns, or names the writer that does, and never stamps after a failed write) has no record yet: it is the open piece "the volatile fields on every path", through `/add-rule` (`docs/FINDINGS.md` ▸ Seventh pass, the six series no daily path recomputes).

### 2026-12-15: A fix round was merged only after its own blind read, and both second reads found a fault that would have shipped

- Two builders each came back green from a fix round answering a first blind read. A second read of only the fix round found, on the status fix, a ruled-by-research total (Project ARMS 242) that the new totals writer would have overwritten with AniList's 241, and a failed scope read taken as "no scope" on a cron path; on RM78's converter, a neighbor hidden behind its first waiting reason and a boundary chapter written against the partner's stored START. The builders' gates passed all four. Then the converter's new value check, itself asked for by that read, stopped the live dry run on 23 rows.
- What I do now: a fix round that changes what a cron or a converter writes gets its own blind read before the merge, given the diff of the round alone and the rules as a list, never the first reader's verdicts; and a dry run's checks are asked one question, "which wrong row would pass all of these", before its totals are believed.

**Promoted:** the kit's `practices/testing-gates-and-shipping.md` T78 ("A fix gets its own blind read before it is leaned on": the same rule, held here four times in one sitting; carried to the kit's log the same day, `docs/learnings/2026.md` ▸ 2026-12-15, with a second lesson for `skills/orchestrate/SKILL.md` §3: a builder past three fix rounds hands the piece on); `docs/restructure/2026-12-12-rm58/wave4b.md` ▸ "Stage 2c, as it ran" ("What the blind reads caught").

**Correction:** 2026-12-16, the tidy's audit: T78 holds the rule; this lesson's two specifics (the second read is given the round's diff alone and the rules as a list, never the first reader's verdicts; the dry run is asked "which wrong row would pass all of these") stand in the kit's log only (`docs/learnings/2026.md` ▸ 2026-12-15): carried to the kit's review. Since its review of 2026-12-16, `kit:T78` holds the first (the read is given the round's diff alone and the rules as a list).

### 2026-12-15: A label was offered that reads two ways, and the kind of a source was read as the work its numbers count in

- I recommended "Past adapted chapters" for a continue point that steps over chapters an earlier episode adapted; asked what it meant, I saw it also reads as "chapters adapted in the past", the opposite of the point. The same day a converter's brief treated "a light novel series" as "numbered by volume", then as "numbered by its manga's chapters": the three mapped novels each count in a different work (the novel, a manga adaptation, an unnamed one), and nothing stored says which.
- What I do now: a word I propose is read cold for a second meaning before it goes to me, and offered beside two or three other names with the row it would sit on; and a fact about a kind (a source is a novel) is never used to decide a fact about a series (which work its positions count in) that the catalog does not store: the series waits, and the missing fact becomes a roadmap item (`docs/PLAN.md` RM80).

**Promoted:** `scripts/ingest/lib/labels/chapter-position.ts` ("Next new chapter", the name I picked from the four); `scripts/ingest/lib/episode-chapters-convert.ts` (`WORK_NOT_STORED`: a series whose source is not counted in chapters waits whole); `docs/PLAN.md` RM80.

**Correction:** 2026-12-16, the tidy's audit: the homes above hold what was picked, not the rule. The rule (a word proposed for a label is read cold for a second meaning, and offered beside two or three other names) is general and has no home yet: carried to the kit's review, for the practice that holds copy. Still so after its review of 2026-12-16 (`dd457db`).

**Promoted:** as above, and the rule in the kit's `practices/frontend-and-design-system.md` ▸ "Trying and judging a look" (`kit:F2`, refined: a word for a label is read cold for a second meaning and offered beside two or three other names on its row; kit `6c58155`).


### 2026-12-16: A type-level check of `| null` passes on anything in the scripts' project

- RM78 step 3's builder held the stored row's type to the migration with a mapped type (`null extends T[K] ? true : false`), and tsc said every column may be null, `seq` and `written_by` too. The scripts' project compiles with `strictNullChecks: false` (`tsconfig.scripts.json`), where `null` is assignable to every type: no type there can tell `number` from `number | null`, so a compile-time check of nullability proves nothing and a `| null` in a type is for the reader only.
- What I do now: a column's kind is held by the compiler (string, number, boolean read the same with or without the flag); whether it may be empty is held to the migration by a record written beside the type and read by a test.

**Promoted:** `scripts/ingest/lib/episode-chapters.test.ts` (`STORED_ROW_SHAPE` and the note above it); nothing for the kit: the flag is this repo's setting, not a fact of TypeScript every project meets.

**Correction:** 2026-12-16, the check-in's audit: `STORED_ROW_SHAPE` left in `fbafc655`. The record is `EPISODE_CHAPTER_COLUMN_KINDS` in `scripts/ingest/lib/episode-chapters.ts`, held to the migration by the test's case over the table's columns and to the type by `KINDS_MATCH_THE_TYPE` in `episode-chapters.test.ts`.

### 2026-12-16: A guard that held a count let a stale write of equal size through

- The writer of `episode_chapters` was briefed to hold a write "to a dry run's counts". Its builder added a guard of its own, the count of rows read for the position, and a blind read showed the hole on a throwaway Postgres: a research write of two rows landing between a derivation writer's read and its call left the count at two, the guard passed, and researched rows were replaced (`P8`).
- What I do now: a replace is held to the rows it read, by their ids, compared as a set inside the same transaction; and a brief for a guard names the thing guarded against with the case that defeats a weaker guard, never "held to the counts".

**Promoted:** `supabase/migrations/20261216100000_replace_episode_chapters.sql` (the ids compared) and `supabase/tests/replace-episode-chapters.sh` (the stale plan of equal size, which fails with the guard removed); `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "What the briefs got wrong"; the kit's `skills/orchestrate/briefs.md` (a brief for a guard names the case that defeats a weaker one).

### 2026-12-16: A check with a reading of its own passed a page number as a chapter, three blind reads running

- The check that holds an agent's reading to its sentence was built to the brief's words ("every whole number inside a span the sentence writes"), with its own regex for spans. Each blind read found a way through it (a page span's numbers, a decimal no sentence writes, a page list used as the place a row was read from), each fix closed that one, and the next read found its sibling, because the check and the converter did not read a sentence the same way.
- What I do now: a check of a reading takes what a sentence names from the one reading the converter uses, with the place of each number (`P2`), and adds nothing of its own; a class of fault that comes back on a second read is taken as the design's, not the round's.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "Builder Y" (decisions 1 and 3: the one reading, with places) and `scripts/ingest/lib/episode-chapter-readings.ts`; the kit's T78 (a fix gets its own blind read), which this run held seven times, and since kit `6c58155` its second clause too (`kit:T78`: a fault whose sibling the next read finds is the design's, not the round's).

**Since then:** 2026-12-16, builder Z, decision 1: the check reads one span itself, the worded span (`24 (2nd half)-28`), where the converter has no reading, and the places of a volume. Each is named and tested in `episode-chapter-readings.ts` ("THE WORDED SPAN, the one span this file reads itself"). The rule as it stands: the check takes the converter's reading wherever the converter reads, and a reading of its own is named in the file's header and has its cases.

### 2026-12-16: Two models read the same lists apart, and their differences were the brief's open questions

- Before step 3's wave, 12 series (278 lists) were read by Sonnet and by Haiku, each blind to the other. They agreed on 204 lists. Of the 74 they did not, one was a misread; the rest were questions the brief had not answered (is five pages a stretch or a chapter; is a part of a far-off chapter a moved scene; what extent has another work's chapter), which each model had settled its own way and consistently. One rule of mine was simply wrong ("a row with pages is never whole"), and a sentence showed it.
- What I do now: a brief that hands a judgment to many agents is tried on the same sample by two models read apart, and every difference is read first as a gap in the brief; a rule a script can apply (a count of pages, a place in a list) is taken out of the brief and into the lib.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "The trial" and "Decided by the session after the trial" (decisions 5 to 11); the kit's `skills/orchestrate/briefs.md` (the rule that a brief's words are tried on a sample: this run added to its origin).

### 2026-12-16: A wave's card priced the reading and left out what an agent costs before it reads

- Step 3's card estimated the trial at 0.15 million tokens for 24 agents. It came to 1.5 million: an agent spends about 30 thousand tokens on its own instructions and tools before the first list, and a list adds well under a thousand. The wave's estimate held only once batches were sized by lists, not by series (one agent a batch of 60 lists, not one a series).
- What I do now: an estimate for a wave of readers is the count of agents times their base cost, plus the reading; the lever on the cost is how much one agent reads, and the card says the batch size.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "Builder Y" (decision 12: batches of at most 60 lists); the kit's `docs/runs/depth-log.md` ▸ "Starting budgets" (a reader of short items: the base cost, and since its review of 2026-12-16 the estimate as agents times that base plus the reading, with the batch size as the lever).


Tidied: 2026-12-15 at 61cac2b3, since the last (fixed 89, for Sean 2, logged 3; the docs half, by five read-only reviewers and one builder: the docs, skills and agents read against 218 commits, the state rewritten, P27 naming the whole gate, R30 call 15 done on its trigger; calls 22 and 23 of the eighth pass; RM83, RM84, RM85. The code half waits for RM78 step 3, which is in the same files, and is in the state row)

### 2026-12-16: The trial's replies named an open question twice, and the wave's brief went out without it

- In the trial two readers said, in their "least sure" lines, that a stored note and not the sentence was behind a row ("that relies on the note, not on the sentence alone"; "stored notes are not the sentences' words, so I did not use them"). I read the 74 lists the two models disagreed on and wrote seven decisions, and neither line reached them. In the wave 1,127 of 2,056 lists carried notes, the readers split on using them, and it was the cause of most of the rows four blind checkers called wrong.
- What I do now: a trial's replies are read as a list of open questions beside its differences: every "least sure" line and every "the brief does not say" is answered in the next brief or parked by name on the card, before the wave.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "The wave, as it ran" (the cause and the next decision); the kit's `skills/orchestrate/briefs.md` (a trial's "least sure" lines are open questions).

### 2026-12-16: A rule keyed on a stored range was written without reading the rule that writes the range

- The wave's brief said a part of a chapter outside the episode's stored START to END is a moved scene. The stored range leaves out the sliver at each edge on purpose (`A10`, `A47`), so the chapter just outside it is the episode's own boundary; the readers saw it, said so in their replies, and split (190 rows one way, 169 the other). 170 lists were read again under the corrected rule.
- What I do now: before a brief or a gate keys a judgment on a stored value, the ledger rule that writes that value is read (`python3 -I ~/Projects/claude-kit/tooling/ids.py show mm:A10`), and the brief says what the value leaves out.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/checks/READING-BRIEF-as-sent.md` (rule 3 as corrected) and `RECORD.md` ▸ "The wave, as it ran"; nothing for the kit: its D46 already says a claim work leans on is read at its source.

**Correction:** 2026-12-16, the check-in's audit: the two homes above hold the case and the corrected rule 3, not the rule for the next brief or gate. It stands now in `.claude/skills/add-rule/SKILL.md` ▸ "1. State the predicate and its witness" (a predicate keyed on a stored value).


### 2026-12-16: A note's kind looked like data a script could fold, and its words said otherwise

- The design note said the note kinds that say how much "are folded into the rows", and the plan was a script: the kind onto every chapter the note's `chapters` field names. Before writing it, the wave's own rows were counted against the notes (1,255 bare rows inside some note's chapters) and nine notes of each kind were read beside their lists. A `partial` note on "656, 657" said 657 is adapted whole; an `abridged` note on "121-164" said whole chapters were cut, not that each was shortened; a `graft` note on chapter 64 said a skipped chapter is adapted here. The kind and the field are how a note was filed, often over a stretch of episodes. The fold became a reading of the note's words, and a second reading under that rule brought the checkers' wrong rows from 3.0% to 0.2%.
- What I do now: before one stored field is folded into another by script, a sample of it is read against the words beside it, by kind, and the fold is a script only where the sample holds for every kind.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "How a stored note folds into rows" (decisions 12 to 15) and `checks/READING-BRIEF-second.md` ▸ "The notes on the episode"; the kit's `practices/backend-and-data.md` ▸ "Derived data stays honest" (`kit:B57`, new at its review of 2026-12-16, beside B53). RM78's design note said the kinds "are folded into the rows" until this check-in; it says read by their words now.

### 2026-12-16: A presumption about a source was measured on rows we already hold before it became a rule

- 603 plain lists share chapters with no word to say how. The first rule drafted was a presumption (every shared chapter partially adapted in each list). Two read-only workers changed it: one read the code and found that a derived row's START is computed from its neighbor's END (`A21`), so "outside its range" was no evidence at all; the other counted, on 90 series where the chart matches the stored rows, what the researched record says of the same episodes (414 instances). Adjacent lists that share a chapter split it 59% of the time; a stray chapter an earlier list holds is a moved scene 56% of the time; a stray no earlier list holds could not be read from eight instances, and stays for research.
- What I do now: before a rule presumes what a source's shape means, the shape is counted against the researched record of the same rows, the rule cites the share and its limits, and a shape too thin to count is left waiting, not ruled.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/plain/CALIBRATION.md` and `RECORD.md` ▸ "The 603 plain lists: measured, then ruled" (rules 27 to 34); `docs/PLAN.md` RM73 (the scorecard of a source against verified rows is this method); the kit's `practices/backend-and-data.md` ▸ "Derived data stays honest" (`kit:B58`, new at its review of 2026-12-16, beside B33 and B53).

### 2026-12-16: A test that claimed "linear" under a two-second bound could not fail on its claim

- The reading check's case 8 held "9,999 rows in under two seconds" as proof the check is linear in a list's rows. It failed once in a builder's gate at a load of 13.7 (2,231 ms). Measured as a ratio, the check costs 5.7 ms at 1,000 rows and 447 ms at 9,999, about the square: the bound had been passing a claim that was false, and failing on the machine's load.
- What I do now: a growth claim is tested as the ratio of two sizes run in the same test, with the measured figures in the test's comment; a clock bound is never the proof.

**Came back, the same day:** the ratio form still ran 9,999 rows three times and met the test runner's own five-second clock while another gate loaded the machine. A ratio is not enough: the sizes are small enough to finish under any load and the runner's clock is set far off (`6412b9b5`, 18 runs at a load of 11).

**Came back, a third time (2026-12-16, the fourth sitting):** the ratio of two wall-clock times (4,000 rows against 500, under 150) failed the gate at a load of 62, five agents reading the repo: 2.9 ms against 638.8 ms, 222 times. A run of milliseconds fits between two preemptions and a run of half a second is preempted many times, so a ratio of clock times still measures the load. The case now counts the CPU time the process itself spent (`process.cpuUsage`), takes the least of several runs at each size, and sets the sizes sixteen times apart (the square 256, a cube 4,096, the bound 600). Nine runs at loads of 63 to 109 read 52 to 84 times; with the bound at 40 it fails.

**Promoted:** `scripts/ingest/lib/episode-chapter-readings.test.ts` (case 8, `9b56f932`, then `6412b9b5`, then `6e9d943b`, its comment holding each failure and the measured figures); the kit's `practices/testing-gates-and-shipping.md` ▸ "Proof reads the thing itself" (`kit:T109`, new at its review of 2026-12-16, written with this entry's third return: the process's own processor time, the least of several runs). The lib's comment that called the check linear left with the tidy's code half (`a12a3874`).

### 2026-12-16: A newline ended the chain, and a commit went out under a merge's message

- A merge was written on one line and its gate and commit on the next. The merge was refused (the index held staged docs), the next line ran anyway, and the gate passed a tree without the merge: a commit titled as the merge of builder Z held two doc files. It was caught by `git show --stat` before any push, its message corrected, and the merge made again in one chain.
- What I do now: a merge, its gate and its commit are one line joined by `&&`, the index is clean before a merge, and a merge commit is read with `git show --stat` before the next step.

**Promoted:** nothing in this repo beyond this entry; the kit's `practices/pitfalls.md` ▸ git (`kit:K167`, new at its review of 2026-12-16; `kit:T52` holds the chain).

### 2026-12-16: The second reading cost 4.09 million tokens against an estimate of 2.5

- The card reused the first wave's figure for the same 45 readers. The brief had grown by half and each reader now read every list's notes (a median of 200 to 400 characters, on 1,127 lists). Past the estimate by more than half, which is the kit's trigger to ask whether the shape is still right: it was (two readings and an adjudicator, 0.2% of rows wrong), and the figure to carry is about 90 thousand tokens a reader of 45 lists with notes.
- What I do now: an estimate taken from an earlier run of the same shape is scaled by what a reader is newly given to read, and the card says the scale.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "The second reading, as it ran"; the kit's `docs/runs/depth-log.md` (the sitting's row, and "Starting budgets" ▸ a reader of short items: about 90k a reader of 45 lists with notes, and an earlier run's estimate scaled by what a reader is newly given; written at its review of 2026-12-16).

### 2026-12-16: A blind read that ran its own cases against the branch found six faults the diff's readers had not

- The converter's second round (builder P) came back green and went to a blind reader told to run cases of its own against the branch (Opus, 11 calls, 0.11 M tokens). It found six faults, among them an edge taken by arithmetic where rank was meant (the lists `10, 12` then `10, 12-13`) and a list converted and then rejected by the run's own proof. The read of the next round held them closed with 21 new cases and 39,000 generated series, and found two gaps in the proof itself. The same sitting, the kit's hook that reads a brief for a second route round a refused page stopped a brief over "the mirror at a researched END (`A47`)", a figure of speech in a rule about chapter ranges.
- What I do now: a blind read of code that converts or writes data is asked to run cases against the branch, never to read the diff alone; a brief the hook stops over a word in another sense is reworded, and the stop goes to the kit the same sitting.

**Promoted:** `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "The converter's second round, landed" (the rounds and what each read found); the kit's `practices/testing-gates-and-shipping.md` ▸ "Blind checks before reliance" (`kit:T78`, refined at its review of 2026-12-16) and `tooling/refused.py` (`the mirror` alone is no longer read as a route, `dd457db`). Held again the same day: the tidy's lib changes were read this way before their merge (18 rows, no fault, `0013ed68`).

### 2026-12-15: A loop of twenty runs was reported as passed and had run no test

- Builder S proved a test's fix under load with a loop of twenty runs, and its commit said so (`e9f13031`). The loop had passed two test paths to the runner as one word; the runner found no file, and the loop finished all the same. It was caught at the merge, the loop run again (20 of 20, ten under load), and the claim corrected in the merge's own message (`d426c8af`).
- What I do now: the proof of a repeated run is the count of tests each run reports, read from its output, never that the loop finished; a run that finds no test is a failure.

**Promoted:** nothing in this repo beyond this entry and `d426c8af`'s message; the kit's `practices/testing-gates-and-shipping.md` T18 says a check fails on an empty read, and since kit `6c58155` `kit:T30` and its builder role (`agents/builder.md` ▸ "The bar") say what a run of twenty counts: each run's tests, read from its output, and a run that finds no test fails.

### 2026-12-16: Three gates at once failed two heavy cases on their clocks, and the kit's two tools for it met their edges

- With five agents reading and two builders gating, this sitting's gate failed three times on load and never on a change: the growth case of the reading check (the entry above), and twice the converter's case that holds two readings of a sentence to each other (6,350 ms at a load of 74 and 6,937 ms at 145, against the runner's default five seconds; 767 ms alone). The kit's slot tool makes a gate wait its turn, and its gate-first hook refuses a commit whose gate is run through that tool, since it looks for the Profile's chain itself: a session's own gate cannot take a slot here. The kit's parts check listed `src/interfaces/field/index.tsx`, the default interface, as imported by nothing: it does not read `import.meta.glob` (`src/interfaces/registry.ts`).
- What I do now: a case whose claim is not a time gets the runner's clock set far off, in the commit that first sees it time out; my own gate waits for the builders' gates to end; and a finding a tool reports is read at its line before it is believed.

**Promoted:** `scripts/ingest/lib/episode-chapters-convert.test.ts` (the case's limit and the three readings, `9e2f1097`); `kit:T30` holds the rule for the clock, this case added to it (kit `6c58155`), beside `kit:T109`. The two faults of the kit's tools are its roadmap items `kit:R45` (`tooling/gate-slot.py` beside the gate-first hook) and `kit:R46` (`tooling/project-shape.py --parts` and `import.meta.glob`), each reproduced on 2026-12-16.

### 2026-12-16: A numbering question was researched, verified and put to me as open, and my own rulings had answered it in August

- Batch 26's Saint Seiya agent found that 22 sentences sit one chapter above their START and END, a verifier doubted its account of the editions, a second research round looked for the publisher's page (walled since), and the question came to me with a page to open by hand. `V6` and `N22` (2026-08-25) had ruled it from that same publisher's page, read then: 109 chapters, English Wikipedia's chapter 30 a phantom. The agent's context named the rulings' ids and neither it nor the session opened them.
- What I do now: a research context carries the series' standing rulings, read from `docs/rulings.md` (`scripts/ingest/research/batch26/context.py#rulings_of`), and the protocol says a question a ruling answers is answered by citing it; before a question about a series goes to me, the session reads that series' heading in `docs/rulings.md`.

**Promoted:** `scripts/ingest/research/batch26/context.py` and `PROTOCOL.md` ▸ "Tightened after wave 1" (its last bullet); the router's own line in `CLAUDE.md` ("find the governing rule by id or alias BEFORE proposing one") already said it. What is general (a brief to a researcher carries the item's standing decisions, and the session looks one up before asking): kit `skills/orchestrate/briefs.md` ("A brief to a researcher carries the standing decisions on its item") and `skills/research-fact/SKILL.md` §10 (kit `2da299e`).

### 2026-12-16: Verifiers on a second model sent about sixty points back on 26 settled verdicts, and four kinds made most of them

- Across batch 26's four waves five verifiers (Sonnet; the authors Opus) read every settled verdict that rested on no archive. The kinds that came back again and again: a chapter called `whole` on a field that only lists it; a scene placed in a chapter on an episode's summary; an absence written as a finding ("no page places chapter 56 here"); two pages of one wiki, or a wiki and our own stored note taken from it, counted as two sources. One verdict fell back to "could not settle" when its chapter-level source proved to be an unreferenced draft in a Wikipedia user's space. The rules went into the protocol after wave 1 and the same kinds still came back in waves 3 and 4, fewer.
- A verifier was refused by hosts that had answered the author (three fan wikis: a Cloudflare challenge, a 402), so it could not check the quotes a verdict rested on; such a row is one lineage and medium at most.
- What I do now: the second model reads every settled verdict of every wave, the rules or not; a verdict's `lineage` says whose data a page is and how it was read; a wiki in every language and at every address it has had is one lineage.

**Promoted:** `scripts/ingest/research/batch26/PROTOCOL.md` ▸ "Tightened after wave 1" and `WAVE1-RECOVERY.md` ▸ "Traps learned this wave"; the agent definitions (`.claude/agents/research-agent.md`, `verdict-verifier.md`) do not hold these yet and take them when the batch closes. What is general: kit `skills/research-fact/SKILL.md` §3 ("A row's quote carries only what its words say") and §4 ("Sources are counted by lineage"), `agents/checker.md` ▸ "Report, row by row" (kit `2da299e`).

### 2026-12-16: My direction at night widened where research may read, my standing rule and the kit's check said no, and six agents had read archives before the check caught a brief

- I said to get around a refusal where the session can. The session wrote an allowance for the Internet Archive's copy of a page whose live host refused into the protocol and into messages to running agents; five researchers read fan-wiki pages that way and three lists settled. Then a verifier's brief that named the route was refused by the kit's check on briefs (kit:R41, my rule S57). The check reads a brief sent through the agent tool; it does not read a message to a running agent, nor a file a brief points at, so the route had reached agents twice before it was caught.
- What the session did: took the rule's side while I slept, suspended the allowance in the protocol, messaged every running agent, and marked the eight lists that rest on an archive read as held for my word.
- What I do now: when my direction in chat seems to lift a standing rule of mine that a check enforces, the session reads them back to me as that rule, by its id, before acting on them; an archive of a site that no longer exists is a source like any other and was never in question.

**Promoted:** `scripts/ingest/research/batch26/PROTOCOL.md` ▸ "Where you may read when a page refuses" (its suspension) and `docs/FINDINGS.md` call 40. For the kit: the check on briefs does not see a message to a running agent or a file a brief names, reproduced and logged as `kit:R47` (kit `2da299e`); a rule of mine lifted in chat is read back by its id first, in `kit:H60` on my yes of 2026-12-16 (kit `b6655d0`, with the archive route itself as S57's one open route, `kit:R48`)

### 2026-12-16: The edge platform retired a worker at 200 s with its run still open, 25 times since August, and the healer's note named the wrong limit

- The gateway answers a caller 504 after 150 s without a response; once no request is open the worker is retired (`EarlyDrop`) at about half the 400 s wall clock; a refresh still fetching pages then never closed its `ingest_runs` row. AFG's pages are 10 s apart, so 20 fit and 21 did not, and a page not reached led the next day's batch. Read from the function's own logs (`supabase logs --remote=<ref> --service functions --output-format json`), not from the healer's fixed note, which said "edge wall clock".
- The fix answers the caller 202 at once and runs the work under `EdgeRuntime.waitUntil`, with one shared budget counted from the worker's boot; a real run then closed at 200.9 s and its worker was dropped 201.07 s after boot, once its work had ended.
- What I do now: a run that never closes is read in the platform's log by its boot, its answer to the caller and its shutdown reason before a cause is written anywhere; a note a healer writes says what is known, never a cause.

**Promoted:** ledger `G58` (its cause and where it is enforced), `scripts/ingest/lib/edge-budget.ts`, `scripts/ingest/lib/cron-auth.ts`, `docs/changelog.md` §12.170, `docs/PLAN.md` RM42, RM92, RM93. What is general (the platform's three limits and the background-task mechanism, as a pitfall of the tool): kit `practices/pitfalls.md` ▸ supabase, `kit:K168` (kit `2da299e`).

### 2026-12-16: Fourteen readers of local files went out at once with no fault, and a web wave of seven lost most of its fan wikis to a challenge

- RM86's inventory: 14 workers at once, each one lane, a frozen copy of the tree, 4 to 7 minutes, 635 rows; 4 blind checkers after them found none failing. One worker wrote a scratch file by a relative path and it landed in the repo's root. Batch 26: seven web agents a wave; about half the fan wikis on one platform answered the first request with a Cloudflare challenge that day, which is what left most lists unsettled, not the width; one wiki had moved to a host of its own that answered (worldtriggerwiki.com).
- What I do now: a brief says every file an agent writes goes by its absolute path; a research brief says to look for a wiki's own new home before calling it unreachable.

**Promoted:** `docs/restructure/2026-12-16-rm86/RECORD.md` ▸ "What briefs got wrong" and `BRIEF-check.md`; `scripts/ingest/research/batch26/WAVE1-RECOVERY.md`. For the kit: `skills/orchestrate/briefs.md` (the absolute path; a brief outside a frozen copy), `skills/orchestrate/SKILL.md` §3 (the widths that held), `docs/runs/depth-log.md` (rows for RM86 wave 1, batch 26 and RM42) (kit `2da299e`). Not carried, and put to me: "look for a wiki's own new home before calling it unreachable", which the kit's reader set beside my rule S57.

Audited: 2026-12-15 at 830f523e, through "2026-12-16: Three gates at once failed two heavy cases on their clocks, and the kit's two tools for it met their edges" (24 entries. The nine of 2026-12-13 to 2026-12-15 were read blind in the tidy's docs half: 29 homes, 23 held, 6 in part, each corrected then. The twelve of 2026-12-16 were read blind at this check-in: 22 homes, 7 held, 14 in part, 1 against its entry, each filled or its line corrected in 830f523e, with two sentences that still stated what an entry replaced brought level, RM78's design note and a lib comment. Three entries were written at the check-in. The 100 pieces since the last audit ruled from `upkeep.py --pieces`, by a worker and read by the session, rows in `docs/restructure/2026-12-16-tidy-code/pieces.jsonl`: 37 the fix or the build behind a lesson in the log; 14 a rule followed, by the id each message cites, `P2`, `P5`, `P8`, `P32`, `T22`, `C7`; 18 a ruling or a label of mine recorded in its run's doc; 31 a fault a blind read found, of which 29 are the kit's T78 held again with the fault in the run's record and 2 are the entries on builder P's read and on the loop that ran no test. Five lessons waited for the kit, marked on their Promoted lines; four were carried on 2026-12-16 (kit `6c58155`) and the robots narrowing waits for my ruling there)

Tidied: 2026-12-16 at c478d348, since the last (fixed 36, for Sean 4, logged 2; the code half, by three read-only reviewers and two builders on Opus over the 297 commits since 840f5041: 34 fixes in the lib, the scripts and the tests, the lib's read blind before its merge, two cases taken off the clock, the bundles deployed 08:15:59 UTC; calls 30 to 33; RM90 and RM91. With the docs half of 61cac2b3, the tidy of 2026-12-16 is whole)

### 2026-12-16: A batch's apply wrote anchors from its own script, and its note convention would have erased earlier rulings' words

- Batch 26 wave 1's apply was briefed to call "the lib's writer for a researched sentence, START or END, as batch 24 does". There was none: batch 24's scripts upsert the whole row themselves (`research/batch24/apply-w1.ts:87`, `apply-w2.ts:69`), the drift `P2` names, and replace `note` with the verdict's words cut to 600 characters. On the rows batch 26 changes that would have dropped earlier rulings' words (kamisama-kiss 10's batch-16 RULED clause) and, on 71 of Saint Seiya's 74 rows (all but episodes 64, 65 and 112, counted 2026-12-16), `N22`'s per-row marker. The marker's only readers are the two history scripts that migrated (`history/apply-rulings-20260825b.ts`, `history/apply-wave2.ts`, never run again under `P34`), so losing it would re-run nothing today; it is each row's record that the migration reached it.
- What I do now: a researched change to a sentence, START or END goes through `lib/anchor-research-write.ts` (a pure plan answered by every gate; one compare-and-set UPDATE a position); a batch's note words are appended after ' | ', never written over the stored note; and `asterisk_review` is set only by an apply that writes annotations, the column's own meaning.

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps" (the writer and the note); `docs/architecture.md` ▸ `chapter_anchors` (the writer, `lib/sentence-shift.ts`).


### 2026-12-16: Batch 26 worded a share in words the coverage walk read as a whole chapter, and two readers of one sentence disagreed 4,908 times

- The walk (`lib/coverage.ts`) decides part or whole from a closed list of words; batch 26's protocol and the reading brief of RM78 step 3 word a share as "part: …", "the rest", "up to …", "from the …", a named scene, none of which it read. Applied on my ruling, ranking-of-kings 2's "13 (part: the man's death …)" read whole and the healer moved its continue from 13 [open] to 14. The readings' rows (`episode_chapters.extent`) had it right.
- The census class `walk_touch_offrows` now sets the two readers side by side: 4,908 chapters before the repair, 4,489 after; 3,448 of what is left are bare numbers the readings sized from a neighbor, which one sentence cannot show.
- A share word inside a description names something else ("to start the Living Corpse Reincarnation", "the Dead End Symphony", "eighth tail", "emerges from"): rest, from, start, end, tail and head are read only as the entry's first word, and every word was held against the stored sentences whose rows say whole before it went in.
- A share that ends a chapter ("the rest", "remainder", "end", "tail", "finished from", a lone b) held the END open as a head share does, against `C1`'s own words (an END is open only "while a later first-time remainder is pending"); "remainder" and "from p.N" had done so before batch 26. The second round splits the words into OPENING, MIDDLE and CLOSING; a CLOSING share finishes its chapter at its episode, the next row starting on the END still holding it open. The older fault had kept four stored continues open: attack-on-titan 87 ("130 (remainder)"), d-gray-man 115 ("205 (from p3)"), edens-zero 49 ("137 (from p.3)"), fairy-tail 256 ("398 (from p.12 to the end; …)"). A fraction sizes an amount, not a place (gintama 34 and 35 both "86(1/2)"), and "Part A" / "Part B" names an episode's halves: both stay whole. A third round, after a blind read and a mutation pass (nine mutations had survived; each now has a case that kills it): a share bounded at both ends ("from the duel up to the fall", "from p.3-10") is a middle share, never a close; the second halves of pairs the walk already read ("second half", "back half", "latter part", "closing pages", "p.6-end") close; "first-time" is no share (prince-of-tennis 2: "245 (interlude, first-time)" is a whole row); and a skip the other episodes hold only as a worded part reads "partly adapted in ep N" (words ruled by Sean 2026-12-16, `lib/coverage.ts#PARTLY_ADAPTED`). Pages that add up across two episodes ("42 (p.5-18)" then "42 (p.1-4)", oshi-no-ko 12 and 13) are still read as two parts: the walk adds shares only through a closing word.

**Promoted:** ledger `C1` and `C2` (amended 2026-12-16); `lib/coverage.ts` (`OPENING_ANY`, `OPENING_LEAD`, `MIDDLE_ANY`, `SCENE_NAMED`, `CLOSING`, `MOVED`, `EPISODE_HALF`); `lib/census-checks.ts#walkTouchOffRows`; `docs/architecture.md` ▸ `episode_chapters`.

### 2026-12-16: A ruling's record named two rows where one had been narrowed since, and a deletion on a loose series moves no continue

- Batch 26's follow-up A was ruled on the batch-12 entry `docs/rulings.md` shows for ajin-demi-human, a graft "22-24 + later-manga material" on episodes 12 and 13. Read from the database, episode 12's graft had been narrowed by batch 15 to "22 (opening beat)", and the batch-12 entry was never marked: the generated record still named both rows. Writing the ruled words on both would have widened episode 12 back over episode 13's chapters. The dry run puts episode 12 to me with its two options. An earlier entry these corrections overtake is marked in place (`retiresWhen`), in a commit of its own that lands with the apply, since `docs/rulings.md` would otherwise say a value changed while the row still stands.
- Blood Blockade Battlefront is ruled loose (`A40`), and `heal-coverage-continues.ts` skips a loose series, so the healer's dry run scoped to it walks nothing. The walk read through `lib/coverage.ts` puts no filler row in it, so taking out episode 12's anchor changes no continue: episode 24's post-series 31 is the walk's either way, and the series shows no continue point today or after (`assemble.ts`: no `latestKnown` on a loose series).
- A6 deletes a junk anchor "with the honest terminal recorded on the last canon/mixed episode". Blood Blockade Battlefront's ep 12 anchor (filler, START 1, END 14) is the only position its season 1 has: episodes 1-10 are canon with no anchor on episode 10. A bare deletion under A1 would have left the season with none, so the call went back to me with that basis, and no writer in the lib can yet record a terminal where no row stands.
- A note is not a repaired value (the re-read of round 2): P8 moves a derivation-tier row to manual for a repaired value, and moving it for a note would take its START, END and sentence off its source's re-derive. A note-only append on such a row is refused; it rides only on a value repair's move in the same run.
- With an A45 entry merged, the heal removes the row on its next run. A dry-run plan that reads that row as a retirement is then out of date: the apply runs before the heal, or the dry run is made again.
- What I do now: a ruling's stored words are read from the rows themselves before a dry run proposes them, never from the generated record alone; and a note or an annotation's words are corrected through the lib's writers, appended after ' | ' and held to the words they correct (`lib/anchor-research-write.ts#planNoteAppends`, `lib/annotation-research-write.ts`).

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps" (read the rows, not the record); `docs/architecture.md` ▸ `chapter_anchors` and `episode_annotations` (the two writers).

### 2026-12-16: A converted continue stayed curated, so the corrected walk found it wrong and no writer could hand it back

- The conversion of 2026-09-07 (`convert-curated-continues.ts`) moved 47 curated continues to that day's walk and kept them `manual`, so their research words stayed. When the walk was corrected today (a closing share such as "p.6-end" finishes its chapter, `C2`), five of them disagreed with it and were listed in `continue_offwalk_curated`, though the value I ruled for each is the walk's own. `C5` decides it: "the healer derives the value; the apply writes a curated continue only where the verdict carries page-level facts the walk cannot see". So the five are released to the walk, not curated again at the new value.
- The lib had only `writeCuratedContinue`, which writes a curated row and holds nothing as read, and no way to release one. `lib/continues.ts#planContinueRulings` now does both: a release changes `continue_source` alone and leaves the value to the healer's next run (`continue_offwalk_healer` lists the row until then), and a curated continue is refused where it restates the walk.
- A release where the walk stores nothing (END + 1 with no note: dragon-ball-z-kai 118, 136, 156) is cleared by the healer, all four columns, and the display derives the value.
- The blind read of the first build found the healer itself short of `C2` and `C7`: a healer row holding END + 1 [walk] where the walk stores nothing passed its test (`continueAgrees` reads a stored END + 1 as agreeing with an unstored walk, right for a curated row, `C6`, wrong for the healer's own), so a released row of that shape would have kept its curated note under `healer`. The healer, the audit and the plan now read one test, `lib/coverage.ts#healerRowSettled`. Its catalog dry run touched no row before or after the fix (314 series, 9,368 rows, 2026-12-16): no healer row stands in that shape today.
- What I do now: a curated continue ruled to the walk's value is released through `planContinueRulings`; one ruled off the walk stays curated with a note that says what the walk cannot see, and is recorded in `lib/rulings/curated-continues.ts` (naruto-shippuden 154, until RM78 step 4).

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Sequence" step 2 (a curated continue ruled wrong); `docs/architecture.md` ▸ `chapter_anchors` (the writer, the healer's test); ledger `C2` and `C7` (enforcement).

### 2026-12-17: A word a table's check allows is "in use" in the labels registry from the day it is registered, at no row

- RM96's five new words for Read from (`licensor`, `episode_writeup`, `subtitle_track`, `my_viewing`, `stills`) were briefed as status `agreed` "until a row holds one". Two tests of the gate rule that out together: `labels.test.ts` holds a value `in_use` exactly when its `stored` list is not empty, and also requires every word `lib/episode-chapters.ts` allows for `episode_chapters.source_kind` to land on a value, which takes a stored entry. So a word a check allows is `in_use` at no row, as Scan reader has been since RM78. The type's own comment said "rows carry a stored word", which the test never held; it now says what the test holds.
- What I do now: a new word for a checked column is `in_use` with its stored entry; `agreed` is for a value no column may hold yet (Confidence, Differs from its source).

**Promoted:** `scripts/ingest/lib/labels/types.ts` ▸ `LabelValue.status` (the comment says what `labels.test.ts` holds).

### 2026-12-17: Building the register of where research reads found a robots bar no prose home held, and a lib file no bundle imports still moves the bundles' hash

- Batch 26's verdicts (2026-12-16) record animefillerguide.com's robots file naming `ClaudeBot`, `anthropic-ai` and `Claude-Web` with `Disallow: /`, ten times, in `could_not_reach`; none of the fifteen prose homes of a host's standing says so, and the roster still names it the anchors' source, read on the pipeline's schedule. A standing written only in a verdict is found again only by a session that reads every verdict. The register's record holds it now, and whether that file binds the scheduled refresh (no Anthropic agent) is put to me, not settled.
- Every `.ts` file under `scripts/ingest/lib/` is in `libHash` (only `ledger/`, `fixtures/` and test files are left out), so the register's records move every bundle's hash and `system:census` asks for the `P3` rebuild, though no bundle imports `lib/read-from/`.
- A generated doc is held current by `system:census` step 6, which is not in the gate; `docs/read-from.md` is also held by `ledger:check`, which is.
- What I do now: a host's standing met in a verdict goes into its record in `scripts/ingest/lib/read-from/`, not only into the verdict; a record's change is followed by `npm run ledger:docs` and, at merge, the bundles' rebuild.

**Promoted:** `docs/architecture.md` ▸ "The Read-from register" (the register is a standing's home; held by `ledger-check`; its files are in the lib hash); the AFG record's notes in `scripts/ingest/lib/read-from/sites-pipeline.ts` (rendered in `docs/read-from.md`); kit: nothing, a fact of this repo's homes.

### 2026-12-17: The register's homes cited line numbers, and 48 of 81 records pointed at other text by the same commit

- RM96's first build cited each fact's home as a path and its lines. Adding one pointer line to PROTOCOL.md and research-agent.md in the same commit moved every line below it, so the blind read found 48 of 81 records citing other words than they meant; and the lines were taken from LIST.md, written against an older tree.
- A home is now a path and a `mark`, a run of 10 to 60 characters found exactly once in its file; `checkSites` fails when a mark is gone or found twice, so a moved line moves with its words and a rewritten one fails the gate.
- The same read found records more open than their files (an archived Fandom page, MyAnimeList's pages, GitHub's pages, a whole blog platform by suffix) and two more closed (Moegirl, TheTVDB): a record is held to the latest dated reading of that host, and where two files disagree on a door the narrower one stands until I rule.

**Promoted:** `scripts/ingest/lib/read-from/types.ts` ▸ `Home` (the mark) and `STANDING_MEANS` (each standing's meaning); `scripts/ingest/lib/read-from/index.ts` ▸ `checkSites` (the mark found once); kit:D75 (kit `practices/docs-and-hygiene.md`: a pointer a check holds cites words found once, never a line number).

### 2026-12-17: Four kinds of source the usual set could not replace, each surveyed, calibrated and labeled before a list leaned on it

- Batch 26's wave 6 settled its hardest lists on kinds of source the project had not used: a fan scan for what the pages hold (two first reads called a chapter whole from its two ends and were wrong: "whole" on a scan is earned by paging through, and a reader's image numbers are not story pages); Japanese recap blogs, then my own viewing, for what an episode shows; and a timed subtitle track, which settled relife 14 in about seven minutes a reader after a scan, an archived wiki, write-ups in six languages and my viewing of two windows had left it open. Its lines sat 4 to 14 seconds before the minutes I had noted: that is its calibration.
- A second read on another model, on the pages themselves, overturned an author's claim on eight lists before any reached me (heavens-lost-property 12's END, btooom 12's "whole", ranking-of-kings 18, 19, 20 and 23, kingdom 16's END as forced, project-arms 2's wording and 42's rule): the rule followed is `R24`, and it paid each time.
- I made four accounts in one evening that opened nothing by themselves: each page wanted a paid plan or a purchase behind the sign-in, and my run sheet had not said so. A reader an agent can read is looked for before a page goes on the sheet, and a row says whether an account alone opens it.
- Three agents each keeping 30 seconds on one site were ten seconds apart together, and one stopped an open site for all of them on its own 404, so a volume went unread for a sitting. One tool keeps one clock for a wave (`wcget.py`), and it tells a refusal (the site's) from a 404 on a built address and from a single timeout.
- None of the 109 streaming sites of the index I use gives a subtitle track or a video address a plain script may read; three archives do, one of them keyed by the AniList id we store (330 of our 375 series have a folder there, 235 with a file).
- What I do now: a new kind of source is surveyed (who serves it, what bars a script), calibrated on an answer already known, labeled in the verdict's `lineage` and capped (a list on a fan source alone is medium at most) before a list leans on it; the ladder for what an episode shows is written sources, a track, my viewing of a named window, stills.

**Promoted:** `scripts/ingest/research/batch26/PROTOCOL.md` ▸ "A fan scan may be a source" and the bullets after it (the scan's rules, the subtitle track, where an episode lives, stills, "a new kind of source"); `scripts/ingest/research/batch26/wcget.py` (the one clock; exit 5); `scripts/ingest/research/batch26/SUB-SURVEY-1.md`, `-2.md`, `-3.md`; `docs/read-from.md` (each site's standing); `.claude/agents/research-agent.md` ▸ "Three regular sources"; kit:B59 (kit `practices/backend-and-data.md` ▸ Data sourcing and provenance), kit `skills/orchestrate/fallbacks.md` (a refusal is the site's; one clock), kit `skills/connect/SKILL.md` ▸ "2. Set it up with Sean" (an account alone).

### 2026-12-17: Words for what an episode leaves out read as the chapter never adapted, and an apply left its neighbors' rows and two hand-set continues behind

- btooom 12's sentence, as I ruled it, said of chapter 49 "its closing flashback … is not in the episode"; the coverage walk reads "not in" as the chapter not adapted, so the heal would have skipped a chapter the episode adapts to its p.43. The census found it after the apply (`walk_touch_offrows`). "relocated" and "flashback" do the same. A sentence says what an episode adapts; what it leaves out is a row's note, and every new sentence is read through `lib/coverage.ts#spanReadings` before its dry run.
- project-arms' apply changed six neighbors' sentences; their stored rows, written at RM78 step 3, still said the old lists (census +8). Rows for a neighbor are written the same sitting from the ruled sentence and held by the reading check. A neighbor whose list became plain (project-arms 3, "7") has no path that replaces its held rows: flagged.
- The same apply left two hand-set continues behind (project-arms 44 and 47, `continue_offwalk_curated` 7 to 9): each was released to the healer, the rule followed (`C5`, `C7`).
- zsh does not split an unquoted variable: an apply line kept in `$L` was passed as one argument and refused. The line is typed out, or passed as `${=L}`.
- What I do now: after a sentence apply I read `walk_touch_offrows` and `continue_offwalk_curated` for the series before the report, and a list's neighbors get their rows in the same sitting.

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit" (three lines: a sentence through the walk first; a neighbor's rows; the unsplit variable); `scripts/ingest/research/batch26/PROTOCOL.md` ▸ the fan-scan bullet (a sentence says what an episode adapts); `scripts/ingest/research/batch26/NEIGHBOR-FLAGS.md` (project-arms 3's rows); kit: nothing, facts of this pipeline (the shell fact: kit `docs/MACHINES.md` holds zsh's, not re-carried).

### 2026-12-17: The field for where a fact was read from stood empty on every researched row; a heal rewrote unchanged values every run; and what works once does not wait for a second case

- `episode_chapters.source_kind` had eight registered words; the automated writers filled it and the research path never did: 12,601 rows with none, seven of the eight words on no row, and what we knew of each site lived in fifteen prose homes that disagreed (MangaDex's standing three ways). Found only when I asked that a source that proves itself get a permanent data point. RM96 is the answer: `docs/restructure/2026-12-17-rm96/LIST.md` (what stood), `DESIGN.md` (my calls 76 to 81), the table `episode_chapters_read_from`, the register `scripts/ingest/lib/read-from/`.
- RM95: the heal undid and redid fifteen continues on every run (an unchanged MangaUpdates frontier pin deleted and rewrote), and each run's log read as work. Two heals in a row now write 0.
- The session had worded "a source that settles a list a second time is put to me" as a wait. My correction the same night: twice is confirmation, not a wait; a thing that gave a reliable result once may get its record at once and is then tried elsewhere to stress it.
- Call 73: a third party's copy of an archive whose own site bars agents is read as another source here (the kitsunekko mirror on GitHub). My standing rule S57 names a cached copy among the routes not taken after a refusal, so this was a difference of this project until 2026-12-31, when the kit's S73 made any copy a source like any other.
- The pieces since the audit of 2026-12-15, each ruled: the walk's three fixes, the researched-change writer, the note and annotation writers and the continue release have their entries above; RM95's three commits are this entry; the first-position writer (`b2cfc9ed` and its three) followed `P2` and the blind read before a merge; the edge refreshes' one time budget (`9421cd1f` and its two) is the kit's K168, carried the day it was found.

**Promoted:** `docs/restructure/2026-12-17-rm96/` (LIST.md, DESIGN.md); `docs/PLAN.md` ▸ RM96, RM97; `scripts/ingest/research/batch26/PROTOCOL.md` ▸ "Twice is confirmation, not a wait"; `CLAUDE.md` ▸ "Where this project differs from the kit" (call 73's row); `scripts/ingest/lib/mu-frontier.ts` (`muFrontierUnchanged`); kit:W42 (kit `docs/PROCESS.md` ▸ 4), kit:B60 and kit:B19 (kit `practices/backend-and-data.md`).

Audited: 2026-12-17 at 1d902e7b, through "2026-12-17: The field for where a fact was read from stood empty on every researched row; a heal rewrote unchanged values every run; and what works once does not wait for a second case" (ten entries since the mark of 2026-12-15, read by a blind checker against the 44 homes their Promoted lines name: 37 opened and held, five gaps filled in the apply-batch skill, the research agent's brief, `docs/architecture.md` and the kit (D75). Left for the batch's close, as `docs/STATE.md` has it: the agent definitions take the protocol's rules (the fan scan, the subtitle track, the shared tool; the verifier's `lineage`). Five entries between the last mark's title and its line were outside both counts and were read lightly here.)

### 2026-12-17: A worktree with no install of its own builds the bundles with every module path changed

- RM96 piece 4's builder rebuilt the edge bundles (`P3`) in a fresh worktree whose `node_modules` held only vitest's cache, so Node resolved every package from the main checkout's install. esbuild names each module by its path from the working folder, and all five bundles came out with 702 lines changed, each `// node_modules/...` comment become `// ../../../node_modules/...`, beside the one line that should move, the lib hash.
- `npm ci` in the worktree (4 seconds, from the cache) put the paths back: the rebuild then changed one line a bundle.
- What I do now: a builder in a worktree runs `npm ci` before `build-functions.ts`, and reads `git diff --stat supabase/functions` before the commit: a lib change moves one line a bundle unless the change is bundled.

**Promoted:** nothing in this repo yet: its homes, `build-functions.ts`' header and the consolidate skill's "Lib → edges", are outside the piece that met it; kit:K183 (`practices/pitfalls.md` ▸ node; kit `564d69f`).

### 2026-12-17: A back-fill matched a verdict to the stored sentence, and four positions' rows were older than the sentence

- The first back-fill plan credited a verdict's sources to every position whose stored sentence that verdict states. The blind read found rows written from an earlier sentence: project-arms 3 (rows 5, 6, 7 converted on 2026-12-15; the sentence "7" since batch 26, whose scans were cited to take 5 and 6 away), ranking-of-kings 3 (read from "9-10, 13 (tail), 14-17" before "8 (part …)" joined it), saint-seiya 41 and 42 (converted rows of a sentence the converter now leaves waiting). A position's sources are the sources its ROWS were read from: the rows are held to the sentence first, a reading's by its own sentence and a converted list's by what the converter makes of the sentence today, and the rest are declined and listed.
- The same plan set `tells` to `mapping` by default on 11,678 rows. A word that is a default is a guess in the table; `tells` may now be null (not said), and is set only by a rule that knows it (the lineage's kind, the page's address, the record's one word, the entry's own `shows`).
- What I do now: a back-fill of provenance tests the thing it annotates against the source it names, not only the source against the stored text; and a column with no honest default is nullable, its rows counted by the rule that filled them.

**Promoted:** `docs/architecture.md` ▸ `episode_chapters_read_from` (`tells` nullable since `20261217100400`; how the back-fill holds the rows to the sentence; how `tells` is set); `scripts/ingest/backfill-read-from.ts` and `scripts/ingest/lib/read-from/from-verdict.ts` (their headers); kit:B61 (`practices/backend-and-data.md` ▸ Data sourcing and provenance; kit `564d69f`).

### 2026-12-17: Records for the 152 hosts the back-fill cited with none: a path keeps its case, a test that names a real host as unrecorded breaks the day it gets a record, and a standing is searched for in the whole repo

- A `tellsWhen` path is tested on the page's path as written (`pagePathOf` keeps case), while `siteOf` matches a host and a `urlPrefixes` path lower-cased. SaintSeiyaPedia's chapter pages are `/wiki/StS_Chapitre_049`: a lower-cased pattern found no example and the check said so.
- Six tests used real hosts as the case of "no record" (itsahanzo, TV Guide, Shogakukan's two hosts, BookLive, subculview, Sportskeeda). Each broke when the host got its record. Their cases now hold what the records say, and the one case that needs a host with no record uses `example.org`, which no record can name.
- The first pass looked for a host's standing in the verdict files alone, and two `not surveyed` records read more open than the repo: RM73's survey had ConanWiki behind a Cloudflare challenge, RM82's wave had kodansha.us at 403. A whole-repo search for each host (docs, research notes, agent briefs) re-read 131 records and changed the standing of 12: five closed doors and seven hosts a file says a plain client or raw bytes read. Fifteen more a verifier had "fetched" stay not surveyed, the fetch kept as a note, since "fetched" does not say which client. Its blind read also found a record's one word resting on one series' entry while it decided another series' rows (mystiqora, newstisiki), and four chapter or volume reviews filed as episode write-ups.
- What I do now: a pattern on a page's path is written in the page's own case, held by its example; a case about a missing record names a host the register will never hold; a record's standing is searched for in the whole repo, not only in the files that cite it, and is open only where the file names a plain client, raw bytes or curl; a record's one word holds for every series whose rows it decides.

**Promoted:** `scripts/ingest/lib/read-from/types.ts` ▸ `TellsWhen` (the path is matched as written) and `citedSite` (its standing from any repo file, its one word held for every series it decides); `scripts/ingest/lib/read-from/from-verdict.test.ts` (R32's census case on `example.org`); kit: nothing, facts of this repo's register.

### 2026-12-17: A stop line named two tokens nobody had read the meaning of, and a day-old register was already contradicted by eleven passages of prose

- The protocol's stop line called `anthropic-ai` and `Claude-Web` tokens for a person's own agent. Nobody had read the two robots files whole, or Anthropic's page: the verdicts recorded three names and `Disallow: /`. Read whole (`docs/restructure/2026-12-17-rm96/ROBOTS.md`), both files put the names under a heading that says training crawlers and allow every program; the name a research agent's fetch carries is `Claude-User`, read back from a page that echoes it, and neither file names it. Ten refusals at the filler guide rested on the short reading, and my call 87 reworded the line the same night.
- At the tidy, a reviewer read every live instruction file against the register (RM96 piece 5): eleven passages disagreed with it the day after it landed. Both agent definitions still barred an archived copy, the architecture doc's MangaDex row said its page images "work", and two lines of the protocol contradicted its own later bullets.
- The records were then brought level from my parse of 69 robots files, and the parse was not enough three ways. Ten files that named only training crawlers barred every agent from the one path a reader would fetch (`/read/`, `/search`, `/api/`). One named `Claude*`, which a search for five exact names missed. And seven hosts open by their robots file had already met a challenge, a 403, a 502 or a script wall in the survey of 2026-12-14, found only when a blind reader searched the whole repo for each host. The builder caught the first; two blind reads caught the rest, and two survey hosts turned out to have no record at all.
- What I do now: a rule about what a site's file permits quotes the file whole, with its day, its headings and what it says for every program, and names the client our own requests carry; the day a register lands, every file that used to hold its facts says the register is the word that stands, with the passages that contradict it fixed in that change; and a door opened by one reading is opened only after every other recorded reading of that host is searched for, by host name, across the repo.

**Promoted:** `scripts/ingest/research/batch26/PROTOCOL.md` (the bullets "Still a stop" and "A file that names only training crawlers"); `docs/restructure/2026-12-17-rm96/ROBOTS.md`; `.claude/agents/research-agent.md` and `.claude/agents/verdict-verifier.md` ("Whether and how a host is read today is its record"); `docs/architecture.md` ▸ Access (its second paragraph); `.claude/skills/research-batch/SKILL.md` §3; `scripts/ingest/lib/read-from/read-from.test.ts` (the cases that read `ROBOTS.md`'s table and `readers.json`); kit: `skills/orchestrate/briefs.md` ▸ "A brief that reads the web says what a robots file stops" (my call 88).

### 2026-12-19: A heal that "changed one row" every run, and a daily run that ended ok with the same errors

- The heal's dry run planned no write and its real run wrote one. I looked for the row before the census and found the same line in every real heal since 2026-12-12: 1 updated, and 0 on every dry run. Two healers wrote one row in turn. `sync-watch-order` builds bungo-stray-dogs 24.5 from its batch-8 fractional; `sync-related-works` then lays my ruling of 2026-09-06 on it. On a dry run the first writes nothing, so the second finds the row level, which is why no preview ever showed it.
- `anilist_resolve_debt` stood at 17 or 18 for a week and was written down each time as "read at RM19". Read to the row, none of it is debt: fifteen resolves are held by rule and never stamped, and three series' AFL slugs serve another show's page. The daily run's note said "20 series re-resolved of 23 in debt … 3 error(s)" and its status said ok, every day, and nobody read the note beside the day before's.
- What I do now: a count that the real run reports and its dry run does not is traced to its row the same hour, and the healer's last runs are read as a column; a must-be-zero class that stands above zero for more than one pass is read to the row and its writer before it is carried forward again, however familiar its number; and a cron's note is read beside its last ten, not its status alone.

**Promoted:** `.claude/skills/consolidate/SKILL.md` §3 ("A run that ends `ok` is read by its note") and §4 ("A healer whose real run writes what its dry run did not"); `scripts/ingest/lib/related-works.ts` ▸ `adoptedRulingFacts` and its four cases; `docs/PLAN.md` RM99; kit: two lessons wait for the lessons check-in, which is due and next (a count the real run reports and its dry run does not is two writers of one row; a scheduled run that ends ok is read by its note beside its last runs). The kit's rules tool reads both as new (nearest 0.18 and 0.17).

Tidied: 2026-12-17 at 4acbc481, since the last (fixed 26, for Sean 2, logged 1; three read-only reviewers over the 129 commits since c478d348: the code, the docs and skills, and the prose against the register. RM96 piece 5 closed in it and RM96 went to Done; my call 87 was ruled and applied in the same change; calls 88 and 89; RM98. Three lessons wait for the kit, which another session held)

### 2026-12-19: A merge committed with one check red behind `grep`, a merged builder's worktree asked about each time, and the depth card read the wrong session

- At lane A's merge (RM99, the ninth sitting) the session chained the system census into `grep` and committed on the chain's status: `grep` found its words and the commit went in with one census check red, fixed in `db08e367`. The kit's rule already said it: a pipe commits on its last command's status.
- I was asked each time whether a merged builder's worktree could go. Git's safe delete already refuses a tree with changes and a branch not merged, so asking adds nothing: my standing go, a merged builder's worktree is removed unasked and what git refuses is listed to me.
- `depth.py card`, run from the kit's folder for this repo's run, named the kit folder's last session, since the tool takes the newest transcript of the folder it runs in; the row was corrected by hand.
- What I do now: a gate's or a census's exit status is read alone (`(cmd) > file 2>&1 && …`, the file read after); worktrees go on merge; a depth row for a run in another repo passes `--session`.

**Promoted:** the first, same as kit:T52 (a pipe anywhere before the commit is refused; the gate's status read from its own file); the second, kit `skills/orchestrate/handoffs.md` ▸ "A merged builder's worktree is removed without asking" and the Build step of its `SKILL.md` (kit `fdf6bb0`); the third, kit `skills/orchestrate/SKILL.md` ▸ Wave 0 (the card and the close run from the project's folder or with `--session`; a change to `depth.py` itself waits for its cases, kit:W3).

### 2026-12-19: Three rulings each through four or five writers, planned as one; a SQL function's guards proven only as text; another session's gate on the machine

- Calls 95 to 97 each landed through four or five writers: the position, its rows and sources, its annotation, its continue, a map entry. One script a ruling (`scripts/ingest/research/rm99/`) called each writer's own planner, printed every plan stored value first, and hashed them as one. A type that assert-overrides writes was planned as ruled, and the apply refused until it stood. Each hash held when the dry run was made again just before the writes, and the order mattered once: Soul Eater Not's release was held to the walk before its total moved, so it applied first.
- The new writer that empties a position passed its gate with five of its SQL guards breakable and every case green: the suite matched the migration as text. Cases run against a throwaway local Postgres (`supabase/tests/empty-episode-chapters.sql`, 146 held) failed on every break.
- The sibling-project session's gate on the same machine took the load to 226; every gate of the night went red on 5-second timeouts and passed when run again. The gate slots queue gates, not the other session's agents and browsers.
- RM81's builder found `Date.UTC` reading a year under 100 as 19xx; `tierOf` builds a day with `setUTCFullYear` (`scripts/ingest/lib/rulings/tier.ts`).
- A lib change whose new code no function imports moved only the bundles' lib-hash line, and the five functions were still deployed so the census's hash check holds (`P3`).
- What I do now: a ruling several writers carry is one script, one hash, its later step's value planned as ruled; a database function's guards are cases on a throwaway database before the migration is applied; a red gate is read beside `uptime` first.

**Promoted:** kit:B63 (`practices/backend-and-data.md` ▸ Pipeline shape) and kit:B62 (▸ Schema and migrations); kit:K196 (`Date.UTC` and a two-digit year, met by RM81's builder in `scripts/ingest/lib/rulings/tier.ts`); the load, same as kit:H36 (refined 2026-12-19 by sibling-project's session) and kit:T30 (a timeout read as load first, beside the load average); `.claude/skills/apply-batch/SKILL.md` ▸ "Traps" (one script, one hash; the order of a release before its total moves); `supabase/tests/replace-episode-chapters.sh` (runs the new function's cases).

Audited: 2026-12-19 at 6916a0dc, through "2026-12-19: Three rulings each through four or five writers, planned as one; a SQL function's guards proven only as text; another session's gate on the machine" (seven entries since the mark of 2026-12-17, read by a blind checker against the 36 homes their Promoted lines name: 30 held, 6 in part and filled at this check-in: the bundles' worktree install in `build-functions.ts` and the consolidate skill §2, the example host's reason in `from-verdict.test.ts`, the whole-repo search before a robots file in batch 26's protocol, a carried explanation in the consolidate skill §5, and T30 on the load entry; one "same as" corrected, kit:K190 describing a false red where the entry's was a false green. Four lessons carried to the kit (B62, B63, K196, the depth card's `--session` in `orchestrate`) and the kit's pending ruling of 2026-12-18 carried to its home. The 35 pieces since the mark: each the fix or the build behind an entry here, or a rule followed by the id its message cites.)

### 2026-12-19: A deploy landed on the cron minute because the clock was read in an earlier command

- The deep consolidate's deploy ran at 20:40 UTC, the hourly AFL run's minute, which the skill says to avoid: the session had read the time thirty minutes before, in another command. The run of that minute (4608) started at 20:40:04 and closed ok at 20:42:15; a deploy in that minute killed one before (§12.155).
- What I do now: the minute is read in the same command as the deploy, and the deploy is refused there between :37 and :44.

**Promoted:** `.claude/skills/consolidate/SKILL.md` §2 (the minute read in the deploy's own command line). A script that deploys and refuses the minute itself would be the gate (`P30`), offered, not built.

Tidied: 2026-12-19 at 269e5f45, since the last (fixed 37, for Sean 0, logged 1; two read-only readers on Opus over the 48 commits since 4acbc481, the code and the docs and skills: the roster, six duplicates and a dead export, architecture and the runbook brought to the tree, US spelling, the app's database types made again, three register cases held to a dated copy; the deploy guard's first real deploy and its read-back; RM100)

### 2026-12-20: RM81 wave 1 landed; a brief's gate line that ran nothing; a writer's gap shown only by the session's dry run; a new census class read before it was trusted

- Six builder briefs carried the gate as `sh -c "… \&\& …"`: inside the double quotes the backslashes reached `sh -c`, the operators were words, and `tsc` failed on a path made of them. Every builder caught it on its first run and re-ran with plain `&&`; a builder less careful could have committed on a gate that checked nothing.
- The package builders, with no database, could not see that the anchor writer refused to fill a field stored NULL; the session's dry runs showed it on fourteen positions. The writer learned `old: null` (held to IS NULL) before any apply.
- The new census class `ruling_row_orphan` read 32 on its first run; 17 were false (`override-chains.ts` is keyed by the AFL slug). It was read row by row before it was reported, and reads 15 after the slug fix.
- My ruling: a correction replaces the stored words new evidence invalidates, every other ruling's words kept, their source in the ruling's record (R33). The corrections were reworded to name the false clause itself, not the chapters beside it.
- What I do now: a gate line in a brief is written with plain `&&` and read back as the agent will run it; a package's writers are dry-run by the session before the curation is called done; a new listing class's first reading is read row by row.

**Promoted:** the gate line, kit `skills/orchestrate/briefs.md` ▸ "A brief's gate line in `sh -c "..."` or `sh -c '...'` writes its operators bare" and kit `tooling/brief-check.py` (the finding `gate-escape`; kit `fdb7f62`, on my yes of 2026-12-20); the NULL fill, `scripts/ingest/lib/anchor-research-write.ts` (its header, `old: null`); the first reading, a rule followed (`.claude/skills/apply-batch/SKILL.md` ▸ "read every new listing class's first run for false positives BEFORE reporting"); the ruling, ledger R33 (`scripts/ingest/lib/ledger/r.ts`).

### 2026-12-20: A gate red on 5-second timeouts a second time; the suite's limit sized for a loaded machine

- The commit of RM81 wave 2's checks went red on two cases of `scripts/ingest/lib/refresh-runners.test.ts` ("Test timed out in 5000ms") with no code changed; `uptime` read 24.9 (Spotlight's indexer and two browsers, no other gate), and the file alone passed in 0.4 s. Each runner case drops its modules and imports a function's whole code afresh, so its time is mostly that import, and Vitest's 5-second default is an idle machine's number.
- It came back: the entry of 2026-12-19 met the same timeouts at a load of 226 and read the load and ran again. A fault met a second time is fixed at the tool (S21), so the suite's own setting moved: `testTimeout: 30_000` in `vite.config.ts`, the reason beside it. A hung case still fails.
- What I do now: a unit case's limit is the platform's setting, sized for the load the gate meets on this machine; a red gate on a timeout is still read beside `uptime` first, and a second one changes the setting, not the rerun.

**Promoted:** `vite.config.ts` (`test.testTimeout`, its comment); kit:T30 (`practices/testing-gates-and-shipping/principles-from-the-runs.md` ▸ Faults, causes and findings: a file whose every case pays the same import moves the suite's own limit, sized for the gate's load here) and kit:H36 (`docs/machines/sean-m1.md` ▸ What breaks here: a case whose claim is not a time has its limit moved, not a rerun); kit `bd5fd4c`.

### 2026-12-20: A paged read with a filter returned rows missed and repeated at the right total

- The edge repair's read of how sure each chapter row is (`selectAll` over episode_chapters, `in('series_id', 174 ids)` and `not('episode', 'is', null)`, no order) returned 21,295 rows, the same total as an ordered read, but without Cardcaptor Sakura 9's rows: some rows came twice and some never. The total check (P32) passed, since a swap keeps the count. Its guard let a move through that rested on a converter's guess; the dry run's spot check caught it.
- The same day, three whole-table reads with no filter came back whole: the risk is a filtered or index-driven read, where the planner's order differs page to page.
- What I do now: a paged read that more than one page answers names a unique order; the repair's read was ordered by id before its apply, and the shared reader is RM102.

**Promoted:** `scripts/ingest/research/rm101/apply-edges.ts` (its read, `order('id')`); `scripts/ingest/lib/paged-read.ts` (the shared reader orders every page by the table's key and refuses a key read twice, RM102 done 2026-12-20; `P32` amended); kit:K118 (`practices/pitfalls.md` ▸ supabase: a paged walk in a unique order, the key last, a key read twice refused; kit `bd5fd4c`).

### 2026-12-20: Wave 2 on one runner; a re-shown row that was mostly a first showing; an ordered read that timed out; an apply typed twice

- Wave 1 copied its apply plumbing into seven scripts. Wave 2 ran on one (`research/rm81/w2-package.ts`): a series is a rulings file and five lines. Two builders in worktrees built the two large packages from it in 11 and 13 minutes each (234k and 252k tokens), each to a clean dry run, where wave 1's builders met the writers' refusals one script at a time. The session read the dry runs, added what the builders had to leave (a note on a position the plan also changes: the runner now plans it against the row as the plan leaves it), and applied.
- The catalog-wide edge repair of §12.199 moved My Hero Academia 114's START from 258 to 259 on a row stored as re-shown. The earlier showing was three teaser pages; episode 114 adapts the chapter in full. `reshown` on a whole row says every page was shown before, and the converter had set it from the words "re-adapts ch 258 in full". The builder's report surfaced it (a position the curation did not name); a count over the table found two such rows of 35.
- RM102's ordered reader passed one census and stopped the next on `ingest_anilist_rankings`: a whole-table read with a wide jsonb column, in key order, met the statement timeout. The reader had only ever kept a seventeenth of what it read.
- I composed one command line that ran an `--apply` twice (once to read its tail, once to grep it). The second run was refused by the package's own hash ("the package hashes …, the run expected …; nothing written"). An apply's output goes to a file, read afterward.
- The new gate (the re-shown check) was read blind before it was called held, as `/add-rule` asks: a checker built 88 cases in 6 minutes (108k tokens) and found ten faults in the first writing, the worst a way around it; each is a test case now. A rule followed, and it paid. The close record went to a builder as wave 1's had: 135 entries and 117 old entries marked or re-dated in 19 minutes (364k tokens), from the brief "do for wave 2 what commit cc0bd359 did for wave 1".
- What I do now: plumbing a second wave would copy becomes one runner before the wave; a `reshown` row is read against the extent of its earlier showing before an edge leans on it; a read that orders a growing table selects the narrow columns first; an apply is run once, its output to a file.

**Promoted:** the runner, `scripts/ingest/research/rm81/w2-package.ts` (its header), the kit's B63 followed; the re-shown row, `scripts/ingest/lib/episode-edges.ts#reshownOverAPart` (the row writer refuses it, the census class `reshown_over_a_part` lists it; A10's record) and `scripts/ingest/research/rm81/rulings-w2-my-hero-academia.ts` (its header); the ordered read, `scripts/ingest/lib/rankings.ts#loadLatestRankings` (its comment) and kit:K118 (`practices/pitfalls.md` ▸ supabase: a walk in key order over a wide column reads the narrow columns first; kit `bd5fd4c`); the apply run once, `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit".

### 2026-12-20: An edge kept by the letter of a rule against the research's own weight; a reading of the list that the rows contradict; a workshop that began from a sketch already answered

- Wave 2's research weighed three closing pieces on Demon Slayer as a teaser the next episode replays, and proposed the END a chapter back. The curation kept the ENDs on them because the rule had just been ruled "at any size", and put the question to me as one of sources. My answer the next sitting went back to the research's reading: a glimpse is brief and carries no story. The verdict's own weight line was in the file the whole time; the package's header read it only as "the verdict moved each END back under A47".
- Asked how the row would read on screen, I drew the four cases from the stored values through the real walk. The same probe, widened to fifteen cases for the workshop's first page, showed that the chapters the walk reads from the hand-written list differ from the chapters the rows hold on 395 of 8,667 episodes: an empty list where the sentence says "minus" or "flashback pages", a re-shown chapter counted as adapted, the two skipped chapters shown as the list.
- I described the notes for a part, a moved scene and a re-shown chapter to Sean as not designed. They were sketched in words on 2026-12-16, on the nine-cases page, and answered as recommended; I found the page while building the new one, said so before it was published, and put its one answer that meets his words of today on the page.
- What I do now: when a rule changes under a verdict, the verdict's weight and reason lines are read again before an edge is kept or moved by the rule's letter, and a kept edge names the weight it overrides; a question about how a row reads is answered from the values through the walk, never from the rule's text; before a workshop on a shape is planned, the repo's earlier pages on that shape are searched for (`docs/restructure/*/examples`, `docs/FINDINGS.md`) and what they settled is listed first.

**Promoted:** `.claude/skills/apply-batch/SKILL.md` ▸ "Traps this pipeline has actually hit" (the weight line read again when a rule changes under a verdict) and `.claude/agents/research-agent.md` (a closing hook is weighed, never assumed; the weight delivered with its reason); `docs/restructure/2026-12-20-rm78-step4/RECORD.md` (the 395, and the sketch of 2026-12-16 as what exists); the research protocol's question on a short piece's weight waits for the workshop's step 4 (`docs/FINDINGS.md` ▸ Thirteenth pass); the search for earlier pages before a workshop, kit `skills/_shared/sandbox-framework.md` ▸ Research strategy, role 0, and `skills/sandbox/SKILL.md` §4 (kit `bd5fd4c`).

### 2026-12-20: A fixture's path built from a name; a read-only script rehearsed with no database

- RM78 step 4's builder (pieces 3 and 4) wrote a test that reads two fixture files by `new URL(\`./fixtures/${name}\`, import.meta.url)`. Under Vitest the path came back as `/scripts/ingest/lib/fixtures/…`, from the disk's root, and the file was "not found". Vite rewrites that form as a browser asset, a literal and a template alike, so under jsdom, this repo's default, neither is a path on disk; `lib/anchors.test.ts` passes a literal and works because it opens with `// @vitest-environment node`. (Corrected 2026-12-31, each form run in both environments; this entry had said a literal is safe.) The test and the script now take the folder from `import.meta.dirname`.
- The known-answer test needs an input only a session with database credentials can read, and the builder had none. The script that reads it and the test's branch for a present file were still run end to end: a stand-in of forty lines served the page's own printed rows over the REST read's shape (GET only), the script wrote its file from it, and the test ran on that file (32 of 45 cases pass there; the 13 that differ need neighbors the page does not print). The stand-in and its file stayed in the scratch folder.
- What I do now: a fixture's path is built from `import.meta.dirname`, or the test runs under `node`; a read-only script a builder cannot run against the database is rehearsed against a stand-in that serves known rows, and its report says which run it was.

**Promoted:** `scripts/ingest/lib/coverage-rows-page.test.ts` (the comment on `file`) and `scripts/restructure/rm78-step4-page-input.ts` (`fixture`); the rehearsal, this entry and the commit `b7c1a21f` (its body): nothing further, it is how one piece was proven. The path: kit:K203 (carried 2026-12-31)

### 2026-12-20: A count of what moves taken on the stored value; rows read alone against the annotations beside them; a merge that would have been the apply

- The first dry run of the walk on rows said 83 continue points would move, and I said so to Sean. That was the count of rows whose stored value changes. A point that is cleared, and a point stored where none was, also send the reader to another chapter: 185. What I do now: what moves is counted on the value a reader gets (the stored one, else the default the display derives), and the report says which of the two it counted.
- The brief for the walk said "the rows are the truth", and the builder dropped the precedence an episode's annotations have over its sentence. Of the 185 moves, 78 rested on an annotation and a row disagreeing, 57 of them sending the reader past a chapter research had called partly adapted. No test showed it: the page's ruled answers passed, and two blind checks passed, because I had briefed both checkers with the same reading ("annotations decide nothing where rows exist"). It was found by reading the page's first table, row by row. What I do now: when a reader's source is replaced, every other stored fact the old reader consulted is listed first, with a line on whether it still speaks; and a blind check's brief gives the rules and the data, never the author's reading of what does not count.
- With the fix built, six of the page's ruled answers changed, five through `graft`; the builder stopped, kept the answers and measured the narrower reading. The answers a person ruled on are the test, and a fix that moves one goes back to the session.
- Merging the walk to `main` would have been the apply: the healer's next run writes what the walk gives. It stayed on a side branch until Sean had read the dry run (kit:T68).
- The kit's `tooling/depth.py card`, run from the kit's folder for this project's run, took the kit's own last session as the run's; `span --close-open --session <id> --folder <project>` put it right.

**Promoted:** `docs/restructure/2026-12-20-rm78-step4/RECORD.md` ▸ "The build's checkpoints" (the two readings, the checks, the side branch); `scripts/ingest/lib/coverage.ts` (the header's lines on annotations over rows, the interim reading the class `annotation_against_row` lists); `docs/restructure/2026-12-20-rm78-step4/dry/build.py` (the reader's chapter, `reader`, counted from the stored value or END + 1). True of any project, carried 2026-12-31: the count on the effective value, kit:B65; a replaced source's neighbors listed, kit:B66; a blind brief without the author's reading, kit:T118; `depth.py card` from another folder, already in kit `skills/orchestrate/SKILL.md` §3

Audited: 2026-12-20 at e13a2a92, through "2026-12-20: An edge kept by the letter of a rule against the research's own weight; a reading of the list that the rows contradict; a workshop that began from a sketch already answered" (six entries since the mark of 2026-12-19, read by a read-only reader on Opus against the homes their Promoted lines name: every home holds; five marked for the kit, one already there, four carried as refinements, kit bd5fd4c; the 27 finished pieces each ruled, the ones with no entry recorded where their rules live: I21, I23, V6, P24, R32, R33)

Tidied: 2026-12-20 at 40506008, since the last (fixed 56, for Sean 2, logged 1; two read-only readers on Opus over the 76 commits since 269e5f45, the code and the docs and skills, and two builders on Opus in worktrees: the research brief that still taught a teaser close as an END, the apply skill's retired traps, architecture, the plan's standings, the retired sliver file out of live code, dead checks and exports, CLAUDE.md from 93% to 85%; with it the lessons check-in, four refinements in the kit)

### 2026-12-20: A repair by rule that the converter's top-up would refuse to run beside

- The repair of the rows `RULES.md` line 22 names (my yes to the dry run's call 6) rewrites a `whole` row `partially_adapted`, `worked_out`, keeping its `written_by`. Read from the code: no edge function writes `episode_chapters` (the bundles name it only in the paged-read key map), so `P8`'s "deleted by that source's next re-derive" does not reach these rows today. The one re-deriver is `convert-episode-chapters.ts --top-up`, and it never replaces: a repaired position it still converts `whole` is listed as held otherwise and stops the top-up, dry or not.
- What I do now: a repair of `episode_chapters` rows asks first what the converter computes for the same positions, and the repair is durable only once the converter applies the same rule (its boundary case already writes `partially_adapted`, `worked_out` for a plain pair).

**Promoted:** `scripts/ingest/repair-neighbors-share-whole.ts` (its header and its dry run's line on the re-derive); `docs/runbook.md` ▸ the event's paragraph.

### 2026-12-21: A cleanup that dismissed what its own writer filed; a start date from an episode-0 extra; a class at 3 that no doc named; a status nobody refreshes

- The deep consolidate's heal read 0 in every healer, dry and real, except the flag cleanup: 0 on the dry run, 11 dismissed on the real one, flags minted seconds before. The two healers that file flags have no dry run, so the pair only shows in a real heal. The continua writer had filed once a condition since 2026-12-13 (`fileFlagByCondition`) and the cleanup still dismissed once a kind: 324 copies, six findings that never stood in the open queue, and on five series a writer that did not know its own older flag because it predated the `condition` key. Every earlier pass had read "dismissed N duplicate open flags" as hygiene.
- `episode_date_off_window` read 3 and no doc named it. The three series stored their prequel OVA's or film's day as the series' start: the volatile refresh took the first component in season order as the head, and a ruled episode-0 extra stands first there. The P6 guard then dropped the true end, which hid the fault as "no end date". A fourth series stored a start too early and was in no class at all. The preview that found the fourth was the writer's own patch beside the stored row, for every series.
- The class had stood through several passes because a pass compared the census with the counts a changelog entry happened to name. No file held the last census by class.
- Reading the same preview over series the volatile writer does not own showed seven series whose airing status is behind their staged seasons. No class reads it; three places each leave it to another.
- What I do now: the cleanup's real line is read beside its dry line, and a healer that dismisses or removes in a real run what its dry run did not see is read to its writer; the census by class is kept as a file with the pass and the next pass diffs against it, every non-zero class in neither record read to its rows; a fix to a writer is previewed as that writer's patch beside the stored row over the whole table, and the rows it would move outside the fault are read too, since they are where a second writer disagrees.

**Promoted:** `scripts/ingest/lib/flag-identity.ts` and `G3`'s record (the one finding key, `flag_dismissed_again`); `scripts/ingest/lib/resolve.ts#stitchedVolatileUpdate` and `#planStitchedVolatile` (the head's start; the writer's patch with no write); `.claude/skills/consolidate/SKILL.md` ▸ "4. Healers" (the cleanup's two lines) and ▸ "5. Census" (the census by class kept and diffed); `docs/restructure/2026-12-21-deep/` (the read-list, the repair and its dry run, the census by class); `docs/PLAN.md` RM105 (the status), RM106 (the loose ends). True of any project, carried 2026-12-31: a dry run cannot show what a step with no dry run feeds the next, kit:T46; a count kept as a file the next pass compares, kit:B21; a writer's fix previewed as its patch over every row, kit:B67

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
| a look, a token, a component | the rule in `DESIGN_SYSTEM.md` (held to 24,000 bytes), how it was reached as a dated entry in `DESIGN_LOG.md`; a value only in `src/index.css`; the list of parts is `docs/DESIGN-INVENTORY.md`, written by the kit's `inventory.py` |
| a way into an account (Supabase, Vercel, a source's API), what getting in took | `docs/architecture.md` ▸ "5. Where things run" (no "Access" section yet) |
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

**Promoted:** nothing: this entry points at the homes above and holds no lesson of its own Kit rules, by the origins sweep of 2026-12-07: kit docs D16, D51.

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

**Promoted:** the cost figures, the lever and my ruling on the models: `.claude/skills/research-batch/SKILL.md` ▸ "Traps this protocol has actually hit" (the verifier-floor bullet); the timing of a deep: `.claude/skills/consolidate/SKILL.md`, the "Deep trigger" bullets under the pass's opening checks Kit rules, by the origins sweep of 2026-12-07: kit backend B38; kit docs D11, D15.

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

**Promoted:** the live Theme Lab and where the theming work sits: `docs/PLAN.md` ▸ "Parked" (RM35); the lab ids: nothing: history only; the three artifact lessons (retry a listing, the blocked clipboard, lab sources kept where a cleanup cannot reach): nothing in this repo, they are true of any project and stand in the kit's `practices/pitfalls.md` ▸ claude-artifacts Kit rules, by the origins sweep of 2026-12-07: kit testing T27.

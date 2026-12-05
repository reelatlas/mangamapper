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
| a look, a token, a component | `DESIGN_SYSTEM.md` |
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

**Promoted:** nothing: this entry points at the homes above and holds no lesson of its own

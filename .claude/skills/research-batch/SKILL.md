---
name: research-batch
description: "Step 2 of the data cycle (P1), the wave protocol: research runs as waves of agents whose verdict files are the handoff, so a usage limit costs one wave at most and any model on any account can resume (P11, P12). Use when a batch of series needs research, or a stopped batch is picked up. Not for applying verdicts (apply-batch); the vocabulary lives in the research-agent definition, not here."
argument-hint: '[the batch]'
---

# /research-batch — the wave protocol (step 2 of the cycle, `P1`)

Research is the dominant token cost in this project. This skill exists so a
usage limit can never cost more than one wave (`P12`), and so a batch can be
resumed by any model on any account (`P11`). Updated 2026-08-26 (restructure
T3.4; T3.2/T3.5 landed 2026-08-26 with T4.5): rule citations by id. The
VOCABULARY lives in ONE place — the `research-agent` definition (the three
standings, the annotation kinds and bases, the materiality bar `T28`, the
traps); a batch's `PROTOCOL.md` pins only the task shape, the output JSON
and the batch-specific asks, and cites the rules by id. The latest batch's
`PROTOCOL.md` (batch 25 today) is the template; earlier ones are history.

**The governing rule: artifacts are the handoff (`P11`).** A verdict JSON on
disk survives model switches, account switches and hard stops. Conversation
context does not. Never hold batch state only in your head.

## 0. Read STATE

`docs/STATE.md` says which batch, which chunk, which wave. If it disagrees
with what you remember, STATE wins until verified.

## 1. Establish the work-list from disk, never from memory

The live diff is `ls scripts/ingest/research/batchN/out/` against the
TARGETS table in that batch's `context.ts`. Recompute it every time — a
prior session's list is a claim, the filesystem is the fact. The census
classes (`anchor_gap_research`, `frontier_tail_null`, `mu_pin_unverified`,
`asterisk_unreviewed`) are the source of targets; a queue that selects for
MISSING data never surfaces well-anchored series — an audit class must be
its own work-list (`R27`). LOCKED series (`P25`, `lib/rulings/permanence.ts`) are
excluded from every work-list unless the batch exists BECAUSE a rule
changed — then say so in the plan.

If a `*-RECOVERY.md` exists in the batch directory, **read it first**. It
records what landed, what is outstanding, and the source traps already
paid for.

## 2. Generate contexts

`npx tsx --env-file=.env.ingest scripts/ingest/research/batchN/context.ts <outdir>`

Contexts must be regenerated per session — they capture CURRENT stored
state, and stale context is how an agent silently contradicts fresh data.
Write them to the session scratchpad, never the repo.

## 3. Dispatch a wave — 6 to 8 agents, no more (`P12`)

Where an agent may read is not restated in a brief: each host's standing and how it is read is its record in
`docs/read-from.md` (`scripts/ingest/lib/read-from/`, `R32`), and the batch's protocol holds the rules for a
page that refuses. A brief names both.

Use the `research-agent` definition (it carries its own model and the
traps). One agent per target. Every prompt states:

- the protocol path and the context file path (both read in full, first)
- the exact output path for the verdict JSON (`R21`)
- a **per-task scratchpad subdirectory** (`R22`) — parallel agents collide
  on shared paths
- any known traps for that target, from the recovery file or prior verdicts
- **the session's effort level** — agents inherit it; a low-effort wave is a
  legitimate tradeoff only when chosen.

**Quote the census line verbatim in the ask — never translate our parsed label into a page color or a column state** (batch 21 wave 3, 2026-09-04): the asks said "AFG prints FILLER (red, no chapter)"; Beelzebub's page was the old format printing chapters with `* Filler` in the title cell, Boruto's rows were blue `* Anime Canon` that lib/afg.ts maps to filler. Both agents had to refute the premise before working (R3). The class reports OUR label; say so.

**An ask names the fact wanted, never one REMEMBERED either** (batch 24 wave 2): 'ep 26 is a double-length premiere' was asserted from memory and false (syobocal: 30-minute slots) — a broadcast fact is cal.syoboi.jp's to state, an ask only points the agent at it.

**An ask names the FACT wanted, never the column it lives in** (batch 24 wave 1, 2026-09-07): both Re:Zero asks pointed at "ja-WP's 原作 column"; no season table has one, and each agent spent its first hour refuting the premise before rebuilding the instrument from the fandom's volume fields and the licensor's synopses. Name the fact ("the LN volume each episode adapts"), let the agent find its home.

**The fork is not a premise** (batch 22 wave 3, 2026-09-05): when a census class names a row by its RELATION to stored data (a reorder hole between two anchors; a disagreement with a label), the ask must leave open that the STORED endpoint is the error — the hole wave's identical shape resolved three ways (the far START, the near END, the row itself anime-original). Write 'deliver whichever the pages prove: an anchor + rearranged, or a repair with old → new' — never 'anchor this row'.

Pin the PROTOCOL for the batch's lifetime (`R31`): changing the contract
under a running wave is how drift re-enters.

## 4. Land and checkpoint — every wave, without exception (`P13`)

1. **Validate** every new verdict parses and carries `series_id`; then print
   the **recap baseline** (`research/batchN/baseline.ts <verdict.json>` —
   one line per named row, stored type first, then the delta; a block of
   retypes is a table titled by its series) and carry it into the recovery record — Sean 2026-08-28,
   a standing process rule: no recap names a row without its stored standing.
2. **Contradiction scan** (`R25`) — mechanically compare each verdict's
   summary against its own rows. Self-consistent-but-wrong is the failure
   mode that has actually shipped.
3. **Commit the verdicts.** They are the cited record.
4. **Write/refresh the recovery record** — landed, outstanding, traps
   learned this wave.
5. **Update `docs/STATE.md`, report usage, STOP for a decision.** Never roll
   into the next wave automatically. **The stop-for-Sean recap — the chat
   message itself, not the recovery file — carries the recap baseline table
   (`ep | stored | → proposed`, the series as the table's title; a `series` column only when a table mixes series) for every row whose type or annotation
   changes or that he is asked to rule on; unchanged rows in the ask are one
   summary line after the table** (Sean 2026-08-28: "don't tell me to open
   the recovery file for the baseline — put it in the message"; a sentence
   like "53, 105, 113, 120 → filler" is not a substitute).

## 5. Verification tier (`R23`/`R24`)

Where a verdict carries weight — a whole-series structure claim, a reorder
regime, a repair contradicting stored data, a chapter-space claim — run
`verdict-verifier` over it: an independent read, on whichever model fits the role best at the time (`R23` amended
2026-12-21: it need not differ from the author's, so a limit on one model never stalls a landing). It refuted
the saint-seiya phantom-53 and the rayearth 14-chapter claims before they
reached the data.

## Traps this protocol has actually hit

- **A session limit kills every agent at once — stagger the verifiers** (wave 6, 2026-09-06: eight research agents plus six verifiers in flight; seven verdicts had landed, every verifier died before writing). Dispatch verifiers in halves as verdicts land, never the whole wave at once; the recovery is FROM DISK (`out/` holds the verdicts, `verify/` the reports) — re-dispatch only what is missing, pointing each rerun at its predecessor's scratch dir (the fetched pages survive). An agent dispatched before the kill can still finish after an account switch: stop the duplicate.
- **AniList's API can be down for a whole day** (2026-09-06, "temporarily disabled due to severe stability issues"): the contexts carry the staged facts — say so in every ask, and never let an agent guess a date or a count from memory.
- **Quote the census line verbatim in the ask** — see step 3 (the AFG label lesson).
- **Six to eight holds for a wave that reads the web, whatever the kit's wider start for readers of local files** (RM82 wave 2, 2026-12-16: twenty agents sent at once, two series each, on my word to push the width; both Wikipedias answered 429 to most of them, three verdicts lost a source to it and the verifiers had to read it afterward). What a web wave contends for is the sites it shares: `P12`'s number is also the number those sites bear. A 429 is a wait of a minute and the same request once more, the same way; a second one is "could not reach".
- **A verifier's floor is about 200k tokens whatever its scope: the cost lever is the NUMBER of verifiers, never their scope** (batch 24 wave 1, 2026-09-07: three scoped reports at 203k to 231k against the full one at 248k; the floor is the instrument pages a verifier must re-fetch and grep, not the per-row sweep). Estimate before a wave, per work, research plus verification: an extras work about 450k end to end (2026-09-05); a lane-T typing work about 360k + 220k; a lane-A2 volume-space work about 380k + 380k (2026-09-07); a narrow grid ask 130k to 240k with no verifier tier (a grid row is a release fact the census and the count check verify, 2026-09-06). Offer "fewer verifiers" (only the verdicts carrying a structure claim or a retype, `R23` by the letter) as the lever; never "scoped verifiers". The models: Opus research; the verifier on whichever model fits the role best at the time (Sean, 2026-12-21, `R23` amended: a wave's verifiers were stopped mid-landing by the limit on one model; before that, Opus research and Fable verification, 2026-09-05), and the report says which it ran on; report per-agent usage at every wave landing. A wave of eight research agents with a verifier a file ran about 7M tokens (RM81 wave 3a: research 3.64M, verifiers about 330k each).

## When research is the wrong tool

If a question can be settled by a script — an audit class, a census delta,
`docs/rules.md` — settle it that way. Model tokens spent re-deriving what a
ledger record already states are wasted permanently (the hellsing/gintama
lesson: `A4`/`C2` re-derived from scratch). Research is for what only
sources can answer.

## Next step — offer it, don't assume it

Every recap in this section is a chat message with the baseline table in
it — the landing, the verify recap, the decisions. No table, no recap.

When a wave has landed and been checkpointed, report and ASK:

- Weight-bearing verdicts? → **step 3, Verify**.
- Otherwise → **step 4, Rule**: present the decisions Sean needs, each with
  evidence and a recommendation, then `/apply-batch`.
- More targets outstanding? → the next wave, WITH the usage report.

State which you are recommending and why. Sean should be able to say "yes"
rather than reconstruct the plan.

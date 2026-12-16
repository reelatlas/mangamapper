# The tidy's code half and the lessons check-in, as they ran (2026-12-16, the fourth sitting)

The plan and the briefs: `PLAN.md` beside this file. What I ruled on and what is mine
to answer: `docs/FINDINGS.md` ▸ "Tidy pass, 2026-12-16: the code half" (calls 30 to 33).

## The wave

| lane | role, model | calls | tokens | came back with |
|---|---|---|---|---|
| pieces | worker, Opus 5.5 | 20 | 0.18 M | 100 pieces ruled, every sha once, every quote checked by its script (`pieces.jsonl`) |
| audit | checker, blind, Opus 5.5 | 33 | 0.12 M | 42 rows over the twelve entries of 2026-12-16 (`audit.jsonl`) |
| lib | checker, Opus 5.5 | 69 | 0.17 M | 18 findings (`findings-lib.jsonl`) |
| scripts | checker, Opus 5.5 | 64 | 0.16 M | 18 findings (`findings-scripts.jsonl`) |
| tests | checker, Opus 5.5 | 50 | 0.24 M | 19 findings (`findings-tests.jsonl`) |
| builder T | builder, Opus 5.5 | 48 | 0.09 M | ten test fixes, three commits, two shown able to fail |
| builder S | builder, Opus 5.5 | 54 | 0.11 M | 23 of 24 rows, five commits, the bundles rebuilt |
| blind read of S | checker, blind, Opus 5.5 | 22 | 0.11 M | 18 rows, cases run against both trees, no fault |

Estimate 0.8 M for the five readers; they used 0.86 M. With the builders and the blind
read: 1.17 M, none of it on the session's model.

## What the session did with each lane

- **Pieces.** 37 are the fix or the build behind a lesson in the log, 14 a rule
  followed by the id its message cites, 18 a ruling or a label of mine. The worker
  called 31 `missing`, by its brief's "when in doubt, say missing": 29 are a fault a
  blind read found and a fix round closed, recorded in the run's own doc, which is
  the kit's T78 held again; 2 were lessons the log lacked and are written (builder
  P's read; the loop of twenty runs that ran no test).
- **Audit.** 7 homes held the whole rule, 14 the case and not the rule, 1 stood
  against its entry (the reading check does read one span itself). Each is filled or
  its line corrected in `830f523e`. The pattern: a run's record holds what happened,
  and the rule for next time stands in the kit or, for this repo's own rules, in a
  skill. One rule had neither and went into the add-rule skill.
- **Lib, scripts, tests.** 55 findings, each read at its line before it was sorted:
  34 fixed by the two builders (tests 10, lib 16, scripts 8), 7 on the roadmap
  (RM90, RM91), 2 put to me (calls 30 and 33; calls 31 and 32 came from the
  session's own reads), 12 read and left as they are with the reason in the
  findings file. Beside the 55, the session fixed two cases that ran on a clock.
- **One row left by builder S:** `heal-source-status.ts` still reads `--dry-run`
  itself, since it does not import the lib's client.

## The gate, three failures on load

| when (UTC) | load | what failed | what was done |
|---|---|---|---|
| 07:07 | 62 | the reading check's growth case: 222 times against a bound of 150 | the case counts the process's own CPU time (`6e9d943b`) |
| 07:27 | 74 | the converter's agreement case: 6,350 ms against the runner's 5,000 | waited for builder S's gate to end, ran again, passed |
| 07:40 | 145 | the same case: 6,937 ms | its clock set far off (`9e2f1097`) |

Five agents reading, two builders gating and the kit's own gate in another session
were on the machine. The kit's slot tool could not be used: the gate-first hook does
not see a project's gate run through it.

## The merge and the deploy

Builder T's three commits were fast-forwarded onto `main` (its gate passed on that
tree). Builder S's branch took `main` in its own worktree, the bundles were rebuilt
there (the shared fixtures had changed the lib's hash), the gate passed, and `main`
was fast-forwarded to it: `0013ed68`, then `9e2f1097`. The deploy and its read-back
are in `docs/STATE.md`.

## Two sessions, one tree

The session that carried this repo's lessons to the kit wrote in this repo's log
and state file while this one worked, then took its edits back out. Nothing was
lost. This session wrote those two files last, staged before each gate, and wrote
nothing in the kit.

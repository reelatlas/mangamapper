# Checker brief: a blind read of lane A, the resolver's holds (RM99 (a), `G58`)

**Goal.** Read one builder's change against what it was asked to do and against the rule it serves, and find the ways
it gives a wrong answer: a hold recorded that is not one, a hold that is one and is not recorded, debt hidden as held,
a held row that never clears, a count in the daily run's note that is not true.

**Ruled out.** You change no file and write no code; your report is your reply. You are told nothing of what the
builder said of its own work.

**Read, and nothing else of this run.**
1. `CLAUDE.md` (the hard invariants).
2. The rule: `docs/rules.md` ▸ `G58`, and the record itself in the branch, `scripts/ingest/lib/ledger/g.ts`.
3. What was asked: `docs/restructure/2026-12-19-rm99/briefs/builder-holds.md` (its goal, its "why", and the eight edits,
   each with what stood and what replaces it).
4. The change: in the repo at `/Users/sean/Projects/mangamapper`, `git diff 09134a54 worktree-agent-af8099755f54d43b4`
   (ten files). Read each changed function whole in the branch's tree,
   `/Users/sean/Projects/mangamapper/.claude/worktrees/agent-af8099755f54d43b4/`, with the code around it: the queue
   in `scripts/ingest/lib/anilist-refresh.ts`, every exit of `resolveSeries` and every caller of it in
   `scripts/ingest/lib/resolve.ts`, the block in `scripts/ingest/audit-discovery.ts`.

**The questions, each answered with the lines that decide it.**
- Trace one series through a day for each of the four holds and for a plain resolve: what is written to
  `ingest_anilist_media`, what the next day's queue does with it, what the audit lists. Say where the trace breaks.
- Which AniList id does a hold land on, and which id do the queue and the audit read for that series? Name every
  kind of series where they are not the same id, and what then shows.
- A hold whose series later resolves; a hold on content that then changes; a hold whose reason changes; a series
  with more than one resolve input; a stitched series. What does each leave in the two new columns?
- Is there any path on which a row is held AND counted resolved, or neither held, nor resolved, nor an error?
- Does every caller of `resolveSeries` other than the daily loop still behave as before (find them all)?
- The tests: for each new case, say what line it guards and whether a plausible wrong version of that line would
  still pass it. Name the case that is missing and matters most.
- The migration against the table as it stands (its creating migration and the one that added `resolved_hash`).

**Method.** Each finding with the file and line in the branch, the input that shows it, and what the code does with
it; a finding you could not show from the code is marked "suspected". Run the branch's unit tests for the two test
files if it helps (`npx vitest run <file>` from the worktree's root; it has its own install). No database, no
request to any outside service.

**Budget.** 45 tool calls.

**Safety.** The repo and the worktree are read and never written. Your own folder is
`/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/blind-read-holds/`: every scratch file goes there, by its absolute path. Nothing personal anywhere;
nothing posted.

**Reply.** The findings as a table first, most damaging first: the claim, the lines, the input that shows it, what
would fix it in a line. Then what you traced and found sound. Then ten lines: the answer (sound, sound with fixes,
or not sound), the three strongest findings, what you could not check without the database, your tool-call count.
American spelling.

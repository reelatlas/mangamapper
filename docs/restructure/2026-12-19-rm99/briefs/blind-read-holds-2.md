# Checker brief: the second blind read of lane A, the resolver's holds as rebuilt (RM99 (a), `G58`)

**Goal.** Read one builder's change, as it stands after a rebuild, against what it was asked to do and against the
rule it serves, and find the ways it gives a wrong answer: a hold recorded that is not one, a hold that is one and is
not recorded, real debt left out of the census, a hold that never ends, a count in the daily run's note that is not
true, a table the public could read or write.

**Ruled out.** You change no file and write no code; your report is your reply. You are told nothing of what the
builder said of its own work, and nothing of what an earlier reader said beyond what the rebuild's brief quotes.

**Read, and nothing else of this run.**
1. `CLAUDE.md` (the hard invariants).
2. The rule: `docs/rules.md` ▸ `G58`, and the record itself in the branch, `scripts/ingest/lib/ledger/g.ts`.
3. What was asked, in order: `docs/restructure/2026-12-19-rm99/briefs/builder-holds.md` (the first build), then
   `docs/restructure/2026-12-19-rm99/briefs/builder-holds-fix1.md` (the rebuild: it replaces where a hold is recorded,
   and lists ten edits). Where the two differ, the second stands.
4. The change as it stands: in the repo at `/Users/sean/Projects/mangamapper`,
   `git diff 09134a54 worktree-agent-af8099755f54d43b4` (two commits, thirteen files). Read each changed function whole
   in the branch's tree, `/Users/sean/Projects/mangamapper/.claude/worktrees/agent-af8099755f54d43b4/`, with the code
   around it: the daily loop in `scripts/ingest/lib/anilist-refresh.ts`; every exit of `resolveSeries`, `stampHeld`,
   `clearHeld` and every caller of `resolveSeries` in `scripts/ingest/lib/resolve.ts` and beyond it;
   the block in `scripts/ingest/audit-discovery.ts`; the migration; `scripts/ingest/lib/db.ts` for how a flag is
   filed and found.

**The questions, each answered with the lines that decide it.**
- Trace one slug through three days for each of the four holds, for a plain resolve, and for a hold that lifts: what
  is in `ingest_resolve_holds` each morning, what the daily loop does and counts, what the audit lists as debt and as
  held. Say where a trace breaks.
- Which series can a hold row leave out of the debt class? Name every way a series could be left out by a hold that
  is not its own, or stay in debt while its own hold stands. Slugs shared by two series, a series whose slug changed,
  a series that is stitched, a series with no slug: what does each do?
- The two days: what happens to a held series on a day the run's budget defers it, on a day the run fails whole, and
  on the third day. Is anything wrongly called debt, or wrongly not?
- `page_alias`: what exactly must be on file for it, who files that flag and when, and what happens to a slug whose
  flag is dismissed, missing, or of another source. Is any slug that threw before the change now silent?
- Every caller of `resolveSeries` other than the daily loop: does each still behave as before, and does each now
  write or clear a hold? Is any of those writes wrong?
- The migration: the table as made, against this project's rule that an internal pipeline table has row-level
  security, no policy, and no privilege for `anon` or `authenticated` (the project's default privileges grant a new
  table in `public` to both). Would the statement order leave it open for a moment, and does anything else need a
  grant to keep working (the service role the scripts and the edge functions use)?
- The tests: for each new case, what line it guards, and whether a plausible wrong version of that line would still
  pass. Name the case that is missing and matters most.

**Method.** Each finding with the file and line in the branch, the input that shows it, and what the code does with
it; a finding you could not show from the code is marked "suspected". Run the branch's unit tests for its test files
if it helps (`npx vitest run <file>` from the worktree's root; it has its own install), and try a mutant in a copy
in your own folder. No database, no request to any outside service.

**Budget.** 40 tool calls.

**Safety.** The repo and the worktree are read and never written. Your own folder is
`/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/blind-read-holds-2/`: every scratch file goes there, by its absolute path. Nothing personal anywhere;
nothing posted.

**Reply.** The findings as a table first, most damaging first: the claim, the lines, the input that shows it, what
would fix it in a line, and whether it must be fixed before this merges or can follow. Then what you traced and found
sound. Then ten lines: the answer (sound, sound with fixes, or not sound), the three strongest findings, what you
could not check without the database, your tool-call count. American spelling.

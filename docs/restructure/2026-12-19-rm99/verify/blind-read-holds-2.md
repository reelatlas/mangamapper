# Blind read 2 of lane A (043b3785), the report whole (2026-12-19; 21 tool calls, 148k tokens): sound with fixes

The agent's reply, whole, as it was returned (kept by the session; the agent writes no file).

**Second blind read of lane A (RM99 (a), `G58`), branch `worktree-agent-af8099755f54d43b4` at `043b3785`.** Verdict: sound with fixes. All paths below are under `/Users/sean/Projects/mangamapper/.claude/worktrees/agent-af8099755f54d43b4/`.

## Findings, most damaging first

| # | Claim | Lines | Input that shows it | Fix in a line | When |
|---|---|---|---|---|---|
| 1 | The held line's "since" date is the last renewal, not when the hold began. | `scripts/ingest/lib/resolve.ts:593` overwrites `held_at` on every held resolve; `scripts/ingest/audit-discovery.ts:157` prints it as "since". | ranking-kings, flag opened 2026-09-05: each morning's census reads "held: page_alias since" that day or the day before. | Print "last held <day>", or add a `first_held_at` column set on insert only, cheapest now while the migration is unapplied. The words are the fix brief's own (edit 7): one column in two senses. | Before merge |
| 2 | The line's closing clause is decided by `holdStands` alone, not by what the audit did with the series, so it is untrue in three cases, and those rows never end. | `audit-discovery.ts:157` against `:161`; the only deletes are `resolve.ts:754` and `:927`. | (a) A slug no series carries: the usual `adoption_held` (`scripts/ingest/lib/adoption.ts:49-61`) or a changed slug. It reads "no series (slug) … retries it daily" for two days, though the daily loop walks series only (`scripts/ingest/lib/anilist-refresh.ts:115-122`), then "no series … its series is listed as debt" for good. (b) A stitched series: not exempt and never resolved by slug in the daily loop, yet "retries it daily". (c) A hold written by refresh-afl on a changed page (`supabase/functions/_src/refresh-afl.ts:73`) for a series whose head hash is resolved: never queued (`anilist-refresh.ts:119`), so it lapses and reads "listed as debt" while the debt class lists nothing. | Build the clause from the same decision as `:161`: exempted; no series carries the slug; series not in afl mode; lapsed, and whether a debt line was in fact pushed. | Before merge (one line; a listing, so no count is wrong) |
| 3 | No test executes the line that takes a series out of `anilist_resolve_debt`. | `audit-discovery.ts:161`, inside `main()`; `scripts/ingest/lib/census-kinds.test.ts:67-76` only matches source text. | Mutant E, `if (inp.aflSlug && holds.has(inp.aflSlug)) continue;` (a hold never lapses, any mode exempt): 37 of 37 pass. Mutant J (the two closing clauses swapped): 37 of 37 pass. | Move the exemption and the line into a pure function in `lib/anilist-refresh.ts` (`P2`, `P5`) with four cases: afl and standing, afl and lapsed, stitched and standing, hold on another slug. | Before merge |
| 4 | The clear at the plain resolve's end is unguarded; it is the exit the fifteen sparse holds lift through. | `resolve.ts:927`; the only clearing case seeds `stitched: true` (`scripts/ingest/lib/resolve-holds.test.ts:97-102`), so it reaches `:754` only. | Mutant A (line 927 removed): 37 of 37 pass. Mutant F (line 754 removed) fails, as it should. | One case: a hold on file, a plain series, `pageEps: 12`, the row is gone. | Before merge |
| 5 | Renewal is unguarded; the two-day rule rests on it. | `resolve.ts:593`; `resolve-holds.test.ts:69-74` reads slug and reason, never `held_at`. | Mutant B (`ignoreDuplicates: true`) and B2 (`held_at` left out of the upsert): 37 of 37 pass. Either would make all eighteen debt again on day 3, every day. | In the renewed-hold case, seed the row with a fixed old `held_at` and expect it changed (no clock needed). | Before merge |
| 6 | `page_alias` cannot lift by the daily retry, and the three daily errors that were its only reminder are gone. | refresh-afl's batch is drawn from staged rows only (`supabase/functions/_src/refresh-afl.ts:33-40`); `stageAfl` files the flag (`resolve.ts:483`); only `scripts/ingest/refix.ts:36-58` re-fetches a flagged slug and dismisses. | The three slugs: the resolver re-reads the same September flag each day; if the site has since fixed the address, nothing notices. | The `page_alias` line names the flag's day and says a `refix.ts` run re-checks it; or a cadence for that run in the runbook. | Can follow |
| 7 | The flag test is looser than its cases prove. | `resolve.ts:606`. | Mutant C (no `series_key` filter, so any slug's open alias flag holds every unstaged slug, the first read's finding 3 again): 37 of 37 pass. Mutant D (no `source` filter): 37 of 37 pass. | Two cases: an open alias flag on another slug; an open `resolve`-source flag carrying `aliasServes`. | Can follow (C is cheap enough to ride with 3 to 5) |
| 8 | Suspected: a stale open alias flag turns a lost staging row into a quiet hold. | The edge path never dismisses an alias flag once the page stages cleanly again (`resolve.ts:482-490`, then `:525-535`); only refix does. | A slug staged, alias-flagged once, staged again, then its `ingest_afl_shows` row lost: "held: page_alias", no error. | Accept and write it down, or have `stageAfl` close its own alias flag on a clean stage. | Can follow |
| 9 | One missed day leaves no margin. | `anilist-refresh.ts:51-54`. | Held day 1 at 08:10:20, day 2 deferred or failed, day 3 renewed at 08:11:30: a census in that minute lists it as debt; if day 3's run is late, until it runs. | A margin on `HOLD_FRESH_MS` (for example 2 days and 6 hours), the rule's words kept; the number is the orchestrator's. | Can follow |
| 10 | A dismissed flag or any throw leaves the old hold standing for up to two days. | No clear on a throw (`resolve.ts:663`); `audit-discovery.ts:161`. | Day 1 held; day 2 flag dismissed, so the note lists an error while the census still exempts the series and says "retries it daily"; debt from day 3. | Covered by the fix for 2 if the clause reads the hold's age; else accept. | Can follow |
| 11 | Ship order is strict. | `clearHeld` runs on every completed resolve (`resolve.ts:754`, `:927`); the audit reads the table whole (`audit-discovery.ts:155`). | Bundles or a local script running before the migration: every resolve throws after its writes and `stampResolved`; `audit-discovery` dies. | Migration first, then all five bundles (`P3`), off refresh-afl's hourly minute. | At ship |
| 12 | The migration leans on default privileges for the service role, and `reason` has no check. | `supabase/migrations/20261219100000_anilist_resolve_held.sql:6-13`. | No `grant … to service_role` in the file; the vocabulary lives only in TypeScript, where `ingest_flags.kind` and `ingest_runs.source` have checks. | An explicit grant to `service_role`; a `check (reason in (…))`. | Can follow |
| 13 | A comment keeps the first design's words. | `scripts/ingest/lib/census-kinds.ts:15`: "on the content staged now". | A hold is no longer tied to content. | Reword. | Can follow |

## Traced and found sound

- **The four holds and a plain resolve, three days, slug carried by an afl-mode series.**
  - Morning 1: no row, the series is debt.
  - Run 1: queued (`anilist-refresh.ts:119`), held at `resolve.ts:662-665`, `681-684`, `693-695` or `805-806`, one row, tallied held and not resolved (`anilist-refresh.ts:138-139`).
  - Days 2 and 3: the row is renewed; the census exempts the series (`audit-discovery.ts:161`) and lists one held line.
  - Plain resolve: `stampResolved`, then a delete of no row, counted resolved, not queued the next day.
- **A hold that lifts.** The resolve runs to its end, the row is deleted, the hash is stamped, and the series is neither debt nor held (by reading; see finding 4).
- **Where the trace breaks.** A hold written for a slug the daily loop never calls (finding 2).
- **The note.** Resolved + held + deferred + errors = queued. A hold takes a budget slot (`anilist-refresh.ts:134`), errors do not, as before. The dry-run note carries no held clause. No reader parses the note's words (grep of scripts, `_src`, the runbook and the skills).
- **Who a hold can exempt.** Only an afl-mode series carrying that exact slug. `series.afl_slug` is unique (`supabase/migrations/20260822150000_series_own_slug.sql:6`), so two series cannot share one. A changed slug, a stitched series and a series with no slug are never exempted by any hold. `refreshStitchedVolatile` touches no hold.
- **Debt hidden.** I found no lasting case; the worst is the two-day lag of finding 10.
- **Slugs that threw before.**
  - No `source_map` row or id: still throws, new words.
  - No staged page and no open alias flag: still throws.
  - AniList media not staged: still throws.
  - Newly quiet: only a slug with an open afl `parse_integrity` flag carrying `aliasServes` (and finding 8's edge).
  - A dismissed flag, an afl flag with other detail (backfill's `mismatches`), or none: throws. Mutant G fails as it should.
- **Other callers.**
  - `rebuild.ts` skips unstaged slugs.
  - `backfill.ts` does not resolve a slug held at staging in the same run.
  - `refix.ts`, `heal-source-kinds.ts`, batch19 and the history scripts read `episodes` and `flagged` as before.
  - Each now writes or clears the hold of the slug it resolved, which is right.
- **The migration.** Row-level security on, no policy, all revoked from `anon` and `authenticated`; text key, so no sequence to grant.
- **The ledger sentence.** Word for word as edit 9 asks; the enforcement names and `amendedOn` are as asked.

## Ten lines

1. Answer: sound with fixes. The writer, the clear, the exemption, the loop's counts and the migration do what the two briefs ask.
2. Strongest 1: the census line dates every hold "since" its last renewal (finding 1).
3. Strongest 2: the line's closing clause is false for holds on slugs no series carries, on stitched series, and on unqueued series, and those rows never end (finding 2).
4. Strongest 3: seven of eleven mutants pass all 37 cases. The missing case that matters most is the audit's exemption line, which no test executes (finding 3); next the plain-exit clear and the renewal (4, 5).
5. Before merge: 1, 2, 3, 4, 5. At ship: 11. The rest can follow.
6. Not checked without the database: how many hold rows of each kind will land, and how many open `adoption_held` or `match_ambiguous` flags will become "no series" rows.
7. Not checked without the database: whether the three alias flags' detail holds a non-null `aliasServes` (a title-only mismatch can file null and would still throw), and how many stale open alias flags sit on staged slugs (finding 8).
8. Not checked: the table's real grants once made, and whether `supabase db push` applies the file in one transaction. If it does not, the table is open to `anon` and `authenticated` between the create and the revoke; it is empty then and holds slugs and reason words only.
9. Not run: the full gate, `tsc`, the bundles. The three test files pass 37 of 37 in my copy; the worktree was left clean. Mutant outputs are in `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/blind-read-holds-2/mut/`, script `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/blind-read-holds-2/mut/run.sh`.
10. Tool calls: 21 of 40.

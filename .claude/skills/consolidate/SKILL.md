---
name: consolidate
description: "Step 6 of the data cycle (P1), the systematic pass after a batch: writer sweep, healers, census, docs, save point. Use after a batch is applied, or when Sean says consolidate; `deep` adds a full-catalog rescan against current rules and is required when a ledger record's enforcement site changed since the last save point. Not for applying verdicts (apply-batch), not for adding a rule (add-rule), and not the kit's code tidy."
argument-hint: '[empty | deep]'
---

# /consolidate — step 6 of the data cycle (`P1`), systematized

Rewritten 2026-08-26 (restructure T3.3) around the cycle and the mechanical
checks that now exist. The principle is unchanged: rules live in shared lib
code (`P2`); rulings are typed records (`lib/rulings/`); audits verify
OUTCOMES (`P5`); incomplete inputs degrade gracefully (`P6`); nothing
reaches Sean unresearched (`R1`). What changed: most of what used to be
judgment is now a script, and the skill says which.

Two modes:
- **`/consolidate`** — the standard pass: steps 0–8.
- **`/consolidate deep`** — adds step 9 (full-catalog rescan against current
  rules). Deep is REQUIRED — not offered — when step 0 reports that any
  ledger record's ENFORCEMENT SITE changed since the last save point
  (`P21`/`P22`): a gate change plausibly invalidates prior per-series
  decisions. Say so when it triggers.

## 0. Read STATE, run the system census

- Read `docs/STATE.md` FIRST. It is the claim to verify; the conversation
  is not.
- `npm run system:census` — ledger + citations, unpaged selects (`P32`),
  one-hop cases, rosters, rulings index, generated docs fresh, edge
  lib-hash (`P4`). **Red is blocking.** A red
  here is a broken link in the reference system, not a data problem — fix
  the link (or the record), never work around it.
- Deep trigger: `git diff <last-save-point>..HEAD -- scripts/ingest/lib/`
  touching a file named in any ledger record's `enforcement` = deep.
  READ the diff before declaring deep (2026-09-07): the ruling MAPS under
  `lib/rulings/` are named as enforcement sites too, so a sitting that only
  ADDED ruling entries trips the file-name check — entries are rulings, not a
  gate change (P21 is about gate code invalidating prior decisions). Deep when
  gate CODE moved; standard when only entries did — and say which.
- When a deep is owed, run it before the next wave, not after three (2026-09-06,
  §12.147): a deep after a week of gate changes took one evening of script
  work and no research tokens.

## 1. Writer-consistency sweep — mechanical

- `npx tsx scripts/restructure/unpaged-selects.ts` (already in step 0):
  every catalog read goes through `selectAll`.
- Every writer goes through the shared gates: episodes via
  `filterEpisodeRows` (`N13`/`T6`/`G53`), anchors via `syncAnchors` /
  `applyMuFrontier` / `applyContinua` (`A24`, `G32`, `G22`), totals via
  `applyEpisodeFloor` (`N1`), source status and totals through `mangaStatusFor`
  on every resolved path (`G61`). A NEW writer found without gates is wired
  through the lib, never inline (`P2`). Repairs on derivation-tier rows flip
  the source to manual (`P8`).

## 2. Lib → edges (`P3`)

If step 0's edge-hash line was red or any `scripts/ingest/lib/` file
changed: `npx tsx scripts/ingest/build-functions.ts`, deploy EVERY bundle
(refresh-afl/afg/anilist/mu/discovery — every file under `_src`). The hash proves the bundles are current; that
they are DEPLOYED is read, never assumed.
- **In a worktree, `npm ci` first** (kit:K183): without it the rebuild names every module by another path (702
  lines on 2026-12-17). `git diff --stat supabase/functions` before the commit: a lib change moves about one line a
  bundle, its lib hash, unless its code is bundled; that one line still means every function is deployed.

- **The bundles are rebuilt last, after every edit under `scripts/ingest/lib/`, its tests included** (2026-12-13):
  the lib's hash reads the test files too, so one line fixed in a test after a build made the system census
  fail "edge bundles: lib-hash STALE" with no bundle's code changed. Since 2026-12-16 the hash leaves out test files
  (R30 call 15) and `lib/fixtures/` (call 32), which no bundle imports (`scripts/ingest/lib-hash.ts`); rebuilding last
  still costs nothing. The system census runs before a deploy.
- **Since 2026-12-13 a push deploys no function: the command below is the one route** (RM43 closed: Lovable
  disconnected and revoked; the push of 07:29:40 UTC was followed by no deploy). Order: the migrations
  (`supabase db push --remote --dry-run`, then `--yes`; `--include-all` for one dated before the last applied),
  the deploy command, one real run read back (`select public.invoke_edge_refresh('refresh-mu');` through
  `supabase db query --remote --yes`, then its `ingest_runs` row), then the push. How it stood before is the
  record in `docs/architecture.md` §5 "How a bundle reaches production".
- **The command** (from the repo root, the project linked): `npm run deploy:functions`
  (`scripts/ingest/deploy-functions.ts`). It reads `cron.job` on the linked project at that moment and refuses while
  a run fires from 3 minutes ahead to 4 minutes back (a deploy landing in a run kills it, §12.155), then runs
  `supabase functions deploy --remote --yes` for every folder under `supabase/functions` but `_src`; a schedule it
  cannot read refuses the deploy. `npm run deploy:functions -- --check` says whether now is clear and deploys nothing.
  Refused: wait the minutes it names and run it again; never the bare CLI command around it (2026-12-19: a deploy that
  read the clock thirty minutes before landed at 20:40; the AFL run of that minute survived by luck, run 4608).
- **Before a deploy that tightens what a function requires, read that the deployed project holds it** (`P41`,
  2026-12-08): a function with no `CRON_SECRET` refuses EVERY call, and a refused call writes no `ingest_runs` row,
  so a stopped refresh is silent there. `supabase secrets list --remote=ysjnqbnbtftjdepovpkt` must name
  `CRON_SECRET`, and Vault must hold the caller's copy (`select name from vault.decrypted_secrets where name =
  'edge_cron_secret';` is one row). The list shows a digest, never the value, so that the two are EQUAL is proven
  only by the read-back. After the deploy, read one cron call back (or wait for the hourly call at :40 and read its row): `select public.invoke_edge_refresh('refresh-mu');`
  (a real refresh run, off its schedule: its batch is at most 20 stale rows and most runs change nothing), then
  the newest row of `net._http_response` is 202, the call accepted and its run handed to the background (200 before
  RM42 of 2026-12-16, whose handler answered only at the end; 401: Vault's `edge_cron_secret` is not the function's
  secret; 503: the function has none), and the run's `ingest_runs` row closes when its work ends (refresh-mu's runs take 33 to 44 s).

## 3. Staging freshness

Parser changed (`lib/afg.ts`, `lib/wikipedia.ts`, `lib/afl.ts`)? Run the
event healer named in `scripts/ingest/rosters.ts` (`afg-restage.ts` — no
refetch) so staging never holds output a current parse wouldn't produce
(`G44`).

**A run that ends `ok` is read by its note, not its status** (2026-12-19, `G58`): refresh-anilist ended ok every day
with the same three errors in its note and the same fifteen series "re-resolved", none of them ever stamped: holds
the resolver makes by rule, counted as work done. Read the last ten notes of each cron side by side; a number or a
name that repeats every day is a state nobody named.

**A cron that reports ok every hour with CONSTANT counters is a rotation stuck
on one batch** (2026-09-07, `G9` amended): refresh-afl logged fetched 20 /
unchanged 17 / flagged 3 / changed 0 every hour for ten days while 306 of 327
active pages sat at 2026-08-22 — an unchanged or held fetch never moved
`fetched_at`, so the same twenty oldest pages led the queue every hour. The run
log cannot show this; read the STAGING's `fetched_at` distribution (`afl_page_stale`
in the census is the outcome check). The same shape can hide in any
oldest-first puller: check `changed_at` vs `fetched_at` by day when a source
"never changes".

## 4. Healers — `npm run heal`

- **A healer whose real run writes what its dry run did not, run after run, is two writers of one row** (2026-12-19,
  `I45`): `sync-related-works` read 1 updated on every real heal for a week and 0 on every dry run, because
  `sync-watch-order`, which runs before it and writes nothing on a dry run, rewrote one adopted row from its fractional
  and the second writer put the ruling back. Compare each healer's dry-run line with its real line, and read its note
  over its last runs (`select note from ingest_runs where note like '<healer>%' order by started_at desc`); the fix is
  one derivation both writers read (`P2`), proven by the row's hash before, between and after the two.

- **The flag cleanup's real line is read beside its dry line** (2026-12-21, `G3`): `afg-continua-apply.ts` and
  `audit-manga-coverage.ts` have no dry run, so the flags they file exist only in a real heal, and `cleanup-flags.ts`
  dismissing in a real run what its dry run did not see is a writer filing what the cleanup takes for a copy. From
  2026-12-13 the continua writer filed once a condition and the cleanup dismissed once a kind: eleven flags filed and
  dismissed by every heal, six of them findings that never stood in the open queue. What makes two flags one finding
  is `lib/flag-identity.ts`, read by both; `flag_dismissed_again` is the outcome check and MUST be 0.

- **An EVENT roster script runs only on its trigger, after you have READ it, `--dry-run` first** (`P40`): the full trap is in the apply-batch skill ▸ "Traps this pipeline has actually hit".

Runs the HEAL roster's standard entries in order (`P20`; `npm run heal -- --list` prints them). Event
healers are listed by `npm run heal -- --list`; run one only on its trigger.
If numbering/type rulings changed: re-run `resolveSeries` for the affected
series (stale-zone healing).

## 5. Census — `npm run census`, then triage by rule

`audit-ui-truth.ts` (every class), `verify-series-display.ts --all`,
`audit-afg-structure.ts`, `audit-discovery.ts`. Then:

- **`ruling_violation` MUST be 0** (`P18`) — a writer bypassed a gate or a
  healer has not run; fix the writer, never the data alone.
- `anchor_nonmonotonic` / `anchor_beyond_chapter_space` / `anchor_on_noncanon_row`:
  each hit is a triage fork (`A6`, `A19`/`A20`, `N28`), never left
  unexplained and never auto-deleted.
- `anchor_beyond_display_total`: count-space value in a number-space
  instrument (`N22`/`N23`) — convert, never leave standing.
- `read_from_off_list` MUST be 0 (`R32`: a stored source names a kind or a word outside its list).
  `researched_list_without_read_from` is a queue (lists written before the writer's gate of 2026-12-17; the
  back-fill and each apply work it off); `read_from_outside_register` lists a cited site with no record (add
  the record, `docs/runbook.md` §7); `read_from_word_unused` lists a registered kind no row holds.
- `continue_offwalk_healer` MUST be 0 (the coverage healer has not run);
  `continue_offwalk_curated` is Sean's queue — a curated continue the walk
  disagrees with (`C2` amended 2026-09-07), listed with the proposed value.
- **The census by class is kept with the pass, and the next pass diffs against it** (2026-12-21): the last file is
  the newest `docs/restructure/*/census-by-class.txt`. `grep -hE '^[a-z_0-9]+: [0-9]+ +\[' <the census output> | sed -E
  's/ +\[/ [/' | sort > docs/restructure/<this pass>/census-by-class.txt`, then `diff` the two: every line that moved is
  a delta to explain, and a non-zero class in neither pass's record is read to its rows. Until this file existed the
  comparison leaned on the counts a changelog entry happened to name, and `episode_date_off_window` stood at 3 through
  several passes with no doc naming it (a series start stored from an episode-0 extra that aired after the series).
- Compare every class to the previous census and explain each delta
  (`P17`). A class that moved without an explanation is an unshipped bug.
  **Read every NON-ZERO class, not only the watched ones** (2026-09-04:
  `episode_date_off_window` stood at 1 for three days — fist-of-the-blue-sky's
  end date was the 1984 Fist of the North Star's — because the grep only
  covered the classes a wave was expected to move). A standing non-zero class
  is a finding until it is explained or queued by name. An explanation carried from an earlier pass is not one:
  a must-be-zero class above zero for more than one pass is read to its rows and their writer before it is carried
  again (`anilist_resolve_debt` stood at 17 to 18 for a week as "read at RM19", and none of it was debt, 2026-12-19).
- Review-queue classes (`special_numbered_unreviewed`, `fractional_unmodeled`,
  `asterisk_unreviewed`, `mu_pin_unverified`) are Sean's: list them,
  RESEARCH each item first (`R1`, `R3`), present verdicts with context.

## 6. Ledger and rulings

- A new RULE → `/add-rule` (`P31`), never a doc paragraph. A new RULING →
  a `RulingEntry` with its reason in the right `lib/rulings/` map (`P29`).
- `npm run ledger:docs` regenerates `docs/rules.md` and `docs/rulings.md`;
  the system census refuses stale generated docs.
- The changelog (`docs/changelog.md`) gets a numbered §12.N entry; a rule
  ratified in an entry MUST also be a record.

## 7. Frontend contract

- Episode-level display reads only the hydrated series (`P37`); incomplete
  data degrades gracefully (`P6`), never NaN.
- The Profile's `gate:` line (`CLAUDE.md`), every step (`P27`). Regenerate
  `src/integrations/supabase/types.ts` after any migration: `supabase gen types --remote --schema public >
  src/integrations/supabase/types.ts`, then `npx tsc -b --noEmit` (the tidy of 2026-12-19 found it last made 2026-12-10,
  six migrations behind).

## 8. Save point — write STATE last

- `docs/STATE.md`: phase, track/piece, cycle step, last save point, next
  action, what awaits Sean, open sidecars. Memory points here; do not
  restate the position elsewhere.
- Commit whose message reads as the ruling record (rule ids, witnesses,
  census delta); push to main.
- Report the census delta and anything awaiting Sean as explicit open
  decisions.

## 9. Deep rescan (deep mode)

Re-evaluate existing data against CURRENT rules, ahead of drift.

- **After an amendment** (`P38`): the replaced clause is in `retiredPhrases`
  before the commit (ledger-check is the gate — no second grep here), and
  `P23`'s read-list for that rule is the RULINGS MAPS that cite its id (their
  reasons re-read against the amended statement), not a free-form sweep;
  `annotation_contradicts_row` must be 0.
- **Notes are precedence, not blindfolds** (`P23`): rulings, suppressions,
  overrides and "don't touch" notes are scanned and re-checked — no longer
  valid → bring to Sean with evidence; clear-cut under a live rule → apply,
  update the record's reason, REPORT; ambiguous → research, verdict.
- **Stale cleanup** (`P24`): dead constants, rulings pointing at rows that
  no longer exist, orphaned staging, resolved-but-lingering flags. Every
  deletion listed. `retiresWhen` conditions in `docs/rulings.md` are the
  worklist — check each.
- **Permanence tiers** (`P25`, built 2026-08-26): two-level deep. A
  routine deep SKIPS series in `lib/rulings/permanence.ts` (LOCKED —
  Sean-signed); a rule-change deep (step 0 reported an enforcement site
  changed) never skips them. Every writer still runs on locked series;
  `permanence_violation` (a locked series with anything open) is the
  outcome check and MUST be 0. `permanence_candidate` is Sean's signing
  queue — list it, never sign for him.

## 10. Close the loop — capture (`P29`)

For each finding: name its durable home — ledger record + gate + audit
(`/add-rule`), a `RulingEntry`, a research-agent trap, an apply-batch trap,
a skill fix + changelog entry. A rule cited in `docs/rules.md` with an empty
audit-class cell is still costing model attention — say which ones this
pass touched. Report the cycle position plainly: which step is next.

# Operations runbook

How the data system is operated: what pulls, what refreshes, what heals,
what audits, and how a new source enters. Rules are cited by ledger id only
(`docs/rules.md`, generated); the architecture is in `docs/architecture.md`;
history is in `docs/changelog.md`.

All scripts run as `npx tsx --env-file=.env.ingest scripts/ingest/<script>.ts`
from the repo root (`.env.ingest` = `SUPABASE_URL` + `SUPABASE_SECRET_KEY` +
`INGEST_CONTACT`, the contact every request carries, without which no request
is sent (`docs/architecture.md` §5), plus the source keys the Access table
names; gitignored; the Supabase pair regenerated via `supabase projects api-keys`).

---

## 1. The freshness map (pull → fresh → canonical, as of 2026-08-25)

| Source | Event pull (new data enters) | Scheduled freshness | What reaches canonical | Gates on the way in (ledger ids) |
|---|---|---|---|---|
| **AFL** | `backfill.ts` (full sweep / new sources via the checklist, §7); a page for a series the catalog already holds ADOPTS it by identity behind the span gate (`I44`, `lib/adoption.ts`) | `refresh-afl` hourly :40, ≤20 stalest, 6-day window | episode rows + types via `resolveSeries` | `G8` alias defense · `G6` table/Quick List · `G10`–`G13` diff/empty/sparse/count holds · `I11` dispositions · `N1` episode floor · `N18` per-series episode rulings (every episode writer) · `T6` type overrides · `N3` community count |
| **AniList** | staged inline by every chain walk / match; `refresh-anilist.ts` (event, `G58`: the local form of the daily loop — the catch-up after `anilist-restage.ts` or any MEDIA_FIELDS change; `--all` resolves every series once); `discovery-stage.ts` (event, `I42`: stages the halo — unowned TV-shaped story relations of owned entries, SEQUEL chains walked, budgeted; staging only) | `refresh-anilist` daily 08:10 UTC, full batched sweep | series metadata + totals; stitched series and series with no AFL page via `refreshStitchedVolatile`, which writes the source status and the chapter and volume totals from the row's head before its stamp (`G61`) | `I7` naming authority · `T21` derivative-manga · `I21` ownership guard · `I34` stitched-series guard · `I36` source-scope · `N1` episode floor · `N26` chapter floor · `G61` the source status and the totals on every path that stamps resolved (CANCELLED reads Discontinued, `T22`) |
| **AniList rankings** (`G60`, 2026-09-05) | `discovery-stage.ts --rankings` (event: the eleven ranked lists — the manga / novel / other partition, `T31`) | `refresh-discovery` weekly Sun 10:30 UTC — the rankings snapshot + the halo staging, budgeted | NOTHING — staging only (`ingest_anilist_rankings`, kept as history); the census reads the latest snapshot into `seed_candidate` | `G60` reader, never authority · `I21` ownership · `I42` the halo owns related titles · `R4` · `G58` budget |
| **AFG** | `afg-backfill` (`--force` after parser changes); `afg-expansion` / `afg-extend` for structure; `afg-continua-backfill` (campaign) | `refresh-afg` daily 09:20 UTC, ≤25 stalest, 13-day window | chart anchors via shared `syncAnchors` (registry-first); continua frontiers + volume boundaries via shared `applyContinua`; expansion/extension structures | `A20` derived monotonicity · `A21` start-sanity · `N16` ±12 alignment · `N28` chapter-space gate · `A5` D4 (A1 at the AFG writers) · `G23` continua identity guard · `A24` anchor tier precedence · `A25` curated-consistency · `A48` no anchor removed without a flag · `I25` ±2 finalize · `I20` ruled splits · `I3` registration tiers · `N12`/`N15` per-source numbering · `V5`–`V7` boundary identity/space/absent-only · `V8` volumes-staleness event · `G26` CONTINUA_SUPPRESSED |
| **MangaUpdates** | `mu-backfill` (universal — every manga behind a canonical series) | `refresh-mu` daily 09:50 UTC, ≤20 stalest, 7-day window | `latest_known_chapters` via `bestLatestKnown`, frontier anchors, status-conflict + edition-divergence + out-of-space flags — all via `lib/mu-frontier` | `I6` MangaDex-bridge identity · `G31` MU frontier · `G32` D1 gate stack · `G33` sibling-scope ceiling · `N28` chapter-space gate · `G34` airing-pin · `G35` scope-consumed · `G36` A1 at the MU writer · `G37` MU_FRONTIER_SUPPRESSED · `A26` pin-episode redundancy · `A24` curated precedence · `N26` chapter floor · `N27` bestLatestKnown · `N23` same-edition band · `G38` mu anchors re-derived · `G39` universal targets · `G41` status cross-check · `G42` MU hash |
| **Wikipedia** | `volumes-backfill` (event: volumes-staleness flag from `syncAnchors`); `wiki-episodes-backfill` (episode titles/dates, fractionals) | none — boundaries static once printed | `volume_boundaries`; episode rows (fill-only); `ingest_fractionals` | `G43` page discovery · `V1` monotonic starts · `V5` own page · `V6` numbering space · `G44` episode-list locks · `G45` fill-only · `G46` fractional staging · `G55` series window (a row dated outside the series' run is refused — the namesake lesson) |

**AFL rotation outcome check (2026-09-07, `G9` / `G47` amended):** `afl_page_stale` in the UI-truth census — an ACTIVE page not fetched for 8 days means the hourly rotation stalled. An unchanged or held fetch now moves `fetched_at` (lib/resolve.ts#touchAflFetched); before the fix the same twenty oldest pages led the queue every hour for ten days while the run log read healthy (constant counters were the tell). A backlog drains at 20 pages an hour.

Rules: `G47` freshness map · `G49` inline upkeep · `G29` validation tier is
event-driven.

## 2. Refresh cadence (implemented 2026-08-23, ratified by Sean; re-tune freely)

The knobs are one-line cron edits plus the staleness window and batch
constant in each function.

| Function | Schedule | Batch | Window | Notes |
|---|---|---|---|---|
| `refresh-discovery` | weekly Sun 10:30 UTC | 11 ranked lists (~36 requests; a partition of AniList's sources — manga / novel / other, `T31`) + ≤150 halo candidate media | — | staging only (`G60` / `I42`); a deferred list or candidate leads the next run |
| `refresh-anilist` | daily 08:10 UTC | full catalog (~14 batched requests over all series + components) — the same lib loop as `scripts/ingest/refresh-anilist.ts` (`lib/anilist-refresh.ts#refreshAniList`) | — | every payload staged; a series whose resolve inputs' structural hash ≠ `resolved_hash` (the hash it was last resolved from) is re-resolved — airing / upcoming first, then the oldest resolve — under the budget (40 / 110 s); a restage leaves a resolve debt: run the local form the same day; `anilist_resolve_debt` must be 0 (`G58`) |
| `refresh-afl` | hourly at :40 | ≤20 stalest pages | > 6 days | edge wall-time limits forbid one big sweep; small batches cycle the catalog inside a weekly cadence; most runs no-op |
| `refresh-afg` | daily 09:20 UTC | ≤25 stalest pages | > 13 days | pages cycle ~biweekly, matching AFG's editorial pace; changed pages re-sync anchors via `syncAnchors`, which also fires the volumes-staleness event |
| `refresh-mu` | daily 09:50 UTC | ≤20 stalest staged MU rows (`BATCH = 20`) | > 7 days | ~1.5 s API spacing; hash-gated on acted-on fields; inline upkeep on change: latest_known (publishing only), frontier re-derivation, manga-status cross-check |

Mechanics (pg_cron → `invoke_edge_refresh` → pg_net, Vault secrets,
generated bundles) are architecture — see `docs/architecture.md` §5.

Event triggers (not scheduled): `mu-backfill` on new-series ingestion;
`volumes-backfill` on the volumes-staleness flag; the stitcher on flags after
refreshes (weekly manual or watcher until AniList stabilizes);
the alias-corrupt pages hold at the writer (`G8`, parse_integrity flags — `audit-titles` was RETIRED 2026-09-05, `P40`; the manual exclusions are asserted by `assert-overrides#assertDispositions`); new-show discovery from AFL's
index (`backfill.ts`, occasional — the hourly function refreshes known pages
only).

Operating constraints: `G16` etiquette (delay, UA, credit; fixed intervals,
never randomized) · `G15` conditional GETs · `G29` validation tier is
event-driven · `G28` restage from raw after a parser change · `P3` lib →
edges.

## 3. The research tier (ruled 2026-08-23, amended 2026-08-24/25)

What reaches Sean is a cited verdict (`R1`). The workflow is the data cycle
(`P1`): `/research-batch` → `verdict-verifier` → Sean rules → `/apply-batch`
→ `/consolidate`. Curated results land as durable data — manual-tier
anchors, scope rows, `EXTRAS_ADOPTED` entries, `EPISODE_TYPE_OVERRIDES`,
annotations — all surviving refreshes.

- Research protocol: `R1`–`R31`, id R‑9 unassigned (research-first `R1`, 2+ sources `R3`,
  cross-check-only sources `R4`, fan threads `R5`, MediaWiki API `R6`, full
  record `R8`, repairs explicit `R12`, honest gap `R13`, numbering
  conversion `R18`, never index-join `R20`, verdict shape `R21`,
  verification `R23`–`R26`).
- Position & continue-read, as one unit: `A4` coverage = max · `A8` END =
  running order · `A31` re-use never anchors · `A32` anchors never encode
  resume · `A2` cameo/sliver · `C1`–`C5` continue regimes · `C6`
  continue_kind · `C7` curated continues survive.
- Rearranged zones / anchored row-less / relocated openers: `A3` exact
  adaptation anchors · `A7` zone-acknowledged · `A19` render as stored ·
  `A41` ruled reorders · `A42` row-less anchors synthesize · `A12` relocated
  openers · `A17` backwards-jumping successor · `A15`–`A16` derived starts ·
  `A18` reorder regime.
- Count-vs-number and totals: `N22` chapter-number space · `N23` same-edition
  band · `N24` effective total.
- Volume boundaries: `V1` monotonic starts · `V2` boundary heal · `V4`
  partial tables never totals.
- Exact record / start sanity: `A14` exact record outranks derivation ·
  `A13` display = first chapter · `A21` start-sanity guard · `A22` block-end
  anchors deprecated.
- Post-batch: `P19` whole-series verifier · `A26` MU pin redundancy · `A39`
  >12 canon gap = research target (the rolling work-list) · `P8` repairs at
  the manual tier · `T6` retypes via overrides · `N1` EXTRAS_ADOPTED.

## 4. Maintenance audits (run after any batch; all idempotent)

`audit-manga-coverage` (self-healing: frontiers + latest_known +
cross-checks), `reconcile-structure` (episode floor + late-airing entries),
`audit-ui-truth` (read-only since RM58, call 12 of 2026-12-12: what the card
actually renders; its one former write, `asterisk_review = 'pending'` on an
annotated series with none, is the standard healer `heal-asterisk-review.ts`),
`audit-afg-structure` (AFG cross-check + `--register`), `cleanup-flags`
(dedupe). Shared rule logic lives in `lib/` only — scripts and edge functions
consume the same functions, so a rule fix lands everywhere at once.

The classes' predicates are pure functions in `lib/census-checks.ts` and
`lib/census-map.ts`, each with its test; `audit-ui-truth` only reads the
database, hands the rows to them and prints.

Every class `audit-ui-truth` prints carries its kind from
`lib/census-kinds.ts` (violation, queue or listing); its closing lines total
each kind, and a class with no kind fails the run by name (RM58 fix 6a).

Rules: `P5` audits verify outcomes · `P2` rules live in lib · `P17` every
census delta explained · `P18` ruling_violation = 0 · `P20` healers
idempotent + rostered.

## 5. Script list — the rosters ARE the list

`scripts/ingest/rosters.ts` is the inventory (T2.4, `P20`/`P33`): every
script under `scripts/ingest/` is on the PULL, HEAL or CENSUS roster (with
`when: 'standard'` or an `event` trigger), in LIB_SUPPORT, or in
`history/` (`P34` — one-shots whose rulings were extracted to
`lib/rulings/applied/`, never run again). The system census refuses an
unlisted script. `npm run pull` / `npm run heal` / `npm run census` run the
standard entries in roster order and stop at the first step that does not
exit 0 (`P42`); `npm run heal -- --list` prints the
event healers and their triggers.

A dry run (`npm run heal -- --dry-run`, RM67, 2026-12-12) writes nothing. Each
standard entry says whether it has a dry run (`dryRun`: `reads-flag`,
`read-only`, or `none`). An entry with `none` is refused by name in the output,
never run; today that is the four pull sweeps, `afg-continua-apply.ts` and
`audit-manga-coverage.ts`. Every other entry gets `--dry-run` and
`INGEST_DRY_RUN=1`. Under either one, `lib/db.ts` builds a client that refuses
every method but GET and HEAD (`lib/dry-run.ts`), opens no `ingest_runs` row
and files no flag. So a write a script forgot to guard comes back as an error
and never reaches the database. The same holds for any script run by hand
with `--dry-run`.

Healers added since the restructure phase (2026-08-26), all standard:
`heal-source-kinds.ts` (`T25` — source_type re-derived from staging), `heal-source-status.ts` (RM79, `T22` / `G61` — the source status and the totals over standing rows, the totals left out by `--status-only`), `heal-names-origins.ts` (RM59 — the romanized title and both origins re-derived from staging),
`heal-retired-continue-kinds.ts` (`C6` — a curated continue on a retired kind restamped `walk`; runs after `heal-coverage-continues.ts`),
`assert-overrides.ts` (`T6` types, `T26` annotations with `origin`
reconciliation, `A44` anchor suppression, `G53` dates, `G54` order gate,
`T27` standings), `heal-format.ts` (`T29` — episodes.format),
`heal-asterisk-review.ts` (`A43` — `asterisk_review = 'pending'` on an annotated
series with none, moved out of the census by RM58 call 12), plus the event
healers `anilist-restage.ts` (any MEDIA_FIELDS change in `lib/anilist.ts`) and
`heal-continua-boundary-source.ts` (`V7`, once after the RM58 fix-2 deploy).

`convert-episode-chapters.ts` (RM78 step 2) is an event entry of the HEAL
roster: once, after the `episode_chapters` migration is applied and I have read
its `--dry-run`. A list is written whole or waits whole for step 3, with one
reason. The dry run shows the converted lists and their rows (by extent, writer
and certainty), the waiting lists by reason and by writer, examples spread
across each class with a shared chapter's partner sentences, the lists the two
passes split differently, DESIGN §1's three figures with the difference, the
tallies, and the checks. `--apply --expect-rows N` writes `episode_chapters` and
its `ingest_runs` row and nothing else. It is refused unless it computes exactly
N rows, while the table holds a row, or on any failed check. Both flags together
are refused, and so is neither.

Its top-up (RM78 step 3), `convert-episode-chapters.ts --top-up`, runs once the
`replace_episode_chapters` migration (20261216100000) is applied, whenever the
converter learns lists the table does not hold yet: a narrowed rule, or a
sentence the cron rewrote. `--top-up --dry-run` holds the same checks, reads
the whole of `episode_chapters`, and prints the counts (held the same, not held
yet, held otherwise), every list not held yet with its sentence and rows, every
list held otherwise with its stored rows beside the computed ones, and every
held position the converter now leaves waiting or no longer sees, with its
stored rows, today's sentence and the wait reason (named, never written or
stopped on: their reading is step 3's); a position whose every row carries a
`verdict` was written from a reading, not by the converter, and is only counted
in a line. It ends with the exact apply line:
`--top-up --apply --expect-rows N --expect-lists M --expect-plan H`, `H` a hash
of every list it would write, every column of every row, and the ids of the
stored rows each replaces. That line writes only the lists not held yet, each
whole, through the one writer of a position's rows
(`lib/episode-chapters-write.ts#applyPlan`), under one `ingest_runs` row, and is
refused when a count or the hash differs (a sentence or a stored row changed
since the dry run). It never replaces: a list held otherwise stops the run, dry
or not, and `--replace` is refused.

Since RM78 step 3's rules 27 to 33 (builder P), both modes convert with the
converter's second round, so the top-up's "not held yet" holds the lists it
settles (391 of the 603 plain lists, read offline on the dumps of 2026-12-16;
the 6,217 lists held before are never read again and stay "held the same").
Both dry runs print a section of their own for it: the lists read again, those
it converts by rule with their rows by extent, those still waiting by reason
(`overlap_three_or_more`, `stray_unheld` and `outside_researched_range` apart),
the neighbor pairs a rule wrote across a canon, mixed or unknown episode with no
sentence between, and every list it converts with its rows, each row a rule
sized marked `[rule 27, ep 35]`, and the one-sided count (a written list holding a rule 27 or 28 row whose partner list waits, 42 on the dumps, with five examples and each partner's reason; counted, never held). The checks hold each rule a second way, and every first-round list's rows row for row against the first round, which the script runs too. A check also holds who wrote each row and how sure it is, by hand (decision I). Three of the second round's checks are redundant on purpose, and say so in their labels: its rows count (held also by its order check), and its two whole-row checks (held also by rule 27, 28 and 29 by hand, the stray, outside and words-or-filler checks).

The writer's database functions (`replace_episode_chapters`, `replace_episode_chapters_read_from`, `empty_episode_chapters`) have cases of their own that the gate never runs:
`sh supabase/tests/replace-episode-chapters.sh` (the emptying's cases in `empty-episode-chapters.sql`, run after the others), by hand, against a throwaway
local Postgres it makes and removes (never a remote; `PG_BIN` names Homebrew's
`postgresql@18/bin` on sean-m1). Run it after any change to the function and
before its migration is applied.

RM78 step 3 adds two event entries of the HEAL roster, both read-only.
`episode-chapter-packets.ts --out <folder>` writes the agents' packets: one JSON
file a series for every list the converter leaves waiting for a reading (every
wait reason but `no_sentence` and `unknown_writer`, which `index.json` counts),
and `index.json` with each series' lists by reason. A series whose source is not counted in chapters gets no packet, whatever
its lists wait for: `index.json` names it in `left_out_work_not_stored` with its
count of waiting lists, and the last line printed gives the total, until RM80. A plain list (digits,
spaces, commas, dots, hyphens and en dashes only) whose partners are plain too gets no packet entry:
`index.json` counts them in `left_out_plain` and `plain.json` lists each, for the session's own ruling.
`--max-lists N` (60) writes a longer series as parts (`<series>.part-1.json` and on) and
`manifest.json` packs the files into batches of at most N lists, one agent a batch; a reading is named
as its packet file is. It reads the database and writes files only, and is
refused when the folder already holds a file. `check-episode-chapter-readings.ts
--packets <folder> --readings <folder>` holds every reading to its packet,
prints a line a list, and exits nonzero on any failure; it runs before any
reading is turned into rows (`lib/episode-chapter-readings.ts#rowsFromReading`).
Both take `--series a,b` to narrow. A third, `apply-episode-chapter-readings.ts
--packets <folder> --readings <folder> --verdict <repo path>`, is the one path a
reading takes to the table: it checks every reading first (one failing list stops
it), turns each list answered with rows into its position's rows, and writes them
through the writer of a position's rows (`planWrite`, `applyPlan`). Its
`--dry-run --out <file> --research-out <file>` prints the counts and the exact
apply line and writes every list and every list sent to research to the two
files, a wave sent wholly to research too; `--apply --expect-rows N
--expect-lists M --expect-plan H` writes them, and holds the three to the empty
plan as well. The printed line never carries `--replace`: where positions would
be replaced, a line under it says how many, and `--replace` is added by hand
after reading them in `--out`. Before any plan, a `--series` with no packet file
is refused by name, and every packet list is held to `chapter_anchors` (one
read): a sentence or a writer that is not the stored one today stops the run,
both versions named, and the packets are made again. The readings are kept in
the repo first, at the `--verdict` path, since each row names its file there.

RM78 step 4 adds an event entry of the CENSUS roster, read-only.
`dry-continues.ts` is the dry run of every continue point and note that
would move (`C2`, `C7`; `RULES.md` line 12 of the step's workshop): what
the coverage healer would write (`lib/continue-plans.ts#planHealerContinues`,
the plan `heal-coverage-continues.ts` executes) and every hand-set point
(`continue_source` `manual`) sorted equal, differing, standing by a ruling or
not walked (`planContinueReleases`). It writes `dry-continues.json` (every
row) and `dry-continues.md` (the counts, then the first 40 rows of each kind)
to `--out <dir>` (default `docs/restructure/2026-12-20-rm78-step4/build/dry/`),
`--series a,b` to narrow; the same data writes the same bytes, the plan's
hash in both. It has no apply mode and refuses any other flag by name, and
its database client is the read-only one (it sets `INGEST_DRY_RUN=1` before
`lib/db.ts` loads). The session runs it before any hand-set point is
released, and again after any change to the walk or the note.

On my yes of 2026-12-20 to that dry run's call 3, an event entry of the HEAL
roster releases the hand-set points that equal the rule (`RULES.md` line 12):
`release-hand-continues.ts` writes every `equal` row, and only those, what the
coverage healer writes once it is released (the walk's value, kind and note
with `continue_source` `healer`, or all four cleared where the walk stores
nothing; `lib/continue-release.ts#planHandContinueRelease`), one
compare-and-set update a row through `lib/continues.ts#updateContinue` (the
one update of a stored continue, which the healer and the ruling applies use
too). A row changed since the read is refused and reported, never overwritten;
the rows that differ, stand by a ruling or are not walked are listed as left
and never touched (`C7`). `--dry-run` prints every release, stored value first,
every row left and the apply line; `--apply --expect-rows N --expect-plan H`
writes them, then reads again and plans once more: 0 is the proof it converged.

On my yes to the same dry run's call 6, a second event entry of the HEAL roster
puts right the rows `RULES.md` line 22 names: `repair-neighbors-share-whole.ts`
rewrites every row `neighbors_share_whole` lists stored `whole` where the
neighbor's own row says a part, `partially_adapted` with certainty
`worked_out`, every other column as stored
(`lib/neighbors-share-repair.ts#planNeighborShareRepairs`). Its position's
whole list is re-sent as stored with that row changed, its sources carried as
stored, through the writer of a position's rows (`planWrite`, `applyPlan`).
Both-whole pairs, rows whose neighbor has none and shortened rows are listed as
left for research; a list the writer refuses (`P8`, its own checks) is listed
as left, never weakened. `--dry-run` prints every position stored then
written, every row left with its reason, the rows by writer and certainty and
the apply line; `--apply --expect-rows N --expect-lists M --expect-plan H
--replace` writes them, then reads again: 0 lists is the proof. A repaired
position the converter still converts `whole` lists as held otherwise in
`convert-episode-chapters.ts --top-up`, which then stops until the converter
applies line 22.

Research batches since batch 18 apply through the standing ruling maps and
`npm run heal` — there is no `apply-research-batch-N.ts` any more
(each batch's own `research/batch<N>/validate.ts` is its landing gate, batch
18's `curate.ts` the curation pattern; a wave's research tier lands by its
`apply-w<N>.ts` where one exists).

## 6. Flag review

`ingest_flags` where `status = 'open'` is the human loop: Sean confirms or
dismisses; the held change applies only on confirm. The UI-truth census's
`flags_open` class reads the queue by source and kind, one line a group with
its count and its oldest flag (RM58 call 8). Code closes a flag only as
`resolved`, when it tested the flag's own condition again and it no longer holds
(`G1`). An AFG re-derive's `anchors_held` flag lists the stored anchors it kept
rather than remove, each with the filter that dropped it; `anchors_removed` lists
the ones a hard invariant or a ruling took, each with its whole row; `anchors_replaced`
names another tier's row a writer took over; `continua_held` names the continua
row kept when the continua was not rewritten (`A48`). A held row leaves when the
next sync derives it again (the flag resolves) or by a ruling (`A44`, `G26`). Rules: `G1` flag rule ·
`G3` recurring conditions flag once · `G4` permanent conditions leave the
queue (planned) · `R1` research first.

## 7. New-source checklist (Sean's ruling 2026-08-22)

Any new data source enters through the same repeatable mechanism or not at
all (`G50`). Each step names the rule it satisfies:

1. **Staging table** `ingest_<source>_*` — raw payload jsonb + content hash +
   fetch metadata; service-role only; store everything including raw
   HTML/source text → `G51` staging is greedy · `G9` hash gate.
2. **Identity registration FIRST** — map the source's id to our `series.id`
   in `series_external_ids` before writing any derived data; collisions
   throw → `I2` identity registry · `I1` our slug is identity.
3. **Rules layer** — decide what the source is authoritative for vs
   cross-check-only and record it as a ledger record via `/add-rule`
   (`P31`), with its writer gate and audit class → `G5` authority tiers ·
   `G1` flag rule · `P30` judgment → gate → audit.
4. **Inline upkeep** — registration and derived writes happen inside the
   source's regular puller, never a separate script someone must remember →
   `G49` inline upkeep · `G47` freshness map (one scheduled path, or an
   event trigger under `G29`).
5. **Edges** — any `lib/` change is rebuilt into every edge bundle →
   `P3`, and the bundles go out by `npm run deploy:functions` (all five,
   refused inside a cron run's window) at ship, after the migrations and before the push
   (`docs/architecture.md` §5 "How a bundle reaches production"); a push
   deploys no function.
6. **Docs** — the source is added to the roster in `docs/architecture.md` §1
   with its role, and to the freshness map above.
7. **Its record in the Read-from register** — a new site should get its
   record in `scripts/ingest/lib/read-from/` (its kind, what it tells, its
   standing and the day it was read) before a verdict cites it, so a
   read-from row names it by its id (`site`) → `R32` a researched list names
   what it was read from. A citation of a site with no record is still
   written as it is: the census lists the ones that did not get one
   (`read_from_outside_register`), and `system:census` the verdicts' hosts
   with none; the record is added when the list is seen.
   A host moved from one record to another later leaves stored rows naming
   the old one; the event `resite-read-from.ts` re-points them (`--dry-run`,
   then `--apply --expect-rows N --expect-plan H`), changing only `site`.

## Model policy

Work is tiered by judgment density, not by task type:

- **Rulings** (rule design, verdict curation, triage forks) — main session,
  strongest available model. Tiny token cost, highest stakes.
- **Research** (per-series source triangulation) — parallel subagents via the
  `research-agent` definition. Cap concurrency at 6–8 so one limit event
  cannot cost a whole fleet.
- **Verification** — scripts first. Where a model is needed, an independent
  read in a fresh context, on whichever model fits the role best at the time
  (`R23` as amended 2026-12-21: it need not differ from the author's).

The main session is typically Fable while `research-agent` subagents are
Opus — the session reviewing agent output already satisfies the cross-model
property; `verdict-verifier` is the systematic adversarial sweep on top of
that. Step 4 is not a formality: a verdict can be sound and still be answered
with something other than what it proposed (`/apply-batch`, the curation
principle).

# Architecture — how mangaMapper's data system is built

Architecture facts only. Every rule this system enforces lives in the ledger
(`docs/rules.md`, generated) and is cited here by id — no rule text is
restated in this file. Operations (cadence, scripts, checklists) are in
`docs/runbook.md`; history is in `docs/changelog.md`; per-series rulings are
in `docs/franchise-rulings.md` and the typed maps under `scripts/ingest/lib/`. A ruling's tier is worked out from its `ruledOn` day, never typed on an entry (`lib/rulings/tier.ts#tierOf`, RM81); `lib/rulings/worklist.ts` (pure) orders every ruling by tier and the kind of source its cites rest on, for `scripts/restructure/rulings-worklist.ts`.

Strategy was researched and ratified with Sean on 2026-08-21/22 (three-agent
source census, all claims live-verified); source choices are not re-litigated
without new evidence.

The app never calls an external API at runtime. It reads **only our Supabase
database** through the `CatalogSource` seam
([src/data/catalog/source.ts](../src/data/catalog/source.ts)); the pure
assembly step is [src/data/catalog/assemble.ts](../src/data/catalog/assemble.ts)
so scripts can render exactly what the app renders. Ingestion is a separate,
periodic concern.

The homepage draws the catalog through an **interface** the page carries
(`data-interface`; the contract is `docs/interfaces.md`, built at RM48):
`src/interfaces/registry.ts` holds every interface and palette id, the
pre-paint script and each interface's keys and views; each interface lives in
`src/interfaces/<id>/` (today only `field/`, the homepage's scroll). The
default interface is bundled with the page; any other is a chunk of its own,
loaded when picked. `src/pages/Index.tsx`
owns the data (`useCatalogList`) and the catalog browser
(`src/hooks/useCatalogBrowser.ts`) and hands both to the picked interface.
Two import boundaries hold it, a lint rule
(`scripts/design/interface-boundaries.ts`): outside `src/interfaces/` only the
registry is imported, and no interface imports another. The suite every
interface passes is `e2e/` (Playwright, `npm run e2e`; Supabase answered from
`e2e/fixtures/`).

---

## 1. Source roster (census verdicts 2026-08-22; roles as of 2026-08-25)

| Source | Role | What it is / what it carries |
|---|---|---|
| **animefillerlist.com** (AFL) | **Episode-type authority** | The community wiki where classifications are *authored* (376 shows, actively edited). Server-rendered Drupal 7 HTML; episode `<tr>`s carry semantic classes `manga_canon` / `mixed_canon/filler` / `filler` / `anime_canon`, 1:1 with our `EpisodeType`. Data is stated twice per page (episode table + Quick List ranges). |
| **AniList** GraphQL | Metadata backbone; naming authority; since 2026-09-05 the RANKINGS reader (`G60`) | Open endpoint, no key. Titles/covers/status/scores/genres/relations/`idMal`/external links. Hard budget: **30 req/min** (degraded limit, enforced; treated as permanent). |
| **animefillerguide.com** (AFG) | Anchors (chart), continua frontiers + volume boundaries, structural cross-check, expansion + extension | Semi-independent editorial (~458 shows, 3-way taxonomy: red=filler, blue=mixed, plain=canon). Arc sections carry **manga chapter equivalents** — the only structured episode↔chapter source found anywhere. Pages also carry **between-season reading guidance** in prose ("read ch 136–143 before :re"); raw HTML is kept (`ingest_afg_pages.raw_html`). Its series/season structuring is thoughtfully curated (Sean 2026-08-23) and is consulted as evidence for stitch/franchise decisions. Where AFL is absent, AFG classifies expansion series (registry source `afg`, `afl_slug` null); where AFL lags, AFG extends the episode tail (`afg-extend`, 2026-08-24). |
| AOD 2026-27 snapshot · animeapi.my.id · arm.haglund.dev · AniList `idMal` | ID-mapping utilities | For AFL-slug ↔ AniList joins the title matcher cannot settle. |
| **MangaDex** | **ID bridge** (verified 2026-08-22) | Entries carry AniList + MAL + MangaUpdates ids together (`links.al/mal/mu`; the MU slug base36-decodes to their numeric id). The join layer for manga-side sources. Its own chapter data: unusable coverage for licensed series. |
| **MangaUpdates** (MU) | **Writer tier** — frontier anchors + `latest_known` denominator; manga-status cross-check. Scheduled since 2026-08-24 (Sean; promoted from event-only) | Public-read API; caching required by their AUP, credit requested. Supplies the `anime` coverage field (frontier pins, ~140 series), `latest_chapter` (effective-total denominator for publishing manga), `completed` + status string, `type` Manga/Manhwa/Manhua/Novel (unused yet), `licensed`, `related_series`. Full payload stages greedily. No arc-level data. Release data resolves only ~50% of chapters to volumes — not the volume source. |
| **Wikipedia** (live) | Volume boundaries (chapter-list pages); episode titles/air dates + fractional watch-order entries (episode-list pages) | "List of X chapters" pages are publisher-derived and complete; boundaries are static once printed → one ingest per manga into `volume_boundaries`, re-run on event. Read as wikitext via the MediaWiki API (three wikitext dialects handled). |
| AniraTeam/AniFiller (GitHub) | Matcher validation seed only | 182 AFL shows with `anilist_id`/`mal_id` pre-joined. No license — never shipped. |
| Jikan/MAL, Simkl, AniDB, SEO clones | **Dropped** | Jikan: boolean-only taxonomy, proven AFL copy, chronic 504s, MAL ToS forbids aggregation. Simkl: filler is website-only. AniDB: no filler concept in schema. skipthefiller.com / animefillerlist.tv etc.: derivative rewrites. Since 2026-12-14 MyAnimeList's own API is a way in for its forum topics (Access, below; its record in `docs/read-from.md`). |

Rules: `G5` authority tiers · `T4` typing precedence · `I7` AniList naming
authority · `G41` manga-status cross-check · `G22` AFG continua source ·
`I20` AFG structuring is evidence · `I29` AFG extension merges · `I10`
AniFiller seed is a matcher fact · `G6` AFL table/Quick List agreement —
see docs/rules.md.

## 2. Staging → resolution → canonical

**Staging is greedy; canonical is deliberate.**

- **Staging** stores every pull's complete raw payload (jsonb, plus raw HTML
  or wikitext where the source is a page) with a content hash and fetch
  metadata. Disk is free; re-pulls are not. Any future feature is answered
  from raw we already own — promotion is a migration, never a re-fetch.
- **Resolution** promotes a typed subset into the canonical tables through
  the shared writers in `scripts/ingest/lib/` (`resolve.ts`, `chain.ts`,
  `anchors.ts`, `mu-frontier.ts`, `wikipedia.ts`). Scripts and edge
  functions consume the same functions.
- **Canonical** is what the app queries via `SupabaseCatalogSource` →
  `assemble.ts`. Every column is a commitment; tier-3 data waits in staging
  jsonb until a feature earns its promotion.
- Anything a writer will not commit to becomes a row in `ingest_flags` — the
  confirm queue — with enough jsonb detail to rule on without re-scraping.
- **The labels registry** (`scripts/ingest/lib/labels/`, RM58 wave 4b stage
  1): every stored word by table and column with its label, held to a frozen
  baseline (`LABELS_BASELINE`, moved only by a kept
  `scripts/restructure/labels-baseline-<date>.ts`), rendered to
  `docs/labels.md` by `gen-labels.ts`. The census's `label_outside_list`
  class reads it, and `lib/episode-chapters.ts`'s test holds its lists to it;
  the app does not read it yet (stage 2 switches the readers).
- **The Read-from register** (`scripts/ingest/lib/read-from/`, RM96, my call 78
  of 2026-12-17): one typed record a site or kind of source the research and
  the pipeline read from (its kind, what it tells, its standing and the day
  that was read, how it is read, its confidence cap, its join key, and a
  closed door's day to look again), checked by `checkSites` inside
  `ledger-check`, rendered to `docs/read-from.md` and to `tool-hosts.json`
  (the hosts `batch26/wcget.py` may reach) by `gen-read-from.ts`. A host moved to another record leaves stored `episode_chapters_read_from` rows naming the old site; `lib/read-from/resite.ts#planResite` re-points them, changing only `site`, through the event `resite-read-from.ts` (`docs/runbook.md` §8).
  `siteOf` resolves a cited URL to its record, an archive's copy to the
  page's own site. Its kind words are `EPISODE_CHAPTER_SOURCE_KINDS` itself.
  It is the home of a site's standing: one met in a verdict goes into its
  record. `system:census` step 6 holds the doc current too, as it does the
  other generated docs; its files are in the lib hash, so a record's change
  asks for the bundles' rebuild (`P3`) though no bundle imports it. A record is held to the latest dated reading of its site; where two files disagree on a door, the narrower one stands until I rule, and the record says the question is put to me.
  `system:census` step 9 (`R32`, `scripts/restructure/read-from-census.ts`)
  reads it over the files: the verdicts' hosts with no record, the first 30 by
  entries (`lib/read-from/coverage.ts#coverageOf` over
  `scripts/restructure/verdict-sources.ts`, the one counter the register's
  own test reads too), and the closed doors due to look again on the day,
  both listed and never a failure; `checkSites` not passing fails it.
- **The standing gate on side-source rows (T26, 2026-09-05).** A license is
  not adoption: a canon / mixed row whose only source tie is an unadopted
  `side_source` is FILLER by default. One predicate
  (`lib/side-source.ts#sideSourceStandingProblem` — weight, not kind: an
  anchor, `chain_source`, `side_story`, `unverified`, or on a parallel series
  (I40) a correspondence row of any alignment; slivers weigh nothing; A44 is
  not a signal) with three consumers reading ONE tie derivation
  (`loadEpisodeTies` / `loadAllEpisodeTies`): the episode writer defaults the
  standing in `filterEpisodeRows` before the T6 pins, the healer asserts it
  (`assert-overrides#assertSideSourceStandings`, after the annotation maps
  and the pins), the census lists a survivor as `side_source_unadopted` →
  `ruling_violation`. The annotation writer is NOT the gate — research must
  be able to land a `side_source` fact on a row Sean has not retyped.
- **The label gate (I41, §12.119).** `upsertAnnotation` refuses a
  `side_source` / `chain_source` whose `chapters` does not start with the
  work's label (`'<label>: …'`) — the chain map checks the pair
  (`chain_source_unmapped` / `side_source_on_chain`) only through that label.
- **An episode's edges (`A10`, `A47`; §12.199, §12.203).** `lib/episode-edges.ts`, pure:
  `deriveStart` and `deriveEnd` work out a position's START and END from its
  `episode_chapters` rows, and `reshownOverAPart` lists a row stored re-shown
  over an earlier part. The anchor writer, the row writer and the census read
  it; an edge held by hand is an entry in `lib/rulings/edge-holds.ts`. A row
  marked `placement: out_of_order` is no row an edge rests on
  (`isEdgeRow`, RULES.md line 23 of RM78 step 4, 2026-12-20): both readers
  select the mark, and no stored row carries it yet.
- **The one paged walk (`P32`, §12.201).** `lib/paged-read.ts#walkPages`: every
  paged read ends its order with the table's primary key (`TABLE_KEYS`) and
  refuses a key read twice; `lib/db.ts#selectAll` pages through it.
- **The walk's one reader (`C2`; RM78 step 4 piece 1, 2026-12-20).**
  `lib/walk-input.ts#readWalkInput` reads what the coverage walk is built
  from, for a list of series or for all, each read through the caller's
  paged reader with the series filter: `series`, `chapter_anchors`,
  `episodes` (type), `episode_annotations`, and every column of
  `episode_chapters` (`EPISODE_CHAPTER_COLUMNS` and `id`, an episode's rows
  only), grouped by series then episode in `seq` order. The walk is built on
  it by `lib/continues.ts#walkFromInput` (`walkSeries`), in a scope
  (`walkedInScope`: `healer`, `audit`) with `suppressA44` (off only for the
  conversion EVENT). The plan (`readContinueRulingInput`), the coverage
  healer, the census and `convert-curated-continues.ts` read through it.
- **The walk reads the rows (`C1`, `C2`, `C6`; RM78 step 4 pieces 3 and 4,
  my rulings of 2026-12-20,
  `docs/restructure/2026-12-20-rm78-step4/RULES.md`).**
  `lib/coverage.ts#buildCoverage` takes a series' rows of `episode_chapters`
  (`chapterRows`): an episode that has rows is read from them
  (`readChapterRows`: whole, shortened, part, scene, glimpse, re-shown), one
  that has none from its sentence, and both feed the one index. START and
  END stay the stored ones; skips are counted over the chapters list, as
  over a sentence's. A chapter is finished at its first
  whole or shortened row; where no episode holds it whole, at its last part
  when an earlier episode showed story of it; a lone part finishes nothing. `rowFacts` gives the
  chapters list and the facts of the rows (`RowsFacts`), and `continueNote`
  words them, one phrase a fact (`BEGUN_WINDOW` is the window of line 15).
  An episode's `abridged` and `partial` annotations re-read its rows'
  shares as they re-read a sentence's entries, for what is finished and for
  the continue point (`reReadByAnnotations`, one code path; an interim
  reading since the dry run of 2026-12-20, each disagreement listed by the
  census class `annotation_against_row`); `graft` and `recap` are left to
  the rows, and the chapters list and the note speak from the rows.
  Another work's rows are left out; a position counted in volumes (`T24`)
  reads its rows by volume. Line 12 (no hand-set point) is not applied here.
  The cases: `lib/coverage-rows.test.ts`, by line; the page's 41 answers:
  `lib/coverage-rows-page.test.ts`, on an input saved by
  `scripts/restructure/rm78-step4-page-input.ts`
  (`lib/walk-input.ts#saveWalkInput`).
- **What would be written to a continue point (`C2`, `C7`; RM78 step 4
  piece 6, 2026-12-20).** `lib/continue-plans.ts#planHealerContinues` is the
  coverage healer's decision, row by row, over `readWalkInput`'s input and its
  walk in the healer's scope: a typed step a row it reaches (`write`, `clear`,
  `restamp` or `leave`, with the reason, the row as read and the one UPDATE).
  `heal-coverage-continues.ts` executes the steps in order and prints them.
  `planContinueReleases` sorts every hand-set point (`continue_source`
  `manual`) against the same walk (`RULES.md` line 12): `equal` (the
  value is the walk's by `continueValueAgrees`; what the healer writes once
  it is released), `stands_by_ruling` (`curatedStandsByRuling`, which
  ruling), `differs` (both values, kinds and notes, START, END, the
  sentence and the walk's facts), `not_walked` (why, where the code knows).
  `lib/dry-continues.ts` makes the two into one plan, sorted and hashed, and
  writes its two files' texts (`dryContinuesReport`), which the read-only
  `dry-continues.ts` writes to disk (`docs/runbook.md`).
- **The one update of a stored continue, and the release (`C7`, `P2`; RM78
  step 4, 2026-12-20, my yes to the dry run's call 3).**
  `lib/continues.ts#updateContinue` is one UPDATE of `chapter_anchors` at a
  position, held where given to every column as read (`casFilters`), its four
  continue columns read back in the same statement; the healer's steps,
  `applyContinueRulings` and the release write through it, and it decides
  nothing (C7 is held by each caller's plan).
  `lib/continue-release.ts#planHandContinueRelease` turns
  `planContinueReleases` into the release: every `equal` row its
  `after_release`, held to the sentence, START, END and the four continue
  columns; every other row left with why. `applyHandContinueRelease` writes
  it, a row changed since the read refused and reported, never overwritten
  (`release-hand-continues.ts`, an event).
- **The repair of the rows line 22 names (`P8`; RM78 step 4, 2026-12-20, my
  yes to the dry run's call 6).** `lib/neighbors-share-repair.ts#
  planNeighborShareRepairs` reads `neighborsShareWholeOf`'s rows, the stored
  rows and sources: a `whole` row whose neighbor's row says a part becomes a
  position's list re-sent whole (that row `partially_adapted`, `worked_out`;
  the sources as stored) for the one row writer; the other three shapes are
  left for research, and a list the writer's own checks, `P8` or the
  re-shown gate would refuse is left with what it refuses
  (`repair-neighbors-share-whole.ts`, an event).
- **The apply flags (`P2`, `P15`; RM100 (b), RM103 (b), 2026-12-20).**
  `lib/apply-flags.ts#readApplyFlags`: `--dry-run`, or `--apply` with the
  expectations a caller names (`--expect-rows`, `--expect-lists`,
  `--expect-positions`, `--expect-changes` as counts, `--expect-plan` as a
  hash); both or neither refused, a count whole digits with no leading zero,
  a hash twelve hex digits. Each caller keeps its own refusal words and reads
  its own extra flags (`--replace`, `--after`): `episode-chapters-write.ts`
  (`readFlags`, `readListFlags`, `readEmptyingFlags`),
  `volume-research-write.ts#volumeTableMode`, `resite-read-from.ts`,
  `backfill-read-from.ts`, `research/batch26/w1-common.ts#readMode`,
  `research/rm81/w2-package.ts`. The copies in `history/` stay as written.
- **The display's point model (A18, the START clause 2026-09-05).**
  `src/lib/mapping.ts` interpolates only BETWEEN anchor points of one regime;
  a point is off-trend when its END sits below the running maximum, AND a
  gap is not bridgeable when the later point's own START reaches back past
  the earlier point's END (a START equal to the previous END is a shared
  chapter). Rows inside such a crossing render null — honest holes, the
  `verify-series-display` `hole` work-list — never a formula's number.

Rules: `G51` staging is greedy · `G9` hash gate · `T1` episode-type
vocabulary · `T4` typing precedence · `I7` naming authority · `N24`
effective total · `N23` same-edition band · `I38` manga link selection ·
`I36` source-scope · `G1` flag rule · `G3` flag once · `G4` permanent
conditions · `T26` a license is not adoption · `I41` the label gate · `A18`
the reorder regime + START clause · `P2` rules live in lib · `P3` lib →
edges — see docs/rules.md.

## 3. Identity & matching

Canonical series id = **our own slug** (own-slug migration + identity
registry, 2026-08-22, superseding the early AFL-slug plan). External ids
(`anilist`, `mal`, `afl`, `afg`) map INTO our id via `series_external_ids`;
`afl_slug` remains a column for the AFL relationship, never the identity.
`source_map` is the AFL-specific matching ledger (match method, confidence,
disposition). Franchise splits of a shared manga are modeled in
`series_scopes` (the stitcher writes them), not per-case in `source_map`.

Rules: `I1` our slug is identity · `I2` identity registry · `I3` AFG
registration tiers · `I8` match ladder (source_map first) · `I4` ambiguity ·
`I9` one AniList id per AFL slug · `I11` dispositions · `I6` MU identity via
MangaDex · `I36` source-scope — see docs/rules.md.

## 4. Refresh model

The live cadence (five edge crons, windows, batch sizes, event triggers) is
in `docs/runbook.md`. The design constraints it runs under are ledger
records: `G47` freshness map · `G15` conditional GETs · `G9` hash gate ·
`G16` etiquette · `G29` validation tier is event-driven.

## 4b. The airing lanes and the source partition (2026-09-06)

Three lanes carry airing shows, all on the crons (`docs/runbook.md`):

- **Held series that are airing** — `refresh-anilist` (daily 08:10 UTC) runs `lib/anilist-refresh.ts#refreshAniList`: every staged payload refreshes; a series is re-resolved when a resolve input's structural hash differs from `ingest_anilist_media.resolved_hash` — the hash the series was last RESOLVED from, stamped only by the resolvers (`lib/resolve.ts#stampResolved`) — never from staging's own hash, so a restage leaves a resolve debt by construction (`anilist_resolve_debt` must be 0). A series the resolver holds by rule (`G58`; the reasons are `lib/anilist-refresh.ts#RESOLVE_HOLDS`) stays queued, and `lib/resolve.ts#stampHeld` records the hold by the slug it was asked for, one row a slug in `ingest_resolve_holds`, renewed by every held resolve: while it stands (`lib/anilist-refresh.ts#holdStands`, renewed in the last two days) the afl-mode series carrying that slug is not debt, and `anilist_resolve_held` lists every hold with the day it began and the day it was last looked at; both are decided by one pure function, `lib/anilist-refresh.ts#holdsCensus`; the run's note counts it apart from the resolved and the errors, and only a resolve of that slug that runs to its end clears it (`clearHeld`) (RM99). Airing and upcoming series go first, then the oldest resolve. The local form `scripts/ingest/refresh-anilist.ts` runs the same loop without the budgets (`--all` = the catch-up). `G58`.
- **New seasons of held series** — the halo (`I42`): unowned story relations of owned entries, staged weekly by `refresh-discovery`; `halo_airing` lists the airing / announced ones for a `/discover` sitting; a ruled extension on an owner with no AFL page is keyed by its series id (`I27`).
- **New IP** — the ranked lists (`G60`), a PARTITION of AniList's source enum (`T31`, `lib/rankings.ts`): the MANGA family (the mapping census, untouched), the NOVEL family, and OTHER (the exact complement — originals and their kin), each with airing / upcoming / popular lists, plus trending and manga-first. The seed queue keeps every no-instrument title and marks it; such a series enters as a full member with no chapter strip and publishes only by an explicit ruling (`P39`); a title nothing in the catalog relates to mints with `newIp: true` (`lib/rulings/discovery.ts#seedRelationHold`).

## 5. Where things run

- **Backfill + development**: local `tsx` scripts under `scripts/ingest/`
  (paced batches, 429/`retry-after` handling). A full AFL backfill ≈ 376
  pages × 10 s ≈ 65 min, run once, resumable.
- **Steady state**: five Supabase Edge Functions on Supabase Cron —
  `refresh-afl`, `refresh-anilist`, `refresh-afg`, `refresh-mu`,
  `refresh-discovery`. Their
  bundles are **generated** from `scripts/ingest/lib` by
  `build-functions.ts`; `supabase/functions/*/index.ts` is never edited by
  hand, so crons run the same code as scripts. A bundle names each module
  by its path from the checkout, so it is built where `node_modules` is the
  checkout's own: in a builder's worktree, `npm ci` first (a worktree with
  none resolves the main checkout's and writes `../../../node_modules/…`
  into every bundle; `docs/LEARNINGS.md`, 2026-12-17).
- **Cron mechanics**: pg_cron → `invoke_edge_refresh(fn)` (SECURITY DEFINER,
  reads Vault: `edge_base_url` / `edge_anon_key` / `edge_cron_secret`) →
  pg_net POST with the shared-secret header; functions verify
  `x-cron-secret` against their own `CRON_SECRET` through
  `lib/cron-auth.ts` and fail closed (`P41`): an unset or empty
  `CRON_SECRET` refuses every call with 503, a wrong header is 401.
  An authorized call is answered `202 { accepted: true }` at once and
  the refresh runs as the platform's background task
  (`EdgeRuntime.waitUntil`, in `cronHandler`), so nothing reads a
  result from the response: a run's outcome is its `ingest_runs` row
  (a work that throws or answers `ok: false` is also logged by the handler),
  whose note names what the budget deferred and the first page error
  (`G58`, RM42, 2026-12-16). Before that, the handler answered only when
  the work ended; the gateway answered 504 at 150 s and the worker was
  retired at about 200 s, before a long run could close its row (the
  measurements are the ledger record `G58`). refresh-afl, refresh-afg
  and refresh-mu read one time budget before each page,
  `lib/edge-budget.ts#EDGE_TIME_BUDGET_MS` (330 s, counted from the
  worker's boot as the 400 s wall clock is); refresh-anilist and refresh-discovery keep their own
  shorter ones.
  Secrets are set via the service-role-only `set_vault_secret` RPC (the
  Vault side) and `supabase secrets set` (the function side) — never in
  the repo.
- **How a bundle reaches production**: since 2026-12-13, one route, ours:
  `npm run deploy:functions` (`scripts/ingest/deploy-functions.ts`: all five,
  refused while a `cron.job` run fires near, `deploy/cron-window.ts#clashes`: 3 minutes ahead to 4 back), at ship, after
  the migrations and before the push, read back by
  one real run (`docs/restructure/2026-12-12-rm58/wave4.md` ▸ "The deploy").
  A push deploys no function: I disconnected Lovable from the project's
  Supabase and GitHub and revoked it on the Supabase organization, and the
  push of 07:29:40 UTC that day was followed by no deploy (the one at
  07:13:16 was, 25 seconds later). What follows is the record of the two
  routes as they stood until then, one of them found, not
  built. (1) `supabase functions deploy`, by hand (the command is in the
  consolidate skill ▸ "2. Lib → edges"). (2) A push to `main` that
  carries a rebuilt bundle: on 2026-12-08 the push of `6a1f2742` (12:26:41
  UTC) was followed by all five functions updated at 12:26:59 UTC with no
  deploy command run, each deployed `index.ts` byte for byte the repo's
  bundle. WHAT DOES (2) IS NOT CONFIRMED. It is not Supabase's GitHub
  integration (the dashboard, read 2026-12-08: GitHub not connected) and
  not a workflow (`.github/workflows` holds `ci.yml` only, which deploys
  nothing). Most likely Lovable: it is seen receiving every push (its
  project lists each one), its GitHub App is installed and it is the one
  OAuth app authorized on the Supabase organization; the deploy itself is
  not seen. It stays the deployer until I am back on the project (my
  ruling of 2026-12-08, `docs/PLAN.md` RM43). Until the deploy moves, a
  commit that changes a built bundle is treated as a deploy the moment it
  is pushed to `main`: what the new code requires of
  production is read before the push, the push stays off the cron minutes,
  a bundle that must not go live yet stays off `main`, and `supabase
  functions list` is read after it (the five show an updated time after the
  push; if they do not, the command deploys them). The evidence:
  changelog §12.161's added line.
- **Secrets for scripts**: `SUPABASE_URL` + `SUPABASE_SECRET_KEY` +
  `INGEST_CONTACT` from the gitignored `.env.ingest` (and the API keys the
  Access table names); no AniList/AFL/AFG credentials exist at all.
- **Every request to a source** (2026-12-12, RM58 call 10 and fix 3; `G16`)
  goes through `lib/request.ts#request`, in a script and in an edge
  function alike: the User-Agent `mangaMapper/<version> (ingest; contact:
  …)` with the contact read from `INGEST_CONTACT` (in `.env.ingest`, and as
  a function secret under the same name, set by me; typed in no file), a
  timeout on every attempt, and a 429 or 503 (MediaWiki's `maxlag` too)
  waited out by Retry-After a capped number of times, then thrown as a
  `RefusedError`. Unset, no request is sent ("INGEST_CONTACT is not set"),
  so a function deployed without the secret fetches nothing. The callers'
  pacing (the 10 s host floor, AniList's 2200 ms) runs before every
  attempt; a runner that meets a refusal stops its batch, and the rows not
  reached lead the next run.
- **Supabase management access** (as of 2026-08-18, sean-m1): the Supabase
  CLI's management token is held in the macOS keychain, service "Supabase
  CLI" (go-keyring-base64); never in the repo.
- **The test account** (one, for trying the signed-in app before launch):
  `test@mangamapper.com`, email-confirmed by hand. Its password is in `.env` as
  `TEST_ACCOUNT_PASSWORD` (ignored by git; `.env.example` names it); on
  another machine I add the line by hand. This repo is public and the
  password stood in `DESIGN_SYSTEM.md` until 2026-12-05, so it is in the
  history: my call, since the site holds nothing of value before launch.
  At launch the account is removed or given a strong password (`RM37`).

Rules: `P3` lib → every edge · `P4` edge bundles carry the lib hash ·
`P41` the cron gate · `P27` gates before commit.

## 6. Schema (migrations `catalog_pipeline` → `empty_episode_chapters`, 74 files, `supabase/migrations/`)

Staging (service-role only; RLS enabled, no anon policies unless noted):

- `ingest_afl_shows` — raw AFL show pages (parsed rows + Quick List), content hash, etag/last-modified, fetch times.
- `ingest_afg_pages` — raw AFG pages incl. `raw_html`, parsed chart + continua, content hash, fetch times.
- `ingest_anilist_media` — full AniList media payloads (anime and manga), content hash.
- `ingest_mangaupdates` — full MU series payloads keyed by MU id, hash of the acted-on fields, fetch times.
- `ingest_wikipedia_chapters` — Wikipedia chapter-list wikitext per manga (the volume-boundary source).
- `ingest_fractionals` — Wikipedia episode-list in-between entries (fractional positions) awaiting disposition; public read.
- `ingest_anilist_rankings` — the weekly ranked-list snapshots (`G60`), kept as history; the census reads the latest into `seed_candidate`. Staging only.

Identity:

- `series_external_ids` — THE registry: pk (source, external_id) + unique (series_id, source); every external identifier maps into our canonical id here.
- `related_work_external_ids` — the identity registry for RELATED WORKS (`I46`): an external id maps into (series_id, anilist_id) once; a collision is refused and listed, never overwritten.
- `source_map` — AFL-specific matching ledger (afl_slug pk, anilist_id, mal_id, disposition, match_method, confidence, verified).

Canonical (anon `SELECT` via RLS):

- `series` — one row per canonical series: its names (`title`, `title_english`, `title_native`, `title_romanized`) and origins (`origin_country`, `source_origin_country`, ISO codes; RM59, §12.165; each named for the value, never its source, not AniList's `romaji` or `countryOfOrigin`, the countries ISO 3166-1 alpha-2 held by check constraints, so the next source fills the same column: RM58, kit B56), `short_names` (the 2–6 character abbreviations among AniList's synonyms, `lib/names.ts#shortNamesOf`; RM60, §12.166), AniList tier-1/2 metadata, cover + `cover_color`, manga link + totals, `manga_status` (publishing / finished / hiatus / discontinued / none, `T22`; §7), `latest_known_chapters`, `mapping_mode`, `asterisk_review`, `search_text` (every name the series answers to).
- `series_components` — every AniList entry a series is built from: season order, episode ranges in the series' continuous numbering, `kind` (season/movie/ova/special), `watch_position`, `air_date`.
- `series_relations` — typed links between canonical series (sequel/prequel/side_story/spin_off/alternative/remake). Rewritten whole by `relations.ts` through `replace_series_relations`, one transaction (RM58 fix 5).
- `series_scopes` — the range of the source manga an entry owns (chapter/volume start–end) when several series share one manga.
- `episodes` — pk (series_id, number); `type` check-constrained to the three tokens (canon / mixed / filler, `three_standings`); title/air date.
- `chapter_anchors` — per-episode ep↔chapter record with `source` provenance (afg / afg-continua / mu / wiki / manual / research): `chapter` (END), `start_chapter`, `chapters_adapted`, `volume`, `note`, and the continue-read fields `continue_chapter` / `continue_kind` / `continue_note` / `continue_source` (who owns the continue: manual / healer / source). A researched change to a position's sentence, START or END goes through one writer, `lib/anchor-research-write.ts` (batch 26 wave 1, RM89, 2026-12-16): `planResearchedChanges` (pure) holds each change to the value its verdict read (a START or END a chapter number as digits or a decimal, compared as a number; a second change of one field refused; an `old` equal to its `new` no change; a stored NULL matched by no `old`) and answers every changed position by START never above END, A44, A1, A10 and A47 on the position's own chapter rows (`lib/episode-edges.ts#deriveStart`, `#deriveEnd`: the package's planned rows where it writes them, else the stored ones; the neighbor table of the file's header retired with the five pages, §12.199), the volume derived only when END changes, and P8's move to `manual`, a gate's other answer held, never forced; `applyResearchedPlan` writes each position by one compare-and-set UPDATE whose WHERE holds every written column to the planned-against value (a NULL by IS), held to the dry run's count and hash. A position for an episode that holds none is a FIRST POSITION, planned in the same plan and hash (`opts.firsts`, RM89 wave 6, 2026-12-16): refused where a position is stored (standing when it is at exactly the planned sentence, START and END), on a START or END that is not a chapter number, or START above END; held where no episode row stands, on A1 and A44, on A10 and A47 on its rows as for a change, on an untyped row, and on an unruled back-jump, decided by `lib/rearrangement.ts#isRearrangementAnchor` (pure; `lib/anchors.ts` re-exports it) on every END the plan places or changes, over the series' positions as the plan leaves them (the rows it deletes left out before and after), with the stored annotations and the plan's new ones; refused on an episode whose position the same plan deletes; written with the boundary table's volume for its END, `source` manual and the batch's note, by one plain INSERT (never an upsert) read back by every column, after the plan's new annotations and before the changes, and before the plan's deletions (`opts.deletions`, `planAnchorDeletions`, held to the sentence, START and END the ruling read when it names them; a continue on the row is said to go with it, the coverage healer deriving the season's continue after), so a carrier's sentence is deleted only once what replaces it stands. A NEW ANNOTATION in the same plan (`opts.annotations`) is written through `lib/annotations.ts#upsertAnnotation`, refused where `annotationProblem` refuses it, where a standing T26 ruling holds its key, or where one of its kind stands with other chapters or note (the upsert would replace it; both named), standing where the same stands, read by its key before an upsert that cannot replace (`ignoreDuplicates`) and back after it; held where no episode row stands; a stop names everything already written. A batch map's `first_position`, `delete_position` and `annotation_new` entries are the lib's shapes (`positionItemsOf`), and the dry run's lines are the lib's (`firstPositionLines`, `deletionLines`, `annotationLines`, and `seasonLines`: the season as the apply leaves it, stored and planned rows together). A ruled N22 space shift is made to a sentence's words by `lib/sentence-shift.ts`: `shiftSentence` moves a sentence whole only when the move brings it inside the stored START to END, never a count, never a sentence it cannot read whole, collapsing only the duplicates the move makes, the shift read from the series' N22 entry (`spaceShiftOf`); `shiftedSentences` chooses a series' positions to move (the plain sentences the rule moves) and names the worded and the unread ones. A note-only change and a curated deletion go through the same file (batch 26's follow-ups, 2026-12-16): `planNoteCorrections` puts a correction's words in place of the untrue words it names in a position's `note` or `continue_note` (R33, my ruling of 2026-12-20: found exactly once, every other ruling's words kept, the replaced words' source in the ruling's record; refused when they are gone or found twice, on a position the same apply deletes, twice to one field, or when the words hold a '|'; standing when the note already holds them as a whole clause) and to the values its words rest on (`restsOn`, required: sentence, START, END, continue, held in the WHERE and the hash); a note-only append on a derivation-tier row (afg, mu, afg-continua) is refused, since P8 moves a row for a repaired value and a note is not one, and it rides only on the move a value repair on that row makes in the same run (`movedToManual`); `planAnchorDeletions` is A6's deletion map for an anchor A1 forbids (a row typed filler only, every column held as read, a curated continue on it named), and A6's honest terminal on the last canon or mixed episode is no writer's here; `applyNoteCorrections` and `applyAnchorDeletions` are compare-and-set, one row each. `lib/research-corrections.ts` plans a batch's word corrections as one (the appends, the annotation corrections, the deletions, the A45 retirements, refused where a standing T26 ruling holds the key) under one count and hash, and its apply refuses until every retirement's entry is in the lib, then writes annotations, notes, deletions in that order; it also holds the hand-over of a batch's map (`MapItem`, `correctionItemsOf`, `readCorrectionInput` with the lib's standing map, the lib's retirement map by default), so a batch script only reads, prints and calls. A curated continue ruled wrong is answered by `lib/continues.ts` (batch 26 wave 5, call 57, 2026-12-16): `planContinueRulings` (pure) RELEASES a curated row whose ruled value is the walk's own today (one column, `continue_source` manual → healer; the value, kind and note stay as read until the coverage healer's next run, and in between `continue_offwalk_healer` lists the row, never `continue_source_without_kind`, `continue_provenance_missing` or `ruling_violation`), and writes a CURATED continue only where the ruled value is not the walk's (a whole chapter at most one past the display total, `displayTotal`; a stored kind that fits the value, `post_series` only on the finale; a note of at most 600 characters, refused past it and never cut, not the walk's and with no healer prefix; a row already as ruled stands before its `was` is read); each is held to the sentence, START, END and the continue as read, and the plan's hash binds the walk the ruling rests on (a release's whole answer, a curated value's walk value), so a neighbor's sentence that moved the walk refuses the apply. A release is refused on a row the healer does not walk (`walkSeries` walks as the healer does, or as the audit does for `curatedOffWalkKeys`, the rows `continue_offwalk_curated` lists). `applyContinueRulings` is compare-and-set, one row each, held to the dry run's count and hash; `healerContinueFor` is what the healer writes for a walk. The healer, the audit and the plan read one test of a healer row, `lib/coverage.ts#healerRowSettled` (round 2, 2026-12-16): where the walk stores nothing, no healer value stands, an END + 1 [walk] included (`C2`, `C7`); and one test of a curated row, `curatedListedOffWalk`.
- `episode_chapters` — RM78 (my yes of 2026-12-15, `docs/restructure/2026-12-14-rm78/DESIGN.md` §2): one row a chapter an episode (or a film, an OVA by `watch_position`) touches, in its list's order (`seq`): `chapter` (numeric; empty only on a row a `volume` names whole, which a check requires), `work` (empty means the series' own source; never an empty string), `extent` (whole / shortened / partially_adapted / moved_scene; `few_pages` retired at §12.199), `story_weight` (turning_point / main_story / side_story / glimpse; empty where not said; a glimpse never sets an edge, `20261220100000`), `placement` (in_order / out_of_order, apart from the extent; empty where nobody has read it yet, which a row may leave out and is written empty; a `moved_scene` row is never `in_order`, refused by the writer; RM78 step 4, `20261220200000`), pages, `reshown` + `first_episode`, `note`, and who owns it (`written_by`), where it was read (`source_kind`), how sure (`certainty`), its `verdict`. Its words live in `lib/episode-chapters.ts`, held to the checks by its test. Filled by `convert-episode-chapters.ts` (step 2: a list whose every entry is plain and that no other rule holds, written whole; every other list waits for step 3). Its second round (RM78 step 3, `docs/restructure/2026-12-16-rm78-step3/RECORD.md` rules 27 to 33 and the two fix rounds' decisions A to H, `lib/episode-chapters-convert.ts#convertSeries` with `rounds` 2; the script's every mode uses it, the readings' packets the first round alone) reads again a list the first round left waiting for `outside_start_end`, `listed_twice` or `shared_chapter`, only when its sentence and that of every position naming one of its chapters is plain (`plainSentence`), and writes it whole or leaves it waiting whole; a list the first round converted is never read again. Positions are the rows with a sentence whose episode is not filler; two are neighbors when no position sits between them, a filler row with or without a sentence skipped (decision G); a list a filler row names waits as `shared_chapter`. A derived list with a whole-number chapter above its stored END waits as `outside_start_end` before any rule sizes it (decision D). In order: rule 28, a researched range is evidence (`researchedEdge`: a chapter a `manual` or `wiki` START leaves out, START − 1, or END leaves out, END + 1, is a part (`partially_adapted`; `few_pages` until §12.199) on the researched side and untouched on the other, the neighbor agreeing by its stored END or START when researched and by listing the chapter at its facing edge when derived: decision E); rule 27 (`facingPair`, `rule27`: the edge by rank, the k highest whole-number chapters of the earlier, k the largest of 2 and 1 that the later lists as its k lowest among those not below them, is `partially_adapted` in both, as is every chapter of identical neighbors; a shared chapter below the edge is the later list's stray: decision C), sized only when every such chapter sits inside each researched list's START to END, else both lists wait as `outside_researched_range` (decision F); rule 29 (a chapter an earlier position holds inside its own run, inside a researched START to END or at or above a derived row's previous position's highest, that neither sized is `moved_scene`; an earlier list's own stray or flash-forward holds nothing: decision B; a later position's mention never touches the earlier list); else `whole`, a derived row's START and a decimal never holding it (rule 30) and a number a derived list repeats one row (rule 31). Every row a rule sizes is `worked_out`. Still waiting, for research (rule 33): `overlap_three_or_more` (two neighbors share three or more, not identical), `stray_unheld` (a derived chapter below the previous position's highest that no earlier position holds in its run), `outside_researched_range`; a neighbor that cannot be counted, or a row with a sentence between, holds the list as `neighbor_uncountable`, and a chapter a sentence with words names holds it as `shared_chapter`. The proof (decision H) holds the first round's lists by its thirteen checks as they stood at 51f9f909, the second round's by thirteen of their own that read the rules a second time by hand (`secondRoundProof`, never `facingPair` or `researchedEdge`; a whole row another position names passes only with the excuse found by hand), and, given the first round's own output (`proof`'s `extra.first`, which the script passes), every first-round list's rows row for row. A check holds every row's `written_by`, `source_kind` and `certainty` to the position's own by hand (decision I: `worked_out` exactly on a rule's partially_adapted or moved_scene row, few_pages too until §12.199, on a first-round list on its boundary row); three second-round checks are redundant on purpose and say what else holds them in their labels (decision J). The dry run counts the one-sided lists (`oneSided`: a written list holding a rule 27 or 28 row whose partner waits), never holding them. Every later write goes through the one writer of a position's rows, `lib/episode-chapters-write.ts#planWrite` and `#applyPlan` (RM78 step 3): a position's list written whole or replaced whole by `replace_episode_chapters`, one transaction a call, each list held to the ids of the stored rows it was planned against; a row is refused before any read unless every column holds a value of its own kind and the row meets the table's own checks (`tableFaults`: each word column a word of its vocabulary, a chapter or a volume, `first_episode` only with `reshown`, pages in order, every integer inside its bounds, `work`, `note` and `verdict` null or words, a series id, an episode of 0 or more, no text column holding a NUL or a lone surrogate; builder Y, decision 14, and its fix round), so no chunk is refused by the table after earlier chunks were written; a dry run names each list new, the same (skipped) or a replacement; `--apply` is held to its counts of lists and rows and its plan's hash (`--expect-plan`), a replacement needs `--replace`, and a derivation writer's list never replaces a `manual` or `wiki` position's rows (`P8`). Its first caller is `convert-episode-chapters.ts --top-up`, which writes only the lists not held yet, never replaces, and names every held position it no longer converts. Beside it one narrow path empties a position (RM99, my call 97): `#planEmptyings` (pure: the episode typed filler, or its `chapter_anchors` position deleted by the same apply; `A1`, `A6`) and `#applyEmptyings` over `empty_episode_chapters` (§6 Functions), `--apply --expect-rows N --expect-plan H`; the list writer itself still never empties a position. The function's cases: `supabase/tests/replace-episode-chapters.sh`, by hand against a throwaway local Postgres, outside the gate. The stored row's full type is `StoredEpisodeChapterRow` in `lib/episode-chapters.ts`. **What reads it** (§12.199, §12.203): the anchor writer derives both edges from it (`lib/episode-edges.ts`, `A10`, `A47`); the row writer refuses a re-shown fault (`#reshownFaults`); and the census, by the listings `start_off_rows`, `end_off_rows`, `edge_beyond_rows`, `edges_without_rows` and `reshown_over_a_part` (`lib/census-checks.ts`), and `walk_touch_offrows` (`C2`, 2026-12-16; `lib/census-checks.ts#walkTouchOffRows`), which sets each chapter's `extent` beside the coverage walk's reading of the same sentence (`lib/coverage.ts#spanReadings`; whole and shortened are whole, partially_adapted a part, moved_scene never), one line a disagreement: the size of step 4.
  - Step 3's readings (`lib/episode-chapter-readings.ts`, pure): `episode-chapter-packets.ts` writes one packet a series for every list the converter leaves waiting for a reading (every wait reason but `no_sentence` and `unknown_writer`, which `index.json` counts, read through `convertSeries` itself; a series whose source is not counted in chapters gets none, whatever its lists wait for, and `index.json` names it in `left_out_work_not_stored` with its count until RM80), with its START and END, its `episode_annotations` notes, the two positions before and after and its partners (every other position whose sentence names a chapter it names: its chapters by `namesOf`, the partner's by the converter's own holding test, `chaptersNamedAnywhere(...).has`, so `56.5` partners `56`; nearest first, at most twelve with `partners_more` and each with its chapters in `common`); a list whose sentence is plain (digits, spaces, commas, dots, hyphens, en dashes) and has no worded partner gets no entry (`index.json`'s `left_out_plain` counts them by reason, `plain.json` lists each for the session); a series of more than `--max-lists` lists (60) is written as parts, `<series>.part-<n>.json`, and `manifest.json` packs the files into batches of at most that many lists, one agent a batch, a reading named as its packet file is (builder Y, decisions 10 to 12); an agent returns a reading in the shape of `docs/restructure/2026-12-16-rm78-step3/RECORD.md` ▸ "The shape of a reading"; `check-episode-chapter-readings.ts` holds it to its packet (every list answered once, the sentence copied exactly, every chapter the sentence names a row or left out with a why, a chapter it names by its title alone left out as `{ chapter: null, work: <the title as written>, why }`, answering for no number (builder Z, decision 2), no row a chapter it cannot name, no field the contract does not name). What a sentence names is one reading, `namesOf`: the places of `chaptersNamedAnywhere` (each number or span with where it stands) and the worded span (`24 (2nd half)-28`; a spaced hyphen or en dash after the one parenthesis or bracket group is one too, `36 (cont.) - 38`, never an em dash and never with a letter before the second number: builder Z, decision 1); a span names every whole number in it and its ends as written (`10.5-12` names 10.5, 11, 12), a page list names nothing, and each row's chapter must be named at a place inside its `read_from` where that stretch stands in the sentence (builder Y, decisions 3 to 8 of RECORD.md, 2026-12-16). A row counted in volumes passes where the sentence writes the volume after a volume word, and answers for no chapter; two rows of one chapter pass where they differ in pages, extent, `reshown`, `first_episode`, `work` or the named place they stand on (the number's own start in the sentence, never where a `read_from` string starts); a number a page, episode or volume marker governs, with the list that follows it (`governedNumbers`; a comma or a semicolon joins that list only inside a parenthesis, and outside one ends it), is never a row's chapter, and is answered in `left_out` where the converter's reading names it (the fix round on 98fd501d); a row with pages may be whole; no reading writes `few_pages`, an extent no longer (§12.199). `rowsFromReading` turns a checked reading into rows that keep the position's owner (`written_by` its `source`, `source_kind` and `certainty` from `WRITER_PROVENANCE`, `verdict` the reading's file), and keeps the extent and the story weight the reading gives (`FEW_PAGES` and `extentsByPages`, which set `few_pages` on an edge chapter of five pages or fewer, retired 2026-12-20, §12.199). `apply-episode-chapter-readings.ts` is the one path a reading takes to the table (`applyReadings`, handed the client): every reading checked against the packet file of its name, one failing list stopping the run before anything is read; each row's `verdict` the kept folder's repo path and the file's name (`--verdict`, never absolute or `..`); every packet list held to `chapter_anchors` before any plan (one read; a sentence or a writer changed since the export stops the run, `staleLists`); the lists through `planWrite` and `applyPlan`, so P8, `--replace` and the dry run's counts and hash hold as they do for the top-up, for an empty plan too; the printed apply line never carries `--replace` (`applyLines`).
- `episode_chapters_read_from` — RM96 (my rulings of 2026-12-17, calls 76, 77 and 80; `20261217100100`): where a researched list was read, one row a source of one position's list, hung from the position (`series_id` with `episode` or `watch_position`, the key `replace_episode_chapters` replaces by), never from a chapter row: `chapter` (numeric, `episode_chapters.chapter`'s type; empty means the source stands for the whole list, else it is a chapter of the position's rows), `tells` (`mapping` / `chapters` / `episode`, or null: not said, since `20261217100400`, which made the four unique indexes read it as `coalesce(tells, '')` so a page with nothing said twice is still refused, and which made both functions again to refuse a source that names no `tells` key at all, as the lib does), `kind` (the thirteen words of `episode_chapters.source_kind`: the eight, then `licensor`, `episode_writeup`, `subtitle_track`, `my_viewing`, `stills`, since `20261217100000`), `site` (a record of the register of hosts, `scripts/ingest/lib/read-from/`, no key to it), `url`, `archived` (an archive's copy is a yes or no beside the kind, never a kind), `read_on`, `lineage` (the research's own words), `verdict` (the repo path of the file that says so), `written_by` (the position's rows' writer, `P8`). A source is one page: the same page twice on one position is refused (where `url` is set, one row a chapter, tells, kind, site, url and archived; where it is not, one row a chapter, tells, kind, site, archived and `lineage`; four partial unique indexes, a pair a kind of position). Empty words are null, never `''`, and `verdict` is a repo-relative path (no scheme, no leading `/` or `~`, no `..`), by the table's checks. RLS, policy and grants as `episode_chapters`. Its words are `lib/episode-chapters.ts` (`READ_FROM_TELLS`, `EPISODE_CHAPTER_SOURCE_KINDS`, `READ_FROM_COLUMNS`), held to the checks by its test. Written only through `lib/episode-chapters-write.ts`: with a list's rows, a `PositionList`'s optional `read_from` (replaced whole in the same call; absent, a replaced list's stored sources are removed with it, since the sources of a list that no longer stands do not survive it: counted in the plan, its hash and the answer, held to their ids, said by the dry run; a position with no stored sources sends as before), or alone for a back-fill (`planReadFromWrite`, `applyReadFromPlan`: a pure plan, a hash over the sources, the stored sources' ids and the position's rows' ids, `--expect` holds, `--replace`, a read-back; a position with no chapter rows, a source not of its rows, or a derivation writer's sources over a research writer's refused, with or without `--replace`). Both functions hold a call to what its plan read, as `replaces` holds rows: the stored sources' ids (`read_from_replaces` on a list, `replaces` alone) and, alone, the position's rows' ids (`chapter_rows`, read and locked in the call), so a list rewritten since the dry run never takes sources read for another. `readFromFaults` refuses an unknown key, a word outside its vocabulary, a day that is no day, empty words, a verdict outside the repo and the same source twice before anything is read; `sourceFaultsAgainstRows` a chapter not of the rows and a writer not theirs; the functions refuse the same. A reading (`lib/episode-chapter-readings.ts`) may carry `sources` on a list answered with rows (the verdict files' own key; a row's `read_from` is its stretch of the sentence): every column but the position's, `written_by` and `verdict`, which a source takes as the rows take theirs (the position's owner, the reading's file); `READ_FROM_REQUIRED_FOR_RESEARCH`, off, makes it required of a research writer's list, and until then a research list rewritten without sources stands with none. `episode_chapters.source_kind` stays the derivation writers' one word; a researched row's kinds are these rows. Nothing reads it yet but the census: the label check (`episode_chapters_read_from.kind` and `.written_by` are in the labels registry) and the four classes of `R32` (my calls 77 and 80 of 2026-12-17; `lib/census-checks.ts`, read over both tables whole): `researched_list_without_read_from` (a queue: a position holding a row a research writer wrote as `researched` and no read-from row; a list all `worked_out` and a derivation writer's are not asked; printed with its count by series, the first 20, and its first 40 positions), `read_from_outside_register` (a listing by host: a `url` no record resolves, a `site` no record's id, the two naming different records, or a `kind` not its record's, an archive's copy compared with its page's own site, excused only by a `lineage` that opens with the kind word naming the row's kind, `lib/read-from/types.ts#LINEAGE_KIND_OPENINGS`; a citation of a site with no record is written as it is and listed here, its record added when the list is seen), `read_from_off_list` (a violation: the writer's own `sourceFaultsAgainstRows` over what is stored, a source with no chapter rows at its position, a chapter not theirs, a writer not theirs), and `read_from_word_unused` (a listing: each word of the kinds and of `tells` no row holds, the kit's B60). How its rows get there (RM96 piece 3, my call 79): a verdict's sources for one list become rows by one rule, `lib/read-from/from-verdict.ts#readFromOfVerdict` (the site from the register's `siteOf`, `archived` from an archive's copy or a lineage that says so, the kind from the lineage's own opening (`fan scan:`, `Sean's viewing`, `subtitles:`, `stills:`) or else the site's record or else `another_site`, `tells` only where known and else null: the lineage's kind, then the page's address (`ADDRESS_TELLS`, a table of Wikipedia's and the fan wikis' page titles, a series' own word for a chapter scoped to its own wiki, and `AMBIGUOUS_ADDRESS_WORDS`, the wikis where a word means both, which say nothing: among them the wikis of a series whose novel and comic share "Chapter", found by the dry run's novel screen), then the record's word (a record carries one only where its `serves` says it, no default; a site of two kinds of page carries one a kind by its path, `tellsWhen`, as MyAnimeList's forum and episode pages and CBR's episode reviews), then the lineage naming the page ("episode page") or the entry's `shows` where it opens on one subject (an episode and its events, or a chapter or a volume; a `shows` that names both, a comparison, says nothing); `read_on` the latest read day the lineage states, never one said of a robots file or a refusal; one row a page and a kind, its repeats folded into it with their latest read day and the one `tells` they agree on, else null; words with no URL a scan where they name a reader and say its pages were read, else placed only where they open with an address; an entry no row can be made of, a robots file among them, returned unplaced with its reason); with a reading's apply, as the batch-26 exporter (`research/batch26/readings-w1.ts`) writes each list's `sources` through it; and for what research wrote before, by the event back-fill `backfill-read-from.ts` (`--dry-run`, then `--apply --expect-positions N --expect-rows M --expect-plan H` through the alone writer, never replacing), which first holds a position's rows to its stored sentence (a reading of that sentence, or exactly what the converter makes of it today; the rest declined and listed as stale rows), then finds its verdict by its readings file (batch 26; a neighbor by the `chapters_adapted` repair the maps `rulings-w*.ts` rule for it) or by a verdict entry that states its stored sentence, and leaves the rest without a source, counted by reason. It fills only positions that hold no source; giving filled rows another kind is another event.
- `episode_annotations` — first-class non-linear facts per episode (rearranged, graft, partial, divergence, …) with their evidence. A researched correction to a stored row's words goes through `lib/annotation-research-write.ts` (batch 26's follow-ups, 2026-12-16): `planAnnotationCorrections` keeps the row's kind, basis and origin, sets its chapters and puts its words in place of the untrue words in the note (R33; untrue words only in the chapters are corrected by the chapters, the words joining the note after ' | '), held to the stored words it corrects and asked of `annotationProblem`, refuses a ruling-origin row (the heal asserts it from `standing-annotations.ts`), two stored rows of one key and words holding a '|', holds the origin in the compare-and-set, holds the episode's position values its words rest on (`restsOn`, required) by a guarding read of that row just before its UPDATE (two statements on two tables: the guard narrows the window, a transaction would close it), and never mints a row (a new fact is `upsertAnnotation`'s; a kind that must not stand is A45's retirement); `applyAnnotationCorrections` is one compare-and-set UPDATE a row.
- `series.source_relation` — I40 (2026-08-28): `adaptation` | `parallel` | NULL (no source). HOW the anime stands to its linked work; derived by the resolver / heal-source-kinds from `lib/rulings/source-relations.ts` (a parallel series' manga link is part of the ruling — AniList has no ADAPTATION edge for it).
- `series_arcs` — A46: the arc-grain correspondence (`shared` | `anime_only` | `manga_only` | `side_source`, episode + chapter ranges, note); ruled rows mirrored from `lib/rulings/arcs.ts` by assert-overrides; must partition 1..N on a parallel series.
- `episode_correspondence` — A46: the row-grain correspondence (`aligned` | `divergent` | `anime_only` | `manga_only`; one episode may carry several chapter ranges). The watching and reading views of a parallel series are projections of these two tables; a parallel series carries NO chapter_anchors.
- `volume_boundaries` — per manga (AniList id) volume → first chapter, with source. Wikipedia's rows are `volumes-backfill.ts`'s (V5, V6); a researched table (source `research`) goes through one writer, `lib/volume-research-write.ts` (RM99 call 6, 2026-12-19), from the tables ruled in `lib/rulings/volume-tables.ts` ('manga:<anilistId>'): `planVolumeTables` (pure) checks and plans each table as `V6` rules (`V1`, `V9`, `N35`), a ruled volume NEW, standing, or REPLACED held to every stored column; one order-free hash; `applyVolumeTablePlan` writes exactly the plan under one `ingest_runs` row (a plain INSERT a new row, a compare-and-set UPDATE a replaced one), reads each touched manga back, and stops naming what is already written. Its event script is `research/rm99/apply-volume-tables.ts`; `heal-anchor-volumes.ts` derives the positions' volumes from the table afterward.
- `watch_order_entries` — canonical order-only entries (fractional watch positions) surfaced by ruling.

Ops:

- `ingest_runs` — per-run counters (fetched/unchanged/changed/flagged) + status.
  `source` names the job: `afl`, `afg`, `anilist`, `resolve` (scripts and
  healers), `mu` (refresh-mu) and `discovery` (refresh-discovery), the last
  two since 2026-12-12 (RM58 fix 7; before, they ran as `resolve` and
  `anilist`, told apart by the note).
- `ingest_flags` — kind, detail jsonb, status (open/confirmed/dismissed/resolved) — the confirm queue. `confirmed` and `dismissed` are Sean's; `resolved` is code's, for a flag whose own condition was tested again and no longer holds (`G1`, 2026-12-12: `lib/anchors.ts#resolveAfgFlags`). A writer never dismisses.
- `series_ledger` — the tombstone ledger (`P40`): every series row's creation and deletion, written by triggers the application cannot skip; service-role only.
- `ingest_resolve_holds` — `G58` (RM99, `20261219100000`): one row an AFL slug the resolver held by rule (`reason` one of `lib/anilist-refresh.ts#RESOLVE_HOLDS`, `held_at` renewed by each held resolve, `first_held_at` never rewritten); written only by `lib/resolve.ts#stampHeld`, cleared by `#clearHeld`; service-role only (§4b).

Application (pre-pipeline, user-scoped):

- `profiles` — one row per auth user.
- `anime_progress` — per-user last watched episode / last read volume+chapter per series.
- `manga_reader_sites` — per-user reader-site bookmarks.

Functions: `invoke_edge_refresh`, `set_vault_secret` (see §5),
`series_ledger_on_insert`, `series_ledger_on_delete` (`P40`),
`handle_new_user`, `update_updated_at_column`, `replace_series_relations`
(service role only: the delete and the insert of `series_relations` in one call, `lib/series-relations.ts`; RM58 fix 5),
`replace_episode_chapters` (service role only, the caller's rights: each position's `episode_chapters` rows deleted
and the new ones inserted with `seq` 1, 2, 3, every list of a call in one transaction, the rows deleted held to the
ids the caller read, a failing list named, an empty list refused; `lib/episode-chapters-write.ts`; RM78 step 3; since
RM96 a list's optional `read_from` replaces the position's `episode_chapters_read_from` rows whole in the same call,
`20261217100300`), `replace_episode_chapters_read_from(series, episode, watch_position, rows, chapter_rows, replaces)` (service role only, the
caller's rights: one position's sources replaced whole, alone, held to the rows' and sources' ids its caller read, refused where the position holds no chapter row; RM96,
`20261217100200`), `empty_episode_chapters(positions)` (service role only, the caller's rights: a position's `episode_chapters` and `episode_chapters_read_from` rows removed in one transaction, held column for column to what the caller read, never a derivation writer's row (`P8`); `lib/episode-chapters-write.ts#applyEmptyings`; RM99, `20261219200000`). The cases of all three: `supabase/tests/replace-episode-chapters.sh` (it runs `empty-episode-chapters.sql` after the others), by hand against a throwaway local
Postgres.

Rules: `I2` identity registry · `T1` episode-type vocabulary · `A24` anchor
tier precedence · `A43` annotations are first-class · `C6` continue_kind
vocabulary · `N31` watch-order entries · `G46` fractional staging.

## 7. Field tiers (AniList pull set, live-verified 2026-08-22)

- **Tier 1 (app needs now)**: id, idMal, title{romaji,english,native},
  synonyms, status, episodes, nextAiringEpisode{episode,airingAt},
  startDate/endDate, coverImage{extraLarge,color}, popularity, relations
  (ADAPTATION/PREQUEL/SEQUEL edges w/ chapters·volumes·status).
- **Tier 2 (filter-ready, same request)**: averageScore, meanScore,
  favourites, trending, genres, tags{name,rank,isMediaSpoiler}, format,
  season/seasonYear, duration, source, studios(isMain), isAdult,
  externalLinks{site,type,language,url} ("where to watch", free),
  description, bannerImage.
- **Tier 3 (staging-only until needed)**: rankings, stats, trailer,
  streamingEpisodes; paginated collections (staff, characters) cost extra
  requests — on-demand per series later, never in the sweep.

The source status (`series.manga_status`) is written through
`lib/rulings/source-kinds.ts#mangaStatusFor` by `resolveSeries` on its full
path and `chain.ts#aggregate`, which pick the manga node, and through
`stagedSourceStatus` (the row's `manga_anilist_id` on its head's staged
edges) by `refreshStitchedVolatile`, the stitched branch of `resolveSeries`
and `rekeySeries`, which keep the row's manga. The two stitched paths write
the chapter and volume totals from the same node through
`lib/resolve.ts#standingSourceWrite` (`stagedTotals`: the node's counts
through `scopeFields`, `applyScope`'s pure part, then `ruledChapterSpace`,
as the full resolve composes them), never a null over a stored number.
`heal-source-status.ts` (its body `lib/source-status-heal.ts`) asserts the
ruling, the staged status and the totals over standing rows, the totals
left out by `--status-only` (`G61`).

Rules: `T20` source_type derivation · `T22` manga_status vocabulary · `G61` the source status and the totals on every path that stamps resolved.

## 8. Franchise structure as a system (Sean's rulings, 2026-08-22)

A canonical series is an aggregate we own, with explicit provenance:

- `series_components` records every AniList entry a series is built from
  (season order + episode ranges in the series' continuous numbering), so
  per-season UI markers read straight off the ranges. The **stitcher**
  (`stitch.ts`) builds multi-season chains by walking AniList relations
  from a head entry; refresh never touches stitched structure.
- `series_relations` keeps AniList's relation vocabulary verbatim for future
  linking and recommendations.
- **Franchises (`I43`, 2026-09-05)** — the top of the hierarchy: `franchises`
  (our slug, title, base series) + `series.franchise_id` (NULL = a franchise
  of one). Membership is a ruling (`lib/rulings/franchises.ts`, one entry per
  member; `franchise: null` rules a series its own IP despite an AniList
  edge), mirrored by `assert-overrides#assertFranchises`; never a merge, never
  auto-membership from AniList; sub-groupings (continuities as a DAG of
  `sequel` + `side_story`, remakes as cross-links, seasons as components) are
  derived, never stored. The app reads `franchise_id`; the grouping UI is the
  UI pass.
- **Adoption (`I44`, 2026-09-05)** — a source page for a series the catalog
  already holds attaches to it by identity, never mints a second one:
  `resolveSeries` reads the registry before slugifying, and the page adopts a
  seeded / AFG-only series behind the span gate (`lib/adoption.ts`; a held
  adoption is the `adoption_held` flag and class).
- **The seed writer (`G52` rostered, 2026-09-05)** — `lib/seed.ts` creates a
  series from a `series` ruling in `lib/rulings/discovery.ts`: identity, the
  chain walk under the ownership guard, aggregate, components through the
  planner, the franchise; STAGED at creation (`P39`); no rows (G59's writers),
  no anchors. `scripts/ingest/seed.ts` runs it — from `/discover` only, after
  the dry-run recap (the I42 mint rule).
- **Visibility (`P39`, 2026-09-05)** — `series.visibility` is derived: public
  when a classifier typed the rows (an AFL / AFG registration, a T6 pin, a
  ruled grid) or a PUBLISHED ruling; else staged — reachable by id, absent
  from list and search. Mirrored by the healer; `series_staged` lists it.
- **Discovery (`I42`, 2026-09-05)** — the catalog no longer waits for a
  source to say a season or a series exists: every unowned AniList entry a
  story relation reaches from an owned entry is a LISTED candidate, derived
  from staging (`lib/discovery.ts`; `discovery-stage.ts` stages the candidate
  media so the signals can read a different manga; `audit-discovery.ts` is
  the census file) and the discovery ruling map (`lib/rulings/discovery.ts`:
  declared open-ended `I15` rulings, candidate dispositions, the sitting
  log). A candidate carries a PROPOSAL — component / series / ambiguous /
  standalone — that never writes; Sean rules at a sitting whose recap is
  generated (`research/discovery/recap.ts`). Promotion reuses the machine:
  a component is an `OVERRIDE_CHAINS` ruled extension, a series is the seed
  writer (`lib/seed.ts`, below; designed in `PROPOSAL.md` §4), an extra is `I39` / `N7`. The design:
  `scripts/ingest/research/discovery/PROPOSAL.md`.
- `series_scopes` records which range of a shared manga each series owns;
  an adjoining sibling scope is a continuation handoff.
- `series_external_ids` keys every source id to our slug; `afl_slug` is a
  source pointer only.
- Movies/OVAs/specials are out of v1 by disposition (Sean, 2026-08-22); the
  intended re-entry frame is a franchise "watch order" view —
  `watch_order_entries` and `series_components.watch_position` are its data.
- Structure rulings (which AFL pages merge, which stay split, ruled
  extensions beyond an AFL page) are recorded in `docs/franchise-rulings.md`
  and the ruled maps at the top of `stitch.ts`.

Rules: `I15` one story = one series · `I16` narrative shifts / remakes
separate · `I17` relation kinds · `I18` AFL pages are a hypothesis · `I19`
in-flow movies/OVAs · `I13` standalone movies/OVAs excluded · `I12`
duplicate AFL pages · `I1` our slug is identity · `I21` ownership guard ·
`I22` early-stop · `I23` prequel-hijack fallback · `I24`–`I26` stitch
candidacy / finalize / lag · `I27`–`I28` ruled extensions · `I30`–`I31`
expansion guards · `I32`–`I35` refresh vs structure · `I36` source-scope ·
`I37` continuation handoff · `N31` watch-order entries — see docs/rules.md.

## 9. AFL alias corruption (discovered 2026-08-22 — history)

AFL deleted/restructured its "Films/OVAs/Specials" collection pages and
Drupal reassigned the orphaned URL aliases across other shows — ~37 index
slugs served the wrong show entirely (`/shows/chrono-crusade` → Thus Spoke
Rohan Kishibe; `/shows/digimon-adventure-02` → Code Geass: Akito, index
anchor included). This forced own-slug identity (§3) and the permanent
page-identity defenses in `stageAfl`. The shows whose slugs were stolen
(Kakegurui, Blue Period, Bakemonogatari, Pokémon generations, City Hunter,
Zeta/ZZ Gundam…) are unreachable on AFL until it is fixed; the periodic
`refix.ts` restores them when AFL does (`audit-titles.ts` was retired 2026-09-05 under `P40` — it deleted series).

Rules: `G8` alias defense · `I14` alias-corruption victims excluded · `I1`
our slug is identity.

## Access (the ways in to what the work reads, and the walls met)

One row a way in, tried or only read about, with its standing and date (the kit's `connect` skill, §4). A wall
ends that address, not the search: other sources and copies are read, and the refusal comes to me (kit S73, my ruling
of 2026-12-31). What a site states is weighed, never a stop alone. My browser reads a page that refused on my go.

**A site's standing today is its record in `docs/read-from.md`** (the Read-from register, `R32`), and the record
wins over a row here: a row is how the way in was set up and what was met on the day it names.

| what | the way in | standing | what it takes |
|---|---|---|---|
| MyAnimeList's API (forum topics, anime and manga data) | `https://api.myanimelist.net/v2/…` with the header `X-MAL-CLIENT-ID` | works, 2026-12-14: forum topic 2015003 read back ("S3-Chapters Adapted"). MAL's agreement allows its content through this API only, never by reading its pages with a script | a client ID and secret on my MyAnimeList account, kept in `.env.ingest` as `MAL_CLIENT_ID` and `MAL_CLIENT_SECRET` (ignored by git; never in the repo) |
| Annict's API (Japanese broadcast data: works, episodes) | `https://api.annict.com/v1/…` with `Authorization: Bearer` | works, 2026-12-14: a search for Kenichi returned its OVA entries (ids 2750, 3974) | a token on my Annict account, kept in `.env.ingest` as `ANNICT_TOKEN` |
| a Fandom wiki's official database dump (every page, or every page with its full history, as XML) | the wiki's `Special:Statistics` page, "Database dumps"; Fandom's own help page `Help:Database_download` | the page refuses a script (403, 2026-12-14, `kenichi.fandom.com/wiki/Special:Statistics`), as a wiki's web pages do; not yet downloaded; read in my Chrome 2026-12-14 (Naruto, One Piece, Kenichi). The links the page gives (`s3.amazonaws.com/wikia_xml_dumps/…`) answer a plain fetch: Naruto's and One Piece's four files are in the ignored `.sources/fandom/<wiki>/`. An old dump can be in Amazon's deep archive and refuse (`InvalidObjectState`, Kenichi's of 2024-03-21), and the page's control to request a fresh one is shown to a wiki's admins only (read signed in as me, 2026-12-14) | my browser: I open the page and click the dated link, the `.7z` lands in my downloads and is read from disk. A dump is under the wiki's own license (usually CC BY-SA). A new dump can be asked for once in seven days |
| a Fandom wiki through its own API (every page's text and edit history) | `https://<wiki>.fandom.com/api.php` (`action=query`: `list=allpages`, then `prop=revisions` for 50 titles a call), through `scripts/ingest/lib/request.ts`, a request a second | works, 2026-12-14: Kenichi's wiki read whole, 2,202 pages and 50 episode histories in 103 calls, into the ignored `.sources/fandom/kenichi-api/`. The wiki's `robots.txt` (a plain fetch of it is refused, 403; read in my Chrome) names `ClaudeBot` with `Disallow: /`, does not name `Claude-User`, and allows `/api.php` to every other agent | nothing; my call 12 ruled it (`docs/restructure/2026-12-14-rm73-sources/READERS.md`: the API, never the live pages) and my call 83 added an archive's copy of a page, labeled (`docs/FINDINGS.md`) |
| Japan's Media Arts Database (magazine issues' contents: a chapter's title, pages, issue and cover date) | its SPARQL endpoint, `https://mediaarts-db.artmuseums.go.jp/sparql` (the same service answers at `mediag.bunka.go.jp/sparql`) | works, 2026-12-14, checked: Jump 1999 No. 43 lists NARUTO's first chapter on pages 9 to 67. A fast burst of queries got a 429 | nothing; its terms allow reuse, commercial too, with the source credited |
| MangaDex (chapter lists by its API; page images where it holds the chapters: closed to an agent from 2026-12-16 to 2026-12-31, since its robots file disallows `/at-home/` for every agent; that is weighed now, never a stop alone) | `https://api.mangadex.org/…` and, for a page, `/at-home/server/<chapter id>` then the image on the host it names, through `scripts/ingest/lib/request.ts` (our own client name) | works, 2026-12-14: one Kenichi page read back (200, `image/jpeg`, 155,494 bytes, not kept). A default client name is refused with 403 (the first pass). Its rules: credit MangaDex and the scan group, about 5 requests a second, 40 at-home calls a minute, no ads or paid service | nothing; whole for Kenichi and Cobra, link-outs only for Naruto, One Piece, Bleach, InuYasha |
| Notify.moe's API (every episode's Japanese title and air time; each show's Syoboi, AniDB and MAL ids) | `https://notify.moe/api/anime/<id>` and `/api/episode/<id>`, no key | works, 2026-12-14: Naruto episode 1 read back, 「参上！うずまきナルト」, 2002-10-03. Its terms: "HTML scraping of content is not allowed as we have a public API … Please use the API instead" | nothing; adopting it is my call 8 (`docs/restructure/2026-12-14-rm73-sources/READERS.md`) |
| the scan readers (chapter lists, and pages where a plain fetch gets them) | a plain fetch, under our own client name, of the readers `READERS.md` lists as standing | read 2026-12-14: 65 sites; 21 name Anthropic's agents in `robots.txt` and were off for an agent until my call 87; six are closed by a signed token or encryption | nothing for the ones that stand; where one refuses, another source is read (`scripts/ingest/research/batch26/PROTOCOL.md`; each reader's standing since: `docs/read-from.md`) |
| TV Tokyo's site (episode synopses for Naruto Shippuden, Kenichi, Sket Dance, Bleach) | none for an agent | a wall, 2026-12-14: its `robots.txt` names `anthropic-ai` with `Disallow: /`. Agents read it live and from archived copies in batch 25 before the file was read; they no longer do. Read again 2026-12-14: the file also bars `ChatGPT-User`, a user's own assistant, so the session does not read the site through my browser either | my browser, on my go |
| `cal.syoboi.jp` (the broadcast record) | its API and feeds (`db.php`, `json.php`), as its page for programs asks (`docs.cal.syoboi.jp/rule/bot/`): one request at a time, a second apart, a client name of our own with a page that says who reads | ruled 2026-12-14 (my yes); not run yet. Its `robots.txt` names no AI agent, and for every crawler disallows `/db`, `/json` and more with a 60 second delay, while the page for programs says to use those same addresses and not to scrape the pages | a public page saying who reads, its wording shown to me first; then `scripts/ingest/lib/request.ts`'s client name |
| Reddit (episode threads and their source-material comments) | none for an agent | refused, 403, 2026-12-14 (the page before: a web search; refused: a comment's `.json` on `www.reddit.com`). Its API was asked for on another project and not granted | my browser, for the threads a question needs |
| the live database, to read | `docs/restructure/2026-12-12-rm58/tools/q.mjs` over `.env.ingest`: GET only, so a read cannot write | works, 2026-12-12 (375 series, 9,415 anchors, 20,365 episodes read back) | the env file on the machine |
| `wiki.anidb.net` (AniDB's own documentation) | a plain request | refused, 403, 2026-12-12 (the page before: `https://thetvdb.com/api-information`; refused: `/HTTP_API_Definition`, `/Content:Locks`). In my browser it leads to an AniDB account; I could not make one on the wiki, though I am signed in at anidb.net ("may be blocked from our use", my words) | a wiki account; not reached |
| `anidb.fandom.com` | a plain request; then my Chrome through Claude in Chrome, on my go | the request refused, 403 with a browser check; the browser read works, 2026-12-12 (the home page, its statistics, its list of pages, and its MediaWiki API's `siteinfo`, which answered as JSON: MediaWiki 1.43). What it holds: a fan wiki of 234 pages (anime titles, voice actors, studios), no active user in 30 days, nothing on AniDB's own change requests or locks. Not a source for RM58 | nothing more here. Whether Fandom's API answers a program was read two days later (the row "a Fandom wiki through its own API": it does) |
| a Fandom wiki's API (`<name>.fandom.com/api.php`) | a plain request, one page a request, two seconds apart | works, 2026-12-12: 27 of 27 requests answered on six wikis. A wiki's web pages, and `www.fandom.com`'s own (its terms, its licensing page), answer a script with 403 and were read in my Chrome on my go | nothing to set up. Its terms forbid automated access without written permission and never name the API: `docs/restructure/2026-12-12-rm58/ANSWERS.md` call 13 |
| `musicbrainz.org/doc/Auto-Editor` | a plain request | a browser check, 2026-12-12 (the page before: `/doc/Edit`, which answered) | my browser, on my go |
| Discogs' database guidelines | a plain request | refused, 403 with a challenge, 2026-12-12 | my browser, on my go |
| SEC EDGAR's access page; NCBI's E-utilities page | a plain request | refused (403; a reCAPTCHA), 2026-12-12 | my browser; neither is needed |
| the MangaUpdates client in the ingest lib, read or named by a shell command | a search or a read through the shell | refused by this machine's privacy hook, 2026-12-12: the file holds a contact address beside a client's name, and a command that only names the file is refused too. Other files may be refused the same way | my call: the address moved to an env value the client reads, or the search run by me |
| the Supabase and Lovable dashboards | my Chrome through Claude in Chrome, where I am signed in to both, read-only | works, 2026-12-12: Lovable's project chat, its Supabase and Git views; Supabase's functions list and its integrations page. No page names who deployed a function | my sign-in in the browser. What was read: `docs/restructure/2026-12-12-rm58/ANSWERS.md` ▸ "After my rulings"; the questions left: `L/dashboard.jsonl` 4 to 7 and 9 |

## Parked: the public-API eventuality (2026-08-26, Sean + Cursor + Code)

Not designed now; the foundation is already the right one. When the catalog
is trusted enough to sell: the API is a VERSIONED VIEW OF CANONICAL under
our own ids; staging (`ingest_*`) is never served and never the product;
every published field keeps provenance (anchor `source`, ruling maps with
reason + cite, `ingest_runs` for "as of"); unknown stays unknown (P6);
the schema grows additively (new columns / annotation kinds — the
anime-only-canon lesson, T27). Known gap for that pass, not before:
`episodes.type` carries no per-row provenance column (AFL vs T6 ruling is
derivable from staging + the map, not stored). Auth, rate limits, SLAs and
licensing are that pass's contract, not this phase's.


# Roadmap

Owner: Sean. Started 2026-08-19 (the first session counted); this file 2026-12-05. Goal: an anime to manga chapter-mapping catalog where every position shown is true.

The order work is taken in. An item keeps its id for good (`RM1`, `RM2`, ...; `RM`, not the kit's `R`, since the ledger has an R family of rules and `R7` here is always a ledger rule); a ledger record, a changelog entry, a research batch, or a commit that comes from it names the id, so each can be found from the other. No dates ahead. Where the work stands day to day is `docs/STATE.md`; the data cycle each item runs through is `CLAUDE.md` ▸ "The data cycle".

## Now

In work this stretch; few enough to finish.

- **RM1 My pick for the next spend**: the cycle sits at step 1 with nothing in flight, and every spend needs my go: the batch 23 follow-up asks (RM2), extras wave 7 (RM3), the typing lane (RM4), or the AniList lanes when the API answers (RM19). Done when: I have picked and the pick is in Now.

## Next

Ready to start, in order.

- **RM2 Batch 23 follow-up asks**: RoK ep 42's END 85 and its graft; eyeshield 58's START and chapters 117 to 118 unbooked (two narrow asks, about 0.6M). Done when: both are ruled, applied, and the census is clean.
- **RM3 Extras wave 7**: the work-list from disk (371 pending), a wave of 6 to 8 under PROTOCOL-extras.md, verifiers staggered, fewer verifiers as the cost lever (about 2.7M to 3.6M). Done when: its entries are applied, the extras audit is 0, the census is clean.
- **RM4 The typing lane**: type_default_unclassified 84 by per-series asks, and the 51 wiki-minted rows' typing owed from C2 (re-zero 51 to 79, Ace act II 53 to 65, gits-2026 1 to 9). Done when: every row is researched or carries a ruled type.
- **RM5 The next C sitting**: halo_airing 56, the extras-shaped ONA spin-offs, and the New Prince of Tennis in its own owner-scoped sitting. Done when: each title is ruled and minted or set aside with its reason.
- **RM6 Script-only items**: a volume_boundaries ingest for a-couple-of-cuckoos; the 15 unlockable wiki pages; the P30 sliver-gate gap as an `/add-rule` amendment to A10's audit; the batch 23 and 24 apply scripts moved to history when their batches close (P34). Done when: each has landed and the census is clean.
- **RM7 The owed queue**: STATE's owed and queued items not in another R item (slime's rows 92 to 93, the three unstaged shorts, Apothecary S3 Part 2, the I45 and N31 sentence, Youjo Shenki's 4-koma bucket, the 2027 and undated rows, the wave 6 validator and proposer items, the earlier queue). Done when: each is closed or has its own item.
- **RM8 My sign-off queues**: the Tennis annotation (asterisk_unreviewed 181), the two sliver sign-offs, the five fractionals, the Berserk count_mismatch flag, soul-eater-not's N22 anchor, the open-flag backlog (359). Done when: each is signed or dismissed by me.
- **RM9 Edge and database security**: the refresh functions refuse a call when `CRON_SECRET` is unset (built in source 2026-12-08 as ledger rule `P41`, tests and bundles with it, §12.161; **not deployed**: the deployed functions still accept the call until I deploy all five, after reading that the secret is set, `docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ My calls 1); the Lovable-era definer's `search_path` is set empty, not started (kit decisions of 2026-10-28). Done when: both are shipped and every edge bundle is redeployed (P3).
- **RM10 Gate and CI**: the system census named as the gate in `CLAUDE.md` and CI, a named check script, a format check in the gate, runner pins (kit decisions of 2026-10-28). Done when: one command runs the whole gate and the Profile names it.
- **RM11 Docs and upkeep**: scripts strictness as written policy (the README's "Scripts are not strict TypeScript" paragraph may be it: mine to say), a migrations section in the runbook, dependabot off and its branches cleared (kit decisions of 2026-10-28; skill frontmatter, once on this list, was done on 2026-12-05, `f12caae6`). Done when: each is in.

## Later

Wanted, not shaped yet.

- **RM12 The UI chip pass**: first the assemble lift into a shared module so `audit-ui-truth.ts` stops hand-mirroring buildMapping; then the derived continue line and its three-part note, the T24 volume label, the upcoming-schedule note, the release and watch-order sort, the React-hooks findings, the 820 kB chunk, listbox semantics. Done when: the pass ships and the UI-truth duplication is gone.
- **RM13 The permanence lock pass and the full re-evaluation**: finished series I sign are locked (permanence_candidate 53), after the UI pass shows the data is complete; old rulings are re-checked from a worklist of rulings whose ruled-on date predates their rule's last amendment. Done when: the candidates are locked or set aside and the worklist is empty.
- **RM14 The extras programme**: the related-works ledger (733 rows, 518 standing pending), in my ruled order: research prep, films first, films as entries on my picks, owner triage, step 3. Done when: no row stands pending without a ruling.
- **RM15 Queued `/add-rule` work**: the AFL non-episode-row audit class (project-arms 53), the continua chart cross-check gate, the chapter-count ceiling map, the day-of-week audit class; the 79 live rules with no audit class shrink one `/add-rule` at a time, when a wave produces a witness. Done when: each queued rule has its record, gate and audit class.
- **RM16 Engineering sidecars**: a shared `writeCuratedAnchor` in lib (P2), the rest of chain.ts#aggregate's duplication, the 8 unrecorded reasons in `docs/rulings.md`, the four SOURCE_CHAINS works with no AniList id, the AFG-expansion typing sweep, heal-anchor-volumes' 1385 and the volumes-backfill event script. Done when: each is landed with the census clean.
- **RM17 UI-phase skills**: the design system, motion and component conventions the homepage and series-card rework sets. Done when: one page is done and its repeating parts are a skill.
- **RM37 The test account at launch**: before the site is launched for real, the one test account (`docs/architecture.md` §5) is removed or given a strong password, since its old password is in this public repo's history. Done when: the old password no longer signs in.
- **RM36 Two app to-dos the theming labs found** (noted 2026-09-05; they are app work, not theming work):
  - the zone-owns-texture rule has no ledger id (`P29` and `P30` say it should have one)
  - `MappingStrip`'s 6px hatch period hides the `source_only` marker on tails under about 12px, so the honest-gap marker vanishes exactly when the gap is smallest; not yet verified against real data
  - Done when: the rule has its record by `/add-rule`, and the marker is checked on real data and fixed or dismissed.
- **RM38 the design system against the kit's read** (claude-kit R19, 2026-12-07): the kit read this repo's tokens, text styles, parts, inventory and guard against its frontend practice, a checker read every row again, and the list is `~/Projects/claude-kit/docs/runs/2026-12-07-milestone-6/sweep/mangamapper/gaps.md`: 18 rules it follows, 31 rows it lacks or does another way, 4 it does that the practice does not say. At the next tidy the list is read against the files as they then stand, and each row is fixed, kept as a row of "Where this project differs from the kit", or left with its reason. Done when: every row has one of the three.
- **RM39 What the design doc held that is work to do** (moved out of `DESIGN_SYSTEM.md` on 2026-12-08, when it was cut to its number; each stands word for word in `DESIGN_LOG.md` under the old section named):
  - the phase-2 parts' rework notes (old §3.1 to §3.3: `CollectionSection`, `SeriesCombobox`, the library views and forms, `SeriesCard`, `AnimeDetail`'s full layout rework, `Auth`, `Library`)
  - the duplication still open (old §5: the reader-URL rewriting, the `readerOptions` memo, the assignment diff-and-save, the Radix Select class string in three files)
  - the device and responsive pass (old §6, logged 2026-08-21: touch devices, hover-only affordances, pointer coarseness on the strip, the field's ramps on mobile)
  - the expanded card's known open items (old §7: the 4 anchor-shadowed estimated rows, `AnimeDetail`'s pre-merge patterns)
  - Done when: each is done with the UI pass (RM12) or phase 2, or dismissed by me.
- **RM40 Named text styles worn, and a gate on them** (kit frontend F4): `--tx-label`, `--tx-value` and `--tx-title` are named in `src/index.css` at the values the rules set, and no part wears one; type is set by classes in about 270 places (146 `text-xs`, 98 `text-sm`, the rest in 15 other sizes). Each swap to `font: var(--tx-…)` is checked by a render before and after, since the shorthand resets weight and variant; the odd sizes (5px to 15px, about 20 places) are mine to rule on: a named style each, or folded into the scale. Done when: every size is a named style and the gate refuses any other.

## Parked

Set aside, each with what would bring it back.

- **RM19 The AniList lanes**: the catch-up (refresh-anilist dry run, then all, heal, census), the first OTHER snapshot, the restage, re-zero's resolve debt, then B's first new-IP sitting. Trigger: the AniList API answers (403 at last check).
- **RM20 The public API**: a versioned view of canonical under our own ids, with per-row provenance on episodes.type first. Trigger: the catalog is trusted enough to sell.
- **RM21 The arc model**: source arcs and anime arcs in their own tables. Trigger: the franchise-above-series design pass.
- **RM22 A chronological sort**: a `story_position` beside `position`, for a handful of franchises. Trigger: the franchise UI pass needs one.
- **RM23 The coverage-segment model**: designed with me 2026-08-24, not built. Trigger: my go.
- **RM24 watch_order_entries keyed by identity**: the primary key moves from (series, position) to the AniList id. Trigger: none named yet ("the eventual schema fix, not now").
- **RM25 MangaBaka's four ideas**: title traits for search, an identity marker, nested third-party fields, never ingesting an untyped relation dump; peek only, never a source. Trigger: the IA and search pass.
- **RM35 The theming branch**: the aesthetic and theming exploration, parked on branch `theming` (state as of 2026-09-05). Trigger: my say to merge; I asked for a check on it on 2026-09-04 and did not authorize a merge.
  - where: checked out at `.claude/worktrees/theming`, a gitignored path, so a normal checkout shows nothing of it; ask git for the branch by name
  - pushed to `origin/theming` on 2026-09-04; on that day it merged clean into main, purely additive, every gate green
  - the merge decision: `docs/labs/MERGE.md` on the branch (three tiers, plus the findings meant to outlive the files)
  - the lab artifact URLs: `docs/labs/README.md` on the branch; they are live; the live Theme Lab is `1dc4f456-f554-4b63-b0e0-3684a6c63d44`
  - same horizon as the UI pass and the lock pass (RM12, RM13); its two app to-dos are RM36

## Done

Newest first, one line each.

- 2026-10-28 **RM26 Pre-publish fixes**: strict TypeScript for src, an error boundary and failed-fetch states, UI tests, the README, CI by hand only, the SPA rewrite, LF on Windows checkouts, the kit Profile.
- 2026-09-08 **RM27 Batch 23 wave 1 and the curated continues**: applied, 179 curated continues converted under the coverage walk, census clean (§12.160).
- 2026-09-05 **RM28 The extras sitting**: all six rulings made and the first captures built and applied (§12.129).
- 2026-08-27 **RM29 The C7 gap**: continue_source, lib/continues.ts, the gated healer and two audit classes (§12.77).
- 2026-08-26 **RM30 Source-first typing (restructure T4)**: T4.1 to T4.5 and the batch 18 review lane.
- 2026-08-26 **RM31 Skills and agents (restructure T3)**: `/add-rule` proven by G53 and G54 (T3.1), the PROTOCOL collapse and agent definitions (T3.2, T3.5, landed in T4.5), `/consolidate` (T3.3), `/apply-batch` and `/research-batch` (T3.4).
- 2026-08-26 **RM32 Code homes (restructure T2)**: T2.0 to T2.7, through `npm run system:census`.
- 2026-08-26 **RM33 The reference architecture (restructure T1) and the glossary session (T4.0)**: the docs split, the ledger, the router, the drift rulings, STATE, the one-hop cases.
- 2026-08-25 **RM34 The system inventory (restructure T0)**: the extracts, the drift list, the script triage.

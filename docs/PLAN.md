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
  - The queue as `docs/STATE.md` held it in its next-action row until 2026-12-08, word for word, cut only where it numbered itself (it is written about me, as that row was):
    - OWED FROM C2 (never silent): the 51 wiki-minted rows' typing (re-zero 51-79, Ace act II 53-65, gits-2026 1-9 — research or ruled types); slime's rows 92-93 outside their component span (format_missing / episode_without_component 3 → 2 at the AniList catch-up's resolve); the three unstaged shorts (182417, 210687, 213961) land at the restage — verify at that census; Apothecary S3 Part 2 (200927) joins when dated to the day; the I45 / N31 sentence for the next consolidate: position IS watch order, air_date IS release, .5 is the first seat in watch order in a gap, the writer's date seat is a proposal, a sourced watch slot beats release (Pasta §12.149; Made in Abyss, Kinnikuman); Youjo Shenki's 4-koma bucket (revisable at the extras programme); JoJo's three wiki fractionals (126.5 / 134.5 / 141.5) + Tanya's two — Sean's review; the 2027 / undated rows for C3 (THE ONE PIECE 2027-02 a series mint when firm); the Tennis pair's owner-scoped sitting.
    - (0) WHEN ANILIST ANSWERS: (a) the catch-up — refresh-anilist.ts --dry-run (read the queue) → --all → npm run heal → census (explain every delta; the C1 seasons' stale next-episode pointers go first); (b) the first OTHER snapshot — discovery-stage.ts --rankings (or Sunday 10:30 UTC) → read the three other lists' row counts (a full page is capped → add a page; verify MEDIA_SOURCE_ENUM) → audit-discovery.
    - (1) B's FIRST NEW-IP SITTING after the snapshot: recap.ts --scope seed (no-instrument titles marked) → Sean rules per title (`series` + newIp: true for a new IP; DIGIMON BEATBREAK 188388 mints with its Digimon relation) + an explicit PUBLISHED ruling in lib/rulings/visibility.ts when he wants one shown → seed dry-run → mint (STAGED) → rows → census.
    - (2) THE NEXT C SITTING: halo_airing 56 (Apothecary Diaries S3 + Part 2, Black Clover S2, Dandadan S3, Delicious in Dungeon S2, Frieren S3, Blue Box S2, Shangri-La S3, Oshi no Ko Final, Sakamoto Days S2, KonoSuba 4…), the extras-shaped ONA spin-offs (Re:ZERO Break Time S3 / S4, Youjo Shenki 2 — the Frieren-shorts ruling), New Prince of Tennis in its own owner-scoped sitting.
    - (3) EXTRAS WAVE 7: the work-list from disk (extras-context.ts <scratch-outdir> --targets same --list, 371 pending incl. 11 adopted rows), a P12 wave of 6-8 under PROTOCOL-extras.md; Opus research → Fable verification (staggered: never more than half a wave of verifiers at once — the limit lesson) → Sean rules → entries → sync dry-run → apply → audit 0 → census.
    - OWED / QUEUED (never silent): from wave 6 — a parallel-owner clause in validate-extras + null chapter fields from the proposer; the --entries proposer's cluster-conditional seats; Kaguya ep 40 / 41 partial vs rearranged; the Kaguya special's MAL 61903; Blue Exorcist's 2011 OVA 11266 (mis-dated → ~11.5); the Fruits Basket 'Special Comics' node; the interview-date trap (the page's own datePublished); the wiki category API's 50-item cap trap; Tanya's two fractionals + the Berserk count_mismatch flag (Sean's); from C1 — re-zero's S3 / S4 rows 51-79 (a RULED wiki page key, G59 B), ghost-in-the-shell-2026's rows, the 47 wiki rows' typing, the finder's component-lock needs season-ordinal labels; the consolidate items — heal-anchor-volumes' 1385 (one-piece 1029 null volumes — the AFG-writer churn question), the 30049 volumes-backfill event script, the seeded series' standing research (33 staged), step 3, Sean's sign-off queue (the Tennis annotation), the UI-pass items.
    - Earlier queue unchanged: Noragami's 拾遺集 shelf ruling; gintama Lesson 691 + ep 367; danmachi ep 1's date; Magus' Bride's second trilogy row @24.1; the 7DS shelf; the research-agent licensor-quote trap; the Aragoto OADs' story slot; E1 / E5 / E8; the wiki title parser gate; kaguya ep 24; ranma ep 161; the Coleus note; PoT ep 177 / 177-178; SP9 Episode of Sabo; the display-label title-language rule; the UI upcoming-schedule note; KonoSuba S1 dates, Goblin Slayer ep 10, Cry heart's date, the Conan application-window regime.
    - Batch 23 wave 1 stays parked.
- **RM8 My sign-off queues**: the Tennis annotation (asterisk_unreviewed 181), the two sliver sign-offs, the five fractionals, the Berserk count_mismatch flag, soul-eater-not's N22 anchor, the open-flag backlog (359). Done when: each is signed or dismissed by me.
- **RM9 Edge and database security**: the refresh functions refuse a call when `CRON_SECRET` is unset (ledger rule `P41`, tests and bundles with it, §12.161; **live since 2026-12-08 12:26:59 UTC**: the push of `6a1f2742` deployed all five, and the hourly cron calls since read 200, so the secret is set and equals Vault's; what deploys on a push is most likely Lovable, which is seen receiving every push; the deploy itself is not seen. It stays the deployer until I am back on the project, my ruling of 2026-12-08: RM43); the Lovable-era definer's `search_path` is set empty, not started (kit decisions of 2026-10-28). Done when: the second half is shipped too.
- **RM10 Gate and CI**: the system census named as the gate in `CLAUDE.md` and CI, a named check script, a format check in the gate, runner pins (kit decisions of 2026-10-28). Done when: one command runs the whole gate and the Profile names it.
- **RM11 Docs and upkeep**: scripts strictness as written policy (the README's "Scripts are not strict TypeScript" paragraph may be it: mine to say), a migrations section in the runbook, dependabot off and its branches cleared (**done 2026-12-08**: the config deleted in `01e0cb9c`, the four dependabot branches deleted on GitHub, their last commit ids in the R30 record ▸ My calls 10) (kit decisions of 2026-10-28; skill frontmatter, once on this list, was done on 2026-12-05, `f12caae6`). Done when: each is in.
- **RM42 Stuck runs read by source** (`G58`): 24 rows of `ingest_runs` stood at `running` on 2026-12-08 (the last from 2026-12-05). At the next consolidate, `run_stuck` is read by source before the heal marks the rows; if one function owns most of them, its budget is the fix (my answer of 2026-12-08, the R30 record ▸ My calls 12). Done when: the rows are read by source and marked, and a function that owns most of them has a piece of its own.
- **RM43 The functions' deploy moves to a route I use, then Lovable's access goes** (my ruling of 2026-12-08, the R30 record ▸ My calls 11: "Lovable as a deployer, yeah, we'll keep it until we work on it, and then we can address it and make sure we get it mapped to something that we do use"). Today a push to `main` deploys the five refresh functions; by what is most likely Lovable (it is seen receiving every push, its GitHub App is installed, and it is the one OAuth app authorized on the Supabase organization; the deploy itself is not seen). When I am back on the project, with RM9's second half: (1) the deploy is set up on a route I use, Supabase's own GitHub integration or the command by hand; (2) a push is proven to deploy by it (the functions' updated time against the push); (3) only then Lovable's access is removed from the Supabase organization and from GitHub. Removing Lovable first would stop the deploys. Until then nothing changes, and a change that must wait for my go stays off `main` (kit testing T107). Done when: a push deploys by the new route, Lovable holds no access, and the Profile's `deploy:` line says what deploys.

## Later

Wanted, not shaped yet.

- **RM12 The UI chip pass**: first the assemble lift into a shared module so `audit-ui-truth.ts` stops hand-mirroring buildMapping; then the derived continue line and its three-part note, the T24 volume label, the upcoming-schedule note, the release and watch-order sort, the React-hooks findings, the 820 kB chunk, listbox semantics. Done when: the pass ships and the UI-truth duplication is gone.
- **RM13 The permanence lock pass and the full re-evaluation**: finished series I sign are locked (permanence_candidate 53), after the UI pass shows the data is complete; old rulings are re-checked from a worklist of rulings whose ruled-on date predates their rule's last amendment. Done when: the candidates are locked or set aside and the worklist is empty.
- **RM14 The extras programme**: the related-works ledger (733 rows, 518 standing pending), in my ruled order: research prep, films first, films as entries on my picks, owner triage, step 3. Done when: no row stands pending without a ruling.
- **RM15 Queued `/add-rule` work**: the AFL non-episode-row audit class (project-arms 53), the continua chart cross-check gate, the chapter-count ceiling map, the day-of-week audit class; the 79 live rules with no audit class shrink one `/add-rule` at a time, when a wave produces a witness. Done when: each queued rule has its record, gate and audit class.
- **RM16 Engineering sidecars**: a shared `writeCuratedAnchor` in lib (P2), the rest of chain.ts#aggregate's duplication, the 9 unrecorded reasons in `docs/rulings.md`, the four SOURCE_CHAINS works with no AniList id, the AFG-expansion typing sweep, heal-anchor-volumes' 1385 and the volumes-backfill event script. Done when: each is landed with the census clean.
  - The open sidecars as `docs/STATE.md` held them until 2026-12-08, word for word, one a line (a new sidecar is a line here; the counts in them are that day's):
    - **CHRONOLOGY IS A NOTE, NOT A SORT (Sean 2026-09-07 with Cursor)**: two keys — `air_date` = release, `position` / episode `number` = watch order ('where do I go next'); in-story timeline stays information on the row (the Tanya film's note). If a franchise page ever needs a chronological sort, the shape is a `story_position` beside `position` — empty on almost every series, its own sourced rulings for a handful of IPs (Monogatari's Kizu, Fate/Zero, AoT No Regrets are the witnesses) — decided at the franchise UI pass, not before. The UI wish it serves: default sort by release, a toggle to watch order, filters on kind (T29) and standing (T27); no third key, no skippable flag
    - **watch_order_entries is keyed by (series, position) while identity is the AniList id** — the writer treats position as a mutable attribute (ruled, else re-derived) and the registry holds the join; a PK change to identity is the eventual schema fix, not now
    - **four SOURCE_CHAINS works still carry no AniList id** (Rosario+Vampire Season II, Trigun Maximum, GTO's Shonan Junai Gumi, Cobra's Galaxy Knights) — ownerInstrumentIds reads chain ids from `anilistMangaId` (Prisma Illya / JoJo / Haruhi registered 2026-09-05); the four are I41 map entries in sitting B, a separate step from E15's rule
    - **UI PASS NOTE (Sean 2026-09-05, ruling (f))**: the undated / announced related works (Infinity Castle Part 2, the Solo Leveling film…) are an UPCOMING SCHEDULE a series page could show — decide their surfacing at the design pass
    - **halo candidates ARE re-fetched** (corrected 2026-09-06: 704 of 979 unowned staged candidates carried a fetch within a day; one announced candidate with a passed start date, AniList's own data) — the earlier 'never re-fetched' sidecar was wrong; a candidate's status still reaches the catalog only through a sitting (the mint) or the daily refresh of an OWNED entry
    - chain.ts#aggregate ↔ resolve.ts: source_type + manga_status unified in T4.1 (T25); the rest of aggregate's field-by-field duplication (status, dates, totals) still a T2 sidecar
    - **curated anchor writes have no shared lib writer** (apply scripts upsert chapter_anchors directly; the A10/A47 normalizers are lib functions the scripts call — a `writeCuratedAnchor` in lib is the P2 home, queued)
    - audit-ui-truth.ts hand-mirrors buildMapping's decision points (the assemble lift into a shared module is the FIRST engineering piece of the UI chip pass, not before)
    - episodes.type has no per-row provenance column (needed before any public API)
    - 83 live rules without an audit class shrink one /add-rule at a time, when a wave produces a witness — never farmed
    - docs/rulings.md: 8 UNRECORDED reasons
    - **THE FULL RE-EVALUATION (Sean 2026-09-05, queued for the P25 lock pass / the UI pass):** a catalog-wide re-check of old rulings under every live rule — mechanical bridge = an `amendedOn` on ledger records + a worklist of RulingEntries whose `ruledOn` predates their rule's last amendment (rulings whose reasons encode superseded text are the only thing a deep cannot see); not now
- **RM17 UI-phase skills**: the design system, motion and component conventions the homepage and series-card rework sets. Done when: one page is done and its repeating parts are a skill.
- **RM37 The test account at launch**: before the site is launched for real, the one test account (`docs/architecture.md` §5) is removed or given a strong password, since its old password is in this public repo's history. Done when: the old password no longer signs in.
- **RM36 Two app to-dos the theming labs found** (noted 2026-09-05; they are app work, not theming work):
  - the zone-owns-texture rule has no ledger id (`P29` and `P30` say it should have one)
  - `MappingStrip`'s 6px hatch period hides the `source_only` marker on tails under about 12px, so the honest-gap marker vanishes exactly when the gap is smallest; not yet verified against real data
  - Done when: the rule has its record by `/add-rule`, and the marker is checked on real data and fixed or dismissed.
- **RM38 the design system against the kit's read** (claude-kit R19, 2026-12-07): the kit read this repo's tokens, text styles, parts, inventory and guard against its frontend practice, a checker read every row again, and the list is `~/Projects/claude-kit/docs/runs/2026-12-07-milestone-6/sweep/mangamapper/gaps.md`: 18 rules it follows, 31 rows it lacks or does another way, 4 it does that the practice does not say. At the next tidy the list is read against the files as they then stand, and each row is fixed, kept as a row of "Where this project differs from the kit", or left with its reason. Done when: every row has one of the three. Read at the tidy of 2026-12-08 (claude-kit R30): each row's standing is in `docs/restructure/2026-12-08-r30-level-with-kit.md` ▸ "The sweep's list, row by row" (the doc rows and the inventory rows closed; the guard on raw values is the next tidy's step); it closes when my calls 2, 3, 7 and 8 there are answered.
- **RM39 What the design doc held that is work to do** (moved out of `DESIGN_SYSTEM.md` on 2026-12-08, when it was cut to its number; each stands word for word in `DESIGN_LOG.md` under the old section named):
  - the phase-2 parts' rework notes (old §3.1 to §3.3: `CollectionSection`, `SeriesCombobox`, the library views and forms, `SeriesCard`, `AnimeDetail`'s full layout rework, `Auth`, `Library`)
  - the duplication still open (old §5: the reader-URL rewriting, the `readerOptions` memo, the assignment diff-and-save, the Radix Select class string in three files)
  - the device and responsive pass (old §6, logged 2026-08-21: touch devices, hover-only affordances, pointer coarseness on the strip, the field's ramps on mobile)
  - the expanded card's known open items (old §7: the 4 anchor-shadowed estimated rows, `AnimeDetail`'s pre-merge patterns)
  - Done when: each is done with the UI pass (RM12) or phase 2, or dismissed by me.
- **RM40 Named text styles worn, and a gate on them** (kit frontend F4): `--text-label`, `--text-body` and `--text-heading-3` (named `--tx-label`, `--tx-value`, `--tx-title` until 2026-12-10) are named in `src/index.css` at the values the rules set, and no part wears one; type is set by classes in 266 places (144 `text-xs`, 96 `text-sm`, 26 in 15 other sizes). Each swap to `font: var(--text-…--font)` is checked by a render before and after, since the shorthand resets weight and variant; the odd sizes (5px to 15px and two in rem, 18 places) are mine to rule on: a named style each, or folded into the scale. Done when: every size is a named style and the gate refuses any other.
  - My answer, 2026-12-08: with the UI chip pass (RM12), which renders every part anyway; not before.
- **RM41 What the first full tidy found and left** (2026-12-08, claude-kit R30; each row's evidence is in `docs/restructure/2026-12-08-r30-level-with-kit.md`):
  - `chapterForEpisode` (`src/lib/mapping.ts`) is called by nothing, while `docs/components/episode-list.md` §10 describes it as what a strip click does: wire it or correct the contract
  - `useCatalogSearch` and `catalog.search` have no caller (the field's grep is its own filter)
  - no component, page or hook has a test beyond About, NotFound and `usePositionLookup`; `src/lib/format.ts` depends on locale and timezone
  - `@supabase/supabase-js` is under devDependencies and the app imports it
  - `--font-mono` is defined twice with different fallbacks (`@theme` and `:root`); the Tailwind 3 border-color compatibility rule may be dead
  - eight `eslint-disable-next-line react-hooks/exhaustive-deps` in `CatalogField.tsx` give no reason
  - the library toolbar's ToggleGroupItem class string stands ten times, the reader-picker Select block three times, `interface ReaderOption` three times (with RM39's duplication)
  - `.env.example` names only the test account; the README names the two `VITE_` variables
  - quieter text by opacity (kit frontend F20): the pairs are measured first, at the next tidy's guard step, and kept until then (my answer of 2026-12-08, the R30 record ▸ My calls 8)
  - `getTopAiringAnime`, `getAllAnime` and the `DEV_FILLER` block in `src/data/mockAnime.ts` have no caller (met 2026-12-08, deleting the mock source)
  - `cron-auth.test.ts`'s first runner import gets its own allowance, and test files leave the lib hash, with the next lib change (the R30 record ▸ My calls 15)
  - eslint's `no-unused-vars` is off; `noUnusedLocals` holds locals and imports in `src/` only (`tsconfig.scripts.json` and `tsconfig.node.json` leave it off: 30 in 16 files under `scripts/ingest`, counted 2026-12-08), and nothing holds an unused export or parameter
  - the gate the README names ends in `npm run system:census` and the Profile's does not (RM10)
  - Done when: each is fixed, has its own item, or is dismissed by me.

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

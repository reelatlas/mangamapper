# The rules ledger

> GENERATED from `scripts/ingest/lib/ledger/*.ts` by `scripts/restructure/gen-docs.ts` — do not edit by hand. Edit the record, run `ledger-check`, regenerate. Rulings (per-series instances) are in `docs/rulings.md`.

## Where things go — the five kinds

| kind | what it is | home | direction of truth |
|---|---|---|---|
| **Rule** | a universal predicate (A1, sliver, ownership guard) | a ledger record → lib gate → audit class → this file | ledger → code → audit (spec first; never generated from code) |
| **Ruling** | an instance for one series/episode/franchise | a typed map in `scripts/ingest/lib/rulings/` → `docs/rulings.md` (generated, keyed by series) | code map → generated index |
| **Architecture fact** | how the system is built | `docs/architecture.md` | prose |
| **Process** | how a session works | the skill + `docs/changelog.md`; a P-row here only where an agent must cite it | skill text |
| **Trap** | a source or pipeline lie | `.claude/agents/research-agent.md` / `.claude/skills/apply-batch` traps | agent/skill text |

**Capture routing:** a rule → record + gate + audit class · a source trap → research-agent · a pipeline trap → apply-batch · a ruling → the map (with reason) · a process fix → the skill + changelog.

## Family strip — one line per rule

**A — Anchors & position** (47)
- `A1` Filler / anime-only rows never carry anchors — aka `invariant 6`, `hard invariant 6`, `A1 rule`, `filler rows never carry anchors`
- `A2` Cameo / sliver borrowings are never anchors — aka `A2/A3`, `cameo rule`, `cameo/sliver borrowings`, `A2/A3 rejected-as-anchors`
- `A3` Exact per-episode adaptation always becomes an anchor — aka `GTO lesson`, `GTO 20/21 lesson`, `rearranged-zone rule`, `rearranged zones`
- `A4` Series coverage = furthest chapter adapted in the run — aka `A4 rule`, `coverage = max`, `coverage = furthest adapted`, `Ippo finale lesson`, `A4 finale rule`, `A4 coverage=max`
- `A5` D4: the A1 gate at the AFG writers — aka `D4`, `A1/D4`, `A1 / D4 chart`, `A1 / D4 episode-type refusal`
- `A6` An A1 hit is a triage fork, never an auto-delete — aka `A1 triage`, `Toriko deletion`, `Toriko deletion precedent`, `A1 outcome verification`
- `A7` Proven zone-level-only knowledge is acknowledged, not open — aka `zone-acknowledged`, `zone-acknowledged marker`, `acknowledged approximation`
- `A8` END = last mainline chapter in running order (honest record) — aka `END = running order`, `honest record`, `anchor = honest record`, `finale anchors to what it adapts`, `END definition`, `pages, not numbers`, `behind is not a basis`
- `A9` An END below its START is lifted to the max adapted chapter — aka `running-order END normalization`, `running-order END convention`, `Dagashi S1 normalization`
- `A10` START: the first chapter first shown, in story order — aka `sliver rule`, `START = first chapter animated`, `A1 + sliver rule`, `A-6`, `E3`, `batch-19 E3`, `start_sliver_mismatch`, `start_without_span`, `seeded starts`, `start_off_rows`, `edges_without_rows`, `deriveStart`, `first showing START`
- `A11` Majority rule for START (superseded by the sliver rule) *(superseded)* — aka `majority rule`, `START majority rule`, `first FULL chapter rule`
- `A12` Relocated openers are never the START — aka `AoT ep-87 rule`, `AoT-87 rule`, `relocated openers`, `relocated openers are never the START`
- `A13` An episode row displays the FIRST chapter it animates — aka `first-chapter ruling`, `first-chapter display`, `episode display = FIRST chapter animated`, `display shows START`, `display anchors at starts`, `display/continue split`
- `A14` An exact record outranks any derivation — aka `Gintama ep-35 rule`, `Gintama ep-35 report`, `exact record outranks derivation`, `exact-record-outranks-derivation`
- `A15` Derived start = prev end + 1, clamped, never across reorder — aka `derived start fallback`, `derive guard`, `prevEnd+1 derivation`
- `A16` Successor-span cap on derived starts — aka `successor-span cap`, `one-chapter-dip class`, `successor cap`
- `A17` A backwards-jumping successor never sets its predecessor — aka `AoT-87 extension`, `AoT-87 rule (extended)`, `predecessor floor`, `backwards-jumping successor`, `Sailor Moon ep-72 report`
- `A18` Reorder regime: formulas never bridge a reorder — aka `reorder regime`, `formulas never bridge a reorder`, `MHA 107/113 report`, `reorder hole`, `the START clause`, `start reaches back`
- `A19` Research/manual anchors render AS STORED, even non-monotonic — aka `non-monotonic display ruling`, `as-stored rendering`, `render as stored`, `C3 out-of-order zones (b15)`
- `A20` Derived AFG anchors keep only the non-decreasing trend — aka `anchor monotonicity`, `LNDS`, `spike filter`, `derived-tier monotonicity`, `divider/LNDS derivation`
- `A21` Start-sanity guard on derived rows — aka `start-sanity guard`, `start sanity`, `Oshi ep-4 lesson`
- `A22` Block-end aggregate anchors are a deprecated shape — aka `block-end anchors deprecated`, `block-end aggregate anchors`, `arc-block anchors`
- `A24` Anchor tier precedence at the (series, episode) key — aka `continua precedence`, `curated precedence`, `anchor precedence`, `anchor tier precedence`, `HxH ep-140 lesson`, `one-anchor-per-episode PK`
- `A25` Curated-consistency: derived rows never contradict a ruling — aka `curated-consistency`, `curated-consistency precedence`, `Boruto ep-219 lesson`
- `A26` MU pin redundancy keys on the pin episode — aka `MU pin redundancy`, `pin-episode redundancy`, `MU-pin episode-keyed redundancy`, `AoT 88-89 lesson`, `AoT 88-89 report`
- `A27` Anchor freshness: a stale frontier stays truthful-but-old — aka `anchor freshness`, `stale frontier`, `stale-anchor class`, `anchor-freshness rule`, `MU class C`
- `A29` Bonus / fractional chapters: record, never drop — aka `Vanitas lesson`, `Vanitas amendment`, `bonus/fractional chapters: record, never drop`, `fractional anchors`
- `A30` Full adaptation record: chapters_adapted in adaptation order — aka `full adaptation record`, `full-record ruling`, `full-record protocol`, `chapters_adapted`
- `A31` Re-use never anchors; sharing never moves position — aka `re-use never anchors`, `shared chapters`, `re-use is true data`, `sharing never moves position`
- `A32` Anchors never encode resume positions — aka `anchors never encode resume positions`, `mu-558-as-anchor`, `MU resume pointer`
- `A33` Anchor-aware interpolation between confirmed points — aka `anchor-aware interpolation`, `anchored interpolation`, `piecewise interpolation`
- `A34` Beyond the frontier, the honest estimate is no estimate — aka `Kenshin rule`, `beyond-frontier rule`, `beyond-frontier null rendering`, `beyond-frontier honesty`
- `A35` Frontier-tail triage: three causes, never auto-fix — aka `frontier-tail triage`, `frontier_tail_null triage`
- `A36` Section envelope: a header shows the true span of its rows — aka `section envelope`, `section header envelope`, `partial knowledge renders as partial`
- `A37` Tail honesty: no manga_only tail without a reached frontier — aka `tail honesty`, `coverage gate`, `tail honesty / coverage gate`, `anchorsReachEnd`
- `A38` latestKnown synthesis for finished, anchor-less entries — aka `latestKnown synthesis`, `coverage synthesis`, `synthesized coverage`
- `A39` Canon gap >12 episodes between anchors = research target — aka `anchor_gap_research target`
- `A40` Loose series: anchors are borrow-maps, exempt from integrity — aka `loose exemption`, `loose ruling`, `borrow-maps render as stored`, `mapping_mode loose`
- `A41` A rearranged/graft annotation settles a reorder for audits — aka `ruled reorder exemption`, `rearranged/graft exemption`, `settled reorders`
- `A42` An exact anchor with no episode row synthesizes the row — aka `anchored row-less episodes`, `cells-at-work 12/13 lesson`, `cells-at-work 12/13`, `anchor_without_row`, `annotation_without_row`, `orphan anchor`, `orphan records`, `row presence`
- `A43` Annotations are first-class; asterisk review is a queue — aka `asterisk model`, `asterisk review workflow`, `annotations are first-class`, `episode_annotations`
- `A44` Position-less rows: a ruled row never takes an anchor — aka `anchor suppression`, `ANCHOR_SUPPRESSED`, `anchorless rows`, `position-less rows`, `cover-page serial rule`, `suppressed anchor`
- `A45` Retired annotations: a refuted fact is retired by ruling — aka `retired annotations`, `RETIRED_ANNOTATIONS`, `annotation retirement`, `annotation-delete shape`, `annotation deletion`, `annotation_retired_standing`, `retire an annotation`
- `A46` Positions on a parallel series are correspondence — aka `correspondence`, `correspondence not adaptation`, `series_arcs`, `episode_correspondence`, `RULED_ARCS`, `RULED_CORRESPONDENCE`, `arcs partition`, `aligned divergent anime_only manga_only`, `no anchors on a parallel series`, `parallel_has_anchor`, `arcs_not_partition`, `correspondence_incomplete`, `correspondence_invalid`, `the L-P queue`, `two views one table`, `honest dash on a parallel series`
- `A47` END: where the storyline leaves off, at any size — aka `END-side sliver`, `end sliver`, `owned tail`, `tail sliver`, `the A10 twin`, `sliverEnd`, `end_sliver_mismatch`, `END does not advance on a tail`, `trailing scrap`, `end_off_rows`, `deriveEnd`, `first showing END`, `existence clause`
- `A48` A re-derive never removes a stored anchor without a flag — aka `no silent anchor removal`, `stop and list`, `held anchors`, `anchors_held`, `anchors_removed`, `RM58 call 5a`, `RM58 call 5b`, `the Shippuden 1-31 loss`, `RM68`
- `A49` In order or out of order is stored apart from how much — aka `placement`, `in order or out of order`, `in_order`, `out_of_order`, `in order or out of place`, `row_outside_run_unplaced`, `RULES line 23`

**C — Continue-read regimes** (13)
- `C1` C1: a mid-chapter ending continues in the straddled chapter — aka `C1 rule`, `mid-chapter straddle`, `mid-chapter END`, `straddled chapter`
- `C2` C2: continue-read flows forward (the coverage walk) — aka `C2 rule`, `anime parity`, `parity continue`, `C2 ANIME-PARITY continue rule`, `open the book here`, `the coverage walk`, `coverage walk`, `continue walk`, `walkContinue`, `first unfinished chapter`, `covered means finished`, `the point flows forward`, `forward rule`, `a skip is a fact on the row`, `rowFacts`, `skip outcomes`, `previously adapted`
- `C3` C3: a continue below covered chapters noted the skip *(superseded)* — aka `C3 rule`, `skip notes`, `skip-on-arrival note`, `C3 skip-note predicate`, `C3 clarification`
- `C4` C4: single-source-final — aka `C4 rule`, `single-source-final`, `single-source final`, `do-not-demote`
- `C5` Continue-read is governed by coverage: the walk — aka `continue-read regimes`, `regime choice`, `continue point (b17)`, `continue point`, `C1 C2 C3`, `continue-read = a regime choice`, `covered-or-not test`, `back-jump continue`
- `C6` continue_kind: open \| walk \| post_series; the ruled note — aka `continue_kind`, `continue_kind vocabulary`, `parity | unseen | post_series`, `hole | open | walk | post_series`, `open | walk | post_series`, `continue_note wording`, `continueNote`, `the ruled note`
- `C7` Curated continue metadata survives writers and healers — aka `parity-continue preservation`, `continue fields survive re-derive`, `curated continues`, `CURATED_CONTINUES`, `continue_source`, `continue provenance`, `continue_provenance_missing`, `curated continue overwritten`, `writeCuratedContinue`
- `C8` AFG continue-from is reading guidance, not the frontier — aka `continue-from is guidance`, `continue-from-is-guidance`, `sanity band`, `40-chapter band`, `three-numbers model`
- `C9` Default continue = anchor end + 1 (superseded by C2) *(superseded)* — aka `continue-reading points`, `end+1 default`, `default continue = end + 1`, `apply-continue-points`
- `C10` The chapters list holds every chapter the episode adapts — aka `the chapters list`, `chapters list from the rows`, `a part is in the list`, `a bigger piece from elsewhere is a part`, `RULES line 1`, `RULES line 2`, `RULES line 3`
- `C11` The rest of a chapter after a glimpse is the whole chapter — aka `the rest after a glimpse`, `rest of a chapter after a glimpse`, `afterGlimpse`, `RULES line 5`
- `C12` A fact worked out with no page read says so — aka `best estimate`, `(best estimate)`, `a worked-out fact says so`, `RULES line 17`
- `C13` Two neighbors that share a chapter each hold a part — aka `neighbors share a chapter`, `each neighbor holds a part`, `neighbors_share_whole`, `RULES line 22`, `a row that says whole there is put right`

**T — Typing & taxonomy** (33)
- `T1` Episode-type vocabulary: four stored tokens — aka `four tokens`, `AFL class map`, `CLASS_TO_TYPE`, `episodes.type vocabulary`, `type_corrections allowed types`
- `T2` Episode-type semantics (Sean 2026-08-25) — aka `episode-type semantics`, `Sean's vocabulary`, `typing vocabulary`, `filler = zero canon`, `consensus-canon`, `mixed = canon AND non-canon`
- `T3` Filler = outside both canons (b17 D3 form) *(superseded)* — aka `b17 D3`, `outside both canons`, `b17 D3 form`
- `T4` Typing precedence: override > AFL > AFG (advisory) — aka `typing precedence`, `AFL/AFG advisory`, `AFL is the type authority`, `fandom + accounting beats AFL`, `AFL label past table stop`, `override > AFL > AFG`
- `T5` AFL wins, always (2026-08-22 form) *(superseded)* — aka `AFL wins`, `AFL wins, always`, `AFL owns episode types`
- `T6` Retypes are standing rulings in EPISODE_TYPE_OVERRIDES — aka `EPISODE_TYPE_OVERRIDES`, `episode-type overrides`, `eyeshield ep-74 lesson`, `retype stays research-tier`, `type corrections via overrides`, `assert-type-overrides`
- `T7` Chapter overlap never proves filler (zatch-bell lesson) — aka `zatch-bell lesson`, `overlap rule`, `overlap ≠ filler`, `chapter overlap never proves filler`
- `T8` Rehash with nothing new = filler; mixed needs new canon — aka `rehash rule`, `overlap discount clause`, `A-5`, `rehash = filler`, `rehash discount`
- `T9` Consensus-original class: declared canon side story *(superseded)* — aka `Boruto/Black Clover precedent`, `consensus-original class`, `author-declaration discriminator`, `licensed canon side story`
- `T10` Only-ending class: filler + annotation + asterisk (X) — aka `only-ending class`, `only ending`, `X 21-24 class`, `X only-ending`
- `T11` Caught-up-padded-out class: padding is filler (DSQ) — aka `caught up, padded out`, `caught-up-padded-out class`, `DSQ class`, `padded finale`
- `T12` Contested-ending class: all canon, annotated (Evangelion) *(planned)* — aka `contested canonical ending`, `contested-ending class`, `Evangelion ending class`
- `T13` Any final-episode debate is annotated — aka `final-episode debate annotation`, `ending-debate annotation`, `ANY debate about final episodes`
- `T14` anime-only-canon ≠ anchor desert (Black Clover lesson) — aka `Black Clover lesson`, `anime-only-canon ≠ anchor desert`, `anime-only-canon has no chapter counterpart`
- `T15` AFG-expansion typing: the row flag must be mapped — aka `eyeshield lesson`, `AFG-expansion typing`, `flags must be mapped`, `AFG-expansion typing sweep`
- `T16` AFG '* Filler' title marker is annotation, not a name — aka `AFG title-marker rule`, `* Filler marker`, `eyeshield title report`, `AFG "* Filler" title-marker rule`
- `T17` Base-type padding: gaps take the series’ own base type — aka `base-type padding`, `canon-default typing`, `canon-tier spans`, `canon-default`
- `T18` Legend by count: badges from data, not source-type branches — aka `legend by count`, `legend-by-count`
- `T19` Display vocabulary: canon / mixed / filler / {noun} only — aka `type-badge vocabulary`, `TypeBadgeKind`, `sections never arcs`, `source_only badge`, `noun only badge`, `display vocabulary`, `studio original label`, `anime_only badge retired`
- `T20` source_type derivation (AniList source + country) *(superseded)* — aka `source_type derivation`, `sourceType`, `source typing`, `source_type vocabulary`
- `T21` Derivative-manga rule (Evangelion class) — aka `derivative-manga rule`, `Evangelion class`, `Evangelion/Madoka class`
- `T22` manga_status vocabulary and the 'anime_only' homonym — aka `manga_status vocabulary`, `MANGA_STATUS_MAP`, `manga_status 'anime_only'`, `hasSource`, `anime_only homonym`
- `T23` Format is orthogonal to canon standing — aka `format ⟂ canon standing`, `format-is-orthogonal`, `format is orthogonal to standing`, `never overload episodes.type`
- `T24` LN instrument ruling: volume-space for light novels — aka `LN instrument ruling`, `LN class`, `light-novel instrument`, `Queue 3 LN ruling`, `LN volume-space instrument`
- `T25` Source is series identity: the SOURCE_KINDS registry — aka `SOURCE_KINDS`, `source kinds registry`, `source-kinds`, `D-9`, `source is identity`, `source is series identity`, `SOURCE_TYPE_OVERRIDES`, `hasInstrument`, `hasSource vs hasInstrument`, `series_without_source_kind`, `studio original`, `fail closed source`, `visual novel source`, `game source`
- `T26` Overrides are annotations, never a fourth episode type — aka `overrides are annotations`, `adopted annotation`, `adopted`, `retconned`, `side_source`, `adopted basis`, `community canon is not a type`, `no fourth type`, `D-10 annotations`, `annotation_invalid`, `chain_source`, `reading chain`, `the chain`, `chain_source_unmapped`, `side_source_on_chain`, `source_work_unlabelled`, `a license is not adoption`, `license is not adoption`, `a licence is not adoption`, `licence is not adoption`, `the adoption sitting`, `T26 sitting`, `side_source_unadopted`, `weight-bearing tie`, `weight not kind`, `sideSourceStandingProblem`, `only-tie`, `the parallel clause`, `corresponded`
- `T27` Standing is canon / mixed / filler, relative to the source — aka `three standings`, `canon mixed filler only`, `anime-only-canon retired`, `AFL anime_canon mapping`, `aflAnimeCanon`, `afl_anime_canon_unruled`, `standing migration`, `D-10 standing`, `anime only retired`
- `T28` mixed needs a substantial share: the episode's job decides — aka `mixed_fragment_only`, `T28 discrepancy queue`, `materiality bar for mixed`, `episode job test`, `what is this episode's job`, `fragment is an annotation`, `slivers are not mixed`, `Claymore-26 shape`, `mixed threshold`, `canon sliver`, `sole adaptation`, `load-bearing sliver`, `graft flip`, `the FotNS-57 test`, `sole-adaptation exception`, `the sliver clause`, `significance not size`, `weightless sliver`, `the unverified share`, `unverified_share`
- `T29` The format axis: derived, stored, never a type — aka `format axis`, `episodes.format`, `FORMAT_OVERRIDES`, `heal-format`, `format_missing`, `episode_without_component`, `watch_order_kind_missing`, `D-11`, `tv ova special movie recap`
- `T30` Standing on a parallel series: from the outline or not — aka `parallel standing`, `from the outline or not`, `the timelines model`, `timeline D`, `studio padding`, `the story test`, `load-bearing test`, `B vs D proxy`, `anime-only telling`, `arc_row_conflict`, `DBS standing`
- `T31` No-instrument shape: originals enter, publish by ruling — aka `no-instrument shape`, `the no-instrument shape`, `the no-instrument family`, `originals`, `no instrument`, `newIp`, `new IP`, `the partition`, `source families`, `OTHER_SOURCES`, `other family`, `airing-other`, `popular-other`, `upcoming-other`, `isNoInstrumentSource`, `seedRelationHold`
- `T32` Discontinued: a source that stopped without an ending — aka `Discontinued`, `discontinued`, `source status Discontinued`, `stopped without an ending`, `SOURCE_STATUS_OVERRIDES`, `ruled source status`, `mangaStatusFor`, `heal-source-status`, `the ten-year line`
- `T33` Every short first showing carries its weight and its reason — aka `a short showing carries its weight`, `short_showing_unweighted`, `weight with the reason in words`, `RULES line 21`

**N — Numbering, counts & chapter spaces** (33)
- `N1` Episode-floor invariant — aka `episode-floor invariant`, `episode floor`, `floor rule`, `EXTRAS_ADOPTED`
- `N2` Lone-row overshoot is a typo candidate — aka `floor-rule typo lesson`, `eyeshield-21 155 lesson`
- `N3` The community-consensus episode count is the truth — aka `community-count rulings`, `community-count rule`, `community count rule`, `numbered-vs-event rule`, `COMMUNITY_COUNT_OVERRIDES`
- `N4` Movies count only when numbered — aka `movies count only when numbered`, `movies rule`, `Initial D rule`, `order-only components never count`
- `N7` Numbered-specials research trigger — aka `numbered-specials research trigger`, `REVIEWED_NUMBERED_SPECIALS`, `numbered specials trigger`
- `N8` Recap rule — aka `recap rule`, `Monogatari precedent`, `excluded_recap`
- `N9` In-between entries live at fractional positions — aka `fractional ruling`, `mashle ruling`, `fractional in-between entries`, `fractional numbering convention`
- `N10` Fractional wiki labels prove a shared numbering space — aka `fractional wiki labels prove a shared space`, `fractional evidence`
- `N11` Source numbering translation (the Ryuusui lesson) — aka `source numbering translation`, `Ryuusui lesson`, `Dr. Stone / Ryuusui lesson`, `numbering-space translation`, `SOURCE_NUMBERING_SHIFTS`, `shift verification`
- `N12` A shift names the source spaces it applies to — aka `per-source numbering spaces`, `mashle lesson (spaces)`, `source spaces`
- `N13` Anchors and annotations translate like episode rows — aka `anchor numbering translation`
- `N14` Research anchors convert to OUR numbering at apply — aka `anchor numbering conversion`, `Haikyu ep-85 lesson`
- `N15` Continua episode conversion from MAL-style numbering — aka `AFG episode-numbering conversion`, `continua numbering conversion`
- `N16` AFG numbering alignment gate (±12) — aka `AFG numbering alignment gate`, `AFG alignment gate`, `alignment gate`, `±12 alignment`, `AFG numbering alignment`
- `N18` Per-series episode rulings apply in a fixed order — aka `episode-row ruling order`, `episodes writer gate`, `filterEpisodeRows`
- `N19` Merge within the TRANSLATED range; purge the stale zone — aka `stale-zone healing`, `translated-max merge boundary`
- `N20` Shift-ruled counts never include dropped rows — aka `YYH class`, `community-count restructure heal`
- `N21` Shifts are declared, never inferred — aka `declared shifts only`, `Sean's UY report`, `title-alignment verification`, `WIKI_NUMBERING_SHIFTS`
- `N22` Chapter-NUMBER space, not chapter-count space — aka `Tokyo Ghoul 144/143 rule`, `Tokyo Ghoul rule`, `count-space vs number-space`, `chapter-number vs chapter-count spaces`, `chapter-number space`, `one display, one space`
- `N23` Same-edition band (0.8) — aka `same-edition band`, `same-edition band (MU latest)`, `0.8 band`, `sameEditionLatest`
- `N24` Effective total: MU latest bounds the denominator — aka `effective total`, `effectiveTotalChapters`
- `N25` Manga totals from AniList, else latest (superseded) *(superseded)* — aka `manga totals (§2)`, `latest not total`
- `N26` Chapter-floor invariant — aka `chapter-floor`, `chapter-floor invariant`, `chapter floor`, `Kakegurui 9 lesson`
- `N27` Every latest_known writer uses bestLatestKnown — aka `latest_known writer gate`, `Sean's standing rule (use the best info available)`, `best-available latest_known`, `bestLatestKnown`
- `N28` Chapter-space gate (all anchor writers) — aka `D1 chapter-space`, `chapter-space gate`, `chapter-space gates`, `chapter-space gates (all anchor writers)`, `Boruto ch-710 class`, `Slime/4KOTA class`, `out_of_space`
- `N29` Chapter-string parsing: trailing chapter is the end — aka `chapter-string coverage end`, `lastChapterNumber`, `chapterInRange`
- `N30` Spinoff/bonus chapters are labeled, never mainline numbers — aka `spinoff/bonus labeling`, `bonus chapters never mainline`
- `N31` Watch-order entries: canonical, surfaced only by ruling — aka `watch-order entries: canonical + surfaced-by-ruling`, `watch-order entries`, `RULED_LABELS`, `surfacing parked`
- `N32` Watch-order v2: entries render and count as units *(planned)* — aka `watch-order v2 unit rendering`, `fractional watch-order positions`, `the reference point (watch order)`
- `N33` Every non-main entry carries its reasoning in data — aka `research-logged non-main entries`, `non-main entries carry the why`
- `N34` Episode totals derive, then floor, then cap — aka `episode totals derivation`
- `N35` Ruled chapter space: a proven numbering beats AniList totals — aka `ruled chapter space`, `chapter space override`, `CHAPTER_SPACE_OVERRIDES`, `ruledChapterSpace`, `totals re-base`, `propagated scalar`, `the 260-that-is-255 class`, `sourceShifts`, `source chapter shift`, `chapter shift`, `toRuledChapter`, `printed numbering`, `the reading edition`
- `N36` A chapter total is the main story's last chapter number — aka `what a chapter total counts`, `last printed number`, `unnumbered final chapter`, `最終話`, `chapter 0 not counted`, `after-story volume`, `scope ruling of a total`

**I — Identity, franchise & structure** (48)
- `I1` Our slug is the identity — aka `identity`, `our slug is identity`, `canonical identity is ours`, `own-slug identity`
- `I2` Identity registry: every external id maps INTO our id — aka `identity registry`, `registerIds`, `ID COLLISION`, `series_external_ids`
- `I3` AFG↔canonical registration by evidence strength — aka `registration tiers`, `AFG match tiers`, `identity-first, flag-first`
- `I4` A title key two series claim never auto-matches — aka `ambiguity rule`, `the ambiguity rule`, `needs_ruling`
- `I5` One AFG id per series; a registration is never overwritten — aka `one afg id per series`, `registration never overwritten`
- `I6` MangaUpdates identity only via the MangaDex bridge — aka `MU identity bridge`, `MangaDex bridge`, `MangaDex-bridge-only identity`
- `I7` AniList is the naming authority — aka `naming authority`, `AniList naming authority`
- `I8` Match ladder: source_map → seed → title → synonym → flag — aka `match ladder`, `match confidence order`, `matching ladder`
- `I9` One AniList id per AFL slug — aka `one AniList id per AFL slug`, `match duplicate`
- `I10` AniFiller seed is a matcher fact, never shipped data — aka `AniFiller seed`, `seed is a fact only`
- `I11` Dispositions are durable rulings, not cache state — aka `titles:excluded`, `MANUAL_EXCLUDE`, `dispositions`, `source_map dispositions`
- `I12` Duplicate AFL pages: more classified episodes wins — aka `duplicate rule`, `more classified episodes wins`
- `I13` Standalone works enter by their instrument (films ruling) — aka `movies/OVAs excluded`, `movies are OUT of v1`, `movie/OVA exclusion`
- `I14` Alias-corruption victims are excluded, not repaired — aka `alias-corruption exclusion`, `stolen slug`
- `I15` One continuous story = ONE series — aka `franchise baseline`, `one story = one series`, `one continuous story = ONE series`
- `I16` Narrative shifts, remakes and spin-offs are separate series — aka `Naruto→Shippuden pattern`, `Naruto/DragonBall baseline`, `major narrative shifts = separate series`, `remakes are separate`
- `I17` Relation kinds and direction — aka `relation kinds`, `relationship direction`, `series_relations vocabulary`
- `I18` AFL page boundaries are a hypothesis, not ground truth — aka `one AFL page = one series prior`, `franchise evaluation`, `AFL page boundaries are the starting hypothesis`
- `I19` In-flow movies/OVAs join their series as kind components — aka `in-flow extras stay in`, `in-flow movies/OVAs`, `bridge formats`, `component kind`
- `I20` AFG structuring is evidence, never mirrored — aka `AFG as story-flow reference`, `AFG structuring is evidence`, `ruled splits stay split`
- `I21` Ownership guard: a walk never enters another series' entry — aka `ownership guard`, `Sean's :re ruling`, `ownedAnilistIds`
- `I22` Early-stop: the walk halts once the target is covered — aka `early-stop`, `chain early-stop`, `walk refuses ambiguity`, `MAX_CHAIN`
- `I23` Prequel-hijack fallback — aka `prequel-hijack fallback`, `prequel side-story fallback`, `Berserk Memorial class`, `MONSTERS ONA`
- `I24` Stitch candidacy: AFL classifies MORE than aired — aka `stitch candidacy`, `scope-audit gate`, `lumped page`, `lumped-page signature`
- `I25` Finalize gate: the chain must cover AFL's numbering ±2 — aka `stitch finalize gate`, `finalize gate`, `±2 gate`, `±2/lag finalize gate`
- `I26` Lag rule: excess that fits the newest component is AFL lag — aka `lag rule`, `airing-lag allowance`
- `I27` Ruled extensions run beyond the AFL page — aka `ruled extensions`, `ruledExtent`, `AFL-lag class`, `Kingdom/Beastars/Black Butler class`
- `I28` An extension never re-keys or renames a series — aka `extension is structure only`, `id/title stable`, `id/title/afl_slug never change`
- `I29` AFG extension merges, never replaces — aka `AFG extension (merge, never replace)`, `afg-extend`, `merge-never-replace`, `extend candidacy by structure`
- `I30` Expansion identity: exact-match-or-flag — aka `expansion guards`, `exact-match-or-flag`, `dedup guard`
- `I31` Expansion is stitch-aware — aka `stitch-aware expansion`, `expansion is stitch-aware`
- `I32` AFL-range merge: refresh rewrites only AFL's own range — aka `AFL-range merge`, `AFL-range merge rule`, `AFL-range merge on refresh`
- `I33` Episodes outrunning the structure trigger reconciliation — aka `structure reconciliation`, `reconcile-structure`, `AoT Final Chapters finding`
- `I34` Stitched-series guard: refresh never touches structure — aka `stitched-series guard`, `stitcher ownership`, `refreshStitchedVolatile`
- `I35` No degenerate component spans — aka `no degenerate component spans`, `Santen Sensou-hen lesson`, `degenerate span`
- `I36` Source-scope: an entry shows ONLY its own range of the manga — aka `source-scope enforcement`, `source-scope rule`, `the Naruto bug`, `scope leakage`, `series_scopes`
- `I37` Continuation handoff: adjoining sibling scope = flow — aka `continuation handoff`, `claimed continuation → handoff`, `continues in X`
- `I38` The source manga is the ADAPTATION edge of type/format MANGA — aka `manga link selection`, `anime→manga linkage`, `pickManga`
- `I39` Ruled structure: numbered extras and span overrides — aka `ruled structure`, `RULED_STRUCTURE`, `numbered extras`, `span override`, `heal-structure`, `planComponents`, `E4`, `batch-19 E4`, `structure rows`
- `I40` Source relation: adaptation or parallel telling — aka `source relation`, `source_relation`, `parallel telling`, `parallel tellings`, `parallel series`, `SOURCE_RELATION_OVERRIDES`, `MANGA_LINK_OVERRIDES`, `pickMangaNode`, `ruled manga link`, `the DBS relation`, `dual adaptation`, `ALTERNATIVE edge`, `two realizations of one outline`, `source_relation_missing`
- `I41` The source chain: the named manga sequence of one story — aka `source chain`, `chain map`, `SOURCE_CHAINS`, `named manga sequence`, `chain work`, `the reading chain map`, `I41`, `the label gate`, `I41 write gate`, `work label`
- `I42` Discovery: unowned story relations are listed candidates — aka `discovery`, `the halo`, `halo`, `the candidate rule`, `candidate rule`, `halo_sequel_unclaimed`, `halo_series_unclaimed`, `halo_extra_standing`, `discovery_new_since_sitting`, `discovery_ruled_unbuilt`, `discovery_ruling_stale`, `DISCOVERY_RULINGS`, `OPEN_ENDED`, `open-ended I15`, `declared open-ended`, `parts are components`, `title continuity`, `the proposal never writes`, `we are the seed`, `seed first`, `discovery-stage`, `audit-discovery`, `the sitting recap`, `/discover`, `the discover sitting`
- `I43` The franchise umbrella: ruled membership, never a merge — aka `franchise`, `franchises`, `the franchise umbrella`, `franchise umbrella`, `the umbrella`, `IP`, `franchise layer`, `franchise membership`, `FRANCHISES`, `FRANCHISE_OF`, `OWN_IP`, `series_without_franchise`, `franchise_id`, `assertFranchises`, `list by franchise`, `continuity`, `the franchise bootstrap`, `franchise sitting`, `the signing table`, `own IP`, `franchise of one`
- `I44` Adoption: a page attaches to an existing series by identity — aka `adoption`, `the adoption gate`, `adoption gate`, `identity-first`, `identity first`, `adoptByIdentity`, `adoption_held`, `a page adopts a series`, `AFL attaches later`, `seed first, AFL attaches later`, `the ID COLLISION lesson`
- `I45` The related-works ledger: every extra listed, three layers — aka `related works`, `the related-works ledger`, `related-works ledger`, `the ledger of extras`, `recaps and specials`, `extras ledger`, `sync-related-works`, `extra_same_instrument`, `extra_recap`, `extra_original`, `extra_crossover`, `extra_other_instrument`, `extra_unknown`, `related_work_stale`, `related_work_violation`, `the three layers`, `catch-up`, `skip guide`, `derived watch position`, `deriveWatchPosition`, `extraBucket`, `position is watch order`, `the first watch seat`, `watch order vs release`, `chronology is a note`
- `I46` One row per work: a wiki or ruled row adopts the identity — aka `one row per work`, `related-work adoption`, `wiki row adoption`, `the ledger adopts the identity`, `matchRelatedTitle`, `related_work_duplicate`, `halo duplicate`, `registers to neither`, `the Annecy clause`, `shared MAL id`, `sharedExternalIds`
- `I47` A tag routes; only research or a ruling asserts the fact — aka `a tag routes, research asserts`, `the source tag is a routing hint`, `relation type is a routing hint`, `sources are evidence never truth`, `the owner-instrument edge counts`, `E15`, `the second root`
- `I48` Short-form spin-offs are related works, never series — aka `the shorts gate`, `short-form route`, `chibi shorts`, `short-form spin-off`, `a shorts spin-off is an extra`, `TV_SHORT spin-off`, `five-minute ONA`, `isShortForm`, `related_work_short_unlisted`, `SHORT_FORM_MAX_MINUTES`

**G — Gates & freshness (sources)** (51)
- `G1` The flag rule: nothing suspicious auto-applies — aka `flag rule`, `the flag rule`, `the confirm queue`, `nothing suspicious ever auto-applies`
- `G3` Recurring conditions flag once; only Sean dismisses — aka `fileFlagOnce`, `once-per-open-kind`, `fileFlagByCondition`, `flag identity`, `one finding one flag`, `flag_dismissed_again`
- `G4` Permanent conditions leave the open queue *(planned)* — aka `dismissed_permanent`, `permanent-flag disposition`, `A-8`
- `G5` Authority tiers: who writes canonical, who only flags — aka `reliability tiers`, `priority of authority`, `authoritative sources write canonical`
- `G6` AFL table and Quick List must agree, else held — aka `Table/QuickList integrity`, `parse_integrity (AFL)`
- `G7` AFL row parse: ep 0 real, conflicting types kept — aka `AFL row parse contract`, `episode 0 is real`
- `G8` Alias defense: never stage another show's page — aka `alias defense`, `alias-corruption defense`, `AFL alias corruption`
- `G9` Hash gate: identical content is never rewritten — aka `hash gate`, `content-hash gate`, `staging hashes make re-runs no-ops`
- `G10` Large-diff hold: >20% type churn is a parser break — aka `large-diff hold`, `large_diff`
- `G11` Empty hold: zero classified episodes is not published — aka `empty hold`
- `G12` Sparse guard: <60% classified is held, auto-returns — aka `sparse guard`, `sparse-classification hold`, `sparse hold`
- `G13` Count mismatch >12 is an informational flag — aka `count mismatch`, `count mismatch (informational)`, `COUNT_MISMATCH_THRESHOLD`
- `G15` Conditional GETs: a 304 costs the host nothing — aka `conditional GETs`, `change detection before download`
- `G16` Etiquette is non-negotiable: delay, UA, credit — aka `etiquette`, `scraping etiquette`, `crawl-delay`, `no randomized intervals`
- `G20` AFG parse guards: strict cells, dividers, placeholders — aka `strict episode-cell parse`, `AFG page parse guards`, `no digit-mashing`
- `G22` AFG continua: every page is a frontier source, gated — aka `AFG continua source`, `continua full-source ruling`, `full-source ruling`, `afg-continua`
- `G23` Continua identity guard: the heading must name us — aka `continua identity guard`, `identity guard`
- `G26` CONTINUA_SUPPRESSED: per-series source suppression — aka `CONTINUA_SUPPRESSED`, `source suppressions`, `Claymore precedent`, `chart lane suppression`, `AFG_CHART_SUPPRESSED`, `the ranma lesson`, `never a title join`
- `G27` Continua END must agree with the page's own chart *(planned)* — aka `continua-vs-chart cross-check`, `continua chart cross-check`
- `G28` After a parser change, restage from stored raw — aka `restage from raw`, `staging freshness`, `consolidate step-3 contract`
- `G29` Validation tier is event-driven, never scheduled — aka `validation tier is event-driven`
- `G30` AFG structural cross-check: ±2 aligned, else ruling material — aka `AFG structural cross-check`, `audit-afg-structure`
- `G31` MU frontier: coverage prose becomes a gated 'mu' anchor — aka `MU-frontier rule`, `MU frontier rule`, `mu frontier`
- `G32` D1: the MU pin writes only when every gate passes — aka `D1`, `D1 gate stack`, `MU gate stack`, `MU franchise-conflation gates`, `MU writer gates`, `labelled segments`, `multi-work MU string`, `mu_refused_multiwork`, `G32 gate 0`
- `G33` Sibling-scope ceiling: a pin stays below the next sibling — aka `D1 sibling-scope ceiling`, `sibling-scope ceiling`, `refused_sibling_scope`
- `G34` Airing-pin rule: run-end pins apply to finished runs only — aka `airing-pin rule`, `D1 airing-pin`, `TYBW airing pin`
- `G35` Scope-consumed: research already reached the scope end — aka `D1 scope-consumed`, `scope-consumed`, `scope-consumed refusal`, `refused_scope_consumed`
- `G36` A1 at the MU writer: no pin on a filler/anime-only row — aka `D1 episode-type refusal`, `A1 at the MU writer`, `refused_episode_type`, `A1 / D1 episode-type refusal`
- `G37` MU_FRONTIER_SUPPRESSED: declarative per-entry suppression — aka `MU_FRONTIER_SUPPRESSED`, `MU suppression record`
- `G38` 'mu' anchors are re-derived every run — aka `mu anchors wiped and rebuilt`, `mu anchors are derivations`, `delete-at-entry`, `coverage floor`, `latest_known floor`, `mu-latest`
- `G39` MU targets are universal: every manga-linked series — aka `MU targets: UNIVERSAL`, `MU targets universal`, `universal MU targeting`
- `G41` Manga-status cross-check flags, never auto-applies — aka `manga-status cross-check`, `cross-check tier`, `taxonomy_conflict (MU status)`
- `G42` MU change detection hashes only the acted-on fields — aka `muHash`, `hash-only-acted-on-fields`, `MU hash gate`
- `G43` Wikipedia page discovery: tokens must agree, not rank — aka `page discovery token agreement`, `Wikipedia page discovery`, `search ranking is not identity`
- `G44` Episode-list locks: an offset merges only when proven — aka `Wikipedia episode-list locks`, `episode-list locks`, `evidence-locked offsets`, `namesake guard`, `When They Cry case`, `Kingdom S6 lesson`
- `G45` Wikipedia episode fill is fill-only and bounded — aka `fill-only`, `Wikipedia fill is fill-only`, `wiki fill gates`
- `G46` Fractional rows are staged, then ruled, never dropped — aka `fractional staging`, `fractional staging + disposition`, `ingest_fractionals`
- `G47` Freshness map: one scheduled path per source, windowed — aka `freshness map`, `refresh cadence`, `the four crons`
- `G49` Inline upkeep: derived writes ride the puller — aka `inline upkeep`
- `G50` New-source checklist: repeatable mechanism or not at all — aka `new-source checklist`, `no one-offs (sources)`, `kit backend B25`
- `G51` Staging keeps everything, raw HTML included — aka `staging is greedy`, `greedy staging`, `AFG re-fetch lesson`
- `G52` Canon-tier creation: chartless manga shows still enter — aka `canon-tier creation`, `canon-tier`, `A-9`
- `G53` Ruled air dates: AIR_DATE_OVERRIDES, applied at every write — aka `AIR_DATE_OVERRIDES`, `air-date overrides`, `air date override pass`, `ruled air dates`, `EPISODE_TITLE_OVERRIDES`, `ruled titles`, `row-content transposition`, `ruled NULL air date`
- `G54` Air-date order: a date a year out of order is withheld — aka `A-11`, `air-date order gate`, `airdate regression`, `airdate_regression`, `AIRDATE_ORDER_ACK`, `365-day rule`, `air-date withheld`, `airdate_withheld`
- `G55` Series window: a row dated outside its series is not its row — aka `series window`, `series-window gate`, `identity gate`, `namesake gate`, `namesake lesson`, `episode_date_off_window`, `AIR_DATE_WINDOW_ACK`, `E2`, `batch-19 E2`, `off-window`
- `G56` Honest terminal: a covered MU pin is redundant, not a flag — aka `honest terminal`, `honest-terminal redundancy`, `covered pin`, `MU "EP N" pin`, `EP N pin`, `skipped_terminal`, `mu_pin_flag_redundant`, `claymore #945 class`, `pin already covered`
- `G57` Row provenance: a writer deletes only rows it minted — aka `row provenance`, `minted_by`, `a writer deletes only rows it minted`, `row_minted_by_missing`, `the 5D 145 lesson`, `no delete-then-insert`
- `G58` Budgeted edges: structural hash, deferral, closed run row — aka `budgeted edge`, `structural hash`, `volatile fields`, `edge wall clock`, `run_stuck`, `deferred not skipped`, `the refresh-anilist lesson`, `aniListHash`, `time budget`, `resolved_hash`, `resolve debt`, `anilist_resolve_debt`, `airing-first queue`, `refreshAniList`, `stampResolved`, `the catch-up`, `the airing writer fix`
- `G59` The mint rule: who creates the grid when AFL has nothing — aka `the mint rule`, `who mints the grid`, `grid minting`, `ruled wiki page`, `WIKI_PAGES`, `MINTED_GRIDS`, `manual grid`, `grid_unminted`, `AFL has nothing`, `wiki writer dry run`, `family-offset carry`, `companion-table guard`, `the finder searches every variant`, `titleCased`, `extractMainArticles`, `season sub-articles`
- `G60` Rankings are a reader: a ranked queue, never authority — aka `rankings`, `the rankings reader`, `AniList rankings`, `ingest_anilist_rankings`, `seed_candidate`, `the seed queue`, `seed engine`, `product fit`, `productFitScore`, `the score`, `refresh-discovery`, `the fifth bundle`, `weekly discovery`, `LISTS`, `snapshotRankings`, `seedCandidates`, `manga-first`, `popularity is a sort key`, `rank is a sort key`, `top 500`
- `G61` A resolved stamp covers the source status and the totals — aka `stored source status follows staging`, `source status on every refresh path`, `stagedSourceStatus`, `sourceStatusWrite`, `stitchedVolatileUpdate`, `the volatile path writes the source status`, `a stamp hides a field it did not write`, `source_status_drift`, `source_status_untold`, `source_totals_drift`, `the totals writer`, `standingSourceWrite`, `--status-only`

**V — Volumes & boundaries** (11)
- `V1` Monotonic starts, or the row is not data — aka `monotonic-start gate`, `MONOTONIC-START rule`, `monotonic boundaries`, `monotonic starts`, `Sailor Moon v3 report`, `Sailor Moon "v3: chs 10-3"`
- `V2` Stored-boundary heal: max-weight increasing subsequence — aka `heal-volume-boundaries`, `boundary heal`, `Ippo v61 partial-boundary principle`, `Urusei Yatsura wipe`
- `V3` Boundary-aware volumes everywhere; ratio only as fallback — aka `boundary-aware volumes`, `boundary-aware volumes everywhere`, `volume ratio fallback`, `chToVol`, `Kenshin ep-29 wobble`
- `V4` Partial boundary tables never stand in as totals — aka `Ippo v61 lesson`, `partial boundary tables never stand in as totals`, `published-volume stand-in completeness`, `publishedVolumes`
- `V5` Boundaries come from the manga's OWN page — aka `volume-boundary identity`, `volume-boundary identity + numbering space`, `Slime ← Cells at Work class`, `Made in Abyss ← Claymore class`, `title-token overlap gate`
- `V6` Boundaries stay inside the manga's numbering space — aka `boundary numbering space`, `exceed-totals flag`, `finished-total trim`
- `V7` Continua boundaries write absent-only — aka `boundaries write absent-only`, `continua boundary write`
- `V8` Volumes-staleness event — aka `volumes-staleness event`, `VOLUME_STALE_MARGIN`, `event-driven validation tier`
- `V9` A volume spans its start to the next volume's start − 1 — aka `boundary span definition`, `volume span`
- `V10` A verdict's volume is the END chapter's volume — aka `volume = END's volume`, `verdict volume`
- `V11` Anchor volume = the boundary table's volume for its chapter — aka `anchor volume mismatch`, `anchor_volume_mismatch`, `volume vs table`, `wrong chapter space by volume`, `seiya +1 space witness`

**R — Research protocol** (32)
- `R1` Research first — nothing reaches Sean unresearched — aka `invariant 5`, `hard invariant 5`, `research-first rule`, `RESEARCH-FIRST rule`, `Sean's accuracy directive`, `nothing reaches Sean unresearched`
- `R2` Ties and oddities escalate to research, never to precedence — aka `ties escalate to research`, `no blanket precedence rule`
- `R3` Two or more independent sources per anchor, with URLs — aka `2+ sources`, `≥2 sources`, `two-source rule`, `2+ independent sources per anchor`
- `R4` Instant answers, AI summaries, content farms: cross-check — aka `cross-check only`, `Oshi no Ko rule`, `discredited sources`
- `R5` Fan mapping threads are first-class, never alone — aka `fan mapping threads`, `fan threads first-class`
- `R6` Wikis are read through the MediaWiki API, never HTML — aka `MediaWiki API not HTML`, `api.php rule`, `fandom via API`
- `R7` Look for a second wiki and the reverse index — aka `second wiki`, `second-wiki habit`, `look for a second wiki`
- `R8` Every anchor delivered carries the FULL record — aka `full-record model`, `full adaptation record (agent contract)`, `agent contract`
- `R10` Non-linear facts: the annotation kind vocabulary — aka `annotation kind vocabulary`, `annotation kinds`
- `R11` type_corrections need 2+ sources and per-episode evidence — aka `type_corrections ≥2 sources`, `type corrections two sources`
- `R12` Repairs are explicit — old, new, evidence — never silent — aka `repairs never silent`, `never silently contradict stored data`, `repairs with old/new`
- `R13` An honest gap beats a plausible guess — aka `honest gap > guess`, `honest gap beats a plausible guess`, `zone_level_only`, `zone-level only`
- `R14` Density: every episode when cheap, else boundaries + 3–5 — aka `density rule`, `anchor density`, `checkpoint lattice`
- `R15` Season/arc boundary anchors are the most load-bearing — aka `boundary anchors`, `boundary anchors most load-bearing`
- `R16` Confidence vocabulary: high / medium, nothing else — aka `confidence vocabulary`, `high/medium`, `confidence high medium`
- `R17` Disagreements: resolve, else better-supported, medium, flag — aka `disagreement handling`, `flags_for_sean`, `unresolved disagreement`
- `R18` The agent converts into OUR cumulative episode space — aka `numbering conversion is the agent's job`, `our cumulative numbering`, `OVA-inclusive sources flagged`
- `R19` Row-count identity before trusting any per-episode source — aka `row-count identity first`, `row-count identity`
- `R20` Research never index-joins a chart — join on title or date — aka `A-4`, `never index-join`, `title-join rule`, `index-join rule`, `join on title`
- `R21` Verdict: one JSON per series, exact shape, data not prose — aka `verdict JSON shape`, `one JSON per series`, `verdict deliverable`, `protocol preamble`
- `R22` Agent scope: one target, read-only, own scratchpad — aka `research-agent contract`, `per-task scratchpad`, `agent is read-only`
- `R23` Weight-bearing verdicts get an independent verification — aka `verification tier`, `verify pass`, `verifier on weight-bearing verdicts`, `cross-model verification`, `verify pool`
- `R24` Verifier: a skeptic who hunts by damage and reports evidence — aka `verdict-verifier contract`, `verifier hunt order`, `verifier report format`, `skeptic not second author`
- `R25` Every landed verdict gets a mechanical self-consistency scan — aka `contradiction scan`, `verdict self-consistency`, `summary-vs-rows scan`
- `R26` Orphaned verdicts get the scan plus one extra look — aka `orphaned-verdict review`, `verification debt`
- `R27` Audit-class hits run as a lightweight per-episode lane — aka `A1-triage lane`, `triage lane`
- `R28` A gate is never decided on a small sample — aka `D4 early signal`, `early D4 signal`, `small-sample rule`, `do not decide on 5 of 49`
- `R29` Reorder regimes rest on verdict-documented jumps — aka `REORDER_REGIMES listing rule`, `regime annotations from real jumps`, `REORDER_REGIMES laundering`
- `R30` Verdicts cite the rule ids they applied (planned) *(planned)* — aka `rules_applied`, `rules_applied[]`, `verdict cites rule ids`
- `R31` The PROTOCOL is pinned for an in-flight batch (planned) *(planned)* — aka `PROTOCOL pin`, `protocol pinned`, `pinned protocol`
- `R32` A researched list names what it was read from — aka `a researched list names what it was read from`, `read-from rows`, `researched fact with no source`, `READ_FROM_REQUIRED_FOR_RESEARCH`, `researched_list_without_read_from`, `read_from_outside_register`, `read_from_off_list`, `read_from_word_unused`, `RM96 call 80`
- `R33` A correction replaces the words evidence invalidates — aka `a correction replaces the words evidence invalidates`, `untrue words replaced in place`, `replacementOf`, `RM81 replace untrue`

**P — Process & pipeline** (39)
- `P1` The data cycle, seven steps run in order — aka `the data cycle`, `data cycle`, `the cycle`
- `P2` Rules live in shared lib code, never inline at a call site — aka `invariant 1`, `hard invariant 1`, `rules live in lib`, `every-writer rule`
- `P3` Any lib/ change → rebuild and deploy every edge bundle — aka `invariant 2`, `hard invariant 2`, `lib → four edges`, `lib → edges`, `missed edge deploy`, `every bundle`, `lib → five edges`, `all four edges`
- `P4` Edge bundles carry the lib content hash — aka `edge hash`, `lib-hash stamp`, `T2.6`
- `P5` Audits verify OUTCOMES; mechanical checks are mandatory — aka `invariant 3`, `hard invariant 3`, `audits verify outcomes`, `outcome-check pattern`, `script before model`
- `P6` Incomplete data degrades gracefully — never NaN — aka `invariant 4`, `hard invariant 4`, `graceful degradation`
- `P8` Repairs live at the manual tier — aka `invariant 7`, `hard invariant 7`, `repairs live at the manual tier`, `hikaru ep-75 wipe`, `hikaru lesson`, `kit backend B54`
- `P9` No one-offs, no hacks, no permanent escape hatches — aka `invariant 8`, `hard invariant 8`, `no one-offs`, `no one-offs, ever`
- `P10` Sean rules: the curated map decides, not the agent — aka `Sean rules`, `the curated map decides`, `curation principle`, `curated-first apply`, `report, don't apply uncurated`
- `P11` Artifacts are the handoff; batch state lives on disk — aka `artifacts are the handoff`, `the governing rule`, `work-list from disk`
- `P12` A wave is 6–8 agents, hard cap — the unit of loss — aka `wave cap`, `wave cap 6-8`, `6–8 wave cap`, `two-chunk rule`, `a wave is the unit of loss`
- `P13` Land and checkpoint after every wave — aka `checkpoint after every wave`, `land and checkpoint`, `checkpoint steps`, `held dispatch`
- `P15` The apply sequence: read, curate, dry-run, apply, verify — aka `apply-batch sequence`, `the apply discipline`, `read, don't skim`, `dry-run as proposal`
- `P16` Uncurated or renumbered verdict files are HELD by name — aka `HELD_FILES`, `mashle HELD`, `stale verdict HELD`, `held verdict files`
- `P17` Every census delta is explained — aka `census + delta explanation`, `explain every census delta`, `every census delta explained`
- `P18` ruling_violation MUST be 0 — fix the writer, not the data — aka `ruling_violation = 0 gate`, `ruling_violation MUST be 0`, `fix the writer, never the data`
- `P19` After any change, verify the whole series via the app path — aka `the verifier`, `whole-series verifier`, `verify-after-adjust ruling`, `Oshi stale-harness lesson`, `post-adjustment whole-series verification`
- `P20` Healers are idempotent and run from the roster — aka `healer roster`, `healers idempotent`, `healers idempotent + rostered`
- `P21` Deep runs when a rule change invalidates prior decisions — aka `deep trigger`, `consolidate deep trigger`, `two modes`
- `P22` Deep is REQUIRED when a ledger enforcement site changed — aka `sharper deep trigger`, `enforcement-site deep trigger`, `T3.3`
- `P23` Notes are precedence, not blindfolds — aka `notes are precedence, not blindfolds`, `deep rescan notes rule`
- `P24` Delete with evidence; every removal is listed — aka `delete with evidence`, `stale cleanup`, `every deletion listed`, `ruling orphan`, `ruling_row_orphan`, `a ruling with no row`
- `P25` Permanence tiers: finished, Sean-signed series are LOCKED — aka `permanence tiers`, `permanence tier`, `LOCKED`, `locked series`, `permanence locks`, `permanence_candidate`, `permanence_violation`, `routine deep skips locked`, `signing queue`
- `P27` Gates before commit: the Profile's gate line, every step — aka `tsc -b gate`, `frontend gate`, `gates before commit`, `gates before any commit`, `frontend gate is tsc -b`
- `P28` Every piece ends at a save point; the next step is offered — aka `save point`, `next-step offer`, `no silent TODO`, `offer it, don't assume it`
- `P29` Capture: every learning is routed to a durable, named home — aka `capture`, `capture routing`, `close the loop`, `the capture table`
- `P30` Judgment → gate → audit; an empty audit cell is the backlog — aka `judgment → gate → audit`, `judgment to gate to audit`, `the standing goal`, `direction of travel`, `check the gates are real`
- `P31` /add-rule: gate → edges → audit → heal → deltas → record *(planned)* — aka `/add-rule`, `add-rule`, `add-rule sequence`, `T3.1`
- `P32` Completeness is an outcome: walks prove processed = total — aka `completeness as an outcome`, `completeness sidecar`, `T2.3`, `healer-pagination trap`
- `P33` System census checks the reference structure mechanically — aka `system census`, `T2.7`, `three rosters`, `T2.4`, `kit backend B23`
- `P34` Historical apply scripts are kept as records, non-runnable — aka `history/`, `historical apply scripts non-runnable`, `history non-runnable`, `T2.5`, `D-5`
- `P36` Cross-model check the frames, not just the data — aka `cross-model check the frames`, `frame check after T4.0`, `principle 8`
- `P37` Episode-level display reads only the hydrated series — aka `metadata contract`, `card-hydration rule`, `hydration contract`, `hydrated series only`
- `P38` Retired wording is a ledger field the gate greps — aka `retired phrases`, `retiredPhrases`, `retired wording`, `retired-phrase register`, `stale clause check`, `note-vs-row check`
- `P39` Visibility: list only series with classified types — aka `visibility`, `series visibility`, `staged`, `staged series`, `series_staged`, `PUBLISHED`, `deriveVisibility`, `assertVisibility`, `hidden until classified`, `staged on seed`, `public by classifier`
- `P40` No script deletes a series; a deletion is a ledger entry — aka `no script deletes a series`, `series deletion`, `the tombstone ledger`, `series_ledger`, `series_deleted_unruled`, `RULED_DELETIONS`, `the fixture index is not an authority`, `audit-titles retired`, `assertDispositions`, `the event-script trap`, `read it, dry-run it, or do not run it`, `INCIDENT-2026-09-05`, `the audit-titles incident`, `kit backend B24`
- `P41` No cron secret, no run: refresh functions fail closed — aka `the cron gate`, `cron secret`, `CRON_SECRET`, `x-cron-secret`, `cronHandler`, `checkCronSecret`, `the edge functions fail closed`, `RM9`
- `P42` A roster run stops at the first failure — aka `a roster run stops at the first failure`, `first failure stops the run`, `a healer that half-ran`, `kit backend B48`
- `P43` No hand values: the rule is looked at first — aka `no hand values`, `the work pauses and the rule is looked at first`, `where a hand value seems needed`, `RULES line 24`

## A — Anchors & position

### A1 · Filler / anime-only rows never carry anchors

A chapter anchor attaches only to an episode typed canon or mixed. Filler rows never carry a chapter anchor from ANY source (T4.3 retired the anime-only-canon type: studio-original rows are canon or filler by source kind, and rows canon by ruling with no source position are annotated adopted / side_source and stay anchorless by A44): every anchor writer refuses or drops the row (allow-list canon/mixed; unknown types fail closed; a row-less episode cannot be typed, so it passes), and the client nulls the mapping of any noncanon row at assembly. An episode that looks anchorable but is typed filler has a type question, not an anchor question.

*Why:* MHA ep 104 (a filler position-carry anchor) and Toriko ep 147: the anchor a filler row would take is either junk or evidence the row is mistyped — never a position.

- ruled Sean 2026-08-24 (data-pipeline §12.38 (A1 RULED); CLAUDE.md hard invariant 6)
- layer **both**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [src/data/catalog/assemble.ts#toEpisodes](../src/data/catalog/assemble.ts) · [src/lib/mapping.ts#chToEp](../src/lib/mapping.ts) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [lib/census-map.ts#anchorsOnNoncanonRows](../scripts/ingest/lib/census-map.ts)
- audit: `anchor_on_noncanon_row`, `mu_refused_episode_type`
- witnesses: my-hero-academia, toriko, one-piece, dragon-ball-z
- aliases: invariant 6, hard invariant 6, A1 rule, filler rows never carry anchors
- see: A5, A6, A40, D1, T1

### A2 · Cameo / sliver borrowings are never anchors

A cameo-grade borrowing — a 2-page gag reference, a cameo chapter, a scene-level graft of a few pages — never becomes an anchor, a start_chapter, or a chapter number in position data. The fact lives as an episode annotation and in the verdict JSON only, for a future "any manga content involved" surface.

*Why:* Clear Card eps 12/14 (ch-39/46 cameos) and Ippo ep 76 (a 2-page ch-383 gag) were proposed as anchors in batch 15 and rejected as position data.

- ruled Sean 2026-08-24 (batch-15 DECISIONS-FOR-SEAN (A2 Clear Card 12/14 + A3 Ippo 76); data-pipeline §12.37)
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- witnesses: cardcaptor-sakura-clear-card, hajime-no-ippo-the-fighting, a-certain-scientific-railgun
- aliases: A2/A3, cameo rule, cameo/sliver borrowings, A2/A3 rejected-as-anchors
- see: A10, A29, A43

### A3 · Exact per-episode adaptation always becomes an anchor

Inside a rearranged zone, exact known per-episode adaptation ALWAYS becomes an anchor — even a non-monotonic one (as-stored rendering plus the rearranged annotation make it legal). Zone-level-only knowledge stays an annotation with acknowledged-approximate interpolation and is a research/promotion target until an exact record replaces it. Leaving exact values annotation-only lets interpolation paint plausible-but-wrong numbers across the zone.

*Why:* GTO ep 20 rendered ~68 while its annotation already knew 73-74 — the exact value sat in a note instead of an anchor.

- ruled Sean 2026-08-23 (data-pipeline §11 "Rearranged zones (the GTO 20/21 lesson)")
- layer **both**
- enforced: [audit-ui-truth.ts#classes.rearranged_zone_unanchored](../scripts/ingest/audit-ui-truth.ts) · [history/apply-rearranged-anchors.ts](../scripts/ingest/history/apply-rearranged-anchors.ts)
- audit: `rearranged_zone_unanchored`
- witnesses: gto-great-teacher-onizuka, black-lagoon, rosario-vampire
- aliases: GTO lesson, GTO 20/21 lesson, rearranged-zone rule, rearranged zones
- see: A7, A19, A18

### A4 · Series coverage = furthest chapter adapted in the run

A series' position (coverage) is the furthest first-time-adapted chapter across the whole run — the max-chapter anchor — never the run-end anchor, because an anime may end on a relocated earlier block. The run-end anchor remains the frontier EPISODE; a late flashback or backfill never drags coverage down. Continue-read after the finale is coverage + 1 (continue_kind post_series). Section headers show the true adapted envelope; nothing shows the continue point as if adapted.

*Why:* Ippo 124-127 aired the Post-War arc (chs 400-414) last; coverage is 557 via ep 123, continue 558 — the old frontier-only model showed 414.

- ruled Sean 2026-08-24 (batch-15 DECISIONS-FOR-SEAN A4; data-pipeline §11 "Coverage = furthest adapted, finale = honest record")
- layer **display**
- enforced: [src/data/catalog/assemble.ts#coverageAnchor](../src/data/catalog/assemble.ts) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts)
- **audit: none — automation backlog**
- witnesses: hajime-no-ippo-the-fighting, hellsing, kamisama-kiss, sailor-moon-crystal
- aliases: A4 rule, coverage = max, coverage = furthest adapted, Ippo finale lesson, A4 finale rule, A4 coverage=max
- see: A8, A31, A36, C5, C2

### A5 · D4: the A1 gate at the AFG writers

The AFG writers enforce A1 at write time: syncAnchors drops derived chart anchors whose episode row is typed anything other than canon/mixed (a chart value on a noncanon row is a reading-position conversion artifact, not an adaptation claim), and applyContinua refuses a continua frontier pin landing on such a row with a count_mismatch flag (refused_episode_type). The continue-from chapter is still written on refusal because it is reading guidance, not a position. Retype stays research-tier.

*Why:* One Piece eps 214/216 both printed ch 313 on rows AFG itself marks *Filler; of 49 audit hits adjudicated, 45 were junk and 4 mistyped rows.

- ruled Sean 2026-08-25 (batch-17 CHUNK1-RECOVERY §11; data-pipeline §12.45 (D4 RULED + BUILT))
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts)
- audit: `anchor_on_noncanon_row`
- witnesses: one-piece
- aliases: D4, A1/D4, A1 / D4 chart, A1 / D4 episode-type refusal
- see: A1, D1, C8

### A6 · An A1 hit is a triage fork, never an auto-delete

Every anchor_on_noncanon_row hit is exactly one of: a junk anchor (deleted via a curated deletion map, with the honest terminal recorded on the last canon/mixed episode) or a wrong row type (research anchored it deliberately — retype). Nothing auto-deletes. A verdict proposing a value repair on a filler row is answered with a deletion, because A1 forbids the anchor outright — the curated decision drives the deletion, not the agent's field shape.

*Why:* Toriko ep 147 proposed 263 → 253 on a filler row; A1 answers with removal and the honest terminal ep 146 → 253.

- ruled Sean 2026-08-24 (data-pipeline §10 "A1 outcome verification"; §12.42 DELETIONS_APPROVED; CLAUDE.md cycle step 4)
- layer **process**
- enforced: [audit-ui-truth.ts#classes.anchor_on_noncanon_row](../scripts/ingest/audit-ui-truth.ts) · [history/apply-research-batch-17.ts#DELETIONS_APPROVED](../scripts/ingest/history/apply-research-batch-17.ts) · [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md) · [lib/episode-chapters-write.ts#planEmptyings](../scripts/ingest/lib/episode-chapters-write.ts)
- audit: `anchor_on_noncanon_row`
- witnesses: toriko, my-hero-academia, cardcaptor-sakura
- aliases: A1 triage, Toriko deletion, Toriko deletion precedent, A1 outcome verification
- see: A1, A5, A40

### A7 · Proven zone-level-only knowledge is acknowledged, not open

Once research PROVES that only zone-level knowledge exists for a rearranged/graft episode, its annotation note gains a "zone-acknowledged (batch N)" marker, written after the annotation upserts. The row moves from rearranged_zone_unanchored (open research target) to rearranged_zone_acknowledged (an accepted approximate render, reviewed, not open). Loose series, series with fewer than two anchors, and filler/anime-only rows are never counted in either class.

*Why:* Batch 15 drained 42 rearranged zones; the ones with no per-episode source anywhere had to stop re-appearing as work without pretending to be exact.

- ruled session 2026-08-24 (data-pipeline §11 "Rearranged zones — AMENDED batch 15")
- layer **both**
- enforced: [history/apply-research-batch-15.ts#ZMARK](../scripts/ingest/history/apply-research-batch-15.ts) · [audit-ui-truth.ts#classes.rearranged_zone_acknowledged](../scripts/ingest/audit-ui-truth.ts)
- audit: `rearranged_zone_unanchored`, `rearranged_zone_acknowledged`
- witnesses: gto-great-teacher-onizuka
- aliases: zone-acknowledged, zone-acknowledged marker, acknowledged approximation
- see: A3, A1, A40, zone_level_only

### A8 · END = last mainline chapter in running order (honest record)

An anchor is an honest record of what ITS episode adapts. Its END (chapter_anchors.chapter) is the last mainline chapter the episode adapts in RUNNING ORDER — the last chapter it adapts as its main content, not the numerically largest chapter it touches. A finale anchors to what it adapts and is never inflated to the furthest chapter the series touched; a first-time out-of-order adaptation anchors truthfully at what it adapts, with the reorder annotated. The running frontier is not a ceiling and not a floor (Sean 2026-09-03, shippuden 112 → END 318 [317] behind ep 90's 343): the position is where THIS episode is; where the reader goes next is the continue (C5).

*Why:* kamisama-kiss ep 25 and sailor-moon-crystal ep 39 had finale anchors inflated to the series envelope; zatch-bell ep 51 legitimately anchors at ch 22 far below trend. The sket-dance "END = max(adapted)" note conflated this with A4 coverage.

- ruled Sean 2026-08-24 (batch-16/17 PROTOCOL "Rules that bind"; DRIFT-LIST A-2 (2026-08-25))
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- witnesses: kamisama-kiss, sailor-moon-crystal, zatch-bell, hajime-no-ippo-the-fighting, naruto-shippuden, sailor-moon
- aliases: END = running order, honest record, anchor = honest record, finale anchors to what it adapts, END definition, pages, not numbers, behind is not a basis
- see: A4, A9, A31, A19, A44, A18, C5

### A9 · An END below its START is lifted to the max adapted chapter

When an agent's running-order END sits BELOW the episode's START (a scrambled sampler), the apply layer lifts END to the highest integer chapter in the adapted list so the anchor still works as a position instrument; chapters_adapted keeps the real order. The normalizer is mechanical and applies to every record identically.

*Why:* Dagashi Kashi S1 "58, 32, 15" delivered END 15 below START 58.

- ruled session 2026-08-23 (data-pipeline §10 "Running-order END normalization (2026-08-23 s2, Dagashi S1)")
- layer **writer**
- enforced: [history/apply-research-batch-14.ts#main](../scripts/ingest/history/apply-research-batch-14.ts) · [history/apply-research-batch-17.ts#main](../scripts/ingest/history/apply-research-batch-17.ts)
- **audit: none — automation backlog**
- witnesses: dagashi-kashi
- aliases: running-order END normalization, running-order END convention, Dagashi S1 normalization
- see: A8, A10, A30

### A10 · START: the first chapter first shown, in story order

START (chapter_anchors.start_chapter) is the first chapter the episode shows for the first time in story order, at any size: a leading part of the chapter before it IS the START, however few its pages. Read from the position's own chapter rows (episode_chapters; lib/episode-edges.ts#deriveStart), never from a page count or a neighbor: a row re-shown from an earlier episode, a scene moved here from elsewhere in the source (A12: a far-earlier opener) and a glimpse (story_weight `glimpse`: a brief first showing, about a page, a few seconds or a line, that does not carry the story; a first showing that carries the story is a part at any size, and a replay by the next episode does not make a glimpse: my ruling of 2026-12-20, the twelfth sitting) never set it, and a stored START whose own chapter is only re-shown, moved or a glimpse here moves to the next. One chapter at a time: a story row two chapters or more before START is a disagreement to curate (edge_beyond_rows), never a move. A chapter split between two episodes is in both, its pages in the list and the continue point (C2). A position with no rows has its START unread until its rows land (RM78). A START that stands where its rows would move it is a ruling (lib/rulings/edge-holds.ts). RE-SHOWN IS A CLAIM ABOUT PAGES (added 2026-12-20, RM101): a row stored re-shown whole whose every earlier showing of that chapter is a part, a moved scene or a glimpse is not a re-showing of the chapter, since the pages those parts leave out are first shown there (and a re-shown part whose pages no earlier showing holds is first shown too); the one writer of the rows refuses a write that would leave one on a position it touches (lib/episode-chapters-write.ts#reshownFaults) and the census lists what stands (reshown_over_a_part). My Hero Academia 114: ch 258 was stored re-shown on three teaser pages of ep 113, and its START moved off the chapter it first adapts in full.

*Why:* MHA ep 170: 429 p.3-4,14-19 makes the start 429, not 430 (2026-08-23). Ruled again 2026-12-20 (my call 5 of RM81 wave 2; RM101's first case): the five pages of 2026-08-23 held 282 STARTs in 50 series one chapter late, 168 of them on a piece of no stated size, while A47 needed proof of size the other way; Naruto ep 94 (165 p.14-19, first shown) starts on 165, My Hero Academia ep 61 (117 p.11-15 first shown after p.10 replayed) on 117. My words: "even if it's just a few pages, but it's the first time it's adapted and it's like kind of continuing the story, I think it makes sense to have the start there."

- ruled Sean 2026-08-23 (data-pipeline §10 "Sliver rule (Sean 2026-08-23 s2, MHA ep 170)"; ruled again: scripts/ingest/research/rm81/CURATION-W2.md ▸ call 5 (2026-12-20))
- layer **writer**
- enforced: [lib/episode-edges.ts#deriveStart](../scripts/ingest/lib/episode-edges.ts) · [lib/episode-edges.ts#reshownOverAPart](../scripts/ingest/lib/episode-edges.ts) · [lib/episode-chapters-write.ts#reshownFaults](../scripts/ingest/lib/episode-chapters-write.ts) · [audit-ui-truth.ts#classes.reshown_over_a_part](../scripts/ingest/audit-ui-truth.ts) · [lib/anchor-research-write.ts#deriveStart](../scripts/ingest/lib/anchor-research-write.ts) · [lib/census-checks.ts#edgesOffRows](../scripts/ingest/lib/census-checks.ts) · [audit-ui-truth.ts#start_off_rows](../scripts/ingest/audit-ui-truth.ts) · [lib/rulings/edge-holds.ts#edgeHold](../scripts/ingest/lib/rulings/edge-holds.ts)
- audit: `start_off_rows`, `edge_beyond_rows`, `edges_without_rows`, `reshown_over_a_part`
- witnesses: my-hero-academia, naruto, hajime-no-ippo-the-fighting, we-never-learn-bokuben, oshi-no-ko, attack-on-titan
- aliases: sliver rule, START = first chapter animated, A1 + sliver rule, A-6, E3, batch-19 E3, start_sliver_mismatch, start_without_span, seeded starts, start_off_rows, edges_without_rows, deriveStart, first showing START
- retired wording (P38): “A leading PARTIAL of the immediately preceding chapter IS the start unless it is scraps — at most 5 pages, or sliver/teaser/cold-open/recap/flashback wording” · “Sliver rule: START = first chapter animated”
- see: A11, A12, A13, A2, A47, T28
- supersedes: A11

### A11 · Majority rule for START (superseded by the sliver rule) *(superseded → A10)*

When an episode opens by finishing the tail pages of the previous chapter, START is the first FULL chapter unless the tail is the bulk of the episode. Superseded: the sliver rule counts any leading partial unless it is scraps (≤ 5 pages). The 27 starts seeded under this rule are healed under A10 (DRIFT-LIST A-6).

*Why:* Oshi ep 34 (114 p.18 tail + 115-118 → 115) and JJK ep 34 (90 p.21 tail → 91) were seeded under the majority threshold before batch 14 tightened it.

- ruled Sean 2026-08-23 (apply-start-chapters.ts header; batch-14/15/16 PROTOCOL "START chapter")
- layer **writer**
- enforced: [history/apply-start-chapters.ts#main](../scripts/ingest/history/apply-start-chapters.ts)
- **audit: none — automation backlog**
- witnesses: oshi-no-ko, attack-on-titan, jujutsu-kaisen, haikyu, naruto
- aliases: majority rule, START majority rule, first FULL chapter rule
- see: A10

### A12 · Relocated openers are never the START

START is the first ON-TREND chapter. A far-earlier relocation, flashback or graft that opens an episode stays leading in chapters_adapted with a graft/rearranged annotation and never becomes start_chapter or the position — otherwise it poisons the previous row's derived start through the successor-span cap. SCOPE (2026-09-04, shippuden 112): this governs an opener that PRECEDES on-trend content in the same episode; a row whose ENTIRE source share is a jumped-back block takes START = its first chapter (A8 / A44 — behind is not a basis) and the display's on-trend START derivation falls back to it.

*Why:* AoT ep 87 opens with a relocated ch-123 block; MHA ep 126 opens with the ch-220 graft. Batch 15 re-enforced it after JJK, Shippuden and Ippo records reintroduced relocated starts.

- ruled Sean 2026-08-24 (data-pipeline §11 "Relocated openers are never the START (AoT ep-87 rule, re-enforced batch 15)")
- layer **both**
- enforced: [history/apply-research-batch-17.ts#main](../scripts/ingest/history/apply-research-batch-17.ts) · [src/lib/mapping.ts#canonEpStartCh](../src/lib/mapping.ts)
- audit: `anchor_start_offtrend`
- witnesses: attack-on-titan, jujutsu-kaisen, naruto-shippuden, hajime-no-ippo-the-fighting, my-hero-academia
- aliases: AoT ep-87 rule, AoT-87 rule, relocated openers, relocated openers are never the START
- see: A10, A16, A17

### A13 · An episode row displays the FIRST chapter it animates

An episode row shows where it STARTS in the manga — its first animated chapter — never its end or midpoint. Starts are real source data: deriveAnchors captures the first mainline chapter of every chart row into chapter_anchors.start_chapter on every refresh, and research anchors carry start_chapter whenever a batch names the span. chapter_anchors.chapter stays the END-position instrument for interpolation, frontier and continue-from.

*Why:* Oshi no Ko ep 35 adapts 119-127 and must display 119, not 127.

- ruled Sean 2026-08-23 (data-pipeline §10 "Episode display = FIRST chapter animated (Sean 2026-08-23)"; §12.27)
- layer **both**
- enforced: [lib/afg.ts#deriveAnchors](../scripts/ingest/lib/afg.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [src/lib/mapping.ts#buildEpisodeList](../src/lib/mapping.ts) · [src/lib/mapping.ts#solvePosition](../src/lib/mapping.ts)
- **audit: none — automation backlog**
- witnesses: oshi-no-ko, cardcaptor-sakura
- aliases: first-chapter ruling, first-chapter display, episode display = FIRST chapter animated, display shows START, display anchors at starts, display/continue split
- see: A10, A14, A15, C9

### A14 · An exact record outranks any derivation

MangaMapping carries the record's own `start` explicitly (set from chapter_anchors.start_chapter; null means genuinely unknown), and the chapters string carries the real adapted span ("119-127") when start and end differ. Every display site takes the record's own start first, a span's first number second, and formula derivation only when the start is genuinely unknown (a bare end value).

*Why:* Gintama ep 35: an exact ch-86 record rendered as ch 48 because a bare "86" was ambiguous and derivation walked backwards into a jumped block.

- ruled Sean 2026-08-24 (data-pipeline §11 "An exact record outranks any derivation (Sean's Gintama ep-35 report)")
- layer **display**
- enforced: [src/data/catalog/assemble.ts#toEpisodes](../src/data/catalog/assemble.ts) · [src/lib/mapping.ts#canonEpStartCh](../src/lib/mapping.ts) · [src/types/anime.ts#MangaMapping](../src/types/anime.ts)
- **audit: none — automation backlog**
- witnesses: gintama
- aliases: Gintama ep-35 rule, Gintama ep-35 report, exact record outranks derivation, exact-record-outranks-derivation
- see: A13, A15, A18, C7

### A15 · Derived start = prev end + 1, clamped, never across reorder

For an end-only record the display derives the start as the previous canon/mixed episode's end + 1, clamped to this episode's own end (a shared split chapter shows as equal — legal; a derived start can never sit below the previous end because charts double-list split-boundary chapters). The first canon episode starts at the entry's scope start, not chapter 1. Across a reorder boundary (different regime, or prevEnd > end) no start is derived: the row shows its own end when known, else null.

*Why:* MU pins and unseeded research rows are end-only; the fallback implements the majority/sliver rule by construction.

- ruled Sean 2026-08-23 (data-pipeline §10 "Episode display = FIRST chapter animated" (fallback clause); §11 verification rule (1))
- layer **display**
- enforced: [src/lib/mapping.ts#canonEpStartCh](../src/lib/mapping.ts)
- audit: `verify:regression`
- witnesses: mapping.position.test.ts canonEpStartCh — display shows the FIRST chapter animated
- aliases: derived start fallback, derive guard, prevEnd+1 derivation
- see: A13, A14, A16, A17, A18

### A16 · Successor-span cap on derived starts

An episode can never start after its successor: the nearest following EXACT row's span start caps every derived start before it — within ONE regime only, and only when that row states a real span (a "-" or "," in its chapters string). Only the nearest following exact row bounds a derived start.

*Why:* Fairy Tail 277 / One Piece 510: interpolated rows adjacent to an exact row overshot past that row's real start.

- ruled Sean 2026-08-23 (data-pipeline §11 verification rule (2); §12.33 (c))
- layer **display**
- enforced: [src/lib/mapping.ts#canonEpStartCh](../src/lib/mapping.ts)
- **audit: none — automation backlog**
- witnesses: fairy-tail, one-piece
- aliases: successor-span cap, one-chapter-dip class, successor cap
- see: A17, A15, A18

### A17 · A backwards-jumping successor never sets its predecessor

The previous exact row's own stated start is a floor on the successor-span cap: a row may share or re-tread its predecessor's chapters but can never render as beginning BEFORE its predecessor did. A successor that reaches back past the predecessor's end is a reorder, and reorders never position their neighbours. The regime check is the coarser first line; the floor holds where regime detection is too coarse.

*Why:* Sailor Moon ep 73 re-treads chs 15-17 after ep 71 reached 16, and the cap dragged ep 72's derived start back to 15.

- ruled Sean 2026-08-24 (data-pipeline §11 "A backwards-jumping successor never sets its predecessor's position (the AoT-87 rule, extended)"; §12.42)
- layer **display**
- enforced: [src/lib/mapping.ts#canonEpStartCh](../src/lib/mapping.ts)
- **audit: none — automation backlog**
- witnesses: sailor-moon, attack-on-titan
- aliases: AoT-87 extension, AoT-87 rule (extended), predecessor floor, backwards-jumping successor, Sailor Moon ep-72 report
- see: A16, A12, A18

### A18 · Reorder regime: formulas never bridge a reorder

Every anchor point is on-trend (at or above the running chapter maximum) or inside a jumped-back block. Interpolation, the prevEnd+1 start derivation and the successor cap operate only BETWEEN points of one regime (both on the monotonic envelope, or both inside the same jumped-back block and still advancing). Across a regime boundary an estimate renders null — an honest hole — and an exact end-only row shows its END. The verifier lists such rows as `hole` work-list lines, never failures; the row needs its own exact anchor. THE START CLAUSE (batch 22 wave 2, 2026-09-05 — beelzebub 51): a point whose own START reaches back past the previous point's END is a regime boundary even when its END re-touches the envelope (114-115 after ep 47 reached 115) — the unanchored canon / mixed rows between them are holes, never interpolations painted at the envelope and never dragged by the successor cap (the AoT-87 rule: a reorder never sets a neighbour's position); a START equal to the previous END is a shared chapter and bridges.

*Why:* MHA aired My Villain Academia (218-240) after Endeavor Agency (241-252); eps 107 → 221 and 113 → 241 were plausible-but-wrong formula output.

- ruled Sean 2026-08-23 (data-pipeline §10 "Reorder regime — formulas never bridge a reorder (Sean's MHA 107/113 report, 2026-08-23 s2)")
- layer **display**
- enforced: [src/lib/mapping.ts#inReorderCrossing](../src/lib/mapping.ts) · [src/lib/mapping.ts#bridgeable](../src/lib/mapping.ts) · [src/lib/mapping.ts#regimeAt](../src/lib/mapping.ts) · [verify-series-display.ts#holesFound](../scripts/ingest/verify-series-display.ts)
- audit: `verify:hole`
- witnesses: my-hero-academia, mapping.position.test.ts inReorderCrossing — jumped-back adaptation order
- aliases: reorder regime, formulas never bridge a reorder, MHA 107/113 report, reorder hole, the START clause, start reaches back
- see: A19, A33, A34, A3

### A19 · Research/manual anchors render AS STORED, even non-monotonic

Adaptation order may legitimately jump back. Research-tier and manual anchors are rendered exactly as stored in every display — the curve keeps decreasing points, rows show the flow — and are never silently dropped, re-sorted or collapsed by the client. Junk protection for this tier lives at write time (chapter-space gates) and in audits that ask Sean per hit, never in a display-side filter.

*Why:* The old client monotonic filter hid Boruto's Naruto-space ch-710 anchors instead of surfacing them.

- ruled Sean 2026-08-23 (data-pipeline §10 "Non-monotonic display ruling (Sean 2026-08-23)"; DRIFT-LIST A-3)
- layer **display**
- enforced: [src/lib/mapping.ts#anchorPoints](../src/lib/mapping.ts) · [src/components/EpisodeList.tsx#coverageLabel](../src/components/EpisodeList.tsx)
- audit: `anchor_nonmonotonic`
- witnesses: boruto-naruto-next-generations, zatch-bell, ranma-1-2, sket-dance
- aliases: non-monotonic display ruling, as-stored rendering, render as stored, C3 out-of-order zones (b15)
- see: A20, N28, A41, A3, A18

### A20 · Derived AFG anchors keep only the non-decreasing trend

At the DERIVED tier (AFG chart rows) chapters never decrease as episodes advance: deriveAnchors keeps the longest non-decreasing chapter subsequence and drops the rest as junk (divider digits merged into a row, flash-forward grafts, stray highs). No arc-pattern guard — outliers are judged against the chart's own trend, never whole stretches.

*Why:* AFG Naruto ep 141 → "ch 21"; HxH ep 83 carried ch 288 mid-Chimera; the earlier arc-pattern guard nuked Naruto 6-27.

- ruled session 2026-08-23 (data-pipeline §10 "Anchor monotonicity"; §12.26; DRIFT-LIST A-3 (scoped to the derived tier))
- layer **writer**
- enforced: [lib/afg.ts#deriveAnchors](../scripts/ingest/lib/afg.ts)
- audit: `anchor_nonmonotonic`
- witnesses: naruto, one-piece, hunter-x-hunter
- aliases: anchor monotonicity, LNDS, spike filter, derived-tier monotonicity, divider/LNDS derivation
- see: A19, A21, N28

### A21 · Start-sanity guard on derived rows

A chart row's raw minimum is NOT its start. deriveAnchors recomputes each kept row's start as the lowest mainline chapter on the trend that is not below the previous kept row's end and not above its own end (a shared split chapter is equal and legal; a value below the previous end is chart double-listing noise). Off-trend values stay recorded in chapters_adapted as data, never as position. Research-tier starts are exempt. The audit flags any anchor whose start sits more than one below the previous anchor's end without a rearranged/graft annotation.

*Why:* Oshi no Ko ep 4 listed a stray 10 beside 17-19; the raw minimum poisoned the displayed start.

- ruled Sean 2026-08-23 (data-pipeline §11 "Start-sanity guard (the Oshi ep-4 lesson)"; §12.32)
- layer **both**
- enforced: [lib/afg.ts#deriveAnchors](../scripts/ingest/lib/afg.ts) · [audit-ui-truth.ts#classes.anchor_start_offtrend](../scripts/ingest/audit-ui-truth.ts)
- audit: `anchor_start_offtrend`
- witnesses: oshi-no-ko, fairy-tail, one-piece
- aliases: start-sanity guard, start sanity, Oshi ep-4 lesson
- see: A20, A22, A41, A10

### A22 · Block-end aggregate anchors are a deprecated shape

An anchor that aggregates several episodes into one block-end value is a deprecated shape. Per-episode records replace block anchors and never coexist with them: applying a per-episode map deletes the superseded block anchors.

*Why:* Black Lagoon's stale batch-10 arc-BLOCK anchors survived the pass-2 per-episode map and surfaced as anchor_start_offtrend on the class's first run.

- ruled session 2026-08-23 (data-pipeline §11 "Start-sanity guard" (last sentence); §12.32)
- layer **process**
- enforced: [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md)
- audit: `anchor_start_offtrend`
- witnesses: black-lagoon
- aliases: block-end anchors deprecated, block-end aggregate anchors, arc-block anchors
- see: A21, A30

### A24 · Anchor tier precedence at the (series, episode) key

One anchor per (series, episode). Tiers: manual/wiki (research) > afg-continua > afg chart / mu. A lower tier never overwrites a higher one on any refresh: derived chart rows at an episode holding a research-tier anchor are dropped; a continua pin at a manual/wiki episode is kept curated (continua cross-checks it — disagreement above 1 chapter files a count_mismatch flag); chart-afg or mu rows yield to continua (disagreement above 2 flags, then continua applies); any non-mu anchor already at the MU pin episode IS the frontier and the MU pin is skipped. Sources verify each other; none limits another.

*Why:* HxH ep 140: a derived chart row overwrote the research anchor on refresh until curated rows were made to win every time.

- ruled session 2026-08-23 (lib/anchors.ts syncAnchors + applyContinua comments; data-pipeline §10 "AFG continua source" precedence clause)
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- **audit: none — automation backlog**
- witnesses: hunter-x-hunter
- aliases: continua precedence, curated precedence, anchor precedence, anchor tier precedence, HxH ep-140 lesson, one-anchor-per-episode PK
- see: A25, A26, C7, invariant 7, D1

### A25 · Curated-consistency: derived rows never contradict a ruling

A derived chart row whose chapter contradicts the ordering around any research-tier anchor — a chapter above a later curated anchor, or below an earlier one — is chart imprecision: the ruling wins and the derived row drops (equal chapters at different episodes are allowed). A curated anchor that is a ruled rearrangement — the back-jump (its chapter below the running maximum of the curated anchors before it, in episode order; a first or only curated anchor stays a limit), and its episode carries a `rearranged` or `graft` annotation, settled by a person or research (not the graft the chart sync records from AFG's bonus chapters), whose chapters name the anchor's chapter — is no ordering limit (A48). An existing curated value is never overwritten by a batch anchor that contradicts it without a ruling. Ruled rearrangements live as annotations, never as derived rows.

*Why:* Boruto ep 219: a chart row contradicted the curated ordering around a research anchor and was written anyway.

- ruled session 2026-08-23 (data-pipeline §12.26 "curated-consistency precedence (Boruto ep-219 lesson)"; lib/anchors.ts syncAnchors)
- layer **writer**
- enforced: [lib/anchors.ts#planAnchorSync](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#isRearrangementAnchor](../scripts/ingest/lib/anchors.ts)
- **audit: none — automation backlog**
- witnesses: boruto-naruto-next-generations, naruto-shippuden
- aliases: curated-consistency, curated-consistency precedence, Boruto ep-219 lesson
- see: A24, A19, A48

### A26 · MU pin redundancy keys on the pin episode

An MU frontier pin is redundant ONLY when a non-MU anchor already covers the pin episode itself (non-MU max episode ≥ pin episode). Neither a freshness window ("non-MU anchors within N episodes of the run end") nor chapter no-progress makes a pin redundant: episode-space knowledge counts even at zero chapter progress, because the display refuses to extrapolate past the last anchor.

*Why:* The old 12-episode window and no-progress skip deleted real run-end pins (AoT ep-89 → 139, Kuroko 75 → 275, Naruto 220 → 238) the moment research added interior anchors nearby, and frontier_tail_null nulled every trailing episode.

- ruled Sean 2026-08-23 (data-pipeline §10 "MU pin redundancy keys on the PIN EPISODE (2026-08-23, Sean's AoT 88-89 report)")
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `frontier_tail_null`
- witnesses: attack-on-titan, kurokos-basketball, naruto
- aliases: MU pin redundancy, pin-episode redundancy, MU-pin episode-keyed redundancy, AoT 88-89 lesson, AoT 88-89 report
- see: A24, A27, A34, D1

### A27 · Anchor freshness: a stale frontier stays truthful-but-old

Anchors count as an active frontier only when they reach near the run's end. A stale set (anchors stop early in the run, e.g. a sparse AFG page) renders its truthful-but-old "as of ep N" and files a research flag; the MU anime-coverage pin is the real frontier where it exists. Synthesis from totals NEVER overrides a stale anchor — a diverged anime would otherwise claim full-manga coverage. Research closes a stale frontier; nothing guesses it.

*Why:* Soul Eater diverged from its manga; synthesizing its coverage from totals would have claimed the whole manga. MHA's AFG page stops at ep 13 of 170.

- ruled Sean 2026-08-24 (data-pipeline §10 "Anchor freshness"; §12.18)
- layer **both**
- enforced: [audit-manga-coverage.ts#stale_anchor_no_frontier](../scripts/ingest/audit-manga-coverage.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `active_anchored`, `stale_anchor_no_frontier`, `mu_frontier_applied`, `mu_frontier_unchanged`
- witnesses: soul-eater, my-hero-academia, naruto
- aliases: anchor freshness, stale frontier, stale-anchor class, anchor-freshness rule, MU class C
- see: A26, A38, A37, MU-frontier rule

### A29 · Bonus / fractional chapters: record, never drop

A non-integer chapter in a source chart is a bonus entry (Memoire, Entracte, x.5). The derived POSITION anchor uses the highest MAINLINE integer chapter and the first mainline chapter as start; a bonus-only row yields no anchor. The bonus association is never silently dropped: deriveBonusChapters records each one as a fill-only graft annotation (research-tier annotations at the same episode and kind are never clobbered) and sets asterisk_review to pending. A research-verified fractional anchor IS legal at the manual/wiki tier — sometimes the bonus is what the episode adapts; only DERIVED fractional anchors are audited.

*Why:* AFG listed Vanitas ep 5 as "8, 9, 10, 15.5" and a max-take scrape anchored 15.5.

- ruled Sean 2026-08-23 (data-pipeline §10 "Bonus/fractional chapters: record, never drop (Sean 2026-08-23, the Vanitas lesson + amendment)")
- layer **writer**
- enforced: [lib/afg.ts#deriveAnchors](../scripts/ingest/lib/afg.ts) · [lib/afg.ts#deriveBonusChapters](../scripts/ingest/lib/afg.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts)
- audit: `anchor_fractional_chapter`
- witnesses: the-case-study-of-vanitas
- aliases: Vanitas lesson, Vanitas amendment, bonus/fractional chapters: record, never drop, fractional anchors
- see: A30, A2, A43, N9

### A30 · Full adaptation record: chapters_adapted in adaptation order

For EVERY episode, special and movie we store everything the sources know about what it adapts. chapter_anchors.chapters_adapted is the COMPLETE chapter list in ADAPTATION ORDER — canonical comma-separated serialization with consecutive integer runs compressed to ranges ("63-64, 67"), never sorted, non-contiguous and out-of-order allowed, bonus/x.5 values kept inline and labeled, page splits in parentheses. It sits alongside start_chapter / chapter (END) / continue_chapter, and every research anchor carries all four plus volume. Higher fidelity fills lower (full list > span > end-only), never the reverse.

*Why:* TokyoRev "63-64, 67" keeps the pulled-forward ch 67 visible; a sorted list would hide the adaptation order the UI will surface.

- ruled Sean 2026-08-23 (data-pipeline §10 "Full adaptation record (Sean 2026-08-23)"; §12.28)
- layer **writer**
- enforced: [lib/afg.ts#serializeChapters](../scripts/ingest/lib/afg.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md)
- **audit: none — automation backlog**
- witnesses: the-case-study-of-vanitas, nisekoi, oshi-no-ko
- aliases: full adaptation record, full-record ruling, full-record protocol, chapters_adapted
- see: A29, A31, C3, A9

### A31 · Re-use never anchors; sharing never moves position

A chapter that appears in many episodes is listed as TRUE data in every row (chapters_adapted / annotations). Re-use of an already-adapted chapter by a later episode never anchors and never moves position — only furthest first-time coverage does. Episodes may legitimately share chapters; duplicate chapter positions are not an anchor-uniqueness problem, and continue metadata (C2) carries where-to-read-next.

*Why:* Ranma ep 130 and Shugo Chara ep 59 re-adapt earlier chapters; Gintama ep 227 shares chapters with its neighbour.

- ruled Sean 2026-08-25 (data-pipeline §10 "Continue-read regimes + re-use is true data (Sean's C3 clarification)" parts 3-4; §11 "AS ONE UNIT" item 1)
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- witnesses: ranma-1-2, shugo-chara, gintama
- aliases: re-use never anchors, shared chapters, re-use is true data, sharing never moves position
- see: A4, A8, C5, C3, chapter overlap never proves filler

### A32 · Anchors never encode resume positions

An anchor records a position, never where the reader resumes. A source value that is really a resume pointer (an MU "start reading from" number, a continue-from chapter) becomes continue_chapter, not the END anchor. The old shape that stored a resume value as an anchor is retired.

*Why:* Ippo's "558" was once stored as a mu anchor; nisekoi ep 32 is END 106 with continue 107.

- ruled Sean 2026-08-24 (data-pipeline §11 A4 bullet ("Anchors NEVER encode resume positions"); batch-10 full-record protocol)
- layer **both**
- enforced: [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md)
- **audit: none — automation backlog**
- witnesses: hajime-no-ippo-the-fighting, nisekoi
- aliases: anchors never encode resume positions, mu-558-as-anchor, MU resume pointer
- see: C2, C8, A4

### A33 · Anchor-aware interpolation between confirmed points

Confirmed points — every episode with a real mangaMapping (its last chapter = the frontier reached BY that episode) plus the latestKnown frontier — form a piecewise curve in canon-index space. An estimated chapter interpolates BETWEEN the surrounding points of the same regime and is clamped to [scope start, covered]. The global origin→frontier linear estimate survives only as the fallback when no interior anchor exists. Same-canon-index duplicates keep the max chapter.

*Why:* A single far-end frontier anchor (Boruto ep 293 → ch 67) made the old global linear estimate paint wrong values across the whole run.

- ruled Sean 2026-08-24 (src/lib/mapping.ts "anchor-aware interpolation (Sean 2026-08-24)")
- layer **display**
- enforced: [src/lib/mapping.ts#canonEpToCh](../src/lib/mapping.ts) · [src/lib/mapping.ts#anchorPoints](../src/lib/mapping.ts)
- audit: `anchor_gap_research`
- witnesses: boruto-naruto-next-generations, mapping.position.test.ts canonEpToCh — anchored interpolation
- aliases: anchor-aware interpolation, anchored interpolation, piecewise interpolation
- see: A18, A34, A39, A1

### A34 · Beyond the frontier, the honest estimate is no estimate

Past the last confirmed point no chapter is extrapolated: canon-typed episodes beyond the frontier may adapt side stories or nothing, so an extrapolated chapter there is a fabrication and renders null. Beyond the mapped frontier a null is the honest state and never a failure; inside the frontier, a null on a canon/mixed row is a failure unless the row sits in a reorder crossing.

*Why:* Kenshin's "lost episodes" 95-98 repeated ch 151 under the old clamp.

- ruled Sean 2026-08-23 (src/lib/mapping.ts canonEpToCh tail; verify-series-display header)
- layer **display**
- enforced: [src/lib/mapping.ts#canonEpToCh](../src/lib/mapping.ts) · [verify-series-display.ts#verifySeries](../scripts/ingest/verify-series-display.ts)
- audit: `frontier_tail_null`, `verify:hole`
- witnesses: rurouni-kenshin, mapping.position.test.ts refuses to extrapolate past the last confirmed point
- aliases: Kenshin rule, beyond-frontier rule, beyond-frontier null rendering, beyond-frontier honesty
- see: A35, A26, A33, A18, P6

### A35 · Frontier-tail triage: three causes, never auto-fix

Every frontier_tail_null hit (canon/mixed episodes numbered past the latest anchor) is exactly one of: a mis-numbered anchor → convert numbering; mistyped episodes → type override; real side-story or continuation content → research or the side-story notation. Each needs a ruling; nothing auto-fixes.

*Why:* Haikyu (OVA shift), X (anime-original ending, mistyped) and Kenshin 95-98 (side stories) were three different defects behind one symptom.

- ruled Sean 2026-08-23 (data-pipeline §10 "Frontier-tail triage (audit class frontier_tail_null)")
- layer **process**
- enforced: [audit-ui-truth.ts#classes.frontier_tail_null](../scripts/ingest/audit-ui-truth.ts)
- audit: `frontier_tail_null`
- witnesses: haikyu, x, rurouni-kenshin
- aliases: frontier-tail triage, frontier_tail_null triage
- see: A34, N13, A26, A43

### A36 · Section envelope: a header shows the true span of its rows

A section header's range is the TRUE envelope of the rows inside it — the lowest row start anywhere in the section to the highest coverage end anywhere in it — never first-row→last-row; volumes follow from those two chapters. Rows show the flow as stored; the header shows the span. A section straddling the frontier keeps its known start/end and marks the tail open-ended with a "+" on chapter and volume, never a bare dash while values exist inside.

*Why:* MHA 106-126 rendered "250-295" (first→last) and hid the My Villain Academia block; the true envelope is ch 221-295.

- ruled Sean 2026-08-23 (data-pipeline §10 "Section envelope (Sean 2026-08-23 s2)"; §12.22)
- layer **display**
- enforced: [src/lib/mapping.ts#buildEpisodeList](../src/lib/mapping.ts) · [src/components/EpisodeList.tsx#coverageLabel](../src/components/EpisodeList.tsx)
- **audit: none — automation backlog**
- witnesses: my-hero-academia
- aliases: section envelope, section header envelope, partial knowledge renders as partial
- see: A19, A4

### A37 · Tail honesty: no manga_only tail without a reached frontier

The manga_only tail (mangaAheadChapters / mangaAheadUnits) is computed only when anchors reach the end of the run — the latest anchor's episode at or above the last canon episode − 12 — and the source, effective total, coverage, adapted span and canon episode count are all positive with the effective total above coverage, and the residue is not handed off to a same-manga continuation. An unknown frontier shows NO tail: sparse coverage would fabricate a tail out of chapters the anime did adapt. The manga_only badge and hatch render only when the tail is positive.

*Why:* AFG's Naruto table stops early; computing a tail from it claimed the anime had not adapted chapters it had.

- ruled session 2026-08-23 (data-pipeline §10 "Tail honesty (coverage gate)")
- layer **display**
- enforced: [src/data/catalog/assemble.ts#anchorsReachEnd](../src/data/catalog/assemble.ts) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts)
- **audit: none — automation backlog**
- witnesses: naruto
- aliases: tail honesty, coverage gate, tail honesty / coverage gate, anchorsReachEnd
- see: A27, A38, continuation handoff, effective total, P6

### A38 · latestKnown synthesis for finished, anchor-less entries

With no anchors, a FINISHED entry that has a real total_chapters and at least one canon episode (and is not loose) takes its scope end as coverage — episode = last canon episode, chapters = total_chapters — because a finished adaptation's coverage IS its scope end by source-scope semantics. An airing entry without anchors stays honestly mapping_pending. Synthesis requires real totals and never overrides a stale anchor.

*Why:* Roughly 260 series had no anchors in the mock era; the position instrument had to be honest about which of them are actually finished.

- ruled session 2026-08-23 (data-pipeline §10 "latestKnown synthesis")
- layer **display**
- enforced: [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts)
- audit: `active_synthesized`, `pending_airing_no_anchor`, `pending_finished_no_totals`
- aliases: latestKnown synthesis, coverage synthesis, synthesized coverage
- see: A27, A37, A40, effective total

### A39 · Canon gap >12 episodes between anchors = research target

A series whose largest run of canon/mixed episodes strictly between consecutive anchors exceeds 12 has an interpolated middle resting on nothing and is a research-tier target for interior (arc-boundary) anchors. Filler and anime-only-canon episodes do not count toward the gap: anime-only-canon rows have no manga counterpart BY DESIGN, and position legitimately holds across them.

*Why:* Black Clover 130-157 adapts zero chapters across 28 episodes; position holds at ch 228 until ep 158, and counting those rows created a phantom desert.

- ruled Sean 2026-08-24 (data-pipeline §10 "anime-only-canon ≠ anchor desert (2026-08-23, the Black Clover lesson)"; audit-ui-truth anchor-density comment)
- layer **process**
- enforced: [audit-ui-truth.ts#classes.anchor_gap_research](../scripts/ingest/audit-ui-truth.ts)
- audit: `anchor_gap_research`
- witnesses: black-clover
- aliases: anchor_gap_research target
- see: A33, A1, density rule

### A40 · Loose series: anchors are borrow-maps, exempt from integrity

A series ruled mapping_mode = loose (volume-jumping, anime-original finale, genuinely untrackable borrow-maps) renders its anchors as stored and makes no monotonicity claim: it is excluded from every anchor-integrity check — non-monotonic, start-offtrend, chapter-space, A1 outcome, rearranged-zone, frontier holes. The classification is reserved for genuinely untrackable adaptations, never used to silence a fixable defect.

*Why:* Ouran and Blood Blockade Battlefront borrow chapters out of any order; their anchors are maps, not a curve.

- ruled Sean 2026-08-23 (data-pipeline §12.29-31 (ouran, blood-blockade, "LOOSE series skip monotonicity entirely"))
- layer **both**
- enforced: [lib/rulings/mapping-modes.ts#MAPPING_MODES](../scripts/ingest/lib/rulings/mapping-modes.ts) · [assert-overrides.ts#assertMappingModes](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#classes.ok_loose](../scripts/ingest/audit-ui-truth.ts) · [verify-series-display.ts#verifySeries](../scripts/ingest/verify-series-display.ts)
- audit: `ok_loose`, `ruling_violation`
- witnesses: ouran-high-school-host-club, blood-blockade-battlefront, to-love-ru, rosario-vampire
- aliases: loose exemption, loose ruling, borrow-maps render as stored, mapping_mode loose
- see: A19, A1, A7

### A41 · A rearranged/graft annotation settles a reorder for audits

An episode carrying a rearranged or graft annotation is a settled reorder: the non-monotonic, start-offtrend and start-regression checks skip a pair when either the episode or its predecessor is so annotated. Every other back-jump is either real flow to review once or numbering-space junk — the audit asks per hit. A documented out-of-order series derives its per-episode rearranged annotations from the anchors that ACTUALLY jump, never as a blanket claim over a season.

*Why:* Once a reorder is ruled the audits must stop asking; before it is ruled they must not stop.

- ruled session 2026-08-23 (audit-ui-truth anchor_nonmonotonic comment ("settled, stop asking"); §12.42 REORDER_REGIMES)
- layer **both**
- enforced: [audit-ui-truth.ts#classes.anchor_nonmonotonic](../scripts/ingest/audit-ui-truth.ts) · [verify-series-display.ts#verifySeries](../scripts/ingest/verify-series-display.ts) · [history/apply-research-batch-17.ts#REORDER_REGIMES](../scripts/ingest/history/apply-research-batch-17.ts) · [lib/anchor-research-write.ts#planResearchedChanges](../scripts/ingest/lib/anchor-research-write.ts)
- audit: `anchor_nonmonotonic`, `anchor_start_offtrend`, `verify:regression`
- witnesses: my-hero-academia, sket-dance, zatch-bell, ranma-1-2
- aliases: ruled reorder exemption, rearranged/graft exemption, settled reorders
- see: A19, A21, A3, A43

### A42 · An exact anchor with no episode row synthesizes the row

An exact anchor record proves its episode exists. For any integer-numbered anchor at or below aired_episodes that has no episode row, assembly synthesizes a canon, title-pending row so every consumer (anchor points, frontier, reorder detection) sees the record; a real row always wins. Source row sparseness never hides a researched record from the mapping layer. The OUTCOME is listed (2026-08-26): every anchor or annotation standing on a row the sources have not produced is a census line (anchor_without_row / annotation_without_row — the per-row twin of the aired>rows queue), named as AFL lag, a staging fault, a row-less series, or — when the episode exceeds aired_episodes and synthesis refuses it — a numbering fault; never auto-deleted (A6), the rows may still arrive. An annotation on a row-less episode rides only once the row exists.

*Why:* cells-at-work eps 12/13 had research anchors but no AFL/wiki rows; the anchors were invisible and re-flagged as holes.

- ruled session 2026-08-24 (data-pipeline §11 "Anchored row-less episodes (the cells-at-work 12/13 lesson, 2026-08-24)")
- layer **display**
- enforced: [src/data/catalog/assemble.ts#toEpisodes](../src/data/catalog/assemble.ts) · [lib/row-presence.ts#orphanRecords](../scripts/ingest/lib/row-presence.ts) · [audit-ui-truth.ts#anchor_without_row](../scripts/ingest/audit-ui-truth.ts)
- audit: `anchor_without_row`, `annotation_without_row`
- witnesses: cells-at-work, to-love-ru, we-never-learn-bokuben, shy
- aliases: anchored row-less episodes, cells-at-work 12/13 lesson, cells-at-work 12/13, anchor_without_row, annotation_without_row, orphan anchor, orphan records, row presence
- see: A1, A33, episode-floor invariant

### A43 · Annotations are first-class; asterisk review is a queue

Non-linear facts about an episode (divergence, partial, graft, rearranged, side_story, loose_parallel, abridged; since T4.2 also adopted / retconned / side_source, T26) are first-class per-episode records in episode_annotations, never prose buried in a note, and every writer lands them through upsertAnnotation (lib/annotations.ts) so a malformed record cannot exist. A research-landed annotation sets the series' asterisk_review pending; the asterisk_unreviewed census class is Sean's review queue and is cleared only by a ruling.

*Why:* Kenshin 95-98 and the GTO 20/21 zone were facts the display could not represent until annotations became data (migration 20260825100000_annotations_continue).

- ruled Sean 2026-08-23 (data-pipeline §10 "Asterisk review workflow"; migration annotations_continue)
- layer **writer**
- enforced: [supabase/migrations/20260825100000_annotations_continue.sql](../supabase/migrations/20260825100000_annotations_continue.sql) · [lib/annotations.ts#upsertAnnotation](../scripts/ingest/lib/annotations.ts) · [audit-ui-truth.ts#asterisk_unreviewed](../scripts/ingest/audit-ui-truth.ts)
- audit: `asterisk_unreviewed`, `annotation_invalid`
- witnesses: rurouni-kenshin, gto-great-teacher-onizuka
- aliases: asterisk model, asterisk review workflow, annotations are first-class, episode_annotations
- see: R10, A2

### A44 · Position-less rows: a ruled row never takes an anchor

A canon or mixed row whose source content cannot be a reading position — a cover-page side story running ahead of the main line, a side story with no chapter number, another chapter space, re-shown pages, a restaging whose END would fabricate coverage, a first-time sliver inside an original plot, a gag special — is ruled POSITION-LESS in ANCHOR_SUPPRESSED (reason + cite) and every anchor writer refuses it: the AFG chart (syncAnchors), the AFG continua (applyContinua) and the MU frontier (applyMuFrontier). The A1 type gate cannot hold these rows because they are legitimately canon/mixed. The healer removes any standing anchor on a suppressed row (the ruling entry IS the A6 triage); a stored anchor on one is a ruling_violation. POSITION FOLLOWS SIGNIFICANCE (Sean 2026-09-04, T28's sliver clause): a row whose only source material is a weightless sliver has no position of its own — no anchor, and the sliver is annotated with the episode that adapts the chapter properly. THE DISPLAY (amended 2026-12-13, Sean, RM58 wave 4b — docs/restructure/2026-12-12-rm58/wave4b.md): a position-less row shows an em dash where its position would stand and a note that says what it adapts (an annotation of a kind that says so: adopted, side_source, chain_source, side_story, recap, partial, graft, loose_parallel — lib/coverage.ts#SAYS_WHAT_IT_ADAPTS); it holds no continue point and no longer stands in for the previous one. Position (this rule) and weight (T28) are separate axes: a weightless sliver never anchors wherever it sits; a significant beat anchors unless it has NO position at all (the bases above) — distance from the frontier is never the basis. BEHIND IS NOT A BASIS (Sean 2026-09-03, shippuden 112): a canon/mixed row whose source share is a first-time, significant adaptation anchors at ITS OWN END wherever the running frontier stands (A8 — pages, not numbers; the order may skip around as long as every anchor is the truth about its episode) — the `rearranged` annotation names the reorder, the unanchored canon/mixed rows inside the crossing render honest holes until each carries its own exact anchor (A18, `verify:hole` is their work-list), and the row's continue is C2's (the point flows forward: the END while open, else END + 1 stepping over what earlier rows finished). The 2026-08-26 'behind' clause is retired (retiredPhrases): the one entry that rested on it (sailor-moon 167-168) was already superseded on 2026-08-27; the audit class `backjump_continue_unruled` lists back-jump rows whose continue is missing or defaulted.

*Why:* Batch 18 wave 3 (2026-08-26): retyping one-piece 453-456 (Oda's cover-page serial) from filler to mixed would have silently re-created the ep-455 junk anchor Sean deleted under A6 in batch 17 — that deletion lived only in a history apply script, and AFG's chart prints the cover numbers (545-551) on all four rows; 453/454/456 stayed anchorless by an LIS tie-break on chart values, not by rule. Same exposure on gto 27 (a side story with no Lesson number), sailor-moon 167-168 (Acts behind ep 166), railgun 41.

- ruled Sean 2026-08-26 (scripts/ingest/research/batch18/verify/one-piece.md (verifier finding 1))
- layer **writer**
- enforced: [lib/rulings/anchor-suppressed.ts#ANCHOR_SUPPRESSED](../scripts/ingest/lib/rulings/anchor-suppressed.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [assert-overrides.ts#assertAnchorSuppression](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#classes.continue_offwalk_healer](../scripts/ingest/audit-ui-truth.ts) · [lib/coverage.ts#SAYS_WHAT_IT_ADAPTS](../scripts/ingest/lib/coverage.ts)
- audit: `ruling_violation`, `continue_offwalk_healer`, `continue_offwalk_curated`, `annotation_contradicts_row`, `positionless_unexplained`
- witnesses: one-piece, gto-great-teacher-onizuka, sailor-moon, a-certain-scientific-railgun, naruto-shippuden
- aliases: anchor suppression, ANCHOR_SUPPRESSED, anchorless rows, position-less rows, cover-page serial rule, suppressed anchor
- retired wording (P38): “acts that sit behind an earlier anchor” · “unless anchoring it would relocate the reader” · “never its END + 1” · “no anchor, the display carries the previous position forward” · “otherwise END + 1 or the next known START with the never-adapted range named”
- see: A1, A6, A8, A18, C5, T28, T26, G26, G32

### A45 · Retired annotations: a refuted fact is retired by ruling

A stored annotation proven wrong is RETIRED by a typed ruling (lib/rulings/retired-annotations.ts: series, episodes, kind, reason, cite) — never by a hand delete and never by an apply script's one-shot. The retirement is the one mechanism: the writer gate (upsertAnnotation / annotationProblem) refuses the retired key so no research apply can re-insert it; the healer (assert-overrides) removes a standing row on a retired key whatever its origin; the census lists a standing retired row (annotation_retired_standing → ruling_violation) and a key that is both retired and a standing T26 ruling (the maps contradict → ruling_violation). Every retirement carries the evidence that refuted the fact (P24).

*Why:* Research-origin annotation rows had no delete path: the T26 healer reconciles only ruling-origin rows, lib/annotations.ts exposed no delete, and batch 17's script-level ANNOTATION_DELETIONS were one-shots a re-run could undo. Claymore's batch-3 loose_parallel{57-59} rows survived two refutations (batch 18 verified the 1:1 Scene adaptation; batch 19 anchored 21→57, 22→58, 23→59) and stood beside the divergence{57}/{58}/{59} rulings that superseded them; the batch-19 verifier named the gap. First /add-rule after wave 1 (Sean, 2026-08-26).

- ruled Sean 2026-08-26 (scripts/ingest/research/batch19/verify/claymore.md (item 4); changelog §12.71)
- layer **writer**
- enforced: [lib/rulings/retired-annotations.ts#RETIRED_ANNOTATIONS](../scripts/ingest/lib/rulings/retired-annotations.ts) · [lib/annotations.ts#annotationProblem](../scripts/ingest/lib/annotations.ts) · [assert-overrides.ts#assertRetiredAnnotations](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#annotation_retired_standing](../scripts/ingest/audit-ui-truth.ts)
- audit: `annotation_retired_standing`, `ruling_violation`, `annotation_invalid`
- witnesses: claymore, a-certain-scientific-railgun
- aliases: retired annotations, RETIRED_ANNOTATIONS, annotation retirement, annotation-delete shape, annotation deletion, annotation_retired_standing, retire an annotation
- see: A43, T26, P24, A6, P8

### A46 · Positions on a parallel series are correspondence

On a parallel series (I40) chapter numbers are CORRESPONDENCE, never adaptation: no anchor and no continue point ever stands on it (syncAnchors, applyContinua, applyMuFrontier and writeCuratedContinue refuse; assert-overrides removes standing rows and lists each; parallel_has_anchor is the outcome check). The instrument is two ruled tables: series_arcs (arc grain — shared | anime_only | manga_only | side_source; PERMITTED on any series, REQUIRED to partition 1..N on a parallel one, chapter ranges never overlapping; arcs_not_partition) and episode_correspondence (row grain — aligned = timeline C, divergent = the same outline node told differently, anime_only = timeline B, manga_only = timeline A; one episode may carry several rows, e.g. ch 100-110 aligned + 111-120 divergent; correspondence_invalid). Studio padding (timeline D) is the episode's type and carries no row. Both focused views — watching (order, arcs, which episodes are B vs C, how the manga range splits, what the manga has that the show does not) and reading (aligned / same-arc divergent / manga-only / not animated) — are projections of the same rows; nothing is stored twice and a canon row in a shared arc with no row renders an honest dash (P6), never an assumed alignment. Completeness is mechanical: correspondence_incomplete lists every canon/mixed episode and every chapter of a shared arc no row covers — the work queue (lane L-P, one arc per wave), never a promise.

*Why:* dragon-ball-super: a 131-episode anime against a 104-chapter monthly manga that compresses ~4:1, diverges at load-bearing beats and continues 62 chapters past the finale. Interpolated 'you have read up to ch N' positions would be fabricated; today's AFG-continua cron had already pinned ep 131 → ch 42 as if adapted. Sean's ask (2026-08-28): a viewer must see which episodes line up, which diverge inside a shared arc, which are the anime's own, which are padding, and what the manga has that the show does not — and a reader the inverse — from one structure, so the next braid (Boruto is the candidate second witness) is a map entry, not a one-off (P9). Annotations could not carry it: one divergence row per episode, no chapter-keyed rows, absence indistinguishable from unresearched.

- ruled Sean 2026-08-28 (the DBS strategy session 2026-08-28; scripts/ingest/research/batch20/WAVE5-RECOVERY.md; changelog §12.87)
- layer **both**
- enforced: [lib/rulings/arcs.ts#arcsPartitionProblems](../scripts/ingest/lib/rulings/arcs.ts) · [lib/rulings/correspondence.ts#correspondenceCoverage](../scripts/ingest/lib/rulings/correspondence.ts) · [lib/rulings/correspondence.ts#upsertCorrespondence](../scripts/ingest/lib/rulings/correspondence.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [lib/continues.ts#writeCuratedContinue](../scripts/ingest/lib/continues.ts) · [assert-overrides.ts#assertParallelNoAnchors](../scripts/ingest/assert-overrides.ts) · [assert-overrides.ts#assertArcs](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#correspondence_incomplete](../scripts/ingest/audit-ui-truth.ts) · [supabase/migrations/20260829100000_source_relation_correspondence.sql](../supabase/migrations/20260829100000_source_relation_correspondence.sql)
- audit: `parallel_has_anchor`, `arcs_not_partition`, `correspondence_invalid`, `correspondence_incomplete`, `ruling_violation`
- witnesses: dragon-ball-super
- aliases: correspondence, correspondence not adaptation, series_arcs, episode_correspondence, RULED_ARCS, RULED_CORRESPONDENCE, arcs partition, aligned divergent anime_only manga_only, no anchors on a parallel series, parallel_has_anchor, arcs_not_partition, correspondence_incomplete, correspondence_invalid, the L-P queue, two views one table, honest dash on a parallel series
- see: I40, T30, A1, A44, C5, P6, P9, T21

### A47 · END: where the storyline leaves off, at any size

END (chapter_anchors.chapter) is the chapter the episode's storyline leaves off in (A8), a first showing at any size: a trailing part of the chapter after it IS the END, however few its pages, and the next episode that goes on in it STARTS there too (A10), the chapter in both. Read from the position's own chapter rows (episode_chapters; lib/episode-edges.ts#deriveEnd), never from a page count or the next episode's START: a row re-shown, a later scene pulled forward and stored as a moved scene (my call 3 of 2026-12-20: scenes from further ahead never move the END) and a glimpse never set it, and a stored END whose own chapter is only one of those here moves back. One chapter at a time: a story row two chapters or more past END is a disagreement to curate (edge_beyond_rows), never a move. THE EXISTENCE CLAUSE (my ruling of 2026-09-03, R3 before A47, kept): a share only one source credits is not yet a first showing two sources agree on; the END holds at the furthest chapter two sources agree on, the share stays in the list, and the hold is a ruling (lib/rulings/edge-holds.ts) until a second source answers. A position with no rows has its END unread until its rows land (RM78).

*Why:* orient ep 12 (wave 8, 2026-09-02): ch 47 pp 1-5 close the first cour and the ledger had no END-side rule, so one-piece-log ep 10's same fork was called the other way. Ruled again 2026-12-20 (my call 5 of RM81 wave 2; RM101's first case): the five pages of 2026-09-02, and the hold on teaser wording, measured size where the rule is about story order; about 160 stored ENDs stopped one chapter short of a first-time tail their own rows list (Kingdom ep 103: 364 p.1-5). My words: "if it takes chapters from ... further down the road and just has some scenes here and there ... but the main story continuity ... goes back to a previous chapter, and that's ... where the episode leaves off ... that's ... where the end would be."

- ruled Sean 2026-09-02 (scripts/ingest/research/batch20/WAVE8-RECOVERY.md §THE DECISIONS item 2; verify/orient.md; changelog §12.96; the unproven-tail convention: WAVE13-RECOVERY.md §THE DECISIONS item 2, changelog §12.103; the existence clause: WAVE14-RECOVERY.md §THE DECISIONS item 2, changelog §12.104; ruled again: scripts/ingest/research/rm81/CURATION-W2.md ▸ calls 3 and 5 (2026-12-20))
- layer **writer**
- enforced: [lib/episode-edges.ts#deriveEnd](../scripts/ingest/lib/episode-edges.ts) · [lib/episode-edges.ts#reshownOverAPart](../scripts/ingest/lib/episode-edges.ts) · [lib/anchor-research-write.ts#deriveEnd](../scripts/ingest/lib/anchor-research-write.ts) · [lib/census-checks.ts#edgesOffRows](../scripts/ingest/lib/census-checks.ts) · [audit-ui-truth.ts#end_off_rows](../scripts/ingest/audit-ui-truth.ts) · [lib/rulings/edge-holds.ts#edgeHold](../scripts/ingest/lib/rulings/edge-holds.ts)
- audit: `end_off_rows`, `edge_beyond_rows`, `reshown_over_a_part`
- witnesses: orient, one-piece-log-fish-man-island-saga, kingdom, dragon-quest-the-adventure-of-dai, jujutsu-kaisen, demon-slayer-kimetsu-no-yaiba
- aliases: END-side sliver, end sliver, owned tail, tail sliver, the A10 twin, sliverEnd, end_sliver_mismatch, END does not advance on a tail, trailing scrap, end_off_rows, deriveEnd, first showing END, existence clause
- retired wording (P38): “a tail of at most 5 pages (or sliver / teaser / cold-open wording) of chapter X, when the next anchored episode STARTS on X, is that episode's chapter” · “THE UNPROVEN-TAIL CONVENTION” · “End-side sliver: an END never advances on an owned tail”
- see: A10, A4, A8, A13, A44, C1, T28, P2, R3

### A48 · A re-derive never removes a stored anchor without a flag

A re-derive never removes a stored anchor without a flag that names it. syncAnchors compares the set it would write with the derived rows stored for the series (afg, afg-continua, mu; every column read): a stored afg row the new set does not replace is HELD — kept as stored, and the slug's one open flag (large_diff, condition anchors_held, updated in place as the held rows change) lists each with the filter that dropped it. A row is removed only on an episode typed filler (A1), ruled position-less (A44), or under a chart suppression (G26); a type that is none of canon, mixed or filler removes nothing and is held. The chart never takes an afg-continua row's episode, and takes a mu row's only with an anchors_replaced flag. Every flag a run owes (held, anchors_removed, anchors_replaced) is filed before its first write, with the whole row, so a throw later leaves nothing unnamed. A read the plan leans on that fails throws before any write; an episode read that succeeds with no rows (a canon-tier series, G52) proceeds with the alignment gate not tested, its flag left as it stands. applyContinua holds the same way: nothing is deleted before its gates pass; a path that returns without rewriting keeps the stored afg-continua row and names it (continua_held, resolved by the next apply); a moved frontier's old row and an afg or mu row it takes at the pin episode are named, whole, before the write. A held row's way out: the next sync that derives it again resolves the flag; a ruling (A44, G26) removes it with its flag. A ruled or researched back-jump — a curated anchor whose chapter falls below the running maximum of the curated anchors before it, whose episode carries a rearranged or graft annotation naming its chapter that a person or research settled (not one the chart sync recorded from AFG's bonus chapters) — is not an ordering limit for A25.

*Why:* Naruto Shippuden eps 1-7, 9-27 and 29-31: a re-derive on 2026-09-11 deleted every afg row and the curated-consistency filter, tripped by the Kakashi Gaiden anchors on eps 119-120 (Part I chapters 241 and 244), refused to write the 29 back; no flag was filed and the census read the hole as research (RM58 E/findings.md). Kowloon Generic Romance ep 11 was lost the same way.

- ruled Sean 2026-12-12 (docs/restructure/2026-12-12-rm58/wave4.md Lane B, calls 5a and 5b; E/findings.md)
- layer **writer**
- enforced: [lib/anchors.ts#planAnchorSync](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#isRearrangementAnchor](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#anchorsHeldDetail](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#anchorsRemovedDetail](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#anchorsReplacedDetail](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#fileHeldFlag](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#CONTINUA_HELD](../scripts/ingest/lib/anchors.ts) · [lib/anchors.test.ts#A48](../scripts/ingest/lib/anchors.test.ts)
- **audit: none — automation backlog**
- witnesses: naruto-shippuden, kowloon-generic-romance
- aliases: no silent anchor removal, stop and list, held anchors, anchors_held, anchors_removed, RM58 call 5a, RM58 call 5b, the Shippuden 1-31 loss, RM68
- see: A25, A1, A44, G1, G26, P8, P5

### A49 · In order or out of order is stored apart from how much

Whether a piece of a chapter stands in the source's order or out of it is stored on its row apart from how much of the chapter it is: episode_chapters.placement, in_order or out_of_order, empty where nobody has read it yet. A row marked out_of_order is in the chapters list (C10) and never sets START, END or the continue point; a moved scene is out of order by what it is, and the writer refuses one said in order.

*Why:* "Moved scene" was the one out-of-order mark, so a whole chapter adapted out of order could not be said without a hand hold on the edge: 3 edge holds on Dragon Quest: The Adventure of Dai and 88 positions queued (edge_beyond_rows). At the build, 246 story rows stood outside their position's START to END with no placement.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md line 23 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4; the build's call 12 (the stored words))
- layer **writer**
- enforced: [supabase/migrations/20261220200000_episode_chapters_placement.sql](../supabase/migrations/20261220200000_episode_chapters_placement.sql) · [lib/episode-chapters.ts#EPISODE_CHAPTER_PLACEMENTS](../scripts/ingest/lib/episode-chapters.ts) · [lib/episode-chapters-write.ts#moved_scene with placement in_order](../scripts/ingest/lib/episode-chapters-write.ts) · [lib/episode-edges.ts#isEdgeRow](../scripts/ingest/lib/episode-edges.ts) · [lib/census-checks.ts#rowsOutsideRunUnplaced](../scripts/ingest/lib/census-checks.ts) · [audit-ui-truth.ts#row_outside_run_unplaced](../scripts/ingest/audit-ui-truth.ts)
- audit: `row_outside_run_unplaced`, `edge_beyond_rows`
- witnesses: dragon-quest-the-adventure-of-dai, oshi-no-ko
- aliases: placement, in order or out of order, in_order, out_of_order, in order or out of place, row_outside_run_unplaced, RULES line 23
- see: A10, A47, A41, C10, C2

## C — Continue-read regimes

### C1 · C1: a mid-chapter ending continues in the straddled chapter

When an episode ends mid-chapter, continue-read is the straddled chapter itself — the reader re-reads a few pages, which is fine; no page-level precision hunting. A continue point equal to a chapter the episode already adapted is C1 by definition, never a "skip". THE OPEN END (amended 2026-09-07, the coverage walk): the END chapter is OPEN while a later FIRST-TIME remainder is pending — the next canon / mixed row starts on it, or the span marks it page-partial and no row at or before this one closes it (a CLOSING share closes it: rest, remainder, end, tail, a second or back half, closing pages, a page range to the end, an unbounded from, finished from ep N, a lone b — the chapter's remainder is adapted there, so nothing is pending; read 2026-12-16, lib/coverage.ts CLOSING; the next row starting on the END still holds it open); a recap, restaging, graft or flashback of that chapter later never reopens it (lib/coverage.ts#endOpenAt — the walk's first candidate since 2026-12-13, kind open; C2). AMENDED 2026-12-20 (Sean, RM78 step 4 — docs/restructure/2026-12-20-rm78-step4/RULES.md lines 7 to 9): where the episode has rows of episode_chapters the open END is read from them: the episode stops partway through its END chapter when its own row holds the chapter as a part that is not the chapter's last part, or when the next episode with a position STARTS on that chapter; the last part of a chapter finishes it, so the point is the next chapter; one part alone, shown in no other episode, never finishes its chapter. An episode with no rows keeps the reading of its sentence.

*Why:* Page-level resume positions cannot be verified from any source; re-reading a few pages is the honest cost.

- ruled Sean 2026-08-24 (batch-15 DECISIONS-FOR-SEAN "C1 mid-chapter END — RATIFIED"; data-pipeline §11 "AS ONE UNIT" item 3)
- layer **both**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [lib/coverage.ts#endOpenAt](../scripts/ingest/lib/coverage.ts) · [heal-coverage-continues.ts](../scripts/ingest/heal-coverage-continues.ts) · [lib/coverage.ts#readChapterRows](../scripts/ingest/lib/coverage.ts) · [lib/coverage-rows.test.ts](../scripts/ingest/lib/coverage-rows.test.ts)
- audit: `continue_offwalk_healer`, `continue_offwalk_curated`
- witnesses: record-of-ragnarok, kenichi-the-mightiest-disciple
- aliases: C1 rule, mid-chapter straddle, mid-chapter END, straddled chapter
- see: C5, C3, C2

### C2 · C2: continue-read flows forward (the coverage walk)

AMENDED 2026-12-13 (Sean, RM58 wave 4b — docs/restructure/2026-12-12-rm58/wave4b.md, notes 9 to 12): the continue is where a reader who stops watching after this episode opens the book, and the point FLOWS FORWARD on every row: the END while the END chapter is still OPEN (C1; Kenichi 51 reads 145), else END + 1 stepping over every chapter finished at or before this episode (eyeshield 54: 110 was ep 52, 111 is unread until ep 57 → 111; Food Wars 18: 40-44 were eps 15-16 → 45). A chapter the episode jumped over NEVER moves the value (Food Wars 15 reads 42, One Piece 425 reads 530). A SKIP IS A FACT ON THE ROW (lib/coverage.ts#rowFacts): every chapter missing between two consecutive chapters of the row's chapters cell (the stored list less its scraps; two chapters more than 100 apart are another numbering, no skip — One Piece 504 holds 1 and 589), and every chapter between the furthest END an earlier row reached and the cell's first (at most 100, on a row that states a START or a list); each is previously adapted (the earlier episodes named), not adapted until a later episode (named), or never adapted. An episode names its own skips every time, also where an earlier one named the chapter; a chapter the row itself shows as a scrap is not a skip; a jump into the row across an episode not mapped (canon or mixed, no anchor, not ruled position-less, no annotation saying what it adapts) is never claimed. The note words these facts (C6). FINISHED = substantively adapted (T28): a position (START / END), a bare listing in chapters_adapted, an abridged annotation; a page-ranged or partial listing touches (AMENDED 2026-12-16, RM89 batch 26: partial is read from the words the reading brief of RM78 step 3 and batch 26's protocol use for a share, on a single chapter entry's own words, in three kinds: OPENING (up to; start, head, begun, beginning, a lone a as the first word) and MIDDLE (a part, partly, pt.N, most, the bulk, cont., a named scene, a from … to share bounded at both ends) touch the chapter; CLOSING (as the first words: rest, remainder, end, tail, second / 2nd / back half, latter part, closing pages or scene, a page range to the end, from unless bounded or naming the start; anywhere: finished from ep N, remaining pages; a lone b) finishes it at that episode (C1). NOT read (RM78 step 4 reads the rows): words after a span, words on a volume entry, a fraction (an amount, not a place), 序盤 / 終盤, (ending), a letter written onto the number (beastars 18 airs 66b and 69b before their first halves); "Part A" / "Part B" names the episode's halves. Before it, ranking-of-kings 2's "13 (part: …)" read whole and its continue moved to 14); sliver / teaser / recap / flashback / graft / restaging / a piece pulled forward never finish; an unanchored row contributes nothing (unknown is never finished, A14). A row that stores its END alone holds from the chapter after the previous mapped canon / mixed row's END, when no episode not mapped sits between and that END is below its own (the display's own derivation: one working for both). A value equal to END + 1 is derived by the display and stored only where the row carries a note. Retired 2026-12-13: the value of 2026-09-07 to 12-13 (the first chapter not finished so far, a chapter this episode jumped over winning) — it sent the reader back for a skip the anime had moved past. The retired rule (2026-08-24 → 09-07): continue_chapter = the next known canon / mixed episode's START (anime parity) with the unread chapters in a note — it printed the anime's next move as the number and hid the unread chapter in the note. AMENDED 2026-12-20 (Sean, RM78 step 4 — docs/restructure/2026-12-20-rm78-step4/RULES.md lines 10, 11, 19 and 20): THE WALK READS THE ROWS. An episode that has rows of episode_chapters is read from them and one that has none from its sentence, both feeding one index (lib/coverage.ts#readChapterRows; one reader for every place that builds the walk, lib/walk-input.ts#readWalkInput). FINISHED from the rows: a chapter is finished at the first episode that holds it whole or shortened (shortened is the whole chapter told with material cut, and counts as adapted), else at the last episode that holds a part of it when two or more hold parts; a glimpse, a re-shown chapter and a moved scene never finish or open anything. START and END stay the stored ones: the walk moves no edge (A10, A47). A chapter left open earlier in the episode, a scene, a glimpse, a chapter out of order and a skip never move the point. INTERIM (2026-12-20, the dry run's call 2): where an episode's partial or abridged annotation and its row disagree, the annotation keeps over the row the precedence it has over a sentence, until research settles the row (annotation_against_row lists each); graft and recap are left to the rows.

*Why:* End+1 sent readers ahead of or behind the anime whenever an adaptation skipped or reordered; parity (2026-08-24) was the answer for a viewer reading alongside the anime. Batch 23 wave 1 (2026-09-07) showed the inversion for the reader who LEAVES the screen for the page: eyeshield 54 printed 112 (ep 55's START) while ch 111, unread until ep 57, sat in the note; sailor-moon 71 pointed at ep 73's 18 past a never-adapted 17. The parity value is the next row's START and is on screen anyway; the first unread chapter was shown nowhere. Sean's rule (with Cursor): continue means open the book here; the next episode's move is a warning, not the number; covered means finished, not touched. RM58 wave 4b (2026-12-13), Sean: "if the anime series is covering canon and episode arcs that are after the skips and a user wants to continue, the user needs to be able to make that decision" — the point keeps the anime's forward flow, and the note says what each skip became; Food Wars 15 had read 35 for a skip the anime fills two episodes later.

- ruled Sean 2026-08-24 (batch-15 DECISIONS-FOR-SEAN "C2 continue-read = ANIME PARITY"; data-pipeline §12.37; migration 20260825200000)
- layer **both**
- enforced: [lib/coverage.ts#walkContinue](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#rowFacts](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#buildCoverage](../scripts/ingest/lib/coverage.ts) · [heal-coverage-continues.ts](../scripts/ingest/heal-coverage-continues.ts) · [audit-ui-truth.ts#classes.continue_offwalk_healer](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#classes.continue_offwalk_curated](../scripts/ingest/audit-ui-truth.ts) · [lib/rulings/curated-continues.ts#CURATED_CONTINUES](../scripts/ingest/lib/rulings/curated-continues.ts) · [lib/coverage.ts#curatedStandsByRuling](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#healerRowSettled](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#curatedListedOffWalk](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#spanReadings](../scripts/ingest/lib/coverage.ts) · [lib/census-checks.ts#walkTouchOffRows](../scripts/ingest/lib/census-checks.ts) · [audit-ui-truth.ts#classes.walk_touch_offrows](../scripts/ingest/audit-ui-truth.ts) · [lib/coverage.ts#readChapterRows](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#reReadByAnnotations](../scripts/ingest/lib/coverage.ts) · [lib/walk-input.ts#readWalkInput](../scripts/ingest/lib/walk-input.ts) · [lib/continues.ts#walkFromInput](../scripts/ingest/lib/continues.ts) · [lib/continue-plans.ts#planHealerContinues](../scripts/ingest/lib/continue-plans.ts) · [lib/census-checks.ts#annotationsAgainstRows](../scripts/ingest/lib/census-checks.ts) · [lib/coverage-rows.test.ts](../scripts/ingest/lib/coverage-rows.test.ts) · [lib/coverage-rows-page.test.ts](../scripts/ingest/lib/coverage-rows-page.test.ts)
- audit: `continue_offwalk_healer`, `continue_offwalk_curated`, `jump_across_unmapped`, `continue_behind_unmapped`, `second_showing_unexplained`, `walk_touch_offrows`, `annotation_against_row`
- witnesses: eyeshield-21, sailor-moon, record-of-ragnarok, beelzebub, food-wars, one-piece, kenichi-the-mightiest-disciple, the-100-girlfriends-who-really-really-really-really-really-love-you, ranking-of-kings, golden-kamuy
- aliases: C2 rule, anime parity, parity continue, C2 ANIME-PARITY continue rule, open the book here, the coverage walk, coverage walk, continue walk, walkContinue, first unfinished chapter, covered means finished, the point flows forward, forward rule, a skip is a fact on the row, rowFacts, skip outcomes, previously adapted
- retired wording (P38): “continue_chapter = that start” · “continue-read = anime parity” · “stays in step with the anime even across skips” · “Three candidates, the lowest wins” · “a HOLE this episode made (a chapter inside its own span it jumped over”
- see: C1, C3, C5, C6, C7, A4, A32
- supersedes: C9

### C3 · C3: a continue below covered chapters noted the skip *(superseded → C2)*

RETIRED 2026-12-13 (Sean, RM58 wave 4b — docs/restructure/2026-12-12-rm58/wave4b.md, the ninth note): the continue never sits below chapters the same episode lists, since the point flows forward (C2), so there is nothing to skip on arrival; what an episode skipped is a fact on its row, worded in its note (C6). Kept so old citations resolve. The rule of 2026-08-25 to 12-13: a continue point sitting strictly below integer chapters listed in the same episode's chapters_adapted carried a continue_note telling the reader which already-covered later chapters to skip on arrival (lib/c3.ts#c3Ahead, kept only for the history scripts that read it).

*Why:* Iruma ep 63: END 142, continue 143, and ch 145 already covered — without the note the reader re-reads 145 without knowing why.

- ruled Sean 2026-08-25 (data-pipeline §10 "Continue-read regimes + re-use is true data (Sean's C3 clarification, 2026-08-25)"; §12.46)
- layer **both**
- enforced: [lib/c3.ts#c3Ahead](../scripts/ingest/lib/c3.ts) · [lib/coverage.ts#rowFacts](../scripts/ingest/lib/coverage.ts)
- **audit: none — automation backlog**
- witnesses: welcome-to-demon-school-iruma-kun, trigun, zatch-bell
- aliases: C3 rule, skip notes, skip-on-arrival note, C3 skip-note predicate, C3 clarification
- see: C2, C1, C5, C6, A4, A31, A30

### C4 · C4: single-source-final

Where research proves that no second source exists for a position, a medium-confidence anchor stands as FINAL — with a do-not-demote note recording why — instead of staying open as a bookmark or research target.

*Why:* Silver Spoon boundaries, Rent-a-Girlfriend S4 interiors, Kowloon ep 12 and Beastars 46-47 had exactly one source each and were being re-queued forever.

- ruled Sean 2026-08-24 (batch-15 DECISIONS-FOR-SEAN item 4 "Single-source-final" (pre-collapse text, git fb349fa) — ratified as C4 in bbfd0c0)
- layer **process**
- enforced: [research/batch15/DECISIONS-FOR-SEAN.md](../scripts/ingest/research/batch15/DECISIONS-FOR-SEAN.md)
- **audit: none — automation backlog**
- witnesses: silver-spoon, rent-a-girlfriend, kowloon-generic-romance, beastars
- aliases: C4 rule, single-source-final, single-source final, do-not-demote
- see: 2+ sources, R16

### C5 · Continue-read is governed by coverage: the walk

The continue point is governed by COVERAGE — which chapters the anime has FINISHED by this episode in watch order — never by which episode a chapter appears in and never by the anime's next move. AMENDED 2026-12-13 (C2, the point flows forward; Sean, RM58 wave 4b): one derivation for every row — the END while it is still open (C1), else END + 1 stepping over chapters finished at or before this episode; a chapter the episode jumped over is a skip, a fact on its row worded in its note, never the value. A back-jump exit (shippuden 112: END 318 behind the frontier) is the walk's ordinary case, with the already-adapted stretch and the episodes that adapted it named in the note ("Ch 40-44 previously adapted in ep 15, 16"). A stretch past the END that is never adapted stops the walk at its first chapter (the honest gap). After the finale the same walk runs with kind post_series, which may sit exactly one chapter past the display total and never further. The agent delivers the coverage FACTS (what the episode adapted, page splits, what is re-shown); the healer derives the value; the apply writes a curated continue only where the verdict carries page-level facts the walk cannot see. Every jump records its why in annotations; the continue_note is generated.

*Why:* Three batches drifted on what "continue" meant until the regimes were written as one choice; the iruma ep-63 END-vs-max misread was the last casualty.

- ruled Sean 2026-08-25 (data-pipeline §11 "THE POSITION & CONTINUE-READ LOGIC, AS ONE UNIT" item 3; batch-17 PROTOCOL "Rules that bind" bullet 4; DRIFT-LIST A-1)
- layer **both**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [heal-coverage-continues.ts](../scripts/ingest/heal-coverage-continues.ts) · [lib/coverage.ts#walkContinue](../scripts/ingest/lib/coverage.ts) · [audit-ui-truth.ts#classes.anchor_beyond_display_total](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#classes.continue_offwalk_healer](../scripts/ingest/audit-ui-truth.ts) · [lib/continues.ts#writeCuratedContinue](../scripts/ingest/lib/continues.ts)
- audit: `continue_offwalk_healer`, `continue_offwalk_curated`, `anchor_beyond_display_total`
- witnesses: welcome-to-demon-school-iruma-kun, zatch-bell, ranma-1-2, shugo-chara, hajime-no-ippo-the-fighting, naruto-shippuden, eyeshield-21, record-of-ragnarok, food-wars
- aliases: continue-read regimes, regime choice, continue point (b17), continue point, C1 C2 C3, continue-read = a regime choice, covered-or-not test, back-jump continue
- retired wording (P38): “first unadapted chapter after the contiguous run” · “never END + 1, and never a re-read” · “PARITY: continue at the next episode” · “the coverage / parity value by C5” · “a hole this episode made, else the END while it is still open”
- see: C1, C2, C3, C6, A4, A31, A43

### C6 · continue_kind: open \| walk \| post_series; the ruled note

chapter_anchors.continue_kind names the walk's reason (C2, amended 2026-12-13) and a writer stores exactly one of: open (the END chapter is still open — C1), walk (END + 1, stepping over chapters finished earlier where there are any — the labels' "Next chapter"), post_series (the finale: the same walk after the last adaptation). RETIRED 2026-12-13 (Sean, RM58 wave 4b — docs/restructure/2026-12-12-rm58/wave4b.md): hole — a stored hole is read without error (no migration, no constraint), never written (writeCuratedContinue refuses it), and its row is re-derived whole by the coverage healer. The HEALER stores a value equal to END + 1 only where the row carries a note (a skip), kind walk, or at the finale, whose kind is the information; elsewhere the display derives it. A curated one may stand for the facts its note carries, its kind walk. continue_note is the ruled note (lib/coverage.ts#continueNote): only what the row's columns cannot show, its parts ordered by the first chapter each names and joined by " · ": a skip with one outcome ("Skips ch 592, previously adapted in ep 508, 509" / "Skips ch 37, not adapted until ep 24" / "Skips ch 529, not adapted in later ep" / RULED by Sean 2026-12-16 ("I like the partly adapted and how you phrase partially adapted or skips chapters and then partially adapted. Whatever framing you came up with, that is really good … I agree with your wording on the phrase"): "Skips ch 102, 103, partly adapted in ep 27", a chapter other episodes hold only as a part, earlier or later, that none finishes; lib/coverage.ts#PARTLY_ADAPTED); a skip with more than one, in the order previous, later, partly, never ("Skips ch 80-133: 81-83 previously adapted in ep 33, 34; 85 not adapted until ep 36; 80, 84, 86-133 not adapted in later ep"); chapters the point steps over ("Ch 40-44 previously adapted in ep 15, 16", no "Skips"); the END open ("Ch 46 partially adapted"). In a list a pair is written out and a run of three or more takes a hyphen, for chapters and episodes alike. Retired 2026-09-07: parity (the next episode's start as the number) and unseen; the healer restamps a retired kind on a curated row whose value agrees with the walk. The columns exist from migration 20260825200000; a continue point outside the vocabulary is not a regime and is not written. AMENDED 2026-12-20 (Sean, RM78 step 4 — docs/restructure/2026-12-20-rm78-step4/RULES.md lines 13 to 18): EVERY NOTE IS WRITTEN BY RULE from a stored fact, one phrase a fact, in chapter order. From an episode's rows: every chapter it holds as a part, whether it leaves it open or finishes it ("Ch 173, 174 partially adapted"); where the part's earlier part stands more than five canon or mixed episodes back, filler not counted, where it began ("Ch 317, 318 partially adapted, begun in ep 56"; lib/coverage.ts#BEGUN_WINDOW); "Scene from ch 184"; "Glimpse of ch 62"; "Ch 276 re-shown from ep 81"; "Ch 172-176 shortened"; a phrase worked out with no page read says so (C12); skips and chapters stepped over as before, the skips counted over the chapters list (C10). The note speaks from the rows: an annotation that re-reads a row's share (C2) names nothing. An episode with no rows keeps the note it had.

*Why:* Without a typed kind the healer could not tell a curated exception from a default and re-stamped both.

- ruled Sean 2026-08-24 (batch-15 DECISIONS-FOR-SEAN C2 (migration 20260825200000); data-pipeline §11 "CONTINUE-READ = ANIME PARITY")
- layer **writer**
- enforced: [lib/coverage.ts#STORED_CONTINUE_KINDS](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#continueNote](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#formatNumbers](../scripts/ingest/lib/coverage.ts) · [lib/continues.ts#UNWRITTEN_CONTINUE_KINDS](../scripts/ingest/lib/continues.ts) · [lib/continues.ts#CuratedContinue](../scripts/ingest/lib/continues.ts) · [heal-coverage-continues.ts](../scripts/ingest/heal-coverage-continues.ts) · [lib/continues.ts#restampedKind](../scripts/ingest/lib/continues.ts) · [heal-retired-continue-kinds.ts](../scripts/ingest/heal-retired-continue-kinds.ts) · [lib/coverage.ts#BEGUN_WINDOW](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#rowsFacts](../scripts/ingest/lib/coverage.ts) · [lib/coverage-rows.test.ts](../scripts/ingest/lib/coverage-rows.test.ts)
- audit: `continue_offwalk_healer`
- witnesses: food-wars, one-piece, kenichi-the-mightiest-disciple, the-100-girlfriends-who-really-really-really-really-really-love-you
- aliases: continue_kind, continue_kind vocabulary, parity | unseen | post_series, hole | open | walk | post_series, open | walk | post_series, continue_note wording, continueNote, the ruled note
- retired wording (P38): “parity (continue = the next known canon/mixed episode” · “hole (this episode jumped over the chapter)” · “continue_note is the generated three-part note (what was finished earlier and where”
- see: C2, C5, C7

### C7 · Curated continue metadata survives writers and healers

continue_chapter / continue_kind / continue_note are curated data that may live on derived rows. Every delete+reinsert rebuild of afg or afg-continua anchors carries them over by episode (for continua only when the fresh pin lands on the same episode), so the hourly cron cannot erode the parity conversion one series at a time. The parity healer fills only ABSENT metadata; a curated continue with its kind and note is never overwritten by a healer. THE WALK (amended 2026-09-07, superseding the same day's basis clause): the healer derives every non-curated continue from the coverage index (lib/coverage.ts) on each pass — a healer value stands only where the walk derives it today, so a value whose basis is gone (a START nulled under A14, a neighbour no longer anchored) is re-derived or cleared; nothing derived is ever left to render as a fact. A curated continue (manual / source) is never overwritten; continue_offwalk_curated lists a disagreement for Sean. AMENDED 2026-12-20 (Sean, RM78 step 4 — docs/restructure/2026-12-20-rm78-step4/RULES.md line 12; my yes to the dry run's calls 3 and 4): NO CONTINUE POINT IS SET BY HAND. A hand-set point that equals the walk's value is released to the healer by the event that reads every manual row against the walk (lib/continue-release.ts#planHandContinueRelease, release-hand-continues.ts); a ruling's own release through planContinueRulings is the other route, and there is no third. One that differs is never released and never overwritten: the row or the rule is put right (P43), and continue_hand_set lists every manual row left, each a named question.

*Why:* refresh-afg's rebuild dropped continue fields until preservation was added; batch-17 curated continues (trigun) had to survive the C3 pass. GAP CLOSED 2026-08-27 (batch 19 wave 2 close, Cursor's process nit): the parity healer had converted three JUST-APPLIED curated continues (tokyo-mew-mew 28 → 20, eyeshield-21 43 → 101, project-arms 43 → 186) because nothing on the row said curated — only the C1 guard protected a value. `continue_source` (migration 20260827100000: manual | healer | source, backfilled from the writers' own note shapes — 618 manual / 2,492 healer / 1 source) is the marker: the healer skips manual rows (stamping an absent kind only) and marks its own writes healer; writers preserve it through rebuilds; applies write through lib/continues.ts#writeCuratedContinue. The three values stay at C2 (C5: known future coverage → parity), marked healer.

- ruled session 2026-08-24 (data-pipeline §12.38 "CRON REVIEW" (preservation added to syncAnchors + applyContinua); apply-research-batch-17 CURATED_CONTINUES)
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [history/apply-research-batch-17.ts#CURATED_CONTINUES](../scripts/ingest/history/apply-research-batch-17.ts) · [heal-coverage-continues.ts](../scripts/ingest/heal-coverage-continues.ts) · [lib/continues.ts#isCuratedContinue](../scripts/ingest/lib/continues.ts) · [lib/continues.ts#writeCuratedContinue](../scripts/ingest/lib/continues.ts) · [lib/continues.ts#planContinueRulings](../scripts/ingest/lib/continues.ts) · [lib/continues.ts#applyContinueRulings](../scripts/ingest/lib/continues.ts) · [audit-ui-truth.ts#classes.continue_provenance_missing](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#classes.continue_offwalk_curated](../scripts/ingest/audit-ui-truth.ts) · [lib/continue-release.ts#planHandContinueRelease](../scripts/ingest/lib/continue-release.ts) · [lib/continue-release.ts#applyHandContinueRelease](../scripts/ingest/lib/continue-release.ts) · [release-hand-continues.ts](../scripts/ingest/release-hand-continues.ts) · [lib/continue-plans.ts#planContinueReleases](../scripts/ingest/lib/continue-plans.ts) · [lib/continues.ts#updateContinue](../scripts/ingest/lib/continues.ts) · [lib/census-checks.ts#continueHandSet](../scripts/ingest/lib/census-checks.ts)
- audit: `ruling_violation`, `continue_provenance_missing`, `continue_offwalk_curated`, `continue_source_without_kind`, `continue_hand_set`
- witnesses: trigun, tokyo-mew-mew, eyeshield-21, project-arms, record-of-ragnarok
- aliases: parity-continue preservation, continue fields survive re-derive, curated continues, CURATED_CONTINUES, continue_source, continue provenance, continue_provenance_missing, curated continue overwritten, writeCuratedContinue
- retired wording (P38): “the healer CLEARS the continue on its next pass”
- see: C2, C6, A14, A24, invariant 7

### C8 · AFG continue-from is reading guidance, not the frontier

The continua continue-from chapter is READING GUIDANCE, data of its own: it may legitimately say "skip ahead" (recap chapters) or "restart at" (rushed adaptation) and is never derived as frontier + 1. Only an absurd gap — |continue − 1 − END| above 40 — marks the parse suspect and withholds the table. The continua source owns series.continue_from_chapter only where it owns the frontier; where manual/wiki rule the frontier, research rules the continue point too. On an A1 refusal of the frontier pin the continue-from is still written, because guidance is not a position.

*Why:* Kowloon: ch 82 touched in ep 11, finale at 79, resume elsewhere — one number cannot carry frontier, max-adapted and resume. The afg.ts comment "continue-1 must agree" is the loser; the 40-chapter tolerance is the live rule.

- ruled session 2026-08-23 (data-pipeline §10 "Three-numbers model (research finding 2026-08-23)"; lib/anchors.ts applyContinua sanity band)
- layer **writer**
- enforced: [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts)
- **audit: none — automation backlog**
- witnesses: kowloon-generic-romance
- aliases: continue-from is guidance, continue-from-is-guidance, sanity band, 40-chapter band, three-numbers model
- see: A32, A5, A24, N28

### C9 · Default continue = anchor end + 1 (superseded by C2) *(superseded → C2)*

Where to resume reading after an episode is first-class data distinct from display: default = anchor END + 1 (the END chapter itself when a partial annotation marks a mid-chapter stop); research-named exceptions (skips, grafts, mid-chapter endings) live in chapter_anchors.continue_chapter with the why in the note; series.continue_from_chapter is the series-level lever. Superseded: the default is now anime parity (C2) chosen by regime (C5); the data-model half (continue_chapter as first-class data with a note) stands.

*Why:* The first nine seeded exceptions (JJK 47→138, Oshi 35→127, Dragon Maid 25→65, …) showed the default itself was wrong whenever the anime skipped.

- ruled Sean 2026-08-23 (data-pipeline §10 "Continue-reading points (Sean 2026-08-23; UI deferred)"; §12.27)
- layer **writer**
- enforced: [history/apply-continue-points.ts](../scripts/ingest/history/apply-continue-points.ts)
- **audit: none — automation backlog**
- witnesses: jujutsu-kaisen, oshi-no-ko, rent-a-girlfriend, miss-kobayashis-dragon-maid, seraph-of-the-end, blue-exorcist, food-wars, the-case-study-of-vanitas
- aliases: continue-reading points, end+1 default, default continue = end + 1, apply-continue-points
- see: C2, C5, A13

### C10 · The chapters list holds every chapter the episode adapts

An episode's chapters list holds every chapter the episode adapts, whole, shortened or in part, in number order, wherever the chapter stands in the source: a bigger piece from elsewhere is a part, and a part is in the list; a whole chapter adapted out of order is in the list. A scene from another chapter, a glimpse and a re-shown chapter stay out of the list, and the note names them (C6). The list is read from the episode's rows of episode_chapters; an episode with no rows keeps the reading of its sentence.

*Why:* The hand-written list was read by its words: on 395 of 8,667 episodes it read other chapters than the rows hold (an empty list where the sentence says minus or flashback pages, a re-shown chapter counted as adapted, a moved scene counted): Saint Seiya 40, Kingdom 82, Beastars 27 and 47, Kimi ni Todoke 39.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md lines 1 to 3 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4)
- layer **both**
- enforced: [lib/coverage.ts#readChapterRows](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#rowFacts](../scripts/ingest/lib/coverage.ts) · [lib/coverage-rows.test.ts](../scripts/ingest/lib/coverage-rows.test.ts) · [lib/coverage-rows-page.test.ts](../scripts/ingest/lib/coverage-rows-page.test.ts) · [lib/census-checks.ts#walkTouchOffRows](../scripts/ingest/lib/census-checks.ts)
- audit: `walk_touch_offrows`
- witnesses: saint-seiya, kingdom, beastars, kimi-ni-todoke-from-me-to-you, jujutsu-kaisen
- aliases: the chapters list, chapters list from the rows, a part is in the list, a bigger piece from elsewhere is a part, RULES line 1, RULES line 2, RULES line 3
- see: C2, C6, A10, A47, A49

### C11 · The rest of a chapter after a glimpse is the whole chapter

A glimpse (a brief first showing that carries no story: T28, A10) never finishes or opens its chapter. The rest of the chapter after it, a part that starts on the page after an earlier episode's glimpse of the same chapter where no earlier episode shows story of it and no later episode holds another first-time part of it, counts as the whole chapter.

*Why:* Demon Slayer 31 closes on two pages of chapter 62 and episode 32 adapts the rest: read as a part, 62 was never finished and the continue point of 32 stayed behind. The blind read of 2026-12-20 added the later-part clause: a middle stretch after a glimpse is not the rest.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md lines 4 and 5 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4)
- layer **writer**
- enforced: [lib/coverage.ts#afterGlimpse](../scripts/ingest/lib/coverage.ts) · [lib/coverage-rows.test.ts](../scripts/ingest/lib/coverage-rows.test.ts) · [lib/coverage-rows-page.test.ts](../scripts/ingest/lib/coverage-rows-page.test.ts)
- **audit: none — automation backlog**
- witnesses: demon-slayer-kimetsu-no-yaiba
- aliases: the rest after a glimpse, rest of a chapter after a glimpse, afterGlimpse, RULES line 5
- see: T28, A10, C2, C10

### C12 · A fact worked out with no page read says so

A phrase of the note whose every row was worked out with no page read (certainty worked_out) carries "(best estimate)" after its words, so a reader who knows better can tell us. A phrase resting on any row a page was read for carries nothing.

*Why:* Most rows were converted from the stored sentences by script: at the dry run of 2026-12-20, 2,403 of 3,475 notes written would carry the words. Sean ruled it shown in the note (round 6) and stored (the dry run's call 5); how it shows on screen is decided with the screen.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md line 17 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4)
- layer **both**
- enforced: [lib/coverage.ts#rowsFacts](../scripts/ingest/lib/coverage.ts) · [lib/coverage.ts#continueNote](../scripts/ingest/lib/coverage.ts) · [lib/coverage-rows.test.ts](../scripts/ingest/lib/coverage-rows.test.ts)
- **audit: none — automation backlog**
- witnesses: naruto-shippuden, cardcaptor-sakura
- aliases: best estimate, (best estimate), a worked-out fact says so, RULES line 17
- see: C6, P6

### C13 · Two neighbors that share a chapter each hold a part

Two neighboring episodes that share a chapter (the earlier one's END is the later one's START) each hold a part of it; a row that says whole there is put right. The walk already reads the earlier one's END as open (C1). The repair writes a whole row only where the neighbor's own row holds a part; where both rows say whole, the neighbor has no row, or the row is shortened, the stored edge may be the wrong fact, and the pair goes to research.

*Why:* The converter wrote a bare number as whole: at the dry run of 2026-12-20, 216 rows on 191 positions said whole or shortened on a shared chapter, 128 of them beside a neighbor's part (A Certain Scientific Railgun 61 and 62, chapter 67; Dragon Ball Z 19).

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md line 22 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4; my yes to the dry run's call 6, narrowed by the session to the 128)
- layer **writer**
- enforced: [lib/census-checks.ts#neighborsShareWholeOf](../scripts/ingest/lib/census-checks.ts) · [lib/neighbors-share-repair.ts#planNeighborShareRepairs](../scripts/ingest/lib/neighbors-share-repair.ts) · [repair-neighbors-share-whole.ts](../scripts/ingest/repair-neighbors-share-whole.ts) · [audit-ui-truth.ts#neighbors_share_whole](../scripts/ingest/audit-ui-truth.ts)
- audit: `neighbors_share_whole`
- witnesses: a-certain-scientific-railgun, dragon-ball-z
- aliases: neighbors share a chapter, each neighbor holds a part, neighbors_share_whole, RULES line 22, a row that says whole there is put right
- see: C1, C2, A10, A47, P8

## T — Typing & taxonomy

### T1 · Episode-type vocabulary: four stored tokens

`episodes.type` takes exactly four values — canon, mixed, filler, anime-only-canon — check-constrained in the schema and typed as EpisodeType in the client; a type_corrections entry may name only these. AFL classes map 1:1 and fixed: manga_canon → canon, mixed_canon/filler → mixed, filler → filler, anime_canon → anime-only-canon. 'manga only' is a render concept for the unadapted source tail, never a stored type.

*Why:* T4.0 agenda: the four-way homonym (AFL anime_canon spans Madoka, where the anime IS the source, and Black Clover 130–157, a studio-original inside an adaptation; the badge reads as the wild 'anime only' = filler). Recorded as it stands — renames and new values (the candidate 'original-unruled' holding value for AFL anime-canon on adapted series) are T4.0 D-9/D-10/D-12; nothing renamed here.

- ruled source-derived 2026-08-22 (data-pipeline §1 roster (AFL) / §2 "Type taxonomy" / §6 schema; migration catalog_pipeline)
- layer **writer**
- enforced: [supabase/migrations/20260822000000_catalog_pipeline.sql](../supabase/migrations/20260822000000_catalog_pipeline.sql) · [lib/afl.ts#CLASS_TO_TYPE](../scripts/ingest/lib/afl.ts) · [src/types/anime.ts#EpisodeType](../src/types/anime.ts)
- **audit: none — automation backlog**
- aliases: four tokens, AFL class map, CLASS_TO_TYPE, episodes.type vocabulary, type_corrections allowed types
- see: T2, T4, T19, T23

### T2 · Episode-type semantics (Sean 2026-08-25)

`canon` = adapts the source's canon. `anime-only-canon` = made for the anime but CANON to the series — author / producers / community consensus treats it as canon. `filler` = ZERO canon content (anime-original with no canon standing; source-side filler is possible but unusual). `mixed` = canon AND non-canon in one episode; when the canon share is a single scene, whether it clears `mixed` is a judgment call — the verdict presents the facts. The tag is determined by OUR research of the episode's actual canon correspondence and recorded via EPISODE_TYPE_OVERRIDES (T6); source labels are starting principles only (T4).

*Why:* Ratified during batch-17 wave 1 when 'outside both canons' (T3) could not settle single-scene canon or zero-canon rehashes across a 100-retype wave. Parked for T4.0 D-10: whether anime-only-canon collapses into canon for original-source series, and 'canon TO WHAT source' once source typing is first-class — today these definitions are relative to the manga.

- ruled Sean 2026-08-25 (data-pipeline §10 "Episode-type semantics"; §12.45 NEW RULES; CHUNK1-RECOVERY §11)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts) · [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: episode-type semantics, Sean's vocabulary, typing vocabulary, filler = zero canon, consensus-canon, mixed = canon AND non-canon
- see: T4, T6, T7, T8, T9
- supersedes: T3

### T3 · Filler = outside both canons (b17 D3 form) *(superseded → T2)*

anime-only-canon = made for the anime but standing as canon; filler = outside both canons (retconned or disposable).

*Why:* 'Outside both canons' left single-scene canon shares and zero-canon rehashes unresolved; refined on 2026-08-25 to 'ZERO canon content' plus explicit mixed semantics (T2). Kept so the batch-17 DECISIONS and the lib comment citations resolve.

- ruled Sean 2026-08-24 (batch17 DECISIONS-FOR-SEAN D3; lib/resolve.ts batch-17 comment)
- layer **writer**
- enforced: [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: world-trigger, twin-star-exorcists
- aliases: b17 D3, outside both canons, b17 D3 form

### T4 · Typing precedence: override > AFL > AFG (advisory)

An episode's type comes from, in precedence: a research-ruled EPISODE_TYPE_OVERRIDES entry; else AFL's classification wherever an AFL page classifies that episode; else AFG's row-class taxonomy (red = filler, blue = mixed, unstyled = canon — AFG has no anime-canon class), used only for expansion series with no AFL page and to fill episode numbers AFL lacks. AFL and AFG labels are advisory starting principles, never verdicts: a label past the point where a source's own table stops classifying is not a typing, and 2+ independent sources with chapter accounting outrank a source label alone. THE DISAGREEMENT CLASS (2026-09-04): where both sources classify a row — AFL minted its type and the series' AFG page carries the episode — a disagreement is LISTED (type_source_disagreement) for a sitting: never an auto-flip, T6-ruled rows skipped, AFG's three-way mapped onto ours first; witnesses come from the census and research with chapter accounting decides.

*Why:* sket-dance 26/32 (AFL's table stops at ep 54 — its 'filler' beyond it is not a typing); fist-of-the-north-star's 8 corrections (hokuto.fandom + accounting over AFL alone); one-piece 737 (AFL anime-canon lost to an explicit chapter mapping). afg.ts's header still says 'AFL is the type authority' — the resolve.ts 2026-08-25 form stands (DRIFT-LIST §B).

- ruled Sean 2026-08-25 (lib/resolve.ts batch-17 chunk-1 comment; CHUNK1-RECOVERY §11; data-pipeline §10 semantics row)
- layer **writer**
- enforced: [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [lib/afl.ts#CLASS_TO_TYPE](../scripts/ingest/lib/afl.ts) · [afg-expansion.ts#main](../scripts/ingest/afg-expansion.ts) · [afg-extend.ts#main](../scripts/ingest/afg-extend.ts) · [audit-ui-truth.ts#type_source_disagreement](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#type_default_unclassified](../scripts/ingest/audit-ui-truth.ts)
- audit: `ruling_violation`, `type_source_disagreement`, `type_default_unclassified`
- witnesses: sket-dance, fist-of-the-north-star, one-piece
- aliases: typing precedence, AFL/AFG advisory, AFL is the type authority, fandom + accounting beats AFL, AFL label past table stop, override > AFL > AFG
- see: T1, T2, T6, T15
- supersedes: T5

### T5 · AFL wins, always (2026-08-22 form) *(superseded → T4)*

AFL is the filler/type authority: the episode-type taxonomy comes from AFL and AFL wins, always; AFG never overrides AFL on episode type — discrepancies file a flag.

*Why:* 'Always' became 'unless ruled via EPISODE_TYPE_OVERRIDES' on 2026-08-23, AFG's own taxonomy started classifying AFL-less expansion series on 2026-08-24, and AFL/AFG became advisory on 2026-08-25 (T4). Kept so §1/§2, the §10 preamble and the afg.ts header citations resolve.

- ruled Sean 2026-08-22 (data-pipeline §1 roster / §2 "Type taxonomy: AFL wins, always" / §10 preamble)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- aliases: AFL wins, AFL wins, always, AFL owns episode types

### T6 · Retypes are standing rulings in EPISODE_TYPE_OVERRIDES

A research-ruled per-episode type correction lives ONLY in EPISODE_TYPE_OVERRIDES (lib/resolve.ts), with its citations, and re-applies inside filterEpisodeRows at EVERY episode write — a bare row update is clobbered by the next source refresh, and no writer gate derives a retype on its own (retype stays research-tier). After any addition, assert-type-overrides.ts asserts every standing row, because a ruling entered after a row's last write is otherwise stale until the next refresh. ruling_violation is the outcome check: a stored type must equal its ruled override.

*Why:* X 21–24 (2026-08-23) founded the map; eyeshield ep 74 (2026-08-25) sat stale after its ruling landed until the audit tripped — the healer closed that class forever. A verdict's type_corrections need 2+ sources (R family), and where a retype needs explaining its reasoning lands as annotations (rurouni-kenshin 99–100).

- ruled Sean 2026-08-23 (data-pipeline §10 "Episode-type overrides"; §12.47 NEW HEALER; CHUNK1-RECOVERY §11 D4 bullet)
- layer **writer**
- enforced: [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [assert-overrides.ts#main](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#ruling_violation](../scripts/ingest/audit-ui-truth.ts)
- audit: `ruling_violation`
- witnesses: x, eyeshield-21, rurouni-kenshin
- aliases: EPISODE_TYPE_OVERRIDES, episode-type overrides, eyeshield ep-74 lesson, retype stays research-tier, type corrections via overrides, assert-type-overrides
- see: T2, T4, A1, type_corrections ≥2 sources

### T7 · Chapter overlap never proves filler (zatch-bell lesson)

Different episodes may legitimately adapt or revisit the SAME chapters. 'Every chapter is already claimed by another episode' is never evidence that an episode is filler — exhaustive chapter accounting is an anchoring aid, not a typing proof. Each episode is typed on its own content: any real canon in it → not filler. The overlap is discounted only under T8 (a rehash with nothing new).

*Why:* zatch-bell's 10-episode contested block was proposed 'all filler' on exhaustive accounting alone; re-research under this rule (konjikinogash.fandom per-episode manga_chapter fields + en-WP) split it 5 filler / 5 mixed — 51, 57, 103, 117, 122 carry real canon.

- ruled Sean 2026-08-25 (data-pipeline §10 "Chapter overlap never proves filler"; §12.45; research-agent "The bar")
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- witnesses: zatch-bell
- aliases: zatch-bell lesson, overlap rule, overlap ≠ filler, chapter overlap never proves filler
- see: T2, T8

### T8 · Rehash with nothing new = filler; mixed needs new canon

An episode that re-stages chapters already animated earlier and adds nothing new (a recap, a re-run, a rehash) adapts zero canon and is typed filler. It is mixed only when it ALSO contains new canon — re-staged canon content is never itself the canon share. Re-use never anchors and never moves position (C3).

*Why:* zatch-bell 119 (a re-staged ch 35–36 flashback already animated at eps 14–15) → filler, while the same-day detective-conan 128/1000/1001 'chapter re-runs → mixed' rulings pointed the other way. Sean's A-5 ruling (2026-08-25): re-staged content with nothing new = filler; mixed needs new canon; the conan rows are a named re-check task (a list, not a vibe).

- ruled Sean 2026-08-25 (DRIFT-LIST §A A-5; lib/resolve.ts zatch-bell comment)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: zatch-bell, detective-conan
- aliases: rehash rule, overlap discount clause, A-5, rehash = filler, rehash discount
- see: T7, T2, C3

### T9 · Consensus-original class: declared canon side story *(superseded → T26)*

A licensed, author-supervised or author-declared canon side story adapted with zero source pages (a supervised novel or spin-off; studio content the author declares canon) is anime-only-canon. The discriminator is author DECLARATION or supervision, not commissioning: author-commissioned arcs never declared canon are filler.

*Why:* naruto-shippuden 452–457, black-clover 130–157 (Tabata-supervised), boruto 221–286 → anime-only-canon; kinnikuman 120–137 (commissioned, never declared canon, timeline overwritten by the 1991 sequel) → filler (wave 2, 2026-08-25). T4.0 D-10 keeps this class DISTINCT from the Madoka-style 'the anime is the source' meaning — do not merge them. SUPERSEDED 2026-08-26 (T4.3): the class is canon + adopted{author} / side_source (T26); the discriminator (declaration or supervision, not commissioning) survives as the basis test.

- ruled Sean 2026-08-24 (lib/resolve.ts naruto-shippuden / black-clover / boruto comments; §12.47 (kinnikuman))
- layer **writer**
- enforced: [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts)
- audit: `ruling_violation`
- witnesses: naruto-shippuden, black-clover, boruto-naruto-next-generations, kinnikuman
- aliases: Boruto/Black Clover precedent, consensus-original class, author-declaration discriminator, licensed canon side story
- see: T2, T10, T11, T14

### T10 · Only-ending class: filler + annotation + asterisk (X)

A studio-original ending the community accepts only because no true ending exists (the source on indefinite hiatus) is typed filler — not canon, not anime-only-canon — carries an annotation stating why, and is marked for re-evaluation (the asterisk class) once the taxonomy rule lands.

*Why:* X 21–24: AFL says manga-canon, research says original; ruled anime-only-canon 2026-08-23, RE-RULED filler 2026-08-25 (§12.50) — the §10 overrides row still citing anime-only-canon is the DRIFT-LIST §B loser. The class ruling is parked under A-7 for T4.0; the asterisk-class mechanism is not built (the annotation stands in).

- ruled Sean 2026-08-25 (§12.50; system-evolution "Episode-type taxonomy v2"; lib/resolve.ts x comment)
- layer **writer**
- enforced: [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts)
- audit: `ruling_violation`
- witnesses: x
- aliases: only-ending class, only ending, X 21-24 class, X only-ending
- see: T11, T12, T13, T2

### T11 · Caught-up-padded-out class: padding is filler (DSQ)

When the anime outran its source and the studio padded a finale, the padding is pure filler — no canon standing anywhere — annotated with why the real canon was never animated.

*Why:* detective-school-q 44–45: Sean overruled the verdict's anime-only-canon (2026-08-25). Standing CONTRARY per-series rulings for the same situation remain as stored — claymore 24–26 (Madhouse outran the manga, 2026-08-23), gto 42–43 (batch 11), ajin 14–26 — all anime-only-canon. A-7: parked to T4.0 with this evidence; nothing retyped, nothing unified here.

- ruled Sean 2026-08-25 (§12.50; system-evolution "Episode-type taxonomy v2"; lib/resolve.ts detective-school-q comment)
- layer **writer**
- enforced: [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts)
- audit: `ruling_violation`
- witnesses: detective-school-q
- aliases: caught up, padded out, caught-up-padded-out class, DSQ class, padded finale
- see: T10, T12, T13, T9

### T12 · Contested-ending class: all canon, annotated (Evangelion) *(planned)*

When an alternative canon ending exists (a film that replaces or follows the broadcast ending), every episode stays canon and the affected final episodes carry an annotation explaining the controversy. No retype.

*Why:* neon-genesis-evangelion: End of Evangelion is ALSO canon and can replace/follow eps 25–26. Ruled 2026-08-25 as a class distinct from T10/T11; the annotation encoding is not built — T13 is the live sub-rule that requires it.

- ruled Sean 2026-08-25 (system-evolution "Episode-type taxonomy v2"; §12.50)
- layer **process**
- enforced: [docs/restructure/system-evolution.md](../docs/restructure/system-evolution.md)
- **audit: none — automation backlog**
- witnesses: neon-genesis-evangelion
- aliases: contested canonical ending, contested-ending class, Evangelion ending class
- see: T13, T10, T11

### T13 · Any final-episode debate is annotated

ANY debate about a series' final episodes — a contested, studio-original, padded or alternative ending — is annotated in the data (episode_annotations) so the UI can represent it, whatever the episodes' type.

*Why:* The one sub-rule inside the taxonomy-v2 notes Sean made effective immediately (2026-08-25); X 21–24 and DSQ 44–45 landed with rich annotations under it. No agent or skill text carries it yet — the enforcement is the ruling home, which is the capture gap.

- ruled Sean 2026-08-25 (system-evolution "Episode-type taxonomy v2" → "Standing sub-rule effective now")
- layer **process**
- enforced: [docs/restructure/system-evolution.md](../docs/restructure/system-evolution.md)
- **audit: none — automation backlog**
- witnesses: x, detective-school-q, neon-genesis-evangelion
- aliases: final-episode debate annotation, ending-debate annotation, ANY debate about final episodes
- see: T10, T11, T12, A43

### T14 · anime-only-canon ≠ anchor desert (Black Clover lesson)

Rows carrying an adopted or side_source annotation (T26; before T4.3 the type anime-only-canon) have no source counterpart BY DESIGN: they render truthfully with no chapter (Episode.offSource → the honest dash, never mapping-pending, never an interpolated position), never count toward anchor_gap_research, and position holds at the last anchor until the next mapped canon/mixed episode.

*Why:* black-clover 130–157 adapts zero chapters across 28 episodes; position holds at ch 228 until ep 158. The typing itself is research-ruled per episode (T6); the anchor prohibition on such rows is A1.

- ruled session 2026-08-23 (data-pipeline §10 "anime-only-canon ≠ anchor desert (2026-08-23, the Black Clover lesson)")
- layer **both**
- enforced: [audit-ui-truth.ts#anchor_gap_research](../scripts/ingest/audit-ui-truth.ts) · [src/lib/mapping.ts#buildEpisodeList](../src/lib/mapping.ts) · [src/data/catalog/assemble.ts#toEpisodes](../src/data/catalog/assemble.ts)
- audit: `anchor_gap_research`
- witnesses: black-clover
- aliases: Black Clover lesson, anime-only-canon ≠ anchor desert, anime-only-canon has no chapter counterpart
- see: A1, T2, T9

### T15 · AFG-expansion typing: the row flag must be mapped

Wherever AFG is the type source (an expansion series with no AFL page, or AFG-filled episode numbers on extension), the row-class flag (red = filler, blue = mixed, unstyled = canon) MUST be mapped into episodes.type for every row written. Importing AFG titles without their flags is a defect: the rows default to canon and the series types wrong until research finds it.

*Why:* eyeshield-21 (AFL has no page): the import took AFG's title cells raw — typos and '* Filler' suffixes included — but never mapped the flag, so 19 filler/recap episodes stood canon for months (CHUNK1-RECOVERY wave 2; §12.47–48). The 'AFG-expansion typing sweep' (other expansion series typed the same way) is pre-18 backlog; no audit class asserts the mapping — the empty cell is the backlog.

- ruled session 2026-08-25 (CHUNK1-RECOVERY wave-2 verify table (eyeshield row); §12.47 backlog; §12.48)
- layer **writer**
- enforced: [lib/afg.ts#parseAfgPage](../scripts/ingest/lib/afg.ts) · [afg-expansion.ts#main](../scripts/ingest/afg-expansion.ts) · [afg-extend.ts#main](../scripts/ingest/afg-extend.ts)
- **audit: none — automation backlog**
- witnesses: eyeshield-21
- aliases: eyeshield lesson, AFG-expansion typing, flags must be mapped, AFG-expansion typing sweep
- see: T4, T16

### T16 · AFG '* Filler' title marker is annotation, not a name

AFG's '* Filler' marker inside a title cell is table annotation, never part of the episode's name: parseAfgPage strips it and the type signal comes from the row class. A stored title carrying the marker means an episode writer bypassed the parser gate — ruling_violation.

*Why:* 99 stored titles across eyeshield-21, twin-star-exorcists, world-trigger, kakegurui and tougen-anki carried it verbatim (Sean's eyeshield report 2026-08-25); fixed at the rule tier, all four edges redeployed, afg-restage.ts brought all 266 staged pages current.

- ruled Sean 2026-08-25 (data-pipeline §12.48 "AFG TITLE-MARKER CLEANUP")
- layer **writer**
- enforced: [lib/afg.ts#parseAfgPage](../scripts/ingest/lib/afg.ts) · [audit-ui-truth.ts#ruling_violation](../scripts/ingest/audit-ui-truth.ts)
- audit: `ruling_violation`
- witnesses: eyeshield-21, twin-star-exorcists, world-trigger, kakegurui, tougen-anki
- aliases: AFG title-marker rule, * Filler marker, eyeshield title report, AFG "* Filler" title-marker rule
- see: T15

### T17 · Base-type padding: gaps take the series’ own base type

Episode spans are contiguous same-type runs over 1..aired; classification gaps, the not-yet-classified tail and a row-less series pad with the series' OWN base type — canon when it has a source, anime-only-canon when source_type is original — never a hardcoded canon. A row-less series with a source therefore defaults to all-canon spans and its last canon episode is its last aired episode (canon-tier).

*Why:* Hardcoding canon fabricated 'canon' episodes on super-dragon-ball-heroes' unclassified tail. mapping.ts#episodeTypeAt still falls back to 'canon' off-range (DRIFT-LIST §C 'default episode type' — reachable only outside 1..aired today); wiki-backfill-created rows and toEpisodes' synthesized rows are also hardcoded canon, an original-source edge case.

- ruled session 2026-08-23 (data-pipeline §10 "Base-type padding"; §12.19c2 canon-tier (Sean 2026-08-23); assemble.ts buildSpans comment)
- layer **both**
- enforced: [src/data/catalog/assemble.ts#buildSpans](../src/data/catalog/assemble.ts) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts) · [src/lib/mapping.ts#episodeTypeAt](../src/lib/mapping.ts) · [wiki-episodes-backfill.ts#main](../scripts/ingest/wiki-episodes-backfill.ts)
- **audit: none — automation backlog**
- witnesses: super-dragon-ball-heroes, mapping.test.ts "defaults to canon outside every span"
- aliases: base-type padding, canon-default typing, canon-tier spans, canon-default
- see: T18, T22, canon-tier creation

### T18 · Legend by count: badges from data, not source-type branches

The type legend and its badges render purely from per-type counts in the data — no branching on source_type or series class; a badge with zero count does not render. Data decides which types exist: a manga series can carry anime-original canon and an original can carry filler.

*Why:* Mock-era source-type branches hid real tags twice (one-piece's 21 anime-original-canon eps; super-dragon-ball-heroes' filler). The client already treats type counts as data — the input T4.0 builds on.

- ruled session 2026-08-21 (data-pipeline §10 "Legend by count"; AnimeCard legend comment (date = the TypeBadge design-system note, the earliest the extract gives))
- layer **display**
- enforced: [src/components/AnimeCard.tsx#AnimeCard](../src/components/AnimeCard.tsx) · [src/components/TypeBadge.tsx#TypeBadge](../src/components/TypeBadge.tsx)
- **audit: none — automation backlog**
- witnesses: one-piece, super-dragon-ball-heroes
- aliases: legend by count, legend-by-count
- see: T17, T19

### T19 · Display vocabulary: canon / mixed / filler / {noun} only

The display vocabulary is exactly four badge kinds — canon, mixed, filler (the three standings, T27, rendered as their literal string) and source_only, rendered as the source kind's own `{noun} only` string from the SOURCE_KINDS registry (manga only / manhwa only / novel only — a visual novel or game has no tail badge) — plus the series label for the source kind (`studio original` for originals; else the noun). There is no anime_only badge, count, filter or stat: the words 'anime only', 'anime-only', 'anime_only', 'original canon' and 'anime-original' are retired from every string a user or an agent reads (T4.0 D-12). Format chips (T29) and the adopted chip are separate fields the UI pass may stack; the legend still renders purely from counts.

*Why:* T4.0 D-12 (Sean, 2026-08-26): 'anime only' read as filler to everyone outside the project while it meant four different things inside it; 'manga only' could not generalise to novels. T4.5 renamed the surface (2026-08-26): TypeBadge kinds canon | mixed | filler | source_only (label = registry tailBadge), MappingSummary.tailBadge / sourceLabel, the anime_only stat and filter removed from the detail page, the EpisodeType union reduced to the three standings.

- ruled Sean 2026-08-26 (src/components/TypeBadge.tsx design-system header; T4-GLOSSARY §5 (D-12))
- layer **display**
- enforced: [src/components/TypeBadge.tsx#TypeBadgeKind](../src/components/TypeBadge.tsx) · [src/components/MangaMappingDisplay.tsx#KIND](../src/components/MangaMappingDisplay.tsx) · [src/components/MappingStrip.tsx#SPAN_LABELS](../src/components/MappingStrip.tsx) · [src/components/AnimeCard.tsx#hiddenTypes](../src/components/AnimeCard.tsx) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts) · [lib/rulings/source-kinds.ts#SOURCE_KINDS](../scripts/ingest/lib/rulings/source-kinds.ts)
- **audit: none — automation backlog**
- aliases: type-badge vocabulary, TypeBadgeKind, sections never arcs, source_only badge, noun only badge, display vocabulary, studio original label, anime_only badge retired
- see: T1, T18, T22, T25, T27, T29

### T20 · source_type derivation (AniList source + country) *(superseded → T25)*

series.source_type is derived from AniList: source MANGA / DOUJINSHI / ONE_SHOT → 'manga', or 'webtoon' when countryOfOrigin is KR or CN; LIGHT_NOVEL / NOVEL / WEB_NOVEL → 'light_novel'; no declared source but a manga ADAPTATION edge → 'manga' (old entries omit source); otherwise 'original'. The vocabulary is check-constrained to manga / webtoon / light_novel / original and extends by value, never by overloading.

*Why:* chain.ts#aggregate re-implements this inline WITHOUT DOUJINSHI/ONE_SHOT and WITHOUT the no-source-but-edge fallback, so a stitched head lacking `source` becomes 'original' (DRIFT-LIST §C, §E-3). The T2 edge allows unifying with resolve.ts but forbids inventing values before T4.0 D-9 rules the source enum (KR/CN → manhwa/manhua, webtoon by format, further candidates; unmapped fails closed).

- ruled session 2026-08-22 (lib/resolve.ts sourceType; migration catalog_pipeline (check constraint); system-evolution "Type taxonomy — target state")
- layer **writer**
- enforced: [lib/resolve.ts#sourceType](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#aggregate](../scripts/ingest/lib/chain.ts) · [supabase/migrations/20260822000000_catalog_pipeline.sql](../supabase/migrations/20260822000000_catalog_pipeline.sql)
- **audit: none — automation backlog**
- aliases: source_type derivation, sourceType, source typing, source_type vocabulary
- see: T21, T22, T24, T25

### T21 · Derivative-manga rule (Evangelion class)

AniList's ADAPTATION edge is directionless. A source=ORIGINAL anime never claims its linked manga as source material — that manga adapts the ANIME — so no manga is attached and manga_status is 'anime_only'. A manga edge on a source-less old entry counts as source evidence (→ source_type 'manga').

*Why:* Evangelion/Madoka (2026-08-23): the linked manga adaptations would otherwise have become fake source instruments with fabricated positions.

- ruled session 2026-08-23 (data-pipeline §10 "Derivative-manga rule"; lib/resolve.ts resolveSeries comment)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#pickManga](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#aggregate](../scripts/ingest/lib/chain.ts)
- **audit: none — automation backlog**
- witnesses: neon-genesis-evangelion, puella-magi-madoka-magica
- aliases: derivative-manga rule, Evangelion class, Evangelion/Madoka class
- see: T20, T22

### T22 · manga_status vocabulary and the 'anime_only' homonym

series.manga_status maps the attached publication's AniList status — RELEASING → publishing, FINISHED → finished, HIATUS → hiatus, NOT_YET_RELEASED → publishing, CANCELLED → discontinued, unknown → publishing — and is 'none' when no source publication is attached (T4.1, 2026-08-26: the 'anime_only' homonym is retired; 'none' = 'no source publication to compare against'). The vocabulary lives in lib/rulings/source-kinds.ts (MANGA_STATUS_VALUES; AniList's word read by MANGA_STATUS_MAP / mangaStatusOf), and every writer stores it through mangaStatusFor, which holds a ruled status over AniList's (T32): resolveSeries on its full path, chain.ts#aggregate and heal-source-status's ruled case directly, and the paths that keep a row's manga (refreshStitchedVolatile, the stitched branch of resolveSeries, rekeySeries, and heal-source-status's derived case) through the shared lookup stagedSourceStatus (G61). hasSource / hasInstrument derive from the SOURCE KIND alone (T25), never from manga_status; manga_status only says whether the attached publication is still running.

*Why:* The homonym is T4.0 D-12 (renamed in the same session as the badge strings). chain.ts#aggregate's inline map had no entry for AniList's CANCELLED, which the shared map then read as finished (DRIFT-LIST §C; it reads discontinued since my yes of 2026-12-15). The hasSource predicate is inlined in buildMapping and both audits (census bucket no_source, not an outcome check) and — with manga_status dropped — in AnimeCard/usePositionLookup: a series with source_type manga but manga_status anime_only renders differently in card and mapping (DRIFT-LIST §C 'hasSource').

- ruled session 2026-08-22 (lib/resolve.ts MANGA_STATUS_MAP / resolveSeries; assemble.ts buildMapping hasSource)
- layer **both**
- enforced: [lib/rulings/source-kinds.ts#mangaStatusOf](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/source-kinds.ts#MANGA_STATUS_VALUES](../scripts/ingest/lib/rulings/source-kinds.ts) · [supabase/migrations/20261214120000_manga_status_discontinued.sql](../supabase/migrations/20261214120000_manga_status_discontinued.sql) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#aggregate](../scripts/ingest/lib/chain.ts) · [supabase/migrations/20260826000000_source_kinds.sql](../supabase/migrations/20260826000000_source_kinds.sql)
- **audit: none — automation backlog**
- aliases: manga_status vocabulary, MANGA_STATUS_MAP, manga_status 'anime_only', hasSource, anime_only homonym
- retired wording (P38): “(MANGA_STATUS_MAP / mangaStatusOf) and both writers call it” · “CANCELLED → finished” · “no AniList status maps to 'discontinued'” · “both writers store it through mangaStatusFor” · “rekeySeries, heal-source-status) through the shared lookup”
- see: T19, T20, T21, T17, T32

### T23 · Format is orthogonal to canon standing

Format (tv / ova / special / movie / recap) is orthogonal to canon standing: episodes.type never carries a format value, and series.source_type extends by value, never by overloading. A per-episode format dimension (column or first-class annotation kind) is chosen at the design pass; until then format facts land as annotations as research delivers them.

*Why:* rurouni-kenshin's Trust & Betrayal rows are canon AND OVAs; kenichi 51–61 likewise — overloading type would destroy the canon-standing filter. The prohibition is live today through T1's check constraint; the format dimension itself is T4.0 D-11 (watch_order_entries.kind vocabulary, asterisk classes as annotation kinds) — do not improvise before it.

- ruled Sean 2026-08-25 (system-evolution "Type taxonomy — target state (Sean, 2026-08-25)")
- layer **writer**
- enforced: [supabase/migrations/20260822000000_catalog_pipeline.sql](../supabase/migrations/20260822000000_catalog_pipeline.sql) · [lib/format.ts#deriveFormat](../scripts/ingest/lib/format.ts) · [docs/restructure/system-evolution.md](../docs/restructure/system-evolution.md)
- audit: `format_missing`
- witnesses: rurouni-kenshin, kenichi-the-mightiest-disciple
- aliases: format ⟂ canon standing, format-is-orthogonal, format is orthogonal to standing, never overload episodes.type
- see: T1, T20

### T24 · LN instrument ruling: volume-space for light novels

Light-novel-sourced series (source_type light_novel — the 86 / Re:Zero class) get a VOLUME-space instrument — anchors, frontier and continue-from in LN volumes on the same machinery — never a fake manga position. Per-series behaviour research is logged as it lands; UI adaptation is decided in the UI pass. LANDED 2026-09-07 (batch 24 wave 1, the first novel-owner anchor set — re-zero 51-79): THE CONVENTION — end_chapter / start_chapter / volume carry the LN VOLUME number and chapters_adapted names the units inside it as 'vN ch M' (the printed table of contents; never the web-novel part numbering, never a comicalization chapter); the sliver parsers read that vocabulary (lib/list-segments.ts#volumeUnit: a leading partial of the preceding volume counts unless its wording says scraps, a trailing volume segment moves the END only on scrap wording — chapters inside a volume are never pages); the space is an N35 entry whose chapters = the volume count (re-zero 45); a continue equal to the END is derived, never stored; a UI label for a volume position is the UI pass's.

*Why:* Their adaptation edge is format NOVEL, so no manga instrument exists (34 series; §12.16 said 38). Ruled 2026-08-23, build pending; system-evolution names it the sibling of T4.0 source-first typing — 'canon TO WHAT source', with D-12's per-source instrument unit (chapter / volume / episode).

- ruled Sean 2026-08-23 (data-pipeline §10 "LN instrument ruling"; §12.16 / §12.23 Q3; apply-research-batch-7.ts comment)
- layer **both**
- enforced: [lib/list-segments.ts#volumeUnit](../scripts/ingest/lib/list-segments.ts) · [lib/episode-edges.ts#edgeRowsOf](../scripts/ingest/lib/episode-edges.ts) · [lib/rulings/chapter-spaces.ts](../scripts/ingest/lib/rulings/chapter-spaces.ts) · [lib/rulings/applied/batch-24.ts](../scripts/ingest/lib/rulings/applied/batch-24.ts)
- audit: `start_off_rows`, `end_off_rows`
- witnesses: re-zero-starting-life-in-another-world, 86-eighty-six, sword-art-online, overlord
- aliases: LN instrument ruling, LN class, light-novel instrument, Queue 3 LN ruling, LN volume-space instrument
- see: T20, T22, N35, A10, A47

### T25 · Source is series identity: the SOURCE_KINDS registry

series.source_type names what the anime ADAPTS and is derived ONLY by deriveSourceKind: AniList `source` × the picked manga node's countryOfOrigin (MANGA → manga / manhwa / manhua by JP / KR / CN) × SOURCE_TYPE_OVERRIDES (ruled, reason + cite), against the declarative SOURCE_KINDS registry (value = AniList's word lower-cased; noun; unit chapter / volume / none; tailBadge; anilistSources; countries). An AniList value or country with no record → source_type NULL + flag source_kind_unknown — fail closed, never default to manga; series_without_source_kind must read 0. A new source is one registry record plus its instrument ruling, never a migration. hasSource = the kind is not `original` (an adapted work exists); hasInstrument = hasSource AND unit ≠ none (there are units to map to) — tail math, the strip and every manga position need hasInstrument; spans pad canon on hasSource alone. Both writers (resolve.ts, chain.ts#aggregate) and the app (assemble.ts) read the same registry; a stored value ≠ the derivation is a ruling_violation.

*Why:* T4.0 D-9 (Sean, cross-checked with Cursor, 2026-08-26): Steins;Gate adapts a visual novel even though a manga exists — that manga is a sibling adaptation, never the instrument; manga is not a global first look. Before T4.1, 9 VN + 4 game + 3 OTHER series were collapsed into 'original' (no source at all) and KR webtoon adaptations derived 'manga' because the anime's countryOfOrigin is always JP — the manga NODE's country is what tells manhwa from manga, so T4.1 added it to the AniList query (anilist-restage). chain.ts#aggregate's inline copy of the derivation (DRIFT-LIST §C) is unified here.

- ruled Sean 2026-08-26 (docs/restructure/T4-GLOSSARY.md §1–§2 (D-9); restructure T4.1)
- layer **both**
- enforced: [lib/rulings/source-kinds.ts#deriveSourceKind](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/source-kinds.ts#SOURCE_KINDS](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/resolve.ts#sourceType](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#aggregate](../scripts/ingest/lib/chain.ts) · [heal-source-kinds.ts#main](../scripts/ingest/heal-source-kinds.ts) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts) · [supabase/migrations/20260826000000_source_kinds.sql](../supabase/migrations/20260826000000_source_kinds.sql)
- audit: `series_without_source_kind`, `ruling_violation`, `no_source`, `no_instrument`
- witnesses: steins-gate, ace-attorney, solo-leveling, the-god-of-high-school
- aliases: SOURCE_KINDS, source kinds registry, source-kinds, D-9, source is identity, source is series identity, SOURCE_TYPE_OVERRIDES, hasInstrument, hasSource vs hasInstrument, series_without_source_kind, studio original, fail closed source, visual novel source, game source
- see: T20, T21, T22, T24, G50, P6
- supersedes: T20

### T26 · Overrides are annotations, never a fourth episode type

An author / studio / community override of the source is an ANNOTATION, never a type: the episode's standing stays canon / mixed / filler relative to the identified source (T25), and the exception is a first-class record — kind 'adopted' (REQUIRED basis: author | studio | community; 'author' = the source's author wrote, supervised, declared, or INCORPORATED THE MATERIAL'S EVENTS into the source line — a specific act per arc, never a blanket credit; ON A RELATED WORK (I45, Sean 2026-09-05: The First Slam Dunk, Road to Hero, the KonoSuba OVAs, the Slime OADs) the source's author writing or plotting a film / OVA that exists ONLY as that film / OVA is a CREDIT recorded in the note, never an adoption — an adoption puts material INTO the source line (Toriyama's film became DBS chapters; Kishimoto's omake is a drawn page); importing names or designs while contradicting the events is not adoption), 'retconned' (material later dropped from canon), or 'side_source' (adapts a work other than the series' source; the work is named in note). Consensus canon that is not in the source = canon + adopted + a null mapping (an honest dash, no strip units; A1 stands — filler never anchors). The vocabulary is closed (lib/annotations.ts ANNOTATION_KINDS), mirrored by the DB constraints, written only through upsertAnnotation, and a stored record the gate would refuse is annotation_invalid. 'Community canon' is neither a badge nor a type. THE CHAIN (Sean 2026-09-04, rosario-vampire 14 / trigun 18): a work on the series' READING CHAIN — the ordered sequence of named MANGA works telling one continuous story (I41: Rosario + Vampire Season I → Season II; Trigun → Trigun Maximum) — is not a foreign source: material adapted from it is CANON to the series told out of order, kind 'chain_source' (chapters = '<work label>: ch …'), weighed like any adaptation (canon / mixed by the standing), and POSITION-LESS (A12 / A44 — the anchor column is numeric in the entry's own instrument; the display carries the previous position forward; no 'rearranged' is minted: chain material is never in order with the current source by definition). 'side_source' narrows to works OUTSIDE the chain — novels, games, parallel tellings — whose canon is the 'adopted' ruling, never the chain. The chain map makes both checkable: chain_source_unmapped / side_source_on_chain / source_work_unlabelled. A LICENCE IS NOT ADOPTION (Sean 2026-09-05, the adoption sitting — research/batch22/T26-SITTING.md): a canon or mixed standing on a row whose only source tie is a side_source REQUIRES an adopted{basis} record; without one the row is FILLER + side_source{work} (the one-piece 50 shape). The basis is proven PER WORK by a specific authorial / studio / community act — never a franchise-wide credit, a license, or an illustrator's name on the cover (Kishimoto illustrating the Shinden novels is the Kodachi shape, rejected; Toriyama writing Resurrection 'F' 原作・脚本 is the act, adopted{author}; Kishimoto drawing the boruto-18 omake is the act). WEIGHT, NOT KIND: the ties that hold a standing beside an unadopted side_source are the catalog's own weight-bearing mechanisms — a chapter anchor (A1), chain_source (I41), side_story, unverified (T28); sliver kinds (graft / partial / loose_parallel / divergence / abridged / rearranged / recap) weigh nothing — the Itachi rows carry graft + side_source and still fire; A44's ANCHOR_SUPPRESSED is a position ruling and is NOT a standing signal. The predicate is one lib function (lib/side-source.ts#sideSourceStandingProblem) with three consumers: the episode writer defaults the standing to filler at every write (filterEpisodeRows, before the T6 pins — a pin still wins), the healer asserts it over standing rows (assert-overrides#assertSideSourceStandings), and a stored row that disagrees is side_source_unadopted → ruling_violation. The annotation writer is NOT the gate — side_source is a fact research must be able to land on a row Sean has not retyped yet (boruto 93). The author's own OTHER MANGA is never this question: it is a chain question (I41 — Shonan Junai Gumi, Galaxy Knights → chain_source). ON A PARALLEL SERIES (I40; dbs 6, batch 22 wave 2, 2026-09-05) a correspondence row (A46) OF ANY ALIGNMENT is the T30 record and stands in for the weight-bearing tie: the standing there is from-the-outline-or-not, alignment cannot separate B from D (the ToP-style B rows carry anime_only; five ruled-D rows carry correspondence rows) — the TYPE does, and that is T30's ruling; this gate only ever sees canon / mixed rows, and the tie loader sets `corresponded` on parallel series alone.

*Why:* T4.0 D-10 (Sean, 2026-08-26): Black Clover 130-157 (author-supervised), Boruto 221-286, Shippuden 452-457 (the Itachi Shinden novel), Evangelion's EoE (studio), X's only ending (community, accepted for lack of an ending) were one class typed three ways (anime-only-canon / filler+asterisk / mixed); a fourth type would have hidden WHO adopted the material and why. The basis is required because 'adopted' without it is not a ruling. Batch 18 sharpened 'author' twice: Kodachi's blanket story-supervision credit on Boruto (also covers undisputed filler) was REJECTED; Kamachi's incorporation of the Railgun anime arcs' EVENTS into his own manga and novels (ch 32's ep-20 photo; Therestina in prison; Saten regretting she let Febrie/Janie go) was ACCEPTED — while Sukeno importing Twin Star's anime DESIGNS and refusing its events stayed filler.

- ruled Sean 2026-08-26 (docs/restructure/T4-GLOSSARY.md §1, §3 (D-10); restructure T4.2)
- layer **writer**
- enforced: [lib/annotations.ts#upsertAnnotation](../scripts/ingest/lib/annotations.ts) · [lib/annotations.ts#annotationProblem](../scripts/ingest/lib/annotations.ts) · [supabase/migrations/20260826100000_annotation_kinds.sql](../supabase/migrations/20260826100000_annotation_kinds.sql) · [audit-ui-truth.ts#annotation_invalid](../scripts/ingest/audit-ui-truth.ts) · [lib/rulings/source-chains.ts#isChainWork](../scripts/ingest/lib/rulings/source-chains.ts) · [audit-ui-truth.ts#chain_source_unmapped](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#side_source_on_chain](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#annotation_contradicts_row](../scripts/ingest/audit-ui-truth.ts) · [lib/side-source.ts#sideSourceStandingProblem](../scripts/ingest/lib/side-source.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [assert-overrides.ts#assertSideSourceStandings](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#side_source_unadopted](../scripts/ingest/audit-ui-truth.ts)
- audit: `annotation_invalid`, `asterisk_unreviewed`, `chain_source_unmapped`, `side_source_on_chain`, `source_work_unlabelled`, `annotation_contradicts_row`, `side_source_unadopted`, `ruling_violation`
- witnesses: black-clover, boruto-naruto-next-generations, naruto-shippuden, x, rosario-vampire, trigun, one-piece, dragon-ball-super, beelzebub, fullmetal-alchemist, gto-great-teacher-onizuka, cobra-the-animation
- aliases: overrides are annotations, adopted annotation, adopted, retconned, side_source, adopted basis, community canon is not a type, no fourth type, D-10 annotations, annotation_invalid, chain_source, reading chain, the chain, chain_source_unmapped, side_source_on_chain, source_work_unlabelled, a license is not adoption, license is not adoption, a licence is not adoption, licence is not adoption, the adoption sitting, T26 sitting, side_source_unadopted, weight-bearing tie, weight not kind, sideSourceStandingProblem, only-tie, the parallel clause, corresponded
- retired wording (P38): “an Itachi-novel row is canon + adopted + side_source, and that is correct” · “which is the correct Itachi-novel pattern” · “canon relative to a licensed side source” · “canon relative to the franchise's licensed side source”
- see: T25, R10, A43, A1, T13, T28, I41, T30

### T27 · Standing is canon / mixed / filler, relative to the source

episodes.type is exactly canon | mixed | filler, each relative to the series' identified source (T25); 'anime-only-canon' is not a stored value (episodes_type_check). AFL's anime_canon class is kept in staging (G51) and mapped at every write by the series' source kind (SOURCE_KINDS.aflAnimeCanon: original and video_game → canon because the anime IS that source's story; manga / novel / VN / other → filler because the row adheres to no identified source), then T6 rulings win row by row and the override facts live in annotations (T26). A stored filler row that AFL calls anime-canon with no ruling on it is afl_anime_canon_unruled — the batch-18 review queue, derived from staging, never a holding type. A1 stands: filler never anchors (anchor_on_noncanon_row must read 0 after any standing migration).

*Why:* T4.0 D-10 (Sean, 2026-08-26): 977 rows wore 'anime-only-canon' meaning four different things (the anime is the source — Madoka; author-adopted side stories — Black Clover; studio endings — Claymore; plain anime-original filler — FMA 2003's second half). A cold agent could not tell which, and 'anime only' read as filler to everyone else. The standing migration (T4.3) flipped them by kind and ruling: 387 original + 131 game rows → canon, 88 ruled rows → canon + adopted / side_source, the A-7 endings → filler + divergence on the review list, the rest → filler in the staging-derived queue.

- ruled Sean 2026-08-26 (docs/restructure/T4-GLOSSARY.md §1, §3 (D-10 / D-12); restructure T4.3)
- layer **writer**
- enforced: [lib/rulings/source-kinds.ts#aflAnimeCanonStanding](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [assert-overrides.ts#assertStandings](../scripts/ingest/assert-overrides.ts) · [supabase/migrations/20260826200000_three_standings.sql](../supabase/migrations/20260826200000_three_standings.sql) · [audit-ui-truth.ts#afl_anime_canon_unruled](../scripts/ingest/audit-ui-truth.ts)
- audit: `afl_anime_canon_unruled`, `anchor_on_noncanon_row`, `ruling_violation`
- witnesses: puella-magi-madoka-magica, ace-attorney, black-clover, claymore, fullmetal-alchemist
- aliases: three standings, canon mixed filler only, anime-only-canon retired, AFL anime_canon mapping, aflAnimeCanon, afl_anime_canon_unruled, standing migration, D-10 standing, anime only retired
- see: T25, T26, T6, A1, T13, T14, G51

### T28 · mixed needs a substantial share: the episode's job decides

An episode is `mixed` only when a SUBSTANTIAL share of its own plot is the source — the adapted scenes carry the episode's story (a chapter, an omake, a side story or a gag special that IS the episode's plot all count; community 'filler' meaning 'not mainline' does not override a real adaptation). When an original plot merely quotes a fragment — a cameo, a one-off graft, a transplanted single beat, a restaged closing scene, a recall, a rehash — the episode is `filler` and the tie to the source is RECORDED as an annotation (graft / partial / loose_parallel with the chapters and the why), never as the type. The test is 'what is this episode's job?': the studio ending that quotes one manga scene is filler + graft (Claymore 26); the episode that adapts a whole special chapter inside original framing is mixed (Railgun 41). THE SOLE-ADAPTATION EXCEPTION (Sean 2026-08-28, wave 6): a fragment flips an otherwise-filler episode to MIXED when BOTH hold — (1) SOLE ADAPTATION: the pages appear in no other episode (checked against the coverage set), and (2) LOAD-BEARING: the beat is a major plot point of the source (a death, a reveal, an arc close), not a cameo or flavor. A duplicate graft or a trivial first-time beat stays filler + annotation. FRAGMENTS AGGREGATE (Sean 2026-08-28, same ruling): mixed if the fragments' AGGREGATE share is a substantial, story-carrying part of this episode's plot, OR any one fragment is the sole adaptation of a load-bearing beat. Count is not share (five cameos stay slivers); duplicates of pages already covered elsewhere do not add; every tie is still annotated; otherwise filler. The exception keeps BOTH promises true: the skip advice ('mostly a clip show') and the position record (the pages ARE adapted, so the row may carry the anchor — calling it filler would falsely mark them never-adapted). First witness: fist-of-the-north-star 57 (a clip show whose tail is the only adaptation of ch 82's closing pages, Rei's death) = mixed + partial{82} + anchor 82. Consensus on a block is a strong prior that one overlap does not overturn. THE RECAP CLAUSE (Sean 2026-09-02, wave 10 — fist-of-the-north-star 130): a recap segment (re-shown footage) does not progress the story and counts for NOTHING in the standing; the REMAINDER of the episode decides — pure source adaptation → canon with the recap noted as divergence, source + original plot → mixed; a recap with nothing else is filler (T27). THE RECAP BOUNDARY (Sean 2026-09-02, wave 11 — naruto-shippuden 388): a recap is RE-SHOWN footage or a plain retelling that progresses nothing; a NEWLY ANIMATED sequence of significant length is anime production that shapes the episode, and when it carries scenes the source lacks it is original material however familiar its subject — it weighs toward filler, and with a real canon share in the same episode the row is mixed. THE FAITHFULNESS CLAUSE (same ruling): alterations, cuts, reorders and omissions of the source's own events keep the row CANON as long as the telling stays faithful to the source — they are `divergence` / `abridged` / `rearranged` annotations; a small studio-made beat inside an adapted chapter (a one-off scene, a sliver) does not carry the weight to flip the row to mixed — it is NOTED, never weighed. THE SLIVER CLAUSE (Sean 2026-09-04, the reborn 159 / 178 / 189 + d-gray-man 66 sitting; AMENDED 2026-12-20, Sean's yes to the tidy's call 1 — docs/FINDINGS.md ▸ Tidy pass, 2026-12-20: the piece that carries no weight takes the glimpse's words): source material in an episode carries one of two WEIGHTS. SIGNIFICANT — it progresses the story in a meaningful way (a scene, a beat, a resolution; size is not the test): it counts in the standing, earns the canon or mixed type, and can carry the anchor; when it is small the note says why it earns them (because it is significant). A GLIMPSE (what this clause called a sliver until 2026-12-20: BRIEF AND CARRYING NO STORY — a fragment / graft / tease / a one-off out-of-order beat / a page tie) is CANON MATERIAL — never called filler — but carries NO weight in the standing: it earns neither a type nor an anchor; it is NOTED (partial / graft / rearranged, with the reason) and the note NAMES THE EPISODE that adapts the chapter properly once known. A LATER EPISODE ADAPTING THE CHAPTER PROPERLY IS NOT A REASON BY ITSELF (same amendment): a small first showing that carries the story is SIGNIFICANT — a part, and it sets its edge (A10, A47) — also where a later episode adapts its chapter in full; only a piece that is brief and carries no story is weightless. THE REMAINDER DECIDES the type, exactly as for recaps (an all-original remainder → filler; the annotation preserves that canon material appears). Shared chapters across episodes are normal and documented, never a reason to withhold: 189 reusing 257's bookends after 178 showed them is a duplicate (weightless); 189 showing a NEW scene of 257 would be new material (weighed on its significance). The sole-adaptation exception above stands: a small piece that is the only adaptation of load-bearing material is significant by definition (erased 12). Position is a separate axis (A44 / A12): a significant beat is withheld from the POSITION only when it has no position at all — no chapter number, another chapter space, re-shown pages, a restaging — never because it sits behind the frontier (Sean 2026-09-04, shippuden 112). The trailing scrap is this clause at the seam (A47). THE UNVERIFIED SHARE (same ruling): when a chapter is certainly in the episode but its share cannot be sized, the anchor LANDS (mixed) with an `unverified` annotation naming the chapter and the gap — a queue the census lists (unverified_share) and the UI can label 'cited, share unverified'; it stands and pushes the frontier until better information lands, never silently permanent.

*Why:* Batch 18 wave 2 (Sean, 2026-08-26, with Cursor): verifiers were typing rows mixed on single confirmed scenes — Claymore 24 (the opening section of Scene 60 before the studio ending takes over), soul-eater 40 (Medusa's deal grafted into the original ending), DBS 91/94/95 (one restaged scene each), FMA 40-41 (ch 30's Martel beat as a closer / a recall) — while the community reads every one of those blocks as non-canon. The type must say what the episode IS; the annotation keeps every tie so the UI can surface 'the ch-30 beat is here' without painting the row mixed. Coverage and the frontier stay on the genuinely adapted rows, which is honest.

- ruled Sean 2026-08-26 (batch 18 wave 2 ruling; scripts/ingest/research/batch18/PROTOCOL.md (pinned for wave 3))
- layer **process**
- enforced: [research/batch18/PROTOCOL.md](../scripts/ingest/research/batch18/PROTOCOL.md) · [research/batch18/curate.ts](../scripts/ingest/research/batch18/curate.ts) · [audit-ui-truth.ts#mixed_fragment_only](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#unverified_share](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#sliver_only_anchor](../scripts/ingest/audit-ui-truth.ts) · [lib/annotations.ts#ANNOTATION_KINDS](../scripts/ingest/lib/annotations.ts)
- audit: `mixed_fragment_only`, `unverified_share`, `sliver_only_anchor`
- witnesses: claymore, a-certain-scientific-railgun, soul-eater, dragon-ball-super, fullmetal-alchemist, fist-of-the-north-star, erased, ranking-of-kings-the-treasure-chest-of-courage, fist-of-the-north-star, bleach, naruto-shippuden, reborn, d-gray-man
- aliases: mixed_fragment_only, T28 discrepancy queue, materiality bar for mixed, episode job test, what is this episode's job, fragment is an annotation, slivers are not mixed, Claymore-26 shape, mixed threshold, canon sliver, sole adaptation, load-bearing sliver, graft flip, the FotNS-57 test, sole-adaptation exception, the sliver clause, significance not size, weightless sliver, the unverified share, unverified_share
- retired wording (P38): “withheld from the POSITION when anchoring it would relocate the reader” · “Relocation is a separate axis” · “material the anime adapts properly later” · “a sliver that is the only adaptation of load-bearing material”
- see: T7, T8, A10, A47, T26, T27, A43, A1, A4

### T29 · The format axis: derived, stored, never a type

episodes.format ∈ tv | ova | special | movie | recap is a second, independent axis beside standing (T27) — stored now, surfaced at the UI pass, and NEVER inferred into a type (T23). It is DERIVED by heal-format.ts through deriveFormat: a FORMAT_OVERRIDES ruling (reason + cite) wins; else the containing component's kind (season → tv; ova / special / movie carry their own); a row no component covers and no ruling names stays NULL — the honest gap, listed by format_missing, with the structure cause named by episode_without_component (a numbered special / movie / OVA with no component, or a stale span → N7 + a kind component, never a renumber). watch_order_entries.kind comes from a RULED_RECORDS ruling or an EXACT air-date join to the order-only component (never a title guess); the rest is watch_order_kind_missing. A stored format that disagrees with the derivation is a ruling_violation.

*Why:* T4.0 D-11 (Sean, 2026-08-26): kenshin's Trust & Betrayal rows are canon AND OVAs; SAO row 50 is the Ordinal Scale MOVIE numbered into the run; Clannad After Story 24 is a recap and 25 an OVA; assassination-classroom ep 0 is a numbered special AFL calls anime canon — every one of these was a typing question until format became its own axis. Built T4.4; the 32 rows covered by no component (20 series) are the first honest queue it produced.

- ruled Sean 2026-08-26 (docs/restructure/T4-GLOSSARY.md §4 (D-11); restructure T4.4)
- layer **writer**
- enforced: [lib/format.ts#deriveFormat](../scripts/ingest/lib/format.ts) · [lib/rulings/format-overrides.ts#FORMAT_OVERRIDES](../scripts/ingest/lib/rulings/format-overrides.ts) · [heal-format.ts#main](../scripts/ingest/heal-format.ts) · [sync-watch-order.ts#main](../scripts/ingest/sync-watch-order.ts) · [supabase/migrations/20260826400000_episode_format.sql](../supabase/migrations/20260826400000_episode_format.sql)
- audit: `format_missing`, `episode_without_component`, `watch_order_kind_missing`, `ruling_violation`
- witnesses: rurouni-kenshin, sword-art-online, clannad-after-story, durarara
- aliases: format axis, episodes.format, FORMAT_OVERRIDES, heal-format, format_missing, episode_without_component, watch_order_kind_missing, D-11, tv ova special movie recap
- see: T23, T27, N7, N31, I33

### T30 · Standing on a parallel series: from the outline or not

On a series whose source_relation is 'parallel' (I40) the three standings measure FROM THE OUTLINE OR NOT, never 'in the manga or not': canon = the story in ANY official telling (timeline A manga-only, B anime-only, C both); filler = timeline D, studio padding no telling's story depends on; mixed = D and A/B/C in one episode under the unchanged T28 sliver bar (one restaged beat never lifts D). The outline is uncitable, so membership is proven by proxy: (1) in the manga → from the outline; (2) anime-only but a LOAD-BEARING node of an arc both tellings share (the later beats that depend on it are named) → B, canon, with the manga's version of the node cited as correspondence (A46); (3) a whole anime-only arc no other telling carries → D by default — an anime_only arc (A46) whose rows are canon is arc_row_conflict unless a citation proves the author's hand (adopted{author}, T26). Which of C / B a canon row is lives in the correspondence rows, never in a fourth type (T27) and never in a blanket per-row annotation. A film adapted by the anime stays side_source (T26), not A-E.

*Why:* dragon-ball-super, batch 20 wave 5 → the strategy session of 2026-08-28: the wave's content test ('is it in the manga?') proposed 22 Tournament of Power rows as filler — the anime's own telling of the outline's arc — which would have told a viewer to skip the story; the retired anime-only-canon type was the other wrong answer (T27). Sean's timelines model (A manga-only / B anime-only / C both / D studio padding / E mixed) is the ruling; the load-bearing test is what keeps ep 50 (slice-of-life inside Future Trunks) D while ep 98 (an elimination) is B.

- ruled Sean 2026-08-28 (the DBS strategy session 2026-08-28; scripts/ingest/research/batch20/WAVE5-RECOVERY.md; changelog §12.87)
- layer **both**
- enforced: [lib/rulings/source-relations.ts#isParallelSeries](../scripts/ingest/lib/rulings/source-relations.ts) · [lib/rulings/arcs.ts#arcOfEpisode](../scripts/ingest/lib/rulings/arcs.ts) · [audit-ui-truth.ts#arc_row_conflict](../scripts/ingest/audit-ui-truth.ts) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- audit: `arc_row_conflict`
- witnesses: dragon-ball-super
- aliases: parallel standing, from the outline or not, the timelines model, timeline D, studio padding, the story test, load-bearing test, B vs D proxy, anime-only telling, arc_row_conflict, DBS standing
- see: I40, A46, T27, T28, T26, A1

### T31 · No-instrument shape: originals enter, publish by ruling

A series whose source has no instrument to map — a studio original, a visual novel, a game, or any AniList source outside the manga and novel families — is a FULL catalog member: its source_type is what AniList states through the registry (T25; never guessed), its rows type as the story's own (canon by a classifier or the default; filler only where a classifier says so), it carries NO chapter strip (seriesHasInstrument false — the card's honest dash; a studio-original label is the UI pass's), and it PUBLISHES ONLY BY AN EXPLICIT RULING (P39: a PUBLISHED entry in lib/rulings/visibility.ts, never a default — the eight-grid lesson). Discovery never drops it: the seed queue keeps every no-instrument title its lists return and MARKS it; the ranked lists are a PARTITION of AniList's source enum — MANGA (the mapping census, untouched), NOVEL, and OTHER (the exact complement) — so no show falls between lists and each list stays a complete census (an unscoped airing list is no longer a census — Cursor); a title nothing in the catalog relates to mints with an explicit `newIp` declaration (no relation, franchise null; fail closed on a contradiction), never by reusing `restoration`.

*Why:* Sean 2026-09-06 with Cursor (the airing programme, phase B): Kill la Kill and Madoka are in the catalog from AniFiller and searchable, but discovery threw away every NEW original (`source === 'ORIGINAL'` → skip) and the airing / popularity lists were manga- or novel-sourced at the AniList query, so an airing original could never be seen; Sean: 'if our current filters find an original that is part of our top inclusions we should also include it' and 'the top-500 manga-sourced list is our most important' — so no general top 500, no originals-only list: the partition. The new-IP hold was real: planSeed refused any series with no relation and no restoration, so the seed engine's own 'new IP, series' proposals could never mint. DIGIMON BEATBREAK (188388) was deferred at C1 until this record existed.

- ruled Sean 2026-09-06 (docs/STATE.md (the plan saved 2026-09-06 evening); changelog §12.145)
- layer **both**
- enforced: [lib/rankings.ts#LISTS](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#OTHER_SOURCES](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#isNoInstrumentSource](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#seedCandidates](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#seedLine](../scripts/ingest/lib/rankings.ts) · [lib/rulings/discovery.ts#seedRelationHold](../scripts/ingest/lib/rulings/discovery.ts) · [lib/seed.ts#planSeed](../scripts/ingest/lib/seed.ts) · [lib/rulings/source-kinds.ts#seriesHasInstrument](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/visibility.ts](../scripts/ingest/lib/rulings/visibility.ts) · [src/components/AnimeCard.tsx](../src/components/AnimeCard.tsx) · [audit-ui-truth.ts#no_instrument](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#no_source](../scripts/ingest/audit-ui-truth.ts) · [audit-discovery.ts#seed_candidate](../scripts/ingest/audit-discovery.ts)
- audit: `no_instrument`, `no_source`, `series_staged`, `seed_candidate`
- witnesses: kill-la-kill, puella-magi-madoka-magica, digimon-beatbreak (anilist 188388, deferred at C1 2026-09-06)
- aliases: no-instrument shape, the no-instrument shape, the no-instrument family, originals, no instrument, newIp, new IP, the partition, source families, OTHER_SOURCES, other family, airing-other, popular-other, upcoming-other, isNoInstrumentSource, seedRelationHold
- see: T25, P39, G52, G60, I42, I13, I44

### T32 · Discontinued: a source that stopped without an ending

A source that stopped without an ending is Discontinued (stored 'discontinued'), never Finished and never on Hiatus: its author or publisher said it is over, or nothing has come out in ten years. AniList's CANCELLED maps to it (T22); a series whose outside record is wrong is held by a ruling: SOURCE_STATUS_OVERRIDES in lib/rulings/source-kinds.ts holds a series' source status, any value of the vocabulary, where its outside record is wrong, each entry with its reason. Every writer stores manga_status through mangaStatusFor, which holds the ruling over AniList's word and fails closed on a ruled value outside the vocabulary (the series' write is refused, never defaulted); heal-source-status asserts the map over standing rows; a stored status that is not the map's is a ruling_violation. A Discontinued source is closed, its chapter count final, exactly as a Finished one is: the lock check, the boundary checks and the volumes backfill read lib/rulings/source-kinds.ts#isSourceClosed, never a comparison with 'finished' alone. The ten-year line is not yet read by a script: no stored column holds a date for a source's latest chapter, so a series it would move is listed by research, for my eye, before it moves (P6).

*Why:* Sean 2026-12-14, on Outlaw Star: 'for outlaw star its been what 20+ years? isnt it finished or?' and 'i think discontinued works better'. The research (docs/restructure/2026-12-12-rm58/outlaw-star-status-2026-12-14.json) found its manga ran 1996 to 1999 in Ultra Jump, 21 chapters, 3 volumes, four chapters never collected and no ending drawn; the Japanese sources call it 休載 (hiatus), never 完結 (concluded), and nothing has come out in 27 years. AniList 37438 reads RELEASING, an unfilled record (no end date, no counts), and the AniList refresh would write it back, so the value must be held at the manual tier (P8). The ten-year line also catches long official hiatuses (NANA): each is listed for my eye before it moves.

- ruled Sean 2026-12-14 (docs/PLAN.md RM79; docs/restructure/2026-12-12-rm58/wave4b.md (Stage 2b, piece C))
- layer **writer**
- enforced: [lib/rulings/source-kinds.ts#SOURCE_STATUS_OVERRIDES](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/source-kinds.ts#mangaStatusFor](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/source-kinds.ts#sourceStatusDrift](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#aggregate](../scripts/ingest/lib/chain.ts) · [lib/chain.ts#rekeySeries](../scripts/ingest/lib/chain.ts) · [heal-source-status.ts](../scripts/ingest/heal-source-status.ts) · [lib/mu-frontier.ts#muStatusConflict](../scripts/ingest/lib/mu-frontier.ts) · [lib/rulings/source-kinds.ts#isSourceClosed](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/census-checks.ts#lockSourceBlock](../scripts/ingest/lib/census-checks.ts) · [lib/census-checks.ts#boundariesBeyondTotal](../scripts/ingest/lib/census-checks.ts) · [lib/volumes.ts#trimBoundsToTotal](../scripts/ingest/lib/volumes.ts) · [audit-ui-truth.ts#ruling_violation](../scripts/ingest/audit-ui-truth.ts) · [lib/labels/series.ts#discontinued](../scripts/ingest/lib/labels/series.ts) · [supabase/migrations/20261214120000_manga_status_discontinued.sql](../supabase/migrations/20261214120000_manga_status_discontinued.sql)
- audit: `ruling_violation`
- witnesses: outlaw-star
- aliases: Discontinued, discontinued, source status Discontinued, stopped without an ending, SOURCE_STATUS_OVERRIDES, ruled source status, mangaStatusFor, heal-source-status, the ten-year line
- retired wording (P38): “No AniList status maps to it (T22's MANGA_STATUS_MAP is unchanged), so it is stored only by a ruling”
- see: T22, T25, G41, P8, P6

### T33 · Every short first showing carries its weight and its reason

Every short first showing, a part or a moved scene of one or two pages, carries its story weight (turning point, carries the story, glimpse) on its row, with the reason in words in the row's note. A weight with no reason, and a short showing with no weight, are listed for research.

*Why:* Whether a piece of one or two pages sets an edge rests on its weight, never on its size (A10, A47, T28 as amended 2026-12-20): Demon Slayer 31, 32 and 45 ended a chapter back on a glimpse. At the build 6 rows held a weight and 258 short showings held none.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md line 21 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4)
- layer **writer**
- enforced: [lib/census-checks.ts#shortShowingsUnweighted](../scripts/ingest/lib/census-checks.ts) · [audit-ui-truth.ts#short_showing_unweighted](../scripts/ingest/audit-ui-truth.ts) · [lib/episode-chapters.ts#EPISODE_CHAPTER_STORY_WEIGHTS](../scripts/ingest/lib/episode-chapters.ts)
- audit: `short_showing_unweighted`
- witnesses: demon-slayer-kimetsu-no-yaiba
- aliases: a short showing carries its weight, short_showing_unweighted, weight with the reason in words, RULES line 21
- see: T28, A10, A47

## N — Numbering, counts & chapter spaces

### N1 · Episode-floor invariant

Displayed aired/total episode counts are never lower than our own highest episode number. An overshoot of at most 2 (recap / ep-0 numbering) floors automatically in EVERY totals writer; a larger overshoot floors only once RULED (an EXTRAS_ADOPTED entry) — otherwise the writer leaves the totals unchanged and the reconcile-structure flag is the research trigger. A refresh never reverts an adopted floor. THE INPUT OF THE FLOOR IS THE SOURCE MAX IN OUR SPACE (2026-08-28, batch 20 wave 4 — translatedMax, N11 translation first): the raw AFL page max floored yu-gi-oh-5d-s back to 155 (AFL numbers the film as 83) on every cron re-resolve, undoing the ruled 154; the same translated max now feeds the count-mismatch flag and the stale-zone cut.

*Why:* Sean 2026-08-24: "how can the total ever be lower than the episode count?" — angel-beats 16 and rurouni-kenshin 100 are real broadcast content AniList does not count.

- ruled Sean 2026-08-24 (data-pipeline §10 'Episode-floor invariant')
- layer **writer**
- enforced: [lib/resolve.ts#applyEpisodeFloor](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#EXTRAS_ADOPTED](../scripts/ingest/lib/resolve.ts) · [reconcile-structure.ts#main](../scripts/ingest/reconcile-structure.ts)
- audit: `integrity_eps_beyond_total`
- witnesses: angel-beats, rurouni-kenshin
- aliases: episode-floor invariant, episode floor, floor rule, EXTRAS_ADOPTED
- see: N2, N3, N34, N26

### N2 · Lone-row overshoot is a typo candidate

An episode overshoot greater than 2 that is sourced from a SINGLE chart row with no corroborating content anywhere is a typo candidate, not an adoption candidate: it is never entered in EXTRAS_ADOPTED without independent evidence of the episode.

*Why:* eyeshield-21 'ep 155' was one AFG chart row; the adoption was reverted in §12.49. No gate exists yet — the extend path still materialises a row from a lone chart number.

- ruled session 2026-08-25 (data-pipeline §12.49 'Lesson for the floor rule')
- layer **process**
- enforced: [lib/resolve.ts#EXTRAS_ADOPTED](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: eyeshield-21
- aliases: floor-rule typo lesson, eyeshield-21 155 lesson
- see: N1, N7

### N3 · The community-consensus episode count is the truth

The community-consensus episode count is the truth: specials and ep-0s the community numbers are IN (a count may start at 0); large events it does not number are order-only components. A per-series cap in COMMUNITY_COUNT_OVERRIDES clamps aired/total after the episode floor and drops episode rows above the cap at every episode write.

*Why:* AFL numbered Psycho-Pass's First Inspector and films (41 + events); UBW's ep 0 and Ippo's Boxer's Fist ep 76 are numbered by the community and count. The cap is the durable instrument (yu-yu-hakusho).

- ruled Sean 2026-08-24 (data-pipeline §10 'Community-count rulings (Sean 2026-08-24 refinement)')
- layer **writer**
- enforced: [lib/resolve.ts#COMMUNITY_COUNT_OVERRIDES](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#applyCommunityCap](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts)
- audit: `ruling_violation`
- witnesses: fate-stay-night-unlimited-blade-works, hajime-no-ippo, souten-no-ken, psycho-pass, k, hayate-no-gotoku, high-school-dxd, monogatari-series, yu-yu-hakusho
- aliases: community-count rulings, community-count rule, community count rule, numbered-vs-event rule, COMMUNITY_COUNT_OVERRIDES
- see: N1, N4, N7, N8, N18, N20

### N4 · Movies count only when numbered

A movie/OVA enters episode counts ONLY when the community numbering explicitly numbers it (then it is a kind-tagged component with a real episode range). Un-numbered in-flow content holds a season_order position with a NULL episode range — watch-order placement with zero effect on counts, aired or the strip; the stitched volatile refresh sums only components with a non-null episode_start.

*Why:* Initial D Third Stage = ep 40 (numbered, counts); the Kizu movies and the Psycho-Pass films are order-only (null range). The UI badge/divider treatment is planned, not built.

- ruled Sean 2026-08-23 (data-pipeline §10 'Movies count ONLY when numbered (Sean 2026-08-24)'; stitch.ts header (2026-08-23))
- layer **writer**
- enforced: [lib/chain.ts#writeComponents](../scripts/ingest/lib/chain.ts) · [lib/resolve.ts#refreshStitchedVolatile](../scripts/ingest/lib/resolve.ts) · [stitch.ts#OVERRIDE_CHAINS](../scripts/ingest/stitch.ts)
- audit: `special_numbered_unreviewed`
- witnesses: initial-d, attack-on-titan, monogatari-series, psycho-pass, black-butler, ghost-in-the-shell-stand-alone-complex, yu-gi-oh-2000
- aliases: movies count only when numbered, movies rule, Initial D rule, order-only components never count
- see: N3, I19, N7, N31

### N7 · Numbered-specials research trigger

ANY non-typical entry (special / OVA / movie / recap) that any source numbers into a run surfaces for evaluation against community consensus: ask Sean, then record the ruling in REVIEWED_NUMBERED_SPECIALS. An unreviewed numbered special is an open audit hit, never a silent count.

*Why:* First sweep 2026-08-24: 34 found, 8 session-ruled, 26 queued for Sean.

- ruled Sean 2026-08-24 (data-pipeline §10 'Numbered-specials research trigger (Sean 2026-08-24)')
- layer **process**
- enforced: [audit-ui-truth.ts#REVIEWED_NUMBERED_SPECIALS](../scripts/ingest/audit-ui-truth.ts)
- audit: `special_numbered_unreviewed`
- aliases: numbered-specials research trigger, REVIEWED_NUMBERED_SPECIALS, numbered specials trigger
- see: N3, N4, N8, N33

### N8 · Recap rule

A recap / rebroadcast entry is excluded from the numbered episode count AND from the watch order (disposition excluded_recap) even when MAL/AniList number it; when a source numbers it, the row drops and a SOURCE_NUMBERING_SHIFTS entry translates every later row. Real bonus content instead holds an order-only watch-order slot.

*Why:* Monogatari recaps were numbered by MAL; kimi-ni-todoke ep 44 is a Netflix recap; mashle ep 7 was an absorbed recap that shifted 8-25 one off from every other source.

- ruled Sean 2026-08-23 (apply-research-batch-7.ts header (2026-08-23); data-pipeline §12.29; §12.45 (mashle))
- layer **writer**
- enforced: [lib/resolve.ts#SOURCE_NUMBERING_SHIFTS](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#COMMUNITY_COUNT_OVERRIDES](../scripts/ingest/lib/resolve.ts) · [sync-watch-order.ts#main](../scripts/ingest/sync-watch-order.ts)
- audit: `ruling_violation`, `fractional_unmodeled`
- witnesses: monogatari-series, urusei-yatsura, kimi-ni-todoke-from-me-to-you, dr-stone, cells-at-work, mashle-magic-and-muscles
- aliases: recap rule, Monogatari precedent, excluded_recap
- see: N3, N9, N11, N33

### N9 · In-between entries live at fractional positions

In-between entries (specials / OVAs / recaps / movies) live at FRACTIONAL watch-order positions (6.5-style — the Crunchyroll/community convention), never absorbed as integer episode rows. When our rows have absorbed such an entry, the run is renumbered to the convention THROUGH THE SHARED LIB (resolveSeries with the shift declared), never by a hand UPDATE.

*Why:* mashle: an integer recap row at 7 put rows 8-25 one off from AFG/fandom/Wikipedia/AniList and made every derived anchor one row early.

- ruled Sean 2026-08-25 (batch-17 CHUNK1-RECOVERY §9 'SEAN'S RULING — mashle recap'; data-pipeline §12.45)
- layer **writer**
- enforced: [lib/resolve.ts#SOURCE_NUMBERING_SHIFTS](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [sync-watch-order.ts#main](../scripts/ingest/sync-watch-order.ts)
- audit: `ruling_violation`, `fractional_unmodeled`
- witnesses: mashle-magic-and-muscles
- aliases: fractional ruling, mashle ruling, fractional in-between entries, fractional numbering convention
- see: N8, N10, N11, N12, N31

### N10 · Fractional wiki labels prove a shared numbering space

Wikipedia fractional episode numbers (35.5, 13.5, 0.5) are the community notation for entries slotted BETWEEN episodes without being counted — our order-only concept. Their presence proves the page shares our numbering space; a fractional row may describe an order-only component but is never an episode row, and every one is staged durably into ingest_fractionals.

*Why:* dr-stone: Wikipedia labels Ryuusui 35.5 (already our space) while AFL numbered it ep 36 — the fractional label is what told the two spaces apart.

- ruled Sean 2026-08-23 (data-pipeline §10 'Source numbering translation' (fractional evidence clause); lib/wikipedia.ts WikiEpisode comment)
- layer **writer**
- enforced: [lib/wikipedia.ts#parseEpisodeList](../scripts/ingest/lib/wikipedia.ts) · [wiki-episodes-backfill.ts#main](../scripts/ingest/wiki-episodes-backfill.ts)
- audit: `fractional_unmodeled`
- witnesses: dr-stone
- aliases: fractional wiki labels prove a shared space, fractional evidence
- see: N9, N11, N21

### N11 · Source numbering translation (the Ryuusui lesson)

Every per-episode source lives in its OWN numbering space. A watch-order entry a source NUMBERS but our community count holds order-only shifts every later row — titles AND types — so SOURCE_NUMBERING_SHIFTS declares drop + shift per series and filterEpisodeRows translates for EVERY episode writer: the insert's own row drops (it exists as a component, never an episode) and source n ≥ from maps to n + offset. A rule that moves numbering must prove nothing broke: outcome-side, no two adjacent rows share a non-empty title and the run is contiguous 1..max. THIRD FORM (batch 20 wave 3, 2026-08-27, shugo-chara): `resort {from, to, start}` — when a source's numbers inside a span are wrong AS A SEQUENCE (a skipped number, a doubled number, transposed pairs) the span's rows are renumbered by POSITION in a stable air-date order (applyNumberingShift, pure; resort → collapse exact same-number+type duplicates keeping the first → drop → shifts). The AFL parser keeps duplicate-number rows so a resort can see both (the doubled '96' was a swallowed episode); translateEpisodeNumber refuses a bare number inside a resort span. A renumber verdict is the per-row identity table; the apply re-keys anchors and annotations old → true in the same motion.

*Why:* AFL numbered Ryuusui as dr-stone ep 36; our eps 36-58 were +1 poisoned in title and type. Sean 2026-08-23: rules that move numbering must prove nothing broke.

- ruled Sean 2026-08-23 (data-pipeline §10 'Source numbering translation (Sean 2026-08-23, the Ryuusui lesson)')
- layer **writer**
- enforced: [lib/resolve.ts#SOURCE_NUMBERING_SHIFTS](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#translateEpisodeNumber](../scripts/ingest/lib/resolve.ts)
- audit: `ruling_violation`
- witnesses: dr-stone, mashle-magic-and-muscles, bungo-stray-dogs, k, hayate-no-gotoku, hajime-no-ippo, monogatari-series
- aliases: source numbering translation, Ryuusui lesson, Dr. Stone / Ryuusui lesson, numbering-space translation, SOURCE_NUMBERING_SHIFTS, shift verification
- see: N8, N9, N10, N12, N13, N16, N18, N19, N20

### N12 · A shift names the source spaces it applies to

A SOURCE_NUMBERING_SHIFTS ruling may name the SOURCE SPACES it applies to ('afl' | 'afg' | 'wiki'); absent means every space, present means only the named spaces translate. Every filterEpisodeRows / translateEpisodeNumber caller states its space.

*Why:* mashle: only AFL numbered the recap — AFG, fandom and Wikipedia already counted in our space, so an unscoped shift would have double-shifted them; the mashle shift names ['afl'].

- ruled Sean 2026-08-25 (data-pipeline §12.45; lib/resolve.ts SOURCE_NUMBERING_SHIFTS comment)
- layer **writer**
- enforced: [lib/resolve.ts#translateEpisodeNumber](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts)
- audit: `ruling_violation`
- witnesses: mashle-magic-and-muscles
- aliases: per-source numbering spaces, mashle lesson (spaces), source spaces
- see: N9, N11, N13

### N13 · Anchors and annotations translate like episode rows

Per-episode data from a source — chart anchors AND bonus/graft annotations — translates through SOURCE_NUMBERING_SHIFTS exactly like episode rows (translateEpisodeNumber, space stated); dropped order-only entries never anchor.

*Why:* Closed the gap where a shift-ruled series with an AFG chart received anchors at untranslated numbers (2026-08-23, Sean's bake-into-sources directive).

- ruled session 2026-08-23 (data-pipeline §10 'Anchor numbering translation (2026-08-23)')
- layer **writer**
- enforced: [lib/resolve.ts#translateEpisodeNumber](../scripts/ingest/lib/resolve.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts)
- **audit: none — automation backlog**
- witnesses: dr-stone, mashle-magic-and-muscles
- aliases: anchor numbering translation
- see: N11, N12, N14

### N14 · Research anchors convert to OUR numbering at apply

Research anchors arrive in EXTERNAL numbering (MAL / Wikipedia season counts); a mid-run numbered OVA/special shifts every later episode, so every anchor converts to OUR cumulative numbering (the context file's) at application time and the conversion is stated in the anchor note. A verdict is written in our numbering, never the source's per-season numbering.

*Why:* Haikyu: MAL ep 85 is our ep 87 (the Riku vs Kuu OVA = our eps 61-62); recorded unconverted, eps 86-87 were nulled — frontier_tail_null caught it.

- ruled Sean 2026-08-23 (data-pipeline §10 'Anchor numbering conversion (Sean 2026-08-23)'; batch PROTOCOL 'Read first')
- layer **process**
- enforced: [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [audit-ui-truth.ts#frontier_tail_null](../scripts/ingest/audit-ui-truth.ts)
- audit: `frontier_tail_null`
- witnesses: haikyu
- aliases: anchor numbering conversion, Haikyu ep-85 lesson
- see: N13, N15, A4

### N15 · Continua episode conversion from MAL-style numbering

AFG counts in MAL-style numbering, so a continua frontier episode is shifted past every non-season numbered component (insert) that starts at or before it — unless the page's own chart max already reaches our aired count (already in our space). A converted episode above aired_episodes is discarded and the pin falls back to the run end; no episode at all is 'no_data'.

*Why:* Haikyu AFG ep 85 = our 87. you-and-i-are-polar-opposites recorded a case where the conversion landed one episode short of the chart rows — cross-checking the converted episode against chart rows is a gate candidate (§12, not ruled).

- ruled session 2026-08-23 (lib/anchors.ts applyContinua ('numbering conversion' §10 clause of the AFG continua source row))
- layer **writer**
- enforced: [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts)
- **audit: none — automation backlog**
- witnesses: haikyu, you-and-i-are-polar-opposites
- aliases: AFG episode-numbering conversion, continua numbering conversion
- see: N14, N16, AFG continua source

### N16 · AFG numbering alignment gate (±12)

When an AFG page's max episode differs from our max episode by more than 12, the whole page's anchors are withheld with a count_mismatch flag (only when we already hold episode rows). The comparison is source-space max against our max BEFORE translation — for a shift-ruled series the gap is the insert length.

*Why:* A season of lag is noise; a larger gap means the page is not counting what we count. ranma proved AFG row order can be inconsistent inside an aligned page — whether syncAnchors should title-join is /add-rule backlog (DRIFT A-4), not a rule here.

- ruled session 2026-08-23 (data-pipeline §10 'Alignment gate' (AFG); lib/anchors.ts syncAnchors)
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [afg-expansion.ts#main](../scripts/ingest/afg-expansion.ts)
- **audit: none — automation backlog**
- witnesses: ranma
- aliases: AFG numbering alignment gate, AFG alignment gate, alignment gate, ±12 alignment, AFG numbering alignment
- see: N11, G13, N28, title-join rule, Stitch finalize gate

### N18 · Per-series episode rulings apply in a fixed order

Every `episodes` insert passes filterEpisodeRows, which applies the per-series rulings in a fixed order: source-numbering translation first, then community caps, then type overrides. Caps and overrides are keyed in OUR numbering, so translation must precede them.

*Why:* A cap or override applied in source numbering lands on the wrong row after an insert.

- ruled session 2026-08-23 (lib/resolve.ts filterEpisodeRows; consolidate SKILL §1 writer sweep)
- layer **writer**
- enforced: [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md)
- audit: `ruling_violation`
- aliases: episode-row ruling order, episodes writer gate, filterEpisodeRows
- see: N3, N11, EPISODE_TYPE_OVERRIDES

### N19 · Merge within the TRANSLATED range; purge the stale zone

Episode rows MERGE, never full-replace: AFL owns only its own numbering range, so the writer deletes rows ≤ the TRANSLATED page max and re-inserts, and rows beyond it (AFG-filled tails, curated specials) survive. When translation SHRINKS the range (our max < source max), rows stranded in (ourMax, sourceMax] are pre-translation leftovers wearing shifted titles and are purged; an AFG tail re-extends.

*Why:* Deleting to the source-space max would eat rows the translation does not refill (Ryuusui); stale wrong data never self-heals — dr-stone eps 57/58 wore the same title after a partial heal.

- ruled Sean 2026-08-23 (lib/resolve.ts resolveSeries (stale-zone healing comment))
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts)
- audit: `ruling_violation`
- witnesses: dr-stone
- aliases: stale-zone healing, translated-max merge boundary
- see: N11, AFL-range merge on refresh

### N20 · Shift-ruled counts never include dropped rows

For every shift-ruled series (each SOURCE_NUMBERING_SHIFTS key), aired/total counts that still include dropped rows are clamped to the max stored row, mu anchors above it are deleted and refreshStitchedVolatile is re-run — otherwise MU re-pins at phantom episodes.

*Why:* yu-yu-hakusho kept a total that counted its dropped rows; MU pinned the phantom episode. The healer lives only inside apply-research-batch-11.ts — not in lib, not on the consolidate roster (drift).

- ruled session 2026-08-23 (apply-research-batch-11.ts header)
- layer **writer**
- enforced: [history/apply-research-batch-11.ts#main](../scripts/ingest/history/apply-research-batch-11.ts)
- audit: `integrity_total_beyond_eps`, `ruling_violation`
- witnesses: yu-yu-hakusho-ghostfiles
- aliases: YYH class, community-count restructure heal
- see: N3, N11

### N21 · Shifts are declared, never inferred

A numbering shift is always DECLARED by ruling, never derived automatically: a series with a mid-run order-only component takes no fill past that position from a per-episode source until a shift is declared or alignment is proven (fractional separators on the page, or page top == our count). Title-alignment verification (stored titles vs the wiki list at offsets −1/0/+1 per quarter of the run) localizes the flip point and is read-only — its findings drive declared shifts.

*Why:* urusei-yatsura's flip point localized a segment-vs-broadcast count; the-ancient-magus-bride S2 aligned by page top == our count. WIKI_NUMBERING_SHIFTS is EMPTY — dr-stone's shifted source was AFL, handled by lib SOURCE_NUMBERING_SHIFTS (the wiki map duplicates that purpose for a source that never needed it: drift).

- ruled Sean 2026-08-23 (wiki-episodes-backfill.ts header; wiki-title-verify.ts header)
- layer **writer**
- enforced: [wiki-episodes-backfill.ts#declaresWikiShift](../scripts/ingest/wiki-episodes-backfill.ts) · [lib/rulings/numbering-shifts.ts#SOURCE_NUMBERING_SHIFTS](../scripts/ingest/lib/rulings/numbering-shifts.ts) · [wiki-title-verify.ts](../scripts/ingest/wiki-title-verify.ts) · [lib/resolve.ts#SOURCE_NUMBERING_SHIFTS](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: dr-stone, the-ancient-magus-bride, urusei-yatsura
- aliases: declared shifts only, Sean's UY report, title-alignment verification, WIKI_NUMBERING_SHIFTS
- see: N10, N11, Wikipedia episode-list locks

### N22 · Chapter-NUMBER space, not chapter-count space

AniList `chapters` is a COUNT (mid-run specials included); MU `latest_chapter` is the last chapter NUMBER — the space anchors live in. Every position instrument (anchor END/START/CONTINUE, denominator) lives in number space: a value above the same-edition-band display total is a count-space value in a number-space instrument and is CONVERTED to the chapter number (MU pins at the writer by applyMuFrontier, conversion recorded in the note; other sources: fix the value and note the conversion) — never left standing. A verdict uses the numbering that matches the manga's last chapter NUMBER and states any conversion.

*Why:* Tokyo Ghoul rendered coverage 144 over a denominator of 143 (Sean 2026-08-24). Healed day one: tokyo-ghoul 144→143, fire-force 305→304, prisma-illya 14→13; cobra ep 31 "14" was a story count (→76).

- ruled Sean 2026-08-24 (data-pipeline §11 'Count-space vs number-space: one display, one space'; §10 'Chapter-number vs chapter-count spaces')
- layer **both**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [src/data/catalog/assemble.ts#totalChapters](../src/data/catalog/assemble.ts) · [audit-ui-truth.ts#displayTotalOf](../scripts/ingest/audit-ui-truth.ts) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- audit: `anchor_beyond_display_total`
- witnesses: tokyo-ghoul, fire-force, prisma-illya, space-cobra
- aliases: Tokyo Ghoul 144/143 rule, Tokyo Ghoul rule, count-space vs number-space, chapter-number vs chapter-count spaces, chapter-number space, one display, one space
- see: N23, N24, N26, N27, A4

### N23 · Same-edition band (0.8)

MU's latest_chapter is accepted only when 0 < latest < 10000 and, when an AniList count exists, latest ≥ 0.8 × that count; below the band the two sources track different editions, so every latest_known writer writes NULL (healing prior bad writes) and flags 'which is the reading edition' — never writes the value. On display, the denominator shows MU's last chapter NUMBER instead of AniList's COUNT only when latest < total and latest ≥ 0.8 × total; a divergent edition never hijacks the display.

*Why:* MU latest is release-record-derived: reliable for currently scanlated manga, garbage for old completed ones — Dragon Ball came back "149" of 519. The 0.8 constant is copied by hand in mu-frontier.ts, assemble.ts and audit-ui-truth.ts (three copies: drift).

- ruled Sean 2026-08-24 (data-pipeline §10 'Same-edition band (MU latest)')
- layer **both**
- enforced: [lib/mu-frontier.ts#sameEditionLatest](../scripts/ingest/lib/mu-frontier.ts) · [src/data/catalog/assemble.ts#totalChapters](../src/data/catalog/assemble.ts) · [audit-ui-truth.ts#displayTotalOf](../scripts/ingest/audit-ui-truth.ts)
- audit: `anchor_beyond_display_total`
- witnesses: dragon-ball, kakegurui, attack-on-titan, space-cobra
- aliases: same-edition band, same-edition band (MU latest), 0.8 band, sameEditionLatest
- see: N22, N24, N26, N27

### N24 · Effective total: MU latest bounds the denominator

For tail math and the bar cutoff the EFFECTIVE chapter total is min(AniList total_chapters, MU latest_known_chapters) when either exists: while a manga publishes, AniList totals are null and MU's latest_known bounds the series from below; for a finished manga the min keeps the tail from claiming count-space padding. The DISPLAYED total stays AniList's (the em dash while publishing — AnimeSeries.totalChapters carries no latest_known fallback); synthesis still requires real totals.

*Why:* AniList has no current-chapter field at all — the frontier can only come from MU or research. AoT: count 141, number 139. Note: mapping.ts#ratios still computes `published` from the DISPLAY total, so the solver bound and the tail can disagree by count-space padding (drift).

- ruled Sean 2026-08-24 (data-pipeline §10 'Effective total (Sean 2026-08-24)')
- layer **display**
- enforced: [src/data/catalog/assemble.ts#effectiveTotalChapters](../src/data/catalog/assemble.ts) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts)
- **audit: none — automation backlog**
- witnesses: attack-on-titan
- aliases: effective total, effectiveTotalChapters
- see: N22, N23, N26, tail honesty
- supersedes: N25

### N25 · Manga totals from AniList, else latest (superseded) *(superseded → N24)*

Manga totals come from AniList chapters/volumes when non-null (they are null while a manga is publishing); otherwise fall back to the latest known chapter from anchors, surfaced as 'latest', never 'total'.

*Why:* The 'latest, never total' honesty survives in N24; the anchor-derived fallback was replaced by MU latest_known behind the band and floor.

- ruled session 2026-08-22 (data-pipeline §2 'Manga totals')
- layer **both**
- enforced: [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts)
- **audit: none — automation backlog**
- aliases: manga totals (§2), latest not total
- see: N23, N24

### N26 · Chapter-floor invariant

Symmetric to the episode floor: the chapter space can never be SMALLER than what confirmed anchors reach. A latest_known write rejects an MU number below the non-MU anchor max — it is a different unit space (volumes), never a chapter number; failures null-heal and flag.

*Why:* Kakegurui came back "9" (a volume count) against confirmed ch-55+ anchors.

- ruled Sean 2026-08-23 (data-pipeline §10 'Chapter-floor invariant (Sean 2026-08-23, symmetric to the episode floor)')
- layer **writer**
- enforced: [lib/mu-frontier.ts#sameEditionLatest](../scripts/ingest/lib/mu-frontier.ts) · [lib/mu-frontier.ts#bestLatestKnown](../scripts/ingest/lib/mu-frontier.ts)
- **audit: none — automation backlog**
- witnesses: kakegurui
- aliases: chapter-floor, chapter-floor invariant, chapter floor, Kakegurui 9 lesson
- see: N1, N23, N28

### N27 · Every latest_known writer uses bestLatestKnown

Every `latest_known_chapters` writer derives the value through bestLatestKnown and nothing else: release-derived latest_chapter first, then the chapter count parsed from MU's status string ('67 Chapters (Ongoing)') as fallback — both behind the same-edition band AND the chapter floor. latest_known writes for ALL manga (the number-space end) and is rewritten every run, so a failed guard null-heals a prior bad write.

*Why:* Sean's standing rule: use the best information available — the status string often carries the real count when the release record does not.

- ruled Sean 2026-08-23 (data-pipeline §10 'Chapter-floor invariant' (bestLatestKnown clause); consolidate SKILL §1 bullet 2)
- layer **writer**
- enforced: [lib/mu-frontier.ts#bestLatestKnown](../scripts/ingest/lib/mu-frontier.ts) · [lib/mu-frontier.ts#muStatusChapterCount](../scripts/ingest/lib/mu-frontier.ts) · [audit-manga-coverage.ts](../scripts/ingest/audit-manga-coverage.ts) · [mu-backfill.ts](../scripts/ingest/mu-backfill.ts) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md)
- **audit: none — automation backlog**
- witnesses: kakegurui, dragon-ball-z
- aliases: latest_known writer gate, Sean's standing rule (use the best info available), best-available latest_known, bestLatestKnown
- see: N23, N24, N26

### N28 · Chapter-space gate (all anchor writers)

An anchor chapter must fit the series' own manga space: max(total_chapters, latest_known_chapters) + 10. AFG chart: one out-of-space anchor means the page is in franchise-continuous numbering — the WHOLE page is withheld with a parse_integrity flag, never partially written. MU: a coverage pin past the space is partial structure or an edition mismatch — withheld with a count_mismatch flag (out_of_space). Continua: a frontier above the space is withheld with a count_mismatch flag.

*Why:* Boruto's AFG page carried Naruto-space ch 702-710; Slime's MU prose described the whole franchise while we held only S1. The +10 margin is restated in three writers (drift).

- ruled Sean 2026-08-23 (data-pipeline §10 'Chapter-space gates (all anchor writers)')
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `anchor_beyond_chapter_space`
- witnesses: boruto, that-time-i-got-reincarnated-as-a-slime
- aliases: D1 chapter-space, chapter-space gate, chapter-space gates, chapter-space gates (all anchor writers), Boruto ch-710 class, Slime/4KOTA class, out_of_space
- see: N16, N22, N26, A1, non-monotonic display ruling, D1, AFG continua source

### N29 · Chapter-string parsing: trailing chapter is the end

The trailing chapter of a chapter string is its coverage end ('1088-1089' → 1089, '8-12,14' → 14); unparseable input yields null, never NaN. A chapter string contains a chapter when any comma-part's range includes it; a single-number part compares as equality.

*Why:* A plain isNaN(hi) check silently broke every single-chapter mapping (fixed 2026-08-19). Instance of hard invariant 4.

- ruled session 2026-08-19 (src/lib/mapping.ts lastChapterNumber / chapterInRange; mapping.test.ts)
- layer **display**
- enforced: [src/lib/mapping.ts#lastChapterNumber](../src/lib/mapping.ts) · [src/lib/mapping.ts#chapterInRange](../src/lib/mapping.ts)
- **audit: none — automation backlog**
- witnesses: mapping.test.ts 'takes the trailing chapter of a range', mapping.test.ts 'takes the last part of a comma list', mapping.test.ts 'returns null for unparseable input rather than NaN'
- aliases: chapter-string coverage end, lastChapterNumber, chapterInRange
- see: N30, invariant 4

### N30 · Spinoff/bonus chapters are labeled, never mainline numbers

Spinoff / bonus chapters are labeled inside chapters_adapted ('omake 85.5', 'Gaiden 3', 'Kanna ch 3') and never converted into mainline chapter numbers.

*Why:* A bonus chapter given a mainline number would shift the position instrument into a space no other source shares.

- ruled Sean 2026-08-24 (batch-16/17 PROTOCOL 'Rules that bind')
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- audit: `anchor_fractional_chapter`
- aliases: spinoff/bonus labeling, bonus chapters never mainline
- see: N22, Vanitas lesson

### N31 · Watch-order entries: canonical, surfaced only by ruling

Order-only specials / OVAs / movies live as app-readable rows in watch_order_entries (position, title, air date, kind, chapter/volume/chapters_adapted, note), mirrored idempotently from ingest_fractionals by sync-watch-order (origin wiki), and — since 2026-09-05 (I45) — every other related work of a series with origin halo from sync-related-works, each writer deleting only its own origin (G57). An entry RENDERS in the episode table only when a per-series ruling sets display_label (RULED_LABELS); the +N label format is a PER-SERIES ruling, not a global convention. Surfacing is PARKED — every entry stays data-ready with display_label null.

*Why:* MHA's post-finale specials ran a brief live trial 2026-08-24; Sean parked surfacing until the specials/OVAs/movies STATUS design pass.

- ruled Sean 2026-08-24 (data-pipeline §10 'Watch-order entries: canonical + surfaced-by-ruling (Sean 2026-08-24)')
- layer **both**
- enforced: [sync-watch-order.ts#RULED_LABELS](../scripts/ingest/sync-watch-order.ts) · [src/components/EpisodeList.tsx](../src/components/EpisodeList.tsx)
- **audit: none — automation backlog**
- witnesses: my-hero-academia
- aliases: watch-order entries: canonical + surfaced-by-ruling, watch-order entries, RULED_LABELS, surfacing parked
- see: N4, N9, N32, N33

### N32 · Watch-order v2: entries render and count as units *(planned)*

Sean's intended v2 (the reference point): watch-order entries render as episode rows in the +N format at their community fractional positions and COUNT AS UNITS — the section envelope includes their chapters and volume, section counts include them, they appear on the manga strip, are selectable/steppable, and the series total reads '170+1.5'. The render path is built and dormant; the unit integration (spans/strip/lookup) is design-pass work.

*Why:* Data side already models order-only entries; the rendering decision is queued for the arcs / watch-order / IP-umbrella UI phase.

- ruled Sean 2026-08-24 (data-pipeline §10 'Watch-order entries' (v2 clause); §10 'Fractional watch-order positions (QUEUED)')
- layer **display**
- enforced: [sync-watch-order.ts#RULED_LABELS](../scripts/ingest/sync-watch-order.ts) · [src/components/EpisodeList.tsx](../src/components/EpisodeList.tsx) · [src/lib/mapping.ts#buildEpisodeList](../src/lib/mapping.ts)
- **audit: none — automation backlog**
- witnesses: my-hero-academia
- aliases: watch-order v2 unit rendering, fractional watch-order positions, the reference point (watch order)
- see: N31, section envelope

### N33 · Every non-main entry carries its reasoning in data

Every fractional / OVA / movie / special / recap ruling carries its REASONING in data — ingest_fractionals.note plus disposition (excluded_recap / order_only / modeled), component kind plus notes, REVIEWED_NUMBERED_SPECIALS comments with confidence. The UI pass decides surfacing from this record, never from memory.

*Why:* A ruling without its why is re-litigated at full price when the UI phase arrives.

- ruled Sean 2026-08-23 (data-pipeline §10 'Research-logged non-main entries (Sean 2026-08-23)')
- layer **writer**
- enforced: [sync-watch-order.ts#main](../scripts/ingest/sync-watch-order.ts) · [lib/chain.ts#writeComponents](../scripts/ingest/lib/chain.ts) · [audit-ui-truth.ts#REVIEWED_NUMBERED_SPECIALS](../scripts/ingest/audit-ui-truth.ts)
- audit: `fractional_unmodeled`
- witnesses: urusei-yatsura, dr-stone, cells-at-work
- aliases: research-logged non-main entries, non-main entries carry the why
- see: N7, N8, N31

### N34 · Episode totals derive, then floor, then cap

Single-season: aired = AniList nextAiringEpisode − 1 while airing, else AniList episodes, else AFL's max; total = AniList episodes. Stitched: aired = sum of components' aired; total = sum ONLY when every component's total is known, else null (graceful degrade). In both cases the episode floor applies, then the community cap.

*Why:* The derivation is duplicated between resolve.ts#refreshStitchedVolatile and chain.ts#aggregate (drift; DRIFT-LIST T2 edge allows unifying them).

- ruled session 2026-08-23 (lib/resolve.ts resolveSeries / refreshStitchedVolatile)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#refreshStitchedVolatile](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#aggregate](../scripts/ingest/lib/chain.ts)
- audit: `integrity_eps_beyond_total`, `integrity_total_beyond_eps`
- aliases: episode totals derivation
- see: N1, N3, N4, invariant 4

### N35 · Ruled chapter space: a proven numbering beats AniList totals

series.total_chapters / total_volumes default to AniList's values (scoped by I36), but when research proves the real numbering differs — a propagated scalar no title, TOC or chapter page instantiates (regenesis: 260 vs Coamix's complete 1-255 index), a count from no sourceable numbering (sacred-beasts: 120 vs the manga's own 1-87 / 15 vols) — the ruled space (lib/rulings/chapter-spaces.ts, reason + cites) WINS at every totals writer: resolveSeries and chain.ts#aggregate apply ruledChapterSpace, assert-overrides asserts it over standing rows, and a stored total that disagrees is ruling_violation. A repair without the map would be deleted by the next re-derive (P8). SOURCE SHIFTS (Sean 2026-09-02, wave 13 — the Dai case): the catalog follows the PRINTED chapter numbering (the reading edition); when a source numbers an unnumbered extra (en-WP's 349-slot Dai list, adopted by AniList / MU / MangaDex) or omits a numbered chapter, the ruling carries per-source shifts (`sourceShifts`) and every writer that takes chapter numbers from that source converts through `toRuledChapter` — the wikipedia volume backfill, the MU pin writer, the AFG anchor writer; the unnumbered extras and one-shots are recorded as `side_story` annotations when adapted, never numbered.

*Why:* Batch 20 wave 6 (2026-08-28): two of seven MU-pin verifications surfaced chapter spaces that were wrong at the SERIES level — fist-of-the-blue-sky-regenesis stored 260 total (ja-WP's infobox scalar, contradicted by its own prose and Coamix's index) and to-the-abandoned-sacred-beasts stored 120 (AniList, matching no numbering; flag #681). Anchors and continues computed against a wrong space misplace the honest dash and the tail badge.

- ruled Sean 2026-08-28 (scripts/ingest/research/batch20/WAVE6-RECOVERY.md; changelog §12.91)
- layer **writer**
- enforced: [lib/rulings/chapter-spaces.ts#ruledChapterSpace](../scripts/ingest/lib/rulings/chapter-spaces.ts) · [lib/rulings/chapter-spaces.ts#toRuledChapter](../scripts/ingest/lib/rulings/chapter-spaces.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [volumes-backfill.ts](../scripts/ingest/volumes-backfill.ts) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts](../scripts/ingest/lib/chain.ts) · [assert-overrides.ts#assertChapterSpaces](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts](../scripts/ingest/audit-ui-truth.ts)
- audit: `ruling_violation`
- witnesses: dragon-quest-the-adventure-of-dai, fist-of-the-blue-sky-regenesis, to-the-abandoned-sacred-beasts
- aliases: ruled chapter space, chapter space override, CHAPTER_SPACE_OVERRIDES, ruledChapterSpace, totals re-base, propagated scalar, the 260-that-is-255 class, sourceShifts, source chapter shift, chapter shift, toRuledChapter, printed numbering, the reading edition
- see: N3, N1, I36, P8, G37, N36

### N36 · A chapter total is the main story's last chapter number

The total is the number of the main story's last chapter: a final chapter the publisher prints without a number takes the next number; a prologue or a chapter 0 is not counted (the total is a chapter number, not a count of installments); extras printed in the volumes are not counted. An after-story, side story or sequel the publisher numbers on from the main story is outside the total and named in the ruling's reason (it is a work of its own, so a later mapping can count in it); a numbered chapter of the main story printed only in a volume counts.

*Why:* RM82: of 53 totals read against the publisher in two waves, 41 differed from AniList's, and ten publishers print the final chapter unnumbered (Rave Master "RAVE:295" then 最終話; Blade of the Immortal 第二百五幕 then 最終幕, after an unnumbered 序幕), so two honest researchers gave two totals until the reading was one rule. Komi Can't Communicate: コミュ500 is printed in the last volume only and counts (500); Dr. STONE's volume 27 and Masamune-kun's Revenge's volume 11 are after-stories outside the total.

- ruled Sean 2026-12-16 (docs/FINDINGS.md ▸ Eighth pass, calls 17 and 18; docs/restructure/2026-12-15-rm82/wave2/BRIEF.md)
- layer **process**
- enforced: [lib/rulings/chapter-spaces.ts#CHAPTER_SPACE_OVERRIDES](../scripts/ingest/lib/rulings/chapter-spaces.ts) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- audit: `anchor_beyond_display_total`
- witnesses: rave-master, blade-of-the-immortal-ona, kimi-ni-todoke-from-me-to-you, komi-cant-communicate, dr-stone, masamune-kun-s-revenge
- aliases: what a chapter total counts, last printed number, unnumbered final chapter, 最終話, chapter 0 not counted, after-story volume, scope ruling of a total
- see: N35, N22

## I — Identity, franchise & structure

### I1 · Our slug is the identity

series.id is OUR slug, stable once assigned: an id bound to an afl_slug never changes when the source renames. A new series slugifies its English (else romaji) title and resolves collisions with "-<year>", then "-<anilistId>"; if none is free the resolve refuses. afl_slug is provenance, never identity.

*Why:* AFL alias corruption and Drupal collision slugs (BLUE LOCK at blue-lock-0) leaked source identity into app URLs; the own-slug migration on 2026-08-22 made identity ours.

- ruled Sean 2026-08-22 (data-pipeline §8 "Canonical identity is OURS" / §10 row Identity)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/slug.ts#slugify](../scripts/ingest/lib/slug.ts)
- **audit: none — automation backlog**
- witnesses: blue-lock
- aliases: identity, our slug is identity, canonical identity is ours, own-slug identity
- see: I2, I26

### I2 · Identity registry: every external id maps INTO our id

Every external id (anilist, mal, afl, afg, mu) maps into series.id through series_external_ids. Writers register ids inline at write time, never in a separate step. An id already held by a DIFFERENT series is a hard error (ID COLLISION, refused); a changed id for the same (series, source) updates in place.

*Why:* Cross-source mixups are made structurally impossible at the registry rather than caught downstream; the constraint pair (source, external_id) + (series_id, source) is the mechanism.

- ruled Sean 2026-08-22 (data-pipeline §6 Identity / §10 row Identity registry)
- layer **writer**
- enforced: [lib/adoption.ts#adoptByIdentity](../scripts/ingest/lib/adoption.ts) · [audit-ui-truth.ts#identity_registry_gap](../scripts/ingest/audit-ui-truth.ts) · [lib/resolve.ts#registerIds](../scripts/ingest/lib/resolve.ts)
- audit: `identity_registry_gap`
- aliases: identity registry, registerIds, ID COLLISION, series_external_ids
- see: I1, I3, I4, I5, inline upkeep

### I3 · AFG↔canonical registration by evidence strength

An AFG page enters the registry by tier, strongest first: registry (already registered) → RULED map → slug equality (AFG slug equals our id, afl_slug or slugified title) → whitespace-insensitive FULL title/synonym equality → subtitle-stripped prefix (≥5 chars), which registers ONLY when the episode span independently agrees (±2 of our max or a component boundary). Anything else is reported for ruling; nothing suspicious auto-applies.

*Why:* Two weak signals must agree: a prefix match alone registered wrong seasons before the span check existed.

- ruled Sean 2026-08-23 (data-pipeline §10 row Registration tiers; audit-afg-structure.ts header)
- layer **writer**
- enforced: [audit-afg-structure.ts#resolveTier](../scripts/ingest/audit-afg-structure.ts) · [lib/resolve.ts#registerIds](../scripts/ingest/lib/resolve.ts)
- audit: `afg:registered`, `afg:unregistered`
- aliases: registration tiers, AFG match tiers, identity-first, flag-first
- see: I2, I4, I5

### I4 · A title key two series claim never auto-matches

A slug, title or prefix key that more than one canonical series claims is ambiguous: it auto-matches only when the episode span singles one series out; otherwise it is reported for ruling and the exit is an entry in the RULED map. Never guessed.

*Why:* AFG bishoujo-senshi-sailor-moon collided with Crystal by synonym; the ambiguity rule held it for Sean instead of registering the wrong series.

- ruled Sean 2026-08-24 (docs/franchise-rulings.md "Rulings 2026-08-24"; data-pipeline §10 row Registration tiers)
- layer **process**
- enforced: [audit-afg-structure.ts#needsRuling](../scripts/ingest/audit-afg-structure.ts)
- audit: `afg:needs_ruling`
- witnesses: sailor-moon, digimon-adventure
- aliases: ambiguity rule, the ambiguity rule, needs_ruling
- see: I3

### I5 · One AFG id per series; a registration is never overwritten

A series holds at most one afg external id: when several pages match one series the strongest tier is registered and the rest are reported; an existing afg registration is never overwritten by a later match. Registering a page dismisses its open match_ambiguous flags.

- ruled session 2026-08-24 (audit-afg-structure.ts --register block (data-pipeline §12.14))
- layer **writer**
- enforced: [audit-afg-structure.ts#regSkipped](../scripts/ingest/audit-afg-structure.ts)
- audit: `afg:reg_skipped`
- aliases: one afg id per series, registration never overwritten
- see: I2, I3

### I6 · MangaUpdates identity only via the MangaDex bridge

A MangaUpdates id enters the registry only through the MangaDex bridge: a MangaDex entry whose links.al equals our AniList manga id AND carries links.mu (slug base36-decoded, legacy numeric ids verbatim). No verified bridge → no MU data; the manga is flagged, never title-guessed.

*Why:* MU has no stable title identity; the bridge is the only join that carries AniList + MU ids together (verified 2026-08-22).

- ruled Sean 2026-08-22 (data-pipeline §1 roster row MangaDex / §11 freshness map row MangaUpdates)
- layer **writer**
- enforced: [lib/mangaupdates.ts#bridgeViaMangaDex](../scripts/ingest/lib/mangaupdates.ts)
- **audit: none — automation backlog**
- aliases: MU identity bridge, MangaDex bridge, MangaDex-bridge-only identity
- see: I2, D1

### I7 · AniList is the naming authority

Series titles are AniList official titles used verbatim, punctuation included; no source rename, AFL page title or AFG heading overrides them.

*Why:* "Digimon Adventure:" keeps its colon — it is what distinguishes the 2020 reboot from the 1999 series by name.

- ruled Sean 2026-08-22 (data-pipeline §1 reliability tiers / §11 freshness map row AniList (naming authority))
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts)
- audit: `afg:naming_differs`
- witnesses: digimon-adventure
- aliases: naming authority, AniList naming authority
- see: I1

### I8 · Match ladder: source_map → seed → title → synonym → flag

An AFL slug resolves to an AniList id in confidence order: source_map (manual overrides live there and win) → AniFiller seed (confidence 1.0) → exact title match over romaji/english/native with series formats (TV/TV_SHORT/ONA) outranking on ties (0.95) → synonym match (0.85). Anything below that files a match_ambiguous flag and matches NOTHING.

*Why:* "Monster" the TV series must outrank "Monster" the music video; guessing is what the flag queue exists to prevent. §3 prose once listed the manual override LAST — code puts source_map FIRST (DRIFT-LIST §B).

- ruled session 2026-08-22 (data-pipeline §3 / §10 row Match ladder; lib/match.ts header)
- layer **writer**
- enforced: [lib/match.ts#matchSlug](../scripts/ingest/lib/match.ts)
- **audit: none — automation backlog**
- aliases: match ladder, match confidence order, matching ladder
- see: I9, I10, the flag rule

### I9 · One AniList id per AFL slug

Persisting a match whose AniList id another AFL slug already owns is refused; a match_ambiguous flag names the owning slug. Two AFL pages for one series need a duplicate/merge ruling, never a second mapping.

- ruled session 2026-08-22 (lib/match.ts persist / flagDuplicate)
- layer **writer**
- enforced: [lib/match.ts#persist](../scripts/ingest/lib/match.ts) · [lib/match.ts#flagDuplicate](../scripts/ingest/lib/match.ts)
- **audit: none — automation backlog**
- aliases: one AniList id per AFL slug, match duplicate
- see: I8, I12

### I10 · AniFiller seed is a matcher fact, never shipped data

The AniraTeam/AniFiller dataset is unlicensed: only its AFL-slug → AniList/MAL id pairs are used, as a match tier and as the matcher validation set; its episode data is never consumed or shipped — our own AFL scrape is the data source.

- ruled Sean 2026-08-22 (data-pipeline §1 roster row AniraTeam/AniFiller / §3 step 1)
- layer **writer**
- enforced: [lib/match.ts#fromAniFillerSeed](../scripts/ingest/lib/match.ts)
- **audit: none — automation backlog**
- aliases: AniFiller seed, seed is a fact only
- see: I8

### I11 · Dispositions are durable rulings, not cache state

source_map.disposition ∈ {active, excluded, duplicate, merged} is a durable ruling that survives every re-run: backfill and refresh sweeps skip non-active slugs until a disposition is deliberately flipped. Re-inclusion is a disposition flip, never a re-match.

- ruled Sean 2026-08-22 (data-pipeline §6 source_map / §8 / §10 row Dispositions)
- layer **writer**
- enforced: [backfill.ts#main](../scripts/ingest/backfill.ts)
- **audit: none — automation backlog**
- aliases: titles:excluded, MANUAL_EXCLUDE, dispositions, source_map dispositions
- see: I12, I13, I14

### I12 · Duplicate AFL pages: more classified episodes wins

When two AFL pages describe one series (Drupal "-0" collision slugs, flagged duplicates), the page with more classified episodes wins and the loser takes disposition "duplicate". A per-season AFL page whose content already sits inside a stitched series is likewise disposed "duplicate" of that series.

*Why:* promised-neverland surfaced as two AFL names for one series; Food Wars "plates" are per-season pages of one stitched run.

- ruled Sean 2026-08-22 (data-pipeline §8 "Duplicate AFL pages" / §10 row Duplicate rule)
- layer **writer**
- enforced: [history/cleanup.ts#main](../scripts/ingest/history/cleanup.ts) · [history/stabilize.ts#DUPLICATE_OF](../scripts/ingest/history/stabilize.ts)
- **audit: none — automation backlog**
- witnesses: promised-neverland, food-wars
- aliases: duplicate rule, more classified episodes wins
- see: I9, I11, I16

### I13 · Standalone works enter by their instrument (films ruling)

THE FILMS RULING (Sean 2026-09-05, amendable — supersedes the 2026-08-22 exclusion): (a) a work related to a series or franchise we HOLD enters as a RELATED WORK in the watch-order ledger (I45) — any AniList format, any source including ORIGINAL — with standing, format and position, so it can be typed and placed; it becomes a component only when it counts (N4 / I19). (b) A work with NO parent in the catalog enters as its OWN one-row series (format movie, minted from AniList — a named G59 path, not the wiki finder) when its source has an instrument under T25 (manga, manhwa, manhua, webtoon, light / web novel, novel …); an unknown or miscellaneous source is HELD for Sean; an original with no parent stays out (Your Name stays out; a Naruto film comes in under (a)). (c) Recaps and compilations never join the numbered count (N8) and enter only as ledger rows. The old 2026-08-22 dispositions (the excluded movie slugs in source_map with their re-evaluate note) are re-read by the halo: the AniList relation lists every such work regardless of an AFL slug. AMENDED 2026-09-05 (the rule-logic evaluation, E9 — Sean with Cursor): (d) a SERIES mint (a (d) pick, GitS 1995, JJK 0) KEEPS the parent's ledger row — position and standing to the parent's manga live there, a relation carries neither — and the mint writer ALWAYS writes series_relations and the franchise membership (the typed series graph, never a live AniList edge); (e) a COMPONENT mint (the Prince of Tennis National Tournament block) RETIRES the ledger row — the work becomes episodes of the same series and is never also its extra (the ledger writer removes its own-origin row; the identity lives in the component); no 'link' kind either way. THE SKIP-SPLIT: 'owned by this owner' is I21 for that series (its own id and its components), never franchise-mates; a work owned by ANOTHER series is an extra here only when that series is ONE-ROW (the film-mint shape of (b)) and the format is extras-shaped — JJK 0 stays on JJK's page; any entry of another multi-entry run (its first entry or a component — Stampede for Trigun 1998, Greed Island for the 2011 series) is not: the franchise page orders runs (I43). (f) AMENDED 2026-09-06 (the step-2 picks pass, Cursor): a mint's anime entry is the HEAD work — the earliest full telling of the run — never a compilation film of it (Thunderbolt: December Sky → the ONA 21458), a prologue special (Fate/strange Fake: Whispers of Dawn → the TV), a picture drama (Code Geass: Oz), or a cameo OVA (Conan: Crystal Mother → the Magic Kaito specials 8310); the compilation / prologue joins the minted series' ledger as its extra. The picks read proposes the head from AniList's ALTERNATIVE / SEQUEL edges to an unowned TV / ONA / special-series entry.

*Why:* The 2026-08-22 format sweep mis-excluded jojo/monster/x on bad MATCHES rather than movie pages — the matcher became format-aware and the three were un-excluded; the exclusion itself stands.

- ruled Sean 2026-08-22 (data-pipeline §8 "Movies, films, and OVAs are OUT of v1"; cleanup.ts)
- layer **writer**
- enforced: [lib/related-works.ts#extraBucket](../scripts/ingest/lib/related-works.ts) · [sync-related-works.ts](../scripts/ingest/sync-related-works.ts) · [history/cleanup.ts#markExcluded](../scripts/ingest/history/cleanup.ts) · [lib/match.ts#SERIES_FORMATS](../scripts/ingest/lib/match.ts)
- **audit: none — automation backlog**
- aliases: movies/OVAs excluded, movies are OUT of v1, movie/OVA exclusion
- retired wording (P38): “re-evaluate with the watch-order concept” · “Standalone collections stay excluded (I13)”
- see: I11, I19, movies count only when numbered, recap rule, I45, T25, G59

### I14 · Alias-corruption victims are excluded, not repaired

A staged AFL show whose served page title disagrees (titlesAgree) with the AFL shows-index title for its slug is an alias-corruption victim: the WRITER refuses to stage it (G8 — the stageAfl title / alias mismatch files parse_integrity and holds; the flag is the listing), the disposition of the slug is a ruling when Sean excludes it (I11, lib/rulings/title-exclusions.ts, asserted by assert-overrides#assertDispositions), and canonical rows are NEVER purged (P40) — a series that exists by another path (canon-tier, AFG, a ruled grid) keeps existing under its id; refix.ts re-stages the page when AFL fixes the alias. Amended 2026-09-05 after INCIDENT-2026-09-05: the old purge clause is what deleted six series.

*Why:* chrono-crusade served another show under its slug (2026-08-22); publishing the wrong series under a stable id is worse than a gap.

- ruled session 2026-08-22 (data-pipeline §9 AFL alias corruption; audit-titles.ts)
- layer **writer**
- enforced: [lib/resolve.ts#stageAfl](../scripts/ingest/lib/resolve.ts) · [assert-overrides.ts#assertDispositions](../scripts/ingest/assert-overrides.ts) · [refix.ts](../scripts/ingest/refix.ts) · [history/audit-titles-RETIRED-2026-09-05.ts](../scripts/ingest/history/audit-titles-RETIRED-2026-09-05.ts) · [lib/resolve.ts#titlesAgree](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: chrono-crusade
- aliases: alias-corruption exclusion, stolen slug
- retired wording (P38): “its staging and canonical rows are purged”
- see: I11, alias defense, P40, G8

### I15 · One continuous story = ONE series

One continuous story is ONE canonical series even when AniList models it as several season entries. series_components records every AniList entry the series is built from, in season order with episode ranges in the series' continuous numbering; the aggregate is ours, the provenance explicit. An I15 ruling may be DECLARED OPEN-ENDED (lib/rulings/discovery.ts#OPEN_ENDED — every new part joins as a component whatever its title: JoJo, Monogatari, Gintama); the discovery proposals (I42) read that declaration, never OVERRIDE_CHAINS presence.

*Why:* Gintama, Fairy Tail, Sailor Moon 90s and JoJo are single stories that AniList and AFL split by run; the app must not.

- ruled Sean 2026-08-22 (data-pipeline §8 / docs/franchise-rulings.md intro)
- layer **writer**
- enforced: [lib/rulings/discovery.ts#OPEN_ENDED](../scripts/ingest/lib/rulings/discovery.ts) · [stitch.ts#OVERRIDE_CHAINS](../scripts/ingest/stitch.ts) · [lib/chain.ts#writeComponents](../scripts/ingest/lib/chain.ts)
- **audit: none — automation backlog**
- witnesses: jojos-bizarre-adventure-tv, monogatari-series, sword-art-online
- aliases: franchise baseline, one story = one series, one continuous story = ONE series
- see: I16, I17, I18, I23

### I16 · Narrative shifts, remakes and spin-offs are separate series

A major narrative shift (Naruto → Shippuden, Dragon Ball → Z → GT), a remake or recut (DB Kai retells Z; HxH 2011) and a spin-off or side story are SEPARATE canonical series linked through series_relations — even when a source numbers the story continuously or markets it as one run. A franchise umbrella above series (I43) groups them for IA and discovery and is never a merge.

*Why:* Tokyo Ghoul :re, Bleach TYBW and Cardcaptor Sakura Clear Card stay separate (Sean 2026-08-24) although AFG runs each story as one continuous page — we do not mirror a source's presentation.

- ruled Sean 2026-08-22 (data-pipeline §8 "Major narrative shifts = separate series"; franchise-rulings.md 2026-08-24)
- layer **writer**
- enforced: [lib/chain.ts#ownedAnilistIds](../scripts/ingest/lib/chain.ts) · [afg-extend.ts#RULED_SPLITS](../scripts/ingest/afg-extend.ts) · [relations.ts#RULED](../scripts/ingest/relations.ts)
- audit: `integrity_double_claimed`
- witnesses: naruto, naruto-shippuden, dragon-ball-z-kai, tokyo-ghoul, tokyo-ghoul-re, bleach, bleach-thousand-year-blood-war, cardcaptor-sakura, cardcaptor-sakura-clear-card
- aliases: Naruto→Shippuden pattern, Naruto/DragonBall baseline, major narrative shifts = separate series, remakes are separate
- retired wording (P38): “A franchise umbrella above series is IA-phase work, not a merge”
- see: I15, I17, I21

### I17 · Relation kinds and direction

series_relations links canonical series newer/derived → base. Ruled kinds: sequel, side_story (same events, other POV), spin_off (own story, shared universe), remake (superseding re-adaptation), alternative (mutually divergent tellings). Auto rows keep AniList's vocabulary verbatim lowercase (sequel/prequel/side_story/spin_off/alternative/parent) between components of DIFFERENT series; a RULED pair replaces the auto rows for that pair.

*Why:* "remake" is not an AniList concept — Sword Oratoria, Railgun, HxH 2011 and FMA 2003 vs Brotherhood each needed a kind AniList cannot express.

- ruled Sean 2026-08-22 (docs/franchise-rulings.md intro "Relationship direction"; relations.ts)
- layer **writer**
- enforced: [relations.ts#RULED](../scripts/ingest/relations.ts) · [relations.ts#AUTO_KINDS](../scripts/ingest/relations.ts)
- **audit: none — automation backlog**
- witnesses: hunter-x-hunter, fullmetal-alchemist
- aliases: relation kinds, relationship direction, series_relations vocabulary
- see: I16

### I18 · AFL page boundaries are a hypothesis, not ground truth

The "one AFL page = one series" prior is strong but never final: every franchise with multiple AFL pages gets a community-consensus evaluation (MAL/AniList/Wikipedia structure, fan convention, cast/continuity breaks) against the Naruto/DragonBall baseline before its structure is finalized; unclear cases go to Sean; rulings are recorded in docs/franchise-rulings.md.

*Why:* The prior agreed with consensus in 17 of 18 franchises evaluated, but SAO was a true merge (two AFL pages, one story) and JoJo was contested — the evaluation step earns its keep.

- ruled Sean 2026-08-22 (data-pipeline §8 "AFL's page boundaries are the starting hypothesis"; franchise-rulings.md Meta-finding)
- layer **process**
- enforced: [docs/franchise-rulings.md](../docs/franchise-rulings.md)
- **audit: none — automation backlog**
- witnesses: sword-art-online, jojos-bizarre-adventure-tv
- aliases: one AFL page = one series prior, franchise evaluation, AFL page boundaries are the starting hypothesis
- see: I15, I16, I20

### I19 · In-flow movies/OVAs join their series as kind components

A movie/OVA/special that is strong canon in a series' order joins that series as a component carrying an explicit kind (season/movie/ova/special) so the UI can tag or section it. A chain walk follows a SEQUEL edge into a bridge format (MOVIE/OVA/SPECIAL) only when the TV path dead-ends before the target numbering is covered; ruled extras are declared on the override chain. Since 2026-09-05 only extras that COUNT keep a component (N4): every other related work — recaps, originals, films that do not count — lives in the related-works ledger (I45, watch_order_entries) with its standing and position, never as structure; the films ruling is I13. Whether an in-flow entry COUNTS is a numbering rule, not this one.

*Why:* Initial D Third Stage carries mainline plot mid-sequence; HxH 1999 Greed Island OVAs and Kizumonogatari belong inside their series (Sean 2026-08-22).

- ruled Sean 2026-08-22 (docs/franchise-rulings.md "Ruled by Sean 2026-08-22" item 4; data-pipeline §10 row In-flow extras stay in)
- layer **writer**
- enforced: [lib/chain.ts#BRIDGE_FORMATS](../scripts/ingest/lib/chain.ts) · [lib/chain.ts#KIND_BY_FORMAT](../scripts/ingest/lib/chain.ts) · [stitch.ts#OVERRIDE_CHAINS](../scripts/ingest/stitch.ts)
- audit: `special_numbered_unreviewed`
- witnesses: initial-d, hunter-x-hunter, monogatari-series, attack-on-titan
- aliases: in-flow extras stay in, in-flow movies/OVAs, bridge formats, component kind
- see: I13, movies count only when numbered, EXTRAS_ADOPTED, numbered-specials research trigger

### I20 · AFG structuring is evidence, never mirrored

AFG's series/season structuring is consulted as evidence for stitch and franchise decisions even where AFL exists; when unsure, confirm with Sean before choosing. Its data is captured to evaluate, its presentation is never mirrored: a ruled split stays split whatever AFG's continuous page suggests.

- ruled Sean 2026-08-23 (data-pipeline §1 roster row AFG; franchise-rulings.md "AFG as story-flow reference" (2026-08-24))
- layer **process**
- enforced: [afg-extend.ts#RULED_SPLITS](../scripts/ingest/afg-extend.ts) · [audit-afg-structure.ts#resolveTier](../scripts/ingest/audit-afg-structure.ts)
- audit: `afg:grouping_conflicts`, `afg:hierarchy_notes`
- witnesses: tokyo-ghoul, bleach
- aliases: AFG as story-flow reference, AFG structuring is evidence, ruled splits stay split
- see: I16, I18, I30

### I21 · Ownership guard: a walk never enters another series' entry

A chain walk (stitch, expansion, extension, canon-tier, reconciliation) never crosses into an AniList entry another canonical series already claims (series.anilist_id or series_components.anilist_id). Ruled splits are safe by construction, whatever a source's continuous numbering suggests; a caller may exclude only its own series to re-walk itself.

*Why:* AFG numbers Tokyo Ghoul 1–48 and Bleach through TYBW as one story; before the guard an extension walk would have re-merged what Sean ruled separate.

- ruled Sean 2026-08-24 (data-pipeline §10 row Ownership guard; §12.14; lib/chain.ts header)
- layer **writer**
- enforced: [lib/chain.ts#ownedAnilistIds](../scripts/ingest/lib/chain.ts) · [lib/chain.ts#walkChain](../scripts/ingest/lib/chain.ts)
- audit: `integrity_double_claimed`
- witnesses: bleach, bleach-thousand-year-blood-war, tokyo-ghoul, tokyo-ghoul-re, naruto, naruto-shippuden
- aliases: ownership guard, Sean's :re ruling, ownedAnilistIds
- see: I16, I22, I29, I30

### I22 · Early-stop: the walk halts once the target is covered

The forward walk stops the moment the chain's aired sum covers the target numbering, so a sequel that is a separate series by ruling is never swallowed. More than one candidate SEQUEL or PREQUEL edge is an ambiguity and the walk refuses rather than picks; a chain has at most 15 hops.

*Why:* Fairy Tail → 100 Years Quest is a ruled sequel; without the stop the walk would append it the moment AniList linked it.

- ruled session 2026-08-23 (data-pipeline §10 row Early-stop; lib/chain.ts walkForward)
- layer **writer**
- enforced: [lib/chain.ts#walkForward](../scripts/ingest/lib/chain.ts) · [lib/chain.ts#MAX_CHAIN](../scripts/ingest/lib/chain.ts)
- **audit: none — automation backlog**
- witnesses: fairy-tail
- aliases: early-stop, chain early-stop, walk refuses ambiguity, MAX_CHAIN
- see: I21, I25

### I23 · Prequel-hijack fallback

AniList PREQUEL edges can be chronological side stories rather than series heads. Whenever the walk back moves the head off the matched entry, the chain walked back is weighed against the forward-only walk from the matched entry itself. The matched entry's own walk wins, unless it is ambiguous, when it fits the target within 2 episodes (FIT_TOLERANCE), or when the works the walk back added come to 2 episodes or fewer (a side story inside the tolerance, the one test that holds at an unnumbered target), or when it fits the numbering closer; otherwise the walked-back chain stands. What it costs: a genuine first part is dropped whenever the matched entry's own walk also fits.

*Why:* AniList marks the MONSTERS ONA as One Piece's prequel; the same class once forced a hand-written berserk-2016 override chain, which the fallback replaced. Amended 2026-12-20 (RM81 wave 1, fix round 1, the blind read of the walkChain fix): once the walk forward kept the matched entry's sequels, a walked-back chain that took in a 1-2 episode side story landed within 2 of the target and kept the side story at its head, at any target above the entry's own episodes and always at Infinity (lib/seed.ts); the old gate never tried the matched entry there. lib/chain-walk.test.ts holds each case.

- ruled session 2026-08-24 (data-pipeline §10 row Prequel-hijack fallback; §12.14)
- layer **writer**
- enforced: [lib/chain.ts#walkChain](../scripts/ingest/lib/chain.ts)
- **audit: none — automation backlog**
- witnesses: one-piece, berserk-2016
- aliases: prequel-hijack fallback, prequel side-story fallback, Berserk Memorial class, MONSTERS ONA
- retired wording (P38): “lands more than 2 episodes from the target (or is ambiguous)”
- see: I21, I22

### I24 · Stitch candidacy: AFL classifies MORE than aired

An open count_mismatch flag where AFL classified MORE episodes than the matched AniList entry aired, by more than 2, is the lumped-page signature (AFL cannot know unaired episodes): the series is a stitch candidate — stitch or flag. AFL having FEWER episodes is site lag and never a stitch trigger.

*Why:* Tokyo Ghoul √A sat exactly 12 over its matched entry — the single AFL page held two seasons.

- ruled session 2026-08-23 (data-pipeline §10 row Scope-audit gate; stitch.ts candidates)
- layer **writer**
- enforced: [stitch.ts#candidates](../scripts/ingest/stitch.ts)
- **audit: none — automation backlog**
- witnesses: tokyo-ghoul
- aliases: stitch candidacy, scope-audit gate, lumped page, lumped-page signature
- see: I25, I26, count mismatch

### I25 · Finalize gate: the chain must cover AFL's numbering ±2

An un-ruled chain auto-finalizes only when its aired sum matches AFL's continuous numbering within ±2 episodes (or the lag rule, I26, absorbs the excess); a ruled extension needs only to COVER AFL's numbering (chain ≥ AFL max − 2). Anything else — gap, overshoot, ambiguity — files count_mismatch for Sean and writes nothing. The same gate confirms AFG-driven extension, expansion and structure reconciliation.

*Why:* Four call sites carry this predicate by hand today (stitch, afg-extend, afg-expansion, reconcile-structure) — DRIFT-LIST §C names it for a lib predicate.

- ruled session 2026-08-23 (data-pipeline §10 row Stitch finalize gate; stitch.ts header)
- layer **writer**
- enforced: [stitch.ts#gateFails](../scripts/ingest/stitch.ts) · [afg-extend.ts](../scripts/ingest/afg-extend.ts) · [afg-expansion.ts](../scripts/ingest/afg-expansion.ts) · [reconcile-structure.ts](../scripts/ingest/reconcile-structure.ts)
- **audit: none — automation backlog**
- aliases: stitch finalize gate, finalize gate, ±2 gate, ±2/lag finalize gate
- see: I24, I26, I27, I29, I30, I33

### I26 · Lag rule: excess that fits the newest component is AFL lag

A chain may exceed AFL's count when the WHOLE excess fits inside the newest (airing) component: AFL trailing the latest cour is normal lag, not a mis-scope, and the chain finalizes.

- ruled session 2026-08-23 (data-pipeline §10 row Lag rule; stitch.ts lagOk)
- layer **writer**
- enforced: [stitch.ts#lagOk](../scripts/ingest/stitch.ts)
- **audit: none — automation backlog**
- witnesses: higurashi
- aliases: lag rule, airing-lag allowance
- see: I25

### I27 · Ruled extensions run beyond the AFL page

An override chain may be RULED to run beyond its AFL page (ruledExtent on OVERRIDE_CHAINS carries the ruling's reasoning). Ruled chains are standing candidates: every stitch run re-asserts the ruled structure when the stored structure drifts, flag or no flag. Their finalize gate is coverage only (I25); order-only extras hold null spans; episode rows merge within AFL's translated range (I32). AMENDED 2026-09-06 (C1, the first airing sitting): an owner with NO AFL page (a seeded or AFG-era series) is extended the same way, keyed by its SERIES ID — the chain is the ruling, nothing of AFL's merges, the rows come from the wiki writer (G59 A) or AFG; the walked path keeps its guards.

*Why:* AFL pages lag newer seasons by months to years (Kingdom S5/S6, Beastars Final, Black Butler Public School); waiting for AFL meant showing a finished story as unfinished.

- ruled session 2026-08-23 (data-pipeline §10 row Ruled extensions (2026-08-23 s2); stitch.ts header)
- layer **writer**
- enforced: [stitch.ts](../scripts/ingest/stitch.ts) · [stitch.ts#OVERRIDE_CHAINS](../scripts/ingest/stitch.ts) · [stitch.ts#structureMatches](../scripts/ingest/stitch.ts)
- **audit: none — automation backlog**
- witnesses: black-butler, golden-kamuy, ancient-magus-bride, rent-girlfriend, cardcaptor-sakura, my-hero-academia
- aliases: ruled extensions, ruledExtent, AFL-lag class, Kingdom/Beastars/Black Butler class
- see: I15, I25, I28, I32

### I28 · An extension never re-keys or renames a series

A ruled extension, an AFG-driven extension or a structure reconciliation is structure only: the canonical id, title and afl_slug the series already carries are preserved through the rebuild. Only an un-ruled first stitch may assign a new id.

*Why:* App identity (URLs, user state) must survive a re-stitch; the stable-id rule (I1) would be hollow if an extension could re-key.

- ruled session 2026-08-23 (stitch.ts (ruled && old); afg-extend.ts header; reconcile-structure.ts)
- layer **writer**
- enforced: [stitch.ts#ruledExtent](../scripts/ingest/stitch.ts) · [afg-extend.ts](../scripts/ingest/afg-extend.ts) · [reconcile-structure.ts](../scripts/ingest/reconcile-structure.ts)
- **audit: none — automation backlog**
- aliases: extension is structure only, id/title stable, id/title/afl_slug never change
- see: I1, I27, I29, I33

### I29 · AFG extension merges, never replaces

For a REGISTERED AFG page whose max episode outruns our component STRUCTURE (component ends / totals / aired — not the episodes table) by more than 2, the AniList chain must independently confirm AFG's numbering (ownership-guarded walk + the I25 gate) before anything applies. On confirm the components rebuild and AFG fills ONLY the missing episode numbers — existing AFL rows stay the type authority. A chain that would shrink us is skipped; a page spanning a ruled split is skipped by name (RULED_SPLITS); unconfirmed pages flag count_mismatch.

*Why:* dan-da-dan held 3 of 24 episodes while AFL lagged; Frieren and Cuckoos were mis-componentized before candidacy compared against structure instead of rows.

- ruled Sean 2026-08-24 (data-pipeline §10 row AFG extension (merge, never replace); §12.14)
- layer **writer**
- enforced: [afg-extend.ts#RULED_SPLITS](../scripts/ingest/afg-extend.ts)
- audit: `afg:grouping_conflicts`
- witnesses: dan-da-dan, dr-stone, blue-exorcist, frieren
- aliases: AFG extension (merge, never replace), afg-extend, merge-never-replace, extend candidacy by structure
- see: I21, I25, I28, I32, AFL is the type authority

### I30 · Expansion identity: exact-match-or-flag

An AFG-only show becomes a canonical series only on whitespace-insensitive FULL title/synonym equality against AniList (series formats TV/TV_SHORT/ONA preferred; accented queries retry ASCII-folded; never a prefix match). An AFG page that matches an EXISTING series is flagged, never duplicated. Id clashes fall back to id-year, then id-anilistId. Zero-episode registration-tier pages remain candidates for unserved slugs.

*Why:* SHY sat invisible behind the ≥6-episode filter; a prefix match would have created second copies of series we already held.

- ruled Sean 2026-08-23 (data-pipeline §10 row Expansion guards; §12.13; afg-expansion.ts header)
- layer **writer**
- enforced: [afg-expansion.ts#main](../scripts/ingest/afg-expansion.ts)
- audit: `afg:unregistered`
- witnesses: frieren, solo-leveling, shy
- aliases: expansion guards, exact-match-or-flag, dedup guard
- see: I1, I31, sparse guard, AFG alignment gate

### I31 · Expansion is stitch-aware

AFG numbers a story continuously while AniList holds one entry per season, so on expansion the matched entry's SEQUEL chain is walked (ownership-guarded, early-stop) BEFORE the alignment gate; the sparse guard applies against the whole finished chain. Multi-season AFG-only shows create with proper season components.

*Why:* Solo Leveling and Oshi no Ko tripped the ±12 alignment gate as single entries until the walk ran first (Sean's go, 2026-08-24).

- ruled Sean 2026-08-24 (data-pipeline §10 row Expansion guards (STITCH-AWARE since 2026-08-24))
- layer **writer**
- enforced: [afg-expansion.ts#main](../scripts/ingest/afg-expansion.ts) · [lib/chain.ts#walkChain](../scripts/ingest/lib/chain.ts)
- **audit: none — automation backlog**
- witnesses: solo-leveling, oshi-no-ko
- aliases: stitch-aware expansion, expansion is stitch-aware
- see: I21, I22, I25, I30

### I32 · AFL-range merge: refresh rewrites only AFL's own range

An episode refresh or re-stitch deletes and rewrites ONLY within AFL's own numbering range (≤ the TRANSLATED AFL max); rows beyond it — AFG-filled tails, Wikipedia fills, curated rows on a ruled extension — survive every AFL page change. Rows stranded between the translated max and the source max are pre-translation leftovers and are purged.

*Why:* A full replace on refresh would erase every extension the moment AFL's page changed; deleting to the untranslated max ate rows past an order-only insert (Ryuusui).

- ruled session 2026-08-23 (data-pipeline §10 row AFL-range merge on refresh; lib/resolve.ts stitched guard)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [stitch.ts#aflTop](../scripts/ingest/stitch.ts)
- **audit: none — automation backlog**
- witnesses: dr-stone
- aliases: AFL-range merge, AFL-range merge rule, AFL-range merge on refresh
- see: I27, I29, I34, Ryuusui lesson

### I33 · Episodes outrunning the structure trigger reconciliation

Whenever a series' episode numbering outruns its component structure by ANY amount, the AniList chain is walked to the episodes' end (ownership-guarded, bridge formats included): if the chain confirms (I25) the structure rebuilds with id/title/afl_slug preserved; if not, the series flags as accepted-extras; ruled extras are skipped by name. Idempotent; runs after AFL refreshes land trailing episodes.

*Why:* AoT's Final Chapters aired after the stitch and a +2 overshoot sat inside every gate's tolerance — tolerance windows hide real structure changes.

- ruled Sean 2026-08-24 (data-pipeline §11 script list reconcile-structure.ts; §10 row Episode-floor invariant)
- layer **writer**
- enforced: [reconcile-structure.ts#main](../scripts/ingest/reconcile-structure.ts)
- audit: `integrity_eps_beyond_total`
- witnesses: attack-on-titan
- aliases: structure reconciliation, reconcile-structure, AoT Final Chapters finding
- see: I21, I25, I28, episode-floor invariant

### I34 · Stitched-series guard: refresh never touches structure

A series with more than one component is owned by the stitcher. A plain resolve refreshes only AFL's episode rows (within I32's range) and leaves the aggregate alone; the AniList refresh recomputes only volatile fields (aired, totals, status, scores) from the components. No refresh path may collapse a stitched series back to one season or rewrite its components.

*Why:* A refresh that re-resolved single-season would silently undo every stitch on the next cron tick.

- ruled session 2026-08-23 (data-pipeline §10 row Stitched-series guard; §11 refresh-anilist)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#refreshStitchedVolatile](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- aliases: stitched-series guard, stitcher ownership, refreshStitchedVolatile
- see: I15, I32

### I35 · No degenerate component spans

A component with nothing aired holds a NULL episode span — never episode_start > episode_end. episode_end is set only when the component's total is known or it is airing.

*Why:* Tokyo Revengers' announced Santen Sensou-hen season was written 51–50 (2026-08-23).

- ruled session 2026-08-23 (data-pipeline §10 row No degenerate component spans; §12.25)
- layer **writer**
- enforced: [lib/chain.ts#writeComponents](../scripts/ingest/lib/chain.ts)
- audit: `integrity_degenerate_span`
- witnesses: tokyo-revengers
- aliases: no degenerate component spans, Santen Sensou-hen lesson, degenerate span
- see: I15, N4

### I36 · Source-scope: an entry shows ONLY its own range of the manga

A series entry adapts a RANGE of its source and shows only that range (Naruto = vol 1–27 / ch 1–244, never the franchise): curated series_scopes rows set the entry's start and end and are applied by every totals writer. Sequel-linked series sharing one manga_anilist_id without scope rows are auto-flagged. In research and gates the same predicate reads: a sequel never carries its predecessor's chapter numbers, and a scoped entry never carries a franchise-level value.

*Why:* Before scopes each Naruto entry showed the whole franchise (the Naruto bug); MU's franchise-level prose later landed Shippuden's numbers on Naruto until the sibling-scope ceiling (D1) read the same scope rows.

- ruled Sean 2026-08-22 (data-pipeline §3 source-scope rule (DESIGN_SYSTEM §6); built §12.10 (2026-08-23); §10 row Source-scope enforcement)
- layer **both**
- enforced: [lib/resolve.ts#applyScope](../scripts/ingest/lib/resolve.ts) · [scopes-apply.ts#main](../scripts/ingest/scopes-apply.ts) · [.claude/agents/verdict-verifier.md](../.claude/agents/verdict-verifier.md)
- audit: `mu_refused_sibling_scope`
- witnesses: naruto, naruto-shippuden, berserk, dragon-ball-z
- aliases: source-scope enforcement, source-scope rule, the Naruto bug, scope leakage, series_scopes
- see: I16, I37, D1, sibling-scope ceiling

### I37 · Continuation handoff: adjoining sibling scope = flow

When a same-manga sibling entry's scope starts strictly after this entry's scope start and at or before its scope end + 1, the sibling continues the story: the residue between this entry's frontier and its scope end is franchise flow, NOT a manga-only tail, and the display suppresses the tail. Inter-segment reading gaps surface in the universe view, not on the entry.

*Why:* Shippuden adapted Naruto's ch 239–244; showing Naruto with a "manga ahead" tail told users to read chapters the next series animates.

- ruled Sean 2026-08-24 (data-pipeline §10 row Continuation handoff; §11 coverage-segment model part 2)
- layer **display**
- enforced: [src/data/catalog/supabaseSource.ts#continuationStart](../src/data/catalog/supabaseSource.ts) · [src/data/catalog/assemble.ts#buildMapping](../src/data/catalog/assemble.ts)
- **audit: none — automation backlog**
- witnesses: naruto, naruto-shippuden, berserk, berserk-2016
- aliases: continuation handoff, claimed continuation → handoff, continues in X
- see: I36, A4, N24

### I38 · The source manga is the ADAPTATION edge of type/format MANGA

A series' manga is the AniList relation edge of type ADAPTATION whose node is type MANGA and format MANGA, the most popular on ties; edge cases are settled by a manual override, never by widening the filter. A manga-sourced series with no such edge is a data hole, flagged — never left silently unlinked.

- ruled session 2026-08-22 (data-pipeline §2 "Anime→manga linkage"; audit-manga-coverage data_hole_no_manga_link)
- layer **writer**
- enforced: [lib/resolve.ts#pickManga](../scripts/ingest/lib/resolve.ts)
- audit: `data_hole_no_manga_link`
- aliases: manga link selection, anime→manga linkage, pickManga
- see: T21, LN class, manga_status vocabulary

### I39 · Ruled structure: numbered extras and span overrides

A numbered non-season entry the community counts inside the run (an OVA, special or movie with its own AniList id, N7) and a chain member whose AniList episode count is not our numbering space are RULED structure (lib/rulings/structure.ts: extras placed after a chain member or first for an episode-0 row, with their row count; span overrides on a member's start or end) and laid out by the ONE planner (lib/chain.ts#planComponents) that every chain writer and the healer (heal-structure.ts) call — never a hand-inserted series_components row, which the next chain rebuild wipes. Identity evidence for an extra is the row's stored air date equalling the AniList entry's start date (the exact join, R20) plus the verdict where one exists. A ruled extra is its own N7 review. The outcome check: every ruled extra stands with its kind and row count and every override is honoured (ruling_violation); a row no component covers is episode_without_component until ruled.

*Why:* Batch 19 E4 (2026-08-26): 32 episode rows in 20 series sat outside every component — numbered OVAs / specials / movies with no structure row (kenshin 95-100, SAO 50, angel-beats 14-16, bebop 27, clannad 24, after-story 25, kamisama 30, the episode-0 specials) and stale spans (outlaw-star's 24-of-26, fate/UBW's prologue counted as 1, durarara and heavens-lost-property one row low from a numbered special on). Formats derive from component kinds (T29), so every one of these rows was also format_missing. Fifteen rulings landed; five forks stayed listed for Sean (black-cat 24's date, dxd's row 0 vs its order-only ruling, 5D's 155, fist-of-the-blue-sky 23-26, conan's airing lag).

- ruled Sean 2026-08-26 (scripts/ingest/research/batch19/PLAN.md E4; changelog §12.68 (Sean signed the 15 the same day: "components now follow the rows; the rows were not renumbered"; forks: DxD row 0 dropped under N11, the rest not placed))
- layer **writer**
- enforced: [lib/rulings/structure.ts#RULED_STRUCTURE](../scripts/ingest/lib/rulings/structure.ts) · [lib/chain.ts#planComponents](../scripts/ingest/lib/chain.ts) · [lib/chain.ts#writeComponents](../scripts/ingest/lib/chain.ts) · [heal-structure.ts#main](../scripts/ingest/heal-structure.ts) · [audit-ui-truth.ts#RULED_EXTRA_KEYS](../scripts/ingest/audit-ui-truth.ts) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [scripts/restructure/system-census.ts#component writers](../scripts/restructure/system-census.ts)
- audit: `ruling_violation`, `episode_without_component`, `special_numbered_unreviewed`
- witnesses: durarara, heavens-lost-property, fate-stay-night-unlimited-blade-works, outlaw-star, angel-beats, assassination-classroom
- aliases: ruled structure, RULED_STRUCTURE, numbered extras, span override, heal-structure, planComponents, E4, batch-19 E4, structure rows
- see: N7, T29, I33, I24, P8, P2

### I40 · Source relation: adaptation or parallel telling

series.source_relation names HOW the anime stands to its linked source work — 'adaptation' (the anime adapts the work; the default) or 'parallel' (two official realizations of ONE unpublished outline; neither adapts the other) — and is NULL when the series has no source (T25 original). It is DERIVED (deriveSourceRelation: identity × the SOURCE_RELATION_OVERRIDES ruling map) by the resolver, chain.ts#aggregate and heal-source-kinds, never hand-written. A parallel series' manga link is part of the ruling (mangaAnilistId) because AniList carries no ADAPTATION edge for it: pickMangaNode honours the ruled id from the STAGED relations whatever the edge type (an id absent from staging is null, never invented) and every picker (resolve, chain, the healer, the census) calls the same function. The relation — never the series id — is what the writers, the census and the display read: standing on a parallel series is T30, positions are A46, and anchor_gap_research / frontier_tail_null / the pending classes skip it (ok_parallel).

*Why:* dragon-ball-super (batch 20 wave 5, 2026-08-28): the Toei series and Toyotarou's manga were produced 同時進行 from Toriyama's text outline (ja-WP; Kanzenshuu); AniList's edge is ALTERNATIVE and correct, so the catalog carried source_type manga with NO manga linked, no chapter space, and 99 canon rows typed against a work it did not name; a content-test reading would have turned the Tournament of Power into 22 filler rows. One series, one relation, two directions — not two catalog series (FMA 2003 / Brotherhood are two animes: series_relations 'alternative', a different object, which is why the value is 'parallel'), not an outline source kind (the outline has no units — the instrument stays the manga), not a per-series audit suppression list. THE BOUNDARY (the wave-5 deep probe, 2026-08-28): parallel requires the common source to be UNCITABLE — when an anime and an ALTERNATIVE-edged manga both adapt a citable work (the LN/VN media-mix: monogatari, SAO, apothecary, steins-gate — 19 probed, all this shape), the relation stays 'adaptation' OF THAT WORK; the ALTERNATIVE manga is a sibling adaptation, never the instrument. SECOND CANDIDATE RESOLVED (wave 7, 2026-08-28): fist-of-the-blue-sky-regenesis S2 — anime-first with Hara's own spine (his interview: the anime came first, he worked its ending, マンガとアニメは別物です) — is the OUTLAW STAR class (T21/original), NOT parallel: only the opening arc and climax touch the ReGenesis manga, the middles are disjoint, and no source maps an episode to a chapter. Parallel requires a COMPARISON INSTRUMENT; author credit does not mint correspondence. Outlaw Star stays T25 original: a sibling telling with no comparison instrument (A40).

- ruled Sean 2026-08-28 (scripts/ingest/research/batch20/WAVE5-RECOVERY.md; the DBS strategy session 2026-08-28 (Sean + Cursor + Claude: the timelines model A/B/C/D/E); changelog §12.87)
- layer **both**
- enforced: [lib/rulings/source-relations.ts#deriveSourceRelation](../scripts/ingest/lib/rulings/source-relations.ts) · [lib/rulings/source-relations.ts#pickMangaNode](../scripts/ingest/lib/rulings/source-relations.ts) · [lib/resolve.ts#pickManga](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts](../scripts/ingest/lib/chain.ts) · [heal-source-kinds.ts#main](../scripts/ingest/heal-source-kinds.ts) · [audit-ui-truth.ts#source_relation_missing](../scripts/ingest/audit-ui-truth.ts) · [supabase/migrations/20260829100000_source_relation_correspondence.sql](../supabase/migrations/20260829100000_source_relation_correspondence.sql)
- audit: `source_relation_missing`, `ruling_violation`
- witnesses: dragon-ball-super, outlaw-star
- aliases: source relation, source_relation, parallel telling, parallel tellings, parallel series, SOURCE_RELATION_OVERRIDES, MANGA_LINK_OVERRIDES, pickMangaNode, ruled manga link, the DBS relation, dual adaptation, ALTERNATIVE edge, two realizations of one outline, source_relation_missing
- see: T25, T21, T30, A46, I16, A40, P9

### I41 · The source chain: the named manga sequence of one story

A franchise's READING CHAIN is the ordered sequence of named MANGA works (instruments the catalog can count chapters in) that tell one continuous story — Rosario + Vampire Season I → Season II; Trigun → Trigun Maximum; Naruto's two entries already share one manga and need no chain. It is a ruling map (lib/rulings/source-chains.ts: works with label + AniList manga id + note, the reason cited). Material an episode adapts from ANOTHER work on the chain is canon to the series told out of order — `chain_source` (T26), position-less (A12 / A44). The chain is STRUCTURAL: novels, games and parallel tellings (I40) are never on it however the author blessed them — their canon is the `adopted` ruling and their record is `side_source`. Convention, and since 2026-09-05 (§12.119) THE WRITE GATE: a chain_source / side_source annotation's chapters field starts with the work's label exactly as the map writes it ('<label>: …') — upsertAnnotation refuses one without it — so the census can check the pair: chain_source_unmapped (a chain_source naming a work off the map), side_source_on_chain (a side_source naming a work on it), source_work_unlabelled (a stored row the gate would now refuse; read 0 when the gate landed). Whether a chain work should be its OWN entry (Capu2 with Season II as its instrument) is a separate identity question; the chain works either way.

*Why:* Batch 20 wave 16 (2026-09-04): rosario-vampire 14 adapts Season II ch 1 + 3 inside an original episode and came out FILLER under T26's single 'other work' label — Sean: the sequel manga is the same cohesive canon, an original-Naruto episode adapting Shippuden chapters would never be filler; the vocabulary could not tell a sequel manga from a novel. Cursor: name the pair chain_source / side_source, no extra rearranged kind (chain material is out of order by definition), the classes are MISMATCHES against the map (a side_source on a canon row is not itself a mismatch here — since the T26 adoption sitting of 2026-09-05 that standing is the T26 gate's question, and it is filler unless adopted{basis}), and drop 'authorized continuation' from the definition — authorization is how novels sneak onto the chain.

- ruled Sean 2026-09-04 (scripts/ingest/research/batch20/WAVE16-RECOVERY.md §THE DECISIONS item 2; changelog §12.107)
- layer **writer**
- enforced: [lib/rulings/source-chains.ts#SOURCE_CHAINS](../scripts/ingest/lib/rulings/source-chains.ts) · [lib/rulings/source-chains.ts#isChainWork](../scripts/ingest/lib/rulings/source-chains.ts) · [lib/annotations.ts#ANNOTATION_KINDS](../scripts/ingest/lib/annotations.ts) · [lib/annotations.ts#annotationProblem](../scripts/ingest/lib/annotations.ts) · [audit-ui-truth.ts#chain_source_unmapped](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#side_source_on_chain](../scripts/ingest/audit-ui-truth.ts)
- audit: `chain_source_unmapped`, `side_source_on_chain`, `source_work_unlabelled`
- witnesses: rosario-vampire, trigun, naruto-shippuden, gto-great-teacher-onizuka, cobra-the-animation
- aliases: source chain, chain map, SOURCE_CHAINS, named manga sequence, chain work, the reading chain map, I41, the label gate, I41 write gate, work label
- see: T26, T28, A12, A44, I40, I16

### I42 · Discovery: unowned story relations are listed candidates

Every unowned AniList ANIME entry that a story relation (SEQUEL / PREQUEL / SIDE_STORY / SPIN_OFF / ALTERNATIVE / PARENT / SAME_UNIVERSE / SUMMARY / OTHER) reaches from an entry the catalog owns (series.anilist_id or a component — the I21 set) is a LISTED CANDIDATE, derived from staging (the owned entries' relation edges, SEQUEL chains walked transitively through the candidate media discovery-stage.ts has staged) and the discovery ruling map — never from a source's page: the catalog used to stop where AFL's page stopped. Buckets by relation × format: halo_sequel_unclaimed (SEQUEL × TV / TV_SHORT / ONA, or an unknown format — the component-or-series question), halo_series_unclaimed (the other story relations × TV-shaped — a separate-series candidate), the related works — recaps, specials, OVAs, films, crossovers — are the I45 ledger's buckets (since 2026-09-05; only MUSIC is noise). Every candidate carries a PROPOSAL, and a proposal NEVER WRITES: (1) a ruling for the id itself (lib/rulings/discovery.ts — series / excluded / deferred; a component promotion is an OVERRIDE_CHAINS ruled extension, I27, and an announced season lands as a null-span component; an extra is RULED_STRUCTURE, I39, or a watch-order ruling, N7) is not a proposal; (2) an owner whose I15 ruling is DECLARED OPEN-ENDED (OPEN_ENDED — every new part joins as a component whatever its title: JoJo, Monogatari, Gintama) proposes `component`; (3) otherwise the signals — a season ORDINAL after an owner title → `component`; a DIFFERENT manga (I38's pick on the candidate's own staged edges) → `series`; a new subtitle or an unrelated title on the same or an unknown manga → `ambiguous`. Same manga is NO signal (naruto / naruto-shippuden, bleach / thousand-year-blood-war, ranking-of-kings / treasure-chest, dragon-ball-z / kai are ruled I16 splits on one manga each), and presence in OVERRIDE_CHAINS means NOTHING (that map is the declared CURRENT chain and holds tokyo-ghoul, cardcaptor-sakura and bleach-thousand-year-blood-war — ruled splits whose next sequel is a fork). Sean rules at a sitting (/discover: derive FROM DISK → the generated recap in chat, stored state first then the proposal with its signals → rule → dry-run → apply); discovery_new_since_sitting (a TV-shaped candidate first staged or structurally changed after the last logged sitting, or never staged) is the trigger to sit; discovery_ruled_unbuilt lists a `series` ruling whose entry is still unowned (the seed writer has not run) and discovery_ruling_stale a ruling the catalog contradicts (P24 — a listing, never an auto-delete). The MINT is an event step from /discover after the dry-run recap: no standard heal creates a series or a component, and discovery never creates an anchor (A1 / A44) or a row (G59). AMENDED 2026-09-05 (the rule-logic evaluation): (i) an entry owned by ANOTHER series is a candidate here only as an EXTRA and only when that series is one-row and the format is extras-shaped (I13's skip-split; `ownedElsewhere` on the candidate — never a series, component or mint proposal); an entry this owner owns never is. (ii) A non-TV work that CONTINUES the instrument past the run's last chapter AND joins the numbered run (a counted extra, N4 — episodic, canon, contiguous with the run; a film that continues the manga is still a film, an extra) is a COUNTED EXTRA (N4) ruled at /discover, whatever relation reached it — the relation type is a routing hint, never the predicate (I47) — and its KEY is what the sources print: a COMPONENT of the run when the sources number it into the run's count (Hunter x Hunter's OVAs, 63-92), else its OWN SERIES with the numbering the sources print (the Lost Canvas shape; the Prince of Tennis National Tournament block, 1-26 or three sets) — never a continuation the catalog invents (179-204). Amended 2026-09-06 (Sean with Cursor). The queue class lands with that sitting, its list shown first (computed 2026-09-06: exactly the three Tennis rows).

*Why:* Measured 2026-09-05 (scripts/ingest/research/discovery/PROPOSAL.md §0, zero fetches): 1058 unowned entries sat one hop from the catalog — 178 TV-shaped story relations, 55 announced or airing — and the catalog held 3 of the 56 manga-sourced shows airing that week: existence itself was borrowed from AFL. Shield Hero S2 finished in 2022 and was invisible; Re:Zero S3, DanMachi III, Apothecary Diaries S3, Black Clover S2, Dandadan S3, Frieren S3 and Oshi no Ko's final season likewise. Sean's value proposition (2026-09-05): no cohesive single source of truth for anime ↔ manga correspondence exists; mangaMapper seeds first, AFL / AFG attach later, every source id becomes OUR id (I2). Cursor's row-3 fix (2026-09-05): the first draft keyed 'any sequel → component' off OVERRIDE_CHAINS presence — refuted by that map's own members and by the precedence pair JoJo Steel Ball Run (190327: every JoJo component carries a new subtitle, so only the declared property proposes it right) vs Fairy Tail 100 Years Quest (139095: no declaration, a new subtitle, a different manga 103255 vs 30598 → `series`, correctly). The first live census run then caught the bare-number ordinal reading '100 Years Quest' as a season count — fixed before this record (a bare number is an ordinal only as the whole, short remainder). The three-valued proposal exists because one shape rules both ways: Shippuden / TYBW went `series`, arc-titled Demon Slayer seasons are components — so the honest proposal names the shape and Sean rules it.

- ruled Sean 2026-09-05 (scripts/ingest/research/discovery/PROPOSAL.md v2.2 (§0 measured state, §1.5 the precedence, §4 promotion, §6 build order step 1, §9 process integration); Sean's go 2026-09-05 ('ok yes lets proceed'); commit 73cb597 (the sitting's opening save point))
- layer **process**
- enforced: [lib/discovery.ts#haloCandidates](../scripts/ingest/lib/discovery.ts) · [lib/discovery.ts#titleContinuity](../scripts/ingest/lib/discovery.ts) · [lib/discovery.ts#discoveryClasses](../scripts/ingest/lib/discovery.ts) · [lib/rulings/discovery.ts#DISCOVERY_RULINGS](../scripts/ingest/lib/rulings/discovery.ts) · [lib/rulings/discovery.ts#OPEN_ENDED](../scripts/ingest/lib/rulings/discovery.ts) · [lib/rulings/discovery.ts#SITTINGS](../scripts/ingest/lib/rulings/discovery.ts) · [discovery-stage.ts](../scripts/ingest/discovery-stage.ts) · [audit-discovery.ts#halo_sequel_unclaimed](../scripts/ingest/audit-discovery.ts) · [research/discovery/recap.ts](../scripts/ingest/research/discovery/recap.ts) · [lib/seed.ts#seedSeries](../scripts/ingest/lib/seed.ts) · [seed.ts](../scripts/ingest/seed.ts)
- audit: `halo_sequel_unclaimed`, `halo_series_unclaimed`, `discovery_new_since_sitting`, `discovery_ruled_unbuilt`, `discovery_ruling_stale`
- witnesses: the-rising-of-the-shield-hero, re-zero-starting-life-in-another-world, the-apothecary-diaries, jojos-bizarre-adventure, fairy-tail
- aliases: discovery, the halo, halo, the candidate rule, candidate rule, halo_sequel_unclaimed, halo_series_unclaimed, halo_extra_standing, discovery_new_since_sitting, discovery_ruled_unbuilt, discovery_ruling_stale, DISCOVERY_RULINGS, OPEN_ENDED, open-ended I15, declared open-ended, parts are components, title continuity, the proposal never writes, we are the seed, seed first, discovery-stage, audit-discovery, the sitting recap, /discover, the discover sitting
- see: I15, I16, I13, I18, I19, I21, I2, I27, I38, I39, G59, G52, G58, G51, P6, P30, P5, P24

### I43 · The franchise umbrella: ruled membership, never a merge

A FRANCHISE is the top of the hierarchy — the IP that groups canonical series for IA (a browse page lists by IP; a series page says 'part of Naruto') and for discovery (a candidate is proposed into the IP its owner belongs to, I42) — and it is NEVER a merge: I15 / I16 boundaries stand, and a franchise carries no chapter number, no standing, no totals and no lock (P25 locks series, never franchises). Shape: `franchises` (id = OUR slug, I1; title; title_native; note; base_series_id = the entry point) + `series.franchise_id` (nullable — NULL is a franchise of one: the series is its own IP). Membership is a RULING: lib/rulings/franchises.ts holds one entry per member with reason + cite, and `franchise: null` rules a series its OWN IP despite an AniList edge (fire-force beside soul-eater, witch-watch beside sket-dance — a shared-universe cameo is not the IP by name); assert-overrides#assertFranchises mirrors the map (rows upserted, memberships asserted, a stored value the map does not state nulled, a stored franchise row the map does not state removed — converges in one run, and refuses a map with integrity problems whole). NEVER auto-membership from AniList: PARENT / SAME_UNIVERSE / OTHER / CHARACTER edges are bootstrap evidence only — the 20 CHARACTER-only pairs (dragon-ball-z ~ one-piece, gintama ~ sket-dance, assassination-classroom ~ bobobo) must never merge. One series → one franchise (a crossover is ruled to a host or to NULL; no join table until a real case needs two). Sub-groupings are DERIVED, never stored: a continuity is a connected component of `sequel` + `side_story` relations inside the franchise, kept as a DAG (GT and Super are both sequels of Z — a fork renders as branches, never one strip); `remake` / `alternative` are cross-links between continuities; seasons and in-flow extras are components (I19 / I39); standalone extras stay I13. Census: series_without_franchise (a series with any series_relations row and no membership ruling) and ruling_violation (stored ≠ map). The app reads `franchise_id` (assemble.ts SERIES_COLS → AnimeSeries.franchiseId); the grouping UI itself is the UI pass; the discovery recap already groups by it.

*Why:* Sean 2026-09-05: the umbrella is for discovery AND for IA — 'if I ever want my UI to be able to display a list by franchise rather than series entries it could be incredibly helpful to have those groupings classified in the data'. The bootstrap (connected components of series_relations ∪ AniList story / PARENT / SAME_UNIVERSE edges between owned entries) proposed 38 groups over 96 series and was right where the graph is dense (Yu-Gi-Oh's nine came out as one group) and wrong exactly where Cursor predicted: Digimon (2 of 5 owned; 02 / Tamers / Frontier are AFL slugs held by flags), Fate (a spin-off of a spin-off), and every shared-cast crossover — so the graph is the PROPOSAL and membership is the ruling, the permanence pattern (a map Sean signs, a column the healer mirrors, a class that catches drift). Two OTHER-edge pairs were ruled apart at the bootstrap (fire-force, witch-watch) and Burn the Witch is the one membership resting on universe rather than story — Sean rules it at the sitting. I16 had parked the umbrella as 'IA-phase work' on 2026-08-22 so nobody used it to merge Tokyo Ghoul and :re; this record is that phase, with the merge still forbidden (I21).

- ruled Sean 2026-09-05 (scripts/ingest/research/discovery/PROPOSAL.md v2.2 §2 (the franchise layer) and §9 go-list row 7; Sean's go 2026-09-05; the bootstrap probe in the design session)
- layer **both**
- enforced: [lib/rulings/franchises.ts#FRANCHISES](../scripts/ingest/lib/rulings/franchises.ts) · [lib/rulings/franchises.ts#FRANCHISE_OF](../scripts/ingest/lib/rulings/franchises.ts) · [lib/rulings/franchises.ts#franchiseMapProblems](../scripts/ingest/lib/rulings/franchises.ts) · [assert-overrides.ts#assertFranchises](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#series_without_franchise](../scripts/ingest/audit-ui-truth.ts) · [supabase/migrations/20260905120000_franchises.sql](../supabase/migrations/20260905120000_franchises.sql) · [src/data/catalog/assemble.ts#SERIES_COLS](../src/data/catalog/assemble.ts) · [research/discovery/recap.ts](../scripts/ingest/research/discovery/recap.ts) · [research/discovery/franchise-recap.ts](../scripts/ingest/research/discovery/franchise-recap.ts)
- audit: `series_without_franchise`, `ruling_violation`
- witnesses: yu-gi-oh, dragon-ball, fate-stay-night, digimon-digital-monsters, bleach, fire-force, tokyo-ghoul
- aliases: franchise, franchises, the franchise umbrella, franchise umbrella, the umbrella, IP, franchise layer, franchise membership, FRANCHISES, FRANCHISE_OF, OWN_IP, series_without_franchise, franchise_id, assertFranchises, list by franchise, continuity, the franchise bootstrap, franchise sitting, the signing table, own IP, franchise of one
- see: I15, I16, I17, I21, I42, I19, I39, I13, I1, P25, P24, P30, P38

### I44 · Adoption: a page attaches to an existing series by identity

A source page for a series the catalog already holds ATTACHES to that series — it never mints a second one. resolveSeries looks the page's AniList id up in the identity registry (I2) BEFORE any slug is minted: a series that already owns the id and carries no afl_slug (seeded — I42 / G52 — or AFG-only) is ADOPTED behind the gate; the page's slug becomes its afl_slug, the afl id is registered, AFL's rows upsert with minted_by 'afl' re-stamping the wiki rows in place (G57: the source that carries a number owns it), and AFL's types take over under T4 precedence — everything AFL does not carry survives. THE GATE needs TWO signals (I3's rule for AFG registration): the identity match AND span agreement — AFL's classified max within ±2 of the series' episode max, or within ±2 of a component boundary (AFL charting S1 of a series held as S1 + S2 is lag, I26); a series with no rows adopts on identity alone. Anything else is HELD — the flag `adoption_held` (its own kind), the census class adoption_held — for a ruling, and a series' rows are never overwritten on a title match alone. A second AFL page for a series another page already registered is I12's duplicate question (match_ambiguous), never a second series. AFG already adopts through audit-afg-structure --register (I3); this is the AFL side of the same rule.

*Why:* Discovery step 3 (2026-09-05): before this, resolveSeries found a series by afl_slug ONLY and otherwise slugified a new one, so an AFL page arriving for a seeded or AFG-only series threw ID COLLISION in registerIds and would have broken the hourly cron for that slug — every seeded show AFL later charted. Both Cursor's notes and the first design draft assumed the attach path existed (PROPOSAL.md v2 §1.1 found it did not). The span gate is Cursor's closing note: an id match is not proof the page is the same show — the ladder's title tiers have matched namesakes before (G55). The ingest_flags kind check was widened in the same migration: it still listed the five original kinds, so airdate_withheld and source_kind_unknown could never insert either.

- ruled Sean 2026-09-05 (scripts/ingest/research/discovery/PROPOSAL.md v2.2 §1.1 (the blocker) and §9 go-list; Sean's go 2026-09-05; Cursor's closing note on adoption)
- layer **writer**
- enforced: [lib/adoption.ts#adoptionVerdict](../scripts/ingest/lib/adoption.ts) · [lib/adoption.ts#adoptByIdentity](../scripts/ingest/lib/adoption.ts) · [lib/resolve.ts#adoptByIdentity](../scripts/ingest/lib/resolve.ts) · [audit-ui-truth.ts#adoption_held](../scripts/ingest/audit-ui-truth.ts) · [supabase/migrations/20260905130000_flag_kinds_visibility.sql](../supabase/migrations/20260905130000_flag_kinds_visibility.sql)
- audit: `adoption_held`, `identity_registry_gap`
- witnesses: the-rising-of-the-shield-hero, trigun, konosuba-gods-blessing-on-this-wonderful-world
- aliases: adoption, the adoption gate, adoption gate, identity-first, identity first, adoptByIdentity, adoption_held, a page adopts a series, AFL attaches later, seed first, AFL attaches later, the ID COLLISION lesson
- see: I2, I3, I12, I26, G55, G57, T4, I42, G52, P39

### I45 · The related-works ledger: every extra listed, three layers

Every related work of a series we hold — recap, compilation, special, OVA, film — is a ROW in watch_order_entries (origin 'halo'; lib/related-works.ts, sync-related-works.ts) with its identity (anilist_id), the relation that reached it, its kind (T29's format axis: movie / ova / special / recap), a STANDING in the episode vocabulary (canon | mixed | filler — never a third 'essential / optional / skippable' axis; the skip guide is standing + format), a derived position (after the last episode that aired before it; a ruling by AniList id in lib/rulings/watch-order-labels.ts overrides) and a note naming its bucket. THREE LAYERS, never collapsed: (1) the LEDGER lists everything (music videos and promotional entries — trailers, PVs, teasers, commercials — are ignored: listed by the census as extra_promo, never a row; character-only crossovers are listed, not fetched); (2) the NUMBERED COUNT admits only counted extras, which keep a component (N4) — a recap never becomes an integer row (N8); (3) the SERIES PAGE shows only labeled rows (N31, display_label; the app reads nothing else) — a work our sources already number into the run surfaces with a note, everything else is the sitting's decision. The BUCKET decides the standing where a rule can: SUMMARY / COMPILATION or a recap title → filler, kind recap; source ORIGINAL → filler (T25: no instrument); a character-only crossover → filler; a work adapting the owner's own instrument (the registered manga or a chain work, I41; a novel owner's instrument is the NOVEL node its own anime adapts — T25, ownerInstrumentIds) → standing PENDING — an ADAPTATION edge to one of those ids counts whatever the `source` tag says (I47, 2026-09-05) — the sitting and research decide with its chapters; another work under the extra's OWN source (adaptedNodes: a novelization is never a source) → pending and a series candidate too (a one-shot tie-in is not); a source naming no instrument node (AniList's franchise tag with no chapters behind it, a novel film without its edge, a visual-novel or game source) → held for Sean. Every writer deletes only its own origin (G57): sync-watch-order owns 'wiki', the sitting's rulings 'ruling', this ledger 'halo'; a stale ledger row is a listing (related_work_stale), a stored standing or kind that disagrees with the derivation is related_work_violation. THE RULING LAYER (Sean ruled (b)/(c), 2026-09-05): a researched standing, chapters or position lives in lib/rulings/related-works.ts keyed by the owner and the AniList id — relatedWorkStanding: a ruling beats the rule; the row keeps origin halo, the facts are ruled; every entry lands from a verdict (R1). A wiki or ruling row that names the same work ADOPTS the AniList identity instead of a second row (I46). A work NO owner reached by an in-run relation (SEQUEL / PREQUEL / SIDE_STORY / SPIN_OFF / PARENT / OTHER — AniList's label for an entry's own specials — / SUMMARY / COMPILATION) is an ALTERNATIVE ADAPTATION (I16) — the 1995 Ghost in the Shell beside SAC, the Heaven's Feel films beside every Fate entry: never in a run, attributed ONCE to the franchise base (I43), standing not a question, a series candidate when it adapts an instrument (step 2), held when the source has none (Sean ruled 2026-09-05). AMENDED 2026-09-06 (wave 6, the BSD Walking Alone verifier): a ruling keyed (series, anilist id) applies to EVERY ledger row carrying that id whatever its origin — a wiki / ruled row takes the ruled FACTS (standing, chapters, note, repairs) and keeps its own position (its fractional ruling; a ruled position there is refused and listed); a ruling matching no row is dead weight, listed as related_work_ruling_orphan (P24) until retired or its row restored. AMENDED 2026-09-07 (the Pasta seat, §12.149 — Sean with Cursor): POSITION IS WATCH ORDER, air_date IS RELEASE — two keys, never a third: air_date is the release fact and is never rewritten; position (an extra) / number (an episode) is the viewing order, 'where do I go next'. In one gap the .5 seat is the FIRST work in watch order, then .51, .52 — never the earlier release, never a .49; the writer's air-date seat is a PROPOSAL (the row's note says so) and a sourced watch slot beats it through a position ruling on the pair in lib/rulings/related-works.ts (planRuledMoves re-seats the collider in the same apply — Made in Abyss 13.5 / .51 / .52, Kinnikuman's licensor settings, Tanya's Pasta 12.5 before the film 12.51). The in-story timeline (chronology) is information on the row, never a sort; where it splits from watch order it splits one way (a work set earlier, made to be seen later — Kizumonogatari, Fate/Zero, No Regrets) and position carries the viewing order; a story_position beside position is the shape IF a franchise page ever needs a chronological sort — deferred to the franchise UI pass. A sitting reads the owner's EXISTING ledger notes before accepting a derived seat: the film's own note already held Pasta's order.

*Why:* Sean 2026-09-05: a viewer coming back after years needs to know where the recaps and compilations sit, and a viewer inside a series needs to know whether a related OVA, special or film is canon or skippable — so every related work must be in the data, classifiable, and positionable, surfaced or not. Cursor's must-fix in the same sitting: sync-watch-order deleted every row it had not derived, so ledger rows would have vanished on the next heal — the incident-shaped hole, closed by origin. Components stay the numbered spine (Naruto's eleven films do not belong there); the ledger is the watch-order table, which already carried position, kind, date and the adaptation fields.

- ruled Sean 2026-09-05 (the extras sitting of the discovery build (Sean + Cursor, 2026-09-05: 'watch-order is the ledger; components stay the numbered spine; no third axis; layer 1 lists everything except music videos'); changelog §12.128)
- layer **both**
- enforced: [sync-related-works.ts](../scripts/ingest/sync-related-works.ts) · [audit-discovery.ts#related_work_ruling_orphan](../scripts/ingest/audit-discovery.ts) · [supabase/migrations/20260905170000_related_works.sql](../supabase/migrations/20260905170000_related_works.sql) · [lib/related-works.ts#extraBucket](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#planRuledMoves](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#extraStanding](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#relatedWorkStanding](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#adoptedRulingFacts](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#adoptedRulingPatch](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#adaptedNodes](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#ownerInstrumentIds](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#PROMO](../scripts/ingest/lib/related-works.ts) · [lib/rulings/related-works.ts#RELATED_WORK_RULINGS](../scripts/ingest/lib/rulings/related-works.ts) · [lib/related-works.ts#deriveWatchPosition](../scripts/ingest/lib/related-works.ts) · [sync-related-works.ts](../scripts/ingest/sync-related-works.ts) · [sync-watch-order.ts](../scripts/ingest/sync-watch-order.ts) · [lib/discovery.ts#bucketOf](../scripts/ingest/lib/discovery.ts) · [lib/rulings/watch-order-labels.ts#RULED_POSITION_BY_ANILIST](../scripts/ingest/lib/rulings/watch-order-labels.ts) · [audit-discovery.ts#extra_same_instrument](../scripts/ingest/audit-discovery.ts) · [src/data/catalog/supabaseSource.ts](../src/data/catalog/supabaseSource.ts) · [research/discovery/recap.ts](../scripts/ingest/research/discovery/recap.ts) · [lib/related-works.ts#relatedWorkOwners](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#ledgerWorthy](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#freePosition](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#extraKind](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#isoDate](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#ledgerBaseProblems](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#clusterDisorder](../scripts/ingest/lib/related-works.ts) · [lib/census-kinds.ts#CENSUS_CLASS_KINDS](../scripts/ingest/lib/census-kinds.ts)
- audit: `extra_same_instrument`, `extra_other_instrument`, `extra_recap`, `extra_original`, `extra_crossover`, `extra_unknown`, `extra_unstaged`, `extra_promo`, `extra_alternative`, `related_work_stale`, `related_work_violation`, `related_work_unruled`, `related_work_base_missing`, `related_work_cluster_disorder`
- witnesses: naruto, demon-slayer-kimetsu-no-yaiba, monogatari-series, my-hero-academia, saga-of-tanya-the-evil, made-in-abyss
- aliases: related works, the related-works ledger, related-works ledger, the ledger of extras, recaps and specials, extras ledger, sync-related-works, extra_same_instrument, extra_recap, extra_original, extra_crossover, extra_other_instrument, extra_unknown, related_work_stale, related_work_violation, the three layers, catch-up, skip guide, derived watch position, deriveWatchPosition, extraBucket, position is watch order, the first watch seat, watch order vs release, chronology is a note
- retired wording (P38): “an instrument source with no manga edge” · “only music videos are ignored”
- see: N31, N4, N7, N8, I13, I19, I42, I46, T29, T25, I38, I41, G57, P24

### I46 · One row per work: a wiki or ruled row adopts the identity

A related work is ONE row per series in watch_order_entries. When a row of another origin (a wiki fractional row, a ruling row) names a work the halo also reaches, that row ADOPTS the AniList identity (anilist_id, and a relation where it had none) — the halo never inserts a second row, and a halo duplicate already stored is removed by the halo writer (its own origin, G57). The match is the title (matchRelatedTitle: equal cores after a trailing parenthetical, or containment of a name-length core) and it fails closed: a row that fits two staged works, or whose date is more than a year from the work's, is never adopted — it is listed (related_work_duplicate) until a ruling names the identity. The adopting row keeps its position, its label and its note; identity is the only field written. THE REGISTRY (amended 2026-09-05, Sean's identity concern): every external id of a related work maps INTO our identity — (series_id, anilist_id) — once, in related_work_external_ids (lib/related-work-ids.ts; the same rule as the series registry, I44): the halo writer registers the AniList and MAL ids of every row it writes, an adoption registers the wiki row's key (series@position) so the identity survives the row being re-created by its own writer, a collision is refused and listed (related_work_identity_conflict), never overwritten; titles are attributes, never keys; the ruling and the label map are rulings, the registry is the join. THE SHARED-ID CLAUSE (amended 2026-09-07 — the Annecy clause; Sean with Cursor: register to neither, never pick a winner, never a row repair): an external id a source assigns to two or more DISTINCT works is not an identity of any of them — it registers to NEITHER. AniList gives MAL 59832 to both one-minute Annecy Festival 60th Anniversary shorts (One Piece 143293, Dragon Ball 147996) because MAL lists the pair as one entry: a granularity difference between sources, not a mix-up in our data. The derivation is one pure read of the staged pairs (lib/related-work-ids.ts#sharedExternalIds / sharedMalIds — P2): the writer withholds a shared id at every registration and un-registers one an earlier run attached to the first work it met; both AniList identities stay; the census lists a shared id the registry still holds (related_work_identity_conflict, once, by the id) and never a gap for one withheld. The same granularity shape stands on owned component pairs (JoJo's Steel Ball Run stages 190327 / 210482 on MAL 61469, Knights of the Zodiac 102427 / 114448 on MAL 36040) where a component's mal_id is an ATTRIBUTE and only a head registers (I44) — the clause lives where the id is a KEY.

*Why:* Sean ruled (a), 2026-09-05: the first ledger sync stored My Hero Academia: World Heroes' Mission twice — the wiki fractional row at 113.1 with his note and the halo row at 113.11 — because the wiki rows carry no AniList id and the halo writer keys on it. Identity-first is the catalog's premise (I44): a source id becomes OUR id once, and every later source attaches to that row. Four pairs on the first run (MHA, To LOVE-Ru Darkness OVA, Cardcaptor Sakura: The Movie, Golden Kamuy Sapporo Beer). The Annecy pair (2026-09-07, the I48 census — §12.151): the registry held MAL 59832 for One Piece's short and refused Dragon Ball's, the collision the registry exists to catch — but the two AniList works are real and distinct, and the fork was a clause or a per-row MAL repair; Sean ruled the clause (a gate, never a repair).

- ruled Sean 2026-09-05 (the extras sitting rulings (Sean, 2026-09-05, decision (a) with Cursor: land the wiki-halo adoption rule now))
- layer **both**
- enforced: [lib/related-works.ts#matchRelatedTitle](../scripts/ingest/lib/related-works.ts) · [sync-related-works.ts](../scripts/ingest/sync-related-works.ts) · [audit-discovery.ts#related_work_duplicate](../scripts/ingest/audit-discovery.ts) · [supabase/migrations/20260905200000_related_work_ids.sql](../supabase/migrations/20260905200000_related_work_ids.sql) · [lib/related-work-ids.ts#registerRelatedWorkIds](../scripts/ingest/lib/related-work-ids.ts) · [lib/related-work-ids.ts#identityProblems](../scripts/ingest/lib/related-work-ids.ts) · [sync-watch-order.ts](../scripts/ingest/sync-watch-order.ts) · [lib/related-works.ts#pickAdoption](../scripts/ingest/lib/related-works.ts) · [lib/related-work-ids.ts#wikiKey](../scripts/ingest/lib/related-work-ids.ts) · [lib/related-work-ids.ts#lookupRelatedWork](../scripts/ingest/lib/related-work-ids.ts) · [lib/related-work-ids.ts#sharedExternalIds](../scripts/ingest/lib/related-work-ids.ts) · [lib/related-work-ids.ts#sharedMalIds](../scripts/ingest/lib/related-work-ids.ts)
- audit: `related_work_duplicate`, `related_work_identity_gap`, `related_work_identity_conflict`, `related_work_identity_orphan`
- witnesses: my-hero-academia, to-love-ru-darkness, cardcaptor-sakura, golden-kamuy, one-piece, dragon-ball-super
- aliases: one row per work, related-work adoption, wiki row adoption, the ledger adopts the identity, matchRelatedTitle, related_work_duplicate, halo duplicate, registers to neither, the Annecy clause, shared MAL id, sharedExternalIds
- see: I45, I44, G57, N31, P24

### I47 · A tag routes; only research or a ruling asserts the fact

AniList's relation type (SEQUEL / SIDE_STORY / OTHER / ADAPTATION…) and its `source` tag decide WHERE a candidate goes — which bucket, which proposal, which research queue — and never WHAT is true of it. A fact about the catalog (a standing, the chapters, ownership, whether a block continues the run) is asserted only by research under the protocol or by a ruling. Two consequences today: (1) an ADAPTATION edge to one of the owner's OWN instrument ids (the registered manga, a chain work — I41, a novel owner's NOVEL nodes — T25) counts whatever the `source` tag says, so a null-tagged work with that edge is bucketed same_instrument (research decides its standing) rather than held; the tag still gates edges to OTHER nodes (a novelization never becomes a source). (2) A rule that keys a structural test on an edge type (a component clause on 'reached by SEQUEL') is wrong by construction — the predicate that carries the truth names the fact (continues the instrument past the run's last chapter); the edge stays a routing hint.

*Why:* The rule-logic evaluation (Sean, 2026-09-05, with an Opus agent's review): the-prince-of-tennis 995 (Zenkoku Taikai-hen, 13 OVA episodes adapting Genius 237-305) was held as 'a source with no named instrument' for a day while its ADAPTATION → 30049 edge sat staged, because adaptedNodes looked formats up by the null `source` tag and returned nothing; the wave-4b verifier refuted the verdict's 'stale snapshot' diagnosis and named the mechanism. The same shape hid in E12's draft clause ('reached by SEQUEL'), which would miss the identical block tagged SIDE_STORY. Both are one defect: a source's label used as a gate on truth instead of a hint for routing — the vision's premise is that sources are evidence, never truth (I44's identity principle, the same direction).

- ruled Sean 2026-09-05 (the rule-logic evaluation, sitting B (E15) — EXTRAS-SITTING.md §6)
- layer **writer**
- enforced: [lib/related-works.ts#adaptedNodes](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#ownerInstrumentSet](../scripts/ingest/lib/related-works.ts) · [lib/related-works.ts#extraBucket](../scripts/ingest/lib/related-works.ts) · [lib/discovery.ts](../scripts/ingest/lib/discovery.ts)
- audit: `extra_unknown`, `extra_same_instrument`, `related_work_unruled`
- witnesses: the-prince-of-tennis, ranma-1-2
- aliases: a tag routes, research asserts, the source tag is a routing hint, relation type is a routing hint, sources are evidence never truth, the owner-instrument edge counts, E15, the second root
- see: I45, I41, T25, I44, I13

### I48 · Short-form spin-offs are related works, never series

A TV_SHORT or ONA whose STAGED per-episode length is at most five minutes, reached from an owned series by any in-run relation other than SEQUEL (SIDE_STORY / SPIN_OFF / PARENT / OTHER / ALTERNATIVE…), is routed to the related-works ledger as an EXTRA of that owner (I45 layer 1: a row, its bucket and standing derived as for any extra — source ORIGINAL → filler; no instrument edge → unknown, the sitting decides) and is never proposed as a series or a component. The route is a FORMAT-and-length test, not a standing: a 12-minute TV_SHORT run with its own manga (Bungo Stray Dogs WAN!) stays a series candidate; a SEQUEL keeps its bucket (a shorts run we hold continues as shorts); an unstaged or duration-less ONA keeps the series-shaped route (fail closed — the sitting sees it, discovery-stage fills the length); a disposition ruling (series / related_work) beats the route either way. Outcome: every staged short the route sends to the ledger holds a row — related_work_short_unlisted is 0 after sync-related-works.

*Why:* The chibi-shorts shape reached its fourth owner: Frieren's ●● no Mahou (three parts, C1), Re:Zero's Break Time ×4 + Re:PETIT, Tanya's Youjo Shenki ×2, Apothecary's Maomao no Hitorigoto ×2 (C2, §12.148) — every part proposed `series` only because ONA / TV_SHORT is TV-shaped in the halo (SERIES_FORMATS), and each cost a hand ruling; eleven more staged shorts sat in halo_series_unclaimed the same way (Haruhi-chan, AkaKill! Theater, Ple Ple Pleiades, Miniature Dragon…). Sean 2026-09-07 with Cursor: rulings now, the gate queued; the duration bound (not the format alone) came from the census: WAN! is TV_SHORT at 12 minutes and a real run. P30: judgment → gate → audit — the ten C1 / C2 rulings keep their bucket DECLARATIONS (the shorts carry no ADAPTATION edge, so the derivation reads unknown), the routing they also encoded is this gate.

- ruled Sean 2026-09-07 (the C2 sitting (§12.148) and the consolidate after it (§12.150); /add-rule §12.151)
- layer **both**
- enforced: [lib/discovery.ts#isShortForm](../scripts/ingest/lib/discovery.ts) · [lib/discovery.ts#bucketOf](../scripts/ingest/lib/discovery.ts) · [sync-related-works.ts](../scripts/ingest/sync-related-works.ts) · [audit-discovery.ts#related_work_short_unlisted](../scripts/ingest/audit-discovery.ts)
- audit: `related_work_short_unlisted`
- witnesses: frieren-beyond-journeys-end, re-zero-starting-life-in-another-world, saga-of-tanya-the-evil, the-apothecary-diaries, bungo-stray-dogs
- aliases: the shorts gate, short-form route, chibi shorts, short-form spin-off, a shorts spin-off is an extra, TV_SHORT spin-off, five-minute ONA, isShortForm, related_work_short_unlisted, SHORT_FORM_MAX_MINUTES
- see: I45, I42, I13, I47, T25, T29

## G — Gates & freshness (sources)

### G1 · The flag rule: nothing suspicious auto-applies

Anything suspicious a writer meets — a parse-integrity failure, a taxonomy conflict, an ambiguous match, a suspiciously large diff, a refused frontier — is written to ingest_flags and the associated change is HELD; the previous data stands until Sean confirms or dismisses. A flag records the anomaly AND the proposed data (jsonb detail) so it can be ruled on later without re-scraping. A writer never dismisses a flag: a flag whose own condition is tested again and no longer holds is closed by code as `resolved`, a status of its own (lib/anchors.ts#resolveAfgFlags for the AFG chart sync), and only when that condition was truly tested in the run: a gate skipped leaves its flag open; confirmed and dismissed are Sean's alone.

*Why:* Guessing is what the flag queue exists to prevent; every AFL/AFG/MU/Wikipedia hold below is an instance of this one rule. Amended 2026-12-12 (Sean, RM58 call 8): syncAnchors dismissed every open afg flag of a page after each sync, whatever its kind, so a writer was closing flags no one had read.

- ruled Sean 2026-08-22 (data-pipeline §2 "The flag rule")
- layer **writer**
- enforced: [lib/db.ts#fileFlag](../scripts/ingest/lib/db.ts) · [lib/db.ts#FlagKind](../scripts/ingest/lib/db.ts) · [lib/anchors.ts#resolveAfgFlags](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#flagsNoLongerHolding](../scripts/ingest/lib/anchors.ts) · [supabase/migrations/20261212120000_flag_status_resolved.sql](../supabase/migrations/20261212120000_flag_status_resolved.sql)
- **audit: none — automation backlog**
- aliases: flag rule, the flag rule, the confirm queue, nothing suspicious ever auto-applies
- retired wording (P38): “Only a human closes a flag.”
- see: G3, G4, G6, G8, G10, G11, G12, G13, G32, G41

### G3 · Recurring conditions flag once; only Sean dismisses

A recurring condition files a flag only when no OPEN flag of the same finding already stands, and what makes two flags one finding is ONE derivation (lib/flag-identity.ts) that the writers and the cleanup both read. A flag that names its condition is one finding with an open flag of the same series key, source, kind and condition (fileFlagByCondition; a flag filed before the condition key is known by its note). A flag with no condition is one finding with an open flag of the same series key and kind (fileFlagOnce). An event (anchors removed, anchors replaced) is never a copy, and fileFlag always inserts. The cleanup dismisses only copies, keeping the oldest, and never dismisses a unique flag.

*Why:* An unclassified show stays unclassified every weekly run; without the once-gate the queue fills with copies of one condition. For a flag with no condition the key is (series_key, kind) only: two different count_mismatch conditions on one series collapse into one open flag, and an open flag that names a condition still stops fileFlagOnce from filing a second of its kind. Amended 2026-12-21 (the deep consolidate after §12.205): from 2026-12-13 the continua writer filed once per CONDITION (fileFlagByCondition) while the cleanup still dismissed per KIND, so on six series a finding whose key and kind already held an open flag of another condition (hells-paradise: the continua against the manual anchor at ep 25, behind the MangaUpdates flag 686) was filed by every heal and dismissed by the same heal, 28 times each, and never stood in the open queue; on five more the open flag predated the condition key, the writer did not know its own flag, and filed a copy each run (324 copies in all, flags up to 1493). The heal's dry run showed none of it: the two writers that file run only for real, so the tell was the cleanup dismissing in a real run what its dry run had not seen.

- ruled session 2026-08-22 (lib/db.ts fileFlagOnce comment; data-pipeline §11 cleanup-flags.ts)
- layer **writer**
- enforced: [lib/db.ts#fileFlagOnce](../scripts/ingest/lib/db.ts) · [lib/flag-identity.ts#flagIdentity](../scripts/ingest/lib/flag-identity.ts) · [lib/flag-identity.ts#conditionOf](../scripts/ingest/lib/flag-identity.ts) · [lib/anchors.ts#fileFlagByCondition](../scripts/ingest/lib/anchors.ts) · [cleanup-flags.ts](../scripts/ingest/cleanup-flags.ts) · [lib/census-checks.ts#flagsDismissedAgain](../scripts/ingest/lib/census-checks.ts)
- audit: `flag_dismissed_again`
- witnesses: hells-paradise, solo-leveling
- aliases: fileFlagOnce, once-per-open-kind, fileFlagByCondition, flag identity, one finding one flag, flag_dismissed_again
- retired wording (P38): “Cleanup dedupes exact-duplicate open flags keeping the oldest” · “fileFlagOnce keys on series_key + kind”
- see: G1

### G4 · Permanent conditions leave the open queue *(planned)*

A flag whose condition is permanent (the source can never satisfy it) receives a dismissed_permanent disposition with the reason recorded, and stops counting in the open-flag census. It is neither confirmed nor silently dropped.

*Why:* Page-less manga on Wikipedia (Zom 100, Gachiakuta, Nagatoro, MF Ghost) sat in the open queue under a keep-open-vs-dismiss question (§12.21) with no rule; ruled 2026-08-25 (DRIFT-LIST A-8). Not built: the ingest_flags status check still allows only open/confirmed/dismissed.

- ruled Sean 2026-08-25 (docs/restructure/DRIFT-LIST.md §A A-8 (from data-pipeline §12.21))
- layer **writer**
- enforced: [lib/db.ts](../scripts/ingest/lib/db.ts) · [cleanup-flags.ts](../scripts/ingest/cleanup-flags.ts)
- **audit: none — automation backlog**
- aliases: dismissed_permanent, permanent-flag disposition, A-8
- see: G1, G3

### G5 · Authority tiers: who writes canonical, who only flags

Each source writes canonical only for what it is authoritative for, through its own gates: AFL owns episode types and per-episode rows; AniList owns series metadata and totals; AFG contributes chapter anchors, continua frontiers and volume boundaries; MangaUpdates writes frontier anchors and latest_known_chapters and cross-checks manga status; Wikipedia writes volume boundaries and fill-only episode titles/dates. Any source outside its authority only raises flags that need manual confirmation before influencing canonical. Research-ruled overrides outrank every source (override > AFL > AFG for types).

*Why:* The §1 tier sentence still lists MU as cross-check-only; MU has written frontier + latest_known since 2026-08-24 (DRIFT-LIST §B) — the tier principle survives, the placement is corrected here. Type authority order per the 2026-08-25 ruling.

- ruled Sean 2026-08-22 (data-pipeline §1 "Reliability tiers"; §10 preamble; §11 new-source checklist)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- **audit: none — automation backlog**
- aliases: reliability tiers, priority of authority, authoritative sources write canonical
- see: G41, G45, G31, G22, episode-type overrides, invariant 7

### G6 · AFL table and Quick List must agree, else held

An AFL page states its data twice — the episode table and the Quick List ranges, both semantically classed. Per type the table's episode set must equal the Quick List's; any mismatch is a parse-integrity failure, the page is refused with a parse_integrity flag carrying the mismatches, and nothing from it is staged.

*Why:* The page's own redundancy is the cheapest parser-break detector. lib computes integrity.ok; the refusal is asserted in backfill.ts — the extract could not confirm the refresh-afl path checks it (automation backlog).

- ruled session 2026-08-22 (data-pipeline §1 AFL row; §10 "Table/QuickList integrity")
- layer **writer**
- enforced: [lib/afl.ts#parseShowPage](../scripts/ingest/lib/afl.ts) · [backfill.ts](../scripts/ingest/backfill.ts)
- **audit: none — automation backlog**
- aliases: Table/QuickList integrity, parse_integrity (AFL)
- see: G1, G7

### G7 · AFL row parse: ep 0 real, conflicting types kept

Episode 0 is a real episode (OVAs/prologues); only negative numbers are rejected. Duplicate rows with the same number AND type collapse to one; same-number rows with DIFFERING types are both kept so the integrity check flags the page instead of the parser silently picking a side. canonicalSlug is read from the first episode link for the alias check.

*Why:* Another (episode 0) and Boruto (ep 182 duplicated) are the fixture regressions in parser-check.ts.

- ruled session 2026-08-22 (lib/afl.ts parseShowPage)
- layer **writer**
- enforced: [lib/afl.ts#parseShowPage](../scripts/ingest/lib/afl.ts) · [parser-check.ts](../scripts/ingest/parser-check.ts)
- **audit: none — automation backlog**
- witnesses: another, boruto-naruto-next-generations
- aliases: AFL row parse contract, episode 0 is real
- see: G6, G8

### G8 · Alias defense: never stage another show's page

A fetched AFL page is staged only when its own episode links resolve to the requested slug AND the served title agrees with the index-anchor title (≥50% shared non-stop-word tokens over the smaller set). Either mismatch holds the page with a parse_integrity flag; another show's data is never staged.

*Why:* AFL's Drupal has been alias-corrupt since ~2023 in two forms: the node kept its true alias (links betray it) or the primary alias was swapped (only the index title exposes it) — chrono-crusade and digimon-adventure-02 were served other shows' pages.

- ruled session 2026-08-22 (data-pipeline §9; §10 "Alias defense")
- layer **writer**
- enforced: [lib/resolve.ts#stageAfl](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: chrono-crusade, digimon-adventure-02
- aliases: alias defense, alias-corruption defense, AFL alias corruption
- see: G1, G7, I11

### G9 · Hash gate: identical content is never rewritten

Every staging write is gated on a key-order-stable content hash of the record: an identical hash is "unchanged" (no write; only fetched_at bumps), a changed hash updates that row only, and ingest_runs logs fetched/unchanged/changed/flagged per run. Re-running any puller is a no-op.

*Why:* Idempotent pulls are what make hourly/daily crons safe; diffs stay row-scoped so a changed page cannot clobber unrelated rows. MU refines this to hash only the acted-on fields (S42). THE STUCK ROTATION (amended 2026-09-07, the consolidate deep after §12.157): the statement always said an unchanged fetch bumps fetched_at, but stageAfl bumped it only on a content change and the edge only on a 304 — a page answering 200 with the same hash, or held by a flag, kept its old timestamp, led refresh-afl's oldest-first queue again next hour, and the SAME twenty pages were refetched every hour from 2026-08-28 while 306 of 327 active pages sat at 2026-08-22 (ingest_runs read fetched 20 / unchanged 17 / flagged 3 / changed 0 every hour and looked healthy). fetched_at is the ROTATION clock and moves on every fetch (lib/resolve.ts#touchAflFetched — unchanged and held alike); changed_at is the CONTENT clock and moves only on a new hash. The outcome check is afl_page_stale (an active page older than 8 days); the run log alone can never show a stuck rotation — constant counters are the tell.

- ruled session 2026-08-22 (data-pipeline §4 "Change detection before writing"; §10 "Hash gate")
- layer **writer**
- enforced: [lib/hash.ts#contentHash](../scripts/ingest/lib/hash.ts) · [lib/resolve.ts#stageAfl](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#touchAflFetched](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#stageAniList](../scripts/ingest/lib/resolve.ts) · [audit-ui-truth.ts#classes.afl_page_stale](../scripts/ingest/audit-ui-truth.ts)
- audit: `afl_page_stale`
- witnesses: naruto
- aliases: hash gate, content-hash gate, staging hashes make re-runs no-ops
- see: G42, G15, G47

### G10 · Large-diff hold: >20% type churn is a parser break

An AFL pull in which more than 20% of previously known episode types change (LARGE_DIFF_RATIO over the episodes present in both old and new) is held with a large_diff flag carrying the proposed data instead of being staged.

*Why:* A filler list evolves a few episodes at a time; a fifth of it flipping in one pull is a parse or alias break, not new knowledge.

- ruled session 2026-08-22 (data-pipeline §2 flag rule; §10 "Large-diff hold")
- layer **writer**
- enforced: [lib/resolve.ts#LARGE_DIFF_RATIO](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#stageAfl](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- aliases: large-diff hold, large_diff
- see: G1, G9

### G11 · Empty hold: zero classified episodes is not published

A show AFL has not classified at all (zero episode rows) is held with a parse_integrity {empty} flag rather than resolved as an empty instrument, unless its status is upcoming. It returns automatically when AFL classifies.

*Why:* An empty strip reads as "all canon"; an honest hold is the product promise. Sparse (G12) is the finished-show extension of the same idea.

- ruled Sean 2026-08-22 (data-pipeline §8; §10 "Empty hold")
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- aliases: empty hold
- see: G12, G52

### G12 · Sparse guard: <60% classified is held, auto-returns

A non-RELEASING show whose AFL page classifies fewer than 60% of AniList's episode total is held with a count_mismatch {sparse} flag rather than published as a misleading strip. The hold is not a disposition: it returns automatically once classification passes the bar. Sparse holds are actively closed through better sources (canon-tier, AFG); when AFL later returns it serves as validation, not as the replacement writer.

*Why:* Kinnikuman had 4 of 137 classified. Sparse AFL pages are real community-coverage gaps, not bugs. The 60% bar is also one of the AFG expansion guards.

- ruled session 2026-08-22 (data-pipeline §10 "Sparse guard"; §12.19c2)
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: kinnikuman
- aliases: sparse guard, sparse-classification hold, sparse hold
- see: G11, G52, expansion guards

### G13 · Count mismatch >12 is an informational flag

A gap of more than 12 episodes between AniList's aired count and AFL's classified max files a count_mismatch flag and resolve PROCEEDS — this drift is information, never a hold.

*Why:* A season of natural site lag is noise, but a whole-cour gap is the lumped-page or mis-scope signature the stitcher reads. The §2 prose that listed count mismatches among HELD changes is stale (DRIFT-LIST §B); the code flags only.

- ruled session 2026-08-22 (data-pipeline §10 "Count mismatch")
- layer **writer**
- enforced: [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- aliases: count mismatch, count mismatch (informational), COUNT_MISMATCH_THRESHOLD
- see: G1, scope-audit gate, stitch finalize gate

### G15 · Conditional GETs: a 304 costs the host nothing

Every scrape-host fetch (AFL, AFG) sends If-None-Match / If-Modified-Since from the staged etag and last_modified; a 304 is a skip that only bumps fetched_at. GraphQL (AniList) has no conditional fetch and the small batched sweep does not need one.

*Why:* Change detection before download is half of the etiquette bargain (G16): most hourly refresh-afl runs no-op instantly.

- ruled session 2026-08-22 (data-pipeline §4 (live text under a superseded banner); §11 refresh-afl bullet)
- layer **writer**
- enforced: [lib/http.ts#politeFetch](../scripts/ingest/lib/http.ts) · [supabase/functions/_src/refresh-afl.ts](../supabase/functions/_src/refresh-afl.ts)
- **audit: none — automation backlog**
- aliases: conditional GETs, change detection before download
- see: G16, G9, G47

### G16 · Etiquette is non-negotiable: delay, UA, credit

AFL's robots.txt Crawl-delay: 10 is honored exactly as a 10 s per-host floor, and AFG gets the same courtesy; every request, from a script or an edge function, goes through the one request function (lib/request.ts), which carries the identifying User-Agent `mangaMapper/<version> (ingest; contact: <INGEST_CONTACT>)` with the contact read from the env name INGEST_CONTACT and typed in no file, and sends nothing when it is unset ("INGEST_CONTACT is not set"); every request has a timeout, and a 429 or a 503 waits Retry-After (60 s when absent) and retries a capped number of times, then reaches the caller as a refusal, never as "no data" (a batch stops there, the rest leading the next run); every Wikipedia API request sends maxlag=5 and waits out a maxlag error the same way; AniList is paced at 2200 ms under its degraded 30/min limit; MangaUpdates is paced ~1.5 s and cached per its AUP with credit in the footer; AFL and AFG get a credits line. Scraping happens only in ingestion, never on a user path. Intervals are FIXED and open — randomizing to obscure footprint is deliberately not done.

*Why:* Openly polite is what keeps scrapers welcome; a server log identifies us on every request anyway, so stealth would hide nothing and cost goodwill.

- ruled Sean 2026-08-22 (data-pipeline §4 "Etiquette (non-negotiable)"; §11 "On randomized intervals"; the one request function, the contact from the env, timeouts and refusals: RM58 call 10 and fix 3 (my go, 2026-12-12))
- layer **writer**
- enforced: [lib/request.ts#request](../scripts/ingest/lib/request.ts) · [lib/http.ts#politeFetch](../scripts/ingest/lib/http.ts) · [lib/anilist.ts#gql](../scripts/ingest/lib/anilist.ts) · [lib/mangaupdates.ts](../scripts/ingest/lib/mangaupdates.ts) · [lib/wikipedia.ts#wikiGet](../scripts/ingest/lib/wikipedia.ts) · [lib/match.ts](../scripts/ingest/lib/match.ts)
- **audit: none — automation backlog**
- aliases: etiquette, scraping etiquette, crawl-delay, no randomized intervals
- see: G15, G47

### G20 · AFG parse guards: strict cells, dividers, placeholders

parseAfgPage admits an episode row only when the number cell is strictly "N." (1–4 digits), so summary/colspan rows never digit-concatenate into fake numbers; single-cell divider lines never become the running arc label; header rows are skipped; placeholder titles like "(01)." normalize to an empty (pending) title; AFG's "* Filler" marker inside the title cell is stripped; type comes from the number cell's class (red = filler, blue = mixed, else canon); an episode repeated across tables keeps its first occurrence.

*Why:* Naruto 6-27 regressed when a divider row became the arc label (2026-08-23); Dorohedoro stored "(01)." titles; eyeshield-21 titles carried the filler marker (2026-08-25).

- ruled Sean 2026-08-23 (lib/afg.ts parseAfgPage; data-pipeline §10 "Metadata contract" (title guard))
- layer **writer**
- enforced: [lib/afg.ts#parseAfgPage](../scripts/ingest/lib/afg.ts) · [parser-check.ts](../scripts/ingest/parser-check.ts)
- audit: `title_incomplete`
- witnesses: naruto, dorohedoro, eyeshield-21
- aliases: strict episode-cell parse, AFG page parse guards, no digit-mashing
- see: N16, G28, P37

### G22 · AFG continua: every page is a frontier source, gated

Every AFG page — chartless all-canon shows included — carries a continua-manga table (end-of-anime frontier, continue-from chapter, that volume's collected range). It is parsed by parseContinua, staged in ingest_afg_pages.raw.continua, and applied by applyContinua as a source 'afg-continua' anchor plus an absent-only volume boundary ONLY after the full gate stack: suppression, identity guard, sanity band, chapter-space, episode conversion + ≤ aired sanity, A1 episode type, precedence. afg-continua anchors are derivation-tier: wiped and rebuilt per series by the same function the refresh-afg edge runs inline. Wikipedia and manual research stay co-verifiers everywhere — AFG coverage never limits another source.

*Why:* Sean's full-source ruling 2026-08-23: the continua table is AFG's honest run-end statement for shows that have no filler chart at all.

- ruled Sean 2026-08-23 (data-pipeline §10 "AFG continua source (Sean's full-source ruling 2026-08-23)")
- layer **writer**
- enforced: [lib/afg.ts#parseContinua](../scripts/ingest/lib/afg.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [supabase/functions/_src/refresh-afg.ts](../supabase/functions/_src/refresh-afg.ts) · [afg-continua-apply.ts](../scripts/ingest/afg-continua-apply.ts) · [afg-continua-backfill.ts](../scripts/ingest/afg-continua-backfill.ts)
- **audit: none — automation backlog**
- aliases: AFG continua source, continua full-source ruling, full-source ruling, afg-continua
- see: G23, C8, A24, G26, G27, N28, D4, three-numbers model, invariant 7

### G23 · Continua identity guard: the heading must name us

The continua table's heading (entity-decoded, parenthetical year stripped, normalized) must appear within the series' own names — title, native, search_text or id — or the table is withheld with a parse_integrity flag. An AFG page can carry another series' table.

*Why:* AFG template bugs are real: A Couple of Cuckoos' page carried Dandadan's table; SHY's carried a Kamonohashi Ron heading.

- ruled Sean 2026-08-23 (data-pipeline §10 "AFG continua source"; lib/anchors.ts applyContinua)
- layer **writer**
- enforced: [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts)
- **audit: none — automation backlog**
- witnesses: a-couple-of-cuckoos, dandadan, shy
- aliases: continua identity guard, identity guard
- see: G22, C8

### G26 · CONTINUA_SUPPRESSED: per-series source suppression

Research may suppress the continua source for one series (a CONTINUA_SUPPRESSED entry with its reasoning) when same-episode precedence cannot stop a ruled-WRONG source value from landing on a DIFFERENT episode. The writer deletes the standing afg-continua anchor and stops; the suppression is outcome-checked by ruling_violation. THE CHART LANE (Sean 2026-09-04, ranma): the same suppression applies to AFG's episode-chapter chart when a page cannot be joined to our numbering (its chapter column in production order) — AFG_CHART_SUPPRESSED; syncAnchors deletes the standing afg anchors and lands nothing; a title join is never the fix.

*Why:* Claymore's continua named a frontier research had ruled wrong on another episode; kimi-ni-todoke and polar-opposites followed the precedent.

- ruled session 2026-08-23 (data-pipeline §12.22 "NEW RULE — source suppressions"; §12.52)
- layer **writer**
- enforced: [lib/resolve.ts#CONTINUA_SUPPRESSED](../scripts/ingest/lib/resolve.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/rulings/afg-chart-suppressed.ts#AFG_CHART_SUPPRESSED](../scripts/ingest/lib/rulings/afg-chart-suppressed.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts)
- audit: `ruling_violation`
- witnesses: claymore, kimi-ni-todoke-from-me-to-you, polar-opposites, ranma-1-2
- aliases: CONTINUA_SUPPRESSED, source suppressions, Claymore precedent, chart lane suppression, AFG_CHART_SUPPRESSED, the ranma lesson, never a title join
- see: G22, A24, G37

### G27 · Continua END must agree with the page's own chart *(planned)*

When an AFG page carries both a chart and a continua table, the continua END is cross-checked against the chart's last row; a disagreement marks the continua conversion suspect and it is withheld + flagged rather than applied.

*Why:* polar-opposites (2026-08-25): the continua END disagreed with the chart on the same page. Proposed as a restructure-phase gate; not built.

- ruled session 2026-08-25 (data-pipeline §12.52 "gate candidate for the restructuring phase")
- layer **writer**
- enforced: [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts)
- **audit: none — automation backlog**
- witnesses: polar-opposites
- aliases: continua-vs-chart cross-check, continua chart cross-check
- see: G22, C8

### G28 · After a parser change, restage from stored raw

Staging must never hold output the current parse would not produce: after any change to a parser (lib/afg.ts, lib/wikipedia.ts, lib/afl.ts) every staged page is re-parsed from its stored raw_html into raw (episodes + seasons + continua, preserving a previously staged continua when the re-parse finds none) with content_hash updated — no refetch. Fixture regressions (parser-check.ts) run before any live ingest.

*Why:* The AFG re-fetch lesson: a parser fix with no re-parse leaves stale derived rows that look current. afg-restage.ts made the consolidate step-3 contract an actual tool (2026-08-25).

- ruled session 2026-08-23 (data-pipeline §12.22; §12.48 (afg-restage.ts); consolidate skill §3)
- layer **process**
- enforced: [afg-restage.ts](../scripts/ingest/afg-restage.ts) · [parser-check.ts](../scripts/ingest/parser-check.ts) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md)
- **audit: none — automation backlog**
- aliases: restage from raw, staging freshness, consolidate step-3 contract
- see: G51, G20, invariant 2

### G29 · Validation tier is event-driven, never scheduled

Cross-check sources validate, they do not refresh: Wikipedia boundaries are ingested once (static once printed) and re-run only on flags; niche sources are invoked when a change or conflict warrants it. The volumes-staleness event supplies those flags — when a chart sync's highest anchor passes the last known volume boundary start by more than 20 chapters, a 'wikipedia' count_mismatch flag on manga:<id> requests a volumes-backfill re-run.

*Why:* Scheduling a static source wastes host goodwill and finds nothing; the event fires exactly when anchors outrun what boundaries can label. MU graduated OUT of this tier 2026-08-24 (S47).

- ruled Sean 2026-08-23 (data-pipeline §11 "Validation tier is EVENT-DRIVEN"; lib/anchors.ts VOLUME_STALE_MARGIN)
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [volumes-backfill.ts](../scripts/ingest/volumes-backfill.ts)
- **audit: none — automation backlog**
- aliases: validation tier is event-driven
- see: G47, G49, boundary-aware volumes

### G30 · AFG structural cross-check: ±2 aligned, else ruling material

Every staged AFG page matched to a canonical series is compared to our structure: with ≥6 episodes, AFG max within ±2 of ours is aligned; more than 2 below is a season-scoped page (a component boundary within ±2) or unexplained, more than 2 above is unstitched newer seasons / a ruled split / AFL lag (an afg-extend candidate); a season count that differs from our component count is informational. Sparse pages (<6 rows or max 0) carry no signal. Everything is reported as ruling material, nothing is auto-applied.

*Why:* AFG numbers franchise-continuously, so its page grouping is an independent statement of structure; reading it as a cross-check (not a writer) is the 2026-08-24 AFG structural session ruling.

- ruled session 2026-08-24 (scripts/ingest/audit-afg-structure.ts; franchise-rulings "AFG as story-flow reference")
- layer **process**
- enforced: [audit-afg-structure.ts](../scripts/ingest/audit-afg-structure.ts)
- audit: `afg:aligned`, `afg:grouping_conflicts`, `afg:hierarchy_notes`
- aliases: AFG structural cross-check, audit-afg-structure
- see: N16, registration tiers, I29, AFG as story-flow reference

### G31 · MU frontier: coverage prose becomes a gated 'mu' anchor

MangaUpdates' curated anime-coverage field is MULTI-SEGMENT prose: parse ALL "Vol N, Chap M" pairs, pick the largest inside THIS entry's scope segment, and trust an explicit "EP N" pin only when the text holds exactly one pair. The pin episode is the explicit EP when ≤ aired_episodes, else the run end. The pair is written as a source 'mu' anchor only behind the full gate stack (S32).

*Why:* MHA's field lists every season's endpoint; Naruto's covers three series with an EP number belonging to the Boruto clause. AniList has no current-chapter field at all — the frontier can only come from MU or research.

- ruled session 2026-08-23 (data-pipeline §10 "MU-frontier rule")
- layer **writer**
- enforced: [lib/mu-frontier.ts#parseCoverageAll](../scripts/ingest/lib/mu-frontier.ts) · [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `mu_frontier_applied`, `mu_frontier_unchanged`, `active_anchored`
- witnesses: my-hero-academia, naruto
- aliases: MU-frontier rule, MU frontier rule, mu frontier
- see: G32, G38, G39, effective total, anchor-freshness rule

### G32 · D1: the MU pin writes only when every gate passes

GATE 0 (2026-08-27, batch 20 wave 1): MU writes one coverage sentence per FRANCHISE, one "Vol N, Chap M (label)" segment per work — the frontier reads only THIS entry's segments (an EP inside the run, a TV / season tag, a year inside the broadcast window, or no label); a segment labelled for another work (a film, OVA, remake, unlisted sequel — "(The First Slam Dunk)", "(Ultimate)", "(Scramble for the Throne)") never pins; when no segment carries an entry marker the string is UNRESOLVED — today's pin is kept and the coverage audit lists the series (mu_pin_multiwork_unresolved) for a ruling, never a guess against a title. A ranged "EP 22-26" describes a filler block, never the pin episode. Then: applyMuFrontier writes a pin only when the whole stack passes, in order: suppression (G37) → sibling-scope filter (G33) → chapter-space / count-space (N28) → airing-pin (G34) → pin-episode redundancy and curated precedence (skips) → scope-consumed (G35) → A1 episode type (G36). Every refusal files a count_mismatch flag (the established withheld-frontier kind) naming its reason, and each refusal is its own census class so a refused frontier never masquerades as "no MU coverage".

*Why:* The batch-17 five-case class: MU's prose is franchise-level and a sequel's endpoint sits INSIDE the manga's chapter space where the chapter-space gate cannot see it (ace-ii ep52 → 259, yowamushi ep38 → 544, gantz ep26 → 280 on a filler row, toriko ep147, prisma-illya ep42). First run: mu pins 80→66, every removal triaged.

- ruled Sean 2026-08-24 (batch-17 DECISIONS-FOR-SEAN D1; data-pipeline §12.43; §10 "MU franchise-conflation gates")
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [lib/mu-coverage.ts#pickEntrySegments](../scripts/ingest/lib/mu-coverage.ts)
- audit: `mu_refused_sibling_scope`, `mu_refused_scope_consumed`, `mu_refused_episode_type`, `mu_pin_multiwork_unresolved`, `mu_suppressed`, `anchor_on_noncanon_row`
- witnesses: ace-of-diamond-act-ii, yowamushi-pedal, gantz, toriko, fate-kaleid-liner-prisma-illya, dragon-ball, the-promised-neverland, slam-dunk, kinnikuman, hellsing
- aliases: D1, D1 gate stack, MU gate stack, MU franchise-conflation gates, MU writer gates, labelled segments, multi-work MU string, mu_refused_multiwork, G32 gate 0
- see: N28, G33, G34, G35, G36, G37, G31, A26, curated precedence, A1, D4

### G33 · Sibling-scope ceiling: a pin stays below the next sibling

Entries sharing a manga_anilist_id bound each other: the smallest sibling manga_start_chapter above this entry's own start is its ceiling, and MU pairs at or past it are out of scope. Implemented as a scope FILTER over the multi-segment parse so this entry's own labeled pair still wins; only when nothing survives is the frontier withheld with a count_mismatch flag (refused_sibling_scope). Remakes with equal starts do not constrain each other.

*Why:* Naruto's pin must stay below Shippuden's 245; ace-ii ep52 had received Season 2's ch 259 and yowamushi ep38 the season-5 end 544.

- ruled Sean 2026-08-24 (batch-17 DECISIONS-FOR-SEAN D1 (1); data-pipeline §10 "MU franchise-conflation gates")
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `mu_refused_sibling_scope`
- witnesses: ace-of-diamond-act-ii, yowamushi-pedal, naruto, naruto-shippuden
- aliases: D1 sibling-scope ceiling, sibling-scope ceiling, refused_sibling_scope
- see: G32, G35, source-scope enforcement, continuation handoff

### G34 · Airing-pin rule: run-end pins apply to finished runs only

Without an explicit episode in MU's text the pin lands at the run end — a moving target while a series airs — so MU frontier pins apply to FINISHED runs only; an airing series needs the explicit episode or a research anchor. The refusal is a silent no_coverage, not a flag.

*Why:* Bleach TYBW: MU announced ch 705 while part 4 was mid-air; a run-end pin would have crept forward every week. The rule applies only when the caller passes status.

- ruled Sean 2026-08-23 (lib/mu-frontier.ts applyMuFrontier (FrontierSeries.status))
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `pending_airing_no_frontier`
- witnesses: bleach-tybw
- aliases: airing-pin rule, D1 airing-pin, TYBW airing pin
- see: G32, G31

### G35 · Scope-consumed: research already reached the scope end

When non-MU anchors already reach the END of this entry's chapter scope — min(total_chapters, sibling ceiling − 1) — yet the MU pin episode extends beyond all research, the trailing episodes cannot adapt this scope: the frontier is withheld with a count_mismatch flag (refused_scope_consumed). It sits after the redundancy skips so a fully-researched series stays a silent skip.

*Why:* dragon-ball ep153: research's terminal afg ep148 → 194 = ceiling − 1, and MU wanted to pin later episodes. Misses prisma-illya by one chapter (ends stop at 13, 14 is the unadapted epilogue) — hence S37.

- ruled Sean 2026-08-24 (batch-17 DECISIONS-FOR-SEAN D1 (2); data-pipeline §10 "MU franchise-conflation gates")
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `mu_refused_scope_consumed`
- witnesses: dragon-ball, fate-kaleid-liner-prisma-illya
- aliases: D1 scope-consumed, scope-consumed, scope-consumed refusal, refused_scope_consumed
- see: G32, G33, G37, A26

### G36 · A1 at the MU writer: no pin on a filler/anime-only row

A run-end MU pin landing on an episode whose type is not canon or mixed is refused with a count_mismatch flag (refused_episode_type). The check is an allow-list so unknown types fail closed; row-less episodes pass so synthesized-row entries keep their frontier. Research records the honest terminal on the last canon/mixed episode instead.

*Why:* gantz ep26 took the Gantz:O movie's 280 on a filler row; toriko ep147 a past-frontier volume on a filler row. First run: 14 series refused, 11 standing violations healed. D4 extended the same gate to both AFG writers (2026-08-25).

- ruled Sean 2026-08-24 (batch-17 DECISIONS-FOR-SEAN D1 (3); data-pipeline §10 "MU franchise-conflation gates")
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts)
- audit: `mu_refused_episode_type`, `anchor_on_noncanon_row`
- witnesses: gantz, toriko, my-hero-academia, the-promised-neverland
- aliases: D1 episode-type refusal, A1 at the MU writer, refused_episode_type, A1 / D1 episode-type refusal
- see: G32, A1, D4, invariant 6

### G37 · MU_FRONTIER_SUPPRESSED: declarative per-entry suppression

For an entry whose MU pin is wrong for a reason NO structural gate can derive, a curated MU_FRONTIER_SUPPRESSED entry in the lib blocks the rewrite; the delete on a refusal still heals the standing pin. Each entry carries its reasoning and its retiring condition, and surfaces as the mu_suppressed census class. REWORDED 2026-12-17 (Sean, call 60; the meaning unchanged): since RM95 the writer deletes on a refusal or a skip, no longer on entry (G38).

*Why:* Sole member prisma-illya: its seasons adapt THREE manga in one chapter space, so MU's "Vol 2, Chap 14" is S1's first-manga completion and the run-end assumption lands it on the 3rei!!-adapting movie ep 42. Retires when the D2 split lands.

- ruled Sean 2026-08-24 (data-pipeline §10 "MU_FRONTIER_SUPPRESSED (declarative suppression record, D1 2026-08-24)")
- layer **writer**
- enforced: [lib/mu-frontier.ts#MU_FRONTIER_SUPPRESSED](../scripts/ingest/lib/mu-frontier.ts)
- audit: `mu_suppressed`
- witnesses: fate-kaleid-liner-prisma-illya
- aliases: MU_FRONTIER_SUPPRESSED, MU suppression record
- retired wording (P38): “the delete-at-entry still heals the standing pin”
- see: G32, G26, G38, P20

### G38 · 'mu' anchors are re-derived every run

Applying the MU frontier re-derives the series' 'mu' anchor through the gate stack on every run of every caller (audit-manga-coverage, mu-backfill, refresh-mu). AMENDED 2026-12-16 (RM95, C7): the gates run first; the only one that can receive a 'mu' row is the curated-precedence read at the pin episode, and it lets a 'mu' holder through (every other read excludes 'mu'), so they answer as they did when the delete ran first. A refusal or a skip then DELETES every stored 'mu' row, and a pin REPLACES the stored set (delete, then insert) unless that set is already exactly the one row the pin would write — every column the writer writes equal, its volume the boundary table's (V11, lib/anchors.ts#volumeAtWrite; MU's own only where the table gives none), START and chapters list empty — in which case nothing is written and applyMuFrontier returns 'unchanged'. The coverage audit counts it in mu_frontier_unchanged and its run's unchanged counter; mu-backfill and the refresh-mu edge discard the result. A moved pin is replaced whole, its continue with it, for the coverage healer to derive again; an unchanged pin keeps the continue on its row. A rule fix therefore heals every series on the next pass; a repaired value in any column the writer owns differs and is replaced (invariant 7); a suppressed series loses its pin. Accepted trade-off: a gate that throws (a failed read) now leaves the stored pin where it stood, where before the row was already deleted; the next run decides it. afg-continua anchors are re-derived on every run too, but in place: lib/anchors.ts#applyContinua upserts its pin at the pin episode, carries the continue across from the stored row at that episode (C7), and deletes the continua rows at other episodes. THE COVERAGE FLOOR (Sean 2026-09-04, four-knights): latest_known never sits below a chapter MU's own anime-coverage field names ('Vol 14, Chap 120 Page 12 (S2)' — that chapter exists even when MU's release-derived count lags scanlation at 103), nor below the volume table's last bounded chapter; lib/mu-latest.ts#bestLatestKnown (pure, unit-tested) is the one derivation every writer uses (the coverage healer, mu-backfill, the refresh-mu edge).

*Why:* Derivation-tier rows are wipe-and-rebuild by contract — which is exactly why a repaired value on a mu row does not survive (hikaru ep-75 wipe → invariant 7: repairs live at the manual tier). Since 2026-12-16 (RM95) that holds for the columns the writer owns; the continue columns on an unchanged pin survive, since the pin is not rewritten — the audit, the volume healer and the continue healer had dropped and restored fifteen post_series continues on every heal.

- ruled session 2026-08-23 (lib/mu-frontier.ts header; data-pipeline §10 "MU-frontier rule")
- layer **writer**
- enforced: [lib/mu-frontier.ts#applyMuFrontier](../scripts/ingest/lib/mu-frontier.ts) · [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/mu-latest.ts#bestLatestKnown](../scripts/ingest/lib/mu-latest.ts) · [lib/mu-latest.ts#muCoverageChapterMax](../scripts/ingest/lib/mu-latest.ts)
- **audit: none — automation backlog**
- witnesses: the-seven-deadly-sins-four-knights-of-the-apocalypse
- aliases: mu anchors wiped and rebuilt, mu anchors are derivations, delete-at-entry, coverage floor, latest_known floor, mu-latest
- retired wording (P38): “Applying the MU frontier first DELETES the series' existing 'mu' anchor” · “'mu' anchors are wiped and re-derived every run” · “The same contract holds for afg-continua anchors”
- see: G31, G22, G37, invariant 7, hikaru ep-75 wipe

### G39 · MU targets are universal: every manga-linked series

Every manga-linked series is an MU staging target — MU applies to ALL series as check and validation — while frontier anchors still apply only where anchors are absent or stale. The old absent-or-stale target FILTER is retired.

*Why:* The DBZ 520-vs-519 display needed MU's chapter number for a manga whose anchors were fresh, which the old filter skipped (Sean 2026-08-24).

- ruled Sean 2026-08-24 (data-pipeline §10 "MU targets: UNIVERSAL")
- layer **writer**
- enforced: [mu-backfill.ts](../scripts/ingest/mu-backfill.ts) · [supabase/functions/_src/refresh-mu.ts](../supabase/functions/_src/refresh-mu.ts)
- **audit: none — automation backlog**
- witnesses: dragon-ball-z
- aliases: MU targets: UNIVERSAL, MU targets universal, universal MU targeting
- see: G31, I6, G47, same-edition band, effective total

### G41 · Manga-status cross-check flags, never auto-applies

MU's publication status is an independent statement — the explicit completed flag wins, else the FIRST line of the status string (complete → finished, hiatus → hiatus, ongoing → publishing), else completed === false → publishing. Disagreement with our AniList-derived manga_status files a taxonomy_conflict flag for review and NEVER auto-applies; the check is skipped when ours is none (no source publication attached) or MU has no status. Where ours is 'discontinued' (AniList's CANCELLED, T22), only MU's publishing is a disagreement, since MU has no word for a stop without an ending; a ruled source status (T32) is not cross-checked.

*Why:* Caught Frieren, Gangsta and Ahiru no Sora hiatuses that AniList lagged; Outlaw Star confirmed complete by Sean 2026-08-24 — the standing example of the rule working.

- ruled Sean 2026-08-24 (data-pipeline §10 "Manga-status cross-check")
- layer **writer**
- enforced: [lib/mu-frontier.ts#muPublicationStatus](../scripts/ingest/lib/mu-frontier.ts) · [lib/mu-frontier.ts#crossCheckMangaStatus](../scripts/ingest/lib/mu-frontier.ts)
- **audit: none — automation backlog**
- witnesses: frieren, gangsta, ahiru-no-sora, outlaw-star
- aliases: manga-status cross-check, cross-check tier, taxonomy_conflict (MU status)
- retired wording (P38): “the check is skipped when ours is anime_only”
- see: G1, G5, G39

### G42 · MU change detection hashes only the acted-on fields

MU change detection hashes only the fields our rules act on — latest_chapter, status, completed, type, anime — so rating/rank churn never fakes a change every fetch. The FULL MU payload is still staged (greedy staging, never a trim).

*Why:* AFL/AniList hash the whole payload; MU's ratings move daily and would make every weekly cycle a "change".

- ruled session 2026-08-24 (lib/mangaupdates.ts muHash; data-pipeline §11 refresh-mu bullet)
- layer **writer**
- enforced: [lib/mangaupdates.ts#muHash](../scripts/ingest/lib/mangaupdates.ts) · [supabase/functions/_src/refresh-mu.ts](../supabase/functions/_src/refresh-mu.ts)
- **audit: none — automation backlog**
- aliases: muHash, hash-only-acted-on-fields, MU hash gate
- see: G9, G51

### G43 · Wikipedia page discovery: tokens must agree, not rank

Page discovery prefix-searches the "List of X chapters|episodes" families first (disambiguated forms tried first); the full-text fallback accepts a hit only when its inner title shares at least 50% of its tokens with a candidate title. Search ranking alone is never identity. The manga's own title leads the search; a page whose parse repeats or backs up volume numbers is a franchise page and is skipped.

*Why:* My Dress-Up Darling's search once returned "List of Ranma ½ chapters"; ten manga carried boundaries from OTHER series' pages before the 2026-08-23 identity heal.

- ruled session 2026-08-23 (lib/wikipedia.ts findChapterPages / findEpisodePages; data-pipeline §10 "Volume-boundary identity + numbering space")
- layer **writer**
- enforced: [lib/wikipedia.ts#findChapterPages](../scripts/ingest/lib/wikipedia.ts) · [lib/wikipedia.ts#findEpisodePages](../scripts/ingest/lib/wikipedia.ts) · [volumes-backfill.ts](../scripts/ingest/volumes-backfill.ts)
- audit: `boundaries_wrong_page`
- aliases: page discovery token agreement, Wikipedia page discovery, search ranking is not identity
- see: G44, volume-boundary identity

### G44 · Episode-list locks: an offset merges only when proven

A Wikipedia episode-list page set merges only when its offset into OUR numbering is PROVEN, in fixed order: (1) date/title votes — exact air-date matches weigh 2, ≥75% title-token similarity weighs 1, the winner needs ≥3 votes and ≥3× the runner-up; (2) season-label component lock — "season N" is every numbered component whose label names season N, positional N-th fallback when labels are silent, an airing tail capped at the known total; (3) continuity lock — integer rows begin exactly at merged-max+1, fit our count, dates monotonic; (4) exact-name first-segment fallback ONLY when the page's earliest air date sits within a year of our start (the namesake guard). Unlockable pages skip per page. Mid-run order-only alignment needs fractional separators or page top == our count.

*Why:* "List of Kingdom episodes" is the 2007 British drama; Slime's main page carried the Tensura Nikki spin-off; a page that numbered an insert overshoots by the inserts (Magus Bride S2).

- ruled Sean 2026-08-23 (data-pipeline §10 "Wikipedia episode-list locks (2026-08-23 s2)")
- layer **writer**
- enforced: [wiki-episodes-backfill.ts#lockAndMerge](../scripts/ingest/wiki-episodes-backfill.ts) · [wiki-episodes-backfill.ts#datesCompatible](../scripts/ingest/wiki-episodes-backfill.ts) · [wiki-episodes-backfill.ts#countAligned](../scripts/ingest/wiki-episodes-backfill.ts)
- **audit: none — automation backlog**
- witnesses: when-they-cry, kingdom, that-time-i-got-reincarnated-as-a-slime, the-ancient-magus-bride, rurouni-kenshin-2023, kinnikuman
- aliases: Wikipedia episode-list locks, episode-list locks, evidence-locked offsets, namesake guard, When They Cry case, Kingdom S6 lesson
- see: G43, G45, G46, source numbering translation, Ryuusui lesson, A-4

### G45 · Wikipedia episode fill is fill-only and bounded

Wikipedia fills only what is missing: '' titles and null air dates, creating rows for numbers we lack (through filterEpisodeRows, default type canon). AFL remains the title authority where it has real titles — a wiki title that disagrees with a non-empty stored title is NOT written, and more than 3 such conflicts per series files taxonomy_conflict "numbering offset suspected". Only numbers 1..aired are written, and a page family's max must fit our aired count (+2 lag) or the family flags instead of writing.

*Why:* Fill-only is how a lower-authority source can contribute without ever overwriting a higher one; the conflict counter turns title disagreement into an offset detector.

- ruled Sean 2026-08-23 (wiki-episodes-backfill.ts header; data-pipeline §11 script list)
- layer **writer**
- enforced: [wiki-episodes-backfill.ts](../scripts/ingest/wiki-episodes-backfill.ts)
- audit: `title_incomplete`
- aliases: fill-only, Wikipedia fill is fill-only, wiki fill gates
- see: G44, G5, P37

### G46 · Fractional rows are staged, then ruled, never dropped

Every Wikipedia fractional episode row (35.5-style) is staged durably into ingest_fractionals; each carries a disposition (excluded_recap / order_only / modeled) with its reasoning in the note once ruled, and an undisposed row is the fractional_unmodeled queue. sync-watch-order mirrors order_only rows into watch_order_entries idempotently (labels fill-only; entries whose fractional vanished are dropped).

*Why:* Non-main entries are NOTED so the UI/watch-order phase decides from data, never from memory (Sean 2026-08-23); fractional labels also PROVE a page shares our numbering space.

- ruled Sean 2026-08-23 (wiki-episodes-backfill.ts; data-pipeline §10 "Research-logged non-main entries")
- layer **writer**
- enforced: [wiki-episodes-backfill.ts](../scripts/ingest/wiki-episodes-backfill.ts) · [sync-watch-order.ts](../scripts/ingest/sync-watch-order.ts)
- audit: `fractional_unmodeled`
- aliases: fractional staging, fractional staging + disposition, ingest_fractionals
- see: G44, fractional ruling, research-logged non-main entries, watch-order entries

### G47 · Freshness map: one scheduled path per source, windowed

Every writing source has exactly one scheduled freshness path — a pg_cron → invoke_edge_refresh → edge function — with a per-function staleness window and a batch cap, plus its named event pulls; the edge functions are generated bundles of lib and run the same code as the scripts. The knobs are one-line cron edits and the per-function windows, re-evaluable freely.

*Why:* Cadence as built (ratified 2026-08-23, MU promoted 2026-08-24): refresh-anilist daily 08:10 UTC full batched sweep; refresh-afl hourly at :40, ≤20 stalest pages older than 6 days; refresh-afg daily 09:20 UTC, ≤25 stalest older than 13 days; refresh-mu daily 09:50 UTC, ≤20 stalest staged rows older than 7 days (the §11 "≤15" is stale — BATCH = 20). Event pulls: backfill.ts (AFL), chain walks/match (AniList), afg-backfill / afg-expansion / afg-extend / afg-continua-backfill (AFG), mu-backfill (MU), volumes-backfill on flags (Wikipedia).

- ruled Sean 2026-08-23 (data-pipeline §11 "The freshness map"; "Refresh cadence — IMPLEMENTED 2026-08-23, RATIFIED by Sean")
- layer **writer**
- enforced: [supabase/functions/_src/refresh-afl.ts#BATCH](../supabase/functions/_src/refresh-afl.ts) · [supabase/functions/_src/refresh-afg.ts#BATCH](../supabase/functions/_src/refresh-afg.ts) · [supabase/functions/_src/refresh-mu.ts#BATCH](../supabase/functions/_src/refresh-mu.ts) · [supabase/functions/_src/refresh-anilist.ts](../supabase/functions/_src/refresh-anilist.ts) · [supabase/migrations/20260823150000_refresh_cron.sql](../supabase/migrations/20260823150000_refresh_cron.sql) · [build-functions.ts](../scripts/ingest/build-functions.ts)
- audit: `afl_page_stale`
- aliases: freshness map, refresh cadence, the four crons
- see: G29, I34, G49, G50, G9, invariant 2

### G49 · Inline upkeep: derived writes ride the puller

A source's identity registration and derived writes happen INSIDE its regular puller (backfill + refresh) — never in a separate script someone must remember to run. A successful AFG chart sync registers the afg id and dismisses that slug's open 'afg' flags; refresh-mu recomputes latest_known, the frontier and the status cross-check on change; refresh-afg applies continua per page.

*Why:* A remembered script is a forgotten script; the cron must carry the whole rule (Sean 2026-08-22).

- ruled Sean 2026-08-22 (data-pipeline §11 new-source checklist step 4)
- layer **writer**
- enforced: [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [supabase/functions/_src/refresh-mu.ts](../supabase/functions/_src/refresh-mu.ts) · [supabase/functions/_src/refresh-afg.ts](../supabase/functions/_src/refresh-afg.ts)
- **audit: none — automation backlog**
- aliases: inline upkeep
- see: G50, G47, identity registry

### G50 · New-source checklist: repeatable mechanism or not at all

A new data source enters only through the same five steps: (1) a staging table ingest_<source>_* with raw payload jsonb + content hash + fetch metadata, service-role only, greedy; (2) identity registration FIRST into series_external_ids, collisions throw; (3) a rules layer — a ledger record naming what the source is authoritative for versus cross-check-only, with its gates; (4) inline upkeep inside the source's puller; (5) its row in the freshness map and the source roster. Anything else is a one-off and is refused.

*Why:* MangaUpdates and Wikipedia both entered this way; step 3's old "§10 table gets a row" is now a ledger record.

- ruled Sean 2026-08-22 (data-pipeline §11 "New-source checklist (Sean's ruling 2026-08-22: no one-offs, ever)"; the steps as they are run: docs/runbook.md §7. Also stood in the kit as backend B25 ("a new source enters through one checklist or not at all") from 2026-10-28 until 2026-12-08, when Sean ruled the kit's one-project principles back to their repos (claude-kit R30); this record is its one home now)
- layer **process**
- enforced: [docs/data-pipeline.md](../docs/data-pipeline.md)
- **audit: none — automation backlog**
- aliases: new-source checklist, no one-offs (sources), kit backend B25
- see: G49, G51, G47, G5, identity registry, invariant 8

### G51 · Staging keeps everything, raw HTML included

A staging table stores every pull's complete raw payload — including raw HTML / source text where the source is scraped — plus content hash and fetch metadata; promotion to canonical is a re-parse or migration over raw we already own, never a re-fetch, and no writer trims what it stages.

*Why:* The AFG re-fetch lesson: AFG pages carry between-season reading guidance in prose reserved for the IA/arc phase, and a parser fix must be re-applied from disk (S28). Rule-form of the "staging is greedy; canonical is deliberate" architecture fact.

- ruled Sean 2026-08-22 (data-pipeline §2 "Staging"; §11 new-source checklist step 1)
- layer **writer**
- enforced: [lib/mangaupdates.ts#MuSeries](../scripts/ingest/lib/mangaupdates.ts) · [afg-restage.ts](../scripts/ingest/afg-restage.ts)
- **audit: none — automation backlog**
- aliases: staging is greedy, greedy staging, AFG re-fetch lesson
- see: G28, G42, G50

### G52 · Canon-tier creation: chartless manga shows still enter

A manga-sourced show with no per-episode chart anywhere (~0% filler, so AFL never built a page and AFG has no filler chart) still enters the catalog: AniList supplies structure and totals through the ownership-guarded chain walk, episode typing defaults to canon through the spans-gap rule (no episode rows are fabricated), AFG's continua table supplies the end-frontier anchor where present, and MU picks the series up on its universal cycle. A show whose source has NO INSTRUMENT (a studio original, a visual novel, a game — T31) enters the same way, marked, and publishes only by an explicit ruling (P39). Since 2026-09-05 the creation path is THE SEED WRITER (lib/seed.ts#seedSeries, scripts/ingest/seed.ts — run from /discover after the dry-run recap, never from a standard heal): a `series` ruling in lib/rulings/discovery.ts is the durable provenance (I42), the walk / aggregate / planner are the ones every chain writer uses, and a seeded series lands STAGED (P39) until a classifier registers or a ruling publishes it.

*Why:* Ruled YES 2026-08-23 (§12.19c2) for SHY, Cells at Work ×2, Ranking of Kings, Chrono Crusade, Orient, Shaman King 2001; confirmed a standing rule 2026-08-25 (DRIFT-LIST A-9). The 2026-08-23 script (history/canon-tier.ts) was a fixed TARGETS list; the seed writer is its rostered form (2026-09-05, discovery step 3).

- ruled Sean 2026-08-23 (data-pipeline §12.19c2; docs/restructure/DRIFT-LIST.md §A A-9)
- layer **writer**
- enforced: [lib/seed.ts#seedSeries](../scripts/ingest/lib/seed.ts) · [seed.ts](../scripts/ingest/seed.ts) · [history/canon-tier.ts](../scripts/ingest/history/canon-tier.ts)
- audit: `pending_no_canon`, `title_incomplete`
- witnesses: shy, cells-at-work, ranking-of-kings, chrono-crusade, orient, shaman-king-2001
- aliases: canon-tier creation, canon-tier, A-9
- retired wording (P38): “whether it is the rostered creation path for NEW chartless shows is for the system census to find” · “Anime-original holds have no manga side and are deferred”
- see: G11, G12, G22, G39, base-type padding, ownership guard

### G53 · Ruled air dates: AIR_DATE_OVERRIDES, applied at every write

A research-ruled episode air date (2+ cited sources) lives ONLY in AIR_DATE_OVERRIDES and is re-applied inside filterEpisodeRows at every episode write — a bare DB update is clobbered by the next AFL refresh. Standing rows are asserted by assert-overrides.ts; a stored date that disagrees with a ruled one is a ruling_violation. Claims without a cited date never enter the map. A ruled value may be NULL: an episode with no Japanese broadcast (dragon-ball-z-kai's eight international-only rows) stores an honest gap (P6), never a foreign dub date. A row-content TRANSPOSITION carries the TITLE with the date (tanya 5/6, to-love-ru 9/10, blue-lock 15/16, durarara 37/38, initial-d 46-48, golden-kamuy 45/46, dbz-kai 128): ruled titles live in EPISODE_TITLE_OVERRIDES under the same gate, assert and audit (batch 19 wave 2, 2026-08-27).

*Why:* AFL inherits date errors: fist-of-the-north-star carried six wrong dates (ep 108 wore ep 112's) and ranma-1-2 ep 153 wore ep 158's, which faked an order deviation in the batch-17 re-anchor. First /add-rule exercise (2026-08-26): 7 cited rows; kinnikuman 90-119 / 38 / 87 and railgun ep 14 are dateless claims → batch-18 narrow task.

- ruled Sean 2026-08-25 (docs/system-evolution.md "Air-date override pass" (Sean's go); restructure T3.1 Per-episode ruling maps (dates, titles, types) MERGE entries for the same series per key — toMergedRecord, 2026-08-27: a batch may rule new rows on an already-ruled series, and a last-wins record silently dropped the earlier entry (golden-kamuy 45/46 vs 25-44; the healer count of ruled rows checked is the outcome check).)
- layer **writer**
- enforced: [lib/rulings/air-dates.ts#AIR_DATE_OVERRIDES](../scripts/ingest/lib/rulings/air-dates.ts) · [lib/rulings/episode-titles.ts#EPISODE_TITLE_OVERRIDES](../scripts/ingest/lib/rulings/episode-titles.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [assert-overrides.ts#main](../scripts/ingest/assert-overrides.ts)
- audit: `ruling_violation`
- witnesses: fist-of-the-north-star, ranma-1-2, dragon-ball-z-kai, saga-of-tanya-the-evil, golden-kamuy
- aliases: AIR_DATE_OVERRIDES, air-date overrides, air date override pass, ruled air dates, EPISODE_TITLE_OVERRIDES, ruled titles, row-content transposition, ruled NULL air date
- see: T6, R3, R20, G54

### G54 · Air-date order: a date a year out of order is withheld

Every episode writer walks its rows in number order through the air-date order gate (lib/airdate-order.ts): a stored date more than 365 days EARLIER than its predecessor names an outlier — the predecessor when it also jumped a year off its own past and the run resumes from the regressing row, else the regressing row when nothing continues from it — and the outlier's date is withheld (stored NULL, flagged airdate_withheld), never stored. When neither side can be named (a whole block changes era, or JP and US dates alternate) nothing is withheld and the row is reported. Ruled broadcast-order deviations live in AIRDATE_ORDER_ACK (whole series or an episode list, reason + cite) and are neither withheld nor reported; every other regression, shallow or deep, is the airdate_regression review queue. Episode 0 rows are outside the walk (N7). Corrected dates enter through G53.

*Why:* AFL inherits date typos a year or more out: gto ep 31 wore 2014-02-07 between two May-2000 rows, black-butler ep 31 a 2017 date in a 2010 run, fruits-basket ep 8 a 2017 date in the 2001 series; 92 regressions across 50 series when A-11 was searched. An honest gap beats a wrong date (P6), but haruhi's 2006 broadcast and Cowboy Bebop's TX-first-run sessions regress for real — the ruled map keeps those out of the gate. Second /add-rule exercise (2026-08-26): 10 standing dates withheld at heal. Threshold CONFIRMED at 365 by Sean the same day (Cursor concurring): the six rows regressing 351-359 d are a G53 queue, not a reason to retune the gate; the withheld ten get cited dates via G53, never a second mechanism.

- ruled Sean 2026-08-26 (docs/restructure/DRIFT-LIST.md A-11 (Sean: "I think I agree the a-11 proposal is good"); T4-GLOSSARY.md §6 step 1)
- layer **writer**
- enforced: [lib/airdate-order.ts#airdateOrderWalk](../scripts/ingest/lib/airdate-order.ts) · [lib/rulings/air-date-order.ts#AIRDATE_ORDER_ACK](../scripts/ingest/lib/rulings/air-date-order.ts) · [lib/resolve.ts#filterEpisodeRows](../scripts/ingest/lib/resolve.ts) · [assert-overrides.ts#assertAirdateOrder](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#airdate_regression](../scripts/ingest/audit-ui-truth.ts)
- audit: `airdate_regression`, `airdate_withheld`, `ruling_violation`
- witnesses: gto-great-teacher-onizuka, black-butler, fruits-basket, the-melancholy-of-haruhi-suzumiya, cowboy-bebop
- aliases: A-11, air-date order gate, airdate regression, airdate_regression, AIRDATE_ORDER_ACK, 365-day rule, air-date withheld, airdate_withheld
- see: G53, P6, N7, R1

### G55 · Series window: a row dated outside its series is not its row

A TV episode row dated more than 45 days before its series' start_date, or more than 400 days after a FINISHED series' end_date, is not that series' data — whatever page or source it came from. Every per-episode writer refuses such a row (title and date both, lib/wiki-identity.ts dateFit) and flags the series once; standing rows are the census class episode_date_off_window, which lists and never flips. Exempt by structure: episode-0 rows (N7) and rows whose format is not tv (T29). Ruled true deviations live in AIR_DATE_WINDOW_ACK (whole series or an episode list, reason + cite). A series whose end_date precedes its start_date is reported as a series-row fault, not windowed. Wikipedia page discovery tries the series' own year-disambiguated title forms before a plain namesake title.

*Why:* The wiki backfill found episode lists by NAME and merged a namesake's page: rurouni-kenshin-2023 rows 25-27 wore the 1996 series' titles and dates, beyblade-x 41-102 wore sixty-two rows of 2001 Beyblade, and the Ranking of Kings spin-off's ten rows wore the 2021 main series' first ten. A per-page year check existed inline in the script and still let these through (the offset-lock and continuity paths never saw it), and G54's order walk could not name an outlier because a whole block changed era. The durable form is a per-ROW predicate on the outcome (P5), in lib (P2), with the purge as a curated apply (batch19/apply-e2.ts) — the honest gap beats a borrowed title (P6).

- ruled Sean 2026-08-26 (scripts/ingest/research/batch19/PLAN.md E2 (Sean: "yep e2 go"); changelog §12.66)
- layer **writer**
- enforced: [lib/wiki-identity.ts#dateFit](../scripts/ingest/lib/wiki-identity.ts) · [lib/wiki-identity.ts#offWindowRows](../scripts/ingest/lib/wiki-identity.ts) · [lib/rulings/air-date-window.ts#AIR_DATE_WINDOW_ACK](../scripts/ingest/lib/rulings/air-date-window.ts) · [wiki-episodes-backfill.ts#dateFit](../scripts/ingest/wiki-episodes-backfill.ts) · [research/batch19/apply-e2.ts#PURGE](../scripts/ingest/research/batch19/apply-e2.ts) · [audit-ui-truth.ts#episode_date_off_window](../scripts/ingest/audit-ui-truth.ts)
- audit: `episode_date_off_window`
- witnesses: rurouni-kenshin-2023, beyblade-x, ranking-of-kings-the-treasure-chest-of-courage, the-melancholy-of-haruhi-suzumiya, fist-of-the-blue-sky
- aliases: series window, series-window gate, identity gate, namesake gate, namesake lesson, episode_date_off_window, AIR_DATE_WINDOW_ACK, E2, batch-19 E2, off-window
- see: G54, G53, G41, G44, G45, N7, T29, P6, P5

### G56 · Honest terminal: a covered MU pin is redundant, not a flag

When an MU frontier pin lands on a row that cannot take an anchor (A1 filler, A44 position-less), the series' honest terminal is the non-MU anchor on the last canon/mixed row at or before the pin episode (lib/honest-terminal.ts; A44 position-less rows are skipped — chrono-crusade 21). If that anchor already reaches MU's coverage chapter the pin is REDUNDANT: applyMuFrontier returns skipped_terminal, writes nothing, and closes its own open refusal flag of that shape. If it does not reach it, the G36 refusal stands and the flag is the research queue. The census lists an open refusal flag whose terminal already covers the pin (mu_pin_flag_redundant); the coverage audit counts the skips (mu_skipped_terminal). MU_FRONTIER_SUPPRESSED (G37) remains the per-series shape for pins wrong for reasons no gate can derive.

*Why:* MU's anime field names the LAST EPISODE of a studio ending ('Vol 11, Chap 59 (Original Ending EP 24-26)'), which is a filler row, so the G36 refusal re-filed claymore's flag #945 on every run even after batch 19 anchored ep 23 → 59 — the very terminal MU points at. Six open flags shared the shape; three were redundant on the day the rule landed (claymore 24 ← ep 23 → 59; rosario-vampire 26 ← ep 24 → 38; beelzebub 60 ← ep 59 → 121) and three remain honest refusals (zatch-bell 139: ep 138 → 211 is one short of 212; hellsing 13; slam-dunk 101). The batch-19 verifier named the P30 fix (claymore, item 'flag #945 is overstated').

- ruled Sean 2026-08-26 (scripts/ingest/research/batch19/verify/claymore.md; changelog §12.72 (the second post-wave-1 /add-rule))
- layer **writer**
- enforced: [lib/honest-terminal.ts#honestTerminal](../scripts/ingest/lib/honest-terminal.ts) · [lib/mu-frontier.ts#skipped_terminal](../scripts/ingest/lib/mu-frontier.ts) · [audit-manga-coverage.ts#mu_skipped_terminal](../scripts/ingest/audit-manga-coverage.ts) · [audit-ui-truth.ts#mu_pin_flag_redundant](../scripts/ingest/audit-ui-truth.ts)
- audit: `mu_pin_flag_redundant`, `mu_skipped_terminal`
- witnesses: hellsing, claymore, rosario-vampire, beelzebub, zatch-bell
- aliases: honest terminal, honest-terminal redundancy, covered pin, MU "EP N" pin, EP N pin, skipped_terminal, mu_pin_flag_redundant, claymore #945 class, pin already covered
- see: G36, G37, G31, A26, A1, A44, P30

### G57 · Row provenance: a writer deletes only rows it minted

Every episodes row names the writer that minted it (minted_by: afl | afg | wiki | stitch | anilist | manual; nullable until backfilled, no default). An episode writer never deletes a numeric range: it UPSERTS its rows by (series_id, number) — re-stamping minted_by in place when it takes over a number another writer minted (the source that carries a number owns it) — and then deletes ONLY its own rows, inside its translated range, whose number its payload no longer carries. A row nobody carries survives; an unstamped row is nobody and is never deleted. One shared write path (lib/minted.ts#syncMintedRows) for scripts and edges.

*Why:* resolveSeries, stitch and afg-expansion deleted a range and re-inserted their own rows, so a row another writer minted inside it died on the next cron: yu-gi-oh-5d-s 145 (the wiki backfill) was eaten by the crons of 2026-08-28 and its aired/total re-floored — caught only by the census contiguity check; the re-resolve-risk probe found four more series carrying such rows (dbz-kai 139, detective-school-q 19, kenichi 1-50, hayate 5-23).

- ruled Sean 2026-08-28 (changelog §12.84-§12.85; the batch-20 wave-4 deep probe; Sean + Cursor 2026-08-28 (minted_by not origin; nullable → backfill → NOT NULL; upsert + re-stamp, never delete-then-insert))
- layer **writer**
- enforced: [lib/minted.ts#syncMintedRows](../scripts/ingest/lib/minted.ts) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [stitch.ts](../scripts/ingest/stitch.ts) · [afg-expansion.ts](../scripts/ingest/afg-expansion.ts) · [audit-ui-truth.ts#row_minted_by_missing](../scripts/ingest/audit-ui-truth.ts)
- audit: `row_minted_by_missing`
- witnesses: yu-gi-oh-5d-s, dragon-ball-z-kai, detective-school-q, kenichi-the-mightiest-disciple, hayate-the-combat-butler
- aliases: row provenance, minted_by, a writer deletes only rows it minted, row_minted_by_missing, the 5D 145 lesson, no delete-then-insert
- see: N1, N11, N20, G44, A42, P5, P9, P34

### G58 · Budgeted edges: structural hash, deferral, closed run row

An edge refresh never does unbounded work: each invocation decides what changed BEFORE writing anything, processes the stalest work under an explicit budget (a count of re-derives and a wall-clock allowance inside the platform limit), stages every fetched payload (the raw refreshes for readers of staging) and defers what it could not resolve to the next run — a deferral is data, never a silent skip — and always closes its ingest_runs row. The change decision hashes the STRUCTURAL subset of a source payload — for AniList, media minus the metrics it recomputes continuously (averageScore, meanScore, popularity, favourites, trending, tag ranks, relation-node popularity; lib/anilist.ts#aniListStructural) — and compares it with the hash the series was last RESOLVED from (ingest_anilist_media.resolved_hash, stamped only by the resolvers for the media they read: lib/resolve.ts#stampResolved), never with staging's own hash: a restage therefore leaves a RESOLVE DEBT by construction, and anilist_resolve_debt lists any resolve input still in debt after a day (must be 0). The queue runs AIRING and UPCOMING series first, then the oldest resolve first (resolved_at — never series.updated_at, which the healers bump). One loop, two callers (lib/anilist-refresh.ts#refreshAniList): the edge under its budgets, scripts/ingest/refresh-anilist.ts without them — the catch-up after a restage or a query-shape change is a local run the same day (--all resolves every series once). A run still 'running' hours after it started was killed: heal-stuck-runs marks it, and run_stuck reads what is still open. A resolve the resolver HOLDS by rule (a page the site serves under another show's address, an empty page, a held adoption, a page under 60 % classified) is not debt: the resolver records the hold and its reason by the slug it was asked for (ingest_resolve_holds; lib/resolve.ts#stampHeld), anilist_resolve_held lists it, the daily run retries it and counts it apart, a hold not renewed in two days is debt again, and the next resolve of that slug ends it (2026-12-19, RM99).

*Why:* refresh-anilist died mid-invocation every day from 2026-08-24 to 09-03 (11 runs 'running' forever, fetched 0): it hashed the whole media object, so ~all 679 media read as changed and it re-resolved ~100 series until the edge wall clock killed it — a quiet outage the census could not see because no class read ingest_runs. The healer then found refresh-afl killed on four of ten days (20 pages at the 10 s crawl delay, about 191 s, against a ceiling measured on 2026-12-16 at 200 s: below). Sean 2026-09-03: 'did we ever address the edge function that was not firing correctly?' — the fix is a rule, not a restart. AMENDED 2026-09-06 (the airing writer fix, Sean with Cursor): the gate had compared fresh data with STAGING's hash, so anilist-restage (refetch + stage, no resolve) swallowed every change between a series' last resolve and the restage — one-piece's row read aired 1175 / next 2026-08-30 while staging said ep 1177 on 09-06; the queue sorted by series.updated_at, which the healers bump daily, so airing series went last; the Sep 5 query-shape change (relation-node startDate for G60) flipped every hash without a restage and the daily run deferred 327 of 367; and 53 seeded series with no AFL page and one component were skipped by the loop outright. One lib loop, resolved_hash, airing-first, a local catch-up, a violation class. THE CAUSE MEASURED 2026-12-16 (RM42; the function logs of refresh-afg's runs 4150, 4181 and 4239): the limit that ended these runs was not the 400 s wall clock. A handler that answered only when its work ended was answered 504 by the gateway at 150 s (the request idle timeout); the worker, then seen as idle, was retired early (EarlyDrop) at 200 s, about half the wall clock, so no edge run ever closed past 200 s (refresh-afl's longest 199.3 s), refresh-afl's 230 s budget could never fire, and refresh-afg, with no budget, died on 12-14, 12-15 and 12-16 with batches of 21 pages; CPU and memory were far under their limits. Since then lib/cron-auth.ts#cronHandler answers 202 at once and hands the work to the platform's background task (EdgeRuntime.waitUntil), which prevents the early retirement but not the 400 s wall clock, and logs a work that throws or answers ok: false, since no caller reads the response; and one budget, lib/edge-budget.ts#EDGE_TIME_BUDGET_MS (330 s, counted from the worker's boot as the wall clock is, so a call on a live worker defers sooner: the 400 s wall clock less one worst-case page, the 10 s host floor and a 20 s request timeout, and an allowance for the closing writes, less margin; edge-budget.test.ts holds the sum), is read before every page by refresh-afl, refresh-afg and refresh-mu: a page already started is never cut, the pages after it are deferred, and the run's note names the deferred count and the page errors, since the response body reaches no one.

- ruled Sean 2026-09-03 (docs/STATE.md awaiting-Sean item (§12.95 → §12.104); changelog §12.105)
- layer **writer**
- enforced: [lib/anilist.ts#aniListStructural](../scripts/ingest/lib/anilist.ts) · [lib/resolve.ts#aniListHash](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#stageAniList](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#stampResolved](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#stampHeld](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#clearHeld](../scripts/ingest/lib/resolve.ts) · [lib/anilist-refresh.ts#refreshAniList](../scripts/ingest/lib/anilist-refresh.ts) · [lib/anilist-refresh.ts#resolveInputsOf](../scripts/ingest/lib/anilist-refresh.ts) · [lib/anilist-refresh.ts#resolveOrder](../scripts/ingest/lib/anilist-refresh.ts) · [lib/anilist-refresh.ts#resolveDebt](../scripts/ingest/lib/anilist-refresh.ts) · [lib/anilist-refresh.ts#holdStands](../scripts/ingest/lib/anilist-refresh.ts) · [lib/anilist-refresh.ts#holdsCensus](../scripts/ingest/lib/anilist-refresh.ts) · [supabase/functions/_src/refresh-anilist.ts](../supabase/functions/_src/refresh-anilist.ts) · [refresh-anilist.ts](../scripts/ingest/refresh-anilist.ts) · [anilist-restage.ts](../scripts/ingest/anilist-restage.ts) · [supabase/functions/_src/refresh-afl.ts](../supabase/functions/_src/refresh-afl.ts) · [supabase/functions/_src/refresh-afg.ts](../supabase/functions/_src/refresh-afg.ts) · [supabase/functions/_src/refresh-mu.ts](../supabase/functions/_src/refresh-mu.ts) · [lib/edge-budget.ts#EDGE_TIME_BUDGET_MS](../scripts/ingest/lib/edge-budget.ts) · [lib/edge-budget.ts#budgetSpent](../scripts/ingest/lib/edge-budget.ts) · [lib/cron-auth.ts#cronHandler](../scripts/ingest/lib/cron-auth.ts) · [heal-stuck-runs.ts](../scripts/ingest/heal-stuck-runs.ts) · [audit-ui-truth.ts#run_stuck](../scripts/ingest/audit-ui-truth.ts) · [audit-discovery.ts#anilist_resolve_debt](../scripts/ingest/audit-discovery.ts) · [audit-discovery.ts#anilist_resolve_held](../scripts/ingest/audit-discovery.ts)
- audit: `run_stuck`, `anilist_resolve_debt`, `anilist_resolve_held`
- witnesses: refresh-anilist (2026-08-24 → 09-03), refresh-afl (2026-08-29, 08-30, 09-01), one-piece (2026-09-06: row aired 1175 vs staging 1177 after the Sep 3 restage), the Sep 5 query-shape flip (367 changed, 327 deferred), refresh-afg (2026-12-14, 12-15, 12-16: runs 4150, 4181, 4239, a 504 at +150 s and EarlyDrop at +200 s)
- aliases: budgeted edge, structural hash, volatile fields, edge wall clock, run_stuck, deferred not skipped, the refresh-anilist lesson, aniListHash, time budget, resolved_hash, resolve debt, anilist_resolve_debt, airing-first queue, refreshAniList, stampResolved, the catch-up, the airing writer fix
- retired wording (P38): “leaves what it could not reach UNSTAGED so it leads the next run”
- see: G44, P3, P4, P5, P20, G51

### G59 · The mint rule: who creates the grid when AFL has nothing

When AFL has nothing for an entry (no page, an empty page, a page held sparse), the episode grid is minted by exactly one ruled writer, never by a research apply script and never by the display: (A) the WIKI writer from the episode list its finder locates (the standing path — shy, 24 rows minted 2026-09-04); (B) the WIKI writer from a RULED page when the finder fails (lib/rulings/wiki-pages.ts — a namesake wins the search: orient's finder returned the 1987 TMNT seasons, refused by G55; a franchise-numbered list wins over the show's own table: code-black); (C) the MANUAL writer from a RULED grid (lib/rulings/minted-grids.ts, rows with title / air date / type and the source cited; the mint-grids healer asserts them) when no page exists (shounan-junai-gumi: a 5-episode OVA with a sparse-held AFL page and no wiki list). Rows minted on paths A / B take the canon-tier default type on insert and the T6 map asserts afterward; only path C carries a ruled type per row. Every minted row carries minted_by (wiki | manual) and G57 governs its deletion; G55 identity and the alignment gates apply on every path; filterEpisodeRows gates the rows. A42's synthesized row remains the display's LAG fallback (an anchor ahead of AFL by an episode), not a source of rows: an entry with anchors and zero rows and no ruled minter is grid_unminted. The mint rule unblocks DISPLAY (rows exist to hang types, titles and dates on); it does not create anchors (those already landed as anchor_without_row). The type PROVENANCE is a census queue, never a fourth type: a wiki-minted row with no AFL classification and no T6 ruling is listed at series grain as type_default_unclassified (typing owed) until AFL restamps or T6 covers it; the per-row provenance column is the queued sidecar before the UI pass. AMENDED 2026-09-07 (§12.152 — the C1 / C2 owed rows: re-zero 51-79, Ace act II 53-65, gits-2026 1-9): the wiki writer has a --dry-run (P40: a writer that mints rows prints every lock and every planned row first; the event run is never assumed safe without it) and four evidence locks/guards, each with its witness — (1) the FINDER searches every title variant (the two year-disambiguated forms had held the only two search slots; re-zero's native title, the one the search resolves, sat fifth) and an ALL-CAPS AniList title also tries Wikipedia's casing (titleCased — 'THE GHOST IN THE SHELL' → 'The Ghost in the Shell (2026 TV series)'; MediaWiki titles are case-sensitive past the first letter); (2) a list page's {{Main|…}} season sub-articles and section transclusions are walked like transclusions (extractMainArticles — 'List of Re:Zero episodes' holds only the OVA / shorts table itself and points at 'Re:Zero season 3 / 4'); (3) the COMPANION-TABLE GUARD on the date-vote lock: dates prove a row only when the titles do not contradict it — over the date-matched rows where both sides carry a title, more disagreements than agreements refuses the page (re-zero's weekly shorts aired the same days as season 2: 50 date votes for +14, 23 of 23 titles disagreeing — a wrong lock the dry run caught); (4) the FAMILY-OFFSET CARRY: a franchise numbers its season sub-pages in ONE family space ('Ace of Diamond Act II season 2' runs 179-191, our act II tops at 52) — a skipped page whose numbering continues a locked sibling's (pmin = its top + 1) takes the sibling's PROVEN offset, and must still land where our rows end, fit our count and continue the dates; no locked sibling, no carry. Component labels with word ordinals ('Second Season') name their season like the digit forms. Evidence, never a guess: every lock still runs under G55's date gate.

*Why:* orient (2 anchors) and cells-at-work-code-black (13 anchors, a reorder zone) sat with ZERO rows for two weeks — AFL's pages were empty and the wiki writer's finder could not locate their lists; the display synthesized rows from the anchors (A42) and every census read anchor_without_row. Cursor's naming fix (2026-09-04): G57 says who may DELETE a row; this is who may CREATE the grid — a new rule, not an amendment. Sean ruled the lane 2026-09-04.

- ruled Sean 2026-09-04 (docs/STATE.md awaiting-Sean item (4) 2026-09-02 → §12.109)
- layer **writer**
- enforced: [lib/rulings/wiki-pages.ts#WIKI_PAGES](../scripts/ingest/lib/rulings/wiki-pages.ts) · [lib/rulings/minted-grids.ts#MINTED_GRIDS](../scripts/ingest/lib/rulings/minted-grids.ts) · [wiki-episodes-backfill.ts](../scripts/ingest/wiki-episodes-backfill.ts) · [lib/wikipedia.ts#findEpisodePages](../scripts/ingest/lib/wikipedia.ts) · [lib/wikipedia.ts#extractMainArticles](../scripts/ingest/lib/wikipedia.ts) · [lib/wiki-identity.ts#titleCased](../scripts/ingest/lib/wiki-identity.ts) · [mint-grids.ts](../scripts/ingest/mint-grids.ts) · [audit-ui-truth.ts#grid_unminted](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#type_default_unclassified](../scripts/ingest/audit-ui-truth.ts)
- audit: `grid_unminted`, `anchor_without_row`, `type_default_unclassified`
- witnesses: orient, cells-at-work-code-black, shounan-junai-gumi, shy, re-zero-starting-life-in-another-world, ace-of-the-diamond-act-ii, ghost-in-the-shell-2026
- aliases: the mint rule, who mints the grid, grid minting, ruled wiki page, WIKI_PAGES, MINTED_GRIDS, manual grid, grid_unminted, AFL has nothing, wiki writer dry run, family-offset carry, companion-table guard, the finder searches every variant, titleCased, extractMainArticles, season sub-articles
- see: G57, G55, A42, N13, P2, P9

### G60 · Rankings are a reader: a ranked queue, never authority

AniList's ranked lists are a READER of an existing source, never a fifth source (G50 applies where it applies — a staging table, a rule record, inline upkeep, a freshness-map row — and no new website). Eleven lists (lib/rankings.ts#LISTS) — a PARTITION of AniList's source enum (T31): airing / upcoming / all-time popular for the MANGA family (the mapping census, untouched: top 500), the NOVEL family (top 200) and the OTHER family (originals and their kin, top 200 — never a general top 500, never originals-only), plus trending (any source) and MANGA-FIRST (the most popular manga and their ADAPTATION anime) are SNAPSHOT into ingest_anilist_rankings as greedy staging (G51), one snapshot per list per run, kept as history so a title climbing is itself a signal; the weekly bundle refresh-discovery (pg_cron, Sunday 10:30 UTC; budgeted, G58; a deferred list leads the next run) and discovery-stage.ts --rankings are its two forms, both the same lib. The census reads the LATEST snapshot of every list into ONE queue, seed_candidate: media no series owns (I21) and no halo edge reaches (a related title is the halo's row, I42), series-shaped, not source ORIGINAL (no instrument, T25), collapsed to its chain head (a later season of an unowned chain names its prequel as the head), scored by PRODUCT FIT — popularity × a still-publishing source (×1.5) × far more to read than adapted (×1.25) × airing (×1.2) or announced (×1.1) — a documented, re-tunable derivation, and franchise-shaped (every seed is a new IP; anything with a relation to the catalog belongs to the halo). A rank is the SORT KEY of the queue: never standing, never chapter math, never a mint — promotion is a `series` ruling and the seed writer at a /discover sitting (the recap's --scope seed table), and a seeded series lands STAGED (P39).

*Why:* Measured 2026-09-05 (PROPOSAL.md §0): the catalog held 3 of the 56 manga-sourced shows airing that week, 1 of 29 announced for the next season, and 293 of the top 500 manga-sourced TV / ONA — existence itself was borrowed from AFL's page list. Sean's value proposition: no cohesive source of truth exists; mangaMapper seeds first and the classifiers attach later (I44). Cursor's framing kept: top 500 is the third engine, not the first — the airing list is the product edge and it is small; the halo (I42) comes first because it is free. The product-fit score is the correction to raw popularity: Tower of God (600+ chapters, one season adapted) outranks Horimiya (finished at 122, mostly adapted) for a reading-continuation product. The fifth bundle was chosen over a mode knob because invoke_edge_refresh posts an empty body to a named function — one function, one job, one budget (P3 amended to 'every bundle').

- ruled Sean 2026-09-05 (scripts/ingest/research/discovery/PROPOSAL.md v2.2 §3 (the seed engine) and §9 row 6; Sean's go 2026-09-05 ('Step 4 can start'); the AniList schema introspected 2026-09-05)
- layer **writer**
- enforced: [supabase/migrations/20260905160000_anilist_rankings.sql](../supabase/migrations/20260905160000_anilist_rankings.sql) · [lib/rankings.ts#LISTS](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#snapshotRankings](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#seedCandidates](../scripts/ingest/lib/rankings.ts) · [lib/rankings.ts#productFitScore](../scripts/ingest/lib/rankings.ts) · [lib/anilist.ts#pageMedia](../scripts/ingest/lib/anilist.ts) · [supabase/functions/_src/refresh-discovery.ts](../supabase/functions/_src/refresh-discovery.ts) · [discovery-stage.ts](../scripts/ingest/discovery-stage.ts) · [audit-discovery.ts#seed_candidate](../scripts/ingest/audit-discovery.ts) · [research/discovery/recap.ts](../scripts/ingest/research/discovery/recap.ts)
- audit: `seed_candidate`
- witnesses: trigun-stampede, konosuba-an-explosion-on-this-wonderful-world, kakegurui
- aliases: rankings, the rankings reader, AniList rankings, ingest_anilist_rankings, seed_candidate, the seed queue, seed engine, product fit, productFitScore, the score, refresh-discovery, the fifth bundle, weekly discovery, LISTS, snapshotRankings, seedCandidates, manga-first, popularity is a sort key, rank is a sort key, top 500
- retired wording (P38): “airing / upcoming novel-sourced, all-time popularity top 500 manga and top 200 novel, trending, and MANGA-FIRST”
- see: I42, I43, I44, P39, G51, G47, G58, G50, R4, I21, T25, P3

### G61 · A resolved stamp covers the source status and the totals

A series' stored source status (series.manga_status) is what mangaStatusFor gives for the manga node staged for it, on every path that marks the series resolved, and its chapter and volume totals (total_chapters, total_volumes) are derived from that node on every such path. The full resolve and aggregate pick the node and write the totals as each did before: resolveSeries writes all four fields (both totals and both start fields) from its own pick through applyScope then ruledChapterSpace, and aggregate writes the totals through ruledChapterSpace and sets the start fields empty. A path that keeps the row's manga reads it again as the node on the head's staged relation edges (the row's anilist_id) whose id is the row's manga_anilist_id, before it stamps: refreshStitchedVolatile and the stitched branch of resolveSeries through lib/resolve.ts#standingSourceWrite (the status and both totals), rekeySeries through lib/rulings/source-kinds.ts#stagedSourceStatus (the status). A ruled status holds over staging on every path (T32). Where the stored manga id is not on the head's edges, or the head is not staged, the lookup cannot tell: the two stitched paths and heal-source-status leave the stored values as they are, and rekeySeries refuses the row whole (it throws, so nothing is written). On the two stitched paths and in heal-source-status the totals are the node's chapters and volumes through scopeFields (applyScope's pure part) then ruledChapterSpace, field by field; a total the node does not hold is never written over a stored number, and manga_start_volume and manga_start_chapter are never touched (P6). A stored status that staging contradicts is a violation (source_status_drift), a row the lookup cannot tell a queue (source_status_untold), a total the writer would change a listing (source_totals_drift); heal-source-status repairs the status and the totals apart (--status-only leaves the totals out), its dry run read first.

*Why:* 2026-12-15: six series stored 'publishing' while the manga staged for them read FINISHED or CANCELLED (Witch Watch, The Summer Hikaru Died, High School of the Dead, Sakamoto Days, Seraph of the End, In the Clear Moonlit Dusk). lib/anilist-refresh.ts#resolveInputsOf sends a series with no AFL page, or more than one ranged component, to refreshStitchedVolatile, which wrote the aired and total episodes, dates, status and metrics and never manga_status, then stamped the components resolved (G58), so the refresh saw no debt and never queued the series again; the stitched branch of resolveSeries did the same. The chapter and volume totals had the same gap (five of the six stored none where staging held them); I said yes the same day to the same fix filling them, after its own dry run.

- ruled session 2026-12-15 (the session's brief for builder S, 2026-12-15 (the rule's words; CANCELLED -> discontinued on my yes of the same day))
- layer **writer**
- enforced: [lib/rulings/source-kinds.ts#stagedSourceStatus](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/source-kinds.ts#stagedMangaNode](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/rulings/source-kinds.ts#sourceStatusWrite](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/resolve.ts#stitchedVolatileUpdate](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#refreshStitchedVolatile](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#resolveSeries](../scripts/ingest/lib/resolve.ts) · [lib/chain.ts#rekeySeries](../scripts/ingest/lib/chain.ts) · [lib/rulings/source-kinds.ts#stagedSourceStatusDrift](../scripts/ingest/lib/rulings/source-kinds.ts) · [lib/resolve.ts#stagedTotals](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#stagedTotalsDrift](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#totalsWrite](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#standingSourceWrite](../scripts/ingest/lib/resolve.ts) · [lib/resolve.ts#scopeFields](../scripts/ingest/lib/resolve.ts) · [heal-source-status.ts](../scripts/ingest/heal-source-status.ts) · [lib/source-status-heal.ts#healSourceStatus](../scripts/ingest/lib/source-status-heal.ts) · [audit-ui-truth.ts#source_status_untold](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#source_status_drift](../scripts/ingest/audit-ui-truth.ts) · [audit-ui-truth.ts#source_totals_drift](../scripts/ingest/audit-ui-truth.ts)
- audit: `source_status_drift`, `source_status_untold`, `source_totals_drift`
- witnesses: Witch Watch, The Summer Hikaru Died, High School of the Dead, Sakamoto Days, Seraph of the End, In the Clear Moonlit Dusk (2026-12-15: stored publishing over a FINISHED or CANCELLED manga), scripts/ingest/lib/resolve-volatile.test.ts
- aliases: stored source status follows staging, source status on every refresh path, stagedSourceStatus, sourceStatusWrite, stitchedVolatileUpdate, the volatile path writes the source status, a stamp hides a field it did not write, source_status_drift, source_status_untold, source_totals_drift, the totals writer, standingSourceWrite, --status-only
- retired wording (P38): “the stored value is left alone, never a default written over it” · “are what the full resolve would store from that node (its chapters and volumes through applyScope's pure part, scopeFields, then ruledChapterSpace, field by field), on every path that marks the series resolved”
- see: G58, T22, T32, P6, P2, P5

## V — Volumes & boundaries

### V1 · Monotonic starts, or the row is not data

Volume-boundary chapter starts must strictly increase with volume number. At parse time a volume whose start is ≤ the previous kept start is a parse artifact: it is DROPPED, the remaining rows re-close around the gap, and the dropped rows are returned so the caller flags the manga for research. A slightly coarser self-consistent table beats a precise-looking contradictory one.

*Why:* Sailor Moon 'v3: chs 10-3' (Sean 2026-08-24): every boundary's end derives from the next start, so one mis-parsed start mislabels the volume of every later chapter. 29 rows across 11 manga were live.

- ruled Sean 2026-08-24 (data-pipeline §11 'Volume boundaries: monotonic starts, or the row is not data')
- layer **writer**
- enforced: [lib/wikipedia.ts#boundariesWithDrops](../scripts/ingest/lib/wikipedia.ts) · [volumes-backfill.ts#main](../scripts/ingest/volumes-backfill.ts)
- audit: `boundaries_degenerate`
- witnesses: sailor-moon, urusei-yatsura
- aliases: monotonic-start gate, MONOTONIC-START rule, monotonic boundaries, monotonic starts, Sailor Moon v3 report, Sailor Moon "v3: chs 10-3"
- see: V2, V3, V6

### V2 · Stored-boundary heal: max-weight increasing subsequence

Over stored boundary rows the healer keeps the maximum-weight strictly-increasing subsequence of chapter_start (research rows weigh 1000 and are never dropped; a self-degenerate row loses ties), re-closes ONLY broken ends (degenerate, overlapping, or null-with-successor — a valid end before a fractional neighbour is left alone), and nulls a degenerate FINAL volume. When the coherent run is a minority of the table and no research rows exist, the whole table is WIPED so the ratio fallback takes over (flag boundary_parse_unusable); otherwise flag boundary_parse_artifact so research can restore the true starts.

*Why:* A greedy scan picks the wrong row; Urusei Yatsura's 12-volume table was wholesale garbage and wiped; Tokyo Ghoul :re v3 ending at 31 before 31.5 is a valid end.

- ruled Sean 2026-08-24 (heal-volume-boundaries.ts header; data-pipeline §11 'Volume boundaries: monotonic starts' (healer clauses))
- layer **writer**
- enforced: [heal-volume-boundaries.ts#main](../scripts/ingest/heal-volume-boundaries.ts)
- audit: `boundaries_degenerate`
- witnesses: sailor-moon, fairy-tail, tokyo-ghoul-re, beelzebub, urusei-yatsura, hajime-no-ippo
- aliases: heal-volume-boundaries, boundary heal, Ippo v61 partial-boundary principle, Urusei Yatsura wipe
- see: V1, V3, V5, sliver rule

### V3 · Boundary-aware volumes everywhere; ratio only as fallback

EVERY chapter→volume readout prefers a real print boundary (the volume_boundaries row containing the chapter). The ratio estimate — clamp(ceil(chapter × total_volumes / total_chapters), 1, total_volumes) — applies only when no boundary covers the chapter and both totals exist; otherwise the volume is null (an honest no-volume readout). An estimated row must never contradict a curated neighbour's volume.

*Why:* Kenshin ep 29 showed ratio vol 6 beside the anchor's real vol 7 (Sean 2026-08-23). DRIFT: the ratio fallback has three implementations — mapping.ts#chToVol (startVol + floor((ch−startCh)/perVol), scope-aware), assemble.ts#volumeFor (ceil, not scope-aware) and a hand copy in audit-ui-truth.ts.

- ruled Sean 2026-08-23 (data-pipeline §10 'Boundary-aware volumes everywhere')
- layer **display**
- enforced: [src/lib/mapping.ts#chToVol](../src/lib/mapping.ts) · [src/data/catalog/assemble.ts#volumeFor](../src/data/catalog/assemble.ts) · [audit-ui-truth.ts#volumeFor](../scripts/ingest/audit-ui-truth.ts)
- audit: `ok_no_volume`
- witnesses: rurouni-kenshin
- aliases: boundary-aware volumes, boundary-aware volumes everywhere, volume ratio fallback, chToVol, Kenshin ep-29 wobble
- see: V1, V2, V4, V7, invariant 4

### V4 · Partial boundary tables never stand in as totals

publishedVolumes (the boundary count) substitutes for a null total_volumes ONLY when the boundary table is complete from the manga's scope start (some boundary has chapter_start ≤ manga_start_chapter ?? 1). A lone research row must never masquerade as '1 volume total' and clamp every readout to v1.

*Why:* hajime-no-ippo's single research row (v61: 552-561) collapsed every volume readout to v1 (2026-08-24).

- ruled session 2026-08-24 (data-pipeline §11 'Partial boundary tables never stand in as totals (the Ippo v61 lesson, 2026-08-24)'; §12.37)
- layer **display**
- enforced: [src/data/catalog/assemble.ts#toAnimeSeries](../src/data/catalog/assemble.ts)
- **audit: none — automation backlog**
- witnesses: hajime-no-ippo
- aliases: Ippo v61 lesson, partial boundary tables never stand in as totals, published-volume stand-in completeness, publishedVolumes
- see: V2, V3

### V5 · Boundaries come from the manga's OWN page

A manga's Wikipedia boundary rows must come from a page that names THAT manga: the manga's own title leads the page search (anime title as fallback) and a search hit requires title-token overlap with the manga's titles/synonyms; a page whose parse repeats or backs up volume numbers is a franchise/disambiguation page and is skipped; a manga whose page family no longer qualifies loses its stale wikipedia rows. Wikipedia rows are full-replaced per ingest; research rows are never touched.

*Why:* Sixteen manga carried boundaries from other series' pages (Slime ← Cells at Work!, Made in Abyss ← Claymore, …) and Dragon Ball's came from the Z list in Viz's restarted numbering — pre-08-24 search matches never healed.

- ruled session 2026-08-23 (data-pipeline §10 'Volume-boundary identity + numbering space (2026-08-23 s2)'; §12.17)
- layer **writer**
- enforced: [volumes-backfill.ts#main](../scripts/ingest/volumes-backfill.ts)
- audit: `boundaries_wrong_page`
- witnesses: that-time-i-got-reincarnated-as-a-slime, made-in-abyss, dragon-ball, my-dress-up-darling, relife
- aliases: volume-boundary identity, volume-boundary identity + numbering space, Slime ← Cells at Work class, Made in Abyss ← Claymore class, title-token overlap gate
- see: V6, V7, our slug is identity

### V6 · Boundaries stay inside the manga's numbering space

For a FINISHED manga with a known total, Wikipedia boundary rows past the total are TRIMMED and the last kept row closes at the total; a table with fewer than 2 volumes, or whose last start exceeds total + 50, flags instead of standing (the exceed-totals flag). Research-tier rows may carry volumes a page cannot and close the last wiki row at their first chapter − 1. A researched table is ruled in lib/rulings/volume-tables.ts and written by one writer, lib/volume-research-write.ts: the table is checked before it is planned (V1's rising starts, V9's ends, a closed manga's last volume at its N35 total), a whole table (from volume 1) is refused where the manga holds Wikipedia rows or a row of another source (a ruled table does not replace a page's table); a patch (`patch: true`) names only the volumes a page does not hold, checked against the manga's other rows, and the Wikipedia writer leaves its volumes alone; a stored research row that differs is replaced held to its stored values, and the apply writes exactly the dry run's plan, compare-and-set, under one run.

*Why:* Shared pages list sequels: Cardcaptor + Clear Card, Rosario Season II and Tokyo Ghoul :re ran past their manga's end; Dragon Ball's research rows (v17-42) carry what the Z list restarts. Amended 2026-12-19 (RM99 call 6, Sean's yes): volumes came only from Wikipedia's chapter lists, so a manga with no list had no table and its positions lost their volume (Soul Eater Not!'s episode 12 lost its "vol 5" in §12.194); the research rows stood by batch scripts' own inserts, their maps in the scripts (P2, P10).

- ruled session 2026-08-23 (data-pipeline §10 'Volume-boundary identity + numbering space (2026-08-23 s2)' (numbering-space clauses))
- layer **writer**
- enforced: [volumes-backfill.ts#main](../scripts/ingest/volumes-backfill.ts) · [lib/volume-research-write.ts#planVolumeTables](../scripts/ingest/lib/volume-research-write.ts) · [lib/volume-research-write.ts#volumeTableProblems](../scripts/ingest/lib/volume-research-write.ts) · [lib/volume-research-write.ts#volumePatchProblems](../scripts/ingest/lib/volume-research-write.ts) · [lib/volume-research-write.ts#applyVolumeTablePlan](../scripts/ingest/lib/volume-research-write.ts) · [lib/rulings/volume-tables.ts#VOLUME_TABLES](../scripts/ingest/lib/rulings/volume-tables.ts)
- audit: `boundaries_beyond_total`
- witnesses: cardcaptor-sakura, cardcaptor-sakura-clear-card, rosario-vampire, tokyo-ghoul, dragon-ball, soul-eater-not
- aliases: boundary numbering space, exceed-totals flag, finished-total trim
- retired wording (P38): “a manga that holds Wikipedia rows, or a row of another source, is refused”
- see: V1, V5, V7, V9, N22, N35

### V7 · Continua boundaries write absent-only

A continua-derived volume boundary (continue-from volume's collected range) is written only when no boundary exists for that (manga, volume); an existing Wikipedia-staged boundary that disagrees is never overwritten — it files a count_mismatch flag ('verify which edition'). A continua pin with null volume writes no boundary. The boundary is stored under source 'afg-continua', its own tier's name; volumes-backfill never deletes it, a Wikipedia row at its volume is not written over it, and a later held row closes Wikipedia's last volume only where its end is open, never into an inverted range and never over a stated end (each disagreement flags under its own condition, boundary_disagrees). Rows stored before 2026-12-12 under the default name are relabelled by heal-continua-boundary-source.ts where the staged continua proves them AFG's.

*Why:* Wikipedia and manual research stay co-verifiers; AFG's volume range is a cross-check, not the volume source (§12.52: ok_full 234→231 was a class shuffle, not a regression). Amended 2026-12-12 (RM58 fix 2): the insert named no source, so the column default stored it as wikipedia and the next volumes-backfill deleted it with the Wikipedia rows.

- ruled Sean 2026-08-23 (data-pipeline §10 'AFG continua source (Sean's full-source ruling 2026-08-23)' (boundaries clause); §12.52)
- layer **writer**
- enforced: [lib/anchors.ts#applyContinua](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#CONTINUA_BOUNDARY_SOURCE](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#boundariesBesideHeld](../scripts/ingest/lib/anchors.ts) · [volumes-backfill.ts#boundariesBesideHeld](../scripts/ingest/volumes-backfill.ts) · [volumes-backfill.ts#closeLastWikiVolume](../scripts/ingest/volumes-backfill.ts) · [heal-continua-boundary-source.ts#continuaBoundaryRelabels](../scripts/ingest/heal-continua-boundary-source.ts)
- **audit: none — automation backlog**
- aliases: boundaries write absent-only, continua boundary write
- see: V5, V6, V8, AFG continua source, invariant 7

### V8 · Volumes-staleness event

When the highest derived anchor chapter passes the last known volume-boundary start by more than VOLUME_STALE_MARGIN (20 chapters), syncAnchors files a 'wikipedia' count_mismatch flag on manga:<id> asking for a volumes re-ingest. The validation tier is event-driven, never scheduled — this flag is how it gets its events. No flag is filed when nothing was written.

*Why:* Wikipedia chapter lists are static once printed; only anchor progress past the table tells us a new volume exists.

- ruled session 2026-08-23 (data-pipeline §11 refresh cadence 'refresh-afg' bullet; freshness map row 'Wikipedia')
- layer **writer**
- enforced: [lib/anchors.ts#VOLUME_STALE_MARGIN](../scripts/ingest/lib/anchors.ts) · [lib/anchors.ts#syncAnchors](../scripts/ingest/lib/anchors.ts) · [volumes-backfill.ts#main](../scripts/ingest/volumes-backfill.ts)
- **audit: none — automation backlog**
- aliases: volumes-staleness event, VOLUME_STALE_MARGIN, event-driven validation tier
- see: V5, V7

### V9 · A volume spans its start to the next volume's start − 1

A Wikipedia volume boundary N spans [its first chapter start .. the next volume's first start − 1]; the final volume stays open (null end). A boundary's end is therefore derived, never parsed — which is why a single bad start corrupts every later row (V1).

*Why:* The derived-end shape is what makes the monotonic-start gate necessary and what the heal re-closes.

- ruled session 2026-08-23 (lib/wikipedia.ts header / boundariesWithDrops)
- layer **writer**
- enforced: [lib/wikipedia.ts#boundariesWithDrops](../scripts/ingest/lib/wikipedia.ts)
- audit: `boundaries_degenerate`
- aliases: boundary span definition, volume span
- see: V1, V2

### V10 · A verdict's volume is the END chapter's volume

The volume on a research anchor is the volume of its END chapter, read from the boundaries in the context file; only when the context carries none does the agent read Wikipedia's chapter list. A verdict volume that disagrees with stored Wikipedia boundaries WARNs at apply.

*Why:* Consistent across the batch-14..17 protocols; the apply order guard cross-checks it.

- ruled session 2026-08-23 (batch-14 PROTOCOL 'What to research')
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: volume = END's volume, verdict volume
- see: V3, full-record protocol, A18

### V11 · Anchor volume = the boundary table's volume for its chapter

For every anchor whose manga has a boundary table, the table's volume for the anchor's chapter must equal the stored volume; a disagreement means the anchor is in the WRONG CHAPTER SPACE (a migration that missed rows, a +1 edition, a count space) or carries a stale volume — either way a value that renders wrong. Only table-derived volumes count (never the ratio fallback); a NULL stored volume is not a mismatch (ok_no_volume). Every hit is a triage fork for Sean — the anchor's space or the table's — never auto-repaired. AMENDED 2026-09-06 (the consolidate after wave 6): every anchor WRITER derives the volume at write through the one derivation (lib/anchors.ts#volumeAtWrite → lib/volumes.ts#volumeForChapter) — before this the AFG / continua writers left it NULL and the healer re-filled 1385 rows in a day (one-piece 1029) after every refresh; the healer now converges to 0 and a re-derive means the TABLE changed.

*Why:* Batch 17's saint-seiya rows 43-72 were applied in Wikipedia's phantom +1 space AFTER the one-shot N22 migration had run (guarded on a sentinel, retired to history/ — P34), and nothing compared an anchor with its own table: seven rows sat outside their volume range for two days and ep 43 → 30 named 'Gemini's Labyrinth' for the Taurus duel. The class caught what no gate could, and it is the outcome proof for any future space migration (marker-keyed, P5).

- ruled Sean 2026-08-27 (scripts/ingest/research/batch20/verify/saint-seiya-knights-of-the-zodiac.md; WAVE2-RECOVERY §THE DECISIONS 1; changelog §12.80)
- layer **writer**
- enforced: [lib/anchors.ts#volumeAtWrite](../scripts/ingest/lib/anchors.ts) · [heal-anchor-volumes.ts](../scripts/ingest/heal-anchor-volumes.ts) · [audit-ui-truth.ts#anchor_volume_mismatch](../scripts/ingest/audit-ui-truth.ts)
- audit: `anchor_volume_mismatch`
- witnesses: saint-seiya-knights-of-the-zodiac
- aliases: anchor volume mismatch, anchor_volume_mismatch, volume vs table, wrong chapter space by volume, seiya +1 space witness
- see: N22, V6, V10, V3, P5, P34

## R — Research protocol

### R1 · Research first — nothing reaches Sean unresearched

Flags and source disagreements are never presented to Sean as raw numbers. Web research (search, wikis, community threads) runs FIRST; what reaches Sean is a cited verdict he can evaluate in one read — what the episode actually adapts, which source was right and why, links.

*Why:* Beelzebub's "disagreement" was a cancelled-ending rearrangement neither source captured; HxH's chart cell counted a one-scene gag reference as coverage. Both were decisive in one web pass.

- ruled Sean 2026-08-23 (data-pipeline §11 research tier; CLAUDE.md hard invariants #5)
- layer **process**
- enforced: [CLAUDE.md](../CLAUDE.md) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- witnesses: beelzebub, hunter-x-hunter
- aliases: invariant 5, hard invariant 5, research-first rule, RESEARCH-FIRST rule, Sean's accuracy directive, nothing reaches Sean unresearched
- see: R2, R3, R5

### R2 · Ties and oddities escalate to research, never to precedence

Derived writers (AFG chart, AFG continua, MU) can be wrong in ways only prose knowledge catches — partial adaptations, timeline rearrangement, gag references. A tie or oddity between writers escalates to research; no blanket writer-precedence rule resolves it.

*Why:* Beelzebub and HxH: a precedence rule would have picked a wrong source confidently; research found neither source had the fact.

- ruled Sean 2026-08-23 (data-pipeline §11 "RESEARCH-FIRST rule" paragraph)
- layer **process**
- enforced: [docs/data-pipeline.md](../docs/data-pipeline.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- witnesses: beelzebub, hunter-x-hunter
- aliases: ties escalate to research, no blanket precedence rule
- see: R1

### R3 · Two or more independent sources per anchor, with URLs

Every anchor a verdict delivers rests on 2+ INDEPENDENT sources, each cited by URL in the anchor. Sources that share lineage are one source: animefillerguide often mirrors fandom, so key boundaries are corroborated with a genuinely independent third — episode↔chapter TITLE matches and Wikipedia volume boundaries are strong independents.

*Why:* The research half of hard invariant 5; the lineage clause exists because AFG and fandom agreeing proved nothing on key boundaries.

- ruled Sean 2026-08-23 (data-pipeline §11 research tier + §12.19c; CLAUDE.md hard invariants #5)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/verdict-verifier.md](../.claude/agents/verdict-verifier.md)
- **audit: none — automation backlog**
- aliases: 2+ sources, ≥2 sources, two-source rule, 2+ independent sources per anchor
- see: R1, R5, R6, R17, G31

### R4 · Instant answers, AI summaries, content farms: cross-check

Instant-answer boxes, AI summaries and content-farm episode pages are cross-check inputs only — never primary, never a citation on their own, never one of the two sources R3 requires.

*Why:* The r/OshiNoKo ratio thread (= Google AI's instant answer) was systematically wrong for eps 15-22 and all of S3; animeoshi.com gave Beastars ep 44 S2 chapters. Both contradicted two-source records.

- ruled Sean 2026-08-23 (data-pipeline §12.32, §12.38; CLAUDE.md hard invariants #5)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/verdict-verifier.md](../.claude/agents/verdict-verifier.md)
- **audit: none — automation backlog**
- witnesses: oshi-no-ko, beastars
- aliases: cross-check only, Oshi no Ko rule, discredited sources
- see: R3, R5

### R5 · Fan mapping threads are first-class, never alone

Episode↔chapter fan threads ("where do I continue the manga after ep N") are a first-class verification source — cited, used for cross-checks — but never the sole basis of an anchor: they carry judgment calls at split chapters and go stale at finales. Two agreeing citations beat one instant answer.

*Why:* The r/OshiNoKo thread ended ep 35 at ch 122; Wikipedia, fandom, dexerto and mystiqora agree the 1-hr finale runs to mid-ch-127, which Sean confirmed.

- ruled session 2026-08-23 (data-pipeline §11 "Fan mapping threads are a first-class verification source")
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [docs/data-pipeline.md](../docs/data-pipeline.md)
- **audit: none — automation backlog**
- witnesses: oshi-no-ko
- aliases: fan mapping threads, fan threads first-class
- see: R3, R4

### R6 · Wikis are read through the MediaWiki API, never HTML

Fandom and Wikipedia pages are fetched through the MediaWiki API (api.php?action=parse|query, prop=wikitext) — never by scraping HTML. Episode pages carry the forward mapping; chapter pages carry the REVERSE mapping and are a standing cross-check.

*Why:* Fandom HTML is Cloudflare-blocked; scraped HTML also loses the infobox fields that carry the chapter data.

- ruled session 2026-08-23 (data-pipeline §11 apply-script contract ("Fandom wikis fetched via api.php"))
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md)
- **audit: none — automation backlog**
- aliases: MediaWiki API not HTML, api.php rule, fandom via API
- see: R7

### R7 · Look for a second wiki and the reverse index

Before concluding a per-episode source does not exist, look for a second wiki or a reverse index: franchises often have two fandom wikis of different quality, arc pages can carry page-level citations episode infoboxes lack, and character-page appearance fields form a usable reverse index.

*Why:* zatch-bell: konjikinogash.fandom carries per-episode manga_chapter fields the main wiki lacks; one-piece ARC pages carry {{Qref|chap|page|ep}} citations; hokuto.fandom has no episode pages but appearances fields index chapters.

- ruled session 2026-08-25 (research-agent definition "Look for a second wiki"; CHUNK1-RECOVERY new source traps)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- witnesses: zatch-bell, one-piece, fist-of-the-north-star
- aliases: second wiki, second-wiki habit, look for a second wiki
- see: R6, R3

### R8 · Every anchor delivered carries the FULL record

For each anchored episode a verdict delivers the complete shape, never just an end: END (running order), START (sliver rule), chapters_adapted (R9), volume of the END chapter, a continue point where it differs from END+1 (C1/C2/C3), non-linear annotations (R10), and — where warranted — type_corrections (R11) and repairs (R12).

*Why:* Pre-full-record batches delivered ends only; interpolation then painted plausible-but-wrong starts and continue points across every span.

- ruled Sean 2026-08-23 (data-pipeline §10 "Full adaptation record" + §11 BATCH PROTOCOL agent contract)
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- aliases: full-record model, full adaptation record (agent contract), agent contract
- see: A30, R10, R11, R12, END = running order, sliver rule, C1, C2, C3, volume = END's volume

### R10 · Non-linear facts: the annotation kind vocabulary

A verdict records non-linear facts as annotations with kind ∈ rearranged | graft | partial | divergence | side_story | loose_parallel | abridged — and, since T4.2 (T26), adopted (basis author | studio | community, required) | retconned | side_source (the work named) — the episodes and chapters involved, and a one-line why. The vocabulary is closed in lib/annotations.ts (ANNOTATION_KINDS) and mirrored by the DB constraint. A loose_parallel or divergence annotation is a better deliverable than a fabricated anchor for a range that proves studio-original.

*Why:* The asterisk model: what an asterisk entails derives from per-episode annotations by aggregation, so the kinds must be a closed vocabulary the display can aggregate.

- ruled session 2026-08-23 (batch14 PROTOCOL line 15; batch17 PROTOCOL "What to research")
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [lib/annotations.ts#ANNOTATION_KINDS](../scripts/ingest/lib/annotations.ts)
- audit: `asterisk_unreviewed`, `annotation_invalid`
- aliases: annotation kind vocabulary, annotation kinds
- see: R8, R13, A43, T26

### R11 · type_corrections need 2+ sources and per-episode evidence

A type correction (canon | mixed | filler | anime-only-canon) is delivered only with 2+ sources and POSITIVE per-episode evidence of what the episode contains. Exhaustive chapter accounting ("every chapter is already claimed elsewhere") is an anchoring aid, not a typing proof. AFL/AFG typings are starting principles, never verdicts.

*Why:* zatch-bell: ten episodes were typed filler by accounting alone; re-research under the overlap rule split them 5 filler / 5 mixed.

- ruled session 2026-08-23 (batch14 PROTOCOL line 16; lib/resolve.ts zatch-bell comment; batch17 PROTOCOL)
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [lib/resolve.ts#EPISODE_TYPE_OVERRIDES](../scripts/ingest/lib/resolve.ts)
- **audit: none — automation backlog**
- witnesses: zatch-bell
- aliases: type_corrections ≥2 sources, type corrections two sources
- see: R8, overlap rule, zatch-bell lesson, episode-type semantics, A1

### R12 · Repairs are explicit — old, new, evidence — never silent

If an existing stored value in the context file is wrong, the verdict says so as a `repairs` entry with episode, field, old, new, why and sources. A verdict never silently contradicts stored data, and never overwrites a prior applied record by restating it differently.

*Why:* Silent contradictions are invisible to curation; the apply layer can only call out a REPAIR it was told about. (The manual-tier landing of an applied repair is invariant 7, family S/P.)

- ruled session 2026-08-23 (batch14 PROTOCOL line 17; research-agent definition "The bar")
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [history/apply-research-batch-17.ts#REPAIRS_APPROVED](../scripts/ingest/history/apply-research-batch-17.ts)
- **audit: none — automation backlog**
- witnesses: hikaru-no-go
- aliases: repairs never silent, never silently contradict stored data, repairs with old/new
- see: R8, R24, invariant 7, curation principle

### R13 · An honest gap beats a plausible guess

If the evidence does not support an anchor, the verdict says so and states what was checked. `zone_level_only` — the best zone-level bound, what was tried, what source would settle it — is a legitimate deliverable; a fabricated chapter number is a defect that outlives the agent in the data.

*Why:* The product promise, agent-facing. magic-knight-rayearth delivered an honest 3-anchor record instead of an invented 5/5/5 split; GTO ep 20 showed ~68 while the annotation knew 73-74.

- ruled Sean 2026-08-24 (batch15 PROTOCOL mission item 2; research-agent definition "The bar")
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [history/apply-research-batch-15.ts](../scripts/ingest/history/apply-research-batch-15.ts)
- audit: `rearranged_zone_acknowledged`, `rearranged_zone_unanchored`
- witnesses: magic-knight-rayearth, gto-great-teacher-onizuka
- aliases: honest gap > guess, honest gap beats a plausible guess, zone_level_only, zone-level only
- see: R14, R16, A2

### R14 · Density: every episode when cheap, else boundaries + 3–5

Anchor every canon/mixed episode when a source states it cheaply (a wiki with per-episode chapter fields = take them all); otherwise at least every arc/season boundary and every 3–5 episodes, each with honest confidence. For 100+ episode targets a checkpoint lattice is acceptable: every arc boundary + every ~10 episodes, densest where the adaptation is non-linear.

*Why:* b14 said "every episode when sources allow"; b17 added the cheapness qualifier and the lattice after long-series agents burned budget on uniform coverage. b17 is the standing form.

- ruled session 2026-08-24 (batch17 PROTOCOL mission "Density rule" (supersedes batch14 line 46))
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md)
- audit: `anchor_gap_research`
- aliases: density rule, anchor density, checkpoint lattice
- see: R15, R13

### R15 · Season/arc boundary anchors are the most load-bearing

The first and last episode of every season/arc get exact anchors — END, START and volume — before interior density is pursued. Run-end endpoints are equally load-bearing: coverage, continue-read and the tail all derive from them.

*Why:* Replacing ippo's mu 558 pin with the honest ep-127 record flattened eps 105-123 via the coverage clamp — boundary values propagate across whole spans.

- ruled session 2026-08-24 (batch17 PROTOCOL mission; data-pipeline §11 "Relocated openers" bullet)
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md)
- audit: `frontier_tail_null`, `stale_anchor_no_frontier`
- witnesses: hajime-no-ippo-the-fighting
- aliases: boundary anchors, boundary anchors most load-bearing
- see: R14, A4

### R16 · Confidence vocabulary: high / medium, nothing else

Every anchor carries confidence `high` = 2+ independent sources agree on the exact chapter, or `medium` = a single strong source, or an arc-span derivation. Medium anchors are still delivered (interpolation is worse) and marked honestly. There is no `low`.

*Why:* DRIFT across protocols on what medium means: b14 "arc-span interpolation", b15/b16 "event-level derivation", b17 "arc-span derivation". b17 is the standing definition; the b15/b16 form is the same class by a different name.

- ruled session 2026-08-23 (batch14 PROTOCOL "Confidence"; batch17 PROTOCOL "Confidence")
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [history/apply-research-batch-17.ts](../scripts/ingest/history/apply-research-batch-17.ts)
- **audit: none — automation backlog**
- aliases: confidence vocabulary, high/medium, confidence high medium
- see: R3, R17

### R17 · Disagreements: resolve, else better-supported, medium, flag

When sources disagree the agent researches until resolved. If unresolved, the verdict carries the better-supported value at `medium` and a `flags_for_sean` entry describing the disagreement with links — never a silent pick, never a raw number.

*Why:* The verdict-side half of research-first: what Sean sees is the disagreement with evidence, in the flag, not two numbers.

- ruled session 2026-08-23 (batch14 PROTOCOL "Confidence"; batch17 PROTOCOL "Confidence")
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [history/apply-research-batch-14.ts](../scripts/ingest/history/apply-research-batch-14.ts)
- **audit: none — automation backlog**
- aliases: disagreement handling, flags_for_sean, unresolved disagreement
- see: R16, R1

### R18 · The agent converts into OUR cumulative episode space

Verdict episode numbers are OUR cumulative numbering (the context file's), never a source's per-season or OVA-inclusive count. Converting is the agent's job; every conversion is stated in the verdict, and a source whose count includes OVAs/specials is flagged. Chapter values likewise sit in the chapter-NUMBER space of the context file, with any conversion stated.

*Why:* Research anchors arrive in external numbering (MAL/Wikipedia season counts); a mid-run numbered OVA shifts every later episode. cobra ep 31 "14" was a story count → 76; rayearth ep 49 was count-space 15 in a 14-space.

- ruled Sean 2026-08-23 (data-pipeline §10 "Anchor numbering conversion (Sean 2026-08-23)"; batch17 PROTOCOL "Read first" + "Numbering")
- layer **process**
- enforced: [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [research/batch17/context.ts](../scripts/ingest/research/batch17/context.ts)
- audit: `anchor_beyond_display_total`, `frontier_tail_null`
- witnesses: space-adventure-cobra, magic-knight-rayearth
- aliases: numbering conversion is the agent's job, our cumulative numbering, OVA-inclusive sources flagged
- see: Anchor numbering conversion, Tokyo Ghoul rule, Ryuusui lesson, R19

### R19 · Row-count identity before trusting any per-episode source

Before any per-episode source is joined to our rows, the agent checks that it counts recaps/specials the way our rows do and that its table is complete — a one-row shift or a truncated table poisons every later join. An absent tail is not a typing claim.

*Why:* mashle's recap is AFL's integer ep 7 but fandom's "6.5" — every AFG anchor at eps 8-12 landed one row early; AFL's sket-dance table stops at ep 54; rurouni AFG counts 95 eps vs our 100 rows.

- ruled session 2026-08-24 (CHUNK1-RECOVERY "New source traps this wave"; research-agent definition)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/CHUNK1-RECOVERY.md](../scripts/ingest/research/batch17/CHUNK1-RECOVERY.md)
- **audit: none — automation backlog**
- witnesses: mashle-magic-and-muscles, sket-dance, rurouni-kenshin
- aliases: row-count identity first, row-count identity
- see: R18, R20, fractional in-between entries

### R20 · Research never index-joins a chart — join on title or date

A verdict never keys a per-episode chart to our rows by position. Chart row order is inconsistent (production order in some zones, aired in others) and our rows are not always aired order either; join on normalized TITLE (or air date) per row, and expect zones where two errors cancel so a "correct" stored value is two wrongs.

*Why:* ranma: the wave-1 verdict's aired-number re-anchor would have corrupted eps 15-30 and 153 (caught by the cross-model verifier); ep 18 was accidentally correct. Writer side: `syncAnchors` is still an index join behind a ±12 alignment gate — a title-join (or refusing pages whose order ≠ ours) is `/add-rule` BACKLOG (DRIFT-LIST §A-4), not part of this rule.

- ruled Sean 2026-08-25 (data-pipeline §12.45; CHUNK1-RECOVERY "Amended source trap"; DRIFT-LIST §A-4)
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/CHUNK1-RECOVERY.md](../scripts/ingest/research/batch17/CHUNK1-RECOVERY.md)
- **audit: none — automation backlog**
- witnesses: ranma-1-2
- aliases: A-4, never index-join, title-join rule, index-join rule, join on title
- see: R19, R24, I30

### R21 · Verdict: one JSON per series, exact shape, data not prose

Research output is DATA a script applies: exact, everything cited, nothing guessed. The agent writes exactly ONE JSON per series at the path it is given — series_id, summary, anchors[], continue_points[], annotations[], type_corrections[], repairs[], structure, flags_for_sean[] — valid and complete before finishing. The final message is a 5–10 line summary for the curator (anchors count + range, confidence mix, repairs, structure findings, unresolved items); the JSON is the deliverable.

*Why:* Artifacts are the handoff: a verdict on disk survives model, account and limit events; a summary in conversation does not.

- ruled session 2026-08-23 (batch14 PROTOCOL preamble + "Output" + "Finish"; research-agent definition "Output")
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: verdict JSON shape, one JSON per series, verdict deliverable, protocol preamble
- see: R8, R22, artifacts are the handoff

### R22 · Agent scope: one target, read-only, own scratchpad

A research agent researches ONE target and produces ONE verdict. It reads the batch protocol and its context file (CURRENT stored state, plus adjacent prior verdicts where named) in full before anything, never touches the database, never commits, edits no repo file except the verdict JSON, and keeps every scratch file in the per-task scratchpad subdirectory it is given — never a shared path.

*Why:* Parallel agents on a shared scratchpad have corrupted each other's work; an agent that has not read current state silently contradicts it.

- ruled session 2026-08-24 (research-agent definition; batch16/17 PROTOCOL "Operational")
- layer **process**
- enforced: [.claude/agents/research-agent.md](../.claude/agents/research-agent.md) · [research/batch17/PROTOCOL.md](../scripts/ingest/research/batch17/PROTOCOL.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: research-agent contract, per-task scratchpad, agent is read-only
- see: R21, R12

### R23 · Weight-bearing verdicts get an independent verification

A verdict that carries unusual weight — a whole-series structure claim, a reorder regime, a repair contradicting stored data, a re-anchor proposal — is run through `verdict-verifier` before it is applied: an independent read, in a fresh context that holds none of the author's notes, with the sources fetched again. The verifier runs on whichever model fits the role best at the time; it need not differ from the author's.

*Why:* The Fable-over-Opus pass caught ranma's aired-number re-anchor (R20) that a second pass by the author's own model had not. Amended 2026-12-21 (Sean, RM81 wave 3a): the clause that the verifier be another model than the author is removed. The account's limit on one model stopped a wave's verifiers mid-landing, and what had found that wave's faults was the verifier's independence (a fresh context, an adversarial brief, every quote fetched again, the walk run over the proposed rows), not the model's name. Sean: "the verifier can be whatever is the best model for the role, I rather do it that than gate anything that doesn't have a measurable net benefit. If we start running into errors we can adjust logic or rule". The trigger to look again: a fault that reaches the data past a verifier on the author's model, which a second model then catches.

- ruled Sean 2026-08-24 (research-batch skill §5 "Verification tier"; CHUNK1-RECOVERY §7 verifier candidates; CLAUDE.md model policy)
- layer **process**
- enforced: [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md) · [.claude/agents/verdict-verifier.md](../.claude/agents/verdict-verifier.md)
- **audit: none — automation backlog**
- witnesses: ranma-1-2, sket-dance, a-certain-scientific-railgun, mashle-magic-and-muscles
- aliases: verification tier, verify pass, verifier on weight-bearing verdicts, cross-model verification, verify pool
- retired wording (P38): “DIFFERENT model than authored it” · “Same-model re-reading does not satisfy this.”
- see: R24, R25, R20

### R24 · Verifier: a skeptic who hunts by damage and reports evidence

The verifier writes no verdicts and changes no files. It hunts in damage order: (1) internal contradiction — summary vs rows, chapters_adapted vs end_chapter; (2) anchors beyond their cited evidence, spot-checked by fetching; (3) monotonicity — real reorder vs transcription error; (4) A1 violations; (5) scope leakage; (6) citation quality. Each finding names the file, the claim, why it is unsupported and what evidence would settle it; a sound verdict is reported as sound — inventing a finding is worse than finding nothing.

*Why:* The worst shipped defect was a self-consistent episode block ten chapters off, caught only because one row's chapters_adapted disagreed with its end_chapter; railgun ep 14 was "as-stored" confirmation-laundering found by the verifier reading the apply script.

- ruled Sean 2026-08-24 (verdict-verifier definition)
- layer **process**
- enforced: [.claude/agents/verdict-verifier.md](../.claude/agents/verdict-verifier.md)
- **audit: none — automation backlog**
- witnesses: a-certain-scientific-railgun
- aliases: verdict-verifier contract, verifier hunt order, verifier report format, skeptic not second author
- see: R23, R25, A1, scope leakage

### R25 · Every landed verdict gets a mechanical self-consistency scan

Before curation, every verdict is scanned by script, not by eye: it parses, carries series_id, has no duplicate episodes, every row's chapters_adapted agrees with its end_chapter, its summary agrees with its rows, its anchors are A1-consistent with its own type_corrections, and END monotonicity is checked against declared reorders. Self-consistent-but-wrong is the failure mode that has actually shipped.

*Why:* Hard invariant 3 applied to verdicts: a model must never re-derive what a script can assert. The practiced scan (CHUNK1 §7) is wider than the skill text; this record carries the practiced form.

- ruled session 2026-08-24 (research-batch skill §4 step 2; CHUNK1-RECOVERY §7)
- layer **process**
- enforced: [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md) · [research/batch17/CHUNK1-RECOVERY.md](../scripts/ingest/research/batch17/CHUNK1-RECOVERY.md)
- **audit: none — automation backlog**
- aliases: contradiction scan, verdict self-consistency, summary-vs-rows scan
- see: R24, R26, checkpoint steps

### R26 · Orphaned verdicts get the scan plus one extra look

A verdict file from an agent that died before its final summary never received the agent's own closing self-check: it gets the standard mechanical scan (R25), a DB spot-check, and one extra review before it is curated into any apply map.

*Why:* Chunk 1 of batch 17: four A1 verdict files survived an agent killed by the spend limit mid-flight.

- ruled session 2026-08-24 (CHUNK1-RECOVERY §2 "Verification debt")
- layer **process**
- enforced: [research/batch17/CHUNK1-RECOVERY.md](../scripts/ingest/research/batch17/CHUNK1-RECOVERY.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- witnesses: cardcaptor-sakura, inuyasha, slam-dunk, hunter-x-hunter
- aliases: orphaned-verdict review, verification debt
- see: R25, R23

### R27 · Audit-class hits run as a lightweight per-episode lane

An `anchor_on_noncanon_row` hit is researched as a per-episode triage question — is the row really filler/anime-only, or is the anchor junk? — with 2+ citations, never as full-series mapping. Gap/tail/mu-pin queues select for MISSING data, so an audit class must be its own work-list or well-anchored series never surface.

*Why:* The batch-17 A1 lane: 49 hits adjudicated 45 junk / 4 mistyped, which decided D4; none of those series would have entered a gap-tier queue.

- ruled Sean 2026-08-24 (data-pipeline §12.43 "A1-TRIAGE LANE")
- layer **process**
- enforced: [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- audit: `anchor_on_noncanon_row`
- witnesses: one-piece, dragon-ball-z, ranma-1-2, fist-of-the-north-star, cardcaptor-sakura
- aliases: A1-triage lane, triage lane
- see: A1, D4, R28

### R28 · A gate is never decided on a small sample

A lane whose verdict distribution decides a rule or gate decides it only when the lane is complete. An early signal is noted with its count and re-read after the rest lands; it is never acted on, however one-directional it looks.

*Why:* D4: 5 of 5 early A1 hits were junk anchors — including cardcaptor ep 7, the case singled out as likeliest mistyped — while the one-piece agent was already finding filler-typed rows carrying sliver adaptations. The full 49 decided it.

- ruled session 2026-08-24 (CHUNK1-RECOVERY §3 "EARLY D4 SIGNAL"; data-pipeline §12.44)
- layer **process**
- enforced: [research/batch17/CHUNK1-RECOVERY.md](../scripts/ingest/research/batch17/CHUNK1-RECOVERY.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- witnesses: cardcaptor-sakura, one-piece
- aliases: D4 early signal, early D4 signal, small-sample rule, do not decide on 5 of 49
- see: R27, D4

### R29 · Reorder regimes rest on verdict-documented jumps

A series is listed in REORDER_REGIMES only for pervasive reorder the verdict documents, and every regime annotation derives from an anchor that actually jumps — per episode, matching a jump the verdict describes — never a blanket claim over a season.

*Why:* REORDER_REGIMES is a WAIVER of the order guard; it once turned a corrupted verdict into a "ruled" annotation that looked legitimate.

- ruled session 2026-08-24 (batch17 DECISIONS-FOR-SEAN "Applied without needing you"; apply-batch skill trap "Regime maps launder bad data")
- layer **process**
- enforced: [history/apply-research-batch-17.ts#REORDER_REGIMES](../scripts/ingest/history/apply-research-batch-17.ts) · [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md)
- audit: `anchor_nonmonotonic`
- witnesses: detective-conan, hayate-the-combat-butler, sket-dance
- aliases: REORDER_REGIMES listing rule, regime annotations from real jumps, REORDER_REGIMES laundering
- see: R23, A20, A3

### R30 · Verdicts cite the rule ids they applied (planned) *(planned)*

Every verdict carries `rules_applied[]`: the ledger ids applied in its decidable situations (anchor on a filler/anime-only row → A1; mid-chapter continue → C1; parity continue → C2; skip note → C3; …). The apply layer fails closed only on those listed situations when the citation is missing or contradicts the row.

*Why:* Four PROTOCOLs restated the same rules with drift; a citation makes the rule the agent actually used checkable by script instead of re-read by a model. Built in T3.2 with the PROTOCOL collapse.

- ruled Sean 2026-08-25 (restructure-plan §3 T3.2)
- layer **process**
- enforced: [docs/restructure/restructure-plan.md#T3.2](../docs/restructure/restructure-plan.md) · [.claude/agents/research-agent.md](../.claude/agents/research-agent.md)
- **audit: none — automation backlog**
- aliases: rules_applied, rules_applied[], verdict cites rule ids
- see: R21, R31, A1, C1, C2, C3

### R31 · The PROTOCOL is pinned for an in-flight batch (planned) *(planned)*

An in-flight batch runs against ONE protocol version, pinned by hash at dispatch; a protocol edit mid-batch applies to the next batch, and every verdict names the pin it was produced under.

*Why:* Batch 16 and 17 both ran under text headed "Sean's rulings 2026-08-24" that said different things about the continue point. The plan (§1, §3 T3.2) files this as a P-rule; recorded here because a verdict must cite its pin — the merge decides the home.

- ruled Sean 2026-08-25 (restructure-plan §3 T3.2)
- layer **process**
- enforced: [docs/restructure/restructure-plan.md#T3.2](../docs/restructure/restructure-plan.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: PROTOCOL pin, protocol pinned, pinned protocol
- see: R30, R21, artifacts are the handoff

### R32 · A researched list names what it was read from

Every list of episode_chapters rows a research writer (`manual`, `wiki`) writes as researched names its sources as rows of episode_chapters_read_from, one row a source, each written by the rows' writer, its chapter (where set) one of theirs, and its site naming its record of the Read-from register (lib/read-from/) where one exists. The research writer refuses a new researched list with no source once READ_FROM_REQUIRED_FOR_RESEARCH is on (switched on in the change that lets the verdict's export supply sources); the lists written before it are a census queue until worked off, never a violation. A citation of a site with no record is written as it is and listed by the census, and the record is added when the list is seen.

*Why:* RM96 step 1 (docs/restructure/2026-12-17-rm96/LIST.md, counted 2026-12-17): 12,601 episode_chapters rows held no source_kind and 12,284 of that table's rows were researched, since the research path had never filled the field; and 24,149 of the verdicts' 25,203 source entries carried no kind; a fact with no source can be neither re-checked nor capped by what it rests on. Batch 26's lists rest on one source of each kind of evidence, which a single column could not hold.

- ruled Sean 2026-12-17 (docs/FINDINGS.md ▸ Tenth pass, calls 77 (a fact's sources are rows of their own) and 80 (a researched fact with no source is listed by the census; a citation of a site with no record is listed), with the session's refinement I was told (a gate at the writer plus a census queue: docs/restructure/2026-12-17-rm96/DESIGN.md). The kit's backend B35 (every fact has its source, and its record says how its reliability is established) is the principle; B60 (a word added for a purpose is counted) is read_from_word_unused)
- layer **writer**
- enforced: [lib/episode-chapter-readings.ts#READ_FROM_REQUIRED_FOR_RESEARCH](../scripts/ingest/lib/episode-chapter-readings.ts) · [lib/episode-chapter-readings.ts#READ_FROM_HOW_TO_SUPPLY](../scripts/ingest/lib/episode-chapter-readings.ts) · [lib/episode-chapters-write.ts#sourceFaultsAgainstRows](../scripts/ingest/lib/episode-chapters-write.ts) · [lib/census-checks.ts#researchedListsWithoutReadFrom](../scripts/ingest/lib/census-checks.ts) · [lib/census-checks.ts#readFromOutsideRegister](../scripts/ingest/lib/census-checks.ts) · [lib/census-checks.ts#readFromOffList](../scripts/ingest/lib/census-checks.ts) · [lib/census-checks.ts#readFromWordsUnused](../scripts/ingest/lib/census-checks.ts) · [lib/read-from/resite.ts#planResite](../scripts/ingest/lib/read-from/resite.ts) · [resite-read-from.ts#resiteReadBack](../scripts/ingest/resite-read-from.ts) · [audit-ui-truth.ts#classes.researched_list_without_read_from](../scripts/ingest/audit-ui-truth.ts) · [lib/read-from/index.ts#checkSites](../scripts/ingest/lib/read-from/index.ts) · [scripts/restructure/system-census.ts#readFromFileChecks](../scripts/restructure/system-census.ts) · [.claude/skills/apply-batch/SKILL.md#Where a list's sources come from](../.claude/skills/apply-batch/SKILL.md)
- audit: `researched_list_without_read_from`, `read_from_outside_register`, `read_from_off_list`, `read_from_word_unused`
- witnesses: RM96: a reading says where a list was read (its `sources`) › the switch, both ways (R32), R32: where a researched list was read (RM96 piece 4; my rulings of 2026-12-17, calls 77 and 80)
- aliases: a researched list names what it was read from, read-from rows, researched fact with no source, READ_FROM_REQUIRED_FOR_RESEARCH, researched_list_without_read_from, read_from_outside_register, read_from_off_list, read_from_word_unused, RM96 call 80
- see: R3, G50, G57, P8, P5

### R33 · A correction replaces the words evidence invalidates

A researched correction of a stored note (an anchor's note or continue_note, an annotation's note) puts its words in place of the words it names as untrue, which the stored note must hold exactly once (else it is refused, naming the count), and keeps every other word of the note as stored; it is never a whole-note write and never an append beside the untrue words.

*Why:* My words, 2026-12-20: "if the stored words are wrong or no longer relevant, then we also dont need them right? the rule is keep the history if we know its correct or verfiable, or if we cant invalidate necsesarily, but if we have new evidence that invalidates it do we want to keep the hsitory? i guess we may reference wher it was came from so we know what is agood bad source but anyway if we have more accurate info i want to use that". Where the replaced words came from is kept in the ruling's record, never in the note.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-19-rm81/briefs/builder-replace-untrue.md (RM81 wave 1; my ruling of 2026-12-20))
- layer **writer**
- enforced: [lib/anchor-research-write.ts#replacementOf](../scripts/ingest/lib/anchor-research-write.ts) · [lib/anchor-research-write.ts#planNoteCorrections](../scripts/ingest/lib/anchor-research-write.ts) · [lib/annotation-research-write.ts#planAnnotationCorrections](../scripts/ingest/lib/annotation-research-write.ts) · [.claude/skills/apply-batch/SKILL.md#A CORRECTION of stored words is never a whole-note write](../.claude/skills/apply-batch/SKILL.md)
- **audit: none — automation backlog**
- witnesses: planNoteCorrections › R33: a note of several rulings' clauses keeps every other clause, word for word, planAnnotationCorrections › R33: untrue found twice is refused, naming the count
- aliases: a correction replaces the words evidence invalidates, untrue words replaced in place, replacementOf, RM81 replace untrue
- see: R25, P2, P27

## P — Process & pipeline

### P1 · The data cycle, seven steps run in order

All data work runs the seven steps in order — plan (work-list recomputed from disk, wave sized 6–8), research (research-agent subagents under the batch protocol), verify (verdict-verifier, an independent read on the model that fits the role), rule (Sean decides), apply (/apply-batch), consolidate (/consolidate, deep when a rule changed), capture (route every learning to a durable home). No step is skipped because the work seems small; each step ends by naming the next.

*Why:* The skipped step is where drift enters — batch 17 was recovered from a spend-limit kill only because its artifacts and checkpoints existed.

- ruled Sean 2026-08-24 (CLAUDE.md "The data cycle" (2026-08-24))
- layer **process**
- enforced: [CLAUDE.md#The data cycle](../CLAUDE.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md) · [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md)
- **audit: none — automation backlog**
- aliases: the data cycle, data cycle, the cycle
- see: P10, P11, P12, P13, R23, P15, P20, P28, P29, P36

### P2 · Rules live in shared lib code, never inline at a call site

Every rule is implemented once in scripts/ingest/lib/ and consumed identically by scripts and edge functions. A predicate used by both a healer and an audit lives once. A writer found without the shared gate is wired through the lib, never patched inline.

*Why:* The c3 healer (§12.46): the first unpaged healer stamped 16 rows and 7 were wrong — the audit caught its own author because the predicate lived once. Several batch apply scripts still enforce §10 rules inline (sliver, running-order END) — the drift this invariant exists to end.

- ruled Sean 2026-08-23 (CLAUDE.md Hard invariants #1; consolidate skill principle (2026-08-23))
- layer **process**
- enforced: [CLAUDE.md#Hard invariants](../CLAUDE.md) · [.claude/skills/consolidate/SKILL.md#Writer-consistency sweep](../.claude/skills/consolidate/SKILL.md) · [lib/c3.ts](../scripts/ingest/lib/c3.ts)
- audit: `ruling_violation`
- aliases: invariant 1, hard invariant 1, rules live in lib, every-writer rule
- see: P3, P5, P17

### P3 · Any lib/ change → rebuild and deploy every edge bundle

If anything under scripts/ingest/lib/ changed since the last deploy, run build-functions.ts and deploy EVERY bundle under supabase/functions/_src — five since 2026-09-05 (refresh-afl, refresh-afg, refresh-anilist, refresh-mu, refresh-discovery), never a subset; system-census derives the list from the directory, never from a magic count. The crons must run the same code as the scripts. The supabase/functions/*/index.ts bundles are generated and never hand-edited.

*Why:* Forgetting this has shipped silent drift: the crons kept running a lib the scripts had already moved past. CHUNK1-RECOVERY §12 records the D4 gate going live "in all four edges" as the closing check.

- ruled Sean 2026-08-23 (CLAUDE.md Hard invariants #2; consolidate skill §2 (2026-08-23))
- layer **process**
- enforced: [build-functions.ts](../scripts/ingest/build-functions.ts) · [.claude/skills/consolidate/SKILL.md#Lib → edges](../.claude/skills/consolidate/SKILL.md) · [.claude/skills/apply-batch/SKILL.md#A missed edge deploy ships silent drift](../.claude/skills/apply-batch/SKILL.md) · [deploy-functions.ts](../scripts/ingest/deploy-functions.ts)
- **audit: none — automation backlog**
- aliases: invariant 2, hard invariant 2, lib → four edges, lib → edges, missed edge deploy, every bundle, lib → five edges, all four edges
- retired wording (P38): “all four, never a subset”
- see: P2, P4

### P4 · Edge bundles carry the lib content hash

build-functions.ts stamps the content hash of scripts/ingest/lib/ into each edge bundle; every refresh run logs the hash it ran under; the system census compares the deployed hash to the lib on disk and reports any edge running stale code. Invariant 2 becomes mechanically checkable.

*Why:* Invariant 2 is enforced only by memory today ("edge bundles ≠ lib hash: unchecked" on the restructure scoreboard).

- ruled Sean 2026-08-26 (docs/restructure-plan.md §3 T2.6)
- layer **process**
- enforced: [lib-hash.ts#libHash](../scripts/ingest/lib-hash.ts) · [build-functions.ts](../scripts/ingest/build-functions.ts) · [scripts/restructure/system-census.ts](../scripts/restructure/system-census.ts)
- **audit: none — automation backlog**
- aliases: edge hash, lib-hash stamp, T2.6
- see: P3, P32

### P5 · Audits verify OUTCOMES; mechanical checks are mandatory

A misbehaving writer must surface as data (audit-ui-truth.ts), whichever code path misbehaved. If a rule can be checked mechanically it MUST be — an audit class, a census delta or a verifier run settles it, and a model never re-derives what a script can assert. Research is for what only sources can answer.

*Why:* Model tokens spent re-deriving what audit-ui-truth.ts already asserts are wasted permanently; the ruling_violation class exists so a writer that forgets a shared gate is caught outcome-side.

- ruled Sean 2026-08-23 (CLAUDE.md Hard invariants #3; §12.21 consolidation pass 2 (ruling_violation))
- layer **process**
- enforced: [audit-ui-truth.ts#ruling_violation](../scripts/ingest/audit-ui-truth.ts) · [.claude/skills/research-batch/SKILL.md#When research is the wrong tool](../.claude/skills/research-batch/SKILL.md) · [.claude/skills/consolidate/SKILL.md#Census](../.claude/skills/consolidate/SKILL.md)
- audit: `ruling_violation`
- aliases: invariant 3, hard invariant 3, audits verify outcomes, outcome-check pattern, script before model
- see: P2, P17, P18, P29

### P6 · Incomplete data degrades gracefully — never NaN

Where data is incomplete the display shows pending, hides the element, or renders an honest dash or open band ("48-60+"). No position, count or tail is ever fabricated, and NaN never reaches the screen. An honest gap beats a plausible guess.

*Why:* The product promise is that a position shown to a user is TRUE; the tail-honesty and coverage gates in assemble.ts exist so sparse coverage never fabricates a manga-only tail.

- ruled Sean 2026-08-23 (CLAUDE.md Hard invariants #4; consolidate skill §7 (2026-08-23))
- layer **display**
- enforced: [src/lib/mapping.ts](../src/lib/mapping.ts) · [src/data/catalog/assemble.ts](../src/data/catalog/assemble.ts) · [.claude/skills/consolidate/SKILL.md#Frontend contract](../.claude/skills/consolidate/SKILL.md)
- audit: `verify:fail`
- aliases: invariant 4, hard invariant 4, graceful degradation
- see: P18, A4

### P8 · Repairs live at the manual tier

A repaired value is a RESEARCHED value. Derivation-tier rows (source mu, afg, afg-continua) are wipe-and-re-derive by contract, so an approved repair on such a row rewrites its source to manual on application; research-tier sources keep their provenance. A repair left on a derivation-tier row is deleted by that source's next re-derive.

*Why:* hikaru-no-go ep 75's 166→148 repair sat on a mu row and the first gated frontier pass wiped it back to 166 (2026-08-24). Batches 15/16 never promoted repaired rows — DRIFT-LIST §E.6 asks the census whether any still stand.

- ruled Sean 2026-08-24 (data-pipeline §10 "Curated repairs live at the MANUAL tier (2026-08-24, the hikaru ep-75 wipe)"; §12.43. Also stood in the kit as backend B54 ("an approved repair moves to the manual tier") from 2026-10-28 until 2026-12-08, when Sean ruled the kit's one-project principles back to their repos (claude-kit R30); this record is its one home now)
- layer **writer**
- enforced: [history/apply-research-batch-17.ts#REPAIRS_APPROVED](../scripts/ingest/history/apply-research-batch-17.ts) · [.claude/skills/apply-batch/SKILL.md#Repairs on derivation-tier rows get wiped](../.claude/skills/apply-batch/SKILL.md) · [.claude/skills/consolidate/SKILL.md#derivation-tier rows](../.claude/skills/consolidate/SKILL.md) · [lib/episode-chapters-write.ts#refusedByP8](../scripts/ingest/lib/episode-chapters-write.ts)
- audit: `repair_on_derivation_tier`
- witnesses: hikaru-no-go, mashle-magic-and-muscles
- aliases: invariant 7, hard invariant 7, repairs live at the manual tier, hikaru ep-75 wipe, hikaru lesson, kit backend B54
- see: P10, P31

### P9 · No one-offs, no hacks, no permanent escape hatches

If a fix would only work for one series it is the wrong fix — prefer the rule. New pending classes get rules, never per-series patches; a new data source enters through the same repeatable mechanism or not at all. The sanctioned exception shape is a declarative per-series record carrying its reasoning and its retiring condition.

*Why:* The 2026-08-22 new-source checklist ("no one-offs, ever") and the coverage audit's "new pending classes get RULES, never per-series fixes" are the same directive; MU_FRONTIER_SUPPRESSED is the exception shape done right.

- ruled Sean 2026-08-22 (CLAUDE.md Hard invariants #8; data-pipeline §11 new-source checklist (2026-08-22))
- layer **process**
- enforced: [CLAUDE.md#No one-offs](../CLAUDE.md) · [.claude/skills/consolidate/SKILL.md#Writer-consistency sweep](../.claude/skills/consolidate/SKILL.md)
- **audit: none — automation backlog**
- aliases: invariant 8, hard invariant 8, no one-offs, no one-offs, ever
- see: P2, P29

### P10 · Sean rules: the curated map decides, not the agent

Step 4 is Sean's. The approval maps in the apply script (REPAIRS_APPROVED, DELETIONS_APPROVED, BOUNDARY_SEEDS, CURATED_ZONE_ACK, CURATED_ANNOTATIONS, CURATED_CONTINUES) are the ruling record, each entry carrying its reasoning inline. A verdict can be sound and still be answered with something other than what it proposed. Anything an agent proposes that is not in a curated map is REPORTED, not applied; the apply loop processes curated anchors FIRST so the map wins duplicate episodes over agent verdicts.

*Why:* Toriko ep 147 proposed 263→253 on a filler row — A1 forbids the anchor, so the answer was a DELETION with the honest terminal at ep 146. Rayearth's verifier-refuted END 14 was overridden by the curated ep-20 anchor at 15 (§12.51).

- ruled Sean 2026-08-24 (data-pipeline §12.42 (Toriko); apply-batch skill "The curation principle"; §12.51 (curated first))
- layer **process**
- enforced: [history/apply-research-batch-17.ts#DELETIONS_APPROVED](../scripts/ingest/history/apply-research-batch-17.ts) · [history/apply-research-batch-17.ts#curated anchors FIRST](../scripts/ingest/history/apply-research-batch-17.ts) · [.claude/skills/apply-batch/SKILL.md#The curation principle](../.claude/skills/apply-batch/SKILL.md)
- **audit: none — automation backlog**
- witnesses: toriko, magic-knight-rayearth
- aliases: Sean rules, the curated map decides, curation principle, curated-first apply, report, don't apply uncurated
- see: P1, P8, P25, A1, A6

### P11 · Artifacts are the handoff; batch state lives on disk

A verdict JSON, a context file, a protocol, a recovery record — these survive model switches, account switches and hard stops; conversation context does not. Batch state is never held only in a session: the work-list is recomputed from the filesystem every time (a prior session's list is a claim), contexts are regenerated per session because they capture CURRENT stored state, and a *-RECOVERY.md in the batch directory is read first.

*Why:* Batch 17's chunk 1 lost 17 of 19 agents to a spend limit; the 6 verdict files on disk and the recovery record were the only state that survived.

- ruled Sean 2026-08-24 (research-batch skill "The governing rule"; CLAUDE.md model policy (2026-08-24))
- layer **process**
- enforced: [.claude/skills/research-batch/SKILL.md#artifacts are the handoff](../.claude/skills/research-batch/SKILL.md) · [.claude/skills/research-batch/SKILL.md#Establish the work-list from disk](../.claude/skills/research-batch/SKILL.md) · [CLAUDE.md#Artifacts are the handoff](../CLAUDE.md)
- **audit: none — automation backlog**
- aliases: artifacts are the handoff, the governing rule, work-list from disk
- see: P12, P13, P28

### P12 · A wave is 6–8 agents, hard cap — the unit of loss

Dispatch 6 to 8 research-agents per wave, one agent per target, never more. Large passes run as weight-balanced chunks (by unanchored-episode load, not series count), each ending at a committed save point. The session's effort level is stated at dispatch. This is a loss-control number, not a performance number.

*Why:* 19 agents were dispatched once (batch 17 chunk 1, 2026-08-24) and a monthly spend limit killed 17 mid-flight.

- ruled Sean 2026-08-24 (data-pipeline §12.43/§12.44; research-batch skill §3; CLAUDE.md model policy)
- layer **process**
- enforced: [.claude/skills/research-batch/SKILL.md#Dispatch a wave — 6 to 8 agents, no more](../.claude/skills/research-batch/SKILL.md) · [docs/runbook.md#Cap concurrency](../docs/runbook.md)
- **audit: none — automation backlog**
- witnesses: detective-conan
- aliases: wave cap, wave cap 6-8, 6–8 wave cap, two-chunk rule, a wave is the unit of loss
- see: P11, P13

### P13 · Land and checkpoint after every wave

After each wave and before the next: (1) validate every new verdict parses and carries series_id; (2) contradiction-scan each verdict's summary against its own rows mechanically; (3) commit the verdicts; (4) write or refresh the recovery record; (5) report usage and STOP for a decision — never roll into the next wave automatically, and hold dispatch while open forks await Sean. After an interruption, verify the database is untouched and the repo clean through a named commit before resuming.

*Why:* Uncommitted research is research at risk; self-consistent-but-wrong verdicts are the failure mode that has actually shipped (a ten-chapters-off block caught only by one row's chapters_adapted).

- ruled Sean 2026-08-24 (research-batch skill §4; CHUNK1-RECOVERY §1, §7, §11)
- layer **process**
- enforced: [.claude/skills/research-batch/SKILL.md#Land and checkpoint](../.claude/skills/research-batch/SKILL.md) · [research/batch17/CHUNK1-RECOVERY.md#STATE — nothing is half-applied](../scripts/ingest/research/batch17/CHUNK1-RECOVERY.md)
- **audit: none — automation backlog**
- aliases: checkpoint after every wave, land and checkpoint, checkpoint steps, held dispatch
- see: P11, P12, P15, P28

### P15 · The apply sequence: read, curate, dry-run, apply, verify

Apply runs in order: (1) READ the verdicts, do not skim — mechanically scan each summary against its own rows; (2) curate into the maps with reasoning (type corrections only through EPISODE_TYPE_OVERRIDES, never a direct row write); (3) --dry-run, read as a proposal — every line is a change being authorised; (4) apply, idempotent and file-driven, re-runnable as later verdicts arrive; (5) re-resolve any series whose types changed so stale-zone healing removes stranded rows; (6) healers; (7) verify-series-display --all (0 failing) and audit-ui-truth; (8) explain every census delta; (9) save point.

*Why:* A bad apply writes a wrong number that renders to users and outlives the session that made it — apply is the highest-stakes step in the pipeline.

- ruled session 2026-08-24 (apply-batch skill "Sequence"; CHUNK1-RECOVERY §6 closing sequence)
- layer **process**
- enforced: [.claude/skills/apply-batch/SKILL.md#Sequence](../.claude/skills/apply-batch/SKILL.md) · [history/apply-research-batch-17.ts#loadVerdicts](../scripts/ingest/history/apply-research-batch-17.ts)
- **audit: none — automation backlog**
- aliases: apply-batch sequence, the apply discipline, read, don't skim, dry-run as proposal
- see: P10, P16, P17, P18, P19, P28

### P16 · Uncurated or renumbered verdict files are HELD by name

A verdict file on disk that is not yet curated into the maps, or that was written against a numbering the catalog has since changed, is listed in HELD_FILES and loudly skipped on every run; it is released one file at a time once its decisions are ruled and mapped. Because apply scripts are re-runnable, an un-held stale verdict re-applies on every run.

*Why:* mashle-magic-and-muscles: after the recap renumbering a re-run resurrected an annotation on nonexistent row 25 from a pre-renumber verdict (§12.47).

- ruled session 2026-08-25 (data-pipeline §12.47 "Mashle verdict files HELD"; apply-research-batch-17.ts HELD_FILES)
- layer **writer**
- enforced: [history/apply-research-batch-17.ts#HELD_FILES](../scripts/ingest/history/apply-research-batch-17.ts)
- **audit: none — automation backlog**
- witnesses: mashle-magic-and-muscles
- aliases: HELD_FILES, mashle HELD, stale verdict HELD, held verdict files
- see: P10, P15

### P17 · Every census delta is explained

After any apply or consolidation the census (audit-ui-truth.ts) is compared class by class to the previous census and every delta is explained. A class that moved without explanation is an unshipped bug, not a rounding error. anchor_nonmonotonic / anchor_beyond_chapter_space hits are each triaged (real reorder → annotate; junk → gate + delete; ruled → suppression), never left unexplained.

*Why:* The census is the only place a misbehaving writer surfaces as data (invariant 3); an unexplained class shuffle hides exactly that.

- ruled session 2026-08-23 (consolidate skill §5; apply-batch skill step 8)
- layer **process**
- enforced: [.claude/skills/apply-batch/SKILL.md#Explain every census delta](../.claude/skills/apply-batch/SKILL.md) · [.claude/skills/consolidate/SKILL.md#Census](../.claude/skills/consolidate/SKILL.md) · [audit-ui-truth.ts](../scripts/ingest/audit-ui-truth.ts)
- audit: `anchor_nonmonotonic`, `anchor_beyond_chapter_space`
- aliases: census + delta explanation, explain every census delta, every census delta explained
- see: P5, P18, P15

### P18 · ruling_violation MUST be 0 — fix the writer, not the data

The ruling_violation census class verifies every standing ruling outcome-side in the database. It must be 0 at every save point; anything else means a writer bypassed a shared gate, and the fix is the writer (then the healer), never a data-only correction.

*Why:* eyeshield-21 ep 74: the class tripped once on a stale override, the gap was closed forever by assert-type-overrides.ts rather than by editing the row (§12.47).

- ruled Sean 2026-08-23 (consolidate skill §5 (2026-08-23); §12.21 consolidation pass 2 (class defined))
- layer **process**
- enforced: [audit-ui-truth.ts#ruling_violation](../scripts/ingest/audit-ui-truth.ts) · [.claude/skills/consolidate/SKILL.md#MUST be 0](../.claude/skills/consolidate/SKILL.md) · [.claude/skills/apply-batch/SKILL.md#Explain every census delta](../.claude/skills/apply-batch/SKILL.md)
- audit: `ruling_violation`
- witnesses: eyeshield-21
- aliases: ruling_violation = 0 gate, ruling_violation MUST be 0, fix the writer, never the data
- see: P5, P17, P2

### P19 · After any change, verify the whole series via the app path

After any anchor or episode adjustment to a series, run verify-series-display against it BEFORE reporting the change done. The verifier renders the series through the app's exact code path (assemble.ts + buildEpisodeList) and checks every row; it is never a re-implementation, because re-implementations drift. A reorder hole renders null by rule and is reported as a hole work-list line, never a failure.

*Why:* Sean, 2026-08-23: "data keeps getting broken every time we make adjustments." oshi-no-ko's stale test harness passed while the app was wrong; assemble.ts was split out of supabaseSource.ts so the verifier could import the real path.

- ruled Sean 2026-08-23 (data-pipeline §11 "Post-adjustment whole-series verification (Sean's ruling 2026-08-23)"; §12.33 (c))
- layer **process**
- enforced: [verify-series-display.ts#verifySeries](../scripts/ingest/verify-series-display.ts) · [.claude/skills/apply-batch/SKILL.md#verify-series-display --all](../.claude/skills/apply-batch/SKILL.md)
- audit: `verify:fail`, `verify:hole`, `verify:regression`
- witnesses: oshi-no-ko, my-hero-academia
- aliases: the verifier, whole-series verifier, verify-after-adjust ruling, Oshi stale-harness lesson, post-adjustment whole-series verification
- see: P15, P6, P28

### P20 · Healers are idempotent and run from the roster

Every healer is idempotent — a re-run on a clean catalog changes nothing — and every healer appears on the roster the passes run. A healer that exists but is never run is worse than none, because it looks like coverage. The same roster serves consolidate and apply-batch.

*Why:* The consolidate and apply-batch rosters drifted (afg-continua-apply missing from apply-batch — DRIFT-LIST §B); the c3 healer's first unpaged run silently under-processed (§12.46).

- ruled session 2026-08-23 (consolidate skill §4 "Healer rescans (all idempotent)"; data-pipeline §11 maintenance audits)
- layer **process**
- enforced: [rosters.ts#HEAL](../scripts/ingest/rosters.ts) · [run-roster.ts](../scripts/ingest/run-roster.ts) · [scripts/restructure/system-census.ts](../scripts/restructure/system-census.ts)
- **audit: none — automation backlog**
- aliases: healer roster, healers idempotent, healers idempotent + rostered
- see: P31, P32, P33

### P21 · Deep runs when a rule change invalidates prior decisions

/consolidate is steps 1–8; /consolidate deep adds the full-catalog rescan against current rules. Deep runs, unasked and said so, whenever a batch or session changed a RULE — a writer gate, a lib behaviour, a typing ruling — because a rule change plausibly invalidates prior per-series decisions. apply-batch offers deep, not plain, in that case. Expect deep often while the data logic is in flux, tapering as it stabilises.

*Why:* The 27 START values seeded under the majority rule were never re-normalised after batch 14 tightened it to the sliver rule (DRIFT-LIST A-6) — the case deep exists for.

- ruled Sean 2026-08-23 (consolidate skill "Two modes"; data-pipeline §10 "/consolidate skill (Sean 2026-08-23)")
- layer **process**
- enforced: [.claude/skills/consolidate/SKILL.md#Two modes](../.claude/skills/consolidate/SKILL.md) · [.claude/skills/apply-batch/SKILL.md#Next step — offer it](../.claude/skills/apply-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: deep trigger, consolidate deep trigger, two modes
- see: P22, P23, P25, sliver rule

### P22 · Deep is REQUIRED when a ledger enforcement site changed

/consolidate deep is mechanically required whenever any ledger record's enforcement site changed since the last pass; the cheap pass suffices otherwise. Two-level deep: a routine deep skips locked series, a rule-change deep never does.

*Why:* The live trigger ("plausibly invalidates prior decisions") is judgment-heavy; with enforcement sites in the ledger the trigger becomes derivable.

- ruled session 2026-08-26 (docs/system-evolution.md §5 "Sharper deep trigger"; docs/restructure-plan.md §3 T3.3)
- layer **process**
- enforced: [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md) · [scripts/restructure/system-census.ts](../scripts/restructure/system-census.ts)
- **audit: none — automation backlog**
- aliases: sharper deep trigger, enforcement-site deep trigger, T3.3
- see: P21, P25, P33

### P23 · Notes are precedence, not blindfolds

In a deep rescan, rulings, suppressions, overrides, closed flags and "don't touch" notes are still SCANNED and respected as the default, but re-checked under current rules: a note blocking something no longer valid goes to Sean with evidence; a clear-cut change under an established rule is applied, the note updated to record the supersession, and REPORTED — never silently; an ambiguous case is flagged, researched, and presented as a verdict.

*Why:* A note that is never re-read becomes a permanent escape hatch (invariant 8); a note silently overridden becomes an unexplained delta.

- ruled Sean 2026-08-23 (data-pipeline §12.24; consolidate skill §9)
- layer **process**
- enforced: [.claude/skills/consolidate/SKILL.md#Notes are precedence, not blindfolds](../.claude/skills/consolidate/SKILL.md)
- **audit: none — automation backlog**
- aliases: notes are precedence, not blindfolds, deep rescan notes rule
- see: P21, P24, P9

### P24 · Delete with evidence; every removal is listed

Logic, rulings, staging rows, flags and scripts are removed only when the inventory shows their effect is asserted elsewhere or their subject no longer exists; reasoning is extracted BEFORE a script becomes history; every deletion appears in the pass report. Batch apply scripts and verdict files stay in the repo as records by design — they are never "dead" cleanup. A ruling keyed on a row's identity (a component's AniList id, a related work's AniList id, a watch-order position, an episode number) that matches no row of its series is dead weight, listed until it is retired with its reason or its row restored (ruling_row_orphan; the related-works map: related_work_ruling_orphan).

*Why:* Consolidate §9 stale cleanup and restructure principle 7 say the same thing; §12.52 "nothing dead found" applied it. Amended 2026-12-19 (RM81 wave 1, my yes): reviewed-specials held attack-on-titan:165790 from August to December 2026, an AniList id no component of the series carries, because every audit of the map asked only whether a row is in it; one pure match now lists such entries for every map of the kind (P9).

- ruled Sean 2026-08-23 (consolidate skill §9 "Stale cleanup"; docs/restructure-plan.md §2 principle 7)
- layer **process**
- enforced: [.claude/skills/consolidate/SKILL.md#Stale cleanup](../.claude/skills/consolidate/SKILL.md) · [docs/restructure/restructure-plan.md#Delete with evidence](../docs/restructure/restructure-plan.md) · [lib/ruling-orphans.ts#rulingOrphans](../scripts/ingest/lib/ruling-orphans.ts) · [lib/ruling-orphans.ts#ROW_KEYED_MAPS](../scripts/ingest/lib/ruling-orphans.ts) · [audit-ui-truth.ts#ruling_row_orphan](../scripts/ingest/audit-ui-truth.ts) · [audit-discovery.ts#related_work_ruling_orphan](../scripts/ingest/audit-discovery.ts)
- audit: `ruling_row_orphan`, `related_work_ruling_orphan`
- witnesses: attack-on-titan
- aliases: delete with evidence, stale cleanup, every deletion listed, ruling orphan, ruling_row_orphan, a ruling with no row
- see: P23, P34

### P25 · Permanence tiers: finished, Sean-signed series are LOCKED

A series that is FINISHED and FULLY PUBLISHED, with its mapping researched, cross-verified and Sean-signed, is LOCKED: its decisions are permanent and it drops out of routine deep rescans, revisited only when a rule change explicitly touches it. Airing, ongoing and unverified series stay in the active pool. The locked set grows until deep passes become rare.

*Why:* Designed 2026-08-23; BUILT 2026-08-26 as the first post-restructure /add-rule (plan D-6): the LOCKED ruling map (Sean-signed entries only), series.permanence mirrored by the healer, and two outcome classes — permanence_candidate (the mechanical half: anime finished, source finished where an instrument exists, mapping full, a research/manual-tier anchor, no open census item) is the signing queue; permanence_violation (a locked series failing any of it) catches data drifting under a lock. 15 candidates were named by §12.46/§12.52; the census now computes the list.

- ruled Sean 2026-08-23 (data-pipeline §12.24; §12.52; docs/restructure-plan.md §7 D-6)
- layer **both**
- enforced: [lib/rulings/permanence.ts#LOCKED](../scripts/ingest/lib/rulings/permanence.ts) · [assert-overrides.ts#assertPermanence](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#permanence_violation](../scripts/ingest/audit-ui-truth.ts) · [supabase/migrations/20260826500000_series_permanence.sql](../supabase/migrations/20260826500000_series_permanence.sql) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md) · [.claude/skills/research-batch/SKILL.md](../.claude/skills/research-batch/SKILL.md)
- audit: `permanence_candidate`, `permanence_violation`
- witnesses: sket-dance, bobobo-bo-bo-bobo, rurouni-kenshin, hellsing, noragami, rosario-vampire, d-gray-man, arms-alchemy, blade-of-the-immortal-ona, space-adventure-cobra, emma-a-victorian-romance, detective-school-q, fist-of-the-blue-sky, x, tokyo-mew-mew
- aliases: permanence tiers, permanence tier, LOCKED, locked series, permanence locks, permanence_candidate, permanence_violation, routine deep skips locked, signing queue
- see: P21, P22

### P27 · Gates before commit: the Profile's gate line, every step

Before any commit, the gate passes: the `gate:` line of the Profile in CLAUDE.md, every step, exit 0. AMENDED 2026-12-16 (the tidy: the record named four steps where the gate had nine, each added on a ruling of its own). The steps and why each is there: npx tsc -b --noEmit (`tsc -p .` on the solution tsconfig checks nothing; scripts/ingest/ is in the build graph through tsconfig.scripts.json since 2026-08-26, so the gate covers the pipeline); npm run lint; npm test; npm run build; npm run ledger:check (the ledger and every citation of it); npm run palette:check (the episode-type colors told apart under every color vision, RM46); npm run fields:check (every field 16 px on a touch screen, so iOS never zooms; it reads the build); npm run e2e (the suite every interface passes, docs/interfaces.md §6: Playwright in the installed Chrome against the build, Supabase answered from e2e/fixtures/); node scripts/kit-shape.mjs (the kit's shape check; red is blocking). src/integrations/supabase/types.ts is regenerated after any migration so the gate stays real.

*Why:* The 2026-08-23 allBoundaries() regression: the helper vanished in a refactor and every card open threw while a vacuous `tsc -p .` pass, the verifier and the census all stayed green. Until T2.0, scripts/ was type-checked by nothing.

- ruled session 2026-08-23 (data-pipeline §12.34 (a); §10 "Frontend gate is tsc -b (2026-08-23 s2)"; CLAUDE.md "Gates before any commit"; restructure-plan T2.0)
- layer **process**
- enforced: [CLAUDE.md#Gates before any commit](../CLAUDE.md) · [tsconfig.scripts.json](../tsconfig.scripts.json) · [.claude/skills/consolidate/SKILL.md#Frontend contract](../.claude/skills/consolidate/SKILL.md)
- **audit: none — automation backlog**
- aliases: tsc -b gate, frontend gate, gates before commit, gates before any commit, frontend gate is tsc -b
- see: P28, P19

### P28 · Every piece ends at a save point; the next step is offered

Each piece of work — a wave, an apply, a consolidation, a restructure track item — ends at a save point: gates green, docs/changelog entry, memory refreshed as a refresh point, a commit whose message reads as the ruling record, push. The report states the census delta, the cycle position, and the recommended next step, and ASKS; anything awaiting Sean is an explicit open decision, never a silent TODO. A usage limit costs one piece.

*Why:* Restructure principle 5 / decision D-8 generalise what the skills already do: the batch-17 recovery worked because every chunk closed at a committed save point.

- ruled session 2026-08-23 (consolidate skill §8; apply-batch skill step 9 + "Next step"; research-batch "Next step"; restructure-plan §2 principle 5, §7 D-8)
- layer **process**
- enforced: [.claude/skills/consolidate/SKILL.md#Save point](../.claude/skills/consolidate/SKILL.md) · [.claude/skills/apply-batch/SKILL.md#Next step — offer it](../.claude/skills/apply-batch/SKILL.md) · [.claude/skills/research-batch/SKILL.md#Next step — offer it](../.claude/skills/research-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: save point, next-step offer, no silent TODO, offer it, don't assume it
- see: P27, P13, P29

### P29 · Capture: every learning is routed to a durable, named home

When something is learned it is routed and the route stated: a RULE → a ledger record with its enforcement site, then a writer gate in lib, then an audit class; a SOURCE TRAP → the research-agent definition; a PIPELINE TRAP → the apply-batch skill; a RULING from Sean → the curated map with reasoning inline (and the ledger if it generalises); a PROCESS FIX → the skill plus a changelog entry. If nothing was learned, say so. A learning with no durable home is re-learned at full price.

*Why:* Four CHUNK1 traps marked "capture to research-agent" were never captured (DRIFT-LIST §B); the mashle HELD trap lived only in the log.

- ruled Sean 2026-08-24 (CLAUDE.md "Capture — where a new learning goes"; consolidate skill §10; apply-batch "Next step" step 7)
- layer **process**
- enforced: [CLAUDE.md#Capture](../CLAUDE.md) · [.claude/skills/consolidate/SKILL.md#Close the loop](../.claude/skills/consolidate/SKILL.md) · [.claude/skills/apply-batch/SKILL.md#capture](../.claude/skills/apply-batch/SKILL.md)
- **audit: none — automation backlog**
- aliases: capture, capture routing, close the loop, the capture table
- see: P1, P30, P31

### P30 · Judgment → gate → audit; an empty audit cell is the backlog

Every rule should end up enforced by a writer gate and verified by an audit class; when that happens the rule stops costing model attention forever. Every ledger record has an enforcement site AND an outcome check; a live data rule with no audit class is visibly the automation backlog, and each pass says which rules still lack one.

*Why:* 69 of 88 §10 rows had no audit class at T0; each is a rule still costing a model on every pass.

- ruled Sean 2026-08-24 (apply-batch skill "The standing goal"; consolidate skill §10 "Check the gates are real"; docs/system-evolution.md §2)
- layer **process**
- enforced: [.claude/skills/apply-batch/SKILL.md#The standing goal](../.claude/skills/apply-batch/SKILL.md) · [.claude/skills/consolidate/SKILL.md#costing model attention](../.claude/skills/consolidate/SKILL.md) · [scripts/restructure/ledger-check.ts#noAudit](../scripts/restructure/ledger-check.ts)
- **audit: none — automation backlog**
- aliases: judgment → gate → audit, judgment to gate to audit, the standing goal, direction of travel, check the gates are real
- see: P5, P29, P31

### P31 · /add-rule: gate → edges → audit → heal → deltas → record *(planned)*

A new rule enters in one sequence: (1) the gate in scripts/ingest/lib/, never inline; (2) rebuild and deploy all four edges; (3) the outcome audit class; (4) heal the catalog and triage every row the gate refuses; (5) explain every census delta; (6) the ledger record with enforcement site, audit class and a witness; (7) commit as a ruling record, then /consolidate deep where the trigger applies. Proven on two exercises (AIR_DATE_OVERRIDES, then a second data rule) before it is trusted.

*Why:* The D1 MU-conflation gate followed this sequence exactly from judgment; the loop consolidate-detects → add-rule-builds → deep-verifies currently has a human-shaped hole.

- ruled session 2026-08-24 (docs/system-evolution.md §3 "Build /add-rule"; docs/restructure-plan.md §3 T3.1)
- layer **process**
- enforced: [docs/restructure/system-evolution.md#Build `/add-rule`](../docs/restructure/system-evolution.md) · [docs/restructure/restructure-plan.md#T3.1](../docs/restructure/restructure-plan.md)
- **audit: none — automation backlog**
- aliases: /add-rule, add-rule, add-rule sequence, T3.1
- see: P2, P3, P5, P17, P30

### P32 · Completeness is an outcome: walks prove processed = total

Every catalog walk reads through a paged selectAll with an exact count, reports processed/total, and FAILS if short; a walk that cannot prove completeness fails closed. Healers no-op on a clean catalog (the idempotency check). No unpaged select on a table that can exceed the 1000-row page. AMENDED 2026-12-20 (RM102): every page of a walk is cut from ONE order — the table's primary key closes the ORDER BY after the caller's own (lib/paged-read.ts#TABLE_KEYS), a key read twice throws, and a table with no key there is refused before its first page. Postgres promises no order without one: a filtered read of episode_chapters came back with one position's rows missing and others twice at the exact count (RM101's edge repair, cardcaptor-sakura 9).

*Why:* syncAnchors' unpaged per-series episode select lets one-piece and detective-conan rows past 1000 pass the A1 allow-list as row-less (DRIFT-LIST §E.2); the first c3 healer under-processed silently (§12.46).

- ruled Sean 2026-08-26 (docs/restructure-plan.md §3 T2.3; DRIFT-LIST §E.2)
- layer **writer**
- enforced: [lib/db.ts#selectAll](../scripts/ingest/lib/db.ts) · [lib/paged-read.ts#walkPages](../scripts/ingest/lib/paged-read.ts) · [lib/paged-read.ts#TABLE_KEYS](../scripts/ingest/lib/paged-read.ts) · [scripts/restructure/unpaged-selects.ts](../scripts/restructure/unpaged-selects.ts)
- **audit: none — automation backlog**
- witnesses: one-piece, detective-conan, cardcaptor-sakura
- aliases: completeness as an outcome, completeness sidecar, T2.3, healer-pagination trap
- see: P20, P33, A1

### P33 · System census checks the reference structure mechanically

`npm run census -- --system` asserts: every ledger enforcement path and symbol resolves; every audit class exists; every rule id cited in skills, agents, PROTOCOL and maps is live; PROTOCOL and skills contain ids, not rule prose; every scripts/ingest/*.ts is on a pull/heal/census roster, in history/, or lib-support; generated docs are not stale; edge bundles match the lib hash; the one-hop cases pass. It is consolidate step 0 and blocking while red during the restructure phase.

*Why:* Files existing is not a metric — broken citations, unrostered healers and stale generated docs are all invisible until something asserts them.

- ruled Sean 2026-08-26 (docs/restructure-plan.md §3 T2.4, T2.7; ledger-check.ts is the first piece. Its roster clause also stood in the kit as backend B23 ("every script is on a roster: standard, which runs in order, or event, which runs by hand on a named trigger") from 2026-10-28 until 2026-12-08, when Sean ruled the kit's one-project principles back to their repos (claude-kit R30); its homes now are this record (an unlisted script is refused), P20 (healers run from the roster), P40 (an event script is read and dry-run first) and P42 (the run stops at the first failure))
- layer **process**
- enforced: [scripts/restructure/system-census.ts](../scripts/restructure/system-census.ts) · [package.json#system:census](../package.json)
- **audit: none — automation backlog**
- aliases: system census, T2.7, three rosters, T2.4, kit backend B23
- see: P4, P20, P22, P30, P32

### P34 · Historical apply scripts are kept as records, non-runnable

One-shot apply scripts move to history/ with their reasoning extracted first; they are non-runnable by convention AND by the roster check, and are never deleted while they are the record of a ruling. A live script is on a roster; a historical one is not.

*Why:* Re-running apply-research-batch.ts recreates the fist-of-the-blue-sky 23–26 OVA span demoted 2026-08-25; apply-research-aot-s4p2.ts reverts ep 87 start 130→123; the dr-stone row-95 creation contradicts the later order-only ruling (DRIFT-LIST §E.5).

- ruled Sean 2026-08-26 (docs/restructure-plan.md §7 D-5; §3 T2.5; DRIFT-LIST §E.5)
- layer **process**
- enforced: [history/README.md](../scripts/ingest/history/README.md) · [scripts/restructure/system-census.ts](../scripts/restructure/system-census.ts) · [scripts/restructure/history-records.ts#historyRecordCheck](../scripts/restructure/history-records.ts) · [rosters.ts#ROSTERED](../scripts/ingest/rosters.ts)
- **audit: none — automation backlog**
- witnesses: fist-of-the-blue-sky, dr-stone
- aliases: history/, historical apply scripts non-runnable, history non-runnable, T2.5, D-5
- see: P24, P33, P16

### P36 · Cross-model check the frames, not just the data

The spec-writer cannot see their own bad frame: a pass by a different model over the plan and the rule framing (the one that produced restructure-plan v2) is repeated after the T4.0 glossary session — and again after the build, against what got built. PERFORMED 2026-08-26 (Sean + Cursor, live in the closing thread): the frame held — glossary §1 matches the build, the success test passes (no 'anime only' type; Madoka is not Black Clover 130-157), and T28 / A44 / the incorporation basis are growth on the frame, not a second system. Data verification (R23) covers verdicts; this covers the spec that pointed the agents.

*Why:* The residual blind spot the session cannot cover itself is a subtly wrong SPEC — agents pointed at the wrong chapter space, a mis-scoped target (CLAUDE.md "How steps 3–4 run in practice").

- ruled Sean 2026-08-25 (docs/restructure-plan.md §2 principle 8)
- layer **process**
- enforced: [docs/restructure/restructure-plan.md#Cross-model check the frames](../docs/restructure/restructure-plan.md) · [docs/runbook.md#Model policy](../docs/runbook.md)
- **audit: none — automation backlog**
- aliases: cross-model check the frames, frame check after T4.0, principle 8
- see: R23, R24, P1

### P37 · Episode-level display reads only the hydrated series

Any component that renders episode-level data consumes the HYDRATED series (getById: episode rows, anchor mappings, boundaries, watch-order); the shallow list item renders identity fields only and never derives episode facts.

*Why:* Sean's Kenshin card report (2026-08-23): the first diagnosis blamed a stale client until his screenshot disproved it — reproduce through the real modules before diagnosing.

- ruled Sean 2026-08-23 (data-pipeline §12.19a; §10 "Metadata contract")
- layer **display**
- enforced: [src/data/catalog/supabaseSource.ts#getById](../src/data/catalog/supabaseSource.ts) · [src/components/AnimeCard.tsx](../src/components/AnimeCard.tsx)
- **audit: none — automation backlog**
- aliases: metadata contract, card-hydration rule, hydration contract, hydrated series only
- see: P6

### P38 · Retired wording is a ledger field the gate greps

When a clause of a rule is amended or retired, the EXACT replaced strings go in that record's `retiredPhrases` at amendment time, before the commit — never in aliases (aliases must keep resolving old citations). ledger-check is red while any of them survives in a LIVE scope: rule titles and statements, lib and script comments, skills, agent definitions, runbook / architecture / STATE. The changelog, research outputs and pinned protocols, history/ and the generated docs keep the old words on purpose and are not scanned. Two statements that MEAN the same thing are judgment, not a detector: a same-record clash (the C5 sentence of 2026-09-03) is caught only if the replaced clause is listed when the amendment is made — that is the protocol. The companion outcome class `annotation_contradicts_row` lists a standing note that asserts THE ROW HAS NO ANCHOR ('no anchor by design' and its kin — a small banned set, not note parsing; never 'position-less' or 'anchor_hostile', which mixed rows use about a sliver while correctly holding an END) on a row that carries an anchor. The class lists; it does not rewrite notes. Scope of the grep includes lib/rulings/ string values (entry reasons, standing notes) — live prose, and where a retired clause actually sits.

*Why:* 2026-09-04: the A44 amendment of 09-03 retired 'acts that sit behind an earlier anchor' but left the same clause standing in other words in A44 ('unless anchoring it would relocate the reader') and in T28 — Cursor found it by reading; the sailor-moon 167/168 standing notes said 'no anchor by design' on anchored rows for eight days while the T26 healer re-asserted them every pass; and the C5 sentence added on 09-03 contradicted C5's own unseen regime. The split is script vs prose: what a grep can hold, a grep holds; the rest is the amendment protocol.

- ruled Sean 2026-09-04 (Sean + Cursor, the three tightenings (2026-09-04); §12.114)
- layer **process**
- enforced: [scripts/restructure/ledger-check.ts#checkRetiredPhrases](../scripts/restructure/ledger-check.ts) · [lib/ledger/types.ts#Rule](../scripts/ingest/lib/ledger/types.ts) · [audit-ui-truth.ts#annotation_contradicts_row](../scripts/ingest/audit-ui-truth.ts) · [.claude/skills/add-rule/SKILL.md](../.claude/skills/add-rule/SKILL.md) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md)
- audit: `annotation_contradicts_row`
- witnesses: sailor-moon, naruto-shippuden
- aliases: retired phrases, retiredPhrases, retired wording, retired-phrase register, stale clause check, note-vs-row check
- see: P21, P23, P29, P31, A44, T28, C5

### P39 · Visibility: list only series with classified types

series.visibility ∈ public | staged is DERIVED (lib/rulings/visibility.ts#deriveVisibility), never hand-set: PUBLIC when a CLASSIFIER typed the rows — an afl or afg registration, a T6 pin on the series (EPISODE_TYPE_OVERRIDES: research / Sean typed it), a ruled manual grid (MINTED_GRIDS, G59 path C) — or a PUBLISHED ruling names the series (the per-row provenance column rendering a default row as an honest dash is the eventual case); else STAGED — reachable by id (the honest dash renders), absent from the app's list and search (supabaseSource#list / #search filter on it). A seeded series (I42 / G52) is therefore staged at creation; an adoption (I44) publishes it on the next assert. assert-overrides#assertVisibility mirrors the derivation; a stored value that disagrees is a ruling_violation; series_staged lists what is hidden. P6's 'hidden' is a sanctioned degrade — a wiki-minted grid typed by the canon-tier default is an honest census queue (type_default_unclassified) but a claim on a browse page. AMENDED 2026-09-06 (the step-2 rows pass): a ruled grid (G59 path C) publishes the series only when the grid declares its TYPES ruled (`typesRuled` — researched standings, the Shonan grid); a grid whose types are the canon-tier default (the eight seeded OVA runs) leaves the series STAGED until the standing programme types it — a default is a plausible guess, never a shown truth (P6).

*Why:* Discovery step 3 (2026-09-05): the app's list() reads every series row, so the first seeded series would have been public the moment it existed with default-typed rows — Cursor: 'a staged visibility column is required, not optional'; PROPOSAL.md v2.2 §1.7 / §9 row 5. The first live run staged six existing entries: four typed by ruling (cardcaptor-sakura-clear-card, ranking-of-kings-the-treasure-chest-of-courage, kinnikuman — T6 pins; shounan-junai-gumi — a ruled grid), which is why pins and grids count as classifiers, and two carrying all-canon defaults with no classifier at all (elemental-gelade, city-hunter — AFL index slugs whose pages never staged), which stay staged as the honest outcome; the witness seeds derive staged at creation.

- ruled Sean 2026-09-05 (scripts/ingest/research/discovery/PROPOSAL.md v2.2 §1.7 and §9 go-list row 5; Sean's go 2026-09-05)
- layer **both**
- enforced: [lib/rulings/visibility.ts#deriveVisibility](../scripts/ingest/lib/rulings/visibility.ts) · [lib/rulings/visibility.ts#PUBLISHED](../scripts/ingest/lib/rulings/visibility.ts) · [assert-overrides.ts#assertVisibility](../scripts/ingest/assert-overrides.ts) · [audit-ui-truth.ts#series_staged](../scripts/ingest/audit-ui-truth.ts) · [src/data/catalog/supabaseSource.ts](../src/data/catalog/supabaseSource.ts) · [lib/seed.ts#seedSeries](../scripts/ingest/lib/seed.ts) · [supabase/migrations/20260905130000_flag_kinds_visibility.sql](../supabase/migrations/20260905130000_flag_kinds_visibility.sql)
- audit: `series_staged`, `ruling_violation`
- witnesses: elemental-gelade, city-hunter, cardcaptor-sakura-clear-card, shounan-junai-gumi, kinnikuman
- aliases: visibility, series visibility, staged, staged series, series_staged, PUBLISHED, deriveVisibility, assertVisibility, hidden until classified, staged on seed, public by classifier
- see: P6, I42, G52, I44, G59, T6, P37

### P40 · No script deletes a series; a deletion is a ledger entry

A `series` row is deleted by exactly one path — rebuild.ts, a canonical-shape migration under Sean's explicit authorization — and by no audit, healer or puller: an exclusion is a source_map disposition (I11) and its staging row, never canonical, and a slug that equals a series id is a LISTING for a ruling. Every series creation and deletion is recorded in `series_ledger` (id, created_at, deleted_at, note) by database triggers the application cannot skip — evidence a cascade cannot erase — and the census class series_deleted_unruled lists any deletion no ruling names (lib/rulings/deleted-series.ts). The AFL fixture index (scripts/ingest/fixtures/afl-shows-index.html) is a matcher fixture, never an authority (G44 / G51): alias-corrupt pages are refused at the writer (G8, stageAfl's title / alias mismatch → parse_integrity), so the flag is the corrupt-page listing and no script re-judges it. The manual exclusions (lib/rulings/title-exclusions.ts) are asserted by a standard healer (assert-overrides#assertDispositions), never by an event script someone must remember to run; audit-titles.ts is retired to history/. An EVENT roster script runs only on its trigger, after it has been read, dry-run first where it has one — and a script with no dry-run is never assumed to have one (afg-expansion has none).

*Why:* INCIDENT-2026-09-05 (scripts/ingest/research/discovery/INCIDENT-2026-09-05.md): to apply one slug exclusion the session ran audit-titles.ts without reading it; its exclude() judged 27 staged pages corrupt against a STALE fixture index (every verdict false) and deleted the `series` row whose id equalled each slug — six series gone through every cascade (chrono-crusade, kinnikuman, orient, kakegurui, city-hunter, elemental-gelade), four living series' pages excluded and unstaged, 31 source_map rows flipped, 24 flags dismissed, and the cascades erased the evidence with the data. No point-in-time recovery existed. Recovered the same day through the existing writers (option A, Sean's decision), with residues only where a value lived in a DB column no map records (mapping_mode, asterisk_review). Cursor's fix list (2026-09-05): audit-titles must not delete canonical; the fixture index is not an authority; tombstone + census class; event scripts are read, dry-run, or not run; move the script off the live roster — all five landed here.

- ruled Sean 2026-09-05 (scripts/ingest/research/discovery/INCIDENT-2026-09-05.md §The durable fix; Sean 2026-09-05 ('lets start the recovery' with Cursor's fix list); changelog §12.126. Also stood in the kit as backend B24 ('no script deletes a canonical identity row: a deletion is a ledger entry made by a trigger') from 2026-10-28 until 2026-12-08, when Sean ruled the kit's one-project principles back to their repos (claude-kit R30); this record is its one home now, and it holds the event-script clause of kit backend B23 too)
- layer **both**
- enforced: [supabase/migrations/20260905150000_series_ledger.sql](../supabase/migrations/20260905150000_series_ledger.sql) · [lib/rulings/deleted-series.ts#RULED_DELETIONS](../scripts/ingest/lib/rulings/deleted-series.ts) · [audit-ui-truth.ts#series_deleted_unruled](../scripts/ingest/audit-ui-truth.ts) · [assert-overrides.ts#assertDispositions](../scripts/ingest/assert-overrides.ts) · [lib/rulings/title-exclusions.ts#MANUAL_EXCLUDE](../scripts/ingest/lib/rulings/title-exclusions.ts) · [history/audit-titles-RETIRED-2026-09-05.ts](../scripts/ingest/history/audit-titles-RETIRED-2026-09-05.ts) · [rebuild.ts](../scripts/ingest/rebuild.ts) · [.claude/skills/apply-batch/SKILL.md](../.claude/skills/apply-batch/SKILL.md) · [.claude/skills/discover/SKILL.md](../.claude/skills/discover/SKILL.md) · [.claude/skills/consolidate/SKILL.md](../.claude/skills/consolidate/SKILL.md)
- audit: `series_deleted_unruled`
- witnesses: chrono-crusade, kinnikuman, orient, kakegurui, city-hunter, elemental-gelade
- aliases: no script deletes a series, series deletion, the tombstone ledger, series_ledger, series_deleted_unruled, RULED_DELETIONS, the fixture index is not an authority, audit-titles retired, assertDispositions, the event-script trap, read it, dry-run it, or do not run it, INCIDENT-2026-09-05, the audit-titles incident, kit backend B24
- see: G57, I11, I1, G8, G44, G51, P5, P9, P20, P34

### P41 · No cron secret, no run: refresh functions fail closed

An edge refresh function runs its work only for a caller whose `x-cron-secret` header equals the function's `CRON_SECRET`. A `CRON_SECRET` that is unset, empty or blank refuses EVERY call with 503 and names the cause; a missing or different header is 401. The decision is one lib function (lib/cron-auth.ts#checkCronSecret) and every runner under supabase/functions/_src wraps its handler in cronHandler — no runner reads the secret itself (P2). The test imports each runner under _src and fails for a runner that is not behind the gate, and for a new runner with no case.

*Why:* Until 2026-12-08 all five runners carried `if (secret && header !== secret) return 401`, which is OPEN when the secret is missing: a function deployed without `CRON_SECRET` would run a whole refresh — source fetches under our User-Agent, staging and canonical writes with the service key — for any caller holding the public anon key. Found by the kit's backend survey of 2026-10-28 (Open 2); the fix waited on the roadmap as RM9. An unset value is refused and named, never defaulted (kit testing T15); each runner's case was run with the old check put back and went red (kit testing T18).

- ruled Sean 2026-10-28 (claude-kit docs/runs/2026-10-28-backend-survey.md Open 2 (Sean's ten calls of 2026-10-28, kit practices/backend-and-data.md); docs/PLAN.md RM9; built 2026-12-08 (claude-kit R30), changelog §12.161)
- layer **process**
- enforced: [lib/cron-auth.ts#checkCronSecret](../scripts/ingest/lib/cron-auth.ts) · [lib/cron-auth.ts#cronHandler](../scripts/ingest/lib/cron-auth.ts) · [supabase/functions/_src/refresh-afl.ts#cronHandler](../supabase/functions/_src/refresh-afl.ts) · [supabase/functions/_src/refresh-afg.ts#cronHandler](../supabase/functions/_src/refresh-afg.ts) · [supabase/functions/_src/refresh-anilist.ts#cronHandler](../supabase/functions/_src/refresh-anilist.ts) · [supabase/functions/_src/refresh-mu.ts#cronHandler](../supabase/functions/_src/refresh-mu.ts) · [supabase/functions/_src/refresh-discovery.ts#cronHandler](../supabase/functions/_src/refresh-discovery.ts) · [lib/cron-auth.test.ts#every edge runner is behind the gate](../scripts/ingest/lib/cron-auth.test.ts)
- **audit: none — automation backlog**
- witnesses: cron-auth.test.ts: every edge runner is behind the gate (P41)
- aliases: the cron gate, cron secret, CRON_SECRET, x-cron-secret, cronHandler, checkCronSecret, the edge functions fail closed, RM9
- see: P2, P3, P4, P9

### P42 · A roster run stops at the first failure

run-roster.ts runs a roster's standard entries in the listed order, and every step must exit 0: the first step that does not ends the run with that step's status, and no later entry runs. A healer that half-ran is worse than one that did not run, and the entries after it would work on a state the failed one left unfinished. Event entries are listed, never run by the runner (P40).

*Why:* The runner has stopped this way since it was built (restructure T2.4, 2026-08-26), and its comment cited P32, whose statement is about a catalog walk proving processed = total, not about the runner: the behavior was held by one line of code and by no record. The kit carried it as backend B48 from 2026-10-28 (its backend survey of this repo) until 2026-12-08, when Sean ruled the kit's one-project principles back to their repos; this record is where it stands now. No test holds it yet: ledger-check fails if the stopping line leaves the file, and nothing runs the runner against a failing step.

- ruled session 2026-08-26 (scripts/ingest/run-roster.ts header (commit 38ea3f49, restructure T2.4); kit practices/backend-and-data.md B48 from 2026-10-28 until 2026-12-08 (Sean's ruling on the kit's one-project principles, claude-kit R30: 'I agree with your recommended'); changelog §12.163)
- layer **process**
- enforced: [run-roster.ts#process.exit(r.status ?? 1)](../scripts/ingest/run-roster.ts)
- **audit: none — automation backlog**
- aliases: a roster run stops at the first failure, first failure stops the run, a healer that half-ran, kit backend B48
- see: P20, P32, P33, P40

### P43 · No hand values: the rule is looked at first

Where a hand value seems needed, or two rules or two stored facts disagree, the work pauses and the rule is looked at first: a rule that captures the case, an adjustment to a rule, or a named exception that Sean grants. A hand-set value that differs from its rule is never overwritten and never released: the row or the rule is put right.

*Why:* 877 continue points were set by hand; at the dry run of 2026-12-20, 831 equaled the rule and were released, and 29 differed. The same day, an annotation and a row disagreed on 498 chapters and the rows alone moved 78 continue points, 57 past a chapter research had called partly adapted: the rule was looked at before anything was written.

- ruled Sean 2026-12-20 (docs/restructure/2026-12-20-rm78-step4/RULES.md lines 12 and 24 (my rulings of 2026-12-20, the workshop's rounds: RECORD.md beside it); built 2026-12-20, RM78 step 4)
- layer **process**
- enforced: [docs/restructure/2026-12-20-rm78-step4/RULES.md](../docs/restructure/2026-12-20-rm78-step4/RULES.md) · [lib/continue-release.ts#planHandContinueRelease](../scripts/ingest/lib/continue-release.ts) · [lib/census-checks.ts#continueHandSet](../scripts/ingest/lib/census-checks.ts) · [lib/census-checks.ts#annotationsAgainstRows](../scripts/ingest/lib/census-checks.ts)
- audit: `continue_hand_set`, `annotation_against_row`
- witnesses: fist-of-the-north-star, d-gray-man
- aliases: no hand values, the work pauses and the rule is looked at first, where a hand value seems needed, RULES line 24
- see: P9, P10, C7, C2

## Alias index

- --status-only → `G61`
- (best estimate) → `C12`
- * Filler marker → `T16`
- /add-rule → `P31`
- /discover → `I42`
- ±12 alignment → `N16`
- ±2 gate → `I25`
- ±2/lag finalize gate → `I25`
- ≥2 sources → `R3`
- 0.8 band → `N23`
- 2+ independent sources per anchor → `R3`
- 2+ sources → `R3`
- 365-day rule → `G54`
- 40-chapter band → `C8`
- 6–8 wave cap → `P12`
- a bigger piece from elsewhere is a part → `C10`
- a correction replaces the words evidence invalidates → `R33`
- a healer that half-ran → `P42`
- a licence is not adoption → `T26`
- a license is not adoption → `T26`
- a page adopts a series → `I44`
- a part is in the list → `C10`
- a researched list names what it was read from → `R32`
- a roster run stops at the first failure → `P42`
- a row that says whole there is put right → `C13`
- a ruling with no row → `P24`
- a short showing carries its weight → `T33`
- a shorts spin-off is an extra → `I48`
- a skip is a fact on the row → `C2`
- a stamp hides a field it did not write → `G61`
- a tag routes, research asserts → `I47`
- a wave is the unit of loss → `P12`
- a worked-out fact says so → `C12`
- a writer deletes only rows it minted → `G57`
- A-11 → `G54`
- A-4 → `R20`
- A-5 → `T8`
- A-6 → `A10`
- A-8 → `G4`
- A-9 → `G52`
- A1 / D1 episode-type refusal → `G36`
- A1 / D4 chart → `A5`
- A1 / D4 episode-type refusal → `A5`
- A1 + sliver rule → `A10`
- A1 at the MU writer → `G36`
- A1 outcome verification → `A6`
- A1 rule → `A1`
- A1 triage → `A6`
- A1-triage lane → `R27`
- A1/D4 → `A5`
- A2/A3 → `A2`
- A2/A3 rejected-as-anchors → `A2`
- A4 coverage=max → `A4`
- A4 finale rule → `A4`
- A4 rule → `A4`
- acknowledged approximation → `A7`
- add-rule → `P31`
- add-rule sequence → `P31`
- adoptByIdentity → `I44`
- adopted → `T26`
- adopted annotation → `T26`
- adopted basis → `T26`
- adoption → `I44`
- adoption gate → `I44`
- adoption_held → `I44`
- AFG "* Filler" title-marker rule → `T16`
- AFG alignment gate → `N16`
- AFG as story-flow reference → `I20`
- AFG continua source → `G22`
- AFG episode-numbering conversion → `N15`
- AFG extension (merge, never replace) → `I29`
- AFG match tiers → `I3`
- AFG numbering alignment → `N16`
- AFG numbering alignment gate → `N16`
- AFG page parse guards → `G20`
- AFG re-fetch lesson → `G51`
- AFG structural cross-check → `G30`
- AFG structuring is evidence → `I20`
- AFG title-marker rule → `T16`
- AFG_CHART_SUPPRESSED → `G26`
- afg-continua → `G22`
- AFG-expansion typing → `T15`
- AFG-expansion typing sweep → `T15`
- afg-extend → `I29`
- AFL alias corruption → `G8`
- AFL anime_canon mapping → `T27`
- AFL attaches later → `I44`
- AFL class map → `T1`
- AFL has nothing → `G59`
- AFL is the type authority → `T4`
- AFL label past table stop → `T4`
- AFL owns episode types → `T5`
- AFL page boundaries are the starting hypothesis → `I18`
- AFL row parse contract → `G7`
- AFL wins → `T5`
- AFL wins, always → `T5`
- afl_anime_canon_unruled → `T27`
- AFL-lag class → `I27`
- AFL-range merge → `I32`
- AFL-range merge on refresh → `I32`
- AFL-range merge rule → `I32`
- AFL/AFG advisory → `T4`
- aflAnimeCanon → `T27`
- after-story volume → `N36`
- afterGlimpse → `C11`
- agent contract → `R8`
- agent is read-only → `R22`
- air date override pass → `G53`
- AIR_DATE_OVERRIDES → `G53`
- AIR_DATE_WINDOW_ACK → `G55`
- air-date order gate → `G54`
- air-date overrides → `G53`
- air-date withheld → `G54`
- airdate regression → `G54`
- AIRDATE_ORDER_ACK → `G54`
- airdate_regression → `G54`
- airdate_withheld → `G54`
- airing-first queue → `G58`
- airing-lag allowance → `I26`
- airing-other → `T31`
- airing-pin rule → `G34`
- alias defense → `G8`
- alias-corruption defense → `G8`
- alias-corruption exclusion → `I14`
- aligned divergent anime_only manga_only → `A46`
- alignment gate → `N16`
- all four edges → `P3`
- ALTERNATIVE edge → `I40`
- ambiguity rule → `I4`
- anchor = honest record → `A8`
- anchor density → `R14`
- anchor freshness → `A27`
- anchor monotonicity → `A20`
- anchor numbering conversion → `N14`
- anchor numbering translation → `N13`
- anchor precedence → `A24`
- anchor suppression → `A44`
- anchor tier precedence → `A24`
- anchor volume mismatch → `V11`
- anchor_gap_research target → `A39`
- ANCHOR_SUPPRESSED → `A44`
- anchor_volume_mismatch → `V11`
- anchor_without_row → `A42`
- anchor-aware interpolation → `A33`
- anchor-freshness rule → `A27`
- anchored interpolation → `A33`
- anchored row-less episodes → `A42`
- anchorless rows → `A44`
- anchors never encode resume positions → `A32`
- anchors_held → `A48`
- anchors_removed → `A48`
- anchorsReachEnd → `A37`
- AniFiller seed → `I10`
- AniList naming authority → `I7`
- AniList rankings → `G60`
- anilist_resolve_debt → `G58`
- aniListHash → `G58`
- anime only retired → `T27`
- anime parity → `C2`
- anime_only badge retired → `T19`
- anime_only homonym → `T22`
- anime-only telling → `T30`
- anime-only-canon ≠ anchor desert → `T14`
- anime-only-canon has no chapter counterpart → `T14`
- anime-only-canon retired → `T27`
- anime→manga linkage → `I38`
- annotation deletion → `A45`
- annotation kind vocabulary → `R10`
- annotation kinds → `R10`
- annotation retirement → `A45`
- annotation_invalid → `T26`
- annotation_retired_standing → `A45`
- annotation_without_row → `A42`
- annotation-delete shape → `A45`
- annotations are first-class → `A43`
- ANY debate about final episodes → `T13`
- AoT 88-89 lesson → `A26`
- AoT 88-89 report → `A26`
- AoT ep-87 rule → `A12`
- AoT Final Chapters finding → `I33`
- AoT-87 extension → `A17`
- AoT-87 rule → `A12`
- AoT-87 rule (extended) → `A17`
- api.php rule → `R6`
- apply-batch sequence → `P15`
- apply-continue-points → `C9`
- arc_row_conflict → `T30`
- arc-block anchors → `A22`
- arcs partition → `A46`
- arcs_not_partition → `A46`
- artifacts are the handoff → `P11`
- as-stored rendering → `A19`
- assert-type-overrides → `T6`
- assertDispositions → `P40`
- assertFranchises → `I43`
- assertVisibility → `P39`
- asterisk model → `A43`
- asterisk review workflow → `A43`
- audit-afg-structure → `G30`
- audit-discovery → `I42`
- audit-titles retired → `P40`
- audits verify outcomes → `P5`
- author-declaration discriminator → `T9`
- authoritative sources write canonical → `G5`
- B vs D proxy → `T30`
- b17 D3 → `T3`
- b17 D3 form → `T3`
- back-jump continue → `C5`
- backwards-jumping successor → `A17`
- base-type padding → `T17`
- batch-19 E2 → `G55`
- batch-19 E3 → `A10`
- batch-19 E4 → `I39`
- behind is not a basis → `A8`
- Berserk Memorial class → `I23`
- best estimate → `C12`
- best-available latest_known → `N27`
- bestLatestKnown → `N27`
- beyond-frontier honesty → `A34`
- beyond-frontier null rendering → `A34`
- beyond-frontier rule → `A34`
- Black Clover lesson → `T14`
- block-end aggregate anchors → `A22`
- block-end anchors deprecated → `A22`
- bonus chapters never mainline → `N30`
- bonus/fractional chapters: record, never drop → `A29`
- borrow-maps render as stored → `A40`
- Boruto ch-710 class → `N28`
- Boruto ep-219 lesson → `A25`
- Boruto/Black Clover precedent → `T9`
- boundaries write absent-only → `V7`
- boundary anchors → `R15`
- boundary anchors most load-bearing → `R15`
- boundary heal → `V2`
- boundary numbering space → `V6`
- boundary span definition → `V9`
- boundary-aware volumes → `V3`
- boundary-aware volumes everywhere → `V3`
- bridge formats → `I19`
- budgeted edge → `G58`
- C1 C2 C3 → `C5`
- C1 rule → `C1`
- C2 ANIME-PARITY continue rule → `C2`
- C2 rule → `C2`
- C3 clarification → `C3`
- C3 out-of-order zones (b15) → `A19`
- C3 rule → `C3`
- C3 skip-note predicate → `C3`
- C4 rule → `C4`
- cameo rule → `A2`
- cameo/sliver borrowings → `A2`
- candidate rule → `I42`
- canon mixed filler only → `T27`
- canon sliver → `T28`
- canon-default → `T17`
- canon-default typing → `T17`
- canon-tier → `G52`
- canon-tier creation → `G52`
- canon-tier spans → `T17`
- canonical identity is ours → `I1`
- capture → `P29`
- capture routing → `P29`
- card-hydration rule → `P37`
- catch-up → `I45`
- caught up, padded out → `T11`
- caught-up-padded-out class → `T11`
- cells-at-work 12/13 → `A42`
- cells-at-work 12/13 lesson → `A42`
- census + delta explanation → `P17`
- chain early-stop → `I22`
- chain map → `I41`
- chain work → `I41`
- chain_source → `T26`
- chain_source_unmapped → `T26`
- change detection before download → `G15`
- chapter 0 not counted → `N36`
- chapter floor → `N26`
- chapter overlap never proves filler → `T7`
- chapter shift → `N35`
- chapter space override → `N35`
- CHAPTER_SPACE_OVERRIDES → `N35`
- chapter-floor → `N26`
- chapter-floor invariant → `N26`
- chapter-number space → `N22`
- chapter-number vs chapter-count spaces → `N22`
- chapter-space gate → `N28`
- chapter-space gates → `N28`
- chapter-space gates (all anchor writers) → `N28`
- chapter-string coverage end → `N29`
- chapterInRange → `N29`
- chapters list from the rows → `C10`
- chapters_adapted → `A30`
- chart lane suppression → `G26`
- check the gates are real → `P30`
- checkCronSecret → `P41`
- checkpoint after every wave → `P13`
- checkpoint lattice → `R14`
- checkpoint steps → `P13`
- chibi shorts → `I48`
- chronology is a note → `I45`
- chToVol → `V3`
- claimed continuation → handoff → `I37`
- CLASS_TO_TYPE → `T1`
- claymore #945 class → `G56`
- Claymore precedent → `G26`
- Claymore-26 shape → `T28`
- close the loop → `P29`
- community canon is not a type → `T26`
- community count rule → `N3`
- COMMUNITY_COUNT_OVERRIDES → `N3`
- community-count restructure heal → `N20`
- community-count rule → `N3`
- community-count rulings → `N3`
- companion-table guard → `G59`
- completeness as an outcome → `P32`
- completeness sidecar → `P32`
- component kind → `I19`
- conditional GETs → `G15`
- confidence high medium → `R16`
- confidence vocabulary → `R16`
- consensus-canon → `T2`
- consensus-original class → `T9`
- consolidate deep trigger → `P21`
- consolidate step-3 contract → `G28`
- content-hash gate → `G9`
- contested canonical ending → `T12`
- contested-ending class → `T12`
- continua boundary write → `V7`
- continua chart cross-check → `G27`
- continua full-source ruling → `G22`
- continua identity guard → `G23`
- continua numbering conversion → `N15`
- continua precedence → `A24`
- CONTINUA_SUPPRESSED → `G26`
- continua-vs-chart cross-check → `G27`
- continuation handoff → `I37`
- continue fields survive re-derive → `C7`
- continue point → `C5`
- continue point (b17) → `C5`
- continue provenance → `C7`
- continue walk → `C2`
- continue_kind → `C6`
- continue_kind vocabulary → `C6`
- continue_note wording → `C6`
- continue_provenance_missing → `C7`
- continue_source → `C7`
- continue-from is guidance → `C8`
- continue-from-is-guidance → `C8`
- continue-read = a regime choice → `C5`
- continue-read regimes → `C5`
- continue-reading points → `C9`
- continueNote → `C6`
- continues in X → `I37`
- continuity → `I43`
- contradiction scan → `R25`
- corresponded → `T26`
- correspondence → `A46`
- correspondence not adaptation → `A46`
- correspondence_incomplete → `A46`
- correspondence_invalid → `A46`
- count mismatch → `G13`
- count mismatch (informational) → `G13`
- COUNT_MISMATCH_THRESHOLD → `G13`
- count-space vs number-space → `N22`
- cover-page serial rule → `A44`
- coverage = furthest adapted → `A4`
- coverage = max → `A4`
- coverage floor → `G38`
- coverage gate → `A37`
- coverage synthesis → `A38`
- coverage walk → `C2`
- covered means finished → `C2`
- covered pin → `G56`
- covered-or-not test → `C5`
- crawl-delay → `G16`
- cron secret → `P41`
- CRON_SECRET → `P41`
- cronHandler → `P41`
- cross-check only → `R4`
- cross-check tier → `G41`
- cross-model check the frames → `P36`
- cross-model verification → `R23`
- curated continue overwritten → `C7`
- curated continues → `C7`
- curated precedence → `A24`
- CURATED_CONTINUES → `C7`
- curated-consistency → `A25`
- curated-consistency precedence → `A25`
- curated-first apply → `P10`
- curation principle → `P10`
- D-10 annotations → `T26`
- D-10 standing → `T27`
- D-11 → `T29`
- D-5 → `P34`
- D-9 → `T25`
- D1 → `G32`
- D1 airing-pin → `G34`
- D1 chapter-space → `N28`
- D1 episode-type refusal → `G36`
- D1 gate stack → `G32`
- D1 scope-consumed → `G35`
- D1 sibling-scope ceiling → `G33`
- D4 → `A5`
- D4 early signal → `R28`
- Dagashi S1 normalization → `A9`
- data cycle → `P1`
- DBS standing → `T30`
- declared open-ended → `I42`
- declared shifts only → `N21`
- dedup guard → `I30`
- deep rescan notes rule → `P23`
- deep trigger → `P21`
- default continue = end + 1 → `C9`
- deferred not skipped → `G58`
- degenerate span → `I35`
- delete with evidence → `P24`
- delete-at-entry → `G38`
- density rule → `R14`
- derivative-manga rule → `T21`
- derive guard → `A15`
- derived start fallback → `A15`
- derived watch position → `I45`
- derived-tier monotonicity → `A20`
- deriveEnd → `A47`
- deriveStart → `A10`
- deriveVisibility → `P39`
- deriveWatchPosition → `I45`
- direction of travel → `P30`
- disagreement handling → `R17`
- discontinued → `T32`
- Discontinued → `T32`
- discovery → `I42`
- discovery_new_since_sitting → `I42`
- discovery_ruled_unbuilt → `I42`
- discovery_ruling_stale → `I42`
- DISCOVERY_RULINGS → `I42`
- discovery-stage → `I42`
- discredited sources → `R4`
- dismissed_permanent → `G4`
- display anchors at starts → `A13`
- display shows START → `A13`
- display vocabulary → `T19`
- display/continue split → `A13`
- dispositions → `I11`
- divider/LNDS derivation → `A20`
- do not decide on 5 of 49 → `R28`
- do-not-demote → `C4`
- Dr. Stone / Ryuusui lesson → `N11`
- dry-run as proposal → `P15`
- DSQ class → `T11`
- dual adaptation → `I40`
- duplicate rule → `I12`
- E15 → `I47`
- E2 → `G55`
- E3 → `A10`
- E4 → `I39`
- each neighbor holds a part → `C13`
- early D4 signal → `R28`
- early-stop → `I22`
- edge hash → `P4`
- edge wall clock → `G58`
- edges_without_rows → `A10`
- effective total → `N24`
- effectiveTotalChapters → `N24`
- empty hold → `G11`
- END = running order → `A8`
- END definition → `A8`
- END does not advance on a tail → `A47`
- end sliver → `A47`
- end_off_rows → `A47`
- end_sliver_mismatch → `A47`
- END-side sliver → `A47`
- end+1 default → `C9`
- ending-debate annotation → `T13`
- enforcement-site deep trigger → `P22`
- EP N pin → `G56`
- episode 0 is real → `G7`
- episode display = FIRST chapter animated → `A13`
- episode floor → `N1`
- episode job test → `T28`
- episode totals derivation → `N34`
- episode_annotations → `A43`
- episode_correspondence → `A46`
- episode_date_off_window → `G55`
- EPISODE_TITLE_OVERRIDES → `G53`
- EPISODE_TYPE_OVERRIDES → `T6`
- episode_without_component → `T29`
- episode-floor invariant → `N1`
- episode-list locks → `G44`
- episode-row ruling order → `N18`
- episode-type overrides → `T6`
- episode-type semantics → `T2`
- episodes writer gate → `N18`
- episodes.format → `T29`
- episodes.type vocabulary → `T1`
- etiquette → `G16`
- Evangelion class → `T21`
- Evangelion ending class → `T12`
- Evangelion/Madoka class → `T21`
- event-driven validation tier → `V8`
- every bundle → `P3`
- every census delta explained → `P17`
- every deletion listed → `P24`
- every-writer rule → `P2`
- evidence-locked offsets → `G44`
- exact record outranks derivation → `A14`
- exact-match-or-flag → `I30`
- exact-record-outranks-derivation → `A14`
- exceed-totals flag → `V6`
- excluded_recap → `N8`
- existence clause → `A47`
- expansion guards → `I30`
- expansion is stitch-aware → `I31`
- explain every census delta → `P17`
- extend candidacy by structure → `I29`
- extension is structure only → `I28`
- extra_crossover → `I45`
- extra_original → `I45`
- extra_other_instrument → `I45`
- extra_recap → `I45`
- extra_same_instrument → `I45`
- extra_unknown → `I45`
- extraBucket → `I45`
- extractMainArticles → `G59`
- extras ledger → `I45`
- EXTRAS_ADOPTED → `N1`
- eyeshield ep-74 lesson → `T6`
- eyeshield lesson → `T15`
- eyeshield title report → `T16`
- eyeshield-21 155 lesson → `N2`
- fail closed source → `T25`
- family-offset carry → `G59`
- fan mapping threads → `R5`
- fan threads first-class → `R5`
- fandom + accounting beats AFL → `T4`
- fandom via API → `R6`
- fileFlagByCondition → `G3`
- fileFlagOnce → `G3`
- fill-only → `G45`
- filler = zero canon → `T2`
- filler rows never carry anchors → `A1`
- filterEpisodeRows → `N18`
- final-episode debate annotation → `T13`
- finale anchors to what it adapts → `A8`
- finalize gate → `I25`
- finished-total trim → `V6`
- first failure stops the run → `P42`
- first FULL chapter rule → `A11`
- first showing END → `A47`
- first showing START → `A10`
- first unfinished chapter → `C2`
- first-chapter display → `A13`
- first-chapter ruling → `A13`
- five-minute ONA → `I48`
- fix the writer, never the data → `P18`
- flag identity → `G3`
- flag rule → `G1`
- flag_dismissed_again → `G3`
- flags must be mapped → `T15`
- flags_for_sean → `R17`
- floor rule → `N1`
- floor-rule typo lesson → `N2`
- format ⟂ canon standing → `T23`
- format axis → `T29`
- format is orthogonal to standing → `T23`
- format_missing → `T29`
- FORMAT_OVERRIDES → `T29`
- format-is-orthogonal → `T23`
- formulas never bridge a reorder → `A18`
- forward rule → `C2`
- four tokens → `T1`
- fractional anchors → `A29`
- fractional evidence → `N10`
- fractional in-between entries → `N9`
- fractional numbering convention → `N9`
- fractional ruling → `N9`
- fractional staging → `G46`
- fractional staging + disposition → `G46`
- fractional watch-order positions → `N32`
- fractional wiki labels prove a shared space → `N10`
- fragment is an annotation → `T28`
- frame check after T4.0 → `P36`
- franchise → `I43`
- franchise baseline → `I15`
- franchise evaluation → `I18`
- franchise layer → `I43`
- franchise membership → `I43`
- franchise of one → `I43`
- franchise sitting → `I43`
- franchise umbrella → `I43`
- franchise_id → `I43`
- FRANCHISE_OF → `I43`
- franchises → `I43`
- FRANCHISES → `I43`
- freshness map → `G47`
- from the outline or not → `T30`
- frontend gate → `P27`
- frontend gate is tsc -b → `P27`
- frontier_tail_null triage → `A35`
- frontier-tail triage → `A35`
- full adaptation record → `A30`
- full adaptation record (agent contract) → `R8`
- full-record model → `R8`
- full-record protocol → `A30`
- full-record ruling → `A30`
- full-source ruling → `G22`
- G32 gate 0 → `G32`
- game source → `T25`
- gates before any commit → `P27`
- gates before commit → `P27`
- Gintama ep-35 report → `A14`
- Gintama ep-35 rule → `A14`
- graceful degradation → `P6`
- graft flip → `T28`
- greedy staging → `G51`
- grid minting → `G59`
- grid_unminted → `G59`
- GTO 20/21 lesson → `A3`
- GTO lesson → `A3`
- Haikyu ep-85 lesson → `N14`
- halo → `I42`
- halo duplicate → `I46`
- halo_extra_standing → `I42`
- halo_sequel_unclaimed → `I42`
- halo_series_unclaimed → `I42`
- hard invariant 1 → `P2`
- hard invariant 2 → `P3`
- hard invariant 3 → `P5`
- hard invariant 4 → `P6`
- hard invariant 5 → `R1`
- hard invariant 6 → `A1`
- hard invariant 7 → `P8`
- hard invariant 8 → `P9`
- hash gate → `G9`
- hash-only-acted-on-fields → `G42`
- hasInstrument → `T25`
- hasSource → `T22`
- hasSource vs hasInstrument → `T25`
- heal-format → `T29`
- heal-source-status → `T32`
- heal-structure → `I39`
- heal-volume-boundaries → `V2`
- healer roster → `P20`
- healer-pagination trap → `P32`
- healers idempotent → `P20`
- healers idempotent + rostered → `P20`
- held anchors → `A48`
- held dispatch → `P13`
- held verdict files → `P16`
- HELD_FILES → `P16`
- hidden until classified → `P39`
- high/medium → `R16`
- hikaru ep-75 wipe → `P8`
- hikaru lesson → `P8`
- historical apply scripts non-runnable → `P34`
- history non-runnable → `P34`
- history/ → `P34`
- hole \| open \| walk \| post_series → `C6`
- honest dash on a parallel series → `A46`
- honest gap > guess → `R13`
- honest gap beats a plausible guess → `R13`
- honest record → `A8`
- honest terminal → `G56`
- honest-terminal redundancy → `G56`
- HxH ep-140 lesson → `A24`
- hydrated series only → `P37`
- hydration contract → `P37`
- I41 → `I41`
- I41 write gate → `I41`
- ID COLLISION → `I2`
- id/title stable → `I28`
- id/title/afl_slug never change → `I28`
- identity → `I1`
- identity first → `I44`
- identity gate → `G55`
- identity guard → `G23`
- identity registry → `I2`
- identity-first → `I44`
- identity-first, flag-first → `I3`
- in order or out of order → `A49`
- in order or out of place → `A49`
- in_order → `A49`
- in-flow extras stay in → `I19`
- in-flow movies/OVAs → `I19`
- INCIDENT-2026-09-05 → `P40`
- index-join rule → `R20`
- ingest_anilist_rankings → `G60`
- ingest_fractionals → `G46`
- Initial D rule → `N4`
- inline upkeep → `G49`
- invariant 1 → `P2`
- invariant 2 → `P3`
- invariant 3 → `P5`
- invariant 4 → `P6`
- invariant 5 → `R1`
- invariant 6 → `A1`
- invariant 7 → `P8`
- invariant 8 → `P9`
- IP → `I43`
- Ippo finale lesson → `A4`
- Ippo v61 lesson → `V4`
- Ippo v61 partial-boundary principle → `V2`
- isNoInstrumentSource → `T31`
- isShortForm → `I48`
- join on title → `R20`
- judgment → gate → audit → `P30`
- judgment to gate to audit → `P30`
- Kakegurui 9 lesson → `N26`
- Kenshin ep-29 wobble → `V3`
- Kenshin rule → `A34`
- Kingdom S6 lesson → `G44`
- Kingdom/Beastars/Black Butler class → `I27`
- kit backend B23 → `P33`
- kit backend B24 → `P40`
- kit backend B25 → `G50`
- kit backend B48 → `P42`
- kit backend B54 → `P8`
- labelled segments → `G32`
- lag rule → `I26`
- land and checkpoint → `P13`
- large_diff → `G10`
- large-diff hold → `G10`
- last printed number → `N36`
- lastChapterNumber → `N29`
- latest not total → `N25`
- latest_known floor → `G38`
- latest_known writer gate → `N27`
- latestKnown synthesis → `A38`
- legend by count → `T18`
- legend-by-count → `T18`
- lib → edges → `P3`
- lib → five edges → `P3`
- lib → four edges → `P3`
- lib-hash stamp → `P4`
- licence is not adoption → `T26`
- license is not adoption → `T26`
- licensed canon side story → `T9`
- light-novel instrument → `T24`
- list by franchise → `I43`
- LISTS → `G60`
- LN class → `T24`
- LN instrument ruling → `T24`
- LN volume-space instrument → `T24`
- LNDS → `A20`
- load-bearing sliver → `T28`
- load-bearing test → `T30`
- LOCKED → `P25`
- locked series → `P25`
- look for a second wiki → `R7`
- loose exemption → `A40`
- loose ruling → `A40`
- lumped page → `I24`
- lumped-page signature → `I24`
- Made in Abyss ← Claymore class → `V5`
- major narrative shifts = separate series → `I16`
- majority rule → `A11`
- manga link selection → `I38`
- manga totals (§2) → `N25`
- MANGA_LINK_OVERRIDES → `I40`
- manga_status 'anime_only' → `T22`
- manga_status vocabulary → `T22`
- MANGA_STATUS_MAP → `T22`
- manga-first → `G60`
- manga-status cross-check → `G41`
- MangaDex bridge → `I6`
- MangaDex-bridge-only identity → `I6`
- mangaStatusFor → `T32`
- manual grid → `G59`
- MANUAL_EXCLUDE → `I11`
- mapping_mode loose → `A40`
- mashle HELD → `P16`
- mashle lesson (spaces) → `N12`
- mashle ruling → `N9`
- match confidence order → `I8`
- match duplicate → `I9`
- match ladder → `I8`
- matching ladder → `I8`
- matchRelatedTitle → `I46`
- materiality bar for mixed → `T28`
- MAX_CHAIN → `I22`
- MediaWiki API not HTML → `R6`
- merge-never-replace → `I29`
- metadata contract → `P37`
- MHA 107/113 report → `A18`
- mid-chapter END → `C1`
- mid-chapter straddle → `C1`
- minted_by → `G57`
- MINTED_GRIDS → `G59`
- missed edge deploy → `P3`
- mixed = canon AND non-canon → `T2`
- mixed threshold → `T28`
- mixed_fragment_only → `T28`
- Monogatari precedent → `N8`
- monotonic boundaries → `V1`
- monotonic starts → `V1`
- monotonic-start gate → `V1`
- MONOTONIC-START rule → `V1`
- MONSTERS ONA → `I23`
- more classified episodes wins → `I12`
- movie/OVA exclusion → `I13`
- movies are OUT of v1 → `I13`
- movies count only when numbered → `N4`
- movies rule → `N4`
- movies/OVAs excluded → `I13`
- MU "EP N" pin → `G56`
- mu anchors are derivations → `G38`
- mu anchors wiped and rebuilt → `G38`
- MU class C → `A27`
- MU franchise-conflation gates → `G32`
- mu frontier → `G31`
- MU frontier rule → `G31`
- MU gate stack → `G32`
- MU hash gate → `G42`
- MU identity bridge → `I6`
- MU pin redundancy → `A26`
- MU resume pointer → `A32`
- MU suppression record → `G37`
- MU targets universal → `G39`
- MU targets: UNIVERSAL → `G39`
- MU writer gates → `G32`
- MU_FRONTIER_SUPPRESSED → `G37`
- mu_pin_flag_redundant → `G56`
- mu_refused_multiwork → `G32`
- mu-558-as-anchor → `A32`
- MU-frontier rule → `G31`
- mu-latest → `G38`
- MU-pin episode-keyed redundancy → `A26`
- muHash → `G42`
- multi-work MU string → `G32`
- named manga sequence → `I41`
- namesake gate → `G55`
- namesake guard → `G44`
- namesake lesson → `G55`
- naming authority → `I7`
- Naruto/DragonBall baseline → `I16`
- Naruto→Shippuden pattern → `I16`
- needs_ruling → `I4`
- neighbors share a chapter → `C13`
- neighbors_share_whole → `C13`
- never a title join → `G26`
- never index-join → `R20`
- never overload episodes.type → `T23`
- never silently contradict stored data → `R12`
- new IP → `T31`
- new-source checklist → `G50`
- newIp → `T31`
- next-step offer → `P28`
- no anchors on a parallel series → `A46`
- no blanket precedence rule → `R2`
- no degenerate component spans → `I35`
- no delete-then-insert → `G57`
- no digit-mashing → `G20`
- no fourth type → `T26`
- no hand values → `P43`
- no instrument → `T31`
- no one-offs → `P9`
- no one-offs (sources) → `G50`
- no one-offs, ever → `P9`
- no randomized intervals → `G16`
- no script deletes a series → `P40`
- no silent anchor removal → `A48`
- no silent TODO → `P28`
- no-instrument shape → `T31`
- non-main entries carry the why → `N33`
- non-monotonic display ruling → `A19`
- note-vs-row check → `P38`
- notes are precedence, not blindfolds → `P23`
- nothing reaches Sean unresearched → `R1`
- nothing suspicious ever auto-applies → `G1`
- noun only badge → `T19`
- numbered extras → `I39`
- numbered specials trigger → `N7`
- numbered-specials research trigger → `N7`
- numbered-vs-event rule → `N3`
- numbering conversion is the agent's job → `R18`
- numbering-space translation → `N11`
- off-window → `G55`
- offer it, don't assume it → `P28`
- once-per-open-kind → `G3`
- one afg id per series → `I5`
- one AFL page = one series prior → `I18`
- one AniList id per AFL slug → `I9`
- one continuous story = ONE series → `I15`
- one display, one space → `N22`
- one finding one flag → `G3`
- one JSON per series → `R21`
- one row per work → `I46`
- one story = one series → `I15`
- one-anchor-per-episode PK → `A24`
- one-chapter-dip class → `A16`
- only ending → `T10`
- only-ending class → `T10`
- only-tie → `T26`
- open \| walk \| post_series → `C6`
- open the book here → `C2`
- OPEN_ENDED → `I42`
- open-ended I15 → `I42`
- order-only components never count → `N4`
- originals → `T31`
- orphan anchor → `A42`
- orphan records → `A42`
- orphaned-verdict review → `R26`
- Oshi ep-4 lesson → `A21`
- Oshi no Ko rule → `R4`
- Oshi stale-harness lesson → `P19`
- other family → `T31`
- OTHER_SOURCES → `T31`
- our cumulative numbering → `R18`
- our slug is identity → `I1`
- out_of_order → `A49`
- out_of_space → `N28`
- outcome-check pattern → `P5`
- outside both canons → `T3`
- OVA-inclusive sources flagged → `R18`
- overlap ≠ filler → `T7`
- overlap discount clause → `T8`
- overlap rule → `T7`
- override > AFL > AFG → `T4`
- overrides are annotations → `T26`
- own IP → `I43`
- OWN_IP → `I43`
- own-slug identity → `I1`
- owned tail → `A47`
- ownedAnilistIds → `I21`
- ownership guard → `I21`
- padded finale → `T11`
- page discovery token agreement → `G43`
- pages, not numbers → `A8`
- parallel series → `I40`
- parallel standing → `T30`
- parallel telling → `I40`
- parallel tellings → `I40`
- parallel_has_anchor → `A46`
- parity \| unseen \| post_series → `C6`
- parity continue → `C2`
- parity-continue preservation → `C7`
- parse_integrity (AFL) → `G6`
- partial boundary tables never stand in as totals → `V4`
- partial knowledge renders as partial → `A36`
- parts are components → `I42`
- per-source numbering spaces → `N12`
- per-task scratchpad → `R22`
- permanence locks → `P25`
- permanence tier → `P25`
- permanence tiers → `P25`
- permanence_candidate → `P25`
- permanence_violation → `P25`
- permanent-flag disposition → `G4`
- pickManga → `I38`
- pickMangaNode → `I40`
- piecewise interpolation → `A33`
- pin already covered → `G56`
- pin-episode redundancy → `A26`
- pinned protocol → `R31`
- placement → `A49`
- planComponents → `I39`
- popular-other → `T31`
- popularity is a sort key → `G60`
- position is watch order → `I45`
- position-less rows → `A44`
- post-adjustment whole-series verification → `P19`
- predecessor floor → `A17`
- prequel side-story fallback → `I23`
- prequel-hijack fallback → `I23`
- prevEnd+1 derivation → `A15`
- previously adapted → `C2`
- principle 8 → `P36`
- printed numbering → `N35`
- priority of authority → `G5`
- product fit → `G60`
- productFitScore → `G60`
- propagated scalar → `N35`
- PROTOCOL pin → `R31`
- protocol pinned → `R31`
- protocol preamble → `R21`
- public by classifier → `P39`
- PUBLISHED → `P39`
- published-volume stand-in completeness → `V4`
- publishedVolumes → `V4`
- Queue 3 LN ruling → `T24`
- rank is a sort key → `G60`
- rankings → `G60`
- re-use is true data → `A31`
- re-use never anchors → `A31`
- read it, dry-run it, or do not run it → `P40`
- read_from_off_list → `R32`
- read_from_outside_register → `R32`
- READ_FROM_REQUIRED_FOR_RESEARCH → `R32`
- read_from_word_unused → `R32`
- read-from rows → `R32`
- read, don't skim → `P15`
- reading chain → `T26`
- rearranged zones → `A3`
- rearranged-zone rule → `A3`
- rearranged/graft exemption → `A41`
- recap rule → `N8`
- recaps and specials → `I45`
- reconcile-structure → `I33`
- refresh cadence → `G47`
- refresh-discovery → `G60`
- refreshAniList → `G58`
- refreshStitchedVolatile → `I34`
- refused_episode_type → `G36`
- refused_scope_consumed → `G35`
- refused_sibling_scope → `G33`
- regime annotations from real jumps → `R29`
- regime choice → `C5`
- registerIds → `I2`
- registers to neither → `I46`
- registration never overwritten → `I5`
- registration tiers → `I3`
- rehash = filler → `T8`
- rehash discount → `T8`
- rehash rule → `T8`
- related works → `I45`
- related_work_duplicate → `I46`
- related_work_short_unlisted → `I48`
- related_work_stale → `I45`
- related_work_violation → `I45`
- related-work adoption → `I46`
- related-works ledger → `I45`
- relation kinds → `I17`
- relation type is a routing hint → `I47`
- relationship direction → `I17`
- reliability tiers → `G5`
- relocated openers → `A12`
- relocated openers are never the START → `A12`
- remakes are separate → `I16`
- render as stored → `A19`
- reorder hole → `A18`
- reorder regime → `A18`
- REORDER_REGIMES laundering → `R29`
- REORDER_REGIMES listing rule → `R29`
- repairs live at the manual tier → `P8`
- repairs never silent → `R12`
- repairs with old/new → `R12`
- replacementOf → `R33`
- report, don't apply uncurated → `P10`
- research-agent contract → `R22`
- research-first rule → `R1`
- RESEARCH-FIRST rule → `R1`
- research-logged non-main entries → `N33`
- researched fact with no source → `R32`
- researched_list_without_read_from → `R32`
- resolve debt → `G58`
- resolved_hash → `G58`
- rest of a chapter after a glimpse → `C11`
- restage from raw → `G28`
- retconned → `T26`
- retire an annotation → `A45`
- retired annotations → `A45`
- retired phrases → `P38`
- retired wording → `P38`
- RETIRED_ANNOTATIONS → `A45`
- retired-phrase register → `P38`
- retiredPhrases → `P38`
- retype stays research-tier → `T6`
- REVIEWED_NUMBERED_SPECIALS → `N7`
- RM58 call 5a → `A48`
- RM58 call 5b → `A48`
- RM68 → `A48`
- RM81 replace untrue → `R33`
- RM9 → `P41`
- RM96 call 80 → `R32`
- routine deep skips locked → `P25`
- row presence → `A42`
- row provenance → `G57`
- row_minted_by_missing → `G57`
- row_outside_run_unplaced → `A49`
- row-content transposition → `G53`
- row-count identity → `R19`
- row-count identity first → `R19`
- rowFacts → `C2`
- ruled air dates → `G53`
- ruled chapter space → `N35`
- ruled extensions → `I27`
- ruled manga link → `I40`
- ruled NULL air date → `G53`
- ruled reorder exemption → `A41`
- ruled source status → `T32`
- ruled splits stay split → `I20`
- ruled structure → `I39`
- ruled titles → `G53`
- ruled wiki page → `G59`
- RULED_ARCS → `A46`
- RULED_CORRESPONDENCE → `A46`
- RULED_DELETIONS → `P40`
- RULED_LABELS → `N31`
- RULED_STRUCTURE → `I39`
- ruledChapterSpace → `N35`
- ruledExtent → `I27`
- RULES line 1 → `C10`
- RULES line 17 → `C12`
- RULES line 2 → `C10`
- RULES line 21 → `T33`
- RULES line 22 → `C13`
- RULES line 23 → `A49`
- RULES line 24 → `P43`
- RULES line 3 → `C10`
- RULES line 5 → `C11`
- rules live in lib → `P2`
- rules_applied → `R30`
- rules_applied[] → `R30`
- ruling orphan → `P24`
- ruling_row_orphan → `P24`
- ruling_violation = 0 gate → `P18`
- ruling_violation MUST be 0 → `P18`
- run_stuck → `G58`
- running-order END convention → `A9`
- running-order END normalization → `A9`
- Ryuusui lesson → `N11`
- Sailor Moon "v3: chs 10-3" → `V1`
- Sailor Moon ep-72 report → `A17`
- Sailor Moon v3 report → `V1`
- same-edition band → `N23`
- same-edition band (MU latest) → `N23`
- sameEditionLatest → `N23`
- sanity band → `C8`
- Santen Sensou-hen lesson → `I35`
- save point → `P28`
- scope leakage → `I36`
- scope ruling of a total → `N36`
- scope-audit gate → `I24`
- scope-consumed → `G35`
- scope-consumed refusal → `G35`
- scraping etiquette → `G16`
- script before model → `P5`
- Sean rules → `P10`
- Sean's :re ruling → `I21`
- Sean's accuracy directive → `R1`
- Sean's standing rule (use the best info available) → `N27`
- Sean's UY report → `N21`
- Sean's vocabulary → `T2`
- search ranking is not identity → `G43`
- season sub-articles → `G59`
- second wiki → `R7`
- second-wiki habit → `R7`
- section envelope → `A36`
- section header envelope → `A36`
- sections never arcs → `T19`
- seed engine → `G60`
- seed first → `I42`
- seed first, AFL attaches later → `I44`
- seed is a fact only → `I10`
- seed_candidate → `G60`
- seedCandidates → `G60`
- seeded starts → `A10`
- seedRelationHold → `T31`
- seiya +1 space witness → `V11`
- series deletion → `P40`
- series visibility → `P39`
- series window → `G55`
- series_arcs → `A46`
- series_deleted_unruled → `P40`
- series_external_ids → `I2`
- series_ledger → `P40`
- series_relations vocabulary → `I17`
- series_scopes → `I36`
- series_staged → `P39`
- series_without_franchise → `I43`
- series_without_source_kind → `T25`
- series-window gate → `G55`
- settled reorders → `A41`
- shared chapters → `A31`
- shared MAL id → `I46`
- sharedExternalIds → `I46`
- sharing never moves position → `A31`
- sharper deep trigger → `P22`
- shift verification → `N11`
- SHORT_FORM_MAX_MINUTES → `I48`
- short_showing_unweighted → `T33`
- short-form route → `I48`
- short-form spin-off → `I48`
- sibling-scope ceiling → `G33`
- side_source → `T26`
- side_source_on_chain → `T26`
- side_source_unadopted → `T26`
- sideSourceStandingProblem → `T26`
- significance not size → `T28`
- signing queue → `P25`
- single-source final → `C4`
- single-source-final → `C4`
- skeptic not second author → `R24`
- skip guide → `I45`
- skip notes → `C3`
- skip outcomes → `C2`
- skip-on-arrival note → `C3`
- skipped_terminal → `G56`
- Slime ← Cells at Work class → `V5`
- Slime/4KOTA class → `N28`
- sliver rule → `A10`
- sliverEnd → `A47`
- slivers are not mixed → `T28`
- small-sample rule → `R28`
- snapshotRankings → `G60`
- sole adaptation → `T28`
- sole-adaptation exception → `T28`
- source chain → `I41`
- source chapter shift → `N35`
- source families → `T31`
- source is identity → `T25`
- source is series identity → `T25`
- source kinds registry → `T25`
- source numbering translation → `N11`
- source relation → `I40`
- source spaces → `N12`
- source status Discontinued → `T32`
- source status on every refresh path → `G61`
- source suppressions → `G26`
- source typing → `T20`
- SOURCE_CHAINS → `I41`
- SOURCE_KINDS → `T25`
- source_map dispositions → `I11`
- SOURCE_NUMBERING_SHIFTS → `N11`
- source_only badge → `T19`
- source_relation → `I40`
- source_relation_missing → `I40`
- SOURCE_RELATION_OVERRIDES → `I40`
- source_status_drift → `G61`
- SOURCE_STATUS_OVERRIDES → `T32`
- source_status_untold → `G61`
- source_totals_drift → `G61`
- source_type derivation → `T20`
- source_type vocabulary → `T20`
- SOURCE_TYPE_OVERRIDES → `T25`
- source_work_unlabelled → `T26`
- source-kinds → `T25`
- source-scope enforcement → `I36`
- source-scope rule → `I36`
- sources are evidence never truth → `I47`
- sourceShifts → `N35`
- sourceStatusWrite → `G61`
- sourceType → `T20`
- span override → `I39`
- sparse guard → `G12`
- sparse hold → `G12`
- sparse-classification hold → `G12`
- spike filter → `A20`
- spinoff/bonus labeling → `N30`
- staged → `P39`
- staged on seed → `P39`
- staged series → `P39`
- stagedSourceStatus → `G61`
- staging freshness → `G28`
- staging hashes make re-runs no-ops → `G9`
- staging is greedy → `G51`
- stale clause check → `P38`
- stale cleanup → `P24`
- stale frontier → `A27`
- stale verdict HELD → `P16`
- stale-anchor class → `A27`
- stale-zone healing → `N19`
- stampResolved → `G58`
- standing migration → `T27`
- standingSourceWrite → `G61`
- START = first chapter animated → `A10`
- START majority rule → `A11`
- start reaches back → `A18`
- start sanity → `A21`
- start_off_rows → `A10`
- start_sliver_mismatch → `A10`
- start_without_span → `A10`
- start-sanity guard → `A21`
- stitch candidacy → `I24`
- stitch finalize gate → `I25`
- stitch-aware expansion → `I31`
- stitched-series guard → `I34`
- stitchedVolatileUpdate → `G61`
- stitcher ownership → `I34`
- stolen slug → `I14`
- stop and list → `A48`
- stopped without an ending → `T32`
- stored source status follows staging → `G61`
- straddled chapter → `C1`
- strict episode-cell parse → `G20`
- structural hash → `G58`
- structure reconciliation → `I33`
- structure rows → `I39`
- studio original → `T25`
- studio original label → `T19`
- studio padding → `T30`
- successor cap → `A16`
- successor-span cap → `A16`
- summary-vs-rows scan → `R25`
- suppressed anchor → `A44`
- surfacing parked → `N31`
- sync-related-works → `I45`
- synthesized coverage → `A38`
- system census → `P33`
- T2.3 → `P32`
- T2.4 → `P33`
- T2.5 → `P34`
- T2.6 → `P4`
- T2.7 → `P33`
- T26 sitting → `T26`
- T28 discrepancy queue → `T28`
- T3.1 → `P31`
- T3.3 → `P22`
- Table/QuickList integrity → `G6`
- tail honesty → `A37`
- tail honesty / coverage gate → `A37`
- tail sliver → `A47`
- taxonomy_conflict (MU status) → `G41`
- the 260-that-is-255 class → `N35`
- the 5D 145 lesson → `G57`
- the A10 twin → `A47`
- the adoption gate → `I44`
- the adoption sitting → `T26`
- the airing writer fix → `G58`
- the ambiguity rule → `I4`
- the Annecy clause → `I46`
- the apply discipline → `P15`
- the audit-titles incident → `P40`
- the candidate rule → `I42`
- the capture table → `P29`
- the catch-up → `G58`
- the chain → `T26`
- the chapters list → `C10`
- the confirm queue → `G1`
- the coverage walk → `C2`
- the cron gate → `P41`
- the curated map decides → `P10`
- the cycle → `P1`
- the data cycle → `P1`
- the DBS relation → `I40`
- the discover sitting → `I42`
- the edge functions fail closed → `P41`
- the event-script trap → `P40`
- the fifth bundle → `G60`
- the finder searches every variant → `G59`
- the first watch seat → `I45`
- the fixture index is not an authority → `P40`
- the flag rule → `G1`
- the FotNS-57 test → `T28`
- the four crons → `G47`
- the franchise bootstrap → `I43`
- the franchise umbrella → `I43`
- the governing rule → `P11`
- the halo → `I42`
- the ID COLLISION lesson → `I44`
- the L-P queue → `A46`
- the label gate → `I41`
- the ledger adopts the identity → `I46`
- the ledger of extras → `I45`
- the mint rule → `G59`
- the Naruto bug → `I36`
- the no-instrument family → `T31`
- the no-instrument shape → `T31`
- the owner-instrument edge counts → `I47`
- the parallel clause → `T26`
- the partition → `T31`
- the point flows forward → `C2`
- the proposal never writes → `I42`
- the rankings reader → `G60`
- the ranma lesson → `G26`
- the reading chain map → `I41`
- the reading edition → `N35`
- the reference point (watch order) → `N32`
- the refresh-anilist lesson → `G58`
- the related-works ledger → `I45`
- the rest after a glimpse → `C11`
- the ruled note → `C6`
- the score → `G60`
- the second root → `I47`
- the seed queue → `G60`
- the Shippuden 1-31 loss → `A48`
- the shorts gate → `I48`
- the signing table → `I43`
- the sitting recap → `I42`
- the sliver clause → `T28`
- the source tag is a routing hint → `I47`
- the standing goal → `P30`
- the START clause → `A18`
- the story test → `T30`
- the ten-year line → `T32`
- the three layers → `I45`
- the timelines model → `T30`
- the tombstone ledger → `P40`
- the totals writer → `G61`
- the umbrella → `I43`
- the unverified share → `T28`
- the verifier → `P19`
- the volatile path writes the source status → `G61`
- the work pauses and the rule is looked at first → `P43`
- three rosters → `P33`
- three standings → `T27`
- three-numbers model → `C8`
- ties escalate to research → `R2`
- time budget → `G58`
- timeline D → `T30`
- title continuity → `I42`
- title-alignment verification → `N21`
- title-join rule → `R20`
- title-token overlap gate → `V5`
- titleCased → `G59`
- titles:excluded → `I11`
- Tokyo Ghoul 144/143 rule → `N22`
- Tokyo Ghoul rule → `N22`
- top 500 → `G60`
- Toriko deletion → `A6`
- Toriko deletion precedent → `A6`
- toRuledChapter → `N35`
- totals re-base → `N35`
- trailing scrap → `A47`
- translated-max merge boundary → `N19`
- triage lane → `R27`
- tsc -b gate → `P27`
- tv ova special movie recap → `T29`
- TV_SHORT spin-off → `I48`
- two modes → `P21`
- two realizations of one outline → `I40`
- two views one table → `A46`
- two-chunk rule → `P12`
- two-source rule → `R3`
- TYBW airing pin → `G34`
- type corrections two sources → `R11`
- type corrections via overrides → `T6`
- type_corrections ≥2 sources → `R11`
- type_corrections allowed types → `T1`
- type-badge vocabulary → `T19`
- TypeBadgeKind → `T19`
- typing precedence → `T4`
- typing vocabulary → `T2`
- universal MU targeting → `G39`
- unnumbered final chapter → `N36`
- unresolved disagreement → `R17`
- untrue words replaced in place → `R33`
- unverified_share → `T28`
- upcoming-other → `T31`
- Urusei Yatsura wipe → `V2`
- validation tier is event-driven → `G29`
- Vanitas amendment → `A29`
- Vanitas lesson → `A29`
- verdict cites rule ids → `R30`
- verdict deliverable → `R21`
- verdict JSON shape → `R21`
- verdict self-consistency → `R25`
- verdict volume → `V10`
- verdict-verifier contract → `R24`
- verification debt → `R26`
- verification tier → `R23`
- verifier hunt order → `R24`
- verifier on weight-bearing verdicts → `R23`
- verifier report format → `R24`
- verify pass → `R23`
- verify pool → `R23`
- verify-after-adjust ruling → `P19`
- visibility → `P39`
- visual novel source → `T25`
- volatile fields → `G58`
- volume = END's volume → `V10`
- volume ratio fallback → `V3`
- volume span → `V9`
- volume vs table → `V11`
- VOLUME_STALE_MARGIN → `V8`
- volume-boundary identity → `V5`
- volume-boundary identity + numbering space → `V5`
- volumes-staleness event → `V8`
- walk refuses ambiguity → `I22`
- walkContinue → `C2`
- watch order vs release → `I45`
- watch_order_kind_missing → `T29`
- watch-order entries → `N31`
- watch-order entries: canonical + surfaced-by-ruling → `N31`
- watch-order v2 unit rendering → `N32`
- wave cap → `P12`
- wave cap 6-8 → `P12`
- we are the seed → `I42`
- weekly discovery → `G60`
- weight not kind → `T26`
- weight with the reason in words → `T33`
- weight-bearing tie → `T26`
- weightless sliver → `T28`
- what a chapter total counts → `N36`
- what is this episode's job → `T28`
- When They Cry case → `G44`
- where a hand value seems needed → `P43`
- who mints the grid → `G59`
- whole-series verifier → `P19`
- wiki fill gates → `G45`
- wiki row adoption → `I46`
- wiki writer dry run → `G59`
- WIKI_NUMBERING_SHIFTS → `N21`
- WIKI_PAGES → `G59`
- Wikipedia episode-list locks → `G44`
- Wikipedia fill is fill-only → `G45`
- Wikipedia page discovery → `G43`
- work label → `I41`
- work-list from disk → `P11`
- writeCuratedContinue → `C7`
- wrong chapter space by volume → `V11`
- X 21-24 class → `T10`
- X only-ending → `T10`
- x-cron-secret → `P41`
- YYH class → `N20`
- zatch-bell lesson → `T7`
- zone_level_only → `R13`
- zone-acknowledged → `A7`
- zone-acknowledged marker → `A7`
- zone-level only → `R13`
- 最終話 → `N36`

## Scoreboard

- rules: 307 (live 292, planned 7, superseded 8)
- live data rules with no audit class (the automation backlog): 82
- by layer: writer 159 · display 23 · both 37 · process 88

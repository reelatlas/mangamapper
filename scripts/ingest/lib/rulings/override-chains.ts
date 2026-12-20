// Override chains — the stitcher's RULED component chains (restructure T2.1,
// 2026-08-26; formerly the OVERRIDE_CHAINS literal in scripts/ingest/stitch.ts).
// Each entry is one series whose AniList component chain is declared rather
// than walked: cases the relation walker cannot derive (wrong upstream
// matches, broken/ambiguous relation graphs — I24 stitch candidacy) and the
// RULED EXTENSIONS class (I27: AFL pages lag newer seasons, so the chain runs
// beyond its AFL page; `ruledExtent` carries the ruling's reasoning and makes
// the chain a standing candidate re-asserted on every run).
//   ids    — AniList entries in series order (verified against AFL counts by
//            the finalize gate, I25)
//   extras — in-flow order-only components WITHOUT AFL episode rows (I19;
//            movies count only when numbered, N4)
//   title  — franchise identity override (else the head season's)
// The derived OVERRIDE_CHAINS keeps the consumer's shape; entry order is the
// literal's order (it is the ruled-extension re-assert order in stitch.ts).

import { toRecord, type RulingEntry } from './types';

export type OverrideChain = {
  ids: number[];
  extras?: { id: number; after: number }[];
  title?: string;
  ruledExtent?: string;
};

export const ENTRIES: RulingEntry<OverrideChain>[] = [
  // ── Assisted-batch explicit chains (2026-08-22) ──────────────────────────
  {
    seriesId: 'jojos-bizarre-adventure-tv',
    ruleId: 'I24',
    value: {
      ids: [14719, 20474, 20799, 21450, 102883, 131942, 146722, 190327, 210482],
      ruledExtent:
        "AFL page = the seven TV parts (190 rows). Steel Ball Run joins as parts 8-9 (I15 declared open-ended — every SEQUEL part joins whatever its subtitle): 1st STAGE (190327, ONA, 1 ep, 2026-03-19 — an aired hole the catalog missed, our 191) THEN 2nd - 3rd STAGE (210482, ONA, 11 eps, from 2026-09-25, our 192-202) in one extension — never the later stage over the earlier hole (Cursor, C1). Rows for 191 via the wiki writer (G59 A); the unaired stage flips the series to 'upcoming'.",
    },
    reason:
      "Assisted-batch explicit chain: the relation walker cannot derive it. Sean ruled JoJo ONE series (unheld 2026-08-22). AMENDED " + "C2 (2026-09-07)" + ": Steel Ball Run's two stages appended as the ruled extension (see ruledExtent); a stray Monogatari sentence (Off & Monster Season 173533 — that series' own I24 entry carries the note) removed from this reason.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-22',
    cite: ['audit-discovery halo_airing + halo_sequel_unclaimed (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --owner jojos-bizarre-adventure (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'AFL lists Steel Ball Run (the page passes 190) — the extension becomes the walked chain',
  },
  {
    seriesId: 'monogatari-series',
    ruleId: 'I24',
    value: {
      title: 'Monogatari Series', // the franchise identity, not the head season's
      ids: [5081, 11597, 15689, 17074, 20593, 20918, 21262, 21520, 21745, 100815],
      extras: [
        { id: 9260, after: 21520 },
        { id: 21399, after: 21520 },
        { id: 21400, after: 21520 },
      ],
    },
    reason:
      'Assisted-batch explicit chain under the franchise identity title (not the head season). Sean ruled Monogatari ONE series (unheld 2026-08-22) and that the Kizumonogatari films (9260, 21399, 21400) belong INSIDE Monogatari — in-flow order-only extras after Owarimonogatari (21520).',
    ruledBy: 'Sean',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'dragon-ball-z-kai',
    ruleId: 'I24',
    value: { ids: [6033, 20635] },
    reason: 'UNRECORDED — assisted-batch explicit chain (Kai + Kai: The Final Chapters); a case the relation walker could not derive (wrong upstream match or broken/ambiguous relation graph), per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'bleach-thousand-year-blood-war',
    ruleId: 'I24',
    value: { ids: [116674, 159322, 169755, 185874] },
    reason: 'UNRECORDED — assisted-batch explicit chain (TYBW parts 1-4); a case the relation walker could not derive, per-series detail not written down. TYBW is a separate entry from bleach by the Naruto→Shippuden pattern (I16).',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'yu-gi-oh-zexal',
    ruleId: 'I24',
    value: { ids: [10015, 15489] },
    reason: 'UNRECORDED — assisted-batch explicit chain (Zexal + Zexal II); a case the relation walker could not derive, per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'hell-girl',
    ruleId: 'I24',
    value: { ids: [228, 1594, 3713, 98379] },
    reason: 'UNRECORDED — assisted-batch explicit chain (four Hell Girl seasons); a case the relation walker could not derive, per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'magi-labyrinth-magic',
    ruleId: 'I24',
    value: { ids: [14513, 18115] },
    reason: 'UNRECORDED — assisted-batch explicit chain (Labyrinth + Kingdom of Magic); a case the relation walker could not derive, per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'melancholy-haruhi-suzumiya',
    ruleId: 'I24',
    value: { ids: [4382] },
    reason: 'The 2009 rebroadcast entry (4382) is the full 28-episode ordering AFL uses, so the chain is that single entry rather than the 2006 original.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'love-ru-darkness',
    ruleId: 'I27',
    value: {
      ids: [13663, 20995],
      extras: [{ id: 21852, after: 20995 }], // '2nd Specials' (eps 13-14 of 2nd) — order-only, adapts chs 43-47 (batch 14)
      ruledExtent: 'AFL numbers the two 2nd-season specials as 25-26 (dropped by SOURCE_NUMBERING_SHIFTS); they hold an order-only position after 20995 — batch 14 (2026-08-23 s2)',
    },
    reason:
      "AFL numbers the two 2nd-season specials as 25-26 (dropped by SOURCE_NUMBERING_SHIFTS); the '2nd Specials' entry (21852, eps 13-14 of 2nd, adapts chs 43-47) holds an order-only position after 20995 — batch 14 (2026-08-23 s2).",
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['docs/data-pipeline.md §12 batch 14'],
  },
  {
    seriesId: 'kamisama-kiss',
    ruleId: 'I24',
    value: { ids: [14713, 20801, 21186] },
    reason: 'UNRECORDED — assisted-batch explicit chain (S1 + S2 + Kako-hen OVAs 21186, community-counted 26-29 per REVIEWED_NUMBERED_SPECIALS); a case the relation walker could not derive, per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  {
    seriesId: 'x',
    ruleId: 'I24',
    value: { ids: [156] },
    reason: 'UNRECORDED — assisted-batch explicit chain pinning the X TV series (156); a case the relation walker could not derive (the one-letter title mis-matches upstream), per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-22',
  },
  // ── AniList relation-graph gaps found post-recovery (2026-08-23) ─────────
  {
    seriesId: 'tokyo-ghoul',
    ruleId: 'I24',
    value: { ids: [20605, 20850] },
    reason: "S1 (AniList 20605) + √A (20850) are the 24 episodes of AFL's tokyo-ghoul page (AniList's SEQUEL edge, en-WP's two 12-episode seasons); :re (100240) is a SEPARATE entry (Sean 2026-08-24, Naruto/Shippuden pattern), so the chain stops at √A. RM81 wave 1 (verified R24), Sean ruled 2026-12-20: kept. No AniList gap shows today; the override is still needed because lib/chain.ts#walkChain, started mid-chain at source_map's 20850, leaves the start id in `seen` after walking back and walkForward then skips any sequel in `seen`, so the walk returns 20605 alone (12 episodes against 24).",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: ['scripts/ingest/research/rm81/out/tokyo-ghoul.json', 'scripts/ingest/research/rm81/verify/tokyo-ghoul.md'],
  },
  {
    seriesId: 'tokyo-ghoul-re-0',
    ruleId: 'I24',
    value: { ids: [100240, 102351] },
    reason: 'AniList relation-graph gap found post-recovery: :re parts 1+2 form the split-off series (Sean 2026-08-24: :re separate from tokyo-ghoul).',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'fatestay-night-unlimited-blade-works',
    ruleId: 'I24',
    value: { ids: [19603, 20792] },
    reason: 'AniList relation-graph gap found post-recovery: UBW is two cours under one AFL page.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'rurouni-kenshin-2023',
    ruleId: 'I24',
    value: { ids: [142877, 171637] },
    reason: 'AniList relation-graph gap found post-recovery: 2023 + Kyoto Disturbance (the 2023 remake is a separate series from the 1996 TV, I16).',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'berserk-2016',
    ruleId: 'I24',
    value: { ids: [21560, 97643] },
    reason: '2016 + 2017 seasons. The Memorial Edition is its PREQUEL edge on AniList but a separate entry by ruling, so the walk would bridge wrongly without the explicit chain.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'blade-immortal-2019',
    ruleId: 'I24',
    value: { ids: [109616] },
    reason: 'Pins the 2019 ONA (109616): the automatic match had landed on the 2008 TV adaptation.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'hokuto-no-ken',
    ruleId: 'I24',
    value: { ids: [967, 1356] },
    reason: 'UNRECORDED — post-recovery relation-graph gap (Hokuto no Ken + Hokuto no Ken 2); per-series detail not written down.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  // ── RULED EXTENSIONS (2026-08-23; the stitch queue's AFL-lag class) ──────
  // every id verified against AniList's SEQUEL graph that session; extras are
  // order-only watch-order entries (movies count only when numbered, N4).
  {
    seriesId: 'black-butler',
    ruleId: 'I27',
    value: {
      ids: [4898, 6707, 20606, 166715, 179054],
      extras: [
        { id: 20670, after: 20606 }, // Book of Murder OVAs — order-only (flag #853)
        { id: 21425, after: 20606 }, // Book of the Atlantic film — order-only (flag #853)
      ],
      ruledExtent: 'AFL page = S1+S2+Circus (46); Public School Arc TV (2024, our 47-57) + Emerald Witch Arc TV (2025, our 58-70) aired — flag #853',
    },
    reason:
      'AFL-lag class: AFL page = S1+S2+Circus (46); Public School Arc TV (2024, our 47-57) + Emerald Witch Arc TV (2025, our 58-70) aired. Book of Murder OVAs (20670) and the Book of the Atlantic film (21425) are order-only after Circus — flag #853.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['ingest_flags #853'],
  },
  {
    seriesId: 'kingdom',
    ruleId: 'I27',
    value: {
      ids: [12031, 17389, 113108, 140350, 155227, 190840],
      ruledExtent: 'AFL page stops at S3 (104 rows); S5 (2024, our 130-142) + S6 (Oct-Dec 2025, our 143-155) aired — flag #814. Zoku-hen (204688) joins when it airs',
    },
    reason: 'AFL-lag class: AFL page stops at S3 (104 rows); S5 (2024, our 130-142) + S6 (Oct-Dec 2025, our 143-155) aired — flag #814. Zoku-hen (204688) joins when it airs.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['ingest_flags #814'],
    retiresWhen: 'Zoku-hen (204688) airs — chain gains an id',
  },
  {
    seriesId: 'rent-girlfriend',
    ruleId: 'I27',
    value: {
      ids: [113813, 124410, 154745, 179344, 199029],
      ruledExtent: 'AFL page = S1-S3 (36); S4 (ONA, Jul 2025, our 37-48) + S5 (ONA, Apr 2026, our 49-60) aired — flag #839',
    },
    reason: 'AFL-lag class: AFL page = S1-S3 (36); S4 (ONA, Jul 2025, our 37-48) + S5 (ONA, Apr 2026, our 49-60) aired — flag #839.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['ingest_flags #839'],
  },
  {
    seriesId: 'beastars',
    ruleId: 'I27',
    value: {
      ids: [107660, 114194, 136880, 187267],
      ruledExtent: 'AFL page = S1+S2 (24); FINAL SEASON Part 1 (Dec 2024, our 25-36) + Part 2 (Mar 2026, our 37-48) complete the manga — flag #854',
    },
    reason: 'AFL-lag class: AFL page = S1+S2 (24); FINAL SEASON Part 1 (Dec 2024, our 25-36) + Part 2 (Mar 2026, our 37-48) complete the manga — flag #854.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['ingest_flags #854'],
  },
  {
    seriesId: 'ancient-magus-bride',
    ruleId: 'I27',
    value: {
      ids: [98436, 154364, 166452],
      extras: [{ id: 130713, after: 98436 }], // 2021 OVA 'Nishi no Shounen to Seiran no Kishi' — order-only between S1 and S2
      ruledExtent: 'AFL page = S1 (24); SEASON 2 (2023, two cours, our 25-48) aired — batch-10 stitch flag',
    },
    reason: "AFL-lag class: AFL page = S1 (24); SEASON 2 (2023, two cours, our 25-48) aired — batch-10 stitch flag. The 2021 OVA 'Nishi no Shounen to Seiran no Kishi' (130713) is order-only between S1 and S2.",
    ruledBy: 'session',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'golden-kamuy',
    ruleId: 'I27',
    value: {
      ids: [99699, 102977, 110355, 142343, 166521],
      extras: [
        { id: 101830, after: 99699 }, // OVA 1 (with vol 15): chs 55 (part)-59 + 32 — order-only (batch 14)
        { id: 124756, after: 102977 }, // OVAs 2/3/4 (with vols 17/19/21): 83-85+104 / 63-69 / 108-113 — order-only (batch 14)
        { id: 194872, after: 142343 }, // OVA 5 (2025): 102, 104-107, 228 — order-only (batch 14)
      ],
      ruledExtent: 'AFL page = S1+S2 (24); S3 (2020, our 25-36) + S4 (2022, our 37-49) + Final Season (Jan-Mar 2026, our 50-62 → ch 302, NOT the manga end: Bousou Ressha-hen 210073 will adapt 303-314) — flag #856; OVAs order-only per batch 14. Sapporo Beer Koujou-hen films (196115) = recut of eps 50-55, excluded',
    },
    reason:
      'AFL-lag class: AFL page = S1+S2 (24); S3 (2020, our 25-36) + S4 (2022, our 37-49) + Final Season (Jan-Mar 2026, our 50-62 → ch 302, NOT the manga end: Bousou Ressha-hen 210073 will adapt 303-314) — flag #856. OVA 1 (101830: chs 55 part-59 + 32), OVAs 2/3/4 (124756: 83-85+104 / 63-69 / 108-113) and OVA 5 (194872: 102, 104-107, 228) are order-only per batch 14. Sapporo Beer Koujou-hen films (196115) = recut of eps 50-55, excluded.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['ingest_flags #856', 'docs/data-pipeline.md §12 batch 14'],
    retiresWhen: 'Bousou Ressha-hen (210073) airs — chain gains an id',
  },
  {
    seriesId: 'cardcaptor-sakura',
    ruleId: 'I27',
    value: {
      ids: [232, 98554],
      ruledExtent: "1998 TV (232, 1-70) + Clear Card PROLOGUE OVA 98554 ('Sakura and the Two Bears', ep 71, adapts chs 46-50 — NOT the Sealed Card film 372 the relation walk bridged through). Clear Card TV (97881) = SEPARATE series cardcaptor-sakura-clear-card (Sean 2026-08-24, different manga 87296); community cap 71 keeps the shared AFL page's tail out",
    },
    reason:
      "1998 TV (232, 1-70) + Clear Card PROLOGUE OVA 98554 ('Sakura and the Two Bears', ep 71, adapts chs 46-50 — NOT the Sealed Card film 372 the relation walk bridged through). Clear Card TV (97881) is the SEPARATE series cardcaptor-sakura-clear-card (Sean 2026-08-24: different manga 87296); the community cap 71 keeps the shared AFL page's tail out.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-24',
    cite: ['docs/franchise-rulings.md "Cardcaptor Sakura: Clear Card = SEPARATE SERIES"'],
  },
  {
    seriesId: 'my-hero-academia',
    ruleId: 'I27',
    value: {
      ids: [21459, 21856, 100166, 104276, 117193, 139630, 163139, 182896],
      extras: [
        { id: 204356, after: 182896 }, // "No. 170+1: More" (2026-05-02, ch 431) — 170+1 is its makers' own number (my call 2 of 2026-12-20)
        { id: 211711, after: 182896 }, // "I am a hero too" Eri special (2026-08-03, the unnumbered fan-book one-shot) — shows as a special; sort position 171.5 (my call 2 of 2026-12-20)
      ],
      ruledExtent: "post-finale specials join as order-only entries (Sean 2026-08-24: essential canon the community groups with the series). A special shows its makers' number, else its kind (my call 2 of 2026-12-20): 'No. 170+1: More' at 170+1, its own title; the Eri fan-book special as a special, sorted after it. Counts stay 170",
    },
    reason:
      "Post-finale specials join as order-only entries — Sean 2026-08-24: essential canon the community groups with the series. 'No. 170+1: More' (204356, 2026-05-02, ch 431) at 170+1, its makers' own number; the 'I am a hero too' Eri special (211711, 2026-08-03, the unnumbered Special One-Shot of the Ultra Age fan book) with no number of its makers, shown as a special and sorted after it (my call 2 of 2026-12-20, RM81 wave 2; '170+1.5' of 2026-08-24 retired). AniList's SEQUEL chain runs 21459 → 182896 → 204356 → 211711. Counts stay 170.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
  },
  {
    seriesId: 'heroic-legend-arslan',
    ruleId: 'I27',
    value: {
      ids: [20935, 21424],
      extras: [{ id: 21817, after: 21424 }], // OVA: two anime-original side stories — order-only (batch 14)
      ruledExtent: 'AFL page = S1 (25); Fuujin Ranbu (2016, 8 eps, our 26-33, chs 72-107) aired — batch 14 (2026-08-23 s2): the stored ep25→107 pin was the S2 endpoint (repaired to 71). 1991 OVA (1762) is a separate novel adaptation — excluded',
    },
    reason:
      'AFL-lag class: AFL page = S1 (25); Fuujin Ranbu (2016, 8 eps, our 26-33, chs 72-107) aired — batch 14 (2026-08-23 s2): the stored ep25→107 pin was the S2 endpoint (repaired to 71). The OVA (21817) is two anime-original side stories, order-only. The 1991 OVA (1762) is a separate novel adaptation — excluded.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['docs/data-pipeline.md §12 batch 14'],
  },
  {
    seriesId: 'time-i-got-reincarnated-slime',
    ruleId: 'I27',
    value: {
      ids: [101280, 108511, 116742, 156822, 182205],
      extras: [
        { id: 161802, after: 101280 }, // Visions of Coleus OVA — order-only, anime-original (batch 14 placement)
        { id: 139498, after: 116742 }, // Scarlet Bond film — order-only, anime-original (batch 14)
        { id: 182206, after: 156822 }, // Tears of the Azure Sea film — order-only, anime-original (batch 14)
      ],
      ruledExtent: 'AFL page = S1 (24); S2 (2021, two parts, our 25-48) + S3 (2024, our 49-72) + S4 (airing 2026, our 73-96) — docs §12.19e structure gap, MU out-of-space flag #728. OVA/films wired order-only once batch-14 research places them',
    },
    reason:
      'AFL-lag class: AFL page = S1 (24); S2 (2021, two parts, our 25-48) + S3 (2024, our 49-72) + S4 (airing 2026, our 73-96) — docs §12.19e structure gap, MU out-of-space flag #728. Visions of Coleus OVA (161802), Scarlet Bond (139498) and Tears of the Azure Sea (182206) are anime-original, order-only at their batch-14 placements.',
    ruledBy: 'session',
    ruledOn: '2026-08-23',
    cite: ['docs/data-pipeline.md §12.19e', 'ingest_flags #728'],
  },
  // ── Discovery witness #1 (I42 / I27, Sean's go 2026-09-05) ────────────────
  {
    seriesId: 'rising-shield-hero',
    ruleId: 'I27',
    value: {
      ids: [99263, 111321, 111322, 173780],
      ruledExtent: "AFL's page charts S1 only (25 eps); AniList's SEQUEL chain S2 (111321, 13) → S3 (111322, 12) → S4 (173780, 12) is the same continuous story — season ordinals on the base title (I42 title continuity). S5 (199185) is announced for 2027 with no count and joins when it has dates, the standing practice (Kingdom S6 Part 2, Rent-a-Girlfriend S6): an undated member would flip the series to 'upcoming'. Rows for 26-62 via the wiki writer (G59 A); types default until AFL charts them.",
    },
    reason:
      "The first discovery promotion (the-rising-of-the-shield-hero, the I42 witness): the catalog stopped at AFL's S1 page for three finished seasons. A component, not a series — same title, season ordinals, one continuous story (I15); the finalize gate needs only the chain to COVER AFL's 25 (I25's ruled clause). Sean's go 2026-09-05 (PROPOSAL.md §9 row 4).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-05',
    cite: ['scripts/ingest/research/discovery/PROPOSAL.md §9 row 4', 'docs/changelog.md §12.124'],
    retiresWhen: 'S5 (anilist 199185) is dated — add it to ids',
  },
  // ── C1 — the first AIRING /discover sitting (Sean 2026-09-06 with Cursor: 'C1 as proposed, except Frieren shorts'): the airing
  //    sequels of held series as I27 ruled extensions; an owner with NO AFL page is keyed by its SERIES ID (stitch.ts, 2026-09-06)
  {
    seriesId: 're-zero-starting-life-another-world',
    ruleId: 'I27',
    value: { ids: [21355, 108632, 119661, 163134, 189046], ruledExtent: "AFL page stops at S2 Part 2 (50 rows); S3 (163134, 16 eps, 2024-10 → 2025-03, our 51-66) aired and S4 (189046, 19 eps, airing since 2026-04-08, our 67-85) is airing — S3 joins FIRST in the same extension: never S4 over an S3 hole (Cursor)" },
    reason: "C1 (2026-09-06): halo_airing — SEQUEL hop 2 via 163134, season ordinal; Sean: component of re-zero, the chain gains S3 then S4 in one I27 extension.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['audit-discovery halo_airing (2026-09-06)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-06)'],
    retiresWhen: 'AFL lists S3 / S4 (the page reaches 85) — the walk then derives the chain',
  },
  {
    seriesId: 'sage-tanya-evil',
    ruleId: 'I27',
    value: { ids: [21613, 135865], ruledExtent: "AFL page = S1 (12 rows); S2 (135865, 12 eps, airing since 2026-07-08, our 13-24) is airing. The 2019 film (100878) stays the ledger's extra between them (mixed, LN vol 4 — the wave 3 ruling), never a component: the SEQUEL walk passes through it, the ruled ids skip it" },
    reason: "C1 (2026-09-06): halo_airing — SEQUEL hop 2 via the film, season ordinal; Sean: component; the film keeps its ruled ledger row (I46 one row per work).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['audit-discovery halo_airing (2026-09-06)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-06)'],
    retiresWhen: 'AFL lists S2 (the page reaches 24) — the walk then derives the chain (the film as an order-only hop it skips)',
  },
  {
    seriesId: 'you-and-i-are-polar-opposites',
    ruleId: 'I27',
    value: { ids: [184951, 210031], ruledExtent: "NO AFL page (an AFG-era owner, keyed by series id); S2 (210031, 13 eps, airing since 2026-07-05, our 13-25) is airing — rows from the wiki writer (G59 A) / AFG" },
    reason: "C1 (2026-09-06): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['audit-discovery halo_airing (2026-09-06)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-06)'],
    retiresWhen: 'an AFL page appears (I44 adoption) — then keyed by its slug',
  },
  {
    seriesId: 'welcome-to-demon-school-iruma-kun',
    ruleId: 'I27',
    value: { ids: [107693, 116338, 139092, 184492], ruledExtent: "NO AFL page (keyed by series id); S4 (184492, 24 eps, airing since 2026-04-04, our 66-89) is airing — rows from the wiki writer (G59 A) / AFG" },
    reason: "C1 (2026-09-06): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['audit-discovery halo_airing (2026-09-06)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-06)'],
    retiresWhen: 'an AFL page appears (I44 adoption) — then keyed by its slug',
  },
  {
    seriesId: 'the-100-girlfriends-who-really-really-really-really-really-love-you',
    ruleId: 'I27',
    value: { ids: [162694, 172258, 200637], ruledExtent: "NO AFL page (keyed by series id); S3 (200637, 12 eps, 2026-07-05 → 09-20, our 25-36) is airing — rows from the wiki writer (G59 A) / AFG" },
    reason: "C1 (2026-09-06): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['audit-discovery halo_airing (2026-09-06)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-06)'],
    retiresWhen: 'an AFL page appears (I44 adoption) — then keyed by its slug',
  },
  // ── C2 — the second AIRING sitting (Sean 2026-09-07 with Cursor: 'C2 as proposed, with four flips') — Fall 2026 dated seasons join now; 2027 / undated rows wait by the standing practice (Kingdom S6 Part 2: retiresWhen) ──
  {
    seriesId: 'the-apothecary-diaries',
    ruleId: 'I27',
    value: { ids: [161645, 176301, 195516], ruledExtent: "NO AFL page (keyed by series id); S1 + S2 = 48 rows; S3 (195516, TV, from 2026-10-02, our 49+) joins now — the series flips to 'upcoming'. S3 Part 2 (200927, 2027-04, month-dated) WAITS: the Kingdom S6 Part 2 precedent is join-when-dated/airs via retiresWhen, never include-now (Cursor's flip 1). Rows via the wiki writer (G59 A)." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL, season ordinal; Sean: component (S3 only; Part 2 on retiresWhen).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'S3 Part 2 (anilist 200927) is dated to the day / airs — add it to ids; or an AFL page appears (I44 adoption)',
  },
  {
    seriesId: 'blue-box',
    ruleId: 'I27',
    value: { ids: [170942, 189123], ruledExtent: "NO AFL page (keyed by series id); S1 = 25 rows; S2 (189123, TV, from 2026-10-04, our 26+) joins now — the series flips to 'upcoming'. Rows via the wiki writer (G59 A)." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'an AFL page appears (I44 adoption) — then keyed by its slug',
  },
  {
    seriesId: 'aoashi',
    ruleId: 'I27',
    value: { ids: [134732, 191788], ruledExtent: "AFL page = S1 (24 rows); S2 (191788, TV, 24 eps, from 2026-10-04, our 25-48) joins now — the series flips to 'upcoming'. Rows via the wiki writer (G59 A) until AFL charts them." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'AFL lists the new season (the page reaches its rows) — the walk then derives the chain',
  },
  {
    seriesId: 'ranma1-2-2024',
    ruleId: 'I27',
    value: { ids: [178533, 185731, 209872], ruledExtent: "NO AFL page (keyed by series id); S1 + S2 = 24 rows; S3 (209872, TV, from 2026-10-04, our 25+) joins now — the series flips to 'upcoming'. Rows via the wiki writer (G59 A)." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'an AFL page appears (I44 adoption) — then keyed by its slug',
  },
  {
    seriesId: 'black-clover',
    ruleId: 'I27',
    value: { ids: [97940, 195604], ruledExtent: "AFL page = the 2017-2021 run (170 rows); Season 2 (195604, TV, October 2026 — month-dated on AniList, our 171+) joins now — the series flips to 'upcoming'. Rows via the wiki writer (G59 A) until AFL charts them." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL, season ordinal; Sean: component.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'AFL lists the new season (the page reaches its rows) — the walk then derives the chain',
  },
  {
    seriesId: 'ace-diamond-act-ii',
    ruleId: 'I27',
    value: { ids: [105749, 177634, 213658], ruledExtent: "AFL page = act II (52 rows); act II Second Season (177634, TV, 13 eps, 2026-04-05 → 06-28, our 53-65) is an AIRED HOLE the catalog missed, joined FIRST, THEN Second Season Part 2 (213658, TV, October 2026, our 66+) in one extension — never Part 2 over the hole (Cursor, C1). Rows for 53-65 via the wiki writer (G59 A); the unaired part flips the series to 'upcoming'." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL hop 2 via 177634, season ordinal; Sean: component ×2 (the hole and the part in one extension).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'AFL lists the new season (the page reaches its rows) — the walk then derives the chain',
  },
  {
    seriesId: 'tougen-anki',
    ruleId: 'I27',
    value: { ids: [177474, 204650], ruledExtent: "NO AFL page (keyed by series id); S1 = 24 rows; Nikko Kegon Falls Arc (204650, TV, October 2026, our 25+) is the arc-titled CONTINUATION — same manga (119968), same studio (Hibari) and director, the press says 'resume airing', AniList's own synonym is 'Tougen Anki Season 2' — a component, never a series (Cursor's flip 2; the precedent for arc-titled next seasons: Golden Kamuy's Bousou Ressha-hen, Kaiju No. 8's Kanketsu-hen follow this shape when dated). The series flips to 'upcoming'; rows via the wiki writer (G59 A)." },
    reason: "C2 (2026-09-07, the second airing sitting; Sean with Cursor: 'C2 as proposed, with four flips'): halo_airing — SEQUEL, new subtitle on the same manga (the recap read it ambiguous); Sean: component — an arc title is a season ordinal in disguise when story, staff and source continue.",
    ruledBy: 'Sean',
    ruledOn: '2026-09-07',
    cite: ['audit-discovery halo_airing (2026-09-07)', 'scripts/ingest/research/discovery/recap.ts --scope sequel,series --airing (2026-09-07)', 'docs/changelog.md §12.148'],
    retiresWhen: 'an AFL page appears (I44 adoption) — then keyed by its slug',
  },
];

/** stitch.ts consumer shape: afl_slug (or the series id of a no-AFL ruled extension, 2026-09-06) → chain */
export const OVERRIDE_CHAINS: Record<string, OverrideChain> = toRecord(ENTRIES);

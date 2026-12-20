// Reviewed numbered specials — N7, the numbered-specials research trigger
// (restructure T2.1, 2026-08-26; formerly the REVIEWED_NUMBERED_SPECIALS
// literal in scripts/ingest/audit-ui-truth.ts). Sean's standing rule
// (2026-08-24): ANY non-typical entry (special / OVA / movie / recap) that any
// source NUMBERS into a run is a research trigger — verify against community
// consensus, ask Sean, then record the ruling HERE. A numbered non-season
// component absent from this list is an open audit hit
// (special_numbered_unreviewed), never a silent count.
// value = the component's AniList id; the audit key is `${seriesId}:${id}`.
// Confidence (Queue-2 sign-off 2026-08-23): A = high, B = medium
// (community-practice based; re-open if evidence emerges).

import type { RulingEntry } from './types';

export const ENTRIES: RulingEntry<number>[] = [
  {
    seriesId: 'initial-d',
    ruleId: 'N7',
    value: 187,
    reason: "Third Stage (a movie mid-sequence) = AFL's ep 40 — the founding precedent: it carries mainline plot and AFL numbers it (movies count only when numbered, N4).",
    ruledBy: 'session',
    ruledOn: '2026-08-24',
    cite: ['docs/franchise-rulings.md "Initial D"'],
  },
  {
    seriesId: 'attack-on-titan',
    ruleId: 'N7',
    value: 146984,
    reason: "RM81 wave 1, attack-on-titan-b ask 34, kept: Final Chapters Special 1 (AniList 146984, 2023-03-04, 61 min) is AFL's ep 88 'The Final Chapters (Part One)', our row 88 by title and date; en-WP's SP 1 / ja-WP's 完結編（前編）. The 7-part 各話版 (#88-#94 on en-WP and ja-WP) is a second numbering our rows do not follow.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: [
      "scripts/ingest/research/rm81/out/attack-on-titan-b.json",
      "scripts/ingest/research/rm81/verify/attack-on-titan-b.md",
      "https://www.animefillerlist.com/shows/attack-titan",
      "https://graphql.anilist.co (Media id 146984)",
      "https://shingeki.tv/news/archives/7639",
      "https://en.wikipedia.org/w/api.php?action=parse&page=Attack_on_Titan_season_4&prop=wikitext&format=json&formatversion=2",
      "https://ja.wikipedia.org/w/api.php?action=parse&page=%E9%80%B2%E6%92%83%E3%81%AE%E5%B7%A8%E4%BA%BA%20(%E3%82%A2%E3%83%8B%E3%83%A1)&prop=wikitext&format=json",
    ],
  },
  // RM81 wave 1 (Sean, 2026-12-20; research/rm81/CURATION.md, ask 35): the entry 'attack-on-titan:165790' is removed.
  // AniList 165790 is "365 Days to the Wedding" (2024), no component of this series; the Kouhen, ep 89, is 162314,
  // reviewed below (research/rm81/verify/attack-on-titan-b.md). Its reason goes in the batch's record.
  {
    seriesId: 'hunter-x-hunter',
    ruleId: 'N7',
    value: 137,
    reason: 'HxH 1999 OVA continuations (137/138/139) ruled in-flow: they continue the 1999 run and are community-counted.',
    ruledBy: 'session',
    ruledOn: '2026-08-24',
  },
  {
    seriesId: 'hunter-x-hunter',
    ruleId: 'N7',
    value: 138,
    reason: 'HxH 1999 OVA continuations (137/138/139) ruled in-flow: they continue the 1999 run and are community-counted.',
    ruledBy: 'session',
    ruledOn: '2026-08-24',
  },
  {
    seriesId: 'hunter-x-hunter',
    ruleId: 'N7',
    value: 139,
    reason: 'HxH 1999 OVA continuations (137/138/139) ruled in-flow: they continue the 1999 run and are community-counted.',
    ruledBy: 'session',
    ruledOn: '2026-08-24',
  },
  // DROPPED 2026-08-26 (P24, consolidate deep after batch 19 wave 1): the fist-of-the-blue-sky 3864 component is confirmed ORDER-ONLY by the census (null span) — the entry's own retire condition; the review is preserved in git history.
  {
    seriesId: 'hajime-no-ippo-the-fighting',
    ruleId: 'N7',
    value: 12069,
    reason: "Boxer's Fist = community ep 76; counted.",
    ruledBy: 'session',
    ruledOn: '2026-08-24',
  },
  // DROPPED 2026-08-26 (P24, consolidate deep after batch 19 wave 1): the dr-stone 142876 component is confirmed ORDER-ONLY by the census (null span) — the entry's own retire condition; the review is preserved in git history.
  // ── Queue-2 Groups A+B, Sean sign-off 2026-08-23: continuation/finale
  // content the community counts as episodic canon (kind stays on the
  // component for UI differentiation later).
  {
    seriesId: 'haikyu',
    ruleId: 'N7',
    value: 111790,
    reason: 'A (high): Riku vs Kuu OVA = eps 61-62 — our conversion ruling; community counts it.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'attack-on-titan',
    ruleId: 'N7',
    value: 162314,
    reason: "RM81 wave 1, attack-on-titan-b ask 36, kept: Final Chapters Special 2 (AniList 162314, 2023-11-05, 85 min) is AFL's ep 89 'The Final Chapters (Part Two)', our row 89 by title and date; en-WP's SP 2 / ja-WP's 完結編（後編）, whose 各話版 parts are numbered 91-94 there.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-20',
    cite: [
      "scripts/ingest/research/rm81/out/attack-on-titan-b.json",
      "scripts/ingest/research/rm81/verify/attack-on-titan-b.md",
      "https://www.animefillerlist.com/shows/attack-titan",
      "https://graphql.anilist.co (Media id 162314)",
      "https://en.wikipedia.org/w/api.php?action=parse&page=Attack_on_Titan_season_4&prop=wikitext&format=json&formatversion=2",
      "https://shingeki.tv/news/archives/7970",
    ],
  },
  {
    seriesId: 'monogatari-series',
    ruleId: 'N7',
    value: 100815,
    reason: 'A (high): Zoku Owarimonogatari = 97-102 under the one-series numbering (Sean: Monogatari is ONE series).',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'relife',
    ruleId: 'N7',
    value: 98635,
    reason: 'A (high): Kanketsu-hen 14-17 = the actual ending of the story.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'black-lagoon',
    ruleId: 'N7',
    value: 4901,
    reason: "A (high): Roberta's Blood Trail is functionally S3.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'when-they-cry',
    ruleId: 'N7',
    value: 3652,
    reason: 'A (high): Rei 51-55 is counted as the third entry.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'kenichi-the-mightiest-disciple',
    ruleId: 'N7',
    value: 11813,
    reason: 'A (high): OVA 51-61 is a direct continuation.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'steins-gate',
    ruleId: 'N7',
    value: 10863,
    reason: 'A (high): the Egg OVA = ep 25 epilogue, near-universally counted.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'cardcaptor-sakura',
    ruleId: 'N7',
    value: 98554,
    reason: 'A (high): Clear Card Prologue OVA = ep 71 — Sean 2026-08-24: Sealed Card is the direct FINALE but stays order-only (@70.2); the Prologue OVA is the bridge to the sequel and acts as ep 71 (community identity).',
    ruledBy: 'Sean',
    ruledOn: '2026-08-24',
  },
  {
    seriesId: 'shounan-junai-gumi',
    ruleId: 'N7',
    value: 1913,
    reason: 'A (high): the series IS the 5-episode OVA run — numbering 1-5 is its identity (Sean 2026-08-24).',
    ruledBy: 'Sean',
    ruledOn: '2026-08-24',
  },
  {
    seriesId: 'the-future-diary',
    ruleId: 'N7',
    value: 16762,
    reason: 'A (high): Redial = ep 27 epilogue.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'heavens-lost-property',
    ruleId: 'N7',
    value: 9790,
    reason: 'A (high): Clockwork Angeloid film = ep 26, canon continuation. [E4 2026-08-26: row 27 since the numbered S1 OVA (7858, AFL ep 14) took its structure row under I39 — the review stands, the number was one row stale.]',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'heavens-lost-property',
    ruleId: 'N7',
    value: 12783,
    reason: 'A (high): Final film = ep 27, canon conclusion. [E4 2026-08-26: row 28 — see 9790.]',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'gintama',
    ruleId: 'N7',
    value: 126819,
    reason: 'A (high): Semi-Final 368-369, canon prelude to the finale film.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'to-love-ru',
    ruleId: 'N7',
    value: 5667,
    reason: 'B (medium): OVA 27-32 bridges to Motto; community-practice based — re-open if evidence emerges.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'kill-la-kill',
    ruleId: 'N7',
    value: 20572,
    reason: 'B (medium): Tokubetsu-hen = ep 25, commonly counted; community-practice based — re-open if evidence emerges.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'high-school-of-the-dead',
    ruleId: 'N7',
    value: 9515,
    reason: 'B (medium): Drifters of the Dead = ep 13; community-practice based — re-open if evidence emerges.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'dragon-ball-z-kai',
    ruleId: 'N7',
    value: 11359,
    reason: 'B (medium): Kai special = ep 98; community-practice based — re-open if evidence emerges.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'dragon-ball-gt',
    ruleId: 'N7',
    value: 987,
    reason: "B (medium): A Hero's Legacy = ep 65 epilogue special; community-practice based — re-open if evidence emerges.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
  {
    seriesId: 'kamisama-kiss',
    ruleId: 'N7',
    value: 21186,
    reason: 'B (medium): Kako-hen 26-29 prequel OVAs; community-practice based — re-open if evidence emerges.',
    ruledBy: 'Sean',
    ruledOn: '2026-08-23',
  },
];

/** audit-ui-truth.ts consumer shape: the set of `${series_id}:${anilist_id}` keys reviewed */
export const REVIEWED_NUMBERED_SPECIALS: Set<string> = new Set(ENTRIES.map((e) => `${e.seriesId}:${e.value}`));

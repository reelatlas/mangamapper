// SOURCE_KINDS — the registry of source kinds (rule T25, T4.0 D-9, ruled by
// Sean 2026-08-26; built T4.1). Source is series IDENTITY: `series.source_type`
// names what the anime ADAPTS, and every standing (canon / mixed / filler) is
// relative to it. This is a REGISTRY, not an enum: one declarative record per
// kind, values are AniList's own words lower-cased (no invented names), and a
// new source is one record + its instrument ruling — never a migration debate.
//
// Derivation (deriveSourceKind) = AniList `source` × the picked manga node's
// countryOfOrigin × SOURCE_TYPE_OVERRIDES. Anything the registry does not
// cover → null + flag: FAIL CLOSED, never default to manga.
//
// hasSource ≠ hasInstrument: hasSource = an adapted work exists (the kind is
// not `original`); hasInstrument = there are units to map to (unit ≠ none).
// Tail math and `{noun} only` badges need hasInstrument; a studio original
// IS its own source, so there is no `studio_only` tail.
//
// Pure — no db import — because src/data/catalog/assemble.ts (the app) reads
// the same registry the writers do (P2).
import { toRecord, type RulingEntry } from './types';

export type SourceUnit = 'chapter' | 'volume' | 'none';

export type SourceKind = {
  /** the stored `series.source_type` value — AniList's word, lower-cased */
  value: string;
  /** the noun for `{noun} only` badges and series labels (T4.5) */
  noun: string;
  /** the instrument's unit; 'none' = hasSource without hasInstrument (until a citeable, mapped example exists) */
  unit: SourceUnit;
  /** the tail badge when hasInstrument, else null */
  tailBadge: string | null;
  /** AniList `source` enum values that derive to this kind (empty = reserved / override-only) */
  anilistSources: string[];
  /** when set, derivation requires the picked manga node's countryOfOrigin to be one of these */
  countries?: string[];
  /** the series label when this kind is the source itself */
  seriesLabel?: string;
  /**
   * T27 (T4.3): what AFL's `anime_canon` class means on a series of this kind.
   * AFL's word means "canon to the anime, not from the manga": on a studio
   * original or a game adaptation that IS the source's own story (canon);
   * on a manga / novel / VN series it adheres to no source (filler) unless a
   * T6 ruling says otherwise.
   */
  aflAnimeCanon: 'canon' | 'filler';
  note?: string;
};

export const SOURCE_KINDS = [
  { value: 'manga', noun: 'manga', unit: 'chapter', tailBadge: 'manga only', anilistSources: ['MANGA', 'ONE_SHOT'], countries: ['JP'], aflAnimeCanon: 'filler' },
  { value: 'manhwa', noun: 'manhwa', unit: 'chapter', tailBadge: 'manhwa only', anilistSources: ['MANGA', 'ONE_SHOT'], countries: ['KR'], aflAnimeCanon: 'filler' },
  { value: 'manhua', noun: 'manhua', unit: 'chapter', tailBadge: 'manhua only', anilistSources: ['MANGA', 'ONE_SHOT'], countries: ['CN', 'TW', 'HK'], aflAnimeCanon: 'filler' },
  { value: 'webtoon', noun: 'webtoon', unit: 'chapter', tailBadge: 'webtoon only', anilistSources: [], aflAnimeCanon: 'filler', note: 'by ORIGIN, not format (Sean 2026-08-27, batch 19 B2-2): an original webcomic from outside KR / CN-TW-HK / JP — the OEL Tapas original the-beginning-after-the-end is the first use. A KR vertical-scroll comic is manhwa and a CN one manhua whatever its format (solo-leveling → manhwa). AniList has no WEBTOON manga format; enters only through SOURCE_TYPE_OVERRIDES' },
  { value: 'doujinshi', noun: 'doujinshi', unit: 'chapter', tailBadge: 'doujinshi only', anilistSources: ['DOUJINSHI'], aflAnimeCanon: 'filler' },
  { value: 'light_novel', noun: 'novel', unit: 'volume', tailBadge: 'novel only', anilistSources: ['LIGHT_NOVEL'], aflAnimeCanon: 'filler', note: 'volume-space instrument (T24)' },
  { value: 'web_novel', noun: 'novel', unit: 'volume', tailBadge: 'novel only', anilistSources: ['WEB_NOVEL'], aflAnimeCanon: 'filler' },
  { value: 'novel', noun: 'novel', unit: 'volume', tailBadge: 'novel only', anilistSources: ['NOVEL'], aflAnimeCanon: 'filler' },
  { value: 'visual_novel', noun: 'visual novel', unit: 'none', tailBadge: null, anilistSources: ['VISUAL_NOVEL'], aflAnimeCanon: 'filler', note: 'never collapsed into novel; no instrument until a citeable, mapped example exists' },
  { value: 'video_game', noun: 'game', unit: 'none', tailBadge: null, anilistSources: ['VIDEO_GAME', 'GAME'], aflAnimeCanon: 'canon', note: 'no instrument until a citeable, mapped example exists' },
  { value: 'original', noun: 'anime', unit: 'none', tailBadge: null, anilistSources: ['ORIGINAL'], seriesLabel: 'studio original', aflAnimeCanon: 'canon', note: 'the anime IS the source — hasSource false, no tail' },
  { value: 'other', noun: 'source', unit: 'none', tailBadge: null, anilistSources: ['OTHER'], aflAnimeCanon: 'filler', note: 'flag for a ruling: SOURCE_TYPE_OVERRIDES names the real kind' },
] as const satisfies readonly SourceKind[];

/** the stored vocabulary, derived from the registry — never a second list */
export type SourceKindValue = (typeof SOURCE_KINDS)[number]['value'];

export const SOURCE_KIND_VALUES: string[] = SOURCE_KINDS.map((k) => k.value);
const BY_VALUE = new Map<string, SourceKind>(SOURCE_KINDS.map((k) => [k.value, k]));

export const sourceKindOf = (value: string | null | undefined): SourceKind | null => (value ? BY_VALUE.get(value) ?? null : null);

/** an adapted work exists (identity) — false for studio originals and for an unruled/unknown kind */
export const seriesHasSource = (sourceType: string | null | undefined): boolean => {
  const k = sourceKindOf(sourceType);
  return !!k && k.value !== 'original';
};

/** T27: the standing an AFL `anime_canon` row takes on a series of this kind; unknown kind → filler (adheres to no identified source) */
export const aflAnimeCanonStanding = (sourceType: string | null | undefined): 'canon' | 'filler' => sourceKindOf(sourceType)?.aflAnimeCanon ?? 'filler';

/** there are units to map to — tail math, strip, `{noun} only` only when true */
export const seriesHasInstrument = (sourceType: string | null | undefined): boolean => {
  const k = sourceKindOf(sourceType);
  return !!k && k.value !== 'original' && k.unit !== 'none';
};

// ---- SOURCE_TYPE_OVERRIDES: AniList's mistakes, ruled (T25). A ruled value
// wins over derivation; it must be a registered kind (ledger-check / the
// healer refuse anything else).
export const OVERRIDE_ENTRIES: RulingEntry<string>[] = [
  {
    seriesId: 'outlaw-star',
    ruleId: 'T25',
    value: 'original',
    reason:
      "AniList says source MANGA, but the show is a co-primary media-mix, not an adaptation: Sunrise's official page credits 原作／矢立 肇、伊東岳彦 on the anime and 漫画／伊東岳彦 as the parallel branch (「メディアミックス作品でもある」); Hajime Yatate — Sunrise's house pseudonym — sits in the MANGA's own vol-1 index; Ito plotted the anime from 1994, the manga started 「テレビの放送に先駆けて」 as a lead-in, and he scripted ep 19 himself. The anime IS its own source; the 3-volume manga is a sibling telling (Sean's A40/G3 rulings already found no chapter mapping meaningful). Distinct from the Evangelion class (T21: manga adapts the anime) — sibling BY DESIGN. Batch 18, verified R24.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-26',
    cite: ['https://www.sunrise-world.net/titles/pickup_094.php', 'https://ja.wikipedia.org/wiki/星方武侠アウトロースター', 'scripts/ingest/research/batch18/verify/outlaw-star.md'],
  },
  // ---- batch 19 wave 2, lane B2 (2026-08-27; verified R24; Sean ruled). The
  // three `other` series were the T25 backlog; each is now a cited kind.
  {
    seriesId: 'solo-leveling',
    ruleId: 'T25',
    value: 'manhwa',
    reason:
      "AniList's `source: OTHER` on the anime (151807) is the error: its ONLY ADAPTATION edge is 105398 — format MANGA, countryOfOrigin KR (the KakaoPage webtoon, 2018-03-04 → 2021-12-29, D&C Media) — so deriveSourceKind(MANGA × KR) already reads manhwa; the override keeps the ruling aligned with the derivation (the god-of-high-school precedent). Aniplex / docomo 原作 credit the webtoon trio (DUBU / Chugong / h-goon, D&C Webtoon Biz.), not the novel; ja-WP: based on the webtoon; all 13 stored anchors are in the webtoon's chapter space (sololeveling.fandom {{WB}} column matches every row; our v7 = 98-110 boundary matches its volume table exactly). Not `webtoon`: that kind is by origin (OEL), and this work is Korean. TRAP (research-agent): the Yen Press PRINT edition re-numbers chapters (vol 1 = 'Chapters 1-3' for webtoon 1-12; vol 7 = 'Chapters 18-21' for 98-110) — never join an anchor on a Yen Press TOC. The stale ja-WP '15 volumes' cite is dropped (ja-WP says 既刊13巻; en-WP / fandom carry 15).",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch19/out/solo-leveling.json', 'scripts/ingest/research/batch19/verify/solo-leveling.md', 'https://anilist.co/manga/105398', 'https://sololeveling.fandom.com/wiki/Volume_%26_Chapter'],
  },
  {
    seriesId: 'the-beginning-after-the-end',
    ruleId: 'T25',
    value: 'webtoon',
    reason:
      "The anime adapts the Tapas WEBCOMIC (story TurtleMe, art Fuyuki23), not TurtleMe's web novel: the anime's own credit block reads verbatim 'Based on the comic series, created by TurtleMe and published by Tapas Entertainment' (official site; reproduced by Animate Times with 原作：TurtleMe / ストーリー監修：TurtleMe); the stored anchors are in the webcomic's chapter numbering (ep 12's 48-56 = the webcomic's season-2 finale ch 56 'All I Need', which adapts NOVEL ch 29 — a far coarser space). AniList carries NO media entry for the novel or the comic (183161 / 194317: source OTHER, only SEQUEL/PREQUEL edges), so derivation cannot produce a kind — the override is the only route. `webtoon`, NOT `manhwa`: the kind is BY ORIGIN (Sean 2026-08-27) — an OEL American Tapas Original (en-WP {{Infobox manhwa | OEL = y}}, 'American web novel series'; launched July 2018 in English on a then-US platform for the NA market; Tapas is Kakao-owned only since May 2021) with no Korean publication of origin; manhwa would assert a country the sources refute. TRAP: the fandom's `episode` field is the raw Tapas index (webcomic ch 48 = Tapas 57) — join on `episode_webtoon` / the chapter number only.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch19/out/the-beginning-after-the-end.json', 'scripts/ingest/research/batch19/verify/the-beginning-after-the-end.md', 'https://en.wikipedia.org/wiki/The_Beginning_After_the_End', 'https://tapas.io/series/The-Beginning-After-the-End'],
  },
  {
    seriesId: 'ghost-in-the-shell-arise-alternative-architecture',
    ruleId: 'T25',
    value: 'original',
    reason:
      "Alternative Architecture's source is the anime itself: eps 1-8 are a broadcast re-edit of the four 2013-14 Arise theatrical parts (ja-WP 各話リスト's 「オリジナル版エピソード出典」 column: #01-02 → border:4, #03-04 → border:1, #05-06 → border:2, #07-08 → border:3; the official site's INTRODUCTION 再編集 / 冲方丁による初期案 verbatim) and eps 9-10 PYROPHORIC CULT are 完全新作エピソード bridging into 新劇場版. Shirow's 攻殻機動隊 (AniList 31023, 11 ch / 1 vol) draws ADAPTATION edges to the 1995 film, S.A.C., Innocence and the 2026 TV — never to any Arise entry; AA (21056) is source OTHER with NO adaptation edge (ALTERNATIVE → the four films, SEQUEL → 21057). ja-WP's lead prints 「原作は士郎正宗の漫画」 — a franchise credit, not an adaptation (ja-WP itself calls Arise 「第4の攻殻」); Sleepless Eye (78321) is the project's comicalization (T21 direction). `original` per the outlaw-star precedent; a re-cut is the same work. Rides with the T6 retype of 9-10 to canon (EPISODE_TYPE_OVERRIDES) in the same apply — AFL classes them plain Filler, and nothing mechanical would flag it.",
    ruledBy: 'Sean',
    ruledOn: '2026-08-27',
    cite: ['scripts/ingest/research/batch19/out/ghost-in-the-shell-arise-alternative-architecture.json', 'scripts/ingest/research/batch19/verify/ghost-in-the-shell-arise-alternative-architecture.md', 'https://ja.wikipedia.org/wiki/攻殻機動隊ARISE', 'https://anilist.co/anime/21056'],
  },
  {
    seriesId: 'thus-spoke-rohan-kishibe',
    ruleId: 'T25',
    value: 'manga',
    reason: "The step-2 seed dry run (2026-09-06): AniList tags the entry's source UNKNOWN; the instrument is the manga run it adapts (Kishibe Rohan wa Ugokanai, AniList 103029) — the tag routes, the edge is the fact (I47).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['scripts/ingest/lib/rulings/discovery.ts (the declaration)'],
  },
  {
    seriesId: 'jujutsu-kaisen-0',
    ruleId: 'T25',
    value: 'manga',
    reason: "The step-2 seed dry run (2026-09-06): AniList tags the entry's source UNKNOWN; the instrument is the manga run it adapts (Jujutsu Kaisen 0, AniList 105469) — the tag routes, the edge is the fact (I47).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['scripts/ingest/lib/rulings/discovery.ts (the declaration)'],
  },
  {
    seriesId: 'attack-on-titan-no-regrets',
    ruleId: 'T25',
    value: 'manga',
    reason: "The step-2 seed dry run (2026-09-06): AniList tags the OVA's source VISUAL_NOVEL (the pachislot game sharing its title); the instrument is the manga 悔いなき選択 (AniList 85199, the ruled I38 link) — the tag routes, the edge is the fact (I47).",
    ruledBy: 'Sean',
    ruledOn: '2026-09-06',
    cite: ['scripts/ingest/lib/rulings/source-relations.ts (the I38 link)'],
  },
];
export const SOURCE_TYPE_OVERRIDES: Record<string, string> = toRecord(OVERRIDE_ENTRIES);

// ---- SIBLING_STATUS: an anime-first series whose ruling keeps the status of a
// sibling manga (RM58 call W7, Sean 2026-12-14: "Outlaw Star keeps its status,
// as I ruled"). The series stays `original` (its own source, the override
// above), and its manga_status is the sibling's, read as any status is; the
// census's original_with_source_status passes it by this record, never by an id
// written into the check (lib/census-map.ts).
export const SIBLING_STATUS_ENTRIES: RulingEntry<true>[] = [
  {
    seriesId: 'outlaw-star',
    ruleId: 'G41',
    value: true,
    reason:
      "Outlaw Star is anime-first and keeps the status of its manga, which Sean ruled a sibling work (the T25 override above: the 3-volume manga is a sibling telling, started as a lead-in to the broadcast), and G41 names it as its witness. RM58 call W7, answered 2026-12-14: None stays for no source, Outlaw Star keeps its status.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-14',
    cite: ['docs/restructure/2026-12-12-rm58/page5/words.py (CARDS W7)', 'docs/restructure/2026-12-12-rm58/wave4b.md (Stage 2a)'],
  },
];
export const SIBLING_STATUS: Record<string, true> = toRecord(SIBLING_STATUS_ENTRIES);

/** W7: the series' ruling keeps a sibling manga's status, so a status on it is not a fault */
export const keepsSiblingStatus = (seriesId: string): boolean => SIBLING_STATUS[seriesId] === true;

export type DerivationInput = {
  /** AniList `source` on the anime media */
  source: string | null | undefined;
  /** the picked manga ADAPTATION node's countryOfOrigin (null when no node; undefined when the node predates the field — stale staging) */
  mangaCountry: string | null | undefined;
  /** a manga ADAPTATION edge exists (old AniList entries omit `source`) */
  hasMangaEdge: boolean;
};

export type Derivation = { value: string | null; reason: string; overridden: boolean };

/**
 * The one derivation (P2): resolve.ts, chain.ts#aggregate, the healer and the
 * audit all call this. Fails closed: an AniList source / country the registry
 * does not cover → null, and the caller flags it.
 */
export const deriveSourceKind = (seriesId: string, input: DerivationInput): Derivation => {
  const ruled = SOURCE_TYPE_OVERRIDES[seriesId];
  if (ruled) return { value: ruled, reason: 'SOURCE_TYPE_OVERRIDES', overridden: true };
  // old entries omit `source`; a manga ADAPTATION edge is evidence of a manga source (T20 fallback, kept)
  const src = input.source || (input.hasMangaEdge ? 'MANGA' : '');
  if (!src) return { value: null, reason: 'AniList source empty and no manga edge', overridden: false };
  const candidates: SourceKind[] = SOURCE_KINDS.filter((k) => (k.anilistSources as readonly string[]).includes(src));
  if (!candidates.length) return { value: null, reason: `AniList source ${src} is not registered`, overridden: false };
  const byCountry = candidates.filter((k) => k.countries);
  if (!byCountry.length) return { value: candidates[0].value, reason: `AniList source ${src}`, overridden: false };
  // country-refined kinds (manga / manhwa / manhua): the picked manga node decides
  if (input.mangaCountry === undefined) return { value: null, reason: `AniList source ${src}: manga node lacks countryOfOrigin (stale staging — re-stage AniList)`, overridden: false };
  if (input.mangaCountry === null) {
    // source declared MANGA but no manga node to refine by: AniList's own word stands
    const plain = byCountry.find((k) => k.countries!.includes('JP'));
    return plain ? { value: plain.value, reason: `AniList source ${src}, no manga node — JP assumed from the declared value` , overridden: false } : { value: null, reason: `AniList source ${src} without a node`, overridden: false };
  }
  const hit = byCountry.find((k) => k.countries!.includes(input.mangaCountry as string));
  return hit
    ? { value: hit.value, reason: `AniList source ${src} × manga country ${input.mangaCountry}`, overridden: false }
    : { value: null, reason: `AniList source ${src} × manga country ${input.mangaCountry} is not registered`, overridden: false };
};

// ---- T22: manga_status vocabulary. The attached publication's AniList
// status; 'none' when no source publication is attached ("no source
// publication to compare against" — replaces the 'anime_only' homonym, T4.0
// D-12). hasSource derives from the source kind alone, never from this.
export const MANGA_STATUS_MAP: Record<string, string> = {
  RELEASING: 'publishing',
  FINISHED: 'finished',
  HIATUS: 'hiatus',
  NOT_YET_RELEASED: 'publishing',
  CANCELLED: 'discontinued', // my yes of 2026-12-15: a publication AniList calls cancelled stopped without an ending (T32)
};
// RM79 (my word of 2026-12-14): 'discontinued' is a source that stopped without
// an ending (its author or publisher said it is over, or nothing has come out in
// ten years). AniList's CANCELLED maps to it (T22, my yes of 2026-12-15); a series
// whose outside record is wrong is held by a ruling, SOURCE_STATUS_OVERRIDES below
// (supabase/migrations/20261214120000_manga_status_discontinued.sql).
export const MANGA_STATUS_VALUES = ['publishing', 'finished', 'hiatus', 'discontinued', 'none'] as const;
export type MangaStatusValue = (typeof MANGA_STATUS_VALUES)[number];
export const isMangaStatus = (v: unknown): v is MangaStatusValue => typeof v === 'string' && (MANGA_STATUS_VALUES as readonly string[]).includes(v);
/** AniList's word for the attached publication, read through MANGA_STATUS_MAP. Not a writer's call: the writers store
 * mangaStatusFor, which holds a ruled status over this (RM79) */
export const mangaStatusOf = (node: { status?: string | null } | null | undefined): string =>
  node ? MANGA_STATUS_MAP[node.status ?? ''] ?? 'publishing' : 'none';

// ---- SOURCE_STATUS_OVERRIDES (RM79, my word of 2026-12-14): a series' source
// status held where its outside record is wrong (Outlaw Star's AniList manga
// reads RELEASING, and every refresh would write it back). Any series, any value
// of MANGA_STATUS_VALUES; the reason says what the record gets wrong. A ruled
// value is stored by the writers through mangaStatusFor and asserted over
// standing rows by heal-source-status.ts; a stored row that is not the map's is
// a ruling_violation (audit-ui-truth.ts).
export const SOURCE_STATUS_ENTRIES: RulingEntry<MangaStatusValue>[] = [
  {
    seriesId: 'outlaw-star',
    ruleId: 'T32',
    value: 'discontinued',
    reason:
      "The manga ran in Ultra Jump from 1996-09 to 1999-05, 21 chapters, three volumes (the last 1999-02), chapters 18 to 21 never collected and the planned ending never drawn; the Japanese sources call the stop 休載 (hiatus), never 完結 (concluded), and nothing has come out in 27 years. AniList 37438's RELEASING is an unfilled record (no end date, no chapter or volume count), which the refresh would write back. Sean 2026-12-14: 'i think discontinued works better'.",
    ruledBy: 'Sean',
    ruledOn: '2026-12-14',
    cite: ['docs/restructure/2026-12-12-rm58/outlaw-star-status-2026-12-14.json', 'docs/PLAN.md (RM79)'],
  },
];
export const SOURCE_STATUS_OVERRIDES: Record<string, string> = toRecord(SOURCE_STATUS_ENTRIES);

const outsideVocabulary = (seriesId: string, ruled: string) =>
  `SOURCE_STATUS_OVERRIDES['${seriesId}'] = '${ruled}' is outside the source status vocabulary (T22): refused, nothing written`;

/** The ruled source status of a series, keyed by the id its row is stored under, or undefined where the map holds
 * none: the one lookup the gate and the MangaUpdates cross-check (mu-frontier.ts) read (RM79) */
export const ruledSourceStatus = (seriesId: string | null | undefined, overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES): string | undefined =>
  seriesId != null && Object.prototype.hasOwnProperty.call(overrides, seriesId) ? overrides[seriesId] : undefined;

/**
 * The gate (P2): the one function through which manga_status is written —
 * resolve.ts#resolveSeries (the import, refix, rebuild and the AniList refresh)
 * and chain.ts#aggregate (stitch, extend, expansion, reconcile). A series the
 * map does not hold gets AniList's word, exactly as mangaStatusOf gives it; a
 * ruled series gets the ruling. Fails closed: a ruled value outside the
 * vocabulary throws, so the series' write is refused and the caller's error
 * list names it, never a default.
 */
export const mangaStatusFor = (
  seriesId: string | null | undefined,
  node: { status?: string | null } | null | undefined,
  overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES,
): string => {
  const ruled = ruledSourceStatus(seriesId, overrides);
  if (ruled === undefined) return mangaStatusOf(node);
  if (!isMangaStatus(ruled)) throw new Error(outsideVocabulary(seriesId!, ruled));
  return ruled;
};

// ---- G61 (2026-12-15): the source status of a STANDING row, read again from staging. A writer that refreshes a row
// without re-picking its manga (refreshStitchedVolatile, the stitched branch of resolveSeries, rekeySeries) finds the
// node the row already names: the one on the head's staged relation edges whose id is the row's manga_anilist_id, the
// edges aggregate and resolveSeries picked it from. One copy, read by the writers, the healer and the census (P2).

type StagedEdges<N> = { relations?: { edges?: { node: N }[] | null } | null };

/** the node a stored manga id names on the head's staged edges: null when the row attaches no manga, undefined when the
 * id is not on the edges or the head is not staged (cannot tell) */
export function stagedMangaNode<N extends { id: number }>(mangaAnilistId: number | null | undefined, head: StagedEdges<N> | null | undefined): N | null | undefined {
  if (mangaAnilistId == null) return null;
  return head?.relations?.edges?.find((e) => e.node.id === mangaAnilistId)?.node ?? undefined;
}

/**
 * What mangaStatusFor gives for a standing row, keyed by the id the row is stored under: a ruled status first (it holds
 * over staging on every path, RM79), else AniList's word for the node the row's manga_anilist_id names on the head's
 * staged edges, 'none' when no manga is attached. null = cannot tell (the stored id is not on the edges, or the head
 * is not staged): the caller leaves the stored value alone, never a default written over it (P6). Throws, as the gate
 * does, on a ruled value outside the vocabulary.
 */
export function stagedSourceStatus(
  seriesId: string,
  mangaAnilistId: number | null | undefined,
  head: StagedEdges<{ id: number; status?: string | null }> | null | undefined,
  overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES,
): string | null {
  if (ruledSourceStatus(seriesId, overrides) !== undefined) return mangaStatusFor(seriesId, null, overrides);
  const node = stagedMangaNode(mangaAnilistId, head);
  if (node === undefined) return null;
  return mangaStatusFor(seriesId, node, overrides);
}

/** the patch a refresh writer spreads into its update: the status from staging, or nothing where it cannot tell (G61) */
export const sourceStatusWrite = (
  seriesId: string,
  mangaAnilistId: number | null | undefined,
  head: StagedEdges<{ id: number; status?: string | null }> | null | undefined,
  overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES,
): { manga_status?: string } => {
  const told = stagedSourceStatus(seriesId, mangaAnilistId, head, overrides);
  return told === null ? {} : { manga_status: told };
};

export type StagedStatusRow = { id: string; anilist_id: number | null; manga_anilist_id: number | null; manga_status: string | null };
export type StagedStatusDrift = { id: string; stored: string | null; staged: string };
/** a row the lookup cannot tell: its stored manga id is not on its head's staged edges, or its head is not staged */
export type StagedStatusUntold = { id: string; why: 'off-edges'; mangaId: number } | { id: string; why: 'unstaged'; headId: number | null };
type HeadOf = (anilistId: number | null) => StagedEdges<{ id: number; status?: string | null }> | null | undefined;

/** the line a row the lookup cannot tell is named by, in the healer and the census (P5) */
export const untoldLine = (u: StagedStatusUntold): string =>
  u.why === 'off-edges' ? `${u.id}: manga ${u.mangaId} is not on its head's staged edges, left as stored` : `${u.id}: head ${u.headId ?? 'none'} not staged, left as stored`;

/** G61: standing rows against staging, what heal-source-status writes and source_status_drift lists. A series the map
 * holds is never judged here: its ruled case is sourceStatusDrift's, and ruling_violation lists it (one fault, one
 * list). `drift` is a stored value that is not what stagedSourceStatus gives; `untold` a row it cannot tell, never
 * written and named by its reason */
export function stagedSourceStatusDrift(
  rows: StagedStatusRow[],
  headOf: HeadOf,
  overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES,
): { drift: StagedStatusDrift[]; untold: StagedStatusUntold[] } {
  const out = { drift: [] as StagedStatusDrift[], untold: [] as StagedStatusUntold[] };
  for (const r of rows) {
    if (ruledSourceStatus(r.id, overrides) !== undefined) continue;
    const head = headOf(r.anilist_id);
    const staged = stagedSourceStatus(r.id, r.manga_anilist_id, head, overrides);
    if (staged === null) {
      out.untold.push(head ? { id: r.id, why: 'off-edges', mangaId: r.manga_anilist_id as number } : { id: r.id, why: 'unstaged', headId: r.anilist_id });
      continue;
    }
    if ((r.manga_status ?? null) !== staged) out.drift.push({ id: r.id, stored: r.manga_status ?? null, staged });
  }
  return out;
}

type StagedTotalsNode = { id: number; chapters?: number | null; volumes?: number | null };
export type StagedTotalsRow = { id: string; anilist_id: number | null; manga_anilist_id: number | null; total_chapters: number | null; total_volumes: number | null };

/** G61's neighbor, a listing only: a stored chapter or volume total that is empty where the manga node staged for the row
 * holds one, on a series with no chapter-space ruling (N35) and no source scope (series_scopes), the two that set
 * totals of their own. No writer change rides on it: which path writes the totals is a decision of its own */
export function stagedTotalsUnstored(
  rows: StagedTotalsRow[],
  headOf: (anilistId: number | null) => StagedEdges<StagedTotalsNode> | null | undefined,
  ruledSpaces: Record<string, unknown>,
  scoped: Set<string>,
): { id: string; field: 'total_chapters' | 'total_volumes'; staged: number }[] {
  const out: { id: string; field: 'total_chapters' | 'total_volumes'; staged: number }[] = [];
  for (const r of rows) {
    if (Object.prototype.hasOwnProperty.call(ruledSpaces, r.id) || scoped.has(r.id)) continue;
    const node = stagedMangaNode(r.manga_anilist_id, headOf(r.anilist_id));
    if (!node) continue;
    if (r.total_chapters == null && node.chapters != null) out.push({ id: r.id, field: 'total_chapters', staged: node.chapters });
    if (r.total_volumes == null && node.volumes != null) out.push({ id: r.id, field: 'total_volumes', staged: node.volumes });
  }
  return out;
}

export type SourceStatusRow = { id: string; manga_status: string | null };
export type SourceStatusDrift = { id: string; stored: string | null; ruled: string };

/** Standing rows against the map: what heal-source-status writes and ruling_violation lists. `drift` is a stored value
 * that is not the ruling; `refused` a ruling outside the vocabulary, never written; `missing` a ruled id no row holds */
export const sourceStatusDrift = (
  rows: SourceStatusRow[],
  overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES,
): { drift: SourceStatusDrift[]; refused: SourceStatusDrift[]; missing: string[] } => {
  const byId = new Map(rows.map((r) => [r.id, r]));
  const out = { drift: [] as SourceStatusDrift[], refused: [] as SourceStatusDrift[], missing: [] as string[] };
  for (const [id, ruled] of Object.entries(overrides)) {
    const row = byId.get(id);
    if (!row) { out.missing.push(id); continue; }
    const at = { id, stored: row.manga_status ?? null, ruled };
    if (!isMangaStatus(ruled)) out.refused.push(at);
    else if (at.stored !== ruled) out.drift.push(at);
  }
  return out;
};

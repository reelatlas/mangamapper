import { seriesHasInstrument, seriesHasSource, sourceKindOf } from '../../../scripts/ingest/lib/rulings/source-kinds';
import type {
  AnimeSeries,
  AnimeStatus,
  Episode,
  EpisodeSpan,
  EpisodeType,
  MangaStatus,
  MappingSummary,
  SourceType,
  StreamingService,
} from '@/types/anime';
import { lastChapterNumber } from '@/lib/mapping';

// Pure row→model assembly, split from supabaseSource so the ingest-side
// verifier (scripts/ingest/verify-series-display.ts) can run the EXACT app
// code path against service-role data — the display the user sees is the
// display the verifier checks, never a re-implementation that can drift
// (the Oshi stale-harness lesson, Sean 2026-08-23). No client imports here.

export type SeriesRow = {
  id: string;
  title: string;
  title_native: string | null;
  /** RM59: the title in Latin letters, and the anime's and its source's countries (ISO 3166-1 alpha-2) */
  title_romanized: string | null;
  origin_country: string | null;
  source_origin_country: string | null;
  /** AniList's synonyms; the app keeps only the short forms (RM60) */
  synonyms?: string[] | null;
  cover_url: string | null;
  status: string;
  source_type: string | null;
  /** I40: adaptation | parallel | null (no source) — the UI pass reads it; a parallel series draws the correspondence views */
  source_relation: string | null;
  manga_status: string | null;
  manga_anilist_id: number | null;
  aired_episodes: number;
  total_episodes: number | null;
  total_volumes: number | null;
  total_chapters: number | null;
  manga_start_volume: number | null;
  manga_start_chapter: number | null;
  popularity: number;
  genres: string[];
  synopsis_html: string | null;
  external_links: { site: string; type: string | null }[];
  search_text: string;
  latest_known_chapters: number | null;
  mapping_mode: 'chapter' | 'loose';
  /** I43 — the franchise umbrella (null = a franchise of one) */
  franchise_id?: string | null;
  /** P39 — 'staged' = hidden from list and search until its rows are classified */
  visibility?: 'public' | 'staged';
};

export const SERIES_COLS =
  'id, title, title_native, title_romanized, origin_country, source_origin_country, synonyms, cover_url, status, source_type, source_relation, manga_status, manga_anilist_id, aired_episodes, total_episodes, total_volumes, total_chapters, manga_start_volume, manga_start_chapter, popularity, genres, synopsis_html, external_links, search_text, latest_known_chapters, mapping_mode, franchise_id, visibility';

export type EpisodeRow = { number: number; title: string; type: string; air_date: string | null; format?: string | null };
export type AnchorRow = { episode: number; volume: number | null; chapter: number; start_chapter: number | null };
export type AnnotationRow = { episode: number; kind: string };

const STREAM_TOKENS: [RegExp, StreamingService][] = [
  [/crunchyroll/i, 'crunchyroll'],
  [/netflix/i, 'netflix'],
  [/amazon|prime video/i, 'amazon'],
  [/hulu|disney/i, 'disney-hulu'],
  [/bilibili/i, 'bilibili'],
  [/hidive/i, 'hidive'],
];

export const streamingOn = (links: SeriesRow['external_links']): StreamingService[] => {
  const out = new Set<StreamingService>();
  for (const link of links ?? []) {
    if (link.type !== 'STREAMING') continue;
    for (const [re, token] of STREAM_TOKENS) if (re.test(link.site)) out.add(token);
  }
  return [...out];
};

export type Boundary = { volume: number; chapter_start: number; chapter_end: number | null };

// Volume from chapter: real published boundaries first (Wikipedia-derived,
// volume_boundaries table), ratio estimate as fallback when totals are known,
// null otherwise (the UI omits vol: for those rows).
export const volumeFor = (row: SeriesRow, chapter: number, boundaries: Boundary[]): number | null => {
  for (const b of boundaries) {
    if (chapter >= b.chapter_start && (b.chapter_end === null || chapter <= b.chapter_end)) return b.volume;
  }
  if (!row.total_volumes || !row.total_chapters) return null;
  return Math.min(row.total_volumes, Math.max(1, Math.ceil((chapter * row.total_volumes) / row.total_chapters)));
};

export const toEpisodes = (row: SeriesRow, eps: EpisodeRow[], anchors: AnchorRow[], boundaries: Boundary[],
  annotations: AnnotationRow[] = [],
): Episode[] => {
  const anchorByEp = new Map(anchors.map((a) => [a.episode, a]));
  const off = new Set(annotations.filter((a) => a.kind === 'adopted' || a.kind === 'side_source').map((a) => a.episode));
  const out: Episode[] = eps.map((e) => {
    const anchor = anchorByEp.get(e.number);
    const type = e.type as EpisodeType;
    // T26: an adopted / side_source row is canon with no source counterpart —
    // never a mapping, never an interpolated position (A1 stands for filler)
    const offSource = off.has(e.number);
    const mappable = (type === 'canon' || type === 'mixed') && !offSource;
    return {
      number: e.number,
      // DB uses '' for pending titles (NOT NULL column); the UI's
      // title_pending render keys off null
      title: e.title?.trim() ? e.title : null,
      type,
      // chapters carries the REAL adapted span when the start is known
      // ("119-127"); a bare end value means only the end-position is known
      // and display derives the start (Sean's first-chapter ruling)
      mangaMapping:
        mappable && anchor
          ? {
              volume: anchor.volume ?? volumeFor(row, anchor.chapter, boundaries),
              chapters:
                anchor.start_chapter != null && anchor.start_chapter !== anchor.chapter
                  ? `${anchor.start_chapter}-${anchor.chapter}`
                  : String(anchor.chapter),
              start: anchor.start_chapter,
            }
          : null,
      airDate: e.air_date ?? '',
      ...(offSource ? { offSource: true } : {}),
      ...(e.format ? { format: e.format as Episode['format'] } : {}),
    };
  });
  // ANCHORED ROW-LESS EPISODES (cells-at-work 12/13, 2026-08-24): an exact
  // record proves the episode exists — AFL/wiki row sparseness must not hide
  // it from the mapping layer (anchor points read episodes[].mangaMapping),
  // or a fully-researched row inside a reorder crossing regresses to a
  // "no exact record" hole. Synthesize a canon title-pending row so every
  // consumer sees the record; real rows always win (only missing numbers).
  const have = new Set(eps.map((e) => e.number));
  for (const a of anchors) {
    if (have.has(a.episode) || !Number.isInteger(a.episode)) continue;
    if (a.episode < 1 || a.episode > (row.aired_episodes ?? 0)) continue;
    out.push({
      number: a.episode,
      title: null,
      type: 'canon',
      mangaMapping: {
        volume: a.volume ?? volumeFor(row, a.chapter, boundaries),
        chapters: a.start_chapter != null && a.start_chapter !== a.chapter ? `${a.start_chapter}-${a.chapter}` : String(a.chapter),
        start: a.start_chapter,
      },
      airDate: '',
    });
  }
  out.sort((x, y) => x.number - y.number);
  return out;
};

export type WatchOrderRow = {
  position: number;
  title: string;
  air_date: string | null;
  kind: string | null;
  display_label: string | null;
  chapter: number | null;
  volume: number | null;
  chapters_adapted: string | null;
};

export const toAnimeSeries = (
  row: SeriesRow,
  rank: number,
  episodes: Episode[],
  publishedVolumes = 0,
  boundaries: Boundary[] = [],
  watchOrder: WatchOrderRow[] = [],
): AnimeSeries => ({
  // only RULED (labeled) entries surface; the rest stay data-side
  watchOrderEntries: watchOrder
    .filter((w) => w.display_label != null)
    .map((w) => ({
      position: Number(w.position),
      label: w.display_label as string,
      title: w.title,
      airDate: w.air_date,
      kind: w.kind,
      chapter: w.chapter == null ? null : Number(w.chapter),
      volume: w.volume,
      chaptersAdapted: w.chapters_adapted,
    })),
  // real print boundaries ride along so EVERY chapter→volume readout
  // (including interpolated episode rows) uses them — the ratio estimate
  // must never contradict a curated neighbor (Sean 2026-08-23)
  volumeBoundaries: boundaries.map((b) => ({
    volume: b.volume,
    chapterStart: b.chapter_start,
    chapterEnd: b.chapter_end,
  })),
  id: row.id,
  title: row.title,
  nativeTitle: row.title_native,
  romanizedTitle: row.title_romanized ?? null,
  originCountry: row.origin_country ?? null,
  sourceOriginCountry: row.source_origin_country ?? null,
  // RM60, a stand-in: the short forms picked from every synonym here (21 KB gzip more per visit for 72 names) until
  // the series row stores them alone (a short_names field, put to me 2026-12-10); retires with that field
  shortNames: (row.synonyms ?? []).filter((n) => /^[A-Za-z0-9]{2,6}$/.test(n)),
  coverImage: row.cover_url ?? '',
  currentEpisode: row.aired_episodes,
  totalEpisodes: row.total_episodes,
  status: row.status as AnimeStatus,
  mangaStatus: (row.manga_status ?? 'none') as MangaStatus,
  hasManga: row.manga_status !== null && row.manga_status !== 'none',
  // ongoing manga: AniList totals are null — published volume count (from
  // real boundaries) stands in as the latest-known denominator. ONLY when the
  // boundary table is complete from the manga's start: a lone research row
  // (Ippo's v61 552-561) must not masquerade as "1 volume total" and clamp
  // every volume readout to v1 (2026-08-24).
  totalVolumes:
    row.total_volumes ??
    (publishedVolumes && boundaries.some((b) => b.chapter_start <= (row.manga_start_chapter ?? 1)) ? publishedVolumes : null),
  // ongoing manga: AniList nulls chapter totals until completion — the
  // MangaUpdates-sourced latest published chapter stands in (semantically
  // LATEST KNOWN, not total; cross-check tier via the MangaDex id bridge)
  // DISPLAY total: null while the manga publishes (the card renders the em
  // dash — "no final chapter yet", Sean 2026-08-24). For finished manga,
  // AniList's value is a COUNT (mid-run specials included — AoT says 141);
  // the last chapter NUMBER is MU's latest (139) — show that, but only when
  // the two agree within a same-edition band (a divergent MU edition like
  // Space Cobra's 28-vs-156 must not hijack the display; those flag in the
  // audit). The EFFECTIVE total for tail math lives in buildMapping.
  mappingMode: row.mapping_mode,
  franchiseId: row.franchise_id ?? null,
  visibility: row.visibility ?? 'public',
  totalChapters:
    row.total_chapters != null &&
    row.latest_known_chapters != null &&
    row.latest_known_chapters < row.total_chapters &&
    row.latest_known_chapters >= row.total_chapters * 0.8
      ? row.latest_known_chapters
      : row.total_chapters,
  mangaStartVolume: row.manga_start_volume,
  mangaStartChapter: row.manga_start_chapter,
  episodes,
  searchText: row.search_text || undefined,
  ranking: { mal: rank, anilist: rank },
  streamingOn: streamingOn(row.external_links),
  genres: row.genres ?? [],
  synopsis: (row.synopsis_html ?? '').replace(/<[^>]+>/g, ''),
});

// Contiguous same-type runs; classification gaps and the not-yet-classified
// tail default to the series' OWN base type (canon for manga series,
// (T27: canon for every series — a studio original is its own source) — hardcoding canon once fabricated "canon" episodes on
// Super Dragon Ball Heroes' unclassified tail).
export const buildSpans = (eps: EpisodeRow[], aired: number, fallback: EpisodeType): EpisodeSpan[] => {
  if (!eps.length) return aired > 0 ? [{ start: 1, end: aired, type: fallback }] : [];
  const spans: EpisodeSpan[] = [];
  for (const e of eps) {
    if (e.number < 1) continue; // episode 0 stays visible in lists, not in strip math
    const type = e.type as EpisodeType;
    const prev = spans[spans.length - 1];
    if (prev && prev.type === type && e.number === prev.end + 1) prev.end = e.number;
    else if (prev && e.number <= prev.end) continue;
    else if (prev && prev.type === fallback && type === fallback) prev.end = e.number; // gap folds into base type
    else spans.push({ start: e.number, end: e.number, type });
  }
  const last = spans[spans.length - 1];
  if (last && aired > last.end) {
    if (last.type === fallback) last.end = aired;
    else spans.push({ start: last.end + 1, end: aired, type: fallback });
  }
  return spans;
};


export const buildMapping = (
  row: SeriesRow,
  eps: EpisodeRow[],
  anchors: AnchorRow[],
  boundaries: Boundary[],
  continuationStartCh: number | null = null,
): MappingSummary => {
  const sourceType = row.source_type as SourceType | null;
  // T25: identity (hasSource) pads unclassified rows canon — the series
  // adapts SOMETHING; the instrument (hasInstrument) gates every manga
  // position / tail computation below. A VN or game series has the first
  // without the second and renders an honest dash on the manga side.
  const hasSource = seriesHasSource(sourceType);
  const hasInstrument = seriesHasInstrument(sourceType);
  const aired = Math.max(row.aired_episodes, eps.reduce((m, e) => Math.max(m, e.number), 0));

  // T27: every series' base standing is canon relative to ITS source — a
  // studio original is its own source; nothing pads 'anime-only-canon' any more
  const spans = buildSpans(eps, aired, 'canon');
  const counts = { canon: 0, mixed: 0, filler: 0 };
  for (const s of spans) counts[s.type] += s.end - s.start + 1;
  const total = counts.canon + counts.mixed + counts.filler;

  const latestAnchor = anchors.length ? anchors[anchors.length - 1] : null;
  // COVERAGE ≠ run-end (Sean's ruling 2026-08-24, the Ippo finale lesson): an
  // anime may END on a relocated earlier block (Ippo 124-127 = the Post-War
  // arc, chs 400-414, aired last). The run-end anchor is the frontier
  // EPISODE; coverage — and therefore continue-reading = coverage+1 — is the
  // FURTHEST mainline chapter adapted anywhere in the run (Ippo: ch 557 via
  // ep 123 → continue 558). Keying coverage off the last-episode anchor
  // flattened eps 105-123 to the finale's low value through the clamp.
  const coverageAnchor = anchors.reduce<AnchorRow | null>((m, a) => (m === null || a.chapter > m.chapter ? a : m), null);
  // canon-tier series (Sean 2026-08-23) carry NO episode rows — their spans
  // default to canon (buildSpans fallback), so the last canon episode IS the
  // last aired one; without this the finished-series latestKnown fallback
  // never fires and a fully-mappable series renders mapping_pending
  const lastCanonEpisode = eps.length
    ? eps.reduce((m, e) => (e.type !== 'filler' ? Math.max(m, e.number) : m), 0)
    : hasInstrument
      ? aired
      : 0;

  const loose = row.mapping_mode === 'loose';
  let latestKnown =
    hasInstrument && !loose && latestAnchor && coverageAnchor
      ? {
          episode: latestAnchor.episode,
          volume: coverageAnchor.volume ?? volumeFor(row, coverageAnchor.chapter, boundaries),
          chapters: String(coverageAnchor.chapter),
        }
      : null;
  // No anchors (most of the catalog): a FINISHED entry's coverage IS its
  // scope end — that's what the source-scope semantics mean — so the
  // position instrument works from totals instead of rendering
  // mapping_pending across ~260 series (mock-era assumption: anchors always
  // existed). Airing series without anchors stay pending (frontier unknown).
  if (!latestKnown && hasInstrument && !loose && row.total_chapters && row.status === 'finished' && lastCanonEpisode > 0) {
    latestKnown = {
      episode: lastCanonEpisode,
      volume: row.total_volumes ?? volumeFor(row, row.total_chapters, boundaries),
      chapters: String(row.total_chapters),
    };
  }
  const continueFrom =
    hasInstrument && latestKnown
      ? {
          episode: latestKnown.episode,
          volume: volumeFor(row, Number(latestKnown.chapters) + 1, boundaries) ?? latestKnown.volume,
          chapters: String(Number(latestKnown.chapters) + 1),
        }
      : null;

  const coveredChapter = latestKnown ? lastChapterNumber(latestKnown.chapters) : null;
  const scopeStartCh = row.manga_start_chapter ?? 1;
  const adaptedSpan = coveredChapter !== null ? coveredChapter - scopeStartCh + 1 : null;
  const canonEpisodes = counts.canon + counts.mixed;
  // Sean's rulings 2026-08-24: while a manga publishes, AniList totals are
  // null — latest_known (MU) bounds the series from below and is the
  // EFFECTIVE total for tail math. For finished manga BOTH exist in
  // different spaces: AniList totals is a COUNT (mid-run specials included —
  // AoT says 141), MU latest is the last chapter NUMBER (139, matching the
  // anchor space) — take the min so the tail never claims chapters that
  // exist only as count-space padding. Displayed totals stay AniList's
  // (= null while ongoing); synthesis still requires real totals.
  const effectiveTotalChapters =
    row.total_chapters != null || row.latest_known_chapters != null
      ? Math.min(row.total_chapters ?? Infinity, row.latest_known_chapters ?? Infinity)
      : null;
  // The manga_only tail is only knowable when anchors reach the end of the
  // run. Sparse coverage (AFG's Naruto table stops early) would fabricate a
  // giant tail out of chapters the anime DID adapt — an unknown frontier
  // shows no tail (first-class empty state beats a false claim).
  const anchorsReachEnd =
    latestAnchor !== null && lastCanonEpisode > 0 && latestAnchor.episode >= lastCanonEpisode - 12;
  let mangaAheadChapters: number | null = null;
  let mangaAheadUnits = 0;
  // continuation handoff: a same-manga sibling whose scope adjoins our scope
  // end continues the story — the residue between our frontier and scope end
  // is franchise flow (Shippuden adapted Naruto's ch 239-244), not a
  // "manga only" tail. Inter-segment reading gaps (Berserk 1997 ch 88-94
  // before 2016) surface in the universe view, not here.
  const residueHandedOff = continuationStartCh !== null;
  if (
    hasInstrument &&
    anchorsReachEnd &&
    !residueHandedOff &&
    effectiveTotalChapters &&
    coveredChapter &&
    adaptedSpan &&
    adaptedSpan > 0 &&
    canonEpisodes > 0 &&
    effectiveTotalChapters > coveredChapter
  ) {
    mangaAheadChapters = effectiveTotalChapters - coveredChapter;
    mangaAheadUnits = Math.round(mangaAheadChapters * (canonEpisodes / adaptedSpan));
  }

  return {
    airedEpisodes: aired,
    sourceType,
    hasSource,
    hasInstrument,
    spans,
    canonCount: counts.canon,
    mixedCount: counts.mixed,
    fillerCount: counts.filler,
    fillerPercent: total > 0 ? Math.round((counts.filler / total) * 100) : 0,
    tailBadge: hasInstrument ? sourceKindOf(sourceType)?.tailBadge ?? null : null,
    sourceLabel: sourceKindOf(sourceType)?.seriesLabel ?? sourceKindOf(sourceType)?.noun ?? 'source',
    continueFrom,
    latestKnown,
    mangaAheadChapters,
    mangaAheadUnits,
  };

};

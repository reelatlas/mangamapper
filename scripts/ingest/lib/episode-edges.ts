// An episode's edges: its START and its END, worked out from its chapter rows (A10 and A47 as ruled again
// 2026-12-20, my call 5 of RM81 wave 2; RM101's first case). START is the first chapter the episode shows for the
// first time in story order, at any size; END is the chapter its storyline leaves off in, at any size. A piece
// re-shown from an earlier episode, a scene moved here from elsewhere in the source (a far-earlier opener, A12; a
// later scene pulled forward, call 3) and a glimpse (a brief first showing that does not carry the story, T28) never
// set either, nor does a piece marked out of order (`placement`, RULES.md line 23, RM78 step 4: a whole chapter told
// out of order is in the chapters list and no edge rests on it; isEdgeRow). No page count decides anything: the five pages of 2026-08-23 retired the day the rows could say what
// a piece is. Pure; unit-tested (episode-edges.test.ts); the one derivation the writers and the census read (P2).
//
// The moves are one chapter at a time, the shape A10 and A47 always had: the chapter before START, the chapter after
// END. A row two chapters or more beyond an edge is a disagreement between the rows and the stored edge (a moved
// scene not marked, an omake read as a chapter, a wrong edge), and is reported, never moved.

import type { EpisodeChapterExtent } from './episode-chapters';
import { leadingSegment, volumeUnit } from './list-segments';

export type EdgeRow = {
  /** the unit the edge is measured in: the chapter, or on a series in volume space (T24) the volume; null when the row names none */
  unit: number | null;
  extent: EpisodeChapterExtent;
  reshown: boolean;
  story_weight?: string | null;
  /** in order or out of order, apart from the extent (RULES.md line 23); absent or empty where nobody has read it
   * yet. A row marked `out_of_order` is no row an edge rests on (isEdgeRow) */
  placement?: string | null;
};

/** a stored row of episode_chapters as the edges read it */
export type EdgeSourceRow = { series_id: string; episode: number | null; chapter: number | string | null; volume: number | null; extent: EpisodeChapterExtent; reshown: boolean; story_weight?: string | null; pages_from?: number | null; pages_to?: number | null; work?: string | null; placement?: string | null };

/** a position's key in the maps of rows: the anchor writer's own (lib/anchor-research-write.ts) */
export const edgeKey = (seriesId: string, episode: number): string => `${seriesId}#${episode}`;

/** T24: a position whose sentence names a volume first is counted in volumes (a light novel's positions carry volume
 * numbers). The one test the edges (edgeRowsOf) and the walk (lib/coverage.ts#buildCoverage) read a position's rows by */
export const sentenceInVolumes = (sentence: string | null | undefined): boolean => volumeUnit(leadingSegment(sentence ?? '')) != null;

/** each position's rows as edge rows, keyed by edgeKey, in the order given (read them by seq). A position whose
 * sentence names a volume first (T24: a light novel's positions carry volume numbers) is counted in volumes */
export const edgeRowsOf = (rows: readonly EdgeSourceRow[], sentences: ReadonlyMap<string, string | null>): Map<string, EdgeRow[]> => {
  const out = new Map<string, EdgeRow[]>();
  for (const r of rows) {
    if (r.episode == null) continue;
    const k = edgeKey(r.series_id, r.episode);
    const inVolumes = sentenceInVolumes(sentences.get(k));
    const unit = inVolumes ? r.volume : r.chapter == null ? null : Number(r.chapter);
    // the mark is carried only where it is stored: a row nobody has read stays as it was
    (out.get(k) ?? out.set(k, []).get(k)!).push({ unit, extent: r.extent, reshown: r.reshown, story_weight: r.story_weight ?? null, ...(r.placement ? { placement: r.placement } : {}) });
  }
  return out;
};

/** a row that can set an edge: a first showing of story, from the source's main line as this episode places it */
export const isStoryRow = (r: EdgeRow): boolean =>
  r.unit != null && !r.reshown && r.extent !== 'moved_scene' && r.story_weight !== 'glimpse';

/** a row an EDGE may rest on (RULES.md lines 6 and 23; RM78 step 4, the blind check of 2026-12-20): a story row that
 * is not marked out of order. START and END are derived from these alone (deriveStart, deriveEnd), so a whole chapter
 * told out of order moves neither and is never reported as beyond one, as a moved scene never was. `in_order` and a row
 * nobody has read (no mark) are both rows an edge rests on: no stored row carries the mark yet, so nothing moves today */
export const isEdgeRow = (r: EdgeRow): boolean => isStoryRow(r) && r.placement !== 'out_of_order';

/** a row of the episode's MAIN RUN (RM78 step 4, RULES.md lines 6 and 11, 2026-12-20): a story row between the stored
 * START and END that is not marked out of order. A whole, shortened or partial row outside them, or marked out of
 * order, is a piece from elsewhere in the source: in the chapters list all the same. A position that stores its END
 * alone has no lower bound. (The walk's skips are counted over the whole list, not this run: the blind check of
 * 2026-12-20, lib/coverage.ts#rowFacts.) */
export const isMainRunRow = (r: EdgeRow, start: number | null, end: number): boolean =>
  isEdgeRow(r) && Number(r.unit) <= end && (start == null || Number(r.unit) >= start);

export type StartVerdict = {
  start: number;
  reason: 'no-rows' | 'first-showing-before' | 'start-not-shown' | 'holds';
  /** a story row two units or more before START: reported, never moved */
  beyond: number | null;
};

export type EndVerdict = {
  end: number;
  reason: 'no-rows' | 'first-showing-after' | 'end-not-shown' | 'holds';
  /** a story row two units or more past END: reported, never moved */
  beyond: number | null;
};

const unitsOf = (rows: readonly EdgeRow[]): number[] => rows.filter(isEdgeRow).map((r) => Number(r.unit));

/** START from the rows: one unit earlier when the episode first shows story of the unit before it; one later when the
 * stored START's own unit is only re-shown, moved or a glimpse here and the next one is story */
export const deriveStart = (rows: readonly EdgeRow[], start: number): StartVerdict => {
  const units = unitsOf(rows);
  if (!rows.length) return { start, reason: 'no-rows', beyond: null };
  const below = units.filter((u) => u < start - 1);
  const beyond = below.length ? Math.min(...below) : null;
  if (units.includes(start - 1)) return { start: start - 1, reason: 'first-showing-before', beyond };
  if (!units.includes(start) && units.includes(start + 1)) return { start: start + 1, reason: 'start-not-shown', beyond };
  return { start, reason: 'holds', beyond };
};

/** END from the rows: one unit later when the episode first shows story of the unit after it; one earlier when the
 * stored END's own unit is only re-shown, moved or a glimpse here and the one before is story */
export const deriveEnd = (rows: readonly EdgeRow[], end: number): EndVerdict => {
  const units = unitsOf(rows);
  if (!rows.length) return { end, reason: 'no-rows', beyond: null };
  const above = units.filter((u) => u > end + 1);
  const beyond = above.length ? Math.max(...above) : null;
  if (units.includes(end + 1)) return { end: end + 1, reason: 'first-showing-after', beyond };
  if (!units.includes(end) && units.includes(end - 1)) return { end: end - 1, reason: 'end-not-shown', beyond };
  return { end, reason: 'holds', beyond };
};

/** RM101 (2026-12-20): a row stored re-shown says its piece was adapted before; `reshown` belongs on the pages shown
 * before, never on the chapter. Two shapes are listed, both read off stored facts alone:
 * (1) a WHOLE or shortened re-shown row whose every earlier first-time showing of that unit is a part, a moved scene or
 *     a glimpse, all in ONE earlier episode: the pages that episode left out are first shown here. The case: My Hero
 *     Academia 114, ch 258 (ep 113 shows p.14, 16-17 as epilogue teasers; ep 114 adapts the chapter in full): the edges
 *     of 2026-12-20 moved its START 258 -> 259 on that row;
 * (2) a re-shown part or moved scene with pages, where every earlier first-time showing carries pages and none holds
 *     any of its pages (World Trigger 74's shape).
 * The unit is the work, the volume and the chapter (a volume alone where the row names no chapter: T24), so another
 * work's chapter 5, or another volume's chapter 1, is never an earlier showing.
 * WHAT IT DOES NOT DECIDE, and so never lists (the blind read of 2026-12-20, its faults each a case in the test):
 * - parts in two or more earlier episodes: together they may hold the whole chapter (72 p.1-10, 73 p.11-19, then a
 *   recap of it), and no row says where a chapter's pages end;
 * - a re-shown glimpse (it claims no chapter), and a re-shown row with no first-time row before it at all;
 * - a unit a row at a watch position (a film, an OVA: episode null) first shows whole: where it sits among the
 *   episodes is not on this scale, so the re-showing is taken as true; and a re-shown row AT a watch position is not read.
 * It does not prove a row it passes is truly re-shown (an earlier whole row may itself be wrong) */
export type ReshownOverAPart = { series_id: string; episode: number; chapter: number | null; volume: number | null; work: string | null; extent: string; pages: string | null; earlier: { episode: number; extent: string; pages: string | null }[] };
const pageSpan = (r: EdgeSourceRow): [number, number] | null => (r.pages_from == null && r.pages_to == null ? null : [r.pages_from ?? 1, r.pages_to ?? Infinity]);
const pagesOfRow = (r: EdgeSourceRow): string | null => { const p = pageSpan(r); return p ? `p.${p[0]}-${p[1] === Infinity ? '' : p[1]}` : null; };
const unitKey = (r: EdgeSourceRow): string | null => (r.chapter == null && r.volume == null ? null : `${r.series_id}#${r.work ?? ''}#${r.volume ?? ''}#${r.chapter == null ? '' : Number(r.chapter)}`);
const isPart = (r: EdgeSourceRow) => r.extent === 'partially_adapted' || r.extent === 'moved_scene' || r.story_weight === 'glimpse';
export function reshownOverAPart(rows: readonly EdgeSourceRow[]): ReshownOverAPart[] {
  const first = new Map<string, EdgeSourceRow[]>(); // unit -> its first-time rows at an episode
  const atAWatchPosition = new Set<string>(); // units a row with no episode first shows whole
  for (const r of rows) {
    const k = unitKey(r);
    if (k == null || r.reshown) continue;
    if (r.episode == null) { if (!isPart(r)) atAWatchPosition.add(k); continue; }
    (first.get(k) ?? first.set(k, []).get(k)!).push(r);
  }
  const out: ReshownOverAPart[] = [];
  for (const r of rows) {
    const k = unitKey(r);
    if (!r.reshown || r.episode == null || k == null || r.story_weight === 'glimpse' || atAWatchPosition.has(k)) continue;
    const earlier = (first.get(k) ?? []).filter((x) => x.episode! < r.episode!);
    if (!earlier.length || !earlier.every(isPart)) continue;
    const whole = r.extent === 'whole' || r.extent === 'shortened';
    const partEpisodes = new Set(earlier.filter((x) => x.extent === 'partially_adapted' && x.story_weight !== 'glimpse').map((x) => x.episode));
    const span = pageSpan(r);
    const overAPart = whole && partEpisodes.size <= 1;
    const otherPages = !whole && span != null && earlier.every((x) => pageSpan(x) != null) && !earlier.some((x) => { const e = pageSpan(x)!; return span[0] <= e[1] && e[0] <= span[1]; });
    if (overAPart || otherPages) out.push({ series_id: r.series_id, episode: r.episode, chapter: r.chapter == null ? null : Number(r.chapter), volume: r.volume ?? null, work: r.work ?? null, extent: r.extent, pages: whole ? null : pagesOfRow(r), earlier: earlier.map((x) => ({ episode: x.episode!, extent: x.story_weight === 'glimpse' ? 'glimpse' : x.extent, pages: pagesOfRow(x) })).sort((a, b) => a.episode - b.episode) });
  }
  return out.sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || (a.chapter ?? a.volume ?? 0) - (b.chapter ?? b.volume ?? 0));
}
/** a fault's key: the row it names (the writer compares what a write leaves with what stood before) */
export const reshownOverAPartKey = (f: ReshownOverAPart): string => `${f.series_id}#${f.episode}#${f.work ?? ''}#${f.volume ?? ''}#${f.chapter ?? ''}#${f.pages ?? ''}`;
export const reshownOverAPartLine = (f: ReshownOverAPart): string => {
  const earlier = [...new Set(f.earlier.map((e) => `ep ${e.episode} ${e.extent}${e.pages ? ` ${e.pages}` : ''}`))].join(', ');
  const unit = `${f.work ? `${f.work} ` : ''}${f.chapter != null ? `ch ${f.chapter}` : `vol ${f.volume}`}`;
  return f.pages
    ? `${f.series_id}: ep ${f.episode} ${unit} ${f.pages} is stored re-shown, and no earlier showing holds those pages (${earlier}): they are first shown here (A10, A47)`
    : `${f.series_id}: ep ${f.episode} ${unit} is stored re-shown ${f.extent}, and every earlier showing is a part (${earlier}): the pages it leaves out are first shown here (A10, A47; re-shown belongs on the pages shown before)`;
};

// A position whose list has no rows yet (303 of 4,611 researched lists, 2026-12-20) keeps its stored edges: no words
// are read in the rows' place (3 of the 282 STARTs A10 held sit there, listed in the record of 2026-12-20). Its rows
// come with RM78 step 4 or its research.

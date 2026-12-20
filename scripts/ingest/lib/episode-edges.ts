// An episode's edges: its START and its END, worked out from its chapter rows (A10 and A47 as ruled again
// 2026-12-20, my call 5 of RM81 wave 2; RM101's first case). START is the first chapter the episode shows for the
// first time in story order, at any size; END is the chapter its storyline leaves off in, at any size. A piece
// re-shown from an earlier episode, a scene moved here from elsewhere in the source (a far-earlier opener, A12; a
// later scene pulled forward, call 3) and a glimpse (a panel or a reaction shot that carries no story, T28) never
// set either. No page count decides anything: the five pages of 2026-08-23 retired the day the rows could say what
// a piece is. Pure; unit-tested (episode-edges.test.ts); the one derivation the writers and the census read (P2).
//
// The moves are one chapter at a time, the shape A10 and A47 always had: the chapter before START, the chapter after
// END. A row two chapters or more beyond an edge is a disagreement between the rows and the stored edge (a moved
// scene not marked, an omake read as a chapter, a wrong edge), and is reported, never moved.

import type { EpisodeChapterExtent } from './episode-chapters';
import { leadingSegment, volumeUnit } from './sliver';

export type EdgeRow = {
  /** the unit the edge is measured in: the chapter, or on a series in volume space (T24) the volume; null when the row names none */
  unit: number | null;
  extent: EpisodeChapterExtent;
  reshown: boolean;
  story_weight?: string | null;
};

/** a stored row of episode_chapters as the edges read it */
export type EdgeSourceRow = { series_id: string; episode: number | null; chapter: number | string | null; volume: number | null; extent: EpisodeChapterExtent; reshown: boolean; story_weight?: string | null };

/** a position's key in the maps of rows: the anchor writer's own (lib/anchor-research-write.ts) */
export const edgeKey = (seriesId: string, episode: number): string => `${seriesId}#${episode}`;

/** each position's rows as edge rows, keyed by edgeKey, in the order given (read them by seq). A position whose
 * sentence names a volume first (T24: a light novel's positions carry volume numbers) is counted in volumes */
export const edgeRowsOf = (rows: readonly EdgeSourceRow[], sentences: ReadonlyMap<string, string | null>): Map<string, EdgeRow[]> => {
  const out = new Map<string, EdgeRow[]>();
  for (const r of rows) {
    if (r.episode == null) continue;
    const k = edgeKey(r.series_id, r.episode);
    const inVolumes = volumeUnit(leadingSegment(sentences.get(k) ?? '')) != null;
    const unit = inVolumes ? r.volume : r.chapter == null ? null : Number(r.chapter);
    (out.get(k) ?? out.set(k, []).get(k)!).push({ unit, extent: r.extent, reshown: r.reshown, story_weight: r.story_weight ?? null });
  }
  return out;
};

/** a row that can set an edge: a first showing of story, from the source's main line as this episode places it */
export const isStoryRow = (r: EdgeRow): boolean =>
  r.unit != null && !r.reshown && r.extent !== 'moved_scene' && r.story_weight !== 'glimpse';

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

const unitsOf = (rows: readonly EdgeRow[]): number[] => rows.filter(isStoryRow).map((r) => Number(r.unit));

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

// A position whose list has no rows yet (303 of 4,611 researched lists, 2026-12-20) keeps its stored edges: no words
// are read in the rows' place (3 of the 282 STARTs A10 held sit there, listed in the record of 2026-12-20). Its rows
// come with RM78 step 4 or its research.

/** the words that mark a row a glimpse when a list is read: a piece that carries no story. Size words ("sliver", "a few
 * pages", "fragment") are not among them: in the research of 2026-08 to 2026-12 they named a size, and a small first
 * showing of story counts (my call 5 of 2026-12-20) */
export const GLIMPSE_WORDS = /\bglimpsed?\b|\bcameo\b|single panel|one panel|reaction shot/i;

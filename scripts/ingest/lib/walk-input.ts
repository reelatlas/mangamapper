// C2 — the walk's one reader (RM78 step 4 piece 1, 2026-12-20). Everything the coverage walk (lib/coverage.ts:
// buildCoverage, rowFacts, walkContinue) is built from, read in one place for a set of series or for all: the series
// rows, their chapter_anchors positions, the episodes' types, the episode_annotations, and the rows of episode_chapters
// (one row a chapter an episode touches). Before this, four places built the walk, each with its own reads: the plan
// (lib/continues.ts#readContinueRulingInput), the coverage healer (heal-coverage-continues.ts), the census
// (audit-ui-truth.ts) and the conversion EVENT (convert-curated-continues.ts). They now read here and walk through
// lib/continues.ts#walkSeries, each in its own scope (the scope is walkSeries', never the reader's: the reader reads
// every series it is asked for, whatever its mapping_mode or instrument).
// The rows of episode_chapters are read and grouped (by series, then episode, in their list's order) and carried into
// walkSeries. Since RM78 step 4 piece 3 (2026-12-20) the walk reads them: an episode that has rows is read from its
// rows, one that has none from its sentence (lib/coverage.ts#buildCoverage).
// Every read goes through the caller's `read` (lib/db.ts#selectAll in a script: the paged read of P32, ordered by
// the table's key, lib/paged-read.ts#TABLE_KEYS, RM102), never a hand-rolled range loop; a test hands a fake.
import { EPISODE_CHAPTER_COLUMNS, type StoredEpisodeChapterRow } from './episode-chapters';
import type { CoverageAnchor, CoverageAnnotation } from './coverage';
import type { Reader } from './anchor-research-write';

/** the series columns the four places read, as a union: the scope (mapping_mode, source_type: its instrument and unit),
 * the finale (status), and the display total a curated continue is bounded by (total_chapters, latest_known_chapters) */
export const WALK_SERIES_COLUMNS = ['id', 'status', 'mapping_mode', 'source_type', 'total_chapters', 'latest_known_chapters'] as const;
/** the chapter_anchors columns the walk and a continue ruling read: the sentence, START and END, the continue as stored,
 * and the row's source */
export const WALK_ANCHOR_COLUMNS = ['series_id', 'episode', 'chapter', 'start_chapter', 'chapters_adapted', 'continue_chapter', 'continue_kind', 'continue_note', 'continue_source', 'source'] as const;
/** an episode's type: the walk walks canon and mixed rows only (buildCoverage) */
export const WALK_EPISODE_COLUMNS = ['series_id', 'number', 'type'] as const;
export const WALK_ANNOTATION_COLUMNS = ['series_id', 'episode', 'kind', 'chapters'] as const;
/** every stored column of a row (lib/episode-chapters.ts, read from the constant, so a column added there is read
 * here), and its key */
export const WALK_CHAPTER_ROW_COLUMNS = ['id', ...EPISODE_CHAPTER_COLUMNS] as const;

export type WalkSeriesRow = { id: string; status: string | null; mapping_mode: string | null; source_type: string | null; total_chapters: number | null; latest_known_chapters: number | null };
export type WalkAnchor = CoverageAnchor & {
  series_id: string; chapter: number; start_chapter: number | null; chapters_adapted: string | null;
  continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null; source: string | null;
};
export type WalkEpisodeType = { series_id: string; number: number; type: string | null };
export type WalkAnnotation = CoverageAnnotation & { series_id: string };
export type WalkChapterRow = StoredEpisodeChapterRow & { id: number };
/** the rows of episode_chapters by series, then episode; an episode's rows in their list's order (seq) */
export type WalkChapterRows = ReadonlyMap<string, ReadonlyMap<number, readonly WalkChapterRow[]>>;

export type WalkInput = {
  series: readonly WalkSeriesRow[];
  anchors: readonly WalkAnchor[];
  types: readonly WalkEpisodeType[];
  annotations: readonly WalkAnnotation[];
  chapterRows: WalkChapterRows;
};

const cols = (c: readonly string[]): string => c.join(', ');
type Query = { in(c: string, v: readonly string[]): Query; not(c: string, op: string, v: null): Query; order(c: string): Query };

/** groups rows by series, then episode, each episode's rows by seq (the key breaking a tie). A film's or an OVA's rows
 * (a watch_position, no episode) have no chapter_anchors position and are not the walk's: they are left out */
export function groupChapterRows(rows: readonly WalkChapterRow[]): WalkChapterRows {
  const out = new Map<string, Map<number, WalkChapterRow[]>>();
  for (const r of rows) {
    if (r.episode == null) continue;
    const bySeries = out.get(r.series_id) ?? new Map<number, WalkChapterRow[]>();
    out.set(r.series_id, bySeries);
    const ep = Number(r.episode);
    bySeries.set(ep, [...(bySeries.get(ep) ?? []), r]);
  }
  for (const bySeries of out.values()) for (const list of bySeries.values()) list.sort((a, b) => a.seq - b.seq || a.id - b.id);
  return out;
}

/** everything the walk is built from, for the series named (every series when `seriesIds` is null), through the
 * caller's paged reader; each read carries the series filter. Throws what the reader throws (a table with no key, a
 * short or repeated walk, P32 / RM102), so a walk that cannot prove its input whole is never made */
export async function readWalkInput(read: Reader, seriesIds: readonly string[] | null): Promise<WalkInput> {
  const ids = seriesIds ? [...new Set(seriesIds)].sort() : null;
  const only = (q: Query, col: string): Query => (ids ? q.in(col, ids) : q);
  const series = await read<WalkSeriesRow>('series', cols(WALK_SERIES_COLUMNS), (q: Query) => only(q, 'id').order('id'));
  const anchors = await read<WalkAnchor>('chapter_anchors', cols(WALK_ANCHOR_COLUMNS), (q: Query) => only(q, 'series_id').order('series_id').order('episode'));
  const types = await read<WalkEpisodeType>('episodes', cols(WALK_EPISODE_COLUMNS), (q: Query) => only(q, 'series_id').order('series_id').order('number'));
  const annotations = await read<WalkAnnotation>('episode_annotations', cols(WALK_ANNOTATION_COLUMNS), (q: Query) => only(q, 'series_id').order('series_id').order('episode'));
  const rows = await read<WalkChapterRow>('episode_chapters', cols(WALK_CHAPTER_ROW_COLUMNS), (q: Query) => only(q, 'series_id').not('episode', 'is', null).order('series_id').order('episode').order('seq'));
  return { series, anchors, types, annotations, chapterRows: groupChapterRows(rows) };
}

/** the walk's input as one value a JSON file holds: a test may not read the database, so a known-answer test walks what
 * a session saved (RM78 step 4: scripts/restructure/rm78-step4-page-input.ts writes it, coverage-rows-page.test.ts
 * walks it). Every column the reader read, but two of a chapter row: `note` and `verdict`, free text of a row the walk
 * never reads, which would be most of the file */
export type SavedChapterRow = Omit<WalkChapterRow, 'note' | 'verdict'>;
export type SavedWalkInput = { series: WalkSeriesRow[]; anchors: WalkAnchor[]; types: WalkEpisodeType[]; annotations: WalkAnnotation[]; chapter_rows: SavedChapterRow[] };

/** the input to save: its rows flat, in the reader's order (series, episode, seq) */
export function saveWalkInput(input: WalkInput): SavedWalkInput {
  const chapter_rows = [...input.chapterRows.values()].flatMap((byEpisode) => [...byEpisode.values()].flat()).map((r) => {
    const { note: _note, verdict: _verdict, ...kept } = r;
    return kept;
  });
  return { series: [...input.series], anchors: [...input.anchors], types: [...input.types], annotations: [...input.annotations], chapter_rows };
}

/** the input a saved file holds, its rows grouped as the reader groups them; the two columns left out read empty */
export function savedWalkInput(saved: SavedWalkInput): WalkInput {
  return { series: saved.series, anchors: saved.anchors, types: saved.types, annotations: saved.annotations, chapterRows: groupChapterRows(saved.chapter_rows.map((r) => ({ ...r, note: null, verdict: null }))) };
}

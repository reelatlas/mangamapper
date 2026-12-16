// The census's checks as pure functions (P2: a rule lives in lib, never at its call site; RM58 wave 4a, 2026-12-12).
// audit-ui-truth.ts reads the database and hands the rows here; each function returns the lines a class prints, so a
// case can hold what the class counts without a database. The census writes nothing: its one write moved to the healer
// heal-asterisk-review.ts (RM58 call 12). The two read the same annotated series by different tests: the healer stamps
// 'pending' where asterisk_review is empty (asteriskPendingTargets, !s.asterisk_review), and the census's
// asterisk_unreviewed class lists every one whose asterisk_review !== 'approved'.

import { isSourceClosed } from './rulings/source-kinds';
import { repeatedSegment } from './note-text';
import { EXTENT_TOUCH, formatNumbers, rowFacts, SAYS_WHAT_IT_ADAPTS, spanReadings, strongestTouch, walkContinue, type CoverageAnchor, type CoverageAnnotation, type CoverageIndex, type Touch } from './coverage';
import { isEpisodeChapterExtent } from './episode-chapters';

export type BoundaryRow = { manga_anilist_id: number; volume: number; chapter_start: number; chapter_end: number | null; source: string; source_page: string | null };
export type MangaSeries = { id: string; total_chapters: number | null; manga_status: string | null };

/** boundaries_beyond_total (V-family, the exceed-totals clause; RM58 fix 6c): for a FINISHED manga with a known
 * chapter total, every boundary row that starts past the total, from ANY source. Before RM58 only Wikipedia rows with a
 * source page were checked, so the research-tier rows (182 on 2026-12-12) never were. One line per manga, source and
 * page; a Wikipedia line reads as it did before, any other source names itself in brackets. */
export function boundariesBeyondTotal(rows: BoundaryRow[], seriesOfManga: Map<number, MangaSeries[]>): string[] {
  const groups = new Map<string, BoundaryRow[]>();
  for (const b of rows) {
    const k = `${b.manga_anilist_id}|${b.source}|${b.source_page ?? ''}`;
    groups.set(k, [...(groups.get(k) ?? []), b]);
  }
  const out: string[] = [];
  for (const [k, rs] of groups) {
    const [mid, source] = k.split('|');
    const ss = seriesOfManga.get(Number(mid)) ?? [];
    if (!ss.length) continue;
    const total = Math.max(...ss.map((x) => x.total_chapters ?? 0));
    if (!total || !ss.some((x) => isSourceClosed(x.manga_status))) continue; // T32: a closed source (finished or discontinued) has a final count
    const bad = rs.filter((b) => b.chapter_start > total).sort((a, b) => a.volume - b.volume);
    if (!bad.length) continue;
    const tag = source === 'wikipedia' ? '' : ` [${source}]`;
    out.push(`manga ${mid} (${ss.map((x) => x.id).join(', ')}) total ${total}${tag}: ${bad.map((b) => `v${b.volume}:${b.chapter_start}-${b.chapter_end ?? '?'}`).join(' ')}`);
  }
  return out;
}

export type VolumeBoundary = { volume: number; chapter_start: number; chapter_end: number | null };

/** anchor_volume_mismatch (V11; RM58 fix 6c): the boundary table's volume for an anchor's chapter when it differs from
 * the stored volume, else null. V11 holds for EVERY anchor whose manga has a table; before RM58 the class sat inside
 * the loop that skips loose series, so a loose series' anchors were never compared. A null stored volume is not a
 * mismatch (ok_no_volume), and only a table volume counts, never the ratio fallback. */
export function tableVolumeMismatch(anchor: { chapter: number; volume: number | null }, table: VolumeBoundary[] | undefined): number | null {
  if (!table?.length || anchor.volume == null) return null;
  const tv = table.find((b) => anchor.chapter >= b.chapter_start && (b.chapter_end === null || anchor.chapter <= b.chapter_end))?.volume;
  return tv != null && tv !== anchor.volume ? tv : null;
}

/** anchor_note_repeated (P5, 2026-09-07; RM58 fix 6c): every anchor whose note carries the same ' | '-separated
 * sentence twice, whatever its source and whether or not it has a start. Before RM58 the check sat behind the
 * manual-with-a-start filter of the sliver loop, and the census's anchor select did not read `note` at all, so the
 * class could not see a single note. */
export function anchorNotesRepeated(anchors: { series_id: string; episode: number; note: string | null; source: string }[]): string[] {
  const out: string[] = [];
  for (const a of anchors) {
    const seg = repeatedSegment(a.note);
    if (seg) out.push(`${a.series_id}: ep ${a.episode} (${a.source}) — the note repeats '${seg.slice(0, 50)}…' (an append loop; dedupe the note, fix the writer)`);
  }
  return out;
}

export type OpenFlag = { id: number; source: string; kind: string; created_at: string };
export type FlagGroup = { source: string; kind: string; count: number; oldest: string; oldestId: number };

/** flags_open (G1, RM58 call 8): the open flag queue by source and kind, each group's count and its oldest flag,
 * largest group first, so the open flags are no longer one unread number. Reads `created_at` as stored; the clock is
 * never read. */
export function openFlagGroups(flags: OpenFlag[]): FlagGroup[] {
  const by = new Map<string, FlagGroup>();
  for (const f of flags) {
    const k = `${f.source}|${f.kind}`;
    const g = by.get(k);
    if (!g) { by.set(k, { source: f.source, kind: f.kind, count: 1, oldest: f.created_at, oldestId: f.id }); continue; }
    g.count++;
    if (f.created_at < g.oldest || (f.created_at === g.oldest && f.id < g.oldestId)) { g.oldest = f.created_at; g.oldestId = f.id; }
  }
  return [...by.values()].sort((a, b) => b.count - a.count || a.source.localeCompare(b.source) || a.kind.localeCompare(b.kind));
}

export const openFlagLine = (g: FlagGroup): string => `${g.source} ${g.kind}: ${g.count} open, oldest ${g.oldest.slice(0, 10)} (flag #${g.oldestId})`;

/** The asterisk workflow (A43, Sean 2026-08-23): an annotated series with no review state is put on the sign-off queue
 * as 'pending'. The ids heal-asterisk-review.ts writes; the census only reads (RM58 call 12). */
export function asteriskPendingTargets(series: { id: string; asterisk_review: string | null }[], annotated: Set<string>): string[] {
  return series.filter((s) => annotated.has(s.id) && !s.asterisk_review).map((s) => s.id).sort();
}

// RM58 wave 4b (Sean, 2026-12-13; docs/restructure/2026-12-12-rm58/wave4b.md notes 9 to 12): four LISTINGS of rows the
// continue rules cannot settle from the data we hold. Each reads one series' coverage index (lib/coverage.ts#buildCoverage,
// built with the series' ANCHOR_SUPPRESSED list) and returns the lines its class prints; the census only counts them.
// They list, they never move a value: each waits on research or a ruling through the data cycle.

/** positionless_unexplained (A44, amended 2026-12-13): a row ruled position-less (ANCHOR_SUPPRESSED) with no annotation
 * that says what it adapts (SAYS_WHAT_IT_ADAPTS) — its display would show an em dash and nothing to say why. */
export function positionlessUnexplained(seriesId: string, suppressed: readonly number[], annotations: CoverageAnnotation[]): string[] {
  const says = new Set(annotations.filter((a) => SAYS_WHAT_IT_ADAPTS.has(a.kind)).map((a) => a.episode));
  return [...suppressed].sort((x, y) => x - y).filter((e) => !says.has(e)).map((e) => `${seriesId}: ep ${e} is ruled position-less (A44) and no annotation says what it adapts — the row would show a dash and nothing to say why`);
}

/** the stretches episodes not mapped may hold: between the last mapped row before a run of them and the first after it,
 * above the one's END and below the other's START (its first chapter where no START is stored) */
export function unmappedStretches(index: CoverageIndex): { from: number; to: number; episodes: number[]; lo: number; hi: number }[] {
  const out: { from: number; to: number; episodes: number[]; lo: number; hi: number }[] = [];
  for (let k = 1; k < index.rows.length; k++) {
    const a = index.rows[k - 1], b = index.rows[k];
    const episodes = index.unmappedBetween(a.episode, b.episode);
    if (!episodes.length) continue;
    out.push({ from: a.episode, to: b.episode, episodes, lo: Number(a.chapter), hi: index.startOf(b) ?? rowFacts(b, index).cell[0] });
  }
  return out;
}

/** continue_behind_unmapped (C2, amended 2026-12-13): a row after a run of episodes not mapped whose value lands in the
 * stretch they may hold (above the last END before them, below the next START after them): those episodes may already
 * have adapted the chapter the point names. Kenichi 55 reads 110, inside 106-143 where 40-50 sit unmapped. */
export function continueBehindUnmapped(seriesId: string, index: CoverageIndex): string[] {
  const stretches = unmappedStretches(index);
  const out: string[] = [];
  for (const row of index.rows) {
    const w = walkContinue(row, index, { finale: false }); // the value; a finale's kind does not move it
    const hit = stretches.find((s) => row.episode >= s.to && w.value > s.lo && w.value < s.hi);
    if (hit) out.push(`${seriesId}: ep ${row.episode} reads ${w.value}, inside ch ${Math.floor(hit.lo) + 1}-${Math.ceil(hit.hi) - 1} that ep ${formatNumbers(hit.episodes)} (not mapped) may hold — map them, then the point is sure`);
  }
  return out;
}

/** jump_across_unmapped (C2, amended 2026-12-13): the jump into a row across episodes not mapped, never claimed as a
 * skip (rowFacts' `unclaimed`): one line a row, so the series is mapped and the skip can be ruled (RM74). */
export function jumpsAcrossUnmapped(seriesId: string, index: CoverageIndex): string[] {
  const out: string[] = [];
  for (const row of index.rows) {
    const f = rowFacts(row, index);
    if (!f.unclaimed.length) continue;
    const prev = index.prevRow(row.episode);
    const between = prev ? index.unmappedBetween(prev.episode, row.episode) : [];
    out.push(`${seriesId}: ep ${row.episode} jumps over ch ${formatNumbers(f.unclaimed.map((s) => s.chapter))} after ep ${formatNumbers(between)} (not mapped) — no skip is claimed until they are mapped`);
  }
  return out;
}

/** the annotation kinds that explain a chapter shown far below the START a second time */
const SECOND_SHOWING_SAYS: ReadonlySet<string> = new Set(['rearranged', 'graft', 'recap']);

/** second_showing_unexplained (Sean 2026-12-13, the twelfth note: a flashback of material already seen is a piece, never
 * in "Ch adapted"; no rule of its own yet, A12 / A31 the nearest): a chapter a row's cell holds as adapted, more than
 * five below its START, that an earlier episode had already adapted, on an episode with no rearranged, graft or recap
 * annotation. Each is ruled through the data cycle as a piece (out of the cell) or a first showing (it stays). */
export function secondShowingsUnexplained(seriesId: string, index: CoverageIndex, annotations: CoverageAnnotation[]): string[] {
  const explained = new Set(annotations.filter((a) => SECOND_SHOWING_SAYS.has(a.kind)).map((a) => a.episode));
  const out: string[] = [];
  for (const row of index.rows) {
    const start = row.start_chapter == null ? null : Number(row.start_chapter);
    if (start == null || explained.has(row.episode)) continue;
    const seen = rowFacts(row, index).cell.filter((c) => start - c > 5).map((c) => ({ c, by: index.finishedBy(c, row.episode).filter((e) => e !== row.episode) })).filter((x) => x.by.length);
    if (seen.length) out.push(`${seriesId}: ep ${row.episode} (START ${start}) holds ${seen.map((x) => `ch ${x.c} (first adapted in ep ${x.by[0]})`).join(', ')} as adapted, and nothing says why it is shown again — a piece, or a first showing?`);
  }
  return out;
}

/** the LOCK check's source condition (P25): a series with an instrument locks only once its source is closed, its count
 * final (T32: finished or discontinued); the reason it cannot, else null */
export const lockSourceBlock = (row: { manga_status: string | null }, instrument: boolean): string | null =>
  instrument && !isSourceClosed(row.manga_status) ? `source ${row.manga_status}` : null;

export type ReadingRow = { episode: number | null; chapter: number | null; volume: number | null; work: string | null; extent: string };

/** walk_touch_offrows (C2, 2026-12-16; a listing): two readers of one sentence, side by side. For every episode whose
 * position has a sentence (chapter_anchors.chapters_adapted) and rows in episode_chapters, each chapter either names:
 * the walk's reading of the sentence (lib/coverage.ts#spanReadings: whole / part / never) against the rows' extent read
 * by EXTENT_TOUCH (whole and shortened are whole; partially_adapted and few_pages are part; moved_scene is never, the
 * walk's own reading of a moved piece). A chapter the sentence names that no row holds (a reading's left_out) is never;
 * a chapter in rows the sentence does not name is never to the walk. Another work's rows are not the series' chapters
 * and are left out, as the walk leaves them; a fractional chapter is read at its whole number, as the walk reads it;
 * a row counted in volumes (no chapter) is read at its volume. A film's rows (watch_position) have no sentence here.
 * One line a disagreement, the words the walk read quoted: what is left is the size of RM78 step 4 (the walk reading
 * the rows), never a reason to widen the walk's words past the wording rules. */
export function walkTouchOffRows(seriesId: string, sentences: { episode: number; chapters_adapted: string | null }[], rows: ReadingRow[]): string[] {
  const byEp = new Map<number, ReadingRow[]>();
  for (const r of rows) if (r.episode != null && r.work == null) byEp.set(Number(r.episode), [...(byEp.get(Number(r.episode)) ?? []), r]);
  const out: string[] = [];
  for (const a of [...sentences].sort((x, y) => x.episode - y.episode)) {
    const own = byEp.get(Number(a.episode));
    if (!own?.length || !String(a.chapters_adapted ?? '').trim()) continue;
    const walk = spanReadings(a.chapters_adapted);
    const fromRows = new Map<number, { touches: Touch[]; extents: string[] }>();
    for (const r of own) {
      const unit = r.chapter != null ? Math.floor(Number(r.chapter)) : r.volume != null ? Number(r.volume) : null;
      if (unit == null || !isEpisodeChapterExtent(r.extent)) continue;
      const e = fromRows.get(unit) ?? { touches: [], extents: [] };
      e.touches.push(EXTENT_TOUCH[r.extent]); e.extents.push(r.extent);
      fromRows.set(unit, e);
    }
    for (const c of [...new Set([...walk.keys(), ...fromRows.keys()])].sort((x, y) => x - y)) {
      const w = walk.get(c), rs = fromRows.get(c);
      const wt = w?.touch ?? 'never', rt = rs ? strongestTouch(rs.touches) : 'never';
      if (wt === rt) continue;
      out.push(`${seriesId}: ep ${a.episode} ch ${c} the walk reads ${wt}, the rows say ${rs ? [...new Set(rs.extents)].join(' + ') : 'nothing (left out)'} — ${w ? `"${w.segment.trim()}"` : 'not in the sentence'}`);
    }
  }
  return out;
}

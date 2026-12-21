// The census's checks as pure functions (P2: a rule lives in lib, never at its call site; RM58 wave 4a, 2026-12-12).
// audit-ui-truth.ts reads the database and hands the rows here; each function returns the lines a class prints, so a
// case can hold what the class counts without a database. The census writes nothing: its one write moved to the healer
// heal-asterisk-review.ts (RM58 call 12). The two read the same annotated series by different tests: the healer stamps
// 'pending' where asterisk_review is empty (asteriskPendingTargets, !s.asterisk_review), and the census's
// asterisk_unreviewed class lists every one whose asterisk_review !== 'approved'.

import { isSourceClosed } from './rulings/source-kinds';
import { repeatedSegment } from './note-text';
import { annotationChapters, EXTENT_TOUCH, formatNumbers, readChapterRows, rowFacts, SAYS_WHAT_IT_ADAPTS, spanReadings, strongestTouch, walkContinue, type CoverageAnchor, type CoverageAnnotation, type CoverageIndex, type Touch, type WalkResult } from './coverage';
import { EPISODE_CHAPTER_SOURCE_KINDS, READ_FROM_TELLS, isEpisodeChapterExtent, isResearchWriter, type EpisodeChapterWriter, type StoredEpisodeChapterRow } from './episode-chapters';
import { positionKey, sourceFaultsAgainstRows } from './episode-chapters-write';
import { SITES, kindOfLineage, siteOf } from './read-from';
import { hostOfEntry } from './read-from/coverage';
import { deriveEnd, deriveStart, edgeKey, isStoryRow, sentenceInVolumes, type EdgeRow } from './episode-edges';
import { NOT_WALKED_WORDS, planContinueReleases, RULING_WORDS, type ReleasePlan, type ReleaseRow } from './continue-plans';
import { walkedInScope, walkKey } from './continues';
import { ruledContinue, type CuratedContinueRuling } from './rulings/curated-continues';
import type { WalkInput } from './walk-input';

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

export type DismissedFlag = { id: number; series_key: string; source: string; kind: string; detail: Record<string, unknown> | null };

/** The dated mark of flag_dismissed_again (G3, 2026-12-21): the last flag the heal filed and dismissed while its writer
 *  keyed on the condition and its cleanup on the kind (324 copies, ids up to 1493, from 2026-12-13). The class reads
 *  the flags filed after it; nothing releases what stands below. */
export const FLAG_DISMISSED_AGAIN_MARK = 1493;

/** flag_dismissed_again (G3, 2026-12-21): one finding dismissed twice or more since the mark. A finding is read here
 *  from the stored columns alone (series key, source, kind, and the detail's condition or, without one, its note as
 *  written), never through lib/flag-identity.ts, the derivation the writer and the cleanup share: a fault in it would
 *  be read the same way twice, and a check that reads the way the mistake did proves nothing. Two dismissals mean a writer files what a closer dismisses, run after run: the
 *  writer and the cleanup disagree on what a copy is, or a condition that stands was closed by hand and filed again
 *  (G4's permanent disposition). */
export function flagsDismissedAgain(dismissed: readonly DismissedFlag[]): string[] {
  const by = new Map<string, number[]>();
  for (const f of dismissed) {
    if (f.id <= FLAG_DISMISSED_AGAIN_MARK) continue;
    const d = f.detail ?? {};
    const what = typeof d.condition === 'string' && d.condition ? d.condition : typeof d.note === 'string' ? d.note : '';
    const k = [f.series_key, f.source, f.kind, what].join(' | ');
    by.set(k, [...(by.get(k) ?? []), f.id]);
  }
  return [...by.entries()]
    .filter(([, ids]) => ids.length >= 2)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, ids]) => `${k.slice(0, 160)}: dismissed ${ids.length} times since flag #${FLAG_DISMISSED_AGAIN_MARK} (flags ${ids.sort((x, y) => x - y).join(', ')}) — a writer files what a closer dismisses (G3): read lib/flag-identity.ts against the two`);
}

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
 * above the one's END and below the other's START (its first chapter where no START is stored). Where the row after
 * stores no START and its chapters list is EMPTY (on the rows a list can be: every row a scene, a glimpse or re-shown;
 * RM78 step 4, the blind check of 2026-12-20), its stored END is the bound: the honest stand-in for a position that
 * names nothing lower, so the stretch is counted and never dropped by a comparison with nothing (P5) */
export function unmappedStretches(index: CoverageIndex): { from: number; to: number; episodes: number[]; lo: number; hi: number }[] {
  const out: { from: number; to: number; episodes: number[]; lo: number; hi: number }[] = [];
  for (let k = 1; k < index.rows.length; k++) {
    const a = index.rows[k - 1], b = index.rows[k];
    const episodes = index.unmappedBetween(a.episode, b.episode);
    if (!episodes.length) continue;
    out.push({ from: a.episode, to: b.episode, episodes, lo: Number(a.chapter), hi: index.startOf(b) ?? rowFacts(b, index).cell[0] ?? Number(b.chapter) });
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
 * by EXTENT_TOUCH (whole and shortened are whole; partially_adapted is part; moved_scene is never, the
 * walk's own reading of a moved piece). A chapter the sentence names that no row holds (a reading's left_out) is never;
 * a chapter in rows the sentence does not name is never to the walk. Another work's rows are not the series' chapters
 * and are left out, as the walk leaves them; a fractional chapter is read at its whole number, as the walk reads it;
 * a row counted in volumes (no chapter) is read at its volume. A film's rows (watch_position) have no sentence here.
 * One line a disagreement, the words the walk read quoted: what is left is the size of RM78 step 4 (the walk reading
 * the rows), never a reason to widen the walk's words past the wording rules.
 * SINCE RM78 step 4 piece 3 (2026-12-20) the walk reads the rows on exactly these episodes, so the left side is no
 * longer the walk's reading: the class lists where an episode's SENTENCE, read by the wording rules, says another
 * share of a chapter than its rows do (the rows by their extent alone: a re-shown row or a glimpse still reads as its
 * extent here). Its standing (kept as the measure of the sentence against the rows, renamed, or retired when the
 * sentence is written from the rows) is the session's to rule with the ledger piece. */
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

// RM96 piece 4 (R32; my rulings of 2026-12-17, calls 77 and 80): where a researched list was read. The research writer
// refuses a new researched list with no source once READ_FROM_REQUIRED_FOR_RESEARCH is on (lib/episode-chapter-
// readings.ts); these four read what stands: the backlog of lists written before (a queue, worked off by the
// back-fill and by research, never a violation that cannot reach 0), a source the register does not know (a listing),
// a source a write put around the writer's own checks (a violation), and a word of the vocabularies no row holds yet
// (a listing, the kit's B60). Each reads rows the census hands it; no database, no clock.

/** a row of episode_chapters as these checks read it: its position, its chapter, who wrote it and how sure */
export type PositionChapterRow = { series_id: string; episode: number | null; watch_position: number | null; chapter: number | null; written_by: string; certainty: string };
/** a row of episode_chapters_read_from as these checks read it */
export type ReadFromCensusRow = {
  series_id: string;
  episode: number | null;
  watch_position: number | null;
  chapter: number | null;
  /** null: not said (20261217100400) */
  tells: string | null;
  kind: string;
  site: string | null;
  url: string | null;
  archived: boolean;
  lineage: string | null;
  written_by: string;
};

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
/** a position as both tables key it, its numbers read as numbers (numeric arrives as a number or a string) */
const placeOf = (r: { series_id: string; episode: unknown; watch_position: unknown }) => ({ series_id: r.series_id, episode: num(r.episode), watch_position: num(r.watch_position) });
const atText = (p: { episode: number | null; watch_position: number | null }) => (p.episode !== null ? `ep ${p.episode}` : `watch position ${p.watch_position}`);
const byPlace = <T extends { series_id: string; episode: unknown; watch_position: unknown }>(rows: readonly T[]): Map<string, T[]> => {
  const out = new Map<string, T[]>();
  for (const r of rows) { const k = positionKey(placeOf(r)); out.set(k, [...(out.get(k) ?? []), r]); }
  return out;
};
const placeOrder = (a: { series_id: string; episode: number | null; watch_position: number | null }, b: typeof a) =>
  a.series_id.localeCompare(b.series_id) || (a.episode ?? Infinity) - (b.episode ?? Infinity) || (a.watch_position ?? Infinity) - (b.watch_position ?? Infinity);

export type ListWithoutReadFrom = { series_id: string; episode: number | null; watch_position: number | null; rows: number; writer: string };

/** researched_list_without_read_from (R32, a queue): every position holding a row a research writer wrote as
 * `researched` (lib/episode-chapters.ts#isResearchWriter) and no read-from row. A position whose rows are all
 * `worked_out` (a rule sized them, no research) is not asked; a derivation writer's never is. In position order */
export function researchedListsWithoutReadFrom(rows: readonly PositionChapterRow[], readFrom: readonly Pick<ReadFromCensusRow, 'series_id' | 'episode' | 'watch_position'>[]): ListWithoutReadFrom[] {
  const read = new Set(readFrom.map((r) => positionKey(placeOf(r))));
  const out: ListWithoutReadFrom[] = [];
  for (const [k, rs] of byPlace(rows)) {
    const researched = rs.filter((r) => isResearchWriter(r.written_by) && r.certainty === 'researched');
    if (!researched.length || read.has(k)) continue;
    out.push({ ...placeOf(rs[0]), rows: rs.length, writer: [...new Set(rs.map((r) => r.written_by))].join(' + ') });
  }
  return out.sort(placeOrder);
}
export const listWithoutReadFromLine = (l: ListWithoutReadFrom): string => `${l.series_id}: ${atText(l)} — ${l.rows} row(s) by ${l.writer}, researched, and no read-from row (R32: its sources come from its verdict)`;
/** the queue by series, most positions first, then by id: `id n` */
export function countBySeries(list: readonly { series_id: string }[]): [string, number][] {
  const by = new Map<string, number>();
  for (const l of list) by.set(l.series_id, (by.get(l.series_id) ?? 0) + 1);
  return [...by].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** why one read-from row stands outside the register (lib/read-from/), or null: its `url` resolves to no record; its
 * `site` names no record's id; the two name different records; or its `kind` differs from its record's kind (the
 * url's record where the url resolves, else the site's) with nothing stored that explains it. An archive's copy is
 * compared with its page's own site (siteOf resolves web.archive.org/web/<stamp>/<page> to the page's record), so a
 * copy filed under the inner site needs no excuse, and one filed under the archive's own record is listed. The one
 * excuse: a lineage that opens with a kind word (LINEAGE_KIND_OPENINGS: "fan scan:", "Sean's viewing", "subtitles:",
 * "stills:") naming the row's own kind. Resolved against the register itself (SITES, siteOf), never a copy */
export function readFromOutsideReason(r: Pick<ReadFromCensusRow, 'kind' | 'site' | 'url' | 'lineage'>): string | null {
  const byUrl = r.url !== null ? siteOf(r.url) : null;
  const bySite = r.site !== null ? SITES.find((s) => s.id === r.site) ?? null : null;
  if (r.url !== null && !byUrl) return 'url resolves to no record';
  if (r.site !== null && !bySite) return `site '${r.site}' names no record`;
  if (byUrl && bySite && byUrl.site.id !== bySite.id) return `site '${bySite.id}', url resolves to '${byUrl.site.id}'`;
  const record = byUrl?.site ?? bySite;
  if (!record || record.kind === r.kind) return null;
  return kindOfLineage(r.lineage) === r.kind ? null : `kind ${r.kind}, its record '${record.id}' ${record.kind}`;
}

/** read_from_outside_register (R32, a listing): the rows readFromOutsideReason names, one line a host (an archive's
 * copy by its page's host; a row with no url by its site), most rows first, each reason with its count */
export function readFromOutsideRegister(readFrom: readonly ReadFromCensusRow[]): string[] {
  const by = new Map<string, Map<string, number>>();
  for (const r of readFrom) {
    const why = readFromOutsideReason(r);
    if (!why) continue;
    const host = r.url !== null ? hostOfEntry(r.url) : `(no url) site ${r.site}`;
    const reasons = by.get(host) ?? new Map<string, number>();
    reasons.set(why, (reasons.get(why) ?? 0) + 1);
    by.set(host, reasons);
  }
  const total = (m: Map<string, number>) => [...m.values()].reduce((a, b) => a + b, 0);
  return [...by]
    .sort((a, b) => total(b[1]) - total(a[1]) || a[0].localeCompare(b[0]))
    .map(([host, m]) => `${host}: ${total(m)} row(s) — ${[...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([w, n]) => `${w} ${n}`).join('; ')}`);
}

/** read_from_off_list (R32, P5; a violation): a read-from row the writer would have refused beside its position's rows
 * (lib/episode-chapters-write.ts#sourceFaultsAgainstRows, the writer's own check, read here over what is stored): its
 * position holds no chapter rows, its chapter is not a chapter of them, or its writer is not theirs. One line a fault */
export function readFromOffList(rows: readonly PositionChapterRow[], readFrom: readonly ReadFromCensusRow[]): string[] {
  const chapterRows = byPlace(rows);
  const out: { place: ReturnType<typeof placeOf>; line: string }[] = [];
  for (const [k, sources] of byPlace(readFrom)) {
    const place = placeOf(sources[0]);
    const here = `${place.series_id}: ${atText(place)}`;
    const own = chapterRows.get(k) ?? [];
    if (!own.length) { out.push({ place, line: `${here} — ${sources.length} source(s) and no chapter rows at the position` }); continue; }
    const faults = sourceFaultsAgainstRows(
      sources.map((s) => ({ chapter: num(s.chapter), written_by: s.written_by as EpisodeChapterWriter })),
      own.map((r) => ({ chapter: num(r.chapter), written_by: r.written_by as EpisodeChapterWriter })),
    );
    for (const f of faults) out.push({ place, line: `${here} — ${f}` });
  }
  return out.sort((a, b) => placeOrder(a.place, b.place)).map((x) => x.line);
}

/** read_from_word_unused (the kit's B60, a listing): each word of the kind vocabulary (EPISODE_CHAPTER_SOURCE_KINDS)
 * and of `tells` (READ_FROM_TELLS) that no read-from row holds in that column */
export function readFromWordsUnused(readFrom: readonly Pick<ReadFromCensusRow, 'kind' | 'tells'>[]): string[] {
  const kinds = new Set(readFrom.map((r) => r.kind)), tells = new Set(readFrom.map((r) => r.tells));
  return [
    ...EPISODE_CHAPTER_SOURCE_KINDS.filter((w) => !kinds.has(w)).map((w) => `kind '${w}': held by no read-from row`),
    ...READ_FROM_TELLS.filter((w) => !tells.has(w)).map((w) => `tells '${w}': held by no read-from row`),
  ];
}

// A10 and A47 ON THE ROWS (2026-12-20, my call 5 of RM81 wave 2; RM101's first case): every researched position's START
// and END read against its own chapter rows (lib/episode-edges.ts), the census half of the writer's gate
// (lib/anchor-research-write.ts). Listing classes, never flips: a stored edge the rows would move is the repair's to
// make or a hold's to rule (lib/rulings/edge-holds.ts, read here so a ruled edge is never listed); a story row two
// chapters or more beyond an edge is a disagreement to curate; a position with a START and no rows is RM78's queue.
// Replaces start_sliver_mismatch, end_sliver_mismatch and start_without_span (the five pages, retired that day).
export type EdgeAnchor = { series_id: string; episode: number; chapter: number; start_chapter: number | null; chapters_adapted: string | null; source: string };
export type EdgeCensus = { start_off_rows: string[]; end_off_rows: string[]; edge_beyond_rows: string[]; edges_without_rows: string[] };
export function edgesOffRows(
  anchors: readonly EdgeAnchor[],
  rows: ReadonlyMap<string, EdgeRow[]>,
  hold: (seriesId: string, episode: number, edge: 'start' | 'end') => { value: number } | undefined = () => undefined,
): EdgeCensus {
  const out: EdgeCensus = { start_off_rows: [], end_off_rows: [], edge_beyond_rows: [], edges_without_rows: [] };
  for (const a of anchors) {
    if (a.source !== 'manual') continue;
    const at = `${a.series_id}: ep ${a.episode}`;
    const rs = rows.get(edgeKey(a.series_id, a.episode));
    if (!rs?.length) { if (a.start_chapter != null) out.edges_without_rows.push(`${at} START ch${a.start_chapter} END ch${a.chapter}: no chapter rows; its edges are unread (RM78)`); continue; }
    const end = Number(a.chapter);
    if (a.start_chapter != null) {
      const start = Number(a.start_chapter), v = deriveStart(rs, start), h = hold(a.series_id, a.episode, 'start');
      if (v.start !== start && h?.value !== start) out.start_off_rows.push(`${at} START ch${start}, its rows say ${v.start} (${v.reason}) — A10; the repair's, or a hold's to rule`);
      if (v.beyond != null) out.edge_beyond_rows.push(`${at} START ch${start}: a first showing of ${v.beyond} on its rows, two or more before it — a moved scene not marked so, or the START`);
    }
    const w = deriveEnd(rs, end), h = hold(a.series_id, a.episode, 'end');
    if (w.end !== end && h?.value !== end) out.end_off_rows.push(`${at} END ch${end}, its rows say ${w.end} (${w.reason}) — A47; the repair's, or a hold's to rule`);
    if (w.beyond != null) out.edge_beyond_rows.push(`${at} END ch${end}: a first showing of ${w.beyond} on its rows, two or more past it — a moved scene not marked so, or the END`);
  }
  return out;
}

// RM78 step 4 piece 5 (the rules I ruled on 2026-12-20, docs/restructure/2026-12-20-rm78-step4/RULES.md): audits of
// what already stands. Each lists stored rows a rule of that day forbids or leaves unanswered, over the rows the walk's
// one reader read (lib/walk-input.ts#readWalkInput: every stored column, an episode's rows in their list's order) and
// the positions beside them; none writes anything, and a census or a dry run reads the same function (P2). A row is
// read in its position's unit as the edges read it (lib/episode-edges.ts#edgeRowsOf: a position whose sentence names a
// volume first is counted in volumes, T24); a row of another work names no chapter of the series and is never read as
// one. Numbers are read as numbers, and a value that is no number is no value (P6: never NaN).

/** a stored row of episode_chapters as these classes read it */
export type RuleRow = Pick<StoredEpisodeChapterRow, 'series_id' | 'episode' | 'work' | 'volume' | 'chapter' | 'extent' | 'reshown' | 'story_weight' | 'placement' | 'pages_from' | 'pages_to' | 'note'> & Partial<Pick<StoredEpisodeChapterRow, 'certainty' | 'first_episode'>>;
/** the rows by series, then episode, in their list's order (lib/walk-input.ts#WalkChapterRows is one) */
export type RuleRowsBySeries = ReadonlyMap<string, ReadonlyMap<number, readonly RuleRow[]>>;
/** a stored position as these classes read it: its END (`chapter`), its START and its sentence */
export type RulePosition = { series_id: string; episode: number; chapter: number | null; start_chapter: number | null; chapters_adapted: string | null };

const finite = (v: unknown): number | null => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
/** a difference of two stored numbers, a fractional chapter's float error rounded away (10.1 - 10 is 0.1) */
const apart = (a: number, b: number): number => Math.round((a - b) * 1000) / 1000;
/** a row as an edge row in its position's unit; another work's row names no unit of the series */
const ruleEdgeRow = (r: RuleRow, inVolumes: boolean): EdgeRow => ({
  unit: r.work != null && String(r.work).trim() !== '' ? null : finite(inVolumes ? r.volume : r.chapter),
  extent: r.extent, reshown: !!r.reshown, story_weight: r.story_weight ?? null, ...(r.placement ? { placement: r.placement } : {}),
});
const unitWord = (inVolumes: boolean): 'ch' | 'vol' => (inVolumes ? 'vol' : 'ch');
const byCodePoint = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

export type NeighborSays = 'part' | 'whole' | 'no row';
/** neighbors_share_whole (RULES.md line 22, ruled 2026-12-20): one row a rule would put right */
export type NeighborShareWhole = {
  series_id: string; episode: number;
  /** the shared chapter (or volume, T24): the earlier position's END and the later one's START */
  chapter: number; unit: 'ch' | 'vol';
  /** the extent stored on the row */
  extent: 'whole' | 'shortened';
  /** the row's episode ends on the chapter (the earlier) or starts on it (the later) */
  side: 'ends_on_it' | 'starts_on_it';
  other_episode: number;
  /** what the other episode's story rows of the chapter say: a part, whole (whole or shortened), or no story row */
  other_says: NeighborSays;
};

/** what an episode's story rows of one unit say: whole wins over a part, as the walk keeps the stronger touch */
const saysOf = (rows: readonly EdgeRow[]): NeighborSays =>
  rows.some((r) => r.extent === 'whole' || r.extent === 'shortened') ? 'whole' : rows.some((r) => r.extent === 'partially_adapted') ? 'part' : 'no row';

/** neighbors_share_whole (RULES.md line 22: "Two neighboring episodes that share a chapter each hold a part of it; a
 * row that says whole there is put right"; a queue, a repair by rule that waits for my yes). Over one series' walk
 * index: each position with an END and the next one (index.nextRow: the next anchored canon or mixed row), where the
 * earlier one's stored END is the later one's stored START, numbers as numbers. Every STORY row of either episode for
 * that chapter (lib/episode-edges.ts#isStoryRow: not re-shown, not a glimpse, not a moved scene) whose extent is
 * whole or shortened is listed, with its side and what the other side's story rows say. Not listed: a pair whose
 * positions are counted in different units (one in volumes, T24, the other in chapters), and another work's rows (they
 * name no chapter of the series). An episode with no rows lists nothing of its own; the other side reads `no row` */
export function neighborsShareWhole(seriesId: string, index: Pick<CoverageIndex, 'rows' | 'nextRow'>, rows: ReadonlyMap<number, readonly RuleRow[]> | undefined): NeighborShareWhole[] {
  const out: NeighborShareWhole[] = [];
  for (const a of index.rows) {
    const b = index.nextRow(a.episode);
    if (!b) continue;
    const end = finite(a.chapter), start = finite(b.start_chapter);
    if (end == null || start == null || end !== start) continue;
    const inVolumes = sentenceInVolumes(a.chapters_adapted);
    if (inVolumes !== sentenceInVolumes(b.chapters_adapted)) continue; // two units: no chapter is shared
    const storyAt = (episode: number) => (rows?.get(Number(episode)) ?? []).map((r) => ruleEdgeRow(r, inVolumes)).filter((r) => isStoryRow(r) && r.unit === end);
    const sides = [{ at: a, other: b, side: 'ends_on_it' as const }, { at: b, other: a, side: 'starts_on_it' as const }];
    for (const s of sides) {
      const otherSays = saysOf(storyAt(s.other.episode));
      for (const r of storyAt(s.at.episode)) {
        if (r.extent !== 'whole' && r.extent !== 'shortened') continue;
        out.push({ series_id: seriesId, episode: Number(s.at.episode), chapter: end, unit: unitWord(inVolumes), extent: r.extent, side: s.side, other_episode: Number(s.other.episode), other_says: otherSays });
      }
    }
  }
  return out;
}

/** the rows a rule would put right by line 22, over every walked series: by series id (code point), then episode, then
 * chapter, the earlier side first */
export function neighborsShareWholeOf(indexes: ReadonlyMap<string, Pick<CoverageIndex, 'rows' | 'nextRow'>>, rows: RuleRowsBySeries): NeighborShareWhole[] {
  const out: NeighborShareWhole[] = [];
  for (const [sid, index] of indexes) out.push(...neighborsShareWhole(sid, index, rows.get(sid)));
  return out.sort(neighborShareWholeOrder);
}
/** the one order the rows of line 22 are in, in the census and the dry run: series id (code point), episode, chapter,
 * the earlier side first */
export const neighborShareWholeOrder = (x: NeighborShareWhole, y: NeighborShareWhole): number =>
  byCodePoint(x.series_id, y.series_id) || x.episode - y.episode || x.chapter - y.chapter || (x.side === y.side ? 0 : x.side === 'ends_on_it' ? -1 : 1);

const NEIGHBOR_SAYS_WORDS: Record<NeighborSays, string> = { part: 'holds a part of it', whole: 'holds it whole too', 'no row': 'has no row of it' };
export const neighborShareWholeLine = (f: NeighborShareWhole): string =>
  `${f.series_id}: ep ${f.episode} ${f.unit} ${f.chapter} stored ${f.extent}, and the episode ${f.side === 'ends_on_it' ? `ends on it; ep ${f.other_episode} starts on it` : `starts on it; ep ${f.other_episode} ends on it`} and ${NEIGHBOR_SAYS_WORDS[f.other_says]} — two neighbors that share a chapter each hold a part of it (RULES.md line 22)`;

/** where a row's chapter stands in its position: its stored START, its END (both, on a one-chapter position), between
 * them, outside them; or what keeps it from standing anywhere (another work's chapter, no position with an END, a row
 * that names no unit of the position's) */
export type RowWhere = 'at START' | 'at END' | 'at START and END' | 'inside' | 'outside' | 'another work' | 'no position' | 'no unit';
const positionKeyOf = (seriesId: string, episode: number): string => `${seriesId}#${Number(episode)}`;
const whereOf = (r: RuleRow, p: RulePosition | undefined): RowWhere => {
  if (r.work != null && String(r.work).trim() !== '') return 'another work';
  const end = finite(p?.chapter);
  if (!p || end == null) return 'no position';
  const u = ruleEdgeRow(r, sentenceInVolumes(p.chapters_adapted)).unit, start = finite(p.start_chapter);
  if (u == null) return 'no unit';
  if (u === start && u === end) return 'at START and END';
  if (u === start) return 'at START';
  if (u === end) return 'at END';
  return u < end && (start == null || u > start) ? 'inside' : 'outside';
};
const pagesText = (from: number, to: number): string => (from === to ? `p.${from}` : `p.${from}-${to}`);
const blank = (v: unknown): boolean => v == null || String(v).trim() === '';

/** short_showing_unweighted (RULES.md line 21, ruled 2026-12-20): one row, and which of the two reasons */
export type ShortShowingUnweighted = {
  series_id: string; episode: number; chapter: number | null; volume: number | null; work: string | null;
  extent: string; pages: string | null; story_weight: string | null;
  /** no_weight: a short first showing with no weight; weight_without_reason: a weight with no reason in words (no note) */
  reason: 'no_weight' | 'weight_without_reason';
  where: RowWhere;
};

/** short_showing_unweighted (RULES.md line 21: "Every short first showing carries its weight (turning point, carries
 * the story, glimpse) with the reason in words"; a queue, research fills it). Two reasons on one class:
 * (1) no_weight: a first showing (not re-shown), partially_adapted or moved_scene, whose pages are stored and span one
 *     or two (pages_to - pages_from + 1 <= 2; a row with pages_from and no pages_to, or with no pages, is not short by
 *     this test, nor one whose span runs backward), and whose story_weight is empty;
 * (2) weight_without_reason: any row whose story_weight is set and whose note is empty.
 * Each with where its chapter stands in its position (`at START`, `at END`, `inside`, and the words for the rest:
 * RowWhere). By series id (code point), then episode, then the row's list order */
export function shortShowingsUnweighted(positions: readonly RulePosition[], rows: RuleRowsBySeries): ShortShowingUnweighted[] {
  const at = new Map(positions.map((p) => [positionKeyOf(p.series_id, p.episode), p]));
  const out: ShortShowingUnweighted[] = [];
  for (const sid of [...rows.keys()].sort(byCodePoint)) {
    const bySeries = rows.get(sid)!;
    for (const ep of [...bySeries.keys()].sort((x, y) => x - y)) {
      for (const r of bySeries.get(ep)!) {
        const from = finite(r.pages_from), to = finite(r.pages_to);
        const short = !r.reshown && (r.extent === 'partially_adapted' || r.extent === 'moved_scene') && from != null && to != null && to >= from && to - from + 1 <= 2;
        const reason = short && blank(r.story_weight) ? 'no_weight' : !blank(r.story_weight) && blank(r.note) ? 'weight_without_reason' : null;
        if (!reason) continue;
        out.push({
          series_id: sid, episode: Number(ep), chapter: finite(r.chapter), volume: finite(r.volume), work: blank(r.work) ? null : r.work,
          extent: r.extent, pages: from != null && to != null && to >= from ? pagesText(from, to) : from != null ? `p.${from}-` : null,
          story_weight: blank(r.story_weight) ? null : r.story_weight, reason, where: whereOf(r, at.get(positionKeyOf(sid, ep))),
        });
      }
    }
  }
  return out;
}

const rowUnitText = (f: { work: string | null; chapter: number | null; volume: number | null }): string =>
  `${f.work ? `${f.work} ` : ''}${f.chapter != null ? `ch ${f.chapter}` : f.volume != null ? `vol ${f.volume}` : 'no chapter'}`;
export const shortShowingUnweightedLine = (f: ShortShowingUnweighted): string =>
  f.reason === 'no_weight'
    ? `${f.series_id}: ep ${f.episode} ${rowUnitText(f)} ${f.extent} ${f.pages} (${f.where}): a short first showing with no weight (turning point, carries the story, glimpse) — RULES.md line 21; research fills it`
    : `${f.series_id}: ep ${f.episode} ${rowUnitText(f)} ${f.extent}${f.pages ? ` ${f.pages}` : ''} (${f.where}): weight ${f.story_weight} and no reason in words (the note is empty) — RULES.md line 21`;

/** row_outside_run_unplaced (RULES.md line 23, ruled 2026-12-20): one row, and how far outside its position it stands */
export type RowOutsideRun = {
  series_id: string; episode: number;
  /** the row's chapter (or volume, T24) */
  chapter: number; unit: 'ch' | 'vol';
  extent: 'whole' | 'shortened' | 'partially_adapted';
  side: 'below START' | 'above END';
  /** how far outside: START minus the chapter, or the chapter minus END */
  by: number;
  start: number | null; end: number;
};

/** row_outside_run_unplaced (RULES.md line 23: whether a piece is in order or out of place is stored apart from how
 * much of its chapter it is; a queue). A story row (lib/episode-edges.ts#isStoryRow: not re-shown, not a glimpse) whose
 * extent is whole, shortened or partially_adapted (a moved scene says its place in its extent), whose chapter lies
 * below its position's stored START or above its stored END, and whose `placement` is empty: listed with how far
 * outside it stands. A position with no START is judged by its END alone; one with no END, and one with no rows, lists
 * nothing; another work's rows name no chapter of the series. Wider than edge_beyond_rows (two or more beyond an edge,
 * lib/census-checks.ts#edgesOffRows), which stays as it is: a row one chapter outside is listed here. By series id
 * (code point), then episode, then the row's list order */
export function rowsOutsideRunUnplaced(positions: readonly RulePosition[], rows: RuleRowsBySeries): RowOutsideRun[] {
  const out: RowOutsideRun[] = [];
  const sorted = [...positions].sort((a, b) => byCodePoint(a.series_id, b.series_id) || Number(a.episode) - Number(b.episode));
  for (const p of sorted) {
    const end = finite(p.chapter), start = finite(p.start_chapter);
    const own = rows.get(p.series_id)?.get(Number(p.episode));
    if (end == null || !own?.length) continue;
    const inVolumes = sentenceInVolumes(p.chapters_adapted);
    for (const r of own) {
      const e = ruleEdgeRow(r, inVolumes);
      if (!isStoryRow(e) || !blank(r.placement)) continue;
      if (r.extent !== 'whole' && r.extent !== 'shortened' && r.extent !== 'partially_adapted') continue;
      const u = e.unit!;
      const side = start != null && u < start ? 'below START' : u > end ? 'above END' : null;
      if (!side) continue;
      out.push({ series_id: p.series_id, episode: Number(p.episode), chapter: u, unit: unitWord(inVolumes), extent: r.extent, side, by: side === 'below START' ? apart(start!, u) : apart(u, end), start, end });
    }
  }
  return out;
}
export const rowOutsideRunLine = (f: RowOutsideRun): string =>
  `${f.series_id}: ep ${f.episode} ${f.unit} ${f.chapter} ${f.extent}, ${f.by} ${f.side} ${f.unit} ${f.side === 'below START' ? f.start : f.end}, and no placement stored — in order or out of place is stored apart from its extent (RULES.md line 23)`;

/** continue_hand_set (RULES.md line 12, ruled 2026-12-20): the count, its buckets, and the lines the census prints */
export type HandSetCensus = {
  counts: ReleasePlan['counts'];
  /** the lines printed above the rows: the count and its breakdown */
  head: string[];
  /** one line every hand-set row: the rows not equal first (differs, stands_by_ruling, not_walked, each by position),
   * then the equal ones, so the class counts every hand-set row and its printed lines name only those not equal */
  lines: string[];
  /** how many lines name a row that is not equal: the lines the census prints by default */
  named: number;
};
const handPoint = (r: ReleaseRow): string => (r.stored.continue_chapter == null ? 'no value' : `${r.unit === 'vol' ? 'vol ' : ''}${r.stored.continue_chapter} [${r.stored.continue_kind ?? 'no kind'}]`);
const handWalk = (r: ReleaseRow): string => `${r.unit === 'vol' ? 'vol ' : ''}${r.walk!.value} [${r.walk!.kind}]${r.walk!.stored ? '' : ' (END + 1, not stored)'}`;
export const handSetLine = (r: ReleaseRow): string => {
  const at = `${r.series_id}: ep ${r.episode} hand-set ${handPoint(r)}`;
  if (r.bucket === 'differs') return `${at} differs: the walk says ${handWalk(r)} — the rows or the rule are put right (RULES.md line 12)`;
  if (r.bucket === 'stands_by_ruling') return `${at} stands by ${RULING_WORDS[r.ruling!]}: the walk says ${handWalk(r)} — a named question once the equal ones are released (RULES.md line 12)`;
  if (r.bucket === 'not_walked') return `${at} not walked: ${NOT_WALKED_WORDS[r.why!]} (RULES.md line 12)`;
  return `${at} equal to the walk: released, the healer owns it (RULES.md line 12)`;
};

/** continue_hand_set (RULES.md line 12: no continue point is set by hand; a listing while the release has not run).
 * Every chapter_anchors row whose continue_source is `manual`, sorted by the release plan
 * (lib/continue-plans.ts#planContinueReleases) into its buckets, equal, differs, stands_by_ruling and not_walked,
 * over the audit's OWN walk: `audited` is walkFromInput(input, 'audit'), narrowed here to the series the healer walks
 * (lib/continues.ts#walkedInScope 'healer'), since a series' walk is the same in either scope and the release plan is
 * the healer's. No second walk, no second derivation: the buckets are the dry run's for the same input */
export function continueHandSet(
  input: Pick<WalkInput, 'series' | 'anchors' | 'types'>,
  audited: { walks: ReadonlyMap<string, WalkResult>; indexes: ReadonlyMap<string, CoverageIndex> },
  ruled: (seriesId: string, episode: number) => CuratedContinueRuling | undefined = ruledContinue,
): HandSetCensus {
  const inScope = new Set(input.series.filter((s) => walkedInScope(s, 'healer')).map((s) => s.id));
  const walks = new Map<string, WalkResult>();
  for (const a of input.anchors) {
    if (!inScope.has(a.series_id)) continue;
    const w = audited.walks.get(walkKey(a.series_id, a.episode));
    if (w) walks.set(walkKey(a.series_id, a.episode), w);
  }
  const indexes = new Map([...audited.indexes].filter(([sid]) => inScope.has(sid)));
  const plan = planContinueReleases(input, { walks, indexes }, ruled);
  const notEqual = (['differs', 'stands_by_ruling', 'not_walked'] as const).flatMap((b) => plan.rows.filter((r) => r.bucket === b));
  const equal = plan.rows.filter((r) => r.bucket === 'equal');
  const c = plan.counts;
  return {
    counts: c,
    head: [
      `hand-set ${c.manual}: equal ${c.equal}, differs ${c.differs}, stands by a ruling ${c.stands_by_ruling}, not walked ${c.not_walked} (the release plan, lib/continue-plans.ts#planContinueReleases)`,
      `the ${notEqual.length} not equal are named; the ${equal.length} equal follow them (--full=continue_hand_set)`,
    ],
    lines: [...notEqual, ...equal].map(handSetLine),
    named: notEqual.length,
  };
}

/** the annotation kinds that say an episode holds a PART of the chapters they name (the walk reads them so,
 * lib/coverage.ts#buildCoverage), and the one that says it holds them whole, cut (abridged) */
export const ANNOTATION_SAYS_PART: ReadonlySet<string> = new Set(['partial', 'graft', 'recap']);
export const ANNOTATION_SAYS_ABRIDGED = 'abridged';

/** annotation_against_row (T28; RM78 step 4 piece 5, 2026-12-20): one chapter an annotation and its row disagree on */
export type AnnotationAgainstRow = {
  series_id: string; episode: number; chapter: number; unit: 'ch' | 'vol';
  /** the annotation's kind: partial, graft or recap (says a part), or abridged (says whole, cut) */
  annotation: string;
  /** the row's stored extent, and what it says as the walk reads it (a row inside a volume, T24, is a part of it) */
  extent: string;
  says: 'whole' | 'shortened' | 'a part';
  certainty: string | null;
  where: RowWhere;
};

/** annotation_against_row (T28; a queue: research settles each row, the count is the size of that work). For every
 * episode that has rows and every annotation on it of kind partial, graft or recap: each chapter it names (read by the
 * walk's own reader, lib/coverage.ts#annotationChapters; each row read by the walk's own, readChapterRows: a fractional
 * row is its own unit, as the walk reads it, and on a position in volumes a row naming a chapter is a part of its volume)
 * whose story row in that episode says whole or shortened (`says
 * partial, row says whole`); and for every abridged annotation, each chapter it names whose story row says
 * partially_adapted (`says abridged, row says a part`). With the row's certainty and where the chapter stands
 * (RowWhere: at END, at START, inside, ...). Not listed: a chapter the episode has no row for; a re-shown, glimpse or
 * moved-scene row (lib/episode-edges.ts#isStoryRow); another work's rows; an annotation of another kind. One entry a
 * conflict, by series id (code point), episode, chapter, then the annotation's kind */
export function annotationsAgainstRows(
  positions: readonly RulePosition[],
  annotations: readonly (CoverageAnnotation & { series_id: string })[],
  rows: RuleRowsBySeries,
): AnnotationAgainstRow[] {
  const at = new Map(positions.map((p) => [positionKeyOf(p.series_id, p.episode), p]));
  const seen = new Set<string>();
  const out: AnnotationAgainstRow[] = [];
  for (const a of annotations) {
    const part = ANNOTATION_SAYS_PART.has(a.kind), abridged = a.kind === ANNOTATION_SAYS_ABRIDGED;
    if (!part && !abridged) continue;
    const own = rows.get(a.series_id)?.get(Number(a.episode));
    if (!own?.length) continue;
    const p = at.get(positionKeyOf(a.series_id, a.episode));
    const inVolumes = sentenceInVolumes(p?.chapters_adapted);
    const named = new Set(annotationChapters(a.chapters));
    own.forEach((r, i) => {
      // the row as the walk reads it (lib/coverage.ts#readChapterRows): its unit, and whole, shortened or a part
      const e = readChapterRows([{ ...r, first_episode: r.first_episode ?? null }], inVolumes)[0];
      if (!e || !named.has(e.unit)) return;
      const conflict = part ? e.kind === 'whole' || e.kind === 'shortened' : e.kind === 'part';
      const key = `${a.series_id}#${a.episode}#${i}#${a.kind}`;
      if (!conflict || seen.has(key)) return;
      seen.add(key);
      out.push({ series_id: a.series_id, episode: Number(a.episode), chapter: e.unit, unit: unitWord(inVolumes), annotation: a.kind, extent: r.extent, says: e.kind === 'part' ? 'a part' : e.kind as 'whole' | 'shortened', certainty: r.certainty ?? null, where: whereOf(r, p) });
    });
  }
  return out.sort(annotationAgainstRowOrder);
}
export const annotationAgainstRowOrder = (x: AnnotationAgainstRow, y: AnnotationAgainstRow): number =>
  byCodePoint(x.series_id, y.series_id) || x.episode - y.episode || x.chapter - y.chapter || byCodePoint(x.annotation, y.annotation) || byCodePoint(x.extent, y.extent);
export const annotationAgainstRowLine = (f: AnnotationAgainstRow): string =>
  `${f.series_id}: ep ${f.episode} ${f.unit} ${f.chapter} (${f.where}) says ${f.annotation}, row says ${f.says} (${f.extent}, ${f.certainty ?? 'no certainty'}) — research settles the row (T28)`;

// The census's checks as pure functions (P2: a rule lives in lib, never at its call site; RM58 wave 4a, 2026-12-12).
// audit-ui-truth.ts reads the database and hands the rows here; each function returns the lines a class prints, so a
// case can hold what the class counts without a database. The healer heal-asterisk-review.ts reads the same derivation
// the census's asterisk_unreviewed class reads, so the census's one write could move out of it (RM58 call 12).

import { repeatedSegment } from './note-text';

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
    if (!total || !ss.some((x) => x.manga_status === 'finished')) continue;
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

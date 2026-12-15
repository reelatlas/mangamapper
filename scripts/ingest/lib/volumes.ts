// The ONE volume derivation (P2): an anchor's volume is the boundary table's
// volume for its END chapter (the catalog convention; V1/V2 make the table the
// volume instrument). Every apply script inlined a `volOf` before 2026-09-03;
// the healer re-derives standing rows so anchor_volume_mismatch reads 0.
export type VolumeBound = { volume: number; chapter_start: number; chapter_end: number | null };

export function volumeForChapter(bounds: VolumeBound[], chapter: number): number | null {
  const hit = bounds.find((b) => Number(b.chapter_start) <= chapter && (b.chapter_end == null || chapter <= Number(b.chapter_end)));
  return hit ? Number(hit.volume) : null;
}

/** volumes-backfill's trim (T32): on a closed source (finished or discontinued) with a known total, the rows past the total
 * belong to a sequel or another series sharing the page — trimmed, the last end clamped to the total. An open source keeps
 * every row. Returns the rows kept and how many were trimmed */
export function trimBoundsToTotal<B extends { chapterStart: number; chapterEnd: number | null }>(bounds: B[], totalChapters: number | null, closed: boolean): { bounds: B[]; trimmed: number } {
  if (!totalChapters || !closed) return { bounds, trimmed: 0 };
  const keep = bounds.filter((b) => b.chapterStart <= totalChapters).map((b) => ({ ...b }));
  if (keep.length) {
    const last = keep[keep.length - 1];
    if (last.chapterEnd == null || last.chapterEnd > totalChapters) last.chapterEnd = totalChapters;
  }
  return { bounds: keep, trimmed: bounds.length - keep.length };
}

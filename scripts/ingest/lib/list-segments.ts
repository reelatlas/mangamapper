// The segment readers of a chapters_adapted list: its leading segment, every segment, and the volume a segment written
// in volume space names (T24). The converter (lib/episode-chapters-convert.ts), the walk (lib/coverage.ts) and the
// edges (lib/episode-edges.ts) read them. Moved word for word from lib/sliver.ts on 2026-12-20, when the sliver rule
// retired (RM101's first case); sliver.ts imports them for its retired functions. Pure; volumeUnit's cases are in
// sliver.test.ts.

/** T24 (2026-09-07, the re-zero landing): a segment written in VOLUME space — 'v20 ch 7 (…)', 'v22 ch 2-ch 4', 'v21 prologue' — names its
 * volume; on a novel owner end_chapter / start_chapter carry volume numbers, so the sliver parsers compare on the volume and never read
 * the chapter or range inside it as a page count. null for a chapter-space segment. */
export const volumeUnit = (segment: string): number | null => {
  const m = segment.match(/^v(?:ol\.?|olume)?\s*(\d+)\b/i);
  return m ? Number(m[1]) : null;
};

/** the first comma-separated segment of a chapters_adapted record (commas inside parentheses do not split) */
export const leadingSegment = (chaptersAdapted: string | null | undefined): string =>
  String(chaptersAdapted ?? '').split(/,(?![^()]*\))/)[0]?.trim() ?? '';

/** every comma- or semicolon-separated segment of a chapters_adapted record (separators inside parentheses do not split; ' · ' also separates) */
export const allSegments = (chaptersAdapted: string | null | undefined): string[] =>
  String(chaptersAdapted ?? '').split(/[,;](?![^()]*\))|\s·\s/).map((x) => x.trim()).filter(Boolean);

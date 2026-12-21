// G3: what makes two flags the same finding. ONE derivation (P2), read by the writer that files once per condition
// (lib/anchors.ts#fileFlagByCondition) and by the cleanup that dismisses copies (cleanup-flags.ts). Until 2026-12-21
// the writer keyed on the condition and the cleanup on the kind alone: a finding whose key and kind already held an
// open flag of ANOTHER condition was filed by every heal and dismissed by the same heal (11 flags a run, 324 copies
// from 2026-12-13), and never stood in the open queue.

export const AFG_MISALIGNED_NOTE = 'AFG numbering misaligned — anchors withheld';
export const AFG_CHAPTER_SPACE_NOTE = "AFG chapters exceed this series' own manga space — franchise-continuous numbering suspected; anchors withheld";

/** An event is a record of something done once (anchors removed, a row of another tier overwritten): two of them on one
 *  key are two findings, never a copy. The names are lib/anchors.ts's ANCHORS_REMOVED and ANCHORS_REPLACED. */
export const EVENT_CONDITIONS: ReadonlySet<string> = new Set(['anchors_removed', 'anchors_replaced']);

// Flags filed before the `condition` key (2026-12-12) are read by their note: exact where the note is fixed, by its
// opening words where the writer puts a number, a tier or a type in it. Every open afg flag of 2026-12-21 predates the key.
const LEGACY_NOTES: readonly (readonly [(note: string) => boolean, string])[] = [
  [(n) => n === AFG_MISALIGNED_NOTE, 'afg_numbering_misaligned'],
  [(n) => n === AFG_CHAPTER_SPACE_NOTE, 'afg_chapter_space'],
  [(n) => n.startsWith('continua table heading names a DIFFERENT series'), 'continua_heading'],
  [(n) => n.startsWith('continua frontier and continue-from are wildly apart'), 'continua_gap'],
  [(n) => n.startsWith("continua frontier exceeds this entry's chapter space"), 'continua_space'],
  [(n) => /^AFG continua frontier lands on an? \S+ episode/.test(n), 'continua_episode_type'],
  [(n) => /^continua frontier disagrees with the \S+ anchor at ep [\d.]+ — cross-check finding/.test(n), 'continua_disagrees_curated'],
  [(n) => n.startsWith('AFG continua volume boundary disagrees with the staged (Wikipedia) boundary'), 'continua_boundary'],
  [(n) => n.startsWith('anchors passed the last known volume boundary'), 'volumes_stale'],
];

/** A flag's own condition: its `condition` key, else the condition its note names, else null (a flag of no condition:
 *  fileFlagOnce's kind of flag, one a series key and kind). */
export function conditionOf(detail: Record<string, unknown> | null | undefined): string | null {
  const d = detail ?? {};
  if (typeof d.condition === 'string' && d.condition) return d.condition;
  const note = typeof d.note === 'string' ? d.note : null;
  if (note === null) return null;
  return LEGACY_NOTES.find(([names]) => names(note))?.[1] ?? null;
}

export type FlagIdentityRow = { series_key: string; source: string; kind: string; detail: Record<string, unknown> | null };

/** The key two open flags share when they are one finding, or null when a flag is never a copy (an event).
 *  A flag with a condition: its series key, source, kind and condition, what fileFlagByCondition reads before it files.
 *  A flag with none: its series key and kind, what fileFlagOnce reads (lib/db.ts). The two never meet: a flag with a
 *  condition is not a copy of an older flag without one. */
export function flagIdentity(f: FlagIdentityRow): string | null {
  const condition = conditionOf(f.detail);
  if (condition === null) return `${f.series_key}::${f.kind}`;
  if (EVENT_CONDITIONS.has(condition)) return null;
  return `${f.series_key}::${f.kind}::${f.source}::${condition}`;
}

/** The ids the cleanup dismisses: every open flag whose identity an OLDER open flag already holds. `open` in id order. */
export function duplicateFlagIds(open: readonly (FlagIdentityRow & { id: number })[]): number[] {
  const seen = new Set<string>();
  const dupes: number[] = [];
  for (const f of [...open].sort((a, b) => a.id - b.id)) {
    const key = flagIdentity(f);
    if (key === null) continue;
    if (seen.has(key)) dupes.push(f.id);
    else seen.add(key);
  }
  return dupes;
}

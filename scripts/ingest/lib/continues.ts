// C7 — continue provenance (2026-08-27, the parity-healer gap found closing
// batch 19 wave 2). continue_chapter / continue_kind / continue_note are
// CURATED when an apply script or a ruling wrote them; the healer (then the
// parity healer, history/heal-parity-continues.ts; since 2026-09-07 the
// coverage healer, heal-coverage-continues.ts) fills ABSENT metadata and re-derives only what it wrote itself. Before
// this, nothing on the row said "curated" and the healer converted three
// just-applied continues (tokyo-mew-mew 28, eyeshield-21 43, project-arms
// 43) on the same pass. `continue_source` is the marker:
//   manual — an apply / ruling (never overwritten; the healer may stamp a
//            missing kind only)
//   healer — heal-coverage-continues' own C2 walk (re-derived freely)
//   source — afg-continua's parsed continue-from (re-derived by the source)
// Pure predicates here; the DB write helper is what every apply uses so the
// marker can never be forgotten (P2).
import { isParallelSeries } from './rulings/source-relations';
import type { StoredContinueKind } from './coverage';

export type ContinueSource = 'manual' | 'healer' | 'source';

export type ContinueRow = { continue_chapter?: number | null; continue_kind?: string | null; continue_note?: string | null; continue_source?: ContinueSource | string | null };

/** The healer's own note shapes of 2026-08-25 to 2026-12-13 — used by the migration backfill and the audit's outcome check
 * (C7). Since 2026-12-13 the healer writes the ruled note (lib/coverage.ts#continueNote), which carries no prefix: a
 * stored note still in one of these shapes is recognized until the healer re-derives it. */
export const HEALER_NOTE_PREFIXES = ['parity with anime (Sean C2', 'C3 (Sean 2026-08-25):', 'C2 walk (2026-09-07)'] as const;
export const isHealerNote = (note: string | null | undefined): boolean => HEALER_NOTE_PREFIXES.some((p) => String(note ?? '').startsWith(p));

/** C7: a stored continue the healer must not overwrite (it may stamp an absent kind). */
export const isCuratedContinue = (r: ContinueRow): boolean => r.continue_chapter != null && r.continue_source === 'manual';

/** The C7 outcome the audit lists: a curated continue whose note is the healer's — the healer wrote over it. */
export const curatedOverwritten = (r: ContinueRow): boolean => isCuratedContinue(r) && isHealerNote(r.continue_note);

/** A stored continue no writer claimed — every writer must set the marker (P2). */
export const continueUnprovenanced = (r: ContinueRow): boolean => r.continue_chapter != null && !r.continue_source;

/** C6 (amended 2026-12-13): a stored continue names the walk's reason — open | walk | post_series ('parity' / 'unseen'
 * retired 2026-09-07; 'hole' retired 2026-12-13, read on a stored row, never written) */
export type { StoredContinueKind } from './coverage';
/** 'hole' / 'parity' / 'unseen' stay in the TYPE so the history scripts that once wrote them still compile; the writer refuses them at runtime */
export type CuratedContinue = { chapter: number; kind: StoredContinueKind | 'hole' | 'parity' | 'unseen'; note: string };
/** the kinds retired 2026-09-07, which the retired-kind healer restamps (restampedKind); 'hole' is not among them: a hole
 * value is the old rule's value, so its row is re-derived whole (heal-coverage-continues), never restamped */
export const RETIRED_CONTINUE_KINDS: ReadonlySet<string> = new Set(['parity', 'unseen']);
/** every kind a writer refuses (C6, amended 2026-12-13) */
export const UNWRITTEN_CONTINUE_KINDS: ReadonlySet<string> = new Set([...RETIRED_CONTINUE_KINDS, 'hole']);

/**
 * C6 (amended 2026-09-07), RM58 fix 9: the kind a stored row with a RETIRED kind is brought to, or null when the row is
 * not this rule's to change. A curated row (C7: 'manual' or 'source') stands for the facts its note carries, and C6
 * names its kind `walk`; its value and note are kept. A healer row is not restamped here: heal-coverage-continues
 * re-derives it whole (value, kind, note), and a row it skips (a loose series, A40; no instrument, T25) is left and
 * listed, since a kind with no walk behind it would be a guess (P6). The coverage healer runs first, so a curated row
 * whose value agrees with the walk already has the walk's exact kind.
 */
export function restampedKind(r: ContinueRow): StoredContinueKind | null {
  if (!r.continue_kind || !RETIRED_CONTINUE_KINDS.has(r.continue_kind)) return null;
  if (r.continue_chapter == null) return null;
  return r.continue_source === 'manual' || r.continue_source === 'source' ? 'walk' : null;
}

/** The one way an apply writes a continue: value + kind + note + the 'manual' marker. */
export async function writeCuratedContinue(seriesId: string, episode: number, c: CuratedContinue): Promise<void> {
  if (isParallelSeries(seriesId)) throw new Error(`continue ${seriesId} ep${episode}: a parallel series has no continue point — the manga_only arc is the tail (A46)`);
  if (UNWRITTEN_CONTINUE_KINDS.has(c.kind)) throw new Error(`continue ${seriesId} ep${episode}: kind '${c.kind}' is retired (C6, amended 2026-12-13 — the walk names open | walk | post_series)`);
  const { db } = await import('./db'); // lazy: the predicates above stay pure
  const { error } = await db.from('chapter_anchors').update({ continue_chapter: c.chapter, continue_kind: c.kind, continue_note: c.note.slice(0, 600), continue_source: 'manual' }).eq('series_id', seriesId).eq('episode', episode);
  if (error) throw new Error(`continue ${seriesId} ep${episode}: ${error.message}`);
}

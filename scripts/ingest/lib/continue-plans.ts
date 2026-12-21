// C2 / C7 — what would be written to a continue point, planned in one place (RM78 step 4 piece 6, 2026-12-20; P2).
// THE HEALER'S PLAN (planHealerContinues): the decision heal-coverage-continues.ts made inline, row by row, moved here
// unchanged, so the healer executes it and a dry run reads the same plan. Over what lib/walk-input.ts#readWalkInput
// returned and its walk in the healer's scope (lib/continues.ts#walkFromInput(input, 'healer')), one step a row the
// healer reaches, in the order it reaches them:
//   1. every row of a series the healer does not walk (a loose series, A40; no instrument, T25), in the order read: a
//      healer leftover (lib/coverage.ts#healerLeftoverOffWalk) is CLEARED, all four columns (C7: no walk stands behind
//      it); a curated row, or one that holds nothing, is left;
//   2. every anchored canon / mixed row of a walked series (its index, in episode order):
//      - a CURATED row (continue_source 'manual' with a value, or 'source') is never overwritten (C7): a value that
//        agrees with the walk whose kind is empty or retired (C6: 'parity', 'unseen', 'hole') and is not the walk's is
//        RESTAMPED, the kind alone; one whose value is off the walk is left and counted (continue_offwalk_curated lists
//        it); the rest is left;
//      - a HEALER row (any other) settled with its walk (lib/coverage.ts#healerRowSettled) is left; where the walk
//        stores nothing it is CLEARED, all four; else the walk's value, kind and note are WRITTEN, source 'healer'
//        (continues.ts#healerContinueFor).
// A series neither walked nor in (1) (a mapping_mode left empty with an instrument) and a row outside the walk's index
// (no END, a type that is not canon or mixed) are not reached: no step. Pure: no read, no write, no clock.
import { continueValueAgrees, healerLeftoverOffWalk, healerRowSettled, kindFor, type CoverageAnchor, type CoverageIndex, type WalkResult } from './coverage';
import { healerContinueFor, isCuratedContinue, UNWRITTEN_CONTINUE_KINDS, walkedInScope, walkKey } from './continues';
import { seriesHasInstrument } from './rulings/source-kinds';
import type { WalkInput } from './walk-input';

/** a continue point's four stored columns */
export type ContinueCols = { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null };
/** all four emptied: what a clear writes */
export const CLEARED_CONTINUE: ContinueCols = { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null };

export type HealerAction = 'write' | 'clear' | 'restamp' | 'leave';
export type HealerReason =
  /** write: a healer row whose value, kind or note is not the walk's */
  | 'off_walk'
  /** clear: a healer value where the walk stores nothing (END + 1, nothing to note: the display derives it) */
  | 'walk_stores_nothing'
  /** clear: a healer leftover on a series not walked */
  | 'series_loose' | 'series_no_instrument'
  /** restamp: a curated value that agrees, its kind empty or retired (C6) */
  | 'curated_kind'
  /** leave: a healer row already the walk's */
  | 'settled'
  /** leave: a curated row whose value agrees and whose kind is kept */
  | 'curated_agrees'
  /** leave: a curated row off the walk (C7: listed by the census, never touched) */
  | 'curated_off_walk'
  /** leave: a row on a series not walked that holds no healer value (a curated row, or nothing) */
  | 'not_walked_kept';

/** the walk a step rests on, as the healer's lines print it */
export type StepWalk = Pick<WalkResult, 'end' | 'value' | 'kind' | 'stored' | 'note'>;
export type HealerStep = {
  series_id: string; episode: number; action: HealerAction; reason: HealerReason;
  /** the row's continue as read */
  stored: ContinueCols;
  /** the one UPDATE the healer sends for the row; null on a leave */
  set: Partial<ContinueCols> | null;
  /** the walk; null on a series not walked */
  walk: StepWalk | null;
};
export type HealerPlanCounts = { written: number; cleared: number; restamped: number; curatedOff: number; clearedOffWalk: number };
export type HealerPlan = {
  steps: HealerStep[];
  /** the series in the healer's scope (walkedInScope 'healer'), one with no position counted too */
  series: number;
  /** the rows of the walked series' indexes */
  rowsWalked: number;
  counts: HealerPlanCounts;
};

const colsOf = (r: Partial<ContinueCols>): ContinueCols => ({ continue_chapter: r.continue_chapter ?? null, continue_kind: r.continue_kind ?? null, continue_note: r.continue_note ?? null, continue_source: r.continue_source ?? null });
const stepWalk = (w: WalkResult): StepWalk => ({ end: w.end, value: w.value, kind: w.kind, stored: w.stored, note: w.note });

/** the healer's plan (see the head of this file). `walked` is walkFromInput(input, 'healer') */
export function planHealerContinues(input: Pick<WalkInput, 'series' | 'anchors'>, walked: { walks: ReadonlyMap<string, WalkResult>; indexes: ReadonlyMap<string, CoverageIndex> }): HealerPlan {
  const steps: HealerStep[] = [];
  const counts: HealerPlanCounts = { written: 0, cleared: 0, restamped: 0, curatedOff: 0, clearedOffWalk: 0 };
  const anchorsOf = new Map<string, CoverageAnchor[]>();
  for (const a of input.anchors) anchorsOf.set(a.series_id, [...(anchorsOf.get(a.series_id) ?? []), a]); // in the order read
  // (1) C7 where no walk is made: a loose series (A40) or one with no instrument (T25) keeps no healer value
  for (const s of input.series) {
    if (!(s.mapping_mode === 'loose' || !seriesHasInstrument(s.source_type))) continue;
    for (const row of anchorsOf.get(s.id) ?? []) {
      const stored = colsOf(row);
      if (!healerLeftoverOffWalk(row)) { steps.push({ series_id: s.id, episode: row.episode, action: 'leave', reason: 'not_walked_kept', stored, set: null, walk: null }); continue; }
      steps.push({ series_id: s.id, episode: row.episode, action: 'clear', reason: s.mapping_mode === 'loose' ? 'series_loose' : 'series_no_instrument', stored, set: { ...CLEARED_CONTINUE }, walk: null });
      counts.clearedOffWalk++;
    }
  }
  // (2) the walked series
  const targets = input.series.filter((s) => walkedInScope(s, 'healer'));
  let rowsWalked = 0;
  for (const s of targets) {
    const index = walked.indexes.get(s.id);
    if (!index) continue; // no position on the series
    for (const row of index.rows) {
      rowsWalked++;
      const w = walked.walks.get(walkKey(s.id, row.episode))!;
      const at = { series_id: s.id, episode: row.episode, stored: colsOf(row), walk: stepWalk(w) };
      if (isCuratedContinue(row) || row.continue_source === 'source') {
        // C7: never the healer's to change; C6 (amended): a retired kind, or none, on an agreeing value is restamped
        if (row.continue_chapter != null && continueValueAgrees(row, w) && row.continue_kind !== kindFor(w) && (row.continue_kind == null || UNWRITTEN_CONTINUE_KINDS.has(row.continue_kind))) {
          steps.push({ ...at, action: 'restamp', reason: 'curated_kind', set: { continue_kind: kindFor(w) } });
          counts.restamped++;
        } else if (!continueValueAgrees(row, w)) {
          steps.push({ ...at, action: 'leave', reason: 'curated_off_walk', set: null });
          counts.curatedOff++;
        } else steps.push({ ...at, action: 'leave', reason: 'curated_agrees', set: null });
        continue;
      }
      // C2 / C7: where the walk stores nothing, no healer value stands (lib/coverage.ts#healerRowSettled)
      if (healerRowSettled(row, w)) { steps.push({ ...at, action: 'leave', reason: 'settled', set: null }); continue; }
      if (!w.stored) { steps.push({ ...at, action: 'clear', reason: 'walk_stores_nothing', set: { ...CLEARED_CONTINUE } }); counts.cleared++; continue; }
      steps.push({ ...at, action: 'write', reason: 'off_walk', set: healerContinueFor(w) });
      counts.written++;
    }
  }
  return { steps, series: targets.length, rowsWalked, counts };
}

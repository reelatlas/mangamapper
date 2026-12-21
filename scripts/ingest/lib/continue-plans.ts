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
// THE RELEASE PLAN (planContinueReleases; RULES.md line 12, my ruling of 2026-12-20: no continue point is set by hand):
// every row whose continue_source is 'manual', sorted against the same walk, one bucket a row:
//   - equal: the stored value is the walk's (lib/coverage.ts#continueValueAgrees, the audit's own test: numbers as
//     numbers, in the series' own unit, T24; no value where the walk stores nothing): released, the healer owns it and
//     its next run writes what healerContinueFor says (the walk's kind and note, or all four cleared);
//   - stands_by_ruling: off the walk, and a named ruling holds it today (lib/coverage.ts#curatedStandsByRuling: a
//     named C1, a finale above an unknown, or an entry of lib/rulings/curated-continues.ts#CURATED_CONTINUES);
//   - differs: off the walk and held by nothing (the rows continue_offwalk_curated lists): the row or the rule is put
//     right, and the list comes to me;
//   - not_walked: the walk made no result for the row, and why where the code knows it.
// Pure, as above.
import { continueValueAgrees, curatedStandsByRuling, healerLeftoverOffWalk, healerRowSettled, kindFor, type CoverageAnchor, type CoverageIndex, type RowFacts, type WalkResult } from './coverage';
import { healerContinueFor, isCuratedContinue, UNWRITTEN_CONTINUE_KINDS, walkedInScope, walkKey, type HealerContinue } from './continues';
import { isAnchorSuppressed } from './rulings/anchor-suppressed';
import { ruledContinue, type CuratedContinueRuling } from './rulings/curated-continues';
import { seriesHasInstrument, sourceKindOf } from './rulings/source-kinds';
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

export type ReleaseBucket = 'equal' | 'differs' | 'stands_by_ruling' | 'not_walked';
export const RELEASE_BUCKETS: readonly ReleaseBucket[] = ['equal', 'differs', 'stands_by_ruling', 'not_walked'];
/** why the walk made no result for a row, in the order they are read */
export type NotWalkedWhy =
  /** no series row for the position */
  | 'no_series_row'
  /** a loose series (A40) */
  | 'series_loose'
  /** a mapping_mode left empty: the healer's read leaves it out */
  | 'mapping_mode_empty'
  /** no instrument (T25) */
  | 'no_instrument'
  /** A44: a position-less row ruled so (lib/rulings/anchor-suppressed.ts), no END */
  | 'a44_suppressed'
  /** no END stored */
  | 'no_end'
  /** the episode's type is not canon or mixed: the walk walks those alone */
  | 'not_canon_or_mixed'
  /** none of these: the code does not know */
  | 'unknown';
export type ReleaseRow = {
  series_id: string; episode: number; bucket: ReleaseBucket;
  /** the series' unit (T24): chapters or volumes, as the walk counts */
  unit: 'ch' | 'vol';
  /** the hand-set point as stored */
  stored: { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null };
  /** the episode's stored START and END, and its chapters sentence */
  start_chapter: number | null; chapter: number | null; chapters_adapted: string | null;
  /** the walk's value, kind and note; null on not_walked */
  walk: { value: number; kind: string; stored: boolean; note: string } | null;
  /** equal: what the healer writes on its next run once the row is released (the walk's, or all four cleared) */
  after_release: HealerContinue | null;
  /** equal: the kind, the note, and the value itself (cleared where the walk stores nothing) the healer would change */
  kind_changes: boolean; note_changes: boolean; value_cleared: boolean;
  /** differs and stands_by_ruling: what the walk's facts say */
  facts: Pick<RowFacts, 'partial' | 'skips' | 'unclaimed'> & { stepped_over: RowFacts['steppedOver'] } | null;
  /** stands_by_ruling: which ruling holds it */
  ruling: 'named-c1' | 'finale-above-unknown' | 'ruled' | null;
  /** the entry of CURATED_CONTINUES for the row, where one stands (an equal row's entry retires with the release) */
  curated_entry: Pick<CuratedContinueRuling, 'chapter' | 'kind'> | null;
  /** not_walked: why */
  why: NotWalkedWhy | null;
};
export type ReleasePlan = {
  rows: ReleaseRow[];
  counts: Record<ReleaseBucket, number> & {
    manual: number;
    /** a manual marker with no value: the healer reads such a row as its own (isCuratedContinue needs a value) */
    manual_without_value: number;
    equal_kind_changes: number; equal_note_changes: number; equal_value_cleared: number;
  };
};

/** the words a reason a row was not walked is said in: the dry run's page and the census read these (RM78 step 4
 * piece 5, moved here from lib/dry-continues.ts so the two say it in one set of words) */
export const NOT_WALKED_WORDS: Readonly<Record<NotWalkedWhy, string>> = {
  no_series_row: 'no series row', series_loose: 'a loose series (A40)', mapping_mode_empty: 'mapping mode empty',
  no_instrument: 'no instrument (T25)', a44_suppressed: 'position-less by A44', no_end: 'no END stored',
  not_canon_or_mixed: 'not a canon or mixed episode', unknown: 'the walk made none; the reason is not known',
};
/** the words the ruling a hand-set point stands by is said in */
export const RULING_WORDS: Readonly<Record<NonNullable<ReleaseRow['ruling']>, string>> = { 'named-c1': 'a named C1', 'finale-above-unknown': 'a finale above an unknown', ruled: 'ruled in CURATED_CONTINUES' };

const numOrNull = (v: unknown): number | null => (v == null || !Number.isFinite(Number(v)) ? null : Number(v));
/** series ids by code point, then episode: the one order every report row is in (no locale) */
export const byPosition = (a: { series_id: string; episode: number }, b: { series_id: string; episode: number }): number =>
  (a.series_id < b.series_id ? -1 : a.series_id > b.series_id ? 1 : 0) || a.episode - b.episode;

/** why the healer's walk made no result for a row (the reasons of NotWalkedWhy, in order) */
export function notWalkedWhy(row: Pick<WalkInput['anchors'][number], 'series_id' | 'episode' | 'chapter'>, series: Pick<WalkInput['series'][number], 'mapping_mode' | 'source_type'> | undefined, type: string | null | undefined): NotWalkedWhy {
  if (!series) return 'no_series_row';
  if (series.mapping_mode === 'loose') return 'series_loose';
  if (series.mapping_mode == null) return 'mapping_mode_empty';
  if (!seriesHasInstrument(series.source_type)) return 'no_instrument';
  if (row.chapter == null) return isAnchorSuppressed(row.series_id, row.episode) ? 'a44_suppressed' : 'no_end';
  if (type != null && type !== 'canon' && type !== 'mixed') return 'not_canon_or_mixed';
  return 'unknown';
}

/** the release plan (see the head of this file). `walked` is walkFromInput(input, 'healer'); `ruled` the curated
 * continues ruled in, unless a test hands another. Rows by series, then episode */
export function planContinueReleases(input: Pick<WalkInput, 'series' | 'anchors' | 'types'>, walked: { walks: ReadonlyMap<string, WalkResult>; indexes: ReadonlyMap<string, CoverageIndex> }, ruled: (seriesId: string, episode: number) => CuratedContinueRuling | undefined = ruledContinue): ReleasePlan {
  const seriesOf = new Map(input.series.map((s) => [s.id, s]));
  const typeOf = new Map(input.types.map((t) => [walkKey(t.series_id, Number(t.number)), t.type]));
  const rows: ReleaseRow[] = [];
  for (const a of input.anchors) {
    if (a.continue_source !== 'manual') continue;
    const s = seriesOf.get(a.series_id);
    const w = walked.walks.get(walkKey(a.series_id, a.episode));
    const entry = ruled(a.series_id, a.episode);
    const base: ReleaseRow = {
      series_id: a.series_id, episode: a.episode, bucket: 'not_walked',
      unit: sourceKindOf(s?.source_type ?? null)?.unit === 'volume' ? 'vol' : 'ch',
      stored: { continue_chapter: numOrNull(a.continue_chapter), continue_kind: a.continue_kind ?? null, continue_note: a.continue_note ?? null },
      start_chapter: numOrNull(a.start_chapter), chapter: numOrNull(a.chapter), chapters_adapted: a.chapters_adapted ?? null,
      walk: null, after_release: null, kind_changes: false, note_changes: false, value_cleared: false, facts: null, ruling: null,
      curated_entry: entry ? { chapter: entry.chapter, kind: entry.kind } : null, why: null,
    };
    if (!w) { rows.push({ ...base, why: notWalkedWhy(a, s, typeOf.get(walkKey(a.series_id, a.episode))) }); continue; }
    const walk = { value: w.value, kind: w.kind, stored: w.stored, note: w.note };
    if (continueValueAgrees(a, w)) {
      const after = healerContinueFor(w);
      rows.push({
        ...base, bucket: 'equal', walk, after_release: after,
        kind_changes: (a.continue_kind ?? null) !== after.continue_kind, note_changes: (a.continue_note ?? null) !== after.continue_note,
        value_cleared: a.continue_chapter != null && after.continue_chapter == null,
      });
      continue;
    }
    const facts = { partial: w.facts.partial, skips: w.facts.skips, unclaimed: w.facts.unclaimed, stepped_over: w.facts.steppedOver };
    const ruling = curatedStandsByRuling(a, w, walked.indexes.get(a.series_id) ?? null, entry);
    rows.push({ ...base, bucket: ruling ? 'stands_by_ruling' : 'differs', walk, facts, ruling });
  }
  rows.sort(byPosition);
  const counts: ReleasePlan['counts'] = { equal: 0, differs: 0, stands_by_ruling: 0, not_walked: 0, manual: rows.length, manual_without_value: 0, equal_kind_changes: 0, equal_note_changes: 0, equal_value_cleared: 0 };
  for (const r of rows) {
    counts[r.bucket]++;
    if (r.stored.continue_chapter == null) counts.manual_without_value++;
    if (r.kind_changes) counts.equal_kind_changes++;
    if (r.note_changes) counts.equal_note_changes++;
    if (r.value_cleared) counts.equal_value_cleared++;
  }
  return { rows, counts };
}

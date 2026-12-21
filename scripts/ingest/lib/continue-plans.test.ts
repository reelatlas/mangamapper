// lib/continue-plans.ts — the healer's plan (planHealerContinues: heal-coverage-continues.ts executes it, C2 / C6 / C7),
// RM78 step 4 piece 6, 2026-12-20. Each branch the healer took inline is pinned on a walk the repo's own code makes
// (walkFromInput over a small series), so a change to the walk that moves a fixture's value shows here by name. No
// clock, no database.
import { describe, expect, it } from 'vitest';
import { continueValueAgrees, healerLeftoverOffWalk, healerRowSettled, kindFor } from './coverage';
import { healerContinueFor, isCuratedContinue, UNWRITTEN_CONTINUE_KINDS, walkedInScope, walkFromInput, walkKey } from './continues';
import { CLEARED_CONTINUE, planHealerContinues, type HealerStep } from './continue-plans';
import { ANCHOR_SUPPRESSED } from './rulings/anchor-suppressed';
import { seriesHasInstrument } from './rulings/source-kinds';
import type { WalkAnchor, WalkInput, WalkSeriesRow } from './walk-input';

const S = 'mm-test';
type Cont = Partial<Pick<WalkAnchor, 'continue_chapter' | 'continue_kind' | 'continue_note' | 'continue_source'>>;
const anchor = (series_id: string, episode: number, start: number | null, chapter: number | null, list: string | null, c: Cont = {}): WalkAnchor =>
  ({ series_id, episode, chapter: chapter as number, start_chapter: start, chapters_adapted: list, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'manual', ...c });
const seriesRow = (id: string, o: Partial<WalkSeriesRow> = {}): WalkSeriesRow => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: null, latest_known_chapters: null, ...o });
const inputOf = (series: WalkSeriesRow[], anchors: WalkAnchor[], types: WalkInput['types'] = []): WalkInput => ({ series, anchors, types, annotations: [], chapterRows: new Map() });

/** the walked series: ep 1 to 6, each END + 1 but ep 3, whose END 9 ep 4 starts on (open, C1) */
const mmRows = (c: Record<number, Cont> = {}): WalkAnchor[] => [
  anchor(S, 1, 1, 3, '1-3', c[1]), anchor(S, 2, 4, 6, '4-6', c[2]), anchor(S, 3, 7, 9, '7-9', c[3]),
  anchor(S, 4, 9, 11, '9-11', c[4]), anchor(S, 5, 12, 14, '12-14', c[5]), anchor(S, 6, 15, 16, '15-16', c[6]),
];
const plan = (input: WalkInput) => planHealerContinues(input, walkFromInput(input, 'healer'));
const stepOf = (steps: HealerStep[], sid: string, ep: number) => steps.find((s) => s.series_id === sid && s.episode === ep);

describe('planHealerContinues: one step a row the healer reaches, the branch it took inline', () => {
  const input = inputOf([seriesRow(S)], mmRows({
    1: { continue_chapter: 10, continue_kind: 'walk', continue_note: 'set by hand', continue_source: 'manual' },
    2: { continue_chapter: 5, continue_kind: 'walk', continue_note: null, continue_source: 'healer' },
    3: { continue_chapter: 10, continue_kind: 'walk', continue_note: 'old words', continue_source: 'healer' },
    5: { continue_chapter: 15, continue_kind: 'parity', continue_note: 'by hand', continue_source: 'manual' },
    6: { continue_chapter: 17, continue_kind: 'walk', continue_note: 'afg says 17', continue_source: 'source' },
  }));
  const p = plan(input);
  it('a healer row that moved is written: the walk value, its kind, its note, source healer', () => {
    const st = stepOf(p.steps, S, 3)!;
    expect(st).toMatchObject({ action: 'write', reason: 'off_walk' });
    expect(st.set).toEqual({ continue_chapter: 9, continue_kind: 'open', continue_note: 'Ch 9 partially adapted', continue_source: 'healer' });
    expect(st.set).toEqual(healerContinueFor(walkFromInput(input).walks.get(walkKey(S, 3))!));
    expect(st.stored).toEqual({ continue_chapter: 10, continue_kind: 'walk', continue_note: 'old words', continue_source: 'healer' });
  });
  it('a healer value where the walk stores nothing is cleared, all four columns', () => {
    expect(stepOf(p.steps, S, 2)).toMatchObject({ action: 'clear', reason: 'walk_stores_nothing', set: CLEARED_CONTINUE });
  });
  it('a settled row is left', () => {
    expect(stepOf(p.steps, S, 4)).toMatchObject({ action: 'leave', reason: 'settled', set: null });
  });
  it('a manual row off the walk is left and counted (C7: never overwritten)', () => {
    expect(stepOf(p.steps, S, 1)).toMatchObject({ action: 'leave', reason: 'curated_off_walk', set: null });
    expect(p.counts.curatedOff).toBe(1);
  });
  it('a source row whose value agrees is left', () => {
    expect(stepOf(p.steps, S, 6)).toMatchObject({ action: 'leave', reason: 'curated_agrees', set: null });
  });
  it('a curated row whose value agrees and whose kind is retired is restamped, the kind alone (C6)', () => {
    expect(stepOf(p.steps, S, 5)).toMatchObject({ action: 'restamp', reason: 'curated_kind', set: { continue_kind: 'walk' } });
  });
  it('the counts and the order: the healer\'s summary line', () => {
    expect(p.counts).toEqual({ written: 1, cleared: 1, restamped: 1, curatedOff: 1, clearedOffWalk: 0 });
    expect(p.series).toBe(1);
    expect(p.rowsWalked).toBe(6);
    expect(p.steps.map((s) => s.episode)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('a second run on what the first wrote plans no write (the healer converges in one pass)', () => {
    const after = input.anchors.map((a) => { const st = stepOf(p.steps, a.series_id, a.episode)!; return st.set ? { ...a, ...st.set } : a; });
    const again = plan({ ...input, anchors: after });
    expect(again.steps.filter((s) => s.action !== 'leave')).toEqual([]);
  });
});

describe('planHealerContinues: the series it does not walk', () => {
  const loose = 'loose-one', original = 'original-one', empty = 'empty-mode';
  const input = inputOf([seriesRow(empty, { mapping_mode: null }), seriesRow(loose, { mapping_mode: 'loose' }), seriesRow(original, { source_type: 'original' }), seriesRow(S)], [
    anchor(empty, 1, 1, 3, '1-3', { continue_chapter: 9, continue_kind: 'walk', continue_source: 'healer' }),
    anchor(loose, 1, 1, 3, '1-3', { continue_chapter: 4, continue_kind: null, continue_source: null }),
    anchor(loose, 2, 4, 6, '4-6', { continue_chapter: 8, continue_kind: 'walk', continue_note: 'by hand', continue_source: 'manual' }),
    anchor(loose, 3, 7, 9, '7-9'),
    anchor(original, 1, 1, 3, '1-3', { continue_kind: 'walk', continue_source: 'healer' }),
    ...mmRows(),
  ]);
  const p = plan(input);
  it('a healer leftover on a loose series or one with no instrument is cleared, its reason named (C7)', () => {
    expect(stepOf(p.steps, loose, 1)).toMatchObject({ action: 'clear', reason: 'series_loose', set: CLEARED_CONTINUE, walk: null });
    expect(stepOf(p.steps, original, 1)).toMatchObject({ action: 'clear', reason: 'series_no_instrument', set: CLEARED_CONTINUE });
    expect(p.counts.clearedOffWalk).toBe(2);
  });
  it('a curated row there, and a row holding nothing, are left', () => {
    expect(stepOf(p.steps, loose, 2)).toMatchObject({ action: 'leave', reason: 'not_walked_kept' });
    expect(stepOf(p.steps, loose, 3)).toMatchObject({ action: 'leave', reason: 'not_walked_kept' });
  });
  it('a series with an empty mapping_mode is neither walked nor cleared: no step (the healer never reaches it)', () => {
    expect(p.steps.filter((s) => s.series_id === empty)).toEqual([]);
    expect(p.series).toBe(1);
  });
  it('the series not walked come first, then the walked ones, as the healer ran them', () => {
    const firstWalked = p.steps.findIndex((s) => s.series_id === S);
    expect(p.steps.slice(0, firstWalked).every((s) => s.walk === null)).toBe(true);
    expect(p.steps.slice(firstWalked).every((s) => s.series_id === S)).toBe(true);
  });
});

describe('planHealerContinues: an A44-suppressed row', () => {
  const lone = (e: readonly number[]) => e.find((x) => x > 1 && !e.includes(x - 1) && !e.includes(x + 1));
  const [sid, eps] = Object.entries(ANCHOR_SUPPRESSED).find(([, e]) => lone(e) != null)!;
  const n = lone(eps)!;
  const types = [n - 1, n, n + 1].map((number) => ({ series_id: sid, number, type: 'canon' }));
  // A44: the position-less row holds no END; a stale value on it is out of the walk's reach
  const input = inputOf([seriesRow(sid)], [anchor(sid, n - 1, 1, 3, '1-3'), anchor(sid, n, null, null, null, { continue_chapter: 4, continue_kind: 'walk', continue_source: 'healer' }), anchor(sid, n + 1, 6, 8, '6-8')], types);
  const p = plan(input);
  it('is not reached: no step, nothing written over it', () => {
    expect(stepOf(p.steps, sid, n)).toBeUndefined();
    expect(p.rowsWalked).toBe(2);
  });
  it('its neighbor\'s skip is claimed, since A44 says the episode is not an unmapped one', () => {
    expect(stepOf(p.steps, sid, n + 1)).toMatchObject({ action: 'write', set: { continue_chapter: 9, continue_note: expect.stringMatching(/^Skips ch 4, 5/) } });
  });
});

// heal-coverage-continues.ts as it stood at afe1e77d, its decision transcribed with its writes recorded in place of the
// database: the plan must send the same UPDATEs, in the same order, with the same counts (the move was no behavior change)
function healerBefore(input: WalkInput) {
  const writes: [string, number, Record<string, unknown>][] = [];
  const { walks, indexes } = walkFromInput(input, 'healer');
  const targets = input.series.filter((s) => walkedInScope(s, 'healer'));
  let written = 0, cleared = 0, restamped = 0, curatedOff = 0, rowsWalked = 0, clearedOffWalk = 0;
  const offWalk = input.series.filter((s) => s.mapping_mode === 'loose' || !seriesHasInstrument(s.source_type));
  for (const s of offWalk) for (const row of input.anchors.filter((a) => a.series_id === s.id)) {
    if (!healerLeftoverOffWalk(row)) continue;
    writes.push([s.id, row.episode, { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }]);
    clearedOffWalk++;
  }
  for (const s of targets) {
    const index = indexes.get(s.id);
    if (!index) continue;
    for (const row of index.rows) {
      rowsWalked++;
      const w = walks.get(walkKey(s.id, row.episode))!;
      if (isCuratedContinue(row) || row.continue_source === 'source') {
        if (row.continue_chapter != null && continueValueAgrees(row, w) && row.continue_kind !== kindFor(w) && (row.continue_kind == null || UNWRITTEN_CONTINUE_KINDS.has(row.continue_kind))) { writes.push([s.id, row.episode, { continue_kind: kindFor(w) }]); restamped++; }
        else if (!continueValueAgrees(row, w)) curatedOff++;
        continue;
      }
      if (healerRowSettled(row, w)) continue;
      if (!w.stored) { if (row.continue_chapter == null) continue; writes.push([s.id, row.episode, { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }]); cleared++; continue; }
      writes.push([s.id, row.episode, { continue_chapter: w.value, continue_kind: kindFor(w), continue_note: w.note || null, continue_source: 'healer' }]);
      written++;
    }
  }
  return { writes, counts: { written, cleared, restamped, curatedOff, clearedOffWalk }, series: targets.length, rowsWalked };
}

describe('planHealerContinues against the healer as it stood (afe1e77d)', () => {
  const cases: [string, WalkInput][] = [
    ['the walked series', inputOf([seriesRow(S)], mmRows({
      1: { continue_chapter: 10, continue_kind: 'walk', continue_note: 'set by hand', continue_source: 'manual' },
      2: { continue_chapter: 5, continue_kind: 'walk', continue_source: 'healer' },
      3: { continue_chapter: 10, continue_kind: 'hole', continue_note: 'C2 walk (2026-09-07) old', continue_source: 'healer' },
      4: { continue_chapter: 12, continue_kind: null, continue_source: 'manual' },
      5: { continue_chapter: 15, continue_kind: 'unseen', continue_source: 'source' },
      6: { continue_chapter: null, continue_kind: 'walk', continue_source: 'manual' },
    }))],
    ['finished, every kind of series', inputOf([seriesRow('a-loose', { mapping_mode: 'loose' }), seriesRow(S, { status: 'finished' }), seriesRow('nov', { source_type: 'light_novel', mapping_mode: 'volume' }), seriesRow('vg', { source_type: 'video_game' })], [
      anchor('a-loose', 1, 1, 2, '1-2', { continue_note: 'left', continue_source: 'healer' }),
      ...mmRows({ 6: { continue_chapter: 17, continue_kind: 'walk', continue_source: 'healer' } }),
      anchor('nov', 1, 1, 2, '1-2'), anchor('nov', 2, 3, 4, '3, 4 (part)'), anchor('nov', 3, 4, 5, '4, 5', { continue_chapter: 6, continue_kind: 'walk', continue_source: 'healer' }),
      anchor('vg', 1, 1, 2, '1-2', { continue_chapter: 3, continue_source: 'manual' }), anchor('vg', 2, 3, 4, '3-4', { continue_chapter: 5, continue_kind: 'walk' }),
    ])],
  ];
  for (const [name, input] of cases) it(name, () => {
    const before = healerBefore(input), p = plan(input);
    expect(p.steps.filter((s) => s.set).map((s) => [s.series_id, s.episode, s.set])).toEqual(before.writes);
    expect(p.counts).toEqual(before.counts);
    expect([p.series, p.rowsWalked]).toEqual([before.series, before.rowsWalked]);
  });
});

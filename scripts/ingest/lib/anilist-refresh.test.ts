// G58 (amended 2026-09-06) — the airing writer fix, pure: what a series is resolved from, the queue order, the resolve debt.
import { describe, expect, it } from 'vitest';
import { RESOLVE_HOLDS, refreshNote, resolveDebt, resolveHeld, resolveInputsOf, resolveOrder, tallyResolve } from './anilist-refresh';

describe('resolveInputsOf (G58 — exactly what the resolvers read)', () => {
  it('an AFL-slug series with one ranged component reads its HEAD (resolveSeries)', () => {
    expect(resolveInputsOf({ id: 'one-piece', aflSlug: 'one-piece', headId: 21, comps: [{ anilistId: 21, ranged: true }] })).toEqual({ seriesId: 'one-piece', aflSlug: 'one-piece', inputs: [21], mode: 'afl' });
  });
  it('a stitched series reads its RANGED components only — order-only films never feed aired / totals', () => {
    expect(resolveInputsOf({ id: 'bleach', aflSlug: 'bleach', headId: 269, comps: [{ anilistId: 269, ranged: true }, { anilistId: 116674, ranged: true }, { anilistId: 999, ranged: false }] }).inputs).toEqual([269, 116674]);
    expect(resolveInputsOf({ id: 'bleach', aflSlug: 'bleach', headId: 269, comps: [{ anilistId: 269, ranged: true }, { anilistId: 116674, ranged: true }] }).mode).toBe('volatile');
  });
  it('a seeded series with no AFL page reads its ranged component through the volatile refresh — the daily loop skipped 53 of these before 2026-09-06', () => {
    expect(resolveInputsOf({ id: 'tokyo-babylon', aflSlug: null, headId: 1043, comps: [{ anilistId: 1043, ranged: true }] })).toEqual({ seriesId: 'tokyo-babylon', aflSlug: null, inputs: [1043], mode: 'volatile' });
  });
  it('nothing to read = none (no debt possible)', () => {
    expect(resolveInputsOf({ id: 'x', aflSlug: null, headId: 5, comps: [{ anilistId: 5, ranged: false }] }).mode).toBe('none');
    expect(resolveInputsOf({ id: 'y', aflSlug: 'y', headId: null, comps: [] }).mode).toBe('none');
  });
});

describe('resolveOrder (G58 — airing first, then the oldest resolve, never updated_at)', () => {
  it('airing / upcoming series lead; a never-resolved series is the oldest; ties by id', () => {
    const q = resolveOrder([
      { seriesId: 'finished-old', airing: false, resolvedAt: '2026-09-01T00:00:00Z' },
      { seriesId: 'airing-fresh', airing: true, resolvedAt: '2026-09-06T00:00:00Z' },
      { seriesId: 'finished-never', airing: false, resolvedAt: null },
      { seriesId: 'airing-old', airing: true, resolvedAt: '2026-08-30T00:00:00Z' },
      { seriesId: 'b-same', airing: false, resolvedAt: '2026-09-01T00:00:00Z' },
    ]);
    expect(q.map((x) => x.seriesId)).toEqual(['airing-old', 'airing-fresh', 'finished-never', 'b-same', 'finished-old']);
  });
});

describe('resolveDebt (G58 — content_hash ≠ resolved_hash past a day)', () => {
  const now = new Date('2026-09-06T12:00:00Z');
  it('a staged structure the row was not resolved from is a debt once it is older than the daily run\'s reach', () => {
    expect(resolveDebt([{ anilistId: 21, contentHash: 'b', resolvedHash: 'a', changedAt: '2026-09-03T08:34:00Z', heldReason: null, heldHash: null }], now)).toHaveLength(1);
    expect(resolveDebt([{ anilistId: 21, contentHash: 'b', resolvedHash: null, changedAt: null, heldReason: null, heldHash: null }], now)).toHaveLength(1);
  });
  it("today's change is the daily run's to clear — not yet a debt; equal hashes never are", () => {
    expect(resolveDebt([{ anilistId: 21, contentHash: 'b', resolvedHash: 'a', changedAt: '2026-09-06T08:10:00Z', heldReason: null, heldHash: null }], now)).toHaveLength(0);
    expect(resolveDebt([{ anilistId: 21, contentHash: 'a', resolvedHash: 'a', changedAt: '2026-09-01T00:00:00Z', heldReason: null, heldHash: null }], now)).toHaveLength(0);
  });
});

describe('the resolve holds (G58 amended 2026-12-19, RM99 — a hold is recorded, not debt)', () => {
  const now = new Date('2026-12-19T12:00:00Z');
  const past = '2026-12-12T08:10:00Z'; // a week before the case's now: past the grace
  it('a row held on its present content is not debt and is held', () => {
    const row = { anilistId: 1, contentHash: 'b', resolvedHash: 'a', changedAt: past, heldReason: 'sparse_classification', heldHash: 'b' };
    expect(resolveDebt([row], now)).toHaveLength(0);
    expect(resolveHeld([row])).toEqual([row]);
  });
  it('a row held on older content is debt once past the grace, and is not held', () => {
    const row = { anilistId: 2, contentHash: 'c', resolvedHash: 'a', changedAt: past, heldReason: 'empty_page', heldHash: 'b' };
    expect(resolveDebt([row], now)).toEqual([row]);
    expect(resolveHeld([row])).toHaveLength(0);
  });
  it('a row resolved after a hold (the hold cleared) is neither', () => {
    const row = { anilistId: 3, contentHash: 'b', resolvedHash: 'b', changedAt: past, heldReason: null, heldHash: null };
    expect(resolveDebt([row], now)).toHaveLength(0);
    expect(resolveHeld([row])).toHaveLength(0);
  });
  it('a row never held and unresolved past the grace is debt, as before', () => {
    const row = { anilistId: 4, contentHash: 'b', resolvedHash: 'a', changedAt: past, heldReason: null, heldHash: null };
    expect(resolveDebt([row], now)).toEqual([row]);
    expect(resolveHeld([row])).toHaveLength(0);
  });
  it('the four holds, in the order the note counts them', () => {
    expect(RESOLVE_HOLDS).toEqual(['page_not_staged', 'empty_page', 'adoption_held', 'sparse_classification']);
  });
  it('a held series is not counted as resolved; any other outcome is', () => {
    const held: string[] = [];
    let resolved = 0;
    resolved += tallyResolve(held, 'shaman-king', { held: 'empty_page' });
    resolved += tallyResolve(held, 'one-piece', { });
    resolved += tallyResolve(held, 'bleach', undefined); // the stitched refresh returns nothing to read
    expect(resolved).toBe(2);
    expect(held).toEqual(['shaman-king: empty_page']);
  });
  it('the note with no hold', () => {
    expect(refreshNote({ dryRun: false, resolved: 3, held: [], queued: 3, airing: 1, deferred: 0, errors: [] })).toBe('anilist refresh (G58): 3 series re-resolved, 0 held by rule, of 3 queued (1 airing first)');
  });
  it('the note counts the holds by reason in the fixed order, the deferred and the error clauses as they stand', () => {
    const held = ['yu-gi-oh-vrains: sparse_classification', 'shaman-king: empty_page', 'ranking-of-kings: page_not_staged', 'den-noh-coil: sparse_classification'];
    expect(refreshNote({ dryRun: false, resolved: 2, held, queued: 7, airing: 0, deferred: 1, resolveBudget: 40, timeBudgetMs: 110000, errors: ['x: boom'] })).toBe(
      'anilist refresh (G58): 2 series re-resolved, 4 held by rule, of 7 queued (0 airing first); held: page_not_staged ×1, empty_page ×1, sparse_classification ×2; 1 DEFERRED to the next run (budget 40 / 110000 ms); 1 error(s): x: boom',
    );
  });
});

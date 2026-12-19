// G58 (amended 2026-09-06) — the airing writer fix, pure: what a series is resolved from, the queue order, the resolve debt.
// RM99 (2026-12-19): the holds, pure (holdStands, the note), then the loop itself over an in-memory database, the
// resolver's outcomes given by the case. No clock: every `now` is the case's.
import { describe, expect, it, vi } from 'vitest';
import type { AniListMedia } from './anilist';
import { FakeDb } from './fixtures/fake-db';
import { HOLD_FRESH_MS, RESOLVE_HOLDS, holdStands, holdsCensus, refreshAniList, refreshNote, resolveDebt, resolveInputsOf, resolveOrder, tallyResolve } from './anilist-refresh';

const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb, media: [] as unknown[], outcomes: {} as Record<string, { held?: string } | Error>, calls: [] as string[] }));
// the loop's walks name no order (the live selectAll pages them by range); the stand-in's guard is for the writers' walks
vi.mock('./db', async () => {
  const m = (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake);
  return { ...m, selectAll: (t: string, c: string, apply?: (q: unknown) => unknown) => m.selectAll(t, c, (q: { ordered: boolean }) => { const r = (apply ? apply(q) : q) as { ordered: boolean }; r.ordered = true; return r; }), startRun: async () => 1, finishRun: async () => {} };
});
vi.mock('./anilist', async (orig) => ({ ...(await orig<typeof import('./anilist')>()), mediaByIds: async () => h.media }));
vi.mock('./resolve', () => ({
  aniListHash: (m: { id: number }) => `h${m.id}`,
  stageAniList: async () => 'unchanged',
  refreshStitchedVolatile: async (id: string) => { h.calls.push(id); },
  resolveSeries: async (_run: number, slug: string) => { h.calls.push(slug); const o = h.outcomes[slug]; if (o instanceof Error) throw o; return { episodes: 0, flagged: false, ...o }; },
}));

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
    expect(resolveDebt([{ anilistId: 21, contentHash: 'b', resolvedHash: 'a', changedAt: '2026-09-03T08:34:00Z' }], now)).toHaveLength(1);
    expect(resolveDebt([{ anilistId: 21, contentHash: 'b', resolvedHash: null, changedAt: null }], now)).toHaveLength(1);
  });
  it("today's change is the daily run's to clear — not yet a debt; equal hashes never are", () => {
    expect(resolveDebt([{ anilistId: 21, contentHash: 'b', resolvedHash: 'a', changedAt: '2026-09-06T08:10:00Z' }], now)).toHaveLength(0);
    expect(resolveDebt([{ anilistId: 21, contentHash: 'a', resolvedHash: 'a', changedAt: '2026-09-01T00:00:00Z' }], now)).toHaveLength(0);
  });
});

describe('holdStands (G58 amended 2026-12-19, RM99 — a hold not renewed in two days is debt again)', () => {
  const now = new Date('2026-12-19T08:10:00.000Z');
  const at = (ms: number) => ({ aflSlug: 'made-up-show', reason: 'page_alias', heldAt: new Date(now.getTime() - ms).toISOString(), firstHeldAt: '2026-12-01T08:10:00.000Z' });
  it('stands at the limit, exactly two days old', () => {
    expect(holdStands(at(HOLD_FRESH_MS), now)).toBe(true);
  });
  it('does not stand a second past it', () => {
    expect(holdStands(at(HOLD_FRESH_MS + 1000), now)).toBe(false);
  });
  it('does not stand with no hold', () => {
    expect(holdStands(undefined, now)).toBe(false);
    expect(holdStands(null, now)).toBe(false);
  });
  it('the four holds, in the order the note counts them', () => {
    expect(RESOLVE_HOLDS).toEqual(['page_alias', 'empty_page', 'adoption_held', 'sparse_classification']);
  });
});

describe('the run note (G58, RM99)', () => {
  it('with no hold', () => {
    expect(refreshNote({ dryRun: false, resolved: 3, held: [], queued: 3, airing: 1, deferred: 0, errors: [] })).toBe('anilist refresh (G58): 3 series re-resolved, 0 held by rule, of 3 queued (1 airing first)');
  });
  it('counts the holds by reason in the fixed order; the deferred and the error clauses as they stand', () => {
    const held = ['yu-gi-oh-vrains: sparse_classification', 'shaman-king: empty_page', 'ranking-of-kings: page_alias', 'den-noh-coil: sparse_classification'];
    expect(refreshNote({ dryRun: false, resolved: 2, held, queued: 7, airing: 0, deferred: 1, resolveBudget: 40, timeBudgetMs: 110000, errors: ['x: boom'] })).toBe(
      'anilist refresh (G58): 2 series re-resolved, 4 held by rule, of 7 queued (0 airing first); held: page_alias ×1, empty_page ×1, sparse_classification ×2; 1 DEFERRED to the next run (budget 40 / 110000 ms); 1 error(s): x: boom',
    );
  });
  it('a dry run cannot know a hold: its note carries no held clause', () => {
    expect(refreshNote({ dryRun: true, resolved: 3, held: [], queued: 3, airing: 1, deferred: 0, errors: [] })).toBe('dry run (G58): 3 series re-resolved of 3 queued (1 airing first)');
  });
  it('tallyResolve: a held outcome is held, any other is resolved', () => {
    const held: string[] = [];
    expect([tallyResolve(held, 'a', { held: 'empty_page' }), tallyResolve(held, 'b', {}), tallyResolve(held, 'c', undefined)]).toEqual([0, 1, 1]);
    expect(held).toEqual(['a: empty_page']);
  });
});

describe('refreshAniList: the loop counts a hold apart and spends the budget on it (RM99), over an in-memory database', () => {
  // three AFL-slug series, each one head; none resolved from what AniList returns now, so all three are queued, in id order
  const seed = (outcomes: Record<string, { held?: string } | Error>) => {
    h.fake = new FakeDb({
      series: ['a', 'b', 'c'].map((id, i) => ({ id, afl_slug: `${id}-slug`, anilist_id: i + 1 })),
      series_components: ['a', 'b', 'c'].map((id, i) => ({ id: i + 1, series_id: id, anilist_id: i + 1, episode_start: 1 })),
      ingest_anilist_media: [1, 2, 3].map((id) => ({ anilist_id: id, resolved_hash: 'old', resolved_at: null })),
    });
    h.media = [1, 2, 3].map((id) => ({ id, status: 'FINISHED' }) as unknown as AniListMedia);
    h.outcomes = outcomes;
    h.calls = [];
  };
  it('a held result is counted held, never resolved; the note says so', async () => {
    seed({ 'a-slug': { held: 'empty_page' } });
    const r = await refreshAniList({});
    expect(h.calls).toEqual(['a-slug', 'b-slug', 'c-slug']);
    expect(r.resolved).toBe(2);
    expect(r.held).toEqual(['a: empty_page']);
    expect(r.note).toContain('2 series re-resolved, 1 held by rule, of 3 queued');
  });
  it('a hold takes one of the budget\'s slots: with a budget of two, the third series is deferred', async () => {
    seed({ 'a-slug': { held: 'page_alias' } });
    const r = await refreshAniList({ resolveBudget: 2 });
    expect(h.calls).toEqual(['a-slug', 'b-slug']);
    expect(r.deferred).toEqual(['c']);
    expect([r.resolved, r.held.length]).toEqual([1, 1]);
  });
  it('an error stays an error: neither held nor resolved', async () => {
    seed({ 'b-slug': new Error('resolve (b-slug): no staged AFL page') });
    const r = await refreshAniList({});
    expect([r.resolved, r.held.length, r.errors.length]).toEqual([2, 0, 1]);
  });
});

describe('holdsCensus: which series a hold leaves out of debt, and its line, by what was done (RM99)', () => {
  const now = new Date('2026-12-19T08:10:00.000Z');
  const hold = (heldAt: string) => ({ aflSlug: 'made-up-show', reason: 'sparse_classification', heldAt, firstHeldAt: '2026-12-01T08:10:00.000Z' });
  const STANDING = '2026-12-18T08:10:00.000Z'; // one day before the case's now
  const LAPSED = '2026-12-16T08:10:00.000Z'; // three days before
  const afl = { id: 'made-up-series', aflSlug: 'made-up-show', mode: 'afl' as const };
  it('an afl-mode series carrying the slug, its hold standing: left out of debt, retried daily', () => {
    const r = holdsCensus([{ hold: hold(STANDING), series: afl }], now);
    expect([...r.exempt]).toEqual(['made-up-series']);
    expect(r.lines).toEqual(['made-up-series (made-up-show): held: sparse_classification since 2026-12-01, last looked at 2026-12-18 — the resolver retries it daily (G58)']);
  });
  it('an afl-mode series carrying the slug, its hold lapsed: debt again', () => {
    const r = holdsCensus([{ hold: hold(LAPSED), series: afl }], now);
    expect(r.exempt.size).toBe(0);
    expect(r.lines).toEqual(['made-up-series (made-up-show): held: sparse_classification since 2026-12-01, last looked at 2026-12-16 — NOT renewed in two days: its series is debt again']);
  });
  it('a stitched series carrying the slug, its hold standing: exempts nothing', () => {
    const r = holdsCensus([{ hold: hold(STANDING), series: { ...afl, mode: 'volatile' } }], now);
    expect(r.exempt.size).toBe(0);
    expect(r.lines).toEqual(['made-up-series (made-up-show): held: sparse_classification since 2026-12-01, last looked at 2026-12-18 — its series is not resolved by this slug, so this hold exempts nothing']);
  });
  it('a hold on a slug no series carries: exempts nothing', () => {
    for (const series of [null, { ...afl, aflSlug: 'another-show' }]) {
      const r = holdsCensus([{ hold: hold(STANDING), series }], now);
      expect(r.exempt.size).toBe(0);
      expect(r.lines).toEqual(['no series (made-up-show): held: sparse_classification since 2026-12-01, last looked at 2026-12-18 — no series carries this slug, so nothing retries it and it exempts nothing']);
    }
  });
});

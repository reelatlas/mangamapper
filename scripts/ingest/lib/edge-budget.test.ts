// @vitest-environment node
// G58 (RM42, 2026-12-16): the one time budget the page-walking edge runners
// check before each page. The clock is the case's own: no case reads the time.
import { describe, expect, it } from 'vitest';
import { budgetSpent, deferredNote, EDGE_TIME_BUDGET_MS, errorsNote, NOTE_ERROR_CLIP } from './edge-budget';

/**
 * A runner's loop as refresh-afg walks it, on the case's clock: before each
 * page the budget is asked; a page let through runs its whole length.
 */
function walk(pageMs: readonly number[], budgetMs = EDGE_TIME_BUDGET_MS) {
  const t0 = 1_000_000; // any start: only differences are read
  let clock = t0;
  const starts: number[] = [];
  const ends: number[] = [];
  let deferred = 0;
  for (const ms of pageMs) {
    if (budgetSpent(t0, clock, budgetMs)) { deferred++; continue; }
    starts.push(clock - t0);
    clock += ms;
    ends.push(clock - t0);
  }
  return { ran: starts.length, deferred, starts, ends };
}

describe('the edge time budget (G58)', () => {
  it('is 330 s: the 400 s wall clock, less a worst-case page of about 35 s, less margin', () => {
    expect(EDGE_TIME_BUDGET_MS).toBe(330_000);
    expect(EDGE_TIME_BUDGET_MS + 35_000).toBeLessThan(400_000);
  });
  it('25 pages at 10 s each all run', () => {
    const r = walk(Array(25).fill(10_000));
    expect(r.ran).toBe(25);
    expect(r.deferred).toBe(0);
  });
  it('pages of 35 s each stop with pages deferred, and no page starts past the budget', () => {
    const r = walk(Array(25).fill(35_000));
    expect(r.deferred).toBeGreaterThan(0);
    for (const s of r.starts) expect(s).toBeLessThanOrEqual(EDGE_TIME_BUDGET_MS);
    expect(Math.max(...r.ends)).toBeLessThan(400_000);
  });
  it('the deferred count is exact: 10 of 25 run (starts 0 to 315 s), 15 deferred', () => {
    const r = walk(Array(25).fill(35_000));
    expect(r.ran).toBe(10);
    expect(r.deferred).toBe(15);
    expect(r.ran + r.deferred).toBe(25);
    expect(r.starts.at(-1)).toBe(315_000);
  });
  it('a page already started is never cut: one that starts inside the budget runs its whole length past it', () => {
    const r = walk([320_000, 100_000, 10_000, 10_000]);
    expect(r.ran).toBe(2); // the second starts at 320 s, inside the budget, and ends at 420 s
    expect(r.ends[1]).toBe(420_000);
    expect(r.deferred).toBe(2);
  });
  it('the budget is spent only once it is passed, read on the clock it is given', () => {
    expect(budgetSpent(0, EDGE_TIME_BUDGET_MS)).toBe(false);
    expect(budgetSpent(0, EDGE_TIME_BUDGET_MS + 1)).toBe(true);
    expect(budgetSpent(5_000, 5_000 + 100, 50)).toBe(true);
  });
});

describe('the closing note (G58)', () => {
  it('names the deferred count in refresh-afl\'s words, and nothing when none', () => {
    expect(deferredNote(0)).toBe('');
    expect(deferredNote(3)).toBe('; 3 DEFERRED to the next run (G58 time budget 330000 ms)');
  });
  it('names how many pages errored and the first error, clipped', () => {
    expect(errorsNote([])).toBe('');
    expect(errorsNote(['a-slug: HTTP 500'])).toBe('; 1 page errored, the first: a-slug: HTTP 500');
    const long = `b-slug: ${'x'.repeat(300)}`;
    const note = errorsNote([long, 'c-slug: HTTP 404'], 'row');
    expect(note.startsWith('; 2 rows errored, the first: b-slug: ')).toBe(true);
    expect(note.length).toBe('; 2 rows errored, the first: '.length + NOTE_ERROR_CLIP);
  });
});

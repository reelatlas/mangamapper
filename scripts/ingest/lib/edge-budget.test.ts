// @vitest-environment node
// G58 (RM42, 2026-12-16): the one time budget the page-walking edge runners
// check before each page, counted from the worker's boot. The clock is the
// case's own: no case reads the time. How the runners walk their pages under it
// is held in refresh-runners.test.ts, on the runners' own loops.
import { describe, expect, it } from 'vitest';
import {
  budgetSpent, CLOSING_WRITES_ALLOWANCE_MS, deferredNote, EDGE_TIME_BUDGET_MS, EDGE_WALL_CLOCK_MS, errorsNote, NOTE_ERROR_CLIP,
} from './edge-budget';
import { HOST_DELAY_MS } from './http';
import { DEFAULT_TIMEOUT_MS, EDGE_RETRIES } from './request';

describe('the edge time budget (G58)', () => {
  it('a page started at the last moment the budget allows, at its worst, and the closing writes still end inside the wall clock', () => {
    // the worst one page: the host floor waited in full, then one attempt to its timeout (an edge function retries no refusal)
    expect(EDGE_RETRIES).toBe(0);
    const worstPage = HOST_DELAY_MS + DEFAULT_TIMEOUT_MS * (EDGE_RETRIES + 1);
    expect(EDGE_TIME_BUDGET_MS + worstPage + CLOSING_WRITES_ALLOWANCE_MS).toBeLessThanOrEqual(EDGE_WALL_CLOCK_MS);
  });
  it('a 25-page AFG batch at the 10 s host floor fits under the budget: none deferred on an ordinary day', () => {
    // the 25th page starts 24 floors after the first
    expect(24 * HOST_DELAY_MS).toBeLessThanOrEqual(EDGE_TIME_BUDGET_MS);
  });
  it('is spent only once it is passed: a page at exactly the budget still starts, one a millisecond later does not', () => {
    const boot = 1_000_000;
    expect(budgetSpent(boot + EDGE_TIME_BUDGET_MS, boot)).toBe(false);
    expect(budgetSpent(boot + EDGE_TIME_BUDGET_MS + 1, boot)).toBe(true);
  });
  it('counts from the worker\'s boot: a run that starts 100 s after boot defers 100 s sooner', () => {
    const boot = 1_000_000;
    const runStart = boot + 100_000;
    // 230 s into the run is 330 s from boot: the last moment a page may start
    expect(budgetSpent(runStart + EDGE_TIME_BUDGET_MS - 100_000, boot)).toBe(false);
    expect(budgetSpent(runStart + EDGE_TIME_BUDGET_MS - 100_000 + 1, boot)).toBe(true);
  });
  it('a run that starts past the budget has every page deferred', () => {
    const boot = 1_000_000;
    expect(budgetSpent(boot + EDGE_TIME_BUDGET_MS + 1, boot)).toBe(true);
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

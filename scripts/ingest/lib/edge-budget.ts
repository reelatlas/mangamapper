// G58 — the one time budget of the edge runners that walk a batch of pages
// (refresh-afl, refresh-afg, refresh-mu; RM42, 2026-12-16). Before each page a
// runner asks budgetSpent: once the budget is spent, the page is deferred (never
// started; it keeps its old fetched_at, so it leads the next run) and counted in
// the run's closing note. A page already started is never cut.
//
// The budget counts from the worker's boot, as the platform's wall clock does,
// never from the run's own start: a call that lands on a worker already alive
// has less than the whole wall clock, so it defers sooner, never later. The
// runners pass no start time of their own.
//
// What the platform does to a run that outlives it, and how these figures were
// measured, is the ledger record G58 (scripts/ingest/lib/ledger/g.ts).
// refresh-anilist and refresh-discovery keep their own shorter budgets.

/** The platform's wall clock for one worker (Supabase's documented limit, 400 s). */
export const EDGE_WALL_CLOCK_MS = 400_000;

/**
 * What a run still needs after its last page's fetch ends: the page's own writes
 * (a staging upsert, an anchor sync, continua) and the run's closing finishRun.
 * Not measured one by one; refresh-afg's whole run spends 0.4 to 0.9 s of CPU,
 * so 20 s is wide margin for a handful of database round trips.
 */
export const CLOSING_WRITES_ALLOWANCE_MS = 20_000;

/**
 * The latest a page may start, counted from the worker's boot, in ms. The wall
 * clock less one worst-case page (the host floor, the request timeout) and the
 * closing writes, less margin: edge-budget.test.ts holds the sum.
 */
export const EDGE_TIME_BUDGET_MS = 330_000;

/** The worker's boot, as near as code can read it: when this module loaded (a bundle loads it at boot). */
export const WORKER_BOOT_MS = Date.now();

/**
 * True when the budget is spent and the next page is deferred. The clock is the
 * caller's (`now`); `bootAt` and `budgetMs` are a case's, defaulting to the
 * worker's boot and the shared budget, so a case sets the time and never reads it.
 */
export function budgetSpent(now: number, bootAt: number = WORKER_BOOT_MS, budgetMs: number = EDGE_TIME_BUDGET_MS): boolean {
  return now - bootAt > budgetMs;
}

/** The closing note's clause for the pages the budget deferred ('' when none): the words refresh-afl's note has used since G58. */
export function deferredNote(deferred: number, budgetMs: number = EDGE_TIME_BUDGET_MS): string {
  return deferred > 0 ? `; ${deferred} DEFERRED to the next run (G58 time budget ${budgetMs} ms)` : '';
}

/** The longest an error's text runs in a closing note. */
export const NOTE_ERROR_CLIP = 120;

/**
 * The closing note's clause for the pages that errored ('' when none): how many,
 * and the first one's text, clipped. The response body reaches no one since the
 * handler answers before the work ends (lib/cron-auth.ts), so the run's note is
 * where a page error is read.
 */
export function errorsNote(errors: readonly string[], noun = 'page'): string {
  if (errors.length === 0) return '';
  return `; ${errors.length} ${noun}${errors.length === 1 ? '' : 's'} errored, the first: ${errors[0].slice(0, NOTE_ERROR_CLIP)}`;
}

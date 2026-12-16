// G58 — the one time budget of the edge runners that walk a batch of pages
// (refresh-afl, refresh-afg, refresh-mu; RM42, 2026-12-16). Before each page a
// runner asks budgetSpent: once the budget is spent, the page is deferred (never
// started; it keeps its old fetched_at, so it leads the next run) and counted in
// the run's closing note. A page already started is never cut.
//
// What the platform does to a run that outlives it, and how this figure was
// measured, is the ledger record G58 (scripts/ingest/lib/ledger/g.ts): the
// value is the platform's wall clock less one worst-case page, less margin.
// refresh-anilist and refresh-discovery keep their own shorter budgets.

/** The latest a page may start, counted from the run's own start (`t0`), in ms. */
export const EDGE_TIME_BUDGET_MS = 330_000;

/**
 * Pure: true when the budget is spent and the next page is deferred. The clock
 * is the caller's (`now`), so a case sets the time and never reads it.
 */
export function budgetSpent(t0: number, now: number, budgetMs: number = EDGE_TIME_BUDGET_MS): boolean {
  return now - t0 > budgetMs;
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

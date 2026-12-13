// RM67 / RM58 fix 4 — a dry run reaches no write. Every script reaches
// Supabase through the one client of lib/db.ts, so a dry run is held THERE,
// not by each script's own `if (!DRY)`: a process started with --dry-run (a
// script's own argv) or under INGEST_DRY_RUN=1 (what run-roster sets for every
// entry of a dry run) gets a client whose fetch refuses every method but GET
// and HEAD. A PostgREST write (insert and upsert POST, update PATCH, delete
// DELETE, rpc POST) is refused before it leaves the process; supabase-js hands
// the refusal back as the query's `error`, so a script that checks it stops
// and one that ignores it still wrote nothing. Reads are untouched. The edge
// functions (Deno) set neither, so the crons are unchanged.
// Pure (no env read at import), so the roster and the tests use it freely.

export const DRY_RUN_ENV = 'INGEST_DRY_RUN';

// A dry run opens no ingest_runs row (RM58 d-45): startRun hands back this id,
// which no real run has (ids start at 1), and finishRun / fileFlag write nothing.
export const DRY_RUN_ID = 0;

export function isDryRun(argv: readonly string[], dryEnv: string | undefined): boolean {
  return argv.includes('--dry-run') || dryEnv === '1';
}

const READ_METHODS = new Set(['GET', 'HEAD']);

export function readOnlyFetch(base: typeof fetch = (input, init) => fetch(input, init)): typeof fetch {
  return (input, init) => {
    const req = typeof Request !== 'undefined' && input instanceof Request ? input : null;
    const method = (init?.method ?? req?.method ?? 'GET').toUpperCase();
    if (READ_METHODS.has(method)) return base(input, init);
    const where = String(req ? req.url : input).replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    return Promise.reject(new Error(`dry run: ${method} ${where} refused, no write leaves a dry run (RM67)`));
  };
}

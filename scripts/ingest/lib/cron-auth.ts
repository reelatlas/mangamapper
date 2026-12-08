// P41 — the cron gate: a refresh function runs only for a caller that presents
// the shared cron secret, and an UNSET or EMPTY secret refuses every call.
//
// The five edge runners (supabase/functions/_src/refresh-*.ts) each wrap their
// handler in cronHandler; none reads CRON_SECRET itself (P2 — the rule lives
// here, never at a call site). Before 2026-12-08 each carried
//   if (secret && req.headers.get('x-cron-secret') !== secret) return 401
// which is OPEN when the secret is missing: a function deployed without its
// secret ran the whole refresh for any caller on the internet. Fail closed
// (kit testing T15: a value still unset is refused and named, never defaulted).
//
// The one caller is pg_cron → public.invoke_edge_refresh(fn), which sends the
// Vault secret `edge_cron_secret` as the `x-cron-secret` header
// (supabase/migrations/20260823150000_refresh_cron.sql; architecture §5).

/** The header the caller sends, and the function-side env name it must equal. */
export const CRON_SECRET_HEADER = 'x-cron-secret';
export const CRON_SECRET_ENV = 'CRON_SECRET';

export type CronAuth =
  | { ok: true }
  | { ok: false; status: 401 | 503; error: string };

/** Length-independent comparison: no early exit on the first differing character. */
function sameSecret(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/**
 * The decision, pure. `secret` is the function's CRON_SECRET, `header` the
 * caller's x-cron-secret.
 *  - secret unset, empty or blank → 503, every call refused (the function is
 *    misconfigured; nobody can be authorized against nothing).
 *  - header absent or different → 401.
 */
export function checkCronSecret(secret: string | null | undefined, header: string | null | undefined): CronAuth {
  if (typeof secret !== 'string' || secret.trim() === '') {
    return { ok: false, status: 503, error: `${CRON_SECRET_ENV} is not set on this function: every call is refused` };
  }
  if (typeof header !== 'string' || !sameSecret(header, secret)) {
    return { ok: false, status: 401, error: 'unauthorized' };
  }
  return { ok: true };
}

/**
 * Wrap an edge handler in the gate. `getEnv` is the runtime's env reader
 * (`(k) => Deno.env.get(k)`); `work` runs only for an authorized caller.
 */
export function cronHandler(
  getEnv: (key: string) => string | undefined,
  work: (req: Request) => Promise<Response>,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    const auth = checkCronSecret(getEnv(CRON_SECRET_ENV), req.headers.get(CRON_SECRET_HEADER));
    if (auth.ok === false) {
      if (auth.status === 503) console.error(`[cron-auth] ${auth.error}`);
      return new Response(JSON.stringify({ error: auth.error }), {
        status: auth.status,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return work(req);
  };
}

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
// Nothing reads the response body: pg_net stores it in net._http_response and
// the deploy's read-back reads only the status (consolidate skill).
//
// G58 (RM42, 2026-12-16): an authorized call is answered 202 at once and the
// work runs as the platform's background task, EdgeRuntime.waitUntil (Supabase
// docs, "Background Tasks"). A handler that answered only when the work ended
// was answered 504 by the gateway and then retired early, before its run could
// close; the ledger record G58 has the measurements. The run's outcome is read
// from its ingest_runs row and its note, never from the response.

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

/** The platform's hand-over of a background task: `EdgeRuntime.waitUntil` on Supabase's edge runtime. */
export type WaitUntil = (task: Promise<unknown>) => void;

declare const EdgeRuntime: { waitUntil(task: Promise<unknown>): void } | undefined;

/** The edge runtime's waitUntil, read when a call arrives; null where there is none (a unit test, a local run). */
export function edgeWaitUntil(): WaitUntil | null {
  return typeof EdgeRuntime !== 'undefined' && typeof EdgeRuntime?.waitUntil === 'function'
    ? (task) => EdgeRuntime!.waitUntil(task)
    : null;
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/**
 * How every runner says its work failed: each catches its own error and
 * answers a JSON body with `ok: false` and the error's text (status 200); a
 * status of 500 or more is read as a failure too. Read once the work has
 * answered, in the background, where no caller sees the response (G58).
 */
export async function workFailure(res: Response): Promise<string | null> {
  if (!(res instanceof Response)) return null;
  let body: unknown = null;
  try { body = await res.clone().json(); } catch { /* not JSON: only the status speaks */ }
  const said = body && typeof body === 'object' ? (body as { ok?: unknown; error?: unknown }) : null;
  if (res.status >= 500 || said?.ok === false) {
    return `${res.status}${said?.error != null ? `: ${String(said.error).slice(0, 300)}` : ''}`;
  }
  return null;
}

/**
 * Wrap an edge handler in the gate. `getEnv` is the runtime's env reader
 * (`(k) => Deno.env.get(k)`); `work` runs only for an authorized caller.
 *
 * Where the platform has a background task (`waitUntil`, by default the edge
 * runtime's own), an authorized call is answered 202 `{ accepted: true }` at
 * once and `work` is handed over to it, exactly once. A work that throws, or
 * that answers a failure (workFailure), is logged in one line with its error
 * text, never left unhandled or unseen. The request's body is read before the
 * answer, so the work can still read it (refresh-anilist's manual
 * `{ "resolveBudget": N }`). A hand-over that throws is logged and the work is
 * awaited instead. Where there is none, the work is awaited and its response
 * returned, as before. A refused call (401, 503) hands over nothing.
 */
export function cronHandler(
  getEnv: (key: string) => string | undefined,
  work: (req: Request) => Promise<Response>,
  waitUntil?: WaitUntil | null,
): (req: Request) => Promise<Response> {
  return async (req: Request) => {
    const auth = checkCronSecret(getEnv(CRON_SECRET_ENV), req.headers.get(CRON_SECRET_HEADER));
    if (auth.ok === false) {
      if (auth.status === 503) console.error(`[cron-auth] ${auth.error}`);
      return json(auth.status, { error: auth.error });
    }
    const handOver = waitUntil === undefined ? edgeWaitUntil() : waitUntil;
    if (!handOver) return work(req);

    const body = req.method === 'GET' || req.method === 'HEAD' ? null : await req.arrayBuffer();
    const held = new Request(req.url, { method: req.method, headers: req.headers, body });
    const answer = Promise.resolve().then(() => work(held));
    const task = answer.then(
      async (res) => {
        const failure = await workFailure(res);
        if (failure) console.error(`[cron-auth] the background work answered a failure: ${failure}`);
      },
      (err) => { console.error(`[cron-auth] the background work failed: ${String(err).slice(0, 300)}`); },
    );
    try {
      handOver(task);
    } catch (err) {
      // the platform refused the hand-over: the work already started, so it is awaited here, as with no platform
      console.error(`[cron-auth] waitUntil refused the work, awaited instead: ${String(err).slice(0, 300)}`);
      return answer;
    }
    return json(202, { accepted: true });
  };
}

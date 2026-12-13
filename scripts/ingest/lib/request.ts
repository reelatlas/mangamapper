// G16 — the one request function (RM58 call 10 and fix 3, 2026-12-12). Every
// fetch our ingest code sends, in a script or an edge function, goes through
// `request`: it names the client and my contact, takes its turn (the caller's
// pacing runs before every attempt), times out, and reads a refusal as a wait.
//
//  - The User-Agent is `mangaMapper/<version> (ingest; contact: <INGEST_CONTACT>)`.
//    The contact is read from the env name INGEST_CONTACT (`.env.ingest` for a
//    script, the function's secrets for an edge runner), never typed in a file.
//    Unset or blank, no request is sent: `request` throws "INGEST_CONTACT is not
//    set" before the first one (kit testing T15: a value still unset is refused
//    and named, never defaulted).
//  - Every attempt carries a timeout (AbortSignal.timeout).
//  - A 429 or a 503 (or whatever the caller's `refusal` test adds, e.g.
//    MediaWiki's maxlag error) waits Retry-After when the header is there, else
//    DEFAULT_RETRY_AFTER_MS, and tries again up to `retries` times (2 in a
//    script, 0 in an edge function: see defaultRetries). Still refused,
//    or asked to wait longer than `maxWaitMs`, it throws a RefusedError: the
//    caller sees a refusal, never "no data" (P6). A caller that walks a batch
//    stops there; the pages not reached lead its next run.

declare const Deno: { env: { get(k: string): string | undefined } } | undefined;

/** The env name that holds the contact every request carries (`.env.example` names it). */
export const CONTACT_ENV = 'INGEST_CONTACT';
export const CLIENT_NAME = 'mangaMapper';
export const CLIENT_VERSION = '0.1';

// The worst one request can cost: in a script, 3 attempts × 20 s + 2 waits × 60 s = 180 s; in an edge
// function, which waits out no refusal (defaultRetries, below), 1 attempt × 20 s = 20 s.
export const DEFAULT_TIMEOUT_MS = 20_000;
/** the wait when a refusal names none: AniList's own documented minute */
export const DEFAULT_RETRY_AFTER_MS = 60_000;
export const DEFAULT_RETRIES = 2;
export const EDGE_RETRIES = 0;
/** a Retry-After longer than this is not waited out inside one run: the refusal goes back to the caller */
export const DEFAULT_MAX_WAIT_MS = 60_000;
/** the statuses every source means as "not now" */
export const REFUSAL_STATUSES: readonly number[] = [429, 503];

/** The same env reader as lib/db.ts: the edge runtime's Deno.env first, then Node's process.env. */
const readEnv = (k: string): string | undefined =>
  (typeof Deno !== 'undefined' ? Deno.env.get(k) : undefined) ??
  (typeof process !== 'undefined' ? process.env[k] : undefined);

/** The one test the lib uses to tell the edge runtime from a script (lib/db.ts reads its env the same way). */
export const inEdgeFunction = (): boolean => typeof Deno !== 'undefined';

// Inside an edge function the schedule is the retry: a wait there spends the function's wall clock, so the
// first refusal throws at once, the runner stops its batch, and its next scheduled run asks again. A script
// has no wall clock to lose and waits out a refusal DEFAULT_RETRIES times. `opts.retries` overrides either.
export const defaultRetries = (): number => (inEdgeFunction() ? EDGE_RETRIES : DEFAULT_RETRIES);

/** The User-Agent every request carries; throws by name when the contact is unset. */
export function userAgent(contact: string | null | undefined = readEnv(CONTACT_ENV)): string {
  if (typeof contact !== 'string' || contact.trim() === '') {
    throw new Error(`${CONTACT_ENV} is not set: no request is sent without a contact (G16)`);
  }
  return `${CLIENT_NAME}/${CLIENT_VERSION} (ingest; contact: ${contact.trim()})`;
}

/** A source still refusing after the waits: thrown, so no caller can read it as an empty answer. */
export class RefusedError extends Error {
  readonly refused = true;
  constructor(
    readonly url: string,
    readonly status: number,
    readonly attempts: number,
    /** the wait the source last asked for, when it named one */
    readonly retryAfterMs: number | null,
  ) {
    super(`refused: ${status} from ${new URL(url).host} after ${attempts} attempt${attempts === 1 ? '' : 's'}${retryAfterMs != null ? ` (asked to wait ${Math.round(retryAfterMs / 1000)} s)` : ''}`);
    this.name = 'RefusedError';
  }
}

/** Read by its mark, not `instanceof`: a second copy of this module (a bundle, a test's fresh import) makes a second class. */
export const isRefusal = (e: unknown): e is RefusedError =>
  e instanceof Error && e.name === 'RefusedError' && (e as { refused?: unknown }).refused === true;

/** Retry-After as milliseconds: delta-seconds or an HTTP-date (read against `now`); null when absent or unreadable. */
export function retryAfterMs(header: string | null, now: number): number | null {
  if (header == null || header.trim() === '') return null;
  const s = header.trim();
  if (/^\d+$/.test(s)) return Number(s) * 1000;
  const at = Date.parse(s);
  return Number.isFinite(at) ? Math.max(0, at - now) : null;
}

export interface RequestOptions {
  timeoutMs?: number;
  retries?: number;
  defaultRetryAfterMs?: number;
  maxWaitMs?: number;
  /** a refusal beyond REFUSAL_STATUSES, read from the response (MediaWiki's maxlag error arrives as a 200) */
  refusal?: (res: Response) => boolean | Promise<boolean>;
  /** the caller's pacing (a per-host floor, AniList's 2200 ms), run before every attempt, retries included */
  beforeAttempt?: () => Promise<void>;
  /** for a case: the contact, the clock, the wait and the network the function would otherwise read */
  contact?: string | null;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
  fetchImpl?: typeof fetch;
}

const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/**
 * Send one request the polite way. Returns the Response for anything that is
 * not a refusal (a 200, a 304, a 404 are the caller's to read); throws a
 * RefusedError when the source is still refusing, and an Error naming the
 * timeout when an attempt runs past it.
 */
export async function request(url: string, init: RequestInit = {}, opts: RequestOptions = {}): Promise<Response> {
  const ua = userAgent('contact' in opts ? opts.contact : readEnv(CONTACT_ENV));
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const retries = opts.retries ?? defaultRetries();
  const defaultWait = opts.defaultRetryAfterMs ?? DEFAULT_RETRY_AFTER_MS;
  const maxWait = opts.maxWaitMs ?? DEFAULT_MAX_WAIT_MS;
  const now = opts.now ?? Date.now;
  const sleep = opts.sleep ?? realSleep;
  const doFetch = opts.fetchImpl ?? fetch;

  const headers = new Headers(init.headers);
  headers.set('User-Agent', ua);

  for (let attempt = 1; ; attempt++) {
    if (opts.beforeAttempt) await opts.beforeAttempt();
    let res: Response;
    try {
      res = await doFetch(url, { ...init, headers, signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      if (e instanceof Error && (e.name === 'TimeoutError' || e.name === 'AbortError')) {
        throw new Error(`request timed out after ${timeoutMs} ms: ${new URL(url).host}`, { cause: e });
      }
      throw e;
    }
    const refused = REFUSAL_STATUSES.includes(res.status) || (opts.refusal ? await opts.refusal(res) : false);
    if (!refused) return res;

    const asked = retryAfterMs(res.headers.get('retry-after'), now());
    const wait = asked ?? defaultWait;
    if (attempt > retries || wait > maxWait) throw new RefusedError(url, res.status, attempt, asked);
    await res.body?.cancel();
    await sleep(wait);
  }
}

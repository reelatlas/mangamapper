// @vitest-environment node
// P41 — the cron gate. Two layers:
//   1. the decision, pure (checkCronSecret / cronHandler);
//   2. EVERY edge runner under supabase/functions/_src, imported for real with
//      its work mocked: a call with CRON_SECRET unset or empty is refused and
//      the work never starts. Put the old check back in one runner
//      (`if (secret && header !== secret)`) and that runner's case fails here.
import { readdirSync } from 'node:fs';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { checkCronSecret, cronHandler, CRON_SECRET_HEADER } from './cron-auth';

// ── the work every runner would start, mocked: a call that reaches any of
// these is a call the gate let through ───────────────────────────────────────
const work = vi.hoisted(() => ({ started: [] as string[], anilistFails: null as string | null }));

vi.mock('./db', () => {
  // any query chain resolves to an empty, error-free result
  const chain: unknown = new Proxy(function () {}, {
    get: (_t, prop) => (prop === 'then' ? (ok: (v: unknown) => void) => ok({ data: [], error: null, count: 0 }) : chain),
    apply: () => chain,
  });
  return {
    db: chain,
    startRun: vi.fn(async (source: string) => { work.started.push(`startRun:${source}`); return 1; }),
    finishRun: vi.fn(async () => {}),
    selectAll: vi.fn(async () => []),
  };
});
vi.mock('./anilist-refresh', () => ({
  refreshAniList: vi.fn(async () => { work.started.push('refreshAniList'); if (work.anilistFails) throw new Error(work.anilistFails); return {}; }),
}));
vi.mock('./rankings', () => ({
  snapshotRankings: vi.fn(async () => ({ requests: 0, rows: 0, lists: 0, deferred: [] })),
}));
vi.mock('./discovery', () => ({
  stageHalo: vi.fn(async () => ({ requests: 0, staged: 0, deferred: 0, tv: 0, missing: [] })),
}));
vi.mock('./http', () => ({ politeFetch: vi.fn(async () => { throw new Error('no network in this test'); }) }));
vi.mock('./mangaupdates', () => ({
  fetchMuSeries: vi.fn(async () => { throw new Error('no network in this test'); }),
  muHash: vi.fn(() => 'hash'),
}));
vi.mock('./resolve', () => ({ stageAfl: vi.fn(), resolveSeries: vi.fn() }));
vi.mock('./anchors', () => ({ applyContinua: vi.fn(), syncAnchors: vi.fn() }));
vi.mock('./mu-frontier', () => ({ applyMuFrontier: vi.fn(), bestLatestKnown: vi.fn(), crossCheckMangaStatus: vi.fn() }));

const SRC = 'supabase/functions/_src';
const RUNNERS = readdirSync(SRC).filter((f) => f.endsWith('.ts')).map((f) => f.replace(/\.ts$/, '')).sort();

/** What an authorized call starts first, per runner. A runner with no row here fails the roster case below. */
const STARTS: Record<string, string> = {
  'refresh-afg': 'startRun:afg',
  'refresh-afl': 'startRun:afl',
  'refresh-anilist': 'refreshAniList',
  'refresh-discovery': 'startRun:discovery', // RM58 fix 7: each runner's run under its own name (d-7, d-8)
  'refresh-mu': 'startRun:mu',
};

type Handler = (req: Request) => Promise<Response>;

/** Import a runner under a stubbed Deno and hand back the handler it registered. */
async function loadRunner(name: string, env: Record<string, string | undefined>): Promise<Handler> {
  let handler: Handler | undefined;
  vi.stubGlobal('Deno', {
    env: { get: (k: string) => env[k] },
    serve: (h: Handler) => { handler = h; },
  });
  vi.resetModules();
  await import(`../../../supabase/functions/_src/${name}.ts`); // a literal prefix: Vite resolves one variable level only
  if (!handler) throw new Error(`${name} never called Deno.serve`);
  return handler;
}

const call = (headers: Record<string, string> = {}) =>
  new Request('https://edge.test/functions/v1/x', { method: 'POST', headers, body: '{}' });

beforeEach(() => {
  work.started.length = 0;
  work.anilistFails = null;
  vi.stubGlobal('fetch', async () => { throw new Error('no network in this test'); });
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('checkCronSecret (P41 — the decision, pure)', () => {
  it('an unset, empty or blank secret refuses every call — whatever the header says', () => {
    for (const secret of [undefined, null, '', '   ']) {
      for (const header of [undefined, null, '', '   ', 'anything']) {
        const r = checkCronSecret(secret, header);
        expect(r).toMatchObject({ ok: false, status: 503 });
        if (r.ok === false) expect(r.error).toContain('CRON_SECRET is not set');
      }
    }
  });
  it('a set secret refuses a missing or different header with 401', () => {
    for (const header of [undefined, null, '', 's3cret ', 'S3CRET', 's3cre', 's3cretx']) {
      expect(checkCronSecret('s3cret', header)).toEqual({ ok: false, status: 401, error: 'unauthorized' });
    }
  });
  it('a set secret and the same header pass', () => {
    expect(checkCronSecret('s3cret', 's3cret')).toEqual({ ok: true });
  });
});

describe('cronHandler (P41 — the wrapper the runners use)', () => {
  it('refuses with a JSON body that names the cause, and never runs the work', async () => {
    const inner = vi.fn(async () => new Response('ran'));
    const res = await cronHandler(() => undefined, inner)(call({ [CRON_SECRET_HEADER]: 'x' }));
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ error: 'CRON_SECRET is not set on this function: every call is refused' });
    expect(inner).not.toHaveBeenCalled();
  });
  it('runs the work for the caller that presents the secret', async () => {
    const inner = vi.fn(async () => new Response('ran'));
    const res = await cronHandler((k) => (k === 'CRON_SECRET' ? 's3cret' : undefined), inner)(call({ [CRON_SECRET_HEADER]: 's3cret' }));
    expect(await res.text()).toBe('ran');
    expect(inner).toHaveBeenCalledTimes(1);
  });
});

describe('cronHandler hands the work to the platform\'s background task (G58, RM42)', () => {
  const env = (k: string) => (k === 'CRON_SECRET' ? 's3cret' : undefined);
  const authorized = () => call({ [CRON_SECRET_HEADER]: 's3cret' });
  /** a work whose end the case decides */
  function heldWork() {
    let settle!: (r: Response) => void;
    let fail!: (e: unknown) => void;
    const state = { settled: false };
    const inner = vi.fn(() => new Promise<Response>((ok, no) => { settle = ok; fail = no; }).finally(() => { state.settled = true; }));
    return { inner, state, settle: (r: Response) => settle(r), fail: (e: unknown) => fail(e) };
  }

  it('answers 202 { accepted: true } before the work settles', async () => {
    const w = heldWork();
    const tasks: Promise<unknown>[] = [];
    const res = await cronHandler(env, w.inner, (t) => { tasks.push(t); })(authorized());
    expect(res.status).toBe(202);
    expect(await res.json()).toEqual({ accepted: true });
    expect(w.state.settled).toBe(false);
    w.settle(new Response('ran'));
    await tasks[0];
    expect(w.state.settled).toBe(true);
  });
  it('hands the work over exactly once, and starts it exactly once', async () => {
    const inner = vi.fn(async () => new Response('ran'));
    const handOver = vi.fn((t: Promise<unknown>) => { void t; });
    await cronHandler(env, inner, handOver)(authorized());
    expect(handOver).toHaveBeenCalledTimes(1);
    await handOver.mock.calls[0][0];
    expect(inner).toHaveBeenCalledTimes(1);
  });
  it('a work that rejects is caught and logged: the task handed over resolves, nothing is left unhandled', async () => {
    const w = heldWork();
    const tasks: Promise<unknown>[] = [];
    await cronHandler(env, w.inner, (t) => { tasks.push(t); })(authorized());
    w.fail(new Error('the database went away'));
    await expect(tasks[0]).resolves.toBeUndefined();
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('the database went away'));
  });
  it('the work still reads the request\'s body after the answer (refresh-anilist\'s manual resolveBudget)', async () => {
    let read: unknown;
    const tasks: Promise<unknown>[] = [];
    const req = new Request('https://edge.test/functions/v1/x', { method: 'POST', headers: { [CRON_SECRET_HEADER]: 's3cret' }, body: '{"resolveBudget":3}' });
    await cronHandler(env, async (r) => { read = await r.json(); return new Response('ran'); }, (t) => { tasks.push(t); })(req);
    await tasks[0];
    expect(read).toEqual({ resolveBudget: 3 });
  });
  it('a refused call (503 unconfigured, 401 unauthorized) hands nothing over and answers as before', async () => {
    const inner = vi.fn(async () => new Response('ran'));
    const handOver = vi.fn();
    const unconfigured = await cronHandler(() => undefined, inner, handOver)(authorized());
    expect(unconfigured.status).toBe(503);
    const unauthorized = await cronHandler(env, inner, handOver)(call({ [CRON_SECRET_HEADER]: 'wrong' }));
    expect(unauthorized.status).toBe(401);
    expect(await unauthorized.json()).toEqual({ error: 'unauthorized' });
    expect(handOver).not.toHaveBeenCalled();
    expect(inner).not.toHaveBeenCalled();
  });
  it('by default it is the edge runtime\'s own EdgeRuntime.waitUntil, read when the call arrives', async () => {
    const waitUntil = vi.fn();
    const inner = vi.fn(async () => new Response('ran'));
    const handler = cronHandler(env, inner);
    vi.stubGlobal('EdgeRuntime', { waitUntil });
    const res = await handler(authorized());
    expect(res.status).toBe(202);
    expect(waitUntil).toHaveBeenCalledTimes(1);
    await waitUntil.mock.calls[0][0];
    expect(inner).toHaveBeenCalledTimes(1);
  });
  it('a work that answers a failure (ok: false, status 200, as every runner does) is logged with its error, and the 202 kept', async () => {
    const tasks: Promise<unknown>[] = [];
    const failed = async () => new Response(JSON.stringify({ ok: false, error: 'startRun(anilist): connection refused' }), { status: 200 });
    const res = await cronHandler(env, failed, (t) => { tasks.push(t); })(authorized());
    expect(res.status).toBe(202);
    await tasks[0];
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('startRun(anilist): connection refused'));
  });
  it('a work that answers 500 or more is logged too; one that answers ok is not', async () => {
    const tasks: Promise<unknown>[] = [];
    await cronHandler(env, async () => new Response('down', { status: 503 }), (t) => { tasks.push(t); })(authorized());
    await tasks[0];
    expect(console.error).toHaveBeenCalledTimes(1);
    await cronHandler(env, async () => new Response(JSON.stringify({ ok: true, batch: 3 })), (t) => { tasks.push(t); })(authorized());
    await tasks[1];
    expect(console.error).toHaveBeenCalledTimes(1);
  });
  it('a waitUntil that throws: logged, the work awaited once and its response returned, never a throw with the work running', async () => {
    const inner = vi.fn(async () => new Response('ran'));
    const res = await cronHandler(env, inner, () => { throw new Error('waitUntil refused'); })(authorized());
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('ran');
    expect(inner).toHaveBeenCalledTimes(1);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('waitUntil refused'));
  });
  it('with no EdgeRuntime (a unit test, a local run) the work is awaited and its response returned', async () => {
    const inner = vi.fn(async () => new Response('ran', { status: 200 }));
    const res = await cronHandler(env, inner)(authorized());
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('ran');
  });
});

describe('every edge runner is behind the gate (P41)', () => {
  // the first import of a runner pays for the transform of everything it pulls in: on a loaded machine that took
  // 6.4 s against the 5 s a case is allowed (R30 call 15, 2026-12-08). It is paid here, once, with its own allowance,
  // so no case's time measures the import
  beforeAll(async () => {
    await loadRunner(RUNNERS[0], {});
    vi.unstubAllGlobals();
  }, 60_000);
  it('refresh-anilist on the platform: a refresh that fails is logged with its error behind the 202 (it closes no row of its own)', async () => {
    work.anilistFails = 'startRun(anilist): connection refused';
    const tasks: Promise<unknown>[] = [];
    vi.stubGlobal('EdgeRuntime', { waitUntil: (t: Promise<unknown>) => { tasks.push(t); } });
    const handler = await loadRunner('refresh-anilist', { CRON_SECRET: 's3cret' });
    const res = await handler(call({ [CRON_SECRET_HEADER]: 's3cret' }));
    expect(res.status).toBe(202);
    await Promise.all(tasks);
    expect(console.error).toHaveBeenCalledWith(expect.stringContaining('startRun(anilist): connection refused'));
  });
  it('the roster: each runner under _src has a case here', () => {
    expect(RUNNERS.length).toBeGreaterThan(0);
    expect(RUNNERS).toEqual(Object.keys(STARTS).sort());
  });

  describe.each(RUNNERS)('%s', (name) => {
    it('CRON_SECRET unset: a call with no header is refused and no work starts', async () => {
      const handler = await loadRunner(name, {});
      const res = await handler(call());
      expect(res.status).toBe(503);
      expect(work.started).toEqual([]);
    });
    it('CRON_SECRET unset: a call that sends a header is refused too', async () => {
      const handler = await loadRunner(name, {});
      const res = await handler(call({ [CRON_SECRET_HEADER]: 'guess' }));
      expect(res.status).toBe(503);
      expect(work.started).toEqual([]);
    });
    it('CRON_SECRET empty: refused, an empty header does not match it', async () => {
      const handler = await loadRunner(name, { CRON_SECRET: '' });
      const res = await handler(call({ [CRON_SECRET_HEADER]: '' }));
      expect(res.status).toBe(503);
      expect(work.started).toEqual([]);
    });
    it('CRON_SECRET set: a wrong or missing header is 401 and no work starts', async () => {
      const handler = await loadRunner(name, { CRON_SECRET: 's3cret' });
      expect((await handler(call())).status).toBe(401);
      expect((await handler(call({ [CRON_SECRET_HEADER]: 'wrong' }))).status).toBe(401);
      expect(work.started).toEqual([]);
    });
    it('CRON_SECRET set: the caller that presents it starts the work', async () => {
      const handler = await loadRunner(name, { CRON_SECRET: 's3cret' });
      const res = await handler(call({ [CRON_SECRET_HEADER]: 's3cret' }));
      expect(res.status).toBe(200);
      expect(work.started).toContain(STARTS[name]);
    });
  });
});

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
const work = vi.hoisted(() => ({ started: [] as string[] }));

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
  refreshAniList: vi.fn(async () => { work.started.push('refreshAniList'); return {}; }),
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

describe('every edge runner is behind the gate (P41)', () => {
  // the first import of a runner pays for the transform of everything it pulls in: on a loaded machine that took
  // 6.4 s against the 5 s a case is allowed (R30 call 15, 2026-12-08). It is paid here, once, with its own allowance,
  // so no case's time measures the import
  beforeAll(async () => {
    await loadRunner(RUNNERS[0], {});
    vi.unstubAllGlobals();
  }, 60_000);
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

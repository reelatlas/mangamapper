// @vitest-environment node
// The edge runners' own loops, imported for real under a stubbed Deno with the
// database and the sources mocked (the same harness as cron-auth.test.ts).
// G16 (RM58 fix 3): a source still refusing stops the batch.
// G58 (RM42): the shared time budget defers what it cannot start, and the run's note names it and the page errors.
import { readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RefusedError } from './request';
import { EDGE_TIME_BUDGET_MS } from './edge-budget';

const state = vi.hoisted(() => ({
  staged: [] as Record<string, unknown>[],
  afgStaged: [] as Record<string, unknown>[],
  aflStaged: [] as Record<string, unknown>[],
  active: [] as Record<string, unknown>[],
  statuses: [] as string[],
  linked: [] as Record<string, unknown>[],
  startRuns: [] as string[],
  finished: [] as string[],
}));

vi.mock('./db', () => {
  const chainFor = (table: string): unknown => {
    const c: unknown = new Proxy(function () {}, {
      get: (_t, prop) => (prop === 'then'
        ? (ok: (v: unknown) => void) => ok({ data: table === 'ingest_mangaupdates' ? state.staged : table === 'ingest_afg_pages' ? state.afgStaged : table === 'ingest_afl_shows' ? state.aflStaged : [], error: null, count: 0 })
        : c),
      apply: () => c,
    });
    return c;
  };
  return {
    db: { from: (t: string) => chainFor(t) },
    startRun: vi.fn(async (source: string) => { state.startRuns.push(source); return 1; }),
    finishRun: vi.fn(async (_id: number, status: string, _c: unknown, note: string) => { state.statuses.push(status); state.finished.push(note); }),
    selectAll: vi.fn(async (table: string) => (table === 'series' ? state.linked : table === 'source_map' ? state.active : [])),
  };
});
const mu = vi.hoisted(() => ({ fetchMuSeries: vi.fn(), bestLatestKnown: vi.fn(() => 10) }));
vi.mock('./mangaupdates', () => ({ fetchMuSeries: mu.fetchMuSeries, muHash: vi.fn((m: unknown) => m) }));
const http = vi.hoisted(() => ({ politeFetch: vi.fn() }));
vi.mock('./http', () => ({ politeFetch: http.politeFetch }));
vi.mock('./mu-frontier', () => ({ applyMuFrontier: vi.fn(), bestLatestKnown: mu.bestLatestKnown, crossCheckMangaStatus: vi.fn() }));

type Handler = (req: Request) => Promise<Response>;
/** Import a runner (its modules load, the worker's boot is read), run `afterLoad`, then make the cron's call. */
async function runRunner(name: string, afterLoad?: () => void): Promise<Record<string, unknown>> {
  let handler: Handler | undefined;
  vi.stubGlobal('Deno', { env: { get: (k: string) => (k === 'CRON_SECRET' ? 's3cret' : undefined) }, serve: (h: Handler) => { handler = h; } });
  vi.resetModules();
  await import(`../../../supabase/functions/_src/${name}.ts`);
  if (!handler) throw new Error(`${name} never called Deno.serve`);
  afterLoad?.();
  const res = await handler(new Request('https://edge.test/x', { method: 'POST', headers: { 'x-cron-secret': 's3cret' }, body: '{}' }));
  return (await res.json()) as Record<string, unknown>;
}

const OLD = '2000-01-01T00:00:00Z'; // older than any staleness window, whatever day the case runs
const payload = { series_id: 1, title: 't', latest_chapter: 12, status: null, completed: null, type: 'Manga', anime: null };

beforeEach(() => {
  state.staged = [
    { manga_anilist_id: 101, mu_series_id: 1, content_hash: 'old', fetched_at: OLD },
    { manga_anilist_id: 102, mu_series_id: 2, content_hash: 'old', fetched_at: OLD },
  ];
  state.linked = [{ id: 'series-a', status: 'airing', aired_episodes: 1, total_chapters: 50, manga_start_chapter: null, manga_status: null, start_date: null, end_date: null }];
  state.afgStaged = [];
  state.aflStaged = [];
  state.active = [];
  state.statuses.length = 0;
  state.startRuns.length = 0;
  state.finished.length = 0;
  mu.fetchMuSeries.mockReset();
  mu.bestLatestKnown.mockClear();
  http.politeFetch.mockReset();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('refresh-mu', () => {
  it('a refusal from MangaUpdates stops the batch and is said in the run, not read as a missing series (b-38)', async () => {
    mu.fetchMuSeries.mockImplementation(async () => { throw new RefusedError('https://api.mangaupdates.com/v1/series/1', 429, 3, 60_000); });
    const out = await runRunner('refresh-mu');
    expect(mu.fetchMuSeries).toHaveBeenCalledTimes(1);
    expect(out.refused).toBe(true);
    expect(state.finished[0]).toContain('REFUSED by MangaUpdates, 2 rows left for the next run');
  });
  it('latest_known is derived in the series\' ruled chapter space: the series id reaches bestLatestKnown (N35, d-58)', async () => {
    mu.fetchMuSeries.mockResolvedValueOnce(payload).mockResolvedValueOnce(payload);
    await runRunner('refresh-mu');
    expect(mu.bestLatestKnown).toHaveBeenCalled();
    for (const args of mu.bestLatestKnown.mock.calls as unknown[][]) expect(args[3]).toBe('series-a');
  });
  it('opens its run under its own name, not resolve (d-7)', async () => {
    mu.fetchMuSeries.mockResolvedValue(payload);
    await runRunner('refresh-mu');
    expect(state.startRuns).toEqual(['mu']);
  });
  it('an answer goes on to the next row', async () => {
    mu.fetchMuSeries.mockResolvedValue(payload);
    const out = await runRunner('refresh-mu');
    expect(mu.fetchMuSeries).toHaveBeenCalledTimes(2);
    expect(out.refused).toBe(false);
  });
});

/** The case's clock: Date.now reads it, and a fetch moves it on by the page's length. */
function caseClock() {
  const clock = { now: 1_800_000_000_000 };
  vi.spyOn(Date, 'now').mockImplementation(() => clock.now);
  return clock;
}

describe('the shared time budget (G58, RM42)', () => {
  it('refresh-mu: a row past the budget is deferred, never started, and the note counts it', async () => {
    const clock = caseClock();
    mu.fetchMuSeries.mockImplementation(async () => { clock.now += EDGE_TIME_BUDGET_MS + 1; return payload; });
    const out = await runRunner('refresh-mu');
    expect(mu.fetchMuSeries).toHaveBeenCalledTimes(1);
    expect(out.deferred).toBe(1);
    expect(state.finished[0]).toContain('; 1 DEFERRED to the next run (G58 time budget 330000 ms)');
  });
  it('refresh-mu: a row that errored is named in the note, with its error', async () => {
    mu.fetchMuSeries.mockImplementationOnce(async () => { throw new Error('boom'); }).mockResolvedValueOnce(payload);
    await runRunner('refresh-mu');
    expect(state.finished[0]).toContain('; 1 row errored, the first: mu:1: Error: boom');
  });
  it('refresh-afg: pages past the budget are deferred and counted, pages within it run', async () => {
    const clock = caseClock();
    state.linked = []; // afg reads the series for its slugs: none needed on the 304 path
    state.afgStaged = ['p1', 'p2', 'p3', 'p4'].map((slug) => ({ slug, etag: null, last_modified: null, fetched_at: OLD }));
    http.politeFetch.mockImplementation(async () => { clock.now += 200_000; return { status: 304 }; });
    const out = await runRunner('refresh-afg');
    expect(http.politeFetch).toHaveBeenCalledTimes(2); // starts at 0 and 200 s; 400 s is past the budget
    expect(out.deferred).toBe(2);
    expect(state.finished[0]).toBe('edge afg refresh: batch of 4; 2 DEFERRED to the next run (G58 time budget 330000 ms)');
  });
  it('refresh-afg: a page that errored is named in the note', async () => {
    state.linked = [];
    state.afgStaged = [{ slug: 'p1', etag: null, last_modified: null, fetched_at: OLD }];
    http.politeFetch.mockResolvedValue({ status: 500 });
    await runRunner('refresh-afg');
    expect(state.finished[0]).toBe('edge afg refresh: batch of 1; 1 page errored, the first: p1: HTTP 500');
  });
});

const aflPages = (n: number) => {
  state.active = Array.from({ length: n }, (_, i) => ({ afl_slug: `p${i + 1}` }));
  state.aflStaged = Array.from({ length: n }, (_, i) => ({ slug: `p${i + 1}`, etag: null, last_modified: null, fetched_at: OLD, raw: { title: `t${i + 1}` } }));
};
const afgPages = (n: number) => {
  state.linked = [];
  state.afgStaged = Array.from({ length: n }, (_, i) => ({ slug: `p${i + 1}`, etag: null, last_modified: null, fetched_at: OLD }));
};

describe('the shared time budget in refresh-afl, and the worker\'s boot (G58, RM42)', () => {
  it('refresh-afl: pages past the budget are deferred, never fetched, and the note counts them', async () => {
    const clock = caseClock();
    aflPages(4);
    http.politeFetch.mockImplementation(async () => { clock.now += 200_000; return { status: 304 }; });
    const out = await runRunner('refresh-afl');
    expect(http.politeFetch).toHaveBeenCalledTimes(2);
    expect(out.deferred).toBe(2);
    expect(state.finished[0]).toBe('edge afl refresh: batch of 4; 2 DEFERRED to the next run (G58 time budget 330000 ms)');
  });
  it('refresh-afg: a call that lands 100 s after the worker\'s boot defers 100 s sooner', async () => {
    // pages of 100 s: from boot they start at 0, 100, 200, 300 s (four run); from 100 s, at 100, 200, 300 s (three)
    const clock = caseClock();
    afgPages(6);
    http.politeFetch.mockImplementation(async () => { clock.now += 100_000; return { status: 304 }; });
    const onTime = await runRunner('refresh-afg');
    expect(onTime.deferred).toBe(2);
    http.politeFetch.mockClear();
    const late = await runRunner('refresh-afg', () => { clock.now += 100_000; });
    expect(http.politeFetch).toHaveBeenCalledTimes(3);
    expect(late.deferred).toBe(3);
  });
  it('refresh-mu: a call that lands past the budget defers every row and still closes ok, the count in its note', async () => {
    const clock = caseClock();
    mu.fetchMuSeries.mockResolvedValue(payload);
    await runRunner('refresh-mu', () => { clock.now += EDGE_TIME_BUDGET_MS + 1; });
    expect(mu.fetchMuSeries).not.toHaveBeenCalled();
    expect(state.statuses).toEqual(['ok']);
    expect(state.finished[0]).toBe('edge mu refresh: batch of 2; 2 DEFERRED to the next run (G58 time budget 330000 ms)');
  });
  it('refresh-afl: a refusal is named once, as the refusal, never also as a page error', async () => {
    aflPages(3);
    http.politeFetch.mockResolvedValueOnce({ status: 304 }).mockImplementationOnce(async () => { throw new RefusedError('https://h.test/x', 429, 1, null); });
    await runRunner('refresh-afl');
    expect(state.finished[0]).toBe('edge afl refresh: batch of 3; REFUSED by the host, 2 pages left for the next run (G16)');
  });
});

describe('the three page loops read the shared budget and nothing else (G58, P2, P5)', () => {
  const src = (name: string) => readFileSync(`supabase/functions/_src/${name}.ts`, 'utf8');
  it.each(['refresh-afg', 'refresh-afl', 'refresh-mu'])('%s: every budget check is budgetSpent(Date.now()), with no number or start time of its own', (name) => {
    const text = src(name);
    expect(text).toMatch(/import \{[^}]*\bbudgetSpent\b[^}]*\} from '..\/..\/..\/scripts\/ingest\/lib\/edge-budget'/);
    const calls = text.match(/budgetSpent\((?:[^()]|\([^()]*\))*\)/g) ?? [];
    expect(calls.length).toBeGreaterThan(0);
    // one argument, the clock: the start is the worker's boot, read by the lib, so nothing here can move it later
    for (const c of calls) expect(c).toBe('budgetSpent(Date.now())');
    // no time budget of its own: no budget name, no allowance, no figure in the thousands of milliseconds
    expect(text).not.toMatch(/TIME_BUDGET|BUDGET_MS|budgetMs|bootAt|WORKER_BOOT|\b\d{2,3}_?000\b|Date\.now\(\) - t0 >/);
  });
});

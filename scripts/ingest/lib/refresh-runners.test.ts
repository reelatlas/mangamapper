// @vitest-environment node
// The edge runners' own loops, imported for real under a stubbed Deno with the
// database and the sources mocked (the same harness as cron-auth.test.ts).
// G16 (RM58 fix 3): a source still refusing stops the batch.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RefusedError } from './request';

const state = vi.hoisted(() => ({
  staged: [] as Record<string, unknown>[],
  linked: [] as Record<string, unknown>[],
  startRuns: [] as string[],
  finished: [] as string[],
}));

vi.mock('./db', () => {
  const chainFor = (table: string): unknown => {
    const c: unknown = new Proxy(function () {}, {
      get: (_t, prop) => (prop === 'then'
        ? (ok: (v: unknown) => void) => ok({ data: table === 'ingest_mangaupdates' ? state.staged : [], error: null, count: 0 })
        : c),
      apply: () => c,
    });
    return c;
  };
  return {
    db: { from: (t: string) => chainFor(t) },
    startRun: vi.fn(async (source: string) => { state.startRuns.push(source); return 1; }),
    finishRun: vi.fn(async (_id: number, _status: string, _c: unknown, note: string) => { state.finished.push(note); }),
    selectAll: vi.fn(async (table: string) => (table === 'series' ? state.linked : [])),
  };
});
const mu = vi.hoisted(() => ({ fetchMuSeries: vi.fn(), bestLatestKnown: vi.fn(() => 10) }));
vi.mock('./mangaupdates', () => ({ fetchMuSeries: mu.fetchMuSeries, muHash: vi.fn((m: unknown) => m) }));
vi.mock('./mu-frontier', () => ({ applyMuFrontier: vi.fn(), bestLatestKnown: mu.bestLatestKnown, crossCheckMangaStatus: vi.fn() }));

type Handler = (req: Request) => Promise<Response>;
async function runRunner(name: string): Promise<Record<string, unknown>> {
  let handler: Handler | undefined;
  vi.stubGlobal('Deno', { env: { get: (k: string) => (k === 'CRON_SECRET' ? 's3cret' : undefined) }, serve: (h: Handler) => { handler = h; } });
  vi.resetModules();
  await import(`../../../supabase/functions/_src/${name}.ts`);
  if (!handler) throw new Error(`${name} never called Deno.serve`);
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
  state.startRuns.length = 0;
  state.finished.length = 0;
  mu.fetchMuSeries.mockReset();
  mu.bestLatestKnown.mockClear();
});
afterEach(() => {
  vi.unstubAllGlobals();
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

// G61 (2026-12-15): the volatile refresh (refreshStitchedVolatile, the path of a series with no AFL page or more than one
// ranged component) writes the source status from the row's head before it stamps resolved. Before, it wrote none and
// stamped, so Witch Watch and five more stored 'publishing' over a FINISHED or CANCELLED manga and were never queued
// again. The pure patch is read first, then the writer itself over an in-memory database. No clock: the case gives `now`.
import { readFileSync } from 'node:fs';
import { resolve as resolvePath } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AniListMedia } from './anilist';
import { FakeDb } from './fixtures/fake-db';

const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb }));
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake));
const { refreshStitchedVolatile, stagedTotals, stagedTotalsUnstored, stitchedVolatileUpdate } = await import('./resolve');

const MANGA = 500;
const NOW = '2026-12-15T00:00:00.000Z';
/** a staged media; the head carries the manga edge, a later season does not */
const media = (id: number, opts: { manga?: string | null; status?: string } = {}): AniListMedia =>
  ({
    id,
    status: opts.status ?? 'FINISHED',
    episodes: 12,
    nextAiringEpisode: null,
    popularity: 10,
    averageScore: 80,
    trending: 1,
    startDate: { year: 2024, month: 1, day: 1 },
    endDate: { year: 2024, month: 3, day: 1 },
    relations: { edges: opts.manga === undefined ? [] : [{ relationType: 'ADAPTATION', node: { id: MANGA, type: 'MANGA', format: 'MANGA', status: opts.manga, popularity: 5, chapters: 100, volumes: 10 } }] },
  }) as unknown as AniListMedia;

const input = (over: Partial<Parameters<typeof stitchedVolatileUpdate>[0]> = {}) => ({
  seriesId: 'a-series', media: [media(1, { manga: 'FINISHED' }), media(2)], head: media(1, { manga: 'FINISHED' }), mangaAnilistId: MANGA, topEpisode: 0, now: NOW, ...over,
});

describe('stitchedVolatileUpdate: the patch carries the source status (G61)', () => {
  it("writes the head's manga status beside the volatile fields", () => {
    const u = stitchedVolatileUpdate(input());
    expect(u.manga_status).toBe('finished');
    expect(u).toMatchObject({ aired_episodes: 24, total_episodes: 24, status: 'finished', updated_at: NOW });
  });

  it("reads CANCELLED as 'discontinued' and RELEASING as 'publishing'", () => {
    expect(stitchedVolatileUpdate(input({ head: media(1, { manga: 'CANCELLED' }) })).manga_status).toBe('discontinued');
    expect(stitchedVolatileUpdate(input({ head: media(1, { manga: 'RELEASING' }) })).manga_status).toBe('publishing');
  });

  it('leaves the status out where it cannot be told: the stored id off the edges, or no head staged', () => {
    expect('manga_status' in stitchedVolatileUpdate(input({ mangaAnilistId: 9999 }))).toBe(false);
    expect('manga_status' in stitchedVolatileUpdate(input({ head: null }))).toBe(false);
  });

  it("writes 'none' where the row attaches no manga", () => {
    expect(stitchedVolatileUpdate(input({ mangaAnilistId: null })).manga_status).toBe('none');
  });
});

describe('refreshStitchedVolatile: the writer, over an in-memory database (G61)', () => {
  const seed = (row: { anilist_id: number; manga_anilist_id: number | null; manga_status: string }, staged: AniListMedia[], comps = [1, 2]) => {
    h.fake = new FakeDb({
      series: [{ id: 'a-series', ...row }],
      series_components: comps.map((c, i) => ({ id: c, series_id: 'a-series', anilist_id: c, season_order: i + 1, episode_start: i * 12 + 1 })),
      ingest_anilist_media: staged.map((m) => ({ anilist_id: m.id, raw: m, content_hash: `h${m.id}`, resolved_hash: null })),
      episodes: [],
    });
  };
  const stored = () => h.fake.rows('series')[0];
  beforeEach(() => { h.fake = new FakeDb(); });

  it('moves a stored status the staging contradicts, then stamps the components resolved', async () => {
    seed({ anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing' }, [media(1, { manga: 'FINISHED' }), media(2)]);
    await refreshStitchedVolatile('a-series');
    expect(stored().manga_status).toBe('finished');
    expect(h.fake.rows('ingest_anilist_media').map((r) => r.resolved_hash)).toEqual(['h1', 'h2']);
    expect(h.fake.writes.indexOf('update:series')).toBeLessThan(h.fake.writes.indexOf('update:ingest_anilist_media'));
  });

  it("reads the head from staging when it is not a ranged component, and CANCELLED as 'discontinued'", async () => {
    seed({ anilist_id: 7, manga_anilist_id: MANGA, manga_status: 'publishing' }, [media(7, { manga: 'CANCELLED' }), media(1), media(2)]);
    await refreshStitchedVolatile('a-series');
    expect(stored().manga_status).toBe('discontinued');
  });

  it('leaves the stored value where the stored manga id is not on the head\'s edges', async () => {
    seed({ anilist_id: 1, manga_anilist_id: 9999, manga_status: 'hiatus' }, [media(1, { manga: 'FINISHED' }), media(2)]);
    await refreshStitchedVolatile('a-series');
    expect(stored().manga_status).toBe('hiatus');
    expect(stored().aired_episodes).toBe(24);
  });

  it('holds a ruled status over staging (Outlaw Star\'s, from the live map)', async () => {
    h.fake = new FakeDb({
      series: [{ id: 'outlaw-star', anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing' }],
      series_components: [{ id: 1, series_id: 'outlaw-star', anilist_id: 1, season_order: 1, episode_start: 1 }],
      ingest_anilist_media: [{ anilist_id: 1, raw: media(1, { manga: 'RELEASING' }), content_hash: 'h1', resolved_hash: null }],
      episodes: [],
    });
    await refreshStitchedVolatile('outlaw-star');
    expect(h.fake.rows('series')[0].manga_status).toBe('discontinued');
  });

  it('stamps nothing when the series write fails', async () => {
    seed({ anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing' }, [media(1, { manga: 'FINISHED' }), media(2)]);
    h.fake.failOn = (op, table) => op === 'update' && table === 'series';
    await expect(refreshStitchedVolatile('a-series')).rejects.toThrow(/refreshStitchedVolatile write/);
    expect(h.fake.rows('ingest_anilist_media').map((r) => r.resolved_hash)).toEqual([null, null]);
  });
});

describe("resolveSeries' stitched branch writes the source status before its stamp (G61)", () => {
  // the branch reads AFL, the registry and the ties before it gets here; its status is the same lookup the cases above
  // prove, so this reads the code's order: the lookup, then the update, then the stamp
  const src = readFileSync(resolvePath(process.cwd(), 'scripts/ingest/lib/resolve.ts'), 'utf8');
  const branch = src.slice(src.indexOf('if ((compCount ?? 0) > 1) {'), src.indexOf('return { episodes: stitchedRows.length, flagged: false };'));
  it('spreads sourceStatusWrite for the row\'s head into the series update, then stamps', () => {
    expect(branch).toMatch(/sourceStatusWrite\(existing\.id, existing\.manga_anilist_id, stitchedHead\)/);
    expect(branch.indexOf('sourceStatusWrite(')).toBeLessThan(branch.indexOf('stampResolved('));
    expect(branch).toMatch(/existing\.anilist_id === media\.id \? media : null/);
  });
});

describe('stagedTotals and the listing: each total judged on its own, as the full resolve composes it (G61)', () => {
  const h1 = media(1, { manga: 'FINISHED' }); // the manga holds 100 chapters, 10 volumes
  it("takes the manga's chapters and volumes, a scope's end field by field, then a ruled chapter space", () => {
    expect(stagedTotals('a-series', MANGA, h1, null)).toEqual({ total_chapters: 100, total_volumes: 10 });
    expect(stagedTotals('a-series', MANGA, h1, { end_chapter: 60, end_volume: null })).toEqual({ total_chapters: 60, total_volumes: 10 });
    expect(stagedTotals('a-series', MANGA, h1, { end_volume: 4 })).toEqual({ total_chapters: 100, total_volumes: 4 });
    // a ruling with no volumes (soul-eater-not: 42 chapters) still takes the manga's volumes
    expect(stagedTotals('soul-eater-not', MANGA, h1, null)).toEqual({ total_chapters: 42, total_volumes: 10 });
  });
  it('cannot tell where the stored manga is off the edges or the head is not staged', () => {
    expect(stagedTotals('a-series', 9999, h1, null)).toBeUndefined();
    expect(stagedTotals('a-series', MANGA, null, null)).toBeUndefined();
  });
  it('lists an empty field the full resolve would fill, per field, and nothing it cannot tell', () => {
    const rows = [
      { id: 'made-up-empty', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: null, total_volumes: null },
      { id: 'soul-eater-not', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: 42, total_volumes: null },
      { id: 'made-up-scoped', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: null, total_volumes: 4 },
      { id: 'made-up-full', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: 100, total_volumes: 10 },
      { id: 'made-up-off-edges', anilist_id: 1, manga_anilist_id: 9999, total_chapters: null, total_volumes: null },
    ];
    const scopes: Record<string, { end_chapter?: number; end_volume?: number }> = { 'made-up-scoped': { end_volume: 4 } };
    expect(stagedTotalsUnstored(rows, () => h1, (id) => scopes[id])).toEqual([
      { id: 'made-up-empty', field: 'total_chapters', staged: 100 },
      { id: 'made-up-empty', field: 'total_volumes', staged: 10 },
      { id: 'soul-eater-not', field: 'total_volumes', staged: 10 },
      { id: 'made-up-scoped', field: 'total_chapters', staged: 100 },
    ]);
  });
});

// G61 (2026-12-15): the two paths that keep a row's manga and stamp it resolved write the source status and the chapter
// and volume totals from the row's head before the stamp: refreshStitchedVolatile (a series with no AFL page or more
// than one ranged component) and the stitched branch of resolveSeries. Before, both wrote neither and stamped, so six
// series stored 'publishing' over a FINISHED or CANCELLED manga and were never queued again. The pure patch is read
// first, then each writer itself over an in-memory database. No clock: the case gives `now`; ids are made up.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AniListMedia } from './anilist';
import { FakeDb } from './fixtures/fake-db';

const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb }));
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake));
// the stitched branch's episode work (ties, minted rows) is its own writers' and their own cases'; here it is a no-op
vi.mock('./side-source', async (orig) => ({ ...(await orig<typeof import('./side-source')>()), loadEpisodeTies: vi.fn(async () => ({})) }));
vi.mock('./minted', async (orig) => ({ ...(await orig<typeof import('./minted')>()), syncMintedRows: vi.fn(async () => {}) }));
const { refreshStitchedVolatile, resolveSeries, stagedTotals, stagedTotalsDrift, stitchedVolatileUpdate, totalsWrite } = await import('./resolve');

const MANGA = 500;
const NOW = '2026-12-15T00:00:00.000Z';
/** a staged media; the head carries the manga edge (100 chapters, 10 volumes unless given), a later season does not */
const media = (id: number, opts: { manga?: string | null; chapters?: number | null; volumes?: number | null; status?: string } = {}): AniListMedia =>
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
    relations: { edges: opts.manga === undefined ? [] : [{ relationType: 'ADAPTATION', node: { id: MANGA, type: 'MANGA', format: 'MANGA', status: opts.manga, popularity: 5, chapters: opts.chapters === undefined ? 100 : opts.chapters, volumes: opts.volumes === undefined ? 10 : opts.volumes } }] },
  }) as unknown as AniListMedia;

const EMPTY = { total_chapters: null, total_volumes: null };
const input = (over: Partial<Parameters<typeof stitchedVolatileUpdate>[0]> = {}): Parameters<typeof stitchedVolatileUpdate>[0] => ({
  seriesId: 'made-up-series', media: [media(1, { manga: 'FINISHED' }), media(2)], head: media(1, { manga: 'FINISHED' }), mangaAnilistId: MANGA, stored: EMPTY, scope: null, statusOverrides: {}, topEpisode: 0, now: NOW, ...over,
});

describe('stitchedVolatileUpdate: the patch carries the source status and the totals (G61)', () => {
  it("writes the head's manga status and totals beside the volatile fields", () => {
    const u = stitchedVolatileUpdate(input());
    expect(u).toMatchObject({ manga_status: 'finished', total_chapters: 100, total_volumes: 10, aired_episodes: 24, total_episodes: 24, status: 'finished', updated_at: NOW });
    expect('manga_start_volume' in u || 'manga_start_chapter' in u).toBe(false);
  });

  it("takes the window's start from the head, not from the first component in order: Another's episode-0 OVA aired after its TV run", () => {
    // series_components of 'another' as stored 2026-12-21: season_order 1 the OVA 11701 (2012-05-26), 2 the TV run 11111
    const dated = (id: number, start: [number, number, number], end: [number, number, number]) =>
      ({ ...media(id), startDate: { year: start[0], month: start[1], day: start[2] }, endDate: { year: end[0], month: end[1], day: end[2] } }) as AniListMedia;
    const ova = dated(11701, [2012, 5, 26], [2012, 5, 26]);
    const tv = dated(11111, [2012, 1, 10], [2012, 3, 27]);
    expect(stitchedVolatileUpdate(input({ media: [ova, tv], head: tv }))).toMatchObject({ start_date: '2012-01-10', end_date: '2012-03-27' });
    // no head staged: the first component, as before
    expect(stitchedVolatileUpdate(input({ media: [ova, tv], head: null }))).toMatchObject({ start_date: '2012-05-26', end_date: null });
    // a head that is the first component reads as it always did
    expect(stitchedVolatileUpdate(input({ media: [tv, ova], head: tv }))).toMatchObject({ start_date: '2012-01-10', end_date: '2012-05-26' });
  });

  it("reads CANCELLED as 'discontinued' and RELEASING as 'publishing'", () => {
    expect(stitchedVolatileUpdate(input({ head: media(1, { manga: 'CANCELLED' }) })).manga_status).toBe('discontinued');
    expect(stitchedVolatileUpdate(input({ head: media(1, { manga: 'RELEASING' }) })).manga_status).toBe('publishing');
  });

  it('leaves the status and the totals out where it cannot tell: the stored id off the edges, or no head staged', () => {
    for (const u of [stitchedVolatileUpdate(input({ mangaAnilistId: 9999, stored: { total_chapters: 7, total_volumes: 1 } })), stitchedVolatileUpdate(input({ head: null }))]) {
      expect(['manga_status', 'total_chapters', 'total_volumes'].filter((f) => f in u)).toEqual([]);
    }
  });

  it("writes 'none' where the row attaches no manga", () => {
    expect(stitchedVolatileUpdate(input({ mangaAnilistId: null })).manga_status).toBe('none');
  });

  it("holds a ruled status over staging even where the manga cannot be told (its own map: the ruled-first line)", () => {
    const map = { 'made-up-ruled': 'hiatus' };
    expect(stitchedVolatileUpdate(input({ seriesId: 'made-up-ruled', statusOverrides: map })).manga_status).toBe('hiatus');
    // the discriminating case: with the manga off the edges only the ruled-first line gives a status at all
    expect(stitchedVolatileUpdate(input({ seriesId: 'made-up-ruled', statusOverrides: map, mangaAnilistId: 9999 })).manga_status).toBe('hiatus');
    expect(stitchedVolatileUpdate(input({ seriesId: 'made-up-ruled', statusOverrides: map, head: null })).manga_status).toBe('hiatus');
  });
});

describe('totalsWrite: a null is never written over a stored number (P6)', () => {
  it('carries a derived number, or a null only where the stored value is empty too', () => {
    expect(totalsWrite({ total_chapters: 40, total_volumes: 5 }, { total_chapters: 120, total_volumes: null })).toEqual({ total_chapters: 120 });
    expect(totalsWrite(EMPTY, { total_chapters: null, total_volumes: 3 })).toEqual({ total_chapters: null, total_volumes: 3 });
    expect(totalsWrite({ total_chapters: 40, total_volumes: 5 }, undefined)).toEqual({});
  });
});

describe('stagedTotals and the listing: each total judged on its own, as the full resolve composes it (G61)', () => {
  const h1 = media(1, { manga: 'FINISHED' });
  it("takes the manga's chapters and volumes, a scope's end field by field, then a ruled chapter space", () => {
    expect(stagedTotals('made-up-series', MANGA, h1, null)).toEqual({ total_chapters: 100, total_volumes: 10 });
    expect(stagedTotals('made-up-series', MANGA, h1, { end_chapter: 60, end_volume: null })).toEqual({ total_chapters: 60, total_volumes: 10 });
    expect(stagedTotals('made-up-series', MANGA, h1, { end_volume: 4 })).toEqual({ total_chapters: 100, total_volumes: 4 });
    // a ruling with no volumes (soul-eater-not: 31 chapters, N35) still takes the manga's volumes
    expect(stagedTotals('soul-eater-not', MANGA, h1, null)).toEqual({ total_chapters: 31, total_volumes: 10 });
  });
  it('stores a 0 the node holds: 0 is a number the node holds, and the full path stores it too (manga?.chapters ?? null)', () => {
    const zero = media(1, { manga: 'FINISHED', chapters: 0, volumes: 0 });
    expect(stagedTotals('made-up-series', MANGA, zero, null)).toEqual({ total_chapters: 0, total_volumes: 0 });
    expect(totalsWrite({ total_chapters: 40, total_volumes: null }, { total_chapters: 0, total_volumes: 0 })).toEqual({ total_chapters: 0, total_volumes: 0 });
  });

  it('takes a ruled chapter space with volumes whole, and one without volumes for its chapters only', () => {
    // re-zero (N35: 45 / 45) and soul-eater-not (N35: 31, no volumes), from the live map
    expect(stagedTotals('re-zero-starting-life-in-another-world', MANGA, h1, null)).toEqual({ total_chapters: 45, total_volumes: 45 });
    expect(stagedTotals('soul-eater-not', MANGA, h1, null)).toEqual({ total_chapters: 31, total_volumes: 10 });
  });

  it('puts a ruled chapter space over a scope end on the same series, as the full resolve composes them', () => {
    // no live series holds both (the 13 scoped ids and the 14 ruled ids do not overlap, read 2026-12-15); this pins the
    // new writer: scopeFields first, then ruledChapterSpace, as resolveSeries' full path does. stitch.ts composes the
    // other way (aggregate's ruledChapterSpace, then applyScope), a difference recorded for its own piece
    expect(stagedTotals('soul-eater-not', MANGA, h1, { end_chapter: 60, end_volume: 4 })).toEqual({ total_chapters: 31, total_volumes: 4 });
    expect(stagedTotals('re-zero-starting-life-in-another-world', MANGA, h1, { end_chapter: 60, end_volume: 4 })).toEqual({ total_chapters: 45, total_volumes: 45 });
  });

  it('cannot tell where the stored manga is off the edges or the head is not staged', () => {
    expect(stagedTotals('made-up-series', 9999, h1, null)).toBeUndefined();
    expect(stagedTotals('made-up-series', MANGA, null, null)).toBeUndefined();
  });
  it('lists exactly the fields the patch would change, per field, and nothing it cannot tell', () => {
    const rows = [
      { id: 'made-up-empty', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: null, total_volumes: null },
      { id: 'soul-eater-not', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: 31, total_volumes: null },
      { id: 'made-up-scoped', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: null, total_volumes: 4 },
      { id: 'made-up-full', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: 100, total_volumes: 10 },
      { id: 'made-up-stale', anilist_id: 1, manga_anilist_id: MANGA, total_chapters: 90, total_volumes: 10 },
      { id: 'made-up-off-edges', anilist_id: 1, manga_anilist_id: 9999, total_chapters: null, total_volumes: null },
    ];
    const scopes: Record<string, { end_volume?: number }> = { 'made-up-scoped': { end_volume: 4 } };
    expect(stagedTotalsDrift(rows, () => h1, (id) => scopes[id])).toEqual([
      { id: 'made-up-empty', field: 'total_chapters', stored: null, staged: 100 },
      { id: 'made-up-empty', field: 'total_volumes', stored: null, staged: 10 },
      { id: 'soul-eater-not', field: 'total_volumes', stored: null, staged: 10 },
      { id: 'made-up-scoped', field: 'total_chapters', stored: null, staged: 100 },
      { id: 'made-up-stale', field: 'total_chapters', stored: 90, staged: 100 },
    ]);
    // a manga with no counts lists nothing over stored numbers
    expect(stagedTotalsDrift([rows[3]], () => media(1, { manga: 'FINISHED', chapters: null, volumes: null }), () => undefined)).toEqual([]);
  });
});

const stamps = () => Object.fromEntries(h.fake.rows('ingest_anilist_media').map((r) => [r.anilist_id, r.resolved_hash]));
const stagedRow = (m: AniListMedia) => ({ anilist_id: m.id, raw: m, content_hash: `h${m.id}`, resolved_hash: null });

describe('refreshStitchedVolatile: the writer, over an in-memory database (G61)', () => {
  const seed = (row: { anilist_id: number; manga_anilist_id: number | null; manga_status: string; total_chapters?: number | null; total_volumes?: number | null }, staged: AniListMedia[], scopes: Record<string, unknown>[] = []) => {
    h.fake = new FakeDb({
      series: [{ id: 'made-up-series', total_chapters: null, total_volumes: null, manga_start_volume: 3, manga_start_chapter: 20, ...row }],
      series_components: [1, 2].map((c, i) => ({ id: c, series_id: 'made-up-series', anilist_id: c, season_order: i + 1, episode_start: i * 12 + 1 })),
      ingest_anilist_media: staged.map(stagedRow),
      series_scopes: scopes,
      episodes: [],
    });
  };
  const stored = () => h.fake.rows('series')[0];
  beforeEach(() => { h.fake = new FakeDb(); });

  it('moves a stored status and fills the totals, then stamps the components resolved', async () => {
    seed({ anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing' }, [media(1, { manga: 'FINISHED' }), media(2)]);
    await refreshStitchedVolatile('made-up-series');
    expect(stored()).toMatchObject({ manga_status: 'finished', total_chapters: 100, total_volumes: 10, manga_start_volume: 3, manga_start_chapter: 20 });
    expect(stamps()).toEqual({ 1: 'h1', 2: 'h2' });
    expect(h.fake.writes.indexOf('update:series')).toBeLessThan(h.fake.writes.indexOf('update:ingest_anilist_media'));
  });

  it("reads the head from staging when it is not a ranged component, CANCELLED as 'discontinued', and the scope", async () => {
    seed({ anilist_id: 7, manga_anilist_id: MANGA, manga_status: 'publishing' }, [media(7, { manga: 'CANCELLED' }), media(1), media(2)], [{ series_id: 'made-up-series', end_chapter: 60 }]);
    await refreshStitchedVolatile('made-up-series');
    expect(stored()).toMatchObject({ manga_status: 'discontinued', total_chapters: 60, total_volumes: 10 });
  });

  it("leaves the stored values where the stored manga id is not on the head's edges", async () => {
    seed({ anilist_id: 1, manga_anilist_id: 9999, manga_status: 'hiatus', total_chapters: 7, total_volumes: 1 }, [media(1, { manga: 'FINISHED' }), media(2)]);
    await refreshStitchedVolatile('made-up-series');
    expect(stored()).toMatchObject({ manga_status: 'hiatus', total_chapters: 7, total_volumes: 1, aired_episodes: 24 });
  });

  it('never writes a null total over a stored number', async () => {
    seed({ anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'finished', total_chapters: 40, total_volumes: 5 }, [media(1, { manga: 'FINISHED', chapters: null, volumes: null }), media(2)]);
    await refreshStitchedVolatile('made-up-series');
    expect(stored()).toMatchObject({ total_chapters: 40, total_volumes: 5 });
  });

  it('stamps nothing when the series write fails', async () => {
    seed({ anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing' }, [media(1, { manga: 'FINISHED' }), media(2)]);
    h.fake.failOn = (op, table) => op === 'update' && table === 'series';
    await expect(refreshStitchedVolatile('made-up-series')).rejects.toThrow(/refreshStitchedVolatile write/);
    expect(stamps()).toEqual({ 1: null, 2: null });
  });
});

describe("resolveSeries' stitched branch: the writer, over an in-memory database (G61)", () => {
  // the AFL page maps to the second season (2); the row's head is the first (1), read from staging
  const seed = (headManga: string | null, row: Record<string, unknown> = {}) => {
    h.fake = new FakeDb({
      ingest_afl_shows: [{ slug: 'made-up-show', raw: { title: 'Made Up', episodes: [1, 2].map((n) => ({ number: n, title: `ep ${n}`, type: 'canon', airDate: `2024-01-0${n}` })) } }],
      source_map: [{ id: 1, afl_slug: 'made-up-show', anilist_id: 2, mal_id: null }],
      ingest_anilist_media: [stagedRow(media(1, { manga: headManga })), stagedRow(media(2))],
      series: [{ id: 'made-up-stitched', afl_slug: 'made-up-show', source_type: 'manga', anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing', total_chapters: null, total_volumes: null, ...row }],
      series_components: [1, 2].map((c, i) => ({ id: c, series_id: 'made-up-stitched', anilist_id: c, season_order: i + 1, episode_start: i * 12 + 1 })),
      series_external_ids: [],
      series_scopes: [],
      episodes: [],
    });
  };
  const stored = () => h.fake.rows('series')[0];

  it("reads the row's head from staging, writes the status and the totals, then stamps", async () => {
    seed('CANCELLED');
    await resolveSeries(1, 'made-up-show');
    expect(stored()).toMatchObject({ manga_status: 'discontinued', total_chapters: 100, total_volumes: 10 });
    expect(stamps()).toEqual({ 1: null, 2: 'h2' }); // the branch stamps the page's media, as before
    expect(h.fake.writes.indexOf('update:series')).toBeLessThan(h.fake.writes.indexOf('update:ingest_anilist_media'));
  });

  it('leaves the stored values where the stored manga is off the head\'s edges', async () => {
    seed('FINISHED', { manga_anilist_id: 9999, manga_status: 'hiatus', total_chapters: 7 });
    await resolveSeries(1, 'made-up-show');
    expect(stored()).toMatchObject({ manga_status: 'hiatus', total_chapters: 7, total_volumes: null });
  });

  it('reads the stored totals: a null the staged node holds never lands on a stored number (the select names them)', async () => {
    seed('FINISHED', { total_chapters: 40, total_volumes: 5 });
    h.fake.tables.ingest_anilist_media[0].raw = media(1, { manga: 'FINISHED', chapters: null, volumes: null });
    await resolveSeries(1, 'made-up-show');
    expect(stored()).toMatchObject({ manga_status: 'finished', total_chapters: 40, total_volumes: 5 });
  });

  it('stamps nothing when the series write fails', async () => {
    seed('FINISHED');
    h.fake.failOn = (op, table) => op === 'update' && table === 'series';
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow(/series update \(made-up-show\)/);
    expect(stamps()).toEqual({ 1: null, 2: null });
  });
});

describe('a failed scope read is not "no scope": no write, no stamp, on both stitched paths', () => {
  const seedBoth = () => {
    h.fake = new FakeDb({
      ingest_afl_shows: [{ slug: 'made-up-show', raw: { title: 'Made Up', episodes: [1, 2].map((n) => ({ number: n, title: `ep ${n}`, type: 'canon', airDate: `2024-01-0${n}` })) } }],
      source_map: [{ id: 1, afl_slug: 'made-up-show', anilist_id: 2, mal_id: null }],
      ingest_anilist_media: [stagedRow(media(1, { manga: 'FINISHED' })), stagedRow(media(2))],
      series: [{ id: 'made-up-stitched', afl_slug: 'made-up-show', source_type: 'manga', anilist_id: 1, manga_anilist_id: MANGA, manga_status: 'publishing', total_chapters: 60, total_volumes: 6 }],
      series_components: [1, 2].map((c, i) => ({ id: c, series_id: 'made-up-stitched', anilist_id: c, season_order: i + 1, episode_start: i * 12 + 1 })),
      series_external_ids: [],
      series_scopes: [{ series_id: 'made-up-stitched', end_chapter: 60, end_volume: 6 }],
      episodes: [],
    });
    h.fake.failOn = (op, table) => op === 'select' && table === 'series_scopes';
  };
  const untouched = () => {
    expect(h.fake.writes.filter((w) => w === 'update:series' || w === 'update:ingest_anilist_media')).toEqual([]);
    expect(h.fake.rows('series')[0]).toMatchObject({ manga_status: 'publishing', total_chapters: 60, total_volumes: 6 });
    expect(stamps()).toEqual({ 1: null, 2: null });
  };
  it('refreshStitchedVolatile', async () => {
    seedBoth();
    await expect(refreshStitchedVolatile('made-up-stitched')).rejects.toThrow(/readScope \(made-up-stitched\)/);
    untouched();
  });
  it("resolveSeries' stitched branch", async () => {
    seedBoth();
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow(/readScope \(made-up-stitched\)/);
    untouched();
  });
});

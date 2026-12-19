// G58 (amended 2026-12-19, RM99): a resolve the resolver HOLDS by rule is recorded by the slug it was asked for, in
// ingest_resolve_holds, and only resolveSeries writes or clears it. The writers themselves, over an in-memory database:
// each hold lands one row for its slug; a resolve that runs to its end deletes that slug's row and no other's; no staged
// page is a hold only where the AFL refresh has an open aliasServes flag on file; refreshStitchedVolatile, which stamps
// media other series share, never touches a hold. No clock: the cases read rows, never times; ids are made up.
import { describe, expect, it, vi } from 'vitest';
import type { AniListMedia } from './anilist';
import { FakeDb } from './fixtures/fake-db';

const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb, adoption: 'none' as string }));
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake));
// the identity gate is its own module's and its own cases'; here the case says what it answers
vi.mock('./adoption', async (orig) => ({ ...(await orig<typeof import('./adoption')>()), adoptByIdentity: vi.fn(async () => h.adoption) }));
// the stitched branch's episode work (ties, minted rows) is its own writers' and their own cases'; here it is a no-op
vi.mock('./side-source', async (orig) => ({ ...(await orig<typeof import('./side-source')>()), loadEpisodeTies: vi.fn(async () => ({})) }));
vi.mock('./minted', async (orig) => ({ ...(await orig<typeof import('./minted')>()), syncMintedRows: vi.fn(async () => {}) }));
const { refreshStitchedVolatile, resolveSeries } = await import('./resolve');

const media = (id: number, episodes = 12): AniListMedia =>
  ({
    id, status: 'FINISHED', episodes, nextAiringEpisode: null, popularity: 10, averageScore: 80, trending: 1, source: 'MANGA',
    title: { english: `Made Up ${id}`, romaji: null }, startDate: { year: 2024, month: 1, day: 1 }, endDate: { year: 2024, month: 3, day: 1 },
    relations: { edges: [] },
    // what the plain path's series write reads (the plain resolve's end case)
    idMal: null, format: 'TV', season: 'WINTER', seasonYear: 2024, description: null, duration: 24, isAdult: false, meanScore: 80, favourites: 1, genres: [], tags: [], synonyms: [],
    coverImage: { extraLarge: null, large: null, medium: null, color: null }, bannerImage: null, studios: { nodes: [] }, externalLinks: [], countryOfOrigin: 'JP',
  }) as unknown as AniListMedia;
const staged = (m: AniListMedia) => ({ anilist_id: m.id, raw: m, content_hash: `h${m.id}`, resolved_hash: null });
const page = (n: number) => ({ title: 'Made Up', episodes: Array.from({ length: n }, (_, i) => ({ number: i + 1, title: `ep ${i + 1}`, type: 'canon', airDate: '2024-01-01' })) });
const OTHER_HOLD = { afl_slug: 'another-show', reason: 'sparse_classification', held_at: '2026-12-18T08:10:00.000Z' };
const holds = () => h.fake.rows('ingest_resolve_holds').map((r) => [r.afl_slug, r.reason]);

/** one AFL slug mapped to AniList 2; `pageEps` null = no staged page; another slug's hold already on file */
const seed = (o: { pageEps: number | null; flags?: Record<string, unknown>[]; stitched?: boolean }) => {
  h.adoption = 'none';
  h.fake = new FakeDb({
    ingest_afl_shows: o.pageEps == null ? [] : [{ slug: 'made-up-show', raw: page(o.pageEps) }],
    source_map: [{ id: 1, afl_slug: 'made-up-show', anilist_id: 2, mal_id: null }],
    ingest_anilist_media: [staged(media(1)), staged(media(2))],
    ingest_flags: o.flags ?? [],
    ingest_resolve_holds: [OTHER_HOLD],
    series: o.stitched ? [{ id: 'made-up-stitched', afl_slug: 'made-up-show', source_type: 'manga', anilist_id: 1, manga_anilist_id: null, manga_status: 'none', total_chapters: null, total_volumes: null }] : [],
    series_components: o.stitched ? [1, 2].map((c, i) => ({ id: c, series_id: 'made-up-stitched', anilist_id: c, season_order: i + 1, episode_start: i * 12 + 1 })) : [],
    series_external_ids: [], series_scopes: [], episodes: [],
  });
};
const aliasFlag = (status: string) => ({ id: 7, series_key: 'made-up-show', source: 'afl', kind: 'parse_integrity', status, detail: { aliasServes: 'another-shows-page', servedTitle: 'Another', expectedTitle: 'Made Up' } });

describe('resolveSeries records each hold by its slug (RM99)', () => {
  it('page_alias: no staged page and an open aliasServes flag on file', async () => {
    seed({ pageEps: null, flags: [aliasFlag('open')] });
    await expect(resolveSeries(1, 'made-up-show')).resolves.toMatchObject({ held: 'page_alias' });
    expect(holds()).toEqual([['another-show', 'sparse_classification'], ['made-up-show', 'page_alias']]);
  });
  it('empty_page: a staged page that lists no episode', async () => {
    seed({ pageEps: 0 });
    await expect(resolveSeries(1, 'made-up-show')).resolves.toMatchObject({ held: 'empty_page' });
    expect(holds()).toEqual([['another-show', 'sparse_classification'], ['made-up-show', 'empty_page']]);
  });
  it('adoption_held: the identity gate holds the adoption', async () => {
    seed({ pageEps: 12 });
    h.adoption = 'held';
    await expect(resolveSeries(1, 'made-up-show')).resolves.toMatchObject({ held: 'adoption_held' });
    expect(holds()).toEqual([['another-show', 'sparse_classification'], ['made-up-show', 'adoption_held']]);
  });
  it('sparse_classification: a finished show with under 60 % of its episodes classified', async () => {
    seed({ pageEps: 4 });
    await expect(resolveSeries(1, 'made-up-show')).resolves.toMatchObject({ held: 'sparse_classification' });
    expect(holds()).toEqual([['another-show', 'sparse_classification'], ['made-up-show', 'sparse_classification']]);
  });
  it('a renewal changes held_at and leaves first_held_at as it was', async () => {
    seed({ pageEps: 0 });
    h.fake.rows('ingest_resolve_holds').push({ afl_slug: 'made-up-show', reason: 'empty_page', held_at: '2026-01-01T00:00:00.000Z', first_held_at: '2025-12-01T00:00:00.000Z' });
    await resolveSeries(1, 'made-up-show');
    const row = h.fake.rows('ingest_resolve_holds').find((r) => r.afl_slug === 'made-up-show')!;
    expect(row.held_at).not.toBe('2026-01-01T00:00:00.000Z');
    expect(row.first_held_at).toBe('2025-12-01T00:00:00.000Z');
    expect(Object.keys(row).sort()).toEqual(['afl_slug', 'first_held_at', 'held_at', 'reason']);
  });
  it('a renewed hold is one row for its slug, not two', async () => {
    seed({ pageEps: 0 });
    await resolveSeries(1, 'made-up-show');
    await resolveSeries(1, 'made-up-show');
    expect(holds().filter(([s]) => s === 'made-up-show')).toEqual([['made-up-show', 'empty_page']]);
  });
});

describe('no staged page is a hold only on the AFL refresh\'s word (RM99, finding 3)', () => {
  it('with no flag on file it throws and writes no hold', async () => {
    seed({ pageEps: null });
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow('resolve (made-up-show): no staged AFL page');
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
  it('a dismissed aliasServes flag does not make a hold', async () => {
    seed({ pageEps: null, flags: [aliasFlag('dismissed')] });
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow('no staged AFL page');
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
  it('an open alias flag on ANOTHER slug does not make a hold', async () => {
    seed({ pageEps: null, flags: [{ ...aliasFlag('open'), series_key: 'another-show' }] });
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow('no staged AFL page');
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
  it('an open flag of source resolve carrying aliasServes does not make a hold', async () => {
    seed({ pageEps: null, flags: [{ ...aliasFlag('open'), source: 'resolve' }] });
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow('no staged AFL page');
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
  it('an open afl parse_integrity flag that names no served page does not make a hold', async () => {
    seed({ pageEps: null, flags: [{ ...aliasFlag('open'), detail: { empty: true } }] });
    await expect(resolveSeries(1, 'made-up-show')).rejects.toThrow('no staged AFL page');
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
});

describe('only a resolve of the slug that runs to its end clears its hold (RM99, finding 2)', () => {
  it("a resolve that runs to its end deletes that slug's row and no other's", async () => {
    seed({ pageEps: 12, stitched: true });
    h.fake.rows('ingest_resolve_holds').push({ afl_slug: 'made-up-show', reason: 'empty_page', held_at: '2026-12-18T08:10:00.000Z' });
    await expect(resolveSeries(1, 'made-up-show')).resolves.toMatchObject({ flagged: false });
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
  it("the plain resolve's end deletes the slug's row and no other's", async () => {
    seed({ pageEps: 12 }); // no series yet: the plain path mints one from the page
    h.fake.rows('ingest_resolve_holds').push({ afl_slug: 'made-up-show', reason: 'sparse_classification', held_at: '2026-12-18T08:10:00.000Z', first_held_at: '2026-12-01T08:10:00.000Z' });
    await expect(resolveSeries(1, 'made-up-show')).resolves.toMatchObject({ episodes: 12 });
    expect(h.fake.rows('series').map((r) => r.afl_slug)).toEqual(['made-up-show']);
    expect(holds()).toEqual([['another-show', 'sparse_classification']]);
  });
  it("refreshStitchedVolatile on a series whose component is another slug's mapped media leaves that slug's hold untouched", async () => {
    seed({ pageEps: 12, stitched: true });
    h.fake.rows('ingest_resolve_holds').push({ afl_slug: 'made-up-show', reason: 'adoption_held', held_at: '2026-12-18T08:10:00.000Z' });
    await refreshStitchedVolatile('made-up-stitched'); // stamps media 2, the media source_map maps made-up-show to
    expect(h.fake.rows('ingest_anilist_media').find((r) => r.anilist_id === 2)?.resolved_hash).toBe('h2');
    expect(holds()).toEqual([['another-show', 'sparse_classification'], ['made-up-show', 'adoption_held']]);
    expect(h.fake.writes.filter((w) => w.endsWith(':ingest_resolve_holds'))).toEqual([]);
  });
});

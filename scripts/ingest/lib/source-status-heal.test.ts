// G61 (2026-12-15): heal-source-status's derived case, run over an in-memory database. A dry run writes nothing; a run
// writes what the dry run printed and a second run finds nothing; a row the lookup cannot tell is named and never
// written; a ruled series is left to its ruled case. No clock. The ruled case reads the live map (Outlaw Star), so its
// row is seeded already holding its ruling.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FakeDb } from './fixtures/fake-db';

const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb, runs: 0 }));
vi.mock('./db', async () => {
  const m = (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake);
  return { get db() { return h.fake; }, selectAll: m.selectAll, fileFlag: m.fileFlag, fileFlagOnce: m.fileFlagOnce, startRun: async () => ++h.runs, finishRun: async () => {} };
});
const { healSourceStatus } = await import('./source-status-heal');

const head = (id: number, manga: { id: number; status: string | null; chapters?: number | null; volumes?: number | null }) => ({
  anilist_id: id,
  raw: { id, relations: { edges: [{ relationType: 'ADAPTATION', node: { type: 'MANGA', format: 'MANGA', chapters: null, volumes: null, ...manga } }] } },
});

const seed = () =>
  new FakeDb({
    series: [
      { id: 'made-up-finished', anilist_id: 1, manga_anilist_id: 101, manga_status: 'publishing', total_chapters: 110, total_volumes: 12, manga_start_chapter: 5 },
      { id: 'made-up-cancelled', anilist_id: 2, manga_anilist_id: 102, manga_status: 'publishing', total_chapters: null, total_volumes: null },
      { id: 'made-up-agrees', anilist_id: 3, manga_anilist_id: 103, manga_status: 'publishing', total_chapters: null, total_volumes: 3 },
      { id: 'made-up-off-edges', anilist_id: 1, manga_anilist_id: 999, manga_status: 'hiatus', total_chapters: null, total_volumes: null },
      { id: 'made-up-unstaged', anilist_id: 77, manga_anilist_id: 105, manga_status: 'publishing', total_chapters: null, total_volumes: null },
      { id: 'outlaw-star', anilist_id: 4, manga_anilist_id: 104, manga_status: 'discontinued', total_chapters: null, total_volumes: null },
    ],
    ingest_anilist_media: [
      head(1, { id: 101, status: 'FINISHED', chapters: 120, volumes: 12 }),
      head(2, { id: 102, status: 'CANCELLED', chapters: 40, volumes: 5 }),
      head(3, { id: 103, status: 'RELEASING', chapters: null, volumes: 3 }),
      head(4, { id: 104, status: 'RELEASING' }),
    ],
    series_scopes: [],
  });

const statusOf = (id: string) => h.fake.rows('series').find((r) => r.id === id)!.manga_status;

describe('healSourceStatus: the derived case (G61)', () => {
  let lines: string[];
  beforeEach(() => { h.fake = seed(); lines = []; h.runs = 0; });
  const log = (l: string) => lines.push(l);

  it('writes nothing under a dry run, and prints a line a row, the stored value first', async () => {
    const r = await healSourceStatus({ dry: true, log });
    expect(h.fake.writes).toEqual([]);
    expect(h.runs).toBe(0); // no ingest_runs row is started under a dry run
    expect(r.statusChanged).toBe(2);
    expect(lines).toEqual(expect.arrayContaining([
      "  made-up-finished: stored 'publishing' → staged 'finished'",
      "  made-up-cancelled: stored 'publishing' → staged 'discontinued'",
      "  made-up-off-edges: manga 999 is not on its head's staged edges, left as stored",
      '  made-up-unstaged: head 77 not staged, left as stored',
    ]));
    expect(lines.some((l) => l.includes('outlaw-star') && l.includes('staged'))).toBe(false);
    expect(lines).toContain('[heal-source-status] heal-source-status (G61): 5 derived, 2 would change, 2 cannot tell (left as stored) — DRY RUN');
    // the totals, printed and counted apart, after the status lines
    const totals = lines.slice(lines.findIndex((l) => l.includes('(G61): 5 derived')) + 1);
    expect(totals).toEqual([
      "  made-up-cancelled: total_chapters stored 'null' → staged '40'",
      "  made-up-cancelled: total_volumes stored 'null' → staged '5'",
      "  made-up-finished: total_chapters stored '110' → staged '120'",
      '[heal-source-status] heal-source-status (G61 totals): 6 series, 3 total(s) would change on 2 series — DRY RUN',
    ]);
    expect(r.totalsChanged).toBe(3);
  });

  it('writes what the dry run printed, leaves what it cannot tell, and a second run changes nothing', async () => {
    await healSourceStatus({ dry: false, log });
    expect(h.runs).toBe(1);
    expect(statusOf('made-up-finished')).toBe('finished');
    expect(statusOf('made-up-cancelled')).toBe('discontinued');
    expect(statusOf('made-up-agrees')).toBe('publishing');
    expect(statusOf('made-up-off-edges')).toBe('hiatus');
    expect(statusOf('made-up-unstaged')).toBe('publishing');
    expect(statusOf('outlaw-star')).toBe('discontinued');
    const row = (id: string) => h.fake.rows('series').find((r) => r.id === id)!;
    expect(row('made-up-finished')).toMatchObject({ total_chapters: 120, total_volumes: 12, manga_start_chapter: 5 });
    expect(row('made-up-cancelled')).toMatchObject({ total_chapters: 40, total_volumes: 5 });
    expect(row('made-up-off-edges')).toMatchObject({ total_chapters: null, total_volumes: null });
    const after = JSON.stringify(h.fake.rows('series'));
    h.fake.writes = [];
    const again = await healSourceStatus({ dry: false, log });
    expect(again.statusChanged).toBe(0);
    expect(again.totalsChanged).toBe(0);
    expect(h.fake.writes).toEqual([]);
    expect(JSON.stringify(h.fake.rows('series'))).toBe(after);
  });

  it("leaves a ruled series to its ruled case: Outlaw Star's staged RELEASING never reaches its row", async () => {
    h.fake.rows('series').find((r) => r.id === 'outlaw-star')!.manga_status = 'publishing';
    await healSourceStatus({ dry: false, log });
    expect(statusOf('outlaw-star')).toBe('discontinued');
    expect(lines).toContain("  outlaw-star: stored 'publishing' → ruled 'discontinued'");
  });

  it('leaves the totals out entirely under --status-only, dry run or not', async () => {
    const dry = await healSourceStatus({ dry: true, statusOnly: true, log });
    expect(dry.totalsChanged).toBeNull();
    expect(lines.filter((l) => l.includes('total_'))).toEqual([]);
    expect(lines.at(-1)).toBe('[heal-source-status] totals left out (--status-only)');
    await healSourceStatus({ dry: false, statusOnly: true, log });
    expect(h.fake.rows('series').find((r) => r.id === 'made-up-cancelled')).toMatchObject({ manga_status: 'discontinued', total_chapters: null, total_volumes: null });
    expect(h.fake.rows('series').find((r) => r.id === 'made-up-finished')!.total_chapters).toBe(110);
  });
});

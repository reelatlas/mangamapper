// The writer of a manga's researched volume table (RM99 call 6): the checks a table passes, the stored rows it is held
// to, the order-free hash, and the apply's compare-and-set over a fake client that holds the table's key (manga,
// volume). Pure; no DB.
import { describe, expect, it, vi } from 'vitest';
import { applyVolumeTablePlan, mangaFactsOf, planVolumeTables, volumePatchProblems, volumeTableFlags, volumeTableHash, volumeTableLines, volumeTableMode, volumeTableProblems, type BoundaryClient, type RunLog, type SeriesTotals, type StoredBoundary, type VolumeTableInput } from './volume-research-write';
import { ENTRIES, VOLUME_TABLES, mangaIdOfKey, type RuledVolume, type VolumeTable } from './rulings/volume-tables';
import type { RulingEntry } from './rulings/types';

const CITE = 'docs/verdicts/x.json';
const entry = (volumes: RuledVolume[], o: Partial<RulingEntry<VolumeTable>> = {}): RulingEntry<VolumeTable> => ({ seriesId: 'manga:7', ruleId: 'V6', value: { volumes }, reason: 'r', ruledBy: 'Sean', ruledOn: '2026-12-19', cite: [CITE, 'second'], ...o });
const TWO: RuledVolume[] = [{ volume: 1, start: 1, end: 6 }, { volume: 2, start: 7, end: 12 }];
const series = (o: Partial<SeriesTotals> = {}): SeriesTotals => ({ id: 's', manga_anilist_id: 7, total_chapters: 12, total_volumes: 2, manga_status: 'finished', ...o });
const stored = (o: Partial<StoredBoundary> & { volume: number }): StoredBoundary => ({ manga_anilist_id: 7, chapter_start: 1, chapter_end: 6, source: 'research', source_page: 'old page', ...o });
const input = (rows: StoredBoundary[] = [], s: SeriesTotals[] = [series()]): VolumeTableInput => ({ stored: rows, series: s });

describe('planVolumeTables', () => {
  it('plans a new table: every ruled volume a NEW row of source research, its source_page the first cite', () => {
    const plan = planVolumeTables(input(), [entry(TWO)]);
    expect(plan.refused).toEqual([]);
    expect(plan.rows).toEqual([
      { manga_anilist_id: 7, volume: 1, action: 'new', set: { manga_anilist_id: 7, volume: 1, chapter_start: 1, chapter_end: 6, source: 'research', source_page: CITE }, expect: null },
      { manga_anilist_id: 7, volume: 2, action: 'new', set: { manga_anilist_id: 7, volume: 2, chapter_start: 7, chapter_end: 12, source: 'research', source_page: CITE }, expect: null },
    ]);
    expect(plan.changes).toBe(2);
    expect(volumeTableFlags(plan)).toBe(`--apply --expect-rows 2 --expect-plan ${plan.hash}`);
  });
  it('an equal research table stands: nothing planned, so a second run writes nothing', () => {
    const plan = planVolumeTables(input([stored({ volume: 1 }), stored({ volume: 2, chapter_start: 7, chapter_end: 12 })]), [entry(TWO)]);
    expect(plan.rows).toEqual([]);
    expect(plan.standing).toEqual(['manga:7 v1: 1-6 stands (research)', 'manga:7 v2: 7-12 stands (research)']);
    expect(volumeTableFlags(plan)).toBe(`--apply --expect-rows 0 --expect-plan ${plan.hash}`);
  });
  it('a research row that differs is REPLACED, held to every stored column', () => {
    const plan = planVolumeTables(input([stored({ volume: 1 }), stored({ volume: 2, chapter_start: 7, chapter_end: 11 })]), [entry(TWO)]);
    expect(plan.refused).toEqual([]);
    expect(plan.rows).toEqual([{ manga_anilist_id: 7, volume: 2, action: 'replaced', set: { chapter_start: 7, chapter_end: 12, source_page: CITE }, expect: { chapter_start: 7, chapter_end: 11, source: 'research', source_page: 'old page' } }]);
    expect(plan.standing).toEqual(['manga:7 v1: 1-6 stands (research)']);
  });
  it('a manga that holds wikipedia rows is refused whole: a ruled table does not replace a page\'s table', () => {
    const plan = planVolumeTables(input([stored({ volume: 1, source: 'wikipedia', source_page: 'List of X chapters' })]), [entry(TWO)]);
    expect(plan.refused).toEqual(["manga:7: it holds 1 wikipedia row(s) (List of X chapters): a ruled table does not replace a page's table"]);
    expect(plan.rows).toEqual([]);
    expect(volumeTableFlags(plan)).toBeNull();
  });
  it('a row of another source, or a research row at a volume the table does not name, refuses the manga', () => {
    const continua = planVolumeTables(input([stored({ volume: 2, chapter_start: 7, chapter_end: 12, source: 'afg-continua' })]), [entry(TWO)]);
    expect(continua.refused).toEqual(['manga:7: v2 is held by a afg-continua row (7-12): a ruled table replaces only research rows']);
    const outside = planVolumeTables(input([stored({ volume: 3, chapter_start: 13, chapter_end: 14 })]), [entry(TWO)]);
    expect(outside.refused).toEqual(['manga:7: a research row stands at v3 (13-14), a volume the table does not name; this writer deletes nothing']);
    expect([continua.rows, outside.rows]).toEqual([[], []]);
  });
  it('refuses a bad key, a manga ruled twice, a manga no series holds, and an entry that cites nothing', () => {
    expect(planVolumeTables(input(), [entry(TWO, { seriesId: 'soul-eater-not' })]).refused).toEqual(["soul-eater-not: the key is not 'manga:<anilistId>'"]);
    expect(planVolumeTables(input(), [entry(TWO), entry(TWO)]).refused).toEqual(['manga:7: ruled twice (an entry of 2026-12-19 already names it); one table a manga']);
    expect(planVolumeTables(input([], []), [entry(TWO)]).refused).toEqual(['manga:7: no series holds manga 7']);
    expect(planVolumeTables(input(), [entry(TWO, { cite: [] })]).refused).toEqual(["manga:7: the entry cites nothing: its first cite is every row's source_page"]);
  });
});

// lib/anchors.ts (the Wikipedia writer's lib) imports lib/db.ts, which needs a database's env at import: the pure
// functions are read with db stood in by the in-memory fake, which no case here calls
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => { throw new Error('no db in this test'); }));
const { boundariesBesideHeld, closeLastWikiVolume } = await import('./anchors');

describe('a patch (patch: true): some volumes of a manga, beside its other rows (my call 5 of RM81 wave 1, 2026-12-20)', () => {
  const patch = (volumes: RuledVolume[], o: Partial<RulingEntry<VolumeTable>> = {}) => entry([], { value: { volumes, patch: true }, ...o });
  const wiki = (volume: number, chapter_start: number, chapter_end: number | null) => stored({ volume, chapter_start, chapter_end, source: 'wikipedia', source_page: 'List of X chapters' });
  // a closed manga of five volumes, 30 chapters: Wikipedia holds v1, v2 and v5, the patch v3 and v4
  const PAGE = [wiki(1, 1, 6), wiki(2, 7, 12), wiki(5, 25, 30)];
  const MID: RuledVolume[] = [{ volume: 3, start: 13, end: 18 }, { volume: 4, start: 19, end: 24 }];
  const S30 = series({ total_chapters: 30, total_volumes: 5 });
  it('beside Wikipedia rows, plans its volumes as NEW research rows and reads the page rows without planning them', () => {
    const plan = planVolumeTables(input(PAGE, [S30]), [patch(MID)]);
    expect(plan.refused).toEqual([]);
    expect(plan.rows.map((r) => [r.volume, r.action, r.set.chapter_start, r.set.chapter_end])).toEqual([[3, 'new', 13, 18], [4, 'new', 19, 24]]);
    expect(volumeTableLines(plan).slice(0, 2)).toEqual(['manga:7 (s; closed, N35 total 30; a patch)', '  stored: v1 1-6 wikipedia · v2 7-12 wikipedia · v5 25-30 wikipedia']);
    expect(volumeTableFlags(plan)).toBe(`--apply --expect-rows 2 --expect-plan ${plan.hash}`);
  });
  it('a stored research row at a patch volume stands or is REPLACED, as in a whole table', () => {
    const plan = planVolumeTables(input([...PAGE, stored({ volume: 3, chapter_start: 13, chapter_end: 18 }), stored({ volume: 4, chapter_start: 19, chapter_end: 23 })], [S30]), [patch(MID)]);
    expect(plan.refused).toEqual([]);
    expect(plan.standing).toEqual(['manga:7 v3: 13-18 stands (research)']);
    expect(plan.rows.map((r) => [r.volume, r.action])).toEqual([[4, 'replaced']]);
  });
  it('a patch volume a Wikipedia row holds is refused, the pair named', () => {
    const plan = planVolumeTables(input(PAGE, [S30]), [patch([{ volume: 2, start: 7, end: 12 }, ...MID])]);
    expect(plan.refused).toEqual(["manga:7: v2: the patch's 7-12 and the wikipedia row there (7-12, List of X chapters) are one volume; a patch names only volumes a page does not hold"]);
    expect(plan.rows).toEqual([]);
    expect(volumeTableFlags(plan)).toBeNull();
  });
  it('a partial table alone is planned: open on a running manga, closing at the N35 total on a closed one', () => {
    const TAIL: RuledVolume[] = [{ volume: 28, start: 270, end: 279 }, { volume: 29, start: 280, end: null }];
    const running = planVolumeTables(input([], [series({ total_chapters: null, total_volumes: null, manga_status: 'releasing' })]), [patch(TAIL)]);
    expect(running.refused).toEqual([]);
    expect(running.rows.map((r) => [r.volume, r.action, r.set.chapter_start, r.set.chapter_end])).toEqual([[28, 'new', 270, 279], [29, 'new', 280, null]]);
    const closed = planVolumeTables(input([], [series({ total_chapters: 290 })]), [patch([TAIL[0], { volume: 29, start: 280, end: 290 }])]);
    expect(closed.refused).toEqual([]);
    expect(planVolumeTables(input([], [series({ total_chapters: 290 })]), [patch(TAIL)]).refused).toEqual(['manga:7: the manga is closed (T32): the patch names its last volume, v29, which ends at open, not at its N35 total 290']);
  });
  it('the N35 total is not read when a stored row stands after the patch', () => {
    expect(volumePatchProblems(MID, PAGE, { total: 999, closed: true })).toEqual([]);
  });
  it.each<[string, RuledVolume[], string]>([
    ['V9: an END short of the stored next volume', [{ volume: 3, start: 13, end: 18 }, { volume: 4, start: 19, end: 23 }], 'V9: v4 ends at 23 and v5 (wikipedia) starts at 25; a volume ends where the next begins'],
    ['V9: an END past the stored next volume\'s START', [{ volume: 3, start: 13, end: 18 }, { volume: 4, start: 19, end: 25 }], 'V9: v4 ends at 25 and v5 (wikipedia) starts at 25; a volume ends where the next begins'],
    ['V9: an open END before a stored volume', [{ volume: 3, start: 13, end: 18 }, { volume: 4, start: 19, end: null }], "v4: an open END before v5 (wikipedia); only the manga's last volume may be open (V9)"],
    ['V1: a START not above the stored volume before', [{ volume: 3, start: 7, end: 18 }, { volume: 4, start: 19, end: 24 }], "V1: v3 starts at 7, not above v2 (wikipedia)'s 7"],
    ['a volume named twice', [{ volume: 3, start: 13, end: 18 }, { volume: 3, start: 19, end: 24 }], 'v3 is named twice'],
  ])('%s is refused', (_name, volumes, problem) => {
    expect(volumePatchProblems(volumes, PAGE, { total: 30, closed: true })).toContain(problem);
  });
  it('across a volume no row holds, an END need only fall below the next row\'s START', () => {
    const page = [wiki(1, 1, 6), wiki(5, 25, 30)];
    expect(volumePatchProblems([{ volume: 3, start: 13, end: 18 }], page, { total: 30, closed: true })).toEqual([]);
    expect(volumePatchProblems([{ volume: 3, start: 13, end: 25 }], page, { total: 30, closed: true })).toEqual(['V9: v3 ends at 25, not below v5 (wikipedia)\'s start 25']);
  });
  it('a research row at a volume the patch does not name still refuses the manga (this writer deletes nothing)', () => {
    const plan = planVolumeTables(input([...PAGE, stored({ volume: 6, chapter_start: 31, chapter_end: 32 })], [S30]), [patch(MID)]);
    expect(plan.refused).toEqual(['manga:7: a research row stands at v6 (31-32), a volume the table does not name; this writer deletes nothing']);
  });
  it('a whole table (no patch field) that does not start at v1 is refused, named a patch', () => {
    expect(planVolumeTables(input([], [series({ total_chapters: 24 })]), [entry(MID)]).refused).toEqual(['manga:7: a whole table starts at v1, and this one starts at v3: a table of only some volumes is a patch (patch: true)']);
  });
  it("the Wikipedia writer's plan for the manga keeps the patch's volumes: no page row is inserted there, the last page volume closes nothing", () => {
    const plan = planVolumeTables(input(PAGE, [S30]), [patch(MID)]);
    const held = plan.rows.map((r) => ({ ...(r.set as StoredBoundary) }));
    // volumes-backfill.ts's parsedRows for the page, which lists all five volumes (its v3 and v4 cut where the patch's are)
    const parsed = [1, 2, 3, 4, 5].map((v, i) => ({ manga_anilist_id: 7, volume: v, chapter_start: [1, 7, 13, 19, 25][i], chapter_end: [6, 12, 18, 23, 30][i], source: 'wikipedia', source_page: 'List of X chapters' }));
    const beside = boundariesBesideHeld(parsed, held);
    expect(beside.insert.map((r) => r.volume)).toEqual([1, 2, 5]);
    expect(beside.disagree.map((d) => [d.wiki.volume, d.held.source, d.held.chapter_end])).toEqual([[4, 'research', 24]]);
    expect(closeLastWikiVolume({ volume: 5, chapterStart: 25, chapterEnd: 30 }, held)).toEqual({ chapterEnd: 30, conflicts: [] });
  });
});

describe('volumeTableProblems: each check refuses a broken table', () => {
  const closed = { total: 12, closed: true }, running = { total: null, closed: false };
  it.each<[string, RuledVolume[], { total: number | null; closed: boolean }, string]>([
    ['no volume', [], closed, 'the table names no volume'],
    ['V1: a start that does not rise', [{ volume: 1, start: 1, end: 6 }, { volume: 2, start: 1, end: 12 }], closed, "V1: v2 starts at 1, not above v1's 1"],
    ['V9: a gap between volumes', [{ volume: 1, start: 1, end: 5 }, { volume: 2, start: 7, end: 12 }], closed, 'V9: v1 ends at 5 and v2 starts at 7; a volume ends where the next begins'],
    ['V9: an overlap', [{ volume: 1, start: 1, end: 7 }, { volume: 2, start: 7, end: 12 }], closed, 'V9: v1 ends at 7 and v2 starts at 7; a volume ends where the next begins'],
    ['V9: an open END before the last', [{ volume: 1, start: 1, end: null }, { volume: 2, start: 7, end: 12 }], closed, 'v1: an open END before v2; only the last volume may be open (V9)'],
    ['N35: a closed manga whose last volume is not at its total', [{ volume: 1, start: 1, end: 6 }, { volume: 2, start: 7, end: 11 }], closed, 'the manga is closed (T32): its last volume, v2, ends at 11, not at its N35 total 12'],
    ['N35: a closed manga whose last volume is open', [{ volume: 1, start: 1, end: 6 }, { volume: 2, start: 7, end: null }], closed, 'the manga is closed (T32): its last volume, v2, ends at open, not at its N35 total 12'],
    ['N35: a closed manga with no known total', TWO, { total: null, closed: true }, "the manga is closed (T32) with no known total: the last volume's close cannot be read (N35)"],
    ['volumes that skip a number', [{ volume: 1, start: 1, end: 6 }, { volume: 3, start: 7, end: 12 }], closed, 'v1 is followed by v3: the volumes skip or repeat a number'],
    ['a volume that is not a whole number from 1', [{ volume: 0, start: 1, end: 12 }], closed, 'volume 0 is not a whole number from 1'],
    ['START above END', [{ volume: 1, start: 7, end: 6 }], running, 'v1: START 7 is above END 6'],
    ['a chapter that is not a number', [{ volume: 1, start: Number.NaN, end: 6 }], running, 'v1: NaN-6 is not a chapter range (finite numbers, 0 or more)'],
  ])('%s', (_name, table, facts, problem) => {
    expect(volumeTableProblems(table, facts)).toContain(problem);
  });
  it('holds a fractional start after a whole end (Tokyo Ghoul:re v3 31, v4 from 31.5), and an open last volume on a running manga', () => {
    expect(volumeTableProblems([{ volume: 3, start: 21, end: 31 }, { volume: 4, start: 31.5, end: 41 }], running)).toEqual([]);
    expect(volumeTableProblems([{ volume: 1, start: 1, end: 6 }, { volume: 2, start: 7, end: null }], running)).toEqual([]);
    expect(volumeTableProblems(TWO, closed)).toEqual([]);
  });
  it('a broken table refuses its manga in the plan, and nothing of it is planned', () => {
    const plan = planVolumeTables(input(), [entry([{ volume: 1, start: 1, end: 5 }, { volume: 2, start: 7, end: 12 }])]);
    expect(plan.refused).toEqual(['manga:7: V9: v1 ends at 5 and v2 starts at 7; a volume ends where the next begins']);
    expect(plan.rows).toEqual([]);
  });
});

describe('mangaFactsOf', () => {
  it('reads the N35 total as ruled, not as stored', () => {
    expect(mangaFactsOf([series({ id: 'soul-eater-not', manga_anilist_id: 53661, total_chapters: 41 })], 53661)).toEqual({ series: ['soul-eater-not'], total: 31, closed: true, problems: [] });
  });
  it('series of one manga that disagree on the total, or on being closed, are a problem', () => {
    expect(mangaFactsOf([series({ id: 'a' }), series({ id: 'b', total_chapters: 13 })], 7).problems).toEqual(['the series of manga 7 hold different totals (a 12, b 13)']);
    expect(mangaFactsOf([series({ id: 'a' }), series({ id: 'b', manga_status: 'releasing' })], 7).problems).toEqual(['the series of manga 7 disagree on whether it is closed (a closed, b running)']);
  });
});

describe('volumeTableHash', () => {
  const others: RuledVolume[] = [{ volume: 1, start: 1, end: 3 }, { volume: 2, start: 4, end: 9 }];
  const twoManga = (a: RulingEntry<VolumeTable>, b: RulingEntry<VolumeTable>) => planVolumeTables(input([], [series(), series({ id: 't', manga_anilist_id: 9, total_chapters: 9 })]), [a, b]);
  it('is order-free: the entries and their volumes in any order hash the same', () => {
    const a = twoManga(entry(TWO), entry(others, { seriesId: 'manga:9' }));
    const b = twoManga(entry(others.slice().reverse(), { seriesId: 'manga:9' }), entry(TWO.slice().reverse()));
    expect(a.refused).toEqual([]);
    expect(b.hash).toBe(a.hash);
    expect(volumeTableHash(a.rows.slice().reverse())).toBe(a.hash);
  });
  it('moves with one value: a chapter set, or a value read', () => {
    const base = planVolumeTables(input(), [entry(TWO)]).hash;
    expect(planVolumeTables(input(), [entry([{ volume: 1, start: 1, end: 5 }, { volume: 2, start: 6, end: 12 }])]).hash).not.toBe(base);
    const replaced = planVolumeTables(input([stored({ volume: 2, chapter_start: 7, chapter_end: 11 })]), [entry(TWO)]).hash;
    expect(planVolumeTables(input([stored({ volume: 2, chapter_start: 7, chapter_end: 11, source_page: 'another page' })]), [entry(TWO)]).hash).not.toBe(replaced);
  });
});

describe('volumeTableMode', () => {
  it('reads --dry-run, or --apply --expect-rows N --expect-plan H; refuses the rest by name', () => {
    expect(volumeTableMode(['--dry-run'])).toEqual({ mode: 'dry' });
    expect(volumeTableMode(['--apply', '--expect-rows', '5', '--expect-plan', '0123456789ab'])).toEqual({ mode: 'apply', expectRows: 5, expectPlan: '0123456789ab' });
    expect(volumeTableMode([])).toHaveProperty('refused');
    expect(volumeTableMode(['--dry-run', '--apply'])).toHaveProperty('refused');
    expect(volumeTableMode(['--apply', '--expect-plan', '0123456789ab'])).toEqual({ refused: "--apply needs --expect-rows N, the dry run's row count" });
    expect(volumeTableMode(['--apply', '--expect-rows', '5x', '--expect-plan', '0123456789ab'])).toEqual({ refused: "--apply needs --expect-rows N, the dry run's row count" });
    expect(volumeTableMode(['--apply', '--expect-rows', '5'])).toEqual({ refused: "--apply needs --expect-plan H, the dry run's hash" });
  });
});

// ---- the apply, over a fake table that holds the key (manga, volume) and runs each statement as one
type Row = Record<string, unknown>;
function fakeClient(table: Row[]): BoundaryClient {
  type F = ['eq' | 'is', string, unknown];
  const match = (fs: F[]) => (r: Row) => fs.every(([k, c, v]) => (k === 'is' ? r[c] == null : r[c] === v));
  const copy = (rows: Row[]) => rows.map((r) => ({ ...r }));
  return {
    from: () => ({
      insert: (row: Row) => ({
        select: async () => {
          if (table.some((r) => r.manga_anilist_id === row.manga_anilist_id && r.volume === row.volume)) return { data: null, error: { message: 'duplicate key value violates unique constraint "volume_boundaries_pkey"' } };
          table.push({ ...row });
          return { data: [{ ...row }], error: null };
        },
      }),
      update: (set: Row) => {
        const fs: F[] = [];
        const f = { eq: (c: string, v: unknown) => (fs.push(['eq', c, v]), f), is: (c: string) => (fs.push(['is', c, null]), f), select: async () => { const hit = table.filter(match(fs)); for (const r of hit) Object.assign(r, set); return { data: copy(hit), error: null }; } };
        return f;
      },
      select: () => {
        const fs: F[] = [];
        const q = { eq: (c: string, v: unknown) => (fs.push(['eq', c, v]), q), then: (ok: (x: { data: Row[]; error: null }) => unknown, no?: (e: unknown) => unknown) => Promise.resolve({ data: copy(table.filter(match(fs))), error: null }).then(ok, no) };
        return q;
      },
    }),
  } as unknown as BoundaryClient;
}
function fakeRun() {
  const calls: { started: number; finished: { status: string; changed: number; note: string }[] } = { started: 0, finished: [] };
  const run: RunLog = { start: async () => (calls.started++, 41), finish: async (_id, status, c, note) => { calls.finished.push({ status, changed: c.changed, note }); } };
  return { run, calls };
}
const asRow = (b: StoredBoundary): Row => ({ ...b });

describe('applyVolumeTablePlan', () => {
  it('writes the plan exactly under one run row, and reads it back', async () => {
    const before = [stored({ volume: 1 }), stored({ volume: 2, chapter_start: 7, chapter_end: 11 })];
    const plan = planVolumeTables(input(before), [entry(TWO)]);
    const table = before.map(asRow);
    const { run, calls } = fakeRun();
    const n = await applyVolumeTablePlan({ client: fakeClient(table), plan, expectRows: plan.changes, expectPlan: plan.hash, run, note: 'n', log: () => {} });
    expect(n).toBe(1);
    expect(table).toEqual([asRow(stored({ volume: 1 })), { manga_anilist_id: 7, volume: 2, chapter_start: 7, chapter_end: 12, source: 'research', source_page: CITE }]);
    expect(calls).toEqual({ started: 1, finished: [{ status: 'ok', changed: 1, note: 'n' }] });
    const fresh = planVolumeTables(input(), [entry(TWO)]);
    const empty: Row[] = [];
    await applyVolumeTablePlan({ client: fakeClient(empty), plan: fresh, expectRows: 2, expectPlan: fresh.hash, run: fakeRun().run, note: 'n', log: () => {} });
    expect(empty).toEqual(fresh.rows.map((r) => r.set));
  });
  it('refuses a stale plan (its count or hash not the dry run\'s) and a refused one before any write or run row', async () => {
    const plan = planVolumeTables(input(), [entry(TWO)]);
    const table: Row[] = [];
    const { run, calls } = fakeRun();
    await expect(applyVolumeTablePlan({ client: fakeClient(table), plan, expectRows: 2, expectPlan: 'ffffffffffff', run, note: 'n', log: () => {} })).rejects.toThrow(`the plan is 2 rows, ${plan.hash}; the run expected 2, ffffffffffff. Dry-run again. Nothing written`);
    await expect(applyVolumeTablePlan({ client: fakeClient(table), plan, expectRows: 3, expectPlan: plan.hash, run, note: 'n', log: () => {} })).rejects.toThrow('Nothing written');
    const refused = planVolumeTables(input([stored({ volume: 1, source: 'wikipedia' })]), [entry(TWO)]);
    await expect(applyVolumeTablePlan({ client: fakeClient(table), plan: refused, expectRows: 0, expectPlan: refused.hash, run, note: 'n', log: () => {} })).rejects.toThrow('1 refused: rule them and dry-run again. Nothing written');
    expect(table).toEqual([]);
    expect(calls.started).toBe(0);
  });
  it('a row changed since the dry run matches nothing: the run stops, names it and the rows before it, and closes as an error', async () => {
    const before = [stored({ volume: 1, chapter_end: 5 }), stored({ volume: 2, chapter_start: 6, chapter_end: 11 })];
    const plan = planVolumeTables(input(before), [entry(TWO)]);
    expect(plan.rows.map((r) => r.action)).toEqual(['replaced', 'replaced']);
    const table = before.map(asRow);
    table[1].chapter_end = 10; // another writer, between the dry run and the apply
    const { run, calls } = fakeRun();
    await expect(applyVolumeTablePlan({ client: fakeClient(table), plan, expectRows: 2, expectPlan: plan.hash, run, note: 'n', log: () => {} })).rejects.toThrow(/manga:7 v2: the row is not what the plan read\. Planned against .*"chapter_end":11.*; stored now .*"chapter_end":10.*\. Nothing written there\. Already written: manga:7 v1 replaced/);
    expect(table[1].chapter_end).toBe(10);
    expect(calls.finished.map((f) => f.status)).toEqual(['error']);
  });
  it('a row that appeared since the dry run refuses the INSERT: the run stops', async () => {
    const plan = planVolumeTables(input(), [entry(TWO)]);
    const table: Row[] = [asRow(stored({ volume: 2, chapter_start: 7, chapter_end: 12 }))];
    const { run, calls } = fakeRun();
    await expect(applyVolumeTablePlan({ client: fakeClient(table), plan, expectRows: 2, expectPlan: plan.hash, run, note: 'n', log: () => {} })).rejects.toThrow(/manga:7 v2: the INSERT was refused \(duplicate key.*Already written: manga:7 v1 new/);
    expect(calls.finished.map((f) => f.status)).toEqual(['error']);
  });
});

describe('applyVolumeTablePlan: the read back', () => {
  it('a statement that answers a row the table does not then hold stops the run at the read back', async () => {
    const plan = planVolumeTables(input(), [entry(TWO)]);
    const table: Row[] = [];
    const real = fakeClient(table);
    const lying = { from: () => ({ ...real.from('volume_boundaries'), insert: (row: Row) => ({ select: async () => ({ data: [{ ...row }], error: null }) }) }) } as unknown as BoundaryClient;
    const { run, calls } = fakeRun();
    await expect(applyVolumeTablePlan({ client: lying, plan, expectRows: 2, expectPlan: plan.hash, run, note: 'n', log: () => {} })).rejects.toThrow(/manga:7 v1: read back after the write, null; planned .*Already written: manga:7 v1 new, manga:7 v2 new/);
    expect(calls.finished.map((f) => f.status)).toEqual(['error']);
  });
});

describe("Soul Eater Not!'s table (manga:53661, Sean 2026-12-19)", () => {
  const SEN = series({ id: 'soul-eater-not', manga_anilist_id: 53661, total_chapters: 41, total_volumes: 5 });
  it('is the five volumes as ruled, citing the two verdicts', () => {
    expect(VOLUME_TABLES['manga:53661'].volumes).toEqual([{ volume: 1, start: 1, end: 6 }, { volume: 2, start: 7, end: 15 }, { volume: 3, start: 16, end: 20 }, { volume: 4, start: 21, end: 25 }, { volume: 5, start: 26, end: 31 }]);
    expect(ENTRIES.find((e) => e.seriesId === 'manga:53661')?.cite).toEqual(['docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json', 'docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not-jp.json']);
    for (const e of ENTRIES) expect(mangaIdOfKey(e.seriesId)).not.toBeNull();
  });
  it('plans five NEW rows on a manga with no table, its last volume closing at the N35 total 31 (the stored 41 is AniList\'s)', () => {
    // the fixture holds Soul Eater Not!'s series alone, so its entry alone is planned (the map holds others since 2026-12-19)
    const plan = planVolumeTables(input([], [SEN]), ENTRIES.filter((e) => e.seriesId === 'manga:53661'));
    expect(plan.refused).toEqual([]);
    expect(plan.rows.map((r) => [r.volume, r.action, r.set.chapter_start, r.set.chapter_end, r.set.source_page])).toEqual([1, 2, 3, 4, 5].map((v, i) => [v, 'new', [1, 7, 16, 21, 26][i], [6, 15, 20, 25, 31][i], 'docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json']));
    expect(volumeTableLines(plan)).toEqual([
      'manga:53661 (soul-eater-not; closed, N35 total 31)',
      '  stored: no row',
      ...['1-6', '7-15', '16-20', '21-25', '26-31'].map((r, i) => `  v${i + 1}: no row -> ${r} research, NEW`),
    ]);
  });
});

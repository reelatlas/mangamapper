// lib/walk-input.ts#readWalkInput — the walk's one reader (C2; RM78 step 4 piece 1, 2026-12-20): the five tables, the
// series filter on every read, the rows grouped by series then episode, and what the paged read refuses. The fake
// reader pages through lib/paged-read.ts#walkPages with the table's key (tableKey), as lib/db.ts#selectAll does, so a
// table it may not page, a short walk and a key read twice are refused here as there. No clock, no database.
import { describe, expect, it } from 'vitest';
import { groupChapterRows, readWalkInput, saveWalkInput, savedWalkInput, WALK_CHAPTER_ROW_COLUMNS, type WalkChapterRow } from './walk-input';
import { EPISODE_CHAPTER_COLUMNS } from './episode-chapters';
import { tableKey, walkPages } from './paged-read';
import { readContinueRulingInput, walkFromInput, walkSeries } from './continues';
import { ANCHOR_SUPPRESSED } from './rulings/anchor-suppressed';
import type { Reader } from './anchor-research-write';

type Row = Record<string, unknown>;
type Call = { table: string; select: string; ins: [string, readonly string[]][]; nots: [string, string, null][]; orders: string[] };
type Fault = 'repeat' | 'short';

/** a reader over in-memory tables with the filters the walk's reads use (in, not … is null, order), paged by twos */
function fakeReader(tables: Record<string, Row[]>, fault: Partial<Record<string, Fault>> = {}): { read: Reader; calls: Call[] } {
  const calls: Call[] = [];
  const read = (async <T,>(table: string, select: string, filter: (q: unknown) => unknown): Promise<T[]> => {
    const key = tableKey(table); // selectAll refuses a table with no registered key before the first page
    const call: Call = { table, select, ins: [], nots: [], orders: [] };
    const q = {
      in(c: string, v: readonly string[]) { call.ins.push([c, v]); return q; },
      not(c: string, op: string, v: null) { call.nots.push([c, op, v]); return q; },
      order(c: string) { call.orders.push(c); return q; },
    };
    filter(q);
    for (const c of key) call.orders.push(c);
    calls.push(call);
    const cols = select.split(', ');
    let rows = tables[table] ?? [];
    for (const [c, v] of call.ins) rows = rows.filter((r) => v.includes(String(r[c])));
    for (const [c] of call.nots) rows = rows.filter((r) => r[c] != null);
    const projected = rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c] ?? null])));
    const served = fault[table] === 'repeat' ? [...projected, projected[0]] : projected;
    const count = fault[table] === 'short' ? projected.length + 1 : projected.length;
    return walkPages<T>(table, key, async (from, to, first) => ({ data: served.slice(from, to + 1) as T[], error: null, count: first ? count : null }), 2);
  }) as Reader;
  return { read, calls };
}

const A = 'alpha-series', B = 'beta-series', C = 'gamma-series';
const chapterRow = (o: Partial<WalkChapterRow> & { id: number; series_id: string; seq: number }): WalkChapterRow => ({
  episode: 1, watch_position: null, work: null, volume: null, chapter: 1, extent: 'whole', story_weight: null, pages_from: null, pages_to: null,
  reshown: false, first_episode: null, note: null, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: null, ...o,
});
const anchor = (series_id: string, episode: number, chapter: number, chapters_adapted: string) => ({ series_id, episode, chapter, start_chapter: null, chapters_adapted, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'manual' });
const tables = (): Record<string, Row[]> => ({
  series: [A, B, C].map((id) => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: 100, latest_known_chapters: null })),
  chapter_anchors: [anchor(A, 1, 2, '1, 2'), anchor(A, 2, 4, '3, 4'), anchor(B, 1, 3, '1-3'), anchor(C, 1, 1, '1')],
  episodes: [{ series_id: A, number: 1, type: 'canon' }, { series_id: A, number: 2, type: 'canon' }, { series_id: B, number: 1, type: 'canon' }, { series_id: C, number: 1, type: 'canon' }],
  episode_annotations: [{ series_id: A, episode: 2, kind: 'abridged', chapters: '3' }, { series_id: C, episode: 1, kind: 'recap', chapters: null }],
  episode_chapters: [
    chapterRow({ id: 5, series_id: A, episode: 2, seq: 2, chapter: 4 }),
    chapterRow({ id: 3, series_id: A, episode: 1, seq: 1, chapter: 1 }),
    chapterRow({ id: 4, series_id: A, episode: 2, seq: 1, chapter: 3, extent: 'partially_adapted' }),
    chapterRow({ id: 6, series_id: B, episode: 1, seq: 1, chapter: 1 }),
    chapterRow({ id: 7, series_id: A, episode: null, watch_position: 1.5, seq: 1, chapter: 9 }),
    chapterRow({ id: 8, series_id: C, episode: 1, seq: 1, chapter: 1 }),
  ] as unknown as Row[],
});

describe('readWalkInput: the walk reads five tables, through the paged reader', () => {
  it('reads series, chapter_anchors, episodes, episode_annotations and episode_chapters, each once, every row column of the lib', async () => {
    const { read, calls } = fakeReader(tables());
    await readWalkInput(read, null);
    expect(calls.map((c) => c.table)).toEqual(['series', 'chapter_anchors', 'episodes', 'episode_annotations', 'episode_chapters']);
    expect(calls[0].select).toBe('id, status, mapping_mode, source_type, total_chapters, latest_known_chapters');
    expect(calls[1].select).toBe('series_id, episode, chapter, start_chapter, chapters_adapted, continue_chapter, continue_kind, continue_note, continue_source, source');
    expect(calls[2].select).toBe('series_id, number, type');
    expect(calls[3].select).toBe('series_id, episode, kind, chapters');
    expect(calls[4].select.split(', ')).toEqual(['id', ...EPISODE_CHAPTER_COLUMNS]);
    expect(WALK_CHAPTER_ROW_COLUMNS.slice(1)).toEqual([...EPISODE_CHAPTER_COLUMNS]);
  });
  it('every read ends its order with the table key (RM102), and a film\'s rows are left out at the read', async () => {
    const { read, calls } = fakeReader(tables());
    await readWalkInput(read, null);
    for (const c of calls) expect(c.orders.slice(-tableKey(c.table).length)).toEqual([...tableKey(c.table)]);
    expect(calls[4].nots).toEqual([['episode', 'is', null]]);
  });
  it('a series filter goes to every read, deduplicated and sorted; no filter reads every series', async () => {
    const named = fakeReader(tables());
    const input = await readWalkInput(named.read, [B, A, B]);
    expect(named.calls.map((c) => c.ins)).toEqual([[['id', [A, B]]], ...Array(4).fill([['series_id', [A, B]]])]);
    expect(input.series.map((s) => s.id)).toEqual([A, B]);
    expect(input.anchors.map((a) => a.series_id)).toEqual([A, A, B]);
    expect(input.annotations.map((a) => a.series_id)).toEqual([A]);
    expect([...input.chapterRows.keys()]).toEqual([A, B]);
    const all = fakeReader(tables());
    expect((await readWalkInput(all.read, null)).series.map((s) => s.id)).toEqual([A, B, C]);
    expect(all.calls.every((c) => c.ins.length === 0)).toBe(true);
  });
  it('groups the rows by series, then episode, each episode in its list order', async () => {
    const { read } = fakeReader(tables());
    const input = await readWalkInput(read, null);
    expect([...input.chapterRows.keys()]).toEqual([A, B, C]);
    expect([...input.chapterRows.get(A)!.keys()].sort()).toEqual([1, 2]);
    expect(input.chapterRows.get(A)!.get(1)!.map((r) => r.id)).toEqual([3]);
    expect(input.chapterRows.get(A)!.get(2)!.map((r) => [r.seq, r.chapter, r.extent])).toEqual([[1, 3, 'partially_adapted'], [2, 4, 'whole']]);
    expect(input.chapterRows.get(B)!.get(1)!.map((r) => r.id)).toEqual([6]);
  });
  it('groupChapterRows leaves out a row at a watch position and breaks a seq tie by the key', () => {
    const g = groupChapterRows([
      chapterRow({ id: 9, series_id: A, episode: 3, seq: 1 }),
      chapterRow({ id: 2, series_id: A, episode: 3, seq: 1 }),
      chapterRow({ id: 1, series_id: A, episode: null, watch_position: 2, seq: 1 }),
    ]);
    expect([...g.get(A)!.keys()]).toEqual([3]);
    expect(g.get(A)!.get(3)!.map((r) => r.id)).toEqual([2, 9]);
  });
  it.each(['series', 'chapter_anchors', 'episodes', 'episode_annotations', 'episode_chapters'])('refuses what the paged read refuses on %s: a key read twice, a short walk', async (table) => {
    await expect(readWalkInput(fakeReader(tables(), { [table]: 'repeat' }).read, null)).rejects.toThrow(/read twice/);
    await expect(readWalkInput(fakeReader(tables(), { [table]: 'short' }).read, null)).rejects.toThrow(/walk incomplete/);
  });
  it('a table the paged read may not page is refused before its first page (the reader reads none)', async () => {
    const { read } = fakeReader(tables());
    await expect(read('no_such_table', 'id', (q) => q)).rejects.toThrow(/no primary key registered/);
  });
});

describe('the walk built on the input (walkFromInput, readContinueRulingInput)', () => {
  it('walkFromInput is walkSeries on the input, scope for scope, its rows carried in', async () => {
    const { read } = fakeReader(tables());
    const input = await readWalkInput(read, null);
    for (const scope of ['healer', 'audit'] as const) {
      const a = walkFromInput(input, scope), b = walkSeries(input.series, input.anchors, input.annotations, input.types, scope, { chapterRows: input.chapterRows });
      expect([...a.walks]).toEqual([...b.walks]);
      expect([...a.indexes.keys()]).toEqual([...b.indexes.keys()]);
    }
  });
  it('the walk reads the rows it is handed (RM78 step 4): alpha ep 2 holds chapter 3 as a part on its row, bare in its sentence', async () => {
    const { read } = fakeReader(tables());
    const input = await readWalkInput(read, null);
    const fromRows = walkFromInput(input).indexes.get(A)!;
    const fromSentence = walkSeries(input.series, input.anchors, input.annotations, input.types).indexes.get(A)!;
    expect(fromRows.rowsOf(fromRows.rows[1])?.map((x) => [x.unit, x.kind])).toEqual([[3, 'part'], [4, 'whole']]);
    expect(fromSentence.rowsOf(fromSentence.rows[1])).toBeNull();
    // its row says a part of 3; alone it would finish nothing. The episode's `abridged` annotation counts it adapted,
    // over the row as over the sentence (the interim precedence of 2026-12-20)
    expect(fromRows.finishedAt(3, 2)).toBe(true);
    expect(walkSeries(input.series, input.anchors, [], input.types, 'healer', { chapterRows: input.chapterRows }).indexes.get(A)!.finishedAt(3, 2)).toBe(false);
    expect(fromSentence.finishedAt(3, 2)).toBe(true); // a bare listing
  });
  it('a saved input walks as the input read: through JSON and back, every walk the same, the rows\' two free-text columns left out', async () => {
    const t = tables();
    (t.episode_chapters[0] as Row).note = 'a note of the row';
    (t.episode_chapters[0] as Row).verdict = 'batch/verdict.json';
    const input = await readWalkInput(fakeReader(t).read, null);
    const saved = JSON.parse(JSON.stringify(saveWalkInput(input))) as ReturnType<typeof saveWalkInput>;
    expect(saved.chapter_rows.map((r) => r.id).sort()).toEqual([3, 4, 5, 6, 8]); // the film's row (7) is not the walk's
    expect(saved.chapter_rows.every((r) => !('note' in r) && !('verdict' in r))).toBe(true);
    expect(Object.keys(saved.chapter_rows[0]).sort()).toEqual(WALK_CHAPTER_ROW_COLUMNS.filter((c) => c !== 'note' && c !== 'verdict').sort());
    const back = savedWalkInput(saved);
    expect([...back.chapterRows.get(A)!.get(2)!.map((r) => [r.seq, r.chapter, r.extent])]).toEqual([[1, 3, 'partially_adapted'], [2, 4, 'whole']]);
    for (const scope of ['healer', 'audit'] as const) expect([...walkFromInput(back, scope).walks]).toEqual([...walkFromInput(input, scope).walks]);
  });
  it('readContinueRulingInput returns its shape as before, gaining the rows', async () => {
    const { read, calls } = fakeReader(tables());
    const cin = await readContinueRulingInput(read, [A]);
    expect(calls.map((c) => c.table)).toEqual(['series', 'chapter_anchors', 'episodes', 'episode_annotations', 'episode_chapters']);
    expect(cin.rows.map((r) => r.episode)).toEqual([1, 2]);
    expect([...cin.walks.keys()]).toEqual([`${A}#1`, `${A}#2`]);
    expect([...cin.indexes.keys()]).toEqual([A]);
    expect(cin.types.length).toBe(2);
    expect(cin.totals.get(A)).toBe(100);
    expect([...cin.chapterRows.get(A)!.keys()].sort()).toEqual([1, 2]);
  });
  it('the scope stays each place\'s: healer leaves out an empty mode and no instrument, audit walks them; loose neither', async () => {
    const t = tables();
    t.series = [
      { id: A, status: 'releasing', mapping_mode: null, source_type: 'manga', total_chapters: null, latest_known_chapters: null },
      { id: B, status: 'releasing', mapping_mode: 'chapter', source_type: null, total_chapters: null, latest_known_chapters: null },
      { id: C, status: 'releasing', mapping_mode: 'loose', source_type: 'manga', total_chapters: null, latest_known_chapters: null },
    ];
    const input = await readWalkInput(fakeReader(t).read, null);
    expect([...walkFromInput(input, 'healer').indexes.keys()]).toEqual([]);
    expect([...walkFromInput(input, 'audit').indexes.keys()]).toEqual([A, B]);
  });
  it('suppressA44: on by default (an A44 row is never not mapped); off is the conversion EVENT\'s walk', () => {
    const lone = (e: readonly number[]) => e.find((x) => x > 1 && !e.includes(x - 1) && !e.includes(x + 1));
    const [sid, eps] = Object.entries(ANCHOR_SUPPRESSED).find(([, e]) => lone(e) != null)!;
    const n = lone(eps)!;
    const series = [{ id: sid, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga' }];
    const anchors = [anchor(sid, n - 1, 1, '1'), anchor(sid, n + 1, 3, '3')];
    const types = [n - 1, n, n + 1].map((number) => ({ series_id: sid, number, type: 'canon' }));
    const on = walkSeries(series, anchors, [], types).indexes.get(sid)!;
    const off = walkSeries(series, anchors, [], types, 'healer', { suppressA44: false }).indexes.get(sid)!;
    expect(on.notMapped(n)).toBe(false);
    expect(off.notMapped(n)).toBe(true);
  });
});

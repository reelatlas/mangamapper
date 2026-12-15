// RM78 step 2, round 4: the script's flags and its write, over a small fake of the one table it writes.
import { describe, expect, it } from 'vitest';
import type { EpisodeChapterRow } from './episode-chapters-convert';
import { readFlags, writeRows, type ChapterTable } from './episode-chapters-write';

/** a fake episode_chapters: rows by id; an insert may be told to fail at a call, a delete or a count to fail */
function fakeTable(o: { holds?: number; failInsertAt?: number; failDelete?: boolean; failCountAfterInsert?: boolean; keepOnDelete?: number } = {}) {
  const ids: number[] = Array.from({ length: o.holds ?? 0 }, (_, i) => -1 - i);
  let next = 1, inserts = 0;
  const client: ChapterTable = {
    from: () => ({
      select: () => Promise.resolve(o.failCountAfterInsert && inserts > 0 ? { count: null, error: { message: 'count refused' } } : { count: ids.length, error: null }),
      insert: (rows: EpisodeChapterRow[]) => ({
        select: () => {
          inserts++;
          if (inserts === o.failInsertAt) return Promise.resolve({ data: null, error: { message: 'a check refused a row' } });
          const made = rows.map(() => next++);
          ids.push(...made);
          return Promise.resolve({ data: made.map((id) => ({ id })), error: null });
        },
      }),
      delete: () => ({
        in: (_c: 'id', gone: number[]) => {
          if (o.failDelete) return Promise.resolve({ data: null, error: { message: 'delete refused' } });
          const keep = gone.slice(0, o.keepOnDelete ?? 0);
          for (const id of gone) if (!keep.includes(id)) ids.splice(ids.indexOf(id), 1);
          return Promise.resolve({ data: null, error: null });
        },
      }),
    }),
  };
  return { client, ids };
}

const row = (chapter: number): EpisodeChapterRow => ({
  series_id: 's', episode: 1, watch_position: null, seq: chapter, work: null, volume: null, chapter, extent: 'whole', pages_from: null, pages_to: null,
  reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: null,
});
const rows = (n: number) => Array.from({ length: n }, (_, i) => row(i + 1));

function harness(table: ReturnType<typeof fakeTable>, n: number, expectRows = n) {
  const logs: string[] = [], runs: { status: string; note: string }[] = [];
  let opened = 0;
  const go = () => writeRows({
    client: table.client, rows: rows(n), expectRows, fetched: n, flagged: 0, note: 'ok note', log: (s) => logs.push(s),
    run: { start: async () => ++opened, finish: async (_id, status, _c, note) => { runs.push({ status, note }); } },
  });
  return { go, logs, runs, opened: () => opened };
}

describe('the flags', () => {
  it('refuses both together, neither, and --apply without a whole --expect-rows', () => {
    expect(readFlags(['--dry-run', '--apply', '--expect-rows', '5'])).toEqual({ refused: 'give --dry-run or --apply, never both' });
    expect('refused' in readFlags([])).toBe(true);
    for (const argv of [['--apply'], ['--apply', '--expect-rows'], ['--apply', '--expect-rows', 'many'], ['--apply', '--expect-rows', '-3']]) expect('refused' in readFlags(argv), argv.join(' ')).toBe(true);
    expect(readFlags(['--dry-run'])).toEqual({ mode: 'dry' });
    expect(readFlags(['--apply', '--expect-rows', '15637'])).toEqual({ mode: 'apply', expectRows: 15637 });
  });
});

describe('the write', () => {
  it('writes every row in chunks under one run, and closes it ok', async () => {
    const t = fakeTable(), h = harness(t, 1200);
    expect(await h.go()).toBe(1200);
    expect(t.ids).toHaveLength(1200);
    expect(h.runs).toEqual([{ status: 'ok', note: 'ok note' }]);
  });
  it('refuses a count that is not the dry run’s, before any write or run', async () => {
    const t = fakeTable(), h = harness(t, 10, 11);
    await expect(h.go()).rejects.toThrow('computed 10 rows, the dry run read said 11');
    expect(t.ids).toEqual([]);
    expect(h.opened()).toBe(0);
  });
  it('refuses a table that already holds a row', async () => {
    const t = fakeTable({ holds: 3 }), h = harness(t, 10);
    await expect(h.go()).rejects.toThrow('episode_chapters already holds 3 rows');
    expect(t.ids).toHaveLength(3);
    expect(h.opened()).toBe(0);
  });
  it('takes back what it wrote on a failed insert, says the table is empty, logs it before closing the run', async () => {
    const t = fakeTable({ failInsertAt: 2 }), h = harness(t, 1200);
    await expect(h.go()).rejects.toThrow('insert at row 500: a check refused a row; 500 rows were written; the table holds no row again');
    expect(t.ids).toEqual([]);
    expect(h.logs).toEqual(['[convert-episode-chapters] insert at row 500: a check refused a row; 500 rows were written; the table holds no row again']);
    expect(h.runs).toEqual([{ status: 'error', note: 'convert-episode-chapters: insert at row 500: a check refused a row; 500 rows were written; the table holds no row again' }]);
  });
  it('never claims all were taken back: a refused delete, rows left, an unreadable count', async () => {
    await expect(harness(fakeTable({ failInsertAt: 2, failDelete: true }), 1200).go()).rejects.toThrow('the take-back failed (delete refused); the table still holds 500 rows: look before any rerun');
    await expect(harness(fakeTable({ failInsertAt: 2, keepOnDelete: 2 }), 1200).go()).rejects.toThrow('the table still holds 2 rows: look before any rerun');
    await expect(harness(fakeTable({ failCountAfterInsert: true }), 10).go()).rejects.toThrow('what is left is unknown (episode_chapters count: count refused): look before any rerun');
  });
});

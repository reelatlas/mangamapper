// RM78 step 2, round 4: the script's flags and its write, over a small fake of the one table it writes; RM78 step 3:
// the writer of a position's rows, below.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EPISODE_CHAPTER_COLUMNS, type StoredEpisodeChapterRow } from './episode-chapters';
import type { EpisodeChapterRow } from './episode-chapters-convert';
import {
  applyPlan,
  listFaults,
  listWords,
  listsOf,
  planLists,
  planWrite,
  positionKey,
  positionText,
  readFlags,
  readListFlags,
  readStored,
  readTopUpFlags,
  writeRows,
  type ChapterTable,
  type PositionClient,
  type WritePlan,
} from './episode-chapters-write';

const quotedIn = (s: string): string[] => [...s.matchAll(/'([^']+)'/g)].map((x) => x[1]);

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

// ---------------------------------------------------------------------------------------------------------------
// RM78 step 3: the writer of a position's rows, over a fake of the table and of replace_episode_chapters, which does
// what the migration's function does (its SQL is held below, and was run against a local Postgres 18 by the builder)

const MIGRATION = readFileSync(resolve(process.cwd(), 'supabase/migrations/20261216100000_replace_episode_chapters.sql'), 'utf8');

const at = (series_id: string, episode: number | null, chapters: number[], over: Partial<StoredEpisodeChapterRow> = {}, watch_position: number | null = null): StoredEpisodeChapterRow[] =>
  chapters.map((chapter, i) => ({
    series_id, episode, watch_position, seq: i + 1, work: null, volume: null, chapter, extent: 'whole', pages_from: null, pages_to: null,
    reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: null, ...over,
  }));
const order = (a: StoredEpisodeChapterRow, b: StoredEpisodeChapterRow) =>
  a.series_id.localeCompare(b.series_id) || (a.episode ?? Infinity) - (b.episode ?? Infinity) || (a.watch_position ?? Infinity) - (b.watch_position ?? Infinity) || a.seq - b.seq;

/** a fake episode_chapters behind the client the writer uses: reads paged by range with an exact count; rpc does what
 * the function does. `failRpcAt` fails that call; `shortCount` makes the server count more rows than it pages;
 * `answer` rewrites the function's answer; `afterRpc` changes the table after each call */
function fakeStore(rows: StoredEpisodeChapterRow[] = [], o: { failRpcAt?: number; shortCount?: number; answer?: (a: unknown[]) => unknown; afterRpc?: (t: StoredEpisodeChapterRow[]) => void } = {}) {
  let table = [...rows];
  const calls: { lists: { series_id: string; episode: number | null; watch_position: number | null; replaces: number; rows: Record<string, unknown>[] }[] }[] = [];
  const reads: string[][] = [];
  const client: PositionClient = {
    from: () => ({
      select: (columns: string) => {
        let ids: string[] = [];
        const q = {
          in: (_c: 'series_id', v: string[]) => { ids = v; reads.push(v); return q; },
          order: () => q,
          range: (from: number, to: number) => {
            const all = table.filter((r) => ids.includes(r.series_id)).sort(order);
            const cols = columns.split(', ');
            const page = all.slice(from, to + 1).map((r) => Object.fromEntries(cols.map((c) => [c, r[c as keyof StoredEpisodeChapterRow]])) as StoredEpisodeChapterRow);
            return Promise.resolve({ data: page, count: all.length + (o.shortCount ?? 0), error: null });
          },
        };
        return q;
      },
    }),
    rpc: (_fn, args) => {
      const lists = args.lists as (typeof calls)[number]['lists'];
      calls.push({ lists });
      if (calls.length === o.failRpcAt) return Promise.resolve({ data: null, error: { message: 'a check refused a row' } });
      let next = [...table];
      const answer: unknown[] = [];
      for (const l of lists) {
        const here = (r: StoredEpisodeChapterRow) => r.series_id === l.series_id && r.episode === l.episode && r.watch_position === l.watch_position;
        const gone = next.filter(here).length;
        if (gone !== l.replaces) return Promise.resolve({ data: null, error: { message: `${gone} rows were stored, the caller read ${l.replaces}` } });
        next = [...next.filter((r) => !here(r)), ...l.rows.map((r, i) => ({ ...(r as object), series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, seq: i + 1 }) as StoredEpisodeChapterRow)];
        answer.push({ series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, deleted: gone, inserted: l.rows.length });
      }
      table = next;
      o.afterRpc?.(table);
      return Promise.resolve({ data: o.answer ? o.answer(answer) : answer, error: null });
    },
  };
  return { client, calls, reads, table: () => table };
}

function apply(store: ReturnType<typeof fakeStore>, plan: WritePlan, over: Partial<{ expectRows: number; expectLists: number; replace: boolean }> = {}) {
  const logs: string[] = [], runs: { status: string; changed: number; note: string }[] = [];
  let opened = 0;
  const go = () => applyPlan({
    client: store.client, plan, expectRows: plan.toWrite.rows, expectLists: plan.toWrite.lists, replace: false, fetched: 7, note: 'ok note', name: 'test-writer',
    log: (s) => logs.push(s), run: { start: async () => ++opened, finish: async (_id, status, c, note) => { runs.push({ status, changed: c.changed, note }); } }, ...over,
  });
  return { go, logs, runs, opened: () => opened };
}

describe("step 3: the writer's flags", () => {
  it('takes --dry-run, or --apply with both whole counts; --replace only with --apply', () => {
    expect(readListFlags(['--dry-run'])).toEqual({ mode: 'dry' });
    expect(readListFlags(['--apply', '--expect-rows', '12', '--expect-lists', '3'])).toEqual({ mode: 'apply', expectRows: 12, expectLists: 3, replace: false });
    expect(readListFlags(['--apply', '--expect-lists', '3', '--expect-rows', '12', '--replace'])).toEqual({ mode: 'apply', expectRows: 12, expectLists: 3, replace: true });
    for (const argv of [[], ['--dry-run', '--apply'], ['--apply', '--expect-rows', '12'], ['--apply', '--expect-lists', '3'], ['--apply', '--expect-rows', '12', '--expect-lists', 'x'], ['--dry-run', '--replace']])
      expect('refused' in readListFlags(argv), argv.join(' ')).toBe(true);
  });
  it('refuses --replace under --top-up, which never replaces', () => {
    expect(readTopUpFlags(['--top-up', '--apply', '--expect-rows', '1', '--expect-lists', '1', '--replace'])).toEqual({ refused: '--top-up never replaces: --replace is refused (a stored list that differs stops the run)' });
    expect(readTopUpFlags(['--top-up', '--dry-run'])).toEqual({ mode: 'dry' });
    expect('refused' in readTopUpFlags(['--top-up', '--apply', '--expect-rows', '1'])).toBe(true);
  });
});

describe('step 3: the lists', () => {
  it('groups rows into their positions, in order, an episode apart from a watch position', () => {
    const rows = [...at('s', 1, [1, 2]), ...at('s', null, [9], {}, 1.5), ...at('t', 1, [4])];
    expect(listsOf(rows).map((l) => [positionText(l), l.rows.map((r) => r.chapter)])).toEqual([['s, episode 1', [1, 2]], ['s, watch position 1.5', [9]], ['t, episode 1', [4]]]);
  });
  it("names a caller's mistake: an empty list, a row elsewhere, a seq out of order, a position twice, both positions", () => {
    const one = listsOf(at('s', 1, [1, 2]))[0];
    expect(listFaults([{ ...one, rows: [] }])).toEqual(['s, episode 1: no rows (this writer never empties a position)']);
    expect(listFaults([{ ...one, rows: [one.rows[0], { ...one.rows[1], episode: 2 }] }])).toEqual(['s, episode 1: row 2 is at s, episode 2']);
    expect(listFaults([{ ...one, rows: [one.rows[1], one.rows[0]] }])).toEqual(['s, episode 1: row 1 has seq 2', 's, episode 1: row 2 has seq 1']);
    expect(listFaults([one, one])).toEqual(['s, episode 1: the position is given twice']);
    expect(listFaults([{ ...one, watch_position: 3, rows: one.rows.map((r) => ({ ...r, watch_position: 3 })) }])).toEqual(['s, episode 1: exactly one of episode and watch_position is set']);
    expect(listFaults([one])).toEqual([]);
  });
});

describe('step 3: the plan (the dry run)', () => {
  it('names each list new, the same (column for column), or a replacement, and counts what a write sends', () => {
    const stored = [...at('s', 2, [3, 4]).reverse(), ...at('s', 3, [5]), ...at('s', 4, [6]), ...at('s', 9, [1])];
    const lists = listsOf([...at('s', 1, [1, 2]), ...at('s', 2, [3, 4]), ...at('s', 3, [5], { note: 'a scene' }), ...at('s', 4, [6, 7])]);
    const plan = planLists(lists, stored);
    expect(plan.lists.map((p) => p.kind)).toEqual(['new', 'same', 'replacement', 'replacement']);
    expect(plan.counts).toEqual({ new: 1, same: 1, replacement: 2 });
    expect(plan.toWrite).toEqual({ lists: 3, rows: 5, replaced: 2 });
    expect(plan.refusedByP8).toEqual([]);
  });
  it('P8: a derivation writer over a research writer’s rows is refused; research over derived, or derived over derived, is not', () => {
    for (const [old, now, refused] of [['manual', 'afg', true], ['wiki', 'mu', true], ['manual', 'afg-continua', true], ['afg', 'manual', false], ['mu', 'afg', false], ['wiki', 'manual', false]] as const) {
      const plan = planLists(listsOf(at('s', 1, [1, 2], { written_by: now })), at('s', 1, [1], { written_by: old }));
      expect(plan.refusedByP8.length, `${now} over ${old}`).toBe(refused ? 1 : 0);
    }
  });
  it('reads the stored rows of every series, paged against the exact count, forty series a read', async () => {
    const ids = Array.from({ length: 45 }, (_, i) => `s${String(i).padStart(2, '0')}`);
    const stored = [...at('s00', 1, Array.from({ length: 1500 }, (_, i) => i + 1)), ...ids.slice(1).flatMap((id) => at(id, 1, [1]))];
    const store = fakeStore(stored);
    const got = await readStored(store.client, ids);
    expect(got).toHaveLength(1544);
    expect(store.reads.map((r) => r.length)).toEqual([40, 40, 5]);
    await expect(readStored(fakeStore(stored, { shortCount: 1 }).client, ids)).rejects.toThrow('episode_chapters read: 1539 rows read, the server counted 1540 (P32): refused');
  });
  it("refuses a caller's mistake before anything is read", async () => {
    const store = fakeStore();
    await expect(planWrite(store.client, [{ series_id: 's', episode: 1, watch_position: null, rows: [] }])).rejects.toThrow('the lists are refused, nothing read or written: s, episode 1: no rows');
    expect(store.reads).toEqual([]);
  });
});

describe('step 3: the write (--apply)', () => {
  it('sends only the new lists and the replacements, in chunks of a hundred, each answer read, the table read back', async () => {
    const stored = at('s', 1, [1]);
    const store = fakeStore(stored);
    const lists = [...listsOf(at('s', 1, [1])), ...Array.from({ length: 250 }, (_, i) => listsOf(at('s', i + 2, [i + 2, i + 3]))[0])];
    const plan = await planWrite(store.client, lists);
    const h = apply(store, plan);
    expect(await h.go()).toEqual({ lists: 250, rows: 500 });
    expect(store.calls.map((c) => c.lists.length)).toEqual([100, 100, 50]);
    expect(store.calls[0].lists[0]).toEqual({ series_id: 's', episode: 2, watch_position: null, replaces: 0, rows: [expect.not.objectContaining({ seq: 1 }), expect.anything()] });
    expect(Object.keys(store.calls[0].lists[0].rows[0])).toEqual(['work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict']);
    expect(store.table()).toHaveLength(501);
    expect(h.runs).toEqual([{ status: 'ok', changed: 500, note: 'ok note' }]);
  });
  it('replaces whole with --replace, and holds the count it read', async () => {
    const store = fakeStore(at('s', 1, [1, 2, 3], { written_by: 'manual', source_kind: null, certainty: 'researched' }));
    const plan = await planWrite(store.client, listsOf(at('s', 1, [1, 2], { written_by: 'wiki', source_kind: 'a_fan_wiki', certainty: 'researched' })));
    await expect(apply(store, plan).go()).rejects.toThrow('1 lists would replace stored rows and --replace was not given: refused, nothing written: s, episode 1');
    expect(store.calls).toEqual([]);
    expect(await apply(store, plan, { replace: true }).go()).toEqual({ lists: 1, rows: 2 });
    expect(store.calls[0].lists[0].replaces).toBe(3);
    expect(store.table().map((r) => [r.chapter, r.written_by])).toEqual([[1, 'wiki'], [2, 'wiki']]);
  });
  it('P8: one refused list refuses the whole run, named, before any write or run', async () => {
    const store = fakeStore(at('s', 2, [5], { written_by: 'manual', source_kind: null, certainty: 'researched' }));
    const plan = await planWrite(store.client, [...listsOf(at('s', 1, [1])), ...listsOf(at('s', 2, [5, 6]))]);
    const h = apply(store, plan, { replace: true });
    await expect(h.go()).rejects.toThrow('P8: 1 lists of a derivation writer (afg, afg-continua, mu) would replace a researched position\'s rows (manual, wiki): refused, nothing written: s, episode 2');
    expect(store.calls).toEqual([]);
    expect(h.opened()).toBe(0);
  });
  it('refuses counts that are not the dry run’s, before any write or run', async () => {
    const store = fakeStore();
    const plan = await planWrite(store.client, listsOf([...at('s', 1, [1]), ...at('s', 2, [2, 3])]));
    for (const over of [{ expectRows: 2 }, { expectLists: 3 }]) {
      const h = apply(store, plan, over);
      await expect(h.go()).rejects.toThrow('computed 2 lists and 3 rows to write, the dry run read said');
      expect(h.opened()).toBe(0);
    }
    expect(store.calls).toEqual([]);
  });
  it('writes nothing and opens no run when every list is held the same', async () => {
    const store = fakeStore(at('s', 1, [1]));
    const h = apply(store, await planWrite(store.client, listsOf(at('s', 1, [1]))));
    expect(await h.go()).toEqual({ lists: 0, rows: 0 });
    expect([store.calls.length, h.opened()]).toEqual([0, 0]);
    expect(h.logs).toEqual(['[test-writer] nothing to write: every list is held the same']);
  });
  it('on a refused call says what stands: the chunks before it, whole; closes the run as an error', async () => {
    const store = fakeStore([], { failRpcAt: 2 });
    const plan = await planWrite(store.client, Array.from({ length: 150 }, (_, i) => listsOf(at('s', i + 1, [i + 1]))[0]));
    const h = apply(store, plan);
    const words = 'replace_episode_chapters at list 101: a check refused a row (that call wrote nothing); 100 lists (100 rows) were written whole before it, 50 were not; a dry run now names the written ones the same';
    await expect(h.go()).rejects.toThrow(words);
    expect(h.logs).toEqual([`[test-writer] ${words}`]);
    expect(h.runs).toEqual([{ status: 'error', changed: 100, note: `test-writer: ${words}` }]);
    const again = await planWrite(store.client, plan.lists.map((p) => p.list));
    expect(again.counts).toEqual({ new: 50, same: 100, replacement: 0 });
  });
  it('refuses an answer that is not what was sent, and a read-back that is not what was written', async () => {
    const lists = listsOf(at('s', 1, [1, 2]));
    const wrong = fakeStore([], { answer: (a) => a.map((x) => ({ ...(x as object), inserted: 1 })) });
    await expect(apply(wrong, await planWrite(wrong.client, lists)).go()).rejects.toThrow('answered otherwise than sent: s, episode 1: deleted 0, inserted 1; read 0, sent 2');
    const short = fakeStore([], { answer: () => [] });
    await expect(apply(short, await planWrite(short.client, lists)).go()).rejects.toThrow('the answer holds 0 lists, 1 were sent');
    const changed = fakeStore([], { afterRpc: (t) => { t[0].note = 'a cron'; } });
    await expect(apply(changed, await planWrite(changed.client, lists)).go()).rejects.toThrow('read back, 1 lists are not the rows written: s, episode 1');
  });
  it('says a list in words: its rows, pages, re-shown, notes, and the owner once', () => {
    const rows = [...at('s', 85, [157], { extent: 'partially_adapted', pages_from: 10, pages_to: 19 }), ...at('s', 85, [158], { reshown: true, first_episode: 80, note: 'recap' }).map((r) => ({ ...r, seq: 2 }))];
    expect(listWords(rows)).toBe('#1 157 partially_adapted pp 10-19 · #2 158 whole reshown (first ep 80) "recap" [afg · derived · anime_filler_guide]');
    expect(listWords([rows[0], { ...rows[1], written_by: 'manual' }])).toContain('#2 158 whole reshown (first ep 80) "recap" [manual · derived · anime_filler_guide]');
    expect(positionKey({ series_id: 's', episode: null, watch_position: 2.5 })).toBe('s\t\t2.5');
  });
});

describe('step 3: the migration of replace_episode_chapters', () => {
  const sql = MIGRATION.replace(/--.*$/gm, '');
  it('only adds one function: no table, column, row or table grant changes', () => {
    expect(sql.match(/create or replace function/g)).toHaveLength(1);
    expect(sql).toMatch(/create or replace function public\.replace_episode_chapters\(lists jsonb\)\s+returns jsonb/);
    expect(sql).not.toMatch(/\b(create|alter|drop) (table|index|policy|view)\b/i);
    expect(sql).not.toMatch(/\bon (table )?public\.episode_chapters\b/i);
  });
  it("runs with the caller's rights, an empty search path, and only the service role may call it", () => {
    expect(sql).toMatch(/security invoker/);
    expect(sql).not.toMatch(/security definer/);
    expect(sql).toMatch(/set search_path = ''/);
    expect(sql).toMatch(/revoke all on function public\.replace_episode_chapters\(jsonb\) from public, anon, authenticated;/);
    expect([...sql.matchAll(/grant execute on function public\.replace_episode_chapters\(jsonb\) to ([\w, ]+);/g)].map((m) => m[1])).toEqual(['service_role']);
  });
  it("lets a row name only the table's own columns but its position and seq, as the writer sends them", () => {
    const keys = quotedIn(sql.match(/where k not in \(([^)]*)\)/)![1]);
    expect(keys).toEqual(EPISODE_CHAPTER_COLUMNS.filter((c) => !['series_id', 'episode', 'watch_position', 'seq'].includes(c)));
    const inserted = sql.match(/insert into public\.episode_chapters \(([^)]*)\)/)![1].split(', ');
    expect(inserted).toEqual([...EPISODE_CHAPTER_COLUMNS]);
  });
  it('refuses an empty list of rows, holds the count deleted to the count read, and numbers seq in the order given', () => {
    expect(sql).toMatch(/jsonb_array_length\(l->'rows'\) = 0 then\s+raise exception/);
    expect(sql).toMatch(/if gone <> want then\s+raise exception/);
    expect(sql).toMatch(/select s, e, w, x\.n::integer,/);
    expect(sql).toMatch(/with ordinality as x\(value, n\)[\s\S]*order by x\.n;/);
  });
});

// RM78 step 2, round 4: the script's flags and its write, over a small fake of the one table it writes; RM78 step 3:
// the writer of a position's rows, below.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EPISODE_CHAPTER_COLUMNS, type StoredEpisodeChapterRow } from './episode-chapters';
import type { EpisodeChapterRow } from './episode-chapters-convert';
import {
  applyFlags,
  applyPlan,
  errorWords,
  heldElsewhere,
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
  splitByReading,
  writeRows,
  type ChapterTable,
  type HeldRow,
  type PositionClient,
  type PositionList,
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
// what the migration's function does, the id guard included. The gate never executes the function itself: its SQL is
// held below by its words, and its cases run by hand against a throwaway local Postgres in
// supabase/tests/replace-episode-chapters.sh

const MIGRATION = readFileSync(resolve(process.cwd(), 'supabase/migrations/20261216100000_replace_episode_chapters.sql'), 'utf8');

const at = (series_id: string, episode: number | null, chapters: number[], over: Partial<StoredEpisodeChapterRow> = {}, watch_position: number | null = null): StoredEpisodeChapterRow[] =>
  chapters.map((chapter, i) => ({
    series_id, episode, watch_position, seq: i + 1, work: null, volume: null, chapter, extent: 'whole', pages_from: null, pages_to: null,
    reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: null, ...over,
  }));
const manual = { written_by: 'manual', source_kind: null, certainty: 'researched' } as const;
const order = (a: StoredEpisodeChapterRow, b: StoredEpisodeChapterRow) =>
  a.series_id.localeCompare(b.series_id) || (a.episode ?? Infinity) - (b.episode ?? Infinity) || (a.watch_position ?? Infinity) - (b.watch_position ?? Infinity) || a.seq - b.seq;
type Sent = { series_id: string; episode: number | null; watch_position: number | null; replaces: number[]; rows: Record<string, unknown>[] };

/** a fake episode_chapters behind the client the writer uses: reads paged by range with an exact count, by series or
 * whole; rpc does what the function does: each list's deleted ids must be exactly its `replaces`, else the whole call
 * is refused. `failRpcAt` fails that call; `shortCount` makes the server count more rows than it pages; `answer`
 * rewrites the function's answer; `beforeRpc` and `afterRpc` change the table around each call */
function fakeStore(rows: StoredEpisodeChapterRow[] = [], o: { failRpcAt?: number; shortCount?: number; answer?: (a: unknown[]) => unknown; beforeRpc?: (t: HeldRow[], next: () => number) => void; afterRpc?: (t: HeldRow[]) => void } = {}) {
  let id = 1000;
  const next = () => ++id;
  let table: HeldRow[] = rows.map((r) => ({ ...r, id: next() }));
  const calls: { lists: Sent[] }[] = [];
  const reads: (string[] | 'all')[] = [];
  const client: PositionClient = {
    from: () => ({
      select: (columns: string) => {
        let ids: string[] | null = null;
        const q = {
          in: (_c: 'series_id', v: string[]) => { ids = v; return q; },
          order: () => q,
          range: (from: number, to: number) => {
            if (from === 0) reads.push(ids ?? 'all');
            const all = table.filter((r) => ids === null || ids.includes(r.series_id)).sort(order);
            const cols = columns.split(', ');
            const page = all.slice(from, to + 1).map((r) => Object.fromEntries(cols.map((c) => [c, r[c as keyof HeldRow]])) as HeldRow);
            return Promise.resolve({ data: page, count: all.length + (o.shortCount ?? 0), error: null });
          },
        };
        return q;
      },
    }),
    rpc: (_fn, args) => {
      const lists = args.lists as Sent[];
      calls.push({ lists });
      o.beforeRpc?.(table, next);
      if (calls.length === o.failRpcAt) return Promise.resolve({ data: null, error: { message: 'list 1 (s episode 1): a check refused a row', details: 'Failing row contains (…)', hint: null, code: '23514' } });
      let after = [...table];
      const answer: unknown[] = [];
      for (const [n, l] of lists.entries()) {
        const here = (r: StoredEpisodeChapterRow) => r.series_id === l.series_id && r.episode === l.episode && r.watch_position === l.watch_position;
        const gone = after.filter(here).map((r) => r.id).sort((a, b) => a - b);
        if (JSON.stringify(gone) !== JSON.stringify([...l.replaces].sort((a, b) => a - b))) return Promise.resolve({ data: null, error: { message: `list ${n + 1}: the rows stored were ids ${gone}, the caller planned against ids ${l.replaces}` } });
        after = [...after.filter((r) => !here(r)), ...l.rows.map((r, i) => ({ ...(r as object), series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, seq: i + 1, id: next() }) as HeldRow)];
        answer.push({ series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, deleted: gone.length, inserted: l.rows.length });
      }
      table = after;
      o.afterRpc?.(table);
      return Promise.resolve({ data: o.answer ? o.answer(answer) : answer, error: null });
    },
  };
  return { client, calls, reads, table: () => table };
}

function apply(store: ReturnType<typeof fakeStore>, plan: WritePlan, over: Partial<{ expectRows: number; expectLists: number; expectPlan: string; replace: boolean }> = {}) {
  const logs: string[] = [], runs: { status: string; changed: number; note: string }[] = [];
  let opened = 0;
  const go = () => applyPlan({
    client: store.client, plan, expectRows: plan.toWrite.rows, expectLists: plan.toWrite.lists, expectPlan: plan.hash, replace: false, fetched: 7, note: 'ok note', name: 'test-writer',
    log: (s) => logs.push(s), run: { start: async () => ++opened, finish: async (_id, status, c, note) => { runs.push({ status, changed: c.changed, note }); } }, ...over,
  });
  return { go, logs, runs, opened: () => opened };
}

describe("step 3: the writer's flags", () => {
  const H = '0123456789ab';
  it('takes --dry-run, or --apply with both whole counts and the plan hash; --replace only with --apply', () => {
    expect(readListFlags(['--dry-run'])).toEqual({ mode: 'dry' });
    expect(readListFlags(['--apply', '--expect-rows', '12', '--expect-lists', '3', '--expect-plan', H])).toEqual({ mode: 'apply', expectRows: 12, expectLists: 3, expectPlan: H, replace: false });
    expect(readListFlags(['--apply', '--expect-plan', H, '--expect-lists', '3', '--expect-rows', '12', '--replace'])).toEqual({ mode: 'apply', expectRows: 12, expectLists: 3, expectPlan: H, replace: true });
    for (const argv of [[], ['--dry-run', '--apply'], ['--apply', '--expect-rows', '12', '--expect-plan', H], ['--apply', '--expect-lists', '3', '--expect-plan', H], ['--apply', '--expect-rows', '12', '--expect-lists', 'x', '--expect-plan', H],
      ['--apply', '--expect-rows', '12', '--expect-lists', '3'], ['--apply', '--expect-rows', '12', '--expect-lists', '3', '--expect-plan', 'XYZ'], ['--dry-run', '--replace']])
      expect('refused' in readListFlags(argv), argv.join(' ')).toBe(true);
  });
  it('refuses --replace under --top-up, which never replaces', () => {
    expect(readTopUpFlags(['--top-up', '--apply', '--expect-rows', '1', '--expect-lists', '1', '--expect-plan', H, '--replace'])).toEqual({ refused: '--top-up never replaces: --replace is refused (a stored list that differs stops the run)' });
    expect(readTopUpFlags(['--top-up', '--dry-run'])).toEqual({ mode: 'dry' });
    expect('refused' in readTopUpFlags(['--top-up', '--apply', '--expect-rows', '1', '--expect-lists', '1'])).toBe(true);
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
  it('names a value not of its column by its list, its row and its column: a string chapter, an undefined note, an absent verdict, a string episode', () => {
    const [a, b] = at('s', 1, [1, 2]);
    const { verdict: _gone, ...noVerdict } = b;
    const odd = [{ ...a, chapter: '10.5' }, { ...noVerdict, note: undefined }] as unknown as StoredEpisodeChapterRow[];
    expect(listFaults([{ series_id: 's', episode: 1, watch_position: null, rows: odd }])).toEqual([
      's, episode 1: row 1, chapter: "10.5" is not a finite number',
      's, episode 1: row 2, note: absent',
      's, episode 1: row 2, verdict: absent',
    ]);
    const asText = { series_id: 's', episode: '1', watch_position: null, rows: at('s', 1, [1]).map((r) => ({ ...r, episode: '1' })) } as unknown as PositionList;
    expect(listFaults([asText])).toContain('s, episode 1: the list\'s episode: "1" is not an integer');
  });
});

describe("step 3, builder Y (decision 14): a row the table would refuse is refused before any read", () => {
  const big = 2 ** 31;
  it.each([
    [{ written_by: 'scraper' }, 'written_by: "scraper" is not one of afg, manual, wiki, mu, afg-continua'],
    [{ extent: 'sliver' }, 'extent: "sliver" is not one of whole, shortened, partially_adapted, few_pages, moved_scene'],
    [{ certainty: 'sure' }, 'certainty: "sure" is not one of derived, worked_out, researched, ruled'],
    [{ source_kind: 'a_blog' }, 'source_kind: "a_blog" is not one of anime_filler_list, anime_filler_guide, anilist, mangaupdates, wikipedia, a_fan_wiki, another_site, scan_reader'],
    [{ chapter: null, volume: null }, 'a row holds a chapter or a volume (both are empty)'],
    [{ first_episode: 3 }, 'first_episode is set on a row that is not reshown'],
    [{ pages_from: 9, pages_to: 2 }, 'pages_from 9 is after pages_to 2'],
    [{ pages_to: big }, 'pages_to: 2147483648 is outside the integer column'],
    [{ volume: -big - 1 }, 'volume: -2147483649 is outside the integer column'],
    [{ reshown: true, first_episode: big }, 'first_episode: 2147483648 is outside the integer column'],
    [{ work: '' }, 'work: empty words (null, or words)'],
    [{ note: ' ' }, 'note: empty words (null, or words)'],
    [{ verdict: '' }, 'verdict: empty words (null, or words)'],
  ] as const)('%j: %s', async (over, words) => {
    const store = fakeStore();
    const rows = at('s', 1, [1, 2]).map((r, i) => (i === 1 ? { ...r, ...over } : r)) as unknown as StoredEpisodeChapterRow[];
    expect(listFaults(listsOf(rows))).toEqual([expect.stringContaining(`s, episode 1: row 2, ${words}`)]);
    await expect(planWrite(store.client, listsOf(rows))).rejects.toThrow(`the lists are refused, nothing read or written: s, episode 1: row 2, ${words}`);
    expect(store.reads).toEqual([]);
  });
  it.each([
    ['work', 'Gai\u0000den', 'holds a NUL character'],
    ['note', 'the duel \uD800', 'is not well-formed Unicode (a lone surrogate)'],
    ['verdict', '\uDC00docs/r.json', 'is not well-formed Unicode (a lone surrogate)'],
    ['series_id', 's\u0000', 'holds a NUL character'],
  ] as const)('a text column %s that %j %s is refused by its list, row and column (the fix round, decision 8)', (column, value, words) => {
    const rows = at('s', 1, [1, 2]).map((r, i) => (i === 1 ? { ...r, [column]: value } : r));
    const faults = listFaults([{ series_id: 's', episode: 1, watch_position: null, rows }]);
    expect(faults).toContain(`s, episode 1: row 2, ${column}: ${words}`);
    expect(listFaults(listsOf(at('s', 1, [1], { note: 'a pair 😀 and accents é' })))).toEqual([]);
  });
  it('the list\'s own series id is held to it too', () => {
    expect(listFaults(listsOf(at('s\uD83D', 1, [1])))).toEqual(['s\uD83D, episode 1: the list\'s series_id: is not well-formed Unicode (a lone surrogate)', 's\uD83D, episode 1: row 1, series_id: is not well-formed Unicode (a lone surrogate)']);
  });
  it('a series id and an episode of 0 or more, below the integer bound, on the list and its rows', () => {
    const empty = at('', 1, [1]);
    expect(listFaults(listsOf(empty))).toEqual([', episode 1: the list\'s series_id: empty', ', episode 1: row 1, series_id: empty']);
    const below = at('s', -1, [1]);
    expect(listFaults(listsOf(below))).toEqual(['s, episode -1: the list\'s episode: -1 is not from 0 up, below 2,147,483,648', 's, episode -1: row 1, episode: -1 is below 0']);
    const over = at('s', big, [1]);
    expect(listFaults(listsOf(over))).toContain('s, episode 2147483648: the list\'s episode: 2147483648 is not from 0 up, below 2,147,483,648');
    expect(listFaults(listsOf([...at('s', 0, [1]), ...at('s', null, [1], {}, 0.5)]))).toEqual([]);
  });
  it('what the table allows passes: a volume row, a re-shown first episode, one page end, pages equal, a null source_kind', () => {
    const ok = [
      ...at('s', 1, [1], { chapter: null, volume: 3 }),
      ...at('s', 2, [1], { reshown: true, first_episode: 0 }),
      ...at('s', 3, [1], { pages_from: 5 }),
      ...at('s', 4, [1], { pages_from: 5, pages_to: 5, extent: 'few_pages' }),
      ...at('s', 5, [1], { ...manual, work: 'Gaiden', note: 'the duel', verdict: 'docs/r/s.json' }),
    ];
    expect(listFaults(listsOf(ok))).toEqual([]);
  });
});

describe('step 3: the plan (the dry run)', () => {
  it('names each list new, the same (column for column), or a replacement, and counts what a write sends', async () => {
    const store = fakeStore([...at('s', 2, [3, 4]).reverse(), ...at('s', 3, [5]), ...at('s', 4, [6]), ...at('s', 9, [1])]);
    const lists = listsOf([...at('s', 1, [1, 2]), ...at('s', 2, [3, 4]), ...at('s', 3, [5], { note: 'a scene' }), ...at('s', 4, [6, 7])]);
    const plan = await planWrite(store.client, lists);
    expect(plan.lists.map((p) => p.kind)).toEqual(['new', 'same', 'replacement', 'replacement']);
    expect(plan.counts).toEqual({ new: 1, same: 1, replacement: 2 });
    expect(plan.toWrite).toEqual({ lists: 3, rows: 5, replaced: 2 });
    expect(plan.refusedByP8).toEqual([]);
    expect(plan.lists[2].stored.map((r) => r.id)).toEqual([1003]);
    expect(applyFlags(plan)).toBe(`--apply --expect-rows 5 --expect-lists 3 --expect-plan ${plan.hash} --replace`);
    expect(plan.hash).toMatch(/^[0-9a-f]{12}$/);
  });
  it('fingerprints the plan: the same plan hashes the same in any order; a changed column or a changed stored id does not', () => {
    const lists = listsOf([...at('s', 1, [1, 2]), ...at('s', 2, [3])]);
    const held = (ids: number[]) => at('s', 2, [9]).map((r, i) => ({ ...r, id: ids[i] }));
    const base = planLists(lists, held([7])).hash;
    expect(planLists([...lists].reverse(), held([7])).hash).toBe(base);
    expect(planLists(listsOf([...at('s', 1, [1, 2], { note: 'x' }), ...at('s', 2, [3])]), held([7])).hash).not.toBe(base);
    expect(planLists(lists, held([8])).hash).not.toBe(base);
    expect(planLists(listsOf([...at('s', 1, [1, 2]), ...at('s', 2, [3]), ...at('s', 3, [4])]), [...held([7]), ...at('s', 3, [4]).map((r) => ({ ...r, id: 9 }))]).hash).toBe(base);
  });
  it('P8: a derivation writer over a research writer’s rows is refused; research over derived, or derived over derived, is not', () => {
    for (const [old, now, refused] of [['manual', 'afg', true], ['wiki', 'mu', true], ['manual', 'afg-continua', true], ['afg', 'manual', false], ['mu', 'afg', false], ['wiki', 'manual', false]] as const) {
      const plan = planLists(listsOf(at('s', 1, [1, 2], { written_by: now })), at('s', 1, [1], { written_by: old }).map((r) => ({ ...r, id: 1 })));
      expect(plan.refusedByP8.length, `${now} over ${old}`).toBe(refused ? 1 : 0);
    }
  });
  it('reads the stored rows of every series, paged against the exact count, forty series a read, or the whole table', async () => {
    const ids = Array.from({ length: 45 }, (_, i) => `s${String(i).padStart(2, '0')}`);
    const stored = [...at('s00', 1, Array.from({ length: 1500 }, (_, i) => i + 1)), ...ids.slice(1).flatMap((id) => at(id, 1, [1]))];
    const store = fakeStore(stored);
    const got = await readStored(store.client, ids);
    expect(got).toHaveLength(1544);
    expect(got[0].id).toBeTypeOf('number');
    expect(store.reads.map((r) => (r === 'all' ? r : r.length))).toEqual([40, 5]);
    expect(await readStored(store.client, 'all')).toHaveLength(1544);
    expect(store.reads.at(-1)).toBe('all');
    await expect(readStored(fakeStore(stored, { shortCount: 1 }).client, ids)).rejects.toThrow('episode_chapters read: 1539 rows read, the server counted 1540 (P32): refused');
  });
  it("refuses a caller's mistake before anything is read, a value not of its column too", async () => {
    const store = fakeStore();
    await expect(planWrite(store.client, [{ series_id: 's', episode: 1, watch_position: null, rows: [] }])).rejects.toThrow('the lists are refused, nothing read or written: s, episode 1: no rows');
    for (const [over, words] of [[{ chapter: '10.5' }, 'chapter: "10.5" is not a finite number'], [{ note: undefined }, 'note: absent'], [{ verdict: undefined }, 'verdict: absent']] as const) {
      const rows = at('s', 1, [1]).map((r) => ({ ...r, ...over })) as unknown as StoredEpisodeChapterRow[];
      if ('verdict' in over) delete (rows[0] as Partial<StoredEpisodeChapterRow>).verdict;
      await expect(planWrite(store.client, listsOf(rows)), words).rejects.toThrow(`s, episode 1: row 1, ${words}`);
    }
    expect(store.reads).toEqual([]);
  });
  it('names the stored positions no list covers, in order, with their rows', () => {
    const held = [...at('s', 3, [5, 6]), ...at('s', 1, [1]), ...at('t', null, [9], {}, 2.5)].map((r, i) => ({ ...r, id: i + 1 }));
    expect(heldElsewhere([{ series_id: 's', episode: 1, watch_position: null }], held).map((h) => [positionText(h.position), h.rows.map((r) => r.chapter)])).toEqual([['s, episode 3', [5, 6]], ['t, watch position 2.5', [9]]]);
  });
});

describe("step 3: the top-up's held positions, split by who wrote them", () => {
  it('leaves out a position whose every row carries a verdict (a reading wrote it); one empty verdict keeps it named', () => {
    const held = heldElsewhere([], [
      ...at('s', 1, [1, 2], { verdict: 'readings/s.json' }),
      ...at('s', 2, [3, 4]).map((r, i) => ({ ...r, verdict: i === 0 ? 'readings/s.json' : null })),
      ...at('s', 3, [5]),
    ].map((r, i) => ({ ...r, id: i + 1 })));
    const { converter, fromReading } = splitByReading(held);
    expect(converter.map((h) => positionText(h.position))).toEqual(['s, episode 2', 's, episode 3']);
    expect(fromReading.map((h) => positionText(h.position))).toEqual(['s, episode 1']);
  });
});

describe('step 3: the write (--apply)', () => {
  it('sends only the new lists and the replacements, in chunks of a hundred, each answer read, the table read back', async () => {
    const store = fakeStore(at('s', 1, [1]));
    const lists = [...listsOf(at('s', 1, [1])), ...Array.from({ length: 250 }, (_, i) => listsOf(at('s', i + 2, [i + 2, i + 3]))[0])];
    const plan = await planWrite(store.client, lists);
    const h = apply(store, plan);
    expect(await h.go()).toEqual({ lists: 250, rows: 500 });
    expect(store.calls.map((c) => c.lists.length)).toEqual([100, 100, 50]);
    expect(store.calls[0].lists[0]).toEqual({ series_id: 's', episode: 2, watch_position: null, replaces: [], rows: [expect.not.objectContaining({ seq: 1 }), expect.anything()] });
    expect(Object.keys(store.calls[0].lists[0].rows[0])).toEqual(['work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict']);
    expect(store.table()).toHaveLength(501);
    expect(h.runs).toEqual([{ status: 'ok', changed: 500, note: 'ok note' }]);
  });
  it('replaces whole with --replace, sending the ids it planned against', async () => {
    const store = fakeStore(at('s', 1, [1, 2, 3], manual));
    const plan = await planWrite(store.client, listsOf(at('s', 1, [1, 2], { written_by: 'wiki', source_kind: 'a_fan_wiki', certainty: 'researched' })));
    await expect(apply(store, plan).go()).rejects.toThrow('1 lists would replace stored rows and --replace was not given: refused, nothing written: s, episode 1');
    expect(store.calls).toEqual([]);
    expect(await apply(store, plan, { replace: true }).go()).toEqual({ lists: 1, rows: 2 });
    expect(store.calls[0].lists[0].replaces).toEqual([1001, 1002, 1003]);
    expect(store.table().map((r) => [r.chapter, r.written_by])).toEqual([[1, 'wiki'], [2, 'wiki']]);
  });
  it('P8 holds through a stale plan: a manual write of equal count lands after the read, and the derivation call is refused by the ids', async () => {
    const store = fakeStore(at('s', 1, [1, 2]), {
      beforeRpc: (t, next) => {
        // the research writer's own replacement, between this writer's read and its call: two rows for two
        const kept = t.filter((r) => r.episode !== 1);
        t.splice(0, t.length, ...kept, ...at('s', 1, [1, 2], manual).map((r) => ({ ...r, id: next() })));
      },
    });
    const plan = await planWrite(store.client, listsOf(at('s', 1, [1, 2], { note: 'derived again' })));
    expect([plan.counts.replacement, plan.refusedByP8.length]).toEqual([1, 0]);
    const h = apply(store, plan, { replace: true });
    await expect(h.go()).rejects.toThrow('replace_episode_chapters at list 1: list 1: the rows stored were ids 1003,1004, the caller planned against ids 1001,1002');
    expect(store.table().map((r) => [r.chapter, r.written_by, r.note])).toEqual([[1, 'manual', null], [2, 'manual', null]]);
    expect(h.runs.map((r) => [r.status, r.changed])).toEqual([['error', 0]]);
    const again = await planWrite(store.client, listsOf(at('s', 1, [1, 2], { note: 'derived again' })));
    expect(again.refusedByP8.map((p) => positionText(p.list))).toEqual(['s, episode 1']);
  });
  it('P8: one refused list refuses the whole run, named, before any write or run', async () => {
    const store = fakeStore(at('s', 2, [5], manual));
    const plan = await planWrite(store.client, [...listsOf(at('s', 1, [1])), ...listsOf(at('s', 2, [5, 6]))]);
    const h = apply(store, plan, { replace: true });
    await expect(h.go()).rejects.toThrow('P8: 1 lists of a derivation writer (afg, afg-continua, mu) would replace a researched position\'s rows (manual, wiki): refused, nothing written: s, episode 2');
    expect(store.calls).toEqual([]);
    expect(h.opened()).toBe(0);
  });
  it('refuses counts or a plan hash that are not the dry run’s, before any write or run', async () => {
    const store = fakeStore();
    const plan = await planWrite(store.client, listsOf([...at('s', 1, [1]), ...at('s', 2, [2, 3])]));
    for (const over of [{ expectRows: 2 }, { expectLists: 3 }]) {
      const h = apply(store, plan, over);
      await expect(h.go()).rejects.toThrow('computed 2 lists and 3 rows to write, the dry run read said');
      expect(h.opened()).toBe(0);
    }
    const h = apply(store, plan, { expectPlan: 'ffffffffffff' });
    await expect(h.go()).rejects.toThrow(`the plan hashes ${plan.hash}, the dry run read said ffffffffffff: refused, nothing written (a sentence or a stored row changed since the dry run)`);
    expect([h.opened(), store.calls.length]).toEqual([0, 0]);
  });
  it('writes nothing and opens no run when every list is held the same', async () => {
    const store = fakeStore(at('s', 1, [1]));
    const h = apply(store, await planWrite(store.client, listsOf(at('s', 1, [1]))));
    expect(await h.go()).toEqual({ lists: 0, rows: 0 });
    expect([store.calls.length, h.opened()]).toEqual([0, 0]);
    expect(h.logs).toEqual(['[test-writer] nothing to write: every list is held the same']);
  });
  it('on a refused call says what stands, with the error’s details and code; closes the run as an error', async () => {
    const store = fakeStore([], { failRpcAt: 2 });
    const plan = await planWrite(store.client, Array.from({ length: 150 }, (_, i) => listsOf(at('s', i + 1, [i + 1]))[0]));
    const h = apply(store, plan);
    const words = 'replace_episode_chapters at list 101: list 1 (s episode 1): a check refused a row (details: Failing row contains (…)) [23514] (that call wrote nothing); 100 lists (100 rows) were written whole before it, 50 were not; a dry run now names the written ones the same';
    await expect(h.go()).rejects.toThrow(words);
    expect(h.logs).toEqual([`[test-writer] ${words}`]);
    expect(h.runs).toEqual([{ status: 'error', changed: 100, note: `test-writer: ${words}` }]);
    const again = await planWrite(store.client, plan.lists.map((p) => p.list));
    expect(again.counts).toEqual({ new: 50, same: 100, replacement: 0 });
    expect(errorWords({ message: 'm', details: null, hint: 'h', code: null })).toBe('m (hint: h)');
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

describe('step 3: the migration of replace_episode_chapters (its words; supabase/tests/replace-episode-chapters.sh runs it)', () => {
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
  it('holds each list to the ids it was planned against, names a failing list, refuses an empty list, numbers seq in order', () => {
    expect(sql).toMatch(/jsonb_array_length\(l->'rows'\) = 0 then\s+raise exception/);
    expect(sql).toMatch(/returning c\.id\)/);
    expect(sql).toMatch(/if gone <> want then\s+raise exception/);
    expect(sql).toMatch(/exception when others then[\s\S]*raise exception 'replace_episode_chapters: list % \(% %\): %', at, s, pos, m/);
    expect(sql).toMatch(/select s, e, w, x\.n::integer,/);
    expect(sql).toMatch(/with ordinality as x\(value, n\)[\s\S]*order by x\.n;/);
    // the shape of every list is read before the duplicate check casts a position
    expect(sql.indexOf('is not a whole number')).toBeLessThan(sql.indexOf('a position is given twice'));
  });
});

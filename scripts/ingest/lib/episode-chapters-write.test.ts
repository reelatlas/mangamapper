// RM78 step 2, round 4: the script's flags and its write, over a small fake of the one table it writes; RM78 step 3:
// the writer of a position's rows, below.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { EPISODE_CHAPTER_COLUMNS, EPISODE_CHAPTER_DERIVATION_WRITERS, READ_FROM_COLUMNS, READ_FROM_ENTRY_KEYS, type ReadFromEntry, type StoredEpisodeChapterRow } from './episode-chapters';
import type { EpisodeChapterRow } from './episode-chapters-convert';
import {
  applyEmptyings,
  applyFlags,
  applyPlan,
  applyReadFromPlan,
  dayFault,
  emptyingApplyFlags,
  emptyingLine,
  heldFaults,
  planEmptyings,
  readEmptyingFlags,
  type EmptyingClient,
  type EmptyingPlan,
  type Emptying,
  errorWords,
  heldElsewhere,
  listFaults,
  listWords,
  listsOf,
  planLists,
  planReadFromLists,
  planReadFromWrite,
  planWrite,
  positionKey,
  positionText,
  readFlags,
  readFromApplyFlags,
  readFromFaults,
  readFromListFaults,
  readFromListsFaults,
  readFromPlanHash,
  sourceFaultsAgainstRows,
  readListFlags,
  readStored,
  readStoredReadFrom,
  readTopUpFlags,
  repoPathFault,
  sameSources,
  splitByReading,
  writeRows,
  type ChapterTable,
  type HeldReadFrom,
  type ListPlan,
  type PositionList,
  type ReadFromList,
  type ReadFromPlan,
  type WritePlan,
} from './episode-chapters-write';
import { createHash } from 'node:crypto';
import { fakeStore } from './fixtures/fake-episode-store';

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
  series_id: 's', episode: 1, watch_position: null, seq: chapter, work: null, volume: null, chapter, extent: 'whole', story_weight: null, pages_from: null, pages_to: null,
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
// RM78 step 3: the writer of a position's rows, over a fake of the table and of replace_episode_chapters
// (fixtures/fake-episode-store.ts), which does what the migration's function does, the id guard included. The gate
// never executes the function itself: its SQL is held below by its words, and its cases run by hand against a
// throwaway local Postgres in supabase/tests/replace-episode-chapters.sh

/** the newest migration that defines replace_episode_chapters, found the way episode-chapters.test.ts finds a check.
 * It fails loudly, never passing on an older definition, when a newer migration names the function without defining
 * it (a drop, an alter, a grant), and when no migration defines it */
function newestDefinition(fn: string): { file: string; sql: string } {
  const dir = resolve(process.cwd(), 'supabase/migrations');
  const defines = new RegExp(`create (?:or replace )?function public\\.${fn}\\(`);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.sql')).sort().reverse()) {
    const sql = readFileSync(resolve(dir, file), 'utf8');
    const said = sql.replace(/--.*$/gm, ''); // a comment says, never defines
    if (defines.test(said)) {
      // a file that defines two functions (20261217100400) is read for this one's own statements: from its definition to
      // the next definition (its revoke and grant included); a file of one function is read whole, as before
      const starts = [...sql.matchAll(/create (?:or replace )?function public\.\w+\(/g)].map((m) => m.index!);
      if (starts.length < 2) return { file, sql };
      const from = sql.search(defines), next = starts.find((i) => i > from);
      return { file, sql: sql.slice(from, next ?? sql.length) };
    }
    if (new RegExp(`\\b${fn}\\b`).test(said)) throw new Error(`${file} names ${fn} without defining it, a form the reader cannot read`);
  }
  throw new Error(`no migration defines ${fn}`);
}
const MIGRATION = newestDefinition('replace_episode_chapters').sql;

const at = (series_id: string, episode: number | null, chapters: number[], over: Partial<StoredEpisodeChapterRow> = {}, watch_position: number | null = null): StoredEpisodeChapterRow[] =>
  chapters.map((chapter, i) => ({
    series_id, episode, watch_position, seq: i + 1, work: null, volume: null, chapter, extent: 'whole', story_weight: null, pages_from: null, pages_to: null,
    reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: null, ...over,
  }));
const manual = { written_by: 'manual', source_kind: null, certainty: 'researched' } as const;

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
    [{ extent: 'sliver' }, 'extent: "sliver" is not one of whole, shortened, partially_adapted, moved_scene'],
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
    // RM78 step 4 (my ruling of 2026-12-20, RULES.md line 23): placement's two words, and a moved scene never in order
    [{ placement: 'out_of_place' }, 'placement: "out_of_place" is not one of in_order, out_of_order'],
    [{ extent: 'moved_scene', placement: 'in_order' }, 'extent moved_scene with placement in_order contradicts itself: a moved scene is out of order by what it is (leave placement empty, or out_of_order)'],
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
      ...at('s', 4, [1], { pages_from: 5, pages_to: 5, extent: 'partially_adapted', story_weight: 'glimpse' }),
      ...at('s', 5, [1], { ...manual, work: 'Gaiden', note: 'the duel', verdict: 'docs/r/s.json' }),
    ];
    expect(listFaults(listsOf(ok))).toEqual([]);
  });
});

// RM78 step 4, piece 2 (my ruling of 2026-12-20, RULES.md line 23): placement, apart from how much of its chapter a piece is
describe('RM78 step 4: placement, in order or out of order', () => {
  const placed = (placement: unknown, over: Partial<StoredEpisodeChapterRow> = {}) => at('s', 1, [1], { ...over, placement } as Partial<StoredEpisodeChapterRow>);
  it('takes either word, or empty, on any extent; a moved scene may be out of order or empty, never in order', () => {
    for (const extent of ['whole', 'shortened', 'partially_adapted'] as const) {
      for (const p of ['in_order', 'out_of_order', null]) expect(listFaults(listsOf(placed(p, { extent }))), `${extent} ${p}`).toEqual([]);
    }
    expect(listFaults(listsOf(placed('out_of_order', { extent: 'moved_scene' })))).toEqual([]);
    expect(listFaults(listsOf(placed(null, { extent: 'moved_scene' })))).toEqual([]);
    expect(listFaults(listsOf(placed('in_order', { extent: 'moved_scene' })))).toEqual([expect.stringContaining('row 1, extent moved_scene with placement in_order contradicts itself')]);
  });
  it('refuses a word of another kind, as any text column: a placement is text', () => {
    expect(listFaults(listsOf(placed(true)))).toEqual(['s, episode 1: row 1, placement: true is not a text']);
  });
  it('a list sent without the column passes, and is written with placement empty (null), never a default', async () => {
    const rows = at('s', 1, [1]);
    expect('placement' in rows[0]).toBe(false);
    expect(listFaults(listsOf(rows))).toEqual([]);
    const store = fakeStore();
    const plan = await planWrite(store.client, listsOf(rows));
    await apply(store, plan).go();
    expect(store.calls[0].lists[0].rows[0]).toMatchObject({ placement: null });
    // the column left out is the column empty: the same plan, the same hash
    expect(planLists(listsOf(rows), []).hash).toBe(planLists(listsOf(placed(null)), []).hash);
  });
  it('another column left out is still refused: only placement may be left out', () => {
    const { story_weight: _, ...rest } = at('s', 1, [1])[0];
    expect(listFaults([{ series_id: 's', episode: 1, watch_position: null, rows: [rest as StoredEpisodeChapterRow] }])).toEqual(['s, episode 1: row 1, story_weight: absent']);
  });
  it('passes placement through the plan, the compare, the hash and the call: a row changed only in placement is a changed row', async () => {
    const stored = placed(null).map((r) => ({ ...r, id: 1 }));
    const same = planLists(listsOf(placed(null)), stored);
    expect(same.lists.map((p) => p.kind)).toEqual(['same']);
    // left out over a stored empty is the same row
    expect(planLists(listsOf(at('s', 1, [1])), stored).lists.map((p) => p.kind)).toEqual(['same']);
    const moved = planLists(listsOf(placed('out_of_order')), stored);
    expect(moved.lists.map((p) => p.kind)).toEqual(['replacement']);
    expect(planLists(listsOf(placed('in_order')), stored).hash).not.toBe(moved.hash);
    const store = fakeStore(placed(null));
    const plan = await planWrite(store.client, listsOf(placed('out_of_order')));
    expect(plan.counts).toEqual({ new: 0, same: 0, replacement: 1 });
    await apply(store, plan, { replace: true }).go();
    expect(store.calls[0].lists[0].rows[0]).toMatchObject({ placement: 'out_of_order', extent: 'whole' });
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
  it('RM101: a whole row stored re-shown over an earlier part is refused on a position the lists touch, and only there (My Hero Academia 114: ch 258)', async () => {
    const part = { extent: 'partially_adapted', ...manual } as const;
    const ep113 = [...at('s', 113, [257], manual), ...at('s', 113, [258], part).map((r) => ({ ...r, seq: 2 }))];
    const ep114bad = [...at('s', 114, [258], { ...manual, reshown: true, first_episode: 113 }), ...at('s', 114, [259], manual).map((r) => ({ ...r, seq: 2 }))];
    const ep114good = [...at('s', 114, [258], manual), ...at('s', 114, [259], manual).map((r) => ({ ...r, seq: 2 }))];
    const stored = (rows: StoredEpisodeChapterRow[]) => rows.map((r, i) => ({ ...r, id: i + 1 }));
    // the list writes the faulty row
    expect(planLists(listsOf(ep114bad), stored(ep113)).reshownOverAPart).toEqual([expect.stringMatching(/^s: ep 114 ch 258 is stored re-shown whole.*ep 113 partially_adapted/)]);
    // the list writes the earlier part beside a stored row that then says too much
    expect(planLists(listsOf(ep113), stored(ep114bad)).reshownOverAPart).toHaveLength(1);
    // the proof can fail: the row not re-shown, or the earlier showing whole
    expect(planLists(listsOf(ep114good), stored(ep113)).reshownOverAPart).toEqual([]);
    expect(planLists(listsOf(ep114bad), stored(at('s', 113, [257, 258], manual))).reshownOverAPart).toEqual([]);
    // a fault that stands elsewhere in the series is the census's, never a refusal of an unrelated write
    expect(planLists(listsOf(at('s', 200, [400], manual)), stored([...ep113, ...ep114bad])).reshownOverAPart).toEqual([]);
    // the blind read's first fault: a write that takes the only whole earlier showing away makes the fault, and is refused
    const three = stored([...at('s', 37, [46], part), ...at('s', 38, [46], manual), ...at('s', 39, [46], { ...manual, reshown: true })]);
    expect(planLists(listsOf(at('s', 39, [46], { ...manual, reshown: true })), three).reshownOverAPart).toEqual([]); // restated as stored: nothing written, nothing answered for
    expect(planLists(listsOf(at('s', 38, [47], manual)), three).reshownOverAPart).toEqual([expect.stringMatching(/^s: ep 39 ch 46 is stored re-shown whole.*ep 37 partially_adapted/)]);
    // its sixth: a list that restates a faulty position as stored, beside an unrelated new one, refuses nothing
    expect(planLists(listsOf([...ep114bad, ...at('s', 300, [700], manual)]), stored([...ep113, ...ep114bad])).reshownOverAPart).toEqual([]);
    // and a list that replaces the faulty row with another faulty one answers for it
    expect(planLists(listsOf(ep114bad.map((r) => ({ ...r, note: 'again' }))), stored([...ep113, ...ep114bad])).reshownOverAPart).toHaveLength(1);
    // and the apply refuses the run, nothing written
    const store = fakeStore(ep113);
    const plan = await planWrite(store.client, listsOf(ep114bad));
    await expect(apply(store, plan).go()).rejects.toThrow(/1 rows would stand re-shown over an earlier part: refused, nothing written: s: ep 114 ch 258/);
    expect(store.calls).toEqual([]);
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
    await expect(readStored(fakeStore(stored, { shortCount: 1 }).client, ids)).rejects.toThrow('selectAll(episode_chapters): walk incomplete — 1539 rows read, server count 1540 (P32)');
  });
  it('RM103: reads in one walk whose order ends on the key; refuses a page with no count, and a row read twice', async () => {
    const stored = at('s', 1, Array.from({ length: 1500 }, (_, i) => i + 1));
    const store = fakeStore(stored, { sources: [storedSrc('s', 1, src('licensor', 'https://a/1'))] });
    await readStored(store.client, ['s']);
    await readStored(store.client, 'all');
    await readStoredReadFrom(store.client, ['s']);
    expect(store.orders).toEqual([
      ['series_id', 'episode', 'watch_position', 'seq', 'id'],
      ['series_id', 'episode', 'watch_position', 'seq', 'id'],
      ['series_id', 'episode', 'watch_position', 'id'],
    ]);
    await expect(readStored(fakeStore(stored, { noCount: true }).client, ['s'])).rejects.toThrow('selectAll(episode_chapters): the server gave no count, so the walk cannot be proven whole (P32)');
    await expect(readStoredReadFrom(fakeStore([], { sources: [storedSrc('s', 1, src('licensor', 'https://a/1'))], noCount: true }).client, ['s'])).rejects.toThrow('selectAll(episode_chapters_read_from): the server gave no count, so the walk cannot be proven whole (P32)');
    // the fault of 2026-12-20: the second page cut from a shifted order, 1500 rows read for a count of 1500
    await expect(readStored(fakeStore(stored, { skew: 1 }).client, ['s'])).rejects.toThrow(/selectAll\(episode_chapters\): the row id = \[\d+\] was read twice .*RM102/);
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
    expect(Object.keys(store.calls[0].lists[0].rows[0])).toEqual(['work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict', 'story_weight', 'placement']);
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

// ---------------------------------------------------------------------------------------------------------------
// RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): a position's sources, episode_chapters_read_from, through the
// one writer: with a list's rows (`read_from` on a PositionList, replace_episode_chapters of 20261217100300) and alone
// (planReadFromWrite, applyReadFromPlan; replace_episode_chapters_read_from of 20261217100200). The fake does what the
// two functions do; their SQL is held below by its words and run by hand in supabase/tests/replace-episode-chapters.sh

const src = (kind: ReadFromEntry['kind'], url: string | null = null, over: Partial<ReadFromEntry> = {}): ReadFromEntry => ({
  chapter: null, tells: 'mapping', kind, site: null, url, archived: false, read_on: '2026-12-17', lineage: null, verdict: 'scripts/ingest/research/batch26/out/s.json', written_by: 'manual', ...over,
});
/** a stored source at a position, as the fake holds it before its id */
const storedSrc = (series_id: string, episode: number | null, e: ReadFromEntry, watch_position: number | null = null): Omit<HeldReadFrom, 'id'> => ({ series_id, episode, watch_position, ...e });
const withSources = (l: PositionList, read_from: ReadFromEntry[]): PositionList => ({ ...l, read_from });

describe('RM96: one source, as a list carries it', () => {
  it('passes a source of every column, a null where it has no value', () => {
    expect(readFromFaults(src('licensor', 'https://example.jp/ep1'))).toEqual([]);
    expect(readFromFaults(src('my_viewing', null, { tells: 'episode', read_on: null, verdict: null, lineage: "Sean's viewing" }))).toEqual([]);
    expect(readFromFaults(src('a_fan_wiki', 'https://w.example/x', { archived: true, chapter: 12.5, site: 'fandom', tells: 'chapters' }))).toEqual([]);
  });
  it.each([
    [{ host: 'x' }, 'the field "host" is not a column of a source (chapter, tells, kind, site, url, archived, read_on, lineage, verdict, written_by)'],
    [{ episode: 1 }, 'the field "episode" is not a column of a source'],
    [{ kind: 'archive' }, 'kind: "archive" is not one of anime_filler_list, anime_filler_guide, anilist, mangaupdates, wikipedia, a_fan_wiki, another_site, scan_reader, licensor, episode_writeup, subtitle_track, my_viewing, stills'],
    [{ tells: 'everything' }, 'tells: "everything" is not one of mapping, chapters, episode'],
    [{ written_by: 'agent' }, 'written_by: "agent" is not one of afg, manual, wiki, mu, afg-continua'],
    [{ tells: '' }, 'tells: "" is not one of mapping, chapters, episode'],
    [{ kind: null }, 'kind: empty in a column that is not null'],
    [{ archived: null }, 'archived: empty in a column that is not null'],
    [{ archived: 'yes' }, 'archived: "yes" is not true or false'],
    [{ chapter: '12' }, 'chapter: "12" is not a finite number'],
    [{ chapter: Number.NaN }, 'chapter: NaN is not a finite number'],
    [{ lineage: '' }, 'lineage: empty words (null, or words)'],
    [{ url: '' }, 'url: empty words (null, or words)'],
    [{ url: ' ' }, 'url: empty words (null, or words)'],
    [{ site: '' }, 'site: empty words (null, or words)'],
    [{ lineage: 'a\u0000b' }, 'lineage: holds a NUL character'],
    [{ site: 'x\uD800' }, 'site: is not well-formed Unicode (a lone surrogate)'],
    [{ read_on: '17/12/2026' }, 'read_on: "17/12/2026" is not a day written YYYY-MM-DD'],
    [{ read_on: '2026-02-30' }, 'read_on: "2026-02-30" is not a day of the calendar'],
    [{ read_on: 20261217 }, 'read_on: 20261217 is not a day written YYYY-MM-DD'],
    [{ verdict: '/private/tmp/v.json' }, 'verdict: "/private/tmp/v.json" is not a path inside the repo'],
    [{ verdict: 'docs/../v.json' }, 'verdict: "docs/../v.json" is not a path inside the repo'],
    [{ verdict: 'https://evil.example/x.json' }, 'verdict: "https://evil.example/x.json" is not a path inside the repo'],
    [{ verdict: 'file:///etc/passwd' }, 'verdict: "file:///etc/passwd" is not a path inside the repo'],
    [{ verdict: '~/x.json' }, 'verdict: "~/x.json" is not a path inside the repo'],
  ] as const)('%j is refused: %s', (over, words) => {
    expect(readFromFaults({ ...src('licensor'), ...over })).toEqual([expect.stringContaining(words)]);
  });
  it('takes a tells not said (null, 20261217100400); an absent tells is still absent, and two sources of one page that say nothing are one', () => {
    expect(readFromFaults(src('wikipedia', 'https://en.wikipedia.org/wiki/X', { tells: null }))).toEqual([]);
    const { tells: _t, ...none } = src('wikipedia', 'https://en.wikipedia.org/wiki/X');
    expect(readFromFaults(none)).toEqual(['tells: absent']);
    const a = src('wikipedia', 'https://en.wikipedia.org/wiki/X', { tells: null });
    expect(readFromListFaults([a, { ...a, lineage: 'again' }])).toEqual([expect.stringContaining('tells nothing said')]);
    expect(readFromListFaults([a, { ...a, tells: 'episode' }])).toEqual([]);
  });
  it('refuses a source that is not an object, and names every absent column', () => {
    expect(readFromFaults('licensor')).toEqual(['is not an object of chapter, tells, kind, site, url, archived, read_on, lineage, verdict, written_by']);
    expect(readFromFaults([src('licensor')])).toHaveLength(1);
    const { url: _u, lineage: _l, ...two } = src('licensor');
    expect(readFromFaults(two)).toEqual(['url: absent', 'lineage: absent']);
    expect(readFromFaults({ ...src('licensor'), url: undefined })).toEqual(['url: absent']);
  });
  it('reads a day of the calendar and a path inside the repo', () => {
    expect([dayFault('2024-02-29'), dayFault('2026-12-17')]).toEqual([null, null]);
    expect(dayFault('2025-02-29')).toMatch(/not a day of the calendar/);
    expect(dayFault('2026-1-7')).toMatch(/not a day written YYYY-MM-DD/);
    expect(repoPathFault('docs/v~1.json')).toBeNull();
    expect(repoPathFault('scripts/ingest/research/batch26/out/relife.json')).toBeNull();
    for (const v of ['C:/v.json', 'docs\\v.json', '../v.json']) expect(repoPathFault(v), v).not.toBeNull();
  });
  it("a list's read_from: at least one source, each held, no PAGE twice (fix 2); a page live and archived, or telling two things, is two", () => {
    expect(readFromListFaults([])).toEqual(["read_from, where given, is a list of at least one source (this writer never empties a position's sources)"]);
    expect(readFromListFaults(null)).toHaveLength(1);
    expect(readFromListFaults(src('licensor'))).toHaveLength(1);
    expect(readFromListFaults([src('licensor', 'https://a'), src('stills', null, { kind: 'nope' as never })])).toEqual([expect.stringMatching(/^source 2: kind: "nope" is not one of/)]);
    expect(readFromListFaults([src('licensor', 'https://a'), src('licensor', 'https://a', { lineage: 'the same page, other words', read_on: null })])).toEqual(['sources 1 and 2 are the same source (licensor https://a, tells mapping): one row a source']);
    expect(readFromListFaults([src('licensor', 'https://a'), src('licensor', 'https://a', { archived: true }), src('licensor', 'https://a', { tells: 'episode' }), src('licensor', 'https://a', { chapter: 3 })])).toEqual([]);
    // with no page, a source is its words: two windows differ by them, the same words twice are one source
    expect(readFromListFaults([src('my_viewing'), src('my_viewing', null, { lineage: 'again' })])).toEqual([]);
    expect(readFromListFaults([src('stills', null, { lineage: '0:40 to 6:40' }), src('stills', null, { lineage: '0:40 to 6:40', read_on: null })])).toEqual(['sources 1 and 2 are the same source (stills, tells mapping, "0:40 to 6:40"): one row a source']);
    expect(readFromListFaults([src('my_viewing'), src('my_viewing', null, { read_on: null })])).toEqual(['sources 1 and 2 are the same source (my_viewing, tells mapping): one row a source']);
  });
  it('the reading contract leaves out written_by and verdict: a key list may be given', () => {
    const { written_by: _w, verdict: _v, ...reading } = src('stills');
    const keys = READ_FROM_ENTRY_KEYS.filter((k) => k !== 'written_by' && k !== 'verdict');
    expect(readFromFaults(reading, keys)).toEqual([]);
    expect(readFromFaults(src('stills'), keys)).toEqual([expect.stringContaining('the field "verdict" is not a column of a source'), expect.stringContaining('the field "written_by" is not a column of a source')]);
  });
  it('fix 4 and 5: a source is of its list\'s rows: a chapter of them as they hold it, written by their one writer (P8)', () => {
    const rows = at('s', 1, [12, 12.5], manual);
    expect(sourceFaultsAgainstRows([src('stills', null, { chapter: 12.5 }), src('licensor')], rows)).toEqual([]);
    expect(sourceFaultsAgainstRows([src('stills', null, { chapter: 13 })], rows)).toEqual(["source 1: chapter 13 is not a chapter of the list's rows (12, 12.5)"]);
    expect(sourceFaultsAgainstRows([src('stills', null, { written_by: 'afg' })], rows)).toEqual(["source 1: written by afg, the list's rows by manual; a source's writer is its rows' writer (P8)"]);
    expect(sourceFaultsAgainstRows([src('stills')], [...rows, ...at('s', 1, [13], { written_by: 'wiki' })])).toEqual(["the list's rows have 2 writers (manual, wiki); a list with sources has one, and its sources are written by it (P8)"]);
    expect(sourceFaultsAgainstRows([src('stills', null, { written_by: 'afg', chapter: 12 })], rows, false)).toEqual([]);
  });
});

describe('RM96: sources with a list of rows', () => {
  it("refuses a list's read_from by its position before anything is read", async () => {
    const store = fakeStore();
    const l = withSources(listsOf(at('s', 1, [1], manual))[0], [src('licensor', 'https://a'), src('licensor', 'https://a')]);
    expect(listFaults([l])).toEqual(['s, episode 1: sources 1 and 2 are the same source (licensor https://a, tells mapping): one row a source']);
    expect(listFaults([withSources(l, [])])).toEqual(["s, episode 1: read_from, where given, is a list of at least one source (this writer never empties a position's sources)"]);
    await expect(planWrite(store.client, [withSources(l, [src('stills', null, { tells: 'all' as never })])])).rejects.toThrow('the lists are refused, nothing read or written: s, episode 1: source 1: tells: "all" is not one of mapping, chapters, episode');
    expect([store.reads, store.sourceReads]).toEqual([[], []]);
    // fix 4 and 5: a source not of the list's rows, refused before any read
    await expect(planWrite(store.client, [withSources(listsOf(at('s', 1, [1], manual))[0], [src('stills', null, { chapter: 2 })])])).rejects.toThrow("s, episode 1: source 1: chapter 2 is not a chapter of the list's rows (1)");
    await expect(planWrite(store.client, [withSources(listsOf(at('s', 1, [1]))[0], [src('stills')])])).rejects.toThrow("s, episode 1: source 1: written by manual, the list's rows by afg; a source's writer is its rows' writer (P8)");
    expect(store.reads).toEqual([]);
  });
  it('fix 5: P8 holds for sources: a derivation writer\'s sources never replace a research writer\'s', () => {
    const rows = at('s', 1, [1]);
    const held = rows.map((r) => ({ ...r, id: 7 }));
    const plan = planLists([withSources(listsOf(at('s', 1, [1]))[0], [src('stills', null, { written_by: 'afg' })])], held, [{ ...storedSrc('s', 1, src('licensor', 'https://a')), id: 50 }]);
    expect([plan.lists[0].kind, plan.refusedByP8.length]).toEqual(['replacement', 1]);
  });
  it('reads the stored sources of the lists\' series, every plan: a list sent without read_from removes its position\'s', async () => {
    const store = fakeStore();
    await planWrite(store.client, listsOf(at('s', 1, [1])));
    expect(store.sourceReads).toEqual([['s']]);
    await planWrite(store.client, [...listsOf(at('t', 1, [1])), withSources(listsOf(at('s', 1, [1], manual))[0], [src('stills')])]);
    expect(store.sourceReads.at(-1)).toEqual(['s', 't']);
  });
  it('plans a list by its rows and, where it carries them, its sources: in any order the same, a changed source a replacement', () => {
    const rows = at('s', 1, [1, 2], manual);
    const held = rows.map((r, i) => ({ ...r, id: 10 + i }));
    const sources: HeldReadFrom[] = [storedSrc('s', 1, src('licensor', 'https://a')), storedSrc('s', 1, src('stills'))].map((r, i) => ({ ...r, id: 50 + i }));
    const l = listsOf(rows)[0];
    const plan = (read_from?: ReadFromEntry[]) => planLists([read_from ? withSources(l, read_from) : l], held, sources);
    expect(plan().lists[0].kind).toBe('same');
    expect(plan().lists[0].storedReadFrom.map((r) => r.id)).toEqual([50, 51]);
    expect(plan([src('stills'), src('licensor', 'https://a')]).lists[0].kind).toBe('same');
    const changed = plan([src('licensor', 'https://a'), src('stills', null, { archived: true })]);
    expect(changed.lists[0].kind).toBe('replacement');
    expect(changed.lists[0].storedReadFrom.map((r) => r.id)).toEqual([50, 51]);
    expect(changed.readFrom).toEqual({ lists: 1, rows: 2, replaced: 2, removed: 0 });
    expect(changed.toWrite).toEqual({ lists: 1, rows: 2, replaced: 2 });
    const fresh = planLists([withSources(listsOf(at('s', 2, [3], manual))[0], [src('my_viewing')])], held, sources);
    expect([fresh.lists[0].kind, fresh.readFrom]).toEqual(['new', { lists: 1, rows: 1, replaced: 0, removed: 0 }]);
    expect(sameSources([src('stills')], [src('stills', null, { read_on: null })])).toBe(false);
  });
  it('fingerprints the sources: changed, or a stored source changed, it differs; reordered it does not; a list without read_from hashes as before RM96', () => {
    const rows = at('s', 1, [1], manual);
    const held = rows.map((r) => ({ ...r, id: 7 }));
    const stored = (id: number): HeldReadFrom[] => [{ ...storedSrc('s', 1, src('stills')), id }];
    const l = listsOf(at('s', 1, [1, 2], manual))[0];
    const base = planLists([withSources(l, [src('licensor', 'https://a'), src('stills')])], held, stored(50)).hash;
    expect(planLists([withSources(l, [src('stills'), src('licensor', 'https://a')])], held, stored(50)).hash).toBe(base);
    expect(planLists([withSources(l, [src('licensor', 'https://b'), src('stills')])], held, stored(50)).hash).not.toBe(base);
    expect(planLists([withSources(l, [src('licensor', 'https://a'), src('stills', null, { lineage: 'x' })])], held, stored(50)).hash).not.toBe(base);
    expect(planLists([withSources(l, [src('licensor', 'https://a'), src('stills')])], held, stored(51)).hash).not.toBe(base);
    expect(planLists([l], held, stored(50)).hash).not.toBe(base);
    // the hash of RM78 step 3, written out again here: a list without read_from keeps it, so a dry run read before
    // RM96 still holds its apply
    const before = (plans: readonly ListPlan[]) => createHash('sha256').update(JSON.stringify(plans.filter((p) => p.kind !== 'same')
      .map((p) => [positionKey(p.list), p.list.rows.map((r) => EPISODE_CHAPTER_COLUMNS.map((c) => r[c])), p.stored.map((r) => r.id).sort((a, b) => a - b)] as const)
      .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)))).digest('hex').slice(0, 12);
    // with no stored sources a list without read_from plans and hashes as on main; over stored ones the hash moves
    const plain = planLists(listsOf([...at('s', 1, [1, 2], manual), ...at('t', 4, [9])]), held, []);
    expect(plain.hash).toBe(before(plain.lists));
    expect(plain.readFrom).toEqual({ lists: 0, rows: 0, replaced: 0, removed: 0 });
    const over = planLists(listsOf([...at('s', 1, [1, 2], manual), ...at('t', 4, [9])]), held, stored(50));
    expect(over.hash).not.toBe(plain.hash);
    expect(planLists(listsOf([...at('s', 1, [1, 2], manual), ...at('t', 4, [9])]), held, stored(51)).hash).not.toBe(over.hash);
    expect(over.readFrom.removed).toBe(1);
  });
  it("the second blind read's case: chapters 2 and 3 with a source of chapter 2, rewritten as 50 and 51 without read_from: the plan says it removes the source, the write removes it, the read-back confirms", async () => {
    const store = fakeStore(at('s', 1, [2, 3], manual), { sources: [storedSrc('s', 1, src('stills', null, { chapter: 2 }))] });
    const lists = listsOf(at('s', 1, [50, 51], manual));
    const plan = await planWrite(store.client, lists);
    expect([plan.lists[0].kind, plan.readFrom.removed, plan.lists[0].storedReadFrom.map((r) => r.id)]).toEqual(['replacement', 1, [5001]]);
    expect(await apply(store, plan, { replace: true }).go()).toEqual({ lists: 1, rows: 2 });
    expect(store.calls[0].lists[0].read_from_replaces).toEqual([5001]);
    expect('read_from' in store.calls[0].lists[0]).toBe(false);
    expect([store.table().map((r) => r.chapter), store.sources()]).toEqual([[50, 51], []]);
    // a position with no stored sources sends as on main: no source key at all
    const bare = fakeStore(at('s', 1, [2], manual));
    await apply(bare, await planWrite(bare.client, lists), { replace: true }).go();
    expect(Object.keys(bare.calls[0].lists[0])).toEqual(['series_id', 'episode', 'watch_position', 'replaces', 'rows']);
  });
  it('the removal is held: a source written since the plan refuses the call; an answer that does not count it, or a source left at the read-back, refuses the run', async () => {
    const lists = listsOf(at('s', 1, [50], manual));
    const late = fakeStore(at('s', 1, [2], manual));
    const plan = await planWrite(late.client, lists);
    late.sources().push({ ...storedSrc('s', 1, src('stills')), id: 6000 });
    await expect(apply(late, plan, { replace: true }).go()).rejects.toThrow('the sources stored were ids 6000, the caller planned against ids');
    const quiet = fakeStore(at('s', 1, [2], manual), { sources: [storedSrc('s', 1, src('stills'))], answer: (a) => a.map((x) => ({ ...(x as object), read_from_deleted: 0 })) });
    await expect(apply(quiet, await planWrite(quiet.client, lists), { replace: true }).go()).rejects.toThrow('s, episode 1: sources deleted 0, inserted 0; read 1 to remove, sent none');
    const back = fakeStore(at('s', 1, [2], manual), { sources: [storedSrc('s', 1, src('stills'))], afterSourcesRpc: (x) => { x.push({ ...storedSrc('s', 1, src('my_viewing')), id: 6001 }); } });
    await expect(apply(back, await planWrite(back.client, lists), { replace: true }).go()).rejects.toThrow('read back, 1 lists are not the rows written: s, episode 1');
  });
  it('writes the rows and the sources in one call, each source with every column but its position; a list without read_from sends none', async () => {
    const store = fakeStore(at('s', 1, [1], manual), { sources: [storedSrc('s', 1, src('stills'))] });
    const lists = [withSources(listsOf(at('s', 1, [1], manual))[0], [src('licensor', 'https://a'), src('my_viewing', null, { tells: 'episode', chapter: 1 })]), ...listsOf(at('t', 1, [5]))];
    const plan = await planWrite(store.client, lists);
    expect(plan.lists.map((p) => p.kind)).toEqual(['replacement', 'new']);
    expect(await apply(store, plan, { replace: true }).go()).toEqual({ lists: 2, rows: 2 });
    const sent = store.calls[0].lists;
    expect(Object.keys(sent[0].read_from![0])).toEqual([...READ_FROM_ENTRY_KEYS]);
    expect(sent[0].read_from_replaces).toEqual([5001]);
    expect('read_from' in sent[1] || 'read_from_replaces' in sent[1]).toBe(false);
    expect(store.sources().map((r) => [r.series_id, r.episode, r.kind, r.url, r.tells])).toEqual([['s', 1, 'licensor', 'https://a', 'mapping'], ['s', 1, 'my_viewing', null, 'episode']]);
    expect((await planWrite(store.client, lists)).counts).toEqual({ new: 0, same: 2, replacement: 0 });
  });
  it('a list whose rows are the same and whose sources differ is a replacement, and needs --replace', async () => {
    const store = fakeStore(at('s', 1, [1], manual));
    const plan = await planWrite(store.client, [withSources(listsOf(at('s', 1, [1], manual))[0], [src('subtitle_track', 'https://subs.example/1')])]);
    expect(plan.counts).toEqual({ new: 0, same: 0, replacement: 1 });
    await expect(apply(store, plan).go()).rejects.toThrow('1 lists would replace stored rows and --replace was not given');
    expect(await apply(store, plan, { replace: true }).go()).toEqual({ lists: 1, rows: 1 });
  });
  it('fix 1: the call carries the stored sources it planned against; a source written since refuses it, and nothing changes', async () => {
    const store = fakeStore(at('s', 1, [1], manual), { sources: [storedSrc('s', 1, src('stills'))] });
    const plan = await planWrite(store.client, [withSources(listsOf(at('s', 1, [1], manual))[0], [src('licensor', 'https://a')])]);
    store.sources().push({ ...storedSrc('s', 1, src('my_viewing')), id: 9999 }); // a source written between the plan and the call
    await expect(apply(store, plan, { replace: true }).go()).rejects.toThrow('the sources stored were ids 5001,9999, the caller planned against ids 5001');
    expect(store.sources().map((r) => r.kind)).toEqual(['stills', 'my_viewing']);
  });
  it('refuses an answer that miscounts the sources, or counts sources none were sent for, and a read-back of other sources', async () => {
    const lists = [withSources(listsOf(at('s', 1, [1], manual))[0], [src('stills')])];
    const miscount = fakeStore([], { answer: (a) => a.map((x) => ({ ...(x as object), read_from_inserted: 2 })) });
    await expect(apply(miscount, await planWrite(miscount.client, lists)).go()).rejects.toThrow('answered otherwise than sent: s, episode 1: sources deleted 0, inserted 2; read 0, sent 1');
    const stray = fakeStore([], { answer: (a) => a.map((x) => ({ ...(x as object), read_from_deleted: 0, read_from_inserted: 0 })) });
    await expect(apply(stray, await planWrite(stray.client, listsOf(at('s', 1, [1])))).go()).rejects.toThrow('s, episode 1: the answer counts sources, none were sent');
    const changed = fakeStore([], { afterSourcesRpc: (s) => { if (s[0]) s[0].lineage = 'a later writer'; } });
    await expect(apply(changed, await planWrite(changed.client, lists)).go()).rejects.toThrow('read back, 1 lists are not the rows written: s, episode 1');
  });
  it('reads the stored sources paged against the exact count, as the rows are read', async () => {
    const many = Array.from({ length: 1200 }, (_, i) => storedSrc('s', 1, src('licensor', `https://a/${i}`)));
    expect(await readStoredReadFrom(fakeStore([], { sources: many }).client, ['s'])).toHaveLength(1200);
    await expect(readStoredReadFrom(fakeStore([], { sources: many, shortCount: 1 }).client, ['s'])).rejects.toThrow('selectAll(episode_chapters_read_from): walk incomplete — 1200 rows read, server count 1201 (P32)');
  });
});

describe('RM96: a position\'s sources alone (the back-fill\'s path)', () => {
  const alone = (series_id: string, episode: number | null, read_from: ReadFromEntry[], watch_position: number | null = null): ReadFromList => ({ series_id, episode, watch_position, read_from });
  function applyAlone(store: ReturnType<typeof fakeStore>, plan: ReadFromPlan, over: Partial<{ expectRows: number; expectLists: number; expectPlan: string; replace: boolean }> = {}) {
    const logs: string[] = [], runs: { status: string; changed: number; note: string }[] = [];
    let opened = 0;
    const go = () => applyReadFromPlan({
      client: store.client, plan, expectRows: plan.toWrite.rows, expectLists: plan.toWrite.lists, expectPlan: plan.hash, replace: false, fetched: 3, note: 'ok note', name: 'test-sources',
      log: (s) => logs.push(s), run: { start: async () => ++opened, finish: async (_id, status, c, note) => { runs.push({ status, changed: c.changed, note }); } }, ...over,
    });
    return { go, logs, runs, opened: () => opened };
  }

  it("names a caller's mistake by its position before anything is read: a position, a source, a position twice", async () => {
    expect(readFromListsFaults([alone('s', 1, [src('stills')]), alone('s', 1, [src('stills')])])).toEqual(['s, episode 1: the position is given twice']);
    expect(readFromListsFaults([alone('s', 1, [src('stills')], 2)])).toEqual(['s, episode 1: exactly one of episode and watch_position is set']);
    expect(readFromListsFaults([alone('s', 1, [])])).toEqual(["s, episode 1: read_from, where given, is a list of at least one source (this writer never empties a position's sources)"]);
    const store = fakeStore(at('s', 1, [1], manual));
    await expect(planReadFromWrite(store.client, [alone('s', 1, [src('stills', null, { written_by: 'bot' as never })])])).rejects.toThrow('the sources are refused, nothing read or written: s, episode 1: source 1: written_by: "bot" is not one of');
    expect([store.reads, store.sourceReads]).toEqual([[], []]);
  });
  it('plans each position new, the same (in any order) or a replacement, and names a position that holds no row', () => {
    const rows = [...at('s', 1, [1], manual), ...at('s', 2, [2], manual), ...at('s', null, [9], manual, 0.5)].map((r, i) => ({ ...r, id: 100 + i }));
    const stored: HeldReadFrom[] = [storedSrc('s', 1, src('stills')), storedSrc('s', 1, src('licensor', 'https://a')), storedSrc('s', 2, src('stills'))].map((r, i) => ({ ...r, id: 50 + i }));
    const plan = planReadFromLists([
      alone('s', 1, [src('licensor', 'https://a'), src('stills')]),
      alone('s', 2, [src('episode_writeup', 'https://blog/2')]),
      alone('s', null, [src('my_viewing')], 0.5),
      alone('s', 3, [src('stills')]),
    ], stored, rows);
    expect(plan.lists.map((p) => [positionText(p.list), p.kind, p.rows.map((r) => r.id), p.stored.map((r) => r.id)])).toEqual([
      ['s, episode 1', 'same', [100], [50, 51]], ['s, episode 2', 'replacement', [101], [52]], ['s, watch position 0.5', 'new', [102], []], ['s, episode 3', 'new', [], []],
    ]);
    expect(plan.counts).toEqual({ new: 2, same: 1, replacement: 1 });
    expect(plan.toWrite).toEqual({ lists: 3, rows: 3, replaced: 1 });
    expect(plan.refused.map((p) => [positionText(p.list), p.refused])).toEqual([['s, episode 3', ['it holds no row of episode_chapters, and a source is a source of a list']]]);
    expect(readFromApplyFlags(plan)).toBe(`--apply --expect-rows 3 --expect-lists 3 --expect-plan ${plan.hash} --replace`);
  });
  it('fingerprints the plan: by position in any order, its sources in any order; a changed source, a stored source id or a row id changes it; apart from a rows plan', () => {
    const stored = (id: number): HeldReadFrom[] => [{ ...storedSrc('s', 1, src('stills')), id }];
    const rows = [...at('s', 1, [1], manual), ...at('s', 2, [1], manual)].map((r, i) => ({ ...r, id: 100 + i }));
    const lists = [alone('s', 1, [src('licensor', 'https://a'), src('my_viewing')]), alone('s', 2, [src('stills')])];
    const base = planReadFromLists(lists, stored(50), rows).hash;
    expect(base).toMatch(/^[0-9a-f]{12}$/);
    expect(planReadFromLists([...lists].reverse(), stored(50), rows).hash).toBe(base);
    expect(planReadFromLists([alone('s', 1, [src('my_viewing'), src('licensor', 'https://a')]), lists[1]], stored(50), rows).hash).toBe(base);
    expect(planReadFromLists([alone('s', 1, [src('licensor', 'https://a', { archived: true }), src('my_viewing')]), lists[1]], stored(50), rows).hash).not.toBe(base);
    expect(planReadFromLists(lists, stored(51), rows).hash).not.toBe(base);
    expect(planReadFromLists(lists, stored(50), rows.map((r) => (r.episode === 1 ? { ...r, id: 900 } : r))).hash).not.toBe(base);
    expect(readFromPlanHash([])).not.toBe(planLists([], []).hash);
  });
  it('writes one call a position with its sources, the rows untouched, the run closed ok; a second plan finds each the same', async () => {
    const store = fakeStore([...at('s', 1, [1, 2], manual), ...at('s', null, [9], manual, 0.5)], { sources: [storedSrc('s', 1, src('stills'))] });
    const before = store.table().map((r) => r.id);
    const lists = [alone('s', 1, [src('licensor', 'https://a'), src('stills', null, { chapter: 2, tells: 'chapters' })]), alone('s', null, [src('my_viewing', null, { tells: 'episode' })], 0.5)];
    const plan = await planReadFromWrite(store.client, lists);
    expect(store.sourceReads).toEqual([['s']]);
    const h = applyAlone(store, plan, { replace: true });
    expect(await h.go()).toEqual({ lists: 2, rows: 3 });
    expect(store.aloneCalls.map((c) => [c.series, c.episode, c.watch_position, c.rows.length, c.chapter_rows, c.replaces])).toEqual([['s', 1, null, 2, [1001, 1002], [5001]], ['s', null, 0.5, 1, [1003], []]]);
    expect(Object.keys(store.aloneCalls[0].rows[0])).toEqual([...READ_FROM_ENTRY_KEYS]);
    expect(store.calls).toEqual([]);
    expect(store.table().map((r) => r.id)).toEqual(before);
    expect(store.sources().map((r) => [r.episode, r.watch_position, r.kind, r.chapter])).toEqual([[1, null, 'licensor', null], [1, null, 'stills', 2], [null, 0.5, 'my_viewing', null]]);
    expect(h.runs).toEqual([{ status: 'ok', changed: 3, note: 'ok note' }]);
    expect((await planReadFromWrite(store.client, lists)).counts).toEqual({ new: 0, same: 2, replacement: 0 });
  });
  it('refuses before any call or run: a position with no rows, a replacement without --replace, counts or a hash not the dry run\'s', async () => {
    const store = fakeStore(at('s', 1, [1], manual), { sources: [storedSrc('s', 1, src('stills'))] });
    const unheld = await planReadFromWrite(store.client, [alone('s', 1, [src('stills')]), alone('s', 4, [src('stills')])]);
    await expect(applyAlone(store, unheld).go()).rejects.toThrow('1 positions are refused, nothing written: s, episode 4: it holds no row of episode_chapters, and a source is a source of a list');
    const plan = await planReadFromWrite(store.client, [alone('s', 1, [src('licensor', 'https://a')])]);
    for (const [over, words] of [
      [{}, '1 positions would replace stored sources and --replace was not given: refused, nothing written: s, episode 1'],
      [{ replace: true, expectRows: 2 }, 'computed 1 positions and 1 sources to write, the dry run read said 1 and 2'],
      [{ replace: true, expectLists: 0 }, 'computed 1 positions and 1 sources to write, the dry run read said 0 and 1'],
      [{ replace: true, expectPlan: 'ffffffffffff' }, `the plan hashes ${plan.hash}, the dry run read said ffffffffffff: refused, nothing written`],
    ] as const) {
      const h = applyAlone(store, plan, over);
      await expect(h.go(), words).rejects.toThrow(words);
      expect(h.opened()).toBe(0);
    }
    expect(store.aloneCalls).toEqual([]);
  });
  it('writes nothing and opens no run when every position holds its sources already', async () => {
    const store = fakeStore(at('s', 1, [1], manual), { sources: [storedSrc('s', 1, src('stills'))] });
    const h = applyAlone(store, await planReadFromWrite(store.client, [alone('s', 1, [src('stills')])]));
    expect(await h.go()).toEqual({ lists: 0, rows: 0 });
    expect([store.aloneCalls.length, h.opened()]).toEqual([0, 0]);
    expect(h.logs).toEqual(['[test-sources] nothing to write: every position holds these sources already']);
  });
  it('on a refused call, an answer otherwise than sent, or a read-back of other sources, says what stands and closes the run as an error', async () => {
    const lists = [alone('s', 1, [src('stills')]), alone('s', 2, [src('stills')])];
    const rows = [...at('s', 1, [1], manual), ...at('s', 2, [1], manual)];
    const gone = fakeStore(rows);
    const plan = await planReadFromWrite(gone.client, lists);
    gone.table().splice(1, 1); // the rows of episode 2 removed between the plan and the call
    const h = applyAlone(gone, plan);
    const words = 'replace_episode_chapters_read_from at s, episode 2: replace_episode_chapters_read_from (s): the position holds no row of episode_chapters (that call wrote nothing); 1 positions (1 sources) were written whole before it, 1 were not; a dry run now names the written ones the same';
    await expect(h.go()).rejects.toThrow(words);
    expect(h.runs).toEqual([{ status: 'error', changed: 1, note: `test-sources: ${words}` }]);
    const odd = fakeStore(rows, { answerAlone: (a) => ({ ...a, inserted: 0 }) });
    await expect(applyAlone(odd, await planReadFromWrite(odd.client, lists)).go()).rejects.toThrow('replace_episode_chapters_read_from at s, episode 1 answered otherwise than sent: deleted 0, inserted 0; read 0, sent 1');
    const other = fakeStore(rows, { answerAlone: (a) => ({ ...a, episode: 9 }) });
    await expect(applyAlone(other, await planReadFromWrite(other.client, lists)).go()).rejects.toThrow('at s, episode 1 answered for another position');
    const changed = fakeStore(rows, { afterSourcesRpc: (s) => { if (s.length === 2) s[0].read_on = null; } });
    await expect(applyAlone(changed, await planReadFromWrite(changed.client, lists)).go()).rejects.toThrow('read back, 1 positions do not hold the sources written: s, episode 1');
  });
});

describe("RM96, the blind read's fixes: the alone mode holds the list its sources are of (fix 1) and its writer (fix 5)", () => {
  const alone = (series_id: string, episode: number | null, read_from: ReadFromEntry[]): ReadFromList => ({ series_id, episode, watch_position: null, read_from });
  const go = (store: ReturnType<typeof fakeStore>, plan: ReadFromPlan, replace = true) => applyReadFromPlan({
    client: store.client, plan, expectRows: plan.toWrite.rows, expectLists: plan.toWrite.lists, expectPlan: plan.hash, replace, fetched: 1, note: 'ok', name: 'fix',
    log: () => {}, run: { start: async () => 1, finish: async () => {} },
  });
  it('fix 1: a source tied to chapter 2, the list rewritten as 50 and 51 after the dry run: planned again the hash moves, and the stale call is refused in the function', async () => {
    const store = fakeStore(at('s', 1, [1, 2], manual));
    const lists = [alone('s', 1, [src('stills', null, { chapter: 2 })])];
    const dry = await planReadFromWrite(store.client, lists);
    // the list rewritten between the dry run and the apply
    store.table().splice(0, store.table().length, ...at('s', 1, [50, 51], manual).map((r, i) => ({ ...r, id: 2000 + i })));
    const again = planReadFromLists(lists, [], store.table());
    expect(again.hash).not.toBe(dry.hash);
    expect(again.refused.map((p) => p.refused)).toEqual([["source 1: chapter 2 is not a chapter of the list's rows (50, 51)"]]);
    // the dry run's own plan, sent as it was read: the function refuses it by the rows' ids
    await expect(go(store, dry)).rejects.toThrow('the rows stored were ids 2000,2001, the caller planned against ids 1001,1002');
    expect(store.sources()).toEqual([]);
  });
  it("fix 5: an afg list replacing a stored manual source is refused, with or without --replace", async () => {
    const store = fakeStore(at('s', 1, [1], manual), { sources: [storedSrc('s', 1, src('licensor', 'https://a'))] });
    const plan = await planReadFromWrite(store.client, [alone('s', 1, [src('stills', null, { written_by: 'afg' })])]);
    expect(plan.refused[0].refused).toEqual(["source 1: written by afg, the list's rows by manual; a source's writer is its rows' writer (P8)", "P8: a derivation writer's sources would replace a research writer's"]);
    for (const replace of [true, false]) await expect(go(store, plan, replace)).rejects.toThrow("1 positions are refused, nothing written: s, episode 1: source 1: written by afg");
    expect(store.aloneCalls).toEqual([]);
    // in the function too: the call that slips past the lib is refused there
    const direct = await store.client.rpc('replace_episode_chapters_read_from', { series: 's', episode: 1, watch_position: null, rows: [src('stills', null, { written_by: 'afg' })], chapter_rows: [1001], replaces: [5001] });
    expect(direct.error?.message).toMatch(/a source's writer is not the writer of the position's rows \(P8\)/);
  });
  it('fix 1: a source written since the dry run refuses the call by the sources\' ids', async () => {
    const store = fakeStore(at('s', 1, [1], manual));
    const plan = await planReadFromWrite(store.client, [alone('s', 1, [src('stills')])]);
    store.sources().push({ ...storedSrc('s', 1, src('my_viewing')), id: 7777 });
    await expect(go(store, plan)).rejects.toThrow('the sources stored were ids 7777, the caller planned against ids');
  });
});

describe('RM96: the two migrations of the functions (their words; supabase/tests/replace-episode-chapters.sh runs them)', () => {
  const ALONE = newestDefinition('replace_episode_chapters_read_from').sql.replace(/--.*$/gm, '');
  const REPLACE = MIGRATION.replace(/--.*$/gm, '');
  it('replace_episode_chapters keeps its one argument, and takes a list\'s read_from', () => {
    expect(newestDefinition('replace_episode_chapters').file).toBe('20261220200000_episode_chapters_placement.sql');
    expect(REPLACE).toMatch(/l \? 'read_from' and \(jsonb_typeof\(l->'read_from'\) <> 'array' or jsonb_array_length\(l->'read_from'\) = 0\) then\s+raise exception/);
    expect(REPLACE).toMatch(/if l \? 'read_from' then\s+if exists[\s\S]*?with deleted as \(delete from public\.episode_chapters_read_from x where x\.series_id = s and x\.episode = e returning x\.id\)/);
    expect(REPLACE).toMatch(/jsonb_build_object\('read_from_deleted', cardinality\(sources_gone\), 'read_from_inserted', sources_made\) else '\{\}'::jsonb end/);
    expect(REPLACE).toMatch(/if sources_gone <> sources_want then\s+raise exception/);
    // the read_from shape is read with every list's shape, before the duplicate check casts a position
    expect(REPLACE.indexOf('read_from, where given')).toBeLessThan(REPLACE.indexOf('a position is given twice'));
  });
  it('the alone function takes a position and its sources, and only the service role may call it', () => {
    expect(ALONE.match(/create or replace function/g)).toHaveLength(1);
    expect(ALONE).toMatch(/create or replace function public\.replace_episode_chapters_read_from\(series text, episode integer, watch_position numeric, rows jsonb, chapter_rows jsonb, replaces jsonb\)\s+returns jsonb/);
    expect(ALONE).not.toMatch(/\b(create|alter|drop) (table|index|policy|view)\b/i);
    expect(ALONE).toMatch(/security invoker/);
    expect(ALONE).not.toMatch(/security definer/);
    expect(ALONE).toMatch(/set search_path = ''/);
    expect(ALONE).toMatch(/revoke all on function public\.replace_episode_chapters_read_from\(text, integer, numeric, jsonb, jsonb, jsonb\) from public, anon, authenticated;/);
    expect([...ALONE.matchAll(/grant execute on function public\.replace_episode_chapters_read_from\(text, integer, numeric, jsonb, jsonb, jsonb\) to ([\w, ]+);/g)].map((m) => m[1])).toEqual(['service_role']);
    // fix 1: the rows read and locked, held to the ids planned against; the sources deleted held to theirs
    expect(ALONE).toMatch(/for share\s+\) x;/);
    expect(ALONE).toMatch(/if have_rows <> want_rows then\s+raise exception/);
    expect(ALONE).toMatch(/if gone <> want then\s+raise exception/);
    expect(ALONE).toMatch(/the position holds no row of episode_chapters/);
    expect(ALONE).toMatch(/jsonb_array_length\(given\) = 0 then\s+raise exception/);
  });
  it.each([['replace_episode_chapters', MIGRATION], ['replace_episode_chapters_read_from', newestDefinition('replace_episode_chapters_read_from').sql]])('%s refuses a source that names no tells (20261217100400: null is not said, an absent key a mistake, as readFromFaults has it)', (_fn, sql) => {
    expect(sql.replace(/--.*$/gm, '')).toMatch(/where not \(r \? 'tells'\)\) then\s+raise exception '[^']*names no tells \(null where it says none\)'/);
  });
  it('20261217100400 makes both functions again from the newest, word for word but its one check each', () => {
    const dir = resolve(process.cwd(), 'supabase/migrations');
    const strip = (sql: string) => sql.replace(/--.*$/gm, '').replace(/\n\s*if (l \? 'read_from' and )?exists \(select 1 from jsonb_array_elements\((l->'read_from'|given)\) r where not \(r \? 'tells'\)\) then\s+raise exception [^;]*;\s+end if;/g, '').replace(/\s+/g, ' ').trim();
    const before = (f: string) => { const sql = readFileSync(resolve(dir, f), 'utf8'); return sql.slice(sql.indexOf('create or replace function')); };
    const of = (f: string, fn: string) => { const sql = readFileSync(resolve(dir, f), 'utf8'); const from = sql.indexOf(`create or replace function public.${fn}(`); return sql.slice(from, sql.indexOf('$$;', from) + 3); };
    expect(strip(of('20261217100400_episode_chapters_read_from_tells_nullable.sql', 'replace_episode_chapters'))).toBe(strip(of('20261217100300_replace_episode_chapters_with_read_from.sql', 'replace_episode_chapters')));
    expect(strip(newestDefinition('replace_episode_chapters_read_from').sql)).toBe(strip(before('20261217100200_replace_episode_chapters_read_from.sql')));
  });
  it('20261220100000 makes replace_episode_chapters and empty_episode_chapters again, word for word but story_weight among the row\'s columns, last (RM101)', () => {
    const dir = resolve(process.cwd(), 'supabase/migrations');
    const of = (f: string, fn: string) => { const sql = readFileSync(resolve(dir, f), 'utf8'); const from = sql.indexOf(`create or replace function public.${fn}(`); return sql.slice(from, sql.indexOf('$$;', from) + 3); };
    const strip = (sql: string) => sql.replace(/--.*$/gm, '').replace(/,? ?'story_weight'|,? ?\b[cr]\.story_weight\b|, story_weight\b/g, '').replace(/\s+/g, ' ').trim();
    const NEW = '20261220100000_episode_chapters_story_weight.sql';
    expect(strip(of(NEW, 'replace_episode_chapters'))).toBe(strip(of('20261217100400_episode_chapters_read_from_tells_nullable.sql', 'replace_episode_chapters')));
    expect(strip(of(NEW, 'empty_episode_chapters'))).toBe(strip(of('20261219200000_empty_episode_chapters.sql', 'empty_episode_chapters')));
    expect(of(NEW, 'replace_episode_chapters').match(/story_weight/g)).toHaveLength(3);
    expect(of(NEW, 'empty_episode_chapters').match(/story_weight/g)).toHaveLength(4);
  });
  it('20261220200000 makes replace_episode_chapters and empty_episode_chapters again, word for word but placement among the row\'s columns, last (RM78 step 4)', () => {
    const dir = resolve(process.cwd(), 'supabase/migrations');
    const of = (f: string, fn: string) => { const sql = readFileSync(resolve(dir, f), 'utf8'); const from = sql.indexOf(`create or replace function public.${fn}(`); return sql.slice(from, sql.indexOf('$$;', from) + 3); };
    const tail = (f: string, fn: string) => { const sql = readFileSync(resolve(dir, f), 'utf8'); const from = sql.indexOf(`create or replace function public.${fn}(`); const end = sql.indexOf('$$;', from) + 3; return sql.slice(end, sql.indexOf('\n\n', end) === -1 ? undefined : sql.indexOf('\n\n', end)); };
    const strip = (sql: string) => sql.replace(/--.*$/gm, '').replace(/,? ?'placement'|,? ?\b[cr]\.placement\b|, placement\b/g, '').replace(/\s+/g, ' ').trim();
    const NEW = '20261220200000_episode_chapters_placement.sql', BEFORE = '20261220100000_episode_chapters_story_weight.sql';
    for (const fn of ['replace_episode_chapters', 'empty_episode_chapters']) {
      expect(strip(of(NEW, fn)), fn).toBe(strip(of(BEFORE, fn)));
      // its revoke, grant and comment, as the precedent left them
      expect(tail(NEW, fn), fn).toBe(tail(BEFORE, fn));
    }
    expect(of(NEW, 'replace_episode_chapters').match(/placement/g)).toHaveLength(3);
    expect(of(NEW, 'empty_episode_chapters').match(/placement/g)).toHaveLength(4);
    expect(newestDefinition('empty_episode_chapters').file).toBe(NEW);
  });
  it.each([['replace_episode_chapters', MIGRATION], ['replace_episode_chapters_read_from', newestDefinition('replace_episode_chapters_read_from').sql]])("%s lets a source name only the table's own columns but its position, inserts every column, and holds archived, the chapter and the writer to the rows (fixes 4, 5, 7)", (_fn, sql) => {
    const said = sql.replace(/--.*$/gm, '');
    expect(said).toMatch(/jsonb_typeof\(r->'archived'\) is distinct from 'boolean'/);
    expect(said).toMatch(/c\.chapter = \(r->>'chapter'\)::numeric/);
    expect(said).toMatch(/c\.written_by is distinct from r->>'written_by'/);
    expect(quotedIn(said.match(/where f not in \(([^)]*)\)/)![1])).toEqual([...READ_FROM_ENTRY_KEYS]);
    expect(said.match(/insert into public\.episode_chapters_read_from \(([^)]*)\)/)![1].split(', ')).toEqual([...READ_FROM_COLUMNS]);
  });
});

// ---------------------------------------------------------------------------------------------------------------
// RM99 (my call 97, 2026-12-19): a position emptied (planEmptyings, applyEmptyings; empty_episode_chapters of
// 20261219200000). The reads go through fakeStore; the function is faked here, doing what the migration's does: every
// held row and source by id and every column, P8, one writer, the whole call refused on the first that differs. Its SQL
// is held below by its words; it is read before it is applied

/** fakeStore's reads, and a fake of empty_episode_chapters over the same tables. `beforeRpc` changes them between the
 * apply's own read and the call; `answer` rewrites the answer; `keep` leaves the rows of a position standing */
function emptyingStore(rows: StoredEpisodeChapterRow[], o: { sources?: Omit<HeldReadFrom, 'id'>[]; beforeRpc?: (t: ReturnType<typeof fakeStore>) => void; answer?: (a: unknown[]) => unknown; keep?: boolean; keepSources?: boolean } = {}) {
  const store = fakeStore(rows, { sources: o.sources });
  const calls: { positions: { series_id: string; episode: number; rows: Record<string, unknown>[]; read_from: Record<string, unknown>[] }[] }[] = [];
  const client: EmptyingClient = {
    from: store.client.from,
    rpc: (_fn, args) => {
      const sent = args as (typeof calls)[number];
      calls.push(sent);
      o.beforeRpc?.(store);
      const refuse = (m: string) => Promise.resolve({ data: null, error: { message: `empty_episode_chapters: ${m}` } });
      const answer: unknown[] = [];
      const gone: { rows: Set<number>; sources: Set<number> } = { rows: new Set(), sources: new Set() };
      for (const [n, p] of sent.positions.entries()) {
        const here = (r: { series_id: string; episode: number | null }) => r.series_id === p.series_id && r.episode === p.episode;
        const t = store.table().filter(here), f = store.sources().filter(here);
        if (JSON.stringify(t.map((r) => r.id).sort()) !== JSON.stringify(p.rows.map((r) => r.id).sort())) return refuse(`position ${n + 1}: the rows stored were ids ${t.map((r) => r.id)}`);
        if (JSON.stringify(f.map((r) => r.id).sort()) !== JSON.stringify(p.read_from.map((r) => r.id).sort())) return refuse(`position ${n + 1}: the sources stored were ids ${f.map((r) => r.id)}`);
        if (p.rows.some((h) => { const r = t.find((x) => x.id === h.id)!; return Object.keys(h).some((k) => r[k as keyof typeof r] !== h[k]); })) return refuse(`position ${n + 1}: a row stored is not the row the caller read`);
        // every column of every source, as the function compares them
        if (p.read_from.some((h) => { const r = f.find((x) => x.id === h.id)!; return Object.keys(h).some((k) => r[k as keyof typeof r] !== h[k]); })) return refuse(`position ${n + 1}: a source stored is not the source the caller read`);
        if ([...t, ...f].some((r) => ['afg', 'afg-continua', 'mu'].includes(r.written_by))) return refuse(`position ${n + 1}: a derivation writer's (P8)`);
        if (new Set([...t, ...f].map((r) => r.written_by)).size > 1) return refuse(`position ${n + 1}: more than one writer`);
        t.forEach((r) => gone.rows.add(r.id));
        f.forEach((r) => gone.sources.add(r.id));
        answer.push({ series_id: p.series_id, episode: p.episode, deleted: t.length, read_from_deleted: f.length });
      }
      if (!o.keep) {
        const kept = store.table().filter((r) => !gone.rows.has(r.id));
        store.table().splice(0, store.table().length, ...kept);
      }
      if (!o.keepSources) {
        const keptSources = store.sources().filter((r) => !gone.sources.has(r.id));
        store.sources().splice(0, store.sources().length, ...keptSources);
      }
      return Promise.resolve({ data: o.answer ? o.answer(answer) : answer, error: null });
    },
  };
  return { store, client, calls };
}
const OURAN = 'ouran-high-school-host-club';
const ruled = (series_id: string, episode: number | null, watch_position: number | null = null): Emptying => ({
  series_id, episode, watch_position, why: 'adapts no chapter; the stored chapters are episodes 22 and 23\'s', ruling: 'docs/FINDINGS.md ▸ Eleventh pass, call 97',
});
const filler = (series_id: string, ...numbers: number[]) => numbers.map((number) => ({ series_id, number, type: 'filler' }));
const canon = (series_id: string, ...numbers: number[]) => numbers.map((number) => ({ series_id, number, type: 'canon' }));
const none: ReadonlySet<string> = new Set();
async function emptyPlan(h: ReturnType<typeof emptyingStore>, emptyings: Emptying[], opts: Parameters<typeof planEmptyings>[2]) {
  const series = emptyings.map((e) => e.series_id);
  return planEmptyings({ rows: await readStored(h.client, series), readFrom: await readStoredReadFrom(h.client, series) }, emptyings, opts);
}
function empty(h: ReturnType<typeof emptyingStore>, plan: EmptyingPlan, over: Partial<{ expectRows: number; expectPlan: string }> = {}) {
  const logs: string[] = [], runs: { status: string; changed: number; note: string }[] = [];
  let opened = 0;
  const go = () => applyEmptyings({
    client: h.client, plan, expectRows: plan.toEmpty.rows, expectPlan: plan.hash, fetched: 1, note: 'emptied', name: 'test-empty',
    log: (s) => logs.push(s), run: { start: async () => ++opened, finish: async (_id, status, c, note) => { runs.push({ status, changed: c.changed, note }); } }, ...over,
  });
  return { go, logs, runs, opened: () => opened };
}

describe('RM99: a position emptied, planned (planEmptyings)', () => {
  it('plans a filler position of manual rows, holding each row by its id and words, and its sources', async () => {
    const h = emptyingStore(at('s', 4, [7, 8], manual), { sources: [storedSrc('s', 4, src('wikipedia', 'https://en.wikipedia.org/wiki/S'))] });
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    expect([plan.refused, plan.standing]).toEqual([[], []]);
    expect(plan.positions.map((p) => [positionText(p.position), p.writer, p.rows.map((r) => r.id), p.sources.map((r) => r.id)])).toEqual([['s, episode 4', 'manual', [1001, 1002], [5001]]]);
    expect(plan.toEmpty).toEqual({ positions: 1, rows: 2, sources: 1 });
    expect(emptyingApplyFlags(plan)).toBe(`--apply --expect-rows 2 --expect-plan ${plan.hash}`);
  });
  it('plans a position the same run deletes from chapter_anchors, typed canon until the apply retypes it', async () => {
    const h = emptyingStore(at('s', 4, [7], { ...manual, written_by: 'wiki' }));
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: new Set(['s#4']), types: canon('s', 4) });
    expect([plan.refused, plan.positions.map((p) => p.writer)]).toEqual([[], ['wiki']]);
  });
  it('refuses a canon position the run does not delete, an untyped one, a watch position, and one with no why or ruling', async () => {
    const h = emptyingStore([...at('s', 4, [7], manual), ...at('s', 5, [8], manual), ...at('s', null, [9], manual, 1.5), ...at('s', 6, [10], manual)]);
    const plan = await emptyPlan(h, [ruled('s', 4), ruled('s', 5), ruled('s', null, 1.5), { ...ruled('s', 6), ruling: ' ' }], { deleting: new Set(['s#9']), types: [...canon('s', 4), ...filler('s', 6)] });
    expect(plan.positions).toEqual([]);
    // in the order of the positions' keys: a watch position's sorts first
    expect(plan.refused).toEqual([
      's, watch position 1.5: a watch position has no episode type and no chapter_anchors position; this path empties an episode',
      's, episode 4: the episode is typed canon and the same apply does not delete its chapter_anchors position; a position is emptied only where its episode is typed filler or the same apply deletes its chapter_anchors position (A1, A6), with a why and a ruling',
      's, episode 5: the episode is untyped and the same apply does not delete its chapter_anchors position; a position is emptied only where its episode is typed filler or the same apply deletes its chapter_anchors position (A1, A6), with a why and a ruling',
      's, episode 6: an emptying carries its why and its ruling (the file and entry that say the position has no chapters)',
    ]);
  });
  it("refuses a derivation writer's rows (P8), and a derivation writer's source under manual rows", async () => {
    for (const w of ['afg', 'afg-continua', 'mu'] as const) {
      const h = emptyingStore(at('s', 4, [7], { written_by: w }));
      const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
      expect(plan.refused).toEqual([`s, episode 4: written by ${w}; a derivation writer's rows (afg, afg-continua, mu) are its source's to re-derive, never emptied by research (P8)`]);
    }
    const h = emptyingStore(at('s', 4, [7], manual), { sources: [storedSrc('s', 4, src('wikipedia', 'https://w', { written_by: 'afg' }))] });
    expect((await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) })).refused).toHaveLength(1);
  });
  it('refuses a position of mixed writers', async () => {
    const h = emptyingStore([...at('s', 4, [7], manual), ...at('s', 4, [8], { ...manual, written_by: 'wiki' }).map((r) => ({ ...r, seq: 2 }))]);
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    expect(plan.refused).toEqual(['s, episode 4: its rows and sources are of 2 writers (manual, wiki); a position is emptied whole only where one writer holds it']);
  });
  it('names an already empty position standing, and a position given twice refused', async () => {
    const h = emptyingStore(at('s', 3, [1], manual));
    const plan = await emptyPlan(h, [ruled('s', 4), ruled('s', 5), ruled('s', 5)], { deleting: none, types: filler('s', 4, 5) });
    expect(plan.standing).toEqual(['s, episode 4: holds no row and no source; nothing to empty', 's, episode 5: holds no row and no source; nothing to empty']);
    expect(plan.refused).toEqual(['s, episode 5: the position is given twice']);
    expect(plan.toEmpty).toEqual({ positions: 0, rows: 0, sources: 0 });
  });
  it('fingerprints the plan: the same in another order; a held row, a held source, an id or the ruling changed, it differs', async () => {
    const rows = [...at('s', 4, [7, 8], manual), ...at('t', 2, [3], manual)];
    const opts = { deleting: none, types: [...filler('s', 4), ...filler('t', 2)] };
    const h = emptyingStore(rows, { sources: [storedSrc('s', 4, src('wikipedia', 'https://w'))] });
    const series = ['s', 't'];
    const stored = { rows: await readStored(h.client, series), readFrom: await readStoredReadFrom(h.client, series) };
    const plan = planEmptyings(stored, [ruled('s', 4), ruled('t', 2)], opts);
    expect(planEmptyings({ rows: [...stored.rows].reverse(), readFrom: stored.readFrom }, [ruled('t', 2), ruled('s', 4)], opts).hash).toBe(plan.hash);
    const moved = [
      planEmptyings({ ...stored, rows: stored.rows.map((r) => (r.chapter === 8 ? { ...r, note: 'a word' } : r)) }, [ruled('s', 4), ruled('t', 2)], opts),
      planEmptyings({ ...stored, rows: stored.rows.map((r) => (r.chapter === 8 ? { ...r, id: 9999 } : r)) }, [ruled('s', 4), ruled('t', 2)], opts),
      planEmptyings({ ...stored, readFrom: stored.readFrom.map((r) => ({ ...r, url: 'https://x' })) }, [ruled('s', 4), ruled('t', 2)], opts),
      planEmptyings(stored, [{ ...ruled('s', 4), ruling: 'another file ▸ entry' }, ruled('t', 2)], opts),
    ];
    for (const m of moved) expect(m.hash).not.toBe(plan.hash);
  });
});

describe('RM99: a position emptied, applied (applyEmptyings)', () => {
  it("the witness: Ouran 26's three manual rows (34, 35, 36, no source) said in a line, emptied in one call, read back empty", async () => {
    const h = emptyingStore([...at(OURAN, 25, [33], manual), ...at(OURAN, 26, [34, 35, 36], manual)]);
    const plan = await emptyPlan(h, [ruled(OURAN, 26)], { deleting: new Set([`${OURAN}#26`]), types: filler(OURAN, 26) });
    expect(plan.positions.map(emptyingLine)).toEqual([`${OURAN}, episode 26: rows #1 34 whole, #2 35 whole, #3 36 whole (written_by manual) -> none · sources 0 -> 0`]);
    const e = empty(h, plan);
    expect(await e.go()).toEqual({ positions: 1, rows: 3, sources: 0 });
    expect(h.calls).toHaveLength(1);
    expect(h.calls[0].positions).toEqual([{ series_id: OURAN, episode: 26, rows: plan.positions[0].rows.map((r) => ({ id: r.id, ...Object.fromEntries(EPISODE_CHAPTER_COLUMNS.filter((c) => !['series_id', 'episode', 'watch_position'].includes(c)).map((c) => [c, r[c]])) })), read_from: [] }]);
    expect(Object.keys(h.calls[0].positions[0].rows[0])).toEqual(['id', 'seq', 'work', 'volume', 'chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'note', 'written_by', 'source_kind', 'certainty', 'verdict', 'story_weight', 'placement']);
    expect(h.store.table().map((r) => [r.episode, r.chapter])).toEqual([[25, 33]]);
    expect(e.runs).toEqual([{ status: 'ok', changed: 3, note: 'emptied' }]);
    const again = await emptyPlan(h, [ruled(OURAN, 26)], { deleting: new Set([`${OURAN}#26`]), types: filler(OURAN, 26) });
    expect([again.positions, again.standing]).toEqual([[], [`${OURAN}, episode 26: holds no row and no source; nothing to empty`]]);
  });
  it('removes the sources with the rows, each sent with its id and every column but the position\'s', async () => {
    const h = emptyingStore(at('s', 4, [7], manual), { sources: [storedSrc('s', 4, src('wikipedia', 'https://w', { chapter: 7 }))] });
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    expect(await empty(h, plan).go()).toEqual({ positions: 1, rows: 1, sources: 1 });
    expect(Object.keys(h.calls[0].positions[0].read_from[0])).toEqual(['id', ...READ_FROM_ENTRY_KEYS]);
    expect([h.store.table(), h.store.sources()]).toEqual([[], []]);
  });
  it('refuses when a stored row differs from the words the plan holds: nothing called, no run opened', async () => {
    const h = emptyingStore(at('s', 4, [7, 8], manual));
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    h.store.table()[1].extent = 'shortened';
    const e = empty(h, plan);
    await expect(e.go()).rejects.toThrow('the stored rows are not what the plan read: refused, nothing written: s, episode 4: the rows read were 1001 #1 7 whole, 1002 #2 8 whole; stored now 1001 #1 7 whole, 1002 #2 8 shortened');
    expect([h.calls.length, e.opened(), h.store.table().length]).toEqual([0, 0, 2]);
    expect(heldFaults(plan, h.store.table(), [])).toHaveLength(1);
  });
  it('refuses a row written or a source changed since the plan, before the call', async () => {
    const h = emptyingStore(at('s', 4, [7], manual), { sources: [storedSrc('s', 4, src('wikipedia', 'https://w'))] });
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    h.store.sources()[0].lineage = 'reworded';
    await expect(empty(h, plan).go()).rejects.toThrow('s, episode 4: the sources read were ids 5001; stored now ids 5001, or their words changed');
    h.store.sources()[0].lineage = null;
    h.store.table().push({ ...at('s', 4, [8], manual)[0], seq: 2, id: 7777 });
    await expect(empty(h, plan).go()).rejects.toThrow('stored now 1001 #1 7 whole, 7777 #2 8 whole');
    expect(h.calls).toEqual([]);
  });
  it('a row changed between the apply\'s read and the call is refused by the function, and the run closed as an error', async () => {
    const h = emptyingStore(at('s', 4, [7], manual), { beforeRpc: (s) => { s.table()[0].note = 'a late word'; } });
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    const e = empty(h, plan);
    await expect(e.go()).rejects.toThrow('empty_episode_chapters: empty_episode_chapters: position 1: a row stored is not the row the caller read (that call wrote nothing)');
    expect(h.store.table()).toHaveLength(1);
    expect(e.runs.map((r) => [r.status, r.changed])).toEqual([['error', 0]]);
  });
  it('refuses without the expects, with a refused position, or with a count or hash not the dry run\'s: no read, no call, no run', async () => {
    const h = emptyingStore([...at('s', 4, [7], manual), ...at('s', 5, [8], manual)]);
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    for (const over of [{ expectRows: undefined as unknown as number }, { expectPlan: undefined as unknown as string }, { expectPlan: 'nothex' }]) {
      await expect(empty(h, plan, over).go()).rejects.toThrow('an emptying is applied only with --expect-rows N and --expect-plan H');
    }
    await expect(empty(h, plan, { expectRows: 2 }).go()).rejects.toThrow('computed 1 rows to remove, the dry run read said 2');
    await expect(empty(h, plan, { expectPlan: 'ffffffffffff' }).go()).rejects.toThrow(`the plan hashes ${plan.hash}, the dry run read said ffffffffffff`);
    const refused = await emptyPlan(h, [ruled('s', 4), ruled('s', 5)], { deleting: none, types: [...filler('s', 4), ...canon('s', 5)] });
    const e = empty(h, refused);
    await expect(e.go()).rejects.toThrow('1 emptyings are refused, nothing written: s, episode 5: the episode is typed canon');
    expect([h.calls.length, e.opened(), h.store.table().length]).toEqual([0, 0, 2]);
  });
  it('writes nothing and opens no run when every position is empty already', async () => {
    const h = emptyingStore([]);
    const e = empty(h, await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) }));
    expect(await e.go()).toEqual({ positions: 0, rows: 0, sources: 0 });
    expect([h.calls.length, e.opened(), e.logs]).toEqual([0, 0, ['[test-empty] nothing to empty: every position asked holds nothing already']]);
  });
  it('refuses an answer otherwise than sent, and a read-back that still holds a row', async () => {
    const plan = async (h: ReturnType<typeof emptyingStore>) => emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    const wrong = emptyingStore(at('s', 4, [7], manual), { answer: (a) => a.map((x) => ({ ...(x as object), deleted: 2 })) });
    await expect(empty(wrong, await plan(wrong)).go()).rejects.toThrow('empty_episode_chapters answered otherwise than sent: s, episode 4: deleted 2 rows and 0 sources; read 1 and 0');
    const short = emptyingStore(at('s', 4, [7], manual), { answer: () => [] });
    await expect(empty(short, await plan(short)).go()).rejects.toThrow('the answer holds 0 positions, 1 were sent');
    const kept = emptyingStore(at('s', 4, [7], manual), { keep: true });
    const e = empty(kept, await plan(kept));
    await expect(e.go()).rejects.toThrow('read back, 1 positions still hold a row or a source: s, episode 4');
    expect(e.runs.map((r) => r.status)).toEqual(['error']);
  });
  it("the emptying's flags: --dry-run, or --apply with both expects; --replace, both or neither refused", () => {
    expect(readEmptyingFlags(['--dry-run'])).toEqual({ mode: 'dry' });
    expect(readEmptyingFlags(['--apply', '--expect-rows', '3', '--expect-plan', 'abcdef012345'])).toEqual({ mode: 'apply', expectRows: 3, expectPlan: 'abcdef012345' });
    for (const argv of [['--apply', '--expect-rows', '3'], ['--apply', '--expect-plan', 'abcdef012345'], ['--dry-run', '--apply'], [], ['--apply', '--expect-rows', '3', '--expect-plan', 'abcdef012345', '--replace']]) {
      expect(readEmptyingFlags(argv)).toHaveProperty('refused');
    }
  });
});

describe('RM99: the migration of empty_episode_chapters (its words; read before it is applied)', () => {
  // the newest definition (20261220200000 since RM78 step 4: story_weight and placement among the columns, each move held
  // word for word to the one before it above)
  const SQL = newestDefinition('empty_episode_chapters').sql.replace(/--.*$/gm, '');
  it("adds one function, with the caller's rights, an empty search path, the service role alone; no table changes", () => {
    expect(SQL.match(/create or replace function/g)).toHaveLength(1);
    expect(SQL).toMatch(/create or replace function public\.empty_episode_chapters\(positions jsonb\)\s+returns jsonb/);
    expect(SQL).not.toMatch(/\b(create|alter|drop) (table|index|policy|view)\b/i);
    expect(SQL).toMatch(/security invoker/);
    expect(SQL).not.toMatch(/security definer/);
    expect(SQL).toMatch(/set search_path = ''/);
    expect(SQL).toMatch(/revoke all on function public\.empty_episode_chapters\(jsonb\) from public, anon, authenticated;/);
    expect([...SQL.matchAll(/grant execute on function public\.empty_episode_chapters\(jsonb\) to ([\w, ]+);/g)].map((m) => m[1])).toEqual(['service_role']);
    // it names neither writer of lists, so the readers of their newest definitions keep reading theirs
    expect(SQL).not.toMatch(/\breplace_episode_chapters\b/);
  });
  it('holds every position to the rows and sources read: locked, by id and every column; P8; one writer; a held row of every column but the position', () => {
    expect(SQL).toMatch(/select c\.id from public\.episode_chapters c where c\.series_id = s and c\.episode = e for update\s+\) x;/);
    expect(SQL).toMatch(/select f\.id from public\.episode_chapters_read_from f where f\.series_id = s and f\.episode = e for update\s+\) x;/);
    expect(SQL).toMatch(/if have <> want then\s+raise exception/);
    expect(SQL).toMatch(/if sources_have <> sources_want then\s+raise exception/);
    expect(SQL).toMatch(/is distinct from \(r\.seq, r\.work, r\.volume, r\.chapter, r\.extent, r\.pages_from, r\.pages_to, r\.reshown, r\.first_episode, r\.note, r\.written_by, r\.source_kind, r\.certainty, r\.verdict, r\.story_weight, r\.placement\)/);
    expect(SQL).toMatch(/is distinct from \(r\.chapter, r\.tells, r\.kind, r\.site, r\.url, r\.archived, r\.read_on, r\.lineage, r\.verdict, r\.written_by\)/);
    expect(SQL).toMatch(/written_by in \('afg', 'afg-continua', 'mu'\)\)\s+or exists/);
    expect(SQL).toMatch(/count\(distinct w\)[\s\S]*\) > 1 then\s+raise exception/);
    const held = quotedIn(SQL.match(/r \?& array\[([^\]]*)\]/)![1]);
    expect(held).toEqual(['id', ...EPISODE_CHAPTER_COLUMNS.filter((c) => !['series_id', 'episode', 'watch_position'].includes(c))]);
    const sources = quotedIn([...SQL.matchAll(/r \?& array\[([^\]]*)\]/g)][1][1]);
    expect(sources).toEqual(['id', ...READ_FROM_ENTRY_KEYS]);
    expect(SQL).toMatch(/jsonb_array_length\(p->'rows'\) = 0 and jsonb_array_length\(p->'read_from'\) = 0 then\s+raise exception/);
    expect(SQL).toMatch(/a position is given twice in one call, refused/);
    expect(SQL).toMatch(/exception when others then[\s\S]*raise exception 'empty_episode_chapters: position % \(% episode %\): %', at, s, e, m/);
  });
});

describe('RM99, fix round 1: the guards the blind read broke', () => {
  it("M1: a position of a derivation writer's sources alone, no rows, is refused by P8", async () => {
    const h = emptyingStore([], { sources: [storedSrc('s', 4, src('anime_filler_guide', 'https://afg', { written_by: 'afg' }))] });
    const plan = await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) });
    expect([plan.positions, plan.refused]).toEqual([[], ["s, episode 4: written by afg; a derivation writer's rows (afg, afg-continua, mu) are its source's to re-derive, never emptied by research (P8)"]]);
  });
  it('M12: an empty why is refused, as an empty ruling is', async () => {
    const h = emptyingStore(at('s', 4, [7], manual));
    const plan = await emptyPlan(h, [{ ...ruled('s', 4), why: ' ' }], { deleting: none, types: filler('s', 4) });
    expect(plan.refused).toEqual(['s, episode 4: an emptying carries its why and its ruling (the file and entry that say the position has no chapters)']);
  });
  it('M2: the why is in the hash', async () => {
    const h = emptyingStore(at('s', 4, [7], manual));
    const opts = { deleting: none, types: filler('s', 4) };
    expect((await emptyPlan(h, [{ ...ruled('s', 4), why: 'other words' }], opts)).hash).not.toBe((await emptyPlan(h, [ruled('s', 4)], opts)).hash);
  });
  it('M3: an answer for another position is refused; the call had committed, so the run counts the rows it removed', async () => {
    const h = emptyingStore(at('s', 4, [7, 8], manual), { answer: (a) => a.map((x) => ({ ...(x as object), episode: 5 })) });
    const e = empty(h, await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) }));
    await expect(e.go()).rejects.toThrow('empty_episode_chapters answered otherwise than sent: answer 1 is not s, episode 4; the call had committed: it removed 2 rows and 0 sources of 1 positions, the rows it was held to; a dry run now says what stands');
    expect(e.runs.map((r) => [r.status, r.changed])).toEqual([['error', 2]]);
  });
  it('M4: a source left at the read-back is refused, the run counting what the call removed', async () => {
    const h = emptyingStore(at('s', 4, [7], manual), { sources: [storedSrc('s', 4, src('wikipedia', 'https://w'))], keepSources: true });
    const e = empty(h, await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) }));
    await expect(e.go()).rejects.toThrow('read back, 1 positions still hold a row or a source: s, episode 4; the call had committed: it removed 1 rows and 1 sources');
    expect([h.store.table().length, h.store.sources().length, e.runs.map((r) => [r.status, r.changed])]).toEqual([0, 1, [['error', 1]]]);
  });
  it('a refused call removed nothing, and says so', async () => {
    const h = emptyingStore(at('s', 4, [7], manual), { beforeRpc: (s) => { s.table()[0].note = 'a late word'; } });
    const e = empty(h, await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) }));
    await expect(e.go()).rejects.toThrow('(that call wrote nothing); the call is one transaction and removed nothing: a dry run now says what stands');
    expect(e.runs.map((r) => [r.status, r.changed])).toEqual([['error', 0]]);
  });
  it("the fake holds a source by every column: a source changed between the apply's read and the call is refused", async () => {
    const h = emptyingStore(at('s', 4, [7], manual), { sources: [storedSrc('s', 4, src('wikipedia', 'https://w'))], beforeRpc: (s) => { s.sources()[0].url = 'https://x'; } });
    await expect(empty(h, await emptyPlan(h, [ruled('s', 4)], { deleting: none, types: filler('s', 4) })).go()).rejects.toThrow('a source stored is not the source the caller read');
  });
  it("fix 4: the function's derivation writers are EPISODE_CHAPTER_DERIVATION_WRITERS, in both of its reads (P2)", () => {
    const sql = readFileSync(resolve(process.cwd(), 'supabase/migrations/20261219200000_empty_episode_chapters.sql'), 'utf8').replace(/--.*$/gm, '');
    const lists = [...sql.matchAll(/written_by in \(([^)]*)\)/g)].map((m) => quotedIn(m[1]).sort());
    expect(lists).toEqual([[...EPISODE_CHAPTER_DERIVATION_WRITERS].sort(), [...EPISODE_CHAPTER_DERIVATION_WRITERS].sort()]);
  });
});

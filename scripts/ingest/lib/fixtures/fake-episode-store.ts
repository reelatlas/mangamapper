// A fake episode_chapters behind the client the position writer uses (lib/episode-chapters-write.ts), and of
// replace_episode_chapters, doing what the migration's function does, the id guard included. Shared by the writer's
// tests and the readings' apply (episode-chapter-readings.test.ts). No clock: ids count up from 1000. RM96: the fake
// also holds episode_chapters_read_from (ids from 5000), takes a list's `read_from` as the replaced function does
// (20261217100300: given, the position's sources replaced whole after its rows, held to `read_from_replaces`, each a
// chapter of the rows and of their writer; not given, the position's stored sources removed, held the same way), and does what replace_episode_chapters_read_from does
// (20261217100200: one position's sources alone, held to `chapter_rows` and `replaces`, refused where the position
// holds no row, where a source is not a chapter of its rows or not of their writer).
import { EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY, type StoredEpisodeChapterRow } from '../episode-chapters';
import type { HeldReadFrom, HeldRow, PositionClient } from '../episode-chapters-write';
type Positioned = { series_id: string; episode: number | null; watch_position: number | null };
const order = (a: Positioned & { seq?: number; id: number }, b: Positioned & { seq?: number; id: number }) =>
  a.series_id.localeCompare(b.series_id) || (a.episode ?? Infinity) - (b.episode ?? Infinity) || (a.watch_position ?? Infinity) - (b.watch_position ?? Infinity) || (a.seq ?? 0) - (b.seq ?? 0) || a.id - b.id;
type Sent = { series_id: string; episode: number | null; watch_position: number | null; replaces: number[]; rows: Record<string, unknown>[]; read_from?: Record<string, unknown>[]; read_from_replaces?: number[] };
type SentAlone = { series: string; episode: number | null; watch_position: number | null; rows: Record<string, unknown>[]; chapter_rows: number[]; replaces: number[] };
const sorted = (xs: readonly number[]) => JSON.stringify([...xs].sort((a, b) => a - b));
/** what both functions refuse in a source beside the rows it stands on, in their words, or null */
const againstRows = (sources: Record<string, unknown>[], rows: readonly HeldRow[], whose: string): string | null => {
  if (sources.some((r) => typeof r.chapter === 'number' && !rows.some((x) => x.chapter === r.chapter))) return `a source's chapter is not a chapter of the ${whose} rows`;
  if (sources.some((r) => rows.some((x) => x.written_by !== r.written_by))) return `a source's writer is not the writer of the ${whose} rows (P8)`;
  return null;
};
const samePosition = (p: Positioned) => (r: Positioned) => r.series_id === p.series_id && r.episode === p.episode && r.watch_position === p.watch_position;

/** a fake episode_chapters behind the client the writer uses: reads paged by range with an exact count, by series or
 * whole; rpc does what the function does: each list's deleted ids must be exactly its `replaces`, else the whole call
 * is refused. `failRpcAt` fails that call; `shortCount` makes the server count more rows than it pages; `answer`
 * rewrites the function's answer; `beforeRpc` and `afterRpc` change the table around each call. RM96: `sources` the
 * stored read-from rows; `afterSourcesRpc` changes them after each call; `answerAlone` rewrites the alone function's
 * answer. RM103: `orders` holds each walk's ORDER BY columns as sent; `noCount` answers with no count; `skew` cuts every
 * page after the first that many rows early, as a server whose order shifted between two pages would (one row read
 * twice, another never, at the right total) */
export function fakeStore(rows: StoredEpisodeChapterRow[] = [], o: {
  failRpcAt?: number; shortCount?: number; answer?: (a: unknown[]) => unknown; beforeRpc?: (t: HeldRow[], next: () => number) => void; afterRpc?: (t: HeldRow[]) => void;
  sources?: Omit<HeldReadFrom, 'id'>[]; afterSourcesRpc?: (s: HeldReadFrom[]) => void; answerAlone?: (a: Record<string, unknown>) => unknown;
  noCount?: boolean; skew?: number;
} = {}) {
  let id = 1000, sid = 5000;
  const next = () => ++id, nextSource = () => ++sid;
  // a stored row holds every column, as the table does: a column a row may leave out (placement, RM78 step 4) is empty
  const leftOut = Object.fromEntries(EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY.map((c) => [c, null]));
  let table: HeldRow[] = rows.map((r) => ({ ...leftOut, ...r, id: next() }));
  let sources: HeldReadFrom[] = (o.sources ?? []).map((r) => ({ ...r, id: nextSource() }));
  const calls: { lists: Sent[] }[] = [];
  const aloneCalls: SentAlone[] = [];
  const reads: (string[] | 'all')[] = [];
  const sourceReads: (string[] | 'all')[] = [];
  const orders: string[][] = [];
  const select = <T extends Positioned & { id: number }>(all: () => T[], log: (string[] | 'all')[]) => (columns: string) => {
    let ids: string[] | null = null;
    const ordered: string[] = [];
    const q = {
      in: (_c: 'series_id', v: string[]) => { ids = v; return q; },
      order: (c: string) => { ordered.push(c); return q; },
      range: (from: number, to: number) => {
        if (from === 0) { log.push(ids ?? 'all'); orders.push(ordered); }
        const got = all().filter((r) => ids === null || ids.includes(r.series_id)).sort(order);
        const cols = columns.split(', ');
        const cut = from > 0 ? (o.skew ?? 0) : 0;
        const page = got.slice(from - cut, to + 1 - cut).map((r) => Object.fromEntries(cols.map((c) => [c, r[c as keyof T]])) as unknown as T);
        return Promise.resolve({ data: page, count: o.noCount ? null : got.length + (o.shortCount ?? 0), error: null });
      },
    };
    return q;
  };
  const source = (p: Positioned, r: Record<string, unknown>): HeldReadFrom => ({ ...(r as object), series_id: p.series_id, episode: p.episode, watch_position: p.watch_position, id: nextSource() }) as HeldReadFrom;
  const client = {
    from: (t: string) => ({ select: t === 'episode_chapters_read_from' ? select(() => sources, sourceReads) : select(() => table, reads) }),
    rpc: (fn: string, args: Record<string, unknown>) => {
      if (fn === 'replace_episode_chapters_read_from') {
        const a = args as unknown as SentAlone;
        aloneCalls.push(a);
        const p = { series_id: a.series, episode: a.episode, watch_position: a.watch_position };
        const refuse = (m: string) => Promise.resolve({ data: null, error: { message: `replace_episode_chapters_read_from (${p.series_id}): ${m}` } });
        const own = table.filter(samePosition(p));
        if (!own.length) return refuse('the position holds no row of episode_chapters');
        if (sorted(own.map((r) => r.id)) !== sorted(a.chapter_rows)) return refuse(`the rows stored were ids ${own.map((r) => r.id)}, the caller planned against ids ${a.chapter_rows}`);
        const bad = againstRows(a.rows, own, "position's");
        if (bad) return refuse(bad);
        const heldIds = sources.filter(samePosition(p)).map((r) => r.id);
        if (sorted(heldIds) !== sorted(a.replaces)) return refuse(`the sources stored were ids ${heldIds}, the caller planned against ids ${a.replaces}`);
        const gone = heldIds.length;
        sources = [...sources.filter((r) => !samePosition(p)(r)), ...a.rows.map((r) => source(p, r))];
        o.afterSourcesRpc?.(sources);
        const answer = { series_id: p.series_id, episode: p.episode, watch_position: p.watch_position, deleted: gone, inserted: a.rows.length };
        return Promise.resolve({ data: o.answerAlone ? o.answerAlone(answer) : answer, error: null });
      }
      const lists = args.lists as Sent[];
      calls.push({ lists });
      o.beforeRpc?.(table, next);
      if (calls.length === o.failRpcAt) return Promise.resolve({ data: null, error: { message: 'list 1 (s episode 1): a check refused a row', details: 'Failing row contains (…)', hint: null, code: '23514' } });
      let after = [...table], afterSources = [...sources];
      const answer: unknown[] = [];
      for (const [n, l] of lists.entries()) {
        const here = samePosition(l);
        const gone = after.filter(here).map((r) => r.id).sort((a, b) => a - b);
        if (JSON.stringify(gone) !== JSON.stringify([...l.replaces].sort((a, b) => a - b))) return Promise.resolve({ data: null, error: { message: `list ${n + 1}: the rows stored were ids ${gone}, the caller planned against ids ${l.replaces}` } });
        after = [...after.filter((r) => !here(r)), ...l.rows.map((r, i) => ({ ...leftOut, ...(r as object), series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, seq: i + 1, id: next() }) as HeldRow)];
        const said: Record<string, unknown> = { series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, deleted: gone.length, inserted: l.rows.length };
        if (l.read_from !== undefined) {
          const bad = againstRows(l.read_from, after.filter(here), "list's");
          if (bad) return Promise.resolve({ data: null, error: { message: `list ${n + 1}: ${bad}` } });
        }
        // the position's stored sources go with the list, given read_from or not, held to read_from_replaces (none: [])
        const heldIds = afterSources.filter(here).map((r) => r.id);
        if (sorted(heldIds) !== sorted(l.read_from_replaces ?? [])) return Promise.resolve({ data: null, error: { message: `list ${n + 1}: the sources stored were ids ${heldIds}, the caller planned against ids ${l.read_from_replaces ?? []}` } });
        afterSources = [...afterSources.filter((r) => !here(r)), ...(l.read_from ?? []).map((r) => source(l, r))];
        if (l.read_from !== undefined || l.read_from_replaces !== undefined) Object.assign(said, { read_from_deleted: heldIds.length, read_from_inserted: (l.read_from ?? []).length });
        answer.push(said);
      }
      table = after;
      sources = afterSources;
      o.afterRpc?.(table);
      o.afterSourcesRpc?.(sources);
      return Promise.resolve({ data: o.answer ? o.answer(answer) : answer, error: null });
    },
  } as unknown as PositionClient;
  return { client, calls, aloneCalls, reads, sourceReads, orders, table: () => table, sources: () => sources };
}

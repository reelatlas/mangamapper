// A fake episode_chapters behind the client the position writer uses (lib/episode-chapters-write.ts), and of
// replace_episode_chapters, doing what the migration's function does, the id guard included. Shared by the writer's
// tests and the readings' apply (episode-chapter-readings.test.ts). No clock: ids count up from 1000. RM96: the fake
// also holds episode_chapters_read_from (ids from 5000), takes a list's `read_from` as the replaced function does
// (20261217100300: given, the position's sources replaced whole after its rows; not given, left), and does what
// replace_episode_chapters_read_from does (20261217100200: one position's sources alone, refused where the position
// holds no row).
import type { StoredEpisodeChapterRow } from '../episode-chapters';
import type { HeldReadFrom, HeldRow, PositionClient } from '../episode-chapters-write';
type Positioned = { series_id: string; episode: number | null; watch_position: number | null };
const order = (a: Positioned & { seq?: number; id: number }, b: Positioned & { seq?: number; id: number }) =>
  a.series_id.localeCompare(b.series_id) || (a.episode ?? Infinity) - (b.episode ?? Infinity) || (a.watch_position ?? Infinity) - (b.watch_position ?? Infinity) || (a.seq ?? 0) - (b.seq ?? 0) || a.id - b.id;
type Sent = { series_id: string; episode: number | null; watch_position: number | null; replaces: number[]; rows: Record<string, unknown>[]; read_from?: Record<string, unknown>[] };
type SentAlone = { series: string; episode: number | null; watch_position: number | null; rows: Record<string, unknown>[] };
const samePosition = (p: Positioned) => (r: Positioned) => r.series_id === p.series_id && r.episode === p.episode && r.watch_position === p.watch_position;

/** a fake episode_chapters behind the client the writer uses: reads paged by range with an exact count, by series or
 * whole; rpc does what the function does: each list's deleted ids must be exactly its `replaces`, else the whole call
 * is refused. `failRpcAt` fails that call; `shortCount` makes the server count more rows than it pages; `answer`
 * rewrites the function's answer; `beforeRpc` and `afterRpc` change the table around each call. RM96: `sources` the
 * stored read-from rows; `afterSourcesRpc` changes them after each call; `answerAlone` rewrites the alone function's
 * answer */
export function fakeStore(rows: StoredEpisodeChapterRow[] = [], o: {
  failRpcAt?: number; shortCount?: number; answer?: (a: unknown[]) => unknown; beforeRpc?: (t: HeldRow[], next: () => number) => void; afterRpc?: (t: HeldRow[]) => void;
  sources?: Omit<HeldReadFrom, 'id'>[]; afterSourcesRpc?: (s: HeldReadFrom[]) => void; answerAlone?: (a: Record<string, unknown>) => unknown;
} = {}) {
  let id = 1000, sid = 5000;
  const next = () => ++id, nextSource = () => ++sid;
  let table: HeldRow[] = rows.map((r) => ({ ...r, id: next() }));
  let sources: HeldReadFrom[] = (o.sources ?? []).map((r) => ({ ...r, id: nextSource() }));
  const calls: { lists: Sent[] }[] = [];
  const aloneCalls: SentAlone[] = [];
  const reads: (string[] | 'all')[] = [];
  const sourceReads: (string[] | 'all')[] = [];
  const select = <T extends Positioned & { id: number }>(all: () => T[], log: (string[] | 'all')[]) => (columns: string) => {
    let ids: string[] | null = null;
    const q = {
      in: (_c: 'series_id', v: string[]) => { ids = v; return q; },
      order: () => q,
      range: (from: number, to: number) => {
        if (from === 0) log.push(ids ?? 'all');
        const got = all().filter((r) => ids === null || ids.includes(r.series_id)).sort(order);
        const cols = columns.split(', ');
        const page = got.slice(from, to + 1).map((r) => Object.fromEntries(cols.map((c) => [c, r[c as keyof T]])) as unknown as T);
        return Promise.resolve({ data: page, count: got.length + (o.shortCount ?? 0), error: null });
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
        if (!table.some(samePosition(p))) return Promise.resolve({ data: null, error: { message: `replace_episode_chapters_read_from (${p.series_id}): the position holds no row of episode_chapters` } });
        const gone = sources.filter(samePosition(p)).length;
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
        after = [...after.filter((r) => !here(r)), ...l.rows.map((r, i) => ({ ...(r as object), series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, seq: i + 1, id: next() }) as HeldRow)];
        const said: Record<string, unknown> = { series_id: l.series_id, episode: l.episode, watch_position: l.watch_position, deleted: gone.length, inserted: l.rows.length };
        if (l.read_from !== undefined) {
          const sourcesGone = afterSources.filter(here).length;
          afterSources = [...afterSources.filter((r) => !here(r)), ...l.read_from.map((r) => source(l, r))];
          Object.assign(said, { read_from_deleted: sourcesGone, read_from_inserted: l.read_from.length });
        }
        answer.push(said);
      }
      table = after;
      sources = afterSources;
      o.afterRpc?.(table);
      o.afterSourcesRpc?.(sources);
      return Promise.resolve({ data: o.answer ? o.answer(answer) : answer, error: null });
    },
  } as unknown as PositionClient;
  return { client, calls, aloneCalls, reads, sourceReads, table: () => table, sources: () => sources };
}

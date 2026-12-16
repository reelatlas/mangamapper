// A fake episode_chapters behind the client the position writer uses (lib/episode-chapters-write.ts), and of
// replace_episode_chapters, doing what the migration's function does, the id guard included. Shared by the writer's
// tests and the readings' apply (episode-chapter-readings.test.ts). No clock: ids count up from 1000.
import type { StoredEpisodeChapterRow } from '../episode-chapters';
import type { HeldRow, PositionClient } from '../episode-chapters-write';
const order = (a: StoredEpisodeChapterRow, b: StoredEpisodeChapterRow) =>
  a.series_id.localeCompare(b.series_id) || (a.episode ?? Infinity) - (b.episode ?? Infinity) || (a.watch_position ?? Infinity) - (b.watch_position ?? Infinity) || a.seq - b.seq;
type Sent = { series_id: string; episode: number | null; watch_position: number | null; replaces: number[]; rows: Record<string, unknown>[] };

/** a fake episode_chapters behind the client the writer uses: reads paged by range with an exact count, by series or
 * whole; rpc does what the function does: each list's deleted ids must be exactly its `replaces`, else the whole call
 * is refused. `failRpcAt` fails that call; `shortCount` makes the server count more rows than it pages; `answer`
 * rewrites the function's answer; `beforeRpc` and `afterRpc` change the table around each call */
export function fakeStore(rows: StoredEpisodeChapterRow[] = [], o: { failRpcAt?: number; shortCount?: number; answer?: (a: unknown[]) => unknown; beforeRpc?: (t: HeldRow[], next: () => number) => void; afterRpc?: (t: HeldRow[]) => void } = {}) {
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

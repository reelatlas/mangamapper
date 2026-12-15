// RM78 step 2: the write of convert-episode-chapters.ts, apart from its database client so it can be tested over a
// fake one (P2). The flags are read here, and the write holds itself to the dry run that was read: exactly the rows it
// counted, into an empty table, under one ingest run. A failed insert takes back the rows it wrote, counts the table
// again, and says what is left before the run is closed; the words are never lost.
import type { EpisodeChapterRow } from './episode-chapters-convert';

type Answer<T> = PromiseLike<{ data?: T | null; count?: number | null; error: { message: string } | null }>;
/** the part of a Supabase client the write uses */
export interface ChapterTable {
  from(table: 'episode_chapters'): {
    select(columns: 'id', options: { count: 'exact'; head: true }): Answer<null>;
    insert(rows: EpisodeChapterRow[]): { select(columns: 'id'): Answer<{ id: number }[]> };
    delete(): { in(column: 'id', ids: number[]): Answer<null> };
  };
}
export type RunLog = {
  start(): Promise<number>;
  finish(id: number, status: 'ok' | 'error', counters: { fetched: number; unchanged: number; changed: number; flagged: number }, note: string): Promise<void>;
};

export type Mode = { mode: 'dry' } | { mode: 'apply'; expectRows: number } | { refused: string };

/** the flags: --dry-run, or --apply --expect-rows N; both, neither, or --apply without a whole N are refused */
export function readFlags(argv: readonly string[]): Mode {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry && apply) return { refused: 'give --dry-run or --apply, never both' };
  if (!dry && !apply) return { refused: 'give --dry-run (writes nothing) or --apply --expect-rows N (writes the rows)' };
  if (dry) return { mode: 'dry' };
  const at = argv.indexOf('--expect-rows');
  const n = at >= 0 && at + 1 < argv.length && /^\d+$/.test(argv[at + 1]) ? Number(argv[at + 1]) : null;
  return n === null ? { refused: '--apply needs --expect-rows N, the row count of the dry run that was read' } : { mode: 'apply', expectRows: n };
}

const CHUNK = 500;

async function countRows(client: ChapterTable): Promise<number> {
  const { count, error } = await client.from('episode_chapters').select('id', { count: 'exact', head: true });
  if (error) throw new Error(`episode_chapters count: ${error.message}`);
  return count ?? 0;
}

/** write the rows, held to the dry run: refused before any write when the rows are not exactly `expectRows` or the
 * table holds a row. `fetched` is the positions read, for the run's counters */
export async function writeRows(o: { client: ChapterTable; rows: EpisodeChapterRow[]; expectRows: number; fetched: number; flagged: number; run: RunLog; log: (s: string) => void; note: string }): Promise<number> {
  const { client, rows } = o;
  if (rows.length !== o.expectRows) throw new Error(`computed ${rows.length} rows, the dry run read said ${o.expectRows}: refused, nothing written (a sentence changed since)`);
  const before = await countRows(client);
  if (before > 0) throw new Error(`episode_chapters already holds ${before} rows: refused (there is no replace; nothing written)`);
  const runId = await o.run.start();
  const written: number[] = [];
  try {
    for (let i = 0; i < rows.length; i += CHUNK) {
      const { data, error } = await client.from('episode_chapters').insert(rows.slice(i, i + CHUNK)).select('id');
      if (error) throw new Error(`insert at row ${i}: ${error.message}`);
      written.push(...(data ?? []).map((r) => r.id));
    }
    const after = await countRows(client);
    if (after !== rows.length) throw new Error(`read back ${after} rows, wrote ${rows.length}`);
  } catch (e) {
    // take back the rows this run wrote, by their ids; read each delete's answer; count the table again; say what is
    // left first, then close the run, then throw the same words
    const failures: string[] = [];
    for (let i = 0; i < written.length; i += CHUNK) {
      const { error } = await client.from('episode_chapters').delete().in('id', written.slice(i, i + CHUNK));
      if (error) failures.push(error.message);
    }
    let left: string;
    try {
      const n = await countRows(client);
      left = n === 0 ? 'the table holds no row again' : `the table still holds ${n} rows: look before any rerun`;
    } catch (err) {
      left = `what is left is unknown (${(err as Error).message}): look before any rerun`;
    }
    const words = `${(e as Error).message}; ${written.length} rows were written; ${failures.length ? `the take-back failed (${failures.join('; ')}); ` : ''}${left}`;
    o.log(`[convert-episode-chapters] ${words}`);
    try {
      await o.run.finish(runId, 'error', { fetched: o.fetched, unchanged: 0, changed: written.length, flagged: 0 }, `convert-episode-chapters: ${words}`);
    } catch (err) {
      o.log(`[convert-episode-chapters] the run row was not closed: ${(err as Error).message}`);
    }
    throw new Error(words, { cause: e });
  }
  await o.run.finish(runId, 'ok', { fetched: o.fetched, unchanged: 0, changed: rows.length, flagged: o.flagged }, o.note);
  return rows.length;
}

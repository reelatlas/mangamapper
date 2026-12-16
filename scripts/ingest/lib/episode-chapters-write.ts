// RM78: the one writer of episode_chapters, apart from its database client so it can be tested over a fake one (P2).
// Two parts:
// - step 2's first fill (writeRows): convert-episode-chapters.ts's --apply into the empty table, held to the dry run's
//   row count under one ingest run. A failed insert takes back the rows it wrote, counts the table again, and says
//   what is left before the run is closed; the words are never lost.
// - step 3's writer of a position's rows (planWrite, applyPlan; RECORD.md of 2026-12-16, decision 3), through which
//   every later write goes: a position's list is written whole or replaced whole by the database function
//   replace_episode_chapters (migration 20261216100000), one transaction a call. A dry run reads the stored rows of
//   the positions and names each list new, the same (skipped, never rewritten) or a replacement; --apply is held to
//   the dry run's counts of lists and rows and its plan's hash, a replacement needs --replace, and P8 is held here: a
//   derivation writer's list never replaces a research writer's rows, and one such list refuses the whole run. Each
//   list carries the ids of the stored rows it was planned against; the function refuses the whole call when the rows
//   it deletes are not exactly those, so a row written since the plan was read can never be replaced unseen (P8 holds
//   through a race). A row is refused before anything is read unless every column holds a value of its own kind and
//   the row meets the table's own checks (tableFaults), so no chunk is refused by the table after earlier chunks.
import { createHash } from 'node:crypto';
import {
  EPISODE_CHAPTER_CERTAINTIES,
  EPISODE_CHAPTER_COLUMNS,
  EPISODE_CHAPTER_COLUMN_KINDS,
  EPISODE_CHAPTER_EXTENTS,
  EPISODE_CHAPTER_SOURCE_KINDS,
  EPISODE_CHAPTER_WRITERS,
  columnFault,
  isDerivationWriter,
  isResearchWriter,
  type StoredEpisodeChapterRow,
} from './episode-chapters';

type Answer<T> = PromiseLike<{ data?: T | null; count?: number | null; error: { message: string } | null }>;
/** the part of a Supabase client the write uses */
export interface ChapterTable {
  from(table: 'episode_chapters'): {
    select(columns: 'id', options: { count: 'exact'; head: true }): Answer<null>;
    insert(rows: StoredEpisodeChapterRow[]): { select(columns: 'id'): Answer<{ id: number }[]> };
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
export async function writeRows(o: { client: ChapterTable; rows: StoredEpisodeChapterRow[]; expectRows: number; fetched: number; flagged: number; run: RunLog; log: (s: string) => void; note: string }): Promise<number> {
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

// ---------------------------------------------------------------------------------------------------------------
// RM78 step 3: the writer of a position's rows

/** the database function that replaces a position's rows whole (migration 20261216100000) */
export const REPLACE_FN = 'replace_episode_chapters';

/** a position: an episode, or a film or an OVA by its watch position (exactly one is set) */
export type Position = { series_id: string; episode: number | null; watch_position: number | null };
/** one position's list: its rows in the list's order, seq 1, 2, 3 ... */
export type PositionList = Position & { rows: StoredEpisodeChapterRow[] };
/** a stored row as read, with its key: a list carries the ids of the rows it replaces */
export type HeldRow = StoredEpisodeChapterRow & { id: number };

export const positionKey = (p: Position): string => `${p.series_id}\t${p.episode ?? ''}\t${p.watch_position ?? ''}`;
export const positionText = (p: Position): string => `${p.series_id}, ${p.episode !== null ? `episode ${p.episode}` : `watch position ${p.watch_position}`}`;
const samePosition = (a: Position, b: Position) => a.series_id === b.series_id && a.episode === b.episode && a.watch_position === b.watch_position;

/** rows grouped into their positions' lists, in the order each position first appears, each list in its rows' order */
export function listsOf(rows: readonly StoredEpisodeChapterRow[]): PositionList[] {
  const at = new Map<string, PositionList>();
  for (const r of rows) {
    const k = positionKey(r);
    const l = at.get(k) ?? { series_id: r.series_id, episode: r.episode, watch_position: r.watch_position, rows: [] };
    l.rows.push(r);
    at.set(k, l);
  }
  return [...at.values()];
}

/** the integer column's bounds: a whole number from -2,147,483,648 up, below 2,147,483,648 */
const INT_MIN = -(2 ** 31), INT_MAX = 2 ** 31;
const WORDS = { written_by: EPISODE_CHAPTER_WRITERS, extent: EPISODE_CHAPTER_EXTENTS, certainty: EPISODE_CHAPTER_CERTAINTIES, source_kind: EPISODE_CHAPTER_SOURCE_KINDS } as const;
/** what a text column cannot hold (the fix round on 98fd501d, decision 8): a NUL character, which Postgres text
 * refuses, or a lone surrogate, which is not well-formed Unicode */
const LONE_SURROGATE = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/;
export function textFault(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  if (v.includes('\u0000')) return 'holds a NUL character';
  if (LONE_SURROGATE.test(v)) return 'is not well-formed Unicode (a lone surrogate)';
  return null;
}

/** what the table itself would refuse in a row whose every column is of its kind (builder Y, decision 14, from the
 * second blind read of the writer): each word column a word of its vocabulary (source_kind may be null), the table's
 * own checks (a chapter or a volume; first_episode only with reshown; pages in order; work not empty), every integer
 * column inside the integer's bounds, note and verdict null or not empty, a series id, an episode of 0 or more, and no
 * text column (series_id, work, note, verdict) holding a NUL or a lone surrogate (textFault). So
 * nothing the function would refuse reaches it after earlier chunks were written */
export function tableFaults(r: Record<string, unknown>): string[] {
  const out: string[] = [];
  for (const [c, words] of Object.entries(WORDS)) {
    const v = r[c];
    if (typeof v === 'string' && !(words as readonly string[]).includes(v)) out.push(`${c}: ${JSON.stringify(v)} is not one of ${words.join(', ')}`);
  }
  for (const [c, k] of Object.entries(EPISODE_CHAPTER_COLUMN_KINDS)) {
    const v = r[c];
    if (k.kind === 'integer' && Number.isInteger(v) && ((v as number) < INT_MIN || (v as number) >= INT_MAX)) out.push(`${c}: ${v} is outside the integer column (below 2,147,483,648 and from -2,147,483,648 up)`);
  }
  if (r.chapter === null && r.volume === null) out.push('a row holds a chapter or a volume (both are empty)');
  if (r.first_episode !== null && r.first_episode !== undefined && r.reshown === false) out.push('first_episode is set on a row that is not reshown');
  if (typeof r.pages_from === 'number' && typeof r.pages_to === 'number' && r.pages_from > r.pages_to) out.push(`pages_from ${r.pages_from} is after pages_to ${r.pages_to}`);
  for (const c of ['work', 'note', 'verdict'] as const) if (typeof r[c] === 'string' && (r[c] as string).trim() === '') out.push(`${c}: empty words (null, or words)`);
  if (typeof r.series_id === 'string' && r.series_id.trim() === '') out.push('series_id: empty');
  for (const c of ['series_id', 'work', 'note', 'verdict'] as const) {
    const f = textFault(r[c]);
    if (f) out.push(`${c}: ${f}`);
  }
  if (typeof r.episode === 'number' && r.episode < 0) out.push(`episode: ${r.episode} is below 0`);
  return out;
}

/** a caller's mistake in the lists, found before anything is read: each is named by its list, its row and its column.
 * Every column of every row must hold a value of its own kind (lib/episode-chapters.ts#columnFault), so a value that
 * differs from the stored one only in how it is written (the string "10.5") never plans as a replacement, and a list
 * the table would refuse is refused before any of the run is written */
export function listFaults(lists: readonly PositionList[]): string[] {
  const faults: string[] = [], seen = new Set<string>();
  for (const l of lists) {
    const here = positionText(l);
    for (const c of ['series_id', 'episode', 'watch_position'] as const) {
      const f = columnFault(l as unknown as Record<string, unknown>, c);
      if (f) faults.push(`${here}: the list's ${c}: ${f}`);
    }
    const key = l as unknown as Record<string, unknown>;
    if (typeof key.series_id === 'string' && key.series_id.trim() === '') faults.push(`${here}: the list's series_id: empty`);
    const idFault = textFault(key.series_id);
    if (idFault) faults.push(`${here}: the list's series_id: ${idFault}`);
    if (typeof key.episode === 'number' && (key.episode < 0 || key.episode >= INT_MAX)) faults.push(`${here}: the list's episode: ${key.episode} is not from 0 up, below 2,147,483,648`);
    if ((l.episode === null) === (l.watch_position === null)) faults.push(`${here}: exactly one of episode and watch_position is set`);
    if (seen.has(positionKey(l))) faults.push(`${here}: the position is given twice`);
    seen.add(positionKey(l));
    if (l.rows.length === 0) faults.push(`${here}: no rows (this writer never empties a position)`);
    l.rows.forEach((r, i) => {
      const kinds = EPISODE_CHAPTER_COLUMNS.map((c) => [c, columnFault(r as unknown as Record<string, unknown>, c)] as const).filter(([, f]) => f);
      for (const [c, f] of kinds) faults.push(`${here}: row ${i + 1}, ${c}: ${f}`);
      // the table's own checks, read once every column is of its kind
      if (!kinds.length) for (const f of tableFaults(r as unknown as Record<string, unknown>)) faults.push(`${here}: row ${i + 1}, ${f}`);
      if (!samePosition(r, l)) faults.push(`${here}: row ${i + 1} is at ${positionText(r)}`);
      if (r.seq !== i + 1) faults.push(`${here}: row ${i + 1} has seq ${r.seq}`);
    });
  }
  return faults;
}

/** two lists of rows equal column for column, in order (the key is not a column of the list) */
export const sameRows = (a: readonly StoredEpisodeChapterRow[], b: readonly StoredEpisodeChapterRow[]): boolean =>
  a.length === b.length && a.every((r, i) => EPISODE_CHAPTER_COLUMNS.every((c) => r[c] === b[i][c]));

export type ListKind = 'new' | 'same' | 'replacement';
/** one list beside what its position holds. `p8`: a replacement P8 refuses (new rows of a derivation writer over a
 * research writer's stored rows) */
export type ListPlan = { list: PositionList; stored: HeldRow[]; kind: ListKind; p8: boolean };
export type WritePlan = {
  lists: ListPlan[];
  counts: { new: number; same: number; replacement: number };
  /** the lists a write sends (new and replacements) and their rows: what --expect-lists and --expect-rows hold */
  toWrite: { lists: number; rows: number; replaced: number };
  refusedByP8: ListPlan[];
  /** what --expect-plan holds: a hash over every list a write sends, every column of its rows, the ids it replaces */
  hash: string;
  /** every stored row that was read, the positions of no list too */
  read: HeldRow[];
};

/** the plan's fingerprint: the lists a write sends in a fixed order (by position), each with every column of every row
 * in its order and the sorted ids of the stored rows it replaces; twelve hex digits of its sha256 */
export function planHash(plans: readonly ListPlan[]): string {
  const sent = plans
    .filter((p) => p.kind !== 'same')
    .map((p) => [positionKey(p.list), p.list.rows.map((r) => EPISODE_CHAPTER_COLUMNS.map((c) => r[c])), p.stored.map((r) => r.id).sort((a, b) => a - b)] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return createHash('sha256').update(JSON.stringify(sent)).digest('hex').slice(0, 12);
}

/** each list beside the stored rows of its position (pure). The stored rows may hold other positions; they are not
 * planned, and heldElsewhere names them */
export function planLists(lists: readonly PositionList[], stored: readonly HeldRow[]): WritePlan {
  const at = new Map<string, HeldRow[]>();
  for (const r of stored) at.set(positionKey(r), [...(at.get(positionKey(r)) ?? []), r]);
  const plans: ListPlan[] = lists.map((list) => {
    const held = [...(at.get(positionKey(list)) ?? [])].sort((a, b) => a.seq - b.seq);
    const kind: ListKind = held.length === 0 ? 'new' : sameRows(held, list.rows) ? 'same' : 'replacement';
    const p8 = kind === 'replacement' && list.rows.some((r) => isDerivationWriter(r.written_by)) && held.some((r) => isResearchWriter(r.written_by));
    return { list, stored: held, kind, p8 };
  });
  const of = (k: ListKind) => plans.filter((p) => p.kind === k);
  const sent = plans.filter((p) => p.kind !== 'same');
  return {
    lists: plans,
    counts: { new: of('new').length, same: of('same').length, replacement: of('replacement').length },
    toWrite: { lists: sent.length, rows: sent.reduce((n, p) => n + p.list.rows.length, 0), replaced: sent.reduce((n, p) => n + p.stored.length, 0) },
    refusedByP8: plans.filter((p) => p.p8),
    hash: planHash(plans),
    read: [...stored],
  };
}

/** the stored positions no list names, each with its rows in order, sorted by position */
export function heldElsewhere(lists: readonly Position[], stored: readonly HeldRow[]): { position: Position; rows: HeldRow[] }[] {
  const named = new Set(lists.map(positionKey));
  const at = new Map<string, HeldRow[]>();
  for (const r of stored) if (!named.has(positionKey(r))) at.set(positionKey(r), [...(at.get(positionKey(r)) ?? []), r]);
  return [...at.values()]
    .map((rows) => ({ position: { series_id: rows[0].series_id, episode: rows[0].episode, watch_position: rows[0].watch_position }, rows: rows.sort((a, b) => a.seq - b.seq) }))
    .sort((a, b) => a.position.series_id.localeCompare(b.position.series_id) || (a.position.episode ?? Infinity) - (b.position.episode ?? Infinity) || (a.position.watch_position ?? Infinity) - (b.position.watch_position ?? Infinity));
}

/** the held positions no list covers, split: those whose every row carries a `verdict` were written from a reading,
 * never by the converter, so the top-up counts them in a line; a position with any row whose verdict is empty is
 * named, as the converter's own rows the converter no longer converts */
export function splitByReading<T extends { rows: readonly StoredEpisodeChapterRow[] }>(held: readonly T[]): { converter: T[]; fromReading: T[] } {
  const fromReading = (h: T) => h.rows.length > 0 && h.rows.every((r) => r.verdict !== null);
  return { converter: held.filter((h) => !fromReading(h)), fromReading: held.filter(fromReading) };
}

/** a Supabase error as PostgREST gives it: the message, and its details, hint and code where it has them */
export type DbError = { message: string; details?: string | null; hint?: string | null; code?: string | null };
export const errorWords = (e: DbError): string =>
  `${e.message}${e.details ? ` (details: ${e.details})` : ''}${e.hint ? ` (hint: ${e.hint})` : ''}${e.code ? ` [${e.code}]` : ''}`;

type Answered<T> = PromiseLike<{ data: T | null; count?: number | null; error: DbError | null }>;
interface StoredQuery {
  in(column: 'series_id', values: string[]): StoredQuery;
  order(column: 'series_id' | 'episode' | 'watch_position' | 'seq'): StoredQuery;
  range(from: number, to: number): Answered<HeldRow[]>;
}
/** the part of a Supabase client the writer of a position's rows uses */
export interface PositionClient {
  from(table: 'episode_chapters'): { select(columns: string, options?: { count: 'exact' }): StoredQuery };
  rpc(fn: typeof REPLACE_FN, args: { lists: unknown }): Answered<unknown>;
}

const SERIES_A_READ = 40, PAGE = 1000;
/** every stored row of these series (or of the whole table), with its id, paged against the server's exact count,
 * refused when it read fewer (P32) */
export async function readStored(client: PositionClient, seriesIds: readonly string[] | 'all'): Promise<HeldRow[]> {
  const ids = seriesIds === 'all' ? [] : [...new Set(seriesIds)].sort();
  const groups: (string[] | null)[] = seriesIds === 'all' ? [null] : [];
  for (let i = 0; i < ids.length; i += SERIES_A_READ) groups.push(ids.slice(i, i + SERIES_A_READ));
  const out: HeldRow[] = [];
  for (const some of groups) {
    const got: HeldRow[] = [];
    let expected: number | null = null;
    for (let from = 0; ; from += PAGE) {
      let q = client.from('episode_chapters').select(`${EPISODE_CHAPTER_COLUMNS.join(', ')}, id`, from === 0 ? { count: 'exact' } : undefined);
      if (some) q = q.in('series_id', some);
      const { data, count, error } = await q.order('series_id').order('episode').order('watch_position').order('seq').range(from, from + PAGE - 1);
      if (error) throw new Error(`episode_chapters read: ${errorWords(error)}`);
      if (from === 0) expected = typeof count === 'number' ? count : null;
      got.push(...(data ?? []));
      if (!data || data.length < PAGE) break;
    }
    if (expected === null || got.length !== expected) throw new Error(`episode_chapters read: ${got.length} rows read, the server counted ${expected ?? 'nothing'} (P32): refused`);
    out.push(...got);
  }
  return out;
}

/** the lists beside what the table holds: refused on a caller's mistake before anything is read. `scope` 'all' reads
 * the whole table (the top-up names the held positions no list covers); else the series of the lists */
export async function planWrite(client: PositionClient, lists: readonly PositionList[], scope: 'series' | 'all' = 'series'): Promise<WritePlan> {
  const faults = listFaults(lists);
  if (faults.length) throw new Error(`the lists are refused, nothing read or written: ${faults.slice(0, 20).join('; ')}${faults.length > 20 ? `; … and ${faults.length - 20} more` : ''}`);
  return planLists(lists, await readStored(client, scope === 'all' ? 'all' : lists.map((l) => l.series_id)));
}

export type ListMode = { mode: 'dry' } | { mode: 'apply'; expectRows: number; expectLists: number; expectPlan: string; replace: boolean } | { refused: string };

const whole = (argv: readonly string[], flag: string): number | null => {
  const at = argv.indexOf(flag);
  return at >= 0 && at + 1 < argv.length && /^\d+$/.test(argv[at + 1]) ? Number(argv[at + 1]) : null;
};
const hashFlag = (argv: readonly string[]): string | null => {
  const at = argv.indexOf('--expect-plan');
  return at >= 0 && at + 1 < argv.length && /^[0-9a-f]{12}$/.test(argv[at + 1]) ? argv[at + 1] : null;
};
/** the writer's flags: --dry-run, or --apply --expect-rows N --expect-lists M --expect-plan H (the dry run's two counts
 * of what it sends and its plan's hash), with --replace where a replacement is meant; both, neither, or --apply
 * without all three are refused, and so is --replace without --apply */
export function readListFlags(argv: readonly string[]): ListMode {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply'), replace = argv.includes('--replace');
  if (dry && apply) return { refused: 'give --dry-run or --apply, never both' };
  if (!dry && !apply) return { refused: 'give --dry-run (writes nothing) or --apply --expect-rows N --expect-lists M --expect-plan H (writes the lists)' };
  if (dry) return replace ? { refused: '--replace goes with --apply, never with --dry-run (a dry run lists every replacement)' } : { mode: 'dry' };
  const expectRows = whole(argv, '--expect-rows'), expectLists = whole(argv, '--expect-lists'), expectPlan = hashFlag(argv);
  if (expectRows === null || expectLists === null || expectPlan === null) return { refused: '--apply needs --expect-rows N, --expect-lists M and --expect-plan H (twelve hex digits), as the dry run that was read printed them' };
  return { mode: 'apply', expectRows, expectLists, expectPlan, replace };
}

/** convert-episode-chapters.ts --top-up's flags: the writer's, without --replace (the top-up never replaces: a stored
 * list that differs from the converter's stops the run) */
export function readTopUpFlags(argv: readonly string[]): ListMode {
  if (argv.includes('--replace')) return { refused: '--top-up never replaces: --replace is refused (a stored list that differs stops the run)' };
  return readListFlags(argv);
}

/** the exact flags that write a plan, as a dry run prints them */
export const applyFlags = (plan: WritePlan): string =>
  `--apply --expect-rows ${plan.toWrite.rows} --expect-lists ${plan.toWrite.lists} --expect-plan ${plan.hash}${plan.counts.replacement ? ' --replace' : ''}`;

const CHUNK_LISTS = 100;
const rowPayload = (r: StoredEpisodeChapterRow) => ({
  work: r.work, volume: r.volume, chapter: r.chapter, extent: r.extent, pages_from: r.pages_from, pages_to: r.pages_to, reshown: r.reshown,
  first_episode: r.first_episode, note: r.note, written_by: r.written_by, source_kind: r.source_kind, certainty: r.certainty, verdict: r.verdict,
});
const named = (ps: readonly ListPlan[]) => `${ps.slice(0, 20).map((p) => positionText(p.list)).join('; ')}${ps.length > 20 ? `; … and ${ps.length - 20} more` : ''}`;

/** the function's answer for one chunk, read list by list: the position, the rows deleted (the stored rows read) and
 * the rows inserted */
function answerFaults(chunk: readonly ListPlan[], data: unknown): string[] {
  if (!Array.isArray(data) || data.length !== chunk.length) return [`the answer holds ${Array.isArray(data) ? data.length : 'no'} lists, ${chunk.length} were sent`];
  return chunk.flatMap((p, i) => {
    const a = data[i] as Partial<Position & { deleted: number; inserted: number }> | null;
    if (!a || a.series_id !== p.list.series_id || (a.episode ?? null) !== p.list.episode || (a.watch_position ?? null) !== p.list.watch_position) return [`answer ${i + 1} is not ${positionText(p.list)}`];
    if (a.deleted !== p.stored.length || a.inserted !== p.list.rows.length) return [`${positionText(p.list)}: deleted ${a.deleted}, inserted ${a.inserted}; read ${p.stored.length}, sent ${p.list.rows.length}`];
    return [];
  });
}

/** write a plan, held to the dry run that was read: refused before any write on a P8 list, a replacement without
 * --replace, counts that are not the dry run's, or a plan whose hash is not. Chunks of lists go through the function,
 * each one transaction holding each list to the ids it was planned against, and each answer is read; the table is
 * read back at the end. One ingest run opened and closed. On a failure the lists of the chunks before it stand whole
 * (the next dry run names them the same), and the words say so */
export async function applyPlan(o: {
  client: PositionClient; plan: WritePlan; expectRows: number; expectLists: number; expectPlan: string; replace: boolean;
  fetched: number; run: RunLog; log: (s: string) => void; note: string; name: string;
}): Promise<{ lists: number; rows: number }> {
  const { client, plan } = o;
  if (plan.refusedByP8.length) throw new Error(`P8: ${plan.refusedByP8.length} lists of a derivation writer (afg, afg-continua, mu) would replace a researched position's rows (manual, wiki): refused, nothing written: ${named(plan.refusedByP8)}`);
  const replacing = plan.lists.filter((p) => p.kind === 'replacement');
  if (replacing.length && !o.replace) throw new Error(`${replacing.length} lists would replace stored rows and --replace was not given: refused, nothing written: ${named(replacing)}`);
  if (plan.toWrite.lists !== o.expectLists || plan.toWrite.rows !== o.expectRows) throw new Error(`computed ${plan.toWrite.lists} lists and ${plan.toWrite.rows} rows to write, the dry run read said ${o.expectLists} and ${o.expectRows}: refused, nothing written (a sentence or a row changed since)`);
  if (plan.hash !== o.expectPlan) throw new Error(`the plan hashes ${plan.hash}, the dry run read said ${o.expectPlan}: refused, nothing written (a sentence or a stored row changed since the dry run)`);
  const sent = plan.lists.filter((p) => p.kind !== 'same');
  if (sent.length === 0) {
    o.log(`[${o.name}] nothing to write: every list is held the same`);
    return { lists: 0, rows: 0 };
  }
  const runId = await o.run.start();
  let lists = 0, rows = 0;
  try {
    for (let i = 0; i < sent.length; i += CHUNK_LISTS) {
      const chunk = sent.slice(i, i + CHUNK_LISTS);
      const payload = chunk.map((p) => ({ series_id: p.list.series_id, episode: p.list.episode, watch_position: p.list.watch_position, replaces: p.stored.map((r) => r.id), rows: p.list.rows.map(rowPayload) }));
      const { data, error } = await client.rpc(REPLACE_FN, { lists: payload });
      if (error) throw new Error(`${REPLACE_FN} at list ${i + 1}: ${errorWords(error)} (that call wrote nothing)`);
      const faults = answerFaults(chunk, data);
      if (faults.length) throw new Error(`${REPLACE_FN} at list ${i + 1} answered otherwise than sent: ${faults.slice(0, 5).join('; ')}`);
      lists += chunk.length;
      rows += chunk.reduce((n, p) => n + p.list.rows.length, 0);
    }
    const back = planLists(sent.map((p) => p.list), await readStored(client, sent.map((p) => p.list.series_id)));
    const off = back.lists.filter((p) => p.kind !== 'same');
    if (off.length) throw new Error(`read back, ${off.length} lists are not the rows written: ${named(off)}`);
  } catch (e) {
    const words = `${(e as Error).message}; ${lists} lists (${rows} rows) were written whole before it, ${sent.length - lists} were not; a dry run now names the written ones the same`;
    o.log(`[${o.name}] ${words}`);
    try {
      await o.run.finish(runId, 'error', { fetched: o.fetched, unchanged: plan.counts.same, changed: rows, flagged: 0 }, `${o.name}: ${words}`);
    } catch (err) {
      o.log(`[${o.name}] the run row was not closed: ${(err as Error).message}`);
    }
    throw new Error(words, { cause: e });
  }
  await o.run.finish(runId, 'ok', { fetched: o.fetched, unchanged: plan.counts.same, changed: rows, flagged: 0 }, o.note);
  return { lists, rows };
}

/** a stored row in words, for a dry run's lists: `#2 160 partially_adapted pp 1-11` */
export function rowWords(r: StoredEpisodeChapterRow): string {
  const unit = [r.work !== null ? `${r.work}:` : null, r.volume !== null ? `vol ${r.volume}` : null, r.chapter !== null ? String(r.chapter) : null].filter(Boolean).join(' ');
  const pages = r.pages_from !== null || r.pages_to !== null ? ` pp ${r.pages_from ?? '?'}-${r.pages_to ?? '?'}` : '';
  const shown = r.reshown ? ` reshown${r.first_episode !== null ? ` (first ep ${r.first_episode})` : ''}` : '';
  return `#${r.seq} ${unit} ${r.extent}${pages}${shown}${r.note !== null ? ` "${r.note}"` : ''}`;
}
/** a list's rows in words, the owner said once where every row has the same: `#1 12 whole · #2 13 whole [afg · derived]` */
export function listWords(rows: readonly StoredEpisodeChapterRow[]): string {
  const owner = (r: StoredEpisodeChapterRow) => `${r.written_by} · ${r.certainty}${r.source_kind !== null ? ` · ${r.source_kind}` : ''}${r.verdict !== null ? ` · ${r.verdict}` : ''}`;
  const one = rows.every((r) => owner(r) === owner(rows[0]));
  return `${rows.map((r) => `${rowWords(r)}${one ? '' : ` [${owner(r)}]`}`).join(' · ')}${one && rows.length ? ` [${owner(rows[0])}]` : ''}`;
}

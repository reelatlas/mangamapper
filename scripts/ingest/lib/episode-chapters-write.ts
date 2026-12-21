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
// - RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): a position's sources, episode_chapters_read_from. A list may
//   carry `read_from`, written in the same call as its rows (replace_episode_chapters, 20261217100300: given, the
//   position's sources are replaced whole; not given, a replaced list's are removed with it); and a position's sources alone, for a
//   back-fill that must not touch its rows (planReadFromWrite, applyReadFromPlan; replace_episode_chapters_read_from,
//   20261217100200). An entry is refused before anything is read unless it names exactly the table's own columns but
//   the position's, each value of its kind and inside its vocabulary, and no source stands twice (readFromFaults).
// - RM99 (my call 97, 2026-12-19): a position emptied, its rows and its sources removed, where the same apply rules it
//   has no chapters (planEmptyings, applyEmptyings; empty_episode_chapters, 20261219200000). A narrow path beside the
//   lists, which still never empty a position: an episode typed filler, or one whose chapter_anchors position the same
//   apply deletes (A1, A6), rows of one research writer only (P8), and the call held to every row and source as read.
import { createHash } from 'node:crypto';
import { PLAN_HASH, readApplyFlags } from './apply-flags';
import { reshownOverAPart, reshownOverAPartKey, reshownOverAPartLine } from './episode-edges';
import { tableKey, walkPages } from './paged-read';
import {
  EPISODE_CHAPTER_CERTAINTIES,
  EPISODE_CHAPTER_COLUMNS,
  EPISODE_CHAPTER_PLACEMENTS,
  EPISODE_CHAPTER_STORY_WEIGHTS,
  EPISODE_CHAPTER_COLUMN_KINDS,
  EPISODE_CHAPTER_EXTENTS,
  EPISODE_CHAPTER_SOURCE_KINDS,
  EPISODE_CHAPTER_WRITERS,
  READ_FROM_COLUMNS,
  READ_FROM_COLUMN_KINDS,
  READ_FROM_ENTRY_KEYS,
  READ_FROM_TELLS,
  cellOf,
  columnFault,
  isDerivationWriter,
  isResearchWriter,
  type ReadFromEntry,
  type StoredEpisodeChapterRow,
  type StoredReadFromRow,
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

/** the flags: --dry-run, or --apply --expect-rows N; both, neither, or --apply without a whole N are refused
 * (lib/apply-flags.ts holds the shared rules) */
export function readFlags(argv: readonly string[]): Mode {
  const f = readApplyFlags(argv, { '--expect-rows': 'count' }, {
    both: 'give --dry-run or --apply, never both',
    neither: 'give --dry-run (writes nothing) or --apply --expect-rows N (writes the rows)',
    missing: '--apply needs --expect-rows N, the row count of the dry run that was read',
  });
  return 'expect' in f ? { mode: 'apply', expectRows: f.expect['--expect-rows'] } : f;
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
/** one position's list: its rows in the list's order, seq 1, 2, 3 ... RM96: `read_from`, where given, the sources it
 * was read from, written with its rows and replacing the position's sources whole; absent, a list sent over stored sources removes them (a list that no longer stands takes its sources with it) */
export type PositionList = Position & { rows: StoredEpisodeChapterRow[]; read_from?: ReadFromEntry[] };
/** a stored row as read, with its key: a list carries the ids of the rows it replaces */
export type HeldRow = StoredEpisodeChapterRow & { id: number };
/** a stored source as read, with its key (RM96) */
export type HeldReadFrom = StoredReadFromRow & { id: number };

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
const WORDS = { written_by: EPISODE_CHAPTER_WRITERS, extent: EPISODE_CHAPTER_EXTENTS, story_weight: EPISODE_CHAPTER_STORY_WEIGHTS, placement: EPISODE_CHAPTER_PLACEMENTS, certainty: EPISODE_CHAPTER_CERTAINTIES, source_kind: EPISODE_CHAPTER_SOURCE_KINDS } as const;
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
 * nothing the function would refuse reaches it after earlier chunks were written. One check is the lib's alone, not the
 * table's (RM78 step 4, my ruling of 2026-12-20, RULES.md line 23): a moved scene is out of order by what it is, so a
 * row with extent moved_scene never says placement in_order (it leaves placement empty or says out_of_order) */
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
  if (r.extent === 'moved_scene' && r.placement === 'in_order') out.push('extent moved_scene with placement in_order contradicts itself: a moved scene is out of order by what it is (leave placement empty, or out_of_order)');
  return out;
}

/** what is wrong with a list's position: each of its three values of its column's kind, a series id, an episode of 0
 * or more below the integer bound, exactly one of episode and watch_position, and not a position given before */
function positionFaults(l: Position, here: string, seen: Set<string>): string[] {
  const faults: string[] = [];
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
  return faults;
}

// ---------------------------------------------------------------------------------------------------------------
// RM96: one source of a position's list, as a list's `read_from` carries it

const READ_FROM_WORDS = { tells: READ_FROM_TELLS, kind: EPISODE_CHAPTER_SOURCE_KINDS, written_by: EPISODE_CHAPTER_WRITERS } as const;
/** a day as Postgres' date reads it unambiguously: `YYYY-MM-DD`, a day of the calendar (2026-02-30 is not) */
export function dayFault(v: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v);
  if (!m) return `${JSON.stringify(v)} is not a day written YYYY-MM-DD`;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const t = new Date(Date.UTC(y, mo - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === d ? null : `${JSON.stringify(v)} is not a day of the calendar`;
}
/** a path inside the repo: relative, `/` between folders, no `..`, no scheme (`https:`, `file:`, a drive `C:`) and no
 * leading `~` (the verdict of a source names its file so; the table's verdict check reads the same) */
export function repoPathFault(v: string): string | null {
  return /^(\/|~|[A-Za-z][A-Za-z0-9+.-]*:)/.test(v) || v.split('/').includes('..') || v.includes('\\') ? `${JSON.stringify(v)} is not a path inside the repo (relative, with / between folders, no .., no scheme, no ~)` : null;
}

/** what the table, or the two functions, would refuse in one source, or what makes it no source (RM96): a value
 * that is not an object; a key outside `keys` (the table's own columns but the position's; a reading's sources leave
 * out `written_by` and `verdict` too, lib/episode-chapter-readings.ts); a key absent; a value not of its column's kind
 * (`chapter` a finite number, `archived` true or false, `read_on` a day `YYYY-MM-DD`, the rest words) or empty in a
 * column that is not null; `tells`, `kind` or `written_by` outside its vocabulary; `site`, `url`, `lineage` or
 * `verdict` empty words (null is the empty value), a NUL or a lone surrogate; a `verdict` that is not a path inside
 * the repo. `site` is not checked against the register of hosts (lib/read-from/). What a source must be beside its
 * list's rows (a chapter of them, their writer) is sourceFaultsAgainstRows */
export function readFromFaults(entry: unknown, keys: readonly string[] = READ_FROM_ENTRY_KEYS): string[] {
  if (typeof entry !== 'object' || entry === null || Array.isArray(entry)) return [`is not an object of ${keys.join(', ')}`];
  const e = entry as Record<string, unknown>;
  const out: string[] = Object.keys(e).filter((k) => !keys.includes(k)).map((k) => `the field ${JSON.stringify(k)} is not a column of a source (${keys.join(', ')})`);
  for (const c of keys as readonly (keyof typeof READ_FROM_COLUMN_KINDS)[]) {
    if (!(c in e) || e[c] === undefined) { out.push(`${c}: absent`); continue; }
    const v = e[c], { kind, nullable } = READ_FROM_COLUMN_KINDS[c];
    if (v === null) { if (!nullable) out.push(`${c}: empty in a column that is not null`); continue; }
    if (kind === 'boolean') { if (typeof v !== 'boolean') out.push(`${c}: ${JSON.stringify(v)} is not true or false`); continue; }
    if (kind === 'numeric') { if (typeof v !== 'number' || !Number.isFinite(v)) out.push(`${c}: ${typeof v === 'number' ? String(v) : JSON.stringify(v)} is not a finite number`); continue; }
    if (typeof v !== 'string') { out.push(`${c}: ${JSON.stringify(v)} is not ${kind === 'date' ? 'a day written YYYY-MM-DD' : 'words'}`); continue; }
    const words = (READ_FROM_WORDS as Record<string, readonly string[]>)[c];
    if (words) { if (!words.includes(v)) out.push(`${c}: ${JSON.stringify(v)} is not one of ${words.join(', ')}`); continue; }
    if (kind === 'date') { const f = dayFault(v); if (f) out.push(`${c}: ${f}`); continue; }
    if (v.trim() === '') { out.push(`${c}: empty words (null, or words)`); continue; }
    const f = textFault(v) ?? (c === 'verdict' ? repoPathFault(v) : null);
    if (f) out.push(`${c}: ${f}`);
  }
  return out;
}

/** one source as the table's unique indexes see it (the blind read's fix 2, 2026-12-17): a source is one PAGE. With a
 * `url`: its chapter, what it tells, its kind, its site, the page and whether the copy was an archive's. With none
 * (stills, a track, a viewing): its chapter, what it tells, its kind, its site, whether archived, and its words
 * (`lineage`). An empty chapter, site or lineage is one value, and so is a `tells` not said (null, 20261217100400). Both modes and the reading's check read this one rule */
export const readFromIdentity = (e: Pick<ReadFromEntry, 'chapter' | 'tells' | 'kind' | 'site' | 'url' | 'archived' | 'lineage'>): string =>
  e.url !== null
    ? JSON.stringify(['page', e.chapter ?? null, e.tells ?? '', e.kind, e.site ?? '', e.url, e.archived])
    : JSON.stringify(['words', e.chapter ?? null, e.tells ?? '', e.kind, e.site ?? '', e.archived, e.lineage ?? '']);
const sourceWords = (e: ReadFromEntry) => `${e.kind}${e.url !== null ? ` ${e.url}` : e.site !== null ? ` ${e.site}` : ''}${e.archived ? ' (archived)' : ''}, tells ${e.tells ?? 'nothing said'}${e.chapter !== null ? `, chapter ${e.chapter}` : ''}${e.url === null && e.lineage !== null ? `, "${e.lineage}"` : ''}`;

/** a list's sources (RM96): an array of at least one source (this writer never empties a position's sources), each
 * with no fault of readFromFaults, and no source twice (readFromIdentity); each fault named `source N`. `name` is the
 * field's name where it is said: `read_from` for the writer's lists, `sources` in a reading */
export function readFromListFaults(entries: unknown, keys: readonly string[] = READ_FROM_ENTRY_KEYS, name = 'read_from'): string[] {
  if (!Array.isArray(entries) || entries.length === 0) return [`${name}, where given, is a list of at least one source (this writer never empties a position's sources)`];
  const out: string[] = [], seen = new Map<string, number>();
  entries.forEach((e, i) => {
    const faults = readFromFaults(e, keys);
    for (const f of faults) out.push(`source ${i + 1}: ${f}`);
    if (faults.length) return;
    const id = readFromIdentity(e as ReadFromEntry), first = seen.get(id);
    if (first !== undefined) out.push(`sources ${first} and ${i + 1} are the same source (${sourceWords(e as ReadFromEntry)}): one row a source`);
    else seen.set(id, i + 1);
  });
  return out;
}

/** what a source must be beside the rows of its list (the blind read's fixes 4 and 5): its `chapter`, where set, a
 * chapter of the rows, as the rows hold it (a number: 10.5 is 10.5); its writer the rows' writer (P8), and the rows of
 * one writer. `rows` are the list's own in the writer with a list, the stored rows in the alone mode; `withWriter`
 * false where the sources carry none yet (a reading's) */
export function sourceFaultsAgainstRows(sources: readonly Pick<ReadFromEntry, 'chapter' | 'written_by'>[], rows: readonly Pick<StoredEpisodeChapterRow, 'chapter' | 'written_by'>[], withWriter = true): string[] {
  const out: string[] = [];
  const chapters = new Set(rows.map((r) => r.chapter).filter((c): c is number => c !== null));
  const writers = [...new Set(rows.map((r) => r.written_by))];
  sources.forEach((e, i) => {
    if (e.chapter !== null && !chapters.has(e.chapter)) out.push(`source ${i + 1}: chapter ${e.chapter} is not a chapter of the list's rows (${[...chapters].join(', ') || 'none'})`);
  });
  if (!withWriter) return out;
  if (writers.length > 1) return [...out, `the list's rows have ${writers.length} writers (${writers.join(', ')}); a list with sources has one, and its sources are written by it (P8)`];
  sources.forEach((e, i) => {
    if (writers.length && e.written_by !== writers[0]) out.push(`source ${i + 1}: written by ${e.written_by}, the list's rows by ${writers[0]}; a source's writer is its rows' writer (P8)`);
  });
  return out;
}

/** a caller's mistake in the lists, found before anything is read: each is named by its list, its row and its column.
 * Every column of every row must hold a value of its own kind (lib/episode-chapters.ts#columnFault), so a value that
 * differs from the stored one only in how it is written (the string "10.5") never plans as a replacement, and a list
 * the table would refuse is refused before any of the run is written. RM96: a list's `read_from`, where given, is held
 * by readFromListFaults */
export function listFaults(lists: readonly PositionList[]): string[] {
  const faults: string[] = [], seen = new Set<string>();
  for (const l of lists) {
    const here = positionText(l);
    faults.push(...positionFaults(l, here, seen));
    if (l.read_from !== undefined) {
      const own = readFromListFaults(l.read_from);
      for (const f of own.length ? own : sourceFaultsAgainstRows(l.read_from, l.rows)) faults.push(`${here}: ${f}`);
    }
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

/** two lists of rows equal column for column, in order (the key is not a column of the list); a column a row may leave
 * out is read as written, null where it is left out (cellOf) */
export const sameRows = (a: readonly StoredEpisodeChapterRow[], b: readonly StoredEpisodeChapterRow[]): boolean =>
  a.length === b.length && a.every((r, i) => EPISODE_CHAPTER_COLUMNS.every((c) => cellOf(r, c) === cellOf(b[i], c)));

/** a source in a fixed form, every column of an entry in READ_FROM_ENTRY_KEYS' order (a stored row's position and key
 * left out) */
const sourceValues = (e: ReadFromEntry): unknown[] => READ_FROM_ENTRY_KEYS.map((k) => e[k] ?? null);
/** a set of sources in a fixed order: a position's sources have no order of their own (no seq), so two lists of the same
 * sources in another order are the same */
const sourcesInOrder = (es: readonly ReadFromEntry[]): unknown[][] => es.map(sourceValues).sort((a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); return x < y ? -1 : x > y ? 1 : 0; });
/** two sets of sources equal column for column, in any order */
export const sameSources = (a: readonly ReadFromEntry[], b: readonly ReadFromEntry[]): boolean =>
  a.length === b.length && JSON.stringify(sourcesInOrder(a)) === JSON.stringify(sourcesInOrder(b));
/** rows grouped by their position (positionKey), each group in the order given */
export const byPosition = <T extends Position>(xs: readonly T[]): Map<string, T[]> => {
  const at = new Map<string, T[]>();
  for (const x of xs) at.set(positionKey(x), [...(at.get(positionKey(x)) ?? []), x]);
  return at;
};

export type ListKind = 'new' | 'same' | 'replacement';
/** one list beside what its position holds. `p8`: a replacement P8 refuses (new rows of a derivation writer over a
 * research writer's stored rows). `storedReadFrom` (RM96): the position's stored sources; a list whose rows are the
 * same and whose sources are not is a replacement, and a list sent without `read_from` removes them (the sources of a
 * list that no longer stands do not survive it: the second blind read, 2026-12-17) */
export type ListPlan = { list: PositionList; stored: HeldRow[]; kind: ListKind; p8: boolean; storedReadFrom: HeldReadFrom[] };
export type WritePlan = {
  lists: ListPlan[];
  counts: { new: number; same: number; replacement: number };
  /** the lists a write sends (new and replacements) and their rows: what --expect-lists and --expect-rows hold */
  toWrite: { lists: number; rows: number; replaced: number };
  /** RM96: of the lists a write sends, those that carry `read_from`, their sources and the stored sources they replace;
   * `removed`, the stored sources the lists sent without `read_from` take away (the plan's hash holds them all) */
  readFrom: { lists: number; rows: number; replaced: number; removed: number };
  refusedByP8: ListPlan[];
  /** RM101: a whole row stored re-shown whose every earlier showing is a part, on a position the lists write or beside
   * one (lib/episode-edges.ts#reshownOverAPart, read on the series' rows as the plan leaves them); --apply refuses the run */
  reshownOverAPart: string[];
  /** what --expect-plan holds: a hash over every list a write sends, every column of its rows, the ids it replaces, and
   * where it carries `read_from` its sources and the ids of the stored sources they replace */
  hash: string;
  /** every stored row that was read, the positions of no list too */
  read: HeldRow[];
};

/** the plan's fingerprint: the lists a write sends in a fixed order (by position), each with every column of every row
 * in its order and the sorted ids of the stored rows it replaces; twelve hex digits of its sha256. RM96: a list that
 * carries `read_from` adds its sources (every column, in a fixed order) and the sorted ids of the position's stored
 * sources; a list without it over stored sources adds the ids of those it removes; a list without it over none hashes
 * exactly as before */
export function planHash(plans: readonly ListPlan[]): string {
  const sent = plans
    .filter((p) => p.kind !== 'same')
    .map((p) => {
      const base = [positionKey(p.list), p.list.rows.map((r) => EPISODE_CHAPTER_COLUMNS.map((c) => cellOf(r, c))), p.stored.map((r) => r.id).sort((a, b) => a - b)] as unknown[];
      const held = p.storedReadFrom.map((r) => r.id).sort((a, b) => a - b);
      if (p.list.read_from !== undefined) return [...base, sourcesInOrder(p.list.read_from), held];
      return held.length ? [...base, 'removes', held] : base;
    })
    .sort((a, b) => ((a[0] as string) < (b[0] as string) ? -1 : (a[0] as string) > (b[0] as string) ? 1 : 0));
  return createHash('sha256').update(JSON.stringify(sent)).digest('hex').slice(0, 12);
}

/** RM101: the re-shown faults a write is answerable for (lib/episode-edges.ts#reshownOverAPart), read on the series'
 * rows as the plan leaves them (the stored rows of the positions no list names, and the lists' own). Two kinds are
 * refused: a fault that did not stand before the write (the write made it: by writing the row, by making an earlier
 * whole showing a part, or by taking the only whole showing away), and a fault on a row a list writes anew or
 * replaces. A fault that stood before, on a row this write does not change, is the census's to list
 * (reshown_over_a_part), never a refusal of an unrelated write; a list that restates its position as stored writes
 * nothing and answers for nothing. An emptying (applyEmptyings) passes no such gate: the census is its outcome check */
export function reshownFaults(lists: readonly PositionList[], stored: readonly HeldRow[]): string[] {
  const at = byPosition(stored);
  const written = lists.filter((l) => !sameRows([...(at.get(positionKey(l)) ?? [])].sort((a, b) => a.seq - b.seq), l.rows));
  if (!written.length) return [];
  const named = new Set(lists.map(positionKey));
  const left = [...stored.filter((r) => !named.has(positionKey(r))), ...lists.flatMap((l) => l.rows)];
  const before = new Set(reshownOverAPart(stored).map(reshownOverAPartKey));
  const writes = new Set(written.filter((l) => l.episode != null).map((l) => `${l.series_id}#${l.episode}`));
  return reshownOverAPart(left)
    .filter((f) => !before.has(reshownOverAPartKey(f)) || writes.has(`${f.series_id}#${f.episode}`))
    .map(reshownOverAPartLine);
}

/** each list beside the stored rows of its position (pure). The stored rows may hold other positions; they are not
 * planned, and heldElsewhere names them. `storedReadFrom` (RM96): the stored sources of the lists' series */
export function planLists(lists: readonly PositionList[], stored: readonly HeldRow[], storedReadFrom: readonly HeldReadFrom[] = []): WritePlan {
  const at = byPosition(stored), sourcesAt = byPosition(storedReadFrom);
  const plans: ListPlan[] = lists.map((list) => {
    const held = [...(at.get(positionKey(list)) ?? [])].sort((a, b) => a.seq - b.seq);
    const heldSources = [...(sourcesAt.get(positionKey(list)) ?? [])].sort((a, b) => a.id - b.id);
    const sourcesSame = list.read_from === undefined || sameSources(heldSources, list.read_from);
    const kind: ListKind = held.length === 0 ? 'new' : sameRows(held, list.rows) && sourcesSame ? 'same' : 'replacement';
    // P8 holds for sources as for rows: a derivation writer's never replace a research writer's (the blind read's fix 5)
    const p8 = kind === 'replacement' && (
      (list.rows.some((r) => isDerivationWriter(r.written_by)) && held.some((r) => isResearchWriter(r.written_by)))
      || ((list.read_from ?? []).some((r) => isDerivationWriter(r.written_by)) && heldSources.some((r) => isResearchWriter(r.written_by))));
    return { list, stored: held, kind, p8, storedReadFrom: heldSources };
  });
  const of = (k: ListKind) => plans.filter((p) => p.kind === k);
  const sent = plans.filter((p) => p.kind !== 'same');
  const sentSources = sent.filter((p) => p.list.read_from !== undefined);
  return {
    lists: plans,
    counts: { new: of('new').length, same: of('same').length, replacement: of('replacement').length },
    toWrite: { lists: sent.length, rows: sent.reduce((n, p) => n + p.list.rows.length, 0), replaced: sent.reduce((n, p) => n + p.stored.length, 0) },
    readFrom: {
      lists: sentSources.length, rows: sentSources.reduce((n, p) => n + p.list.read_from!.length, 0), replaced: sentSources.reduce((n, p) => n + p.storedReadFrom.length, 0),
      removed: sent.filter((p) => p.list.read_from === undefined).reduce((n, p) => n + p.storedReadFrom.length, 0),
    },
    refusedByP8: plans.filter((p) => p.p8),
    reshownOverAPart: reshownFaults(lists, stored),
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
interface StoredQuery<T> {
  in(column: 'series_id', values: string[]): StoredQuery<T>;
  order(column: 'series_id' | 'episode' | 'watch_position' | 'seq' | 'id'): StoredQuery<T>;
  range(from: number, to: number): Answered<T[]>;
}
/** the database function that replaces a position's sources whole, alone (RM96, migration 20261217100200) */
export const REPLACE_READ_FROM_FN = 'replace_episode_chapters_read_from';
/** the table of a position's sources (RM96, migration 20261217100100) */
export const READ_FROM_TABLE = 'episode_chapters_read_from';
/** the part of a Supabase client the writer of a position's rows uses: the two tables it reads, the two functions it
 * calls (RM96: the sources' table and their own function) */
export interface PositionClient {
  from(table: 'episode_chapters'): { select(columns: string, options?: { count: 'exact' }): StoredQuery<HeldRow> };
  from(table: typeof READ_FROM_TABLE): { select(columns: string, options?: { count: 'exact' }): StoredQuery<HeldReadFrom> };
  rpc(fn: typeof REPLACE_FN, args: { lists: unknown }): Answered<unknown>;
  rpc(fn: typeof REPLACE_READ_FROM_FN, args: { series: string; episode: number | null; watch_position: number | null; rows: unknown; chapter_rows: number[]; replaces: number[] }): Answered<unknown>;
}

/** the reads alone: what readStored and readStoredReadFrom use of a client (the emptying's client has them too) */
export type RowsTableClient = Pick<PositionClient, 'from'>;

const SERIES_A_READ = 40, PAGE = 1000;
/** every stored row of a table for these series (or the whole table), with its id, forty series a walk: each walk is
 * lib/paged-read.ts#walkPages (RM103: one walk), its order closed by the table's key from TABLE_KEYS after the
 * caller's own (RM102), against the server's exact count, refused when it read another number or got no count (P32),
 * and refused on a key read twice. A server error keeps its details, hint and code. */
async function readPaged<T>(table: 'episode_chapters' | typeof READ_FROM_TABLE, query: (some: string[] | null, first: boolean) => StoredQuery<T>, seriesIds: readonly string[] | 'all'): Promise<T[]> {
  const key = tableKey(table);
  const ids = seriesIds === 'all' ? [] : [...new Set(seriesIds)].sort();
  const groups: (string[] | null)[] = seriesIds === 'all' ? [null] : [];
  for (let i = 0; i < ids.length; i += SERIES_A_READ) groups.push(ids.slice(i, i + SERIES_A_READ));
  const out: T[] = [];
  for (const some of groups) {
    out.push(...await walkPages<T>(table, key, (from, to, first) => {
      let q = query(some, first);
      for (const c of key) q = q.order(c as 'id'); // both tables' key is ['id'] (TABLE_KEYS)
      return q.range(from, to).then(({ data, count, error }) => ({ data, count, error: error ? { message: errorWords(error) } : null }));
    }, PAGE, { countRequired: true }));
  }
  return out;
}
/** every stored row of these series (or of the whole table), with its id, in their order and then the key's (RM103),
 * paged against the server's exact count, refused when it read another number (P32) */
export async function readStored(client: RowsTableClient, seriesIds: readonly string[] | 'all'): Promise<HeldRow[]> {
  return readPaged('episode_chapters', (some, first) => {
    let q = client.from('episode_chapters').select(`${EPISODE_CHAPTER_COLUMNS.join(', ')}, id`, first ? { count: 'exact' } : undefined);
    if (some) q = q.in('series_id', some);
    return q.order('series_id').order('episode').order('watch_position').order('seq');
  }, seriesIds);
}
/** every stored source of these series (RM96), with its id, read as readStored reads the rows */
export async function readStoredReadFrom(client: RowsTableClient, seriesIds: readonly string[]): Promise<HeldReadFrom[]> {
  return readPaged(READ_FROM_TABLE, (some, first) => {
    let q = client.from(READ_FROM_TABLE).select(`${READ_FROM_COLUMNS.join(', ')}, id`, first ? { count: 'exact' } : undefined);
    if (some) q = q.in('series_id', some);
    return q.order('series_id').order('episode').order('watch_position');
  }, seriesIds);
}

const refusedWords = (faults: readonly string[]) => `${faults.slice(0, 20).join('; ')}${faults.length > 20 ? `; … and ${faults.length - 20} more` : ''}`;

/** the lists beside what the table holds: refused on a caller's mistake before anything is read. `scope` 'all' reads
 * the whole table (the top-up names the held positions no list covers); else the series of the lists. RM96: the
 * stored sources of the lists' series are read too, since a list sent without `read_from` removes its position's */
export async function planWrite(client: PositionClient, lists: readonly PositionList[], scope: 'series' | 'all' = 'series'): Promise<WritePlan> {
  const faults = listFaults(lists);
  if (faults.length) throw new Error(`the lists are refused, nothing read or written: ${refusedWords(faults)}`);
  const stored = await readStored(client, scope === 'all' ? 'all' : lists.map((l) => l.series_id));
  return planLists(lists, stored, lists.length ? await readStoredReadFrom(client, lists.map((l) => l.series_id)) : []);
}

export type ListMode = { mode: 'dry' } | { mode: 'apply'; expectRows: number; expectLists: number; expectPlan: string; replace: boolean } | { refused: string };

/** the writer's flags: --dry-run, or --apply --expect-rows N --expect-lists M --expect-plan H (the dry run's two counts
 * of what it sends and its plan's hash), with --replace where a replacement is meant; both, neither, or --apply
 * without all three are refused, and so is --replace without --apply (lib/apply-flags.ts holds the shared rules) */
export function readListFlags(argv: readonly string[]): ListMode {
  const replace = argv.includes('--replace');
  const f = readApplyFlags(argv, { '--expect-rows': 'count', '--expect-lists': 'count', '--expect-plan': 'hash' }, {
    both: 'give --dry-run or --apply, never both',
    neither: 'give --dry-run (writes nothing) or --apply --expect-rows N --expect-lists M --expect-plan H (writes the lists)',
    missing: '--apply needs --expect-rows N, --expect-lists M and --expect-plan H (twelve hex digits), as the dry run that was read printed them',
  });
  if ('refused' in f) return f;
  if (f.mode === 'dry') return replace ? { refused: '--replace goes with --apply, never with --dry-run (a dry run lists every replacement)' } : f;
  return { mode: 'apply', expectRows: f.expect['--expect-rows'], expectLists: f.expect['--expect-lists'], expectPlan: f.expect['--expect-plan'], replace };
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
  first_episode: r.first_episode, note: r.note, written_by: r.written_by, source_kind: r.source_kind, certainty: r.certainty, verdict: r.verdict, story_weight: r.story_weight,
  placement: cellOf(r, 'placement'),
});
/** a source as the functions take it: every column but the position's, in READ_FROM_ENTRY_KEYS' order (RM96) */
const sourcePayload = (e: ReadFromEntry) => Object.fromEntries(READ_FROM_ENTRY_KEYS.map((k) => [k, e[k]]));
const named = (ps: readonly { list: Position }[]) => `${ps.slice(0, 20).map((p) => positionText(p.list)).join('; ')}${ps.length > 20 ? `; … and ${ps.length - 20} more` : ''}`;

/** the function's answer for one chunk, read list by list: the position, the rows deleted (the stored rows read) and
 * the rows inserted; RM96: where the list carried `read_from`, the sources deleted (the stored sources read) and
 * inserted, and where it did not, no word of sources */
function answerFaults(chunk: readonly ListPlan[], data: unknown): string[] {
  if (!Array.isArray(data) || data.length !== chunk.length) return [`the answer holds ${Array.isArray(data) ? data.length : 'no'} lists, ${chunk.length} were sent`];
  return chunk.flatMap((p, i) => {
    const a = data[i] as Partial<Position & { deleted: number; inserted: number; read_from_deleted: number; read_from_inserted: number }> | null;
    if (!a || a.series_id !== p.list.series_id || (a.episode ?? null) !== p.list.episode || (a.watch_position ?? null) !== p.list.watch_position) return [`answer ${i + 1} is not ${positionText(p.list)}`];
    if (a.deleted !== p.stored.length || a.inserted !== p.list.rows.length) return [`${positionText(p.list)}: deleted ${a.deleted}, inserted ${a.inserted}; read ${p.stored.length}, sent ${p.list.rows.length}`];
    if (p.list.read_from === undefined && p.storedReadFrom.length === 0) return 'read_from_inserted' in a || 'read_from_deleted' in a ? [`${positionText(p.list)}: the answer counts sources, none were sent or stored`] : [];
    if (p.list.read_from === undefined) return a.read_from_deleted !== p.storedReadFrom.length || a.read_from_inserted !== 0 ? [`${positionText(p.list)}: sources deleted ${a.read_from_deleted}, inserted ${a.read_from_inserted}; read ${p.storedReadFrom.length} to remove, sent none`] : [];
    if (a.read_from_deleted !== p.storedReadFrom.length || a.read_from_inserted !== p.list.read_from.length) return [`${positionText(p.list)}: sources deleted ${a.read_from_deleted}, inserted ${a.read_from_inserted}; read ${p.storedReadFrom.length}, sent ${p.list.read_from.length}`];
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
  if (plan.reshownOverAPart.length) throw new Error(`${plan.reshownOverAPart.length} rows would stand re-shown over an earlier part: refused, nothing written: ${plan.reshownOverAPart.join('; ')}`);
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
      const payload = chunk.map((p) => ({
        series_id: p.list.series_id, episode: p.list.episode, watch_position: p.list.watch_position, replaces: p.stored.map((r) => r.id), rows: p.list.rows.map(rowPayload),
        ...(p.list.read_from !== undefined ? { read_from: p.list.read_from.map(sourcePayload), read_from_replaces: p.storedReadFrom.map((r) => r.id) } : {}),
        // a list without read_from over stored sources removes them, held to their ids; over none it sends as before
        ...(p.list.read_from === undefined && p.storedReadFrom.length ? { read_from_replaces: p.storedReadFrom.map((r) => r.id) } : {}),
      }));
      const { data, error } = await client.rpc(REPLACE_FN, { lists: payload });
      if (error) throw new Error(`${REPLACE_FN} at list ${i + 1}: ${errorWords(error)} (that call wrote nothing)`);
      const faults = answerFaults(chunk, data);
      if (faults.length) throw new Error(`${REPLACE_FN} at list ${i + 1} answered otherwise than sent: ${faults.slice(0, 5).join('; ')}`);
      lists += chunk.length;
      rows += chunk.reduce((n, p) => n + p.list.rows.length, 0);
    }
    const back = planLists(sent.map((p) => p.list), await readStored(client, sent.map((p) => p.list.series_id)), await readStoredReadFrom(client, sent.map((p) => p.list.series_id)));
    // a list sent without read_from leaves its position no source
    const off = back.lists.filter((p) => p.kind !== 'same' || (p.list.read_from === undefined && p.storedReadFrom.length > 0));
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

// ---------------------------------------------------------------------------------------------------------------
// RM96: a position's sources alone, for a back-fill that must not touch its rows (replace_episode_chapters_read_from,
// 20261217100200). The same shape as planWrite and applyPlan: a pure plan beside what is stored, a hash, the dry run's
// counts held, --replace for a position whose sources change, a read-back

/** one position's sources, alone: its position and the sources it was read from */
export type ReadFromList = Position & { read_from: ReadFromEntry[] };
/** one position's sources beside what it holds: its stored sources, the rows of episode_chapters that stand there (in
 * order: the list the sources are of, held by their ids in the hash and in the call, the blind read's fix 1), and why
 * the position is refused, where it is: no rows (a source is a source of a list), a source not of the rows (its chapter
 * or its writer, P8), or a derivation writer's sources over a research writer's (P8) */
export type ReadFromListPlan = { list: ReadFromList; stored: HeldReadFrom[]; rows: HeldRow[]; kind: ListKind; refused: string[] };
export type ReadFromPlan = {
  lists: ReadFromListPlan[];
  counts: { new: number; same: number; replacement: number };
  /** the positions a write sends (new and replacements), their sources and the stored sources they replace: what
   * --expect-lists and --expect-rows hold */
  toWrite: { lists: number; rows: number; replaced: number };
  /** positions refused (ReadFromListPlan.refused): one refuses the run, with or without --replace */
  refused: ReadFromListPlan[];
  /** what --expect-plan holds: every position a write sends, its sources (every column, in a fixed order), the ids of
   * the stored sources they replace and the ids of the position's rows they are of */
  hash: string;
};

/** a caller's mistake in the lists of sources, found before anything is read: each position's own faults (as a list of
 * rows has them) and each source's (readFromListFaults), named by its position */
export function readFromListsFaults(lists: readonly ReadFromList[]): string[] {
  const faults: string[] = [], seen = new Set<string>();
  for (const l of lists) {
    const here = positionText(l);
    faults.push(...positionFaults(l, here, seen));
    for (const f of readFromListFaults(l.read_from)) faults.push(`${here}: ${f}`);
  }
  return faults;
}

/** the sources' plan fingerprint: the positions a write sends, by position, each with its sources in a fixed order,
 * the sorted ids of the stored sources it replaces and the sorted ids of the position's rows (a list rewritten since
 * the dry run moves it); twelve hex digits of its sha256, apart from planHash's by its first word */
export function readFromPlanHash(plans: readonly ReadFromListPlan[]): string {
  const ids = (xs: readonly { id: number }[]) => xs.map((r) => r.id).sort((a, b) => a - b);
  const sent = plans
    .filter((p) => p.kind !== 'same')
    .map((p) => [positionKey(p.list), sourcesInOrder(p.list.read_from), ids(p.stored), ids(p.rows)] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return createHash('sha256').update(JSON.stringify(['read_from', sent])).digest('hex').slice(0, 12);
}

/** each position's sources beside its stored sources and its stored rows (pure): new where it holds no source, the same
 * where its sources are these in any order, else a replacement; refused where the position holds no row of
 * episode_chapters, where a source is not of its rows (sourceFaultsAgainstRows: a chapter of them, their writer), or
 * where a derivation writer's sources would replace a research writer's (P8) */
export function planReadFromLists(lists: readonly ReadFromList[], storedReadFrom: readonly HeldReadFrom[], rows: readonly HeldRow[]): ReadFromPlan {
  const sourcesAt = byPosition(storedReadFrom), rowsAt = byPosition(rows);
  const plans: ReadFromListPlan[] = lists.map((list) => {
    const held = [...(sourcesAt.get(positionKey(list)) ?? [])].sort((a, b) => a.id - b.id);
    const own = [...(rowsAt.get(positionKey(list)) ?? [])].sort((a, b) => a.seq - b.seq);
    const kind: ListKind = held.length === 0 ? 'new' : sameSources(held, list.read_from) ? 'same' : 'replacement';
    const refused = own.length === 0 ? ['it holds no row of episode_chapters, and a source is a source of a list'] : sourceFaultsAgainstRows(list.read_from, own);
    if (kind === 'replacement' && list.read_from.some((r) => isDerivationWriter(r.written_by)) && held.some((r) => isResearchWriter(r.written_by))) refused.push('P8: a derivation writer\'s sources would replace a research writer\'s');
    return { list, stored: held, rows: own, kind, refused };
  });
  const of = (k: ListKind) => plans.filter((p) => p.kind === k);
  const sent = plans.filter((p) => p.kind !== 'same');
  return {
    lists: plans,
    counts: { new: of('new').length, same: of('same').length, replacement: of('replacement').length },
    toWrite: { lists: sent.length, rows: sent.reduce((n, p) => n + p.list.read_from.length, 0), replaced: sent.reduce((n, p) => n + p.stored.length, 0) },
    refused: plans.filter((p) => p.refused.length > 0),
    hash: readFromPlanHash(plans),
  };
}

/** the positions' sources beside what the two tables hold: refused on a caller's mistake before anything is read;
 * then the stored rows and sources of the lists' series */
export async function planReadFromWrite(client: PositionClient, lists: readonly ReadFromList[]): Promise<ReadFromPlan> {
  const faults = readFromListsFaults(lists);
  if (faults.length) throw new Error(`the sources are refused, nothing read or written: ${refusedWords(faults)}`);
  const series = lists.map((l) => l.series_id);
  return planReadFromLists(lists, await readStoredReadFrom(client, series), await readStored(client, series));
}

/** the exact flags that write a plan of sources, as a dry run prints them */
export const readFromApplyFlags = (plan: ReadFromPlan): string =>
  `--apply --expect-rows ${plan.toWrite.rows} --expect-lists ${plan.toWrite.lists} --expect-plan ${plan.hash}${plan.counts.replacement ? ' --replace' : ''}`;

/** write a plan of sources, held to the dry run that was read: refused before any write on a refused position (no
 * rows, a source not of its rows, P8; with or without --replace), a replacement without --replace, counts that are not the dry run's (positions and sources sent), or a plan whose hash
 * is not. One call a position, each one transaction, each answer read; the positions are read back at the end. One
 * ingest run opened and closed. On a failure the positions written before it stand whole (the next dry run names them
 * the same), and the words say so */
export async function applyReadFromPlan(o: {
  client: PositionClient; plan: ReadFromPlan; expectRows: number; expectLists: number; expectPlan: string; replace: boolean;
  fetched: number; run: RunLog; log: (s: string) => void; note: string; name: string;
}): Promise<{ lists: number; rows: number }> {
  const { client, plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} positions are refused, nothing written: ${plan.refused.slice(0, 20).map((p) => `${positionText(p.list)}: ${p.refused.join('; ')}`).join(' · ')}${plan.refused.length > 20 ? ` · … and ${plan.refused.length - 20} more` : ''}`);
  const replacing = plan.lists.filter((p) => p.kind === 'replacement');
  if (replacing.length && !o.replace) throw new Error(`${replacing.length} positions would replace stored sources and --replace was not given: refused, nothing written: ${named(replacing)}`);
  if (plan.toWrite.lists !== o.expectLists || plan.toWrite.rows !== o.expectRows) throw new Error(`computed ${plan.toWrite.lists} positions and ${plan.toWrite.rows} sources to write, the dry run read said ${o.expectLists} and ${o.expectRows}: refused, nothing written (a source or a stored source changed since)`);
  if (plan.hash !== o.expectPlan) throw new Error(`the plan hashes ${plan.hash}, the dry run read said ${o.expectPlan}: refused, nothing written (a source or a stored source changed since the dry run)`);
  const sent = plan.lists.filter((p) => p.kind !== 'same');
  if (sent.length === 0) {
    o.log(`[${o.name}] nothing to write: every position holds these sources already`);
    return { lists: 0, rows: 0 };
  }
  const runId = await o.run.start();
  let lists = 0, rows = 0;
  try {
    for (const p of sent) {
      // held in the call to what the plan read: the position's rows (the list these sources are of) and its sources
      const { data, error } = await client.rpc(REPLACE_READ_FROM_FN, {
        series: p.list.series_id, episode: p.list.episode, watch_position: p.list.watch_position, rows: p.list.read_from.map(sourcePayload),
        chapter_rows: p.rows.map((r) => r.id).sort((a, b) => a - b), replaces: p.stored.map((r) => r.id),
      });
      if (error) throw new Error(`${REPLACE_READ_FROM_FN} at ${positionText(p.list)}: ${errorWords(error)} (that call wrote nothing)`);
      const a = data as Partial<Position & { deleted: number; inserted: number }> | null;
      if (!a || a.series_id !== p.list.series_id || (a.episode ?? null) !== p.list.episode || (a.watch_position ?? null) !== p.list.watch_position) throw new Error(`${REPLACE_READ_FROM_FN} at ${positionText(p.list)} answered for another position`);
      if (a.deleted !== p.stored.length || a.inserted !== p.list.read_from.length) throw new Error(`${REPLACE_READ_FROM_FN} at ${positionText(p.list)} answered otherwise than sent: deleted ${a.deleted}, inserted ${a.inserted}; read ${p.stored.length}, sent ${p.list.read_from.length}`);
      lists += 1;
      rows += p.list.read_from.length;
    }
    const series = sent.map((p) => p.list.series_id);
    const back = planReadFromLists(sent.map((p) => p.list), await readStoredReadFrom(client, series), await readStored(client, series));
    const off = back.lists.filter((p) => p.kind !== 'same');
    if (off.length) throw new Error(`read back, ${off.length} positions do not hold the sources written: ${named(off)}`);
  } catch (e) {
    const words = `${(e as Error).message}; ${lists} positions (${rows} sources) were written whole before it, ${sent.length - lists} were not; a dry run now names the written ones the same`;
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

// ---------------------------------------------------------------------------------------------------------------
// RM99 (my call 97, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass): a position emptied. A ruling that an episode adapts no
// chapter leaves its episode_chapters rows standing, and the lists above never empty a position (listFaults; the
// function refuses a list with no rows). This is the second, narrow path: a pure plan beside what is stored, a hash, the
// dry run's count and hash held, one call of empty_episode_chapters (20261219200000), a read-back. The hold: at plan time
// the episode is typed filler, or the same apply deletes its chapter_anchors position (`deleting`, `series#episode`, as
// planNoteCorrections takes it: A1, A6); its rows are of one writer, never a derivation writer's (P8: afg, afg-continua, mu
// re-derive their own); each emptying carries its `why` and its `ruling` (the file and entry that say so); and the plan
// holds every row and source it read, by id and every column, so the call removes exactly those or nothing

/** the database function that empties a position, its rows and its sources (RM99, migration 20261219200000) */
export const EMPTY_FN = 'empty_episode_chapters';
/** one emptying asked: the position, why, and the ruling that says it has no chapters (`<file> ▸ <entry>`) */
export type Emptying = Position & { why: string; ruling: string };
/** one position to empty: the rows and sources read there, held by id and every column */
export type EmptyingPosition = { position: Position; why: string; ruling: string; writer: string; rows: HeldRow[]; sources: HeldReadFrom[] };
export type EmptyingPlan = {
  positions: EmptyingPosition[];
  /** the positions asked that hold nothing already */
  standing: string[];
  /** the positions asked that may not be emptied, each with its reason: one refuses the apply */
  refused: string[];
  /** what --expect-rows holds (rows), and the sources removed with them */
  toEmpty: { positions: number; rows: number; sources: number };
  /** what --expect-plan holds: every position emptied, by position, its why and ruling, every column of every row and
   * source it holds and their ids */
  hash: string;
};
/** what the plan reads beside the positions: the episodes' types, and the positions the same apply deletes from
 * chapter_anchors (`series#episode`) */
export type EmptyingOpts = { deleting: ReadonlySet<string>; types: readonly { series_id: string; number: number; type: string | null }[] };

const anchorKey = (series_id: string, episode: number) => `${series_id}#${episode}`;
const rowValues = (r: HeldRow) => [r.id, ...EPISODE_CHAPTER_COLUMNS.map((c) => cellOf(r, c))];
const heldSourceValues = (r: HeldReadFrom) => [r.id, ...sourceValues(r)];

/** the emptyings' fingerprint: the positions in a fixed order, each with its why, its ruling, its rows (in seq order)
 * and its sources (in id order), every column and the id of each; twelve hex digits of its sha256, apart from the lists'
 * hashes by its first word */
export function emptyingPlanHash(positions: readonly EmptyingPosition[]): string {
  const held = positions
    .map((p) => [positionKey(p.position), p.why, p.ruling, [...p.rows].sort((a, b) => a.seq - b.seq).map(rowValues), [...p.sources].sort((a, b) => a.id - b.id).map(heldSourceValues)] as const)
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return createHash('sha256').update(JSON.stringify(['empty', held])).digest('hex').slice(0, 12);
}

/** each emptying beside the stored rows and sources (pure): planned, standing (nothing stored), or refused with its
 * reason: a position's own fault (positionFaults), no why or no ruling, a watch position (it has no episode type and no
 * chapter_anchors position), an episode neither typed filler nor deleted from chapter_anchors by the same apply (A1,
 * A6), rows or sources of a derivation writer (P8), or of more than one writer */
export function planEmptyings(stored: { rows: readonly HeldRow[]; readFrom: readonly HeldReadFrom[] }, emptyings: readonly Emptying[], opts: EmptyingOpts): EmptyingPlan {
  const rowsAt = byPosition(stored.rows), sourcesAt = byPosition(stored.readFrom);
  const typeOf = new Map(opts.types.map((t) => [anchorKey(t.series_id, t.number), t.type]));
  const positions: EmptyingPosition[] = [], standing: string[] = [], refused: string[] = [], seen = new Set<string>();
  const sorted = [...emptyings].sort((a, b) => (positionKey(a) < positionKey(b) ? -1 : positionKey(a) > positionKey(b) ? 1 : 0));
  for (const x of sorted) {
    const here = positionText(x);
    const own = positionFaults(x, here, seen);
    if (own.length) { refused.push(...own); continue; }
    if (typeof x.why !== 'string' || !x.why.trim() || typeof x.ruling !== 'string' || !x.ruling.trim()) { refused.push(`${here}: an emptying carries its why and its ruling (the file and entry that say the position has no chapters)`); continue; }
    if (x.episode === null) { refused.push(`${here}: a watch position has no episode type and no chapter_anchors position; this path empties an episode`); continue; }
    const k = anchorKey(x.series_id, x.episode), type = typeOf.get(k) ?? null;
    if (type !== 'filler' && !opts.deleting.has(k)) { refused.push(`${here}: the episode is ${type ? `typed ${type}` : 'untyped'} and the same apply does not delete its chapter_anchors position; a position is emptied only where its episode is typed filler or the same apply deletes its chapter_anchors position (A1, A6), with a why and a ruling`); continue; }
    const rows = [...(rowsAt.get(positionKey(x)) ?? [])].sort((a, b) => a.seq - b.seq);
    const sources = [...(sourcesAt.get(positionKey(x)) ?? [])].sort((a, b) => a.id - b.id);
    if (rows.length === 0 && sources.length === 0) { standing.push(`${here}: holds no row and no source; nothing to empty`); continue; }
    const writers = [...new Set([...rows, ...sources].map((r) => r.written_by))].sort();
    if (writers.some(isDerivationWriter)) { refused.push(`${here}: written by ${writers.join(', ')}; a derivation writer's rows (afg, afg-continua, mu) are its source's to re-derive, never emptied by research (P8)`); continue; }
    if (writers.length > 1) { refused.push(`${here}: its rows and sources are of ${writers.length} writers (${writers.join(', ')}); a position is emptied whole only where one writer holds it`); continue; }
    positions.push({ position: { series_id: x.series_id, episode: x.episode, watch_position: null }, why: x.why, ruling: x.ruling, writer: writers[0], rows, sources });
  }
  return {
    positions, standing, refused,
    toEmpty: { positions: positions.length, rows: positions.reduce((n, p) => n + p.rows.length, 0), sources: positions.reduce((n, p) => n + p.sources.length, 0) },
    hash: emptyingPlanHash(positions),
  };
}

/** a position to empty in words, for a dry run: `s, episode 26: rows #1 34 whole, #2 35 whole (written_by manual) -> none · sources 0 -> 0` */
export const emptyingLine = (p: EmptyingPosition): string =>
  `${positionText(p.position)}: rows ${p.rows.map(rowWords).join(', ') || 'none'} (written_by ${p.writer}) -> none · sources ${p.sources.length} -> 0`;

export type EmptyingMode = { mode: 'dry' } | { mode: 'apply'; expectRows: number; expectPlan: string } | { refused: string };
/** the emptying's flags: --dry-run, or --apply --expect-rows N --expect-plan H (the dry run's count of rows and its
 * plan's hash); both, neither, --apply without both, or --replace (an emptying replaces nothing) are refused
 * (lib/apply-flags.ts holds the shared rules) */
export function readEmptyingFlags(argv: readonly string[]): EmptyingMode {
  if (argv.includes('--replace')) return { refused: 'an emptying replaces nothing: --replace is refused' };
  const f = readApplyFlags(argv, { '--expect-rows': 'count', '--expect-plan': 'hash' }, {
    both: 'give --dry-run or --apply, never both',
    neither: 'give --dry-run (writes nothing) or --apply --expect-rows N --expect-plan H (empties the positions)',
    missing: '--apply needs --expect-rows N and --expect-plan H (twelve hex digits), as the dry run that was read printed them',
  });
  return 'expect' in f ? { mode: 'apply', expectRows: f.expect['--expect-rows'], expectPlan: f.expect['--expect-plan'] } : f;
}
/** the exact flags that apply an emptying plan, as a dry run prints them */
export const emptyingApplyFlags = (plan: EmptyingPlan): string => `--apply --expect-rows ${plan.toEmpty.rows} --expect-plan ${plan.hash}`;

/** the part of a Supabase client the emptying uses: the two tables it reads, the one function it calls */
export interface EmptyingClient extends RowsTableClient {
  rpc(fn: typeof EMPTY_FN, args: { positions: unknown }): Answered<unknown>;
}

/** what the stored rows and sources of the plan's positions are beside what it holds: every row and source by its id
 * and every column, none added, none gone; each named by its position and its words */
export function heldFaults(plan: EmptyingPlan, rows: readonly HeldRow[], readFrom: readonly HeldReadFrom[]): string[] {
  const rowsAt = byPosition(rows), sourcesAt = byPosition(readFrom), out: string[] = [];
  const same = <T extends { id: number }>(held: readonly T[], now: readonly T[], values: (r: T) => unknown[]) =>
    held.length === now.length && [...held].sort((a, b) => a.id - b.id).every((r, i) => JSON.stringify(values(r)) === JSON.stringify(values([...now].sort((a, b) => a.id - b.id)[i])));
  for (const p of plan.positions) {
    const r = [...(rowsAt.get(positionKey(p.position)) ?? [])].sort((a, b) => a.seq - b.seq), s = sourcesAt.get(positionKey(p.position)) ?? [];
    if (!same(p.rows, r, rowValues)) out.push(`${positionText(p.position)}: the rows read were ${p.rows.map((x) => `${x.id} ${rowWords(x)}`).join(', ') || 'none'}; stored now ${r.map((x) => `${x.id} ${rowWords(x)}`).join(', ') || 'none'}`);
    if (!same(p.sources, s, heldSourceValues)) out.push(`${positionText(p.position)}: the sources read were ids ${p.sources.map((x) => x.id).join(', ') || 'none'}; stored now ids ${s.map((x) => x.id).join(', ') || 'none'}, or their words changed`);
  }
  return out;
}

/** the rows as the function takes them: the id and every column but the position's; the sources the same (RM99) */
const heldRowPayload = (r: HeldRow) => ({ id: r.id, seq: r.seq, ...rowPayload(r) });
const heldSourcePayload = (r: HeldReadFrom) => ({ id: r.id, ...sourcePayload(r) });

/** empty the positions of a plan, held to the dry run that was read: refused before any read or call when the
 * expects are not given, a position is refused, or the plan's count of rows or its hash is not the dry run's; then
 * the stored rows and sources are read again and the apply refuses if any differs from what the plan holds (heldFaults);
 * one call of the function, which holds every position to the same rows and sources (by id and every column) and
 * writes nothing if one differs; its answer read; each position read back holding no row and no source. One ingest run
 * opened and closed */
export async function applyEmptyings(o: {
  client: EmptyingClient; plan: EmptyingPlan; expectRows: number; expectPlan: string;
  fetched: number; run: RunLog; log: (s: string) => void; note: string; name: string;
}): Promise<{ positions: number; rows: number; sources: number }> {
  const { client, plan } = o;
  if (!Number.isInteger(o.expectRows) || o.expectRows < 0 || typeof o.expectPlan !== 'string' || !PLAN_HASH.test(o.expectPlan)) throw new Error('an emptying is applied only with --expect-rows N and --expect-plan H, as the dry run that was read printed them: refused, nothing read or written');
  if (plan.refused.length) throw new Error(`${plan.refused.length} emptyings are refused, nothing written: ${refusedWords(plan.refused)}`);
  if (plan.toEmpty.rows !== o.expectRows) throw new Error(`computed ${plan.toEmpty.rows} rows to remove, the dry run read said ${o.expectRows}: refused, nothing written (a stored row changed since)`);
  if (plan.hash !== o.expectPlan) throw new Error(`the plan hashes ${plan.hash}, the dry run read said ${o.expectPlan}: refused, nothing written (an emptying or a stored row changed since the dry run)`);
  if (plan.positions.length === 0) {
    o.log(`[${o.name}] nothing to empty: every position asked holds nothing already`);
    return { positions: 0, rows: 0, sources: 0 };
  }
  const series = plan.positions.map((p) => p.position.series_id);
  const off = heldFaults(plan, await readStored(client, series), await readStoredReadFrom(client, series));
  if (off.length) throw new Error(`the stored rows are not what the plan read: refused, nothing written: ${refusedWords(off)}`);
  const runId = await o.run.start();
  // once the call has answered without an error its transaction has committed, and it is held to remove exactly the
  // rows and sources the plan read: what it removed is counted from then on, as applyPlan counts what it wrote
  let removed: { rows: number; sources: number } | null = null;
  try {
    const { data, error } = await client.rpc(EMPTY_FN, {
      positions: plan.positions.map((p) => ({ series_id: p.position.series_id, episode: p.position.episode, rows: p.rows.map(heldRowPayload), read_from: p.sources.map(heldSourcePayload) })),
    });
    if (error) throw new Error(`${EMPTY_FN}: ${errorWords(error)} (that call wrote nothing)`);
    removed = { rows: plan.toEmpty.rows, sources: plan.toEmpty.sources };
    const said = Array.isArray(data) ? data as Partial<{ series_id: string; episode: number; deleted: number; read_from_deleted: number }>[] : null;
    const wrong = !said || said.length !== plan.positions.length ? [`the answer holds ${said ? said.length : 'no'} positions, ${plan.positions.length} were sent`] : plan.positions.flatMap((p, i) => {
      const a = said[i];
      if (!a || a.series_id !== p.position.series_id || a.episode !== p.position.episode) return [`answer ${i + 1} is not ${positionText(p.position)}`];
      return a.deleted !== p.rows.length || a.read_from_deleted !== p.sources.length ? [`${positionText(p.position)}: deleted ${a.deleted} rows and ${a.read_from_deleted} sources; read ${p.rows.length} and ${p.sources.length}`] : [];
    });
    if (wrong.length) throw new Error(`${EMPTY_FN} answered otherwise than sent: ${wrong.slice(0, 5).join('; ')}`);
    const rows = await readStored(client, series), readFrom = await readStoredReadFrom(client, series);
    const left = plan.positions.filter((p) => rows.some((r) => positionKey(r) === positionKey(p.position)) || readFrom.some((r) => positionKey(r) === positionKey(p.position)));
    if (left.length) throw new Error(`read back, ${left.length} positions still hold a row or a source: ${named(left.map((p) => ({ list: p.position })))}`);
  } catch (e) {
    const words = removed
      ? `${(e as Error).message}; the call had committed: it removed ${removed.rows} rows and ${removed.sources} sources of ${plan.positions.length} positions, the rows it was held to; a dry run now says what stands`
      : `${(e as Error).message}; the call is one transaction and removed nothing: a dry run now says what stands`;
    o.log(`[${o.name}] ${words}`);
    try {
      await o.run.finish(runId, 'error', { fetched: o.fetched, unchanged: plan.standing.length, changed: removed?.rows ?? 0, flagged: 0 }, `${o.name}: ${words}`);
    } catch (err) {
      o.log(`[${o.name}] the run row was not closed: ${(err as Error).message}`);
    }
    throw new Error(words, { cause: e });
  }
  for (const p of plan.positions) o.log(`  emptied ${emptyingLine(p)} (${p.ruling})`);
  await o.run.finish(runId, 'ok', { fetched: o.fetched, unchanged: plan.standing.length, changed: plan.toEmpty.rows, flagged: 0 }, o.note);
  return { positions: plan.positions.length, rows: plan.toEmpty.rows, sources: plan.toEmpty.sources };
}

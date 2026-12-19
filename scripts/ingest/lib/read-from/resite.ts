// RM99 (c), R32: the plan of the event that re-points a stored source to its record (scripts/ingest/resite-read-from.ts).
// The register's records are split and merged as sites are read again; a stored source keeps the record id it was
// written with, so a host that moved to another record leaves rows naming the old one, and the census lists them
// (read_from_outside_register). This plan finds those rows by the census's own reason (census-checks.ts#
// readFromOutsideReason), takes the record their address resolves to from the register's one reader of an address
// (siteOf, which that reason reads: an archive's copy resolves to its page's record), and builds, for each position it
// touches, the position's every stored source as it stands with only the planned rows' `site` changed: the list the
// alone writer (episode-chapters-write.ts#planReadFromWrite, #applyReadFromPlan) replaces the position's sources with.
// Pure: no database, no file, no clock (P2). Nothing but `site` changes: kind, tells, url, archived, lineage, chapter,
// read_on, verdict and written_by are sent as stored.
import { createHash } from 'node:crypto';
import { readFromOutsideReason } from '../census-checks';
import { READ_FROM_ENTRY_KEYS, type ReadFromEntry } from '../episode-chapters';
import { positionKey, positionText, readFromFaults, readFromListFaults, sameRows, type HeldReadFrom, type HeldRow, type Position, type ReadFromList } from '../episode-chapters-write';
import { siteOf } from './index';

/** one stored source the plan re-points: the row as stored and the record its address resolves to today */
export type Repoint = { row: HeldReadFrom; to: string };
/** a stored source the census lists that the plan leaves, with why */
export type LeftApart = { row: HeldReadFrom; reason: string };
export type ResitePlan = {
  /** the rows re-pointed, by id */
  repoints: Repoint[];
  /** the rows the census lists and the plan leaves, by id */
  apart: LeftApart[];
  /** one list a touched position, by position: its every stored source by id, the planned ones' site changed */
  lists: ReadFromList[];
  /** the stored sources' ids of each touched position, by its key: what the writer's plan must read again */
  ids: Map<string, number[]>;
  /** twelve hex digits of a sha256 over every touched position's every source (its id, every column, the planned
   * record where it is re-pointed), sorted: the same rows in any order hash the same */
  hash: string;
};

const num = (v: unknown): number | null => (v === null || v === undefined ? null : Number(v));
/** a stored source with its numbers read as numbers (numeric arrives as a number or a string) */
const asRead = (r: HeldReadFrom): HeldReadFrom => ({ ...r, episode: num(r.episode), watch_position: num(r.watch_position), chapter: num(r.chapter), id: Number(r.id) });
/** a stored source as an entry of a list's `read_from`: every column but the position's, as stored */
export const entryOf = (r: HeldReadFrom): ReadFromEntry => Object.fromEntries(READ_FROM_ENTRY_KEYS.map((k) => [k, r[k]])) as ReadFromEntry;
const values = (e: ReadFromEntry) => READ_FROM_ENTRY_KEYS.map((k) => e[k] ?? null);
const tally = (xs: readonly string[]) => { const m = new Map<string, number>(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return m; };

/** the census's words for a row whose site and address name two records (readFromOutsideReason), and for a site no
 * record holds any more (a record merged away) */
const moved = (site: string, record: string) => `site '${site}', url resolves to '${record}'`;
const gone = (site: string) => `site '${site}' names no record`;

/** the record a stored source names wrongly and the one its address resolves to, or why it is no re-point. Null where
 * the census lists nothing (readFromOutsideReason is null) */
function judge(r: HeldReadFrom): { to: string } | { apart: string } | null {
  const why = readFromOutsideReason(r);
  if (why === null) return null;
  const record = r.url !== null ? siteOf(r.url)?.site.id ?? null : null;
  if (r.site === null || record === null || (why !== moved(r.site, record) && why !== gone(r.site))) return { apart: `not a re-point: ${why}` };
  const after: HeldReadFrom = { ...r, site: record };
  const still = readFromOutsideReason(after);
  if (still !== null) return { apart: `re-pointed to '${record}' it would still stand outside the register: ${still}` };
  const faults = readFromFaults(entryOf(after));
  if (faults.length) return { apart: `re-pointed to '${record}' the writer would refuse it: ${faults.join('; ')}` };
  return { to: record };
}

/** the plan over every stored source (pure). A row the census lists whose address resolves to another record than its
 * site (or whose site names no record any more) is planned, unless the new record would still leave it outside the
 * register (its kind is not the record's) or the writer's checks would refuse it; every other row the census lists is
 * left apart with its reason. A position whose sources, re-pointed, the writer would refuse (two become one source) is
 * left apart whole */
export function planResite(stored: readonly HeldReadFrom[]): ResitePlan {
  const rows = stored.map(asRead).sort((a, b) => a.id - b.id);
  const repoints: Repoint[] = [], apart: LeftApart[] = [];
  for (const row of rows) {
    const j = judge(row);
    if (j === null) continue;
    if ('to' in j) repoints.push({ row, to: j.to });
    else apart.push({ row, reason: j.apart });
  }
  const at = new Map<string, HeldReadFrom[]>();
  for (const r of rows) at.set(positionKey(r), [...(at.get(positionKey(r)) ?? []), r]);
  const touched = new Map<string, Repoint[]>();
  for (const p of repoints) touched.set(positionKey(p.row), [...(touched.get(positionKey(p.row)) ?? []), p]);

  const lists: ReadFromList[] = [], ids = new Map<string, number[]>(), kept: Repoint[] = [], hashed: unknown[] = [];
  for (const k of [...touched.keys()].sort()) {
    const planned = new Map(touched.get(k)!.map((p) => [p.row.id, p.to]));
    const own = at.get(k)!;
    const read_from = own.map((r) => entryOf(planned.has(r.id) ? { ...r, site: planned.get(r.id)! } : r));
    const faults = readFromListFaults(read_from);
    if (faults.length) {
      for (const p of touched.get(k)!) apart.push({ row: p.row, reason: `its position's sources, re-pointed, the writer would refuse: ${faults.join('; ')}` });
      continue;
    }
    const first = own[0];
    lists.push({ series_id: first.series_id, episode: first.episode, watch_position: first.watch_position, read_from });
    ids.set(k, own.map((r) => r.id));
    kept.push(...touched.get(k)!);
    hashed.push([k, own.map((r) => [r.id, values(entryOf(r)), planned.get(r.id) ?? null])]);
  }
  kept.sort((a, b) => a.row.id - b.row.id);
  apart.sort((a, b) => a.row.id - b.row.id);
  return { repoints: kept, apart, lists, ids, hash: createHash('sha256').update(JSON.stringify(['resite', hashed])).digest('hex').slice(0, 12) };
}

/** a planned row in a dry run's words, the stored value first */
export const repointLine = (p: Repoint): string => `${positionText(p.row)} (source row ${p.row.id}): site '${p.row.site}' -> '${p.to}' · ${p.row.url}`;
/** a row left apart in a dry run's words */
export const apartLine = (a: LeftApart): string => `${positionText(a.row)} (source row ${a.row.id}): site ${a.row.site === null ? 'empty' : `'${a.row.site}'`} · ${a.row.url ?? `"${a.row.lineage ?? ''}"`} — ${a.reason}`;
/** the planned rows counted by stored and new record, most first */
export function byRecords(plan: Pick<ResitePlan, 'repoints'>): [string, number][] {
  const m = new Map<string, number>();
  for (const p of plan.repoints) m.set(`'${p.row.site}' -> '${p.to}'`, (m.get(`'${p.row.site}' -> '${p.to}'`) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

/** the apply's read-back (pure): each planned row's source now stands at its position with the new record, every other
 * source of each touched position stands as it was, the position holds no other source, and its chapter rows (`before`,
 * as the writer's plan read them) are the same rows, ids and columns. The sources' ids are new (the writer replaces a
 * position's sources whole), so a source is matched by its every column. One line a fault */
export function resiteReadBack(plan: Pick<ResitePlan, 'lists'>, sourcesAfter: readonly HeldReadFrom[], rowsBefore: readonly HeldRow[], rowsAfter: readonly HeldRow[]): string[] {
  const out: string[] = [];
  const key = (e: ReadFromEntry) => JSON.stringify(values(e));
  const group = <T extends Position>(xs: readonly T[]) => { const m = new Map<string, T[]>(); for (const x of xs) m.set(positionKey(x), [...(m.get(positionKey(x)) ?? []), x]); return m; };
  const sourcesAt = group(sourcesAfter.map(asRead));
  const norm = (r: HeldRow): HeldRow => ({ ...r, episode: num(r.episode), watch_position: num(r.watch_position), chapter: num(r.chapter), id: Number(r.id) });
  const before = group(rowsBefore.map(norm)), after = group(rowsAfter.map(norm));
  for (const l of plan.lists) {
    const k = positionKey(l), here = positionText(l);
    const held = (sourcesAt.get(k) ?? []).map((r) => key(entryOf(r)));
    const sent = l.read_from.map(key);
    const heldCount = tally(held);
    const missing = [...tally(sent)].filter(([s, n]) => (heldCount.get(s) ?? 0) < n).map(([s]) => s);
    if (missing.length) out.push(`${here}: ${missing.length} source(s) sent do not stand there: ${missing.join('; ')}`);
    if (held.length !== sent.length) out.push(`${here}: ${held.length} sources stand there, ${sent.length} were sent`);
    const b = [...(before.get(k) ?? [])].sort((x, y) => x.seq - y.seq), a = [...(after.get(k) ?? [])].sort((x, y) => x.seq - y.seq);
    if (!sameRows(b, a) || b.map((r) => r.id).join() !== a.map((r) => r.id).join()) out.push(`${here}: its chapter rows are not as they were (ids ${b.map((r) => r.id).join(', ') || 'none'} before, ${a.map((r) => r.id).join(', ') || 'none'} after)`);
  }
  return out;
}

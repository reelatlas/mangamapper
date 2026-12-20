// The one writer of a manga's researched volume table: `volume_boundaries` rows of source `research` (V6's research
// tier; RM99 call 6, Sean's yes of 2026-12-19). Batch scripts wrote these rows with their own inserts until now
// (research/batch15/seed-boundaries.ts, history/apply-research-batch-17.ts's BOUNDARY_SEEDS, history/apply-wave2.ts,
// apply-wave12.ts, apply-rulings-20260825b.ts), each with its curated map in the script, the drift P2 and P10 name. A
// table is ruled in lib/rulings/volume-tables.ts and written here. Split as anchor-research-write.ts splits its plan and
// its apply:
// - THE PLAN (planVolumeTables) is pure. Each entry is checked before any row of it is planned, and a check that fails
//   refuses the manga by name: a key that is not 'manga:<id>'; a manga ruled twice; no `cite` (the first cite is every
//   row's source_page); no volume; a volume that is not a whole number from 1, or volumes that skip or repeat a number;
//   a chapter that is not a finite number of 0 or more; a START above its END; V1, each volume's START above the one
//   before; V9, a volume ending where the next begins (its END below the next START, and no whole chapter between them:
//   v3 ending at 31 before v4's 31.5 is one, Tokyo Ghoul:re's); an open END (null) anywhere but on the last volume; and
//   on a manga that is closed (T32: finished or discontinued) the last volume closing at its N35 total (the series'
//   total as lib/rulings/chapter-spaces.ts#ruledChapterSpace rules it), so a closed manga with no known total, or
//   series of one manga that disagree on the total or on being closed, refuse too. A manga no series holds is refused.
//   Then the stored rows of the manga are read beside the table: a manga that holds any `wikipedia` row is refused
//   whole (a ruled table does not replace a page's table; my call, 2026-12-19), as is one with a row of any other
//   source but `research` (an `afg-continua` row: which wins is not ruled), or a `research` row at a volume the table
//   does not name (this writer deletes nothing). Every ruled volume is then one of: NEW (no row; a plain INSERT); EQUAL
//   (a research row of the same START and END: standing, its source_page as stored); REPLACED (a research row whose
//   START or END differs: its START, END and source_page set, held to every stored column).
// - A PATCH (`patch: true` on the entry's value, lib/rulings/volume-tables.ts's head; my call 5 of RM81 wave 1,
//   2026-12-20) names only some volumes, beside the manga's Wikipedia rows or with no row around it. A whole table
//   keeps every check above, and one that does not start at v1 is refused (a table of only some volumes is a patch). A
//   patch's checks (volumePatchProblems) read its volumes against the manga's other stored rows: no volume named twice;
//   the chapter ranges as above; V1, each named volume's START above the stored or named volume before it and below
//   the one after; V9, a named volume ends where volume+1 begins when a row (named or stored) holds volume+1, below
//   the next row's START when a volume no row holds lies between, and is open only with no row after it; and the N35
//   close only when the patch names the manga's last volume (no stored row of a higher volume) on a closed manga. A
//   patch volume a Wikipedia row holds is refused, the pair named (a patch never stands over a page's volume), as is
//   one a row of any other source holds; a research row at a volume the patch does not name is refused as above. The
//   Wikipedia rows and the continua rows beside a patch are read, never planned: this writer touches research rows
//   only, and volumes-backfill.ts (lib/anchors.ts#boundariesBesideHeld) leaves every volume a patch holds.
// - ONE PLAN, ONE HASH: the rows by manga, then volume, whatever order the map and its volumes are written in, each
//   with its action, the values set and the values read; one changed value moves the hash. `--apply --expect-rows N
//   --expect-plan H` is printed only while nothing is refused (volumeTableFlags).
// - THE APPLY (applyVolumeTablePlan) refuses before any write when anything is refused or the plan's count or hash is
//   not the dry run's; then opens one ingest_runs row and writes the plan exactly, in plan order: a NEW row by one plain
//   INSERT (never an upsert: the table's key, manga and volume, refuses a row that appeared since the dry run), a
//   REPLACED row by one compare-and-set UPDATE whose WHERE holds every column as read (a row changed since matches
//   nothing). Each statement must answer one row. Then every manga it touched is read back, and each planned row must
//   stand at exactly its planned values. A stop closes the run row as an error, names what is already written, and
//   throws; rows written before it stand, each at its planned value, and a new dry run lists them as standing.
// After an apply, heal-anchor-volumes.ts derives each position's volume from the table (V11).
import { createHash } from 'node:crypto';
import { ruledChapterSpace } from './rulings/chapter-spaces';
import { isSourceClosed } from './rulings/source-kinds';
import { mangaIdOfKey, type RuledVolume, type VolumeTable } from './rulings/volume-tables';
import type { RulingEntry } from './rulings/types';

/** the source name of the rows this writer owns */
export const RESEARCH_BOUNDARY_SOURCE = 'research';

export type StoredBoundary = { manga_anilist_id: number; volume: number; chapter_start: number; chapter_end: number | null; source: string; source_page: string | null };
/** the series columns the close reads (a manga's totals live on its series rows) */
export type SeriesTotals = { id: string; manga_anilist_id: number | null; total_chapters: number | null; total_volumes: number | null; manga_status: string | null };
export type VolumeTableInput = { stored: StoredBoundary[]; series: SeriesTotals[] };

export type BoundaryRow = { manga_anilist_id: number; volume: number; chapter_start: number; chapter_end: number | null; source: typeof RESEARCH_BOUNDARY_SOURCE; source_page: string };
export type VolumeRowPlan =
  | { manga_anilist_id: number; volume: number; action: 'new'; set: BoundaryRow; expect: null }
  | { manga_anilist_id: number; volume: number; action: 'replaced'; set: Pick<BoundaryRow, 'chapter_start' | 'chapter_end' | 'source_page'>; expect: { chapter_start: number; chapter_end: number | null; source: string; source_page: string | null } };
/** one entry as the plan read it, for the dry run's lines */
export type TablePlan = { key: string; manga_anilist_id: number | null; patch: boolean; series: string[]; total: number | null; closed: boolean; stored: StoredBoundary[]; ruled: RuledVolume[]; refused: string[] };
export type VolumeTablePlan = { tables: TablePlan[]; rows: VolumeRowPlan[]; standing: string[]; refused: string[]; changes: number; hash: string };

const range = (start: number, end: number | null) => `${start}-${end ?? 'open'}`;
const num = (v: number | null) => (v == null ? null : Number(v));

/** the checks a table passes before it is planned (the header): its problems in words, none when it holds */
export function volumeTableProblems(table: readonly RuledVolume[], facts: { total: number | null; closed: boolean }): string[] {
  const out: string[] = [];
  if (!table.length) return ['the table names no volume'];
  const vols = [...table].sort((a, b) => a.volume - b.volume);
  const chapter = (v: number | null) => v === null || (Number.isFinite(v) && v >= 0);
  vols.forEach((v, i) => {
    if (!Number.isInteger(v.volume) || v.volume < 1) out.push(`volume ${v.volume} is not a whole number from 1`);
    if (!chapter(v.start) || v.start === null || !chapter(v.end)) out.push(`v${v.volume}: ${range(v.start, v.end)} is not a chapter range (finite numbers, 0 or more)`);
    else if (v.end !== null && v.start > v.end) out.push(`v${v.volume}: START ${v.start} is above END ${v.end}`);
    const next = vols[i + 1];
    if (!next) return;
    if (next.volume !== v.volume + 1) out.push(`v${v.volume} is followed by v${next.volume}: the volumes skip or repeat a number`);
    if (!(next.start > v.start)) out.push(`V1: v${next.volume} starts at ${next.start}, not above v${v.volume}'s ${v.start}`);
    if (v.end === null) out.push(`v${v.volume}: an open END before v${next.volume}; only the last volume may be open (V9)`);
    else if (!(v.end < next.start) || Math.ceil(next.start) - 1 > v.end) out.push(`V9: v${v.volume} ends at ${v.end} and v${next.volume} starts at ${next.start}; a volume ends where the next begins`);
  });
  const last = vols[vols.length - 1];
  if (facts.closed) {
    if (facts.total == null) out.push('the manga is closed (T32) with no known total: the last volume\'s close cannot be read (N35)');
    else if (last.end !== facts.total) out.push(`the manga is closed (T32): its last volume, v${last.volume}, ends at ${last.end ?? 'open'}, not at its N35 total ${facts.total}`);
  }
  return out;
}

/** a patch's checks (the header): its volumes read against the manga's other stored rows (`beside`: every stored row
 *  of the manga not of source research; a row at a volume the patch names is the plan's refusal, not read here) */
export function volumePatchProblems(patch: readonly RuledVolume[], beside: readonly StoredBoundary[], facts: { total: number | null; closed: boolean }): string[] {
  const out: string[] = [];
  if (!patch.length) return ['the table names no volume'];
  const chapter = (v: number | null) => v === null || (Number.isFinite(v) && v >= 0);
  const named = new Set<number>();
  for (const v of [...patch].sort((a, b) => a.volume - b.volume)) {
    if (!Number.isInteger(v.volume) || v.volume < 1) out.push(`volume ${v.volume} is not a whole number from 1`);
    if (named.has(v.volume)) out.push(`v${v.volume} is named twice`);
    named.add(v.volume);
    if (!chapter(v.start) || v.start === null || !chapter(v.end)) out.push(`v${v.volume}: ${range(v.start, v.end)} is not a chapter range (finite numbers, 0 or more)`);
    else if (v.end !== null && v.start > v.end) out.push(`v${v.volume}: START ${v.start} is above END ${v.end}`);
  }
  if (out.length) return out;
  type Row = { volume: number; start: number; end: number | null; source: string | null };
  const rows: Row[] = [
    ...patch.map((v) => ({ volume: v.volume, start: v.start, end: v.end, source: null })),
    ...beside.filter((r) => !named.has(Number(r.volume))).map((r) => ({ volume: Number(r.volume), start: Number(r.chapter_start), end: num(r.chapter_end), source: r.source })),
  ].sort((a, b) => a.volume - b.volume);
  const label = (r: Row) => (r.source === null ? `v${r.volume}` : `v${r.volume} (${r.source})`);
  rows.forEach((v, i) => {
    if (v.source !== null) return;
    const prev = rows[i - 1], next = rows[i + 1];
    if (prev && !(v.start > prev.start)) out.push(`V1: v${v.volume} starts at ${v.start}, not above ${label(prev)}'s ${prev.start}`);
    if (!next) {
      if (!facts.closed) return;
      if (facts.total == null) out.push('the manga is closed (T32) with no known total: the last volume\'s close cannot be read (N35)');
      else if (v.end !== facts.total) out.push(`the manga is closed (T32): the patch names its last volume, v${v.volume}, which ends at ${v.end ?? 'open'}, not at its N35 total ${facts.total}`);
      return;
    }
    if (next.source !== null && !(next.start > v.start)) out.push(`V1: ${label(next)} starts at ${next.start}, not above v${v.volume}'s ${v.start}`);
    if (v.end === null) out.push(`v${v.volume}: an open END before ${label(next)}; only the manga's last volume may be open (V9)`);
    else if (next.volume === v.volume + 1) {
      if (!(v.end < next.start) || Math.ceil(next.start) - 1 > v.end) out.push(`V9: v${v.volume} ends at ${v.end} and ${label(next)} starts at ${next.start}; a volume ends where the next begins`);
    } else if (!(v.end < next.start)) out.push(`V9: v${v.volume} ends at ${v.end}, not below ${label(next)}'s start ${next.start}`);
  });
  return out;
}

/** a manga's total and closed state, from the series that hold it: the N35 total as ruled, T32's closed */
export function mangaFactsOf(series: readonly SeriesTotals[], mangaId: number): { series: string[]; total: number | null; closed: boolean; problems: string[] } {
  const of = [...series].filter((s) => s.manga_anilist_id === mangaId).sort((a, b) => a.id.localeCompare(b.id));
  if (!of.length) return { series: [], total: null, closed: false, problems: [`no series holds manga ${mangaId}`] };
  const totals = of.map((s) => ruledChapterSpace(s.id, { total_chapters: s.total_chapters, total_volumes: s.total_volumes }).total_chapters ?? null);
  const closed = of.map((s) => isSourceClosed(s.manga_status));
  const problems: string[] = [];
  if (new Set(totals).size > 1) problems.push(`the series of manga ${mangaId} hold different totals (${of.map((s, i) => `${s.id} ${totals[i] ?? 'null'}`).join(', ')})`);
  if (new Set(closed).size > 1) problems.push(`the series of manga ${mangaId} disagree on whether it is closed (${of.map((s, i) => `${s.id} ${closed[i] ? 'closed' : 'running'}`).join(', ')})`);
  return { series: of.map((s) => s.id), total: totals[0], closed: closed[0], problems };
}

/** the plan: pure. Entries and their volumes in any order; rows come out by manga, then volume */
export function planVolumeTables(input: VolumeTableInput, entries: readonly RulingEntry<VolumeTable>[]): VolumeTablePlan {
  const tables: TablePlan[] = [], rows: VolumeRowPlan[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Map<number, string>();
  const sorted = [...entries].sort((a, b) => (mangaIdOfKey(a.seriesId) ?? -1) - (mangaIdOfKey(b.seriesId) ?? -1) || a.seriesId.localeCompare(b.seriesId));
  for (const e of sorted) {
    const id = mangaIdOfKey(e.seriesId);
    const ruled = [...e.value.volumes].sort((a, b) => a.volume - b.volume);
    const stored = id == null ? [] : input.stored.filter((r) => Number(r.manga_anilist_id) === id).sort((a, b) => a.volume - b.volume);
    const facts = id == null ? { series: [], total: null, closed: false, problems: [] } : mangaFactsOf(input.series, id);
    const patch = e.value.patch === true;
    const t: TablePlan = { key: e.seriesId, manga_anilist_id: id, patch, series: facts.series, total: facts.total, closed: facts.closed, stored, ruled, refused: [] };
    tables.push(t);
    const refuse = (why: string) => { t.refused.push(why); refused.push(`${e.seriesId}: ${why}`); };
    if (id == null) { refuse("the key is not 'manga:<anilistId>'"); continue; }
    if (seen.has(id)) { refuse(`ruled twice (an entry of ${seen.get(id)} already names it); one table a manga`); continue; }
    seen.set(id, e.ruledOn);
    const page = e.cite?.[0];
    if (!page) refuse("the entry cites nothing: its first cite is every row's source_page");
    for (const p of facts.problems) refuse(p);
    const named = new Set(ruled.map((v) => v.volume));
    const notResearch = stored.filter((r) => r.source !== RESEARCH_BOUNDARY_SOURCE);
    const heldBy = (r: StoredBoundary) => `v${r.volume} is held by a ${r.source} row (${range(Number(r.chapter_start), num(r.chapter_end))}): a ruled table replaces only research rows`;
    if (patch) {
      for (const p of volumePatchProblems(ruled, notResearch, facts)) refuse(p);
      for (const r of notResearch.filter((x) => named.has(Number(x.volume)))) {
        const v = ruled.find((x) => x.volume === Number(r.volume))!;
        refuse(r.source === 'wikipedia' ? `v${r.volume}: the patch's ${range(v.start, v.end)} and the wikipedia row there (${range(Number(r.chapter_start), num(r.chapter_end))}, ${r.source_page ?? 'no page named'}) are one volume; a patch names only volumes a page does not hold` : heldBy(r));
      }
    } else {
      if (ruled.length && ruled[0].volume !== 1) refuse(`a whole table starts at v1, and this one starts at v${ruled[0].volume}: a table of only some volumes is a patch (patch: true)`);
      for (const p of volumeTableProblems(ruled, facts)) refuse(p);
      const wiki = stored.filter((r) => r.source === 'wikipedia');
      if (wiki.length) refuse(`it holds ${wiki.length} wikipedia row(s) (${wiki[0].source_page ?? 'no page named'}): a ruled table does not replace a page's table`);
      for (const r of notResearch.filter((x) => x.source !== 'wikipedia')) refuse(heldBy(r));
    }
    for (const r of stored.filter((x) => x.source === RESEARCH_BOUNDARY_SOURCE && !named.has(Number(x.volume)))) refuse(`a research row stands at v${r.volume} (${range(Number(r.chapter_start), num(r.chapter_end))}), a volume the table does not name; this writer deletes nothing`);
    if (t.refused.length) continue;
    const byVol = new Map(stored.map((r) => [Number(r.volume), r]));
    for (const v of ruled) {
      const r = byVol.get(v.volume);
      if (!r) { rows.push({ manga_anilist_id: id, volume: v.volume, action: 'new', set: { manga_anilist_id: id, volume: v.volume, chapter_start: v.start, chapter_end: v.end, source: RESEARCH_BOUNDARY_SOURCE, source_page: page! }, expect: null }); continue; }
      if (Number(r.chapter_start) === v.start && num(r.chapter_end) === v.end) { standing.push(`${e.seriesId} v${v.volume}: ${range(v.start, v.end)} stands (research)`); continue; }
      rows.push({ manga_anilist_id: id, volume: v.volume, action: 'replaced', set: { chapter_start: v.start, chapter_end: v.end, source_page: page! }, expect: { chapter_start: r.chapter_start, chapter_end: r.chapter_end, source: r.source, source_page: r.source_page } });
    }
  }
  return { tables, rows, standing, refused, changes: rows.length, hash: volumeTableHash(rows) };
}

/** what --expect-plan holds: every row's action, its values set and its values read */
export const volumeTableHash = (rows: readonly VolumeRowPlan[]): string =>
  createHash('sha256').update(JSON.stringify([...rows].sort((a, b) => a.manga_anilist_id - b.manga_anilist_id || a.volume - b.volume).map((r) => [r.manga_anilist_id, r.volume, r.action, r.set, r.expect]))).digest('hex').slice(0, 12);

/** the flags a dry run prints for its apply line; null while anything is refused */
export const volumeTableFlags = (plan: VolumeTablePlan): string | null => (plan.refused.length ? null : `--apply --expect-rows ${plan.changes} --expect-plan ${plan.hash}`);

/** the event script's flags: --dry-run, or --apply --expect-rows N --expect-plan H; anything else refused by name */
export function volumeTableMode(argv: readonly string[]): { mode: 'dry' } | { mode: 'apply'; expectRows: number; expectPlan: string } | { refused: string } {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (dry === apply) return { refused: 'give exactly one of --dry-run (writes nothing) and --apply --expect-rows N --expect-plan H' };
  if (dry) return { mode: 'dry' };
  const after = (flag: string) => { const i = argv.indexOf(flag); return i >= 0 ? argv[i + 1] : undefined; };
  const n = after('--expect-rows'), h = after('--expect-plan');
  if (!n || !/^(?:0|[1-9]\d*)$/.test(n)) return { refused: '--apply needs --expect-rows N, the dry run\'s row count' };
  if (!h || !/^[0-9a-f]{12}$/.test(h)) return { refused: '--apply needs --expect-plan H, the dry run\'s hash' };
  return { mode: 'apply', expectRows: Number(n), expectPlan: h };
}

/** the dry run's lines: each manga's stored rows first, then each ruled volume and what the plan does with it */
export function volumeTableLines(plan: VolumeTablePlan): string[] {
  const out: string[] = [];
  for (const t of plan.tables) {
    out.push(`${t.key} (${t.series.join(', ') || 'no series'}; ${t.closed ? 'closed' : 'running'}, N35 total ${t.total ?? 'unknown'}${t.patch ? '; a patch' : ''})`);
    out.push(`  stored: ${t.stored.length ? t.stored.map((r) => `v${r.volume} ${range(Number(r.chapter_start), num(r.chapter_end))} ${r.source}`).join(' · ') : 'no row'}`);
    for (const v of t.ruled) {
      const r = plan.rows.find((x) => x.manga_anilist_id === t.manga_anilist_id && x.volume === v.volume);
      const s = t.stored.find((x) => Number(x.volume) === v.volume);
      const was = s ? `${range(Number(s.chapter_start), num(s.chapter_end))} ${s.source}` : 'no row';
      const what = t.refused.length ? 'not planned (refused)' : r?.action === 'new' ? 'NEW' : r?.action === 'replaced' ? 'REPLACED' : 'stands';
      out.push(`  v${v.volume}: ${was} -> ${range(v.start, v.end)} research, ${what}`);
    }
    for (const why of t.refused) out.push(`  REFUSED ${why}`);
  }
  return out;
}

type Answer<T> = PromiseLike<{ data: T | null; error: { message: string } | null }>;
/** a filtered statement: each filter narrows the one statement it builds */
export interface BoundaryFiltered { eq(column: string, value: unknown): BoundaryFiltered; is(column: string, value: null): BoundaryFiltered; select(columns: string): Answer<Record<string, unknown>[]> }
/** a read: filters, then awaited */
export type BoundaryQuery = { eq(column: string, value: unknown): BoundaryQuery } & Answer<Record<string, unknown>[]>;
/** the part of a Supabase client the apply uses */
export interface BoundaryClient {
  from(table: 'volume_boundaries'): {
    /** a plain INSERT (never an upsert): the table's key refuses a row that stands */
    insert(row: Record<string, unknown>): { select(columns: string): Answer<Record<string, unknown>[]> };
    update(set: Record<string, unknown>): BoundaryFiltered;
    select(columns: string): BoundaryQuery;
  };
}
/** the run row (lib/db.ts#startRun and #finishRun in a script): the one type the chapter-rows writer declares */
import type { RunLog } from './episode-chapters-write';
export type { RunLog };

const COLUMNS = 'manga_anilist_id, volume, chapter_start, chapter_end, source, source_page';

/** the apply (the header): held to the dry run's count and hash, one run row, the plan exactly, read back */
export async function applyVolumeTablePlan(o: { client: BoundaryClient; plan: VolumeTablePlan; expectRows: number; expectPlan: string; run: RunLog; note: string; log: (s: string) => void }): Promise<number> {
  const { plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} refused: rule them and dry-run again. Nothing written`);
  if (plan.changes !== o.expectRows || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.changes} rows, ${plan.hash}; the run expected ${o.expectRows}, ${o.expectPlan}. Dry-run again. Nothing written`);
  const counters = (changed: number) => ({ fetched: plan.tables.reduce((n, t) => n + t.stored.length, 0), unchanged: plan.standing.length, changed, flagged: 0 });
  const runId = await o.run.start();
  const done: string[] = [];
  const stop = async (what: string): Promise<never> => {
    const words = `${what}. Already written: ${done.length ? done.join(', ') : 'nothing'}`;
    await o.run.finish(runId, 'error', counters(done.length), `${o.note}: ${words}`);
    throw new Error(words);
  };
  const at = (r: VolumeRowPlan) => `manga:${r.manga_anilist_id} v${r.volume}`;
  for (const r of plan.rows) {
    if (r.action === 'new') {
      const { data, error } = await o.client.from('volume_boundaries').insert(r.set).select('manga_anilist_id, volume');
      if (error || !data || data.length !== 1) {
        const { data: now } = await o.client.from('volume_boundaries').select(COLUMNS).eq('manga_anilist_id', r.manga_anilist_id).eq('volume', r.volume);
        await stop(`${at(r)}: the INSERT was refused${error ? ` (${error.message})` : ''}. Planned ${JSON.stringify(r.set)}; stored now ${JSON.stringify(now?.[0] ?? null)}. Nothing written there`);
      }
    } else {
      let f = o.client.from('volume_boundaries').update(r.set).eq('manga_anilist_id', r.manga_anilist_id).eq('volume', r.volume);
      for (const [c, v] of Object.entries(r.expect)) f = v === null ? f.is(c, null) : f.eq(c, v);
      const { data, error } = await f.select('manga_anilist_id, volume');
      if (error || !data || data.length !== 1) {
        const { data: now } = await o.client.from('volume_boundaries').select(COLUMNS).eq('manga_anilist_id', r.manga_anilist_id).eq('volume', r.volume);
        await stop(`${at(r)}: the row is not what the plan read${error ? ` (${error.message})` : ''}. Planned against ${JSON.stringify(r.expect)}; stored now ${JSON.stringify(now?.[0] ?? null)}. Nothing written there`);
      }
    }
    done.push(`${at(r)} ${r.action}`);
    o.log(`  wrote ${at(r)}: ${range(r.set.chapter_start, r.set.chapter_end)} (${r.action})`);
  }
  // the read back: every planned row stands at exactly its planned values
  for (const id of [...new Set(plan.rows.map((r) => r.manga_anilist_id))]) {
    const { data, error } = await o.client.from('volume_boundaries').select(COLUMNS).eq('manga_anilist_id', id);
    if (error) await stop(`manga:${id} read back: ${error.message}`);
    for (const r of plan.rows.filter((x) => x.manga_anilist_id === id)) {
      const b = (data ?? []).find((x) => Number(x.volume) === r.volume);
      const holds = b && Number(b.chapter_start) === r.set.chapter_start && num(b.chapter_end as number | null) === r.set.chapter_end && b.source === RESEARCH_BOUNDARY_SOURCE && b.source_page === r.set.source_page;
      if (!holds) await stop(`${at(r)}: read back after the write, ${JSON.stringify(b ?? null)}; planned ${JSON.stringify(r.set)}`);
    }
  }
  await o.run.finish(runId, 'ok', counters(done.length), o.note);
  return done.length;
}

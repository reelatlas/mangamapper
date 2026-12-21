// THE REPAIR OF THE ROWS RULES.md LINE 22 NAMES (RM78 step 4, docs/restructure/2026-12-20-rm78-step4/RULES.md line 22:
// "Two neighboring episodes that share a chapter each hold a part of it; a row that says whole there is put right";
// Sean's yes of 2026-12-20 to the dry run's call 6; P2, P8). Over the census class's own rows
// (lib/census-checks.ts#neighborsShareWholeOf, neighbors_share_whole), one pure planner (planNeighborShareRepairs):
//   - a row stored `whole` whose other side's story row of the chapter says `part`: the neighbor's own row is the
//     evidence the chapter is split, so the row is rewritten `partially_adapted` with certainty `worked_out`, every
//     other column as stored. Its position's whole list is re-sent as stored with that row changed (two rows where
//     the episode both starts and ends on a shared chapter), its `read_from` sources carried exactly as stored, so the
//     one row writer (lib/episode-chapters-write.ts#planWrite / applyPlan, replace_episode_chapters) removes none;
//   - left for research, with the reason (there the stored edge may be the wrong fact, and a guess is not a repair):
//     a `whole` row whose other side holds it whole too (`both_whole`), a `whole` row whose other side has no story row
//     of it (`other_no_row`), and a `shortened` row (`shortened`);
//   - left as the writer would refuse it (never weakened here, P8): a position whose list the writer's own checks
//     refuse (listFaults: a list with sources whose rows have two writers, …), whose replacement P8 refuses (a
//     derivation writer's rows over a research writer's, planLists#refusedByP8), or whose rewrite would leave a row
//     re-shown over a part (reshownFaults); and a listed row with no stored row to match (`no_stored_row`).
// Pure: no read, no write, no clock. Converges: a rewritten row is no longer whole, so the class no longer lists it and
// a second plan rewrites nothing.
import type { NeighborShareWhole } from './census-checks';
import { isStoryRow } from './episode-edges';
import { READ_FROM_ENTRY_KEYS, type ReadFromEntry, type StoredEpisodeChapterRow } from './episode-chapters';
import { listFaults, planLists, positionKey, type HeldReadFrom, type HeldRow, type PositionList } from './episode-chapters-write';

export type ShareRepairLeftReason = 'both_whole' | 'other_no_row' | 'shortened' | 'no_stored_row' | 'writer_list_fault' | 'writer_p8' | 'writer_reshown';
/** the words each reason is said in */
export const SHARE_REPAIR_LEFT_WORDS: Readonly<Record<ShareRepairLeftReason, string>> = {
  both_whole: 'left for research: the neighbor holds the chapter whole too, so which side is wrong (or whether the stored edge is) is a fact to read, not a guess',
  other_no_row: 'left for research: the neighbor has no story row of the chapter, so nothing stored says it is split',
  shortened: 'left for research: a shortened chapter is the whole chapter told with cuts (RULES.md line 20); whether it is split is a fact to read',
  no_stored_row: 'left: no stored row of the position matches the listed one (read again)',
  writer_list_fault: 'left: the one row writer refuses the list (its own checks, never weakened here)',
  writer_p8: 'left: P8 refuses the replacement (a derivation writer\'s rows over a research writer\'s); never weakened here',
  writer_reshown: 'left: the rewrite would leave a row re-shown over a part (the writer refuses it); never weakened here',
};
/** one row the repair rewrites */
export type ShareRepairRow = { id: number; seq: number; chapter: number; unit: 'ch' | 'vol'; side: NeighborShareWhole['side']; other_episode: number; written_by: string; certainty: string };
/** one position's list re-sent, and the rows in it that change */
export type ShareRepairList = { list: PositionList; rewritten: ShareRepairRow[] };
export type ShareRepairLeft = { finding: NeighborShareWhole; reason: ShareRepairLeftReason; detail: string | null };
export type ShareRepairPlan = {
  lists: ShareRepairList[];
  left: ShareRepairLeft[];
  counts: { positions: number; rows: number } & Record<ShareRepairLeftReason, number>;
};

/** the extent and certainty a rewritten row is given */
export const SHARE_REPAIR_SET = { extent: 'partially_adapted', certainty: 'worked_out' } as const;

const unitOf = (r: HeldRow, unit: 'ch' | 'vol'): number | null => {
  if (r.work != null && String(r.work).trim() !== '') return null; // another work's row names no unit of the series
  const v = unit === 'vol' ? r.volume : r.chapter;
  return v == null || !Number.isFinite(Number(v)) ? null : Number(v);
};
const sameNumber = (a: number | null, b: number) => a != null && Math.round((a - b) * 1000) === 0;
const stripId = (r: HeldRow): StoredEpisodeChapterRow => { const { id: _id, ...rest } = r; void _id; return rest; };
const entryOf = (s: HeldReadFrom): ReadFromEntry => Object.fromEntries(READ_FROM_ENTRY_KEYS.map((k) => [k, s[k]])) as ReadFromEntry;

/** the repair, planned (see the head of this file). `findings` the class's rows (neighborsShareWholeOf); `rows` every
 * stored row of the series they name, by series then episode (lib/walk-input.ts#readWalkInput's chapterRows); `readFrom`
 * the stored sources of those series (episode-chapters-write.ts#readStoredReadFrom). Lists in the findings' order */
export function planNeighborShareRepairs(findings: readonly NeighborShareWhole[], rows: ReadonlyMap<string, ReadonlyMap<number, readonly HeldRow[]>>, readFrom: readonly HeldReadFrom[]): ShareRepairPlan {
  const left: ShareRepairLeft[] = [];
  const leave = (finding: NeighborShareWhole, reason: ShareRepairLeftReason, detail: string | null = null) => left.push({ finding, reason, detail });
  // (1) the four shapes; the one written is a whole row whose neighbor's row says a part
  const wanted = new Map<string, { series_id: string; episode: number; items: { finding: NeighborShareWhole; row: HeldRow }[] }>();
  for (const f of findings) {
    if (f.extent === 'shortened') { leave(f, 'shortened'); continue; }
    if (f.other_says === 'whole') { leave(f, 'both_whole'); continue; }
    if (f.other_says === 'no row') { leave(f, 'other_no_row'); continue; }
    const held = rows.get(f.series_id)?.get(f.episode) ?? [];
    const matches = held.filter((r) => r.extent === 'whole' && sameNumber(unitOf(r, f.unit), f.chapter)
      && isStoryRow({ unit: unitOf(r, f.unit), extent: r.extent, reshown: !!r.reshown, story_weight: r.story_weight ?? null }));
    if (!matches.length) { leave(f, 'no_stored_row'); continue; }
    const k = `${f.series_id}#${f.episode}`;
    const w = wanted.get(k) ?? { series_id: f.series_id, episode: f.episode, items: [] };
    for (const row of matches) if (!w.items.some((x) => x.row.id === row.id)) w.items.push({ finding: f, row });
    wanted.set(k, w);
  }
  // (2) each position's list as stored, the listed rows changed, its sources carried as stored; the writer's own checks
  const lists: ShareRepairList[] = [];
  for (const w of wanted.values()) {
    const seriesRows = [...(rows.get(w.series_id)?.values() ?? [])].flat();
    const held = [...(rows.get(w.series_id)?.get(w.episode) ?? [])].sort((a, b) => a.seq - b.seq);
    const changed = new Set(w.items.map((x) => x.row.id));
    const position = { series_id: w.series_id, episode: w.episode, watch_position: null };
    const sources = readFrom.filter((s) => positionKey(s) === positionKey(position)).sort((a, b) => a.id - b.id);
    const list: PositionList = {
      ...position,
      rows: held.map((r) => (changed.has(r.id) ? { ...stripId(r), ...SHARE_REPAIR_SET } : stripId(r))),
      ...(sources.length ? { read_from: sources.map(entryOf) } : {}),
    };
    const faults = listFaults([list]);
    const leaveAll = (reason: ShareRepairLeftReason, detail: string) => { for (const x of w.items) leave(x.finding, reason, detail); };
    if (faults.length) { leaveAll('writer_list_fault', faults.join('; ')); continue; }
    const p = planLists([list], seriesRows, sources);
    if (p.refusedByP8.length) { leaveAll('writer_p8', `the position's stored rows are written by ${[...new Set(held.map((r) => r.written_by))].join(', ')}`); continue; }
    if (p.reshownOverAPart.length) { leaveAll('writer_reshown', p.reshownOverAPart.join('; ')); continue; }
    lists.push({
      list,
      rewritten: w.items.map(({ finding: f, row }) => ({ id: row.id, seq: row.seq, chapter: f.chapter, unit: f.unit, side: f.side, other_episode: f.other_episode, written_by: row.written_by, certainty: row.certainty }))
        .sort((a, b) => a.seq - b.seq),
    });
  }
  const counts = { positions: lists.length, rows: lists.reduce((n, l) => n + l.rewritten.length, 0), both_whole: 0, other_no_row: 0, shortened: 0, no_stored_row: 0, writer_list_fault: 0, writer_p8: 0, writer_reshown: 0 };
  for (const l of left) counts[l.reason]++;
  return { lists, left, counts };
}

/** the rows a repair rewrites, counted by who wrote them and their certainty as stored: `afg · derived` → n */
export function rewrittenByOwner(plan: ShareRepairPlan): Map<string, number> {
  const out = new Map<string, number>();
  for (const r of plan.lists.flatMap((l) => l.rewritten)) out.set(`${r.written_by} · ${r.certainty}`, (out.get(`${r.written_by} · ${r.certainty}`) ?? 0) + 1);
  return new Map([...out].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
}

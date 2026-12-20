// P24 (amended 2026-12-19, RM81 wave 1): a ruling keyed on a ROW'S IDENTITY (a component's AniList id, a related work's
// AniList id, a watch-order position, an episode number) that matches no row of its series today is dead weight: it
// asserts nothing now and would silently re-apply if a row with that key ever came back. Every audit that met such a map
// asked one way only ("is this row in the map?", `if (row && …)`), so an entry naming no row fell silent:
// reviewed-specials held attack-on-titan:165790 ("365 Days to the Wedding", no component of the series) for four months
// (scripts/ingest/research/rm81/verify/attack-on-titan-b.md ▸ "The suggested check"). Written once for every map of the
// kind (P9): ROW_KEYED_MAPS names each map and the rows it is matched against; rulingOrphans is the pure match. The
// census lists, never deletes (P24: the session retires an entry with its reason, or the row is restored).
//
// Not here, on purpose: maps keyed by series alone; maps whose entries CREATE their rows (minted-grids, structure's
// extras: a missing row there is ruling_violation, the healer's debt); structure's span overrides (already
// ruling_violation when no component carries the id); maps keyed on a work that is not a row of a series (discovery's
// candidates, source-chains' and volume-tables' manga ids). The related-works map is matched by the same function in
// audit-discovery.ts under its own class, related_work_ruling_orphan (I45), so one orphan is never listed twice.
import { ENTRIES as REVIEWED_SPECIALS } from './rulings/reviewed-specials';
import { OVERRIDE_CHAINS } from './rulings/override-chains';
import { ENTRIES as WATCH_ORDER_RULINGS } from './rulings/watch-order-labels';
import { ENTRIES as RELATED_WORK_ENTRIES } from './rulings/related-works';
import { EPISODE_TYPE_OVERRIDES } from './rulings/episode-types';
import { EPISODE_TITLE_OVERRIDES } from './rulings/episode-titles';
import { AIR_DATE_OVERRIDES } from './rulings/air-dates';
import { FORMAT_OVERRIDES } from './rulings/format-overrides';
import { ANCHOR_SUPPRESSED } from './rulings/anchor-suppressed';
import { AIRDATE_ORDER_ACK } from './rulings/air-date-order';
import { AIR_DATE_WINDOW_ACK } from './rulings/air-date-window';
import { STANDING_ANNOTATIONS } from './rulings/standing-annotations';
import { ENTRIES as RETIRED_ANNOTATION_ENTRIES } from './rulings/retired-annotations';
import { CURATED_CONTINUES } from './rulings/curated-continues';
import { RULED_CORRESPONDENCE } from './rulings/correspondence';

/** the kind of row a map's key names */
export type RowSpace = 'component' | 'related_work' | 'watch_position' | 'episode';

/** the stored column each space is matched against (every row of the table, read whole) */
export const ROW_SPACE_COLUMN: Record<RowSpace, string> = {
  component: 'series_components.anilist_id',
  related_work: 'watch_order_entries.anilist_id',
  watch_position: 'watch_order_entries.position',
  episode: 'episodes.number',
};

const SPACE_NOUN: Record<RowSpace, string> = { component: 'component', related_work: 'related work', watch_position: 'watch-order position', episode: 'episode' };

export type RowKeyedEntry = { seriesId: string; key: number };
/** a ruling map keyed on a row's identity: its file under lib/rulings/, the space its key names, and every (series, key) it holds */
export type RowKeyedMap = { map: string; space: RowSpace; entries: RowKeyedEntry[]; keyedBy?: 'afl_slug' };

/** per space: series id → the keys its rows hold today */
export type RowIndex = Record<RowSpace, Map<string, Set<number>>>;

export type RulingOrphan = { map: string; space: RowSpace; seriesId: string; keys: number[]; seriesHasRows: boolean };

const fromRecord = (rec: Record<string, Record<number, unknown>>): RowKeyedEntry[] =>
  Object.entries(rec).flatMap(([seriesId, byKey]) => Object.keys(byKey).map((k) => ({ seriesId, key: Number(k) })));
const fromLists = (rec: Record<string, readonly number[] | 'all'>): RowKeyedEntry[] =>
  Object.entries(rec).flatMap(([seriesId, list]) => (list === 'all' ? [] : list.map((key) => ({ seriesId, key }))));

/** the related-works map, matched in audit-discovery.ts (related_work_ruling_orphan) */
export const RELATED_WORKS_KEYED: RowKeyedMap = {
  map: 'related-works',
  space: 'related_work',
  entries: RELATED_WORK_ENTRIES.map((e) => ({ seriesId: e.seriesId, key: e.value.anilistId })),
};

/** every other ruling map keyed on a row's identity: the class ruling_row_orphan (audit-ui-truth.ts) */
export const ROW_KEYED_MAPS: RowKeyedMap[] = [
  { map: 'reviewed-specials', space: 'component', entries: REVIEWED_SPECIALS.map((e) => ({ seriesId: e.seriesId, key: e.value })) },
  { map: 'override-chains', space: 'component', keyedBy: 'afl_slug', entries: Object.entries(OVERRIDE_CHAINS).flatMap(([seriesId, c]) => [...c.ids, ...(c.extras ?? []).map((x) => x.id)].map((key) => ({ seriesId, key }))) },
  // an entry naming its work by AniList id is keyed on the id (the position is then an attribute of the row, I45); one without, on its position
  { map: 'watch-order-labels', space: 'related_work', entries: WATCH_ORDER_RULINGS.filter((e) => e.value.record?.anilistId != null).map((e) => ({ seriesId: e.seriesId, key: e.value.record!.anilistId! })) },
  { map: 'watch-order-labels', space: 'watch_position', entries: WATCH_ORDER_RULINGS.filter((e) => e.value.record?.anilistId == null).map((e) => ({ seriesId: e.seriesId, key: e.value.position })) },
  { map: 'episode-types', space: 'episode', entries: fromRecord(EPISODE_TYPE_OVERRIDES) },
  { map: 'episode-titles', space: 'episode', entries: fromRecord(EPISODE_TITLE_OVERRIDES) },
  { map: 'air-dates', space: 'episode', entries: fromRecord(AIR_DATE_OVERRIDES) },
  { map: 'format-overrides', space: 'episode', entries: fromRecord(FORMAT_OVERRIDES) },
  { map: 'anchor-suppressed', space: 'episode', entries: fromLists(ANCHOR_SUPPRESSED) },
  { map: 'air-date-order', space: 'episode', entries: fromLists(AIRDATE_ORDER_ACK) },
  { map: 'air-date-window', space: 'episode', entries: fromLists(AIR_DATE_WINDOW_ACK) },
  { map: 'standing-annotations', space: 'episode', entries: Object.entries(STANDING_ANNOTATIONS).flatMap(([seriesId, list]) => list.flatMap((a) => a.episodes.map((key) => ({ seriesId, key })))) },
  { map: 'retired-annotations', space: 'episode', entries: RETIRED_ANNOTATION_ENTRIES.flatMap((e) => e.value.episodes.map((key) => ({ seriesId: e.seriesId, key }))) },
  { map: 'curated-continues', space: 'episode', entries: fromRecord(CURATED_CONTINUES) },
  { map: 'correspondence', space: 'episode', entries: Object.entries(RULED_CORRESPONDENCE).flatMap(([seriesId, rows]) => rows.filter((r) => r.episode != null).map((r) => ({ seriesId, key: r.episode! }))) },
];

/** an index of the rows held today, from (series, key) pairs; a null key is no row of the space */
export const rowIndex = (rows: Partial<Record<RowSpace, { seriesId: string; key: number | null | undefined }[]>>): RowIndex => {
  const out = { component: new Map(), related_work: new Map(), watch_position: new Map(), episode: new Map() } as RowIndex;
  for (const space of Object.keys(out) as RowSpace[]) {
    for (const r of rows[space] ?? []) {
      if (r.key == null) continue;
      if (!out[space].has(r.seriesId)) out[space].set(r.seriesId, new Set());
      out[space].get(r.seriesId)!.add(Number(r.key));
    }
  }
  return out;
};

/** every (map, series) whose entries name keys no row of the series holds; keys sorted, each once; maps and series in their given order.
 * A map keyed by the AFL page's slug (`keyedBy: 'afl_slug'`: override-chains, which stitch.ts looks up by slug) is read through
 * `seriesOfSlug`; a slug no series holds is listed under the slug, as a series with no such row */
export const rulingOrphans = (maps: readonly RowKeyedMap[], rows: RowIndex, seriesOfSlug: ReadonlyMap<string, string> = new Map()): RulingOrphan[] => {
  const out: RulingOrphan[] = [];
  for (const m of maps) {
    const bySeries = new Map<string, Set<number>>();
    for (const e0 of m.entries) {
      const e = m.keyedBy === 'afl_slug' ? { ...e0, seriesId: seriesOfSlug.get(e0.seriesId) ?? e0.seriesId } : e0;
      if (rows[m.space].get(e.seriesId)?.has(e.key)) continue;
      if (!bySeries.has(e.seriesId)) bySeries.set(e.seriesId, new Set());
      bySeries.get(e.seriesId)!.add(e.key);
    }
    for (const [seriesId, keys] of bySeries) out.push({ map: m.map, space: m.space, seriesId, keys: [...keys].sort((a, b) => a - b), seriesHasRows: (rows[m.space].get(seriesId)?.size ?? 0) > 0 });
  }
  return out;
};

/** keys as runs: 3, 5-7, 12.5 (a run is consecutive integers) */
export const keyRuns = (keys: readonly number[]): string => {
  const parts: string[] = [];
  for (let i = 0; i < keys.length; ) {
    let j = i;
    while (Number.isInteger(keys[j]) && j + 1 < keys.length && keys[j + 1] === keys[j] + 1) j++;
    parts.push(j > i ? `${keys[i]}-${keys[j]}` : String(keys[i]));
    i = j + 1;
  }
  return parts.join(', ');
};

/** the census line: the series first (the census reads its id off the front), then the map, the keys and the column */
export const rulingOrphanLine = (o: RulingOrphan): string =>
  `${o.seriesId}: lib/rulings/${o.map}.ts names ${o.keys.length} ${SPACE_NOUN[o.space]}${o.keys.length === 1 ? '' : 's'} no row of the series holds (${keyRuns(o.keys)}; ${ROW_SPACE_COLUMN[o.space]}${o.seriesHasRows ? '' : ', and the series holds no such row at all'}) — retire the entry with its reason or restore the row (P24)`;

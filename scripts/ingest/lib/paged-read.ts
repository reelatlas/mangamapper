// RM102 (2026-12-20) — a paged read holds a stable order, or it is not a read.
// Postgres promises no order without ORDER BY, and none across two statements: a table read page by page with
// `range` and no unique order can hand the same row to two pages and another row to none, at the right total, so
// P32's count check passes. Met at RM101's edge repair: a read of episode_chapters filtered by a list of series
// came back with cardcaptor-sakura 9's rows missing and others twice (docs/LEARNINGS.md, 2026-12-20).
// The mechanism: every paged read ends its ORDER BY with the table's primary key (a caller's own order leads, the
// key breaks its ties), and a walk whose rows carry the key refuses a key read twice. A table with no key here is
// refused before the first page: the map is the list of tables the reader may page.
// What it does not prove: that the table held still. A row written between two pages can still be missed or doubled
// by a writer running beside the read; the count check and the repeat check catch what they can see.

/** each public table's primary key, in key order (pg_index, read 2026-12-20). A migration that makes a table or
 *  moves a key changes this map in the same commit; `supabase/tests` holds no copy. */
export const TABLE_KEYS: Readonly<Record<string, readonly string[]>> = {
  anime_progress: ['id'],
  chapter_anchors: ['series_id', 'episode'],
  episode_annotations: ['series_id', 'episode', 'kind'],
  episode_chapters: ['id'],
  episode_chapters_read_from: ['id'],
  episode_correspondence: ['id'],
  episodes: ['series_id', 'number'],
  franchises: ['id'],
  ingest_afg_pages: ['slug'],
  ingest_afl_shows: ['slug'],
  ingest_anilist_media: ['anilist_id'],
  ingest_anilist_rankings: ['list', 'snapshot', 'anilist_id'],
  ingest_flags: ['id'],
  ingest_fractionals: ['series_id', 'position'],
  ingest_mangaupdates: ['manga_anilist_id'],
  ingest_resolve_holds: ['afl_slug'],
  ingest_runs: ['id'],
  ingest_wikipedia_chapters: ['page_title'],
  manga_reader_sites: ['id'],
  profiles: ['id'],
  related_work_external_ids: ['source', 'external_id'],
  series: ['id'],
  series_arcs: ['series_id', 'ordinal'],
  series_components: ['series_id', 'anilist_id'],
  series_external_ids: ['source', 'external_id'],
  series_ledger: ['id'],
  series_relations: ['from_series', 'to_series', 'kind'],
  series_scopes: ['series_id'],
  source_map: ['afl_slug'],
  volume_boundaries: ['manga_anilist_id', 'volume'],
  watch_order_entries: ['series_id', 'position'],
};

/** the key a paged read of `table` orders by last; throws for a table the map does not hold */
export function tableKey(table: string): readonly string[] {
  const key = TABLE_KEYS[table];
  if (!key) throw new Error(`selectAll(${table}): no primary key registered in lib/paged-read.ts#TABLE_KEYS — a paged read with no unique order can miss a row and read another twice (RM102)`);
  return key;
}

export type Page<T> = { data: T[] | null; error: { message: string } | null; count?: number | null };

/** walks `page(from, to, first)` until a short page. Completeness is an outcome (P32): the first page asks the exact
 *  count and the walk throws when it read another number; and where every row carries the table's key, a key read
 *  twice throws (RM102: two pages cut from two different orders). A select that leaves a key column out is not
 *  checked for repeats; its order still ends in the key. `countRequired` (RM103): a first page that comes back with no
 *  count is refused, since then nothing proves the walk whole; without it, such a walk is returned unchecked. */
export async function walkPages<T>(table: string, key: readonly string[], page: (from: number, to: number, first: boolean) => PromiseLike<Page<T>>, pageSize = 1000, options: { countRequired?: boolean } = {}): Promise<T[]> {
  const out: T[] = [];
  const seen = new Set<string>();
  let expected: number | null = null;
  for (let from = 0; ; from += pageSize) {
    const { data, error, count } = await page(from, from + pageSize - 1, from === 0);
    if (error) throw new Error(`selectAll(${table}): ${error.message}`);
    if (from === 0 && typeof count === 'number') expected = count;
    if (from === 0 && expected == null && options.countRequired) throw new Error(`selectAll(${table}): the server gave no count, so the walk cannot be proven whole (P32)`);
    for (const row of data ?? []) {
      const r = row as Record<string, unknown> | null;
      if (r && typeof r === 'object' && key.every((c) => Object.prototype.hasOwnProperty.call(r, c))) {
        const id = JSON.stringify(key.map((c) => r[c]));
        if (seen.has(id)) throw new Error(`selectAll(${table}): the row ${key.join(', ')} = ${id} was read twice — the pages were cut from different orders (RM102)`);
        seen.add(id);
      }
      out.push(row);
    }
    if (!data || data.length < pageSize) break;
  }
  if (expected != null && out.length !== expected) {
    throw new Error(`selectAll(${table}): walk incomplete — ${out.length} rows read, server count ${expected} (P32)`);
  }
  return out;
}

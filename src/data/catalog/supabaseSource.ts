import { supabase } from '@/integrations/supabase/client';
import {
  SERIES_COLS,
  toAnimeSeries,
  toEpisodes,
  type AnchorRow,
  type Boundary,
  type EpisodeRow,
  type SeriesRow,
  type WatchOrderRow,
  buildMapping,
  type AnnotationRow } from './assemble';
import type { CatalogSource, ListOptions } from './source';

// The real catalog: canonical tables filled by scripts/ingest/ (AFL episode
// types + AniList metadata + AFG chapter anchors — docs/data-pipeline.md).
// The app reads ONLY this database; external APIs never appear on a user path.

// PostgREST caps selects at 1000 rows; long runs (One Piece) need paging.
// RM102 / RM103: a paged read's order is unique for the rows it selects, or a
// row can land on two pages and another on none at the right total. Each loop
// here filters to one series, so its order ends on the rest of the table's
// primary key (the ingest side's map: scripts/ingest/lib/paged-read.ts#TABLE_KEYS,
// not imported into the browser bundle): episodes (series_id, number),
// chapter_anchors (series_id, episode), episode_annotations (series_id, episode, kind).
async function allEpisodes(seriesId: string): Promise<EpisodeRow[]> {
  const out: EpisodeRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('episodes')
      .select('number, title, type, air_date, format')
      .eq('series_id', seriesId)
      .order('number')
      .range(from, from + 999);
    if (error) throw error;
    out.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function allAnchors(seriesId: string): Promise<AnchorRow[]> {
  const out: AnchorRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('chapter_anchors')
      .select('episode, volume, chapter, start_chapter')
      .eq('series_id', seriesId)
      .order('episode')
      .range(from, from + 999);
    if (error) throw error;
    out.push(...((data ?? []) as AnchorRow[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

// T26: adopted / side_source annotations mark canon rows with no source
// counterpart — the display needs them to keep the honest dash.
async function allAnnotations(seriesId: string): Promise<AnnotationRow[]> {
  const out: AnnotationRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from('episode_annotations')
      .select('episode, kind')
      .eq('series_id', seriesId)
      .order('episode')
      .order('kind') // the key's last column: one episode holds an annotation of each kind (RM103)
      .range(from, from + 999);
    if (error) throw error;
    out.push(...((data ?? []) as AnnotationRow[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

async function fetchSeriesRow(id: string): Promise<SeriesRow | null> {
  const { data, error } = await supabase.from('series').select(SERIES_COLS).eq('id', id).maybeSingle();
  if (error) throw error;
  return (data as SeriesRow | null) ?? null;
}

// Volume boundaries ride into the card so every chapter->volume readout
// prefers real print boundaries (docs/data-pipeline.md §10). Lost in the
// 2026-08-23 assemble.ts split (the verifier imports assemble.ts, so the
// browser wrapper was never exercised) — restored 2026-08-23.
async function allBoundaries(mangaId: number | null): Promise<Boundary[]> {
  if (!mangaId) return [];
  const { data, error } = await supabase
    .from('volume_boundaries')
    .select('volume, chapter_start, chapter_end')
    .eq('manga_anilist_id', mangaId)
    .order('volume');
  if (error) throw error;
  return (data ?? []) as Boundary[];
}

// Surfaced watch-order entries (Sean 2026-08-24): order-only specials with a
// ruled display_label render inside the episode table ("170+1")
async function allWatchOrder(seriesId: string): Promise<WatchOrderRow[]> {
  const { data, error } = await supabase
    .from('watch_order_entries')
    .select('position, title, air_date, kind, display_label, chapter, volume, chapters_adapted')
    .eq('series_id', seriesId)
    .not('display_label', 'is', null) // N31 / I45: only RULED (labeled) entries reach the page; the related-works ledger stays data-side
    .order('position');
  if (error) throw error;
  return (data ?? []) as WatchOrderRow[];
}

// Same-manga continuation (segment model, Sean 2026-08-24): a sibling entry
// whose scope starts at/inside this entry's scope end continues the story
// (Naruto→Shippuden, Berserk 1997→2016) — the residue between our frontier
// and our scope end is adapted THERE, so it is a handoff, not a manga-only
// tail. Returns the continuation's first chapter, or null.
async function continuationStart(row: SeriesRow): Promise<number | null> {
  if (!row.manga_anilist_id || !row.total_chapters) return null;
  const { data } = await supabase
    .from('series')
    .select('manga_start_chapter')
    .eq('manga_anilist_id', row.manga_anilist_id)
    .neq('id', row.id)
    .not('manga_start_chapter', 'is', null);
  const ourStart = row.manga_start_chapter ?? 1;
  const starts = (data ?? [])
    .map((s) => s.manga_start_chapter as number)
    .filter((st) => st > ourStart && st <= row.total_chapters! + 1);
  return starts.length ? Math.min(...starts) : null;
}

export const supabaseCatalogSource: CatalogSource = {
  async list(options: ListOptions = {}) {
    let q = supabase.from('series').select(SERIES_COLS).eq('visibility', 'public'); // P39: staged seeds never list
    if (options.status && options.status !== 'all') q = q.eq('status', options.status);
    q =
      options.sortBy === 'release_date'
        ? q.order('start_date', { ascending: false, nullsFirst: false })
        : q.order('popularity', { ascending: false });
    if (options.limit) q = q.limit(options.limit);
    const { data, error } = await q;
    if (error) throw error;
    // list stays shallow: episodes load when a card opens (getById/getMapping)
    return ((data ?? []) as SeriesRow[]).map((row, i) => toAnimeSeries(row, i + 1, []));
  },

  async search(query: string) {
    const term = query.trim();
    if (!term) return [];
    const pattern = `%${term.replace(/[%_]/g, '')}%`;
    const { data, error } = await supabase
      .from('series')
      .select(SERIES_COLS)
      .eq('visibility', 'public') // P39
      .ilike('search_text', pattern)
      .order('popularity', { ascending: false })
      .limit(50);
    if (error) throw error;
    return ((data ?? []) as SeriesRow[]).map((row, i) => toAnimeSeries(row, i + 1, []));
  },

  async getById(id: string) {
    const row = await fetchSeriesRow(id);
    if (!row) return null;
    const [eps, anchors, boundaries, watchOrder, annotations] = await Promise.all([
      allEpisodes(id),
      allAnchors(id),
      allBoundaries(row.manga_anilist_id),
      allWatchOrder(id),
      allAnnotations(id),
    ]);
    const { count } = await supabase
      .from('series')
      .select('*', { count: 'exact', head: true })
      .eq('visibility', 'public') // P39: the rank counts what the list shows (RM58 fix 8)
      .gt('popularity', row.popularity);
    return toAnimeSeries(row, (count ?? 0) + 1, toEpisodes(row, eps, anchors, boundaries, annotations), boundaries.length, boundaries, watchOrder);
  },

  async getMapping(id: string) {
    const row = await fetchSeriesRow(id);
    if (!row) return null;
    const [eps, anchors, boundaries, continuationStartCh] = await Promise.all([
      allEpisodes(id),
      allAnchors(id),
      allBoundaries(row.manga_anilist_id),
      continuationStart(row),
    ]);
    return buildMapping(row, eps, anchors, boundaries, continuationStartCh);
  },
};

import type { CatalogSource } from './source';
import { supabaseCatalogSource } from './supabaseSource';

// THE SWAP happened 2026-08-22: the catalog reads our Supabase canonical
// (AFL types + AniList metadata + AFG anchors — docs/data-pipeline.md).
// The mock source that stood here before the swap was deleted 2026-12-08
// (git holds it: src/data/catalog/mockSource.ts).
export const catalog: CatalogSource = supabaseCatalogSource;

export type { CatalogSource, ListOptions, StatusFilter, SortBy } from './source';

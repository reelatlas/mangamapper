// RM78 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md): the words of the table episode_chapters,
// one row a chapter an episode touches. Each list is mirrored by a check of the migration that made the table
// (supabase/migrations/20261215100000_episode_chapters.sql) and held to it, value for value, by
// episode-chapters.test.ts, which also holds the Source and Certainty lists to the labels registry they are taken
// from. Pure: no database import, so a script, a cron and the app read the same lists (P2).

/** how much of the chapter the episode adapts (DESIGN §2; calls 1 and 2: `whole` is shown as the bare number, and
 * "A few pages" is its own extent) */
export const EPISODE_CHAPTER_EXTENTS = ['whole', 'shortened', 'partially_adapted', 'few_pages', 'moved_scene'] as const;
export type EpisodeChapterExtent = (typeof EPISODE_CHAPTER_EXTENTS)[number];

/** who owns the row: the words chapter_anchors.source allows today (chapter_anchors_source_check, 20260825000000).
 * A cron rewrites only the rows it owns (P8) */
export const EPISODE_CHAPTER_WRITERS = ['afg', 'manual', 'wiki', 'mu', 'afg-continua'] as const;
export type EpisodeChapterWriter = (typeof EPISODE_CHAPTER_WRITERS)[number];

/** where the fact was read: the labels registry's Source values (lib/labels/any-value.ts), with scan_reader added
 * (DESIGN §3: a scan reader is a place a fact was read, never an owner). A row may leave it empty where the place of
 * reading is not stored (a `manual` row today) */
export const EPISODE_CHAPTER_SOURCE_KINDS = [
  'anime_filler_list',
  'anime_filler_guide',
  'anilist',
  'mangaupdates',
  'wikipedia',
  'a_fan_wiki',
  'another_site',
  'scan_reader',
] as const;
export type EpisodeChapterSourceKind = (typeof EPISODE_CHAPTER_SOURCE_KINDS)[number];

/** how sure: the labels registry's Certainty values (lib/labels/any-value.ts) */
export const EPISODE_CHAPTER_CERTAINTIES = ['derived', 'worked_out', 'researched', 'ruled'] as const;
export type EpisodeChapterCertainty = (typeof EPISODE_CHAPTER_CERTAINTIES)[number];

const has = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);
export const isEpisodeChapterExtent = (v: unknown): v is EpisodeChapterExtent => has(EPISODE_CHAPTER_EXTENTS, v);
export const isEpisodeChapterWriter = (v: unknown): v is EpisodeChapterWriter => has(EPISODE_CHAPTER_WRITERS, v);
export const isEpisodeChapterSourceKind = (v: unknown): v is EpisodeChapterSourceKind => has(EPISODE_CHAPTER_SOURCE_KINDS, v);
export const isEpisodeChapterCertainty = (v: unknown): v is EpisodeChapterCertainty => has(EPISODE_CHAPTER_CERTAINTIES, v);

/** a row's certainty and place of reading, by the writer of its position, as the labels registry lands
 * chapter_anchors.source: `afg` and `mu` are "Certainty: Derived" on their Source values; `afg-continua` is the same
 * guide's other table, derived the same way; `wiki` is "Certainty: Researched" from a fan wiki; `manual` lands on
 * Researched alone (its Certainty record: "Researched, all of them"), and where it was read is not stored */
export const WRITER_PROVENANCE: Record<EpisodeChapterWriter, { certainty: EpisodeChapterCertainty; sourceKind: EpisodeChapterSourceKind | null }> = {
  afg: { certainty: 'derived', sourceKind: 'anime_filler_guide' },
  'afg-continua': { certainty: 'derived', sourceKind: 'anime_filler_guide' },
  mu: { certainty: 'derived', sourceKind: 'mangaupdates' },
  wiki: { certainty: 'researched', sourceKind: 'a_fan_wiki' },
  manual: { certainty: 'researched', sourceKind: null },
};

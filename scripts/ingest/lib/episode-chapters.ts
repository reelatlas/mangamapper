// RM78 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md): the words of the table episode_chapters,
// one row a chapter an episode touches. Each list is mirrored by a check of the migration that made the table
// (supabase/migrations/20261215100000_episode_chapters.sql) and held to it, value for value, by
// episode-chapters.test.ts, which also holds the Source and Certainty lists to the labels registry they are taken
// from. Pure: no database import, so a script, a cron and the app read the same lists (P2).

/** how much of the chapter the episode adapts (DESIGN §2; call 1: `whole` is shown as the bare number). "A few pages"
 * (`few_pages`, call 2) retired 2026-12-20 with A10's and A47's five pages (RM101; 20261220100000): a piece of story is
 * a part at any size */
export const EPISODE_CHAPTER_EXTENTS = ['whole', 'shortened', 'partially_adapted', 'moved_scene'] as const;
export type EpisodeChapterExtent = (typeof EPISODE_CHAPTER_EXTENTS)[number];

/** what the piece is to the story (the labels registry's Story weight, lib/labels/episode-parts.ts), with `glimpse`
 * added 2026-12-20 (my yes: "glimpse storing it as data"): a brief first showing that does not carry the story (its meaning as ruled the same day, the twelfth sitting), which never sets an
 * episode's START or END (lib/episode-edges.ts). Empty where it is not said (20261220100000) */
export const EPISODE_CHAPTER_STORY_WEIGHTS = ['turning_point', 'main_story', 'side_story', 'glimpse'] as const;
export type EpisodeChapterStoryWeight = (typeof EPISODE_CHAPTER_STORY_WEIGHTS)[number];

/** whether the piece stands in the source's order or out of it, apart from how much of its chapter it is (my ruling of
 * 2026-12-20, RM78 step 4, RULES.md line 23: "moved scene" was the one out-of-place mark, so a whole chapter told out of
 * order could not be said). `out_of_order` is the labels registry's Treated "Out of order" (lib/labels/episode-parts.ts),
 * `in_order` its "In order". Empty where nobody has read it yet, an honest gap, never a default (P6; 20261220200000).
 * A moved scene is out of order by what it is, so a row never says `moved_scene` and `in_order` at once
 * (lib/episode-chapters-write.ts#tableFaults) */
export const EPISODE_CHAPTER_PLACEMENTS = ['in_order', 'out_of_order'] as const;
export type EpisodeChapterPlacement = (typeof EPISODE_CHAPTER_PLACEMENTS)[number];

/** who owns the row: the words chapter_anchors.source allows today (chapter_anchors_source_check, 20260825000000).
 * A cron rewrites only the rows it owns (P8) */
export const EPISODE_CHAPTER_WRITERS = ['afg', 'manual', 'wiki', 'mu', 'afg-continua'] as const;
export type EpisodeChapterWriter = (typeof EPISODE_CHAPTER_WRITERS)[number];

/** where the fact was read: the labels registry's Read from values (lib/labels/any-value.ts), with scan_reader added
 * (DESIGN §3: a scan reader is a place a fact was read, never an owner), and since RM96 the five words of my rulings of
 * 2026-12-17 (calls 76, 77 and 80): licensor, episode_writeup, subtitle_track, my_viewing, stills (an archive's copy is
 * not a kind: it is `archived` beside the kind, on a read-from row). A row may leave it empty where the place of reading
 * is not stored (a `manual` row: a researched row's kinds are its read-from rows, never this column). The same list
 * holds episode_chapters_read_from.kind (20261217100100) */
export const EPISODE_CHAPTER_SOURCE_KINDS = [
  'anime_filler_list',
  'anime_filler_guide',
  'anilist',
  'mangaupdates',
  'wikipedia',
  'a_fan_wiki',
  'another_site',
  'scan_reader',
  'licensor',
  'episode_writeup',
  'subtitle_track',
  'my_viewing',
  'stills',
] as const;
export type EpisodeChapterSourceKind = (typeof EPISODE_CHAPTER_SOURCE_KINDS)[number];

/** how sure: the labels registry's Certainty values (lib/labels/any-value.ts) */
export const EPISODE_CHAPTER_CERTAINTIES = ['derived', 'worked_out', 'researched', 'ruled'] as const;
export type EpisodeChapterCertainty = (typeof EPISODE_CHAPTER_CERTAINTIES)[number];

const has = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);
export const isEpisodeChapterExtent = (v: unknown): v is EpisodeChapterExtent => has(EPISODE_CHAPTER_EXTENTS, v);
export const isEpisodeChapterStoryWeight = (v: unknown): v is EpisodeChapterStoryWeight => has(EPISODE_CHAPTER_STORY_WEIGHTS, v);
export const isEpisodeChapterPlacement = (v: unknown): v is EpisodeChapterPlacement => has(EPISODE_CHAPTER_PLACEMENTS, v);
export const isEpisodeChapterWriter = (v: unknown): v is EpisodeChapterWriter => has(EPISODE_CHAPTER_WRITERS, v);
export const isEpisodeChapterSourceKind = (v: unknown): v is EpisodeChapterSourceKind => has(EPISODE_CHAPTER_SOURCE_KINDS, v);
export const isEpisodeChapterCertainty = (v: unknown): v is EpisodeChapterCertainty => has(EPISODE_CHAPTER_CERTAINTIES, v);

/** `P8`'s two tiers among the writers: a derivation writer's rows are wiped and derived again by contract, so its
 * rows never replace rows a research writer owns (the ledger record's own words name the three; its test holds them) */
export const EPISODE_CHAPTER_DERIVATION_WRITERS = ['afg', 'afg-continua', 'mu'] as const satisfies readonly EpisodeChapterWriter[];
export const EPISODE_CHAPTER_RESEARCH_WRITERS = ['manual', 'wiki'] as const satisfies readonly EpisodeChapterWriter[];
export const isDerivationWriter = (v: unknown): boolean => has(EPISODE_CHAPTER_DERIVATION_WRITERS, v);
export const isResearchWriter = (v: unknown): boolean => has(EPISODE_CHAPTER_RESEARCH_WRITERS, v);

/** the columns of a stored row, in the migration's order: every column of 20261215100000 but the key (`id`) and the
 * times (`created_at`, `updated_at`), then the columns later migrations add, in their order (`story_weight`,
 * 20261220100000; `placement`, 20261220200000); held to the migrations, name for name, by the test */
export const EPISODE_CHAPTER_COLUMNS = [
  'series_id',
  'episode',
  'watch_position',
  'seq',
  'work',
  'volume',
  'chapter',
  'extent',
  'pages_from',
  'pages_to',
  'reshown',
  'first_episode',
  'note',
  'written_by',
  'source_kind',
  'certainty',
  'verdict',
  'story_weight',
  'placement',
] as const;
export type EpisodeChapterColumn = (typeof EPISODE_CHAPTER_COLUMNS)[number];

/** one stored row of episode_chapters, each column with the type it holds (`numeric` and `integer` are numbers; a
 * column without `not null` may be null). The converter's narrower EpisodeChapterRow (lib/episode-chapters-convert.ts)
 * is assignable to it; the writer (lib/episode-chapters-write.ts) takes this one */
export type StoredEpisodeChapterRow = {
  series_id: string;
  episode: number | null;
  watch_position: number | null;
  seq: number;
  work: string | null;
  volume: number | null;
  chapter: number | null;
  extent: EpisodeChapterExtent;
  story_weight: EpisodeChapterStoryWeight | null;
  /** may be left out: left out is not read, written empty (EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY) */
  placement?: EpisodeChapterPlacement | null;
  pages_from: number | null;
  pages_to: number | null;
  reshown: boolean;
  first_episode: number | null;
  note: string | null;
  written_by: EpisodeChapterWriter;
  source_kind: EpisodeChapterSourceKind | null;
  certainty: EpisodeChapterCertainty;
  verdict: string | null;
};

/** each column's kind in the migration and whether it may be empty, held to the migration by the test (and its kind to
 * StoredEpisodeChapterRow by tsc there). The scripts compile without strictNullChecks, so this record, not the type,
 * is what a row is checked against before a write (lib/episode-chapters-write.ts#listFaults) */
export const EPISODE_CHAPTER_COLUMN_KINDS = {
  series_id: { kind: 'text', nullable: false },
  episode: { kind: 'integer', nullable: true },
  watch_position: { kind: 'numeric', nullable: true },
  seq: { kind: 'integer', nullable: false },
  work: { kind: 'text', nullable: true },
  volume: { kind: 'integer', nullable: true },
  chapter: { kind: 'numeric', nullable: true },
  extent: { kind: 'text', nullable: false },
  story_weight: { kind: 'text', nullable: true },
  placement: { kind: 'text', nullable: true },
  pages_from: { kind: 'integer', nullable: true },
  pages_to: { kind: 'integer', nullable: true },
  reshown: { kind: 'boolean', nullable: false },
  first_episode: { kind: 'integer', nullable: true },
  note: { kind: 'text', nullable: true },
  written_by: { kind: 'text', nullable: false },
  source_kind: { kind: 'text', nullable: true },
  certainty: { kind: 'text', nullable: false },
  verdict: { kind: 'text', nullable: true },
} as const satisfies Record<EpisodeChapterColumn, { kind: 'text' | 'integer' | 'numeric' | 'boolean'; nullable: boolean }>;

/** the columns a row may leave out (RM78 step 4, 2026-12-20): left out is not read, and is written empty, the column's
 * honest gap (P6). `placement` (20261220200000) is said only by a reader that has read where a piece stands, so a writer
 * that has not (the converter, a derivation, a reading that does not say it) sends no word of it and the row stays
 * empty. Every other column is named on every row: one left out is refused (columnFault), never taken as empty */
export const EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY = ['placement'] as const satisfies readonly EpisodeChapterColumn[];
const leftOutEmpty = (column: string): boolean => (EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY as readonly string[]).includes(column);

/** a row's value for a column as it is written: a column a row may leave out (EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY)
 * is null where it is left out; every other column is the row's own value */
export function cellOf(row: object, column: EpisodeChapterColumn): unknown {
  const v = (row as Record<string, unknown>)[column];
  return v === undefined && leftOutEmpty(column) ? null : v;
}

/** what is wrong with one value of a row for its column, or null: absent (or undefined) where the column may not be
 * left out (EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY), empty where the column is
 * not null, or not of the column's kind (text a string, integer a whole number, numeric a finite number, boolean a
 * boolean: the string "10.5" is not a chapter) */
export function columnFault(row: Record<string, unknown>, column: EpisodeChapterColumn): string | null {
  const { kind, nullable } = EPISODE_CHAPTER_COLUMN_KINDS[column];
  if (!(column in row) || row[column] === undefined) return leftOutEmpty(column) ? null : 'absent';
  const v = row[column];
  if (v === null) return nullable ? null : 'empty in a column that is not null';
  const ok = kind === 'text' ? typeof v === 'string' : kind === 'integer' ? Number.isInteger(v) : kind === 'numeric' ? typeof v === 'number' && Number.isFinite(v) : typeof v === 'boolean';
  return ok ? null : `${typeof v === 'string' ? JSON.stringify(v) : String(v)} is not ${kind === 'integer' ? 'an integer' : `a ${kind === 'numeric' ? 'finite number' : kind}`}`;
}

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

// ---------------------------------------------------------------------------------------------------------------
// RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): where a researched fact was read, as rows of their own,
// episode_chapters_read_from (20261217100100): one row a source of one position's list, hung from the position (the
// key replace_episode_chapters replaces by), not from a chapter row. Held to the migration by episode-chapters.test.ts.

/** what a source tells: `mapping` it states the episode-to-chapter link itself, `chapters` what the pages hold,
 * `episode` what the episode shows (episode_chapters_read_from_tells_check). Since 20261217100400 a source may say none
 * of them: null is "not said", never a guess (RM96 piece 3, P6) */
export const READ_FROM_TELLS = ['mapping', 'chapters', 'episode'] as const;
export type ReadFromTells = (typeof READ_FROM_TELLS)[number];
export const isReadFromTells = (v: unknown): v is ReadFromTells => has(READ_FROM_TELLS, v);

/** the columns of a stored read-from row, in the migration's order: every column but the key (`id`) and the times */
export const READ_FROM_COLUMNS = [
  'series_id',
  'episode',
  'watch_position',
  'chapter',
  'tells',
  'kind',
  'site',
  'url',
  'archived',
  'read_on',
  'lineage',
  'verdict',
  'written_by',
] as const;
export type ReadFromColumn = (typeof READ_FROM_COLUMNS)[number];
/** the position's three columns: a list or a call names them once, never an entry */
export const READ_FROM_POSITION_COLUMNS = ['series_id', 'episode', 'watch_position'] as const;
/** what one entry of a list's `read_from` names: every column but the position's (the two functions' allowed keys) */
export const READ_FROM_ENTRY_KEYS = READ_FROM_COLUMNS.filter((c) => !(READ_FROM_POSITION_COLUMNS as readonly string[]).includes(c)) as Exclude<ReadFromColumn, (typeof READ_FROM_POSITION_COLUMNS)[number]>[];

/** one stored read-from row. `chapter` is a chapter of the position's rows, of their own type (numeric), null where the
 * source stands for the whole list; `site` the id of a record of the register of hosts (lib/read-from/), never checked
 * against it here; `read_on` a day, `YYYY-MM-DD`; `written_by` the position's rows' writer (P8) */
export type StoredReadFromRow = {
  series_id: string;
  episode: number | null;
  watch_position: number | null;
  chapter: number | null;
  /** null: not said (20261217100400) */
  tells: ReadFromTells | null;
  kind: EpisodeChapterSourceKind;
  site: string | null;
  url: string | null;
  archived: boolean;
  read_on: string | null;
  lineage: string | null;
  verdict: string | null;
  written_by: EpisodeChapterWriter;
};
/** one entry of a list's `read_from`: a stored row less its position */
export type ReadFromEntry = Omit<StoredReadFromRow, (typeof READ_FROM_POSITION_COLUMNS)[number]>;

/** each column's kind in the migration and whether it may be empty, held to the migration by the test */
export const READ_FROM_COLUMN_KINDS = {
  series_id: { kind: 'text', nullable: false },
  episode: { kind: 'integer', nullable: true },
  watch_position: { kind: 'numeric', nullable: true },
  chapter: { kind: 'numeric', nullable: true },
  tells: { kind: 'text', nullable: true }, // since 20261217100400: null is not said
  kind: { kind: 'text', nullable: false },
  site: { kind: 'text', nullable: true },
  url: { kind: 'text', nullable: true },
  archived: { kind: 'boolean', nullable: false },
  read_on: { kind: 'date', nullable: true },
  lineage: { kind: 'text', nullable: true },
  verdict: { kind: 'text', nullable: true },
  written_by: { kind: 'text', nullable: false },
} as const satisfies Record<ReadFromColumn, { kind: 'text' | 'integer' | 'numeric' | 'boolean' | 'date'; nullable: boolean }>;

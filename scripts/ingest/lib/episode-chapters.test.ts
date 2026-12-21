// RM78 step 1: the words of episode_chapters, held to the migration that made the table, check for check, and to the
// labels registry the source_kind and Certainty lists are taken from (read only; the registry is not changed here).
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  EPISODE_CHAPTER_CERTAINTIES,
  EPISODE_CHAPTER_COLUMNS,
  EPISODE_CHAPTER_COLUMN_KINDS,
  EPISODE_CHAPTER_DERIVATION_WRITERS,
  EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY,
  EPISODE_CHAPTER_EXTENTS,
  EPISODE_CHAPTER_PLACEMENTS,
  EPISODE_CHAPTER_STORY_WEIGHTS,
  EPISODE_CHAPTER_RESEARCH_WRITERS,
  EPISODE_CHAPTER_SOURCE_KINDS,
  EPISODE_CHAPTER_WRITERS,
  READ_FROM_COLUMNS,
  READ_FROM_COLUMN_KINDS,
  READ_FROM_ENTRY_KEYS,
  READ_FROM_TELLS,
  WRITER_PROVENANCE,
  cellOf,
  columnFault,
  isEpisodeChapterCertainty,
  isEpisodeChapterExtent,
  isEpisodeChapterPlacement,
  isEpisodeChapterSourceKind,
  isEpisodeChapterWriter,
  isReadFromTells,
  type StoredEpisodeChapterRow,
  type StoredReadFromRow,
} from './episode-chapters';
import type { EpisodeChapterRow } from './episode-chapters-convert';
import { question } from './labels';
import { RULES as P_RULES } from './ledger/p';

// vitest runs from the repo root (vite.config.ts)
const MIGRATIONS = resolve(process.cwd(), 'supabase/migrations');
type Migration = { file: string; sql: string };
const ALL: Migration[] = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort().map((file) => ({ file, sql: readFileSync(resolve(MIGRATIONS, file), 'utf8') }));
const quoted = (s: string): string[] => [...s.matchAll(/'([^']+)'/g)].map((x) => x[1]);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** the values of the check `<name> check (<column> in (...))` in the newest migration that sets it. It fails loudly,
 * never passing on an older list, when a newer migration names the constraint, or touches the column of the table
 * (alter, drop, or a check on it under another name), in a form it cannot read */
function newestCheck(migrations: Migration[], table: string, name: string, column: string): string[] {
  const rx = new RegExp(`constraint ${esc(name)}\\s+check \\(\\s*${esc(column)} in \\(([^)]*)\\)`);
  const touch = new RegExp(`\\b${esc(name)}\\b|\\b(?:alter|drop) column (?:if exists )?${esc(column)}\\b|check \\(\\s*\\(?\\s*${esc(column)}\\b`, 'i');
  for (const m of [...migrations].sort((a, b) => a.file.localeCompare(b.file)).reverse()) {
    // a comment says, never sets; `alter column <c> drop not null` leaves the column's check as it is (20261217100400)
    const sql = m.sql.replace(/--.*$/gm, '').replace(new RegExp(`alter column ${esc(column)} drop not null`, 'gi'), '');
    const found = sql.match(rx);
    if (found) return quoted(found[1]);
    if (new RegExp(`\\b${esc(table)}\\b`).test(sql) && touch.test(sql)) throw new Error(`${m.file} touches ${table}.${column} (${name}) in a form the reader cannot read`);
  }
  throw new Error(`no migration sets ${name}`);
}
/** every table a statement names after `on [table] public.` or after `to` (a rename) */
const namedTables = (sql: string): string[] => [
  ...new Set([...sql.matchAll(/\b(?:alter table|create table|on(?: table)?|to)\s+(?:public\.)?(\w+)/gi)].map((m) => m[1]).filter((t) => !['anon', 'authenticated', 'service_role', 'delete', 'update', 'public'].includes(t))),
];
const TABLE = ALL.find((m) => m.file === '20261215100000_episode_chapters.sql')!.sql;

describe('RM78: the words of episode_chapters', () => {
  it.each([
    ['episode_chapters_extent_check', 'extent', EPISODE_CHAPTER_EXTENTS],
    ['episode_chapters_story_weight_check', 'story_weight', EPISODE_CHAPTER_STORY_WEIGHTS],
    ['episode_chapters_placement_check', 'placement', EPISODE_CHAPTER_PLACEMENTS],
    ['episode_chapters_written_by_check', 'written_by', EPISODE_CHAPTER_WRITERS],
    ['episode_chapters_source_kind_check', 'source_kind', EPISODE_CHAPTER_SOURCE_KINDS],
    ['episode_chapters_certainty_check', 'certainty', EPISODE_CHAPTER_CERTAINTIES],
  ] as const)("%s mirrors the lib's list, value for value", (name, column, list) => {
    expect(newestCheck(ALL, 'episode_chapters', name, column)).toEqual([...list]);
  });

  it('lets a row be written by exactly the writers chapter_anchors allows today', () => {
    expect(newestCheck(ALL, 'chapter_anchors', 'chapter_anchors_source_check', 'source').sort()).toEqual([...EPISODE_CHAPTER_WRITERS].sort());
  });

  // since the labels baseline 2026-12-15-rows the registry's Read from question (named Source until RM80 row 6) has Scan
  // reader, last, as the list has it
  it("takes the source_kind list from the registry's Read from question, scan_reader included", () => {
    const source = question('read_from')!.values.filter((v) => v.status !== 'retired').map((v) => v.key);
    expect([...EPISODE_CHAPTER_SOURCE_KINDS]).toEqual(source);
  });

  it("takes the Certainty list from the registry's Certainty question", () => {
    // a value's registry key is its label's name (best_estimate); the stored word is what its `stored` entry for this column says
    const stored = question('certainty')!.values.filter((v) => v.status !== 'retired')
      .map((v) => v.stored?.find((s) => s.table === 'episode_chapters' && s.column === 'certainty')?.key);
    expect([...EPISODE_CHAPTER_CERTAINTIES]).toEqual(stored);
  });

  it('lands each writer where the registry lands chapter_anchors.source', () => {
    const source = question('read_from')!.values;
    const certainty = question('certainty')!.values;
    for (const writer of EPISODE_CHAPTER_WRITERS) {
      const own = (v: (typeof source)[number]) => v.stored.some((s) => s.table === 'chapter_anchors' && s.column === 'source' && s.key === writer);
      const read = source.find(own);
      expect(WRITER_PROVENANCE[writer].sourceKind, writer).toBe(read?.key ?? null);
      const said = read?.stored.find((s) => s.table === 'chapter_anchors' && s.key === writer)?.how?.match(/Certainty: (\w[\w ]*)/)?.[1];
      const ruled = certainty.filter((v) => v.stored.some((s) => s.table === 'chapter_anchors' && s.column === 'source' && s.key === writer));
      if (said) expect(WRITER_PROVENANCE[writer].certainty, writer).toBe(certainty.find((v) => v.label === said)?.key);
      else if (ruled.length) expect([WRITER_PROVENANCE[writer].certainty], writer).toEqual(ruled.map((v) => v.key));
      else expect(WRITER_PROVENANCE[writer], `${writer}: the filler guide's other table, derived as afg is`).toEqual(WRITER_PROVENANCE.afg);
    }
  });

  it('allows a null source_kind and nothing outside the list', () => {
    expect(TABLE).toMatch(/source_kind text,/);
    expect(TABLE).not.toMatch(/source_kind text not null/);
    expect(isEpisodeChapterSourceKind('scan_reader')).toBe(true);
    expect(isEpisodeChapterSourceKind('research')).toBe(false);
  });

  it('answers the guards for its own words only', () => {
    expect(isEpisodeChapterExtent('partially_adapted')).toBe(true);
    expect(isEpisodeChapterExtent('few_pages')).toBe(false); // retired 2026-12-20 (RM101)
    expect(isEpisodeChapterExtent('sliver')).toBe(false);
    expect(isEpisodeChapterWriter('afg-continua')).toBe(true);
    expect(isEpisodeChapterWriter('research')).toBe(false);
    expect(isEpisodeChapterCertainty('worked_out')).toBe(true);
    expect(isEpisodeChapterCertainty(null)).toBe(false);
    // RM78 step 4 (2026-12-20): placement's two words, and no third ("out of place" is the ruling's words, not a word)
    expect(EPISODE_CHAPTER_PLACEMENTS).toEqual(['in_order', 'out_of_order']);
    expect(isEpisodeChapterPlacement('out_of_order')).toBe(true);
    expect(isEpisodeChapterPlacement('out_of_place')).toBe(false);
    expect(isEpisodeChapterPlacement(null)).toBe(false);
  });

  it('lets placement alone be left out, read as empty (RM78 step 4: not read is not said)', () => {
    expect(EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY).toEqual(['placement']);
    expect(columnFault({}, 'placement')).toBeNull();
    expect(columnFault({ placement: undefined }, 'placement')).toBeNull();
    expect(columnFault({}, 'story_weight')).toBe('absent');
    expect(cellOf({}, 'placement')).toBeNull();
    expect(cellOf({ placement: 'in_order' }, 'placement')).toBe('in_order');
    expect(cellOf({}, 'story_weight')).toBeUndefined();
  });

  it('holds the checks the design asks for beside the words', () => {
    expect(TABLE).toMatch(/check \(\(episode is null\) <> \(watch_position is null\)\)/);
    expect(TABLE).toMatch(/check \(first_episode is null or reshown\)/);
    expect(TABLE).toMatch(/check \(pages_from is null or pages_to is null or pages_from <= pages_to\)/);
    expect(TABLE).toMatch(/^\s*chapter numeric,/m);
    expect(TABLE).toMatch(/constraint episode_chapters_unit_check check \(chapter is not null or volume is not null\)/);
    expect(TABLE).toMatch(/constraint episode_chapters_work_check check \(work is null or work <> ''\)/);
    expect(TABLE).toMatch(/series_id text not null references public\.series \(id\)/);
  });

  it('only adds: it creates one table and alters, drops or updates nothing that exists', () => {
    const sql = TABLE.replace(/--.*$/gm, '');
    expect(sql.match(/create table/g)).toHaveLength(1);
    expect(sql).not.toMatch(/^\s*(drop|update|insert|delete|truncate|comment)\b/im);
    expect([...sql.matchAll(/alter table (\S+)/g)].map((m) => m[1])).toEqual(['public.episode_chapters']);
    expect(namedTables(sql)).toEqual(['episode_chapters']);
  });

  it('refuses a statement on another table, after `on public.` or `to`', () => {
    expect(namedTables('create index x on public.chapter_anchors (series_id);')).toEqual(['chapter_anchors']);
    expect(namedTables('grant select on table public.series to anon;')).toEqual(['series']);
    expect(namedTables('alter table public.episode_chapters rename to public.other;')).toEqual(['episode_chapters', 'other']);
    expect(namedTables('alter table public.episode_chapters rename to other;')).toEqual(['episode_chapters', 'other']);
    expect(namedTables('grant select on public.episode_chapters to anon, authenticated;')).toEqual(['episode_chapters']);
  });

  it('fails loudly, never passing on an older list, when a later migration touches a check it cannot read', () => {
    const base = ALL.filter((m) => m.file <= '20261215100000_episode_chapters.sql');
    const later = (sql: string) => [...base, { file: '20991231000000_later.sql', sql }];
    // the base is the table as 20261215100000 made it, so its list is that day's five (few_pages among them)
    expect(newestCheck(later('create index y on public.episode_chapters (note);'), 'episode_chapters', 'episode_chapters_extent_check', 'extent')).toEqual(['whole', 'shortened', 'partially_adapted', 'few_pages', 'moved_scene']);
    for (const sql of [
      'alter table public.episode_chapters drop constraint episode_chapters_extent_check;',
      "alter table public.episode_chapters add constraint episode_chapters_extent_check check (extent = any (array['whole']));",
      "alter table public.episode_chapters add constraint extent_words check (extent in ('whole'));",
      'alter table public.episode_chapters alter column extent type text;',
    ]) expect(() => newestCheck(later(sql), 'episode_chapters', 'episode_chapters_extent_check', 'extent'), sql).toThrow(/cannot read/);
    expect(newestCheck(later("alter table public.episode_chapters drop constraint episode_chapters_extent_check;\nalter table public.episode_chapters add constraint episode_chapters_extent_check check (extent in ('whole', 'few_pages'));"), 'episode_chapters', 'episode_chapters_extent_check', 'extent')).toEqual(['whole', 'few_pages']);
    expect(() => newestCheck(base, 'episode_chapters', 'episode_chapters_nothing_check', 'nothing')).toThrow(/no migration sets/);
  });

  it('reads as chapter_anchors does: RLS on, a public read, and no write for the browser roles', () => {
    expect(TABLE).toMatch(/alter table public\.episode_chapters enable row level security/);
    expect(TABLE).toMatch(/create policy "public read episode_chapters" on public\.episode_chapters for select using \(true\)/);
    expect(TABLE).toMatch(/revoke insert, update, delete, truncate on public\.episode_chapters from anon, authenticated/);
    expect(TABLE).not.toMatch(/for (insert|update|delete|all)\b/);
  });

  // RM78 step 3: the stored row's full type, held to the table's columns, their kinds and whether each may be empty
  it('types every column of the table but the key and the times, in its order, with the kind it holds', () => {
    const body = TABLE.match(/create table public\.episode_chapters \(([\s\S]*?)\n\);/)![1].replace(/--.*$/gm, '');
    // every line that is not a constraint is a column; a column of a kind this test does not know fails it, never
    // drops out of the comparison
    const lines = body.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('constraint '));
    const columns = lines.map((l) => {
      const m = l.match(/^(\w+) (text|integer|numeric|boolean|bigint|timestamptz)\b(.*)$/);
      if (!m) throw new Error(`a column of a kind this test does not read: ${l}`);
      return m;
    });
    // and every column a later migration adds, in the order the files run (story_weight, 20261220100000)
    const added = ALL.filter((m) => m.file > '20261215100000_episode_chapters.sql').flatMap((m) => [...m.sql.replace(/--.*$/gm, '').matchAll(/alter table public\.episode_chapters add column (\w+ (?:text|integer|numeric|boolean)\b[^;]*);/g)].map((x) => x[1].match(/^(\w+) (text|integer|numeric|boolean)\b(.*)$/)!));
    const read = [...columns.filter((m) => !['id', 'created_at', 'updated_at'].includes(m[1])), ...added];
    expect(read.map((m) => m[1])).toEqual([...EPISODE_CHAPTER_COLUMNS]);
    expect(Object.fromEntries(read.map((m) => [m[1], { kind: m[2], nullable: !/not null/.test(m[3]) }]))).toEqual(EPISODE_CHAPTER_COLUMN_KINDS);
  });

  it('refuses a value that is not of its column: absent, undefined, empty where not null, or of another kind', () => {
    const row: Record<string, unknown> = { chapter: 10.5, note: null, seq: 2, reshown: false, written_by: 'afg' };
    expect([columnFault(row, 'chapter'), columnFault(row, 'note'), columnFault(row, 'seq'), columnFault(row, 'reshown')]).toEqual([null, null, null, null]);
    expect(columnFault({ chapter: '10.5' }, 'chapter')).toBe('"10.5" is not a finite number');
    expect(columnFault({ chapter: Number.NaN }, 'chapter')).toBe('NaN is not a finite number');
    expect(columnFault({ note: undefined }, 'note')).toBe('absent');
    expect(columnFault({}, 'verdict')).toBe('absent');
    expect(columnFault({ seq: 1.5 }, 'seq')).toBe('1.5 is not an integer');
    expect(columnFault({ reshown: 'no' }, 'reshown')).toBe('"no" is not a boolean');
    expect(columnFault({ written_by: null }, 'written_by')).toBe('empty in a column that is not null');
  });

  it("lets the converter's narrow row stand where the stored row is asked for", () => {
    const narrow: EpisodeChapterRow = {
      series_id: 's', episode: 1, watch_position: null, seq: 1, work: null, volume: null, chapter: 12, extent: 'whole', story_weight: null, pages_from: null, pages_to: null,
      reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: null,
    };
    const full: StoredEpisodeChapterRow = narrow; // a compile-time check: tsc -b fails the gate if it stops being assignable
    // every column but those a row may leave out (placement, RM78 step 4: the converter has not read it, so says nothing)
    expect(Object.keys(full).sort()).toEqual(EPISODE_CHAPTER_COLUMNS.filter((c) => !(EPISODE_CHAPTER_COLUMNS_LEFT_OUT_EMPTY as readonly string[]).includes(c)).sort());
  });

  it("splits the writers into P8's two tiers, the derivation tier as the ledger record names it", () => {
    const p8 = P_RULES.find((r) => r.id === 'P8')!;
    const named = p8.statement.match(/Derivation-tier rows \(source ([^)]*)\)/)![1].split(', ');
    expect([...EPISODE_CHAPTER_DERIVATION_WRITERS].sort()).toEqual(named.sort());
    expect([...EPISODE_CHAPTER_DERIVATION_WRITERS, ...EPISODE_CHAPTER_RESEARCH_WRITERS].sort()).toEqual([...EPISODE_CHAPTER_WRITERS].sort());
  });
});

/** the record's kinds held to StoredEpisodeChapterRow by tsc: a column whose kind the type changes fails the compile
 * (text a string, integer and numeric a number, boolean a boolean); whether it may be empty is the record's alone (the
 * scripts compile without strictNullChecks, tsconfig.scripts.json) and is held to the migration by the test above */
type Kind<T> = [NonNullable<T>] extends [string] ? 'text' : [NonNullable<T>] extends [number] ? 'integer' | 'numeric' : [NonNullable<T>] extends [boolean] ? 'boolean' : never;
type Shape = { [K in keyof Required<StoredEpisodeChapterRow>]: { kind: Kind<StoredEpisodeChapterRow[K]>; nullable: boolean } };
export const KINDS_MATCH_THE_TYPE: Shape = EPISODE_CHAPTER_COLUMN_KINDS;

// RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): the five new words, and the table of a position's sources,
// held to their migrations as the table above is held to its own
const READ_FROM = ALL.find((m) => m.file === '20261217100100_episode_chapters_read_from.sql')!.sql;
const THIRTEEN = ALL.find((m) => m.file === '20261217100000_episode_chapters_source_kind_thirteen.sql')!.sql;
const TELLS_NULLABLE = ALL.find((m) => m.file === '20261217100400_episode_chapters_read_from_tells_nullable.sql')!.sql;
/** the columns a later migration lets be empty (`alter column <c> drop not null` on the table) */
const droppedNotNull = (table: string) => new Set(ALL.flatMap((m) => {
  const sql = m.sql.replace(/--.*$/gm, '');
  return [...sql.matchAll(new RegExp(`alter table public\\.${esc(table)} alter column (\\w+) drop not null`, 'g'))].map((x) => x[1]);
}));
/** each unique index of the table, as the newest migration that creates it writes it */
const newestIndexes = (table: string) => {
  const at = new Map<string, string[]>();
  for (const m of ALL) for (const x of m.sql.replace(/--.*$/gm, '').matchAll(new RegExp(`create unique index (\\w+) on public\\.${esc(table)}\\s+\\(([^;]*)\\) where (\\w+) is not null and url is (not )?null;`, 'g'))) at.set(x[1], [x[1], x[2], x[3], x[4] ? 'page' : 'words']);
  return [...at.values()];
};

describe('RM96: the words of where a fact was read, and episode_chapters_read_from', () => {
  it('lists the eight words of before, in their order, then the five of my rulings', () => {
    const before = quoted(TABLE.match(/episode_chapters_source_kind_check check \(source_kind in \(([^)]*)\)/)![1]);
    expect([...EPISODE_CHAPTER_SOURCE_KINDS]).toEqual([...before, 'licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills']);
    expect(isEpisodeChapterSourceKind('licensor')).toBe(true);
    expect(isEpisodeChapterSourceKind('archive')).toBe(false); // an archive's copy is not a kind: it is `archived`
  });

  it('widens the source_kind check in a migration of its own, which touches nothing else', () => {
    const sql = THIRTEEN.replace(/--.*$/gm, '');
    expect([...sql.matchAll(/alter table (\S+)/g)].map((m) => m[1])).toEqual(['public.episode_chapters']);
    expect(sql).toMatch(/drop constraint episode_chapters_source_kind_check,\s+add constraint episode_chapters_source_kind_check check/);
    expect(sql).not.toMatch(/^\s*(create|drop table|update|insert|delete|truncate|grant|revoke)\b/im);
    expect(namedTables(sql)).toEqual(['episode_chapters']);
  });

  it.each([
    ['episode_chapters_read_from_tells_check', 'tells', READ_FROM_TELLS],
    ['episode_chapters_read_from_kind_check', 'kind', EPISODE_CHAPTER_SOURCE_KINDS],
    ['episode_chapters_read_from_written_by_check', 'written_by', EPISODE_CHAPTER_WRITERS],
  ] as const)("%s mirrors the lib's list, value for value", (name, column, words) => {
    expect(newestCheck(ALL, 'episode_chapters_read_from', name, column)).toEqual([...words]);
  });

  it('answers the guard for its own three words only', () => {
    expect(READ_FROM_TELLS.map(isReadFromTells)).toEqual([true, true, true]);
    expect(isReadFromTells('everything')).toBe(false);
    expect(isReadFromTells(null)).toBe(false);
  });

  it('types every column of the table but the key and the times, in its order, with the kind it holds', () => {
    const body = READ_FROM.match(/create table public\.episode_chapters_read_from \(([\s\S]*?)\n\);/)![1].replace(/--.*$/gm, '');
    const lines = body.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('constraint '));
    const columns = lines.map((l) => {
      const m = l.match(/^(\w+) (text|integer|numeric|boolean|bigint|timestamptz|date)\b(.*)$/);
      if (!m) throw new Error(`a column of a kind this test does not read: ${l}`);
      return m;
    });
    const read = columns.filter((m) => !['id', 'created_at', 'updated_at'].includes(m[1]));
    expect(read.map((m) => m[1])).toEqual([...READ_FROM_COLUMNS]);
    const dropped = droppedNotNull('episode_chapters_read_from');
    expect([...dropped]).toEqual(['tells']);
    expect(Object.fromEntries(read.map((m) => [m[1], { kind: m[2], nullable: !/not null/.test(m[3]) || dropped.has(m[1]) }]))).toEqual(READ_FROM_COLUMN_KINDS);
    expect(READ_FROM_ENTRY_KEYS).toEqual(READ_FROM_COLUMNS.filter((c) => !['series_id', 'episode', 'watch_position'].includes(c)));
  });

  it('hangs from the position, as episode_chapters does: a series, exactly one of episode and watch_position, no chapter row id', () => {
    expect(READ_FROM).toMatch(/series_id text not null references public\.series \(id\) on delete cascade/);
    expect(READ_FROM).toMatch(/constraint episode_chapters_read_from_position_check check \(\(episode is null\) <> \(watch_position is null\)\)/);
    expect(READ_FROM.replace(/--.*$/gm, '')).not.toMatch(/references public\.episode_chapters\b/);
    expect(READ_FROM).toMatch(/^\s*archived boolean not null default false,/m);
    // the blind read's fixes 4 and 7: chapter of episode_chapters.chapter's own type; null, never empty words, is the
    // empty value; a verdict a path inside the repo, as lib/episode-chapters-write.ts#repoPathFault reads one
    expect(READ_FROM).toMatch(/^\s*chapter numeric,/m);
    expect(TABLE).toMatch(/^\s*chapter numeric,/m);
    expect(READ_FROM).toMatch(/constraint episode_chapters_read_from_chapter_check check \(chapter is null or chapter <> 'NaN'\)/);
    expect(READ_FROM).toMatch(/constraint episode_chapters_read_from_words_check check \(\(site is null or site ~ '\\S'\) and \(url is null or url ~ '\\S'\) and \(lineage is null or lineage ~ '\\S'\) and \(verdict is null or verdict ~ '\\S'\)\)/);
    expect(READ_FROM).toMatch(/constraint episode_chapters_read_from_verdict_check check \(verdict is null or \(verdict !~ '\^\(\/\|~\|\[A-Za-z\]\[A-Za-z0-9\+\.-\]\*:\)' and verdict !~ '\(\^\|\/\)\\\.\\\.\(\/\|\$\)' and strpos\(verdict, chr\(92\)\) = 0\)\)/);
  });

  it('stops the same source twice on one position, a source one PAGE (the blind read\'s fix 2): with a url its page, with none its words', () => {
    // as the newest migration writes each (20261217100400: a tells not said is one value, coalesce(tells, ''))
    const keys = newestIndexes('episode_chapters_read_from');
    const head = (p: string) => `series_id, ${p}, coalesce(chapter, 'NaN'), coalesce(tells, ''), kind, coalesce(site, '')`;
    expect(keys).toEqual([
      ['episode_chapters_read_from_episode_page_key', `${head('episode')}, url, archived`, 'episode', 'page'],
      ['episode_chapters_read_from_episode_words_key', `${head('episode')}, archived, coalesce(lineage, '')`, 'episode', 'words'],
      ['episode_chapters_read_from_watch_page_key', `${head('watch_position')}, url, archived`, 'watch_position', 'page'],
      ['episode_chapters_read_from_watch_words_key', `${head('watch_position')}, archived, coalesce(lineage, '')`, 'watch_position', 'words'],
    ]);
  });

  it('only adds: it creates one table and alters, drops or updates nothing that exists', () => {
    const sql = READ_FROM.replace(/--.*$/gm, '');
    expect(sql.match(/create table/g)).toHaveLength(1);
    expect(sql).not.toMatch(/^\s*(drop|update|insert|delete|truncate|comment)\b/im);
    expect([...sql.matchAll(/alter table (\S+)/g)].map((m) => m[1])).toEqual(['public.episode_chapters_read_from']);
    expect(namedTables(sql)).toEqual(['episode_chapters_read_from']);
  });

  it('lets tells be empty in a migration of its own (20261217100400), its check kept, its four indexes made again, nothing else touched', () => {
    const sql = TELLS_NULLABLE.replace(/--.*$/gm, '');
    expect([...sql.matchAll(/alter table (\S+) alter column (\w+) (.*);/g)].map((m) => [m[1], m[2], m[3]])).toEqual([['public.episode_chapters_read_from', 'tells', 'drop not null']]);
    expect([...sql.matchAll(/drop index (\S+);/g)].map((m) => m[1])).toEqual(newestIndexes('episode_chapters_read_from').map((k) => `public.${k[0]}`));
    // the table's statements only; the two functions it makes again are held by episode-chapters-write.test.ts
    const table = sql.slice(0, sql.indexOf('create or replace function'));
    expect(table).not.toMatch(/^\s*(create table|drop table|drop constraint|add constraint|update|insert|delete|truncate|grant|revoke)\b/im);
    expect([...sql.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(['replace_episode_chapters', 'replace_episode_chapters_read_from']);
    expect(newestCheck(ALL, 'episode_chapters_read_from', 'episode_chapters_read_from_tells_check', 'tells')).toEqual([...READ_FROM_TELLS]);
    expect(READ_FROM_COLUMN_KINDS.tells).toEqual({ kind: 'text', nullable: true });
  });

  it('has RLS, its policy and its grants exactly as episode_chapters has them (kit B9 to B11)', () => {
    const access = (sql: string, table: string) => sql.replace(/--.*$/gm, '').split('\n').map((l) => l.trim())
      .filter((l) => /^(alter table \S+ enable row level security|create policy|grant|revoke)\b/.test(l)).map((l) => l.split(table).join('<table>'));
    const theirs = access(TABLE, 'episode_chapters');
    expect(theirs).toHaveLength(5);
    expect(access(READ_FROM, 'episode_chapters_read_from')).toEqual(theirs);
    expect(READ_FROM).not.toMatch(/for (insert|update|delete|all)\b/);
  });
});

/** the read-from record's kinds held to StoredReadFromRow by tsc: text and date are strings, boolean a boolean, integer
 * and numeric numbers */
type ReadFromKind<T> = [NonNullable<T>] extends [string] ? 'text' | 'date' : [NonNullable<T>] extends [number] ? 'integer' | 'numeric' : [NonNullable<T>] extends [boolean] ? 'boolean' : never;
type ReadFromShape = { [K in keyof Required<StoredReadFromRow>]: { kind: ReadFromKind<StoredReadFromRow[K]>; nullable: boolean } };
export const READ_FROM_KINDS_MATCH_THE_TYPE: ReadFromShape = READ_FROM_COLUMN_KINDS;

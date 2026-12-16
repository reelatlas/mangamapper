// RM78 step 1: the words of episode_chapters, held to the migration that made the table, check for check, and to the
// labels registry the Source and Certainty lists are taken from (read only; the registry is not changed here).
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  EPISODE_CHAPTER_CERTAINTIES,
  EPISODE_CHAPTER_COLUMNS,
  EPISODE_CHAPTER_DERIVATION_WRITERS,
  EPISODE_CHAPTER_EXTENTS,
  EPISODE_CHAPTER_RESEARCH_WRITERS,
  EPISODE_CHAPTER_SOURCE_KINDS,
  EPISODE_CHAPTER_WRITERS,
  WRITER_PROVENANCE,
  isEpisodeChapterCertainty,
  isEpisodeChapterExtent,
  isEpisodeChapterSourceKind,
  isEpisodeChapterWriter,
  type StoredEpisodeChapterRow,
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
    const sql = m.sql.replace(/--.*$/gm, ''); // a comment says, never sets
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
    ['episode_chapters_written_by_check', 'written_by', EPISODE_CHAPTER_WRITERS],
    ['episode_chapters_source_kind_check', 'source_kind', EPISODE_CHAPTER_SOURCE_KINDS],
    ['episode_chapters_certainty_check', 'certainty', EPISODE_CHAPTER_CERTAINTIES],
  ] as const)("%s mirrors the lib's list, value for value", (name, column, list) => {
    expect(newestCheck(ALL, 'episode_chapters', name, column)).toEqual([...list]);
  });

  it('lets a row be written by exactly the writers chapter_anchors allows today', () => {
    expect(newestCheck(ALL, 'chapter_anchors', 'chapter_anchors_source_check', 'source').sort()).toEqual([...EPISODE_CHAPTER_WRITERS].sort());
  });

  // since the labels baseline 2026-12-15-rows the registry's Source question has Scan reader, last, as the list has it
  it("takes the Source list from the registry's Source question, scan_reader included", () => {
    const source = question('source')!.values.filter((v) => v.status !== 'retired').map((v) => v.key);
    expect([...EPISODE_CHAPTER_SOURCE_KINDS]).toEqual(source);
  });

  it("takes the Certainty list from the registry's Certainty question", () => {
    expect([...EPISODE_CHAPTER_CERTAINTIES]).toEqual(question('certainty')!.values.filter((v) => v.status !== 'retired').map((v) => v.key));
  });

  it('lands each writer where the registry lands chapter_anchors.source', () => {
    const source = question('source')!.values;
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
    expect(isEpisodeChapterExtent('few_pages')).toBe(true);
    expect(isEpisodeChapterExtent('sliver')).toBe(false);
    expect(isEpisodeChapterWriter('afg-continua')).toBe(true);
    expect(isEpisodeChapterWriter('research')).toBe(false);
    expect(isEpisodeChapterCertainty('worked_out')).toBe(true);
    expect(isEpisodeChapterCertainty(null)).toBe(false);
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
    expect(newestCheck(later('create index y on public.episode_chapters (note);'), 'episode_chapters', 'episode_chapters_extent_check', 'extent')).toEqual([...EPISODE_CHAPTER_EXTENTS]);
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
    const columns = body.split('\n').map((l) => l.trim().match(/^(\w+) (text|integer|numeric|boolean|bigint|timestamptz)\b(.*)$/)).filter((m) => m !== null);
    const read = columns.filter((m) => !['id', 'created_at', 'updated_at'].includes(m[1]));
    expect(read.map((m) => m[1])).toEqual([...EPISODE_CHAPTER_COLUMNS]);
    const kind = { text: 'string', integer: 'number', numeric: 'number', boolean: 'boolean' } as const;
    expect(Object.fromEntries(read.map((m) => [m[1], { kind: kind[m[2] as keyof typeof kind], nullable: !/not null/.test(m[3]) }]))).toEqual(STORED_ROW_SHAPE);
  });

  it("lets the converter's narrow row stand where the stored row is asked for", () => {
    const narrow: EpisodeChapterRow = {
      series_id: 's', episode: 1, watch_position: null, seq: 1, work: null, volume: null, chapter: 12, extent: 'whole', pages_from: null, pages_to: null,
      reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: null,
    };
    const full: StoredEpisodeChapterRow = narrow; // a compile-time check: tsc -b fails the gate if it stops being assignable
    expect(Object.keys(full).sort()).toEqual([...EPISODE_CHAPTER_COLUMNS].sort());
  });

  it("splits the writers into P8's two tiers, the derivation tier as the ledger record names it", () => {
    const p8 = P_RULES.find((r) => r.id === 'P8')!;
    const named = p8.statement.match(/Derivation-tier rows \(source ([^)]*)\)/)![1].split(', ');
    expect([...EPISODE_CHAPTER_DERIVATION_WRITERS].sort()).toEqual(named.sort());
    expect([...EPISODE_CHAPTER_DERIVATION_WRITERS, ...EPISODE_CHAPTER_RESEARCH_WRITERS].sort()).toEqual([...EPISODE_CHAPTER_WRITERS].sort());
  });
});

/** what the type says of each column. Its kind is held to StoredEpisodeChapterRow by tsc (a column whose kind the
 * type changes fails the compile) and to the migration by the test above. Whether it may be empty is held to the
 * migration only: the scripts' project compiles without strictNullChecks (tsconfig.scripts.json), so no type can tell
 * `number` from `number | null` there, and this record is the type's `| null` written out beside it */
type Kind<T> = [NonNullable<T>] extends [string] ? 'string' : [NonNullable<T>] extends [number] ? 'number' : [NonNullable<T>] extends [boolean] ? 'boolean' : never;
type Shape = { [K in keyof Required<StoredEpisodeChapterRow>]: { kind: Kind<StoredEpisodeChapterRow[K]>; nullable: boolean } };
const STORED_ROW_SHAPE: Shape = {
  series_id: { kind: 'string', nullable: false },
  episode: { kind: 'number', nullable: true },
  watch_position: { kind: 'number', nullable: true },
  seq: { kind: 'number', nullable: false },
  work: { kind: 'string', nullable: true },
  volume: { kind: 'number', nullable: true },
  chapter: { kind: 'number', nullable: true },
  extent: { kind: 'string', nullable: false },
  pages_from: { kind: 'number', nullable: true },
  pages_to: { kind: 'number', nullable: true },
  reshown: { kind: 'boolean', nullable: false },
  first_episode: { kind: 'number', nullable: true },
  note: { kind: 'string', nullable: true },
  written_by: { kind: 'string', nullable: false },
  source_kind: { kind: 'string', nullable: true },
  certainty: { kind: 'string', nullable: false },
  verdict: { kind: 'string', nullable: true },
};

// RM78 step 1: the words of episode_chapters, held to the migration that made the table, check for check, and to the
// labels registry the Source and Certainty lists are taken from (read only; the registry is not changed here).
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  EPISODE_CHAPTER_CERTAINTIES,
  EPISODE_CHAPTER_EXTENTS,
  EPISODE_CHAPTER_SOURCE_KINDS,
  EPISODE_CHAPTER_WRITERS,
  WRITER_PROVENANCE,
  isEpisodeChapterCertainty,
  isEpisodeChapterExtent,
  isEpisodeChapterSourceKind,
  isEpisodeChapterWriter,
} from './episode-chapters';
import { question } from './labels';

// vitest runs from the repo root (vite.config.ts)
const MIGRATIONS = resolve(process.cwd(), 'supabase/migrations');
const files = () => readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
const quoted = (s: string): string[] => [...s.matchAll(/'([^']+)'/g)].map((x) => x[1]);

/** the values of a check `<name> check (<column> in (...))` in the newest migration that sets it */
const newestCheck = (name: string, column: string): string[] => {
  const rx = new RegExp(`constraint ${name}\\s+check \\(\\s*${column} in \\(([^)]*)\\)`);
  for (const f of files().reverse()) {
    const m = readFileSync(resolve(MIGRATIONS, f), 'utf8').match(rx);
    if (m) return quoted(m[1]);
  }
  return [];
};
const TABLE = readFileSync(resolve(MIGRATIONS, '20261215100000_episode_chapters.sql'), 'utf8');

describe('RM78: the words of episode_chapters', () => {
  it.each([
    ['episode_chapters_extent_check', 'extent', EPISODE_CHAPTER_EXTENTS],
    ['episode_chapters_written_by_check', 'written_by', EPISODE_CHAPTER_WRITERS],
    ['episode_chapters_source_kind_check', 'source_kind', EPISODE_CHAPTER_SOURCE_KINDS],
    ['episode_chapters_certainty_check', 'certainty', EPISODE_CHAPTER_CERTAINTIES],
  ] as const)("%s mirrors the lib's list, value for value", (name, column, list) => {
    expect(newestCheck(name, column)).toEqual([...list]);
  });

  it('lets a row be written by exactly the writers chapter_anchors allows today', () => {
    expect(newestCheck('chapter_anchors_source_check', 'source').sort()).toEqual([...EPISODE_CHAPTER_WRITERS].sort());
  });

  it("takes the Source list from the registry's Source question, with scan_reader added", () => {
    const source = question('source')!.values.filter((v) => v.status !== 'retired').map((v) => v.key);
    expect([...EPISODE_CHAPTER_SOURCE_KINDS]).toEqual([...source, 'scan_reader']);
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
    expect(TABLE).toMatch(/chapter numeric not null/);
    expect(TABLE).toMatch(/series_id text not null references public\.series \(id\)/);
  });

  it('only adds: it creates one table and alters, drops or updates nothing that exists', () => {
    const sql = TABLE.replace(/--.*$/gm, '');
    expect(sql.match(/create table/g)).toHaveLength(1);
    expect(sql).not.toMatch(/^\s*(drop|update|insert|delete|truncate|comment)\b/im);
    expect([...sql.matchAll(/alter table (\S+)/g)].map((m) => m[1])).toEqual(['public.episode_chapters']);
  });

  it('reads as chapter_anchors does: RLS on, a public read, and no write for the browser roles', () => {
    expect(TABLE).toMatch(/alter table public\.episode_chapters enable row level security/);
    expect(TABLE).toMatch(/create policy "public read episode_chapters" on public\.episode_chapters for select using \(true\)/);
    expect(TABLE).toMatch(/revoke insert, update, delete, truncate on public\.episode_chapters from anon, authenticated/);
    expect(TABLE).not.toMatch(/for (insert|update|delete|all)\b/);
  });
});

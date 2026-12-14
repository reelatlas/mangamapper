// RM79 (my word of 2026-12-14): "Discontinued" as a source status. T22's vocabulary, the migration that
// mirrors it, and the AniList map, which no part of RM79 changes.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MANGA_STATUS_MAP, MANGA_STATUS_VALUES, isMangaStatus, mangaStatusOf } from './source-kinds';

// vitest runs from the repo root (vite.config.ts)
const MIGRATIONS = resolve(process.cwd(), 'supabase/migrations');

/** the values of the newest migration that sets series_manga_status_check */
const newestCheck = (): string[] => {
  const files = readdirSync(MIGRATIONS).filter((f) => f.endsWith('.sql')).sort();
  for (const f of files.reverse()) {
    const sql = readFileSync(resolve(MIGRATIONS, f), 'utf8');
    const m = sql.match(/add constraint series_manga_status_check check \(\s*manga_status in \(([^)]*)\)/);
    if (m) return [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  }
  return [];
};

describe('T22: the source status vocabulary (RM79)', () => {
  it("holds 'discontinued' beside the four of before", () => {
    expect([...MANGA_STATUS_VALUES]).toEqual(['publishing', 'finished', 'hiatus', 'discontinued', 'none']);
    expect(isMangaStatus('discontinued')).toBe(true);
    expect(isMangaStatus('anime_only')).toBe(false);
    expect(isMangaStatus(null)).toBe(false);
  });

  it("is mirrored by the newest migration's series_manga_status_check, value for value", () => {
    expect(newestCheck().sort()).toEqual([...MANGA_STATUS_VALUES].sort());
  });

  it('is never reached from AniList: every AniList status maps as it did before RM79', () => {
    expect(MANGA_STATUS_MAP).toEqual({ RELEASING: 'publishing', FINISHED: 'finished', HIATUS: 'hiatus', NOT_YET_RELEASED: 'publishing', CANCELLED: 'finished' });
    for (const s of ['RELEASING', 'FINISHED', 'HIATUS', 'NOT_YET_RELEASED', 'CANCELLED', 'SOMETHING_NEW', null]) {
      expect(mangaStatusOf({ status: s })).not.toBe('discontinued');
    }
    expect(mangaStatusOf(null)).toBe('none');
  });
});

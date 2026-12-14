// RM79 (my word of 2026-12-14): "Discontinued" as a source status. T22's vocabulary, the migration that
// mirrors it, and the AniList map, which no part of RM79 changes.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_RULINGS } from './index';
import { MANGA_STATUS_MAP, MANGA_STATUS_VALUES, SOURCE_STATUS_ENTRIES, SOURCE_STATUS_OVERRIDES, isMangaStatus, mangaStatusFor, mangaStatusOf, sourceStatusDrift } from './source-kinds';

// vitest runs from the repo root (vite.config.ts)
const MIGRATIONS = resolve(process.cwd(), 'supabase/migrations');
const LIB = resolve(process.cwd(), 'scripts/ingest/lib');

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

// every AniList status a manga node can carry, an unknown one, an empty one, and no node at all
const NODES = [...Object.keys(MANGA_STATUS_MAP), 'SOMETHING_NEW', null].map((status) => ({ status })).concat([null as never]);
const SERIES = ['one-piece', 'nana', 'outlaw-star', 'berserk', 'a-series-nobody-ruled', ''];

describe('the gate: mangaStatusFor (RM79, P2)', () => {
  it('writes, for every series the map does not hold, exactly what mangaStatusOf wrote before RM79', () => {
    for (const id of [...SERIES, null, undefined]) {
      if (id != null && Object.prototype.hasOwnProperty.call(SOURCE_STATUS_OVERRIDES, id)) continue;
      for (const n of NODES) expect(mangaStatusFor(id, n), `${id} ${JSON.stringify(n)}`).toBe(mangaStatusOf(n));
    }
  });

  it('holds no entry yet: no stored value can move until the first ruling is put to me', () => {
    expect(SOURCE_STATUS_ENTRIES).toEqual([]);
    for (const id of SERIES) for (const n of NODES) expect(mangaStatusFor(id, n)).toBe(mangaStatusOf(n));
  });

  it("holds a ruled value over AniList's, for any series and any value of the vocabulary", () => {
    for (const v of MANGA_STATUS_VALUES) {
      for (const n of NODES) expect(mangaStatusFor('some-series', n, { 'some-series': v })).toBe(v);
    }
    expect(mangaStatusFor('other', { status: 'RELEASING' }, { 'some-series': 'discontinued' })).toBe('publishing');
  });

  it('fails closed on a ruled value outside the vocabulary: the write is refused, never defaulted', () => {
    for (const bad of ['cancelled', 'Discontinued', 'anime_only', '']) {
      expect(() => mangaStatusFor('some-series', { status: 'FINISHED' }, { 'some-series': bad })).toThrow(/outside the source status vocabulary/);
    }
  });

  it('is what every writer of manga_status calls: no lib file stores mangaStatusOf directly', () => {
    const writers = ['resolve.ts', 'chain.ts'].map((f) => readFileSync(resolve(LIB, f), 'utf8'));
    for (const src of writers) expect(src).toMatch(/manga_status: mangaStatusFor\(/);
    for (const f of readdirSync(LIB).filter((x) => x.endsWith('.ts') && !x.endsWith('.test.ts'))) {
      expect(readFileSync(resolve(LIB, f), 'utf8'), f).not.toMatch(/manga_status: mangaStatusOf\(/);
    }
  });

  it('is registered with the other rulings', () => {
    for (const e of SOURCE_STATUS_ENTRIES) expect(ALL_RULINGS).toContain(e);
  });
});

describe('standing rows against the map: sourceStatusDrift (the healer and ruling_violation)', () => {
  const rows = [
    { id: 'a', manga_status: 'publishing' },
    { id: 'b', manga_status: 'discontinued' },
    { id: 'c', manga_status: null },
    { id: 'd', manga_status: 'finished' },
  ];
  it('lists a stored value that is not the ruling, the stored value first', () => {
    expect(sourceStatusDrift(rows, { a: 'discontinued', b: 'discontinued', c: 'hiatus' })).toEqual({
      drift: [{ id: 'a', stored: 'publishing', ruled: 'discontinued' }, { id: 'c', stored: null, ruled: 'hiatus' }],
      refused: [],
      missing: [],
    });
  });
  it('refuses a ruling outside the vocabulary and names a ruled id no row holds', () => {
    expect(sourceStatusDrift(rows, { d: 'cancelled', z: 'discontinued' })).toEqual({
      drift: [],
      refused: [{ id: 'd', stored: 'finished', ruled: 'cancelled' }],
      missing: ['z'],
    });
  });
  it('finds nothing with the map as it stands', () => {
    const asStored = Object.entries(SOURCE_STATUS_OVERRIDES).map(([id, v]) => ({ id, manga_status: v }));
    expect(sourceStatusDrift([...rows, ...asStored])).toEqual({ drift: [], refused: [], missing: [] });
  });
});

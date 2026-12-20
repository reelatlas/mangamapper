// P24 (amended 2026-12-19, RM81 wave 1): the census class ruling_row_orphan — a ruling keyed on a row's identity that
// matches no row of its series. The match is pure (no clock, no database): every case hands its own maps and rows.
import { describe, expect, it } from 'vitest';
import { RELATED_WORKS_KEYED, ROW_KEYED_MAPS, keyRuns, rowIndex, rulingOrphanLine, rulingOrphans, type RowKeyedMap } from './ruling-orphans';

const specials: RowKeyedMap = { map: 'reviewed-specials', space: 'component', entries: [{ seriesId: 'attack-on-titan', key: 146984 }, { seriesId: 'attack-on-titan', key: 165790 }] };
const aotComponents = rowIndex({ component: [{ seriesId: 'attack-on-titan', key: 146984 }, { seriesId: 'attack-on-titan', key: 16498 }] });

describe('rulingOrphans', () => {
  it('an entry that matches a row of its series is not listed', () => {
    const rows = rowIndex({ component: [{ seriesId: 'attack-on-titan', key: 146984 }, { seriesId: 'attack-on-titan', key: 165790 }] });
    expect(rulingOrphans([specials], rows)).toEqual([]);
  });

  it('an entry that matches no row is listed by map and series (the witness: attack-on-titan:165790)', () => {
    expect(rulingOrphans([specials], aotComponents)).toEqual([{ map: 'reviewed-specials', space: 'component', seriesId: 'attack-on-titan', keys: [165790], seriesHasRows: true }]);
  });

  it('a map with no entries lists nothing', () => {
    expect(rulingOrphans([{ map: 'correspondence', space: 'episode', entries: [] }], aotComponents)).toEqual([]);
  });

  it('a key held by another series is still an orphan of its own series', () => {
    const rows = rowIndex({ component: [{ seriesId: 'other-series', key: 165790 }] });
    expect(rulingOrphans([{ map: 'reviewed-specials', space: 'component', entries: [{ seriesId: 'attack-on-titan', key: 165790 }] }], rows)).toEqual([{ map: 'reviewed-specials', space: 'component', seriesId: 'attack-on-titan', keys: [165790], seriesHasRows: false }]);
  });

  it('a key is matched only in its own space: an episode number is not a component id', () => {
    const rows = rowIndex({ component: [{ seriesId: 'haikyu', key: 12 }] });
    const out = rulingOrphans([{ map: 'episode-types', space: 'episode', entries: [{ seriesId: 'haikyu', key: 12 }] }], rows);
    expect(out.map((o) => [o.map, o.keys, o.seriesHasRows])).toEqual([['episode-types', [12], false]]);
  });

  it('keys are grouped per series, sorted and each listed once', () => {
    const rows = rowIndex({ episode: [{ seriesId: 'bleach', key: 1 }, { seriesId: 'bleach', key: 2 }] });
    const m: RowKeyedMap = { map: 'anchor-suppressed', space: 'episode', entries: [9, 2, 7, 9, 8].map((key) => ({ seriesId: 'bleach', key })) };
    expect(rulingOrphans([m], rows)).toEqual([{ map: 'anchor-suppressed', space: 'episode', seriesId: 'bleach', keys: [7, 8, 9], seriesHasRows: true }]);
  });

  it('a row with a null key is no row (a watch-order row without an AniList id)', () => {
    const rows = rowIndex({ related_work: [{ seriesId: 'made-in-abyss', key: null }] });
    expect(rulingOrphans([{ map: 'related-works', space: 'related_work', entries: [{ seriesId: 'made-in-abyss', key: 21227 }] }], rows)).toHaveLength(1);
  });

  it('a fractional watch-order position matches its row exactly', () => {
    const rows = rowIndex({ watch_position: [{ seriesId: 'my-hero-academia', key: 171.5 }] });
    const m: RowKeyedMap = { map: 'watch-order-labels', space: 'watch_position', entries: [{ seriesId: 'my-hero-academia', key: 171.5 }, { seriesId: 'my-hero-academia', key: 171 }] };
    expect(rulingOrphans([m], rows).map((o) => o.keys)).toEqual([[171]]);
  });
});

describe('the census line', () => {
  it('opens with the series id and names the map, the keys as runs and the column', () => {
    const line = rulingOrphanLine({ map: 'episode-types', space: 'episode', seriesId: 'one-piece', keys: [3, 5, 6, 7, 12.5], seriesHasRows: true });
    expect(line.startsWith('one-piece: lib/rulings/episode-types.ts names 5 episodes')).toBe(true);
    expect(line).toContain('(3, 5-7, 12.5; episodes.number)');
    expect(line).toContain('(P24)');
  });

  it('says when the series holds no row of the space at all', () => {
    expect(rulingOrphanLine({ map: 'reviewed-specials', space: 'component', seriesId: 'x', keys: [1], seriesHasRows: false })).toContain('names 1 component no row');
    expect(rulingOrphanLine({ map: 'reviewed-specials', space: 'component', seriesId: 'x', keys: [1], seriesHasRows: false })).toContain('and the series holds no such row at all');
  });

  it('keyRuns writes consecutive integers as one run', () => {
    expect(keyRuns([])).toBe('');
    expect(keyRuns([1, 2, 3, 5, 8, 9])).toBe('1-3, 5, 8-9');
  });
});

describe('the maps the class covers', () => {
  it('names every map keyed on a row identity, related-works apart (its own class in audit-discovery)', () => {
    expect([...new Set(ROW_KEYED_MAPS.map((m) => m.map))]).toEqual(['reviewed-specials', 'override-chains', 'watch-order-labels', 'episode-types', 'episode-titles', 'air-dates', 'format-overrides', 'anchor-suppressed', 'air-date-order', 'air-date-window', 'standing-annotations', 'retired-annotations', 'curated-continues', 'correspondence']);
    expect(ROW_KEYED_MAPS.some((m) => m.map === 'related-works')).toBe(false);
    expect(RELATED_WORKS_KEYED.space).toBe('related_work');
  });

  it('every key is a finite number', () => {
    for (const m of [...ROW_KEYED_MAPS, RELATED_WORKS_KEYED]) for (const e of m.entries) expect(Number.isFinite(e.key), `${m.map} ${e.seriesId} ${e.key}`).toBe(true);
  });
});

describe('a map keyed by the AFL slug', () => {
  it('is read through the slug\'s series, and a slug no series holds is listed under the slug', () => {
    const maps = [{ map: 'override-chains', space: 'component' as const, keyedBy: 'afl_slug' as const, entries: [{ seriesId: 'rent-girlfriend', key: 113813 }, { seriesId: 'gone-page', key: 7 }] }];
    const rows = rowIndex({ component: [{ seriesId: 'rent-a-girlfriend', key: 113813 }] });
    const out = rulingOrphans(maps, rows, new Map([['rent-girlfriend', 'rent-a-girlfriend']]));
    expect(out.map((o) => [o.seriesId, o.keys])).toEqual([['gone-page', [7]]]);
  });
});

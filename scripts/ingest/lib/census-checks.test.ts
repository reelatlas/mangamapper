// RM58 wave 4a (2026-12-12): the census's checks, held without a database. Call 12 (the census only reads; the
// asterisk healer's targets), fix 6b (the class that could never fire), fix 6c (three checks read what their names
// say) and call 8 (the open flags by source and kind). Pure; every date is the
// case's own, the clock is never read.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { anchorNotesRepeated, asteriskPendingTargets, boundariesBeyondTotal, openFlagGroups, openFlagLine, tableVolumeMismatch, type BoundaryRow, type MangaSeries } from './census-checks';

// vitest runs from the repo root (vite.config.ts); the test environment's import.meta.url is not a file URL
const AUDIT = readFileSync(resolve(process.cwd(), 'scripts/ingest/audit-ui-truth.ts'), 'utf8');

const finished = new Map<number, MangaSeries[]>([[7, [{ id: 'dragon-ball', total_chapters: 194, manga_status: 'finished' }]]]);
const row = (b: Partial<BoundaryRow>): BoundaryRow => ({ manga_anilist_id: 7, volume: 1, chapter_start: 1, chapter_end: 10, source: 'wikipedia', source_page: 'List of Dragon Ball chapters', ...b });

describe('boundariesBeyondTotal (fix 6c: research rows are checked too)', () => {
  it('lists a research-tier row that starts past the finished total', () => {
    const out = boundariesBeyondTotal([row({ volume: 17, chapter_start: 195, chapter_end: 206, source: 'research', source_page: null })], finished);
    expect(out).toEqual(['manga 7 (dragon-ball) total 194 [research]: v17:195-206']);
  });

  it('keeps the Wikipedia line as it read before', () => {
    const out = boundariesBeyondTotal([row({ volume: 43, chapter_start: 200, chapter_end: null })], finished);
    expect(out).toEqual(['manga 7 (dragon-ball) total 194: v43:200-?']);
  });

  it('lists nothing within the total, for an unfinished manga, or with no total', () => {
    expect(boundariesBeyondTotal([row({ chapter_start: 194, source: 'research', source_page: null })], finished)).toEqual([]);
    const airing = new Map([[7, [{ id: 'x', total_chapters: 100, manga_status: 'releasing' }]]]);
    expect(boundariesBeyondTotal([row({ chapter_start: 150, source: 'research' })], airing)).toEqual([]);
    const noTotal = new Map([[7, [{ id: 'x', total_chapters: null, manga_status: 'finished' }]]]);
    expect(boundariesBeyondTotal([row({ chapter_start: 150 })], noTotal)).toEqual([]);
  });
});

describe('tableVolumeMismatch (fix 6c: V11 for every anchor, loose series included)', () => {
  const table = [{ volume: 1, chapter_start: 1, chapter_end: 9 }, { volume: 2, chapter_start: 10, chapter_end: null }];
  it('returns the table volume when the stored one differs', () => {
    expect(tableVolumeMismatch({ chapter: 12, volume: 1 }, table)).toBe(2);
  });
  it('returns null when they agree, when the stored volume is null, or with no table', () => {
    expect(tableVolumeMismatch({ chapter: 12, volume: 2 }, table)).toBeNull();
    expect(tableVolumeMismatch({ chapter: 12, volume: null }, table)).toBeNull();
    expect(tableVolumeMismatch({ chapter: 12, volume: 1 }, undefined)).toBeNull();
  });
  it('is called outside the loose skip in the census', () => {
    const src = AUDIT;
    expect(src.indexOf('tableVolumeMismatch(a, tableVols)')).toBeGreaterThan(0);
    expect(src.indexOf('tableVolumeMismatch(a, tableVols)')).toBeLessThan(src.indexOf('if (looseAll.has(sid)) continue;'));
  });
});

describe('anchorNotesRepeated (fix 6c: every anchor note)', () => {
  it('lists a derived anchor and a manual anchor with no start', () => {
    const out = anchorNotesRepeated([
      { series_id: 'one-piece', episode: 52, note: 'REPAIR x | REPAIR x', source: 'afg' },
      { series_id: 'naruto', episode: 3, note: 'from the chart | from the chart', source: 'manual' },
      { series_id: 'bleach', episode: 1, note: 'a | b', source: 'manual' },
      { series_id: 'bleach', episode: 2, note: null, source: 'mu' },
    ]);
    expect(out).toHaveLength(2);
    expect(out[0]).toMatch(/^one-piece: ep 52 \(afg\) — the note repeats 'REPAIR x/);
    expect(out[1]).toMatch(/^naruto: ep 3 \(manual\)/);
  });
  it('the census selects the note it checks', () => {
    const src = AUDIT;
    expect(src).toMatch(/selectAll<any>\('chapter_anchors', '[^']*\bnote'\)/);
  });
});

describe('openFlagGroups (call 8: open flags by source and kind, with the oldest)', () => {
  const flags = [
    { id: 518, source: 'afl', kind: 'match_ambiguous', created_at: '2026-08-22T10:00:00Z' },
    { id: 120, source: 'afl', kind: 'count_mismatch', created_at: '2026-08-22T09:00:00Z' },
    { id: 300, source: 'afl', kind: 'count_mismatch', created_at: '2026-09-01T00:00:00Z' },
    { id: 119, source: 'afl', kind: 'count_mismatch', created_at: '2026-08-22T09:00:00Z' },
    { id: 900, source: 'mu', kind: 'count_mismatch', created_at: '2026-10-01T00:00:00Z' },
  ];
  it('groups, counts, and names the oldest flag of each group, largest first', () => {
    const g = openFlagGroups(flags);
    expect(g.map(openFlagLine)).toEqual([
      'afl count_mismatch: 3 open, oldest 2026-08-22 (flag #119)',
      'afl match_ambiguous: 1 open, oldest 2026-08-22 (flag #518)',
      'mu count_mismatch: 1 open, oldest 2026-10-01 (flag #900)',
    ]);
    expect(g.reduce((n, x) => n + x.count, 0)).toBe(flags.length);
  });
  it('reads nothing when no flag is open', () => {
    expect(openFlagGroups([])).toEqual([]);
  });
});

describe('asteriskPendingTargets (call 12: the healer, not the census, writes pending)', () => {
  it('is every annotated series with no review state, and nothing else', () => {
    const series = [
      { id: 'b', asterisk_review: null },
      { id: 'a', asterisk_review: null },
      { id: 'c', asterisk_review: 'approved' },
      { id: 'd', asterisk_review: 'pending' },
      { id: 'e', asterisk_review: null },
    ];
    expect(asteriskPendingTargets(series, new Set(['a', 'b', 'c', 'd']))).toEqual(['a', 'b']);
  });
});

describe('the class that could never fire (RM58 fix 6b)', () => {
  it('pending_other is gone from the census, its record and its permanence list', () => {
    expect(AUDIT).not.toMatch(/classes\.pending_other|pending_other: \[\]|'pending_other'/);
  });
});

describe('the census only reads (RM58 call 12)', () => {
  it('writes nothing: no update, insert, upsert or delete', () => {
    expect(AUDIT).not.toMatch(/\.(update|insert|upsert|delete)\(/);
    expect(AUDIT).not.toMatch(/import \{[^}]*\bdb\b[^}]*\} from '\.\/lib\/db'/);
  });
});

// T32 (my word of 2026-12-15): the volumes backfill trims the rows past a CLOSED source's total, a discontinued source
// beside a finished one; an open one keeps every row. Pure.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isSourceClosed } from './rulings/source-kinds';
import { trimBoundsToTotal } from './volumes';

const rows = () => [{ chapterStart: 1, chapterEnd: 10 }, { chapterStart: 11, chapterEnd: 25 }, { chapterStart: 26, chapterEnd: null }];

describe('trimBoundsToTotal', () => {
  it('trims past the total and clamps the last end, for a discontinued source as for a finished one', () => {
    for (const s of ['finished', 'discontinued']) {
      expect(trimBoundsToTotal(rows(), 20, isSourceClosed(s))).toEqual({ bounds: [{ chapterStart: 1, chapterEnd: 10 }, { chapterStart: 11, chapterEnd: 20 }], trimmed: 1 });
    }
  });
  it('keeps every row of an open source, or with no total', () => {
    for (const s of ['publishing', 'hiatus', 'none']) expect(trimBoundsToTotal(rows(), 20, isSourceClosed(s))).toEqual({ bounds: rows(), trimmed: 0 });
    expect(trimBoundsToTotal(rows(), null, true)).toEqual({ bounds: rows(), trimmed: 0 });
  });
  it('leaves the rows it was given as they were', () => {
    const given = rows();
    trimBoundsToTotal(given, 20, true);
    expect(given).toEqual(rows());
  });
});

describe('trimBoundsToTotal: a total smaller than a real boundary', () => {
  // today's behavior, the same a Finished source already had before 2026-12-15: the boundary the total falls inside is
  // kept and its end clamped to the total; one that starts past the total is dropped, all of them if the total is
  // smaller than the first start
  it('clamps the boundary it falls inside and drops the rest', () => {
    expect(trimBoundsToTotal(rows(), 5, true)).toEqual({ bounds: [{ chapterStart: 1, chapterEnd: 5 }], trimmed: 2 });
  });
  it('keeps nothing when the total is smaller than the first start', () => {
    expect(trimBoundsToTotal([{ chapterStart: 11, chapterEnd: 25 }, { chapterStart: 26, chapterEnd: null }], 5, true)).toEqual({ bounds: [], trimmed: 2 });
  });
});

describe('volumes-backfill reads the closed predicate at both sites (T32)', () => {
  // the script runs on import (it reads the database), so its wiring is read from its source: a site that goes back to
  // comparing with 'finished' fails here
  const SRC = readFileSync(resolve(process.cwd(), 'scripts/ingest/volumes-backfill.ts'), 'utf8');
  it('sets the target from isSourceClosed and trims through trimBoundsToTotal on it', () => {
    expect(SRC).toMatch(/closed: isSourceClosed\(s\.manga_status\)/);
    expect(SRC).toMatch(/trimBoundsToTotal\(bounds, t\.totalChapters, t\.closed\)/);
    expect(SRC).not.toMatch(/manga_status\s*[!=]==?\s*'finished'/);
    expect(SRC).not.toMatch(/\bt\.finished\b|finished: boolean/);
  });
});


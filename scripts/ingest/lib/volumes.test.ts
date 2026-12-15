// T32 (my word of 2026-12-15): the volumes backfill trims the rows past a CLOSED source's total, a discontinued source
// beside a finished one; an open one keeps every row. Pure.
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

// RM81: a ruling's tier from its day, pure. Every day is the case's own; no clock is read.
import { describe, expect, it } from 'vitest';
import { ALL_RULINGS } from './index';
import { GAP, TIERS, TIER_NAMES, isRulingDay, tierOf } from './tier';

describe('tierOf (RM81)', () => {
  it('a day on each side of every boundary', () => {
    expect(tierOf('2026-08-24')).toBe('revalidate');
    expect(tierOf('2026-11-30')).toBe('revalidate');
    expect(tierOf('2026-12-01')).toBe('reliable');
    expect(tierOf('2026-12-12')).toBe('reliable');
    expect(tierOf('2026-12-18')).toBe('reliable');
    expect(tierOf('2026-12-19')).toBe('more_reliable');
    expect(tierOf('2027-03-01')).toBe('more_reliable');
  });
  it('a malformed day is refused by name', () => {
    for (const bad of ['2026-12-1', '2026/12/19', '2026-02-30', '2026-13-01', '', 'yesterday', '2026-12-19T00:00'])
      expect(() => tierOf(bad)).toThrow(`ruledOn '${bad}' is not a day`);
    expect(isRulingDay('2026-02-29')).toBe(false);
    expect(isRulingDay('2028-02-29')).toBe(true);
  });
  it('the tiers are one dated list, oldest first, each day a real day', () => {
    expect(TIER_NAMES).toEqual(['revalidate', 'reliable', 'more_reliable']);
    for (let i = 1; i < TIERS.length; i++) expect(TIERS[i].from > TIERS[i - 1].from).toBe(true);
    for (const t of TIERS) expect(isRulingDay(t.from) && t.source.length > 0).toBe(true);
  });
  it('every ruling in the maps has a day the tier reads', () => {
    for (const r of ALL_RULINGS) expect(TIER_NAMES).toContain(tierOf(r.ruledOn));
  });
  it('no ruling falls between the line drawn (2026-12-01) and the day my ruling names (2026-12-12)', () => {
    expect(ALL_RULINGS.filter((r) => r.ruledOn >= GAP.from && r.ruledOn <= GAP.through).map((r) => `${r.seriesId} ${r.ruledOn}`)).toEqual([]);
  });
});

// A ruling's tier, worked out from its day (RM81; my ruling of 2026-12-19, more in docs/FINDINGS.md ▸ Eleventh
// pass): anything ruled before 2026-12 is not a hard ruling and has to be reconsidered and evaluated again,
// since it came from old logic; rulings from 2026-12-12 on are more reliable, and from 2026-12-19 on more
// reliable still. A ruling of mine is a claim to check (R1, R3), never a source; its weight follows the day it
// was made.
//
// The tier is computed from `ruledOn`, never typed on an entry (RulingEntry has no tier field, on purpose). A new tier
// is one dated line in TIERS when the methods move again, and docs/PLAN.md ▸ RM81 names it. Pure: no clock, no file.

/** the tiers, oldest first: each from its day onward, until the next line's day. The first line's day is the floor:
 * every day before the second line is in the first tier */
export const TIERS = [
  // through 2026-11-30: a claim to revalidate (my ruling: before 2026-12, old logic)
  { tier: 'revalidate', from: '0000-01-01', source: 'Sean, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass' },
  // my ruling names 2026-12-12; the line is drawn at 2026-12-01 (RM81's brief) because no entry of the maps was ruled
  // 2026-12-01 to 2026-12-11 (0 of 2,884, counted 2026-12-19), so either day gives every entry the same tier. The test
  // holds that gap empty: an entry ruled in it is the day to choose between the two (GAP below)
  { tier: 'reliable', from: '2026-12-01', source: 'Sean, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass ("from 12/12/2026 and onward more reliable")' },
  { tier: 'more_reliable', from: '2026-12-19', source: 'Sean, 2026-12-19, docs/FINDINGS.md ▸ Eleventh pass ("from today even more reliable")' },
] as const;
/** the days between the line drawn and the day my ruling names: no ruling may fall here until the line is chosen */
export const GAP = { from: '2026-12-01', through: '2026-12-11' } as const;
export type Tier = (typeof TIERS)[number]['tier'];
export const TIER_NAMES: readonly Tier[] = TIERS.map((t) => t.tier);

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
/** a real calendar day written YYYY-MM-DD */
export const isRulingDay = (s: unknown): s is string => {
  const m = typeof s === 'string' ? DAY.exec(s) : null;
  if (!m) return false;
  const d = new Date(0);
  d.setUTCFullYear(+m[1], +m[2] - 1, +m[3]); // not Date.UTC, which reads a year under 100 as 19xx
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
};

/** the tier of a ruling made on `ruledOn` (YYYY-MM-DD). A day that is not a real day is refused by name: it throws */
export function tierOf(ruledOn: string): Tier {
  if (!isRulingDay(ruledOn)) throw new Error(`tierOf: ruledOn '${ruledOn}' is not a day (YYYY-MM-DD)`);
  let at: Tier = TIERS[0].tier;
  for (const t of TIERS) if (ruledOn >= t.from) at = t.tier;
  return at;
}

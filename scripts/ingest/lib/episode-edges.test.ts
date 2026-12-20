import { describe, expect, it } from 'vitest';
import { deriveEnd, deriveStart, GLIMPSE_WORDS, isStoryRow, type EdgeRow } from './episode-edges';

const r = (unit: number, extent: EdgeRow['extent'] = 'whole', more: Partial<EdgeRow> = {}): EdgeRow => ({ unit, extent, reshown: false, ...more });

describe('deriveStart (A10, ruled again 2026-12-20)', () => {
  it('a first showing of the chapter before START is the START, at any size (Naruto 94: 165 p.14-19)', () => {
    expect(deriveStart([r(165, 'partially_adapted'), r(166), r(167)], 166)).toMatchObject({ start: 165, reason: 'first-showing-before' });
  });
  it('a re-shown page never counts, a first-time part of the same chapter does (My Hero Academia 61)', () => {
    expect(deriveStart([r(117, 'partially_adapted', { reshown: true }), r(117, 'partially_adapted'), r(118), r(121)], 118).start).toBe(117);
    expect(deriveStart([r(117, 'partially_adapted', { reshown: true }), r(118), r(121)], 118)).toMatchObject({ start: 118, reason: 'holds' });
  });
  it('a moved scene and a glimpse never set START', () => {
    expect(deriveStart([r(72, 'moved_scene'), r(73), r(74)], 73).reason).toBe('holds');
    expect(deriveStart([r(9, 'partially_adapted', { story_weight: 'glimpse' }), r(10)], 10).reason).toBe('holds');
  });
  it('a stored START whose own chapter is only re-shown here moves to the next (My Hero Academia 114: 258 first in 113)', () => {
    expect(deriveStart([r(258, 'whole', { reshown: true }), r(259), r(260)], 258)).toMatchObject({ start: 259, reason: 'start-not-shown' });
  });
  it('a story row two chapters or more before START is reported, never moved (A12)', () => {
    expect(deriveStart([r(85), r(88), r(89)], 88)).toMatchObject({ start: 88, reason: 'holds', beyond: 85 });
  });
  it('no rows: nothing is derived', () => {
    expect(deriveStart([], 10)).toMatchObject({ start: 10, reason: 'no-rows' });
  });
});

describe('deriveEnd (A47, ruled again 2026-12-20)', () => {
  it('a first-time tail of the next chapter is the END, at any size (Kingdom 103: 364 p.1-5)', () => {
    expect(deriveEnd([r(359, 'partially_adapted'), r(360), r(363), r(364, 'partially_adapted')], 363)).toMatchObject({ end: 364, reason: 'first-showing-after' });
  });
  it('a later scene pulled forward and stored as a moved scene never moves END (call 3: Demon Slayer 25)', () => {
    expect(deriveEnd([r(50), r(51), r(53, 'moved_scene')], 51).reason).toBe('holds');
  });
  it('a stored END whose own chapter is only a moved scene here moves back', () => {
    expect(deriveEnd([r(130, 'partially_adapted'), r(131), r(138), r(139, 'moved_scene')], 139)).toMatchObject({ end: 138, reason: 'end-not-shown' });
  });
  it('a story row two chapters or more past END is reported, never moved', () => {
    expect(deriveEnd([r(195), r(199), r(205, 'partially_adapted')], 199)).toMatchObject({ end: 199, reason: 'holds', beyond: 205 });
  });
});

describe('isStoryRow and GLIMPSE_WORDS', () => {
  it('a row with no unit is never story', () => {
    expect(isStoryRow({ unit: null, extent: 'whole', reshown: false })).toBe(false);
  });
  it('a glimpse is a piece with no story; a size word is not one', () => {
    expect(GLIMPSE_WORDS.test('a 1-page glimpse')).toBe(true);
    expect(GLIMPSE_WORDS.test('glimpsed only: Misaki reaches the restrained Kouzaku')).toBe(true);
    expect(GLIMPSE_WORDS.test('slivers of 29-30 (Hojo/stalker intro)')).toBe(false);
    expect(GLIMPSE_WORDS.test('tail: last few pages')).toBe(false);
  });
});

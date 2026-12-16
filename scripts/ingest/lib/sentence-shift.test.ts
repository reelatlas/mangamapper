// A ruled space shift made to a sentence's words (batch 26 wave 1, RM89): driven by the ruling's own map entry. Pure.
import { describe, expect, it } from 'vitest';
import { ALL_RULINGS } from './rulings/index';
import type { RulingEntry } from './rulings/types';
import { sentenceInside, shiftSentence, spaceShiftOf } from './sentence-shift';

// the shape N22's entry gives (a fixture: the function reads whatever the ruling says)
const N = { shift: -1, from_chapter: 30 };

describe('spaceShiftOf', () => {
  it('reads the shift and its first chapter from the series\' N22 entry in the rulings', () => {
    expect(spaceShiftOf(ALL_RULINGS, 'saint-seiya-knights-of-the-zodiac')).toEqual({ shift: -1, from_chapter: 30 });
    expect(spaceShiftOf(ALL_RULINGS, 'no-such-series')).toBeNull();
  });
  it('refuses two migrations that disagree', () => {
    const e = (value: unknown): RulingEntry => ({ seriesId: 'x', ruleId: 'N22', value, reason: 'r' } as RulingEntry);
    expect(() => spaceShiftOf([e({ shift: -1, from_chapter: 30 }), e({ shift: -1, from_chapter: 31 })], 'x')).toThrow(/disagree/);
  });
});

describe('shiftSentence', () => {
  it('moves a plain span crossing the first chapter: its high end moves, its low end below stays', () => {
    expect(shiftSentence('28-32', N, { start: 28, end: 31 })).toEqual({ sentence: '28-31', moved: true, why: 'moved' });
  });
  it('a number below the first chapter is untouched while the rest move', () => {
    expect(shiftSentence('12, 31-32', N, { start: 12, end: 31 }).sentence).toBe('12, 30-31');
  });
  it('a page range and an episode number in a parenthesis never move', () => {
    expect(shiftSentence('31 (p.30-40), 32', N, { start: 30, end: 31 }).sentence).toBe('30 (p.30-40), 31');
    expect(shiftSentence('31 (ep 30), 32', N, { start: 30, end: 31 }).sentence).toBe('30 (ep 30), 31');
  });
  it('a sentence already inside START to END is left as it is, so a second run changes nothing', () => {
    const once = shiftSentence('36-37', N, { start: 35, end: 36 });
    expect(once.sentence).toBe('35-36');
    expect(shiftSentence(once.sentence, N, { start: 35, end: 36 })).toEqual({ sentence: '35-36', moved: false, why: 'inside END already' });
  });
  it('the unit is the sentence: a span whose low end is already inside still moves whole', () => {
    expect(shiftSentence('36-37', N, { start: 35, end: 36 }).sentence).toBe('35-36');
  });
  it('a span the shift closes up is written as one chapter', () => {
    expect(shiftSentence('29-30', N, { start: 29, end: 29 }).sentence).toBe('29');
  });
  it('a sentence above END by another amount, or wholly below the shift, stays', () => {
    expect(shiftSentence('40-42', N, { start: 38, end: 39 }).why).toBe('off END by another amount');
    expect(shiftSentence('12-20', N, { start: 12, end: 19 }).why).toBe('below the shift');
  });
});

describe('sentenceInside', () => {
  it('holds the named chapters to START and END', () => {
    expect(sentenceInside('30 (part), 31', { start: 30, end: 31 })).toBe(true);
    expect(sentenceInside('28 (scene), 30-31', { start: 30, end: 31 })).toBe(false);
  });
});

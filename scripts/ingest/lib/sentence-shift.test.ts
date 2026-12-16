// A ruled space shift made to a sentence's words (batch 26 wave 1, RM89): driven by the ruling's own map entry. Pure.
import { describe, expect, it } from 'vitest';
import { ALL_RULINGS } from './rulings/index';
import type { RulingEntry } from './rulings/types';
import { chapterBounds, sentenceInside, shiftSentence, shiftedSentences, spaceShiftOf } from './sentence-shift';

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
    expect(shiftSentence(once.sentence, N, { start: 35, end: 36 })).toEqual({ sentence: '35-36', moved: false, why: 'inside START to END already' });
  });
  it('the unit is the sentence: a span whose low end is already inside still moves whole', () => {
    expect(shiftSentence('36-37', N, { start: 35, end: 36 }).sentence).toBe('35-36');
  });
  it('a sentence the move would put below START stays: it is in the ruled numbering already', () => {
    expect(shiftSentence('36, 37', N, { start: 36, end: 36 })).toEqual({ sentence: '36, 37', moved: false, why: 'outside START to END when moved' });
    expect(shiftSentence('52 (tail), 53, 54 (p.1-3)', N, { start: 52, end: 53 }).moved).toBe(false);
  });
  it('a duplicate the move makes collapses, in a span and in a list', () => {
    expect(shiftSentence('29-30', N, { start: 29, end: 29 }).sentence).toBe('29');
    expect(shiftSentence('29, 30', N, { start: 29, end: 29 }).sentence).toBe('29');
    expect(shiftSentence('28-29, 30', N, { start: 28, end: 29 }).sentence).toBe('28-29');
  });
  it('only a duplicate the move makes collapses: against a span too; one that stood before is left as written', () => {
    expect(shiftSentence('29, 30-31', N, { start: 29, end: 30 }).sentence).toBe('29-30');
    expect(shiftSentence('29, 30, 31', N, { start: 29, end: 30 }).sentence).toBe('29, 30');
    expect(shiftSentence('12, 12, 31', N, { start: 12, end: 30 }).sentence).toBe('12, 12, 30');
  });
  it('a number joined to a letter is never read, inside a parenthesis or outside; a hyphenated or parenthesized count is', () => {
    expect(shiftSentence("31 (with 33-A's opening), 32", N, { start: 30, end: 31 })).toEqual({ sentence: "31 (with 33-A's opening), 32", moved: false, why: 'not read whole' });
    expect(shiftSentence('12, 31-A', N, { start: 12, end: 30 }).why).toBe('not read whole');
    expect(shiftSentence('12 pages, 31', N, { start: 12, end: 30 }).why).toBe('not read whole');
    expect(shiftSentence('31 (12 pages), 32', N, { start: 30, end: 31 }).sentence).toBe('30 (12 pages), 31');
  });
  it('the move\'s own duplicate between two spans goes; one that stood before is kept; an unclear one leaves the sentence unmoved', () => {
    expect(shiftSentence('28-29, 30-31', N, { start: 28, end: 30 }).sentence).toBe('28-30');
    expect(shiftSentence('29, 29-30', N, { start: 29, end: 29 }).sentence).toBe('29, 29');
    expect(shiftSentence('29, 30, 30', N, { start: 29, end: 29 })).toEqual({ sentence: '29, 30, 30', moved: false, why: 'duplicate unclear' });
  });
  it('a sentence it cannot read whole is never half-moved: unmoved, and it says so', () => {
    expect(shiftSentence('31 pages 1-5, 32', N, { start: 30, end: 31 })).toEqual({ sentence: '31 pages 1-5, 32', moved: false, why: 'not read whole' });
    expect(shiftSentence('31-A, 32', N, { start: 30, end: 31 })).toEqual({ sentence: '31-A, 32', moved: false, why: 'not read whole' });
    expect(shiftedSentences([{ episode: 1, chapters_adapted: '31-A, 32', start_chapter: 30, chapter: 31 }], N).unread).toEqual([{ episode: 1, sentence: '31-A, 32' }]);
  });
  it('with a NULL START the inside test reads END alone (left as it is)', () => {
    expect(shiftSentence('36, 37', N, { start: null, end: 36 }).sentence).toBe('35, 36');
  });
  it('a count is not a chapter: a number joined to a word by a hyphen, or followed by a unit word', () => {
    expect(shiftSentence('47 (the 30-day deluge), 49', N, { start: 46, end: 48 }).sentence).toBe('46 (the 30-day deluge), 48');
    expect(shiftSentence('47 (after 30 days), 49', N, { start: 46, end: 48 }).sentence).toBe('46 (after 30 days), 48');
    expect(chapterBounds("46 (opening), 48 (the 30-day deluge, the 150-day flood). Ch 47 not adapted")).toEqual({ lo: 46, hi: 48 });
  });
  it('a sentence the move leaves outside START to END, or wholly below the shift, stays', () => {
    expect(shiftSentence('40-42', N, { start: 38, end: 39 }).why).toBe('outside START to END when moved');
    expect(shiftSentence('12-20', N, { start: 12, end: 19 }).why).toBe('below the shift');
  });
});

describe('shiftedSentences', () => {
  it('moves the plain sentences the rule moves, names a worded one, skips the episodes given', () => {
    const got = shiftedSentences([
      { episode: 1, chapters_adapted: '32', start_chapter: 31, chapter: 31 },
      { episode: 2, chapters_adapted: '32 (the duel)', start_chapter: 31, chapter: 31 },
      { episode: 3, chapters_adapted: '33', start_chapter: 32, chapter: 32 },
      { episode: 4, chapters_adapted: '31', start_chapter: 31, chapter: 31 },
      { episode: 5, chapters_adapted: null, start_chapter: null, chapter: 31 },
    ], N, new Set([3]));
    expect(got.moved).toEqual([{ episode: 1, old: '32', new: '31' }]);
    expect(got.worded).toEqual([{ episode: 2, sentence: '32 (the duel)', would: '31 (the duel)' }]);
    expect(got.unread).toEqual([]);
  });
});

describe('sentenceInside', () => {
  it('holds the named chapters to START and END', () => {
    expect(sentenceInside('30 (part), 31', { start: 30, end: 31 })).toBe(true);
    expect(sentenceInside('28 (scene), 30-31', { start: 30, end: 31 })).toBe(false);
  });
});

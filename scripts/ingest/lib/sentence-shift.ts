// A ruled space shift made to a position's WORDS (batch 26 wave 1, RM89, 2026-12-16): N22's migrations moved a series'
// stored numbers (chapter, START, continue) from one numbering into another and left its sentences (chapters_adapted)
// in the old one. shiftSentence moves the chapter numbers of a sentence the way the ruling moved the numbers, driven by
// the ruling's own map entry (spaceShiftOf reads it from the rulings: the shift and the first chapter it applies to;
// no number and no series here, P9). What it reads as a chapter is the converter's own reading
// (episode-chapters-convert.ts#chaptersNamedAnywhere) less every number a page, episode or volume word governs
// (episode-chapter-readings.ts#governedNumbers), so `p.30-40` and `(ep 30)` never move.
// THE UNIT IS THE SENTENCE, never the number: a sentence moves only when the highest chapter it names stands above the
// position's stored END by exactly the shift's size (the sign the ruling gives), every chapter from the ruling's first
// one then moves together; a sentence whose chapters already sit at or below END is left as it is, so a second run
// changes nothing. A per-number test ("leave a number already inside START to END") would break a span whose low end
// is already inside: `36-37` on START 35, END 36 would become `36-36`, not `35-36`.
import { chaptersNamedAnywhere } from './episode-chapters-convert';
import { governedNumbers } from './episode-chapter-readings';
import type { RulingEntry } from './rulings/types';

/** a space migration's own words: every chapter number from `from_chapter` up moves by `shift` */
export type SpaceShift = { shift: number; from_chapter: number };
const isShift = (v: unknown): v is SpaceShift =>
  typeof v === 'object' && v !== null && Number.isInteger((v as SpaceShift).shift) && (v as SpaceShift).shift !== 0 && Number.isFinite((v as SpaceShift).from_chapter);

/** the one N22 space migration ruled for a series, read from the rulings; null when none, thrown when two disagree */
export function spaceShiftOf(rulings: readonly RulingEntry[], seriesId: string): SpaceShift | null {
  const found = rulings.filter((r) => r.seriesId === seriesId && r.ruleId === 'N22' && isShift(r.value)).map((r) => r.value as SpaceShift);
  const distinct = [...new Map(found.map((s) => [`${s.shift}/${s.from_chapter}`, s])).values()];
  if (distinct.length > 1) throw new Error(`${seriesId}: ${distinct.length} N22 space migrations disagree; one is ruled`);
  return distinct.length ? { shift: distinct[0].shift, from_chapter: distinct[0].from_chapter } : null;
}

/** the chapters a sentence names, where they stand: the converter's places less those a marker governs */
export function chapterPlaces(sentence: string) {
  const governed = new Set(governedNumbers(sentence).map((g) => g.from));
  return chaptersNamedAnywhere(sentence).places.filter((p) => !governed.has(p.from));
}
/** the lowest and highest chapter a sentence names, or null when it names none */
export function chapterBounds(sentence: string): { lo: number; hi: number } | null {
  const values = chapterPlaces(sentence).flatMap((p) => (p.kind === 'number' ? [p.value] : [p.lo, p.hi]));
  return values.length ? { lo: Math.min(...values), hi: Math.max(...values) } : null;
}
/** the sentence's chapters all sit inside START to END (a null START bounds nothing below) */
export function sentenceInside(sentence: string, at: { start: number | null; end: number }): boolean {
  const b = chapterBounds(sentence);
  return !!b && (at.start == null || b.lo >= at.start) && b.hi <= at.end;
}

export type ShiftAnswer = { sentence: string; moved: boolean; why: 'moved' | 'names no chapter' | 'below the shift' | 'inside END already' | 'off END by another amount' };
/** the sentence in the ruled space, or the sentence as it is with why (see the header: the unit is the sentence) */
export function shiftSentence(sentence: string, shift: SpaceShift, at: { start: number | null; end: number }): ShiftAnswer {
  const places = chapterPlaces(sentence);
  const b = chapterBounds(sentence);
  if (!b) return { sentence, moved: false, why: 'names no chapter' };
  if (b.hi < shift.from_chapter) return { sentence, moved: false, why: 'below the shift' };
  if (b.hi + shift.shift === at.end) { // the highest chapter, moved, is END
    const move = (n: number) => (n >= shift.from_chapter ? n + shift.shift : n);
    let out = '', i = 0;
    for (const p of places) {
      out += sentence.slice(i, p.from);
      if (p.kind === 'number') out += String(move(p.value));
      else { const lo = move(p.lo), hi = move(p.hi); out += lo === hi ? String(lo) : sentence.slice(p.from, p.to).replace(/\d+(?:\.\d+)?/g, (d) => String(move(Number(d)))); }
      i = p.to;
    }
    out += sentence.slice(i);
    return { sentence: out, moved: true, why: 'moved' };
  }
  return { sentence, moved: false, why: b.hi <= at.end ? 'inside END already' : 'off END by another amount' };
}

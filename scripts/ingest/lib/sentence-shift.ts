// A ruled space shift made to a position's WORDS (batch 26 wave 1, RM89, 2026-12-16): N22's migrations moved a series'
// stored numbers (chapter, START, continue) from one numbering into another and left its sentences (chapters_adapted)
// in the old one. shiftSentence moves the chapter numbers of a sentence the way the ruling moved the numbers, driven by
// the ruling's own map entry (spaceShiftOf reads it from the rulings: the shift and the first chapter it applies to;
// no number and no series here, P9). What it reads as a chapter is the converter's own reading
// (episode-chapters-convert.ts#chaptersNamedAnywhere) less every number a page, episode or volume word governs
// (episode-chapter-readings.ts#governedNumbers), and less a count: a number joined to a word by a hyphen (`30-day`) or
// followed by a unit word (`30 days`, `12 pages`); so `p.30-40`, `(ep 30)` and `the 30-day deluge` never move.
// THE UNIT IS THE SENTENCE, never the number: every chapter from the ruling's first one moves together, and the move is
// made only when the moved sentence sits inside the position's stored START to END and the sentence as stored does
// not. So a sentence already in the ruled numbering stays (a second run changes nothing), and one whose move would
// leave it outside stays too (`36, 37` on 36..36: moved it would start below START). A duplicate the move makes
// collapses as a span does (`29-30` and `29, 30` both become `29`). shiftedSentences chooses the positions of a series
// a ruled shift moves: the plain sentences (no words, episode-chapter-readings.ts#hasWords) the rule moves; a worded
// one it would move is named, never moved (research wrote it, often after the migration, in the ruled numbering).
import { chaptersNamedAnywhere } from './episode-chapters-convert';
import { governedNumbers, hasWords } from './episode-chapter-readings';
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

/** a count, not a chapter: what follows the number is a hyphen and a word, or a space and a unit word */
const COUNT_AFTER = /^(?:-\p{L}|\s+(?:days?|nights?|weeks?|months?|years?|hours?|minutes?|seconds?|pages?|panels?|chapters?|episodes?|volumes?|times)(?![\p{L}0-9_]))/iu;
/** the chapters a sentence names, where they stand: the converter's places less those a marker governs and counts */
export function chapterPlaces(sentence: string) {
  const governed = new Set(governedNumbers(sentence).map((g) => g.from));
  return chaptersNamedAnywhere(sentence).places.filter((p) => !governed.has(p.from) && !COUNT_AFTER.test(sentence.slice(p.to)));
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

export type ShiftWhy = 'moved' | 'names no chapter' | 'below the shift' | 'inside START to END already' | 'outside START to END when moved';
export type ShiftAnswer = { sentence: string; moved: boolean; why: ShiftWhy };
/** every chapter from the shift's first one moved, a duplicate the move makes collapsed */
function moved(sentence: string, shift: SpaceShift): string {
  const move = (n: number) => (n >= shift.from_chapter ? n + shift.shift : n);
  let out = '', i = 0, last: number | null = null;
  for (const p of chapterPlaces(sentence)) {
    const gap = sentence.slice(i, p.from);
    i = p.to;
    if (p.kind === 'number') {
      const v = move(p.value);
      if (last === v && /^\s*,\s*$/.test(gap)) continue; // `29, 30` -> `29`: the list's duplicate collapses
      out += gap + String(v);
      last = v;
    } else {
      const lo = move(p.lo), hi = move(p.hi);
      out += gap + (lo === hi ? String(lo) : sentence.slice(p.from, p.to).replace(/\d+(?:\.\d+)?/g, (d) => String(move(Number(d)))));
      last = hi;
    }
  }
  return out + sentence.slice(i);
}
/** the sentence in the ruled space, or the sentence as it is with why (the header: the sentence is the unit) */
export function shiftSentence(sentence: string, shift: SpaceShift, at: { start: number | null; end: number }): ShiftAnswer {
  const b = chapterBounds(sentence);
  if (!b) return { sentence, moved: false, why: 'names no chapter' };
  if (b.hi < shift.from_chapter) return { sentence, moved: false, why: 'below the shift' };
  if (sentenceInside(sentence, at)) return { sentence, moved: false, why: 'inside START to END already' };
  const out = moved(sentence, shift);
  return sentenceInside(out, at) ? { sentence: out, moved: true, why: 'moved' } : { sentence, moved: false, why: 'outside START to END when moved' };
}

export type ShiftPosition = { episode: number; chapters_adapted: string | null; start_chapter: number | null; chapter: number };
/** the positions of a series a ruled shift moves (`moved`: its plain sentences the rule moves) and those it names for a
 * person (`worded`: a sentence with words the rule would move), `skip` the episodes another part of the run owns */
export function shiftedSentences(positions: readonly ShiftPosition[], shift: SpaceShift, skip: ReadonlySet<number> = new Set()) {
  const out = { moved: [] as { episode: number; old: string; new: string }[], worded: [] as { episode: number; sentence: string; would: string }[] };
  for (const p of positions) {
    if (p.chapters_adapted == null || skip.has(p.episode)) continue;
    const s = shiftSentence(p.chapters_adapted, shift, { start: p.start_chapter, end: p.chapter });
    if (!s.moved) continue;
    if (hasWords(p.chapters_adapted)) out.worded.push({ episode: p.episode, sentence: p.chapters_adapted, would: s.sentence });
    else out.moved.push({ episode: p.episode, old: p.chapters_adapted, new: s.sentence });
  }
  return out;
}

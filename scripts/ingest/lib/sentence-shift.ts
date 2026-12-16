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
// collapses as a span does (`29-30` and `29, 30` both become `29`); one that stood before the move stays as written.
// A sentence the shift cannot read whole (a count outside every parenthesis: `31 pages 1-5`, `31-A`) is never moved,
// and says so ('not read whole'). Left as it is: with a NULL START, the inside test reads END alone (nothing bounds
// below), so `36, 37` on START null, END 36 moves to `35, 36`. shiftedSentences chooses the positions of a series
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
  return readPlaces(sentence).places;
}
/** the converter's places sorted three ways: `places` the chapters; a number a marker governs is dropped; a count is
 * dropped too, but a count that stands OUTSIDE every parenthesis is `unsure` (`31 pages 1-5, 32`: is 31 a chapter
 * heading its pages, or a count? `31-A`: a chapter with a lettered part?). A sentence with an unsure number is one the
 * shift cannot read whole */
function readPlaces(sentence: string) {
  const governed = new Set(governedNumbers(sentence).map((g) => g.from));
  const depth: number[] = [];
  for (let k = 0, d = 0; k <= sentence.length; k++) { depth.push(d); d = sentence[k] === '(' ? d + 1 : sentence[k] === ')' ? Math.max(0, d - 1) : d; }
  const all = chaptersNamedAnywhere(sentence).places.filter((p) => !governed.has(p.from));
  const count = (p: (typeof all)[number]) => COUNT_AFTER.test(sentence.slice(p.to));
  return { places: all.filter((p) => !count(p)), unsure: all.filter((p) => count(p) && depth[p.from] === 0) };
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

export type ShiftWhy = 'moved' | 'names no chapter' | 'below the shift' | 'not read whole' | 'inside START to END already' | 'outside START to END when moved';
export type ShiftAnswer = { sentence: string; moved: boolean; why: ShiftWhy };
/** every chapter from the shift's first one moved; a duplicate THE MOVE makes collapses (two places that differed as
 * written and are equal moved, joined by a comma: in a list, `29, 30` -> `29`; a number then a span, `29, 30-31` ->
 * `29-30`; a span then a number, `28-29, 30` -> `28-29`; a span's own ends, `29-30` -> `29`); a duplicate that stood
 * before the move (`12, 12, 31`) is left exactly as written */
function moved(sentence: string, shift: SpaceShift): string {
  const move = (n: number) => (n >= shift.from_chapter ? n + shift.shift : n);
  // each place moved, with the text before it; lo / hi as written and as moved
  type Piece = { gap: string; text: string; lo: number; hi: number; mlo: number; mhi: number };
  const pieces: Piece[] = [];
  let i = 0;
  for (const p of chapterPlaces(sentence)) {
    const gap = sentence.slice(i, p.from);
    i = p.to;
    const [lo, hi] = p.kind === 'number' ? [p.value, p.value] : [p.lo, p.hi];
    const [mlo, mhi] = [move(lo), move(hi)];
    const text = p.kind === 'number' ? String(mlo) : mlo === mhi && lo !== hi ? String(mlo) : sentence.slice(p.from, p.to).replace(/\d+(?:\.\d+)?/g, (d) => String(move(Number(d))));
    const prev = pieces[pieces.length - 1];
    const comma = /^\s*,\s*$/.test(gap);
    if (prev && comma && prev.mhi === mlo && prev.hi !== lo) {
      if (mlo === mhi) continue; // the moved place is the one before's last: it collapses into it
      if (prev.mlo === prev.mhi) { pieces[pieces.length - 1] = { ...prev, text, lo, hi, mlo, mhi }; continue; } // a number then a span starting on it: the span stands, in the number's place
    }
    pieces.push({ gap, text, lo, hi, mlo, mhi });
  }
  return pieces.map((x) => x.gap + x.text).join('') + sentence.slice(i);
}
/** the sentence in the ruled space, or the sentence as it is with why (the header: the sentence is the unit) */
export function shiftSentence(sentence: string, shift: SpaceShift, at: { start: number | null; end: number }): ShiftAnswer {
  const b = chapterBounds(sentence);
  if (!b) return { sentence, moved: false, why: 'names no chapter' };
  if (b.hi < shift.from_chapter) return { sentence, moved: false, why: 'below the shift' };
  if (readPlaces(sentence).unsure.length) return { sentence, moved: false, why: 'not read whole' }; // never a half-moved sentence
  if (sentenceInside(sentence, at)) return { sentence, moved: false, why: 'inside START to END already' };
  const out = moved(sentence, shift);
  return sentenceInside(out, at) ? { sentence: out, moved: true, why: 'moved' } : { sentence, moved: false, why: 'outside START to END when moved' };
}

export type ShiftPosition = { episode: number; chapters_adapted: string | null; start_chapter: number | null; chapter: number };
/** the positions of a series a ruled shift moves (`moved`: its plain sentences the rule moves) and those it names for a
 * person (`worded`: a sentence with words the rule would move; `unread`: one it cannot read whole), `skip` the episodes
 * another part of the run owns */
export function shiftedSentences(positions: readonly ShiftPosition[], shift: SpaceShift, skip: ReadonlySet<number> = new Set()) {
  const out = { moved: [] as { episode: number; old: string; new: string }[], worded: [] as { episode: number; sentence: string; would: string }[], unread: [] as { episode: number; sentence: string }[] };
  for (const p of positions) {
    if (p.chapters_adapted == null || skip.has(p.episode)) continue;
    const s = shiftSentence(p.chapters_adapted, shift, { start: p.start_chapter, end: p.chapter });
    if (s.why === 'not read whole') out.unread.push({ episode: p.episode, sentence: p.chapters_adapted });
    if (!s.moved) continue;
    if (hasWords(p.chapters_adapted)) out.worded.push({ episode: p.episode, sentence: p.chapters_adapted, would: s.sentence });
    else out.moved.push({ episode: p.episode, old: p.chapters_adapted, new: s.sentence });
  }
  return out;
}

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

const UNIT = String.raw`(?:days?|nights?|weeks?|months?|years?|hours?|minutes?|seconds?|pages?|panels?|chapters?|episodes?|volumes?|times)(?![\p{L}0-9_])`;
/** a count, not a chapter: the number is joined to a unit word by a hyphen (`30-day`, read whole anywhere) or followed
 * by a space and a unit word (`30 days`, read whole inside a parenthesis) */
const HYPHEN_UNIT = new RegExp(String.raw`^-${UNIT}`, 'iu');
const SPACE_UNIT = new RegExp(String.raw`^\s+${UNIT}`, 'iu');
/** a number joined to a letter that starts no unit word (`31-A`, `33-A's`): a lettered part, or a word; never read */
const HYPHEN_LETTER = /^-\p{L}/u;
/** the chapters a sentence names, where they stand: the converter's places less those a marker governs and counts */
export function chapterPlaces(sentence: string) {
  return readPlaces(sentence).places;
}
/** the converter's places sorted three ways: `places` the chapters; a number a marker governs is dropped; a count is
 * dropped too (`30-day` anywhere, `30 days` inside a parenthesis). `unsure`: a number joined to a letter by a hyphen
 * with no unit word, inside a parenthesis or outside (`31-A`, `33-A's`: a lettered part?), and a number followed by a
 * unit word OUTSIDE every parenthesis (`31 pages 1-5, 32`: a chapter heading its pages, or a count?). A sentence with
 * an unsure number is one the shift cannot read whole */
function readPlaces(sentence: string) {
  const governed = new Set(governedNumbers(sentence).map((g) => g.from));
  const depth: number[] = [];
  for (let k = 0, d = 0; k <= sentence.length; k++) { depth.push(d); d = sentence[k] === '(' ? d + 1 : sentence[k] === ')' ? Math.max(0, d - 1) : d; }
  const all = chaptersNamedAnywhere(sentence).places.filter((p) => !governed.has(p.from));
  const after = (p: (typeof all)[number]) => sentence.slice(p.to);
  const count = (p: (typeof all)[number]) => HYPHEN_UNIT.test(after(p)) || (SPACE_UNIT.test(after(p)) && depth[p.from] > 0);
  const unsure = (p: (typeof all)[number]) => (HYPHEN_LETTER.test(after(p)) && !HYPHEN_UNIT.test(after(p))) || (SPACE_UNIT.test(after(p)) && depth[p.from] === 0);
  return { places: all.filter((p) => !count(p) && !unsure(p)), unsure: all.filter(unsure) };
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

export type ShiftWhy = 'moved' | 'names no chapter' | 'below the shift' | 'not read whole' | 'duplicate unclear' | 'inside START to END already' | 'outside START to END when moved';
export type ShiftAnswer = { sentence: string; moved: boolean; why: ShiftWhy };
/** every chapter from the shift's first one moved; a duplicate THE MOVE makes goes (two places joined by a comma that
 * differed as written and are equal moved), and a duplicate that stood before the move is left exactly as written:
 *   `29, 30` -> `29`             a list: the moved number collapses into the one before
 *   `29-30` -> `29`              a span's own ends
 *   `29, 30-31` -> `29-30`       a number then a span starting on it: the span stands, in the number's place
 *   `28-29, 30` -> `28-29`       a span then a number: the number collapses into the span
 *   `28-29, 30-31` -> `28-30`    a span then a span starting on its end: one span, the first's start to the second's end
 *   `29, 29-30` -> `29, 29`      the span's own ends collapse; `29` and the span's `29` stood as a duplicate before
 *   `12, 12, 31` -> `12, 12, 30` a duplicate that stood before
 *   `29, 30, 30` -> null         the second `30` duplicates both a move-made `29` and a written `30`: the rule does not
 *                                say which it is, so the sentence is not moved ('duplicate unclear')
 * null: a shape the rule does not settle */
function moved(sentence: string, shift: SpaceShift): string | null {
  const move = (n: number) => (n >= shift.from_chapter ? n + shift.shift : n);
  // each place moved, with the text before it; lo / hi as written and as moved; `gone` the written values collapsed into it
  type Piece = { gap: string; text: string; lo: number; hi: number; mlo: number; mhi: number; gone: number[] };
  const pieces: Piece[] = [];
  let i = 0;
  for (const p of chapterPlaces(sentence)) {
    const gap = sentence.slice(i, p.from);
    const written = sentence.slice(p.from, p.to);
    i = p.to;
    const [lo, hi] = p.kind === 'number' ? [p.value, p.value] : [p.lo, p.hi];
    const [mlo, mhi] = [move(lo), move(hi)];
    const text = p.kind === 'number' ? String(mlo) : mlo === mhi && lo !== hi ? String(mlo) : written.replace(/\d+(?:\.\d+)?/g, (d) => String(move(Number(d))));
    const prev = pieces[pieces.length - 1];
    if (prev && /^\s*,\s*$/.test(gap) && prev.mhi === mlo && prev.hi !== lo) {
      if (prev.gone.includes(lo)) return null; // `29, 30, 30`: the duplicate is both the move's and the writer's
      if (mlo === mhi) { prev.gone.push(lo); continue; } // a number (or a span the move closes) collapses into the place before
      if (prev.mlo === prev.mhi) { pieces[pieces.length - 1] = { ...prev, text, lo, hi, mlo, mhi, gone: [...prev.gone, prev.lo] }; continue; } // number then span
      const dash = /\s*[-–—]\s*/.exec(prev.text)?.[0] ?? '-';
      pieces[pieces.length - 1] = { ...prev, text: `${prev.mlo}${dash}${mhi}`, hi, mhi, gone: [...prev.gone, lo] }; // span then span
      continue;
    }
    pieces.push({ gap, text, lo, hi, mlo, mhi, gone: [] });
  }
  return pieces.map((x) => x.gap + x.text).join('') + sentence.slice(i);
}
/** the sentence in the ruled space, or the sentence as it is with why (the header: the sentence is the unit) */
export function shiftSentence(sentence: string, shift: SpaceShift, at: { start: number | null; end: number }): ShiftAnswer {
  const b = chapterBounds(sentence);
  // never a half-moved sentence: an unsure number, where any number read or unsure reaches the shift, stops it
  const values = [...chapterPlaces(sentence), ...readPlaces(sentence).unsure].flatMap((p) => (p.kind === 'number' ? [p.value] : [p.lo, p.hi]));
  if (readPlaces(sentence).unsure.length && values.some((v) => v >= shift.from_chapter)) return { sentence, moved: false, why: 'not read whole' };
  if (!b) return { sentence, moved: false, why: 'names no chapter' };
  if (b.hi < shift.from_chapter) return { sentence, moved: false, why: 'below the shift' };
  if (sentenceInside(sentence, at)) return { sentence, moved: false, why: 'inside START to END already' };
  const out = moved(sentence, shift);
  if (out === null) return { sentence, moved: false, why: 'duplicate unclear' };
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

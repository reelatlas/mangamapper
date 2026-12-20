// RM101 (2026-12-20), the continues: nine continue points set by hand at an episode's old END, which the edges applied
// on 2026-12-20 (apply-edges.ts, my call 5 of RM81 wave 2; docs/changelog.md §12.199) left one chapter behind:
// continue_offwalk_curated went 7 -> 17 at that apply's heal. In batch26/rulings-w6-continues.ts's shape (P10): each is
// a RELEASE, the value is the walk's own today, so the row stops being curated and the coverage healer derives it from
// here on (C5, C7). None of the nine notes carries a page fact the walk cannot see: each was the walk's own value at
// the old END ("CONVERTED to the walk"), held by hand.
// My go, 2026-12-20: put to me as a table of ten in chat; my answer asked whether C2 obliges the point to leave the END
// chapter (it does not: "the END while the END chapter is still OPEN", C1) and said to go forward with what is sound.
// Each of the nine fits my own words that day: "if a chapter is shown at end of ep and next episode starts w that ch
// the continue point can definitely be the same chapter". The tenth, fist-of-the-north-star 144, is NOT here: its next
// episode opens one chapter back (195), my ruling of 2026-09-02 holds it at 195, and it waits for my look.
import type { ContinueRuling } from '../../lib/continues';

export const RM101_CONTINUES_RULED = '2026-12-20';
/** the clause every reason opens with */
export const GO = 'my go of 2026-12-20 (RM101, the ten continues)';
const why = (end: number, next: number, shown: string) =>
  `${GO}: the END is ${end} since the edges were read from the rows (A47), ${shown}, and ep ${next} opens on ${end}: chapter ${end} is still open after this episode, so the book opens at ${end} (C1, C2)`;

export const RM101_CONTINUES: ContinueRuling[] = [
  { action: 'release', series_id: 'black-butler', episode: 57, was: 85, ruled: 86, why: why(86, 58, 'chapter 85 is shown whole and 86 in its opening pages') },
  { action: 'release', series_id: 'bleach', episode: 153, was: 262, ruled: 263, why: why(263, 154, 'the row holds 262 (p.15-19) and 263 (p.1-2); what the episode jumps over (256 from p.5 to 262 p.14) is a fact on the row, named in its note, and never moves the point (C2)') },
  { action: 'release', series_id: 'd-gray-man', episode: 71, was: 85, ruled: 86, why: why(86, 72, 'chapter 85 is finished here (p.10 onward) and 86 is shown in p.11-14') },
  { action: 'release', series_id: 'fist-of-the-north-star', episode: 126, was: 171, ruled: 172, why: why(172, 127, 'chapters 169-171 are shown whole and 172 in p.3-6') },
  { action: 'release', series_id: 'hajime-no-ippo-the-fighting', episode: 125, was: 405, ruled: 406, why: why(406, 126, 'chapter 405 is shown to its last page (p.1, 3, 5-19) and 406 in p.2-5') },
  { action: 'release', series_id: 'naruto-shippuden', episode: 117, was: 350, ruled: 351, why: why(351, 118, 'chapters 349 and 350 are shown whole and 351 in its opening pages') },
  { action: 'release', series_id: 'platinum-end', episode: 17, was: 33, ruled: 34, why: `${GO}: the END is 34 since the edges were read from the rows (A47), chapters 32 and 33 are shown whole and 34 in p.2-9: chapter 34 is still open after this episode, so the book opens at 34 (C1, C2)` },
  { action: 'release', series_id: 'record-of-ragnarok', episode: 14, was: 24, ruled: 25, why: why(25, 15, 'chapter 24 is finished here (p.27-54; p.1-26 were ep 13) and 25 is shown in p.1-3') },
  { action: 'release', series_id: 'yowamushi-pedal', episode: 1, was: 2, ruled: 3, why: why(3, 2, 'chapter 2 is shown in p.1-30 and 3 in p.1-5') },
];

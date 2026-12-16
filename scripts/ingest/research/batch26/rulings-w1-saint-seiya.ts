// Batch 26 wave 1 (RM89), Saint Seiya apart: my hold on saint-seiya-knights-of-the-zodiac.json lifted to a DRY RUN on
// 2026-12-16, not to an apply; every entry below is a proposal until I rule on that dry run. Read with V6 and N22 under
// the series' heading in docs/rulings.md: the original volumes hold 109 chapters, English Wikipedia's "chapter 30" is a
// phantom, and N22 moved every stored number of 30 or more down one. The verdict finds the same at the sentences: they
// were written in the Deluxe / en-WP numbering, one above the stored START and END from 30 on.
// (a) the four lists (sentence_after, and the rows from the reading); (b) the five neighbor repairs the verdict proposes,
// which no ask forces. (c), the plain sentences still in the Wikipedia numbering, is not a map: apply-w1-saint-seiya.ts
// finds them from the stored rows and moves them by N22's own entry (lib/sentence-shift.ts).
import type { Ruling } from './rulings-w1';

export const SS = 'saint-seiya-knights-of-the-zodiac';
const F = 'saint-seiya-knights-of-the-zodiac.json';
const proposal = 'medium; a proposal on the dry run I lifted the hold to on 2026-12-16, not yet ruled';

export const SS_RULINGS: Ruling[] = [
  // (a) the four lists
  { series: SS, episode: 43, field: 'chapters_adapted', file: F, list: 43, kind: 'sentence', confidence: 'medium', why: `the stored "30" is the Deluxe / en-WP number of 金牛宮の戦闘; in the original edition (the space of START and END 29) the Taurus duel is ch 29, and ep 43 is its middle; ${proposal}` },
  { series: SS, episode: 44, field: 'chapters_adapted', file: F, list: 44, kind: 'sentence', confidence: 'medium', why: `"30-31" are the Deluxe numbers of original 29 and 30 (the stored START and END); ep 44 has ch 29's broken horn and ch 30's Gemini maze, both split; ${proposal}` },
  { series: SS, episode: 62, field: 'chapters_adapted', file: F, list: 62, kind: 'sentence', confidence: 'medium', why: `"38" is the Deluxe number of original 37 (the stored START and END); ep 62 has ch 37's Hyoga-and-Milo beats, its Gold Cloth resonance being ep 63's; ${proposal}` },
  { series: SS, episode: 63, field: 'chapters_adapted', file: F, list: 63, kind: 'sentence', confidence: 'medium', why: `"38-39" are the Deluxe numbers of original 37 and 38 (the stored START and END); ep 63 has ch 37's Sagittarius Cloth beats and ch 38's arrow fired; ${proposal}` },
  // (b) the five neighbor repairs (no ask forces them; the verdict proposes each as a new ruling)
  { series: SS, episode: 41, field: 'chapters_adapted', file: F, list: 43, kind: 'repair', confidence: 'medium', why: `ch 29 runs across eps 41-44, so a bare 29 says it was seen whole after ep 41; ${proposal}` },
  { series: SS, episode: 42, field: 'chapters_adapted', file: F, list: 43, kind: 'repair', confidence: 'medium', why: `ch 29 continues through eps 43 and 44, so the bare 29 overstates ep 42; ${proposal}` },
  { series: SS, episode: 45, field: 'chapters_adapted', file: F, list: 44, kind: 'repair', confidence: 'medium', why: `"31-32" are the Deluxe numbers of original 30 and 31 (the stored START and END); ch 30's opening is ep 44's and ch 31's Ikki beat ep 46's; ${proposal}` },
  { series: SS, episode: 61, field: 'chapters_adapted', file: F, list: 62, kind: 'repair', confidence: 'medium', why: `the same Deluxe "37" (original 36, the stored START and END) beside ep 62; a number change only; ${proposal}` },
  { series: SS, episode: 65, field: 'chapters_adapted', file: F, list: 63, kind: 'repair', confidence: 'medium', why: `Deluxe 40 is original 39; ep 65 opens on ch 38's Shura beat (START 38) and has ch 39's strikes and Aiolos account; ${proposal}` },
];

/** the four lists whose rows come from the verdict's reading */
export const SS_RULED_LISTS = SS_RULINGS.filter((r) => r.kind === 'sentence');

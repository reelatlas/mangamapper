// Batch 26 wave 5, the continues (RM89): my ruling of 2026-12-16 (call 57 in docs/FINDINGS.md, tenth pass), to a DRY RUN
// I read before anything is written. The walk was corrected today (a closing share such as "p.6-end" finishes its
// chapter, C2 amended 2026-12-16), and continue_offwalk_curated listed 13 rows; six of its rows, the ones the corrected
// walk newly disagrees with or that today's sentences changed, are these, and I ruled all six corrected.
// THE TWO ANSWERS (lib/continues.ts#planContinueRulings decides which is which; this map only states them, P10):
// - RELEASE, five rows: the value I ruled is the walk's own today, so the row stops being curated and the coverage
//   healer derives it from here on. C5: "the healer derives the value; the apply writes a curated continue only where
//   the verdict carries page-level facts the walk cannot see". These five notes open "CONVERTED to the walk (C2 amended
//   2026-09-07 …)": convert-curated-continues.ts (an EVENT script, read, never run) moved the value to the walk of that
//   day and kept the row manual "(the ruling converts, it does not re-derive)", so its research words stayed. No ledger
//   record makes a converted row a kind of its own: C7 knows manual, healer and source, and C6 lets a curated value
//   stand "for the facts its note carries". What these notes carry past the old walk's words is nothing on the dragon
//   ball rows ("was 454 [parity]: ", empty) and, on hunter-x-hunter 79, batch 20's page facts for ch 142 and ch 144-145,
//   which the stored sentences of eps 79 and 80 now hold ("142 (part)", "142 (tail — Jispa's death)", "144 (part)",
//   "145 (part)", "145 (tail)"), where the walk reads them. A curated value that restates the walk is dead weight
//   (apply-batch). The release changes continue_source only; the healer's next run writes the rest.
// - CURATE, naruto-shippuden 154: the value I ruled (410) is not the walk's (416), on purpose: the walk reads the worded
//   spans of eps 142 and 143 as whole, a known gap left for RM78 step 4, so the row stays curated (C7), kind walk (C6:
//   "A curated one may stand for the facts its note carries, its kind walk"; docs/labels.md ▸ Continue point, "Next
//   chapter"), its note saying what the walk cannot see. It is recorded in lib/rulings/curated-continues.ts, the map the
//   audit reads so a ruled disagreement is never listed as stale (curatedStandsByRuling's 'ruled'), retired when RM78
//   step 4 makes the walk say 410.
import type { ContinueRuling } from '../../lib/continues';

export const W5_CONTINUES_RULED = '2026-12-16';
/** the clause every reason opens with */
export const CALL57 = 'my ruling of 2026-12-16 (call 57)';

export const W5_CONTINUES: ContinueRuling[] = [
  { action: 'release', series_id: 'dragon-ball-z-kai', episode: 118, was: 453, ruled: 454, why: `${CALL57}: the sentence holds "453 (p.6-end), 454 (p.1-2)", and ep 117 holds "453 (p.1-6)": ch 453's closing share is here, so 453 is finished and the book opens at 454 (END 453 + 1, which the display derives; 454's two pages are a sliver, A47)` },
  { action: 'release', series_id: 'dragon-ball-z-kai', episode: 119, was: 454, ruled: 455, why: `${CALL57}: the sentence holds "454 (p.3-end), 455 (p.1-5)": ch 454's closing share is here, so the book opens at 455` },
  { action: 'release', series_id: 'dragon-ball-z-kai', episode: 136, was: 477, ruled: 478, why: `${CALL57}: the sentence holds "477 (p.5-end), 478 (p.1-3)": ch 477's closing share is here, so the book opens at 478` },
  { action: 'release', series_id: 'dragon-ball-z-kai', episode: 156, was: 507, ruled: 508, why: `${CALL57}: the sentence holds "507 (p.6-end), 508 (p.1-3,5)": ch 507's closing share is here, so the book opens at 508` },
  { action: 'release', series_id: 'hunter-x-hunter', episode: 79, was: 146, ruled: 145, why: `${CALL57}: the episode holds "145 (part)" and ep 80 "145 (tail)": ch 145 is still open after ep 79, so the book opens at 145 (C1), not 146` },
  {
    action: 'curate', series_id: 'naruto-shippuden', episode: 154, was: 409, chapter: 410, kind: 'walk',
    note: "CURATED (batch 26 wave 5, 2026-12-16, Sean ruled, call 57): open the book at ch 410. Ch 409 is whole in this episode. Ch 410 is not finished before ep 155: ep 142's '410-411' is the Taka half, and ep 155 holds 410's Naruto half (its sentence: the Taka halves were adapted in eps 142-143). The walk cannot see this: it reads the worded spans of eps 142 and 143 as whole and steps over ch 410-415 to 416. Ruled in lib/rulings/curated-continues.ts until RM78 step 4 reads those words; then it is released to the walk.",
    why: `${CALL57}: chapter 409 is whole in this episode and 410's Naruto half airs in ep 155, so the book opens at 410. The walk says 416 here, which is wrong: it reads the worded spans of eps 142 and 143 as whole (a known gap left for RM78 step 4), so this one is set by hand, recorded in lib/rulings/curated-continues.ts so the census reads it as ruled, and released when RM78 step 4 makes the walk say 410`,
  },
];

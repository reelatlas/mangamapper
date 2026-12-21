// THE COVERAGE HEALER — C2 (amended 2026-12-13, "the point flows forward"; Sean, RM58 wave 4b) over every anchored
// canon / mixed row: continue_chapter = the END while it is still open (C1), else END + 1 stepping over every chapter
// finished at or before this episode; a chapter the episode jumped over never moves it, and is a fact on the row the
// note words (lib/coverage.ts#walkContinue / rowFacts / continueNote — the ONE derivation the audit and the apply read
// too, P2). Rules:
//   - a HEALER row (continue_source 'healer', or null with a value, or no continue): written when the walk stores a
//     value (kind open / walk / post_series, or an END + 1 whose row carries a note, stored as walk) and the stored row
//     differs; CLEARED when the walk stores nothing (END + 1, nothing to note: the display derives it) and a healer
//     value stands, an END + 1 [walk] too (lib/coverage.ts#healerRowSettled, 2026-12-16). Value, kind, the ruled note. A stored 'hole' (retired 2026-12-13, C6) is re-derived whole.
//   - a CURATED row (continue_source 'manual' — an apply / ruling — or 'source') is never overwritten (C7): the audit
//     lists a disagreement (continue_offwalk_curated) for Sean; the healer only migrates a stale KIND vocabulary
//     ('parity' / 'unseen' / 'hole', or none) where the VALUE already agrees with the walk.
//   - loose series (borrow-maps) and series without an instrument are not walked (A40 / T25). A healer value left on
//     one is CLEARED (C7: no walk stands behind it; lib/coverage.ts#healerLeftoverOffWalk); a curated row there is
//     never touched.
// Re-runnable; converges in one pass. --dry-run prints every change, the stored value first, without writing.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-coverage-continues.ts [--dry-run] [seriesId ...]
// The decision, row by row, is lib/continue-plans.ts#planHealerContinues (RM78 step 4 piece 6, 2026-12-20: moved there
// unchanged, P2, so the dry run of every point that would move reads the same plan); this script executes its steps in
// order and prints them.
import { db, selectAll, DRY_RUN } from './lib/db';
import { updateContinue, walkFromInput } from './lib/continues';
import type { AnchorWriteClient } from './lib/anchor-research-write';
import { planHealerContinues, type HealerStep } from './lib/continue-plans';
import { readWalkInput } from './lib/walk-input';

const DRY = DRY_RUN;
const ONLY = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const quote = (note: string | null | undefined): string => (note ? `"${String(note).slice(0, 150)}"` : '(no note)');

/** the line a step prints; a leave prints none */
function stepLine(st: HealerStep): string | null {
  const row = st.stored, w = st.walk, set = st.set ?? {};
  if (st.action === 'clear' && (st.reason === 'series_loose' || st.reason === 'series_no_instrument'))
    return `  ep${st.episode}: healer continue ${row.continue_chapter ?? '(none)'} [${row.continue_kind ?? 'no kind'}] ${quote(row.continue_note)} CLEARED — the series is not walked (${st.reason === 'series_loose' ? 'loose, A40' : 'no instrument, T25'}), so no healer value stands (C7)`;
  if (st.action === 'restamp') return `  ep${st.episode}: curated continue ${row.continue_chapter} — kind ${row.continue_kind ?? 'null'} → ${set.continue_kind} (C6 vocabulary; value and note kept)`;
  if (st.action === 'clear') return `  ep${st.episode}: healer continue ${row.continue_chapter} [${row.continue_kind ?? 'no kind'}] ${quote(row.continue_note)} CLEARED — the walk says END + 1 = ${Math.floor(w!.end) + 1} with nothing to note (derived)`;
  if (st.action === 'write') return `  ep${st.episode}: continue ${row.continue_chapter ?? '(none)'} [${row.continue_kind ?? 'no kind'}] ${quote(row.continue_note)} → ${w!.value} [${set.continue_kind}] ${quote(w!.note)}`;
  return null;
}

async function main() {
  // C2: the walk's one reader (lib/walk-input.ts) and its one build (lib/continues.ts#walkFromInput), in the healer's
  // scope (walkedInScope: not loose, a mode set, an instrument, T25), A44's suppressed rows passed (RM78 step 4 piece 1)
  const input = await readWalkInput(selectAll, ONLY.length ? ONLY : null);
  const plan = planHealerContinues(input, walkFromInput(input, 'healer'));
  // a series' lines print once its steps are done, as before: the series not walked first, then the walked ones
  let current: string | null = null;
  let lines: string[] = [];
  const flush = () => { if (current != null && lines.length) console.log(`== ${current}\n${lines.join('\n')}`); lines = []; };
  for (const st of plan.steps) {
    if (st.series_id !== current) { flush(); current = st.series_id; }
    const line = stepLine(st);
    if (line == null) continue;
    lines.push(line);
    if (DRY) continue;
    // the one update of a continue (lib/continues.ts#updateContinue, P2); a restamp's error now stops the run too, as a
    // write's always did
    if (!(await updateContinue(db as unknown as AnchorWriteClient, st, st.set!))) throw new Error(`${st.series_id} ep${st.episode}: no row matched the update (the row is gone since the read)`);
  }
  flush();
  const { written, cleared, restamped, curatedOff, clearedOffWalk } = plan.counts;
  console.log(`\n[coverage] ${plan.series} series, ${plan.rowsWalked} rows walked: written ${written}, cleared ${cleared}, kinds restamped ${restamped}; healer values cleared on series not walked ${clearedOffWalk}; curated rows off the walk (listed by the census, never touched) ${curatedOff}${DRY ? ' — DRY RUN, nothing written' : ''}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

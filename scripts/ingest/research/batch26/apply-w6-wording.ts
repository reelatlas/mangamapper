// Batch 26 wave 6 (RM89): one sentence's words corrected the same hour it was applied (2026-12-17). btooom 12's
// sentence, as I ruled it (call 58) and as apply-w6.ts wrote it, said of chapter 49 "…; its closing flashback of his son
// and the thugs is not in the episode". The coverage walk reads the words "not in" as the chapter NOT adapted
// (lib/coverage.ts#spanReadings: 49 never), where the fact is that the episode adapts 49 to its p.43 (part): found by the
// census's walk_touch_offrows after the apply. The fact I ruled is unchanged; the clause about what is left out moves to
// the row's note, where it already stands (episode_chapters, chapter 49), and the sentence says what IS adapted.
// A sentence says what an episode adapts; what it leaves out is a note's (PROTOCOL.md, the fan-scan bullet).
// The change is typed here, held to the sentence apply-w6.ts wrote; the one writer (lib/anchor-research-write.ts) plans
// it, answers the gates and writes by compare-and-set. After it: out/btooom.json's sentence_after and reading are
// brought level, the readings exported again (readings-w1.ts --map w6) and btooom 12's rows replaced.
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w6-wording.ts --dry-run
//   … --apply --expect-changes N --expect-plan H
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, researchApplyFlags, type AnchorClient, type ResearchChange } from '../../lib/anchor-research-write';
import { planLines, readMode } from './w1-common';

const NAME = '[batch26 apply-w6-wording]';
/** applied 2026-12-17 (plan 2bcdc5d09972): kept as the record; the writer refuses two changes of one field in one plan,
 * so a step that stands is not planned again beside the step after it */
export const W6_WORDING_APPLIED: ResearchChange[] = [
  {
    series_id: 'btooom', episode: 12, field: 'chapters_adapted',
    old: "47 (p.31-46: Taira's delusion at the tower, relocated), 48 (from p.21: the lock-on and the Homing BIM attack), 49 (to p.43: Taira's death and Ryota's grief; its closing flashback of his son and the thugs is not in the episode), 50 (complete, to its last page)",
    new: "47 (p.31-46: Taira's delusion at the tower, relocated), 48 (from p.21: the lock-on and the Homing BIM attack), 49 (to p.43: Taira's death and Ryota's grief), 50 (complete, to its last page)",
    why: 'the walk reads "not in the episode" as chapter 49 not adapted; the episode adapts it to p.43. What is left out (the closing flashback, p.44-46) stays in the row\'s note',
  },];
export const W6_WORDING: ResearchChange[] = [
  // 2026-12-17, later the same sitting (my call 64 and my word "do whatever it recommends"): my own viewing of the episode
  // shows chapter 48's approach page (p.20) again before the lock-on, so its share begins at p.20; and "relocated" comes
  // off chapter 47's stretch for the reason "not in" came off 49's: the walk read it as chapter 47 never adapted, where
  // the episode adapts its p.31-46 (the word stays in the row's note)
  {
    series_id: 'btooom', episode: 12, field: 'chapters_adapted',
    old: "47 (p.31-46: Taira's delusion at the tower, relocated), 48 (from p.21: the lock-on and the Homing BIM attack), 49 (to p.43: Taira's death and Ryota's grief), 50 (complete, to its last page)",
    new: "47 (p.31-46: Taira's delusion at the tower), 48 (from p.20: the Homing BIM's approach and attack), 49 (to p.43: Taira's death and Ryota's grief), 50 (complete, to its last page)",
    why: 'my viewing of 2026-12-17: the episode shows the Homing BIM\'s approach (48 p.20) again before the lock-on (p.21); and the walk read "relocated" as chapter 47 not adapted',
  },
];

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const input = await readResearchInput(selectAll, W6_WORDING.map((c) => c.series_id), boundsFor);
  const plan = planResearchedChanges(input, W6_WORDING);
  console.log(`${NAME} ${W6_WORDING.length} typed changes${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  for (const l of planLines(plan)) console.log(l);
  for (const x of plan.standing) console.log(`  STANDS ${x}`);
  for (const r of plan.refused) console.log(`  REFUSED ${r}`);
  console.log(`  plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    const f = researchApplyFlags(plan);
    console.log(f ? `\nTo write them: npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w6-wording.ts ${f}` : '\nNo apply line: every refusal and every gate answer is curated first (P10)');
    return;
  }
  const got = await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: mode.expectChanges, expectPlan: mode.expectPlan, review: false, log: (x) => console.log(x) });
  console.log(`${NAME} wrote ${got.changes} changes on ${got.positions} positions`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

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
  },
  // applied 2026-12-17 (plan 47aafee86512), later the same sitting (my call 64 and my word "do whatever it recommends"): my own viewing of the episode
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
export const W6_WORDING: ResearchChange[] = [
  // 2026-12-17, the eighth sitting: my own viewing of kingdom season 1 episode 16 on Crunchyroll, read against the scan's
  // pages (out/kingdom.json, list 16). The dinner (chapter 48 p.124-125, at about 3:13) joins the granary work, so 48's
  // first share takes its pages; Sai Taku's "I will only serve the strong" (chapter 98 p.35, at 14:45) is in the episode;
  // chapter 100's stretch opens on p.64, where the outburst begins on the page. START 48 and END 48 stand (my call 66).
  // My answer to the follow-up, the same sitting: at 16:36, still in the hall, Ryo Fui's numb legs, then the faction's
  // exit down the steps (chapter 99 p.55-58), so a scene of 99 joins the list; the Six Great Generals exchange before
  // it on the page (p.41-54) stays unplaced.
  {
    series_id: 'kingdom', episode: 16, field: 'chapters_adapted',
    old: "48 (part: Shin's granary work), 96 (part: the news of Ryo Fui's arrival, its last scene), 97 (part: Ryo Fui's entrance with the four pillars), 98 (p.26-32: Ryo Fui's admission, Sei's meek answer), 100 (p.65-74: Sei's outburst and his talk with Shin on the wall), 48 (closing pages: the Wei call-up, p.130-132)",
    new: "48 (p.122-125: Shin's granary work and the dinner), 96 (part: the news of Ryo Fui's arrival, its last scene), 97 (part: Ryo Fui's entrance with the four pillars), 98 (p.26-32: Ryo Fui's admission, Sei's meek answer), 98 (p.35: Sai Taku's 'I will only serve the strong'), 99 (p.55-58: Ryo Fui's numb legs, his own vassals as the six, the faction's exit down the steps), 100 (p.64-74: Sei's outburst and his talk with Shin on the wall), 48 (closing pages: the Wei call-up, p.130-132)",
    why: 'my viewing of 2026-12-17: the dinner (48 p.124-125) and Sai Taku\'s line (98 p.35) are in the episode, in the applied order, the notice last; the scan shows the outburst opening on 100 p.64; and at 16:36 Ryo Fui\'s numb legs and the faction\'s exit down the steps (99 p.55-58)',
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

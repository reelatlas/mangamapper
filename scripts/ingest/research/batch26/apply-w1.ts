// Batch 26 wave 1 (RM89's first pass), APPLY of the sentences and the repairs: my rulings of 2026-12-16 on the wave's
// table ("yes to all your recommended"), the entries in rulings-w1.ts (P10). File-driven: `new` is read from the
// verdict file (the list's sentence_after, or the repair's new) and `old` is the value the verdict read; the one writer
// (lib/anchor-research-write.ts) refuses an entry whose stored value is not that `old`, answers every position by the
// gates (A44, A1, A10, A47, the volume at write, P8's move to manual) and writes by compare-and-set. Saint Seiya is
// apart (apply-w1-saint-seiya.ts, its own map).
// The note and asterisk_review (my words for this batch, stated once here): nothing is written to either. Batch 24's
// convention replaced the whole note with the verdict's words cut to 600 characters, which on these rows would drop the
// rulings their notes carry (kamisama-kiss 10's batch-16 RULED clause); and asterisk_review tracks the review of a
// series' annotations (migration 20260825110000), which this apply does not write.
// The rows of the ten lists in episode_chapters are written after this apply, through apply-episode-chapter-readings.ts
// (readings-w1.ts's header has the sequence).
//   --dry-run                                     prints every change, the tier and START / END before and after, every
//                                                 gate's answer, the plan hash and the exact apply line; writes nothing
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1.ts --dry-run
import { readdirSync } from 'node:fs';
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { applyResearchedPlan, planResearchedChanges, readResearchInput, researchApplyFlags, type AnchorClient } from '../../lib/anchor-research-write';
import { HELD_FILES, OUT, RULINGS } from './rulings-w1';
import { changesOf, planLines, readMode, readVerdict } from './w1-common';

const NAME = '[batch26 apply-w1]';
const NOTE: string | null = null; // see the header: nothing appended
const REVIEW = false; // see the header: no annotation is written

/** what the verdicts propose that no entry rules: reported, never applied (P10) */
function unruled(): string[] {
  const out: string[] = [];
  const has = (sid: string, ep: number, field: string, kind: string) => RULINGS.some((r) => r.series === sid && r.episode === ep && r.field === field && r.kind === kind);
  for (const file of readdirSync(OUT).filter((f) => f.endsWith('.json')).sort()) {
    if (HELD_FILES.includes(file)) { out.push(`  ${file}: apart (apply-w1-saint-seiya.ts), not read here`); continue; }
    const v = readVerdict(file);
    for (const l of v.lists) {
      if (l.answer !== 'settled') { out.push(`  ${v.series_id} ep ${l.episode}: ${l.answer}, not ruled`); continue; }
      if (l.sentence_after !== l.sentence && !has(v.series_id, l.episode, 'chapters_adapted', 'sentence')) out.push(`  ${v.series_id} ep ${l.episode}: sentence_after not ruled`);
      for (const x of l.repairs ?? []) if (!has(v.series_id, x.episode, x.field, 'repair')) out.push(`  ${v.series_id} ep ${x.episode} ${x.field} (repair of list ${l.episode}): not ruled`);
    }
    for (const f of v.flags_for_sean ?? []) out.push(`  ${v.series_id} flag for Sean, not ruled: ${f.slice(0, 140)}${f.length > 140 ? '…' : ''}`);
  }
  return out;
}

async function main() {
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const changes = changesOf(RULINGS, HELD_FILES);
  const input = await readResearchInput(selectAll, changes.map((c) => c.series_id), boundsFor);
  const plan = planResearchedChanges(input, changes, { note: NOTE });
  const positions = new Set(RULINGS.map((r) => `${r.series}#${r.episode}`)).size;
  console.log(`${NAME} ${RULINGS.length} ruled entries on ${positions} positions (rulings-w1.ts), values from ${OUT}${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  for (const l of planLines(plan)) console.log(l);
  console.log(`\nproposed by the verdicts, not ruled (reported, not applied):`);
  for (const l of unruled()) console.log(l);
  const held = plan.positions.filter((p) => p.held.length);
  console.log(`\n${NAME} ${plan.changes} changes on ${plan.positions.length} positions; ${plan.standing.length} already standing; ${plan.refused.length} refused; ${held.length} positions a gate answers otherwise`);
  for (const s of plan.standing) console.log(`  STANDS ${s}`);
  for (const r of plan.refused) console.log(`  REFUSED ${r}`);
  for (const p of held) console.log(`  GATE ${p.series_id} ep ${p.episode}: ${p.held.join('; ')}`);
  console.log(`  plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    const flags = researchApplyFlags(plan);
    console.log(flags ? `\nTo write them: npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1.ts ${flags}` : '\nNo apply line: every refusal and every gate answer is curated first (P10), then the dry run is read again.');
    return;
  }
  const got = await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: mode.expectChanges, expectPlan: mode.expectPlan, review: REVIEW, log: (s) => console.log(s) });
  console.log(`${NAME} wrote ${got.changes} changes on ${got.positions} positions`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

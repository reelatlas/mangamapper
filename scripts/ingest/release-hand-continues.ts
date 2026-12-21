// EVENT — the release of the hand-set continue points that equal the rule (RM78 step 4, docs/restructure/2026-12-20-rm78-
// step4/RULES.md line 12, my ruling of 2026-12-20: "No continue point is set by hand"; my yes of 2026-12-20 to the dry
// run's call 3; C2, C7). Every chapter_anchors row whose continue_source is 'manual' and whose value is the walk's
// (lib/continue-plans.ts#planContinueReleases, bucket equal) is written what the coverage healer writes once it is
// released: the walk's value, kind and note with continue_source 'healer', or all four cleared where the walk stores
// nothing (lib/continue-release.ts#planHandContinueRelease, the one sanctioned route from manual to the healer's beside
// the release of one ruled row). One compare-and-set UPDATE a row (lib/continues.ts#updateContinue), held to the
// sentence, START, END and the four continue columns as read: a row changed since the read is refused and reported,
// never overwritten. The rows that differ, stand by a ruling or are not walked are never touched; the dry run lists
// each as left, with why. Reads series, chapter_anchors, episodes, episode_annotations and episode_chapters (every read
// paged, P32, lib/walk-input.ts#readWalkInput); writes chapter_anchors' four continue columns only. Dry-run first (P40).
//   --dry-run                               prints every release (the stored point, then what is written) and every
//                                           row left, the counts and the exact apply line; writes nothing (lib/db.ts
//                                           refuses any write under it)
//   --apply --expect-rows N --expect-plan H writes the releases, held to the dry run's count and hash; then reads the
//                                           rows again and plans once more: 0 releases is the proof it converged
//   npx tsx --env-file=.env.ingest scripts/ingest/release-hand-continues.ts --dry-run
import { db, selectAll } from './lib/db';
import type { AnchorWriteClient } from './lib/anchor-research-write';
import { readApplyFlags } from './lib/apply-flags';
import { walkFromInput } from './lib/continues';
import { planContinueReleases } from './lib/continue-plans';
import { applyHandContinueRelease, continueWords, handReleaseFlags, planHandContinueRelease, type HandReleasePlan, type ReleaseAnchor } from './lib/continue-release';
import { readWalkInput } from './lib/walk-input';

const NAME = '[release-hand-continues]';

async function plan(): Promise<HandReleasePlan> {
  const input = await readWalkInput(selectAll, null);
  return planHandContinueRelease(planContinueReleases(input, walkFromInput(input, 'healer')), input.anchors as unknown as ReleaseAnchor[]);
}

async function main() {
  const mode = readApplyFlags(process.argv.slice(2), { '--expect-rows': 'count', '--expect-plan': 'hash' }, {
    both: 'give --dry-run or --apply, never both',
    neither: 'give --dry-run (writes nothing) or --apply --expect-rows N --expect-plan H (writes the releases)',
    missing: '--apply needs --expect-rows N and --expect-plan H (twelve hex digits), as the dry run that was read printed them',
  });
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const p = await plan();
  const DRY = mode.mode === 'dry';
  console.log(`${NAME} ${p.counts.releases} hand-set points released (${p.counts.cleared} of them cleared: the walk stores nothing; kind changes ${p.counts.kind_changes}, note changes ${p.counts.note_changes}); left: differs ${p.counts.differs}, stands by a ruling ${p.counts.stands_by_ruling}, not walked ${p.counts.not_walked}; refused ${p.counts.refused}${DRY ? ' — DRY RUN, nothing written' : ''}`);
  console.log('\nReleased (stored -> written)');
  for (const x of p.releases) console.log(`  ${x.series_id} ep ${x.episode} [${x.unit}]: ${continueWords({ ...x.stored, continue_source: 'manual' })} -> ${continueWords(x.set)}`);
  console.log('\nLeft as stored');
  for (const l of p.left) console.log(`  ${l.series_id} ep ${l.episode}: ${continueWords(l.stored)} — ${l.why}`);
  if (p.refused.length) { console.log('\nRefused'); for (const r of p.refused) console.log(`  ${r}`); }
  console.log(`\n  plan ${p.hash}`);
  if (DRY) {
    console.log(p.refused.length ? '\nNo apply line: a refused row is read first, then the dry run again.' : `\nTo write them, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/release-hand-continues.ts ${handReleaseFlags(p)}`);
    return;
  }
  const done = await applyHandContinueRelease({ client: db as unknown as AnchorWriteClient, plan: p, expectRows: mode.expect['--expect-rows'], expectPlan: mode.expect['--expect-plan'], log: (s) => console.log(s) });
  const after = await plan();
  console.log(`\n${NAME} released ${done.written}, each read back; refused ${done.refused.length} (changed since the read, not written)`);
  for (const r of done.refused) console.log(`  REFUSED ${r}`);
  console.log(`${NAME} read again: the release now plans ${after.counts.releases} (${after.counts.releases === 0 ? 'converged' : 'NOT converged: a refused row, or one changed since; look before any rerun'})`);
  if (done.refused.length || after.counts.releases !== 0) process.exitCode = 1;
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`${NAME} ${(e as Error).message}`); process.exitCode = 1; });

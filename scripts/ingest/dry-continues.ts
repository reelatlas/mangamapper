// THE DRY RUN OF EVERY CONTINUE POINT AND NOTE THAT WOULD MOVE (RM78 step 4 piece 6, 2026-12-20; RULES.md line 12, my
// ruling of 2026-12-20: no continue point is set by hand; C2, C7). Read-only: it reads what the walk is built from
// (lib/walk-input.ts#readWalkInput, every read paged, P32), walks it in the healer's scope
// (lib/continues.ts#walkFromInput), plans what the coverage healer would write (lib/continue-plans.ts#planHealerContinues,
// the plan heal-coverage-continues.ts executes) and sorts every hand-set point against the rule
// (planContinueReleases), lists the rows a rule would put right by RULES.md line 22 (lib/census-checks.ts#
// neighborsShareWholeOf, RM78 step 4 piece 5) and where an annotation and its row disagree (annotationsAgainstRows,
// T28), and writes two files (lib/dry-continues.ts#dryContinuesReport): dry-continues.json, every
// row, and dry-continues.md, the counts and the first 40 rows of each kind. It writes nothing to the database, ever:
// it has no apply mode, a flag it does not know is refused by name, and its client is lib/db.ts's read-only one
// (INGEST_DRY_RUN=1 is set before lib/db.ts loads, so a write would be refused at the client, RM67). A read that fails
// exits nonzero and writes no file. Two runs on the same data write the same bytes (no timestamp; the plan's hash).
//   --out <dir>      where the two files go (default docs/restructure/2026-12-20-rm78-step4/build/dry/)
//   --series a,b     only these series, for a quick look
//   npx tsx --env-file=.env.ingest scripts/ingest/dry-continues.ts [--out <dir>] [--series a,b]
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DRY_RUN_ENV } from './lib/dry-run';
import { walkFromInput } from './lib/continues';
import { annotationsAgainstRows, neighborsShareWholeOf } from './lib/census-checks';
import { planContinueReleases, planHealerContinues } from './lib/continue-plans';
import { dryContinuesPlan, dryContinuesReport, dryContinuesSummary, readDryContinuesArgs } from './lib/dry-continues';
import { readWalkInput } from './lib/walk-input';

const NAME = '[dry-continues]';

async function main() {
  const args = readDryContinuesArgs(process.argv.slice(2));
  if ('refused' in args) { console.error(`${NAME} refused: ${args.refused}`); process.exitCode = 2; return; }
  process.env[DRY_RUN_ENV] = '1'; // before lib/db.ts loads: its client refuses every write (lib/dry-run.ts#readOnlyFetch)
  const { selectAll, DRY_RUN } = await import('./lib/db');
  if (!DRY_RUN) throw new Error('the database client is not the read-only one; nothing read, no file written');
  const input = await readWalkInput(selectAll, args.series);
  if (args.series) for (const id of args.series) if (!input.series.some((s) => s.id === id)) console.error(`${NAME} ${id}: no such series`);
  const walked = walkFromInput(input, 'healer');
  const plan = dryContinuesPlan(planHealerContinues(input, walked), planContinueReleases(input, walked), args.series, {
    neighbors_share_whole: neighborsShareWholeOf(walked.indexes, input.chapterRows),
    annotation_against_row: annotationsAgainstRows(input.anchors, input.annotations, input.chapterRows),
  });
  const { json, md } = dryContinuesReport(plan);
  mkdirSync(args.out, { recursive: true });
  writeFileSync(join(args.out, 'dry-continues.json'), json);
  writeFileSync(join(args.out, 'dry-continues.md'), md);
  for (const line of dryContinuesSummary(plan)) console.log(line);
  console.log(`${NAME} written to ${join(args.out, 'dry-continues.json')} and dry-continues.md; nothing written to the database`);
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`${NAME} ${(e as Error).message}; no file written`); process.exitCode = 1; });

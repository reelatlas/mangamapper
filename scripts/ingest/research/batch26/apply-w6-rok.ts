// Batch 26 wave 6 (RM89), the fan-scan trial: ranking-of-kings' five open lists (episodes 11, 18, 19, 20, 23): five
// sentences and the seven repairs they force on their own START and END. The entries are rulings-w6-rok.ts (P10), built
// 2026-12-17 to a DRY RUN put to me with four forks; --apply only on my ruling of that dry run. The same run as
// apply-w1.ts (w1-common.ts#applyMap), through the one writer (lib/anchor-research-write.ts): each change held to the
// value its verdict read, every gate's answer printed (A44, A1, A10, A47, A41 on a changed END, the volume at write,
// P8), compare-and-set. Nothing is written to the note or to asterisk_review, for apply-w1.ts's reasons.
// The rows of the five lists in episode_chapters are written after this apply (readings-w1.ts --map w6-rok).
//   --dry-run                                     prints every change, the tier and START / END before and after, every
//                                                 gate's answer, the plan hash and the exact apply line; writes nothing
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w6-rok.ts --dry-run
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import type { AnchorClient } from '../../lib/anchor-research-write';
import { HELD_FILES, RULINGS } from './rulings-w1';
import { W2_RULINGS } from './rulings-w2';
import { W5_RULINGS } from './rulings-w5';
import { W6_RULINGS } from './rulings-w6';
import { W6_ROK_RULINGS } from './rulings-w6-rok';
import { applyMap } from './w1-common';

applyMap(
  {
    name: '[batch26 apply-w6-rok]', mapFile: 'rulings-w6-rok.ts', script: 'apply-w6-rok.ts', rulings: W6_ROK_RULINGS, held: HELD_FILES, apart: 'apart (apply-w1-saint-seiya.ts), not read here',
    others: [{ file: 'rulings-w1.ts', rulings: RULINGS }, { file: 'rulings-w2.ts', rulings: W2_RULINGS }, { file: 'rulings-w5.ts', rulings: W5_RULINGS }, { file: 'rulings-w6.ts', rulings: W6_RULINGS }],
  },
  { selectAll, boundsFor, client: db as unknown as AnchorClient },
  process.argv,
).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

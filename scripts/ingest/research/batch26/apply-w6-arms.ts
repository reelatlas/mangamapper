// Batch 26 wave 6 (RM89): project-arms' three lists (episodes 2, 42, 48) and the repairs they force on episodes 1, 3,
// 41, 43, 44 and 47, the entries of rulings-w6-arms.ts (P10), in ONE plan so each neighbor lands with its list;
// built 2026-12-17 to a DRY RUN put to me with two forks; --apply only on my ruling. The same run as apply-w1.ts
// (w1-common.ts#applyMap), through the one writer; the rows of the lists follow (readings-w1.ts --map w6-arms).
//   --dry-run                                     prints every change, the tier and START / END before and after, every
//                                                 gate's answer, the plan hash and the exact apply line; writes nothing
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w6-arms.ts --dry-run
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import type { AnchorClient } from '../../lib/anchor-research-write';
import { HELD_FILES, RULINGS } from './rulings-w1';
import { W2_RULINGS } from './rulings-w2';
import { W5_RULINGS } from './rulings-w5';
import { W6_RULINGS } from './rulings-w6';
import { W6_ROK_RULINGS } from './rulings-w6-rok';
import { W6_KINGDOM_RULINGS } from './rulings-w6-kingdom';
import { W6_ARMS_RULINGS } from './rulings-w6-arms';
import { applyMap } from './w1-common';

applyMap(
  {
    name: '[batch26 apply-w6-arms]', mapFile: 'rulings-w6-arms.ts', script: 'apply-w6-arms.ts', rulings: W6_ARMS_RULINGS, held: HELD_FILES, apart: 'apart (apply-w1-saint-seiya.ts), not read here',
    others: [{ file: 'rulings-w1.ts', rulings: RULINGS }, { file: 'rulings-w2.ts', rulings: W2_RULINGS }, { file: 'rulings-w5.ts', rulings: W5_RULINGS }, { file: 'rulings-w6.ts', rulings: W6_RULINGS }, { file: 'rulings-w6-rok.ts', rulings: W6_ROK_RULINGS }, { file: 'rulings-w6-kingdom.ts', rulings: W6_KINGDOM_RULINGS }],
  },
  { selectAll, boundsFor, client: db as unknown as AnchorClient },
  process.argv,
).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

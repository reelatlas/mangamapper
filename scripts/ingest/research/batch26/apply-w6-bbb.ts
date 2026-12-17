// Batch 26 wave 6 (RM89): blood-blockade-battlefront's first season split onto its own episodes: ten first positions,
// the `rearranged` annotation that rules episode 7's back-jump (A41), and the deletion of the list the filler finale
// carried (A1). The entries are rulings-w6-bbb.ts (P10), built 2026-12-17 to a DRY RUN put to me; --apply only on my
// ruling of that dry run. The same run as apply-w1.ts (w1-common.ts#applyMap), through the one writer
// (lib/anchor-research-write.ts): one plan, one hash; the annotation is written first, then the positions by plain
// INSERT, then the deletion; every hold is printed and --apply refuses while one stands.
// After it: `npm run heal` derives the season's continue (the deleted row's curated continue goes with the row), and
// the A3 and C1 records of batch 11 in lib/rulings/applied/batch-11.ts are marked overtaken.
//   --dry-run                                     prints every entry stored first, every gate's answer, the season as it
//                                                 would stand, the plan hash and the exact apply line; writes nothing
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w6-bbb.ts --dry-run
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import type { AnchorClient } from '../../lib/anchor-research-write';
import { HELD_FILES } from './rulings-w1';
import { W6_BBB_RULINGS } from './rulings-w6-bbb';
import { applyMap } from './w1-common';

applyMap(
  {
    name: '[batch26 apply-w6-bbb]', mapFile: 'rulings-w6-bbb.ts', script: 'apply-w6-bbb.ts', rulings: W6_BBB_RULINGS, held: HELD_FILES, apart: 'apart (apply-w1-saint-seiya.ts), not read here',
    firstNote: 'research-tier batch 26 wave 6 (2026-12-17): season 1 split onto its own episodes; titles matched in two lineages, ep 10 on a fan scan (out/blood-blockade-battlefront-ep10-11.md, verify/w6-scan-4.md)',
  },
  { selectAll, boundsFor, client: db as unknown as AnchorClient },
  process.argv,
).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

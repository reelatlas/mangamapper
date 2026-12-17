// Batch 26 wave 6 (RM89), the fan-scan trial: the sentences of five lists, none moving a START or an END; built
// 2026-12-17, the entries in rulings-w6.ts (P10), to a DRY RUN put to me; --apply only on my ruling of that dry
// run. The same run as apply-w1.ts (w1-common.ts#applyMap): `new` from the list's sentence_after or the repair's new,
// `old` the value the verdict read; the one writer (lib/anchor-research-write.ts) refuses an entry whose stored value is
// not that `old`, answers every position by the gates (A44, A1, A10, A47, the volume at write, P8's move to manual) and
// writes by compare-and-set. Nothing is written to the note or to asterisk_review, for apply-w1.ts's reasons. The entries
// of rulings-w1.ts, rulings-w2.ts and rulings-w5.ts print as ruled there; Saint Seiya's file is apart, as in apply-w1.ts.
// The rows of the five lists in episode_chapters are written after this apply (readings-w1.ts --map w6).
//   --dry-run                                     prints every change, the tier and START / END before and after, every
//                                                 gate's answer, the plan hash and the exact apply line; writes nothing
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w6.ts --dry-run
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import type { AnchorClient } from '../../lib/anchor-research-write';
import { HELD_FILES, RULINGS } from './rulings-w1';
import { W2_RULINGS } from './rulings-w2';
import { W5_RULINGS } from './rulings-w5';
import { W6_RULINGS } from './rulings-w6';
import { applyMap } from './w1-common';

applyMap(
  {
    name: '[batch26 apply-w6]', mapFile: 'rulings-w6.ts', script: 'apply-w6.ts', rulings: W6_RULINGS, held: HELD_FILES, apart: 'apart (apply-w1-saint-seiya.ts), not read here',
    others: [{ file: 'rulings-w1.ts', rulings: RULINGS }, { file: 'rulings-w2.ts', rulings: W2_RULINGS }, { file: 'rulings-w5.ts', rulings: W5_RULINGS }],
  },
  { selectAll, boundsFor, client: db as unknown as AnchorClient },
  process.argv,
).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

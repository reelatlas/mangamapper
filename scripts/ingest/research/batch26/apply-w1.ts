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
// The run itself is w1-common.ts#applyMap, which apply-w2.ts shares; this file names the map.
//   --dry-run                                     prints every change, the tier and START / END before and after, every
//                                                 gate's answer, the plan hash and the exact apply line; writes nothing
//   --apply --expect-changes N --expect-plan H    writes only if it computes exactly that plan
//   npx tsx --env-file=.env.ingest scripts/ingest/research/batch26/apply-w1.ts --dry-run
import { db, selectAll } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import type { AnchorClient } from '../../lib/anchor-research-write';
import { HELD_FILES, RULINGS } from './rulings-w1';
import { applyMap } from './w1-common';

applyMap(
  { name: '[batch26 apply-w1]', mapFile: 'rulings-w1.ts', script: 'apply-w1.ts', rulings: RULINGS, held: HELD_FILES, apart: 'apart (apply-w1-saint-seiya.ts), not read here' },
  { selectAll, boundsFor, client: db as unknown as AnchorClient },
  process.argv,
).then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

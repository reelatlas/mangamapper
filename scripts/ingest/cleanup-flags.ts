// Flag-queue hygiene (repeatable, G3): dismiss the COPIES among the open flags, keeping the oldest of each as the
// record. What makes two flags one finding is lib/flag-identity.ts, the derivation the writers file by (P2): a flag
// with a condition is a copy only of an older open flag of the same series key, source, kind and condition; a flag
// with none, of the same series key and kind (fileFlagOnce); an event (anchors removed, replaced) is never a copy.
// Rulings themselves stay human: this script never dismisses a unique flag.
//   npx tsx --env-file=.env.ingest scripts/ingest/cleanup-flags.ts [--dry-run]
// --dry-run (RM58 fix 4): reads the open flags, prints the copies it would dismiss, writes nothing.

import { db, selectAll, DRY_RUN } from './lib/db';
import { duplicateFlagIds, type FlagIdentityRow } from './lib/flag-identity';

async function main() {
  const data = await selectAll<FlagIdentityRow & { id: number }>('ingest_flags', 'id, series_key, source, kind, detail', (q) => q.eq('status', 'open').order('id'));
  const dupes = duplicateFlagIds(data);
  if (dupes.length && !DRY_RUN) {
    const { error } = await db
      .from('ingest_flags')
      .update({ status: 'dismissed', resolved_at: new Date().toISOString() })
      .in('id', dupes);
    if (error) throw new Error(error.message);
  }
  console.log(`${DRY_RUN ? 'would dismiss (dry run)' : 'dismissed'} ${dupes.length} duplicate open flags (kept oldest of each): ${dupes.join(', ')}`);
  const { count } = await db.from('ingest_flags').select('*', { count: 'exact', head: true }).eq('status', 'open');
  console.log(`open flags remaining: ${count}`);
}
main().then(() => process.exit(0));

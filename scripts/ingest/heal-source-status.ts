// Assert the ruled source status (SOURCE_STATUS_OVERRIDES, RM79, T22) over standing series rows. The writers store a
// ruled status at every resolve through lib/rulings/source-kinds.ts#mangaStatusFor; a ruling entered after a row's
// last write is stale until this asserts it (the T6 lesson). Standard HEAL roster entry (P20). Prints the stored
// value first, then the ruled one. A ruling outside the vocabulary is refused and listed, never written; a ruled id
// no row holds is listed. With the map empty it reads nothing and writes nothing. Idempotent.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-source-status.ts [--dry-run]

import { db, finishRun, selectAll, startRun } from './lib/db';
import { mangaStatusFor, SOURCE_STATUS_OVERRIDES, sourceStatusDrift, type SourceStatusRow } from './lib/rulings/source-kinds';

const DRY = process.argv.includes('--dry-run');

async function main() {
  const ids = Object.keys(SOURCE_STATUS_OVERRIDES);
  if (!ids.length) {
    console.log(`[heal-source-status] SOURCE_STATUS_OVERRIDES is empty: nothing to assert${DRY ? ' — DRY RUN' : ''}`);
    return;
  }
  const series = await selectAll<SourceStatusRow>('series', 'id, manga_status', (q) => q.in('id', ids));
  const { drift, refused, missing } = sourceStatusDrift(series);
  for (const r of refused) console.log(`  ${r.id}: stored '${r.stored}' — ruled '${r.ruled}' is outside the vocabulary (T22): REFUSED, left as it is`);
  for (const id of missing) console.log(`  ${id}: ruled, and no series row holds it — left for the ruling's author`);
  const runId = DRY || !drift.length ? 0 : await startRun('resolve');
  for (const d of drift) {
    console.log(`  ${d.id}: stored '${d.stored}' → ruled '${d.ruled}'`);
    if (!DRY) {
      // through the gate, as every writer of manga_status is (RM79): for a ruled id it is the ruling, and it fails closed
      const { error } = await db.from('series').update({ manga_status: mangaStatusFor(d.id, null) }).eq('id', d.id);
      if (error) throw new Error(`${d.id}: ${error.message}`);
    }
  }
  const note = `heal-source-status: ${ids.length} ruled, ${drift.length} ${DRY ? 'would change' : 'changed'}, ${refused.length} refused, ${missing.length} missing`;
  console.log(`[heal-source-status] ${note}${DRY ? ' — DRY RUN' : ''}`);
  if (runId) await finishRun(runId, 'ok', { fetched: series.length, unchanged: series.length - drift.length, changed: drift.length, flagged: refused.length + missing.length }, note);
}
main().then(() => process.exit(0));

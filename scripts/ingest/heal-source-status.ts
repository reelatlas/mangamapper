// Assert the source status over standing series rows, in two cases. RULED: the ruled source status
// (SOURCE_STATUS_OVERRIDES, RM79, T22); the writers store it at every resolve through
// lib/rulings/source-kinds.ts#mangaStatusFor, and a ruling entered after a row's last write is stale until this asserts it
// (the T6 lesson). A ruling outside the vocabulary is refused and listed, never written; a ruled id no row holds is
// listed. DERIVED (G61, 2026-12-15): every series the map does not hold, its stored value against what stagedSourceStatus
// gives (the row's manga on its head's staged edges); a row whose manga cannot be told is counted, never written. Each
// prints the stored value first. Standard HEAL roster entry (P20). Idempotent.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-source-status.ts [--dry-run]

import { db, finishRun, selectAll, startRun } from './lib/db';
import {
  mangaStatusFor,
  ruledSourceStatus,
  SOURCE_STATUS_OVERRIDES,
  sourceStatusDrift,
  sourceStatusWrite,
  stagedSourceStatusDrift,
  type SourceStatusRow,
  type StagedStatusRow,
} from './lib/rulings/source-kinds';

const DRY = process.argv.includes('--dry-run');

async function main() {
  // ---- the ruled case, as it was
  const ids = Object.keys(SOURCE_STATUS_OVERRIDES);
  const ruled = { fetched: 0, changed: 0, flagged: 0 };
  let runId = 0;
  const run = async () => (runId || DRY ? runId : (runId = await startRun('resolve')));
  if (!ids.length) {
    console.log(`[heal-source-status] SOURCE_STATUS_OVERRIDES is empty: nothing to assert${DRY ? ' — DRY RUN' : ''}`);
  } else {
    const series = await selectAll<SourceStatusRow>('series', 'id, manga_status', (q) => q.in('id', ids).order('id'));
    const { drift, refused, missing } = sourceStatusDrift(series);
    for (const r of refused) console.log(`  ${r.id}: stored '${r.stored}' — ruled '${r.ruled}' is outside the vocabulary (T22): REFUSED, left as it is`);
    for (const id of missing) console.log(`  ${id}: ruled, and no series row holds it — left for the ruling's author`);
    if (drift.length) await run();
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
    Object.assign(ruled, { fetched: series.length, changed: drift.length, flagged: refused.length + missing.length });
  }

  // ---- the derived case (G61): every series the map does not hold, against its staging
  const rows = (await selectAll<StagedStatusRow>('series', 'id, anilist_id, manga_anilist_id, manga_status', (q) => q.order('id'))).filter((r) => ruledSourceStatus(r.id) === undefined);
  const headIds = [...new Set(rows.map((r) => r.anilist_id).filter((x): x is number => x != null))];
  const staged = headIds.length ? await selectAll<{ anilist_id: number; raw: { relations?: { edges?: { node: { id: number; status?: string | null } }[] } } }>('ingest_anilist_media', 'anilist_id, raw', (q) => q.in('anilist_id', headIds).order('anilist_id')) : [];
  const rawBy = new Map(staged.map((s) => [s.anilist_id, s.raw]));
  const headOf = (id: number | null) => (id == null ? undefined : rawBy.get(id));
  const { drift, cannotTell } = stagedSourceStatusDrift(rows, headOf);
  const byId = new Map(rows.map((r) => [r.id, r]));
  if (drift.length) await run();
  for (const d of drift) {
    console.log(`  ${d.id}: stored '${d.stored}' → staged '${d.staged}'`);
    if (!DRY) {
      // the same lookup at the write (G61): what it cannot tell is never written
      const r = byId.get(d.id)!;
      const { error } = await db.from('series').update(sourceStatusWrite(r.id, r.manga_anilist_id, headOf(r.anilist_id))).eq('id', r.id);
      if (error) throw new Error(`${d.id}: ${error.message}`);
    }
  }
  const derivedNote = `heal-source-status (G61): ${rows.length} derived, ${drift.length} ${DRY ? 'would change' : 'changed'}, ${cannotTell.length} cannot tell (left as stored)`;
  console.log(`[heal-source-status] ${derivedNote}${DRY ? ' — DRY RUN' : ''}`);
  if (runId) await finishRun(runId, 'ok', { fetched: ruled.fetched + rows.length, unchanged: ruled.fetched + rows.length - ruled.changed - drift.length, changed: ruled.changed + drift.length, flagged: ruled.flagged + cannotTell.length }, derivedNote);
}
main().then(() => process.exit(0));

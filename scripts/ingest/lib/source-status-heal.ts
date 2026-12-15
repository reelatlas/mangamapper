// The body of scripts/ingest/heal-source-status.ts, split out so the cases run it over an in-memory database (G61). Two
// cases. RULED: the ruled source status (SOURCE_STATUS_OVERRIDES, RM79, T22); a ruling entered after a row's last write
// is stale until this asserts it (the T6 lesson); a ruling outside the vocabulary is refused and listed, never written;
// a ruled id no row holds is listed. DERIVED (G61): every series the map does not hold, its stored value against what
// stagedSourceStatus gives (the row's manga on its head's staged edges); a row the lookup cannot tell is named, never
// written. Each line prints the stored value first. Idempotent: a second run finds nothing to change.
import { db, finishRun, selectAll, startRun } from './db';
import {
  mangaStatusFor,
  SOURCE_STATUS_OVERRIDES,
  sourceStatusDrift,
  sourceStatusWrite,
  stagedSourceStatusDrift,
  untoldLine,
  type SourceStatusRow,
  type StagedStatusRow,
} from './rulings/source-kinds';

export type HealOpts = { dry: boolean; log?: (line: string) => void };
export type HealResult = { ruledChanged: number; statusChanged: number; untold: number };

type StagedRaw = { relations?: { edges?: { node: { id: number; status?: string | null } }[] } };

export async function healSourceStatus(opts: HealOpts): Promise<HealResult> {
  const DRY = opts.dry;
  const log = opts.log ?? ((l: string) => console.log(l));
  let runId = 0;
  const run = async () => (runId || DRY ? runId : (runId = await startRun('resolve')));

  // ---- the ruled case, as it was
  const ids = Object.keys(SOURCE_STATUS_OVERRIDES);
  const ruled = { fetched: 0, changed: 0, flagged: 0 };
  if (!ids.length) {
    log(`[heal-source-status] SOURCE_STATUS_OVERRIDES is empty: nothing to assert${DRY ? ' — DRY RUN' : ''}`);
  } else {
    const series = await selectAll<SourceStatusRow>('series', 'id, manga_status', (q) => q.in('id', ids).order('id'));
    const { drift, refused, missing } = sourceStatusDrift(series);
    for (const r of refused) log(`  ${r.id}: stored '${r.stored}' — ruled '${r.ruled}' is outside the vocabulary (T22): REFUSED, left as it is`);
    for (const id of missing) log(`  ${id}: ruled, and no series row holds it — left for the ruling's author`);
    if (drift.length) await run();
    for (const d of drift) {
      log(`  ${d.id}: stored '${d.stored}' → ruled '${d.ruled}'`);
      if (!DRY) {
        // through the gate, as every writer of manga_status is (RM79): for a ruled id it is the ruling, and it fails closed
        const { error } = await db.from('series').update({ manga_status: mangaStatusFor(d.id, null) }).eq('id', d.id);
        if (error) throw new Error(`${d.id}: ${error.message}`);
      }
    }
    const note = `heal-source-status: ${ids.length} ruled, ${drift.length} ${DRY ? 'would change' : 'changed'}, ${refused.length} refused, ${missing.length} missing`;
    log(`[heal-source-status] ${note}${DRY ? ' — DRY RUN' : ''}`);
    Object.assign(ruled, { fetched: series.length, changed: drift.length, flagged: refused.length + missing.length });
  }

  // ---- the derived case (G61): every series the map does not hold (stagedSourceStatusDrift leaves a ruled one out),
  // against its staging
  const rows = await selectAll<StagedStatusRow>('series', 'id, anilist_id, manga_anilist_id, manga_status', (q) => q.order('id'));
  const derived = rows.filter((r) => !Object.prototype.hasOwnProperty.call(SOURCE_STATUS_OVERRIDES, r.id));
  const headIds = [...new Set(derived.map((r) => r.anilist_id).filter((x): x is number => x != null))];
  const staged = headIds.length ? await selectAll<{ anilist_id: number; raw: StagedRaw }>('ingest_anilist_media', 'anilist_id, raw', (q) => q.in('anilist_id', headIds).order('anilist_id')) : [];
  const rawBy = new Map(staged.map((s) => [s.anilist_id, s.raw]));
  const headOf = (id: number | null) => (id == null ? undefined : rawBy.get(id));
  const { drift, untold } = stagedSourceStatusDrift(derived, headOf);
  const byId = new Map(derived.map((r) => [r.id, r]));
  for (const u of untold) log(`  ${untoldLine(u)}`);
  if (drift.length) await run();
  for (const d of drift) {
    log(`  ${d.id}: stored '${d.stored}' → staged '${d.staged}'`);
    if (!DRY) {
      // the same lookup at the write (G61): what it cannot tell is never written
      const r = byId.get(d.id)!;
      const { error } = await db.from('series').update(sourceStatusWrite(r.id, r.manga_anilist_id, headOf(r.anilist_id))).eq('id', r.id);
      if (error) throw new Error(`${d.id}: ${error.message}`);
    }
  }
  const derivedNote = `heal-source-status (G61): ${derived.length} derived, ${drift.length} ${DRY ? 'would change' : 'changed'}, ${untold.length} cannot tell (left as stored)`;
  log(`[heal-source-status] ${derivedNote}${DRY ? ' — DRY RUN' : ''}`);
  if (runId) await finishRun(runId, 'ok', { fetched: ruled.fetched + derived.length, unchanged: ruled.fetched + derived.length - ruled.changed - drift.length, changed: ruled.changed + drift.length, flagged: ruled.flagged + untold.length }, derivedNote);
  return { ruledChanged: ruled.changed, statusChanged: drift.length, untold: untold.length };
}

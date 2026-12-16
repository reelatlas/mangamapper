// G58 healer: an ingest run left 'running' hours after its start was KILLED:
// its invocation never closed it, and it will never close itself. Mark it
// (status 'error', a note that says so) so the census class `run_stuck` reads
// as backlog, not as a live run. The note names what is known whatever ended
// the invocation; which platform limit did is the ledger record G58 (RM42,
// 2026-12-16: not the wall clock). Notes already stored are not rewritten.
// Witness: refresh-anilist, every daily run 2026-08-24 → 09-03.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-stuck-runs.ts [--dry-run]
// --dry-run (RM58 fix 4): reads the stuck runs, prints what it would mark, writes nothing.
import { db, selectAll, DRY_RUN } from './lib/db';
import { STUCK_AFTER_MS } from './lib/anilist-refresh';

async function main() {
  const cutoff = new Date(Date.now() - STUCK_AFTER_MS).toISOString();
  const stuck = await selectAll<{ id: number; source: string; started_at: string }>('ingest_runs', 'id, source, started_at', (q) => q.eq('status', 'running').lt('started_at', cutoff));
  for (const r of stuck) {
    if (DRY_RUN) continue;
    const { error } = await db.from('ingest_runs').update({ status: 'error', finished_at: new Date().toISOString(), note: `killed: still 'running' ${Math.round((Date.now() - new Date(r.started_at).getTime()) / 3600000)} h after start — the invocation never closed its run; marked by heal-stuck-runs (G58)` }).eq('id', r.id);
    if (error) throw new Error(`run ${r.id}: ${error.message}`);
  }
  console.log(`[heal-stuck-runs] ${stuck.length} run(s) ${DRY_RUN ? 'would be marked killed (dry run)' : 'marked killed'}${stuck.length ? `: ${stuck.map((r) => `${r.source}#${r.id} (${String(r.started_at).slice(0, 10)})`).join(', ')}` : ''}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

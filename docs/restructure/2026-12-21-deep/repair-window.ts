// The repair of the series window the volatile refresh stored from the wrong component (the deep consolidate of
// 2026-12-21; lib/resolve.ts#stitchedVolatileUpdate took the first component in season order as the head). It reads,
// for every series with a ranged component, what the writer would write now (lib/resolve.ts#planStitchedVolatile, the
// writer's own reads and patch) beside the stored row, and prints every field that differs. Nothing is written without
// --apply, and --apply writes only the series named, through the writer itself (refreshStitchedVolatile).
//   npx tsx --env-file=.env.ingest docs/restructure/2026-12-21-deep/repair-window.ts
//   npx tsx --env-file=.env.ingest docs/restructure/2026-12-21-deep/repair-window.ts --apply --series another,no-game-no-life
import { db, selectAll } from '../../../scripts/ingest/lib/db';
import { planStitchedVolatile, refreshStitchedVolatile } from '../../../scripts/ingest/lib/resolve';

const APPLY = process.argv.includes('--apply');
const s = process.argv.indexOf('--series');
const NAMED = s > 0 ? (process.argv[s + 1] ?? '').split(',').filter(Boolean) : [];

async function main() {
  if (APPLY && !NAMED.length) { console.error('--apply needs --series a,b: the series its dry run listed'); process.exit(2); }
  const comps = await selectAll<{ series_id: string }>('series_components', 'series_id', (q) => q.not('episode_start', 'is', null).order('series_id').order('season_order'));
  const ids = [...new Set(comps.map((c) => c.series_id))].filter((id) => !NAMED.length || NAMED.includes(id));
  const unknown = NAMED.filter((id) => !ids.includes(id));
  if (unknown.length) { console.error(`no ranged component: ${unknown.join(', ')}`); process.exit(2); }
  let differing = 0;
  for (const id of ids) {
    const plan = await planStitchedVolatile(id);
    if (!plan) continue;
    const fields = Object.keys(plan.patch).filter((f) => f !== 'updated_at');
    const { data: row, error } = await db.from('series').select(fields.join(', ')).eq('id', id).maybeSingle();
    if (error || !row) throw new Error(`read ${id}: ${error?.message ?? 'no row'}`);
    const patch = plan.patch as Record<string, unknown>, stored = row as unknown as Record<string, unknown>;
    const same = (a: unknown, b: unknown) => (typeof a === 'number' || typeof b === 'number' ? Number(a) === Number(b) : (a ?? null) === (b ?? null));
    const off = fields.filter((f) => !same(stored[f], patch[f]));
    if (!off.length) continue;
    differing++;
    console.log(`${id}: ${off.map((f) => `${f} ${JSON.stringify(stored[f] ?? null)} -> ${JSON.stringify(patch[f] ?? null)}`).join(' · ')}`);
    if (APPLY) { await refreshStitchedVolatile(id); console.log(`   written`); }
  }
  console.log(`[repair-window] ${ids.length} series read, ${differing} differ from what the writer would store${APPLY ? ', each written' : ' (nothing written)'}`);
}
main().then(() => process.exit(0));

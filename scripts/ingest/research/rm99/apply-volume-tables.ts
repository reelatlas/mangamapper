// RM99, call 6 (Sean's yes of 2026-12-19): the researched volume tables of lib/rulings/volume-tables.ts written as
// `volume_boundaries` rows of source `research` through the one writer, lib/volume-research-write.ts (V6's research
// tier; P2, P10). Its first entry is Soul Eater Not!'s five volumes (manga:53661). An EVENT script (P40): run on a new or
// changed entry of the map, after it is read, dry-run first; --apply only on my ruling of the dry run.
//   --dry-run                                  prints every manga's stored rows, then each ruled volume and what the plan
//                                              does with it, every refusal, and the apply line
//   --apply --expect-rows N --expect-plan H    writes the plan only if it is still N rows hashing to H, under one
//                                              ingest_runs row, and reads it back
//   npx tsx --env-file=.env.ingest scripts/ingest/research/rm99/apply-volume-tables.ts --dry-run
// After it: heal-anchor-volumes.ts (each position's volume from the table, V11), then the census.
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { ENTRIES, mangaIdOfKey } from '../../lib/rulings/volume-tables';
import { applyVolumeTablePlan, planVolumeTables, volumeTableFlags, volumeTableLines, volumeTableMode, type BoundaryClient, type SeriesTotals, type StoredBoundary } from '../../lib/volume-research-write';

const NAME = '[rm99 apply-volume-tables]';
const SCRIPT = 'scripts/ingest/research/rm99/apply-volume-tables.ts';
const say = (s = '') => console.log(s);

async function main() {
  const mode = volumeTableMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);
  const ids = [...new Set(ENTRIES.map((e) => mangaIdOfKey(e.seriesId)).filter((x): x is number => x != null))];
  const stored = ids.length ? await selectAll<StoredBoundary>('volume_boundaries', 'manga_anilist_id, volume, chapter_start, chapter_end, source, source_page', (q) => q.in('manga_anilist_id', ids).order('manga_anilist_id').order('volume')) : [];
  const series = ids.length ? await selectAll<SeriesTotals>('series', 'id, manga_anilist_id, total_chapters, total_volumes, manga_status', (q) => q.in('manga_anilist_id', ids).order('id')) : [];
  const plan = planVolumeTables({ stored, series }, ENTRIES);
  say('');
  for (const line of volumeTableLines(plan)) say(line);
  for (const s of plan.standing) say(`  STANDS ${s}`);
  const flags = volumeTableFlags(plan);
  say(`\n${NAME} ${plan.changes} rows to write (${plan.rows.filter((r) => r.action === 'new').length} new, ${plan.rows.filter((r) => r.action === 'replaced').length} replaced), ${plan.standing.length} standing, ${plan.refused.length} refused; plan ${plan.hash}`);
  if (mode.mode === 'dry') {
    say(flags ? `\nTo write it, on my ruling only: npx tsx --env-file=.env.ingest ${SCRIPT} ${flags}` : '\nNo apply line: a refusal stands.');
    return;
  }
  const n = await applyVolumeTablePlan({
    client: db as unknown as BoundaryClient,
    plan,
    expectRows: mode.expectRows,
    expectPlan: mode.expectPlan,
    run: { start: () => startRun('resolve'), finish: finishRun },
    note: `RM99 call 6: researched volume tables (${plan.tables.map((t) => t.key).join(', ')})`,
    log: say,
  });
  say(`${NAME} ${n} rows written and read back; next: heal-anchor-volumes.ts, then the census`);
}

main().then(() => process.exit(process.exitCode ?? 0)).catch((e) => { console.error(e); process.exit(1); });

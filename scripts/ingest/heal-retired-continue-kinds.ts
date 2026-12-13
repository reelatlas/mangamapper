// THE RETIRED-KIND HEALER — C6 (amended 2026-09-07), RM58 fix 9 (rows j-11, j-13, j-16, j-17). The kinds `parity`
// and `unseen` were retired from chapter_anchors.continue_kind on 2026-09-07; 11 stored rows still held `parity` on
// 2026-12-12 (j-11), outside STORED_CONTINUE_KINDS. heal-coverage-continues restamps a retired kind only where the
// curated VALUE agrees with the walk; this healer brings the rest to the kind C6 names (lib/continues.ts#restampedKind):
// a curated row keeps its value and note, its kind `walk`. A healer row is the coverage healer's to re-derive and is
// listed, never guessed. Runs AFTER heal-coverage-continues. Re-runnable; converges in one pass (0 rows after).
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-retired-continue-kinds.ts [--dry-run]
// --dry-run: reads every row with a retired kind, prints each change it would make, writes nothing.
import { db, selectAll, DRY_RUN } from './lib/db';
import { RETIRED_CONTINUE_KINDS, restampedKind, type ContinueRow } from './lib/continues';

async function main() {
  const rows = await selectAll<ContinueRow & { series_id: string; episode: number }>(
    'chapter_anchors',
    'series_id, episode, continue_chapter, continue_kind, continue_note, continue_source',
    (q) => q.in('continue_kind', [...RETIRED_CONTINUE_KINDS]).order('series_id').order('episode'),
  );
  let restamped = 0;
  const left: string[] = [];
  for (const r of rows) {
    const kind = restampedKind(r);
    if (!kind) {
      left.push(`${r.series_id} ep${r.episode} (${r.continue_kind}, source ${r.continue_source ?? 'null'})`);
      continue;
    }
    console.log(`  ${r.series_id} ep${r.episode}: curated continue ${r.continue_chapter} — kind ${r.continue_kind} → ${kind} (C6; value and note kept)`);
    if (!DRY_RUN) {
      const { error } = await db.from('chapter_anchors').update({ continue_kind: kind }).eq('series_id', r.series_id).eq('episode', r.episode).eq('continue_kind', r.continue_kind!);
      if (error) throw new Error(`${r.series_id} ep${r.episode}: ${error.message}`);
    }
    restamped++;
  }
  for (const l of left) console.log(`  left for heal-coverage-continues (not curated): ${l}`);
  console.log(`[retired-continue-kinds] ${rows.length} rows with a retired kind: ${restamped} ${DRY_RUN ? 'would be restamped' : 'restamped'}, ${left.length} left${DRY_RUN ? ' — DRY RUN, nothing written' : ''}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

// The asterisk sign-off queue (A43, Sean 2026-08-23): every series with an episode annotation and no review state is
// marked series.asterisk_review = 'pending', Sean's sign-off queue for the asterisk UI pass. This write lived in the
// census (audit-ui-truth.ts) until RM58 (call 12, 2026-12-12: "yes sounds good"); it is a healer of its own so the
// census only reads. The census's asterisk_unreviewed class counts an unmarked annotated series as unreviewed all the
// same, so the order of this healer and the census never moves a count. Idempotent; never clears or downgrades a value.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-asterisk-review.ts [--dry-run]
// --dry-run writes nothing and prints what it would write. Opens no ingest run, as heal-stuck-runs does not.

import { db, selectAll } from './lib/db';
import { asteriskPendingTargets } from './lib/census-checks';

const DRY = process.argv.includes('--dry-run');

async function main() {
  const series = await selectAll<{ id: string; asterisk_review: string | null }>('series', 'id, asterisk_review');
  const annotated = new Set((await selectAll<{ series_id: string }>('episode_annotations', 'series_id')).map((a) => a.series_id));
  const targets = asteriskPendingTargets(series, annotated);
  const shown = targets.slice(0, 40).join(', ') + (targets.length > 40 ? `, …+${targets.length - 40} more` : '');
  if (DRY) {
    console.log(`[heal-asterisk-review] DRY RUN — would set asterisk_review = 'pending' on ${targets.length} series${targets.length ? `: ${shown}` : ''}`);
    return;
  }
  if (targets.length) {
    const { error } = await db.from('series').update({ asterisk_review: 'pending' }).in('id', targets).is('asterisk_review', null);
    if (error) throw new Error(`asterisk_review: ${error.message}`);
  }
  console.log(`[heal-asterisk-review] asterisk_review = 'pending' set on ${targets.length} series${targets.length ? `: ${shown}` : ''}`);
}
main().then(() => process.exit(0)).catch((e) => { console.error(e); process.exit(1); });

// RM58 round 2, item 9 (V7): relabel the AFG continua volume boundaries that applyContinua stored before fix 2 under the
// column's default name ('wikipedia'), so volumes-backfill stops deleting them. Which rows: lib/anchors.ts
// #continuaBoundaryRelabels (source 'wikipedia', no source_page, and the volume and range of a staged continua of a page
// whose series has that manga). A row it cannot tell from a Wikipedia row is left as it is.
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-continua-boundary-source.ts --dry-run   (first: reads, writes nothing)
//   npx tsx --env-file=.env.ingest scripts/ingest/heal-continua-boundary-source.ts
// Converges: a second run finds nothing to relabel.

import { db, selectAll, startRun, finishRun } from './lib/db';
import { CONTINUA_BOUNDARY_SOURCE, continuaBoundaryRelabels } from './lib/anchors';
import type { AfgContinua } from './lib/afg';

const DRY = process.argv.includes('--dry-run');

async function main() {
  const boundaries = await selectAll<{ manga_anilist_id: number; volume: number; chapter_start: number; chapter_end: number | null; source: string; source_page: string | null }>(
    'volume_boundaries',
    'manga_anilist_id, volume, chapter_start, chapter_end, source, source_page',
    (q) => q.eq('source', 'wikipedia').is('source_page', null).order('manga_anilist_id').order('volume'),
  );
  const pages = await selectAll<{ slug: string; raw: { continua?: AfgContinua | null } }>('ingest_afg_pages', 'slug, raw', (q) => q.order('slug'));
  const registry = await selectAll<{ series_id: string; external_id: string }>('series_external_ids', 'series_id, external_id', (q) => q.eq('source', 'afg').order('external_id'));
  const series = await selectAll<{ id: string; manga_anilist_id: number | null }>('series', 'id, manga_anilist_id', (q) => q.not('manga_anilist_id', 'is', null).order('id'));
  const mangaOf = new Map(series.map((s) => [s.id, s.manga_anilist_id!]));
  const seriesOf = new Map(registry.map((r) => [r.external_id, r.series_id]));
  const staged = pages.flatMap((p) => {
    const sid = seriesOf.get(p.slug) ?? (mangaOf.has(p.slug) ? p.slug : null);
    const manga = sid ? mangaOf.get(sid) : undefined;
    return manga ? [{ mangaAnilistId: manga, continua: p.raw?.continua ?? null }] : [];
  });
  const relabel = continuaBoundaryRelabels(boundaries, staged);
  for (const r of relabel) console.log(`  manga ${r.manga_anilist_id} v${r.volume} ${r.chapter_start}-${r.chapter_end}: wikipedia → ${CONTINUA_BOUNDARY_SOURCE}`);
  if (DRY) {
    console.log(`dry run: ${relabel.length} boundary row(s) would be relabelled ${CONTINUA_BOUNDARY_SOURCE}; nothing written`);
    return;
  }
  const runId = await startRun('resolve');
  try {
    for (const r of relabel) {
      const { error } = await db
        .from('volume_boundaries')
        .update({ source: CONTINUA_BOUNDARY_SOURCE })
        .eq('manga_anilist_id', r.manga_anilist_id)
        .eq('volume', r.volume)
        .eq('source', 'wikipedia')
        .is('source_page', null);
      if (error) throw new Error(`relabel manga ${r.manga_anilist_id} v${r.volume}: ${error.message}`);
    }
    await finishRun(runId, 'ok', { fetched: 0, unchanged: 0, changed: relabel.length, flagged: 0 }, 'continua boundaries relabelled afg-continua (RM58 fix 2)');
    console.log(`${relabel.length} boundary row(s) relabelled ${CONTINUA_BOUNDARY_SOURCE}`);
  } catch (err) {
    await finishRun(runId, 'error', { fetched: 0, unchanged: 0, changed: 0, flagged: 0 }, String(err));
    throw err;
  }
}
main().then(() => process.exit(0));

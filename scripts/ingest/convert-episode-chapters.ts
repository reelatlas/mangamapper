// RM78 step 2 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md): the plain entries of every
// position's sentence (chapter_anchors.chapters_adapted) written as episode_chapters rows, through the one converter
// (lib/episode-chapters-convert.ts, P2). An EVENT entry: it runs once, on its trigger, after its dry run is read.
//   --dry-run  reads every position and prints the counts, ten examples of each class, and the totals a second way;
//              writes nothing (and lib/db.ts refuses any write under it)
//   --apply    writes the rows, only into episode_chapters, under an ingest run; refused while the table holds any row
//              (there is no replace: the table has no mark that tells this converter's rows from a later writer's)
// Neither flag: refused. It reads chapter_anchors only; no other table, column or row is touched.
//   npx tsx --env-file=.env.ingest scripts/ingest/convert-episode-chapters.ts --dry-run

import { db, finishRun, selectAll, startRun } from './lib/db';
import {
  ENTRY_REASONS,
  LIST_REASONS,
  ROW_REASONS,
  classesOf,
  convertSeries,
  exampleText,
  tally,
  type ConvertPosition,
  type SeriesConversion,
} from './lib/episode-chapters-convert';

const DRY = process.argv.includes('--dry-run');
const APPLY = process.argv.includes('--apply');
const EXAMPLES = 10;
const CHUNK = 500;

type Stored = ConvertPosition & { series_id: string };

async function main() {
  if (!DRY && !APPLY) {
    console.error('[convert-episode-chapters] refused: give --dry-run (writes nothing) or --apply (writes the rows)');
    process.exitCode = 2;
    return;
  }
  // selectAll pages against the server's exact count and throws when it read fewer (P32); the order keeps paging stable
  const stored = await selectAll<Stored>('chapter_anchors', 'series_id, episode, chapters_adapted, source', (q) => q.order('series_id').order('episode'));
  const bySeries = new Map<string, ConvertPosition[]>();
  for (const p of stored) bySeries.set(p.series_id, [...(bySeries.get(p.series_id) ?? []), { episode: p.episode, chapters_adapted: p.chapters_adapted, source: p.source }]);
  const all: SeriesConversion[] = [...bySeries].map(([id, ps]) => convertSeries(id, ps));
  const t = tally(all);

  const examples = new Map<string, string[]>();
  for (const s of all) {
    for (const list of s.lists) {
      const rows = s.rows.filter((r) => r.episode === list.episode), held = s.held.filter((h) => h.episode === list.episode);
      for (const c of classesOf(list, rows, held)) {
        const at = examples.get(c) ?? [];
        if (at.length < EXAMPLES) at.push(exampleText(s.seriesId, list, rows, held));
        examples.set(c, at);
      }
    }
  }

  const line = (s: string) => console.log(s);
  line(`[convert-episode-chapters] ${stored.length} positions of ${bySeries.size} series read${DRY ? ' — DRY RUN, nothing written' : ''}`);
  line('\nLists');
  line(`  read ${t.lists.read} · converted ${t.lists.converted} · left out ${t.lists.read - t.lists.converted}`);
  for (const [k, n] of Object.entries(t.lists.leftOut)) if (n) line(`  left out, ${LIST_REASONS[k as keyof typeof LIST_REASONS]}: ${n}`);
  line('\nEntries');
  line(`  read ${t.entries.read} · plain ${t.entries.plain} · worded ${t.entries.worded} · neither ${t.entries.other}`);
  line(`  written whole ${t.entries.written} · written in part ${t.entries.writtenInPart} · held whole ${t.entries.heldWhole} · ${ENTRY_REASONS.worded} ${t.entries.worded_kept} · ${ENTRY_REASONS.in_list} ${t.entries.inLeftOutList}`);
  line('\nRows');
  line(`  ${t.rows.total} rows`);
  line(`  by extent: ${fmt(t.rows.byExtent)}`);
  line(`  by written_by: ${fmt(t.rows.byWriter)}`);
  line(`  by certainty: ${fmt(t.rows.byCertainty)}`);
  line('\nA chapter two positions both list plainly (rows)');
  line(`  in a row, written partially_adapted: ${t.shared.consecutive}`);
  line(`  held, ${ROW_REASONS.apart}: ${t.shared.apart}`);
  line(`  held, ${ROW_REASONS.twice}: ${t.shared.twice}`);
  line('\nThe totals a second way');
  for (const c of t.checks) line(`  ${c.ok ? 'ok  ' : 'MISS'} ${c.name}: ${c.left} = ${c.right}`);
  line('\nExamples (series, episode: the sentence → the rows)');
  for (const [c, xs] of [...examples].sort(([a], [b]) => a.localeCompare(b))) {
    line(`  ${c}`);
    for (const x of xs) line(`    ${x}`);
  }

  const miss = t.checks.filter((c) => !c.ok);
  if (miss.length) throw new Error(`a miscount: ${miss.map((c) => c.name).join('; ')} — nothing written`);
  if (DRY) return;

  const { count, error: countError } = await db.from('episode_chapters').select('id', { count: 'exact', head: true });
  if (countError) throw new Error(`episode_chapters: ${countError.message}`);
  if ((count ?? 0) > 0) throw new Error(`episode_chapters already holds ${count} rows: refused (there is no replace; nothing written)`);

  const rows = all.flatMap((s) => s.rows);
  const runId = await startRun('resolve');
  const written: number[] = [];
  try {
    for (let i = 0; i < rows.length; i += CHUNK) {
      const { data, error } = await db.from('episode_chapters').insert(rows.slice(i, i + CHUNK)).select('id');
      if (error) throw new Error(`insert at row ${i}: ${error.message}`);
      written.push(...(data ?? []).map((r: { id: number }) => r.id));
    }
    const { count: after, error: afterError } = await db.from('episode_chapters').select('id', { count: 'exact', head: true });
    if (afterError) throw new Error(`episode_chapters read back: ${afterError.message}`);
    if (after !== rows.length) throw new Error(`read back ${after} rows, wrote ${rows.length}`);
  } catch (e) {
    // a run that cannot finish takes back exactly the rows it wrote, by their ids, so the table is as it found it
    let back = 0;
    for (let i = 0; i < written.length; i += CHUNK) {
      const ids = written.slice(i, i + CHUNK);
      const { error } = await db.from('episode_chapters').delete().in('id', ids);
      if (!error) back += ids.length;
    }
    await finishRun(runId, 'error', { fetched: stored.length, unchanged: 0, changed: written.length - back, flagged: 0 }, `convert-episode-chapters: ${(e as Error).message}; ${back} of ${written.length} rows written taken back`);
    throw e;
  }
  const held = t.chapters.held.apart + t.chapters.held.twice;
  const note = `convert-episode-chapters: ${rows.length} rows from ${t.lists.converted} of ${t.lists.read} lists; ${held} rows held; ${t.entries.worded_kept} worded entries kept for step 3 (RM78)`;
  await finishRun(runId, 'ok', { fetched: stored.length, unchanged: 0, changed: rows.length, flagged: held }, note);
  line(`\n[convert-episode-chapters] ${note}`);
}

const fmt = (m: Record<string, number>) => Object.entries(m).sort(([, a], [, b]) => b - a).map(([k, n]) => `${k} ${n}`).join(' · ');

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`[convert-episode-chapters] ${(e as Error).message}`); process.exitCode = 1; });

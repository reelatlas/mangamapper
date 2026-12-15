// RM78 step 2 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md; round 2 of 2026-12-15): every
// position's list (chapter_anchors.chapters_adapted) written whole as episode_chapters rows, or left waiting whole for
// step 3 with its one reason, through the one converter (lib/episode-chapters-convert.ts, P2). An EVENT entry: it
// runs once, on its trigger, after its dry run is read.
//   --dry-run                 reads chapter_anchors, series and episodes and prints the counts, examples spread
//                             across the catalog, and the proof (the totals a second way); writes nothing (and
//                             lib/db.ts refuses any write under it)
//   --apply --expect-rows N   writes the rows into episode_chapters and opens and closes its ingest_runs row; refused
//                             unless the rows it computes are exactly N (the dry run's figure: the cron rewrites
//                             sentences daily), while the table holds any row, or when a proof check fails
// Neither: refused. It writes nothing else.
//   npx tsx --env-file=.env.ingest scripts/ingest/convert-episode-chapters.ts --dry-run

import { db, finishRun, selectAll, startRun } from './lib/db';
import {
  DESIGN_FIGURES,
  WAIT_ORDER,
  WAIT_WORDS,
  classOf,
  convertSeries,
  exampleText,
  proof,
  spread,
  tally,
  type ConvertPosition,
  type SeriesConversion,
  workNotStored,
} from './lib/episode-chapters-convert';

const DRY = process.argv.includes('--dry-run');
const APPLY = process.argv.includes('--apply');
const at = process.argv.indexOf('--expect-rows');
const EXPECT = at >= 0 ? Number(process.argv[at + 1]) : null;
const CHUNK = 500;

type Stored = ConvertPosition & { series_id: string };
const line = (s: string) => console.log(s);
const fmt = (m: Record<string, number>) => Object.entries(m).filter(([, n]) => n).sort(([, a], [, b]) => b - a).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';
const tableCount = async (): Promise<number> => {
  const { count, error } = await db.from('episode_chapters').select('id', { count: 'exact', head: true });
  if (error) throw new Error(`episode_chapters count: ${error.message}`);
  return count ?? 0;
};

async function main() {
  if (DRY === APPLY) {
    console.error('[convert-episode-chapters] refused: give --dry-run (writes nothing) or --apply --expect-rows N (writes the rows)');
    process.exitCode = 2;
    return;
  }
  if (APPLY && (EXPECT === null || !Number.isInteger(EXPECT) || EXPECT < 0)) {
    console.error('[convert-episode-chapters] refused: --apply needs --expect-rows N, the row count of the dry run that was read');
    process.exitCode = 2;
    return;
  }
  // every catalog-sized read pages against the server's exact count and throws when it read fewer (selectAll, P32);
  // the order keeps the paging stable
  const stored = await selectAll<Stored>('chapter_anchors', 'series_id, episode, chapters_adapted, source, start_chapter, chapter', (q) => q.order('series_id').order('episode'));
  const series = await selectAll<{ id: string; source_type: string | null }>('series', 'id, source_type', (q) => q.order('id'));
  const episodes = await selectAll<{ series_id: string; number: number; type: string }>('episodes', 'series_id, number, type', (q) => q.order('series_id').order('number'));
  const sourceType = new Map(series.map((s) => [s.id, s.source_type]));
  const types = new Map<string, Map<number, string>>();
  for (const e of episodes) types.set(e.series_id, (types.get(e.series_id) ?? new Map()).set(e.number, e.type));
  const bySeries = new Map<string, ConvertPosition[]>();
  for (const p of stored) bySeries.set(p.series_id, [...(bySeries.get(p.series_id) ?? []), p]);
  const all: SeriesConversion[] = [...bySeries].map(([id, ps]) =>
    convertSeries(id, ps, { workNotStored: workNotStored(sourceType.get(id)), episodeTypes: types.get(id) ?? new Map() }));
  const t = tally(all);
  const pr = proof(stored, all, sourceType);

  const classes = new Map<string, string[]>();
  for (const s of all) for (const l of s.lists) {
    const rows = s.rows.filter((r) => r.episode === l.episode);
    const c = classOf(l, rows);
    classes.set(c, [...(classes.get(c) ?? []), exampleText(s.seriesId, l, rows)]);
  }

  line(`[convert-episode-chapters] ${stored.length} positions of ${bySeries.size} series read${DRY ? ' — DRY RUN, nothing written' : ''}`);
  line('\nConverted');
  line(`  lists ${t.lists.converted} · rows ${t.rows.total}`);
  line(`  rows by extent: ${fmt(t.rows.byExtent)}`);
  line(`  rows by written_by: ${fmt(t.rows.byWriter)}`);
  line(`  rows by certainty: ${fmt(t.rows.byCertainty)}`);
  line(`  the boundary case: ${t.boundary.lists} lists, ${t.boundary.rows} rows partially_adapted`);
  line('\nWaiting for step 3, by reason (the first that applies)');
  line(`  lists ${t.lists.read - t.lists.converted}`);
  for (const k of WAIT_ORDER) line(`  ${k} (${WAIT_WORDS[k]}): ${t.lists.waiting[k]}`);
  line('\nEntries the converter read');
  line(`  ${t.entries.read}: plain ${t.entries.plain} · worded ${t.entries.worded} · cannot be counted ${t.entries.uncountable} · written oddly ${t.entries.odd}`);
  line('\nAgainst DESIGN §1 (read 2026-12-14), by the plain pass');
  for (const [k, words] of [['listsWithSentence', 'lists with a sentence'], ['entries', 'entries'], ['plainEntries', 'plain entries']] as const) {
    const now = pr.figures[k], then = DESIGN_FIGURES[k];
    line(`  ${words}: ${now} now · ${then} in the note · difference ${now - then >= 0 ? '+' : ''}${now - then}`);
  }
  line('\nLists the two passes split differently (information unless converted)');
  line(`  ${pr.splitDiffers.length} lists, ${pr.splitDiffers.filter((d) => d.converted).length} of them converted`);
  for (const d of spread(pr.splitDiffers)) line(`    ${d.seriesId}, ${d.episode}: ${d.sentence ?? 'null'} → plain pass ${d.plainPass}, converter ${d.converter}${d.converted ? ' (CONVERTED)' : ''}`);
  line('\nTallies (the converter\'s own sums: shown, never a check)');
  const total = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
  line(`  lists read ${t.lists.read} · converted ${t.lists.converted} + waiting ${total(t.lists.waiting)}`);
  line(`  rows ${t.rows.total} · by extent ${total(t.rows.byExtent)} · by writer ${total(t.rows.byWriter)} · by certainty ${total(t.rows.byCertainty)}`);
  line('\nThe checks (the plain pass and the stored values; any MISS stops the run)');
  for (const c of pr.checks) line(`  ${c.ok ? 'ok  ' : 'MISS'} ${c.name}: ${c.left} = ${c.right}`);
  line('\nExamples, spread across each class (series, episode: the sentence → the rows)');
  for (const [c, xs] of [...classes].sort(([a], [b]) => a.localeCompare(b))) {
    line(`  ${c} (${xs.length})`);
    for (const x of spread(xs)) line(`    ${x}`);
  }

  const miss = pr.checks.filter((c) => !c.ok);
  if (miss.length) throw new Error(`a miscount: ${miss.map((c) => c.name).join('; ')}. Nothing written`);
  if (DRY) return;

  const rows = all.flatMap((s) => s.rows);
  if (rows.length !== EXPECT) throw new Error(`computed ${rows.length} rows, the dry run read said ${EXPECT}: refused, nothing written (a sentence changed since)`);
  const before = await tableCount();
  if (before > 0) throw new Error(`episode_chapters already holds ${before} rows: refused (there is no replace; nothing written)`);

  const runId = await startRun('resolve');
  const written: number[] = [];
  try {
    for (let i = 0; i < rows.length; i += CHUNK) {
      const { data, error } = await db.from('episode_chapters').insert(rows.slice(i, i + CHUNK)).select('id');
      if (error) throw new Error(`insert at row ${i}: ${error.message}`);
      written.push(...(data ?? []).map((r: { id: number }) => r.id));
    }
    const after = await tableCount();
    if (after !== rows.length) throw new Error(`read back ${after} rows, wrote ${rows.length}`);
  } catch (e) {
    // take back the rows this run wrote, by their ids, then count the table again: what is left is said, never assumed
    for (let i = 0; i < written.length; i += CHUNK) await db.from('episode_chapters').delete().in('id', written.slice(i, i + CHUNK));
    let left: number | string;
    try { left = await tableCount(); } catch (err) { left = `unknown (${(err as Error).message})`; }
    const said = left === 0 ? 'the table holds no row again' : `the table still holds ${left} rows: look before any rerun`;
    await finishRun(runId, 'error', { fetched: stored.length, unchanged: 0, changed: written.length, flagged: 0 }, `convert-episode-chapters: ${(e as Error).message}; ${said}`);
    throw new Error(`${(e as Error).message}; ${said}`, { cause: e });
  }
  const waiting = t.lists.read - t.lists.converted;
  const note = `convert-episode-chapters: ${rows.length} rows from ${t.lists.converted} of ${t.lists.read} lists; ${waiting} lists wait for step 3 (RM78)`;
  await finishRun(runId, 'ok', { fetched: stored.length, unchanged: 0, changed: rows.length, flagged: waiting }, note);
  line(`\n[convert-episode-chapters] ${note}`);
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`[convert-episode-chapters] ${(e as Error).message}`); process.exitCode = 1; });

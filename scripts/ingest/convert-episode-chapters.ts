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
// Both flags together, or neither: refused. It writes nothing else.
//   npx tsx --env-file=.env.ingest scripts/ingest/convert-episode-chapters.ts --dry-run

import { db, finishRun, selectAll, startRun } from './lib/db';
import { readFlags, writeRows, type ChapterTable } from './lib/episode-chapters-write';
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

const MODE = readFlags(process.argv);

type Stored = ConvertPosition & { series_id: string };
const line = (s: string) => console.log(s);
const fmt = (m: Record<string, number>) => Object.entries(m).filter(([, n]) => n).sort(([, a], [, b]) => b - a).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';
async function main() {
  if ('refused' in MODE) {
    console.error(`[convert-episode-chapters] refused: ${MODE.refused}`);
    process.exitCode = 2;
    return;
  }
  const DRY = MODE.mode === 'dry';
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
    const sentenceOf = (e: number) => s.lists.find((x) => x.episode === e)?.sentence ?? null;
    classes.set(c, [...(classes.get(c) ?? []), exampleText(s.seriesId, l, rows, sentenceOf)]);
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
  line(`  by written_by: ${fmt(t.lists.waitingByWriter)}`);
  line(`  shared_chapter held by the greedy reading alone: ${t.greedyOnly}`);
  const greedyHeld = all.flatMap((s) => s.lists.filter((l) => l.greedy).map((l) => exampleText(s.seriesId, l, [], (e) => s.lists.find((x) => x.episode === e)?.sentence ?? null)));
  for (const x of spread(greedyHeld)) line(`    ${x}`);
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
  for (const c of pr.checks) {
    line(`  ${c.ok ? 'ok  ' : 'MISS'} ${c.name}: ${c.left} = ${c.right}`);
    // a failed check names its offenders, up to twenty, before the run stops
    if (!c.ok) for (const o of c.offenders.slice(0, 20)) line(`      ${o}`);
    if (!c.ok && c.offenders.length > 20) line(`      … and ${c.offenders.length - 20} more`);
  }
  line('\nExamples, spread across each class (series, episode: the sentence → the rows)');
  for (const [c, xs] of [...classes].sort(([a], [b]) => a.localeCompare(b))) {
    line(`  ${c} (${xs.length})`);
    for (const x of spread(xs)) line(`    ${x}`);
  }

  const miss = pr.checks.filter((c) => !c.ok);
  if (miss.length) throw new Error(`a miscount: ${miss.map((c) => c.name).join('; ')}. Nothing written`);
  if (DRY) return;

  if (MODE.mode !== 'apply') return;
  const rows = all.flatMap((s) => s.rows);
  const waiting = t.lists.read - t.lists.converted;
  const note = `convert-episode-chapters: ${rows.length} rows from ${t.lists.converted} of ${t.lists.read} lists; ${waiting} lists wait for step 3 (RM78)`;
  await writeRows({ client: db as unknown as ChapterTable, rows, expectRows: MODE.expectRows, fetched: stored.length, flagged: waiting, note, log: (x) => console.error(x), run: { start: () => startRun('resolve'), finish: finishRun } });
  line(`\n[convert-episode-chapters] ${note}`);
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`[convert-episode-chapters] ${(e as Error).message}`); process.exitCode = 1; });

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
// RM78 step 3 (RECORD.md of 2026-12-16, builder X): the top-up, for the lists the table does not hold yet (the
// converter learns lists after step 2's fill, as the greedy naming is narrowed and the cron rewrites sentences):
//   --top-up --dry-run        computes every list as above and holds the checks; reads the whole of episode_chapters
//                             and prints the counts (held the same, not held yet, held otherwise), every list not
//                             held yet with its sentence and rows, every list held otherwise with its stored rows
//                             beside the computed ones, every held position the converter now leaves waiting or no
//                             longer sees (its stored rows, today's sentence, the wait reason), and the exact apply
//                             line with the plan's hash; writes nothing
//   --top-up --apply --expect-rows N --expect-lists M --expect-plan H
//                             writes only the lists not held yet, whole, through the one writer of a position's rows
//                             (lib/episode-chapters-write.ts#applyPlan, the function replace_episode_chapters), under
//                             one ingest_runs row; refused unless it computes exactly M lists of N rows to write whose
//                             plan hashes H (a sentence or a stored row changed since the dry run)
// RM78 step 3 (RECORD.md "The 603 plain lists: measured, then ruled", rules 27 to 33, builder P): every mode converts
// with the second round (convertSeries(..., 2)); both dry runs print what it converts by rule and what still waits by
// reason, and every list it converts with its rows, each row a rule sized marked with the rule. The checks hold its
// rules a second way, by hand. A list the first round converts is never read again, so the top-up's held-the-same
// count does not move; the second round's lists are new to the table.
// The top-up never replaces: a list the table holds otherwise than the converter computes is listed and stops the
// run, dry or not, and --replace is refused. A list the converter leaves waiting is never read or written by it.
//   npx tsx --env-file=.env.ingest scripts/ingest/convert-episode-chapters.ts --top-up --dry-run

import { db, finishRun, selectAll, startRun } from './lib/db';
import {
  applyFlags,
  applyPlan,
  heldElsewhere,
  listWords,
  splitByReading,
  listsOf,
  planWrite,
  positionKey,
  positionText,
  readFlags,
  readTopUpFlags,
  writeRows,
  type ChapterTable,
  type PositionClient,
} from './lib/episode-chapters-write';
import {
  DESIGN_FIGURES,
  SECOND_ROUND_FROM,
  SECOND_ROUND_WAITS,
  WAIT_ORDER,
  WAIT_WORDS,
  classOf,
  convertSeries,
  exampleText,
  proof,
  oneSided,
  sizedRowsText,
  spread,
  tally,
  type Check,
  type ConvertPosition,
  type SeriesConversion,
  type Tally,
  workNotStored,
} from './lib/episode-chapters-convert';

const TOP_UP = process.argv.includes('--top-up');
const TOP_MODE = readTopUpFlags(process.argv);
const MODE = TOP_UP ? TOP_MODE : readFlags(process.argv);

type Stored = ConvertPosition & { series_id: string };
const line = (s: string) => console.log(s);
const fmt = (m: Record<string, number>) => Object.entries(m).filter(([, n]) => n).sort(([, a], [, b]) => b - a).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';

function printChecks(checks: Check[]) {
  line('\nThe checks (the plain pass and the stored values; any MISS stops the run)');
  for (const c of checks) {
    line(`  ${c.ok ? 'ok  ' : 'MISS'} ${c.name}: ${c.left} = ${c.right}`);
    // a failed check names its offenders, up to twenty, before the run stops
    if (!c.ok) for (const o of c.offenders.slice(0, 20)) line(`      ${o}`);
    if (!c.ok && c.offenders.length > 20) line(`      … and ${c.offenders.length - 20} more`);
  }
}
function stopOnMiss(checks: Check[]) {
  const miss = checks.filter((c) => !c.ok);
  if (miss.length) throw new Error(`a miscount: ${miss.map((c) => c.name).join('; ')}. Nothing written`);
}

/** the second round (RM78 step 3, RECORD.md rules 27 to 33): what it read again, what it converted by each rule, what
 * still waits by reason (the three reasons only it gives apart), and every list it converted with its rows, each row
 * a rule sized or freed marked with the rule */
function printSecondRound(all: SeriesConversion[], t: Tally) {
  const x = t.second;
  line(`\nThe second round (RM78 step 3, rules 27 to 33): the lists the first round left waiting for ${SECOND_ROUND_FROM.join(', ')}, read again`);
  line(`  read again ${x.read} (${x.kept} kept as the first round left them: a sentence that is not plain)`);
  line(`  newly converted ${x.converted} lists, ${sum(x.rows)} rows: ${fmt(x.rows)}`);
  for (const [rule, b] of Object.entries(x.byRule).sort(([a], [b]) => Number(a) - Number(b))) line(`    rule ${rule}: ${b.lists} lists, rows ${fmt(b.rows)}`);
  line('    (a list is counted under every rule that sized or freed a row of it)');
  const theirs = SECOND_ROUND_WAITS as readonly string[];
  line(`  still waiting ${sum(x.waiting)}: ${fmt(Object.fromEntries(Object.entries(x.waiting).filter(([k]) => !theirs.includes(k))))}`);
  line(`    the second round's own (RECORD.md rule 33, for research): ${SECOND_ROUND_WAITS.map((k) => `${k} ${x.waiting[k]}`).join(' · ')}`);
  line(`  neighbor pairs a rule 27 or 28 row is written across with a canon, mixed or unknown episode and no sentence between: ${x.gapPairs}`);
  // decision F: a written list holding a rule 27 or 28 row whose partner list waits ("one-sided"); counted, never held
  const sides = oneSided(all);
  line(`  one-sided: ${sides.length} written lists hold a rule 27 or 28 row whose partner list waits (counted, never held: the session's call)`);
  for (const o of spread(sides, 5)) line(`    ${o}`);
  line('\n  Every list the second round converts (each written whole by --top-up --apply)');
  for (const s of all) for (const l of s.lists) {
    if (!l.second || l.wait) continue;
    const sentenceOf = (e: number) => s.lists.find((y) => y.episode === e)?.sentence ?? 'null';
    line(`    ${s.seriesId}, ${l.episode}: ${l.sentence ?? 'null'} → ${sizedRowsText(l, s.rows.filter((r) => r.episode === l.episode))}${l.partners.map((e) => ` | ep ${e}: ${sentenceOf(e)}`).join('')}`);
  }
}
const sum = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);

/** --top-up: only the lists the table does not hold yet, never a replacement */
async function topUp(positions: number, seriesCount: number, all: SeriesConversion[], t: Tally, checks: Check[]) {
  const mode = TOP_MODE;
  if ('refused' in mode) return;
  const DRY = mode.mode === 'dry';
  line(`[convert-episode-chapters --top-up] ${positions} positions of ${seriesCount} series read${DRY ? ' — DRY RUN, nothing written' : ''}`);
  line(`  the converter converts ${t.lists.converted} of ${t.lists.read} lists (${t.rows.total} rows); ${t.lists.read - t.lists.converted} wait, never read or written here`);
  printSecondRound(all, t);
  printChecks(checks);
  stopOnMiss(checks);
  const lists = listsOf(all.flatMap((s) => s.rows));
  const client = db as unknown as PositionClient;
  // the whole table is read: a held position the converter no longer converts is named too
  const plan = await planWrite(client, lists, 'all');
  const sentence = new Map(all.flatMap((s) => s.lists.map((l) => [positionKey({ series_id: s.seriesId, episode: l.episode, watch_position: null }), l.sentence] as const)));
  const said = (p: { list: Parameters<typeof positionKey>[0] }) => `${positionText(p.list)}: ${sentence.get(positionKey(p.list)) ?? 'null'}`;
  const of = (k: 'new' | 'replacement') => plan.lists.filter((p) => p.kind === k);
  line('\nThe top-up: every list the converter converts, beside episode_chapters');
  line(`  lists ${lists.length}: held the same ${plan.counts.same} · not held yet ${plan.counts.new} (${of('new').reduce((n, p) => n + p.list.rows.length, 0)} rows) · held otherwise ${plan.counts.replacement}`);
  if (of('replacement').length) {
    line('\nHeld otherwise (the top-up never replaces: each stops the run)');
    for (const p of of('replacement')) line(`  ${said(p)}\n    stored:   ${listWords(p.stored)}\n    computed: ${listWords(p.list.rows)}`);
  }
  line('\nNot held yet (each written whole by --apply)');
  for (const p of of('new')) line(`  ${said(p)} → ${listWords(p.list.rows)}`);
  // a position the table holds that the converter now leaves waiting (the cron rewrote its sentence) or no longer sees
  // (no chapter_anchors row; a film's or an OVA's watch position, which the converter never reads): named, never
  // written or stopped on here, since their reading is step 3's
  const outcome = new Map(all.flatMap((s) => s.lists.map((l) => [positionKey({ series_id: s.seriesId, episode: l.episode, watch_position: null }), l] as const)));
  // a position whose every row carries a verdict was written from a reading, never by the converter: counted, not named
  const { converter: elsewhere, fromReading } = splitByReading(heldElsewhere(lists, plan.read));
  line(`\nHeld, but the converter now leaves it waiting or no longer sees it: ${elsewhere.length} (nothing written there; their reading is step 3's)`);
  line(`  ${fromReading.length} positions hold rows written from a reading: not the converter's`);
  for (const h of elsewhere) {
    const o = outcome.get(positionKey(h.position));
    const why = !o ? 'the converter no longer sees this position' : o.wait ? `waits: ${o.wait} (${WAIT_WORDS[o.wait]})${o.why ? `, ${o.why}` : ''}` : 'converted, yet not among the lists (a fault: look)';
    line(`  ${positionText(h.position)}: ${o?.sentence ?? 'no sentence read'} — ${why}\n    stored: ${listWords(h.rows)}`);
  }
  if (of('replacement').length) throw new Error(`${of('replacement').length} lists the table holds differ from the converter's: the top-up never replaces. Nothing written`);
  if (DRY) {
    line(`\nTo write them: --top-up ${applyFlags(plan)}`);
    return;
  }
  const note = `convert-episode-chapters --top-up: ${plan.toWrite.lists} lists not held yet written whole (${plan.toWrite.rows} rows); ${plan.counts.same} held the same; ${elsewhere.length} held positions the converter leaves waiting or no longer sees, left as they are (RM78 step 3)`;
  const done = await applyPlan({
    client, plan, expectRows: mode.expectRows, expectLists: mode.expectLists, expectPlan: mode.expectPlan, replace: false, fetched: positions, note, name: 'convert-episode-chapters',
    log: (x) => console.error(x), run: { start: () => startRun('resolve'), finish: finishRun },
  });
  line(`\n[convert-episode-chapters] --top-up wrote ${done.lists} lists, ${done.rows} rows, read back`);
}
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
  const convert = (rounds: 1 | 2): SeriesConversion[] => [...bySeries].map(([id, ps]) =>
    convertSeries(id, ps, { workNotStored: workNotStored(sourceType.get(id)), episodeTypes: types.get(id) ?? new Map() }, rounds));
  const all = convert(2);
  const t = tally(all);
  // the first round too: the proof holds every list it converts to the same rows in the second round's output (H2)
  const pr = proof(stored, all, sourceType, { first: convert(1), episodeTypes: types });
  if (TOP_UP) return topUp(stored.length, bySeries.size, all, t, pr.checks);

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
  line(`  the boundary case (the first round): ${t.boundary.lists} lists, ${t.boundary.rows} rows partially_adapted`);
  line('\nWaiting for step 3, by reason (the first that applies)');
  line(`  lists ${t.lists.read - t.lists.converted}`);
  for (const k of [...WAIT_ORDER, ...SECOND_ROUND_WAITS]) line(`  ${k} (${WAIT_WORDS[k]}): ${t.lists.waiting[k]}`);
  line(`  by written_by: ${fmt(t.lists.waitingByWriter)}`);
  line(`  shared_chapter held by the greedy reading alone: ${t.greedyOnly}`);
  printSecondRound(all, t);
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
  printChecks(pr.checks);
  line('\nExamples, spread across each class (series, episode: the sentence → the rows)');
  for (const [c, xs] of [...classes].sort(([a], [b]) => a.localeCompare(b))) {
    line(`  ${c} (${xs.length})`);
    for (const x of spread(xs)) line(`    ${x}`);
  }

  stopOnMiss(pr.checks);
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

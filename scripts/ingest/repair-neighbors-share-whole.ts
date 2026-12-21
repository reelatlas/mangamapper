// EVENT — the repair of the rows RULES.md line 22 names (RM78 step 4, docs/restructure/2026-12-20-rm78-step4/RULES.md
// line 22: "Two neighboring episodes that share a chapter each hold a part of it; a row that says whole there is put
// right"; Sean's yes of 2026-12-20 to the dry run's call 6; P8, P40). Over the census class neighbors_share_whole
// (lib/census-checks.ts#neighborsShareWholeOf, on the walk the healer builds), lib/neighbors-share-repair.ts#
// planNeighborShareRepairs: a `whole` row whose neighbor's own row of the chapter says a part becomes
// `partially_adapted`, certainty `worked_out`, every other column as stored; its position's whole list is re-sent as
// stored with that row changed and its sources carried exactly as stored, through the one row writer
// (lib/episode-chapters-write.ts#planWrite / applyPlan, replace_episode_chapters: its plan, hash, P8 and read-back). A
// both-whole pair, a row whose neighbor has none, and a shortened row are left for research, listed with the reason; a
// list the writer would refuse is left and listed with what it refuses, never weakened.
// P8: no edge function writes episode_chapters (read 2026-12-20: the bundles name its table only in the paged-read key
// map); the one re-deriver of its rows is convert-episode-chapters.ts --top-up, an event that never replaces: a repaired
// position the converter still converts `whole` lists there as held otherwise and stops the top-up (dry or not) until
// the converter applies the same rule. The dry run counts the rows by who wrote them and their certainty.
// Reads series, chapter_anchors, episodes, episode_annotations, episode_chapters and episode_chapters_read_from (every
// read paged, P32); writes episode_chapters and episode_chapters_read_from (the sources re-written as stored) through
// the writer, and its ingest_runs row. Dry-run first.
//   --dry-run                                                       every position rewritten (stored, then written),
//                                                                   every row left with its reason, the counts by
//                                                                   owner, the exact apply line; writes nothing
//   --apply --expect-rows N --expect-lists M --expect-plan H --replace   writes them, held to the dry run; then reads
//                                                                   again and plans once more: 0 lists is the proof
//   npx tsx --env-file=.env.ingest scripts/ingest/repair-neighbors-share-whole.ts --dry-run
import { db, finishRun, selectAll, startRun } from './lib/db';
import { neighborShareWholeLine, neighborsShareWholeOf } from './lib/census-checks';
import { walkFromInput } from './lib/continues';
import { isDerivationWriter } from './lib/episode-chapters';
import { applyFlags, applyPlan, listWords, planWrite, positionText, readListFlags, readStoredReadFrom, type PositionClient } from './lib/episode-chapters-write';
import { planNeighborShareRepairs, rewrittenByOwner, SHARE_REPAIR_LEFT_WORDS, type ShareRepairLeftReason } from './lib/neighbors-share-repair';
import { readWalkInput } from './lib/walk-input';

const NAME = 'repair-neighbors-share-whole';
const client = db as unknown as PositionClient;

async function readPlan() {
  const input = await readWalkInput(selectAll, null);
  const findings = neighborsShareWholeOf(walkFromInput(input, 'healer').indexes, input.chapterRows);
  const series = [...new Set(findings.map((f) => f.series_id))].sort();
  const repair = planNeighborShareRepairs(findings, input.chapterRows, series.length ? await readStoredReadFrom(client, series) : []);
  return { findings, repair, write: await planWrite(client, repair.lists.map((l) => l.list)) };
}

async function main() {
  const mode = readListFlags(process.argv);
  if ('refused' in mode) { console.error(`[${NAME}] refused: ${mode.refused}`); process.exitCode = 2; return; }
  const DRY = mode.mode === 'dry';
  const { findings, repair, write } = await readPlan();
  const c = repair.counts;
  console.log(`[${NAME}] neighbors_share_whole lists ${findings.length} rows on ${new Set(findings.map((f) => `${f.series_id}#${f.episode}`)).size} positions of ${new Set(findings.map((f) => f.series_id)).size} series${DRY ? ' — DRY RUN, nothing written' : ''}`);
  console.log(`  rewritten: ${c.rows} rows on ${c.positions} positions (whole -> partially_adapted, worked_out; the neighbor's row says a part)`);
  console.log(`  left for research: both whole ${c.both_whole}, the neighbor has no row ${c.other_no_row}, shortened ${c.shortened}; left as the writer refuses: list ${c.writer_list_fault}, P8 ${c.writer_p8}, re-shown ${c.writer_reshown}; no stored row ${c.no_stored_row}`);
  const owners = rewrittenByOwner(repair);
  console.log('\nThe rows rewritten, by who wrote them and their certainty as stored (P8: a derivation writer is afg, afg-continua, mu)');
  for (const [k, n] of owners) console.log(`  ${k}: ${n}${isDerivationWriter(k.split(' · ')[0]) ? ' (derivation tier)' : ''}`);
  console.log('  re-derive: no edge function writes episode_chapters; convert-episode-chapters.ts --top-up never replaces, and a repaired position it still converts whole stops it (held otherwise) until the converter applies RULES.md line 22');
  console.log(`\nThe writer's plan: ${write.toWrite.lists} lists, ${write.toWrite.rows} rows (replacing ${write.toWrite.replaced}); sources re-sent ${write.readFrom.rows} on ${write.readFrom.lists} lists, removed ${write.readFrom.removed}; P8 refuses ${write.refusedByP8.length}; re-shown over a part ${write.reshownOverAPart.length}; plan ${write.hash}`);
  console.log('\nRewritten (stored -> written)');
  for (const l of repair.lists) {
    const p = write.lists.find((x) => positionText(x.list) === positionText(l.list));
    console.log(`  ${positionText(l.list)}: rows ${l.rewritten.map((r) => `#${r.seq} ${r.unit} ${r.chapter} (${r.side === 'ends_on_it' ? `ep ${r.other_episode} starts on it` : `ep ${r.other_episode} ends on it`})`).join(', ')}`);
    console.log(`    stored:  ${p ? listWords(p.stored) : '(not read)'}${l.list.read_from ? ` · sources ${l.list.read_from.length}, re-sent as stored` : ''}`);
    console.log(`    written: ${listWords(l.list.rows)}`);
  }
  const byReason = new Map<ShareRepairLeftReason, typeof repair.left>();
  for (const x of repair.left) byReason.set(x.reason, [...(byReason.get(x.reason) ?? []), x]);
  for (const [reason, xs] of byReason) {
    console.log(`\nLeft (${xs.length}): ${SHARE_REPAIR_LEFT_WORDS[reason]}`);
    for (const x of xs) console.log(`  ${neighborShareWholeLine(x.finding)}${x.detail ? `\n    the writer: ${x.detail}` : ''}`);
  }
  if (DRY) {
    console.log(write.toWrite.lists ? `\nTo write them, on my ruling only: npx tsx --env-file=.env.ingest scripts/ingest/${NAME}.ts ${applyFlags(write)}` : '\nNothing to write.');
    return;
  }
  const note = `${NAME}: ${write.toWrite.lists} lists re-sent (${c.rows} rows whole -> partially_adapted, worked_out; RULES.md line 22, Sean's yes of 2026-12-20, call 6); sources carried as stored`;
  const done = await applyPlan({
    client, plan: write, expectRows: mode.expectRows, expectLists: mode.expectLists, expectPlan: mode.expectPlan, replace: mode.replace,
    fetched: findings.length, note, name: NAME, log: (x) => console.error(x), run: { start: () => startRun('resolve'), finish: finishRun },
  });
  const again = await readPlan();
  console.log(`\n[${NAME}] wrote ${done.lists} lists, ${done.rows} rows, read back; read again, the repair now plans ${again.repair.counts.positions} lists (${again.repair.counts.positions === 0 ? 'converged' : 'NOT converged: look'})`);
  if (again.repair.counts.positions !== 0) process.exitCode = 1;
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`[${NAME}] ${(e as Error).message}`); process.exitCode = 1; });

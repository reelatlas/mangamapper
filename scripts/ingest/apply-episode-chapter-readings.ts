// RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md ▸ "Builder Y", decision
// 13): the one path a reading takes to episode_chapters. Every reading in scope is checked against the packet file of
// its name first (lib/episode-chapter-readings.ts#checkReading), and one failing list stops the run before anything is
// read from the database. Each list answered with rows becomes its position's rows through rowsFromReading (the
// position's owner kept, decision 2; the extent and story weight the reading's, no extent from a page count since
// 2026-12-20 (RM101; decision 5 retired); each row's verdict the kept folder's
// path and the reading file's name), and goes through the one writer of a position's rows
// (lib/episode-chapters-write.ts#planWrite and #applyPlan, the function replace_episode_chapters), nothing else. P8
// is the writer's: a derivation writer's list never replaces a research writer's rows. An EVENT entry: run by the
// session on a wave of readings it has read, dry run first.
//   --packets <folder>     episode-chapter-packets.ts's output
//   --readings <folder>    one reading a packet file, named as it is
//   --verdict <path>       the repo path of the readings' kept folder (required; never absolute, never ..)
//   --series a,b           only these series
//   Before any plan: a --series with no packet file is refused by name; every packet list is held to chapter_anchors
//   (one read): a sentence or a writer that is not the stored one today stops the run, both versions named. With no
//   list to write, --apply still holds its three expectations to the empty plan, and --dry-run still writes both files.
//   --dry-run --out <file> --research-out <file>
//                          reads the stored rows of the readings' series and prints the counts (lists, rows, by
//                          extent, by writer, by series, new against replacement) and the lists sent to research by
//                          series; writes every list as its sentence and rows to --out and every list sent to research
//                          with its question to --research-out (both required, no default); writes nothing to the
//                          database (lib/db.ts refuses any write under --dry-run), and prints the exact apply line,
//                          never with --replace: where positions would be replaced, a line under it says how many,
//                          and --replace is added by hand after reading them
//   --apply --expect-rows N --expect-lists M --expect-plan H [--replace]
//                          writes the lists through applyPlan under one ingest_runs row, refused unless it computes
//                          exactly M lists of N rows whose plan hashes H; --replace where a position holds rows
//   npx tsx --env-file=.env.ingest scripts/ingest/apply-episode-chapter-readings.ts --packets <p> --readings <r> --verdict <v> --dry-run --out <f> --research-out <g>

import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { db, finishRun, selectAll, startRun } from './lib/db';
import { applyLines, applyReadings, readPacketFolder, readReadingFolder, readingsReport, verdictFault, type AnchorRow, type FolderReader } from './lib/episode-chapter-readings';
import { readListFlags, type PositionClient } from './lib/episode-chapters-write';

const NAME = '[apply-episode-chapter-readings]';
const line = (s: string) => console.log(s);

function flag(name: string): string | null {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : '';
}
const refuse = (why: string) => { console.error(`${NAME} refused: ${why}`); process.exitCode = 2; };
const io: FolderReader = { files: (dir) => readdirSync(dir), text: (path) => readFileSync(path, 'utf8') };

async function main() {
  const mode = readListFlags(process.argv);
  if ('refused' in mode) return refuse(mode.refused);
  const packetsDir = flag('--packets'), readingsDir = flag('--readings'), verdict = flag('--verdict'), series = flag('--series');
  for (const [k, v] of [['--packets', packetsDir], ['--readings', readingsDir]] as const) if (!v || !existsSync(v)) return refuse(`${k} <folder> is required and must exist`);
  const fault = verdictFault(verdict);
  if (fault) return refuse(fault);
  if (series === '') return refuse('--series needs a comma-separated list of series ids');
  const out = flag('--out'), researchOut = flag('--research-out');
  if (mode.mode === 'dry' && (!out || !researchOut)) return refuse('--dry-run needs --out <file> (every list, its sentence and rows) and --research-out <file> (every list sent to research): no default folders');
  const only = series ? new Set(series.split(',').map((s) => s.trim()).filter(Boolean)) : undefined;

  const { got, plan, written } = await applyReadings({
    client: db as unknown as PositionClient, packets: readPacketFolder(io, packetsDir!), readings: readReadingFolder(io, readingsDir!), verdict: verdict!, only, mode,
    // the packets held to the table: one read of chapter_anchors, as the exporter reads it (P32)
    readAnchors: () => selectAll<AnchorRow>('chapter_anchors', 'series_id, episode, chapters_adapted, source', (q) => q.order('series_id').order('episode')),
    log: (x) => console.error(x), run: { start: () => startRun('resolve'), finish: finishRun },
  });
  line(`${NAME} ${got.checked} lists of ${readingsDir} checked against ${packetsDir}${mode.mode === 'dry' ? ' — DRY RUN, nothing written' : ''}`);
  if (got.failures.length) {
    for (const f of got.failures) line(f);
    throw new Error(`${got.failures.length} failing lines: every reading passes its check before any list is planned. Nothing read or written`);
  }
  if (!plan) throw new Error('no plan was made: a fault of this script, look');
  const report = readingsReport(got, plan);
  for (const l of report.lines) line(l);
  if (mode.mode === 'dry') {
    writeFileSync(out!, report.out);
    writeFileSync(researchOut!, report.researchOut);
    line(`  every list, its sentence and rows: ${out}`);
    line(`  every list sent to research, with its question: ${researchOut}`);
    const [apply, ...after] = applyLines(plan);
    line(`\nTo write them: --packets ${packetsDir} --readings ${readingsDir} --verdict ${verdict}${series ? ` --series ${series}` : ''} ${apply}`);
    for (const a of after) line(`  ${a}`);
    return;
  }
  line(`\n${NAME} wrote ${written!.lists} lists, ${written!.rows} rows, read back`);
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`${NAME} ${(e as Error).message}`); process.exitCode = 1; });

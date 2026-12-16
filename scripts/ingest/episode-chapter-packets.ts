// RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md ▸ "Builder W"): the
// packets the step 3 agents are handed, one JSON file a series with a list waiting for a reading, and index.json (every
// series with its count of lists by reason). Read-only: it reads chapter_anchors, series, episodes and
// episode_annotations and writes files only, never the database (lib/episode-chapter-readings.ts#buildPackets reads
// what waits through the converter itself, P2). A series whose source is not counted in chapters gets no packet; the
// index names it with its count (left_out_work_not_stored); a list whose writer is outside the table's words gets no
// entry and is counted (left_out_unknown_writer); the last line says both. An EVENT entry: run by the session before a wave of readings.
// Builder Y (RECORD.md, decisions 10 to 12): a list's partners are read by the places; a plain list with no worded
// partner gets no packet entry (index.json counts them in left_out_plain, plain.json lists each for the session); a
// series with more lists than --max-lists is written as parts; manifest.json packs the files into batches.
//   --out <folder>     where the files go (required, no default; refused when the folder already holds a file, so
//                      no packet of an earlier export is ever mixed in)
//   --series a,b       only these series
//   --max-lists N      the most lists a packet file and a batch hold (default 60): <series>.part-1.json and on
//   npx tsx --env-file=.env.ingest scripts/ingest/episode-chapter-packets.ts --out <folder>

import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectAll } from './lib/db';
import { PACKET_REASONS, buildPackets, manifestOf, packetFiles, readPacketSource, type TableReader } from './lib/episode-chapter-readings';

const NAME = '[episode-chapter-packets]';

function flag(name: string): string | null {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : '';
}

async function main() {
  const out = flag('--out');
  if (!out) { console.error(`${NAME} refused: --out <folder> is required`); process.exitCode = 2; return; }
  if (existsSync(out) && readdirSync(out).length) { console.error(`${NAME} refused: ${out} already holds files; give an empty or new folder`); process.exitCode = 2; return; }
  const series = flag('--series');
  if (series === '') { console.error(`${NAME} refused: --series needs a comma-separated list of series ids`); process.exitCode = 2; return; }
  const only = series ? new Set(series.split(',').map((s) => s.trim()).filter(Boolean)) : undefined;
  const max = flag('--max-lists');
  if (max !== null && !/^[1-9]\d*$/.test(max)) { console.error(`${NAME} refused: --max-lists needs a whole number from 1 up`); process.exitCode = 2; return; }
  const maxLists = max === null ? 60 : Number(max);

  const read: TableReader = <T,>(table: string, select: string, order: string[]) => selectAll<T>(table, select, (q) => order.reduce((acc, c) => acc.order(c), q));
  const { packets, index, plain } = buildPackets(await readPacketSource(read), only);
  const files = packetFiles(packets, maxLists);
  const manifest = manifestOf(files, maxLists);
  if (only) for (const id of only) if (!packets.some((p) => p.series_id === id)) console.error(`${NAME} ${id}: no list waits for a reading (or no such series)`);

  mkdirSync(out, { recursive: true });
  for (const f of files) writeFileSync(join(out, `${f.name}.json`), `${JSON.stringify(f.packet, null, 2)}\n`);
  writeFileSync(join(out, 'index.json'), `${JSON.stringify(index, null, 2)}\n`);
  writeFileSync(join(out, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  writeFileSync(join(out, 'plain.json'), `${JSON.stringify(plain, null, 2)}\n`);
  console.log(`${NAME} ${index.lists} lists on ${index.series} series written to ${out}: ${files.length} packet files, ${manifest.batches.length} batches of at most ${maxLists} lists (manifest.json)`);
  for (const r of PACKET_REASONS) console.log(`  ${r}: ${index.by_reason[r]}`);
  const away = index.left_out_work_not_stored;
  console.log(`${NAME} left out: ${away.reduce((n, x) => n + x.lists, 0)} lists on ${away.length} series whose source is not counted in chapters (RM80); ${index.left_out_unknown_writer} lists whose writer is outside the table's words (unknown_writer); ${plain.length} plain lists with no worded partner (plain.json)`);
  for (const r of PACKET_REASONS) if (index.left_out_plain[r]) console.log(`  plain, ${r}: ${index.left_out_plain[r]}`);
}

// ends by returning, never process.exit(), since it has used fetch (kit K70)
main().catch((e) => { console.error(`${NAME} ${(e as Error).message}`); process.exitCode = 1; });

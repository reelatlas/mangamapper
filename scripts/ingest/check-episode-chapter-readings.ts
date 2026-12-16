// RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md ▸ "Builder W"): every
// agent's reading held to its packet by lib/episode-chapter-readings.ts#checkReading. Prints a line a list (`ok` or
// `FAIL` with the rule it broke, in words the agent can act on) and exits nonzero on any failure. Reads two folders
// and nothing else: no database, no network. An EVENT entry: run by the session on each wave of readings, before any
// reading is turned into rows.
//   --packets <folder>   episode-chapter-packets.ts's output (index.json, manifest.json and plain.json are skipped)
//   --readings <folder>  one file a packet file, named as it is (<series_id>.json, or <series_id>.part-<n>.json for a
//                        series written in parts), the reading of that packet
//   --series a,b         only these series (else every packet needs a reading, and every reading a packet)
//   npx tsx scripts/ingest/check-episode-chapter-readings.ts --packets <folder> --readings <folder>

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { checkFolders, readPacketFolder, readReadingFolder, type FolderReader } from './lib/episode-chapter-readings';

const NAME = '[check-episode-chapter-readings]';

function flag(name: string): string | null {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : '';
}

const io: FolderReader = { files: (dir) => readdirSync(dir), text: (path) => readFileSync(path, 'utf8') };

function main() {
  const packetsDir = flag('--packets'), readingsDir = flag('--readings'), series = flag('--series');
  for (const [k, v] of [['--packets', packetsDir], ['--readings', readingsDir]] as const) {
    if (!v || !existsSync(v)) { console.error(`${NAME} refused: ${k} <folder> is required and must exist`); process.exitCode = 2; return; }
  }
  if (series === '') { console.error(`${NAME} refused: --series needs a comma-separated list of series ids`); process.exitCode = 2; return; }
  const only = series ? new Set(series.split(',').map((s) => s.trim()).filter(Boolean)) : undefined;
  const { lines, ok } = checkFolders(readPacketFolder(io, packetsDir!), readReadingFolder(io, readingsDir!), only);
  for (const l of lines) console.log(l);
  if (!ok) process.exitCode = 1;
}

main();

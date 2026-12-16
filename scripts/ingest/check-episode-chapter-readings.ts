// RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md ▸ "Builder W"): every
// agent's reading held to its packet by lib/episode-chapter-readings.ts#checkReading. Prints a line a list (`ok` or
// `FAIL` with the rule it broke, in words the agent can act on) and exits nonzero on any failure. Reads two folders
// and nothing else: no database, no network. An EVENT entry: run by the session on each wave of readings, before any
// reading is turned into rows.
//   --packets <folder>   episode-chapter-packets.ts's output (index.json is skipped)
//   --readings <folder>  one <series_id>.json a series, the reading of its packet
//   --series a,b         only these series (else every packet needs a reading, and every reading a packet)
//   npx tsx scripts/ingest/check-episode-chapter-readings.ts --packets <folder> --readings <folder>

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { checkFolders, type Packet, type ReadingFile } from './lib/episode-chapter-readings';

const NAME = '[check-episode-chapter-readings]';

function flag(name: string): string | null {
  const i = process.argv.indexOf(name);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith('--') ? v : '';
}

const jsonFiles = (dir: string) => readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'index.json').sort();

function main() {
  const packetsDir = flag('--packets'), readingsDir = flag('--readings'), series = flag('--series');
  for (const [k, v] of [['--packets', packetsDir], ['--readings', readingsDir]] as const) {
    if (!v || !existsSync(v)) { console.error(`${NAME} refused: ${k} <folder> is required and must exist`); process.exitCode = 2; return; }
  }
  if (series === '') { console.error(`${NAME} refused: --series needs a comma-separated list of series ids`); process.exitCode = 2; return; }
  const only = series ? new Set(series.split(',').map((s) => s.trim()).filter(Boolean)) : undefined;
  const packets: Packet[] = jsonFiles(packetsDir).map((f) => JSON.parse(readFileSync(join(packetsDir, f), 'utf8')) as Packet);
  const readings: ReadingFile[] = jsonFiles(readingsDir).map((f) => {
    const path = join(readingsDir, f), series_id = basename(f, '.json');
    try { return { series_id, path, json: JSON.parse(readFileSync(path, 'utf8')) as unknown }; } catch (e) { return { series_id, path, error: (e as Error).message }; }
  });
  const { lines, ok } = checkFolders(packets, readings, only);
  for (const l of lines) console.log(l);
  if (!ok) process.exitCode = 1;
}

main();

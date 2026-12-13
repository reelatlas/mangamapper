// run-roster — run a roster's STANDARD entries in order (T2.4). Event
// entries are listed, never run here.
//   npx tsx --env-file=.env.ingest scripts/ingest/run-roster.ts heal|census|pull [--dry-run] [--list]
// Every step must exit 0; the first failure stops the run (a healer that
// half-ran is worse than one that did not run — P42).
// A dry run (RM67 / RM58 fix 4): every entry is spawned with --dry-run AND
// INGEST_DRY_RUN=1, so its Supabase client refuses every write
// (lib/db.ts#readOnlyFetch) and opens no ingest_runs row; an entry whose
// roster record says it has no dry run is refused by name, never run.
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { PULL, HEAL, CENSUS, planRoster, stepEnv, type RosterEntry } from './rosters';

const which = process.argv[2];
const roster: Record<string, RosterEntry[]> = { pull: PULL, heal: HEAL, census: CENSUS };
if (!roster[which]) { console.error('usage: run-roster.ts heal|census|pull [--dry-run] [--list]'); process.exit(2); }
const flags = process.argv.slice(3);
const unknown = flags.filter((f) => f !== '--list' && f !== '--dry-run');
if (unknown.length) { console.error(`run-roster: unknown argument ${unknown.join(' ')}`); process.exit(2); }
const list = flags.includes('--list');
const dry = flags.includes('--dry-run');

if (list) for (const e of roster[which]) if (e.when === 'event') console.log(`  (event) ${e.file} — ${e.trigger}`);
const refused: string[] = [];
for (const step of planRoster(roster[which], dry)) {
  const { entry: e, args } = step;
  if (step.refused) {
    console.log(`\n== ${which}: ${e.file}  — REFUSED: ${step.refused}`);
    refused.push(e.file);
    continue;
  }
  console.log(`\n== ${which}: ${e.file} ${args.join(' ')}  — ${e.note}`);
  if (list) continue;
  const r = spawnSync('npx', ['tsx', '--env-file=.env.ingest', join('scripts/ingest', e.file), ...args], { stdio: 'inherit', env: stepEnv(dry, process.env) });
  if (r.status !== 0) { console.error(`\n[run-roster] ${e.file} exited ${r.status} — stopping (P42)`); process.exit(r.status ?? 1); }
}
console.log(`\n[run-roster] ${which}: done${dry ? ` (dry run${refused.length ? `; ${refused.length} refused, no dry run: ${refused.join(', ')}` : ''})` : ''}`);

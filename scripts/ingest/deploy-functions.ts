/**
 * Deploy every edge function, never in a cron run's minutes (P3; §12.155 and the near miss of 2026-12-19).
 *
 *   npx tsx scripts/ingest/deploy-functions.ts            refuses inside a run's window, else deploys
 *   npx tsx scripts/ingest/deploy-functions.ts --check    says whether a deploy now would be refused, deploys nothing
 *
 * The schedules are read from `cron.job` on the linked project at this moment, so a changed schedule is never
 * stale here; a schedule that cannot be read, or one in a form the window does not know, refuses the deploy
 * (fail closed). The functions are every folder under `supabase/functions` but `_src`, so a new function is never
 * left out. The window (scripts/ingest/deploy/cron-window.ts) keeps 3 minutes clear before a run and 4 after it
 * starts: the AFL run of 20:40:04 UTC on 2026-12-19 closed at 20:42:15, beside a deploy the clock read thirty
 * minutes earlier had let through.
 *
 * What it does not do: the migrations before it, the system census before it, the rebuild of the bundles, and the
 * read-back after it (one real run, `select public.invoke_edge_refresh('refresh-mu');`, then its `ingest_runs`
 * row): the consolidate skill ▸ "2. Lib → edges" keeps that order, and this prints the read-back's command.
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { clashes, CLEAR_AFTER_MIN, CLEAR_BEFORE_MIN, type CronJob } from './deploy/cron-window';

const FUNCTIONS_DIR = 'supabase/functions';

function readJobs(): CronJob[] {
  const r = spawnSync(
    'supabase',
    [
      'db',
      'query',
      '--remote',
      '--read-only',
      '--output-format',
      'json',
      'select jobname, schedule, active from cron.job order by jobname',
    ],
    { encoding: 'utf8' },
  );
  if (r.status !== 0) {
    throw new Error(`cannot read cron.job (exit ${r.status}): ${(r.stderr || r.stdout || '').trim().slice(0, 400)}`);
  }
  const out = r.stdout;
  const body = out.slice(out.indexOf('{'));
  const parsed = JSON.parse(body) as { rows?: CronJob[] };
  if (!Array.isArray(parsed.rows) || parsed.rows.length === 0) throw new Error('cron.job read back no rows');
  for (const row of parsed.rows) {
    if (typeof row.jobname !== 'string' || typeof row.schedule !== 'string' || typeof row.active !== 'boolean') {
      throw new Error(`cron.job row in an unknown shape: ${JSON.stringify(row)}`);
    }
  }
  return parsed.rows;
}

function functionNames(): string[] {
  return readdirSync(FUNCTIONS_DIR)
    .filter((n) => !n.startsWith('_') && !n.startsWith('.') && statSync(join(FUNCTIONS_DIR, n)).isDirectory())
    .sort();
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const jobs = readJobs();
  const now = new Date();
  const hits = clashes(jobs, now);
  const stamp = now.toISOString().slice(11, 19);
  if (hits.length > 0) {
    for (const h of hits) {
      console.error(`refused at ${stamp} UTC: ${h.jobname} (${h.schedule}) fires at ${h.firesAt.slice(11, 16)} UTC`);
    }
    console.error(`a deploy keeps ${CLEAR_BEFORE_MIN} min clear before a run and ${CLEAR_AFTER_MIN} after it starts`);
    process.exit(1);
  }
  const names = functionNames();
  console.log(`clear at ${stamp} UTC: ${jobs.filter((j) => j.active).length} active cron jobs, none in the window`);
  if (checkOnly) {
    console.log(`--check: would deploy ${names.join(' ')}`);
    return;
  }
  const r = spawnSync('supabase', ['functions', 'deploy', '--remote', '--yes', ...names], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
  console.log(
    `deployed ${names.length}; read one run back: supabase db query --remote --yes "select public.invoke_edge_refresh('refresh-mu');"`,
  );
}

main();

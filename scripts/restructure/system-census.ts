// system-census — invariant 3 applied to the reference system itself (T2.7,
// rule P33). Runs standalone (`npm run system:census`) and as consolidate
// step 0. Red = blocking during the restructure phase. Checks:
//   1. ledger-check --citations    (ids, aliases, enforcement paths, audit classes, citations)
//   2. unpaged-selects             (P32 — no unbounded catalog read)
//   3. one-hop-check               (the success test, mechanical layer)
//   4. rosters: every scripts/ingest/*.ts is on a roster, lib-support, or in history/; nothing in history/ is rostered
//   5. rulings index: every file under lib/rulings/ (except index/types) is imported by index.ts
//   6. generated docs are not stale: gen-docs, gen-rulings, gen-labels and gen-read-from reproduce docs/rules.md,
//      docs/rulings.md, docs/labels.md and docs/read-from.md byte-for-byte
//   7. edge bundles carry the CURRENT lib hash (T2.6 — a lib change without a rebuild is drift)
//   8. component writers: series_components is written only by chain.ts / resolve.ts, both via planComponents (I39 / P2)
//   9. the Read-from register over the repo's files (R32; read-from-census.ts): the verdicts' hosts with no record, the
//      first 30, and the closed doors due to look again today, each listed and never a failure; the register's own
//      check (checkSites), which fails the census
//  10. history records (P34; history-records.ts): every scripts/ingest/history/*.ts is named by a file under lib/rulings/,
//      or its README row names a lib/rulings/ file or a §12.N that exists, or says "no rulings:", or "record owed:"
//      and its plan item (an info line, never a failure: T103); a row for a file not in history/ fails; never that
//      the record holds every ruling the script made
//   npx tsx scripts/restructure/system-census.ts [--today=YYYY-MM-DD]   (the day the doors are read for; else the machine's own day)
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { rosterCheck } from '../ingest/rosters';
import { libHash } from '../ingest/lib-hash';
import { readFromFileChecks } from './read-from-census';
import { verdictCoverage } from './verdict-sources';
import { historyRecordCheck, type RulingsFile } from './history-records';

const ROOT = process.cwd();
const fails: string[] = [];
const run = (label: string, args: string[]) => {
  const r = spawnSync('npx', ['tsx', ...args], { cwd: ROOT, encoding: 'utf8' });
  const last = (r.stdout + r.stderr).trim().split('\n').slice(-1)[0];
  console.log(`  ${r.status === 0 ? 'ok  ' : 'FAIL'} ${label}: ${last}`);
  if (r.status !== 0) fails.push(label);
};

console.log('[system-census]');
run('ledger-check', ['scripts/restructure/ledger-check.ts', '--citations']);
run('unpaged-selects', ['scripts/restructure/unpaged-selects.ts']);
run('one-hop-check', ['scripts/restructure/one-hop-check.ts']);

// 4. rosters
{
  const { ok, msg } = rosterCheck(join(ROOT, 'scripts/ingest'));
  console.log(`  ${ok ? 'ok  ' : 'FAIL'} rosters: ${msg}`);
  if (!ok) fails.push('rosters');
}

// 5. rulings index completeness
{
  const dir = join(ROOT, 'scripts/ingest/lib/rulings');
  const files = [...readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && !['index.ts', 'types.ts'].includes(f)), ...readdirSync(join(dir, 'applied')).filter((f) => f.endsWith('.ts')).map((f) => 'applied/' + f)];
  const index = readFileSync(join(dir, 'index.ts'), 'utf8');
  const notImported = files.filter((f) => !index.includes(`'./${f.replace(/\.ts$/, '')}'`));
  console.log(`  ${notImported.length ? 'FAIL' : 'ok  '} rulings index: ${files.length} files, ${notImported.length} not imported${notImported.length ? ` (${notImported.join(', ')})` : ''}`);
  if (notImported.length) fails.push('rulings index');
}

// 6. generated docs not stale
for (const [label, script, out] of [['rules.md', 'scripts/restructure/gen-docs.ts', 'docs/rules.md'], ['rulings.md', 'scripts/restructure/gen-rulings.ts', 'docs/rulings.md'], ['labels.md', 'scripts/restructure/gen-labels.ts', 'docs/labels.md'], ['read-from.md', 'scripts/restructure/gen-read-from.ts --keep-day', 'docs/read-from.md']] as const) {
  const before = readFileSync(join(ROOT, out), 'utf8');
  const r = spawnSync('npx', ['tsx', ...script.split(' ')], { cwd: ROOT, encoding: 'utf8' }); // a script's own flags after its path
  const after = readFileSync(join(ROOT, out), 'utf8');
  const stale = before !== after;
  console.log(`  ${stale || r.status !== 0 ? 'FAIL' : 'ok  '} generated ${label}: ${stale ? 'was STALE — regenerated; commit it' : 'current'}${r.status !== 0 ? ' (generator failed)' : ''}`);
  if (stale || r.status !== 0) fails.push(`generated ${label}`);
}

// 7. edge bundles carry the current lib hash (T2.6)
{
  const hash = libHash();
  const fns = readdirSync(join(ROOT, 'supabase/functions/_src')).filter((f) => f.endsWith('.ts')).map((f) => f.replace(/\.ts$/, '')); // P3: every bundle, derived — never a magic four
  const bad = fns.filter((f) => {
    const p = join(ROOT, 'supabase/functions', f, 'index.ts');
    if (!existsSync(p)) return true;
    const head = readFileSync(p, 'utf8').slice(0, 400);
    return !head.includes(`lib-hash: ${hash}`);
  });
  console.log(`  ${bad.length ? 'FAIL' : 'ok  '} edge bundles: lib-hash ${hash.slice(0, 12)}… ${bad.length ? `STALE in ${bad.join(', ')} — run build-functions + deploy every bundle (P3)` : 'current in every bundle'}`);
  if (bad.length) fails.push('edge bundles');
}

// 8. component writers (I39 / P2): series_components spans are laid out by ONE
// planner. Every insert/upsert/update on the table outside lib/chain.ts
// (writeComponents) and lib/resolve.ts (the baseline row) is drift, and both
// callers must actually call planComponents — the 2026-09-02 catch was a
// raw AniList count written at the resolve call site (outlaw-star 1-24 ≠
// ruled 1-26 on every AniList refresh). history/ and research/ are skipped.
{
  const ALLOWED = new Set(['scripts/ingest/lib/chain.ts', 'scripts/ingest/lib/resolve.ts']);
  const files: string[] = [];
  const walk = (p: string) => { for (const f of readdirSync(p)) { const full = join(p, f); if (statSync(full).isDirectory()) { if (!/node_modules|history|research|fixtures/.test(f)) walk(full); } else if (full.endsWith('.ts') && !full.endsWith('.test.ts')) files.push(full); } };
  walk(join(ROOT, 'scripts/ingest')); walk(join(ROOT, 'supabase/functions/_src'));
  const bad: string[] = [];
  for (const f of files) {
    const rel = f.replace(ROOT + '/', '');
    const src = readFileSync(f, 'utf8');
    const writes = [...src.matchAll(/from\(\s*['"`]series_components['"`]\s*\)\s*\.(insert|upsert|update)\(/g)];
    if (!writes.length) continue;
    if (!ALLOWED.has(rel)) bad.push(`${rel} (${writes.length} write${writes.length > 1 ? 's' : ''} outside the planner's callers)`);
    else if (!/planComponents\(/.test(src)) bad.push(`${rel} writes series_components without calling planComponents`);
  }
  console.log(`  ${bad.length ? 'FAIL' : 'ok  '} component writers: ${bad.length ? bad.join('; ') : 'only chain.ts + resolve.ts write series_components, both through planComponents (I39/P2)'}`);
  if (bad.length) fails.push('component writers');
}

// 9. the Read-from register over the repo's files (R32)
{
  const given = process.argv.find((a) => a.startsWith('--today='))?.slice('--today='.length);
  const d = new Date(); // the machine's own day, never toISOString's UTC one (kit K47)
  const today = given ?? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const read = (p: string) => (existsSync(join(ROOT, p)) ? readFileSync(join(ROOT, p), 'utf8') : null);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.log(`  FAIL read-from: --today=${today} is not a day written YYYY-MM-DD`); fails.push('read-from --today'); }
  else {
    const r = readFromFileChecks({ today, coverage: verdictCoverage(ROOT), read });
    for (const line of r.lines) console.log(line);
    if (r.failed) fails.push('read-from register');
  }
}

// 10. history records (P34): every history script says where its rulings live.
// It does NOT prove the record holds every ruling the script made: it proves a pointer exists and resolves
// (a rulings file names the script, or its README row names a rulings file or a §12.N that exists, or "no rulings:");
// a "record owed:" row is a debt, printed on its own info line and failing nothing (kit T103).
{
  const ingest = join(ROOT, 'scripts/ingest');
  const rulings: RulingsFile[] = [];
  const walk = (rel: string) => { for (const f of readdirSync(join(ingest, rel))) { const r = `${rel}/${f}`; if (statSync(join(ingest, r)).isDirectory()) walk(r); else if (f.endsWith('.ts') && !f.endsWith('.test.ts')) rulings.push({ path: r, text: readFileSync(join(ingest, r), 'utf8') }); } };
  walk('lib/rulings');
  const r = historyRecordCheck({
    scripts: readdirSync(join(ingest, 'history')).filter((f) => f.endsWith('.ts')),
    readme: readFileSync(join(ingest, 'history/README.md'), 'utf8'),
    rulings,
    changelog: readFileSync(join(ROOT, 'docs/changelog.md'), 'utf8'),
  });
  const total = r.named.length + r.none.length + r.owed.length + r.pointer.length + r.bad.filter((b) => !b.why.startsWith('a README row')).length;
  console.log(`  ${r.bad.length ? 'FAIL' : 'ok  '} history records: ${total} scripts — ${r.named.length} named by lib/rulings/, ${r.none.length} "no rulings:", ${r.owed.length} "record owed:", ${r.pointer.length} by their README row's pointer${r.bad.length ? `; ${r.bad.length} FAIL: ${r.bad.map((b) => `${b.file} (${b.why})`).join(', ')}` : ''}`);
  if (r.owed.length) console.log(`  info history records owed: ${r.owed.length} script${r.owed.length > 1 ? 's' : ''} whose rulings have no typed record yet, each row naming its plan item (T103: listed, never a failure): ${r.owed.join(', ')}`);
  if (r.bad.length) fails.push('history records');
}

console.log(fails.length ? `[system-census] ${fails.length} check(s) FAILED: ${fails.join(', ')}` : '[system-census] OK');
process.exit(fails.length ? 1 : 0);

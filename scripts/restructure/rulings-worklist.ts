// rulings-worklist — RM81's first step: the list research works my rulings in, made by a script, no agent. Every
// ruling in the maps (lib/rulings/), its day and tier (lib/rulings/tier.ts), what it cites, the kinds of source those
// cites rest on (the Read-from register), the strongest, the kinds named in the scripts it cites (kept apart, RM81
// call 5), and whether a stronger kind is in reach (SUB-SURVEY-3). The
// logic is lib/rulings/worklist.ts; this file reads the disk and writes the two files. Read-only: no database, no
// fetch, no change to any ruling.
//   npx tsx scripts/restructure/rulings-worklist.ts           write WORKLIST.md and WORKLIST.json
//   npx tsx scripts/restructure/rulings-worklist.ts --check   exit 1 when either file is behind the maps
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ALL_RULINGS, type RulingEntry } from '../ingest/lib/rulings';
import { TIERS } from '../ingest/lib/rulings/tier';
import { HISTORY_DIR, NO_KIND, NO_RECORD, SOURCE_CLASSES, STRONGEST_ORDER, countsOf, historyByName, ordered, renamesOf, rowOf, subtitleSurvey, type Look, type MoveRecord, type WorklistRow } from '../ingest/lib/rulings/worklist';

const ROOT = process.cwd();
const OUT = 'docs/restructure/2026-12-19-rm81';
const SURVEY = 'scripts/ingest/research/batch26/SUB-SURVEY-3.md';
/** our series' ids: the 2026-12-12 snapshot of the catalog (375 ids, the count SUB-SURVEY-3 measured against) */
const CATALOG = 'docs/restructure/2026-12-12-rm58/classify/edges/series_slugs.jsonl';
const RULINGS_DIR = 'scripts/ingest/lib/rulings';

const look = (p: string): Look => {
  const full = join(ROOT, p);
  if (!full.startsWith(ROOT + '/') || !existsSync(full)) return null;
  return statSync(full).isDirectory() ? { dir: true } : { file: readFileSync(full, 'utf8') };
};

/** where cited files have moved: git's renames, read once for the repo, and the history folder's files by name */
function movesOf(): MoveRecord {
  const git = spawnSync('git', ['log', '--diff-filter=R', '--name-status', '--format=', '-M'], { cwd: ROOT, encoding: 'utf8', shell: false, maxBuffer: 64 << 20 });
  if (git.status !== 0) throw new Error(`rulings-worklist: git log of renames failed: ${git.stderr}`);
  const files: string[] = [];
  const walk = (dir: string) => { for (const f of readdirSync(join(ROOT, dir))) { const p = `${dir}/${f}`; if (statSync(join(ROOT, p)).isDirectory()) walk(p); else files.push(p); } };
  walk(HISTORY_DIR);
  return { renames: renamesOf(git.stdout), history: historyByName(files) };
}

/** each entry's map file: every module under lib/rulings/ is imported and its exported entry lists are matched to
 * ALL_RULINGS by identity. An entry found in no file, or in two, stops the script */
async function mapsOf(): Promise<Map<RulingEntry, string>> {
  const files = [
    ...readdirSync(join(ROOT, RULINGS_DIR)).filter((f) => f.endsWith('.ts')),
    ...readdirSync(join(ROOT, RULINGS_DIR, 'applied')).filter((f) => f.endsWith('.ts')).map((f) => `applied/${f}`),
  ].filter((f) => !f.endsWith('.test.ts') && !['index.ts', 'types.ts', 'tier.ts', 'worklist.ts'].includes(f)).sort();
  const all = new Set<RulingEntry>(ALL_RULINGS);
  const owner = new Map<RulingEntry, string>();
  const twice: string[] = [];
  for (const f of files) {
    const mod = (await import(pathToFileURL(join(ROOT, RULINGS_DIR, f)).href)) as Record<string, unknown>;
    const mine = new Set<RulingEntry>();
    for (const v of Object.values(mod)) if (Array.isArray(v)) for (const e of v) if (all.has(e as RulingEntry)) mine.add(e as RulingEntry);
    for (const e of mine) {
      const o = owner.get(e);
      if (o) twice.push(`${e.seriesId} ${e.ruleId}: ${o} and ${f}`);
      else owner.set(e, f.replace(/\.ts$/, ''));
    }
  }
  const lost = ALL_RULINGS.filter((e) => !owner.has(e));
  if (lost.length || twice.length) throw new Error(`rulings-worklist: ${lost.length} entries in no map file, ${twice.length} in two (${twice.slice(0, 3).join('; ')})`);
  return owner;
}

/** how the cites were read, by the words the list gives them (a URL's record folded to "a URL with a record"), and
 * the moved files by the route that found them */
function citeCounts(rows: WorklistRow[]): { reading: [string, number][]; movedBy: [string, number][] } {
  const reading = new Map<string, number>();
  const movedBy = new Map<string, number>();
  for (const r of rows) {
    for (const w of r.citeKinds) {
      const k = w.startsWith('moved: ') ? 'moved' : w.startsWith('verdict: no URL') ? 'verdict, no URL a record names' : w.startsWith('verdict: ') ? 'verdict, with kinds' : / \(/.test(w) ? 'a URL with a record' : w;
      reading.set(k, (reading.get(k) ?? 0) + 1);
    }
    for (const m of r.moved) movedBy.set(m.by, (movedBy.get(m.by) ?? 0) + 1);
  }
  const sorted = (m: Map<string, number>) => [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { reading: sorted(reading), movedBy: sorted(movedBy) };
}

const esc = (s: string) => s.replace(/\|/g, '\\|').replace(/\n+/g, ' ');

function markdown(rows: WorklistRow[], survey: { noFolder: number; emptyFolder: number }, catalog: number): string {
  const c = countsOf(rows);
  const cc = citeCounts(rows);
  const L: string[] = [];
  L.push(
    "# RM81's worklist: every ruling, its day's tier, and what it rests on",
    '',
    '> GENERATED by `scripts/restructure/rulings-worklist.ts` from the maps under `scripts/ingest/lib/rulings/`, the Read-from register (`scripts/ingest/lib/read-from/`) and the repo files the rulings cite. Do not edit by hand; `--check` says whether it is behind. No database read, no URL fetched.',
    '',
    '## How it is ordered',
    '',
    '- By tier first, the oldest tier first; then by the strongest kind a ruling cites, the weakest first; then by map, series and rule.',
    '- "Most-read" (RM81: "the weakest-sourced and most-read first") needs the database and is left out of this order.',
    `- A tier is worked out from \`ruledOn\` (\`scripts/ingest/lib/rulings/tier.ts\`): ${TIERS.map((t, i) => `\`${t.tier}\` from ${i === 0 ? 'the first day' : t.from}`).join(', ')}.`,
    `- The kinds, strongest first (\`KIND_STRENGTH\`, the session's reading, mine to reorder): ${STRONGEST_ORDER.map((k) => `\`${k}\``).join(', ')}; \`${NO_KIND}\` is a ruling whose cites name no URL a register record knows.`,
    '- A cite is read as: a URL, by its register record and kind (or "no record"); a changelog §, "record"; a JSON or markdown file in the repo, "verdict" with the kinds of the URLs inside it; another repo file or a folder, "repo file"; a path with nothing there that has moved, "moved: <path now>" with the kinds of the file where it is now (git\'s own record of the rename first, then the one file of that name under `scripts/ingest/history/`); a path neither finds, "missing file"; anything else, "free text".',
    `- Named in a script: the kinds of the URLs inside the \`.ts\` files a ruling cites, where they are cited or where they have moved, each once (by the register's \`siteOf\`, "${NO_RECORD}" for a host with none). A URL in a comment or a string is read; a URL that is itself code is skipped: any in a regex literal (a pattern to match), and in a template one whose own text holds a \`\${}\` (an address built to fetch); a template's other URLs are the words of a note around a substitution, and are read. A bare address with no scheme is read only where the register knows its host. These kinds are counted apart and never enter the strongest kind: a ruling whose only kinds are named in a script sorts with \`${NO_KIND}\`.`,
    `- In reach: "subtitle track" where the series is one of the ${catalog} ids in \`${CATALOG}\`, \`${SURVEY}\` does not list it among its ${survey.noFolder} with no folder or its ${survey.emptyFolder} named empty folders, and the ruling rests on nothing at least as strong as a track; else "none known". The survey counts 95 empty folders and names only those ${survey.emptyFolder}, so a "subtitle track" here can still be an empty folder.`,
    '',
    '## Counts',
    '',
    `- rows: ${c.rows}`,
    '',
    '| a cite read as | cites |', '|---|---|',
    ...cc.reading.map(([k, n]) => `| ${k} | ${n} |`),
    '',
    '| a moved file found by | cites |', '|---|---|',
    ...cc.movedBy.map(([k, n]) => `| ${k === 'git' ? "git's record of the rename" : 'the same name under the history folder'} | ${n} |`),
    '',
    `- rulings with a kind named in a script: ${c.withNamedInScript}; with those and no kind of their own (script only): ${c.scriptOnly}`,
    '',
    `| tier | ${SOURCE_CLASSES.join(' | ')} |`, `|---|${SOURCE_CLASSES.map(() => '---').join('|')}|`,
    ...Object.entries(c.byTierAndSource).map(([t, o]) => `| \`${t}\` | ${SOURCE_CLASSES.map((k) => o[k]).join(' | ')} |`),
    '',
    '| tier | rows |', '|---|---|',
    ...Object.entries(c.byTier).map(([k, n]) => `| \`${k}\` | ${n} |`),
    '',
    '| strongest kind | rows |', '|---|---|',
    ...Object.entries(c.byStrongest).map(([k, n]) => `| \`${k}\` | ${n} |`),
    '',
    '| in reach | rows |', '|---|---|',
    ...Object.entries(c.byInReach).map(([k, n]) => `| ${k} | ${n} |`),
    '',
  );
  const tiers = Object.keys(c.byTierAndStrongest);
  const kinds = STRONGEST_ORDER.filter((k) => k in c.byStrongest);
  L.push(`| strongest kind | ${tiers.map((t) => `\`${t}\``).join(' | ')} |`, `|---|${tiers.map(() => '---').join('|')}|`);
  for (const k of kinds) L.push(`| \`${k}\` | ${tiers.map((t) => c.byTierAndStrongest[t][k] ?? 0).join(' | ')} |`);
  L.push('', '| map | rows |', '|---|---|', ...Object.entries(c.byMap).map(([k, n]) => `| \`${k}\` | ${n} |`), '');
  L.push('## The list', '', '| # | map | series | rule | ruled | tier | cites | each cite read as | strongest | named in a script | in reach |', '|---|---|---|---|---|---|---|---|---|---|---|');
  rows.forEach((r, i) =>
    L.push(`| ${i + 1} | \`${r.map}\` | ${esc(r.seriesId)} | \`${esc(r.ruleId)}\` | ${r.ruledOn} | \`${r.tier}\` | ${r.cites.map(esc).join('<br>')} | ${r.citeKinds.map(esc).join('<br>')} | \`${r.strongest}\` | ${r.named_in_script.join(', ')} | ${r.inReach} |`));
  L.push('');
  return L.join('\n');
}

async function main() {
  const check = process.argv.includes('--check');
  const survey = subtitleSurvey(readFileSync(join(ROOT, SURVEY), 'utf8'));
  const catalog = new Set(readFileSync(join(ROOT, CATALOG), 'utf8').trim().split('\n').map((l) => (JSON.parse(l) as { id: string }).id));
  const outside = [...survey.noFolder, ...survey.emptyFolder].filter((s) => !catalog.has(s));
  if (outside.length) throw new Error(`rulings-worklist: SUB-SURVEY-3 names series the catalog snapshot does not hold: ${outside.join(', ')}`);
  const owner = await mapsOf();
  const reach = { catalog, noFolder: survey.noFolder, emptyFolder: survey.emptyFolder };
  const moves = movesOf();
  const rows = ordered(ALL_RULINGS.map((r) => rowOf(owner.get(r)!, r, look, reach, moves)));
  const md = markdown(rows, { noFolder: survey.noFolder.size, emptyFolder: survey.emptyFolder.size }, catalog.size);
  const json = JSON.stringify({ generatedBy: 'scripts/restructure/rulings-worklist.ts', tiers: TIERS, strongestOrder: STRONGEST_ORDER, counts: countsOf(rows), rows }, null, 1) + '\n';
  const files: [string, string][] = [[join(OUT, 'WORKLIST.md'), md], [join(OUT, 'WORKLIST.json'), json]];
  if (check) {
    const behind = files.filter(([p, text]) => !existsSync(join(ROOT, p)) || readFileSync(join(ROOT, p), 'utf8') !== text).map(([p]) => p);
    console.log(`[rulings-worklist] ${behind.length ? `behind: ${behind.join(', ')}` : 'current'}`);
    process.exit(behind.length ? 1 : 0);
  }
  for (const [p, text] of files) writeFileSync(join(ROOT, p), text);
  const c = countsOf(rows);
  console.log(`[rulings-worklist] ${rows.length} rulings → ${files.map(([p]) => relative(ROOT, join(ROOT, p))).join(', ')}`);
  console.log(`  by tier: ${JSON.stringify(c.byTier)}`);
  console.log(`  by strongest: ${JSON.stringify(c.byStrongest)}`);
  console.log(`  named in a script: ${c.withNamedInScript} rulings, ${c.scriptOnly} script only · by tier and source: ${JSON.stringify(c.byTierAndSource)}`);
  console.log(`  in reach: ${JSON.stringify(c.byInReach)}`);
  console.log(`  cites: ${JSON.stringify(Object.fromEntries(citeCounts(rows).reading))} · moved by: ${JSON.stringify(Object.fromEntries(citeCounts(rows).movedBy))}`);
}
main().catch((e: unknown) => { console.error(e instanceof Error ? e.message : e); process.exit(1); });

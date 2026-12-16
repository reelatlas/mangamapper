// labels-baseline-2026-12-16-best-estimate — the labels registry's baseline moved on my yes of 2026-12-16 to a clearer word
// for the Certainty value "Worked out" ("what does worked out mean? that is not clear to me"): it is now "Best estimate",
// and its meaning says what it is. The registry key becomes best_estimate (snake of the label); the stored word worked_out
// keeps its name (a renamed stored word is a migration); the two stored words under it (`chapter_anchors.continue_source` healer, `episode_chapters.certainty`
// worked_out) and every count stay. Prose that describes inferring ("Worked out, not stored") is not this label and stays.
// Reads the frozen baseline 2026-12-16-read-from and writes 2026-12-16-best-estimate. A "before" that is not what the old
// baseline holds stops the run, and nothing is written; so does a map line whose targets no longer add up to its rows.
// The 2026-12-16-read-from folder is only read. No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-16-best-estimate.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-16-read-from');
const TO = join(ROOT, '2026-12-16-best-estimate');

type Question = { block: string; name: string; values?: [string, string, string][] } & Record<string, unknown>;
type Structure = { settled: string; questions: Question[] } & Record<string, unknown>;
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

const QUESTION = 'Certainty';
const BEFORE = { label: 'Worked out', means: 'Computed by a script from our own stored values' };
const AFTER = { label: 'Best estimate', means: 'Inferred by our own rule from what is stored; no source says it. Replaced when research reaches it' };

/** the map's own format: Python's json.dumps, ", " and ": " between items */
const py = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(py).join(', ')}]`
    : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}`
      : JSON.stringify(v);

function main() {
  const structure: Structure = JSON.parse(readFileSync(join(FROM, 'structure.json'), 'utf8'));
  const map: MapLine[] = readFileSync(join(FROM, 'map.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));

  const q = structure.questions.find((x) => x.name === QUESTION) ?? fail(`no question ${QUESTION}`);
  const v = q.values?.find((x) => x[0] === BEFORE.label) ?? fail(`no value ${BEFORE.label} under ${QUESTION}`);
  if (v[1] !== BEFORE.means) fail(`the meaning is "${v[1]}", not "${BEFORE.means}"`);
  if (q.values?.some((x) => x[0] === AFTER.label)) fail(`${AFTER.label} is already there`);
  v[0] = AFTER.label;
  v[1] = AFTER.means;

  let renamed = 0;
  for (const l of map) for (const t of l.targets) {
    if (t.question !== QUESTION || t.value !== BEFORE.label) continue;
    t.value = AFTER.label;
    renamed++;
  }
  if (renamed !== 2) fail(`${renamed} map targets name ${QUESTION}: ${BEFORE.label}, not the 2 the baseline holds`);

  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) fail(`map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }

  structure.settled = '2026-12-16';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  console.log(`baseline/2026-12-16-best-estimate: 1 value relabeled and its meaning reworded; ${renamed} map targets renamed`);
}

function fail(why: string): never {
  throw new Error(why);
}

main();

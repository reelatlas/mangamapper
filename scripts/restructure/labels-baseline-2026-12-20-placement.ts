// labels-baseline-2026-12-20-placement — the labels registry's baseline moved on my ruling of 2026-12-20 (RM78 step 4,
// docs/restructure/2026-12-20-rm78-step4/RULES.md line 23, the build's call 12): whether a piece is in order or out of
// place is stored apart from how much of its chapter it is, in the new column episode_chapters.placement
// (20261220200000). One idea, one name: its `out_of_order` lands on Treated's existing "Out of order" (where
// episode_annotations.kind `rearranged` lands), which stays where it is; its `in_order` lands on a new Treated value
// "In order", placed after it; its empty case (nobody has read it yet) is left empty. The map's counts are the frozen
// read the baseline holds (15,263 rows, 2026-12-15): the new column's lines add up to it, both words at 0 there (the
// migration fills no row).
// Reads the frozen baseline 2026-12-20-glimpse and writes 2026-12-20-placement by the list of edits below. An edit whose
// "before" is not what the old baseline holds stops the run, and nothing is written; so does a map line whose targets
// no longer add up to its rows, or a column whose lines do not add up to the table's rows. The 2026-12-20-glimpse
// folder is only read. The folder's name is a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No
// database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-20-placement.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-20-glimpse');
const TO = join(ROOT, '2026-12-20-placement');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

const CALL = 'RM78';
const ROWS = 15263; // the frozen read of episode_chapters the baseline holds (its extent lines add up to it)
// its meaning line corrected the same day on my yes of 2026-12-20 (RM78 step 4; I asked for words nobody trips on): the
// builder's "in their own order" could be read as the chapters list's number order; it now says whose order, beside
// "Out of order" ("The source's events in another order"); the script rerun, as 2026-12-14's same-day edits were
export const IN_ORDER: Value = ['In order', "The source's events in the order the source tells them", CALL];
const fail = (why: string): never => { throw new Error(why); };
/** the map's own format: Python's json.dumps, ", " and ": " between items */
const py = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(py).join(', ')}]`
    : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}`
      : JSON.stringify(v);

function main() {
  const structure: Structure = JSON.parse(readFileSync(join(FROM, 'structure.json'), 'utf8'));
  const map: MapLine[] = readFileSync(join(FROM, 'map.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const q = (name: string) => structure.questions.find((x) => x.name === name) ?? fail(`no question ${name}`);

  // 1. Treated: "In order", after "Out of order", which keeps its place and its words
  const treated = q('Treated');
  if (treated.values.some(([label]) => label === 'In order')) fail('Treated already holds In order');
  const out = treated.values.findIndex(([label]) => label === 'Out of order');
  if (out < 0) fail('Treated holds no Out of order');
  if (treated.values[out][1] !== "The source's events in another order") fail('Out of order does not mean what the old baseline says');
  treated.values.splice(out + 1, 0, IN_ORDER);

  // 2. the new column's lines, after the last line of episode_chapters.story_weight: in_order on In order, out_of_order
  // on Out of order (as rearranged lands), nothing set left empty
  const at = map.map((l, i) => [l, i] as const).filter(([l]) => l.stored === 'episode_chapters.story_weight').pop()?.[1] ?? fail('no line of episode_chapters.story_weight');
  if (map.some((l) => l.stored === 'episode_chapters.placement')) fail('the map already has episode_chapters.placement');
  const rearranged = map.find((l) => l.word === 'rearranged' && l.stored === 'annotations.kind') ?? fail('no map line rearranged in annotations.kind');
  if (rearranged.targets.length !== 1 || rearranged.targets[0].question !== 'Treated' || rearranged.targets[0].value !== 'Out of order') fail('rearranged does not land on Treated: Out of order in the old baseline');
  map.splice(at + 1, 0,
    { list: 'chapter_placement', word: 'in_order', code: true, stored: 'episode_chapters.placement', n: 0, targets: [{ question: 'Treated', value: 'In order', n: 0, who: 'rule', how: '', block: treated.block }], change: 'added', who: 'rule' },
    { list: 'chapter_placement', word: 'out_of_order', code: true, stored: 'episode_chapters.placement', n: 0, targets: [{ question: 'Treated', value: 'Out of order', n: 0, who: 'rule', how: '', block: treated.block }], change: 'added', who: 'rule' },
    { list: 'chapter_placement', word: 'nothing set', code: false, stored: 'episode_chapters.placement', n: ROWS, targets: [{ question: 'Left empty', value: '', n: ROWS, who: 'rule', how: 'Not read yet', block: '' }], change: 'added', who: 'rule' },
  );

  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) fail(`map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }
  for (const column of ['extent', 'reshown', 'story_weight', 'placement']) {
    const sum = map.filter((l) => l.stored === `episode_chapters.${column}`).reduce((n, l) => n + l.n, 0);
    if (sum !== ROWS) fail(`episode_chapters.${column}: its lines add up to ${sum} rows, the baseline's table has ${ROWS}`);
  }

  if (structure.settled !== '2026-12-20') fail(`the old baseline was settled ${structure.settled}, not the day of this move`);
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  console.log('baseline/2026-12-20-placement: In order added after Out of order, episode_chapters.placement mapped (3 lines)');
}

main();

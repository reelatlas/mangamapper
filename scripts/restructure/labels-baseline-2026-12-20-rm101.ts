// labels-baseline-2026-12-20-rm101 — the labels registry's baseline moved on my rulings of 2026-12-20 (RM81 wave 2's
// call 5 and my yes of the same day, RM101's first case): START and END are decided by story order and a first showing,
// never by pages, so Treated's "A few pages" (episode_chapters.extent `few_pages`, RM78 call 2) retires, its rows a part
// at any size; and Story weight gains "Glimpse", a piece that carries no story, stored in the new column
// episode_chapters.story_weight (20261220100000; my words: "glimpse storing it as data ... let's definitely do that"),
// its empty case left empty. The map's counts are the frozen read the baseline holds (15,263 rows, 2026-12-15): the new
// column's lines add up to it, Glimpse at 0 there (two rows are marked when the migration runs, read by the census).
// Reads the frozen baseline 2026-12-17-rm96 and writes 2026-12-20-rm101 by the list of edits below. An edit whose
// "before" is not what the old baseline holds stops the run, and nothing is written; so does a map line whose targets
// no longer add up to its rows, or a column whose lines do not add up to the table's rows. The 2026-12-17-rm96 folder
// is only read. The folder's name is a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No database;
// no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-20-rm101.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-17-rm96');
const TO = join(ROOT, '2026-12-20-rm101');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

const CALL = 'RM101';
const ROWS = 15263; // the frozen read of episode_chapters the baseline holds (its extent lines add up to it)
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

  // 1. Treated: "A few pages" leaves the question's values, as a retired value does (Continue point's Skipped chapter)
  const treated = q('Treated');
  const few = treated.values.findIndex(([label]) => label === 'A few pages');
  if (few < 0) fail('Treated holds no value A few pages');
  if (treated.values[few][1] !== "Five pages or fewer at an episode's edge, owned by the neighboring episode") fail('A few pages does not mean what the old baseline says');
  treated.values.splice(few, 1);
  // ... and its map line lands on Retired, as hole and parity do
  const fl = map.find((l) => l.word === 'few_pages' && l.stored === 'episode_chapters.extent') ?? fail('no map line few_pages in episode_chapters.extent');
  if (fl.targets.length !== 1 || fl.targets[0].value !== 'A few pages' || fl.n !== 0) fail('few_pages in episode_chapters.extent is not the old baseline\'s line');
  fl.targets = [{ question: 'Retired', value: '', n: fl.n, who: 'rule', how: '', block: '' }];
  fl.change = 'retired';

  // 2. Story weight: Glimpse, after Side story
  const weight = q('Story weight');
  if (weight.values.some(([label]) => label === 'Glimpse')) fail('Story weight already holds Glimpse');
  const side = weight.values.findIndex(([label]) => label === 'Side story');
  if (side < 0) fail('Story weight holds no Side story');
  weight.values.splice(side + 1, 0, ['Glimpse', 'A piece that carries no story (a panel, a reaction shot): noted, and it never sets an episode\'s START or END', CALL]);

  // 3. the new column's lines, after the last line of episode_chapters.reshown: glimpse on Glimpse, nothing set left empty
  const at = map.map((l, i) => [l, i] as const).filter(([l]) => l.stored === 'episode_chapters.reshown').pop()?.[1] ?? fail('no line of episode_chapters.reshown');
  if (map.some((l) => l.stored === 'episode_chapters.story_weight')) fail('the map already has episode_chapters.story_weight');
  map.splice(at + 1, 0,
    { list: 'chapter_story_weight', word: 'glimpse', code: true, stored: 'episode_chapters.story_weight', n: 0, targets: [{ question: 'Story weight', value: 'Glimpse', n: 0, who: 'rule', how: '', block: weight.block }], change: 'added', who: 'rule' },
    { list: 'chapter_story_weight', word: 'nothing set', code: false, stored: 'episode_chapters.story_weight', n: ROWS, targets: [{ question: 'Left empty', value: '', n: ROWS, who: 'rule', how: 'Not said', block: '' }], change: 'added', who: 'rule' },
  );

  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) fail(`map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }
  for (const column of ['extent', 'reshown', 'story_weight']) {
    const sum = map.filter((l) => l.stored === `episode_chapters.${column}`).reduce((n, l) => n + l.n, 0);
    if (sum !== ROWS) fail(`episode_chapters.${column}: its lines add up to ${sum} rows, the baseline's table has ${ROWS}`);
  }

  structure.settled = '2026-12-20';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  console.log('baseline/2026-12-20-rm101: A few pages retired, Glimpse added, episode_chapters.story_weight mapped (2 lines)');
}

main();

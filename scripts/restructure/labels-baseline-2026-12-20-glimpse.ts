// labels-baseline-2026-12-20-glimpse — the labels registry's baseline moved on my yes of 2026-12-20 (the twelfth
// sitting; docs/FINDINGS.md ▸ Thirteenth pass, call 1): what a glimpse is. Story weight's "Glimpse" said "a piece that
// carries no story (a panel, a reaction shot)", and the night's apply left the question unasked of every short first
// showing. My words: a piece not seen before that is "just like, you know, 5 seconds, 1 page, 1 thing of dialogue ...
// would be a glimpse, and a glimpse in that case would likely not be considered like adapted, but we would have it in
// the note"; and a piece that carries the story, "even if it's only like, you know, a page or two", is partially
// adapted. So a glimpse is brief AND carries no story; a replay by the next episode does not make one (that is the
// next row's "re-shown"). The meaning's words alone change: no value is added, no stored word moves, the map is copied.
// Reads the frozen baseline 2026-12-20-rm101 and writes 2026-12-20-glimpse. An edit whose "before" is not what the old
// baseline holds stops the run, and nothing is written. The 2026-12-20-rm101 folder is only read. The folder's name is
// a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-20-glimpse.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-20-rm101');
const TO = join(ROOT, '2026-12-20-glimpse');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };

const BEFORE = "A piece that carries no story (a panel, a reaction shot): noted, and it never sets an episode's START or END";
export const AFTER = "A brief first showing (about a page, a few seconds, a line) that does not carry the story: noted, not adapted, and it never sets an episode's START or END";
const fail = (why: string): never => { throw new Error(why); };

function main() {
  const structure: Structure = JSON.parse(readFileSync(join(FROM, 'structure.json'), 'utf8'));
  const weight = structure.questions.find((x) => x.name === 'Story weight') ?? fail('no question Story weight');
  const glimpse = weight.values.find(([label]) => label === 'Glimpse') ?? fail('Story weight holds no Glimpse');
  if (glimpse[1] !== BEFORE) fail('Glimpse does not mean what the old baseline says');
  glimpse[1] = AFTER;
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), readFileSync(join(FROM, 'map.jsonl'), 'utf8'));
  console.log('baseline/2026-12-20-glimpse: Glimpse reworded (brief, and carries no story); the map copied as it is');
}

main();

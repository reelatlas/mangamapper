// labels-baseline-2026-12-16-read-from — the labels registry's baseline moved on my yes of 2026-12-16 to RM80's row 6
// (docs/restructure/2026-12-15-rm80/WORDS.md, "I agree with all of your calls and recommendations"): "Source" names only
// the work an anime adapts, so the question "Where was it read?" is named "Read from". Its values, their stored words and
// every count stay; the map's targets that named the question take the new name, and the one how line that said the
// question's old name says the new one. Who wrote a row ("Written by") and the two columns are stage 2's renames.
// Reads the frozen baseline 2026-12-15-rows and writes 2026-12-16-read-from by the list of edits below, one entry an
// edit, each naming its call. An edit whose "before" is not what the old baseline holds stops the run, and nothing is
// written; so does a map line whose targets no longer add up to its rows. The 2026-12-15-rows folder is only read.
// The folder's name is a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-16-read-from.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-15-rows');
const TO = join(ROOT, '2026-12-16-read-from');

type Question = { block: string; name: string } & Record<string, unknown>;
type Structure = { settled: string; retired_since: [string, string, string][]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

type Call = `RM${number}`;
/** a map line, by its stored word and the column the map names (`works.origin`) */
type At = { word: string; stored: string };
/** a target of a map line, by its question and its value */
type TargetAt = { question: string; value: string };
type Edit = { call: Call; row: string } & (
  /** a question renamed, in the questions, in retired_since, and in every map target that names it */
  | { field: 'question name'; before: string; after: string }
  /** a map target's how changed */
  | { field: 'how'; line: At; target: TargetAt; before: string; after: string }
);

const READ_FROM = 'Read from';
const EDITS: Edit[] = [
  // ---- RM80 row 6: "Source" only for the work the anime adapts; "Read from" for where a fact was read
  { call: 'RM80', row: '6', field: 'question name', before: 'Source', after: READ_FROM },
  { call: 'RM80', row: '6', field: 'how', line: { word: 'halo', stored: 'works.origin' }, target: { question: READ_FROM, value: 'AniList' },
    before: 'The row\'s Source is AniList; its Type carries its own Certainty. A value, not a row, says where it came from',
    after: 'The row is read from AniList; its Type carries its own Certainty. A value, not a row, says where it came from' },
];

const name = (e: Edit) => `${e.call} row ${e.row} (${e.field})`;
const fail = (e: Edit, why: string): never => {
  throw new Error(`${name(e)}: ${why}`);
};

/** the map's own format: Python's json.dumps, ", " and ": " between items */
const py = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(py).join(', ')}]`
    : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}`
      : JSON.stringify(v);

function main() {
  const structure: Structure = JSON.parse(readFileSync(join(FROM, 'structure.json'), 'utf8'));
  const map: MapLine[] = readFileSync(join(FROM, 'map.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const lineAt = (e: Edit, at: At) => map.find((l) => l.word === at.word && l.stored === at.stored) ?? fail(e, `no map line ${at.word} in ${at.stored}`);
  const targetAt = (e: Edit, l: MapLine, t: TargetAt) => l.targets.find((x) => x.question === t.question && x.value === t.value) ?? fail(e, `no target ${t.question}: ${t.value}`);
  let renamed = 0;

  for (const e of EDITS) {
    if (e.field === 'how') {
      const t = targetAt(e, lineAt(e, e.line), e.target);
      if (t.how !== e.before) fail(e, `the how is "${t.how}", not "${e.before}"`);
      t.how = e.after;
      continue;
    }
    if (structure.questions.some((q) => q.name === e.after)) fail(e, `the question ${e.after} is already there`);
    const q = structure.questions.find((x) => x.name === e.before) ?? fail(e, `no question ${e.before}`);
    q.name = e.after;
    for (const r of structure.retired_since) if (r[0] === e.before) r[0] = e.after;
    for (const l of map) for (const t of l.targets) {
      if (t.question !== e.before) continue;
      t.question = e.after;
      renamed++;
    }
    if (renamed === 0) fail(e, `no map target names ${e.before}`);
  }

  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) throw new Error(`map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }

  structure.settled = '2026-12-16';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  const by = EDITS.reduce<Record<string, number>>((n, e) => ({ ...n, [e.field]: (n[e.field] ?? 0) + 1 }), {});
  console.log(`baseline/2026-12-16-read-from: ${EDITS.length} edits (${Object.entries(by).map(([f, n]) => `${f} ${n}`).join(', ')}); ${renamed} map targets renamed`);
}

main();

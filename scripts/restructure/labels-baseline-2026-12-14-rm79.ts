// labels-baseline-2026-12-14-rm79 — the labels registry's baseline moved on my word of 2026-12-14 (RM79, "i think
// discontinued works better"; docs/PLAN.md RM79, docs/restructure/2026-12-12-rm58/wave4b.md "Stage 2b", piece C).
// Reads the frozen baseline of 2026-12-14 and writes 2026-12-14-rm79 by the list of edits below, one entry an edit,
// each naming its call. An edit whose "before" is not what the old baseline holds stops the run, and nothing is
// written. The 2026-12-14 folder is only read. The folder's name is a path, never read as a date
// (lib/labels/index.ts#LABELS_BASELINE). No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-14-rm79.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-14');
const TO = join(ROOT, '2026-12-14-rm79');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[]; today?: string[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

type Call = `RM${number}`;
type Edit =
  /** a value added to a question, placed after the value named in `place` */
  | { call: Call; question: string; field: 'new value'; value: string; means: string; place: string }
  /** a stored word added to a question's `today` list, placed after the word named in `place` */
  | { call: Call; question: string; field: 'today'; word: string; place: string }
  /** a map line added after the line of the same column whose word is `place` */
  | { call: Call; question: string; field: 'map line'; line: Omit<MapLine, 'targets'> & { targets: Omit<Target, 'block'>[] }; place: string };

const EDITS: Edit[] = [
  // ---- RM79: Discontinued, a source that stopped without an ending (Outlaw Star the witness)
  { call: 'RM79', question: 'Source status', field: 'new value', value: 'Discontinued', means: 'Stopped without an ending', place: 'Hiatus' },
  { call: 'RM79', question: 'Source status', field: 'today', word: 'discontinued', place: 'hiatus' },
  { call: 'RM79', question: 'Source status', field: 'map line', place: 'hiatus',
    line: { list: 'source_status', word: 'discontinued', code: true, stored: 'series.manga_status', n: 0,
      targets: [{ question: 'Source status', value: 'Discontinued', n: 0, who: 'rule', how: 'On no series today: only a ruling stores it' }],
      change: 'added', who: 'rule' } },
];

const fail = (e: Edit, why: string): never => {
  throw new Error(`${e.call} ${e.question} (${e.field}): ${why}`);
};

/** the map's own format: Python's json.dumps, ", " and ": " between items */
const py = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(py).join(', ')}]`
    : v && typeof v === 'object' ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(', ')}}`
      : JSON.stringify(v);

function main() {
  const structure: Structure = JSON.parse(readFileSync(join(FROM, 'structure.json'), 'utf8'));
  const map: MapLine[] = readFileSync(join(FROM, 'map.jsonl'), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const byName = new Map(structure.questions.map((q) => [q.name, q]));

  for (const e of EDITS) {
    const q = byName.get(e.question) ?? fail(e, 'no such question');
    if (e.field === 'new value') {
      if (q.values.some(([label]) => label === e.value)) fail(e, 'the value is already there');
      const at = q.values.findIndex(([label]) => label === e.place) + 1;
      if (at === 0) fail(e, `no value ${e.place} to place it after`);
      q.values.splice(at, 0, [e.value, e.means, e.call]);
    } else if (e.field === 'today') {
      const today = q.today ?? fail(e, 'the question has no today list');
      if (today.includes(e.word)) fail(e, 'the word is already there');
      const at = today.indexOf(e.place) + 1;
      if (at === 0) fail(e, `no word ${e.place} to place it after`);
      today.splice(at, 0, e.word);
    } else {
      if (map.some((l) => l.word === e.line.word && l.stored === e.line.stored)) fail(e, `the map already has ${e.line.word} in ${e.line.stored}`);
      const at = map.findIndex((l) => l.word === e.place && l.stored === e.line.stored) + 1;
      if (at === 0) fail(e, `no map line ${e.place} in ${e.line.stored} to place it after`);
      map.splice(at, 0, { ...e.line, targets: e.line.targets.map((t) => ({ ...t, block: q.block })) });
    }
  }

  structure.settled = '2026-12-14';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  const by = EDITS.reduce<Record<string, number>>((n, e) => ({ ...n, [e.call]: (n[e.call] ?? 0) + 1 }), {});
  console.log(`baseline/2026-12-14-rm79: ${EDITS.length} edits (${Object.entries(by).map(([c, n]) => `${c} ${n}`).join(', ')})`);
}

main();

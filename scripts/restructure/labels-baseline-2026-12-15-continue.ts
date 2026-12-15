// labels-baseline-2026-12-15-continue — the labels registry's baseline moved on my calls of 2026-12-13 to 2026-12-15:
// the continue point's words (RM58 wave 4b, rows L1 to L9 of docs/restructure/2026-12-12-rm58/wave4b.md) and RM79's
// how line, now that Outlaw Star stores Discontinued (landed 2026-12-15).
// Reads the frozen baseline 2026-12-14-rm79 and writes 2026-12-15-continue by the list of edits below, one entry an
// edit, each naming its call. An edit whose "before" is not what the old baseline holds stops the run, and nothing is
// written; so does a map line whose targets no longer add up to its rows. The 2026-12-14-rm79 folder is only read.
// The folder's name is a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-15-continue.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-14-rm79');
const TO = join(ROOT, '2026-12-15-continue');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[]; today?: string[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

type Call = `RM${number}`;
/** a map line, by its stored word and the column the map names (`anchors.continue_kind`) */
type At = { word: string; stored: string };
/** a target of a map line, by its question and its value ('' for Retired and Left empty) */
type TargetAt = { question: string; value: string };
type Edit = { call: Call; row?: string } & (
  /** a value added to a question, placed after the value named in `place` */
  | { question: string; field: 'new value'; value: string; means: string; place: string }
  /** a stored word added to a question's `today` list, placed after the word named in `place` */
  | { question: string; field: 'today'; word: string; place: string }
  /** a map line added after the line of the same column whose word is `place` */
  | { question: string; field: 'map line'; line: Omit<MapLine, 'targets'> & { targets: Omit<Target, 'block'>[] }; place: string }
  /** a value's label renamed, in the question and in every map target that names it */
  | { question: string; field: 'label'; before: string; after: string }
  /** a value's meaning changed */
  | { question: string; field: 'means'; value: string; before: string; after: string }
  /** a value retired the way parity is: out of the question's values and its today list, its map line a Retired row */
  | { question: string; field: 'status'; value: string; before: 'in_use'; after: 'retired'; line: At }
  /** a map target's how changed */
  | { field: 'how'; line: At; target: TargetAt; before: string; after: string }
  /** a map target's rows changed; the line's rows move by the same number */
  | { field: 'count'; line: At; target: TargetAt; before: number; after: number }
  /** a target added to a map line after the target named in `place`; the line's rows grow by its rows */
  | { question: string; field: 'target'; line: At; target: Omit<Target, 'question' | 'block'>; place: TargetAt; change?: { before: string; after: string } }
);

// E9's three counts are the live read of 2026-12-14 (946 walk rows in all), from docs/restructure/2026-12-12-rm58/wave4b.md
// row L8: 728 the next chapter, 215 further on, 3 the same chapter. No database is read here.
const WALK: At = { word: 'walk', stored: 'anchors.continue_kind' };
const EDITS: Edit[] = [
  // ---- RM58 L1: one word, "Partially adapted", for the label, the case and the note
  { call: 'RM58', row: 'L1', question: 'Continue point', field: 'label', before: 'Mid-chapter', after: 'Partially adapted' },
  // ---- RM58 L2: the flag reads "Last episode"; the line says only what is known
  { call: 'RM58', row: 'L2', question: 'Continue point', field: 'label', before: 'After the finale', after: 'Last episode' },
  { call: 'RM58', row: 'L2', question: 'Continue point', field: 'means', value: 'Last episode',
    before: 'The anime is over, and the source goes on from here', after: 'The source goes on past the anime' },
  // ---- RM58 L3: hole retired in code 2026-12-13
  { call: 'RM58', row: 'L3', question: 'Continue point', field: 'status', value: 'Skipped chapter', before: 'in_use', after: 'retired',
    line: { word: 'hole', stored: 'anchors.continue_kind' } },
  // the live read of 2026-12-14: hole on 0 rows (docs/restructure/2026-12-12-rm58/wave4b.md row L3); no database is read here
  { call: 'RM58', row: 'L3', field: 'count', line: { word: 'hole', stored: 'anchors.continue_kind' }, target: { question: 'Retired', value: '' }, before: 345, after: 0 },
  // ---- RM58 L4: counted, 899
  { call: 'RM58', row: 'L4', field: 'how', line: { word: 'manual', stored: 'anchors.continue_source' }, target: { question: 'Certainty', value: 'Researched or Ruled' },
    before: 'Hand-set and frozen: no healer may overwrite it. Not counted yet', after: 'Hand-set and frozen: no healer may overwrite it' },
  // ---- RM58 L5: "Manga fully adapted" only where no chapter was left out
  { call: 'RM58', row: 'L5', question: 'Continue point', field: 'new value', value: 'Manga fully adapted',
    means: 'The anime reached the source\'s last chapter and left none out', place: 'Last episode' },
  // ---- RM58 L6: "Out of order" is a tag on the series, never a note on a row
  { call: 'RM58', row: 'L6', question: 'Chapters', field: 'new value', value: 'Out of order',
    means: 'Over half its mapped episodes go back in the source: no continue point on its rows', place: 'Mapped' },
  // ---- RM58 L7: an empty continue_kind is the plain next chapter, worked out by the display (C6)
  { call: 'RM58', row: 'L7', field: 'how', line: { word: 'nothing set', stored: 'anchors.continue_kind' }, target: { question: 'Left empty', value: '' },
    before: 'No continue point on that position', after: 'Nothing stored: continue at the next chapter' },
  // ---- RM58 L8: walk's line, and the one stored word on three values
  { call: 'RM58', row: 'L8', question: 'Continue point', field: 'means', value: 'Next chapter',
    before: 'The episode ended on a chapter\'s last page', after: 'The episode finished its last chapter: start the next one' },
  { call: 'RM58', row: 'L8', field: 'count', line: WALK, target: { question: 'Continue point', value: 'Next chapter' }, before: 391, after: 728 },
  { call: 'RM58', row: 'L8', field: 'how', line: WALK, target: { question: 'Continue point', value: 'Next chapter' },
    before: '', after: 'The point is the chapter after the episode\'s last' },
  // ---- RM58 L9: the further-on case
  { call: 'RM58', row: 'L9', question: 'Continue point', field: 'new value', value: 'Next new chapter',
    means: 'The next chapters were adapted earlier: start at the first one that was not', place: 'Next chapter' },
  { call: 'RM58', row: 'L9', question: 'Continue point', field: 'target', line: WALK, place: { question: 'Continue point', value: 'Next chapter' },
    target: { value: 'Next new chapter', n: 215, who: 'rule', how: 'The point is further on, past chapters an earlier episode adapted' },
    change: { before: 'renamed', after: 'split' } },
  { call: 'RM58', row: 'L9', question: 'Continue point', field: 'target', line: WALK, place: { question: 'Continue point', value: 'Next new chapter' },
    target: { value: 'Partially adapted', n: 3, who: 'rule', how: 'The point is the episode\'s last chapter' } },
  // ---- RM79: Outlaw Star stores Discontinued (landed 2026-12-15)
  { call: 'RM79', field: 'how', line: { word: 'discontinued', stored: 'series.manga_status' }, target: { question: 'Source status', value: 'Discontinued' },
    before: 'On no series today: only a ruling stores it', after: 'Stored by a ruling, or where AniList marks the source cancelled' },
  { call: 'RM79', field: 'count', line: { word: 'discontinued', stored: 'series.manga_status' }, target: { question: 'Source status', value: 'Discontinued' }, before: 0, after: 1 },
];

const name = (e: Edit) => `${e.call}${e.row ? ` ${e.row}` : ''} ${'question' in e ? e.question : `${e.line.word} in ${e.line.stored}`} (${e.field})`;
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
  const byName = new Map(structure.questions.map((q) => [q.name, q]));
  const lineAt = (e: Edit, at: At) => map.find((l) => l.word === at.word && l.stored === at.stored) ?? fail(e, `no map line ${at.word} in ${at.stored}`);
  const targetAt = (e: Edit, l: MapLine, t: TargetAt) => l.targets.find((x) => x.question === t.question && x.value === t.value) ?? fail(e, `no target ${t.question}: ${t.value}`);
  const valueAt = (e: Edit, q: Question, label: string) => q.values.find(([l]) => l === label) ?? fail(e, `no value ${label}`);

  for (const e of EDITS) {
    if (e.field === 'how') {
      const t = targetAt(e, lineAt(e, e.line), e.target);
      if (t.how !== e.before) fail(e, `the how is "${t.how}", not "${e.before}"`);
      t.how = e.after;
      continue;
    }
    if (e.field === 'count') {
      const l = lineAt(e, e.line);
      const t = targetAt(e, l, e.target);
      if (t.n !== e.before) fail(e, `the target has ${t.n} rows, not ${e.before}`);
      l.n += e.after - t.n;
      t.n = e.after;
      continue;
    }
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
    } else if (e.field === 'map line') {
      if (map.some((l) => l.word === e.line.word && l.stored === e.line.stored)) fail(e, `the map already has ${e.line.word} in ${e.line.stored}`);
      const at = map.findIndex((l) => l.word === e.place && l.stored === e.line.stored) + 1;
      if (at === 0) fail(e, `no map line ${e.place} in ${e.line.stored} to place it after`);
      map.splice(at, 0, { ...e.line, targets: e.line.targets.map((t) => ({ ...t, block: q.block })) });
    } else if (e.field === 'label') {
      if (q.values.some(([label]) => label === e.after)) fail(e, `the value ${e.after} is already there`);
      valueAt(e, q, e.before)[0] = e.after;
      for (const l of map) for (const t of l.targets) {
        if (t.question !== e.question) continue;
        const parts = t.value.split(' or ');
        if (parts.includes(e.before)) t.value = parts.map((p) => (p === e.before ? e.after : p)).join(' or ');
      }
    } else if (e.field === 'means') {
      const v = valueAt(e, q, e.value);
      if (v[1] !== e.before) fail(e, `the meaning is "${v[1]}", not "${e.before}"`);
      v[1] = e.after;
    } else if (e.field === 'status') {
      valueAt(e, q, e.value);
      q.values = q.values.filter(([label]) => label !== e.value);
      const today = q.today ?? fail(e, 'the question has no today list');
      if (!today.includes(e.line.word)) fail(e, `${e.line.word} is not in the today list`);
      q.today = today.filter((w) => w !== e.line.word);
      const l = lineAt(e, e.line);
      if (l.targets.length !== 1 || l.targets[0].question !== e.question || l.targets[0].value !== e.value) fail(e, `the map line does not land on ${e.value} alone`);
      l.targets = [{ question: 'Retired', value: '', n: l.n, who: l.who, how: '', block: '' }];
      l.change = 'retired';
    } else {
      const l = lineAt(e, e.line);
      if (l.targets.some((t) => t.question === e.question && t.value === e.target.value)) fail(e, `the line already lands on ${e.target.value}`);
      const at = l.targets.indexOf(targetAt(e, l, e.place)) + 1;
      l.targets.splice(at, 0, { question: e.question, ...e.target, block: q.block });
      l.n += e.target.n;
      if (e.change) {
        if (l.change !== e.change.before) fail(e, `the line's change is "${l.change}", not "${e.change.before}"`);
        l.change = e.change.after;
      }
    }
  }

  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) throw new Error(`map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }

  structure.settled = '2026-12-15';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  const by = EDITS.reduce<Record<string, number>>((n, e) => ({ ...n, [e.call]: (n[e.call] ?? 0) + 1 }), {});
  console.log(`baseline/2026-12-15-continue: ${EDITS.length} edits (${Object.entries(by).map(([c, n]) => `${c} ${n}`).join(', ')})`);
}

main();

// labels-baseline-2026-12-15-rows — the labels registry's baseline moved to learn the stored words of the new table
// episode_chapters (RM78, my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md, its calls 1 to 3 answered
// with the recommendation): extent lands on Treated's own values, Whole chapter and A few pages added; reshown's true on
// a new Treated value, Re-shown, its false left empty; written_by where chapter_anchors.source lands the same words;
// source_kind on the Source question's values, Scan reader added (my ruling of 2026-12-14 that scan readers are a
// source); certainty on the Certainty question's four values.
// Reads the frozen baseline 2026-12-15-continue and writes 2026-12-15-rows by the list of edits below, one entry an
// edit, each naming its call. An edit whose "before" is not what the old baseline holds stops the run, and nothing is
// written; so does a map line whose targets no longer add up to its rows, a new line whose target names no value of
// its question, or a column of the table whose lines do not add up to the table's rows. The 2026-12-15-continue folder
// is only read. The folder's name is a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No database;
// no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-15-rows.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-15-continue');
const TO = join(ROOT, '2026-12-15-rows');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[]; today?: string[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

type Call = `RM${number}`;
/** a map line, by its stored word and the column the map names (`episode_chapters.extent`) */
type At = { word: string; stored: string };
type Edit = { call: Call; row?: string } & (
  /** a value added to a question, placed after the value named in `place` */
  | { question: string; field: 'new value'; value: string; means: string; place: string }
  /** a map line added after the line named in `after`, of any column: the first line of a new column follows the
   * map's last line; its target, one, lands on `value` of `question` ('Left empty' with '' for an empty case) */
  | { field: 'map line'; after: At; list: string; word: string; stored: string; n: number; question: string; value: string; how?: string }
);

// The table's rows: the session's live read of 2026-12-15 11:36 UTC, after the rows were written (15,263 rows), from
// docs/restructure/2026-12-12-rm58/wave4b.md ▸ "Stage 2c". No database is read here.
const ROWS = 15263;
const T = 'episode_chapters';
const LAST_OF_CONTINUE: At = { word: 'research', stored: 'boundaries.source' };

/** one column's lines, each after the one before it, the first after `after` */
function lines(call: Call, after: At, list: string, column: string, words: [word: string, n: number, question: string, value: string, how?: string][]): Edit[] {
  const stored = `${T}.${column}`;
  return words.map(([word, n, question, value, how], i) => ({
    call, field: 'map line', after: i === 0 ? after : { word: words[i - 1][0], stored }, list, word, stored, n, question, value, ...(how ? { how } : {}),
  }));
}

const EDITS: Edit[] = [
  // ---- RM78 call 1: the whole chapter has a word, shown as the bare number
  { call: 'RM78', row: 'call 1', question: 'Treated', field: 'new value', value: 'Whole chapter',
    means: 'The episode adapts the whole chapter: shown as the bare number, never as a tag', place: 'As written' },
  // ---- RM78 call 2: a few pages at an episode's edge is its own kind
  { call: 'RM78', row: 'call 2', question: 'Treated', field: 'new value', value: 'A few pages',
    means: 'Five pages or fewer at an episode\'s edge, owned by the neighboring episode', place: 'Partially adapted' },
  // ---- RM78 call 3: material shown again
  { call: 'RM78', row: 'call 3', question: 'Treated', field: 'new value', value: 'Re-shown',
    means: 'Shown before, and shown again here: first adapted in an earlier episode', place: 'Moved scene' },
  // ---- RM78, DESIGN §3: a scan reader is a place a fact was read (my ruling of 2026-12-14), last, as the table's list has it
  { call: 'RM78', row: 'DESIGN §3', question: 'Source', field: 'new value', value: 'Scan reader',
    means: 'A scanned copy of the source, read to check a page', place: 'Another site' },

  // ---- episode_chapters.extent: Treated's words, so one idea keeps one name (DESIGN §1)
  ...lines('RM78', LAST_OF_CONTINUE, 'chapter_extent', 'extent', [
    ['whole', 12565, 'Treated', 'Whole chapter'],
    ['shortened', 0, 'Treated', 'Shortened'],
    ['partially_adapted', 2698, 'Treated', 'Partially adapted'],
    ['few_pages', 0, 'Treated', 'A few pages'],
    ['moved_scene', 0, 'Treated', 'Moved scene'],
  ]),
  // ---- episode_chapters.reshown: a boolean, read as its text; false says nothing, so it is left empty
  ...lines('RM78', { word: 'moved_scene', stored: `${T}.extent` }, 'chapter_reshown', 'reshown', [
    ['true', 0, 'Treated', 'Re-shown'],
    ['false', ROWS, 'Left empty', ''],
  ]),
  // ---- episode_chapters.written_by: where the same word of chapter_anchors.source lands today
  ...lines('RM78', { word: 'false', stored: `${T}.reshown` }, 'chapter_written_by', 'written_by', [
    ['afg', 9658, 'Source', 'Anime Filler Guide'],
    ['manual', 5605, 'Certainty', 'Researched'],
    ['wiki', 0, 'Source', 'A fan wiki'],
    ['mu', 0, 'Source', 'MangaUpdates'],
    ['afg-continua', 0, 'Source', 'Anime Filler Guide'],
  ]),
  // ---- episode_chapters.source_kind: the Source question's own values; empty on every manual row
  ...lines('RM78', { word: 'afg-continua', stored: `${T}.written_by` }, 'chapter_source_kind', 'source_kind', [
    ['anime_filler_list', 0, 'Source', 'Anime Filler List'],
    ['anime_filler_guide', 9658, 'Source', 'Anime Filler Guide'],
    ['anilist', 0, 'Source', 'AniList'],
    ['mangaupdates', 0, 'Source', 'MangaUpdates'],
    ['wikipedia', 0, 'Source', 'Wikipedia'],
    ['a_fan_wiki', 0, 'Source', 'A fan wiki'],
    ['another_site', 0, 'Source', 'Another site'],
    ['scan_reader', 0, 'Source', 'Scan reader'],
    ['nothing set', 5605, 'Left empty', '', 'Where the row was read is not stored yet'],
  ]),
  // ---- episode_chapters.certainty: the Certainty question's four values
  ...lines('RM78', { word: 'nothing set', stored: `${T}.source_kind` }, 'chapter_certainty', 'certainty', [
    ['derived', 7191, 'Certainty', 'Derived'],
    ['worked_out', 2698, 'Certainty', 'Worked out'],
    ['researched', 5374, 'Certainty', 'Researched'],
    ['ruled', 0, 'Certainty', 'Ruled'],
  ]),
];

const name = (e: Edit) => `${e.call}${e.row ? ` ${e.row}` : ''} ${e.field === 'map line' ? `${e.word} in ${e.stored}` : e.question} (${e.field})`;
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

  for (const e of EDITS) {
    if (e.field === 'new value') {
      const q = byName.get(e.question) ?? fail(e, 'no such question');
      if (q.values.some(([label]) => label === e.value)) fail(e, 'the value is already there');
      const at = q.values.findIndex(([label]) => label === e.place) + 1;
      if (at === 0) fail(e, `no value ${e.place} to place it after`);
      q.values.splice(at, 0, [e.value, e.means, e.call]);
      continue;
    }
    if (map.some((l) => l.word === e.word && l.stored === e.stored)) fail(e, `the map already has ${e.word} in ${e.stored}`);
    const at = map.findIndex((l) => l.word === e.after.word && l.stored === e.after.stored) + 1;
    if (at === 0) fail(e, `no map line ${e.after.word} in ${e.after.stored} to place it after`);
    const empty = e.question === 'Left empty';
    const q = empty ? undefined : (byName.get(e.question) ?? fail(e, 'no such question'));
    if (q && !q.values.some(([label]) => label === e.value)) fail(e, `no value ${e.value} in ${e.question}`);
    if (empty && e.value !== '') fail(e, 'an empty case names no value');
    map.splice(at, 0, {
      list: e.list, word: e.word, code: e.word !== 'nothing set', stored: e.stored, n: e.n,
      targets: [{ question: e.question, value: e.value, n: e.n, who: 'rule', how: e.how ?? '', block: q?.block ?? '' }],
      change: 'added', who: 'rule',
    });
  }

  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) throw new Error(`map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }
  for (const column of ['extent', 'reshown', 'written_by', 'source_kind', 'certainty']) {
    const sum = map.filter((l) => l.stored === `${T}.${column}`).reduce((n, l) => n + l.n, 0);
    if (sum !== ROWS) throw new Error(`${T}.${column}: its lines add up to ${sum} rows, the table has ${ROWS}`);
  }

  structure.settled = '2026-12-15';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  const by = EDITS.reduce<Record<string, number>>((n, e) => ({ ...n, [e.field]: (n[e.field] ?? 0) + 1 }), {});
  console.log(`baseline/2026-12-15-rows: ${EDITS.length} edits (${Object.entries(by).map(([f, n]) => `${f} ${n}`).join(', ')})`);
}

main();

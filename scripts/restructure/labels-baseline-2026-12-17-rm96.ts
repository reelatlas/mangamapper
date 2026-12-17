// labels-baseline-2026-12-17-rm96 — the labels registry's baseline moved on my rulings of 2026-12-17 (RM96, calls 76, 77
// and 80 in docs/FINDINGS.md ▸ Tenth pass): five new values of the question Read from, for the places a researched fact
// is read that had no word (Licensor, Episode writeup, Subtitle track, My viewing, Stills; an archive's copy is not one:
// it is a yes or no beside the kind), each stored as the word I ruled in episode_chapters.source_kind, whose check takes
// them since 20261217100000; and the words of the new table episode_chapters_read_from (20261217100100): its `kind`
// on Read from's thirteen values, its `written_by` where episode_chapters.written_by lands the same word. Its `tells`
// and `archived` land on no question: no label is asked of them yet. Every new map line counts 0 rows: no row holds a
// new word, and the table holds no row until its migration is applied and a writer fills it.
// Reads the frozen baseline 2026-12-16-best-estimate and writes 2026-12-17-rm96 by the list of edits below, one entry an
// edit. An edit whose "before" is not what the old baseline holds stops the run, and nothing is written; so does a map
// line whose targets no longer add up to its rows, a new line whose target names no value of its question, or a new
// column whose lines do not add up to the table's 0 rows. The 2026-12-16-best-estimate folder is only read. The
// folder's name is a path, never read as a date (lib/labels/index.ts#LABELS_BASELINE). No database; no clock.
//   npx tsx scripts/restructure/labels-baseline-2026-12-17-rm96.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(process.cwd(), 'scripts/ingest/lib/labels/baseline');
const FROM = join(ROOT, '2026-12-16-best-estimate');
const TO = join(ROOT, '2026-12-17-rm96');

type Value = [label: string, means: string, agreedAt: string];
type Question = { block: string; name: string; values: Value[] } & Record<string, unknown>;
type Structure = { settled: string; retired_since: unknown[]; questions: Question[] };
type Target = { question: string; value: string; n: number; who: string; how: string; block: string };
type MapLine = { list: string; word: string; code: boolean; stored: string | null; n: number; targets: Target[]; change: string; who: string };

/** a map line, by its stored word and the column the map names (`episode_chapters.source_kind`) */
type At = { word: string; stored: string };
type Edit =
  /** a value added to a question, placed after the value named in `place` */
  | { field: 'new value'; question: string; value: string; means: string; place: string }
  /** a map line added after the line named in `after`; its one target lands on `value` of `question` */
  | { field: 'map line'; after: At; list: string; word: string; stored: string; n: number; question: string; value: string };

const CALL = 'RM96';
const READ = 'Read from';
const T = 'episode_chapters_read_from';
/** the five values, in the order lib/episode-chapters.ts lists their stored words: label, meaning, stored word */
const FIVE: [label: string, means: string, word: string][] = [
  ['Licensor', "The maker's, a broadcaster's, a publisher's or a streaming service's own page", 'licensor'],
  ['Episode writeup', 'A review or a recap of an episode', 'episode_writeup'],
  ['Subtitle track', 'A timed subtitle track', 'subtitle_track'],
  ['My viewing', 'My own viewing of the episode', 'my_viewing'],
  ['Stills', 'Stills of a named window of an episode', 'stills'],
];
/** Read from's thirteen values by their stored word in episode_chapters.source_kind, in the table's order */
const THIRTEEN: [word: string, label: string][] = [
  ['anime_filler_list', 'Anime Filler List'],
  ['anime_filler_guide', 'Anime Filler Guide'],
  ['anilist', 'AniList'],
  ['mangaupdates', 'MangaUpdates'],
  ['wikipedia', 'Wikipedia'],
  ['a_fan_wiki', 'A fan wiki'],
  ['another_site', 'Another site'],
  ['scan_reader', 'Scan reader'],
  ...FIVE.map(([label, , word]) => [word, label] as [string, string]),
];
/** the writers, where episode_chapters.written_by lands each word today (the map's own lines, read below) */
const WRITERS = ['afg', 'manual', 'wiki', 'mu', 'afg-continua'];

/** one column's lines, each after the one before it, the first after `after` */
function lines(after: At, list: string, stored: string, words: [word: string, question: string, value: string][]): Edit[] {
  return words.map(([word, question, value], i) => ({ field: 'map line', after: i === 0 ? after : { word: words[i - 1][0], stored }, list, word, stored, n: 0, question, value }));
}

const name = (e: Edit) => `${e.field === 'map line' ? `${e.word} in ${e.stored}` : `${e.question}: ${e.value}`} (${e.field})`;
const fail = (e: Edit | null, why: string): never => {
  throw new Error(e ? `${name(e)}: ${why}` : why);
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
  const last = map[map.length - 1];
  if (!last.stored) fail(null, 'the map\'s last line is a ruled word, not a stored one');

  // the writers land where the map lands each in episode_chapters.written_by today, one target each
  const writerLines: [string, string, string][] = WRITERS.map((w) => {
    const l = map.find((x) => x.word === w && x.stored === 'episode_chapters.written_by') ?? fail(null, `no map line ${w} in episode_chapters.written_by`);
    if (l.targets.length !== 1) fail(null, `${w} in episode_chapters.written_by lands on ${l.targets.length} targets, not one`);
    return [w, l.targets[0].question, l.targets[0].value];
  });

  const EDITS: Edit[] = [
    ...FIVE.map(([label, means], i): Edit => ({ field: 'new value', question: READ, value: label, means, place: i === 0 ? 'Scan reader' : FIVE[i - 1][0] })),
    // episode_chapters.source_kind: the five words, after scan_reader and before nothing set
    ...lines({ word: 'scan_reader', stored: 'episode_chapters.source_kind' }, 'chapter_source_kind', 'episode_chapters.source_kind', FIVE.map(([label, , word]) => [word, READ, label])),
    // the new table, after the map's last line: its kind on Read from's thirteen values, then its writers
    ...lines({ word: last.word, stored: last.stored! }, 'read_from_kind', `${T}.kind`, THIRTEEN.map(([word, label]) => [word, READ, label])),
    ...lines({ word: THIRTEEN[THIRTEEN.length - 1][0], stored: `${T}.kind` }, 'read_from_written_by', `${T}.written_by`, writerLines),
  ];

  for (const e of EDITS) {
    if (e.field === 'new value') {
      const q = byName.get(e.question) ?? fail(e, 'no such question');
      if (q.values.some(([label]) => label === e.value)) fail(e, 'the value is already there');
      const at = q.values.findIndex(([label]) => label === e.place) + 1;
      if (at === 0) fail(e, `no value ${e.place} to place it after`);
      q.values.splice(at, 0, [e.value, e.means, CALL]);
      continue;
    }
    if (map.some((l) => l.word === e.word && l.stored === e.stored)) fail(e, `the map already has ${e.word} in ${e.stored}`);
    const at = map.findIndex((l) => l.word === e.after.word && l.stored === e.after.stored) + 1;
    if (at === 0) fail(e, `no map line ${e.after.word} in ${e.after.stored} to place it after`);
    const q = byName.get(e.question) ?? fail(e, 'no such question');
    if (!q.values.some(([label]) => label === e.value)) fail(e, `no value ${e.value} in ${e.question}`);
    map.splice(at, 0, {
      list: e.list, word: e.word, code: true, stored: e.stored, n: e.n,
      targets: [{ question: e.question, value: e.value, n: e.n, who: 'rule', how: '', block: q.block }],
      change: 'added', who: 'rule',
    });
  }

  // the line before nothing set in episode_chapters.source_kind is still the empty case's neighbor: the five sit above it
  const kinds = map.filter((l) => l.stored === 'episode_chapters.source_kind').map((l) => l.word);
  if (kinds[kinds.length - 1] !== 'nothing set') fail(null, `episode_chapters.source_kind's lines end ${kinds[kinds.length - 1]}, not nothing set`);
  for (const l of map) {
    const sum = l.targets.reduce((n, t) => n + t.n, 0);
    if (sum !== l.n) fail(null, `map line ${l.word} in ${l.stored}: its targets add up to ${sum}, the line says ${l.n}`);
  }
  for (const column of ['kind', 'written_by']) {
    const sum = map.filter((l) => l.stored === `${T}.${column}`).reduce((n, l) => n + l.n, 0);
    if (sum !== 0) fail(null, `${T}.${column}: its lines add up to ${sum} rows, the table has 0`);
  }

  structure.settled = '2026-12-17';
  mkdirSync(TO, { recursive: true });
  writeFileSync(join(TO, 'structure.json'), `${JSON.stringify(structure, null, 1)}\n`);
  writeFileSync(join(TO, 'map.jsonl'), `${map.map(py).join('\n')}\n`);
  const by = EDITS.reduce<Record<string, number>>((n, e) => ({ ...n, [e.field]: (n[e.field] ?? 0) + 1 }), {});
  console.log(`baseline/2026-12-17-rm96: ${EDITS.length} edits (${Object.entries(by).map(([f, n]) => `${f} ${n}`).join(', ')})`);
}

main();

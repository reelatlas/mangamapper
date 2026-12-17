// RM96 piece 3 (my ruling of 2026-12-17, call 79: "what exists is filled from the register, a dry run first: every past
// citation gets its kind, and the rows get their sources"): the back-fill of episode_chapters_read_from for the
// positions research wrote before a reading could carry its sources. An EVENT entry: it runs on its trigger, after its
// dry run is read; it is never rostered to run by itself.
//   --dry-run   reads every position that holds researched rows (a research writer's, lib/episode-chapters.ts) and no
//               read-from row, finds the verdict list that position's research came from, makes its sources rows by
//               the one rule (lib/read-from/from-verdict.ts#readFromOfVerdict) and plans them through the alone writer
//               (lib/episode-chapters-write.ts#planReadFromWrite). Prints the positions by where their sources were
//               found, the rows by kind, by what they tell and by site, the entries folded and unplaced, every position
//               left with no source and why, the earlier batches' verdict shapes, the series-level option (counted,
//               never planned), the plan's hash and the exact apply line. Writes nothing (lib/db.ts refuses a write)
//   --apply --expect-positions N --expect-rows M --expect-plan H
//               writes exactly that plan through the alone writer (applyReadFromPlan: one call a position, each one
//               transaction held to the position's rows and stored sources, the answer read, a read-back at the end),
//               under one ingest_runs row; refused unless it computes N positions of M sources whose plan hashes H. It
//               never replaces (a position that holds a source is not a candidate; one that gained one since is
//               refused). Both flags, neither, or --apply without all three: refused. A failure mid-way leaves the
//               positions written before it whole (one transaction a position); a re-run's dry run plans the rest (a
//               written position holds sources now, so it is no candidate), and the old --expect holds refuse.
//               It fills positions that hold no source; giving filled rows another kind (a register record added
//               later) is another event, not this one.
//   npx tsx --env-file=.env.ingest scripts/ingest/backfill-read-from.ts --dry-run
// First, in both steps: a position's sources are the sources its ROWS were read from (the blind read of 2026-12-17,
// fix 1). A position whose rows are not of its stored sentence is declined, every one listed in a block of its own:
// rows a reading wrote must name a reading of the stored sentence, character for character, and hold only chapters the
// sentence names (lib/episode-chapter-readings.ts#namesOf); rows the converter wrote must be exactly what the converter
// makes of the stored sentence today (lib/episode-chapters-convert.ts#convertSeries, second round), so a sentence
// rewritten since, or one it now leaves waiting for a reading, takes no source read for a later list.
// Where a position's verdict is found, in this order (each a step the dry run counts):
//   (a) batch 26: its rows name a readings file (scripts/ingest/research/batch26/readings-*/<file>.json). The list's
//       sources are out/<series>.json's list of that episode. A neighbor (no list of its own) takes the sources of the
//       chapters_adapted repair the maps rulings-w*.ts rule for it (a repair of START or END gives none): the map names
//       the list that forced it (`list`), and that list's chapters_adapted repair of the neighbor's episode carries its
//       own sources, the verdict's words for the neighbor's list (one list, mechanically; two lists or none: left for (c))
//   (b) every verdict file (batches 14 to 26): an entry that states the position's stored sentence
//       (chapter_anchors.chapters_adapted, whitespace folded): an anchor of that episode (`chapters_adapted`), a repair
//       of that episode's chapters_adapted (`new`), a batch-26 list's sentence_after or its repair's `new`. Its own
//       sources are the list's. Where several files state it, the latest batch's
//   (c) everything else, counted by reason with twenty examples each; and two named follow-ups, never planned: a stored
//       sentence that names the same chapters as a verdict's in other words, and one that names every chapter one off
// A source of another fact of the episode (a continue point, an annotation, a type correction, a standing) is not a
// source of its list and is never planned; a file's series-level sources are counted as an option for me, never
// planned. A host whose pages I have not ruled on is back-filled as what was read (a past citation is a fact about
// what the research rested on, with its `archived` flag), not as permission.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { db, finishRun, selectAll, startRun } from './lib/db';
import { EPISODE_CHAPTER_COLUMNS, isResearchWriter, type EpisodeChapterWriter, type ReadFromEntry, type StoredEpisodeChapterRow } from './lib/episode-chapters';
import { convertSeries, workNotStored, type ConvertPosition } from './lib/episode-chapters-convert';
import { applyReadFromPlan, listWords, planReadFromWrite, positionKey, positionText, sameRows, type PositionClient, type ReadFromList } from './lib/episode-chapters-write';
import { ADDRESS_TELLS, pageTitleOf, readFromOfVerdict, type FromVerdict } from './lib/read-from/from-verdict';
import { namesOf, seriesOfFile } from './lib/episode-chapter-readings';

const NAME = 'backfill-read-from';
const RESEARCH = 'scripts/ingest/research';
const B26 = `${RESEARCH}/batch26`;
const READINGS_26 = new RegExp(`^${B26}/(readings-[^/]+)/([^/]+)\\.json$`);
const EXAMPLES = 20;
const TOP_SITES = 40;

type Mode = { mode: 'dry' } | { mode: 'apply'; positions: number; rows: number; plan: string } | { refused: string };
/** --dry-run, or --apply --expect-positions N --expect-rows M --expect-plan H; --replace is never taken */
function readFlags(argv: readonly string[]): Mode {
  const dry = argv.includes('--dry-run'), apply = argv.includes('--apply');
  if (argv.includes('--replace')) return { refused: 'the back-fill never replaces a position\'s sources: --replace is refused' };
  if (dry === apply) return { refused: 'give --dry-run (writes nothing) or --apply --expect-positions N --expect-rows M --expect-plan H' };
  if (dry) return { mode: 'dry' };
  const at = (f: string) => { const i = argv.indexOf(f); return i >= 0 ? argv[i + 1] ?? '' : ''; };
  const n = at('--expect-positions'), m = at('--expect-rows'), h = at('--expect-plan');
  if (!/^\d+$/.test(n) || !/^\d+$/.test(m) || !/^[0-9a-f]{12}$/.test(h)) return { refused: '--apply needs --expect-positions N, --expect-rows M and --expect-plan H (twelve hex digits), as the dry run printed them' };
  return { mode: 'apply', positions: Number(n), rows: Number(m), plan: h };
}

const line = (s = '') => console.log(s);
const tally = (xs: readonly string[]) => { const m = new Map<string, number>(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); };
const words = (m: [string, number][]) => m.map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';
const fold = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();

// ——— the verdict files

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;
type VerdictFile = { path: string; batch: string; order: number; series: string | null; json: Json };
/** batchN/out*, by N then folder then name: a later batch reads later */
function batchOrder(path: string): number {
  const m = /research\/batch(\d+)\/out(\d*)\//.exec(path);
  return m ? Number(m[1]) * 10 + Number(m[2] || 1) : 0;
}
function readVerdicts(): VerdictFile[] {
  const out: VerdictFile[] = [];
  for (const batch of readdirSync(RESEARCH).sort()) {
    for (const folder of readdirSync(join(RESEARCH, batch)).filter((f) => /^out\d*$/.test(f)).sort()) {
      for (const f of (readdirSync(join(RESEARCH, batch, folder), { recursive: true }) as string[]).filter((x) => x.endsWith('.json')).sort()) {
        const path = `${RESEARCH}/${batch}/${folder}/${f}`;
        const json = JSON.parse(readFileSync(path, 'utf8'));
        out.push({ path, batch, order: batchOrder(path), series: typeof json?.series_id === 'string' ? json.series_id : null, json });
      }
    }
  }
  return out;
}

/** a verdict's statement of one position's sentence: the entry and its sources */
type Statement = { file: VerdictFile; series: string; episode: number; sentence: string; sources: unknown[]; where: string };
/** every statement of a sentence the verdicts make (step b) */
function statementsOf(files: readonly VerdictFile[]): Statement[] {
  const out: Statement[] = [];
  const add = (file: VerdictFile, series: unknown, episode: unknown, sentence: unknown, sources: unknown, where: string) => {
    if (typeof series === 'string' && Number.isInteger(episode) && typeof sentence === 'string' && sentence.trim() && Array.isArray(sources))
      out.push({ file, series, episode: episode as number, sentence: fold(sentence), sources, where });
  };
  for (const f of files) {
    const j = f.json;
    if (!j || typeof j !== 'object') continue;
    for (const a of j.anchors ?? []) add(f, f.series, a?.episode, a?.chapters_adapted, a?.sources, 'anchors[]');
    for (const r of j.repairs ?? []) {
      const field = String(r?.field ?? '');
      const value = typeof r?.new === 'object' && r?.new !== null ? r.new.chapters_adapted : r?.new;
      if (field.includes('chapters_adapted') || (field === 'anchor' && typeof r?.new === 'object')) add(f, r?.series_id ?? f.series, r?.episode, value, r?.sources, 'repairs[]');
    }
    for (const l of j.lists ?? []) {
      if (l?.answer === 'settled') add(f, f.series, l?.episode, l?.sentence_after, l?.sources, 'lists[]');
      for (const r of l?.repairs ?? []) if (r?.field === 'chapters_adapted') add(f, f.series, r?.episode, r?.new, r?.sources, 'lists[].repairs[]');
    }
  }
  return out;
}

/** the shapes of the verdicts' sources, for the dry run's survey: where a `sources` (or `citations`) array sits, and what
 * ties it: an episode (`episode`), a list of episodes (`episodes`), a watch position (`position`), or nothing but the
 * file's series */
type Shape = { key: string; folder: string; path: string; tie: 'episode' | 'episodes' | 'position' | 'series'; entries: number; files: Set<string>; ties: Set<string> };
function shapesOf(files: readonly VerdictFile[]): Map<string, Shape> {
  const shapes = new Map<string, Shape>();
  const walk = (o: Json, path: string, f: VerdictFile, folder: string) => {
    if (Array.isArray(o)) { for (const x of o) walk(x, `${path}[]`, f, folder); return; }
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if ((k === 'sources' || k === 'citations') && Array.isArray(v)) {
        const tie = Number.isInteger(o.episode) ? 'episode' : Array.isArray(o.episodes) ? 'episodes' : o.position !== undefined ? 'position' : 'series';
        const key = `${folder} ${path}.${k} (${tie})`;
        const s = shapes.get(key) ?? { key, folder, path: `${path}.${k}`, tie, entries: 0, files: new Set(), ties: new Set() };
        s.entries += v.length;
        s.files.add(f.path);
        const series = o.series_id ?? f.series;
        if (tie === 'episode') s.ties.add(`${series}\t${o.episode}`);
        else if (tie === 'episodes') for (const e of o.episodes) s.ties.add(`${series}\t${e}`);
        else if (tie === 'series') s.ties.add(`${series}\t*`);
        shapes.set(key, s);
      } else walk(v, `${path}.${k}`, f, folder);
    }
  };
  for (const f of files) walk(f.json, '', f, f.batch === 'batch26' || f.batch === 'discovery' ? f.batch : 'batches 14-25');
  return shapes;
}

/** every repair entry of the batch-26 maps (rulings-w*.ts), read from each map's exports: an object with series,
 * episode, file, list and kind 'repair' */
type MapRepair = { series: string; episode: number; file: string; list: number; field: string; map: string };
async function mapRepairs(): Promise<MapRepair[]> {
  const out: MapRepair[] = [];
  for (const f of readdirSync(B26).filter((x) => /^rulings-w.*\.ts$/.test(x)).sort()) {
    const mod = await import(pathToFileURL(join(process.cwd(), B26, f)).href);
    const seen = new Set<unknown>();
    for (const v of Object.values(mod)) {
      if (!Array.isArray(v)) continue;
      for (const r of v as Json[]) {
        if (seen.has(r) || r?.kind !== 'repair' || typeof r.series !== 'string' || !Number.isInteger(r.episode) || typeof r.file !== 'string' || !Number.isInteger(r.list)) continue;
        seen.add(r);
        out.push({ series: r.series, episode: r.episode, file: r.file, list: r.list, field: String(r.field), map: f });
      }
    }
  }
  return out;
}

// ——— the positions

type Row = StoredEpisodeChapterRow;
type Position = { series_id: string; episode: number | null; watch_position: number | null; writer: EpisodeChapterWriter; verdicts: string[]; rows: Row[]; chapters: number[] };
type Found = { step: 'a: batch 26, its list' | 'a: batch 26, a neighbor' | 'b: a verdict states its sentence'; verdict: string; sources: unknown[]; from: string };
type Left = { reason: string; example: string };

/** the reason a position is declined when its rows are not of the sentence stored today (the blind read of 2026-12-17,
 * fix 1): a position's sources are the sources its ROWS were read from, never a newer list's */
const STALE = 'the stored rows are of an older list than the sentence';
const NO_STATEMENT = 'no verdict entry states a sentence for the episode (looked for: an anchor, a chapters_adapted repair, a batch-26 list or its repair)';
const DIFFERS = 'a verdict states a sentence for the episode, none states the stored one';

/** the chapters a sentence names, read by the lib's own reader of a sentence (lib/episode-chapter-readings.ts#namesOf,
 * the readings' check reads the same), sorted */
const namedIn = (sentence: string): number[] => [...new Set(namesOf(sentence).named)].sort((x, y) => x - y);
const same = (x: readonly number[], y: readonly number[]) => x.length === y.length && x.every((v, i) => v === y[i]);

/** why a position's rows are not of its stored sentence, or null where they are. Rows a reading wrote (their `verdict`
 * names a reading file): that reading's list must be of the stored sentence, character for character, and the rows'
 * chapters among those the sentence names (namesOf; a reading may leave a named chapter out). Rows with no verdict (the
 * converter's): the converter (lib/episode-chapters-convert.ts#convertSeries, second round, as
 * convert-episode-chapters.ts runs it) must convert today's sentence to exactly these rows, column for column (sameRows);
 * a sentence it leaves waiting for a reading was never the one its rows were converted from. `converted` is the
 * converter's outcome for the position: its rows, or why it waits */
function staleRows(p: Position, sentence: string, readSentence: (file: string, episode: number) => string | null | undefined, converted: { rows: Row[] } | { wait: string } | null): string | null {
  const named = namedIn(sentence);
  if (p.verdicts.length === 1) {
    const read = readSentence(p.verdicts[0], p.episode!);
    if (read === undefined) return `its rows' reading ${p.verdicts[0]} is not in the repo`;
    if (read === null) return `its rows' reading ${p.verdicts[0]} holds no list of episode ${p.episode}`;
    if (read !== sentence) return `its rows were read from "${read}"`;
    const outside = p.chapters.filter((c) => !named.includes(c));
    return outside.length ? `its rows hold chapters the sentence does not name (${outside.join(', ')})` : null;
  }
  if (converted === null) return 'the converter does not read this position';
  if ('wait' in converted) return `the converter leaves today's sentence waiting for a reading (${converted.wait}); the rows, ${listWords(p.rows)}, were converted from an earlier one`;
  return sameRows(p.rows, converted.rows) ? null : `today's sentence converts to ${listWords(converted.rows)}; the rows hold ${listWords(p.rows)}`;
}

async function main() {
  const mode = readFlags(process.argv);
  if ('refused' in mode) { console.error(`[${NAME}] refused: ${mode.refused}`); process.exitCode = 2; return; }
  const DRY = mode.mode === 'dry';
  // every catalog-sized read pages against the server's exact count and throws when it read fewer (selectAll, P32)
  const rows = await selectAll<Row>('episode_chapters', EPISODE_CHAPTER_COLUMNS.join(', '), (q) => q.order('series_id').order('episode').order('watch_position').order('seq'));
  const held = await selectAll<{ series_id: string; episode: number | null; watch_position: number | null }>('episode_chapters_read_from', 'series_id, episode, watch_position', (q) => q.order('series_id').order('episode').order('id'));
  // the converter's own reads (convert-episode-chapters.ts), so a converted position's rows are held to today's sentence
  const anchors = await selectAll<ConvertPosition & { series_id: string }>('chapter_anchors', 'series_id, episode, chapters_adapted, source, start_chapter, chapter', (q) => q.order('series_id').order('episode'));
  const seriesRows = await selectAll<{ id: string; source_type: string | null }>('series', 'id, source_type', (q) => q.order('id'));
  const episodeRows = await selectAll<{ series_id: string; number: number; type: string }>('episodes', 'series_id, number, type', (q) => q.order('series_id').order('number'));
  const withSources = new Set(held.map(positionKey));
  const sentenceAt = new Map(anchors.map((a) => [`${a.series_id}\t${a.episode}`, a.chapters_adapted]));

  const positions = new Map<string, Position>();
  for (const r of rows) {
    if (!isResearchWriter(r.written_by)) continue;
    const k = positionKey(r);
    const p = positions.get(k) ?? { series_id: r.series_id, episode: r.episode, watch_position: r.watch_position, writer: r.written_by, verdicts: [], rows: [], chapters: [] };
    p.rows.push(r);
    if (r.verdict !== null && !p.verdicts.includes(r.verdict)) p.verdicts.push(r.verdict);
    if (r.chapter !== null && !p.chapters.includes(Number(r.chapter))) p.chapters.push(Number(r.chapter));
    positions.set(k, p);
  }
  for (const p of positions.values()) p.chapters.sort((x, y) => x - y);
  const researched = [...positions.values()];
  // today's sentences through the converter, second round (as convert-episode-chapters.ts converts them)
  const sourceType = new Map(seriesRows.map((x) => [x.id, x.source_type]));
  const types = new Map<string, Map<number, string>>();
  for (const e of episodeRows) types.set(e.series_id, (types.get(e.series_id) ?? new Map()).set(e.number, e.type));
  const anchorsOf = new Map<string, ConvertPosition[]>();
  for (const a of anchors) anchorsOf.set(a.series_id, [...(anchorsOf.get(a.series_id) ?? []), a]);
  const convertedAt = new Map<string, { rows: Row[] } | { wait: string }>();
  for (const [id, ps] of anchorsOf) {
    const c = convertSeries(id, ps, { workNotStored: workNotStored(sourceType.get(id)), episodeTypes: types.get(id) ?? new Map() }, 2);
    for (const l of c.lists) convertedAt.set(`${id}\t${l.episode}`, l.wait ? { wait: l.wait } : { rows: c.rows.filter((r) => r.episode === l.episode) as Row[] });
  }
  const candidates = researched.filter((p) => !withSources.has(positionKey(p)));

  const files = readVerdicts();
  const byPath = new Map(files.map((f) => [f.path, f]));
  const statements = statementsOf(files);
  const stated = new Map<string, Statement[]>();
  for (const s of statements) stated.set(`${s.series}\t${s.episode}`, [...(stated.get(`${s.series}\t${s.episode}`) ?? []), s]);
  const seriesFiles = new Map<string, VerdictFile[]>();
  for (const f of files) if (f.series) seriesFiles.set(f.series, [...(seriesFiles.get(f.series) ?? []), f]);
  const repairs = await mapRepairs();
  // a reading file's list of an episode: its sentence; null where the file holds no list of it; undefined: no such file
  const readings = new Map<string, Json>();
  const readSentence = (file: string, episode: number): string | null | undefined => {
    if (!readings.has(file)) { try { readings.set(file, JSON.parse(readFileSync(file, 'utf8'))); } catch { readings.set(file, undefined); } }
    const j = readings.get(file);
    if (j === undefined) return undefined;
    const l = (j?.lists ?? []).find((x: Json) => x?.episode === episode);
    return typeof l?.sentence === 'string' ? l.sentence : null;
  };
  // the episodes another fact's entry names (a continue point, an annotation, a type correction, a standing …)
  const otherFact = new Set<string>();
  for (const sh of shapesOf(files).values()) if (sh.tie !== 'series' && !/\.(anchors|repairs|lists)\[\]\.sources$|\.lists\[\]\.repairs\[\]\.sources$/.test(sh.path)) for (const t of sh.ties) otherFact.add(t);

  const found = new Map<string, Found>();
  const left = new Map<string, Left>();
  const stale: { p: Position; sentence: string; why: string }[] = [];
  const formatOnly: { p: Position; stored: string; stated: Statement }[] = [];
  const shifted: { p: Position; stored: string; stated: Statement; by: number }[] = [];
  const leave = (p: Position, reason: string, example: string) => left.set(positionKey(p), { reason, example: `${positionText(p)}: ${example}` });
  let severalFiles = 0, noStatementOtherFact = 0;

  for (const p of candidates) {
    const here = `${p.series_id}\t${p.episode}`;
    if (p.episode === null) { leave(p, 'a watch position (a film or an OVA): no verdict ties a source to one', `watch position ${p.watch_position}`); continue; }
    if (p.verdicts.length > 1) { leave(p, 'its rows name more than one verdict file', p.verdicts.join(', ')); continue; }
    const sentence = sentenceAt.get(here);
    if (sentence === undefined) { leave(p, 'no chapter_anchors row at the position: no sentence to match', 'no anchor row'); continue; }
    if (sentence === null || !fold(sentence)) { leave(p, 'its stored sentence is empty', 'chapters_adapted null'); continue; }
    // fix 1: the rows first, in both steps. A position whose rows are not of today's sentence takes no source
    const why = staleRows(p, sentence, readSentence, convertedAt.get(here) ?? null);
    if (why) { stale.push({ p, sentence, why }); leave(p, STALE, `"${sentence}": ${why}`); continue; }
    // (a) batch 26
    const r26 = p.verdicts.length === 1 ? READINGS_26.exec(p.verdicts[0]) : null;
    if (r26) {
      const series = seriesOfFile(r26[2]);
      const vpath = `${B26}/out/${series}.json`;
      const v = byPath.get(vpath);
      if (!v || series !== p.series_id) { leave(p, 'batch 26: no verdict file of the reading\'s series', `${p.verdicts[0]} → ${vpath}`); continue; }
      const list = (v.json.lists ?? []).find((l: Json) => l?.episode === p.episode);
      if (list) {
        if (!Array.isArray(list.sources) || !list.sources.length) { leave(p, 'batch 26: its list has no sources', vpath); continue; }
        found.set(positionKey(p), { step: 'a: batch 26, its list', verdict: vpath, sources: list.sources, from: `${vpath} list ${p.episode}` });
        continue;
      }
      // fix 2: a neighbor takes the sources of the chapters_adapted repair the maps rule for it, nothing of another field
      const forced = repairs.filter((m) => m.series === p.series_id && m.episode === p.episode && m.field === 'chapters_adapted' && `${B26}/out/${m.file}` === vpath);
      const lists = [...new Set(forced.map((m) => m.list))];
      if (lists.length !== 1) { leave(p, `batch 26: a neighbor the maps tie to ${lists.length} lists by a chapters_adapted repair (one is mechanical)`, `${vpath}: lists ${lists.join(', ') || 'none'}`); continue; }
      const forcing = (v.json.lists ?? []).find((l: Json) => l?.episode === lists[0]);
      const own = (forcing?.repairs ?? []).filter((x: Json) => x?.episode === p.episode && x?.field === 'chapters_adapted').flatMap((x: Json) => (Array.isArray(x?.sources) ? x.sources : []));
      if (!own.length) { leave(p, 'batch 26: a neighbor whose chapters_adapted repair carries no sources', `${vpath} list ${lists[0]}`); continue; }
      found.set(positionKey(p), { step: 'a: batch 26, a neighbor', verdict: vpath, sources: own, from: `${vpath} list ${lists[0]}'s chapters_adapted repair of ep ${p.episode} (${forced.map((m) => m.map).filter((x, i, a) => a.indexOf(x) === i).join(', ')})` });
      continue;
    }
    // (b) a verdict that states the stored sentence
    const all = stated.get(here) ?? [];
    const match = all.filter((s) => s.sentence === fold(sentence));
    if (!match.length) {
      if (all.length) {
        leave(p, DIFFERS, `stored "${fold(sentence)}"; the verdicts: ${all.slice(0, 3).map((s) => `"${s.sentence}" (${s.file.path.replace(`${RESEARCH}/`, '')})`).join('; ')}`);
        // named follow-ups: a sentence that differs only in how it is written, or names every chapter one off
        const stored = namedIn(sentence);
        const sameNames = all.find((s) => same(namedIn(s.sentence), stored));
        if (sameNames) formatOnly.push({ p, stored: fold(sentence), stated: sameNames });
        else for (const by of [1, -1]) { const hit = all.find((s) => stored.length > 0 && same(namedIn(s.sentence), stored.map((c) => c + by))); if (hit) { shifted.push({ p, stored: fold(sentence), stated: hit, by }); break; } }
      } else {
        if (otherFact.has(here)) noStatementOtherFact++;
        if (seriesFiles.has(p.series_id)) leave(p, NO_STATEMENT, `stored "${fold(sentence)}"; ${seriesFiles.get(p.series_id)!.length} files of the series${otherFact.has(here) ? '; an entry of another fact names the episode' : ''}`);
        else leave(p, 'no verdict file of the series', `stored "${fold(sentence)}"`);
      }
      continue;
    }
    const latest = [...match].sort((x, y) => y.file.order - x.file.order || y.file.path.localeCompare(x.file.path))[0];
    if (new Set(match.map((s) => s.file.path)).size > 1) severalFiles++;
    if (!latest.sources.length) { leave(p, 'the verdict that states its sentence cites no source there', latest.file.path); continue; }
    found.set(positionKey(p), { step: 'b: a verdict states its sentence', verdict: latest.file.path, sources: latest.sources, from: `${latest.file.path} ${latest.where} ep ${p.episode}` });
  }

  // the rows, by the one rule
  const lists: ReadFromList[] = [];
  const made = new Map<string, FromVerdict & { found: Found }>();
  for (const p of candidates) {
    const f = found.get(positionKey(p));
    if (!f) continue;
    const r = readFromOfVerdict(f.sources, { writtenBy: p.writer, verdict: f.verdict });
    made.set(positionKey(p), { ...r, found: f });
    if (!r.entries.length) { leave(p, 'none of its verdict\'s sources could be made a row', `${f.from}: ${r.unplaced.map((u) => u.reason).join('; ')}`); found.delete(positionKey(p)); continue; }
    lists.push({ series_id: p.series_id, episode: p.episode, watch_position: p.watch_position, read_from: r.entries });
  }

  const client = db as unknown as PositionClient;
  const plan = await planReadFromWrite(client, lists);
  const sentKeys = new Set(plan.lists.filter((x) => x.kind !== 'same').map((x) => positionKey(x.list)));
  const sentPlaced = [...made].filter(([k]) => sentKeys.has(k)).flatMap(([, m]) => m.placed);
  const sent: ReadFromEntry[] = sentPlaced.map((x) => x.entry);

  line(`[${NAME}] ${rows.length} rows of episode_chapters read; ${researched.length} positions hold researched rows (a research writer's), ${researched.length - candidates.length} of them hold read-from rows already; ${candidates.length} candidates${DRY ? ' — DRY RUN, nothing written' : ''}`);
  line(`  read-from rows stored today: ${held.length}`);

  line('\nPositions, by where their sources were found');
  for (const [k, n] of tally([...found.values()].map((f) => f.step))) line(`  ${k}: ${n}`);
  line(`  c: left with no source: ${left.size}`);
  line(`  (b) positions whose sentence two or more verdict files state (the latest batch's taken): ${severalFiles}`);

  const all = [...made.values()];
  line(`\nRows to write: ${plan.toWrite.rows} on ${plan.toWrite.lists} positions (new ${plan.counts.new}, the same ${plan.counts.same}, replacements ${plan.counts.replacement}; refused ${plan.refused.length})`);
  line(`  by kind: ${words(tally(sent.map((e) => e.kind)))}`);
  line(`  by tells: ${words(tally(sent.map((e) => e.tells ?? 'not said (null)')))}`);
  for (const t of ['mapping', 'chapters', 'episode']) {
    const of = sentPlaced.filter((x) => x.entry.tells === t);
    if (of.length) line(`    ${t}, by the rule that said it: ${words(tally(of.map((x) => ({ lineage: "(i) the lineage's kind", address: '(ii) the address', record: "(iii) the record's one word", shows: "(iv) the entry's shows" })[x.tellsBy!])))}`);
  }
  line(`    rule (iii), the record's one word, by record: ${words(tally(sentPlaced.filter((x) => x.tellsBy === 'record').map((x) => `${x.entry.site} (${x.entry.tells})`)))}`);
  // the screen of the blind read of 2026-12-17: a wiki where one opening word of an address is planned as two things,
  // where at least one of them was decided by that word alone (a title's medium in parentheses is certain)
  const wordAt = new Map<string, { tells: Set<string>; byWord: boolean }>();
  for (const x of sentPlaced.filter((y) => y.tellsBy === 'address' && y.entry.url)) {
    const pg = pageTitleOf(x.entry.url!);
    if (!pg) continue;
    const rule = ADDRESS_TELLS.find((r) => r.test(pg.host, pg.title))!;
    const k = `${pg.host} '${pg.title.split(/[\s:(]/)[0]}'`;
    const w = wordAt.get(k) ?? { tells: new Set<string>(), byWord: false };
    w.tells.add(x.entry.tells!);
    if (!/titled|Wikipedia/.test(rule.name)) w.byWord = true;
    wordAt.set(k, w);
  }
  const both = [...wordAt].filter(([, w]) => w.tells.size > 1 && w.byWord).map(([k]) => k);
  line(`    address words planned as two things on one wiki, one of them by the word alone: ${both.length ? both.join(', ') : 'none'}`);
  // the novel screen (the third blind read, 2026-12-17): a series whose verdict files say its source is a novel (a light
  // novel, a web novel) or name a novel beside a comic, and the wikis whose `Chapter` pages its plan reads, with what
  // they are planned as: on such a wiki `Chapter` may be the novel's, and says nothing (AMBIGUOUS_ADDRESS_WORDS)
  const NOVEL_WORDS = /\b(light[ _-]novel|web[ _-]novel|novel_type|source_type light_novel)\b/i;
  const novelSeries = new Set(files.filter((f) => f.series && NOVEL_WORDS.test(JSON.stringify(f.json))).map((f) => f.series!));
  const novelChapters = new Map<string, Map<string, number>>();
  for (const [k, m] of made) {
    if (!sentKeys.has(k) || !novelSeries.has(k.split('\t')[0])) continue;
    for (const x of m.placed) {
      const pg = x.entry.url ? pageTitleOf(x.entry.url) : null;
      if (!pg || !/^Chapters?\b/i.test(pg.title)) continue;
      const at = novelChapters.get(`${k.split('\t')[0]} on ${pg.host}`) ?? new Map<string, number>();
      at.set(x.entry.tells ?? 'not said', (at.get(x.entry.tells ?? 'not said') ?? 0) + 1);
      novelChapters.set(`${k.split('\t')[0]} on ${pg.host}`, at);
    }
  }
  line(`    the novel screen: ${novelSeries.size} series whose verdicts name a novel; their wikis' Chapter pages planned: ${[...novelChapters].map(([k, m]) => `${k} (${words([...m].sort())})`).join('; ') || 'none'}`);
  line(`  archived: ${sent.filter((e) => e.archived).length}; with a read day: ${sent.filter((e) => e.read_on !== null).length}; with no URL (words only): ${sent.filter((e) => e.url === null).length}`);
  line(`  by site (top ${TOP_SITES}; "(no record)" is a host the register does not name):`);
  for (const [k, n] of tally(sent.map((e) => e.site ?? '(no record)')).slice(0, TOP_SITES)) line(`    ${k} ${n}`);
  line(`\nEntries folded (a page cited again in the same list as the same kind): ${all.reduce((n, m) => n + m.folded, 0)}`);
  const unplaced = all.flatMap((m) => m.unplaced.map((u) => ({ ...u, from: m.found.from })));
  line(`Entries unplaced: ${unplaced.length}`);
  for (const [reason, n] of tally(unplaced.map((u) => u.reason))) {
    line(`  ${reason}: ${n}`);
    for (const u of unplaced.filter((x) => x.reason === reason).slice(0, EXAMPLES)) line(`    ${u.from}, entry ${u.index}: ${JSON.stringify(u.entry).slice(0, 160)}`);
  }
  const noRecord = tally(sentPlaced.filter((x) => x.noRecordHost !== null).map((x) => x.noRecordHost!));
  line(`\nHosts the back-fill meets that no record of the register names: ${noRecord.length} hosts, ${noRecord.reduce((n, [, c]) => n + c, 0)} rows`);
  for (const [h, n] of noRecord) line(`  ${h} ${n}`);
  const rowsWords = sentPlaced.filter((x) => x.noRecordHost === null && x.entry.site === null).length;
  if (rowsWords) line(`  and ${rowsWords} rows of words with no host to name`);

  line(`\nPositions left with no source: ${left.size}, by reason`);
  for (const [reason, n] of tally([...left.values()].map((x) => x.reason))) {
    line(`  ${reason}: ${n}`);
    if (reason === NO_STATEMENT) line(`    (of them, an entry of another fact names the episode: ${noStatementOtherFact})`);
    if (reason === STALE) { line('    every one is listed in the block below'); continue; }
    for (const x of [...left.values()].filter((y) => y.reason === reason).slice(0, EXAMPLES)) line(`    ${x.example.slice(0, 220)}`);
  }

  line(`\n----- BEGIN stale rows: ${stale.length} positions whose stored rows are of an older list than the sentence (no source planned; their rows wait for a reading or a top-up of the sentence) -----`);
  for (const x of stale) line(`${x.p.series_id}\t${x.p.episode}\tsentence "${x.sentence}"\trows ${x.p.chapters.join(', ') || 'none'}\t${x.p.verdicts[0] ?? 'no verdict (the converter\'s)'}\t${x.why}`);
  line('----- END stale rows -----');
  line(`\nFollow-up: the stored sentence names the same chapters as a verdict's, in other words or another format (declined): ${formatOnly.length}`);
  for (const x of formatOnly) line(`  ${positionText(x.p)}: stored "${x.stored}"; ${x.stated.file.path.replace(`${RESEARCH}/`, '')} states "${x.stated.sentence}"`);
  line(`Follow-up: the stored sentence names every chapter one off from a verdict's (declined): ${shifted.length}`);
  for (const x of shifted) line(`  ${positionText(x.p)}: stored "${x.stored}"; ${x.stated.file.path.replace(`${RESEARCH}/`, '')} states "${x.stated.sentence}" (${x.by > 0 ? 'one higher' : 'one lower'})`);

  // the survey of the verdicts' shapes: what ties each, and the positions left that it could serve
  const leftKeys = new Set([...left.keys()].map((k) => k.split('\t').slice(0, 2).join('\t')));
  const candidateKeys = new Set(candidates.map((p) => `${p.series_id}\t${p.episode}`));
  line('\nThe verdicts\' shapes: where a source sits, what ties it, and the candidates it could serve (served by the plan / left)');
  line('  planned from: anchors[] and repairs[] of chapters_adapted (batches 14 to 25), lists[] and lists[].repairs[] (batch 26); every other shape is a source of another fact, never planned');
  const shapes = [...shapesOf(files).values()].sort((x, y) => y.entries - x.entries);
  for (const sh of shapes) {
    const serve = (keys: Set<string>) => sh.tie === 'series' ? candidates.filter((p) => sh.ties.has(`${p.series_id}\t*`) && keys.has(`${p.series_id}\t${p.episode}`)).length : [...sh.ties].filter((t) => keys.has(t)).length;
    line(`  ${sh.key}: ${sh.entries} entries in ${sh.files.size} files; candidates it ties: ${serve(candidateKeys)} (of them left: ${serve(leftKeys)})`);
  }

  // the series-level option (never planned): every source of every verdict file of the series, on every position left
  const seriesSources = new Map<string, Set<string>>();
  for (const f of files) {
    if (!f.series) continue;
    const urls = seriesSources.get(f.series) ?? new Set<string>();
    const walk = (o: Json) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { if ((k === 'sources' || k === 'citations') && Array.isArray(v)) for (const x of v) { const u = typeof x === 'string' ? x.trim().split(/\s/)[0] : x?.url ?? x?.lineage ?? x?.what; if (u) urls.add(String(u)); } else walk(v); } };
    walk(f.json);
    seriesSources.set(f.series, urls);
  }
  const optionPositions = [...left.entries()].filter(([, l]) => l.reason !== STALE).map(([k]) => k.split('\t')[0]).filter((sid) => (seriesSources.get(sid)?.size ?? 0) > 0);
  line(`\nThe series-level option (not planned; mine to rule): every source any verdict file of the series cites, on each position left whose rows are of its sentence`);
  line(`  positions it would reach: ${optionPositions.length} of ${left.size - stale.length}, in ${new Set(optionPositions).size} series; rows it would write: ${optionPositions.reduce((n, sid) => n + seriesSources.get(sid)!.size, 0)} (one a distinct page or line of the series' files)`);
  line('  what it would claim: that each of those positions\' lists rests on every page the series\' research cited, its own episode\'s or not');

  for (const r of plan.refused.slice(0, EXAMPLES)) line(`  REFUSED ${positionText(r.list)}: ${r.refused.join('; ')}`);
  line(`\n  plan ${plan.hash}`);
  if (plan.refused.length) throw new Error(`${plan.refused.length} positions are refused by the alone writer; nothing written`);
  if (DRY) {
    line(`\nTo write them: npx tsx --env-file=.env.ingest scripts/ingest/${NAME}.ts --apply --expect-positions ${plan.toWrite.lists} --expect-rows ${plan.toWrite.rows} --expect-plan ${plan.hash}`);
    // the one line the session quotes to me
    const by = (t: string) => sent.filter((e) => e.tells === t).length;
    line(`\nIn one line: ${plan.toWrite.lists} positions planned and ${left.size} left (${stale.length} of them with rows older than their sentence); ${plan.toWrite.rows} rows: tells not said ${sent.filter((e) => e.tells === null).length}, chapters ${by('chapters')}, episode ${by('episode')}, mapping ${by('mapping')}; plan ${plan.hash}`);
    return;
  }
  const note = `${NAME}: ${plan.toWrite.rows} sources back-filled on ${plan.toWrite.lists} researched positions from their verdict files (RM96 piece 3, call 79); ${left.size} positions left with none (${stale.length} of them with rows older than their sentence)`;
  const done = await applyReadFromPlan({
    client, plan, expectRows: mode.rows, expectLists: mode.positions, expectPlan: mode.plan, replace: false, fetched: candidates.length, note, name: NAME,
    log: (x) => console.error(x), run: { start: () => startRun('resolve'), finish: finishRun },
  });
  line(`\n[${NAME}] wrote ${done.rows} sources on ${done.lists} positions, read back`);
}

main().catch((e) => { console.error(`[${NAME}] ${(e as Error).message}`); process.exitCode = 1; });

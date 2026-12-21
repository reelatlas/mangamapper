// RM81 wave 2 (2026-12-20): one runner for every series' package (kit B63: one script, one hash; P2: each table
// through its one writer). Wave 1 copied this plumbing into seven apply scripts; wave 2's packages are a rulings file
// each (the curated maps, P10) and a few lines that hand them here.
// What it adds over wave 1's scripts, each from a trap that wave paid for (WAVE2-RECOVERY.md) or from RM101:
// - THE EDGES ARE READ FROM THE PACKAGE'S OWN ROWS (RM101, A10 and A47 of 2026-12-20): the chapter rows a package
//   writes are handed to the anchor writer (ResearchOptions.rows), so a START or an END is judged against the list
//   that lands with it, never against the rows it replaces.
// - EVERY NEW SENTENCE IS READ THROUGH THE WALK FIRST (lib/coverage.ts#spanReadings): a chapter the rows call a part
//   and the walk reads whole (or the reverse) is a refusal, printed with the words the walk read. A share that closes
//   its chapter says so on its row mark (`closes`).
// - EVERY `old` IS THE DATABASE'S (stored.ts), never a verdict's value_stored: the writer holds each change to it.
//   --dry-run                     prints every plan, stored first, every refusal, one hash over the plans and the apply line
//   --apply --expect-plan H       writes, in order, only if the plans hash to H and nothing is refused or held
//   --after --dry-run | --apply   the continues released on the walk as it stands AFTER the package and its heal
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { db, finishRun, selectAll, startRun } from '../../lib/db';
import { boundsFor } from '../../lib/anchors';
import { readApplyFlags } from '../../lib/apply-flags';
import {
  annotationLines, applyNoteCorrections, applyResearchedPlan, deletionLines, firstPositionLines, movedToManual, noteCorrectionLines, planNoteCorrections, planResearchedChanges, readResearchInput,
  type AnchorClient, type AnchorDeletion, type AnchorWriteClient, type FirstPosition, type NewAnnotation, type NoteCorrection, type ResearchChange, type StoredNotes,
} from '../../lib/anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type AnnotationCorrection, type StoredAnnotation } from '../../lib/annotation-research-write';
import { applyContinueRulings, planContinueRulings, readContinueRulingInput, type ContinueRuling } from '../../lib/continues';
import { spanReadings } from '../../lib/coverage';
import type { EpisodeChapterExtent, EpisodeChapterStoryWeight, StoredEpisodeChapterRow } from '../../lib/episode-chapters';
import { applyPlan, planWrite, readStored, rowWords, type PositionClient, type PositionList } from '../../lib/episode-chapters-write';
import { edgeKey, edgeRowsOf } from '../../lib/episode-edges';
import { readFromOfVerdict } from '../../lib/read-from/from-verdict';
import { isAnnotationRetired } from '../../lib/rulings/retired-annotations';
import type { AnnotationKind } from '../../lib/annotations';

// ───────────────────────────── the verdict ─────────────────────────────
export type VSource = { url?: string; quote?: string; shows?: string; lineage?: string };
export type VRuling = { ask: number; rule: string; verdict: string; value_stored: unknown; value_after: unknown; reason_after: string; finding?: string; sources: VSource[] };
export type VRepair = { episode: number; field: string; old: unknown; new: unknown; why: string; sources: (VSource | string)[] };
export type Verdict = { path: string; rulings: VRuling[]; repairs: VRepair[] };
export const readVerdict = (path: string): Verdict => ({ path, ...(JSON.parse(readFileSync(path, 'utf8')) as { rulings: VRuling[]; repairs: VRepair[] }) });
/** the sources a list rests on: the verdict's, for the asks and the repairs (by episode) named; never typed again */
export const sourcesOf = (v: Verdict, o: { asks?: number[]; repairs?: number[] }): unknown[] => {
  const out: unknown[] = [];
  for (const n of o.asks ?? []) { const r = v.rulings.find((x) => x.ask === n); if (!r) throw new Error(`${v.path}: no ask ${n}`); out.push(...(r.sources ?? [])); }
  for (const ep of o.repairs ?? []) { const rs = v.repairs.filter((x) => x.episode === ep); if (!rs.length) throw new Error(`${v.path}: no repair on ep ${ep}`); for (const r of rs) out.push(...(r.sources ?? [])); }
  const seen = new Set<string>();
  return out.filter((s) => { const k = typeof s === 'string' ? s : JSON.stringify([(s as VSource).url, (s as VSource).quote]); if (seen.has(k)) return false; seen.add(k); return true; });
};

// ───────────────────────────── the rows of a sentence ─────────────────────────────
/** what a share is, where it is not a plain part read in story order. `closes`: the share finishes its chapter (the
 *  walk must read it so). `extent`: moved_scene for a piece told out of its place (a far-earlier opener, A12; a later
 *  scene pulled forward, call 3 of RM81 wave 2). `reshown`: shown before (the episode named). `glimpse`: carries no story */
export type Mark = { extent?: EpisodeChapterExtent; closes?: boolean; reshown?: number | true; glimpse?: boolean; note?: string };
export const partsOf = (sentence: string): string[] => {
  const out: string[] = []; let depth = 0, cur = '';
  for (const ch of sentence) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  return cur.trim() ? [...out, cur.trim()] : out;
};
/** the page ranges a share's words state: "p.1, 4-5, 8-9" → [[1,1],[4,5],[8,9]]; "p.10 onward" → [[10,null]]; none → [] */
export const pagesOf = (words: string): [number, number | null][] => {
  const m = /\bpp?\.?\s*(\d+(?:\s*[-–]\s*\d+)?(?:\s*,\s*\d+(?:\s*[-–]\s*\d+)?)*)(\s*(?:onward|on\b|to the end))?/i.exec(words);
  if (!m) return [];
  const out = m[1].split(',').map((x) => { const [a, b] = x.split(/[-–]/).map((n) => Number(n.trim())); return [a, b ?? a] as [number, number | null]; });
  if (m[2] && out.length) out[out.length - 1][1] = null;
  return out;
};
export const makeRows = (series: string, verdict: string) =>
  /** one episode's rows from its sentence: a bare number or a range is whole; a share (words in parentheses) is a part
   *  unless its mark says otherwise, one row a page range, the share's words its note */
  (episode: number, sentence: string, marks: Readonly<Record<number, Mark>> = {}): StoredEpisodeChapterRow[] => {
    const rows: StoredEpisodeChapterRow[] = [];
    const push = (chapter: number, extent: EpisodeChapterExtent, pages: [number, number | null] | null, mark: Mark | undefined, note: string | null) => {
      const weight: EpisodeChapterStoryWeight | null = mark?.glimpse ? 'glimpse' : null;
      rows.push({ series_id: series, episode, watch_position: null, seq: rows.length + 1, work: null, volume: null, chapter, extent, story_weight: weight, pages_from: pages?.[0] ?? null, pages_to: pages?.[1] ?? null, reshown: !!mark?.reshown, first_episode: typeof mark?.reshown === 'number' ? mark.reshown : null, note: mark?.note ?? note, written_by: 'manual', source_kind: null, certainty: 'researched', verdict });
    };
    for (const p of partsOf(sentence)) {
      const m = /^(\d+(?:\.\d+)?)(?:\s*[-–]\s*(\d+))?(?:\s*\((.+)\))?$/.exec(p);
      if (!m) throw new Error(`${series} ep ${episode}: "${p}" is not a chapter, a range or a share`);
      if (m[2]) { if (m[3]) throw new Error(`${series} ep ${episode}: "${p}" puts words on a range; name each chapter`); for (let c = Number(m[1]); c <= Number(m[2]); c++) push(c, marks[c]?.extent ?? 'whole', null, marks[c], null); continue; }
      const c = Number(m[1]), mark = marks[c];
      if (!m[3]) { push(c, mark?.extent ?? 'whole', null, mark, null); continue; }
      const pages = pagesOf(m[3]);
      const extent = mark?.extent ?? 'partially_adapted';
      if (pages.length) for (const pg of pages) push(c, extent, pg, mark, m[3]); else push(c, extent, null, mark, m[3]);
    }
    for (const c of Object.keys(marks)) if (!rows.some((r) => r.chapter === Number(c))) throw new Error(`${series} ep ${episode}: a mark names ch ${c}, which the sentence "${sentence}" does not hold`);
    return rows;
  };

// ───────────────────────────── the package ─────────────────────────────
/** `verdict`: the verdict file this list's sources are read from, where a package draws on more than one (else the package's) */
export type W2List = { episode: number; sentence: string; marks?: Readonly<Record<number, Mark>>; rows: StoredEpisodeChapterRow[]; sources: unknown[]; verdict?: string };
export type W2Package = {
  series: string; name: string; verdict: string;
  /** appended to the note of every position the plan changes (after ' | ') */
  note?: string;
  changes?: ResearchChange[]; firsts?: FirstPosition[]; annotations?: NewAnnotation[]; deletions?: AnchorDeletion[];
  corrections?: AnnotationCorrection[]; noteCorrections?: NoteCorrection[];
  lists?: W2List[];
  /** released on today's walk, before the positions move */
  continues?: ContinueRuling[];
  /** released on the walk as it stands after the package and its heal (--after) */
  continuesAfter?: ContinueRuling[];
  /** A45 entries the package rests on (lib/rulings/retired-annotations.ts, the same commit; the heal removes the rows) */
  retired?: { episode: number; kind: AnnotationKind }[];
  /** any other map edit the package rests on, read back by the rulings file itself (a T6 pin, a standing annotation) */
  rests?: { label: string; holds: boolean }[];
  /** ruled types the plan reads in place of the stored ones (a T6 pin of the same commit, written by assert-overrides) */
  types?: Readonly<Record<number, string>>;
};
/** a position's changes, each held to the stored value read from stored.ts */
export const position = (series: string, episode: number, why: string, f: { start?: [string | null, string]; end?: [string | null, string]; sentence?: [string | null, string] }): ResearchChange[] => [
  ...(f.end ? [{ series_id: series, episode, field: 'end_chapter' as const, old: f.end[0], new: f.end[1], why }] : []),
  ...(f.start ? [{ series_id: series, episode, field: 'start_chapter' as const, old: f.start[0], new: f.start[1], why }] : []),
  ...(f.sentence ? [{ series_id: series, episode, field: 'chapters_adapted' as const, old: f.sentence[0], new: f.sentence[1], why }] : []),
];

const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const say = (s = '') => console.log(s);
type Mode = { mode: 'dry' | 'apply'; after: boolean; expectPlan?: string } | { refused: string };
/** --dry-run, or --apply --expect-plan H, with --after either way (the shared rules: lib/apply-flags.ts; a plan hash
 * is twelve hex digits there, where this copy took any word) */
function readMode(argv: readonly string[]): Mode {
  const after = argv.includes('--after');
  const f = readApplyFlags(argv, { '--expect-plan': 'hash' }, { both: 'exactly one of --dry-run and --apply', missing: '--apply needs --expect-plan H from the dry run' });
  if ('refused' in f) return f;
  return f.mode === 'dry' ? { mode: 'dry', after } : { mode: 'apply', after, expectPlan: f.expect['--expect-plan'] };
}

/** the walk's reading of each new sentence against the rows written with it: one line a share, and the faults */
export function walkFaults(lists: readonly W2List[]): { lines: string[]; faults: string[] } {
  const lines: string[] = [], faults: string[] = [];
  for (const l of lists) {
    const read = spanReadings(l.sentence);
    const chapters = [...new Set(l.rows.map((r) => Number(r.chapter)))];
    for (const c of chapters) {
      const rs = l.rows.filter((r) => Number(r.chapter) === c), mark = l.marks?.[c];
      const story = rs.some((r) => !r.reshown && r.story_weight !== 'glimpse' && r.extent !== 'moved_scene');
      const rowsFinish = rs.some((r) => !r.reshown && r.story_weight !== 'glimpse' && (r.extent === 'whole' || r.extent === 'shortened')) || !!mark?.closes;
      const w = read.get(c);
      const walkFinishes = !!w && (w.touch === 'whole' || (w.touch === 'part' && w.closes));
      const plain = rs.every((r) => r.extent === 'whole' && !r.reshown && r.note == null);
      if (!plain) lines.push(`  ep ${l.episode} ch ${c}: rows ${rs.map(rowWords).join(' + ')}${mark?.closes ? ' (closes the chapter)' : ''}; the walk reads ${w ? `${w.touch}${w.closes ? ', closing' : ''} from ${q(w.segment)}` : 'nothing'}`);
      if (walkFinishes !== rowsFinish) faults.push(`ep ${l.episode} ch ${c}: the rows ${rowsFinish ? 'finish' : 'do not finish'} the chapter and the walk reads it as ${w ? `${w.touch}${w.closes ? ', closing' : ''}` : 'absent'} from ${q(w?.segment)}; word the share so the walk reads what the rows say`);
      if (!story && w && w.touch !== 'never' && !(w.touch === 'part' && !w.closes)) faults.push(`ep ${l.episode} ch ${c}: a re-shown piece, a moved scene or a glimpse that the walk reads as ${w.touch}`);
    }
  }
  return { lines, faults };
}

export async function runPackage(pkg: W2Package): Promise<void> {
  const S = pkg.series, NAME = `[rm81 w2 ${pkg.name}]`;
  const mode = readMode(process.argv);
  if ('refused' in mode) { console.error(`${NAME} refused: ${mode.refused}`); process.exitCode = 2; return; }
  const log = (s: string) => say(s);

  if (mode.after) {
    const rulings = pkg.continuesAfter ?? [];
    say(`${NAME} --after: ${rulings.length} continues released on the walk as it stands now — ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);
    const cin = await readContinueRulingInput(selectAll, [S]);
    const cplan = planContinueRulings(cin, rulings);
    for (const c of rulings) {
      const row = cin.rows.find((r) => r.episode === c.episode), walk = cin.walks.get(`${S}#${c.episode}`);
      say(`  ep ${c.episode} — stored: ${row?.continue_chapter ?? 'null'} [${row?.continue_kind ?? 'no kind'}] source ${row?.continue_source ?? 'null'}, note ${q(row?.continue_note)}`);
      say(`    the walk today: ${walk ? `${walk.value} [${walk.kind}]${walk.stored ? '' : ' (END + 1, nothing stored)'}, note ${q(walk.note)}` : 'not walked'}`);
    }
    for (const p of cplan.positions) say(`  -> ${p.action.toUpperCase()} ep ${p.episode}: ${Object.entries(p.set).map(([c, v]) => `${c} ${q(p.expect[c])} -> ${q(v)}`).join('; ')}; the next heal: ${p.afterHeal ? `${p.afterHeal.continue_chapter} [${p.afterHeal.continue_kind}] ${q(p.afterHeal.continue_note)}` : 'leaves it'}`);
    for (const s of cplan.standing) say(`  STANDS ${s}`);
    for (const r of cplan.refused) say(`  REFUSED ${r}`);
    say(`${NAME} --after plans ${cplan.changes} changes; ${cplan.refused.length} refused; plan ${cplan.hash}`);
    if (mode.mode === 'dry') { say(cplan.refused.length ? 'No apply line: a refusal stands.' : `Then: --after --apply --expect-plan ${cplan.hash}, and the heal`); return; }
    if (cplan.refused.length) throw new Error('a refusal stands; nothing written');
    if (cplan.hash !== mode.expectPlan) throw new Error(`the plan hashes ${cplan.hash}, the run expected ${mode.expectPlan}; nothing written`);
    await applyContinueRulings({ client: db as unknown as AnchorWriteClient, plan: cplan, expectChanges: cplan.changes, expectPlan: cplan.hash, log });
    say(`${NAME} --after written; next: npm run heal`);
    return;
  }

  say(`${NAME} ${mode.mode === 'dry' ? 'DRY RUN, nothing written' : 'APPLY'}`);
  let refused = 0;

  // 0. what the package rests on: map entries of the same commit
  if (pkg.retired?.length || pkg.rests?.length) say('\n0. the map entries the package rests on (written by the heal\'s assert-overrides)');
  for (const r of pkg.retired ?? []) { const held = isAnnotationRetired(S, r.episode, r.kind); if (!held) refused++; say(`  ep ${r.episode} ${r.kind}: ${held ? 'retired in the map (A45)' : 'THE MAP DOES NOT RETIRE IT YET'}`); }
  for (const r of pkg.rests ?? []) { if (!r.holds) refused++; say(`  ${r.label}: ${r.holds ? 'holds' : 'DOES NOT HOLD YET'}`); }

  // 1. the continues released on today's walk
  const cin = await readContinueRulingInput(selectAll, [S]);
  const cplan = planContinueRulings(cin, pkg.continues ?? []);
  if (pkg.continues?.length) {
    say('\n1. the continues (lib/continues.ts#planContinueRulings, on the walk as it stands today)');
    for (const c of pkg.continues) {
      const row = cin.rows.find((r) => r.episode === c.episode), walk = cin.walks.get(`${S}#${c.episode}`);
      say(`  ep ${c.episode} — stored: ${row?.continue_chapter ?? 'null'} [${row?.continue_kind ?? 'no kind'}] source ${row?.continue_source ?? 'null'}, note ${q(row?.continue_note)}`);
      say(`    the walk today: ${walk ? `${walk.value} [${walk.kind}]${walk.stored ? '' : ' (END + 1, nothing stored)'}` : 'not walked'}`);
    }
    for (const p of cplan.positions) say(`  -> ${p.action.toUpperCase()} ep ${p.episode}: ${Object.entries(p.set).map(([c, v]) => `${c} ${q(p.expect[c])} -> ${q(v)}`).join('; ')}`);
    for (const s of cplan.standing) say(`  STANDS ${s}`);
    for (const r of cplan.refused) say(`  REFUSED ${r}`);
    refused += cplan.refused.length;
  }

  // 2. the walk's reading of every new sentence, against the rows written with it
  const lists = pkg.lists ?? [];
  const wf = walkFaults(lists);
  say('\n2. each new list read through the walk (lib/coverage.ts#spanReadings) against its rows');
  for (const l of wf.lines) say(l);
  for (const f of wf.faults) say(`  REFUSED ${f}`);
  refused += wf.faults.length;
  // 3. the positions: annotations, first positions, changes, deletions, on the package's own rows (RM101)
  const input = await readResearchInput(selectAll, [S], boundsFor);
  // a list and its sentence are one fact: the list is of the sentence the plan leaves on the position (a change's, a
  // first position's, or the stored one where the package corrects the rows alone)
  for (const l of lists) {
    const c = [...(pkg.changes ?? [])].find((x) => x.episode === l.episode && x.field === 'chapters_adapted');
    const f = (pkg.firsts ?? []).find((x) => x.episode === l.episode);
    const words = c?.new ?? f?.sentence ?? input.anchors.find((x) => x.episode === l.episode)?.chapters_adapted ?? null;
    if (words !== l.sentence) { refused++; say(`  REFUSED ep ${l.episode}: the list is of ${q(l.sentence)} and the position's sentence is ${q(words)}`); }
    else if (!c && !f) say(`  ep ${l.episode}: the rows alone are corrected; the sentence stands as stored`);
  }

  const planned = pkg.types ? { ...input, types: input.types.map((x) => (x.series_id === S && pkg.types![x.number] ? { ...x, type: pkg.types![x.number] } : x)) } : input;
  const sentences = new Map(lists.map((l) => [edgeKey(S, l.episode), l.sentence] as [string, string | null]));
  const rowsOfPackage = edgeRowsOf(lists.flatMap((l) => l.rows), sentences);
  const plan = planResearchedChanges(planned, pkg.changes ?? [], { firsts: pkg.firsts, annotations: pkg.annotations, deletions: pkg.deletions, rows: rowsOfPackage, note: pkg.note ?? null });
  say('\n3. the positions (lib/anchor-research-write.ts#planResearchedChanges; the edges read from the rows of step 5)');
  for (const [ep, t] of Object.entries(pkg.types ?? {})) { const row = input.types.find((x) => x.number === Number(ep)); const on = row?.type === t; if (mode.mode === 'apply' && !on) refused++; say(`  ep ${ep} — stored: ${row?.type ?? 'no row'} → proposed: ${t}${on ? '' : ' (the row takes it at assert-overrides, before the apply)'}`); }
  for (const l of annotationLines(plan)) say(l);
  for (const l of firstPositionLines(plan)) say(l);
  for (const l of deletionLines(plan)) say(l);
  for (const p of plan.positions) {
    const a = input.anchors.find((x) => x.episode === p.episode);
    say(`  ep ${p.episode} — stored: ${p.type ?? 'no row'}; START ${a?.start_chapter ?? 'null'}, END ${a?.chapter ?? 'none'}, vol ${a?.volume ?? 'null'} [${a?.source ?? 'no position'}], ${q(a?.chapters_adapted)} → proposed: no type change`);
    for (const [c, v] of Object.entries(p.set)) if (String(p.expect[c]) !== String(v)) say(`    ${c}: ${q(p.expect[c])} -> ${q(v)}`);
    say(`    gates: ${p.gates.join('; ')}`);
    if (p.held.length) say(`    HELD: ${p.held.join('; ')}`);
  }
  for (const s of plan.standing) say(`  STANDS ${s}`);
  for (const r of plan.refused) say(`  REFUSED ${r}`);
  refused += plan.refused.length + [...plan.positions, ...plan.firsts, ...plan.annotations].filter((p) => p.held.length).length;

  // 4. annotation words corrected, and note words corrected
  const storedAnn = await selectAll<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.eq('series_id', S).order('episode'));
  const aplan = planAnnotationCorrections(storedAnn, pkg.corrections ?? []);
  const storedNotes = await selectAll<StoredNotes>('chapter_anchors', 'series_id, episode, note, continue_note, source, chapter, start_chapter, chapters_adapted, continue_chapter', (x) => x.eq('series_id', S).order('episode'));
  // a correction on a position the plan also changes is read against the row AS THE PLAN LEAVES IT (the package's note
  // appended, the tier moved, the new sentence and edges): the positions are written first, so that is what the
  // correction's compare-and-set meets (a correction held to today's note would match nothing and stop the run)
  const leftBy = new Map(plan.positions.map((p) => [edgeKey(p.series_id, p.episode), p.set as Record<string, unknown>]));
  const notesAsLeft = storedNotes.map((r) => {
    const set = leftBy.get(edgeKey(r.series_id, r.episode));
    if (!set) return r;
    const pick = <K extends keyof StoredNotes>(k: K): StoredNotes[K] => (k in set ? (set[k] as StoredNotes[K]) : r[k]);
    return { ...r, note: pick('note'), source: pick('source'), chapter: Number(pick('chapter')), start_chapter: pick('start_chapter') == null ? null : Number(pick('start_chapter')), chapters_adapted: pick('chapters_adapted') };
  });
  const nplan = planNoteCorrections(notesAsLeft, pkg.noteCorrections ?? [], new Set(plan.deletions.map((d) => edgeKey(d.series_id, d.episode))), movedToManual(plan));
  if (pkg.corrections?.length || pkg.noteCorrections?.length) {
    say('\n4. words corrected (lib/annotation-research-write.ts#planAnnotationCorrections, lib/anchor-research-write.ts#planNoteCorrections)');
    for (const p of aplan.positions) say(`  ep ${p.episode} ${p.kind}: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}; note ${q(p.expect.note)} -> ${q(p.set.note)}`);
    for (const s of aplan.standing) say(`  STANDS ${s}`);
    for (const r of aplan.refused) say(`  REFUSED ${r}`);
    for (const l of noteCorrectionLines(nplan)) say(l);
    refused += aplan.refused.length + nplan.refused.length;
  }

  // 5. the chapter rows and their sources
  const client = db as unknown as PositionClient;
  const rowsNow = await readStored(client, [S]);
  let unplaced = 0;
  const plists: PositionList[] = lists.map((l) => {
    const got = readFromOfVerdict(l.sources, { writtenBy: 'manual', verdict: l.verdict ?? pkg.verdict });
    for (const u of got.unplaced) { unplaced++; say(`  REFUSED ep ${l.episode} source ${u.index}: ${u.reason}`); }
    return { series_id: S, episode: l.episode, watch_position: null, rows: l.rows, read_from: got.entries };
  });
  const wplan = await planWrite(client, plists);
  say('\n5. the chapter rows (lib/episode-chapters-write.ts#planWrite)');
  for (const p of wplan.lists) {
    const now = rowsNow.filter((r) => r.episode === p.list.episode).sort((x, y) => x.seq - y.seq);
    say(`  ep ${p.list.episode}: ${p.kind}${p.p8 ? ' (P8)' : ''}`);
    say(`    stored: ${now.length ? now.map((r) => `${rowWords(r)} [${r.written_by}]`).join(' · ') : 'no rows'}`);
    say(`    ruled:  ${p.list.rows.map(rowWords).join(' · ')} [manual]`);
    say(`    sources: ${p.storedReadFrom.length} stored -> ${p.list.read_from!.length} (${p.list.read_from!.map((r) => `${r.site ?? `${r.kind}, no record`} ${r.tells ?? 'not said'}`).join(', ')})`);
  }
  for (const r of wplan.refusedByP8 ?? []) say(`  REFUSED P8 ${r.list.series_id} ep ${r.list.episode}`);
  for (const r of wplan.reshownOverAPart) say(`  REFUSED ${r}`);
  refused += unplaced + (wplan.refusedByP8?.length ?? 0) + wplan.reshownOverAPart.length;

  const hash = createHash('sha256').update([cplan.hash, plan.hash, aplan.hash, nplan.hash, wplan.hash, JSON.stringify(pkg.types ?? null)].join('|')).digest('hex').slice(0, 12);
  say(`\n${NAME} plans: continues ${cplan.changes} (${cplan.hash}); positions ${plan.changes} (${plan.hash}: ${plan.positions.length} changed, ${plan.firsts.length} first, ${plan.annotations.length} annotations, ${plan.deletions.length} deletions); corrections ${aplan.positions.length} (${aplan.hash}); notes ${nplan.positions.length} (${nplan.hash}); rows ${wplan.toWrite.rows} in ${wplan.toWrite.lists} lists (${wplan.hash}); ${refused} refused or held; package ${hash}`);
  if (pkg.continuesAfter?.length) say(`  after the apply and its heal: --after (${pkg.continuesAfter.length} continues released on the walk as it then stands)`);
  if (mode.mode === 'dry') { say(refused ? '\nNo apply line: a refusal or a hold stands.' : `\nTo write it: --apply --expect-plan ${hash}`); return; }
  if (refused) throw new Error(`${refused} refused or held; nothing written`);
  if (hash !== mode.expectPlan) throw new Error(`the package hashes ${hash}, the run expected ${mode.expectPlan}; dry-run again. Nothing written`);
  if (cplan.changes) await applyContinueRulings({ client: db as unknown as AnchorWriteClient, plan: cplan, expectChanges: cplan.changes, expectPlan: cplan.hash, log });
  if (plan.changes) await applyResearchedPlan({ client: db as unknown as AnchorClient, plan, expectChanges: plan.changes, expectPlan: plan.hash, log });
  if (aplan.positions.length) await applyAnnotationCorrections({ client: db as unknown as AnnotationClient, plan: aplan, log });
  if (nplan.positions.length) await applyNoteCorrections({ client: db as unknown as AnchorWriteClient, plan: nplan, log });
  if (wplan.toWrite.lists) await applyPlan({ client, plan: wplan, expectRows: wplan.toWrite.rows, expectLists: wplan.toWrite.lists, expectPlan: wplan.hash, replace: true, fetched: rowsNow.length, run: { start: () => startRun('resolve'), finish: finishRun }, log, note: `RM81 wave 2: ${S} rows`, name: `rm81 w2 ${pkg.name}` });
  say(`${NAME} written; next: npm run heal, then the census`);
}

export const main = (pkg: W2Package) => runPackage(pkg).then(() => process.exit(process.exitCode ?? 0)).catch((e) => { console.error(e); process.exit(1); });

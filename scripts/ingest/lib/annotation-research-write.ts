// The writer of a researched correction to a stored annotation's words (batch 26's follow-ups to wave 1, my rulings of
// 2026-12-16, call 47; P2). upsertAnnotation (lib/annotations.ts) is the one gate a new fact passes, and a same-kind
// upsert replaces the stored fact; what it cannot do is hold the replacement to the row a dry run read. This file plans
// and applies that, split as anchor-research-write.ts splits its plan and its apply:
// - THE PLAN (planAnnotationCorrections) is pure. A correction names the stored row by series, episode and kind, the
//   stored words of its note it corrects (`untrue`), the chapters it leaves (the stored chapters when they stand) and
//   the words that go IN PLACE of the untrue ones, every other character of the note kept as stored (R33, my ruling of
//   2026-12-20: words new evidence invalidates are not kept; where they came from is in the ruling's record, never the
//   note), never a whole-note write. The decision is anchor-research-write.ts#replacementOf, the one both correction
//   writers ask: `untrue` in the note exactly once, else refused naming the count (words found only in the chapters are
//   not in the note: the chapters are set as the correction names them). Refused, each by name: no row of that kind (a correction never mints a fact: a new one is
//   upsertAnnotation's), a ruling-origin row (the heal asserts it from lib/rulings/standing-annotations.ts on every run,
//   so it changes in its map entry), two stored rows of one key, `untrue` not in the note once, words that hold the
//   untrue words or a note that holds both (replacementOf), an empty correction, a second correction of one row, and a
//   new row the gate refuses (annotationProblem: a kind retired by A45, a shape rule). A row whose note no longer holds
//   `untrue`, already holds the words and has the chapters stands, so a second run plans nothing. The row's kind, basis and origin are never changed here: a kind
//   that must not stand is A45's retirement (lib/rulings/retired-annotations.ts), not a correction.
//   A correction whose words speak of the position's sentence, START, END or continue names them (`restsOn`, required: an
//   empty list is said, never defaulted); their values are read from the episode's chapter_anchors row (none: refused),
//   held in the hash, and checked at the apply by a guarding read of that row filtered on every one of them, just before
//   the annotation's own UPDATE. The two are two statements on two tables, so the guard narrows the window to the gap
//   between them; it cannot close it (that takes a transaction, which the client has not). Words that hold a '|' are
//   refused: the separator is the note's between rulings' clauses. annotationCorrectionLines prints each plan's stored
//   note and chapters and its planned ones.
// - THE APPLY (applyAnnotationCorrections) is a compare-and-set: one UPDATE a row whose WHERE holds its chapters and
//   note and its origin to the values the plan read (a NULL by IS), so a row changed since the dry run matches nothing and the run
//   stops, naming the planned-against values. The gate is asked again at the apply, with the retirements as they stand.
import { createHash } from 'node:crypto';
import { replacementOf, type RestsOn, type StoredNotes } from './anchor-research-write';
import { annotationProblem, type AnnotationKind, type AnnotationRow } from './annotations';

export type StoredAnnotation = Required<Pick<AnnotationRow, 'series_id' | 'episode' | 'kind'>> & { chapters: string | null; note: string | null; basis: AnnotationRow['basis']; origin: AnnotationRow['origin'] };
/** one correction: the row's key, the stored words of its note it replaces, the chapters it leaves, the words in their place, and the
 * episode's position values its words rest on (required; [] when they rest on none) */
export type AnnotationCorrection = { series_id: string; episode: number; kind: AnnotationKind; untrue: string; chapters: string | null; words: string; why: string; restsOn: readonly RestsOn[] };
export type CorrectionPosition = {
  series_id: string; episode: number; kind: AnnotationKind; why: string; row: AnnotationRow;
  set: { chapters: string | null; note: string }; expect: { chapters: string | null; note: string | null; origin: string };
  /** the episode's chapter_anchors values the words rest on, as read */
  rests: Record<string, unknown>;
};
export type CorrectionPlan = { positions: CorrectionPosition[]; standing: string[]; refused: string[]; hash: string };

const key = (sid: string, ep: number, kind: string) => `${sid}#${ep}#${kind}`;
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));

/** the corrections' plan: pure. `anchors` are the episodes' positions, read for the values a correction rests on */
export function planAnnotationCorrections(stored: readonly StoredAnnotation[], corrections: readonly AnnotationCorrection[], anchors: readonly StoredNotes[] = []): CorrectionPlan {
  const rows = new Map(stored.map((r) => [key(r.series_id, r.episode, r.kind), r]));
  const positionAt = new Map(anchors.map((a) => [`${a.series_id}#${a.episode}`, a]));
  const positions: CorrectionPosition[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Set<string>();
  const sorted = [...corrections].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || a.kind.localeCompare(b.kind));
  for (const c of sorted) {
    const at = `${c.series_id} ep ${c.episode} ${c.kind}`;
    const k = key(c.series_id, c.episode, c.kind);
    if (seen.has(k)) { refused.push(`${at}: corrected twice; one correction a row`); continue; }
    seen.add(k);
    if (!Array.isArray(c.restsOn)) { refused.push(`${at}: restsOn is required; an empty list says the words rest on no position value`); continue; }
    if (!c.words.trim() || !c.untrue.trim()) { refused.push(`${at}: a correction names the words it replaces and the words in their place`); continue; }
    if (c.words.includes('|')) { refused.push(`${at}: the words hold a '|', the clause separator between rulings' words`); continue; }
    const found = stored.filter((s) => key(s.series_id, s.episode, s.kind) === k);
    if (found.length > 1) { refused.push(`${at}: ${found.length} stored rows of one key; the reader is wrong, nothing is picked between them`); continue; }
    const r = rows.get(k);
    if (!r) { refused.push(`${at}: no stored row of that kind; a correction never mints a fact`); continue; }
    if (r.origin === 'ruling') { refused.push(`${at}: a ruling-origin row (lib/rulings/standing-annotations.ts, asserted by the heal on every run); it changes in its ruling's map entry, never here`); continue; }
    const pos = positionAt.get(`${c.series_id}#${c.episode}`);
    if (c.restsOn.length && !pos) { refused.push(`${at}: its words rest on ${c.restsOn.join(', ')}, and the episode has no chapter_anchors position to hold them`); continue; }
    const rests: Record<string, unknown> = Object.fromEntries(c.restsOn.map((f) => [f, pos?.[f] ?? null]));
    // R33: untrue words in the note are replaced there. Untrue words only in the row's chapters are corrected by the
    // chapters the correction names; nothing in the note was untrue, so its words join the note after ' | ' as a new fact
    // (my ruling of 2026-12-20; the session's reading at the merge: the chapters were the untrue words, not the note)
    const inChaptersOnly = !(r.note ?? '').includes(c.untrue) && (r.chapters ?? '').includes(c.untrue);
    if (inChaptersOnly) {
      const w = c.words.trim();
      if (c.chapters === r.chapters) { refused.push(`${at}: the untrue words ${q(c.untrue)} are the row's chapters, and the correction leaves them as they are`); continue; }
      const note = r.note && r.note.includes(w) ? r.note : r.note ? `${r.note} | ${w}` : w;
      const row: AnnotationRow = { series_id: r.series_id, episode: r.episode, kind: r.kind, chapters: c.chapters, note, basis: r.basis ?? null, origin: r.origin ?? 'research' };
      const problem = annotationProblem(row);
      if (problem) { refused.push(`${at}: ${problem}`); continue; }
      positions.push({ series_id: r.series_id, episode: r.episode, kind: r.kind, why: c.why, row, set: { chapters: c.chapters, note }, expect: { chapters: r.chapters, note: r.note, origin: r.origin ?? 'research' }, rests });
      continue;
    }
    const r33 = replacementOf(r.note, c.untrue, c.words);
    if ('stands' in r33 && r.chapters === c.chapters) { standing.push(`${at}: ${r33.stands}, and the chapters`); continue; }
    if ('stands' in r33) { refused.push(`${at}: the stored note does not hold ${q(c.untrue)} today (found 0 times; it carries the words, and its chapters are ${q(r.chapters)}, not ${q(c.chapters)}); read it again`); continue; }
    if ('refused' in r33) { refused.push(`${at}: ${r33.refused}`); continue; }
    const note = r33.note;
    const row: AnnotationRow = { series_id: r.series_id, episode: r.episode, kind: r.kind, chapters: c.chapters, note, basis: r.basis ?? null, origin: r.origin ?? 'research' };
    const problem = annotationProblem(row);
    if (problem) { refused.push(`${at}: ${problem}`); continue; }
    positions.push({ series_id: r.series_id, episode: r.episode, kind: r.kind, why: c.why, row, set: { chapters: c.chapters, note }, expect: { chapters: r.chapters, note: r.note, origin: r.origin ?? 'research' }, rests });
  }
  const hash = createHash('sha256').update(JSON.stringify(positions.map((p) => ({ series_id: p.series_id, episode: p.episode, kind: p.kind, set: p.set, expect: p.expect, rests: p.rests })))).digest('hex').slice(0, 12);
  return { positions, standing, refused, hash };
}

/** the corrections' plan as printed: each row's stored chapters and note and its planned ones, then what stands and is refused */
export function annotationCorrectionLines(plan: CorrectionPlan): string[] {
  const out: string[] = [];
  for (const p of plan.positions) out.push(`  ${p.series_id} ep ${p.episode} ${p.kind}: chapters ${q(p.expect.chapters)} -> ${q(p.set.chapters)}`, `    stored:  ${q(p.expect.note)}`, `    planned: ${q(p.set.note)}`);
  for (const s of plan.standing) out.push(`  STANDS ${s}`);
  for (const r of plan.refused) out.push(`  REFUSED ${r}`);
  return out;
}

type Answer<T> = PromiseLike<{ data: T | null; error: { message: string } | null }>;
interface Filtered<T> { eq(column: string, value: unknown): Filtered<T>; is(column: string, value: null): Filtered<T>; select(columns: string): Answer<T[]> }
/** a read: filters, then awaited */
type Query<T> = { eq(column: string, value: unknown): Query<T>; is(column: string, value: null): Query<T> } & Answer<T[]>;
/** the part of a Supabase client the apply uses: the annotation's UPDATE, and the guarding read of its position */
export interface AnnotationClient {
  from(table: 'episode_annotations'): { update(set: Record<string, unknown>): Filtered<Record<string, unknown>> };
  from(table: 'chapter_anchors'): { select(columns: string): Query<Record<string, unknown>> };
}

/** the corrections: per row, the guarding read of the values its words rest on (when it names any), then one
 * compare-and-set UPDATE, in plan order; throws on a refusal, a gate's answer or a row that is not what the plan read */
export async function applyAnnotationCorrections(o: { client: AnnotationClient; plan: CorrectionPlan; log: (s: string) => void }): Promise<number> {
  if (o.plan.refused.length) throw new Error(`${o.plan.refused.length} annotation corrections refused: curate them and dry-run again. Nothing written`);
  let done = 0;
  for (const p of o.plan.positions) {
    const at = `${p.series_id} ep ${p.episode} ${p.kind}`;
    const problem = annotationProblem(p.row);
    if (problem) throw new Error(`${at}: ${problem}; ${done} written before it`);
    if (Object.keys(p.rests).length) {
      let g = o.client.from('chapter_anchors').select('series_id, episode').eq('series_id', p.series_id).eq('episode', p.episode);
      for (const [c, v] of Object.entries(p.rests)) g = v === null ? g.is(c, null) : g.eq(c, v);
      const { data, error } = await g;
      if (error) throw new Error(`${at}: ${error.message}; ${done} written before it`);
      if (!data || data.length !== 1) throw new Error(`${at}: its position is not what the plan read (rests on ${JSON.stringify(p.rests)}). Nothing written there; ${done} written before it`);
    }
    let f = o.client.from('episode_annotations').update(p.set).eq('series_id', p.series_id).eq('episode', p.episode).eq('kind', p.kind);
    for (const [c, v] of Object.entries(p.expect)) f = v === null ? f.is(c, null) : f.eq(c, v);
    const { data, error } = await f.select('series_id, episode, kind');
    if (error) throw new Error(`${at}: ${error.message}; ${done} written before it`);
    if (!data || data.length !== 1) throw new Error(`${at}: the row is not what the plan read (planned against ${JSON.stringify(p.expect)}). Nothing written there; ${done} written before it`);
    done++;
    o.log(`  corrected ${at}`);
  }
  return done;
}

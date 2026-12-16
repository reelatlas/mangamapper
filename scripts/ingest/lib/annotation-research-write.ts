// The writer of a researched correction to a stored annotation's words (batch 26's follow-ups to wave 1, my rulings of
// 2026-12-16, call 47; P2). upsertAnnotation (lib/annotations.ts) is the one gate a new fact passes, and a same-kind
// upsert replaces the stored fact; what it cannot do is hold the replacement to the row a dry run read. This file plans
// and applies that, split as anchor-research-write.ts splits its plan and its apply:
// - THE PLAN (planAnnotationCorrections) is pure. A correction names the stored row by series, episode and kind, the
//   stored words it corrects (`untrue`, read in the row's chapters or its note), the chapters it leaves (the stored
//   chapters when they stand) and the words it appends to the note after ' | ', never over it (the stored note keeps
//   earlier rulings' words). Refused, each by name: no row of that kind (a correction never mints a fact: a new one is
//   upsertAnnotation's), a ruling-origin row (the heal asserts it from lib/rulings/standing-annotations.ts on every run,
//   so it changes in its map entry), two stored rows of one key, `untrue` no longer in the row, an empty append, a second
//   correction of one row, and a new row the gate refuses (annotationProblem: a kind retired by A45, a shape rule). A row that already carries the words and
//   the chapters stands, so a second run plans nothing. The row's kind, basis and origin are never changed here: a kind
//   that must not stand is A45's retirement (lib/rulings/retired-annotations.ts), not a correction.
// - THE APPLY (applyAnnotationCorrections) is a compare-and-set: one UPDATE a row whose WHERE holds its chapters and
//   note and its origin to the values the plan read (a NULL by IS), so a row changed since the dry run matches nothing and the run
//   stops, naming the planned-against values. The gate is asked again at the apply, with the retirements as they stand.
import { createHash } from 'node:crypto';
import { appendClause, noteClauses } from './anchor-research-write';
import { annotationProblem, type AnnotationKind, type AnnotationRow } from './annotations';

export type StoredAnnotation = Required<Pick<AnnotationRow, 'series_id' | 'episode' | 'kind'>> & { chapters: string | null; note: string | null; basis: AnnotationRow['basis']; origin: AnnotationRow['origin'] };
/** one correction: the row's key, the stored words it corrects, the chapters it leaves, the words it appends */
export type AnnotationCorrection = { series_id: string; episode: number; kind: AnnotationKind; untrue: string; chapters: string | null; words: string; why: string };
export type CorrectionPosition = { series_id: string; episode: number; kind: AnnotationKind; why: string; row: AnnotationRow; set: { chapters: string | null; note: string }; expect: { chapters: string | null; note: string | null; origin: string } };
export type CorrectionPlan = { positions: CorrectionPosition[]; standing: string[]; refused: string[]; hash: string };

const key = (sid: string, ep: number, kind: string) => `${sid}#${ep}#${kind}`;
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));

/** the corrections' plan: pure */
export function planAnnotationCorrections(stored: readonly StoredAnnotation[], corrections: readonly AnnotationCorrection[]): CorrectionPlan {
  const rows = new Map(stored.map((r) => [key(r.series_id, r.episode, r.kind), r]));
  const positions: CorrectionPosition[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Set<string>();
  const sorted = [...corrections].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || a.kind.localeCompare(b.kind));
  for (const c of sorted) {
    const at = `${c.series_id} ep ${c.episode} ${c.kind}`;
    const k = key(c.series_id, c.episode, c.kind);
    if (seen.has(k)) { refused.push(`${at}: corrected twice; one correction a row`); continue; }
    seen.add(k);
    if (!c.words.trim() || !c.untrue.trim()) { refused.push(`${at}: a correction names the words it corrects and the words it appends`); continue; }
    const found = stored.filter((s) => key(s.series_id, s.episode, s.kind) === k);
    if (found.length > 1) { refused.push(`${at}: ${found.length} stored rows of one key; the reader is wrong, nothing is picked between them`); continue; }
    const r = rows.get(k);
    if (!r) { refused.push(`${at}: no stored row of that kind; a correction never mints a fact`); continue; }
    if (r.origin === 'ruling') { refused.push(`${at}: a ruling-origin row (lib/rulings/standing-annotations.ts, asserted by the heal on every run); it changes in its ruling's map entry, never here`); continue; }
    const carried = noteClauses(r.note).includes(c.words.trim());
    if (carried && r.chapters === c.chapters) { standing.push(`${at}: already carries the words and the chapters`); continue; }
    if (!(r.chapters ?? '').includes(c.untrue) && !(r.note ?? '').includes(c.untrue)) { refused.push(`${at}: the stored row does not hold ${q(c.untrue)} today; read it again`); continue; }
    const note = carried ? (r.note as string) : appendClause(r.note, c.words);
    const row: AnnotationRow = { series_id: r.series_id, episode: r.episode, kind: r.kind, chapters: c.chapters, note, basis: r.basis ?? null, origin: r.origin ?? 'research' };
    const problem = annotationProblem(row);
    if (problem) { refused.push(`${at}: ${problem}`); continue; }
    positions.push({ series_id: r.series_id, episode: r.episode, kind: r.kind, why: c.why, row, set: { chapters: c.chapters, note }, expect: { chapters: r.chapters, note: r.note, origin: r.origin ?? 'research' } });
  }
  const hash = createHash('sha256').update(JSON.stringify(positions.map((p) => ({ series_id: p.series_id, episode: p.episode, kind: p.kind, set: p.set, expect: p.expect })))).digest('hex').slice(0, 12);
  return { positions, standing, refused, hash };
}

type Answer<T> = PromiseLike<{ data: T | null; error: { message: string } | null }>;
interface Filtered<T> { eq(column: string, value: unknown): Filtered<T>; is(column: string, value: null): Filtered<T>; select(columns: string): Answer<T[]> }
/** the part of a Supabase client the apply uses */
export interface AnnotationClient { from(table: 'episode_annotations'): { update(set: Record<string, unknown>): Filtered<Record<string, unknown>> } }

/** the corrections: one compare-and-set UPDATE a row, in plan order; throws on a refusal, a gate's answer or a row
 * that is not what the plan read */
export async function applyAnnotationCorrections(o: { client: AnnotationClient; plan: CorrectionPlan; log: (s: string) => void }): Promise<number> {
  if (o.plan.refused.length) throw new Error(`${o.plan.refused.length} annotation corrections refused: curate them and dry-run again. Nothing written`);
  let done = 0;
  for (const p of o.plan.positions) {
    const at = `${p.series_id} ep ${p.episode} ${p.kind}`;
    const problem = annotationProblem(p.row);
    if (problem) throw new Error(`${at}: ${problem}; ${done} written before it`);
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

// C7 — continue provenance (2026-08-27, the parity-healer gap found closing
// batch 19 wave 2). continue_chapter / continue_kind / continue_note are
// CURATED when an apply script or a ruling wrote them; the healer (then the
// parity healer, history/heal-parity-continues.ts; since 2026-09-07 the
// coverage healer, heal-coverage-continues.ts) fills ABSENT metadata and re-derives only what it wrote itself. Before
// this, nothing on the row said "curated" and the healer converted three
// just-applied continues (tokyo-mew-mew 28, eyeshield-21 43, project-arms
// 43) on the same pass. `continue_source` is the marker:
//   manual — an apply / ruling (never overwritten; the healer may stamp a
//            missing kind only)
//   healer — heal-coverage-continues' own C2 walk (re-derived freely)
//   source — afg-continua's parsed continue-from (re-derived by the source)
// Pure predicates here; the DB write helper is what every apply uses so the
// marker can never be forgotten (P2).
import { createHash } from 'node:crypto';
import { isParallelSeries } from './rulings/source-relations';
import { ANCHOR_SUPPRESSED } from './rulings/anchor-suppressed';
import { seriesHasInstrument, sourceKindOf } from './rulings/source-kinds';
import { buildCoverage, continueAgrees, kindFor, STORED_CONTINUE_KINDS, walkContinue, type CoverageAnchor, type CoverageAnnotation, type StoredContinueKind, type WalkResult } from './coverage';
import { casFilters, type AnchorWriteClient, type Reader } from './anchor-research-write';

export type ContinueSource = 'manual' | 'healer' | 'source';

export type ContinueRow = { continue_chapter?: number | null; continue_kind?: string | null; continue_note?: string | null; continue_source?: ContinueSource | string | null };

/** The healer's own note shapes of 2026-08-25 to 2026-12-13 — used by the migration backfill and the audit's outcome check
 * (C7). Since 2026-12-13 the healer writes the ruled note (lib/coverage.ts#continueNote), which carries no prefix: a
 * stored note still in one of these shapes is recognized until the healer re-derives it. */
export const HEALER_NOTE_PREFIXES = ['parity with anime (Sean C2', 'C3 (Sean 2026-08-25):', 'C2 walk (2026-09-07)'] as const;
export const isHealerNote = (note: string | null | undefined): boolean => HEALER_NOTE_PREFIXES.some((p) => String(note ?? '').startsWith(p));

/** C7: a stored continue the healer must not overwrite (it may stamp an absent kind). */
export const isCuratedContinue = (r: ContinueRow): boolean => r.continue_chapter != null && r.continue_source === 'manual';

/** The C7 outcome the audit lists: a curated continue whose note is the healer's — the healer wrote over it. */
export const curatedOverwritten = (r: ContinueRow): boolean => isCuratedContinue(r) && isHealerNote(r.continue_note);

/** A stored continue no writer claimed — every writer must set the marker (P2). */
export const continueUnprovenanced = (r: ContinueRow): boolean => r.continue_chapter != null && !r.continue_source;

/** C6 (amended 2026-12-13): a stored continue names the walk's reason — open | walk | post_series ('parity' / 'unseen'
 * retired 2026-09-07; 'hole' retired 2026-12-13, read on a stored row, never written) */
export type { StoredContinueKind } from './coverage';
/** 'hole' / 'parity' / 'unseen' stay in the TYPE so the history scripts that once wrote them still compile; the writer refuses them at runtime */
export type CuratedContinue = { chapter: number; kind: StoredContinueKind | 'hole' | 'parity' | 'unseen'; note: string };
/** the kinds retired 2026-09-07, which the retired-kind healer restamps (restampedKind); 'hole' is not among them: a hole
 * value is the old rule's value, so its row is re-derived whole (heal-coverage-continues), never restamped */
export const RETIRED_CONTINUE_KINDS: ReadonlySet<string> = new Set(['parity', 'unseen']);
/** every kind a writer refuses (C6, amended 2026-12-13) */
export const UNWRITTEN_CONTINUE_KINDS: ReadonlySet<string> = new Set([...RETIRED_CONTINUE_KINDS, 'hole']);

/**
 * C6 (amended 2026-09-07), RM58 fix 9: the kind a stored row with a RETIRED kind is brought to, or null when the row is
 * not this rule's to change. A curated row (C7: 'manual' or 'source') stands for the facts its note carries, and C6
 * names its kind `walk`; its value and note are kept. A healer row is not restamped here: heal-coverage-continues
 * re-derives it whole (value, kind, note), and a row it skips (a loose series, A40; no instrument, T25) is left and
 * listed, since a kind with no walk behind it would be a guess (P6). The coverage healer runs first, so a curated row
 * whose value agrees with the walk already has the walk's exact kind.
 */
export function restampedKind(r: ContinueRow): StoredContinueKind | null {
  if (!r.continue_kind || !RETIRED_CONTINUE_KINDS.has(r.continue_kind)) return null;
  if (r.continue_chapter == null) return null;
  return r.continue_source === 'manual' || r.continue_source === 'source' ? 'walk' : null;
}

/** The one way an apply writes a continue: value + kind + note + the 'manual' marker. */
export async function writeCuratedContinue(seriesId: string, episode: number, c: CuratedContinue): Promise<void> {
  if (isParallelSeries(seriesId)) throw new Error(`continue ${seriesId} ep${episode}: a parallel series has no continue point — the manga_only arc is the tail (A46)`);
  if (UNWRITTEN_CONTINUE_KINDS.has(c.kind)) throw new Error(`continue ${seriesId} ep${episode}: kind '${c.kind}' is retired (C6, amended 2026-12-13 — the walk names open | walk | post_series)`);
  const { db } = await import('./db'); // lazy: the predicates above stay pure
  const { error } = await db.from('chapter_anchors').update({ continue_chapter: c.chapter, continue_kind: c.kind, continue_note: c.note.slice(0, 600), continue_source: 'manual' }).eq('series_id', seriesId).eq('episode', episode);
  if (error) throw new Error(`continue ${seriesId} ep${episode}: ${error.message}`);
}

// CONTINUE RULINGS (batch 26 wave 5, my ruling of 2026-12-16, call 57; P2): a curated continue ruled wrong is answered
// one of two ways, and what decides between them is here, where a test reaches it, never in a batch's script.
// - A RELEASE (C5: "the healer derives the value; the apply writes a curated continue only where the verdict carries
//   page-level facts the walk cannot see"): where the ruled value IS the walk's value today, the row stops being
//   curated. The release writes one column, continue_source 'manual' → 'healer', and nothing else: the healer owns
//   continues and the apply writes facts (apply-batch's trap), so the value, kind and note stay as read until the
//   coverage healer's next run re-derives them (a value, kind and the ruled note; or all four cleared where the walk
//   stores nothing, the display deriving END + 1). Between the two the row is a healer row off the walk, which
//   continue_offwalk_healer lists ("run heal-coverage-continues"), apply-batch's step 6; it is never listed by
//   continue_source_without_kind (its kind stays), continue_provenance_missing (its source is set) or ruling_violation
//   (curatedOverwritten reads manual rows only). Refused: a ruled value the walk does not derive (that is a curated
//   continue, below), a row the healer does not walk (a loose series, A40; no instrument, T25; not an anchored canon or
//   mixed row: a release would leave it to no one), a row whose stored kind is empty (it would list under
//   continue_source_without_kind), and an afg-continua row (continue_source 'source', its source's, C7).
// - A CURATED CONTINUE (C7) where the ruled value disagrees with the walk on purpose: value, kind, note and 'manual',
//   as writeCuratedContinue writes them, with its checks (A46 on a parallel series; a retired kind, C6), and more: the
//   kind is a stored word of the labels registry (STORED_CONTINUE_KINDS; docs/labels.md ▸ Continue point) and fits the
//   value (open is the END itself, C1; walk and post_series lie past it; nothing sits below the END, C2); the note is
//   required (C6: a curated one stands for the facts its note carries), never opens with a healer prefix (the outcome
//   check curatedOverwritten reads it as overwritten, apply-batch's trap) and is not the walk's own note; and a value the
//   walk derives today is refused (a curated value that merely restates the walk is dead weight: release it).
// Both are held to the row as read: the plan names every column the ruling rests on (the sentence, START, END and the
// continue's chapter, kind, note and source), the apply's one UPDATE a position holds them all in its WHERE
// (anchor-research-write.ts#casFilters, a NULL by IS), so a row changed since the dry run matches nothing and the run
// stops. Each ruling names the curated value it read (`was`): a stored value that is not it refuses the ruling. The
// plan says, for each position, what the row holds after the apply, what the healer writes on its next run, and which
// of the census classes above list it in between.
export type ContinueRulingRow = {
  series_id: string; episode: number; chapter: number; start_chapter: number | null; chapters_adapted: string | null;
  continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null;
};
/** the columns a continue ruling is held to: the sentence, START and END its reason rests on, and the continue as read */
export const CONTINUE_RULING_COLUMNS = ['chapters_adapted', 'start_chapter', 'chapter', 'continue_chapter', 'continue_kind', 'continue_note', 'continue_source'] as const;
/** the row stops being curated: the ruled value is the walk's */
export type ContinueRelease = { action: 'release'; series_id: string; episode: number; was: number; ruled: number; why: string };
/** a curated continue at a value the walk does not derive */
export type ContinueCurate = { action: 'curate'; series_id: string; episode: number; was: number | null; chapter: number; kind: StoredContinueKind; note: string; why: string };
export type ContinueRuling = ContinueRelease | ContinueCurate;
/** what the coverage healer writes on a non-curated row for its walk (heal-coverage-continues.ts: the write, or the clear
 * where the walk stores nothing) */
export type HealerContinue = { continue_chapter: number | null; continue_kind: StoredContinueKind | null; continue_note: string | null; continue_source: 'healer' | null };
export const healerContinueFor = (w: WalkResult): HealerContinue =>
  w.stored ? { continue_chapter: w.value, continue_kind: kindFor(w), continue_note: w.note || null, continue_source: 'healer' } : { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null };
/** the walk as the plan prints it */
export type WalkToday = Pick<WalkResult, 'value' | 'kind' | 'stored' | 'note'>;
export type ContinueRulingPosition = {
  action: ContinueRuling['action']; series_id: string; episode: number; why: string;
  set: Record<string, unknown>; expect: Record<string, unknown>;
  /** the row's continue after the apply */
  after: HealerContinue | { continue_chapter: number; continue_kind: string; continue_note: string; continue_source: 'manual' };
  /** what the healer's next run writes: null when it leaves the row (a curated one) */
  afterHeal: HealerContinue | null;
  /** the census classes that list the row between the apply and the healer's next run, and after it */
  between: string[]; listedAfterHeal: string[];
  walk: WalkToday;
};
export type ContinueRulingPlan = { positions: ContinueRulingPosition[]; standing: string[]; refused: string[]; changes: number; hash: string };
export type ContinueRulingInput = { rows: readonly ContinueRulingRow[]; walks: ReadonlyMap<string, WalkResult>; types?: readonly { series_id: string; number: number; type: string | null }[] };

const rkey = (sid: string, ep: number) => `${sid}#${ep}`;
const rq = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
/** a healer row as the census reads it (audit-ui-truth.ts, continue_offwalk_healer): listed unless value, kind and (where
 * the walk stores one) note agree with the walk */
const healerRowOffWalk = (c: Pick<HealerContinue, 'continue_chapter' | 'continue_kind' | 'continue_note'>, w: WalkResult): boolean =>
  !(continueAgrees({ episode: w.episode, chapter: null, start_chapter: null, chapters_adapted: null, ...c }, w) && (!w.stored || (c.continue_note ?? '') === w.note));

/** the plan: pure. Rulings in any order; positions come out by series, then episode */
export function planContinueRulings(input: ContinueRulingInput, rulings: readonly ContinueRuling[]): ContinueRulingPlan {
  const rows = new Map(input.rows.map((r) => [rkey(r.series_id, r.episode), r]));
  const positions: ContinueRulingPosition[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Set<string>();
  for (const r of [...rulings].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode)) {
    const at = `${r.series_id} ep ${r.episode}`;
    const k = rkey(r.series_id, r.episode);
    if (seen.has(k)) { refused.push(`${at}: ruled twice; one answer a continue`); continue; }
    seen.add(k);
    const row = rows.get(k);
    if (!row) { refused.push(`${at}: no chapter_anchors position today`); continue; }
    const w = input.walks.get(k);
    if (!w) { refused.push(`${at}: the healer does not walk this row (a loose series, A40; no instrument, T25; not an anchored canon or mixed row)`); continue; }
    const walk: WalkToday = { value: w.value, kind: w.kind, stored: w.stored, note: w.note };
    const expect = Object.fromEntries(CONTINUE_RULING_COLUMNS.map((c) => [c, row[c] ?? null]));
    if (row.continue_source === 'source') { refused.push(`${at}: an afg-continua continue is its source's (C7); no ruling here moves it`); continue; }
    if (r.action === 'release') {
      if (!isCuratedContinue(row)) { standing.push(`${at}: not curated today (continue_source ${rq(row.continue_source)}); the healer owns it`); continue; }
      if (Number(row.continue_chapter) !== r.was) { refused.push(`${at}: stored continue ${row.continue_chapter}, the ruling was written against ${r.was}`); continue; }
      if (r.ruled !== w.value) { refused.push(`${at}: the walk says ${w.value} [${w.kind}] today, not the ruled ${r.ruled}; a release lands the walk's value, so this is a curated continue`); continue; }
      if (row.continue_kind == null) { refused.push(`${at}: the stored kind is empty; released, the row would list under continue_source_without_kind`); continue; }
      const after: HealerContinue = { continue_chapter: row.continue_chapter, continue_kind: row.continue_kind as StoredContinueKind, continue_note: row.continue_note, continue_source: 'healer' };
      const afterHeal = healerContinueFor(w);
      const between = healerRowOffWalk(after, w) ? [`continue_offwalk_healer (healer continue ${row.continue_chapter} [${row.continue_kind}]; the walk says ${w.stored ? `${w.value} [${w.kind}]` : 'END + 1 (nothing stored)'}): until the healer's next run`] : [];
      positions.push({ action: 'release', series_id: r.series_id, episode: r.episode, why: r.why, set: { continue_source: 'healer' }, expect, after, afterHeal, between, listedAfterHeal: [], walk });
      continue;
    }
    // a curated continue
    const note = r.note.trim();
    if (isParallelSeries(r.series_id)) { refused.push(`${at}: a parallel series has no continue point; the manga_only arc is the tail (A46)`); continue; }
    if (UNWRITTEN_CONTINUE_KINDS.has(r.kind) || !(STORED_CONTINUE_KINDS as readonly string[]).includes(r.kind)) { refused.push(`${at}: kind ${rq(r.kind)} is not a stored word (C6: open | walk | post_series; docs/labels.md)`); continue; }
    const end = Math.floor(Number(row.chapter));
    if (r.chapter < end) { refused.push(`${at}: ${r.chapter} sits below the END ${row.chapter}; the point flows forward (C2)`); continue; }
    if (r.kind === 'open' && r.chapter !== end) { refused.push(`${at}: kind open is the END itself (${end}, C1), not ${r.chapter}`); continue; }
    if (r.kind !== 'open' && r.chapter === end) { refused.push(`${at}: ${r.chapter} is the END; its kind is open (C1), not ${r.kind}`); continue; }
    if (!note) { refused.push(`${at}: a curated continue stands for the facts its note carries (C6); the note is empty`); continue; }
    if (isHealerNote(note)) { refused.push(`${at}: the note opens with a healer prefix; curatedOverwritten would list it as a ruling violation (C7)`); continue; }
    if (w.note && note === w.note) { refused.push(`${at}: the note is the walk's own; a curated note says what the walk cannot see`); continue; }
    if (r.chapter === w.value) { refused.push(`${at}: ${r.chapter} is the walk's value today; a curated value that restates the walk is dead weight: release it`); continue; }
    if (row.continue_chapter !== r.was && !(row.continue_chapter != null && r.was != null && Number(row.continue_chapter) === r.was)) { refused.push(`${at}: stored continue ${row.continue_chapter ?? 'null'}, the ruling was written against ${r.was ?? 'null'}`); continue; }
    const text = note.slice(0, 600);
    if (Number(row.continue_chapter) === r.chapter && row.continue_kind === r.kind && row.continue_note === text && row.continue_source === 'manual') { standing.push(`${at}: already the curated ${r.chapter} [${r.kind}] with its note`); continue; }
    const set = { continue_chapter: r.chapter, continue_kind: r.kind, continue_note: text, continue_source: 'manual' };
    const offwalk = `continue_offwalk_curated (the walk says ${w.value} [${w.kind}]; the healer never touches it), unless lib/rulings/curated-continues.ts rules it`;
    positions.push({ action: 'curate', series_id: r.series_id, episode: r.episode, why: r.why, set, expect, after: { continue_chapter: r.chapter, continue_kind: r.kind, continue_note: text, continue_source: 'manual' }, afterHeal: null, between: [offwalk], listedAfterHeal: [offwalk], walk });
  }
  const hash = createHash('sha256').update(JSON.stringify(positions.map((p) => ({ series_id: p.series_id, episode: p.episode, set: p.set, expect: p.expect })))).digest('hex').slice(0, 12);
  return { positions, standing, refused, changes: positions.length, hash };
}

/** the flags a dry run prints for its apply line; null while anything is refused */
export const continueRulingFlags = (plan: ContinueRulingPlan): string | null => (plan.refused.length ? null : `--apply --expect-changes ${plan.changes} --expect-plan ${plan.hash}`);

type RulingSeries = { id: string; status: string | null; mapping_mode: string | null; source_type: string | null };
/** the walk of every row the coverage healer walks, as it walks them (heal-coverage-continues.ts: a loose series and one
 * with no instrument skipped; A44's suppressed rows; the finale on a finished series' last row; the series' unit): pure */
export function walksOf(series: readonly RulingSeries[], anchors: readonly (CoverageAnchor & { series_id: string })[], annotations: readonly (CoverageAnnotation & { series_id: string })[], types: readonly { series_id: string; number: number; type: string | null }[]): Map<string, WalkResult> {
  const out = new Map<string, WalkResult>();
  for (const s of series) {
    if (s.mapping_mode === 'loose' || !seriesHasInstrument(s.source_type)) continue;
    const list = anchors.filter((a) => a.series_id === s.id).sort((a, b) => a.episode - b.episode);
    if (!list.length) continue;
    const typeOf = new Map(types.filter((t) => t.series_id === s.id).map((t) => [Number(t.number), t.type ?? undefined]));
    const index = buildCoverage(list, annotations.filter((a) => a.series_id === s.id), (n) => typeOf.get(n), { suppressed: ANCHOR_SUPPRESSED[s.id] ?? [] });
    const unit = sourceKindOf(s.source_type)?.unit === 'volume' ? 'vol' : 'ch';
    const last = index.rows[index.rows.length - 1];
    for (const row of index.rows) out.set(rkey(s.id, row.episode), walkContinue(row, index, { finale: s.status === 'finished' && row === last, unit }));
  }
  return out;
}

/** the rows and walks a plan reads, for the series named, through the caller's reader (lib/db.ts#selectAll in a script) */
export async function readContinueRulingInput(read: Reader, seriesIds: readonly string[]): Promise<ContinueRulingInput> {
  const ids = [...new Set(seriesIds)].sort();
  const series = await read<RulingSeries>('series', 'id, status, mapping_mode, source_type', (x) => x.in('id', ids).order('id'));
  const rows = await read<ContinueRulingRow & CoverageAnchor & { source: string | null }>('chapter_anchors', 'series_id, episode, chapter, start_chapter, chapters_adapted, continue_chapter, continue_kind, continue_note, continue_source, source', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  const types = await read<{ series_id: string; number: number; type: string | null }>('episodes', 'series_id, number, type', (x) => x.in('series_id', ids).order('series_id').order('number'));
  const annotations = await read<CoverageAnnotation & { series_id: string }>('episode_annotations', 'series_id, episode, kind, chapters', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  return { rows, walks: walksOf(series, rows, annotations, types), types };
}

/** the apply: held to the dry run's count and hash, then one compare-and-set UPDATE a position, in plan order. Throws
 * before any write on a refusal or a moved plan, and stops at the first row that is not what the plan read */
export async function applyContinueRulings(o: { client: AnchorWriteClient; plan: ContinueRulingPlan; expectChanges: number; expectPlan: string; log: (s: string) => void }): Promise<number> {
  const { plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} refused: curate them and dry-run again. Nothing written`);
  if (plan.changes !== o.expectChanges || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.changes} changes, ${plan.hash}; the run expected ${o.expectChanges}, ${o.expectPlan}. Dry-run again. Nothing written`);
  let done = 0;
  for (const p of plan.positions) {
    const { data, error } = await casFilters(o.client.from('chapter_anchors').update(p.set), p).select('series_id, episode');
    if (error) throw new Error(`${p.series_id} ep ${p.episode}: ${error.message}; ${done} written before it`);
    if (!data || data.length !== 1) throw new Error(`${p.series_id} ep ${p.episode}: the row is not what the plan read (planned against ${JSON.stringify(p.expect)}). Nothing written there; ${done} written before it`);
    done++;
    o.log(`  ${p.action === 'release' ? 'released' : 'curated'} ${p.series_id} ep ${p.episode}`);
  }
  return done;
}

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
import { buildCoverage, curatedListedOffWalk, healerRowSettled, kindFor, STORED_CONTINUE_KINDS, walkContinue, type CoverageAnchor, type CoverageAnnotation, type CoverageIndex, type StoredContinueKind, type WalkResult } from './coverage';
import { ruledContinue } from './rulings/curated-continues';
import { casFilters, type AnchorWriteClient, type Reader } from './anchor-research-write';
import { readWalkInput, type WalkChapterRows, type WalkInput } from './walk-input';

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
//   coverage healer's next run, which writes what lib/coverage.ts#healerRowSettled and healerContinueFor say: the walk's
//   value, kind and ruled note, or all four cleared where the walk stores nothing (C2: END + 1 "is derived by the display
//   and stored only where the row carries a note"). Between the two the row is a healer row off the walk, which
//   continue_offwalk_healer lists ("run heal-coverage-continues"), apply-batch's step 6; it is never listed by
//   continue_source_without_kind (its kind stays), continue_provenance_missing (its source is set) or ruling_violation
//   (curatedOverwritten reads manual rows only). Refused: a ruled value the walk does not derive (that is a curated
//   continue, below), a row the healer does not walk (a loose series, A40, or one whose mapping_mode is empty, which the
//   healer's `<> 'loose'` read leaves out; no instrument, T25; not an anchored canon or mixed row: a release would leave
//   it to no one), a row whose stored kind is empty (it would list under continue_source_without_kind), and an
//   afg-continua row (continue_source 'source', its source's, C7). A row no longer curated stands.
// - A CURATED CONTINUE (C7) where the ruled value disagrees with the walk on purpose: value, kind, note and 'manual',
//   as writeCuratedContinue writes them, with its checks (A46 on a parallel series; a retired kind, C6), and more: the
//   value is a whole chapter number (no fraction, NaN or Infinity: a continue is a chapter the book opens at) and never
//   more than one past the display total (C5: "may sit exactly one chapter past the display total and never further");
//   the kind is a stored word of the labels registry (STORED_CONTINUE_KINDS; docs/labels.md ▸ Continue point) and fits
//   the value (open is the END itself, C1; walk and post_series lie past it; nothing sits below the END, C2), and
//   post_series only on the row the walk marks the finale (C6: "the finale"); the note is required (C6: a curated one
//   stands for the facts its note carries), at most CONTINUE_NOTE_MAX characters (refused by name, never cut: the words
//   written are the words ruled), never opens with a healer prefix (curatedOverwritten would read it as overwritten,
//   apply-batch's trap) and is not the walk's own note; and a value the walk derives today is refused (a curated value
//   that merely restates the walk is dead weight: release it). A row already holding the ruled value, kind, note and
//   'manual' stands, before its `was` is read, so a second run of the same map plans nothing.
// Both are held to the row as read: the plan names every column the ruling rests on (the sentence, START, END and the
// continue's chapter, kind, note and source), the apply's one UPDATE a position holds them all in its WHERE
// (anchor-research-write.ts#casFilters, a NULL by IS), so a row changed since the dry run matches nothing and the run
// stops. What a ruling rests on outside its row, the walk (which reads the neighbors' sentences), is bound into the plan's
// hash: a release's whole answer (value, kind, note, stored or not), a curated continue's value. The apply re-reads the
// rows and re-plans before it writes (the batch script), so a neighbor's sentence that moved the walk since the dry run
// moves the hash and the apply refuses. Each ruling names the curated value it read (`was`): a stored value that is not
// it refuses the ruling. The plan says, for each position, what the row holds after the apply, what the healer writes
// on its next run, and which of the census classes above list it in between and after.
export type ContinueRulingRow = {
  series_id: string; episode: number; chapter: number; start_chapter: number | null; chapters_adapted: string | null;
  continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null;
};
/** the columns a continue ruling is held to: the sentence, START and END its reason rests on, and the continue as read */
export const CONTINUE_RULING_COLUMNS = ['chapters_adapted', 'start_chapter', 'chapter', 'continue_chapter', 'continue_kind', 'continue_note', 'continue_source'] as const;
/** the longest continue_note a writer stores (writeCuratedContinue cuts there; a ruling is refused past it) */
export const CONTINUE_NOTE_MAX = 600;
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
/** the DISPLAY total by the same-edition band (assemble.ts totalChapters; the audit's anchor_beyond_display_total): MU's
 * last chapter NUMBER where AniList's COUNT sits just above it, else the count */
export const displayTotal = (total: number | null | undefined, latestKnown: number | null | undefined): number | null =>
  total != null && latestKnown != null && latestKnown < total && latestKnown >= total * 0.8 ? latestKnown : (total ?? null);
/** the walk as the plan prints it */
export type WalkToday = Pick<WalkResult, 'value' | 'kind' | 'stored' | 'note'>;
type ContinueCols = { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null };
export type ContinueRulingPosition = {
  action: ContinueRuling['action']; series_id: string; episode: number; why: string;
  set: Record<string, unknown>; expect: Record<string, unknown>;
  /** what of the walk the position rests on, bound into the hash */
  walkBound: Partial<WalkToday>;
  /** the row's continue after the apply */
  after: ContinueCols;
  /** what the healer's next run writes: null when it leaves the row (a curated one, or a released row already the walk's) */
  afterHeal: HealerContinue | null;
  /** the census classes that list the row between the apply and the healer's next run, and after it */
  between: string[]; listedAfterHeal: string[];
  walk: WalkToday;
};
export type ContinueRulingPlan = { positions: ContinueRulingPosition[]; standing: string[]; refused: string[]; changes: number; hash: string };
export type ContinueRulingInput = {
  rows: readonly ContinueRulingRow[]; walks: ReadonlyMap<string, WalkResult>;
  /** each walked series' index, for the audit's own reading of a curated row (curatedStandsByRuling's finale clause) */
  indexes?: ReadonlyMap<string, CoverageIndex>;
  /** each series' display total (displayTotal); a series absent is not bounded */
  totals?: ReadonlyMap<string, number | null>;
  types?: readonly { series_id: string; number: number; type: string | null }[];
  /** the curated continues ruled in (lib/rulings/curated-continues.ts), unless a test hands another */
  ruled?: (seriesId: string, episode: number) => { chapter: number } | undefined;
};

const rkey = (sid: string, ep: number) => `${sid}#${ep}`;
const rq = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));
const asCoverage = (r: { episode: number }, c: ContinueCols): CoverageAnchor => ({ episode: r.episode, chapter: null, start_chapter: null, chapters_adapted: null, ...c });

/** the plan: pure. Rulings in any order; positions come out by series, then episode */
export function planContinueRulings(input: ContinueRulingInput, rulings: readonly ContinueRuling[]): ContinueRulingPlan {
  const rows = new Map(input.rows.map((r) => [rkey(r.series_id, r.episode), r]));
  const ruledOf = input.ruled ?? ruledContinue;
  const positions: ContinueRulingPosition[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Set<string>();
  for (const r of [...rulings].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode)) {
    const at = `${r.series_id} ep ${r.episode}:`;
    const k = rkey(r.series_id, r.episode);
    if (seen.has(k)) { refused.push(`${at} ruled twice; one answer a continue`); continue; }
    seen.add(k);
    const row = rows.get(k);
    if (!row) { refused.push(`${at} no chapter_anchors position today`); continue; }
    const w = input.walks.get(k);
    if (!w) { refused.push(`${at} the healer does not walk this row (a loose series, A40, or an empty mapping_mode; no instrument, T25; not an anchored canon or mixed row)`); continue; }
    const walk: WalkToday = { value: w.value, kind: w.kind, stored: w.stored, note: w.note };
    const expect = Object.fromEntries(CONTINUE_RULING_COLUMNS.map((c) => [c, row[c] ?? null]));
    const index = input.indexes?.get(r.series_id) ?? null;
    const stored = row.continue_chapter == null ? null : Number(row.continue_chapter);
    if (row.continue_source === 'source') { refused.push(`${at} an afg-continua continue is its source's (C7); no ruling here moves it`); continue; }
    if (r.action === 'release') {
      if (!isCuratedContinue(row)) { standing.push(`${at} not curated today (continue_source ${rq(row.continue_source)}); the healer owns it`); continue; }
      if (stored !== r.was) { refused.push(`${at} stored continue ${row.continue_chapter}, the ruling was written against ${r.was}`); continue; }
      if (r.ruled !== w.value) { refused.push(`${at} the walk says ${w.value} [${w.kind}] today, not the ruled ${r.ruled}; a release lands the walk's value, so this is a curated continue`); continue; }
      if (row.continue_kind == null) { refused.push(`${at} the stored kind is empty; released, the row would list under continue_source_without_kind`); continue; }
      const after: ContinueCols = { continue_chapter: row.continue_chapter, continue_kind: row.continue_kind, continue_note: row.continue_note, continue_source: 'healer' };
      const settled = healerRowSettled(asCoverage(row, after), w);
      const between = settled ? [] : [`continue_offwalk_healer (healer continue ${row.continue_chapter} [${row.continue_kind}]; the walk says ${w.stored ? `${w.value} [${w.kind}]` : 'END + 1 (nothing stored)'}): until the healer's next run`];
      positions.push({ action: 'release', series_id: r.series_id, episode: r.episode, why: r.why, set: { continue_source: 'healer' }, expect, walkBound: walk, after, afterHeal: settled ? null : healerContinueFor(w), between, listedAfterHeal: [], walk });
      continue;
    }
    // a curated continue
    const note = r.note.trim();
    const end = Math.floor(Number(row.chapter));
    const total = input.totals?.get(r.series_id) ?? null;
    if (isParallelSeries(r.series_id)) { refused.push(`${at} a parallel series has no continue point; the manga_only arc is the tail (A46)`); continue; }
    if (UNWRITTEN_CONTINUE_KINDS.has(r.kind) || !(STORED_CONTINUE_KINDS as readonly string[]).includes(r.kind)) { refused.push(`${at} kind ${rq(r.kind)} is not a stored word (C6: open | walk | post_series; docs/labels.md)`); continue; }
    if (typeof r.chapter !== 'number' || !Number.isInteger(r.chapter) || r.chapter <= 0) { refused.push(`${at} ${rq(r.chapter)} is not a whole chapter number; a continue is a chapter the book opens at`); continue; }
    if (r.chapter < end) { refused.push(`${at} ${r.chapter} sits below the END ${row.chapter}; the point flows forward (C2)`); continue; }
    if (r.kind === 'open' && r.chapter !== end) { refused.push(`${at} kind open is the END itself (${end}, C1), not ${r.chapter}`); continue; }
    if (r.kind !== 'open' && r.chapter === end) { refused.push(`${at} ${r.chapter} is the END; its kind is open (C1), not ${r.kind}`); continue; }
    if (r.kind === 'post_series' && w.kind !== 'post_series') { refused.push(`${at} post_series is the finale (C6), and the walk does not mark this row the series' last on a finished series`); continue; }
    if (total != null && r.chapter > total + 1) { refused.push(`${at} ${r.chapter} is more than one past the display total ${total} (C5: exactly one past it and never further)`); continue; }
    if (!note) { refused.push(`${at} a curated continue stands for the facts its note carries (C6); the note is empty`); continue; }
    if (note.length > CONTINUE_NOTE_MAX) { refused.push(`${at} the note is ${note.length} characters, over the ${CONTINUE_NOTE_MAX} a continue_note holds; it is refused, never cut: shorten the ruled words`); continue; }
    if (isHealerNote(note)) { refused.push(`${at} the note opens with a healer prefix; curatedOverwritten would list it as a ruling violation (C7)`); continue; }
    if (w.note && note === w.note) { refused.push(`${at} the note is the walk's own; a curated note says what the walk cannot see`); continue; }
    if (r.chapter === w.value) { refused.push(`${at} ${r.chapter} is the walk's value today; a curated value that restates the walk is dead weight: release it`); continue; }
    if (stored === r.chapter && row.continue_kind === r.kind && row.continue_note === note && row.continue_source === 'manual') { standing.push(`${at} already the curated ${r.chapter} [${r.kind}] with its note`); continue; }
    if (stored !== r.was) { refused.push(`${at} stored continue ${row.continue_chapter ?? 'null'}, the ruling was written against ${r.was ?? 'null'}`); continue; }
    const after: ContinueCols = { continue_chapter: r.chapter, continue_kind: r.kind, continue_note: note, continue_source: 'manual' };
    const listed = curatedListedOffWalk({ ...asCoverage(row, after), chapter: row.chapter }, w, index, ruledOf(r.series_id, r.episode))
      ? [`continue_offwalk_curated (the walk says ${w.value} [${w.kind}]; the healer never touches it)`] : [];
    positions.push({ action: 'curate', series_id: r.series_id, episode: r.episode, why: r.why, set: { ...after }, expect, walkBound: { value: w.value }, after, afterHeal: null, between: listed, listedAfterHeal: listed, walk });
  }
  const hash = createHash('sha256').update(JSON.stringify(positions.map((p) => ({ series_id: p.series_id, episode: p.episode, set: p.set, expect: p.expect, walk: p.walkBound })))).digest('hex').slice(0, 12);
  return { positions, standing, refused, changes: positions.length, hash };
}

/** the flags a dry run prints for its apply line; null while anything is refused */
export const continueRulingFlags = (plan: ContinueRulingPlan): string | null => (plan.refused.length ? null : `--apply --expect-changes ${plan.changes} --expect-plan ${plan.hash}`);

/** the rows continue_offwalk_curated lists (audit-ui-truth.ts: a curated row, manual or source, curatedListedOffWalk), as
 * `series#episode`, over rows the caller has walked in the audit's scope (walkSeries(…, 'audit')) */
export function curatedOffWalkKeys(input: Pick<ContinueRulingInput, 'rows' | 'walks' | 'indexes' | 'ruled'>): string[] {
  const ruledOf = input.ruled ?? ruledContinue;
  const out: string[] = [];
  for (const r of input.rows) {
    if (!(isCuratedContinue(r) || r.continue_source === 'source')) continue;
    const w = input.walks.get(rkey(r.series_id, r.episode));
    if (w && curatedListedOffWalk({ ...r }, w, input.indexes?.get(r.series_id) ?? null, ruledOf(r.series_id, r.episode))) out.push(rkey(r.series_id, r.episode));
  }
  return out.sort();
}

type RulingSeries = { id: string; status: string | null; mapping_mode: string | null; source_type: string | null };
/** the walk's key for a row: `series#episode` */
export const walkKey = rkey;
/** which of the four places' walks: `healer` walks what heal-coverage-continues walks (its read `mapping_mode <> 'loose'`
 * leaves an empty mode out, as SQL does; a series with no instrument skipped, T25), as do the plan
 * (readContinueRulingInput's default) and the conversion EVENT; `audit` what audit-ui-truth's continue classes walk
 * (every series not loose, an empty mode and no instrument included) */
export type WalkScope = 'healer' | 'audit';
/** a series the walk walks in `scope` (it walks one only where it holds a position, walkSeries) */
export const walkedInScope = (s: Pick<RulingSeries, 'mapping_mode' | 'source_type'>, scope: WalkScope): boolean =>
  s.mapping_mode !== 'loose' && (scope === 'audit' || (s.mapping_mode != null && seriesHasInstrument(s.source_type)));
export type WalkSeriesOptions = {
  /** A44: the rows ANCHOR_SUPPRESSED rules position-less are passed to buildCoverage (`suppressed`), so an episode there
   * is never read as not mapped. On by default; off only for convert-curated-continues.ts, the EVENT of 2026-09-07,
   * which walked without them and is kept as it ran (a difference listed for RM100 (a), never unified here) */
  suppressA44?: boolean;
  /** the rows of episode_chapters (lib/walk-input.ts#readWalkInput). RM78 step 4 (2026-12-20): an episode that has rows
   * is read from them (lib/coverage.ts#buildCoverage), one that has none from its sentence; with none handed, every
   * episode is read from its sentence */
  chapterRows?: WalkChapterRows;
};
/** every anchored canon / mixed row's walk, with each series' index, in `scope` (walkedInScope). A44's suppressed rows
 * (options.suppressA44); the finale on a finished series' last row; the series' unit. Pure */
export function walkSeries(series: readonly RulingSeries[], anchors: readonly (CoverageAnchor & { series_id: string })[], annotations: readonly (CoverageAnnotation & { series_id: string })[], types: readonly { series_id: string; number: number; type: string | null }[], scope: WalkScope = 'healer', options: WalkSeriesOptions = {}): { walks: Map<string, WalkResult>; indexes: Map<string, CoverageIndex> } {
  const suppressA44 = options.suppressA44 ?? true;
  const walks = new Map<string, WalkResult>(), indexes = new Map<string, CoverageIndex>();
  const bySeries = new Map<string, (CoverageAnchor & { series_id: string })[]>();
  for (const a of anchors) bySeries.set(a.series_id, [...(bySeries.get(a.series_id) ?? []), a]);
  const annBy = new Map<string, CoverageAnnotation[]>();
  for (const a of annotations) annBy.set(a.series_id, [...(annBy.get(a.series_id) ?? []), a]);
  const typeOf = new Map(types.map((t) => [rkey(t.series_id, Number(t.number)), t.type ?? undefined]));
  for (const s of series) {
    if (!walkedInScope(s, scope)) continue;
    const list = [...(bySeries.get(s.id) ?? [])].sort((a, b) => a.episode - b.episode);
    if (!list.length) continue;
    const unit = sourceKindOf(s.source_type)?.unit === 'volume' ? 'vol' : 'ch';
    const index = buildCoverage(list, annBy.get(s.id) ?? [], (n) => typeOf.get(rkey(s.id, n)), { ...(suppressA44 ? { suppressed: ANCHOR_SUPPRESSED[s.id] ?? [] } : {}), chapterRows: options.chapterRows?.get(s.id), unit });
    indexes.set(s.id, index);
    const last = index.rows[index.rows.length - 1];
    for (const row of index.rows) walks.set(rkey(s.id, row.episode), walkContinue(row, index, { finale: s.status === 'finished' && row === last, unit }));
  }
  return { walks, indexes };
}
/** the healer's walks alone */
export const walksOf = (...a: Parameters<typeof walkSeries>): Map<string, WalkResult> => walkSeries(...a).walks;
/** the walk of what lib/walk-input.ts#readWalkInput read, its rows carried in */
export const walkFromInput = (input: WalkInput, scope: WalkScope = 'healer', options: Omit<WalkSeriesOptions, 'chapterRows'> = {}): { walks: Map<string, WalkResult>; indexes: Map<string, CoverageIndex> } =>
  walkSeries(input.series, input.anchors, input.annotations, input.types, scope, { ...options, chapterRows: input.chapterRows });

/** the rows and walks a plan reads, for the series named (every series when `seriesIds` is null), through the caller's
 * reader (lib/db.ts#selectAll in a script), walked in `scope`: lib/walk-input.ts#readWalkInput, then walkFromInput.
 * `chapterRows` are the rows of episode_chapters the walk will read (RM78 step 4) */
export async function readContinueRulingInput(read: Reader, seriesIds: readonly string[] | null, scope: WalkScope = 'healer'): Promise<ContinueRulingInput & { types: NonNullable<ContinueRulingInput['types']>; chapterRows: WalkChapterRows }> {
  const input = await readWalkInput(read, seriesIds);
  const { walks, indexes } = walkFromInput(input, scope);
  return { rows: input.anchors, walks, indexes, types: input.types, chapterRows: input.chapterRows, totals: new Map(input.series.map((s) => [s.id, displayTotal(s.total_chapters, s.latest_known_chapters)])) };
}

/** the four columns of a continue point, as updateContinue reads them back */
export const CONTINUE_COLUMNS = ['continue_chapter', 'continue_kind', 'continue_note', 'continue_source'] as const;
/** THE ONE UPDATE OF A STORED CONTINUE POINT (P2; RM78 step 4, 2026-12-20): one UPDATE of chapter_anchors at a position,
 * held where `expect` is given to every column it names as read (anchor-research-write.ts#casFilters, a NULL by IS), its
 * four continue columns read back in the same statement. Every continue writer but writeCuratedContinue's lone apply
 * goes through it: the coverage healer's steps (heal-coverage-continues.ts, no expect: its plan reads and writes in one
 * pass), the ruling applies (applyContinueRulings) and the release of the hand-set points (lib/continue-release.ts). It
 * decides nothing: C7 (a curated continue is never overwritten) is held by the plan each caller executes. Throws on a
 * database error; answers the row as written, or null where no row matched (a row changed since it was read, or gone) */
export async function updateContinue(client: AnchorWriteClient, at: { series_id: string; episode: number; expect?: Record<string, unknown> }, set: Record<string, unknown>): Promise<Record<string, unknown> | null> {
  const { data, error } = await casFilters(client.from('chapter_anchors').update(set), { series_id: at.series_id, episode: at.episode, expect: at.expect ?? {} }).select(`series_id, episode, ${CONTINUE_COLUMNS.join(', ')}`);
  if (error) throw new Error(`${at.series_id} ep ${at.episode}: ${error.message}`);
  return data && data.length === 1 ? data[0] : null;
}

/** the apply: held to the dry run's count and hash, then one compare-and-set UPDATE a position, in plan order. Throws
 * before any write on a refusal or a moved plan, and stops at the first row that is not what the plan read. The caller
 * re-reads and re-plans before it (the plan's hash binds the walk each position rests on) */
export async function applyContinueRulings(o: { client: AnchorWriteClient; plan: ContinueRulingPlan; expectChanges: number; expectPlan: string; log: (s: string) => void }): Promise<number> {
  const { plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} refused: curate them and dry-run again. Nothing written`);
  if (plan.changes !== o.expectChanges || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.changes} changes, ${plan.hash}; the run expected ${o.expectChanges}, ${o.expectPlan}. Dry-run again. Nothing written`);
  let done = 0;
  for (const p of plan.positions) {
    let back: Record<string, unknown> | null;
    try { back = await updateContinue(o.client, p, p.set); } catch (e) { throw new Error(`${(e as Error).message}; ${done} written before it`, { cause: e }); }
    if (!back) throw new Error(`${p.series_id} ep ${p.episode}: the row is not what the plan read (planned against ${JSON.stringify(p.expect)}). Nothing written there; ${done} written before it`);
    done++;
    o.log(`  ${p.action === 'release' ? 'released' : 'curated'} ${p.series_id} ep ${p.episode}`);
  }
  return done;
}

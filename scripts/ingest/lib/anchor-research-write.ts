// The one writer of a researched change to a position's stored sentence (chapters_adapted), START or END (P2; batch 26
// wave 1, RM89, 2026-12-16). Batch scripts wrote these rows themselves until now (research/batch24/apply-w1.ts:87), the
// drift P2 names; a batch script now states its ruled changes and calls this. Split as episode-chapters-write.ts splits
// planWrite and applyPlan:
// - THE PLAN (planResearchedChanges) is pure. Each change is held to the value its verdict read: a stored value that is
//   not the change's `old` refuses it, both named. An `old` of null says the verdict read the field stored NULL (RM81
//   wave 1, 2026-12-19): it is held to a stored NULL exactly as a value is held to its value, so a START or a sentence
//   stored NULL is filled as a change, through every gate below, and a stored value refuses it, both named; a stored
//   NULL matches no string `old`, and "" is never NULL. An END is never NULL on a stored row (the column is the
//   position), so `old: null` on END is refused by name. One already at its `new` stands; one whose `old` is its `new`
//   is no change; a second change of one field of one position is refused, both named; a START or END is a chapter
//   number written as digits, or digits with a decimal part as the numeric columns hold (545.5), and anything else ("",
//   "1e1", "0x10", "7 ", "-1") is refused by name (a leading "+" too). Left as it is: a change fills a field of a
//   position that stands; a position on an episode that holds none is a FIRST POSITION (below).
//   Each changed position is then answered by the gates, here and nowhere else: START never above
//   END; A44 (isAnchorSuppressed); A1 (anchorsOnNoncanonRows); A10 (sliverStart); A47 (sliverEnd) against the TRUE next
//   START (the planned ep + 1, else the stored ep + 1, else none) and, when START changes, on the stored ep - 1 against
//   the new START; the volume, derived only when END changes, by the boundary table's volume for the new END
//   (volumeForChapter, the derivation anchors.ts#volumeAtWrite runs; no table or no row: null, as it answers), and kept
//   as stored otherwise; and P8 (a derivation-tier row moves to the manual tier). A gate that answers otherwise holds the
//   position: it is reported, never forced, and --apply refuses until it is curated (P10). The plan hashes every
//   position's columns as set and as read.
//   THE NEIGHBOR TABLE (A47 across two positions; ep + 1 for the next, ep - 1 for the previous, never the nearest).
//   "Planned" is a position with changes of its own in this plan, or a first position it places; one only LISTED (its
//   change already stands, or its old is its new) is read as stored, exactly as one not listed. The table is read in
//   the state the WHOLE plan leaves, never in an intermediate one: a position the same plan deletes is absent:
//     neighbor   its state                               what is read
//     next       absent (no row), or deleted by the plan no next START: this END is read against none (the tail stands, C1)
//     next       present, not planned (any type,         this END against its STORED START
//                with or without a sentence)
//     next       planned                                 this END against its PLANNED START
//     previous   this START unchanged                    nothing: the previous END was read against this START already
//     previous   absent (no row), or deleted by the plan nothing
//     previous   present, not planned (any type; no      its STORED sentence and END against this PLANNED START
//                sentence: sliverEnd answers no-tail)
//     previous   planned                                 nothing here: its own row reads this PLANNED START as its next
//   A filler neighbor is read as any row: A1 on that row is not this writer's (it writes only the rows it plans).
// - A FIRST POSITION (opts.firsts; RM89 wave 6, 2026-12-16): a ruled sentence, START and END for an episode that holds no
//   chapter_anchors row (blood-blockade-battlefront season 1: the whole list on its filler finale, eps 1-10 bare).
//   Batch scripts used to insert these rows themselves, the drift P2 names. In the same plan as the changes, one hash:
//   REFUSED, by name: a position already stored at that series and episode, both named (that is a change, stated as
//   changes), unless it stands at exactly the planned sentence, START and END, which is STANDING; a position the same
//   plan deletes (a placement and a deletion of one episode are never one plan); a START or END not in CHAPTER_VALUE's
//   form; START above END; an empty sentence; a second first position on one episode.
//   HELD (reported, never forced; --apply refuses until curated, P10): no episode row (A42 lets a row-less anchor land,
//   but whether it should is a G57 row-lineage call, so it waits for curation here); a row anchorsOnNoncanonRows lists
//   (A1: filler, or any type but canon and mixed), and an untyped row (its type decides); isAnchorSuppressed (A44);
//   sliverStart (A10); sliverEnd (A47), both by the neighbor table above (ep - 1 read when it is stored, not planned,
//   not deleted); and an unruled BACK-JUMP.
//   THE BACK-JUMP (A41: a rearranged or graft annotation settles a reorder), read on every END the plan PLACES OR
//   CHANGES: a position whose END falls below an END at an earlier episode is legal only where
//   lib/rearrangement.ts#isRearrangementAnchor says so (A25's and A48's reading of a ruled back-jump, re-exported by
//   lib/anchors.ts; pure, so this file reads it without the database client): a `rearranged` or `graft` annotation on
//   its own episode whose chapters name the END, not syncAnchors' own auto-graft (isAutoGraftNote). Of the repo's
//   readings it is the strictest: the census's anchor_nonmonotonic and anchor_start_offtrend and
//   verify-series-display's start check each clear a pair with such an annotation on either episode, so a position it
//   passes passes them on its END. It reads the END only: a changed START, or a START that reaches back below the
//   previous END while the END does not fall (a sentence opening on an earlier chapter), is not read here, and the
//   census's anchor_start_offtrend lists it. The positions it walks are every position of the series as the plan
//   leaves it (stored, changed, placed; any tier), since the display and the census read every one; the rows the plan
//   deletes are left out of the set before the plan and after it alike, so a carrier the plan deletes never hides a
//   jump. A placed or changed END the check fails is held; so is one that turns a LATER position into an unruled
//   back-jump that was not one before (named on the mover that raised the maximum). A plan whose ENDs make none hashes
//   and applies as before. The annotation is read stored (readResearchInput reads every annotation of the series;
//   isRearrangementAnchor picks the kinds) or is a NEW ANNOTATION of the same plan (below, a held or refused one rules
//   nothing), one statement that both rules the jump and is written. It is written FIRST, so the back-jump never stands
//   unruled, and a cron's syncAnchors reading the new position between the two writes never takes a ruled jump for an
//   ordering limit (planAnchorSync's curated_consistency). A test may hand another function (opts.isRearrangement).
//   WRITTEN: the volume the boundary table gives the END (volumeForChapter; no table or no row: null), source 'manual'
//   (P8: research is the manual tier), and the batch's note words as the row's note (a new row has no earlier note).
// - A DELETION in the same plan (opts.deletions): planAnchorDeletions's, below (A1: a filler row's position only), so a
//   batch that moves a carrier's sentence onto the episodes it names states the deletion with the positions in one dry
//   run and one hash. A deletion that names the sentence, START and END it expects (`expects`, a map's delete_position)
//   is refused, both named, when the stored row no longer holds them, as a change is held to its `old`. A continue on
//   the row goes with it (apply-batch's trap: a continue on a deleted row lands nothing); the plan says so in words,
//   and that the coverage healer derives the season's continue on the rows that stand after the apply (C2).
// - A NEW ANNOTATION in the same plan (opts.annotations; a map's annotation_new): a fact written through
//   lib/annotations.ts#upsertAnnotation, the one gate a new annotation passes (annotationProblem: the vocabulary, A45's
//   retirements, the basis and label shapes, asked at the plan and again by the upsert). A same-kind upsert REPLACES the
//   stored fact (apply-batch), so the plan refuses one where an annotation of that kind stands on that episode with
//   other chapters or note, both named, and finds one with the same as standing; it refuses one on a key a standing T26
//   ruling holds (lib/rulings/standing-annotations.ts: the heal asserts that entry on every run, so the fact changes in
//   its entry; standingAnnotationHolds, the one test research-corrections.ts's retirements read too), and a second one
//   of one key; it is held where no episode row stands. Its chapters and note are in the hash.
// - ONE PLAN, ONE HASH: `changes` counts one a changed field, one a first position, one a deletion, one a new
//   annotation. A plan of changes alone hashes exactly as before the others (a dry run printed earlier keeps its apply
//   line).
// - THE MAP (positionItemsOf): a batch map's first_position, delete_position and annotation_new entries as the plan's
//   items, and the dry run's lines (firstPositionLines, deletionLines, annotationLines, seasonLines: the recap baseline's
//   one line a row, stored first, a held or refused entry printed as held or refused with its reason, never as
//   proposed; and the season as the apply leaves it, or, while anything is held or refused, as it would stand if the
//   held entries were curated), so a batch script only reads, prints and calls.
// - THE APPLY (applyResearchedPlan) is a compare-and-set: one UPDATE a position whose WHERE holds every column it
//   writes to the value the plan read (a NULL by IS), so a row changed since the dry run (a cron's re-derive of an afg
//   row, another session's repair) matches nothing and the run stops, naming the plan's values and the stored ones. A
//   guard that compared counts, or read the row and then wrote it in a second statement, would write over that change.
//   Positions are written in plan order; a stop leaves the ones before it written, each at its planned value. A dry run
//   made again names a map's entries that landed as standing; a change a script chose by rule from the stored value
//   (apply-w1-saint-seiya.ts's part c) is simply not chosen again.
//   A FIRST POSITION is one plain INSERT, never an upsert: chapter_anchors' key (series_id, episode) refuses a row that
//   appeared since the dry run, and the run stops naming the plan's values and the stored ones. After it, a read by
//   every planned column must find exactly one row. A NEW ANNOTATION is read by its key first (a row that appeared since
//   the dry run stops the run, both named), then written by upsertAnnotation with ignoreDuplicates (an upsert that
//   cannot replace: a row of the kind that lands between the read and the write stays as it is; `upsert` is handed in
//   by a test), then read back: a stored row that is not the planned one stops the run. THE ORDER: the new annotations,
//   then the first positions, then the changes, then the deletions LAST (a compare-and-set DELETE each, held to every
//   column as read), so a stop never leaves a season with less placed than before (a carrier's sentence is deleted
//   only once the positions that replace it stand). Each step is in plan order; a stop leaves what came before it
//   written and names it: the annotations written, the positions placed, changed and deleted.
//   AFTER A RUN, OR A STOP: the entries that landed now stand, so the same plan is not made again. An --apply with the
//   same flags reads a new plan, whose count and hash moved (its landed entries are standing, no longer counted), and
//   refuses before any write ("Dry-run again. Nothing written"). A new dry run lists the landed entries as standing and
//   plans only what is left, under a new hash and apply line; after a full run it plans nothing.
// What a batch adds to a row it writes (the note's words, asterisk_review) is the batch's call, passed in once: `note`
// appends its words to the stored note after ' | ', never replacing it (a stored note carries earlier rulings' words,
// and on 71 of saint-seiya's 74 rows N22's 'space migration −1' marker, read 2026-12-16), and `review` sets
// series.asterisk_review 'pending' where it is null, as batch 24 did.
import { createHash } from 'node:crypto';
import { isRearrangementAnchor, type RearrangementMark } from './rearrangement';
import { annotationProblem, upsertAnnotation, type AnnotationKind, type AnnotationRow } from './annotations'; // pure on import: the client is loaded inside the upsert
import { anchorsOnNoncanonRows } from './census-map';
import { EPISODE_CHAPTER_DERIVATION_WRITERS } from './episode-chapters';
import { isAnchorSuppressed } from './rulings/anchor-suppressed';
import { standingAnnotationHolds } from './rulings/standing-annotations';
import { sliverEnd, sliverStart } from './sliver';
import { volumeForChapter, type VolumeBound } from './volumes';

/** the stored field a researched change replaces */
export type ResearchField = 'chapters_adapted' | 'start_chapter' | 'end_chapter';
/** the column it is stored in */
export const RESEARCH_COLUMN: Record<ResearchField, 'chapters_adapted' | 'start_chapter' | 'chapter'> = { chapters_adapted: 'chapters_adapted', start_chapter: 'start_chapter', end_chapter: 'chapter' };
/** one ruled change: `old` the value the verdict read (null: it read the field stored NULL), `new` the value it proposes,
 * both as the verdict writes them */
export type ResearchChange = { series_id: string; episode: number; field: ResearchField; old: string | null; new: string; why: string };
export type StoredAnchor = { series_id: string; episode: number; chapter: number; start_chapter: number | null; chapters_adapted: string | null; volume: number | null; source: string; note: string | null };
/** an annotation of a series as stored (any kind: isRearrangementAnchor picks the back-jump's) */
export type SeriesMark = RearrangementMark & { series_id: string; origin?: string | null };
/** one new annotation a batch writes: through upsertAnnotation, before the positions */
export type NewAnnotation = { series_id: string; episode: number; kind: AnnotationKind; chapters: string | null; note: string; why: string };
/** a new annotation's plan: `row` is what the upsert writes */
export type AnnotationPlan = { series_id: string; episode: number; type: string | null; row: boolean; stored: string[]; why: string; held: string[]; set: AnnotationRow & { chapters: string | null; note: string; origin: 'research' } };
/** the continue columns a deletion holds its row to (readResearchInput reads them) */
type ContinueColumns = { continue_chapter?: number | null; continue_kind?: string | null; continue_note?: string | null; continue_source?: string | null };
/** what the plan reads: the stored positions of the changes' series, their episode types, each series' boundary table,
 * and their stored rearranged and graft annotations (the back-jump's legal-maker) */
export type ResearchInput = { anchors: (StoredAnchor & ContinueColumns)[]; types: { series_id: string; number: number; type: string | null }[]; bounds: Map<string, VolumeBound[]>; annotations?: SeriesMark[] };
/** one ruled first position: a position for an episode that holds none, START and END as the verdict writes them */
export type FirstPosition = { series_id: string; episode: number; sentence: string; start: string; end: string; why: string };
export type ResearchOptions = {
  note?: string | null;
  /** first positions, planned with the changes (the header) */
  firsts?: readonly FirstPosition[];
  /** A6's deletions of anchors A1 forbids, planned with the changes (planAnchorDeletions) */
  deletions?: readonly AnchorDeletion[];
  /** new annotations, written first through upsertAnnotation (the header: A NEW ANNOTATION) */
  annotations?: readonly NewAnnotation[];
  /** the back-jump's reading: lib/rearrangement.ts#isRearrangementAnchor, unless a test hands another */
  isRearrangement?: typeof isRearrangementAnchor;
};

/** a START or END as a verdict may write it: digits, or digits with a decimal part (the numeric columns hold 545.5), no
 * sign, space, exponent or radix, no leading zero; the lib's chapter reading (chaptersNamedAnywhere) reads the same form */
export const CHAPTER_VALUE = /^(?:0|[1-9]\d*)(?:\.\d+)?$/;
export const chapterValue = (text: string): number | null => (CHAPTER_VALUE.test(text) ? Number(text) : null);

export type PlannedChange = { field: ResearchField; old: unknown; new: string | number; why: string };
export type PositionPlan = {
  series_id: string; episode: number; type: string | null; changes: PlannedChange[];
  /** every gate's answer, in words */
  gates: string[];
  /** the answers that hold the position (a refusal, or a value a gate moves) */
  held: string[];
  set: Record<string, unknown>; expect: Record<string, unknown>;
};
/** a first position's plan: `set` is the row the INSERT writes */
export type FirstPlan = {
  series_id: string; episode: number; type: string | null; why: string;
  /** false where no episode row stands */
  row: boolean;
  /** every gate's answer, in words */
  gates: string[];
  /** the answers that hold it */
  held: string[];
  set: { series_id: string; episode: number; chapters_adapted: string; start_chapter: number; chapter: number; volume: number | null; source: 'manual'; note: string | null };
};
/** a first position the plan refused, as the dry run prints it beside the placed ones */
export type RefusedFirst = { series_id: string; episode: number; type: string | null; row: boolean; stored: string; asked: string; reason: string };
export type ResearchPlan = {
  positions: PositionPlan[]; firsts: FirstPlan[]; deletions: DeletionPosition[];
  /** the new annotations, written first */
  annotations: AnnotationPlan[];
  /** the first positions refused, each with its reason (also in `refused`) */
  unplaced: RefusedFirst[];
  standing: string[]; refused: string[];
  /** one a changed field, one a first position, one a deletion, one a new annotation */
  changes: number; hash: string;
};

const key = (sid: string, ep: number) => `${sid}#${ep}`;
const q = (v: unknown) => (v == null ? 'null' : JSON.stringify(String(v)));

/** the plan: pure. `changes` in any order; positions come out by series, then episode */
export function planResearchedChanges(input: ResearchInput, changes: readonly ResearchChange[], opts: ResearchOptions = {}): ResearchPlan {
  const stored = new Map(input.anchors.map((a) => [key(a.series_id, a.episode), a]));
  const typeOf = new Map(input.types.map((t) => [key(t.series_id, t.number), t.type]));
  // the deletions, read on the stored rows: what the plan leaves absent (the neighbor table reads the state it leaves)
  const deletion: DeletionPlan = opts.deletions?.length ? planAnchorDeletions({ anchors: input.anchors as DeletableAnchor[], types: input.types }, opts.deletions) : { positions: [], standing: [], refused: [], hash: '' };
  // a continue goes with its row (apply-batch: a continue on a deleted row lands nothing): said once, in words, on every
  // one, in place of planAnchorDeletions's line for a curated one
  for (const d of deletion.positions) {
    if (d.expect.continue_chapter == null) continue;
    const curated = d.expect.continue_source === 'manual';
    d.said = [...d.said.filter((x) => !/\(C7\)/.test(x)), `its ${curated ? 'curated ' : ''}continue ${d.expect.continue_chapter} (${curated ? 'C7' : d.expect.continue_source ?? 'no source'}) goes with the row; the coverage healer derives the season's continue on the rows that stand after the apply (C2)`];
  }
  const deleted = new Set(deletion.positions.map((d) => key(d.series_id, d.episode)));
  /** the stored row at `k` as the plan leaves it: none where the plan deletes it */
  const left = (k: string): StoredAnchor | undefined => (deleted.has(k) ? undefined : stored.get(k));
  const byPosition = new Map<string, ResearchChange[]>();
  for (const c of [...changes].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode)) byPosition.set(key(c.series_id, c.episode), [...(byPosition.get(key(c.series_id, c.episode)) ?? []), c]);
  const refused: string[] = [...deletion.refused], standing: string[] = [...deletion.standing];
  const proposed: { a: StoredAnchor; start: number | null; end: number; sentence: string | null; changes: PlannedChange[] }[] = [];
  const plannedStart = new Map<string, number | null>();
  for (const [k, cs] of byPosition) {
    const at = `${cs[0].series_id} ep ${cs[0].episode}`;
    const a = stored.get(k);
    if (!a) { refused.push(`${at}: no chapter_anchors position today; a change never mints one (a first position does)`); continue; }
    const p = { a, start: a.start_chapter, end: a.chapter, sentence: a.chapters_adapted, changes: [] as PlannedChange[] };
    const seen = new Map<ResearchField, ResearchChange>();
    for (const c of cs) {
      const first = seen.get(c.field);
      if (first) { refused.push(`${at} ${c.field}: changed twice (${q(first.new)} and ${q(c.new)}); one change a field`); continue; }
      seen.set(c.field, c);
      if (c.old === null && c.field === 'end_chapter') { refused.push(`${at} end_chapter: the verdict was written against a stored NULL, and an END is never NULL on a stored row (the column is the position)`); continue; }
      if (c.old === c.new) { standing.push(`${at} ${c.field}: its old and new are both ${q(c.new)}; no change`); continue; }
      const raw = a[RESEARCH_COLUMN[c.field]];
      const now = raw == null ? null : String(raw);
      let next: string | number = c.new;
      if (c.field !== 'chapters_adapted') {
        const v = chapterValue(c.new);
        if (v === null) { refused.push(`${at} ${c.field}: ${JSON.stringify(c.new)} is not a chapter number (digits, or digits with a decimal part)`); continue; }
        next = v;
      }
      // a START or END is compared as a number: `new` equal to the stored number, however written ("5.0" on 5), is no
      // change; `old` is held to the stored value as written, since it says what the verdict read
      const same = now !== null && (typeof next === 'number' ? Number(raw) === next : now === next);
      if (same && now === c.old) { standing.push(`${at} ${c.field}: ${q(c.new)} is the stored ${q(now)}; no change`); continue; }
      if (same) { standing.push(`${at} ${c.field}: already ${q(c.new)}`); continue; }
      if (now !== c.old) { refused.push(`${at} ${c.field}: stored ${q(now)}, the verdict was written against ${c.old === null ? 'a stored NULL' : q(c.old)}`); continue; }
      if (c.field === 'chapters_adapted') p.sentence = next as string; else if (c.field === 'start_chapter') p.start = next as number; else p.end = next as number;
      p.changes.push({ field: c.field, old: raw, new: next, why: c.why });
    }
    if (p.changes.length) { proposed.push(p); plannedStart.set(k, p.start); } // planned: a position with changes of its own
  }
  // FIRST POSITIONS (the header): refused by name, or standing, before any gate reads them
  const placing: { f: FirstPosition; start: number; end: number }[] = [];
  const placedAt = new Set<string>();
  const unplaced: RefusedFirst[] = [];
  const storedWords = (a: StoredAnchor | undefined) => (a ? `${q(a.chapters_adapted)}, START ${a.start_chapter ?? 'null'}, END ${a.chapter}` : 'no position');
  for (const f of [...(opts.firsts ?? [])].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode)) {
    const at = `${f.series_id} ep ${f.episode} first position`;
    const k = key(f.series_id, f.episode);
    const refuse = (reason: string) => {
      refused.push(`${at}: ${reason}`);
      unplaced.push({ series_id: f.series_id, episode: f.episode, type: typeOf.get(k) ?? null, row: typeOf.has(k), stored: storedWords(stored.get(k)), asked: `${q(f.sentence)}, START ${f.start}, END ${f.end}`, reason });
    };
    if (placedAt.has(k)) { refuse('placed twice; one first position an episode'); continue; }
    placedAt.add(k);
    const start = chapterValue(f.start), end = chapterValue(f.end);
    if (start === null || end === null) { refuse(`${start === null ? `START ${JSON.stringify(f.start)}` : `END ${JSON.stringify(f.end)}`} is not a chapter number (digits, or digits with a decimal part)`); continue; }
    if (start > end) { refuse(`START ${start} is above END ${end}`); continue; }
    if (!f.sentence.trim()) { refuse('no sentence; a position is placed with the sentence it rests on'); continue; }
    if (deleted.has(k)) { refuse(`the same plan deletes the position stored here (${storedWords(stored.get(k))}); a first position is placed where none stands, and a deletion and a placement of one episode are never one plan`); continue; }
    const a = stored.get(k);
    if (a) {
      const now = storedWords(a);
      if (a.chapters_adapted === f.sentence && a.start_chapter != null && Number(a.start_chapter) === start && Number(a.chapter) === end) standing.push(`${at}: already stands at ${now}`);
      else refuse(`a position is stored there (${now}); the first position is ${q(f.sentence)}, START ${start}, END ${end}. A stored position is changed, stated as changes`);
      continue;
    }
    placing.push({ f, start, end });
    plannedStart.set(k, start); // planned: its START is its neighbors' to read
  }
  /** a neighbor's START as this plan leaves it: its planned START when it is planned, else its stored one, else none */
  const startOf = (k: string): number | null => (plannedStart.has(k) ? plannedStart.get(k)! : (left(k)?.start_chapter ?? null));
  /** A47 on ep - 1 against a new START: read when ep - 1 is stored, not planned and not deleted (the neighbor table) */
  const previousRead = (sid: string, ep: number, start: number, gates: string[], held: string[]) => {
    const pk = key(sid, ep - 1), prev = left(pk);
    if (!prev || plannedStart.has(pk)) return;
    const pe = sliverEnd(prev.chapters_adapted, prev.chapter, start);
    if (pe.end !== prev.chapter) held.push(`A47 would move END ${prev.chapter} -> ${pe.end} on ep ${ep - 1}, against this START ${start} (tail ${q(pe.tail.slice(0, 60))}, ${pe.reason})`);
    else gates.push(`A47 ep ${ep - 1}'s END ${prev.chapter} holds against this START (${pe.reason})`);
  };
  // the new annotations are planned before the back-jump reads them: a refused one rules nothing
  const annotations = planNewAnnotations(input, opts.annotations ?? [], typeOf, refused, standing);
  // THE BACK-JUMP (A41), over the movers: every placed END and every changed END
  const movedEnds = proposed.filter((p) => p.end !== p.a.chapter).map((p) => ({ series_id: p.a.series_id, episode: p.a.episode, chapter: p.end }));
  const placedEnds = placing.map((x) => ({ series_id: x.f.series_id, episode: x.f.episode, chapter: x.end }));
  const jumps = backJumps(input, opts.isRearrangement ?? isRearrangementAnchor, annotations.filter((a) => !a.held.length).map((a) => a.set), movedEnds, placedEnds, deleted);
  const positions: PositionPlan[] = proposed.map((p) => {
    const { a } = p, sid = a.series_id, ep = a.episode, type = typeOf.get(key(sid, ep)) ?? null;
    const gates: string[] = [], held: string[] = [];
    for (const j of jumps.get(key(sid, ep)) ?? []) (j.hold ? held : gates).push(j.line);
    if (p.start != null && p.start > p.end) held.push(`START ${p.start} is above END ${p.end}`);
    if (isAnchorSuppressed(sid, ep)) held.push('A44: ruled position-less; refused');
    const noncanon = anchorsOnNoncanonRows([{ series_id: sid, episode: ep, chapter: p.end, source: 'manual' }], [{ series_id: sid, number: ep, type }]);
    if (noncanon.length) held.push(`A1: a ${noncanon[0].rowType} row carries no anchor; refused`);
    if (p.start != null) {
      const s = sliverStart(p.sentence, p.start);
      if (s.start !== p.start) held.push(`A10 would move START ${p.start} -> ${s.start} (lead ${q(s.lead.slice(0, 60))}, ${s.reason})`);
      else gates.push(`A10 START ${p.start} holds (${s.reason})`);
    }
    const nk = key(sid, ep + 1);
    const nextStart = startOf(nk);
    const e = sliverEnd(p.sentence, p.end, nextStart);
    if (e.end !== p.end) held.push(`A47 would move END ${p.end} -> ${e.end} (tail ${q(e.tail.slice(0, 60))}, ${e.pages} pp, ${e.reason})`);
    else gates.push(`A47 END ${p.end} holds (${e.reason}; next START ${nextStart ?? 'none'})`);
    // the NEIGHBOR TABLE (the header): a changed START is the previous position's next START
    if (p.start !== a.start_chapter && p.start != null) previousRead(sid, ep, p.start, gates, held);
    let volume = a.volume;
    if (p.end !== a.chapter) {
      volume = volumeForChapter(input.bounds.get(sid) ?? [], p.end);
      gates.push(`volume v${a.volume ?? '·'} -> v${volume ?? '·'} (${volume != null ? 'the boundary table\'s for the new END' : 'no boundary row for the new END'})`);
    }
    const tier = (EPISODE_CHAPTER_DERIVATION_WRITERS as readonly string[]).includes(a.source) ? 'manual' : a.source;
    gates.push(`tier ${a.source} -> ${tier}${tier !== a.source ? ' (P8)' : ''}`);
    const set: Record<string, unknown> = { chapters_adapted: p.sentence, start_chapter: p.start, chapter: p.end, volume, source: tier };
    const expect: Record<string, unknown> = { chapters_adapted: a.chapters_adapted, start_chapter: a.start_chapter, chapter: a.chapter, volume: a.volume, source: a.source };
    if (opts.note) {
      // appended once: a note that already carries the words keeps them as they are
      const words = opts.note;
      set.note = a.note && a.note.includes(words) ? a.note : a.note ? `${a.note} | ${words}` : words;
      expect.note = a.note;
    }
    return { series_id: sid, episode: ep, type, changes: p.changes, gates: [...held, ...gates], held, set, expect };
  });
  const firsts: FirstPlan[] = placing.map(({ f, start, end }) => {
    const sid = f.series_id, ep = f.episode, k = key(sid, ep);
    const row = typeOf.has(k), type = typeOf.get(k) ?? null;
    const gates: string[] = [], held: string[] = [];
    if (!row) held.push('no episode row: a first position is placed on a row that stands (a row-less anchor is A42\'s, its row lineage G57\'s: curate it)');
    const noncanon = anchorsOnNoncanonRows([{ series_id: sid, episode: ep, chapter: end, source: 'manual' }], [{ series_id: sid, number: ep, type }]);
    if (noncanon.length) held.push(`A1: a ${noncanon[0].rowType} row carries no anchor; held`);
    else if (row && type == null) held.push('an untyped row: its type decides whether it takes a position (A1); held until it is typed');
    else if (row) gates.push(`A1: a ${type} row takes a position`);
    if (isAnchorSuppressed(sid, ep)) held.push('A44: ruled position-less; held');
    const s = sliverStart(f.sentence, start);
    if (s.start !== start) held.push(`A10 would move START ${start} -> ${s.start} (lead ${q(s.lead.slice(0, 60))}, ${s.reason})`);
    else gates.push(`A10 START ${start} holds (${s.reason})`);
    const nextStart = startOf(key(sid, ep + 1));
    const e = sliverEnd(f.sentence, end, nextStart);
    if (e.end !== end) held.push(`A47 would move END ${end} -> ${e.end} (tail ${q(e.tail.slice(0, 60))}, ${e.pages} pp, ${e.reason})`);
    else gates.push(`A47 END ${end} holds (${e.reason}; next START ${nextStart ?? 'none'})`);
    previousRead(sid, ep, start, gates, held);
    for (const j of jumps.get(k) ?? []) (j.hold ? held : gates).push(j.line);
    const volume = volumeForChapter(input.bounds.get(sid) ?? [], end);
    gates.push(`volume v${volume ?? '·'} (${volume != null ? 'the boundary table\'s for the END' : 'no boundary row for the END'})`);
    gates.push('tier manual (P8)');
    const set: FirstPlan['set'] = { series_id: sid, episode: ep, chapters_adapted: f.sentence, start_chapter: start, chapter: end, volume, source: 'manual', note: opts.note || null };
    return { series_id: sid, episode: ep, type, row, why: f.why, gates: [...held, ...gates], held, set };
  });
  const count = positions.reduce((n, p) => n + p.changes.length, 0) + firsts.length + deletion.positions.length + annotations.length;
  // a plan of changes alone hashes as it did before first positions, deletions and new annotations (a printed apply line holds)
  const hash = firsts.length || deletion.positions.length || annotations.length
    ? createHash('sha256').update(JSON.stringify([researchPlanHash(positions), firsts.map((f) => f.set), deletion.hash, annotations.map((a) => a.set)])).digest('hex').slice(0, 12)
    : researchPlanHash(positions);
  return { positions, firsts, deletions: deletion.positions, annotations, unplaced, standing, refused, changes: count, hash };
}

/** the new annotations' plan (the header: A NEW ANNOTATION): refused by name, or standing, or planned */
function planNewAnnotations(input: ResearchInput, items: readonly NewAnnotation[], typeOf: Map<string, string | null>, refused: string[], standing: string[]): AnnotationPlan[] {
  const out: AnnotationPlan[] = [];
  const seen = new Set<string>();
  const words = (v: { chapters: string | null; note: string | null }) => `chapters ${q(v.chapters)}, note ${q(v.note)}`;
  for (const n of [...items].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || a.kind.localeCompare(b.kind))) {
    const at = `${n.series_id} ep ${n.episode} new ${n.kind}`;
    const k = `${key(n.series_id, n.episode)}#${n.kind}`;
    if (seen.has(k)) { refused.push(`${at}: written twice; one new annotation a key`); continue; }
    seen.add(k);
    if (!n.note.trim()) { refused.push(`${at}: no note; a new fact says what it is`); continue; }
    const set = { series_id: n.series_id, episode: n.episode, kind: n.kind, chapters: n.chapters, note: n.note, origin: 'research' as const };
    const problem = annotationProblem(set);
    if (problem) { refused.push(`${at}: upsertAnnotation's gate refuses it: ${problem}`); continue; }
    if (standingAnnotationHolds(n.series_id, n.episode, n.kind)) { refused.push(`${at}: a standing T26 ruling holds this key (lib/rulings/standing-annotations.ts, asserted by the heal on every run); the fact changes in that entry`); continue; }
    const here = (input.annotations ?? []).filter((a) => a.series_id === n.series_id && a.episode === n.episode);
    const same = here.find((a) => a.kind === n.kind);
    if (same) {
      if ((same.chapters ?? null) === n.chapters && same.note === n.note) standing.push(`${at}: already stands (${words({ chapters: same.chapters ?? null, note: same.note ?? null })})`);
      else refused.push(`${at}: one of its kind stands (${words({ chapters: same.chapters ?? null, note: same.note ?? null })}); the new one is ${words(n)}, and an upsert of the kind replaces the stored fact. A stored annotation is corrected (lib/annotation-research-write.ts) or retired (A45), never written over`);
      continue;
    }
    const kk = key(n.series_id, n.episode);
    const held = typeOf.has(kk) ? [] : ['no episode row: a fact is written on a row that stands (its row lineage is G57\'s: curate it); held'];
    out.push({ series_id: n.series_id, episode: n.episode, type: typeOf.get(kk) ?? null, row: typeOf.has(kk), stored: here.map((a) => a.kind).sort(), why: n.why, held, set });
  }
  return out;
}

/** THE BACK-JUMP (the header): for each series the plan places or moves an END in, its positions as the plan leaves them
 * (the stored ones less the rows the plan deletes, ENDs as changed, placed), each read by isRearrangementAnchor with the
 * stored annotations and the plan's new ones. A MOVER is a placed END or a changed END. Answers, by position key, an
 * `A41 …` line: a hold on a mover that is an unruled back-jump, or on the mover that first raised the maximum a LATER
 * position now falls below unruled when it did not before (read on the same set, the deleted rows left out, so a
 * carrier the plan deletes never hides a jump); a gate line, not a hold, where a mover's back-jump is ruled */
type BackJump = { line: string; hold: boolean };
type Point = { series_id: string; episode: number; chapter: number };
function backJumps(input: ResearchInput, isRuled: typeof isRearrangementAnchor, planned: readonly SeriesMark[], moved: readonly Point[], placed: readonly Point[], deleted: ReadonlySet<string>): Map<string, BackJump[]> {
  const out = new Map<string, BackJump[]>();
  const add = (k: string, line: string, hold = true) => out.set(k, [...(out.get(k) ?? []), { line, hold }]);
  for (const sid of [...new Set([...moved, ...placed].map((p) => p.series_id))]) {
    const marks: SeriesMark[] = [...(input.annotations ?? []), ...planned].filter((m) => m.series_id === sid);
    // the neighbor set before the plan: the stored positions, less the rows the plan deletes (both readings use it)
    const base = input.anchors.filter((a) => a.series_id === sid && !deleted.has(key(sid, a.episode))).map((a) => ({ episode: a.episode, chapter: Number(a.chapter) }));
    const ends = new Map(base.map((b) => [b.episode, b.chapter]));
    for (const c of [...moved, ...placed]) if (c.series_id === sid) ends.set(c.episode, c.chapter);
    const after = [...ends].map(([episode, chapter]) => ({ episode, chapter })).sort((a, b) => a.episode - b.episode);
    const movers = new Set([...moved, ...placed].filter((p) => p.series_id === sid).map((p) => p.episode));
    /** the earlier positions this one falls below; empty when it is no back-jump */
    const above = (c: { episode: number; chapter: number }, all: readonly { episode: number; chapter: number }[]) => all.filter((o) => o.episode < c.episode && o.chapter > c.chapter);
    for (const c of after) {
      const over = above(c, after);
      if (!over.length) continue;
      const ruled = isRuled(c, marks, after);
      if (movers.has(c.episode)) {
        const top = over.reduce((m, o) => (o.chapter > m.chapter ? o : m));
        add(key(sid, c.episode), ruled
          ? `A41 back-jump ruled: END ${c.chapter} below ep ${top.episode}'s END ${top.chapter}, by a rearranged or graft annotation on ep ${c.episode} naming ch ${c.chapter}`
          : `A41 back-jump: END ${c.chapter} falls below ep ${top.episode}'s END ${top.chapter}, and no rearranged or graft annotation on ep ${c.episode} names ch ${c.chapter}, stored or new (isRearrangementAnchor); held`, !ruled);
        continue;
      }
      if (ruled) continue;
      const was = base.find((b) => b.episode === c.episode);
      if (was && above(was, base).length && !isRuled(was, marks, base)) continue; // an unruled back-jump before the plan: not this plan's
      const raiser = over.find((o) => movers.has(o.episode));
      if (raiser) add(key(sid, raiser.episode), `A41 back-jump made: this END ${raiser.chapter} puts ep ${c.episode}'s END ${c.chapter} below it, and no rearranged or graft annotation on ep ${c.episode} names ch ${c.chapter} (isRearrangementAnchor); held`);
    }
  }
  return out;
}

/** what --expect-plan holds: every position's columns as set and as read */
export const researchPlanHash = (positions: readonly Pick<PositionPlan, 'series_id' | 'episode' | 'set' | 'expect'>[]): string =>
  createHash('sha256').update(JSON.stringify(positions.map((p) => ({ series_id: p.series_id, episode: p.episode, set: p.set, expect: p.expect })))).digest('hex').slice(0, 12);

/** the flags a dry run prints for its apply line; null while anything is refused or held (curate first) */
export const researchApplyFlags = (plan: ResearchPlan): string | null =>
  plan.refused.length || [...plan.positions, ...plan.firsts, ...plan.annotations].some((p) => p.held.length) ? null : `--apply --expect-changes ${plan.changes} --expect-plan ${plan.hash}`;

/** the reads the plan needs (the positions with their continue columns, which a deletion holds its row to; every
 * annotation of the series), through the caller's reader (lib/db.ts#selectAll in a script) and its boundary reader
 * (lib/anchors.ts#boundsFor, which this pure file does not import: anchors.ts opens the database client) */
export type Reader = <T>(table: string, select: string, filter: (q: any) => any) => Promise<T[]>; // eslint-disable-line @typescript-eslint/no-explicit-any
export async function readResearchInput(read: Reader, seriesIds: readonly string[], boundsOf: (mangaAnilistId: number | null) => Promise<VolumeBound[]>): Promise<ResearchInput> {
  const ids = [...new Set(seriesIds)];
  const anchors = await read<ResearchInput['anchors'][number]>('chapter_anchors', 'series_id, episode, chapter, start_chapter, chapters_adapted, volume, source, note, continue_chapter, continue_kind, continue_note, continue_source', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  const types = await read<ResearchInput['types'][number]>('episodes', 'series_id, number, type', (x) => x.in('series_id', ids).order('series_id').order('number'));
  const series = await read<{ id: string; manga_anilist_id: number | null }>('series', 'id, manga_anilist_id', (x) => x.in('id', ids).order('id'));
  // every annotation: the back-jump's legal-maker (isRearrangementAnchor picks its kinds) and what a new one meets
  const annotations = await read<SeriesMark>('episode_annotations', 'series_id, episode, kind, chapters, note, origin', (x) => x.in('series_id', ids).order('series_id').order('episode').order('kind'));
  const bounds = new Map<string, VolumeBound[]>();
  for (const s of series) bounds.set(s.id, await boundsOf(s.manga_anilist_id)); // the script passes lib/anchors.ts#boundsFor
  return { anchors, types, bounds, annotations };
}

type Answer<T> = PromiseLike<{ data: T | null; error: { message: string } | null }>;
/** a filtered statement of the client: each filter narrows the one statement it builds */
export interface Filtered<T> { eq(column: string, value: unknown): Filtered<T>; is(column: string, value: null): Filtered<T>; in(column: string, values: readonly unknown[]): Filtered<T>; select(columns: string): Answer<T[]> }
/** the part of a Supabase client the apply uses */
export interface AnchorClient {
  from(table: 'chapter_anchors' | 'series' | 'episode_annotations'): {
    update(set: Record<string, unknown>): Filtered<Record<string, unknown>>; select(columns: string): Query<Record<string, unknown>>;
    /** a plain INSERT (never an upsert): the table's key refuses a row that stands */
    insert(row: Record<string, unknown>): { select(columns: string): Answer<Record<string, unknown>[]> };
    delete(): Filtered<Record<string, unknown>>;
  };
}
/** a read: filters, then awaited */
export type Query<T> = { eq(column: string, value: unknown): Query<T>; is(column: string, value: null): Query<T> } & Answer<T[]>;
/** one position's compare-and-set: the UPDATE matches the row only while every written column holds the planned-against value
 * (lib/continues.ts#applyContinueRulings holds its rows the same way) */
export const casFilters = <T>(f: Filtered<T>, p: Pick<PositionPlan, 'series_id' | 'episode' | 'expect'>): Filtered<T> => {
  let out = f.eq('series_id', p.series_id).eq('episode', p.episode);
  for (const [c, v] of Object.entries(p.expect)) out = v === null ? out.is(c, null) : out.eq(c, v);
  return out;
};

/** the apply: held to the dry run's count and hash; then the new annotations (upsertAnnotation, `upsert` in a test), the first positions (one plain
 * INSERT each, read back), the changes (one compare-and-set UPDATE a position) and the deletions (one compare-and-set
 * DELETE each), each in plan order; `review` sets asterisk_review 'pending' on the touched series where it is null.
 * Throws on any refusal, held entry, moved plan or failed compare; every stop names what is already written */
export async function applyResearchedPlan(o: { client: AnchorClient; plan: ResearchPlan; expectChanges: number; expectPlan: string; review?: boolean; log: (s: string) => void; upsert?: (a: AnnotationRow, opts?: { ignoreDuplicates?: boolean }) => Promise<void> }): Promise<{ positions: number; changes: number }> {
  const { plan } = o;
  const heldCount = [...plan.positions, ...plan.firsts, ...plan.annotations].filter((p) => p.held.length).length;
  if (plan.refused.length || heldCount) throw new Error(`${plan.refused.length} refused and ${heldCount} held by a gate: curate them and dry-run again. Nothing written`);
  if (plan.changes !== o.expectChanges || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.changes} changes, ${plan.hash}; the run expected ${o.expectChanges}, ${o.expectPlan}. Dry-run again. Nothing written`);
  // what stands written so far, said in every stop: the annotations, the positions placed, changed and deleted
  const done = { annotations: [] as string[], placed: [] as Point[], changed: [] as Point[], deleted: [] as Point[] };
  const eps = (ps: readonly Point[]) => [...new Set(ps.map((p) => p.series_id))].map((sid) => `${sid} ${runs(ps.filter((p) => p.series_id === sid).map((p) => p.episode))}`).join(', ');
  const written = () => [
    done.annotations.length ? done.annotations.map((a) => `annotation ${a} written`).join(', ') : 'no annotation written',
    done.placed.length ? `positions placed: ${eps(done.placed)}` : 'no position placed',
    ...(plan.positions.length ? [done.changed.length ? `positions changed: ${eps(done.changed)}` : 'no position changed'] : []),
    done.deleted.length ? `deleted: ${eps(done.deleted)}` : 'nothing deleted',
  ].join('; ');
  const stop = (what: string): never => { throw new Error(`${what}. Already written: ${written()}`); };
  // the new annotations first: each read by its key, written by an upsert that CANNOT replace (ignoreDuplicates: a row of
  // the kind that lands between the read and the write stays as it is), then read back: the stored row must be the
  // planned one, or the run stops
  const upsert = o.upsert ?? upsertAnnotation;
  const annotationRow = async (a: AnnotationPlan) => {
    const { data, error } = await o.client.from('episode_annotations').select('series_id, episode, kind, chapters, note').eq('series_id', a.series_id).eq('episode', a.episode).eq('kind', a.set.kind);
    if (error) stop(`${a.series_id} ep ${a.episode} ${a.set.kind}: ${error.message}`);
    return data?.[0] ?? null;
  };
  for (const a of plan.annotations) {
    const at = `${a.series_id} ep ${a.episode} ${a.set.kind}`;
    const planned = JSON.stringify({ chapters: a.set.chapters, note: a.set.note });
    const before = await annotationRow(a);
    if (before) stop(`${at}: a row of the kind appeared since the dry run (${JSON.stringify(before)}); the plan writes ${planned}, and nothing replaces a stored fact. Nothing written there`);
    await upsert(a.set, { ignoreDuplicates: true });
    const back = await annotationRow(a);
    if (!back || (back.chapters ?? null) !== a.set.chapters || back.note !== a.set.note) stop(`${at}: read back after the write, ${JSON.stringify(back)}; planned ${planned}. A row of the kind landed between the read and the write, or none was written: nothing written over it`);
    done.annotations.push(`${a.set.kind}{${a.set.chapters ?? ''}} on ${a.series_id} ep ${a.episode}`);
    o.log(`  annotated ${at}: ${q(a.set.chapters)}`);
  }
  const cols = 'series_id, episode, chapters_adapted, start_chapter, chapter, volume, source, note';
  for (const f of plan.firsts) {
    const at = `${f.series_id} ep ${f.episode}`;
    const { error } = await o.client.from('chapter_anchors').insert(f.set).select('series_id, episode');
    if (error) {
      const { data: now } = await o.client.from('chapter_anchors').select(cols).eq('series_id', f.series_id).eq('episode', f.episode);
      stop(`${at}: the INSERT was refused (${error.message}). Planned ${JSON.stringify(f.set)}; stored now ${JSON.stringify(now?.[0] ?? null)}. Nothing written there`);
    }
    let read = o.client.from('chapter_anchors').select(cols);
    for (const [c, v] of Object.entries(f.set)) read = v === null ? read.is(c, null) : read.eq(c, v);
    const { data: back, error: readError } = await read;
    done.placed.push({ series_id: f.series_id, episode: f.episode, chapter: f.set.chapter }); // the INSERT landed, whatever the read finds
    if (readError || !back || back.length !== 1) stop(`${at}: read back after the INSERT, ${back?.length ?? 0} rows hold the planned columns ${JSON.stringify(f.set)}${readError ? ` (${readError.message})` : ''}; one expected`);
    o.log(`  placed ${at}: first position ${q(f.set.chapters_adapted)}, START ${f.set.start_chapter}, END ${f.set.chapter}`);
  }
  for (const p of plan.positions) {
    const { data, error } = await casFilters(o.client.from('chapter_anchors').update(p.set), p).select('series_id, episode');
    if (error) stop(`${p.series_id} ep ${p.episode}: ${error.message}`);
    if (!data || data.length !== 1) {
      const changed = Object.keys(p.expect).join(', ');
      const { data: now } = await o.client.from('chapter_anchors').select(changed).eq('series_id', p.series_id).eq('episode', p.episode);
      stop(`${p.series_id} ep ${p.episode}: the row is not what the plan read. Planned against ${JSON.stringify(p.expect)}; stored now ${JSON.stringify(now?.[0] ?? null)}. Nothing written there`);
    }
    done.changed.push({ series_id: p.series_id, episode: p.episode, chapter: Number(p.set.chapter) });
    o.log(`  wrote ${p.series_id} ep ${p.episode}: ${p.changes.map((c) => c.field).join(', ')}`);
  }
  // the deletions LAST, each a compare-and-set DELETE held to every column as read (planAnchorDeletions's expect)
  for (const d of plan.deletions) {
    const { data, error } = await casFilters(o.client.from('chapter_anchors').delete(), d).select('series_id, episode');
    if (error) stop(`${d.series_id} ep ${d.episode} delete: ${error.message}`);
    if (!data || data.length !== 1) stop(`${d.series_id} ep ${d.episode} delete: the row is not what the plan read (planned against ${JSON.stringify(d.expect)}). Nothing deleted there`);
    done.deleted.push({ series_id: d.series_id, episode: d.episode, chapter: Number(d.expect.chapter) });
    o.log(`  deleted ${d.series_id} ep ${d.episode} (${d.type})`);
  }
  if (o.review && (plan.positions.length || plan.firsts.length || plan.deletions.length || plan.annotations.length)) {
    const ids = [...new Set([...plan.positions, ...plan.firsts, ...plan.deletions, ...plan.annotations].map((p) => p.series_id))];
    const { error } = await o.client.from('series').update({ asterisk_review: 'pending' }).in('id', ids).is('asterisk_review', null).select('id');
    if (error) stop(`asterisk_review: ${error.message}`);
  }
  return { positions: done.annotations.length + done.placed.length + done.changed.length + done.deleted.length, changes: plan.changes };
}

/** episodes as runs: [1, 2, 3, 5] → '1-3, 5' */
const runs = (episodes: readonly number[]): string => {
  const out: string[] = [];
  const sorted = [...episodes].sort((a, b) => a - b);
  for (let i = 0; i < sorted.length; i++) {
    let j = i;
    while (j + 1 < sorted.length && sorted[j + 1] === sorted[j] + 1) j++;
    out.push(i === j ? `${sorted[i]}` : `${sorted[i]}-${sorted[j]}`);
    i = j;
  }
  return out.join(', ');
};

// ---- THE MAP (the header): a batch map's entries for first positions, deletions and new annotations, and the dry run's
// lines, one a row, stored first (apply-batch's recap baseline), the series named on each
type EntryBase = { series: string; episode: number; why: string; confidence?: 'high' | 'medium' };
/** a position for an episode that holds none. Its sentence, START and END are TYPED in the map, and `source` names the
 * verdict file or note they rest on: changesOf's checks (a held file refused, a list that is not settled refused, the
 * value read from the file, never retyped) do not read it, so the session's read of the dry run, against that source,
 * is the check that the typed values are the source's */
export type FirstPositionEntry = EntryBase & { kind: 'first_position'; sentence: string; start: string; end: string; source: string };
/** A6's deletion of a position A1 forbids, held to the sentence, START and END the ruling read */
export type DeletePositionEntry = EntryBase & { kind: 'delete_position'; sentence: string | null; start: string | null; end: string; source?: string };
/** a new annotation, written through upsertAnnotation before the positions */
export type AnnotationNewEntry = EntryBase & { kind: 'annotation_new'; annotation: AnnotationKind; chapters: string | null; note: string; source?: string };
export type PositionMapEntry = FirstPositionEntry | DeletePositionEntry | AnnotationNewEntry;
export const POSITION_ENTRY_KINDS = ['first_position', 'delete_position', 'annotation_new'] as const;
export const isPositionEntry = (e: { kind: string }): e is PositionMapEntry => (POSITION_ENTRY_KINDS as readonly string[]).includes(e.kind);

/** a map's position entries as the plan's options */
export function positionItemsOf(entries: readonly PositionMapEntry[]): Required<Pick<ResearchOptions, 'firsts' | 'deletions' | 'annotations'>> {
  const why = (e: PositionMapEntry) => (e.source ? `${e.why} (rests on ${e.source})` : e.why);
  const out = { firsts: [] as FirstPosition[], deletions: [] as AnchorDeletion[], annotations: [] as NewAnnotation[] };
  for (const e of entries) {
    if (e.kind === 'first_position') out.firsts.push({ series_id: e.series, episode: e.episode, sentence: e.sentence, start: e.start, end: e.end, why: why(e) });
    else if (e.kind === 'delete_position') out.deletions.push({ series_id: e.series, episode: e.episode, rule: 'A1', why: why(e), expects: { chapters_adapted: e.sentence, start_chapter: e.start, chapter: e.end } });
    else out.annotations.push({ series_id: e.series, episode: e.episode, kind: e.annotation, chapters: e.chapters, note: e.note, why: why(e) });
  }
  return out;
}

const storedType = (row: boolean, type: string | null) => (row ? (type ?? 'untyped') : 'no row');
/** each first position, the recap baseline's one line, stored first, then its gates and why:
 * `series ep N — stored: {type}, no position → proposed: "<sentence>", START a, END b, vol v (derived)`, or `→ held: <why>`
 * where a gate holds it; each refused one `series ep N — stored: {type}, <stored> → refused: <why>` */
export function firstPositionLines(plan: ResearchPlan): string[] {
  const out: string[] = [];
  const lines = [
    ...plan.firsts.map((f) => ({ ep: f.episode, sid: f.series_id, rows: ((): string[] => {
      const vol = f.set.volume != null ? `vol ${f.set.volume} (derived)` : 'vol · (no boundary row for the END)';
      const asked = `${q(f.set.chapters_adapted)}, START ${f.set.start_chapter}, END ${f.set.chapter}, ${vol}`;
      const head = `  ${f.series_id} ep ${f.episode} — stored: ${storedType(f.row, f.type)}, no position → ${f.held.length ? `held: ${f.held.join('; ')} (would place ${asked})` : `proposed: ${asked}`}`;
      return [head, ...f.gates.filter((g) => !f.held.includes(g)).map((g) => `    gate: ${g}`), `    why: ${f.why}`];
    })() })),
    ...plan.unplaced.map((u) => ({ ep: u.episode, sid: u.series_id, rows: [`  ${u.series_id} ep ${u.episode} — stored: ${storedType(u.row, u.type)}, ${u.stored} → refused: ${u.reason} (asked ${u.asked})`] })),
  ].sort((a, b) => a.sid.localeCompare(b.sid) || a.ep - b.ep);
  for (const l of lines) out.push(...l.rows);
  return out;
}
/** `series ep N — stored: {type}, "<sentence>", START a, END b[, continue c] → proposed: no position (A1)`, what goes with it, its why */
export function deletionLines(plan: ResearchPlan): string[] {
  const out: string[] = [];
  for (const d of plan.deletions) {
    const e = d.expect;
    out.push(`  ${d.series_id} ep ${d.episode} — stored: ${d.type}, ${q(e.chapters_adapted)}, START ${e.start_chapter ?? '·'}, END ${e.chapter}${e.continue_chapter != null ? `, continue ${e.continue_chapter}` : ''} → proposed: no position (A1)`);
    for (const x of d.said) out.push(`    said: ${x}`);
    out.push(`    why: ${d.why}`);
  }
  return out;
}
/** `series ep N — stored: {type}[, annotations: kinds] → proposed: + {kind} {chapters}: "<note>"` (`→ held: <why>` where
 * held), its why */
export function annotationLines(plan: ResearchPlan): string[] {
  const out: string[] = [];
  for (const a of plan.annotations) {
    const fact = `+ ${a.set.kind}${a.set.chapters != null ? ` ${a.set.chapters}` : ''}: ${JSON.stringify(a.set.note)}`;
    out.push(`  ${a.series_id} ep ${a.episode} — stored: ${storedType(a.row, a.type)}${a.stored.length ? `, annotations: ${a.stored.join(', ')}` : ''} → ${a.held.length ? `held: ${a.held.join('; ')} (would write ${fact})` : `proposed: ${fact}`}`);
    out.push(`    why: ${a.why}`);
  }
  return out;
}
/** the season, for each series a first position is placed in: every episode from the plan's first to its last in that
 * series, stored and planned rows together, an episode with no position said so. Headed "after the apply" only for a plan
 * that can apply (researchApplyFlags); otherwise "as it would stand if the held entries were curated", each held row
 * tagged with its hold and each refused first position shown as stored, with its refusal */
export function seasonLines(input: ResearchInput, plan: ResearchPlan): string[] {
  const out: string[] = [];
  const typeOf = new Map(input.types.map((t) => [key(t.series_id, t.number), t.type]));
  const applies = researchApplyFlags(plan) != null;
  for (const sid of [...new Set(plan.firsts.map((f) => f.series_id))].sort()) {
    const eps = [...plan.firsts, ...plan.positions, ...plan.deletions, ...plan.annotations, ...plan.unplaced].filter((x) => x.series_id === sid).map((x) => x.episode);
    const lo = Math.min(...eps), hi = Math.max(...eps);
    out.push(`  ${sid} ${applies ? 'after the apply' : 'as it would stand if the held entries were curated'}, eps ${lo}-${hi} (stored and planned together):`);
    for (let ep = lo; ep <= hi; ep++) {
      const k = key(sid, ep);
      const type = storedType(typeOf.has(k), typeOf.get(k) ?? null);
      const f = plan.firsts.find((x) => x.series_id === sid && x.episode === ep);
      const p = plan.positions.find((x) => x.series_id === sid && x.episode === ep);
      const a = input.anchors.find((x) => x.series_id === sid && x.episode === ep);
      const gone = plan.deletions.some((x) => x.series_id === sid && x.episode === ep);
      const no = plan.unplaced.find((x) => x.series_id === sid && x.episode === ep);
      const tag = (held: string[], ok: string) => (held.length ? `held: ${held.join('; ')}` : ok);
      const at = f ? { v: f.set, tag: tag(f.held, 'placed') } : p ? { v: p.set, tag: tag(p.held, 'changed') } : a && !gone ? { v: a as unknown as Record<string, unknown>, tag: 'stored' } : null;
      const refusal = no ? `; first position refused: ${no.reason}` : '';
      out.push(at
        ? `    ep ${ep}  ${type}  ${q(at.v.chapters_adapted)}  START ${at.v.start_chapter ?? '·'}  END ${at.v.chapter}  vol ${at.v.volume ?? '·'}  (${at.tag}${refusal})`
        : `    ep ${ep}  ${type}  no position${gone ? ' (deleted)' : no ? ` (first position refused: ${no.reason})` : ''}`);
    }
  }
  return out;
}

// NOTE CORRECTIONS AND CURATED DELETIONS (batch 26's follow-ups to wave 1, my rulings of 2026-12-16, call 47; R33, 2026-12-20). Two shapes the
// writer above has no path for, split the same way (a pure plan, a compare-and-set apply):
// - A NOTE CORRECTION (planNoteAppends, the name it had when it appended): a batch's words on a position's `note` or
//   `continue_note` when nothing else of the row changes. The words go IN PLACE of the stored words the correction
//   names as untrue (`untrue`), and every other character of the note is kept as stored (R33, my ruling of 2026-12-20:
//   words new evidence invalidates are not kept; where they came from is in the ruling's record, never the note). Never
//   a whole-note write (apply-batch's trap: batch 24's would have dropped earlier rulings' words and per-row markers).
//   The one decision is replacementOf, which both correction writers ask: `untrue` must be in the stored note exactly
//   once (none: the words were reworded since they were read; two or more: refused, naming the count, since which one
//   is meant cannot be told); words that hold the untrue words are refused (a second run would replace them again), as
//   is a note that holds both (an earlier writer appended: the correction names the whole span as untrue). A note that
//   no longer holds `untrue` and already holds the words as whole words stands, so a second run plans nothing; words
//   found only inside a longer word ("ch 3" in "ch 30") are not carried. Refused too: a position with no row, an empty
//   correction, a second correction of one field of one position, and a position whose anchor the same apply deletes
//   (apply-batch's regenesis trap: a write to a deleted row lands nothing). A correction whose words
//   speak of the position's sentence, START, END or continue names them (`restsOn`, required: an empty list is said,
//   never defaulted): their values as read are held in the WHERE and the hash, so a row whose values moved since the dry
//   run is not written. Words that hold a '|' are refused: the separator is the note's between rulings' clauses.
//   noteAppendLines prints each plan's stored note and its planned one.
//   A DERIVATION-TIER ROW (afg, mu, afg-continua; round 3, 2026-12-16): P8 moves a row to manual for a repaired VALUE, and
//   a note is not one. Moving the row for a note would take its START, END and sentence off its source's re-derive, and
//   leaving it would let that re-derive write over the note; so a note-only append there is REFUSED by name (the row's
//   note is its source's; the fact belongs in a ruling map, or with a repaired value). Where the same run repairs a value
//   on that row through planResearchedChanges, which moves it to manual (`moving`, from movedToManual), the append rides
//   on that move: it is planned holding its note and the values it rests on, never the source, so it lands whichever of
//   the two statements runs first, and two corrections on that row both land.
// - A CURATED DELETION (planAnchorDeletions): A6's deletion map, the answer to an A1 hit. It deletes only a row typed
//   filler (a canon or mixed row, an untyped one and any other word are refused: a deletion there is not A1's). An absent
//   row stands. A curated continue on the row (C7) is named in the plan, since it goes with the row. The apply deletes
//   the row only while every column is as read. A6's other half, the honest terminal recorded on the last canon or mixed
//   episode, is not this writer's: an anchor where no row stands is minted by no writer here.
// Both applies match one row each by every column they hold to (a NULL by IS) and stop on the first that matches none.

/** the note column a batch's words correct */
export type NoteField = 'note' | 'continue_note';
/** the values a correction's words may rest on */
export type RestsOn = 'chapters_adapted' | 'start_chapter' | 'chapter' | 'continue_chapter';
/** one correction of a note: `untrue` the stored words it replaces, `words` what goes in their place, `restsOn` the values its words speak of */
export type NoteAppend = { series_id: string; episode: number; field: NoteField; untrue: string; words: string; why: string; restsOn: readonly RestsOn[] };
export type StoredNotes = { series_id: string; episode: number; note: string | null; continue_note: string | null; source: string; chapter: number; start_chapter: number | null; chapters_adapted: string | null; continue_chapter: number | null };
export type NoteAppendPosition = { series_id: string; episode: number; field: NoteField; why: string; set: Record<string, string>; expect: Record<string, unknown> };
export type NoteAppendPlan = { positions: NoteAppendPosition[]; standing: string[]; refused: string[]; hash: string };

/** the times `words` stand in `text`, overlapping ones counted ("aa" stands twice in "aaa") */
export const timesHeld = (text: string | null, words: string): number => {
  let n = 0;
  if (text && words) for (let i = text.indexOf(words); i >= 0; i = text.indexOf(words, i + 1)) n++;
  return n;
};
const WORDISH = /[\p{L}\p{N}]/u;
/** `words` stand in `text` as whole words, never inside a longer word or number ("ch 3" is not in "ch 30") */
export const holdsWords = (text: string | null, words: string): boolean => {
  if (!text || !words) return false;
  const open = WORDISH.test(words[0]), close = WORDISH.test(words[words.length - 1]);
  for (let i = text.indexOf(words); i >= 0; i = text.indexOf(words, i + 1)) {
    const before = text[i - 1], after = text[i + words.length];
    if (!(open && before && WORDISH.test(before)) && !(close && after && WORDISH.test(after))) return true;
  }
  return false;
};
/** a correction's answer: the note with the words in place of the untrue ones, a note that stands, or a refusal */
export type Replacement = { note: string } | { stands: string } | { refused: string };
/** R33: `words` IN PLACE of `untrue`, which the stored note must hold exactly once; every other character kept as
 * stored. Both correction writers ask it (planNoteAppends, annotation-research-write.ts#planAnnotationCorrections) */
export function replacementOf(note: string | null, untrue: string, words: string): Replacement {
  const w = words.trim();
  if (w.includes(untrue)) return { refused: `the words hold the untrue words ${q(untrue)}; a second run would find them again and replace them again` };
  const n = timesHeld(note, untrue);
  if (n === 0) return holdsWords(note, w) ? { stands: `already carries the words in place of ${q(untrue)}` } : { refused: `the stored note does not hold ${q(untrue)} today (found 0 times); read it again` };
  if (n > 1) return { refused: `the stored note holds ${q(untrue)} ${n} times; a correction replaces words found once, so name enough of them to be found once` };
  if (holdsWords(note, w)) return { refused: `the stored note holds both ${q(untrue)} and the words (an earlier append); name the whole span as untrue, so the words stand once` };
  const at = (note as string).indexOf(untrue);
  return { note: (note as string).slice(0, at) + w + (note as string).slice(at + untrue.length) };
}

/** the positions (`series#episode`) a researched plan moves from a derivation tier to manual (P8) */
export const movedToManual = (plan: Pick<ResearchPlan, 'positions'>): Set<string> =>
  new Set(plan.positions.filter((p) => p.set.source === 'manual' && p.expect.source !== 'manual').map((p) => key(p.series_id, p.episode)));

/** the note corrections' plan: pure. `deleting` names the positions (`series#episode`) the same apply deletes; `moving` those the
 * same run's researched value repair moves to manual (movedToManual) */
export function planNoteAppends(stored: readonly StoredNotes[], appends: readonly NoteAppend[], deleting: ReadonlySet<string> = new Set(), moving: ReadonlySet<string> = new Set()): NoteAppendPlan {
  const rows = new Map(stored.map((r) => [key(r.series_id, r.episode), r]));
  const positions: NoteAppendPosition[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Set<string>();
  const sorted = [...appends].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || a.field.localeCompare(b.field));
  for (const n of sorted) {
    const at = `${n.series_id} ep ${n.episode} ${n.field}`;
    const k = key(n.series_id, n.episode);
    if (seen.has(`${k}#${n.field}`)) { refused.push(`${at}: corrected twice; one correction a field`); continue; }
    seen.add(`${k}#${n.field}`);
    if (!Array.isArray(n.restsOn)) { refused.push(`${at}: restsOn is required; an empty list says the words rest on no position value`); continue; }
    if (!n.words.trim() || !n.untrue.trim()) { refused.push(`${at}: a correction names the words it replaces and the words in their place`); continue; }
    if (n.words.includes('|')) { refused.push(`${at}: the words hold a '|', the clause separator between rulings' words`); continue; }
    if (deleting.has(k)) { refused.push(`${at}: the same apply deletes this position's anchor; a correction there lands nothing`); continue; }
    const r = rows.get(k);
    if (!r) { refused.push(`${at}: no chapter_anchors position today`); continue; }
    const now = r[n.field];
    if ((EPISODE_CHAPTER_DERIVATION_WRITERS as readonly string[]).includes(r.source) && !moving.has(k)) { refused.push(`${at}: a ${r.source} row's note is its source's (P8 moves a row for a repaired value, never for a note); the fact belongs in a ruling map, or with a repaired value on this row`); continue; }
    const r33 = replacementOf(now, n.untrue, n.words);
    if ('stands' in r33) { standing.push(`${at}: ${r33.stands}`); continue; }
    if ('refused' in r33) { refused.push(`${at}: ${r33.refused}`); continue; }
    const set: Record<string, string> = { [n.field]: r33.note };
    const expect: Record<string, unknown> = { [n.field]: now };
    for (const c of n.restsOn) expect[c] = r[c] ?? null;
    positions.push({ series_id: n.series_id, episode: n.episode, field: n.field, why: n.why, set, expect });
  }
  return { positions, standing, refused, hash: researchPlanHash(positions) };
}

/** the note corrections' plan as printed: each position's stored note and its planned one, then what stands and is refused */
export function noteAppendLines(plan: NoteAppendPlan): string[] {
  const out: string[] = [];
  for (const p of plan.positions) out.push(`  ${p.series_id} ep ${p.episode} ${p.field}`, `    stored:  ${q(p.expect[p.field])}`, `    planned: ${q(p.set[p.field])}`);
  for (const s of plan.standing) out.push(`  STANDS ${s}`);
  for (const r of plan.refused) out.push(`  REFUSED ${r}`);
  return out;
}

/** one curated deletion: A6's answer to an A1 hit; `expects` the sentence, START and END the ruling read (as written) */
export type AnchorDeletion = { series_id: string; episode: number; rule: 'A1'; why: string; expects?: { chapters_adapted: string | null; start_chapter: string | null; chapter: string } };
/** the row as a deletion reads it: every column the apply holds it to */
export type DeletableAnchor = StoredAnchor & { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null };
export const DELETION_COLUMNS = ['chapter', 'start_chapter', 'chapters_adapted', 'volume', 'source', 'note', 'continue_chapter', 'continue_kind', 'continue_note', 'continue_source'] as const;
export type DeletionPosition = { series_id: string; episode: number; type: string; why: string; said: string[]; expect: Record<string, unknown> };
export type DeletionPlan = { positions: DeletionPosition[]; standing: string[]; refused: string[]; hash: string };

/** the deletions' plan: pure */
export function planAnchorDeletions(input: { anchors: readonly DeletableAnchor[]; types: ResearchInput['types'] }, deletions: readonly AnchorDeletion[]): DeletionPlan {
  const rows = new Map(input.anchors.map((a) => [key(a.series_id, a.episode), a]));
  const typeOf = new Map(input.types.map((t) => [key(t.series_id, t.number), t.type]));
  const positions: DeletionPosition[] = [], standing: string[] = [], refused: string[] = [];
  const seen = new Set<string>();
  for (const d of [...deletions].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode)) {
    const at = `${d.series_id} ep ${d.episode}`;
    const k = key(d.series_id, d.episode);
    if (seen.has(k)) { refused.push(`${at}: deleted twice`); continue; }
    seen.add(k);
    const a = rows.get(k);
    if (!a) { standing.push(`${at}: no anchor stands; nothing to delete`); continue; }
    const type = typeOf.get(k) ?? null;
    if (type !== 'filler') { refused.push(`${at}: the row is ${type ? `typed ${type}` : 'untyped'}, not filler; A1 does not forbid its anchor, so this is not A1's deletion`); continue; }
    if (d.expects) {
      const now = { chapters_adapted: a.chapters_adapted, start_chapter: a.start_chapter == null ? null : String(a.start_chapter), chapter: String(a.chapter) };
      const said = (v: typeof now) => `${q(v.chapters_adapted)}, START ${v.start_chapter ?? 'null'}, END ${v.chapter}`;
      if (now.chapters_adapted !== d.expects.chapters_adapted || now.start_chapter !== d.expects.start_chapter || now.chapter !== d.expects.chapter) { refused.push(`${at}: stored ${said(now)}; the deletion was ruled against ${said(d.expects)}`); continue; }
    }
    const said = a.continue_source === 'manual' && a.continue_chapter != null ? [`its curated continue ${a.continue_chapter} (C7) goes with the row; the walk's continue stands on the canon and mixed rows (C2)`] : [];
    const expect = Object.fromEntries(DELETION_COLUMNS.map((c) => [c, a[c] ?? null]));
    positions.push({ series_id: a.series_id, episode: a.episode, type, why: d.why, said, expect });
  }
  return { positions, standing, refused, hash: researchPlanHash(positions.map((p) => ({ ...p, set: { deleted: true } }))) };
}

/** the part of a Supabase client the note and deletion applies use */
export interface AnchorWriteClient {
  from(table: 'chapter_anchors'): { update(set: Record<string, unknown>): Filtered<Record<string, unknown>>; delete(): Filtered<Record<string, unknown>> };
}
const oneRow = async (what: string, answer: Answer<Record<string, unknown>[]>, expectOf: Record<string, unknown>, done: number) => {
  const { data, error } = await answer;
  if (error) throw new Error(`${what}: ${error.message}; ${done} written before it`);
  if (!data || data.length !== 1) throw new Error(`${what}: the row is not what the plan read (planned against ${JSON.stringify(expectOf)}). Nothing written there; ${done} written before it`);
};

/** the note corrections: one compare-and-set UPDATE a position, in plan order */
export async function applyNoteAppends(o: { client: AnchorWriteClient; plan: NoteAppendPlan; log: (s: string) => void }): Promise<number> {
  if (o.plan.refused.length) throw new Error(`${o.plan.refused.length} note corrections refused: curate them and dry-run again. Nothing written`);
  let done = 0;
  for (const p of o.plan.positions) {
    await oneRow(`${p.series_id} ep ${p.episode} ${p.field}`, casFilters(o.client.from('chapter_anchors').update(p.set), p).select('series_id, episode'), p.expect, done);
    done++;
    o.log(`  corrected ${p.series_id} ep ${p.episode} ${p.field}`);
  }
  return done;
}

/** the deletions: one compare-and-set DELETE a position, in plan order */
export async function applyAnchorDeletions(o: { client: AnchorWriteClient; plan: DeletionPlan; log: (s: string) => void }): Promise<number> {
  if (o.plan.refused.length) throw new Error(`${o.plan.refused.length} deletions refused: curate them and dry-run again. Nothing deleted`);
  let done = 0;
  for (const p of o.plan.positions) {
    await oneRow(`${p.series_id} ep ${p.episode} delete`, casFilters(o.client.from('chapter_anchors').delete(), p).select('series_id, episode'), p.expect, done);
    done++;
    o.log(`  deleted ${p.series_id} ep ${p.episode} (${p.type})`);
  }
  return done;
}

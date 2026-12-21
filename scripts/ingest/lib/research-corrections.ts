// A batch's corrections of stored words, planned and applied as one (batch 26's follow-ups to wave 1, my rulings of
// 2026-12-16, call 47; P2): the four writers a batch's word corrections go through, with what decides between them kept
// here, where a test reaches it, and not in the batch's script.
//   an anchor's note or continue_note   anchor-research-write.ts#planNoteCorrections
//   an annotation's chapters and note   annotation-research-write.ts#planAnnotationCorrections
//   a kind that must not stand          A45: a retirement is planned while its row stands; it is refused where a standing
//                                       T26 ruling holds the same key (apply-batch's trap: the gate would refuse the
//                                       heal's own re-insert; that entry is updated instead). Its entry goes into
//                                       lib/rulings/retired-annotations.ts on my ruling of the dry run, and the heal
//                                       (assert-overrides) removes the row: the apply refuses while an entry is missing,
//                                       and deletes nothing itself
//   an anchor A1 forbids                anchor-research-write.ts#planAnchorDeletions (a note correction on a row it deletes is
//                                       refused there)
// THE PLAN (planCorrections) is pure: every part, what each refuses and finds standing, the count of changes and one hash
// over every part's hash and each retirement's row as read. THE APPLY (applyCorrections) is held to the dry run's count
// and hash and to every retirement's entry being in the lib before anything is written, then writes in a fixed order:
// the annotations, the notes, the deletions.
// THE HAND-OVER (round 3): a batch's map is a list of MapItem (the shapes below); correctionItemsOf turns it into the
// writers' items (restsOn passed on, never dropped), readCorrectionInput reads the rows through the caller's reader with
// the standing T26 map the lib holds (STANDING, unless a test hands another), and applyCorrections asks the lib's own
// retirement map (isAnnotationRetired) unless a test hands another. A batch script reads, prints and calls these.
import { createHash } from 'node:crypto';
import { applyAnchorDeletions, applyNoteCorrections, planAnchorDeletions, planNoteCorrections, type AnchorDeletion, type AnchorWriteClient, type DeletableAnchor, type DeletionPlan, type NoteCorrection, type NoteCorrectionPlan, type NoteField, type Reader, type RestsOn, type StoredNotes, type ResearchInput } from './anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type AnnotationCorrection, type CorrectionPlan, type StoredAnnotation } from './annotation-research-write';
import type { AnnotationKind } from './annotations';
import { isAnnotationRetired } from './rulings/retired-annotations';
import { ENTRIES as STANDING, standingAnnotationHolds } from './rulings/standing-annotations';

// ---- a batch's map of corrections: one item an answer
type ItemBase = { item: string; series: string; episode: number; source: string; why: string };
/** an anchor's note or continue_note gains `words` after ' | ' */
export type NoteMapItem = ItemBase & { kind: 'note'; field: NoteField; untrue: string; words: string; restsOn: readonly RestsOn[] };
/** an annotation keeps its kind; its chapters become `chapters`, its note gains `words` */
export type AnnotationMapItem = ItemBase & { kind: 'annotation'; annotation: AnnotationKind; untrue: string; chapters: string | null; words: string; restsOn: readonly RestsOn[] };
/** the kind no longer stands: A45's retirement */
export type RetireMapItem = ItemBase & { kind: 'retire'; annotation: AnnotationKind };
/** A6's deletion of an anchor A1 forbids */
export type DeleteMapItem = ItemBase & { kind: 'delete'; rule: 'A1' };
/** not settled: the two options and what each would say; never planned */
export type ForSeanMapItem = ItemBase & { kind: 'for_sean'; field: string; options: [string, string] };
/** a flag for Sean on a row, never written */
export type FlagMapItem = ItemBase & { kind: 'flag'; field: string; says: string };
export type MapItem = NoteMapItem | AnnotationMapItem | RetireMapItem | DeleteMapItem | ForSeanMapItem | FlagMapItem;

/** the writers' items from a map (for_sean and flag items are never planned) */
export function correctionItemsOf(items: readonly MapItem[]): CorrectionItems {
  const out = { deletions: [] as AnchorDeletion[], noteCorrections: [] as NoteCorrection[], corrections: [] as AnnotationCorrection[], retirements: [] as Retirement[] };
  for (const i of items) {
    if (i.kind === 'note') out.noteCorrections.push({ series_id: i.series, episode: i.episode, field: i.field, untrue: i.untrue, words: i.words, why: i.why, restsOn: i.restsOn });
    else if (i.kind === 'annotation') out.corrections.push({ series_id: i.series, episode: i.episode, kind: i.annotation, untrue: i.untrue, chapters: i.chapters, words: i.words, why: i.why, restsOn: i.restsOn });
    else if (i.kind === 'retire') out.retirements.push({ series_id: i.series, episode: i.episode, kind: i.annotation, why: i.why });
    else if (i.kind === 'delete') out.deletions.push({ series_id: i.series, episode: i.episode, rule: i.rule, why: i.why });
  }
  return out;
}

/** the rows a plan reads, for the series named, through the caller's reader (lib/db.ts#selectAll in a script) */
export async function readCorrectionInput(read: Reader, seriesIds: readonly string[], standing: readonly StandingRuling[] = STANDING): Promise<CorrectionInput> {
  const ids = [...new Set(seriesIds)].sort();
  const anchors = await read<DeletableAnchor & StoredNotes>('chapter_anchors', 'series_id, episode, chapter, start_chapter, chapters_adapted, volume, source, note, continue_chapter, continue_kind, continue_note, continue_source', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  const types = await read<ResearchInput['types'][number]>('episodes', 'series_id, number, type', (x) => x.in('series_id', ids).order('series_id').order('number'));
  const annotations = await read<StoredAnnotation>('episode_annotations', 'series_id, episode, kind, chapters, note, basis, origin', (x) => x.in('series_id', ids).order('series_id').order('episode'));
  return { anchors, types, annotations, standing };
}

export type Retirement = { series_id: string; episode: number; kind: AnnotationKind; why: string };
export type RetirementPosition = Retirement & { row: StoredAnnotation };
/** a standing T26 ruling, as lib/rulings/standing-annotations.ts#ENTRIES holds it */
export type StandingRuling = { seriesId: string; value: readonly { episodes: readonly number[]; kind: string }[] };
export type CorrectionItems = { deletions: readonly AnchorDeletion[]; noteCorrections: readonly NoteCorrection[]; corrections: readonly AnnotationCorrection[]; retirements: readonly Retirement[] };
export type CorrectionInput = { anchors: readonly (DeletableAnchor & StoredNotes)[]; types: ResearchInput['types']; annotations: readonly StoredAnnotation[]; standing: readonly StandingRuling[]; moving?: ReadonlySet<string> };
export type CorrectionsPlan = {
  deletions: DeletionPlan; notes: NoteCorrectionPlan; annotations: CorrectionPlan; retirements: RetirementPosition[];
  standing: string[]; refused: string[]; changes: number; hash: string;
};

/** the whole plan: pure */
export function planCorrections(input: CorrectionInput, items: CorrectionItems): CorrectionsPlan {
  const deletions = planAnchorDeletions({ anchors: input.anchors, types: input.types }, items.deletions);
  const deleting = new Set(deletions.positions.map((p) => `${p.series_id}#${p.episode}`));
  const notes = planNoteCorrections(input.anchors, items.noteCorrections, deleting, input.moving);
  const annotations = planAnnotationCorrections(input.annotations, items.corrections, input.anchors);
  const retirements: RetirementPosition[] = [], refused: string[] = [], standing: string[] = [];
  const seen = new Set<string>();
  for (const r of [...items.retirements].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || a.kind.localeCompare(b.kind))) {
    const at = `${r.series_id} ep ${r.episode} ${r.kind}`;
    if (seen.has(at)) { refused.push(`${at}: retired twice`); continue; }
    seen.add(at);
    if (items.corrections.some((c) => c.series_id === r.series_id && c.episode === r.episode && c.kind === r.kind)) { refused.push(`${at}: both corrected and retired; one answer a row`); continue; }
    if (standingAnnotationHolds(r.series_id, r.episode, r.kind, input.standing)) { refused.push(`${at}: a standing T26 ruling holds the kind; update that entry, never retire it (apply-batch's A45 trap)`); continue; }
    const row = input.annotations.find((a) => a.series_id === r.series_id && a.episode === r.episode && a.kind === r.kind);
    if (!row) { standing.push(`${at}: no row stands; nothing to retire`); continue; }
    retirements.push({ ...r, row });
  }
  const changes = deletions.positions.length + notes.positions.length + annotations.positions.length + retirements.length;
  const hash = createHash('sha256').update(JSON.stringify([deletions.hash, notes.hash, annotations.hash, retirements.map((x) => [x.series_id, x.episode, x.kind, x.row.chapters, x.row.note, x.row.origin])])).digest('hex').slice(0, 12);
  return {
    deletions, notes, annotations, retirements, changes, hash,
    standing: [...deletions.standing, ...notes.standing, ...annotations.standing, ...standing],
    refused: [...deletions.refused, ...notes.refused, ...annotations.refused, ...refused],
  };
}

/** the flags a dry run prints for its apply line; null while anything is refused */
export const correctionsApplyFlags = (plan: CorrectionsPlan): string | null => (plan.refused.length ? null : `--apply --expect-changes ${plan.changes} --expect-plan ${plan.hash}`);

/** the retirements whose A45 entry is not in the lib yet */
export const retirementsMissing = (plan: CorrectionsPlan, isRetired: (sid: string, ep: number, kind: string) => boolean): RetirementPosition[] =>
  plan.retirements.filter((r) => !isRetired(r.series_id, r.episode, r.kind));

/** the apply: held to the dry run's count and hash and to every A45 entry in the lib, then the annotations, the notes,
 * the deletions, each by its writer's compare-and-set. Throws before any write on a refusal, a moved plan or a missing
 * entry */
export async function applyCorrections(o: {
  anchorClient: AnchorWriteClient; annotationClient: AnnotationClient; plan: CorrectionsPlan; expectChanges: number; expectPlan: string;
  isRetired?: (sid: string, ep: number, kind: string) => boolean; log: (s: string) => void;
}): Promise<{ annotations: number; notes: number; deletions: number; retirements: number }> {
  const { plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} refused: curate them and dry-run again. Nothing written`);
  if (plan.changes !== o.expectChanges || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.changes} changes, ${plan.hash}; the run expected ${o.expectChanges}, ${o.expectPlan}. Dry-run again. Nothing written`);
  const missing = retirementsMissing(plan, o.isRetired ?? isAnnotationRetired);
  if (missing.length) throw new Error(`${missing.length} A45 entries are not in lib/rulings/retired-annotations.ts (${missing.map((x) => `${x.series_id} ep ${x.episode} ${x.kind}`).join(', ')}): add them first. Nothing written`);
  const annotations = await applyAnnotationCorrections({ client: o.annotationClient, plan: plan.annotations, log: o.log });
  const notes = await applyNoteCorrections({ client: o.anchorClient, plan: plan.notes, log: o.log });
  const deletions = await applyAnchorDeletions({ client: o.anchorClient, plan: plan.deletions, log: o.log });
  return { annotations, notes, deletions, retirements: plan.retirements.length };
}

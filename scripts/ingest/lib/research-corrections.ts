// A batch's corrections of stored words, planned and applied as one (batch 26's follow-ups to wave 1, my rulings of
// 2026-12-16, call 47; P2): the four writers a batch's word corrections go through, with what decides between them kept
// here, where a test reaches it, and not in the batch's script.
//   an anchor's note or continue_note   anchor-research-write.ts#planNoteAppends
//   an annotation's chapters and note   annotation-research-write.ts#planAnnotationCorrections
//   a kind that must not stand          A45: a retirement is planned while its row stands; it is refused where a standing
//                                       T26 ruling holds the same key (apply-batch's trap: the gate would refuse the
//                                       heal's own re-insert; that entry is updated instead). Its entry goes into
//                                       lib/rulings/retired-annotations.ts on my ruling of the dry run, and the heal
//                                       (assert-overrides) removes the row: the apply refuses while an entry is missing,
//                                       and deletes nothing itself
//   an anchor A1 forbids                anchor-research-write.ts#planAnchorDeletions (an append on a row it deletes is
//                                       refused there)
// THE PLAN (planCorrections) is pure: every part, what each refuses and finds standing, the count of changes and one hash
// over every part's hash and each retirement's row as read. THE APPLY (applyCorrections) is held to the dry run's count
// and hash and to every retirement's entry being in the lib before anything is written, then writes in a fixed order:
// the annotations, the notes, the deletions.
import { createHash } from 'node:crypto';
import { applyAnchorDeletions, applyNoteAppends, planAnchorDeletions, planNoteAppends, type AnchorDeletion, type AnchorWriteClient, type DeletableAnchor, type DeletionPlan, type NoteAppend, type NoteAppendPlan, type StoredNotes, type ResearchInput } from './anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type AnnotationCorrection, type CorrectionPlan, type StoredAnnotation } from './annotation-research-write';
import type { AnnotationKind } from './annotations';

export type Retirement = { series_id: string; episode: number; kind: AnnotationKind; why: string };
export type RetirementPosition = Retirement & { row: StoredAnnotation };
/** a standing T26 ruling, as lib/rulings/standing-annotations.ts#ENTRIES holds it */
export type StandingRuling = { seriesId: string; value: readonly { episodes: readonly number[]; kind: string }[] };
export type CorrectionItems = { deletions: readonly AnchorDeletion[]; appends: readonly NoteAppend[]; corrections: readonly AnnotationCorrection[]; retirements: readonly Retirement[] };
export type CorrectionInput = { anchors: readonly (DeletableAnchor & StoredNotes)[]; types: ResearchInput['types']; annotations: readonly StoredAnnotation[]; standing: readonly StandingRuling[] };
export type CorrectionsPlan = {
  deletions: DeletionPlan; notes: NoteAppendPlan; annotations: CorrectionPlan; retirements: RetirementPosition[];
  standing: string[]; refused: string[]; changes: number; hash: string;
};

/** the whole plan: pure */
export function planCorrections(input: CorrectionInput, items: CorrectionItems): CorrectionsPlan {
  const deletions = planAnchorDeletions({ anchors: input.anchors, types: input.types }, items.deletions);
  const deleting = new Set(deletions.positions.map((p) => `${p.series_id}#${p.episode}`));
  const notes = planNoteAppends(input.anchors, items.appends, deleting);
  const annotations = planAnnotationCorrections(input.annotations, items.corrections);
  const retirements: RetirementPosition[] = [], refused: string[] = [], standing: string[] = [];
  const seen = new Set<string>();
  for (const r of [...items.retirements].sort((a, b) => a.series_id.localeCompare(b.series_id) || a.episode - b.episode || a.kind.localeCompare(b.kind))) {
    const at = `${r.series_id} ep ${r.episode} ${r.kind}`;
    if (seen.has(at)) { refused.push(`${at}: retired twice`); continue; }
    seen.add(at);
    if (items.corrections.some((c) => c.series_id === r.series_id && c.episode === r.episode && c.kind === r.kind)) { refused.push(`${at}: both corrected and retired; one answer a row`); continue; }
    if (input.standing.some((e) => e.seriesId === r.series_id && e.value.some((v) => v.kind === r.kind && v.episodes.includes(r.episode)))) { refused.push(`${at}: a standing T26 ruling holds the kind; update that entry, never retire it (apply-batch's A45 trap)`); continue; }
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
  isRetired: (sid: string, ep: number, kind: string) => boolean; log: (s: string) => void;
}): Promise<{ annotations: number; notes: number; deletions: number; retirements: number }> {
  const { plan } = o;
  if (plan.refused.length) throw new Error(`${plan.refused.length} refused: curate them and dry-run again. Nothing written`);
  if (plan.changes !== o.expectChanges || plan.hash !== o.expectPlan) throw new Error(`the plan is ${plan.changes} changes, ${plan.hash}; the run expected ${o.expectChanges}, ${o.expectPlan}. Dry-run again. Nothing written`);
  const missing = retirementsMissing(plan, o.isRetired);
  if (missing.length) throw new Error(`${missing.length} A45 entries are not in lib/rulings/retired-annotations.ts (${missing.map((x) => `${x.series_id} ep ${x.episode} ${x.kind}`).join(', ')}): add them first. Nothing written`);
  const annotations = await applyAnnotationCorrections({ client: o.annotationClient, plan: plan.annotations, log: o.log });
  const notes = await applyNoteAppends({ client: o.anchorClient, plan: plan.notes, log: o.log });
  const deletions = await applyAnchorDeletions({ client: o.anchorClient, plan: plan.deletions, log: o.log });
  return { annotations, notes, deletions, retirements: plan.retirements.length };
}

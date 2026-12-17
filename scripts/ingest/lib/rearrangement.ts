// The ruled back-jump, read one way everywhere (moved here from lib/anchors.ts, batch 26 wave 6, 2026-12-16, so the
// research writer, lib/anchor-research-write.ts, reads the same function without opening the database client that
// anchors.ts opens on import; anchors.ts re-exports every name). A41: a rearranged or graft annotation settles a reorder;
// A25 / A48: a curated anchor that is a ruled rearrangement is no ordering limit for a re-derive. Pure.
import { parseChapters } from './afg';

/** the annotation kinds that mark a ruled reorder (the same two the audit's rearranged-zone classes read as settled) */
export const REARRANGEMENT_KINDS = ['rearranged', 'graft'] as const;
export type RearrangementMark = { episode: number; kind: string; chapters: string | null; note?: string | null; origin?: string | null };
/** the words syncAnchors itself writes first on a graft it records from AFG's bonus chapters — written by the writer
 *  below and read by isAutoGraftNote, one constant for both.
 *  A STAND-IN (round 3, item 2): the standard is the annotation's own `origin` naming the writer that made it, which
 *  arrives with RM58 call 4's migration; until then the note's opening is the only stored mark of this writer's graft
 *  (both store origin `research`). Retire this constant and isAutoGraftNote when that migration lands. */
export const AUTO_GRAFT_NOTE_PREFIX = 'AFG chart lists bonus/fractional chapter(s)';
/** true when the note opens with AUTO_GRAFT_NOTE_PREFIX, trimmed and case-insensitive (the stand-in above) */
export const isAutoGraftNote = (note: string | null | undefined): boolean =>
  String(note ?? '').trim().toLowerCase().startsWith(AUTO_GRAFT_NOTE_PREFIX.toLowerCase());

/** A curated anchor is a ruled back-jump, not an ordering limit, when all of these stored facts say so (round 2, item 4):
 *  - it is the BACK-JUMP (round 3, item 1): walking the curated anchors (chapter_anchors, source manual / wiki) in
 *    episode order, its chapter falls below the running maximum of the curated anchors before it. Only the anchor that
 *    goes down is the rearrangement, never the in-order ones it went down from (an in-order anchor stays a limit,
 *    whatever is annotated on it). A back-jump that is the first or only curated anchor cannot be told this way and
 *    stays a limit: that is the safe side (its rows are held, never lost);
 *  - its own episode carries an episode_annotations row of kind `rearranged` or `graft` whose `chapters` name the
 *    anchor's chapter (Shippuden 119 / 120: graft{239-244}, anchors 241 / 244, after ep 118's 352);
 *  - that annotation was settled by a person or research, not recorded by this writer from AFG's bonus chapters: its
 *    `note` does not begin with AUTO_GRAFT_NOTE_PREFIX (the auto-recorded graft is stored with origin `research`, the
 *    column's default, so origin alone cannot tell them apart).
 *  No annotation, no chapters, or chapters that do not name it: the anchor stays a limit (fail closed). */
export function isRearrangementAnchor(
  c: { episode: number; chapter: number },
  marks: readonly RearrangementMark[],
  curated: readonly { episode: number; chapter: number }[],
): boolean {
  const ch = Number(c.chapter);
  const before = curated.filter((o) => o.episode < c.episode).map((o) => Number(o.chapter));
  if (!before.length || ch >= Math.max(...before)) return false; // not below the running maximum: not the back-jump
  return marks.some(
    (m) =>
      m.episode === c.episode &&
      (REARRANGEMENT_KINDS as readonly string[]).includes(m.kind) &&
      !isAutoGraftNote(m.note) &&
      !!m.chapters &&
      parseChapters(m.chapters).includes(ch),
  );
}

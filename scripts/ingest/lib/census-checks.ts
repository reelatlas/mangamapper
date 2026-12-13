// The census's checks as pure functions (P2: a rule lives in lib, never at its call site; RM58 wave 4a, 2026-12-12).
// audit-ui-truth.ts reads the database and hands the rows here; each function returns the lines a class prints, so a
// case can hold what the class counts without a database. The healer heal-asterisk-review.ts reads the same derivation
// the census's asterisk_unreviewed class reads, so the census's one write could move out of it (RM58 call 12).

/** The asterisk workflow (A43, Sean 2026-08-23): an annotated series with no review state is put on the sign-off queue
 * as 'pending'. The ids heal-asterisk-review.ts writes; the census only reads (RM58 call 12). */
export function asteriskPendingTargets(series: { id: string; asterisk_review: string | null }[], annotated: Set<string>): string[] {
  return series.filter((s) => annotated.has(s.id) && !s.asterisk_review).map((s) => s.id).sort();
}

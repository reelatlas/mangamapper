// RM58 wave 4b, stage 1 (2026-12-13): the census classes the mapping of stored labels found. Each is a pure predicate
// over rows the census has already read (P2: the rule lives here, the census only counts and prints); no database,
// no clock. The census is audit-ui-truth.ts; each class's kind is in census-kinds.ts.

export type AnchorRow = { series_id: string; episode: number; chapter: number; source: string | null };
export type TypedRow = { series_id: string; number: number; type: string | null };

/**
 * A1 (hard invariant 6): a chapter anchor stands only on an episode typed canon or mixed. Every anchor of every series
 * is read, a loose one included (RM58 question 12, call 4: A1 is something the census counts on every series; A40's
 * loose mode drops the monotonicity claim, never A1). Until 2026-12-13 the check sat below the census's loose skip and
 * missed blood-blockade-battlefront 12. A row-less episode cannot be typed, so it passes (A1; anchor_without_row lists
 * it, A42). Returns each anchor with the type of the row it stands on.
 */
export function anchorsOnNoncanonRows<A extends AnchorRow>(anchors: A[], episodes: TypedRow[]): { anchor: A; rowType: string }[] {
  const typeOf = new Map(episodes.map((e) => [`${e.series_id}#${e.number}`, e.type]));
  const out: { anchor: A; rowType: string }[] = [];
  for (const a of anchors) {
    const rowType = typeOf.get(`${a.series_id}#${a.episode}`);
    if (rowType && rowType !== 'canon' && rowType !== 'mixed') out.push({ anchor: a, rowType });
  }
  return out;
}

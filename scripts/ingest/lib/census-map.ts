// RM58 wave 4b, stage 1 (2026-12-13): the census classes the mapping of stored labels found. Each is a pure predicate
// over rows the census has already read (P2: the rule lives here, the census only counts and prints); no database,
// no clock. The census is audit-ui-truth.ts; each class's kind is in census-kinds.ts.
import { keepsSiblingStatus, seriesHasSource, sourceKindOf } from './rulings/source-kinds';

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

export type ContinueRow = { series_id: string; episode: number; continue_chapter: number | null; continue_kind: string | null; continue_source: string | null };

/**
 * C6 / C7: a continue's provenance (continue_source: manual | healer | source) and its reason (continue_kind, C6's
 * vocabulary) are written together: writeCuratedContinue writes both; heal-coverage-continues re-derives or clears its own
 * rows whole, and stamps an absent kind on a curated row whose value agrees with the walk (C7). A row with a source and no kind is a writer that wrote one without the
 * other. The twin of continue_provenance_missing (a continue with no source). The line says whether a continue value
 * stands beside the source, since the two readings differ: a continue with no reason, or a source with no continue.
 */
export const continueSourceWithoutKind = (r: ContinueRow): boolean => !!r.continue_source && r.continue_kind == null;

export type StatusSeries = { id: string; source_type: string | null; manga_status: string | null; manga_anilist_id: number | null };

/**
 * T22 / T25: an anime-first series (a registered source kind with no source: `original`, read from the registry, never a
 * literal) carries a source status. The settled words of 2026-12-13 (RM58 page 4, "Source status"): None on an
 * anime-first series, since it has no separate source. A series whose ruling keeps a sibling manga's status is not
 * listed (RM58 call W7, Sean 2026-12-14: "Outlaw Star keeps its status, as I ruled"), read from the typed ruling
 * SIBLING_STATUS in rulings/source-kinds.ts, never from an id here. A null status is not a status (P6).
 */
export const originalWithSourceStatus = (s: StatusSeries): boolean =>
  sourceKindOf(s.source_type) != null && !seriesHasSource(s.source_type) && s.manga_status != null && s.manga_status !== 'none' && !keepsSiblingStatus(s.id);

/**
 * T22 / T25: a series whose source kind has a source (the registry's seriesHasSource: any registered kind but
 * `original`) and whose manga_status is 'none'. T22 as written makes 'none' mean "no source publication attached", so
 * each line is a series whose source's status is not read yet: a publication to attach, or a status to read from a
 * source AniList does not carry (a game, a visual novel). Since RM58 call W7 (Sean 2026-12-14) such a series shows
 * "Not read yet" and its 'none' is not a fault: a listing, never a guess (P6). Reading a novel's status is RM73.
 */
export const seriesWithoutSourceStatus = (s: StatusSeries): boolean => seriesHasSource(s.source_type) && s.manga_status === 'none';

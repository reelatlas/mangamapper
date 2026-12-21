// E16 (Sean 2026-09-05, the rule-logic evaluation) — every census class has a KIND, so the summary separates what MUST be
// zero from work-lists that are never zero: a VIOLATION is stored data a gate should have prevented (red when non-zero);
// a QUEUE is Sean's work-list (a sitting consumes it); a LISTING is inventory (explained or queued by name, P17). Both
// censuses print the kind beside every class; the UI-truth census reads this map since RM58 (wave 4a, 2026-12-12, fix
// 6a): a class it prints with no kind here fails the run by name, and its closing lines total each kind.
export type CensusClassKind = 'violation' | 'queue' | 'listing';

export const CENSUS_CLASS_KINDS: Record<string, CensusClassKind> = {
  // I42 — the halo
  halo_sequel_unclaimed: 'queue', halo_series_unclaimed: 'queue',
  discovery_new_since_sitting: 'queue', discovery_ruled_unbuilt: 'queue', discovery_ruling_stale: 'listing',
  seed_candidate: 'queue',
  // G58 (amended 2026-09-06, the airing writer fix): the AniList refresh's outcome and the airing work-lists
  anilist_resolve_debt: 'violation', halo_airing: 'queue', seed_airing: 'queue',
  // G58 (amended 2026-12-19, RM99): a hold the resolver recorded by the slug it was asked for (ingest_resolve_holds), one line a hold row — inventory; the series it leaves out of debt are holdsCensus's
  anilist_resolve_held: 'listing',
  // P24 (the 2026-09-06 consolidate): a ruling with no row is dead weight
  related_work_ruling_orphan: 'listing',
  // P24 (amended 2026-12-19, RM81 wave 1): the same for every other map keyed on a row's identity (lib/ruling-orphans.ts) — inventory the session retires
  ruling_row_orphan: 'listing',
  // I45 — the related-works buckets (AniList's CLAIM, a bucket census — not a work-list)
  extra_same_instrument: 'listing', extra_other_instrument: 'listing', extra_unknown: 'listing', extra_unstaged: 'listing',
  extra_recap: 'listing', extra_original: 'listing', extra_crossover: 'listing', extra_promo: 'listing', extra_alternative: 'listing',
  // I45 / I46 — the ledger's outcome
  related_work_unruled: 'queue',
  related_work_stale: 'listing',
  related_work_violation: 'violation', related_work_duplicate: 'violation', related_work_base_missing: 'violation', related_work_short_unlisted: 'violation',
  // E13: a LISTING until the writer re-walks unruled rows between ruled fixed points (after E1, the identity key) — the stored order is insertion history by the writer's own contract today; it becomes a violation the day the re-walk lands
  related_work_cluster_disorder: 'listing',
  series_relation_missing: 'violation',
  related_work_identity_gap: 'violation', related_work_identity_conflict: 'violation', related_work_identity_orphan: 'violation',
  // P5 (2026-09-07, batch 24): an anchor note carrying the same sentence twice is a writer's append loop
  anchor_note_repeated: 'violation',
  // C2 (amended 2026-09-07, then 2026-12-13 — the point flows forward): a healer row off the walk is a healer that has not run; a curated row off it is Sean's review queue
  continue_offwalk_healer: 'violation', continue_offwalk_curated: 'queue',
  // G9 / G47 (amended 2026-09-07, the stuck rotation): an active AFL page older than 8 days means the hourly refresh is not rotating
  afl_page_stale: 'violation',

  // RM58 fix 6a (2026-12-12): every other UI-truth class. The kind is read from who settles the class (F's inventory,
  // docs/restructure/2026-12-12-rm58/F/): a class a healer or a writer's gate holds at zero is a violation; one that
  // waits on Sean's ruling, research or a hand fix is a queue; a count nobody acts on, or one that waits on a source
  // catching up, is a listing.
  boundaries_wrong_page: 'violation', boundaries_beyond_total: 'violation', boundaries_degenerate: 'violation',
  integrity_eps_beyond_total: 'listing', integrity_total_beyond_eps: 'queue', integrity_double_claimed: 'violation', integrity_degenerate_span: 'violation',
  special_numbered_unreviewed: 'queue', anchor_gap_research: 'queue', frontier_tail_null: 'queue',
  anchor_volume_mismatch: 'violation', row_minted_by_missing: 'violation',
  anchor_nonmonotonic: 'queue', anchor_start_offtrend: 'queue', start_off_rows: 'queue', end_off_rows: 'queue', edge_beyond_rows: 'queue', edges_without_rows: 'queue', reshown_over_a_part: 'queue',
  anchor_beyond_chapter_space: 'violation', anchor_beyond_display_total: 'violation', anchor_fractional_chapter: 'violation', anchor_on_noncanon_row: 'violation',
  continue_provenance_missing: 'violation', ruling_violation: 'violation', repair_on_derivation_tier: 'violation',
  mu_pin_unverified: 'queue', mu_pin_flag_redundant: 'listing', anchor_without_row: 'listing', annotation_without_row: 'listing',
  rearranged_zone_unanchored: 'queue', rearranged_zone_acknowledged: 'listing', annotation_contradicts_row: 'violation',
  title_incomplete: 'listing', airdate_incomplete: 'listing', airdate_regression: 'queue', airdate_withheld: 'queue', episode_date_off_window: 'queue',
  asterisk_unreviewed: 'queue', fractional_unmodeled: 'queue', annotation_invalid: 'violation', annotation_retired_standing: 'violation',
  afl_anime_canon_unruled: 'queue', format_missing: 'queue', episode_without_component: 'queue', watch_order_kind_missing: 'queue',
  permanence_candidate: 'queue', permanence_violation: 'violation', series_without_franchise: 'queue', identity_registry_gap: 'violation',
  adoption_held: 'queue', series_staged: 'listing', series_deleted_unruled: 'queue', mixed_fragment_only: 'queue', run_stuck: 'violation',
  unverified_share: 'queue', sliver_only_anchor: 'queue', chain_source_unmapped: 'queue', side_source_on_chain: 'violation', source_work_unlabelled: 'violation',
  grid_unminted: 'queue', type_source_disagreement: 'queue', type_default_unclassified: 'queue', side_source_unadopted: 'violation',
  series_without_source_kind: 'queue', names_origins_drift: 'violation',
  no_source: 'listing', no_instrument: 'listing', ok_full: 'listing', ok_no_volume: 'listing', ok_loose: 'listing', ok_parallel: 'listing',
  source_relation_missing: 'violation', parallel_has_anchor: 'violation', arcs_not_partition: 'queue', arc_row_conflict: 'queue',
  correspondence_invalid: 'violation', correspondence_incomplete: 'queue',
  pending_airing_no_anchor: 'listing', pending_finished_no_totals: 'listing', pending_no_canon: 'listing',
  // G1 / RM58 call 8: the open flag queue by source and kind, with the oldest of each
  flags_open: 'queue',
  // G3 (2026-12-21): one finding dismissed twice or more since the mark: a writer files what a closer dismisses. Stored
  // data a gate should have prevented
  flag_dismissed_again: 'violation',
  // RM58 wave 4b (2026-12-13), the classes the mapping of stored labels found (lib/census-map.ts). C6 / C7: a continue's
  // source with no kind is a writer's fault the coverage healer repairs on its next pass (C7): a violation
  continue_source_without_kind: 'violation',
  // the seam of stage 1: a stored word no label record names (lib/labels/outside-list.ts) waits on a ruling that adds
  // its record, or on a repair of the rows: a queue
  label_outside_list: 'queue',
  // T22 / T25: an anime-first series carrying a source status; the series writer's status call is where it is held at
  // zero, so a hand fix alone is undone by the next refresh: a violation
  original_with_source_status: 'violation',
  // T22 / T25: a series with a source whose status is not read yet shows "Not read yet" (RM58 call W7, Sean
  // 2026-12-14): a known state, not a fault, until a pull reads the status (RM73): a listing
  series_without_source_status: 'listing',
  // G61 (2026-12-15): a stored source status its own staging contradicts. The writers' lookup and heal-source-status hold
  // it at zero, as names_origins_drift (stored ≠ derived from staging) and ruling_violation (stored ≠ the map) are held:
  // a violation. Its neighbor, a chapter or volume total the next run would change: the stitched paths and the healer
  // fill the totals since my yes of 2026-12-15, so it lists what the next run will write and reads 0 after a heal; a
  // listing, since the totals are not yet held at zero by every writer (stitch.ts composes them its own way)
  source_status_drift: 'violation', source_totals_drift: 'listing',
  // G61: a row whose source status the lookup cannot tell (its manga off its head's staged edges, or its head not
  // staged) waits on a person — a restage, a re-resolve or a ruling of the link — as series_without_source_kind (the
  // fail-closed null) and adoption_held do: a queue
  source_status_untold: 'queue',
  // C2 / A44 (amended 2026-12-13; RM58 wave 4b): rows the continue rules cannot settle from the data we hold, listed so
  // the series is mapped or the row is ruled through the data cycle (RM74); nothing moves on them: listings
  positionless_unexplained: 'listing', continue_behind_unmapped: 'listing', jump_across_unmapped: 'listing', second_showing_unexplained: 'listing',
  // C2 (amended 2026-12-16): the walk's reading of a sentence against its readings' rows (RM78), the size of RM78 step 4
  // (the walk reading the rows); nothing moves on it: a listing
  walk_touch_offrows: 'listing',
  // RM78 step 4 piece 5 (RULES.md line 22, ruled 2026-12-20): a whole or shortened story row on a chapter two
  // neighboring episodes share (the earlier's END is the later's START), each of which holds only a part of it: a repair
  // by rule that waits for my yes: a queue
  neighbors_share_whole: 'queue',
  // RM78 step 4 piece 5 (RULES.md line 21, ruled 2026-12-20): a short first showing (a part or a moved scene of one or
  // two pages) with no weight, or a weight with no reason in words: research fills it: a queue
  short_showing_unweighted: 'queue',
  // RM78 step 4 piece 5 (RULES.md line 23, ruled 2026-12-20): a whole, shortened or partial story row outside its
  // position's START and END with no placement stored (wider than edge_beyond_rows: one chapter out is listed): a queue
  row_outside_run_unplaced: 'queue',
  // RM78 step 4 piece 5 (RULES.md line 12, ruled 2026-12-20: no continue point is set by hand): every hand-set point,
  // by the release plan's buckets. A listing while the release has not run; once the equal ones are released it
  // becomes a queue of named questions (each row that differs or stands by a ruling is put to me)
  continue_hand_set: 'listing',
  // T28 (RM78 step 4 piece 5, 2026-12-20): an annotation and its episode's story row that disagree on a chapter (a
  // partial, graft or recap over a row that says whole; an abridged over a row that says a part): research settles each
  // row, and the count is the size of that work: a queue
  annotation_against_row: 'queue',
  // R32 (my rulings of 2026-12-17, calls 77 and 80; RM96 piece 4): where a researched list was read. The lists written
  // before the research writer's gate are worked off by the back-fill and by research, never held at zero by a writer
  // today: a queue. A source the register does not know waits on a record or a repair: a listing. A source the writer
  // would have refused beside its rows (no rows, a chapter not theirs, another writer) is a write around the one writer
  // (P5): a violation. A word of the two vocabularies no row holds is counted (the kit's B60): a listing
  researched_list_without_read_from: 'queue', read_from_outside_register: 'listing', read_from_off_list: 'violation', read_from_word_unused: 'listing',
};

/** the suffix printed beside a class count */
export const censusKindMark = (cls: string): string => {
  const k = CENSUS_CLASS_KINDS[cls];
  return k === 'violation' ? '   [violation — must be 0]' : k === 'queue' ? '   [queue]' : k === 'listing' ? '   [listing]' : '   [unkinded — add it to lib/census-kinds.ts]';
};

export type KindTotal = { classes: number; nonZero: number; rows: number };
export type KindSummary = { totals: Record<CensusClassKind, KindTotal>; unkinded: string[] };

/** RM58 fix 6a: the closing lines' totals of a census run, from each class's count; `unkinded` names every class the
 * map gives no kind, and a census with one fails by its name. */
export function censusKindSummary(counts: Record<string, number>): KindSummary {
  const totals: Record<CensusClassKind, KindTotal> = { violation: { classes: 0, nonZero: 0, rows: 0 }, queue: { classes: 0, nonZero: 0, rows: 0 }, listing: { classes: 0, nonZero: 0, rows: 0 } };
  const unkinded: string[] = [];
  for (const [cls, n] of Object.entries(counts)) {
    const k = CENSUS_CLASS_KINDS[cls];
    if (!k) { unkinded.push(cls); continue; }
    totals[k].classes++;
    totals[k].rows += n;
    if (n > 0) totals[k].nonZero++;
  }
  return { totals, unkinded: unkinded.sort() };
}

export const censusKindLines = (s: KindSummary): string[] => [
  `violation: ${s.totals.violation.nonZero} of ${s.totals.violation.classes} classes non-zero, ${s.totals.violation.rows} rows (must be 0)`,
  `queue: ${s.totals.queue.nonZero} of ${s.totals.queue.classes} classes non-zero, ${s.totals.queue.rows} rows`,
  `listing: ${s.totals.listing.nonZero} of ${s.totals.listing.classes} classes non-zero, ${s.totals.listing.rows} rows`,
  ...(s.unkinded.length ? [`UNKINDED — add each to lib/census-kinds.ts: ${s.unkinded.join(', ')}`] : []),
];

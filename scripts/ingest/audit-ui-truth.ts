// UI-truth audit (Sean 2026-08-24: "still quite a few series where manga says
// mapping pending"): replicates buildMapping's EXACT decision points
// (supabaseSource.ts) for every series and classifies what the card actually
// renders — the data-level coverage audit can say "resolved" while a UI gate
// (volume ratio, synthesis prerequisites) still blanks the display. Keep the
// logic in lockstep with supabaseSource.ts when either changes.
// Classes: ok_full / ok_no_volume / pending_* / no_source /
// integrity_eps_beyond_total (episodes outrun the component structure).
// READ-ONLY since RM58 (call 12, 2026-12-12): the census writes nothing. Its one write, asterisk_review 'pending' on an
// annotated series with none, is heal-asterisk-review.ts (a standard healer). Every class it prints has a kind in
// lib/census-kinds.ts; an unkinded class fails the run by name (RM58 fix 6a).
//   npx tsx --env-file=.env.ingest scripts/ingest/audit-ui-truth.ts

import { selectAll } from './lib/db';
import { flagsDismissedAgain, FLAG_DISMISSED_AGAIN_MARK, type DismissedFlag, anchorNotesRepeated, boundariesBeyondTotal, edgesOffRows, neighborShareWholeLine, neighborsShareWholeOf, shortShowingUnweightedLine, shortShowingsUnweighted, rowOutsideRunLine, rowsOutsideRunUnplaced, continueHandSet, annotationAgainstRowLine, annotationsAgainstRows, continueBehindUnmapped, countBySeries, jumpsAcrossUnmapped, listWithoutReadFromLine, lockSourceBlock, openFlagGroups, openFlagLine, positionlessUnexplained, readFromOffList, readFromOutsideRegister, readFromWordsUnused, researchedListsWithoutReadFrom, secondShowingsUnexplained, tableVolumeMismatch, walkTouchOffRows, type MangaSeries, type PositionChapterRow, type ReadFromCensusRow, type ReadingRow } from './lib/census-checks';
import { censusKindLines, censusKindMark, censusKindSummary } from './lib/census-kinds';
import { anchorsOnNoncanonRows, continueSourceWithoutKind, originalWithSourceStatus, seriesWithoutSourceStatus } from './lib/census-map';
import { columns as labelColumns } from './lib/labels';
import { wordsOutsideList } from './lib/labels/outside-list';
import { namesAndOrigins, shortNamesOf } from './lib/names';
import { COMMUNITY_COUNT_OVERRIDES, CONTINUA_SUPPRESSED, EPISODE_TYPE_OVERRIDES, SOURCE_NUMBERING_SHIFTS, translateEpisodeNumber } from './lib/resolve';
import { AIRDATE_REGRESSION_THRESHOLD_DAYS, airdateOrderWalk } from './lib/airdate-order';
import { offWindowRows, seriesDatesInvalid } from './lib/wiki-identity';
import { edgeKey, edgeRowsOf, reshownOverAPart, reshownOverAPartLine } from './lib/episode-edges';
import { edgeHold } from './lib/rulings/edge-holds';
import { RULED_STRUCTURE, RULED_EXTRA_KEYS } from './lib/rulings/structure';
import { RETIRED_ANNOTATIONS } from './lib/rulings/retired-annotations';
import { honestTerminal, pinRedundant } from './lib/honest-terminal';
import { orphanRecords } from './lib/row-presence';
import { STANDING_ANNOTATIONS } from './lib/rulings/standing-annotations';
import { AIR_DATE_OVERRIDES } from './lib/rulings/air-dates';
import { EPISODE_TITLE_OVERRIDES } from './lib/rulings/episode-titles';
import { continueUnprovenanced, curatedOverwritten, displayTotal, isCuratedContinue, walkFromInput, walkKey } from './lib/continues';
import { curatedListedOffWalk, healerLeftoverOffWalk, healerRowSettled, type CoverageAnchor, type CoverageAnnotation } from './lib/coverage';
import { readWalkInput } from './lib/walk-input';
import { isDerivationWriter } from './lib/episode-chapters';
import { MU_PIN_WITHHELD_NOTE } from './lib/mu-frontier';
import { STUCK_AFTER_MS } from './lib/anilist-refresh';
import { ruledContinue } from './lib/rulings/curated-continues';
import { annotationWorkLabel, isChainWork } from './lib/rulings/source-chains';
import { WIKI_PAGES } from './lib/rulings/wiki-pages';
import { AFG_CHART_SUPPRESSED } from './lib/rulings/afg-chart-suppressed';
import { MINTED_GRIDS } from './lib/rulings/minted-grids';
import { ANCHOR_SUPPRESSED } from './lib/rulings/anchor-suppressed';
import { deriveFormat } from './lib/format';
import { LOCKED } from './lib/rulings/permanence';
import { ENTRIES as TYPE_RULINGS } from './lib/rulings/episode-types';
import { deriveSourceKind, seriesHasInstrument, seriesHasSource, SOURCE_TYPE_OVERRIDES, sourceStatusDrift, stagedSourceStatusDrift, untoldLine } from './lib/rulings/source-kinds';
import { deriveSourceRelation, isParallelSeries, MANGA_LINK_OVERRIDES } from './lib/rulings/source-relations';
import { arcOfEpisode, arcsPartitionProblems, RULED_ARCS } from './lib/rulings/arcs';
import { correspondenceCoverage, correspondenceProblem, type Alignment } from './lib/rulings/correspondence';
import { CHAPTER_SPACE_OVERRIDES } from './lib/rulings/chapter-spaces';
import { pickManga, stagedTotalsDrift, type ScopeRow } from './lib/resolve';
import { annotationProblem } from './lib/annotations';
import { loadAllEpisodeTies, sideSourceStandingProblem } from './lib/side-source';
import { REVIEWED_NUMBERED_SPECIALS } from './lib/rulings/reviewed-specials';
import { ROW_KEYED_MAPS, rowIndex, rulingOrphanLine, rulingOrphans } from './lib/ruling-orphans';
import { FRANCHISES, FRANCHISE_OF, OWN_IP } from './lib/rulings/franchises';
import { deriveVisibility } from './lib/rulings/visibility';
import { RULED_DELETIONS } from './lib/rulings/deleted-series';
import { mappingModeFor } from './lib/rulings/mapping-modes';

async function main() {
  const series = await selectAll<any>('series', 'id, afl_slug, anilist_id, source_type, source_relation, manga_status, status, start_date, end_date, aired_episodes, total_episodes, total_chapters, total_volumes, latest_known_chapters, manga_anilist_id, manga_start_chapter, mapping_mode, asterisk_review, franchise_id, visibility, mal_id, title_romanized, origin_country, source_origin_country, synonyms, short_names');
  const episodes = await selectAll<any>('episodes', 'series_id, number, type, title, air_date, format, minted_by');
  const anchors = await selectAll<any>('chapter_anchors', 'series_id, episode, chapter, start_chapter, chapters_adapted, continue_chapter, continue_kind, continue_note, continue_source, volume, source, note');
  const comps = await selectAll<any>('series_components', 'series_id, episode_end, episode_start, anilist_id, kind, label');
  const bounds = await selectAll<any>('volume_boundaries', 'manga_anilist_id, volume, chapter_start, chapter_end');
  const arcRows = await selectAll<any>('series_arcs', 'series_id, ordinal, label, kind, ep_start, ep_end, ch_start, ch_end, origin');
  const corrRows = await selectAll<any>('episode_correspondence', 'id, series_id, episode, ch_start, ch_end, alignment, origin');

  const epsBy = new Map<string, { max: number; lastCanon: number; count: number }>();
  for (const e of episodes) {
    const s = epsBy.get(e.series_id) ?? { max: 0, lastCanon: 0, count: 0 };
    s.max = Math.max(s.max, e.number);
    s.count++;
    if (e.type !== 'filler') s.lastCanon = Math.max(s.lastCanon, e.number);
    epsBy.set(e.series_id, s);
  }
  const anchBy = new Map<string, { episode: number; chapter: number; volume: number | null }>();
  // MU-pin verification queue (Sean 2026-08-23): 5 of the first 10 solo MU
  // pins research checked were WRONG (whole-manga counts, other-season
  // endpoints, continue-pointers stored as ends). A series whose ONLY
  // anchors are source 'mu' is unverified BY DEFINITION — batches drain the
  // big ones via anchor_gap_research, but short series never cross the gap
  // threshold, so this class keeps every remaining unverified pin visible.
  // Verification exit: research confirms or corrects the pin and the batch
  // record rewrites it as source 'manual' with citations.
  const anchorSrcs = new Map<string, Set<string>>();
  for (const a of anchors) {
    const cur = anchBy.get(a.series_id);
    if (!cur || a.episode > cur.episode) anchBy.set(a.series_id, a);
    if (!anchorSrcs.has(a.series_id)) anchorSrcs.set(a.series_id, new Set());
    anchorSrcs.get(a.series_id)!.add(a.source);
  }
  const compEnd = new Map<string, number>();
  const degenerateSpans: string[] = [];
  for (const c of comps) {
    if (c.episode_end != null) compEnd.set(c.series_id, Math.max(compEnd.get(c.series_id) ?? 0, c.episode_end));
    // an unaired component must hold a NULL span, never start > end
    // (writeComponents guards this; Tokyo Revengers' Santen Sensou-hen
    // was the 51-50 escape that motivated the class)
    if (c.episode_start != null && c.episode_end != null && c.episode_start > c.episode_end) {
      degenerateSpans.push(`${c.series_id}: ${c.label} spans ${c.episode_start}-${c.episode_end}`);
    }
  }
  const boundsBy = new Map<number, any[]>();
  for (const b of bounds) {
    if (!boundsBy.has(b.manga_anilist_id)) boundsBy.set(b.manga_anilist_id, []);
    boundsBy.get(b.manga_anilist_id)!.push(b);
  }
  const volumeFor = (row: any, chapter: number): number | null => {
    for (const b of boundsBy.get(row.manga_anilist_id) ?? []) {
      if (chapter >= b.chapter_start && (b.chapter_end === null || chapter <= b.chapter_end)) return b.volume;
    }
    if (!row.total_volumes || !row.total_chapters) return null;
    return Math.min(row.total_volumes, Math.max(1, Math.ceil((chapter * row.total_volumes) / row.total_chapters)));
  };

  // the lines a class prints above its rows, and how many rows it prints by default (60 unless set)
  const shown: Record<string, { head: string[]; first: number }> = {};
  const classes: Record<string, string[]> = {
    label_outside_list: [],
    positionless_unexplained: [], continue_behind_unmapped: [], jump_across_unmapped: [], second_showing_unexplained: [], walk_touch_offrows: [],
    neighbors_share_whole: [], short_showing_unweighted: [], row_outside_run_unplaced: [], continue_hand_set: [], annotation_against_row: [],
    researched_list_without_read_from: [], read_from_outside_register: [], read_from_off_list: [], read_from_word_unused: [],
    boundaries_wrong_page: [], boundaries_beyond_total: [],
    integrity_eps_beyond_total: [], integrity_total_beyond_eps: [], integrity_double_claimed: [],
    integrity_degenerate_span: degenerateSpans,
    special_numbered_unreviewed: [], ruling_row_orphan: [], anchor_gap_research: [], frontier_tail_null: [],
    anchor_volume_mismatch: [], row_minted_by_missing: [],
    anchor_nonmonotonic: [], anchor_start_offtrend: [], start_off_rows: [], end_off_rows: [], edge_beyond_rows: [], edges_without_rows: [], reshown_over_a_part: [], anchor_note_repeated: [], anchor_beyond_chapter_space: [], anchor_beyond_display_total: [], anchor_fractional_chapter: [], anchor_on_noncanon_row: [], continue_offwalk_healer: [], continue_offwalk_curated: [], continue_provenance_missing: [], continue_source_without_kind: [], afl_page_stale: [], boundaries_degenerate: [], ruling_violation: [], repair_on_derivation_tier: [],
    mu_pin_unverified: [], mu_pin_flag_redundant: [], anchor_without_row: [], annotation_without_row: [],
    rearranged_zone_unanchored: [], rearranged_zone_acknowledged: [], annotation_contradicts_row: [],
    title_incomplete: [], airdate_incomplete: [], airdate_regression: [], airdate_withheld: [], episode_date_off_window: [], asterisk_unreviewed: [],
    fractional_unmodeled: [], annotation_invalid: [], annotation_retired_standing: [], afl_anime_canon_unruled: [], format_missing: [], episode_without_component: [], watch_order_kind_missing: [],
    permanence_candidate: [], permanence_violation: [], series_without_franchise: [], identity_registry_gap: [], adoption_held: [], series_staged: [], series_deleted_unruled: [], mixed_fragment_only: [], run_stuck: [], unverified_share: [], sliver_only_anchor: [], chain_source_unmapped: [], side_source_on_chain: [], source_work_unlabelled: [], grid_unminted: [], type_source_disagreement: [], type_default_unclassified: [], side_source_unadopted: [],
    series_without_source_kind: [], original_with_source_status: [], series_without_source_status: [], source_status_drift: [], source_status_untold: [], source_totals_drift: [], names_origins_drift: [], no_source: [], no_instrument: [], ok_full: [], ok_no_volume: [], ok_loose: [], ok_parallel: [],
    source_relation_missing: [], parallel_has_anchor: [], arcs_not_partition: [], arc_row_conflict: [], correspondence_invalid: [], correspondence_incomplete: [],
    pending_airing_no_anchor: [], pending_finished_no_totals: [], pending_no_canon: [],
    flags_open: [], flag_dismissed_again: [],
  };
  // G58: an ingest run still 'running' hours after it started was killed mid-invocation: the invocation never closed its run — the
  // outcome the budgeted edge must prevent; heal-stuck-runs marks the backlog, this class reads what is still open
  {
    const cutoff = new Date(Date.now() - STUCK_AFTER_MS).toISOString();
    for (const r of await selectAll<any>('ingest_runs', 'id, source, started_at', (q) => q.eq('status', 'running').lt('started_at', cutoff)))
      classes.run_stuck.push(`${r.source} run #${r.id} started ${String(r.started_at).slice(0, 16)} still 'running' — killed mid-invocation (G58); heal-stuck-runs marks it`);
  }
  // T28's sliver clause (2026-09-04): `unverified` rows are Sean's revisit queue (the anchor stands, the share is unsized);
  // a canon / mixed row whose ONLY source segment is marked a sliver yet carries an anchor is a candidate for the
  // significance call (a listing, never an auto-delete — A6)
  {
    for (const a of await selectAll<any>('episode_annotations', 'series_id, episode, kind, chapters', (q) => q.eq('kind', 'unverified')))
      classes.unverified_share.push(`${a.series_id}: ep ${a.episode} — ch ${String(a.chapters ?? '').slice(0, 40)} cited, share unverified (T28; revisit when better information lands)`);
    const typeOf = new Map<string, string>();
    for (const e of await selectAll<any>('episodes', 'series_id, number, type')) typeOf.set(`${e.series_id}#${e.number}`, e.type);
    for (const a of await selectAll<any>('chapter_anchors', 'series_id, episode, chapter, chapters_adapted', (q) => q.eq('source', 'manual').not('chapters_adapted', 'is', null))) {
      const ca = String(a.chapters_adapted);
      // sliver-only = ONE chapter token outside the parentheticals (no range, no list) AND sliver wording on it
      const single = /^\s*\d+\s*$/.test(ca.replace(/\([^)]*\)/g, ''));
      if (single && /\b(sliver|scrap|1 panel|one panel|p\.?\s*\d+ only|approx\. p)/i.test(ca) && ['canon', 'mixed'].includes(typeOf.get(`${a.series_id}#${a.episode}`) ?? ''))
        classes.sliver_only_anchor.push(`${a.series_id}: ep ${a.episode} → ch ${a.chapter} on a sliver-only record '${ca.slice(0, 50)}' — significance call (T28's sliver clause): significant → stands with the reason; weightless → no anchor, the remainder decides the type`);
    }
  }
  // T4 (2026-09-04, the flag the record promised): where BOTH sources classify a row — AFL minted the row's type and the
  // series' AFG page carries the same episode — a disagreement is LISTED for a sitting (never auto-flipped; T6-ruled rows skipped;
  // AFG's three-way taxonomy already mapped onto ours by lib/afg.ts: red = filler, blue = mixed, unstyled = canon)
  {
    const afgLinks = await selectAll<any>('series_external_ids', 'series_id, external_id', (q) => q.eq('source', 'afg'));
    const pages = new Map((await selectAll<any>('ingest_afg_pages', 'slug, raw')).map((p: any) => [p.slug, p.raw]));
    const typeByRow = new Map<string, { type: string; minted_by: string | null }>();
    for (const e of await selectAll<any>('episodes', 'series_id, number, type, minted_by')) typeByRow.set(`${e.series_id}#${e.number}`, { type: e.type, minted_by: e.minted_by });
    const weakOnly: string[] = [];
    for (const l of afgLinks) {
      if (AFG_CHART_SUPPRESSED[l.series_id]) continue; // G26: a suppressed chart is not a witness
      const raw: any = pages.get(l.external_id); if (!raw?.episodes?.length) continue;
      const ruled = EPISODE_TYPE_OVERRIDES[l.series_id] ?? {};
      const strongD: string[] = []; const weakD: string[] = [];
      for (const a of raw.episodes as { number: number; type: string; chapters?: number[] }[]) {
        const n = translateEpisodeNumber(l.series_id, a.number, 'afg'); if (n == null) continue;
        if (ruled[n] != null) continue; // T6: ruled, not a source question
        const row = typeByRow.get(`${l.series_id}#${n}`); if (!row || row.minted_by !== 'afl') continue; // only where AFL classified the row
        // AFG's 'canon' is the ABSENCE of a row class (unstyled) — a signal only when the row also maps chapters (a positive claim);
        // red (filler) and blue (mixed) are positive claims (T4: a label past where a source classifies is not a typing)
        const afgClaims = a.type !== 'canon' || (a.chapters?.length ?? 0) > 0;
        if (!afgClaims) continue;
        if (row.type === a.type) continue;
        // STRONG = the sources contradict (filler vs canon-with-chapters, canon vs a red/blue class, filler vs blue);
        // WEAK = granularity (AFL mixed vs AFG unstyled-with-chapters — AFG maps chapters without denying an original share)
        const strong = !(row.type === 'mixed' && a.type === 'canon');
        (strong ? strongD : weakD).push(`${n}: afl ${row.type} / afg ${a.type}${a.type === 'canon' ? ` (ch ${a.chapters!.slice(0, 3).join(',')}${a.chapters!.length > 3 ? '…' : ''})` : ''}`);
      }
      const diffs = [...strongD, ...weakD];
      // STRONG rows are the queue; weak (AFL mixed vs AFG canon-with-chapters) is a COUNT only — it stays parked until a wave already touches the series
      if (strongD.length) classes.type_source_disagreement.push(`${l.series_id}: ${strongD.length} STRONG — ${strongD.slice(0, 6).join(', ')}${strongD.length > 6 ? ', …' : ''}${weakD.length ? ` (+ ${weakD.length} weak, parked)` : ''} (T4: a sitting, never an auto-flip; research with chapter accounting outranks both labels)`);
      else if (weakD.length) weakOnly.push(`${l.series_id} ${weakD.length}`);
    }
    if (weakOnly.length) classes.type_source_disagreement.push(`(weak only, parked — AFL mixed vs AFG canon-with-chapters, granularity not contradiction): ${weakOnly.join(', ')}`);
  }
  // T26 (2026-09-05, the adoption sitting — a license is not adoption): a canon /
  // mixed row whose only source tie is an unadopted side_source (no adopted{basis},
  // no weight-bearing tie — anchor / chain_source / side_story / unverified;
  // slivers weigh nothing, T28) holds a standing the writer defaults away
  // (lib/side-source.ts) and the healer asserts (assert-overrides). A stored row
  // that still disagrees is a ruling_violation — listed per series here too.
  {
    const ties = await loadAllEpisodeTies(); // the healer's derivation, verbatim (P2): annotations + anchors + (parallel) correspondence
    const typeByRow2 = new Map<string, string>();
    for (const e of await selectAll<any>('episodes', 'series_id, number, type')) typeByRow2.set(`${e.series_id}#${e.number}`, e.type);
    const bySeries = new Map<string, number[]>();
    for (const [k, t] of ties) {
      if (sideSourceStandingProblem(typeByRow2.get(k), t) == null) continue;
      const [sid, ep] = k.split('#'); bySeries.set(sid, [...(bySeries.get(sid) ?? []), Number(ep)]);
    }
    for (const [sid, eps] of bySeries) {
      const line = `${sid}: ${eps.length} canon / mixed row(s) tied only to a work OUTSIDE the chain with no adopted{basis} and no weight-bearing source tie (T26: a license is not adoption — the standing is filler) — eps ${eps.sort((a, b) => a - b).slice(0, 8).join(', ')}${eps.length > 8 ? '…' : ''}; run assert-overrides, or rule adoption / a chain work / a side_story`;
      classes.side_source_unadopted.push(line);
      classes.ruling_violation.push(line);
    }
  }
  // G59 / T4 (2026-09-04): wiki-minted rows carry the canon-tier DEFAULT type until AFL classifies the number or T6 rules it —
  // one line per series whose typing is still owed (Cursor: keep canon in the column, queue the provenance in the census)
  {
    const afl = new Map<string, Set<number>>();
    for (const r of await selectAll<any>('ingest_afl_shows', 'slug, raw')) afl.set(r.slug, new Set(((r.raw?.episodes ?? []) as { number: number }[]).map((e) => e.number)));
    const slugOf = new Map((await selectAll<any>('series', 'id, afl_slug')).map((s: any) => [s.id, s.afl_slug]));
    const owed = new Map<string, number[]>();
    for (const e of await selectAll<any>('episodes', 'series_id, number, minted_by', (q) => q.in('minted_by', ['wiki', 'anilist']))) { // a wiki row or a one-row seed (I13 b) — both typed by the default
      if ((EPISODE_TYPE_OVERRIDES[e.series_id] ?? {})[e.number] != null) continue;
      const aflNums = afl.get(slugOf.get(e.series_id) ?? '');
      const aflN = translateEpisodeNumber(e.series_id, e.number, 'afl');
      if (aflNums && aflN != null && aflNums.has(aflN)) continue;
      owed.set(e.series_id, [...(owed.get(e.series_id) ?? []), e.number]);
    }
    for (const [sid, nums] of owed) classes.type_default_unclassified.push(`${sid}: ${nums.length} wiki / anilist-minted row(s) typed by the canon-tier DEFAULT — no AFL classification, no T6 ruling (eps ${nums.sort((a, b) => a - b).slice(0, 5).join(', ')}${nums.length > 5 ? '…' : ''}); typing still owed (research or a ruled type)`);
  }
  // G59 (2026-09-04): an entry with anchors and NO episode rows must have a ruled minter — a wiki page (WIKI_PAGES) or a manual grid
  // (MINTED_GRIDS); otherwise the grid is unminted and the display is synthesizing (A42) what a writer should own
  {
    const rowCount = new Map<string, number>();
    for (const e of await selectAll<any>('episodes', 'series_id')) rowCount.set(e.series_id, (rowCount.get(e.series_id) ?? 0) + 1);
    const anchored = new Set((await selectAll<any>('chapter_anchors', 'series_id')).map((a: any) => a.series_id));
    for (const sid of anchored) {
      if (rowCount.get(sid) ?? 0) continue;
      // the OUTCOME (P5): zero rows is the fault whatever the ruling says; the ruling only decides the NEXT STEP
      const next = MINTED_GRIDS[sid] ? 'a ruled grid exists — run mint-grids (standard) and read its refusals'
        : WIKI_PAGES[sid] ? `a ruled page exists ('${WIKI_PAGES[sid].page}') — run wiki-episodes-backfill --ruled (standard) and read its gate refusals (G55 / alignment)`
        : 'no ruled minter — rule a wiki page (lib/rulings/wiki-pages.ts) or a manual grid (lib/rulings/minted-grids.ts), or research the identity';
      classes.grid_unminted.push(`${sid}: anchors on an entry with ZERO episode rows (G59) — NEXT: ${next}`);
    }
  }
  // I41 (2026-09-04): chain_source / side_source are checked against the SOURCE CHAIN map — a chain_source naming a work off the
  // chain, or a side_source naming a work on it, is a mismatch (a sitting, never an auto-change); an unlabelled one cannot be checked
  {
    for (const a of await selectAll<any>('episode_annotations', 'series_id, episode, kind, chapters', (q) => q.in('kind', ['chain_source', 'side_source']))) {
      const label = annotationWorkLabel(a.chapters);
      if (!label) { classes.source_work_unlabelled.push(`${a.series_id}: ep ${a.episode} ${a.kind} — chapters does not start with '<work label>:' (I41 convention; backfill so the chain check can run)`); continue; }
      const on = isChainWork(a.series_id, label);
      if (a.kind === 'chain_source' && !on) classes.chain_source_unmapped.push(`${a.series_id}: ep ${a.episode} chain_source names '${label}', not on the series' chain (I41) — rule the chain or re-kind to side_source`);
      if (a.kind === 'side_source' && on) classes.side_source_on_chain.push(`${a.series_id}: ep ${a.episode} side_source names '${label}', which IS on the chain (I41) — re-kind to chain_source (canon, out of order)`);
    }
  }
  // T26: annotations are read once up front — the adopted / side_source rows
  // (canon with NO source counterpart by design, T14) and the set of
  // annotated rows are inputs to the gap audit and the AFL unruled queue.
  const offSource = new Set<string>();
  const annotated = new Set<string>();
  for (const a of await selectAll<any>('episode_annotations', 'series_id, episode, kind')) {
    if (a.kind === 'adopted' || a.kind === 'side_source') offSource.add(`${a.series_id}#${a.episode}`);
    annotated.add(`${a.series_id}#${a.episode}`);
  }
  // Sean's standing rule (2026-08-24, N7): any non-typical entry NUMBERED
  // into a run by any source is a research trigger — the reviewed set (with
  // each ruling's reason) lives in lib/rulings/reviewed-specials.ts.
  const hasSeason = new Set(comps.filter((c: any) => c.kind === 'season' || c.kind == null).map((c: any) => c.series_id)); // a run with no TV season is non-TV by construction (I13 b: a film / OVA series) — its numbered components ARE the run, never a numbered special to review
  for (const c of comps) {
    // I39: a ruled extra is its own N7 review
    if (c.kind && c.kind !== 'season' && c.episode_start != null && hasSeason.has(c.series_id) && !REVIEWED_NUMBERED_SPECIALS.has(`${c.series_id}:${c.anilist_id}`) && !RULED_EXTRA_KEYS.has(`${c.series_id}:${c.anilist_id}`)) {
      classes.special_numbered_unreviewed.push(`${c.series_id}: ${c.kind} "${c.label ?? c.anilist_id}" numbered ${c.episode_start}-${c.episode_end ?? '?'} [${c.series_id}:${c.anilist_id}]`);
    }
  }
  // P24 (amended 2026-12-19, RM81 wave 1): the other direction of every check above that reads `if (row && …)` — a ruling
  // keyed on a row's identity that matches no row of its series (attack-on-titan:165790 sat in reviewed-specials four
  // months, no component carrying it). One pure match for every such map (lib/ruling-orphans.ts); a listing, never a delete.
  {
    const wo = await selectAll<{ series_id: string; position: number; anilist_id: number | null }>('watch_order_entries', 'series_id, position, anilist_id');
    const rows = rowIndex({
      component: comps.map((c: any) => ({ seriesId: c.series_id, key: c.anilist_id })),
      related_work: wo.map((w) => ({ seriesId: w.series_id, key: w.anilist_id })),
      watch_position: wo.map((w) => ({ seriesId: w.series_id, key: w.position == null ? null : Number(w.position) })),
      episode: episodes.map((e: any) => ({ seriesId: e.series_id, key: e.number })),
    });
    const seriesOfSlug = new Map<string, string>(series.filter((s: any) => s.afl_slug).map((s: any) => [s.afl_slug, s.id]));
    for (const o of rulingOrphans(ROW_KEYED_MAPS, rows, seriesOfSlug)) classes.ruling_row_orphan.push(rulingOrphanLine(o));
  }
  // A42 outcome check (2026-08-26, the third post-wave-1 /add-rule): an
  // anchor or annotation standing on an episode row the sources have not
  // produced. The display synthesizes the row (A42) so nothing is hidden
  // from the mapping — but the missing row is a fact to see: AFL lag
  // (research ahead of rows), a staging fault (cells-at-work's AFL page
  // staged 0 rows), a row-less series carrying only an MU pin, or a record
  // past aired_episodes (a numbering fault, named as such). Lists, never
  // deletes (A6) — the rows may still arrive.
  {
    const airedBy = new Map<string, number | null>(series.map((s: any) => [s.id, s.aired_episodes]));
    const annosAll = await selectAll<{ series_id: string; episode: number; kind: string }>('episode_annotations', 'series_id, episode, kind');
    const grp = <T extends { series_id: string; episode: number }>(list: { record: T; beyondAired: boolean }[], label: (r: T) => string) => {
      const by = new Map<string, { items: string[]; beyond: number }>();
      for (const o of list) { if (!by.has(o.record.series_id)) by.set(o.record.series_id, { items: [], beyond: 0 }); const g = by.get(o.record.series_id)!; g.items.push(label(o.record) + (o.beyondAired ? '!' : '')); if (o.beyondAired) g.beyond++; }
      return by;
    };
    for (const [sid, g] of grp(orphanRecords(episodes, anchors.map((a: any) => ({ series_id: a.series_id, episode: a.episode, source: a.source })), airedBy), (r) => `${r.episode} (${(r as any).source})`)) {
      classes.anchor_without_row.push(`${sid}: ${g.items.length} anchor${g.items.length === 1 ? '' : 's'} on rows that do not exist — ${g.items.join(', ')}${g.beyond ? ` — ${g.beyond} past aired_episodes (numbering fault)` : ` (${(airedBy.get(sid) ?? '?')} aired; AFL lag / staging fault / row-less series — the display synthesizes the row, A42)`}`);
    }
    for (const [sid, g] of grp(orphanRecords(episodes, annosAll, airedBy), (r) => `${r.episode}:${r.kind}`)) {
      classes.annotation_without_row.push(`${sid}: ${g.items.length} annotation${g.items.length === 1 ? '' : 's'} on rows that do not exist — ${g.items.join(', ')}${g.beyond ? ` — ${g.beyond} past aired_episodes` : ''}`);
    }
  }
  // G56 outcome check (2026-08-26): an OPEN "MU frontier pin lands on a
  // filler / position-less row" flag whose honest terminal (the non-MU
  // anchor on the last canon/mixed row at or before the pin) already
  // reaches MU's chapter is stale — the writer skips and closes it on its
  // next pass. Should be 0 after heal; lists, never flips.
  {
    const open = await selectAll<{ id: number; series_key: string; detail: { note?: string; pinEpisode?: number; muCoverageChapter?: number } }>('ingest_flags', 'id, series_key, detail', (q) => q.eq('status', 'open').eq('source', 'mangaupdates').eq('kind', 'count_mismatch'));
    for (const f of open) {
      if (!String(f.detail?.note ?? '').startsWith(MU_PIN_WITHHELD_NOTE) || f.detail?.pinEpisode == null || f.detail?.muCoverageChapter == null) continue;
      const rows = episodes.filter((e: any) => e.series_id === f.series_key);
      const nonMu = anchors.filter((a: any) => a.series_id === f.series_key && a.source !== 'mu');
      const t = honestTerminal(rows, nonMu, f.detail.pinEpisode, (n) => ANCHOR_SUPPRESSED[f.series_key]?.includes(n) ?? false);
      if (pinRedundant(t, f.detail.muCoverageChapter)) classes.mu_pin_flag_redundant.push(`${f.series_key}: flag #${f.id} pin ep ${f.detail.pinEpisode} → MU ch ${f.detail.muCoverageChapter}, but ep ${t!.episode} → ch ${t!.chapter} (${t!.source}) already covers it — the writer should have skipped + closed it (G56)`);
    }
  }
  // I39 outcome check (batch 19 E4): every ruled extra stands as a component
  // row with its kind and its row count; every span override is honoured.
  // A miss means a chain writer bypassed the planner or the healer has not
  // run — ruling_violation, never silently re-derived here.
  for (const [sid, ruled] of Object.entries(RULED_STRUCTURE)) {
    const rows = comps.filter((c) => c.series_id === sid);
    if (!rows.length) continue; // unstitched — not a violation
    for (const x of ruled.extras ?? []) {
      const row = rows.find((c) => c.anilist_id === x.anilistId);
      if (!row) { classes.ruling_violation.push(`${sid}: ruled extra [${x.anilistId}] ${x.label} has no component row (I39) — run heal-structure`); continue; }
      const len = row.episode_start != null && row.episode_end != null ? row.episode_end - row.episode_start + 1 : null;
      if (row.kind !== x.kind || len !== x.rows || (x.startAt != null && row.episode_start !== x.startAt)) classes.ruling_violation.push(`${sid}: ruled extra [${x.anilistId}] stored ${row.kind} ${row.episode_start}-${row.episode_end} ≠ ruled ${x.kind} ×${x.rows}${x.startAt != null ? ` from ${x.startAt}` : ''} (I39)`);
    }
    for (const [id, span] of Object.entries(ruled.spans ?? {})) {
      const row = rows.find((c) => c.anilist_id === Number(id));
      if (!row) { classes.ruling_violation.push(`${sid}: span override on [${id}] but no such component (I39)`); continue; }
      if ((span.episodeStart != null && row.episode_start !== span.episodeStart) || (span.episodeEnd != null && row.episode_end !== span.episodeEnd)) classes.ruling_violation.push(`${sid}: [${id}] span ${row.episode_start}-${row.episode_end} ≠ ruled ${span.episodeStart ?? '·'}-${span.episodeEnd ?? '·'} (I39)`);
    }
  }
  // ownership integrity: one AniList entry claimed by two series' components
  // = legacy pre-ownership-guard damage or an unresolved duplicate entry
  {
    const claims = new Map<number, Set<string>>();
    for (const c of comps) {
      if (c.anilist_id == null) continue;
      if (!claims.has(c.anilist_id)) claims.set(c.anilist_id, new Set());
      claims.get(c.anilist_id)!.add(c.series_id);
    }
    for (const [aid, owners] of claims) {
      if (owners.size > 1) classes.integrity_double_claimed.push(`anilist ${aid} ← ${[...owners].join(' AND ')}`);
    }
  }
  // RULING VIOLATIONS (Sean 2026-08-23, "no one-offs — ways to ensure
  // integrity"): every ruling in lib/resolve is verified OUTCOME-side here,
  // so a writer that forgets the shared gate (or a new writer added later)
  // surfaces as data, regardless of which code path misbehaved. Enforcement
  // lives in filterEpisodeRows/applyCommunityCap; this checks the DB agrees.
  for (const [sid, o] of Object.entries(COMMUNITY_COUNT_OVERRIDES)) {
    const above = episodes.filter((e: any) => e.series_id === sid && e.number > o.cap);
    if (above.length) classes.ruling_violation.push(`${sid}: ${above.length} episode rows above the community cap ${o.cap}`);
    const row = series.find((s: any) => s.id === sid);
    if (row && (row.aired_episodes > o.cap || (row.total_episodes ?? 0) > o.cap)) {
      classes.ruling_violation.push(`${sid}: totals ${row.aired_episodes}/${row.total_episodes} exceed the community cap ${o.cap}`);
    }
  }
  // P8 repairs live at the manual tier (2026-08-26): a derivation-tier
  // anchor (mu / afg / afg-continua) whose note carries research or repair
  // provenance is a repair that the next re-derive will wipe.
  for (const a of anchors) {
    if (isDerivationWriter(a.source) && /research-tier|repair|Sean/i.test(a.note ?? '')) {
      classes.repair_on_derivation_tier.push(`${a.series_id}: ep ${a.episode} ${a.source} note reads research/repair — promote to manual (P8)`);
    }
  }
  // T25 source kinds (T4.1, 2026-08-26): series.source_type must equal what
  // the registry derives from CURRENT staging (+ SOURCE_TYPE_OVERRIDES) — a
  // writer that bypassed deriveSourceKind, or a healer that has not run,
  // surfaces here. NULL is the fail-closed outcome: its own class is the
  // ruling queue (series_without_source_kind), never a violation.
  {
    const ids = series.map((s: any) => s.anilist_id).filter((n: any) => n != null);
    const staged = await selectAll<{ anilist_id: number; raw: any }>('ingest_anilist_media', 'anilist_id, raw', (q) => q.in('anilist_id', ids));
    const rawBy = new Map(staged.map((r) => [r.anilist_id, r.raw]));
    for (const row of series) {
      // RM58 wave 4b (2026-12-13; T22 / T25, lib/census-map.ts): an anime-first series has no source to carry a status
      if (originalWithSourceStatus(row)) classes.original_with_source_status.push(`${row.id}: source_type '${row.source_type}' (anime-first) and manga_status '${row.manga_status}'${row.manga_anilist_id != null ? ` from the attached manga ${row.manga_anilist_id}` : ''} — an anime-first series has no source status (T22 / T25; the settled words: None)`);
      if (seriesWithoutSourceStatus(row)) classes.series_without_source_status.push(`${row.id}: source_type '${row.source_type}' — source status not read yet (manga_status 'none', ${row.manga_anilist_id != null ? `manga ${row.manga_anilist_id} attached` : 'no publication attached'}; W7, T22 / T25)`);
      if (row.source_type == null) classes.series_without_source_kind.push(`${row.id}: source_type NULL — AniList source ${rawBy.get(row.anilist_id)?.source ?? '?'} needs a SOURCE_KINDS record or a SOURCE_TYPE_OVERRIDES ruling`);
      // RM59: the romanized title and both origins are what lib/names.ts derives from staging (heal-names-origins)
      {
        const media = rawBy.get(row.anilist_id);
        if (media) {
          const want = namesAndOrigins(media, row.manga_anilist_id);
          const off: string[] = (['title_romanized', 'origin_country', 'source_origin_country'] as const).filter((f) => (row[f] ?? null) !== want[f]);
          if ((row.short_names ?? []).join('|') !== shortNamesOf(row.synonyms).join('|')) off.push('short_names');
          if (off.length) classes.names_origins_drift.push(`${row.id}: ${off.map((f) => `${f} '${row[f]}' ≠ derived '${want[f]}'`).join(', ')} — run heal-names-origins`);
        }
      }
      const media = rawBy.get(row.anilist_id);
      if (!media) continue;
      const node = pickManga(media, row.id);
      const d = deriveSourceKind(row.id, { source: media.source, mangaCountry: node ? node.countryOfOrigin : null, hasMangaEdge: !!node });
      if (d.value !== row.source_type) classes.ruling_violation.push(`${row.id}: source_type '${row.source_type}' ≠ derived '${d.value}' (${d.reason}; T25)`);
      if (SOURCE_TYPE_OVERRIDES[row.id] && row.source_type !== SOURCE_TYPE_OVERRIDES[row.id]) classes.ruling_violation.push(`${row.id}: source_type '${row.source_type}' ≠ ruled '${SOURCE_TYPE_OVERRIDES[row.id]}' (T25)`);
    }
    // RM79 (T22): a stored source status that is not the ruling's (SOURCE_STATUS_OVERRIDES), and a ruling outside the
    // vocabulary, which the gate refuses — fix the map, never the data
    const status = sourceStatusDrift(series);
    for (const d of status.drift) classes.ruling_violation.push(`${d.id}: manga_status '${d.stored}' ≠ ruled '${d.ruled}' (RM79, T22) — run heal-source-status`);
    for (const d of status.refused) classes.ruling_violation.push(`${d.id}: ruled source status '${d.ruled}' is outside the vocabulary (T22) — the gate refuses every write of the series`);
    for (const id of status.missing) classes.ruling_violation.push(`${id}: a ruled source status (SOURCE_STATUS_OVERRIDES) on a series no row holds (RM79)`);
    // G61 (2026-12-15): a stored source status the staging contradicts — the manga the row names, on its head's staged
    // edges, read through the one lookup the writers share. Only the series the map does not hold: a ruled one off its
    // ruling is ruling_violation's line above (one fault, one list). A row the lookup cannot tell is named in its own
    // queue, never guessed (P5, P6)
    const headOf = (id: number | null) => (id == null ? undefined : rawBy.get(id));
    const fromStaging = stagedSourceStatusDrift(series, headOf);
    for (const d of fromStaging.drift) classes.source_status_drift.push(`${d.id}: manga_status stored '${d.stored}' ≠ staged '${d.staged}' (G61) — run heal-source-status`);
    for (const u of fromStaging.untold) classes.source_status_untold.push(`${untoldLine(u)} (G61) — restage its head, or re-resolve its manga link`);
    // G61, a listing: every series whose chapter or volume total differs from what the patch totalsWrite gives
    // (lib/resolve.ts#stagedTotalsDrift, each field through the scope and the ruled chapter space), the change the next
    // run of the stitched paths or heal-source-status writes; it reads 0 after a heal
    const scopes = new Map((await selectAll<ScopeRow & { series_id: string }>('series_scopes', '*', (q) => q.order('series_id'))).map((r) => [r.series_id, r]));
    for (const t of stagedTotalsDrift(series, headOf, (id) => scopes.get(id))) classes.source_totals_drift.push(`${t.id}: ${t.field} stored '${t.stored}' → staged '${t.staged}' (G61) — run heal-source-status`);
  }
  // T29 format axis (T4.4, 2026-08-26): every row's format must equal the
  // derivation (component kind + FORMAT_OVERRIDES) — a disagreement is a
  // healer that has not run or a writer that bypassed it; NULL is the honest
  // gap and its own queue (format_missing), and the structure gap behind
  // most nulls — a row no component covers — is named separately.
  {
    const compsBy = new Map<string, any[]>();
    for (const c of comps) { if (c.episode_start == null) continue; if (!compsBy.has(c.series_id)) compsBy.set(c.series_id, []); compsBy.get(c.series_id)!.push(c); }
    const missingBy = new Map<string, number[]>();
    const uncoveredBy = new Map<string, number[]>();
    for (const e of episodes) {
      const comp = (compsBy.get(e.series_id) ?? []).find((c: any) => e.number >= c.episode_start && (c.episode_end == null || e.number <= c.episode_end));
      const want = deriveFormat(e.series_id, e.number, comp?.kind ?? null);
      if ((want ?? null) !== (e.format ?? null)) classes.ruling_violation.push(`${e.series_id}: ep ${e.number} format '${e.format}' ≠ derived '${want}' (T29)`);
      if (!want) { if (!missingBy.has(e.series_id)) missingBy.set(e.series_id, []); missingBy.get(e.series_id)!.push(e.number); }
      if (!comp) { if (!uncoveredBy.has(e.series_id)) uncoveredBy.set(e.series_id, []); uncoveredBy.get(e.series_id)!.push(e.number); }
    }
    for (const [sid, nums] of missingBy) classes.format_missing.push(`${sid}: ${nums.length} rows with no format (${nums.slice(0, 6).join(', ')}${nums.length > 6 ? '…' : ''}) — no component covers them and no FORMAT_OVERRIDES ruling`);
    for (const [sid, nums] of uncoveredBy) classes.episode_without_component.push(`${sid}: ${nums.length} episode rows covered by no component (${nums.slice(0, 6).join(', ')}${nums.length > 6 ? '…' : ''}) — a numbered special / movie / OVA with no structure row (N7 + kind component), or a stale component span`);
    const wo = await selectAll<any>('watch_order_entries', 'series_id, position, kind, title');
    for (const w of wo) if (!w.kind) classes.watch_order_kind_missing.push(`${w.series_id} @${w.position}: "${String(w.title).slice(0, 40)}" has no kind`);
  }
  // A44 anchor suppression (2026-08-26; 'behind' retired as a basis 2026-09-03):
  // a stored anchor on a row ruled position-less (cover-page serials, side
  // stories without a chapter number, re-shown pages) = a writer bypassed the A1 gate stack or
  // the healer has not run.
  for (const [sid, eps] of Object.entries(ANCHOR_SUPPRESSED)) {
    for (const a of anchors) if (a.series_id === sid && eps.includes(a.episode)) classes.ruling_violation.push(`${sid}: ep ${a.episode} carries an anchor (${a.source} → ch ${a.chapter}) on a row ruled position-less (A44)`);
  }
  // G53 air-date overrides (2026-08-26): a stored air_date that disagrees with a ruled one = a writer bypassed filterEpisodeRows or the assert healer has not run.
  for (const [sid, dates] of Object.entries(AIR_DATE_OVERRIDES)) {
    for (const [num, want] of Object.entries(dates)) {
      const row = episodes.find((e: any) => e.series_id === sid && e.number === Number(num));
      if (row && row.air_date !== want) classes.ruling_violation.push(`${sid}: ep ${num} air_date ${row.air_date} ≠ ruled ${want} (G53)`);
    }
  }
  // C7 continue provenance (2026-08-27): a curated continue (continue_source
  // 'manual') wearing the healer's own note = the healer wrote over it (the
  // tokyo-mew-mew 28 shape) — a writer bypassed the gate. A stored continue
  // with NO marker = a writer forgot the column (listed, never auto-fixed).
  for (const a of anchors) {
    if (curatedOverwritten(a)) classes.ruling_violation.push(`${a.series_id}: ep ${a.episode} curated continue ${a.continue_chapter} carries the healer's note — overwritten (C7)`);
    if (continueUnprovenanced(a)) classes.continue_provenance_missing.push(`${a.series_id}: ep ${a.episode} continue ${a.continue_chapter} has no continue_source — the writer must set manual | healer | source (C7)`);
    // RM58 wave 4b (2026-12-13): the twin — a source with no kind (C6 / C7; lib/census-map.ts)
    if (continueSourceWithoutKind(a)) classes.continue_source_without_kind.push(`${a.series_id}: ep ${a.episode} continue_source '${a.continue_source}' and no continue_kind — ${a.continue_chapter == null ? 'and no continue value' : `continue ${a.continue_chapter}`} (C6 / C7: a writer wrote one without the other)`);
  }
  // G53 title overrides (2026-08-27): a transposition carries the title with the date — a stored title that disagrees with a ruled one = the same bypass.
  for (const [sid, titles] of Object.entries(EPISODE_TITLE_OVERRIDES)) {
    for (const [num, want] of Object.entries(titles)) {
      const row = episodes.find((e: any) => e.series_id === sid && e.number === Number(num));
      if (row && row.title !== want) classes.ruling_violation.push(`${sid}: ep ${num} title "${String(row.title).slice(0, 40)}" ≠ ruled "${want.slice(0, 40)}" (G53)`);
    }
  }
  // G57 row provenance (2026-08-28): every row names its minter; a null is nobody's — no writer may delete it and this class lists it until the backfill / a writer stamps it
  {
    const missing = new Map<string, number[]>();
    for (const e of episodes) if (!e.minted_by) { if (!missing.has(e.series_id)) missing.set(e.series_id, []); missing.get(e.series_id)!.push(e.number); }
    for (const [sid, nums] of missing) classes.row_minted_by_missing.push(`${sid}: ${nums.length} rows without minted_by (${nums.slice(0, 8).join(',')}${nums.length > 8 ? '…' : ''})`);
  }
  // SHIFT VERIFICATION (Sean 2026-08-23: rules that move numbering must
  // prove nothing broke): for every SOURCE_NUMBERING_SHIFTS series, verify
  // outcome-side that (a) no two ADJACENT rows share a non-empty title (the
  // stale-zone signature — dr-stone's ep 57/58 wore the same title after a
  // partial heal) and (b) the numbered run is contiguous 1..max (translation
  // must never leave holes).
  for (const sid of Object.keys(SOURCE_NUMBERING_SHIFTS)) {
    const rows = episodes.filter((e: any) => e.series_id === sid).sort((a: any, b: any) => a.number - b.number);
    for (let i = 1; i < rows.length; i++) {
      const a = String(rows[i - 1].title ?? '').trim();
      const b = String(rows[i].title ?? '').trim();
      if (a && a === b) classes.ruling_violation.push(`${sid}: eps ${rows[i - 1].number}/${rows[i].number} share title "${a.slice(0, 30)}" — stale shifted row suspected`);
      if (rows[i].number !== rows[i - 1].number + 1) classes.ruling_violation.push(`${sid}: numbering hole between ${rows[i - 1].number} and ${rows[i].number} after translation`);
    }
  }
  {
    // suppressed sources must hold ZERO anchors on their series
    const suppressed = Object.keys(CONTINUA_SUPPRESSED);
    if (suppressed.length) {
      const bad = await selectAll<{ series_id: string; episode: number; chapter: number }>('chapter_anchors', 'series_id, episode, chapter', (q) => q.in('series_id', suppressed).eq('source', 'afg-continua'));
      for (const b of bad) classes.ruling_violation.push(`${b.series_id}: suppressed afg-continua anchor present (ep ${b.episode} → ch ${b.chapter})`);
    }
  }
  for (const [sid, types] of Object.entries(EPISODE_TYPE_OVERRIDES)) {
    for (const [num, want] of Object.entries(types)) {
      const row = episodes.find((e: any) => e.series_id === sid && e.number === Number(num));
      if (row && row.type !== want) classes.ruling_violation.push(`${sid} ep ${num}: type "${row.type}" contradicts the ruled override "${want}"`);
    }
  }

  // TITLE COMPLETENESS (episode-title initiative, agenda §12.19d — the audit
  // step): every aired episode should carry a real title (never
  // title_pending). Missing = AFL lag on new cours, canon-tier series with
  // no rows yet (titles come from Wikipedia episode lists / AniList labels),
  // or sparse pages. This class is the initiative's work-list.
  {
    const missingBy = new Map<string, number>();
    for (const e of episodes) {
      if (e.title == null || String(e.title).trim() === '') {
        missingBy.set(e.series_id, (missingBy.get(e.series_id) ?? 0) + 1);
      }
    }
    for (const row of series) {
      const rows = epsBy.get(row.id)?.count ?? 0;
      const missing = missingBy.get(row.id) ?? 0;
      const rowless = rows === 0 && (row.aired_episodes ?? 0) > 0;
      if (rowless) classes.title_incomplete.push(`${row.id}: ALL ${row.aired_episodes} eps title_pending (no episode rows — canon-tier)`);
      else if (missing > 0) classes.title_incomplete.push(`${row.id}: ${missing}/${rows} rows missing titles`);
      else if (rows > 0 && rows < (row.aired_episodes ?? 0)) {
        classes.title_incomplete.push(`${row.id}: ${(row.aired_episodes ?? 0) - rows} aired eps have no rows (AFL lag) — render title_pending`);
      }
    }
  }

  // FRACTIONAL entries lacking a watch-order model (Sean 2026-08-23): a
  // staged fractional separator with no order-only component near its
  // position is a non-main entry we have NOT yet ruled on — the ask-Sean
  // queue for specials/recaps/OVAs worth (or not worth) surfacing.
  {
    const fracs = (await selectAll<any>('ingest_fractionals', 'series_id, position, title, disposition')).filter((f: any) => !f.disposition);
    const oo = await selectAll<any>('series_components', 'series_id, watch_position, episode_start');
    const modeled = new Set(
      oo.filter((c: any) => c.episode_start === null && c.watch_position != null).map((c: any) => `${c.series_id}#${Math.floor(Number(c.watch_position))}`),
    );
    for (const f of fracs) {
      if (!modeled.has(`${f.series_id}#${Math.floor(Number(f.position))}`)) {
        classes.fractional_unmodeled.push(`${f.series_id} @ ${f.position}: "${String(f.title ?? '?').slice(0, 45)}" — rule: order-only comp, excluded-recap, or ignore?`);
      }
    }
  }

  // AIR-DATE completeness (metadata contract, Sean 2026-08-23): the year
  // line derives from episode air dates — missing dates degrade metadata.
  // Work-list for the episode-data initiative (dates come from AniList's
  // per-season start/end alongside Wikipedia titles).
  {
    const missingBy = new Map<string, number>();
    const totalBy = new Map<string, number>();
    for (const e of episodes) {
      totalBy.set(e.series_id, (totalBy.get(e.series_id) ?? 0) + 1);
      if (!e.air_date || !String(e.air_date).trim()) missingBy.set(e.series_id, (missingBy.get(e.series_id) ?? 0) + 1);
    }
    for (const [sid, n] of missingBy) classes.airdate_incomplete.push(`${sid}: ${n}/${totalBy.get(sid)} rows missing air_date`);
  }

  // AIR-DATE ORDER (G54, 2026-08-26 — A-11). Two outcome classes from the
  // one lib walk (lib/airdate-order.ts):
  //   airdate_regression — a stored date earlier than its predecessor's and
  //     not ruled in AIRDATE_ORDER_ACK: the review queue (typo → G53 with a
  //     cited date; real broadcast order → an ack entry). A regression
  //     deeper than the threshold that is still standing means the gate
  //     could not name the outlier (a whole block changed era) — research.
  //   airdate_withheld — stored NULL where AFL staging holds a date for the
  //     row: the gate (or the healer) withheld it. Each is a G53 candidate;
  //     staging keeps AFL's claim (G51) so nothing is re-scraped to rule it.
  {
    const epsBySeries = new Map<string, any[]>();
    for (const e of episodes) {
      if (!epsBySeries.has(e.series_id)) epsBySeries.set(e.series_id, []);
      epsBySeries.get(e.series_id)!.push(e);
    }
    for (const [sid, rows] of epsBySeries) {
      const { regressions, withheld } = airdateOrderWalk(sid, rows);
      for (const r of regressions) classes.airdate_regression.push(`${sid}: ep ${r.number} ${r.date} is ${r.days} d before ep ${r.against} ${r.againstDate}${r.days > AIRDATE_REGRESSION_THRESHOLD_DAYS ? ' — block change, gate cannot name the outlier' : ''}`);
      for (const w of withheld) classes.ruling_violation.push(`${sid}: ep ${w.number} air_date ${w.date} stands ${w.days} d out of order — the G54 gate/healer should have withheld it`);
    }
    // SERIES WINDOW (G55, 2026-08-26 — batch 19 E2, the namesake lesson):
    // a TV row dated before its series began or long after a finished
    // series ended is usually ANOTHER show's row (a namesake's wiki page).
    // Lists, never flips: contamination → the E2-style purge (title + date
    // wiped, the honest gap), a true deviation → AIR_DATE_WINDOW_ACK, a
    // typo → G53. Ep 0 / non-tv formats are exempt by structure. A series
    // whose end_date precedes its start_date is a series-row fault and is
    // reported once instead of windowing its rows against garbage.
    for (const s of series) {
      const rows = epsBySeries.get(s.id) ?? [];
      if (seriesDatesInvalid(s)) { classes.episode_date_off_window.push(`${s.id}: series end_date ${s.end_date} precedes start_date ${s.start_date} — series-row fault, rows not windowed`); continue; }
      const off = offWindowRows(s.id, s, rows);
      if (!off.length) continue;
      const early = off.filter((o) => o.fit === 'before_start'), late = off.filter((o) => o.fit === 'after_end');
      const fmt = (l: typeof off) => (l.length > 4 ? `${l.slice(0, 3).map((o) => `${o.number} ${o.date}`).join(', ')} … ${l[l.length - 1].number} ${l[l.length - 1].date}` : l.map((o) => `${o.number} ${o.date}`).join(', '));
      classes.episode_date_off_window.push(`${s.id}: ${off.length} row${off.length === 1 ? '' : 's'} outside ${s.start_date}${s.end_date ? `→${s.end_date}` : '→'}${early.length ? ` — before start: ${fmt(early)}` : ''}${late.length ? ` — after end: ${fmt(late)}` : ''} (namesake contamination → purge; true deviation → G55 ack; typo → G53)`);
    }
    // T27 (T4.3): AFL's anime_canon claim is kept in staging (G51); a stored
    // FILLER row AFL calls anime-canon with no ruling on it (no T6 override,
    // no annotation) is the batch-18 work-list — derived here, never a
    // holding type in the canonical table.
    const unruledBy = new Map<string, number[]>();
    const aflBySeries = new Map(series.filter((s: any) => s.afl_slug).map((s: any) => [s.afl_slug, s.id]));
    const staged = await selectAll<{ slug: string; raw: any }>('ingest_afl_shows', 'slug, raw', (q) => q.in('slug', [...aflBySeries.keys()]));
    for (const st of staged) {
      const sid = aflBySeries.get(st.slug);
      if (!sid) continue;
      const stored = new Map((epsBySeries.get(sid) ?? []).map((e: any) => [e.number, e]));
      for (const ep of (st.raw?.episodes ?? []) as { number: number; airDate?: string | null }[]) {
        if (!ep.airDate) continue;
        const n = translateEpisodeNumber(sid, ep.number, 'afl');
        if (n == null) continue;
        const row = stored.get(n);
        // a ruled NULL (G53, 2026-08-27: an episode with no Japanese broadcast) is the outcome, not a withheld date
        const ruledNull = AIR_DATE_OVERRIDES[sid] && Object.prototype.hasOwnProperty.call(AIR_DATE_OVERRIDES[sid], n) && AIR_DATE_OVERRIDES[sid][n] === null;
        if (row && !row.air_date && !ruledNull) classes.airdate_withheld.push(`${sid}: ep ${n} stored NULL, AFL says ${ep.airDate} — G53 candidate (cite the correct date) or an ack`);
      }
      for (const ep of (st.raw?.episodes ?? []) as { number: number; type?: string }[]) {
        if (ep.type !== 'anime-only-canon') continue;
        const n = translateEpisodeNumber(sid, ep.number, 'afl');
        if (n == null) continue;
        const row = stored.get(n);
        if (!row || row.type !== 'filler') continue;
        if (EPISODE_TYPE_OVERRIDES[sid]?.[n] || annotated.has(`${sid}#${n}`)) continue;
        if (!unruledBy.has(sid)) unruledBy.set(sid, []);
        unruledBy.get(sid)!.push(n);
      }
    }
    for (const [sid, nums] of [...unruledBy].sort((a, b) => b[1].length - a[1].length)) {
      nums.sort((a, b) => a - b);
      classes.afl_anime_canon_unruled.push(`${sid}: ${nums.length} rows AFL calls anime-canon stored filler, unruled (${nums.slice(0, 12).join(', ')}${nums.length > 12 ? '…' : ''})`);
    }
  }

  // ASTERISK review workflow (Sean 2026-08-23): kinds derive from
  // episode_annotations (single source of truth); series.asterisk_review
  // tracks sign-off; 'pending' rows are Sean's sign-off queue for the asterisk
  // UI pass. heal-asterisk-review.ts marks an annotated series with no state
  // 'pending' (RM58 call 12: the census only reads); an unmarked one counts as
  // unreviewed here all the same.
  {
    const annos = await selectAll<any>('episode_annotations', 'series_id, episode, kind, note, basis, chapters'); // chapters: the I41 label gate reads it (§12.119)
    // T26 (T4.2): the lib vocabulary and the DB constraint must agree — a
    // stored record the gate would refuse (unknown kind, adopted without a
    // basis, side_source without the work named) is a writer that bypassed
    // upsertAnnotation or a constraint that drifted from lib/annotations.ts
    for (const a of annos) {
      const problem = annotationProblem(a);
      if (problem) classes.annotation_invalid.push(`${a.series_id} ep ${a.episode} ${a.kind}: ${problem}`);
    }
    // A45 (2026-08-26): a standing row on a key retired by ruling is the
    // outcome the gate forbids and the healer removes — ruling_violation;
    // a retired key that is ALSO a standing T26 ruling is a contradiction
    // between two maps — ruling_violation too (fix the maps, never the data).
    for (const a of annos) {
      if (RETIRED_ANNOTATIONS.has(`${a.series_id}#${a.episode}#${a.kind}`)) {
        classes.annotation_retired_standing.push(`${a.series_id} ep ${a.episode} ${a.kind} — retired by ruling (A45), still stored; run assert-overrides`);
        classes.ruling_violation.push(`${a.series_id}: ep ${a.episode} annotation ${a.kind} is retired by ruling (A45) but still stored`);
      }
    }
    for (const [sid, list] of Object.entries(STANDING_ANNOTATIONS)) for (const st of list) for (const ep of st.episodes) if (RETIRED_ANNOTATIONS.has(`${sid}#${ep}#${st.kind}`)) classes.ruling_violation.push(`${sid}: ep ${ep} ${st.kind} is BOTH a standing T26 ruling and retired (A45) — the maps contradict`);
    const kindsBy = new Map<string, Set<string>>();
    for (const a of annos) {
      if (!kindsBy.has(a.series_id)) kindsBy.set(a.series_id, new Set());
      kindsBy.get(a.series_id)!.add(a.kind);
    }
    for (const [sid, kinds] of kindsBy) {
      const row = series.find((s: any) => s.id === sid);
      if (row?.asterisk_review !== 'approved') {
        classes.asterisk_unreviewed.push(`${sid}: [${[...kinds].join(', ')}] — awaiting Sean sign-off`);
      }
    }
  }

  // non-monotonic anchor sequences (Sean 2026-08-23): confirmed chapters may
  // legitimately jump BACK at a later episode (adaptation reorder) — the
  // display now renders them as stored. Each hit here is therefore either
  // real flow (fine, review once) or numbering-space junk that slipped the
  // write-time chapter-space gate (Boruto's ch-710 class) — ask Sean.
  // Beyond-chapter-space anchors are flagged separately: an anchor chapter
  // past the series' own manga space is junk by definition.
  {
    const bySeries = new Map<string, any[]>();
    for (const a of anchors) {
      if (!bySeries.has(a.series_id)) bySeries.set(a.series_id, []);
      bySeries.get(a.series_id)!.push(a);
    }
    // ruled reorders carry rearranged/graft annotations — settled, stop asking
    const annos = await selectAll<any>('episode_annotations', 'series_id, episode, kind, chapters, note');
    const ruled = new Set(
      annos
        .filter((a: any) => a.kind === 'rearranged' || a.kind === 'graft')
        .map((a: any) => `${a.series_id}#${a.episode}`),
    );
    // REARRANGED-ZONE gap (Sean's GTO 20/21 report, 2026-08-23): an episode
    // annotated rearranged/graft WITH chapter data but NO anchor sits in a
    // zone where interpolation paints a plausible-but-WRONG value — GTO ep
    // 20 showed ~68 while the annotation knew 73-74. Every hit is a
    // research/promotion target: exact per-episode data becomes an anchor
    // (as-stored rendering handles non-monotonic); zone-level-only knowledge
    // stays here as an acknowledged-approximate review item.
    {
      const anchoredEps = new Set(anchors.map((a: any) => `${a.series_id}#${a.episode}`));
      const anchorCount = new Map<string, number>();
      for (const a of anchors) anchorCount.set(a.series_id, (anchorCount.get(a.series_id) ?? 0) + 1);
      const looseIds = new Set(series.filter((s: any) => s.mapping_mode === 'loose').map((s: any) => s.id));
      const hits = new Map<string, number[]>();
      const acked = new Map<string, number[]>();
      // filler/anime-only rows can NEVER take anchors (Sean's A1 ruling
      // 2026-08-24, MHA ep 104): a zone annotation on such a row is context,
      // not an open anchor target — the class must not ask for records the
      // rules forbid
      const epType = new Map(episodes.map((e: any) => [`${e.series_id}#${e.number}`, e.type]));
      for (const a of annos as any[]) {
        if (a.kind !== 'rearranged' && a.kind !== 'graft') continue;
        if (!a.chapters) continue;
        if (looseIds.has(a.series_id)) continue;
        if ((anchorCount.get(a.series_id) ?? 0) < 2) continue; // no interpolation happening
        if (anchoredEps.has(`${a.series_id}#${a.episode}`)) continue;
        const t = epType.get(`${a.series_id}#${a.episode}`);
        if (t === 'filler' || offSource.has(`${a.series_id}#${a.episode}`)) continue; // T26: no source position exists on an adopted / side_source row
        if (ANCHOR_SUPPRESSED[a.series_id]?.includes(a.episode)) continue; // A44: ruled position-less — not an anchoring target
        // zone-acknowledged rows (batch-15 rule): research established that
        // only zone-level knowledge exists — an acknowledged-approximate
        // review item, not an open research target
        const bucket = String(a.note ?? '').includes('zone-acknowledged') ? acked : hits;
        if (!bucket.has(a.series_id)) bucket.set(a.series_id, []);
        bucket.get(a.series_id)!.push(a.episode);
      }
      for (const [sid, eps] of hits) {
        classes.rearranged_zone_unanchored.push(
          `${sid}: ${eps.length} annotated ep(s) with chapter data but no anchor (${[...new Set(eps)].sort((x, y) => x - y).slice(0, 12).join(', ')}${eps.length > 12 ? ', …' : ''}) — interpolation may misplace them`,
        );
      }
      for (const [sid, eps] of acked) {
        classes.rearranged_zone_acknowledged.push(
          `${sid}: ${eps.length} ep(s) research-acknowledged as zone-level-only (${[...new Set(eps)].sort((x, y) => x - y).slice(0, 12).join(', ')}${eps.length > 12 ? ', …' : ''}) — approximate render accepted`,
        );
      }
    }
    // C2 (amended 2026-12-13 — the point flows forward): every anchored canon / mixed row's continue is the walk's value
    // (lib/coverage.ts#walkContinue — the healer and the apply read the same function). A HEALER row off the walk (a stale
    // value, a stale note, a missing stored value, a value the walk does not store) is a healer that has not run
    // (violation). A CURATED row off the walk (continue_source manual / source) is Sean's review queue: the proposed value
    // and reason are printed beside the stored ones. C3's skip-on-arrival check is retired with C3 (2026-12-13): the
    // point never sits below chapters the same episode lists.
    {
      // C2: the walk's one reader (lib/walk-input.ts) and its one build (lib/continues.ts#walkFromInput), in the audit's
      // scope (every series not loose), A44's suppressed rows passed (RM78 step 4 piece 1)
      const walkInput = await readWalkInput(selectAll, null);
      const { walks, indexes } = walkFromInput(walkInput, 'audit');
      const annBy = new Map<string, CoverageAnnotation[]>();
      for (const a of walkInput.annotations) annBy.set(a.series_id, [...(annBy.get(a.series_id) ?? []), a]);
      // RM58 wave 4b (2026-12-13; lib/census-checks.ts): A44's display needs a note on every position-less row
      for (const [sid, eps] of Object.entries(ANCHOR_SUPPRESSED)) classes.positionless_unexplained.push(...positionlessUnexplained(sid, eps, annBy.get(sid) ?? []));
      // RM78 step 4 piece 5 (RULES.md line 22, 2026-12-20; lib/census-checks.ts): a whole row on a chapter two neighbors
      // share, over the walk's own index and rows (the dry run reads the same function)
      classes.neighbors_share_whole.push(...neighborsShareWholeOf(indexes, walkInput.chapterRows).map(neighborShareWholeLine));
      // RM78 step 4 piece 5 (RULES.md line 21): a short first showing with no weight, or a weight with no reason in words
      classes.short_showing_unweighted.push(...shortShowingsUnweighted(walkInput.anchors, walkInput.chapterRows).map(shortShowingUnweightedLine));
      // RM78 step 4 piece 5 (RULES.md line 23): a story row outside its position's START and END with no placement stored
      classes.row_outside_run_unplaced.push(...rowsOutsideRunUnplaced(walkInput.anchors, walkInput.chapterRows).map(rowOutsideRunLine));
      // RM78 step 4 piece 5 (RULES.md line 12): every hand-set point by the release plan's buckets, over this walk
      const handSet = continueHandSet(walkInput, { walks, indexes });
      classes.continue_hand_set.push(...handSet.lines);
      shown.continue_hand_set = { head: handSet.head, first: handSet.named };
      // T28 (RM78 step 4 piece 5): an annotation and its episode's story row that disagree on a chapter
      classes.annotation_against_row.push(...annotationsAgainstRows(walkInput.anchors, walkInput.annotations, walkInput.chapterRows).map(annotationAgainstRowLine));
      // C2 (amended 2026-12-16; lib/census-checks.ts): the walk's reading of each sentence against its readings' rows
      const readingRows = await selectAll<ReadingRow & { series_id: string }>('episode_chapters', 'series_id, episode, chapter, volume, work, extent');
      const readingsBy = new Map<string, ReadingRow[]>();
      for (const r of readingRows) readingsBy.set(r.series_id, [...(readingsBy.get(r.series_id) ?? []), r]);
      for (const [sid, rs] of [...readingsBy].sort(([x], [y]) => x.localeCompare(y))) classes.walk_touch_offrows.push(...walkTouchOffRows(sid, bySeries.get(sid) ?? [], rs));
      const anchorsOf = new Map<string, CoverageAnchor[]>();
      for (const a of walkInput.anchors) anchorsOf.set(a.series_id, [...(anchorsOf.get(a.series_id) ?? []), a]);
      for (const s of walkInput.series) {
        const sid = s.id;
        if (s.mapping_mode === 'loose') {
          // C7 where no walk is made (lib/coverage.ts#healerLeftoverOffWalk): a healer value left on a loose series is the healer's to clear
          for (const row of anchorsOf.get(sid) ?? []) if (healerLeftoverOffWalk(row)) classes.continue_offwalk_healer.push(`${sid}: ep ${row.episode}→ch${row.chapter} healer continue ${row.continue_chapter ?? '(none)'} [${row.continue_kind ?? 'no kind'}] on a loose series, which is not walked — run heal-coverage-continues`);
          continue;
        }
        const index = indexes.get(sid);
        if (!index) continue; // no position on the series
        // RM58 wave 4b (2026-12-13; lib/census-checks.ts): what the continue rules cannot settle from the rows we hold
        classes.continue_behind_unmapped.push(...continueBehindUnmapped(sid, index));
        classes.jump_across_unmapped.push(...jumpsAcrossUnmapped(sid, index));
        classes.second_showing_unexplained.push(...secondShowingsUnexplained(sid, index, annBy.get(sid) ?? []));
        for (const row of index.rows) {
          const w = walks.get(walkKey(sid, row.episode))!;
          const curated = isCuratedContinue(row) || row.continue_source === 'source';
          if (curated) {
            const notes: string[] = [];
            if (curatedListedOffWalk(row, w, index, ruledContinue(sid, row.episode))) notes.push(`the walk says ${w.value} [${w.kind}]${w.stored ? '' : ' (END + 1, nothing stored)'}`);
            if (notes.length) classes.continue_offwalk_curated.push(`${sid}: ep ${row.episode}→ch${row.chapter} curated continue ${row.continue_chapter} [${row.continue_kind ?? 'no kind'}] — ${notes.join('; ')} — ${w.note.slice(0, 140)}`);
            continue;
          }
          if (healerRowSettled(row, w)) continue; // the healer's own test (lib/coverage.ts)
          classes.continue_offwalk_healer.push(`${sid}: ep ${row.episode}→ch${row.chapter} ${row.continue_chapter == null ? 'no continue' : `healer continue ${row.continue_chapter} [${row.continue_kind ?? 'no kind'}]`} but the walk says ${w.stored ? `${w.value} [${w.kind}]` : 'END + 1 (nothing stored)'} — run heal-coverage-continues`);
        }
      }
    }
    // P38 — NOTE vs ROW (Sean + Cursor 2026-09-04): a standing note that asserts
    // no-anchor language on a row that carries an anchor is a stale ruling the
    // T26 healer re-asserts every pass (sailor-moon 167/168 said 'no anchor by
    // design' for eight days after the rows anchored). A SMALL banned set,
    // never note parsing — 'takes no anchor' alone matched notes about the
    // NEXT row and stays out.
    {
      const anchoredRows = new Set(anchors.map((a: any) => `${a.series_id}#${a.episode}`));
      // 'position-less' / 'anchor_hostile' are NOT in the set (Cursor 2026-09-04): mixed rows use those words
      // about a sliver while correctly holding an END. The class LISTS; it never rewrites a note.
      const BANNED = [/no anchor by design/i, /this row takes no anchor/i, /no anchor by ruling/i, /never anchors/i];
      for (const a of annos as any[]) {
        if (!anchoredRows.has(`${a.series_id}#${a.episode}`)) continue;
        const hit = BANNED.find((r) => r.test(String(a.note ?? '')));
        if (hit) classes.annotation_contradicts_row.push(`${a.series_id}: ep ${a.episode} ${a.kind} note says ${String(hit).replace(/^\/|\/i$/g, '')} but the row carries an anchor — a stale standing note (P38; rewrite the ruling entry or the anchor, never leave both)`);
      }
    }
    const spaceOf = new Map(series.map((s: any) => [s.id, Math.max(s.total_chapters ?? 0, s.latest_known_chapters ?? 0)]));
    const mangaOf = new Map<string, number | null>(series.map((s: any) => [s.id, s.manga_anilist_id ?? null]));
    // DISPLAY total per the same-edition band rule (assemble.ts totalChapters,
    // mirrored by applyMuFrontier's count→number conversion): for finished
    // manga the position row's denominator is MU's last chapter NUMBER when
    // AniList's COUNT sits just above it. Coverage must live in that space.
    const displayTotalOf = new Map(series.map((s: any) => [s.id, displayTotal(s.total_chapters, s.latest_known_chapters)] as const)); // lib/continues.ts
    const looseAll = new Set(series.filter((s: any) => s.mapping_mode === 'loose').map((s: any) => s.id));
    // A1 outcome check (Sean's A1 ruling, MHA ep 104; writer-side D1 gate
    // 2026-08-24): filler/anime-only rows never take anchors. applyMuFrontier
    // refuses MU pins at the writer; this catches ANY source's violation
    // standing in data. A hit means either the anchor is junk (delete via
    // research, honest terminal on the last canon/mixed ep) or the row's
    // TYPE is wrong — triage, never auto-delete. Read over every anchor below
    // the per-series loops (lib/census-map.ts#anchorsOnNoncanonRows).
    // anchor_note_repeated (P5, 2026-09-07 — the Ace act II verifier's aside): an anchor note carrying the same ' | '-separated sentence twice
    // is a writer's append loop (batch 17's re-runs appended their REPAIR sentence on every pass; 8 rows) — a violation, deduped at the apply.
    // RM58 fix 6c: every anchor's note, any source, with or without a start (lib/census-checks.ts)
    classes.anchor_note_repeated.push(...anchorNotesRepeated(anchors));
    // A10 AND A47 ON THE ROWS (2026-12-20, my call 5 of RM81 wave 2; RM101's first case): every researched position's
    // START and END against its own chapter rows (lib/census-checks.ts#edgesOffRows, the derivation of
    // lib/episode-edges.ts), a ruled hold read so it is never listed (lib/rulings/edge-holds.ts). Listing classes, never
    // flips. They replace start_sliver_mismatch, end_sliver_mismatch and start_without_span (the five pages, retired).
    {
      const stored = await selectAll<any>('episode_chapters', 'series_id, episode, seq, work, chapter, volume, extent, reshown, story_weight, placement, pages_from, pages_to', (q) => q.order('series_id').order('episode').order('seq')); // every row: a watch position's rows are read by the re-shown check, and skipped by edgeRowsOf
      const edges = edgesOffRows(anchors, edgeRowsOf(stored, new Map(anchors.map((a: any) => [edgeKey(a.series_id, a.episode), a.chapters_adapted]))), edgeHold);
      classes.start_off_rows.push(...edges.start_off_rows);
      classes.end_off_rows.push(...edges.end_off_rows);
      classes.edge_beyond_rows.push(...edges.edge_beyond_rows);
      // RM101: a whole re-shown row whose every earlier showing is a part (lib/episode-edges.ts#reshownOverAPart)
      classes.reshown_over_a_part.push(...reshownOverAPart(stored).map(reshownOverAPartLine));
      classes.edges_without_rows.push(...edges.edges_without_rows);
    }
    // ANCHOR VOLUME vs THE BOUNDARY TABLE (V11; Sean 2026-08-27, batch 20 wave
    // 2 — the saint-seiya witness): an anchor whose stored volume is not
    // the table's volume for its chapter is in the WRONG CHAPTER SPACE
    // (a migration that missed rows, a +1 edition, a typo). Batch 17's
    // seiya rows 43-72 sat in the phantom +1 space for two days with
    // nothing to trip; seven rows disagreed with their own table. Only
    // TABLE-derived volumes count (never the ratio fallback); a NULL
    // stored volume is not a mismatch (ok_no_volume covers it). RM58 fix 6c:
    // every anchor, loose series included — V11 holds for each one, and the
    // check used to sit below the loose skip.
    for (const [sid, list] of bySeries) {
      const mangaId = mangaOf.get(sid);
      const tableVols = mangaId != null ? boundsBy.get(mangaId) : undefined;
      for (const a of list) {
        const tv = tableVolumeMismatch(a, tableVols);
        if (tv != null) classes.anchor_volume_mismatch.push(`${sid}: ep ${a.episode}→ch${a.chapter} stored v${a.volume}, the boundary table says v${tv} (${a.source}) — wrong chapter space or a stale volume`);
      }
    }
    for (const [sid, list] of bySeries) {
      // LOOSE series are ruled non-linear — their anchors are borrow-maps
      // rendered as stored; monotonicity is not a claim they make
      if (looseAll.has(sid)) continue;
      list.sort((x, y) => x.episode - y.episode);
      for (let i = 1; i < list.length; i++) {
        if (list[i].chapter < list[i - 1].chapter) {
          if (ruled.has(`${sid}#${list[i].episode}`) || ruled.has(`${sid}#${list[i - 1].episode}`)) continue;
          classes.anchor_nonmonotonic.push(
            `${sid}: ep ${list[i - 1].episode}→ch${list[i - 1].chapter} then ep ${list[i].episode}→ch${list[i].chapter} — real reorder or junk? (ask Sean)`,
          );
        }
        // START off-trend (Sean's Oshi ep-4 report, 2026-08-23): a start far
        // below the previous anchor's end means a stray chart value or typo
        // poisoned the "first chapter animated" — the derive guard prevents
        // this for AFG rows; this outcome check catches manual/wiki typos and
        // any future writer that bypasses the guard. Ruled reorders are legal.
        const st = list[i].start_chapter;
        if (st != null && st < list[i - 1].chapter - 1) {
          if (ruled.has(`${sid}#${list[i].episode}`) || ruled.has(`${sid}#${list[i - 1].episode}`)) continue;
          classes.anchor_start_offtrend.push(
            `${sid}: ep ${list[i].episode} start ch${st} sits below prev anchor ep ${list[i - 1].episode}→ch${list[i - 1].chapter} — poisoned start or unruled reorder`,
          );
        }
      }
      const space = spaceOf.get(sid) ?? 0;
      for (const a of list) {
        if (space > 0 && a.chapter > space + 10) {
          classes.anchor_beyond_chapter_space.push(`${sid}: ep ${a.episode}→ch${a.chapter} exceeds manga space (${space})`);
        }
        // count-space pin crossing the number-space display total (Sean's
        // Tokyo Ghoul 144/143 report, 2026-08-24): the position row would
        // render coverage ABOVE its own denominator. Writer-side fix lives
        // in applyMuFrontier; this outcome check catches any writer.
        const dTotal = displayTotalOf.get(sid);
        if (dTotal != null && a.chapter > dTotal) {
          classes.anchor_beyond_display_total.push(`${sid}: ep ${a.episode}→ch${a.chapter} (${a.source}) exceeds the DISPLAY total ${dTotal} (same-edition band) — count-space value in a number-space instrument`);
        }
        // same guard for the OTHER position instruments on the row: START
        // lives strictly inside the run (≤ display total); CONTINUE may sit
        // exactly one past it (post_series = coverage+1, "you're done"), but
        // never further — a bigger value is the same count-space poison.
        if (dTotal != null && a.start_chapter != null && a.start_chapter > dTotal) {
          classes.anchor_beyond_display_total.push(`${sid}: ep ${a.episode} START ch${a.start_chapter} (${a.source}) exceeds the DISPLAY total ${dTotal} (same-edition band)`);
        }
        if (dTotal != null && a.continue_chapter != null && a.continue_chapter > dTotal + 1) {
          classes.anchor_beyond_display_total.push(`${sid}: ep ${a.episode} CONTINUE ch${a.continue_chapter} (${a.source}) exceeds the DISPLAY total ${dTotal}+1 (same-edition band)`);
        }
        // a DERIVED fractional-chapter anchor is a bonus/Memoire chapter
        // mis-scraped from a source chart (the Vanitas ep-5 → ch-15.5 case,
        // Sean 2026-08-23) — research it. A research-tier (manual/wiki)
        // fractional anchor is LEGAL: sometimes the bonus IS what the
        // episode adapts (Sean's amendment 2026-08-23).
        if (!Number.isInteger(a.chapter) && a.source !== 'manual' && a.source !== 'wiki') {
          classes.anchor_fractional_chapter.push(`${sid}: ep ${a.episode}→ch${a.chapter} (${a.source}) — bonus-chapter scrape? research the true value (bonus association belongs in episode_annotations)`);
        }
      }
    }
    // A1 over EVERY anchor, loose series included (RM58 question 12, call 4; lib/census-map.ts): it sat inside the loose
    // skip above and missed blood-blockade-battlefront 12 until 2026-12-13
    for (const { anchor: a, rowType } of anchorsOnNoncanonRows(anchors, episodes)) {
      classes.anchor_on_noncanon_row.push(`${a.series_id}: ep ${a.episode}→ch${a.chapter} (${a.source}) anchored on a ${rowType} row — A1 forbids; junk anchor (delete, honest terminal on last canon/mixed ep) or wrong row type?`);
    }
  }
  // AFG title-marker gate (Sean's eyeshield report 2026-08-25): "* Filler"
  // in a stored title is AFG table annotation that leaked past the parser
  // strip — a reappearance means an episode writer bypassed the gate.
  for (const e of episodes) {
    if (/\*\s*Filler\s*$/i.test(e.title ?? '')) {
      classes.ruling_violation.push(`${e.series_id}: ep ${e.number} title carries AFG's "* Filler" marker — parser gate bypassed (lib/afg.ts strips it since 2026-08-25)`);
    }
  }
  const lightNovel: string[] = [];

  // I40 / T30 / A46 — parallel tellings (Sean 2026-08-28). The relation is
  // derived (identity + the ruling map) and stored; a ruled manga link must be
  // the stored link; a parallel series carries NO anchors (its positions are
  // correspondence: series_arcs + episode_correspondence); ruled arcs mirror
  // the map, partition 1..N on a parallel series, and a canon row inside an
  // anime_only arc (studio padding, timeline D) is a conflict unless
  // adopted{author}; correspondence_incomplete is the L-P work queue.
  {
    const adoptedAuthor = new Set<string>();
    for (const a of await selectAll<any>('episode_annotations', 'series_id, episode, kind, basis')) if (a.kind === 'adopted' && a.basis === 'author') adoptedAuthor.add(`${a.series_id}#${a.episode}`);
    const num = (v: any) => (v == null ? null : Number(v));
    for (const row of series) {
      const hasSrc = seriesHasSource(row.source_type);
      const wantRel = deriveSourceRelation(row.id, hasSrc);
      if (hasSrc && !row.source_relation) classes.source_relation_missing.push(row.id);
      if ((row.source_relation ?? null) !== wantRel) classes.ruling_violation.push(`${row.id}: source_relation '${row.source_relation}' ≠ derived '${wantRel}' (I40) — run heal-source-kinds`);
      const space = CHAPTER_SPACE_OVERRIDES[row.id];
      if (space && (row.total_chapters !== space.chapters || (space.volumes != null && row.total_volumes !== space.volumes))) classes.ruling_violation.push(`${row.id}: totals ${row.total_chapters}/${row.total_volumes} ≠ ruled ${space.chapters}/${space.volumes ?? '·'} (N35) — run assert-overrides`);
      const ruledLink = MANGA_LINK_OVERRIDES[row.id];
      if (ruledLink != null && row.manga_anilist_id !== ruledLink) classes.ruling_violation.push(`${row.id}: manga link ${row.manga_anilist_id} ≠ ruled ${ruledLink} (I40) — re-resolve (heal-source-kinds)`);
      const parallel = isParallelSeries(row.id);
      const mine = anchors.filter((a: any) => a.series_id === row.id);
      if (parallel && mine.length) classes.parallel_has_anchor.push(`${row.id}: ${mine.length} anchor(s) on a parallel series — ${mine.map((a: any) => `ep ${a.episode}→ch ${a.chapter} (${a.source})`).join(', ')} (A46) — run assert-overrides`);
      const ruled = RULED_ARCS[row.id];
      if (parallel && !ruled) classes.arcs_not_partition.push(`${row.id}: a parallel series with no RULED_ARCS entry (A46)`);
      if (!ruled) continue;
      const eMax = epsBy.get(row.id)?.max ?? 0;
      const problems = arcsPartitionProblems(ruled, parallel ? eMax : 0);
      if (problems.length) classes.arcs_not_partition.push(`${row.id}: ${problems.join('; ')} (A46)`);
      const stored = arcRows.filter((a: any) => a.series_id === row.id).sort((x: any, y: any) => x.ordinal - y.ordinal);
      const mirrors = stored.length === ruled.length && ruled.every((a, i) => { const s = stored[i]; return s && s.kind === a.kind && s.label === a.label && (s.ep_start ?? null) === (a.epStart ?? null) && (s.ep_end ?? null) === (a.epEnd ?? null) && num(s.ch_start) === (a.chStart ?? null) && num(s.ch_end) === (a.chEnd ?? null); });
      if (!mirrors) classes.ruling_violation.push(`${row.id}: series_arcs (${stored.length} rows) ≠ RULED_ARCS (${ruled.length}) (A46) — run assert-overrides`);
      const eps = episodes.filter((x: any) => x.series_id === row.id);
      for (const ep of eps) {
        const arc = arcOfEpisode(ruled, ep.number);
        if (arc?.kind === 'anime_only' && ep.type !== 'filler' && !adoptedAuthor.has(`${row.id}#${ep.number}`)) classes.arc_row_conflict.push(`${row.id}: ep ${ep.number} is ${ep.type} inside the anime_only arc '${arc.label}' — studio padding is filler (T30) unless adopted{author}`);
      }
      if (parallel) {
        const rows = corrRows.filter((c: any) => c.series_id === row.id).map((c: any) => ({ episode: c.episode, chStart: num(c.ch_start), chEnd: num(c.ch_end), alignment: c.alignment as Alignment }));
        const cov = correspondenceCoverage(ruled, rows, eps);
        if (cov.episodesUncovered.length || cov.chaptersUncovered.length) {
          const runs: string[] = [];
          for (const n of cov.episodesUncovered) { const last = runs[runs.length - 1]; const [, b] = last ? last.split('-').map(Number) : [0, -2]; if (last && (b ?? Number(last)) === n - 1) runs[runs.length - 1] = `${last.split('-')[0]}-${n}`; else runs.push(String(n)); }
          classes.correspondence_incomplete.push(`${row.id}: ${cov.episodesUncovered.length} canon/mixed episode(s) with no correspondence row (${runs.join(', ')}); chapters uncovered ${cov.chaptersUncovered.map(([a, b]) => (a === b ? `${a}` : `${a}-${b}`)).join(', ') || 'none'} (A46 — the L-P queue; renders an honest dash)`);
        }
      }
    }
    const epSet = new Set(episodes.map((x: any) => `${x.series_id}#${x.number}`));
    for (const c of corrRows) {
      const p = correspondenceProblem({ episode: c.episode, chStart: num(c.ch_start), chEnd: num(c.ch_end), alignment: c.alignment });
      if (p) classes.correspondence_invalid.push(`${c.series_id}: row #${c.id} ${p}`);
      else if (c.episode != null && !epSet.has(`${c.series_id}#${c.episode}`)) classes.correspondence_invalid.push(`${c.series_id}: row #${c.id} names ep ${c.episode}, which has no episode row`);
    }
  }

  for (const row of series) {
    const e = epsBy.get(row.id) ?? { max: 0, lastCanon: 0, count: 0 };
    // lockstep with buildMapping: row-less canon-tier series default to
    // canon spans, so the last canon episode is the last aired one
    if (e.count === 0 && seriesHasSource(row.source_type)) {
      e.lastCanon = row.aired_episodes ?? 0;
    }
    const covered = Math.max(row.total_episodes ?? 0, compEnd.get(row.id) ?? 0, row.aired_episodes ?? 0);
    // any overshoot lists (reconcile-structure resolves what the chain can
    // confirm; what remains here = ruled extras + accepted 1-2 tolerance)
    if (e.max > covered) {
      classes.integrity_eps_beyond_total.push(`${row.id} (eps→${e.max}, structure=${covered})`);
    }
    // inverse direction (Sean's ±2 interrogation 2026-08-24): a FINISHED
    // series whose totals exceed its listed episodes means a source counts
    // content our episode list lacks (AFL missing a final special) — the
    // card would promise more episodes than the list shows
    if (row.status === 'finished' && row.aired_episodes > 0 && e.count > 0 && row.aired_episodes > e.count) {
      classes.integrity_total_beyond_eps.push(`${row.id} (aired/total=${row.aired_episodes}, rows=${e.count})`);
    }
    // T25: identity vs instrument — a studio original / unruled kind has no
    // source; a VN / game / other series HAS a source but no units to map
    if (!seriesHasSource(row.source_type)) { classes.no_source.push(row.id); continue; }
    if (!seriesHasInstrument(row.source_type)) { classes.no_instrument.push(`${row.id} (${row.source_type})`); continue; }
    if (row.source_type === 'light_novel') lightNovel.push(row.id);
    if (row.mapping_mode === 'loose') { classes.ok_loose.push(row.id); continue; }
    // A46: a parallel series' instrument is the correspondence, not anchors — the gap / tail / pending / MU-pin classes do not apply
    if (isParallelSeries(row.id)) { classes.ok_parallel.push(row.id); continue; }
    const latestAnchor = anchBy.get(row.id) ?? null;
    let latestKnown: { volume: number | null; chapters: number } | null = null;
    if (latestAnchor) latestKnown = { volume: latestAnchor.volume ?? volumeFor(row, latestAnchor.chapter), chapters: latestAnchor.chapter };
    if (!latestKnown && row.total_chapters && row.status === 'finished' && e.lastCanon > 0) {
      latestKnown = { volume: row.total_volumes ?? volumeFor(row, row.total_chapters), chapters: row.total_chapters };
    }
    // MU-only anchor set = unverified pin (research promotes to 'manual')
    const srcs = anchorSrcs.get(row.id);
    if (srcs && srcs.size === 1 && srcs.has('mu')) {
      classes.mu_pin_unverified.push(`${row.id}: sole anchor(s) are unverified MU pin(s) (ep ${anchBy.get(row.id)?.episode}→ch${anchBy.get(row.id)?.chapter})`);
    }
    if (latestKnown) {
      (latestKnown.volume != null ? classes.ok_full : classes.ok_no_volume).push(row.id);
      // anchor-density audit (Sean 2026-08-24: iron-clad accuracy, no
      // one-offs): a large canon-episode desert between confirmed anchor
      // points means the interpolated middle rests on nothing — those series
      // are research-tier targets for interior (arc-boundary) anchors
      const pts = (anchors.filter((a: any) => a.series_id === row.id) as any[])
        .map((a) => a.episode)
        .sort((x, y) => x - y);
      if (pts.length) {
        let worst = 0;
        let at = '';
        let prevEp = 0;
        for (const ep of [...pts, latestAnchor?.episode ?? pts[pts.length - 1]]) {
          // count canon/mixed rows in the gap (filler deserts are fine;
          // anime-only-canon has no manga counterpart BY DESIGN — the
          // Black Clover 130-157 lesson, research batch 8)
          const canonInGap = episodes.filter(
            (e: any) => e.series_id === row.id && e.number > prevEp && e.number < ep && e.type !== 'filler' && !offSource.has(`${row.id}#${e.number}`),
          ).length;
          if (canonInGap > worst) {
            worst = canonInGap;
            at = `eps ${prevEp + 1}-${ep - 1}`;
          }
          prevEp = ep;
        }
        if (worst > 12) classes.anchor_gap_research.push(`${row.id}: ${worst} unanchored canon eps (${at})`);
      }
      // TRAILING nulls (Sean 2026-08-23, the Kenshin/Haikyu/X class): canon
      // eps past the last anchor render null ch (beyond-frontier rule refuses
      // to extrapolate). Every hit is one of: a mis-numbered anchor (Haikyu's
      // OVA shift), a mistyped episode (X's anime-original ending), or real
      // side-story/continuation content needing research or the side-story
      // notation (Kenshin 95-98). Never auto-fix — each needs a ruling.
      if (latestAnchor) {
        // A44 (batch 19, 2026-08-26): a ruled position-less row is not a
        // tail — its honest terminal IS the last anchor (akame 20-21)
        const trailing = episodes.filter(
          (e: any) => e.series_id === row.id && e.number > latestAnchor.episode && (e.type === 'canon' || e.type === 'mixed') && !ANCHOR_SUPPRESSED[row.id]?.includes(e.number),
        ).length;
        if (trailing > 0) {
          classes.frontier_tail_null.push(`${row.id}: ${trailing} canon eps past anchor ep ${latestAnchor.episode} render null`);
        }
      }
    } else if (e.lastCanon === 0) classes.pending_no_canon.push(row.id);
    else if (row.status !== 'finished') classes.pending_airing_no_anchor.push(row.id);
    // RM58 fix 6b: what is left here has no anchor, lastCanon > 0 and a finished anime, so it has no total_chapters
    // (with one, the finished-total fallback above would have set latestKnown) — the old last branch, pending_other, could
    // never be reached
    else classes.pending_finished_no_totals.push(`${row.id} (manga ${row.manga_status}, latest_known=${row.latest_known_chapters})`);
  }

  // VOLUME-BOUNDARY IDENTITY (2026-08-23 s2, the Slime ← Cells at Work! /
  // Made in Abyss ← Claymore class): a manga's Wikipedia boundary rows must
  // come from a page that names THAT manga (title-token overlap with any
  // series/synonym on the manga) and, for a finished manga with a known
  // total, must not run past the total (shared pages list sequels)
  {
    const brows = await selectAll<{ manga_anilist_id: number; volume: number; chapter_start: number; chapter_end: number | null; source_page: string | null; source: string }>(
      'volume_boundaries',
      'manga_anilist_id, volume, chapter_start, chapter_end, source_page, source',
    );
    const srows = await selectAll<{ id: string; title: string; title_english: string | null; synonyms: string[] | null; manga_anilist_id: number | null; total_chapters: number | null; manga_status: string | null }>(
      'series',
      'id, title, title_english, synonyms, manga_anilist_id, total_chapters, manga_status',
    );
    const byManga = new Map<number, typeof srows>();
    for (const sr of srows) if (sr.manga_anilist_id) byManga.set(sr.manga_anilist_id, [...(byManga.get(sr.manga_anilist_id) ?? []), sr]);
    const STOP = new Set(['the', 'of', 'a', 'an', 'and', 'list', 'chapters', 'chapter', 'manga', 'volumes', 'volume', 'no', 'wa', 'to', 'ni', 'in', 'on', 'x', 'i']);
    const toks = (x: string) => new Set(x.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w && !STOP.has(w)));
    // boundaries_beyond_total over EVERY boundary row, research-tier ones included (RM58 fix 6c; lib/census-checks.ts)
    classes.boundaries_beyond_total.push(...boundariesBeyondTotal(brows, byManga as Map<number, MangaSeries[]>));
    const byPage = new Map<string, typeof brows>();
    for (const b of brows) {
      if (b.source !== 'wikipedia' || !b.source_page) continue;
      const k = `${b.manga_anilist_id}|${b.source_page}`;
      byPage.set(k, [...(byPage.get(k) ?? []), b]);
    }
    for (const [k, rs] of byPage) {
      const [mid, page] = k.split('|');
      const ss = byManga.get(Number(mid)) ?? [];
      if (!ss.length) continue;
      const pageT = toks(page);
      let best = 0;
      for (const n of ss.flatMap((x) => [x.title, x.title_english, ...((x.synonyms as string[] | null) ?? [])].filter(Boolean) as string[])) {
        const t = toks(n);
        let c = 0;
        for (const w of t) if (pageT.has(w)) c++;
        best = Math.max(best, t.size ? c / t.size : 0);
      }
      if (best < 0.5) classes.boundaries_wrong_page.push(`manga ${mid} (${ss.map((x) => x.id).join(', ')}) ← "${page}" (${rs.length} vols, overlap ${best.toFixed(2)})`);
      // IMPOSSIBLE rows (Sean's Sailor Moon "v3: chs 10-3" report, 2026-08-24):
      // a boundary whose end precedes its start, or whose start does not exceed
      // the previous volume's, is a parse artifact — each one silently
      // mis-labels the volume of every chapter after it. Gated at parse time
      // (lib/wikipedia boundariesWithDrops) and healed by
      // heal-volume-boundaries.ts; this is the outcome check.
      const ordered = [...rs].sort((a, b) => a.volume - b.volume);
      const impossible: string[] = [];
      for (let i = 0; i < ordered.length; i++) {
        const b = ordered[i];
        if (b.chapter_end != null && b.chapter_end < b.chapter_start) impossible.push(`v${b.volume}:${b.chapter_start}-${b.chapter_end} (end<start)`);
        else if (i > 0 && b.chapter_start <= ordered[i - 1].chapter_start) impossible.push(`v${b.volume}:${b.chapter_start} (start ≤ v${ordered[i - 1].volume}'s ${ordered[i - 1].chapter_start})`);
      }
      if (impossible.length) classes.boundaries_degenerate.push(`manga ${mid} (${ss.map((x) => x.id).join(', ')}): ${impossible.slice(0, 6).join(' ')}${impossible.length > 6 ? ` …+${impossible.length - 6}` : ''} — run heal-volume-boundaries.ts`);
    }
  }

  // T28 discrepancy queue (E1, 2026-08-26 — the parked add-rule): a row typed
  // MIXED before the materiality bar whose only recorded source ties are
  // fragment annotations (graft / partial / loose_parallel) and which carries
  // no anchor. The bar says such a row is filler + annotation; this class
  // LISTS the rows for Sean's reversal — it never flips one (P23). Rows a
  // T6 entry ruled on or after the bar's date are excluded: Sean already
  // judged them under it.
  {
    const FRAGMENT = new Set(['graft', 'partial', 'loose_parallel']);
    const ruledUnderBar = new Set<string>();
    for (const e of TYPE_RULINGS) if (e.ruledOn >= '2026-08-26') for (const n of Object.keys(e.value)) ruledUnderBar.add(`${e.seriesId}#${n}`);
    const anchored = new Set(anchors.map((a: any) => `${a.series_id}#${a.episode}`));
    const kindsBy = new Map<string, Set<string>>();
    for (const a of await selectAll<any>('episode_annotations', 'series_id, episode, kind')) {
      const k = `${a.series_id}#${a.episode}`;
      if (!kindsBy.has(k)) kindsBy.set(k, new Set());
      kindsBy.get(k)!.add(a.kind);
    }
    const hitsBy = new Map<string, string[]>();
    for (const e of episodes) {
      if (e.type !== 'mixed') continue;
      const k = `${e.series_id}#${e.number}`;
      if (anchored.has(k) || ruledUnderBar.has(k)) continue;
      const kinds = kindsBy.get(k);
      if (!kinds || ![...kinds].every((x) => FRAGMENT.has(x))) continue;
      if (!hitsBy.has(e.series_id)) hitsBy.set(e.series_id, []);
      hitsBy.get(e.series_id)!.push(`${e.number} [${[...kinds].join('+')}]`);
    }
    for (const [sid, rows] of hitsBy) classes.mixed_fragment_only.push(`${sid}: ${rows.length} mixed row(s) with only fragment ties and no anchor — ${rows.join(', ')} — T28: a fragment keeps mixed ONLY if it is the SOLE adaptation of a load-bearing source beat (the FotNS-57 test, 2026-08-28); otherwise filler + annotation — triage each`);
  }
  // A40 — mapping_mode mirrors its ruling map (2026-09-05: the column had no home; an incident lost two values)
  for (const row of series) if ((row.mapping_mode ?? 'chapter') !== mappingModeFor(row.id)) classes.ruling_violation.push(`${row.id}: mapping_mode '${row.mapping_mode}' ≠ ruled '${mappingModeFor(row.id)}' (A40) — run assert-overrides`);
  // P40 — the tombstone ledger (series_ledger, kept by DB triggers): a deletion no ruling names is listed until
  // it is ruled (lib/rulings/deleted-series.ts) or the id is re-created; a cascade cannot erase this evidence
  {
    const alive = new Set(series.map((s: any) => s.id));
    for (const l of await selectAll<any>('series_ledger', 'id, deleted_at, note', (q) => q.not('deleted_at', 'is', null)))
      if (!alive.has(l.id) && !RULED_DELETIONS.has(l.id)) classes.series_deleted_unruled.push(`${l.id}: deleted ${String(l.deleted_at).slice(0, 16)} with no ruling (P40) — ${l.note ?? ''}`);
  }
  // I2 — the identity registry as an OUTCOME (audit added 2026-09-05, discovery step 3): every series' anilist / mal / afl
  // ids are registered and agree with the row; a registered afl / afg slug has a staged page; a registration never points
  // at a series that does not exist. I44 — an AFL page the adoption gate held. P39 — visibility mirrors its derivation.
  {
    const ext = await selectAll<any>('series_external_ids', 'series_id, source, external_id');
    const reg = new Map<string, Map<string, string>>();
    for (const e of ext) { const m = reg.get(e.series_id) ?? new Map<string, string>(); m.set(e.source, String(e.external_id)); reg.set(e.series_id, m); }
    const aflStaged = new Set((await selectAll<any>('ingest_afl_shows', 'slug')).map((r: any) => r.slug));
    const afgStaged = new Set((await selectAll<any>('ingest_afg_pages', 'slug')).map((r: any) => r.slug));
    const integrityHeld = new Set((await selectAll<any>('ingest_flags', 'series_key', (q) => q.eq('kind', 'parse_integrity').eq('status', 'open'))).map((r: any) => r.series_key));
    const known = new Set(series.map((s: any) => s.id));
    for (const row of series) {
      const m = reg.get(row.id) ?? new Map<string, string>();
      if (row.anilist_id != null && m.get('anilist') !== String(row.anilist_id)) classes.identity_registry_gap.push(`${row.id}: anilist ${row.anilist_id} on the row, registry says ${m.get('anilist') ?? 'nothing'} (I2)`);
      if (row.mal_id != null && m.has('mal') && m.get('mal') !== String(row.mal_id)) classes.identity_registry_gap.push(`${row.id}: mal ${row.mal_id} on the row, registry says ${m.get('mal')} (I2)`);
      if (row.afl_slug && m.get('afl') !== row.afl_slug) classes.identity_registry_gap.push(`${row.id}: afl_slug ${row.afl_slug} on the row, registry says ${m.get('afl') ?? 'nothing'} (I2)`);
      // a registered page AFL itself refuses to serve (an open parse_integrity hold: alias corruption at AFL's end) is the flag's listing, not a registry gap — the registration is right, the page is AFL's fault
      if (m.get('afl') && !aflStaged.has(m.get('afl')!) && !integrityHeld.has(m.get('afl')!)) classes.identity_registry_gap.push(`${row.id}: registered afl ${m.get('afl')} has no staged AFL page and no open parse_integrity hold (I2)`);
      if (m.get('afg') && !afgStaged.has(m.get('afg')!)) classes.identity_registry_gap.push(`${row.id}: registered afg ${m.get('afg')} has no staged AFG page (I2)`);
      const want = deriveVisibility(row.id, { afl: m.has('afl'), afg: m.has('afg') });
      if ((row.visibility ?? 'public') !== want) classes.ruling_violation.push(`${row.id}: visibility '${row.visibility ?? 'null'}' ≠ derived '${want}' (P39) — run assert-overrides`);
      if (want === 'staged') classes.series_staged.push(`${row.id}: STAGED — no AFL / AFG classifier and no PUBLISHED ruling (P39); hidden from list and search until its rows are classified`);
    }
    for (const e of ext) if (!known.has(e.series_id)) classes.identity_registry_gap.push(`registry ${e.source}:${e.external_id} → ${e.series_id}, which is not a series (I2)`);
    for (const f of await selectAll<any>('ingest_flags', 'series_key, detail', (q) => q.eq('kind', 'adoption_held').eq('status', 'open')))
      classes.adoption_held.push(`${f.detail?.seriesId ?? '?'}: AFL page ${f.series_key} HELD by the adoption gate (I44) — ${f.detail?.problem ?? ''}`);
  }
  // I43 — the franchise umbrella: a stored franchise_id the map does not state (or a stored franchise row
  // the map does not state) is a ruling_violation (run assert-overrides); a series with any series_relations
  // row and no membership ruling is owed one — a membership or `franchise: null` (its own IP)
  {
    const related = new Map<string, Set<string>>();
    for (const r of await selectAll<any>('series_relations', 'from_series, to_series')) {
      related.set(r.from_series, new Set([...(related.get(r.from_series) ?? []), r.to_series]));
      related.set(r.to_series, new Set([...(related.get(r.to_series) ?? []), r.from_series]));
    }
    for (const row of series) {
      const want = FRANCHISE_OF[row.id] ?? null;
      if ((row.franchise_id ?? null) !== want) classes.ruling_violation.push(`${row.id}: franchise_id '${row.franchise_id ?? 'null'}' ≠ ruled '${want ?? 'null'}' (I43) — run assert-overrides`);
      if (want == null && !OWN_IP.has(row.id) && related.has(row.id)) classes.series_without_franchise.push(`${row.id}: related to ${[...related.get(row.id)!].join(', ')} (series_relations) and no franchise ruling (I43) — rule a membership or franchise: null (its own IP)`);
    }
    for (const f of await selectAll<any>('franchises', 'id')) if (!FRANCHISES[f.id]) classes.ruling_violation.push(`franchise '${f.id}' stored but not in lib/rulings/franchises.ts (I43) — run assert-overrides`);
  }
  // G1 (RM58 call 8, 2026-12-12): the open flag queue, the catalog's other human loop (runbook §6), by source and kind
  // with the oldest flag of each — one line a group, so the open flags are read, never one unread number
  {
    const open = await selectAll<{ id: number; source: string; kind: string; created_at: string }>('ingest_flags', 'id, source, kind, created_at', (q) => q.eq('status', 'open'));
    classes.flags_open.push(...openFlagGroups(open).map(openFlagLine));
    // G3 (2026-12-21): the flags dismissed since the mark, read from their stored columns
    const dismissed = await selectAll<DismissedFlag>('ingest_flags', 'id, series_key, source, kind, detail', (q) => q.eq('status', 'dismissed').gt('id', FLAG_DISMISSED_AGAIN_MARK).order('id'));
    classes.flag_dismissed_again.push(...flagsDismissedAgain(dismissed));
  }
  // P25 permanence (2026-08-26): the mechanical half of the lock criteria —
  // finished series (source finished too where an instrument exists) whose
  // mapping renders full, carrying at least one research/manual-tier anchor
  // (or nothing to map), with NO open census item on it. Meeting all of it
  // = permanence_candidate (Sean's signing queue: an entry in
  // lib/rulings/permanence.ts). A LOCKED series failing any of it =
  // permanence_violation — data drifted under a lock (P5).
  {
    // G9 (amended 2026-09-07 — the stuck rotation; the cadence is G47): every ACTIVE AFL page is refetched within the 6-day cutoff plus one
    // rotation (20 pages an hour; ~17 hours over the catalog). A page older than 8 days means the hourly refresh is not
    // rotating — the outcome check for the fetched_at accounting (lib/resolve.ts#touchAflFetched). Drains at 20 an hour
    // once the writer is fixed; a violation that reads the backlog, never a page to hand-edit.
    {
      const activeSlugs = new Set((await selectAll<{ afl_slug: string }>('source_map', 'afl_slug', (q) => q.eq('disposition', 'active'))).map((m) => m.afl_slug));
      const limit = Date.now() - 8 * 24 * 60 * 60 * 1000;
      const stale = (await selectAll<{ slug: string; fetched_at: string }>('ingest_afl_shows', 'slug, fetched_at')).filter((r) => activeSlugs.has(r.slug) && new Date(r.fetched_at).getTime() < limit);
      if (stale.length) {
        const oldest = stale.map((r) => String(r.fetched_at).slice(0, 10)).sort()[0];
        classes.afl_page_stale.push(`${stale.length} active AFL page(s) not fetched for more than 8 days (oldest ${oldest}; ${activeSlugs.size} active) — the hourly rotation is not advancing (G9 / G47; lib/resolve.ts#touchAflFetched) or a backlog is draining at 20 an hour`);
      }
    }
    const OPEN_CLASSES = ['integrity_eps_beyond_total', 'integrity_total_beyond_eps', 'integrity_double_claimed', 'integrity_degenerate_span', 'special_numbered_unreviewed', 'anchor_gap_research', 'frontier_tail_null', 'anchor_nonmonotonic', 'anchor_start_offtrend', 'anchor_volume_mismatch', 'row_minted_by_missing', 'source_relation_missing', 'parallel_has_anchor', 'arcs_not_partition', 'arc_row_conflict', 'correspondence_invalid', 'correspondence_incomplete', 'anchor_beyond_chapter_space', 'anchor_beyond_display_total', 'anchor_fractional_chapter', 'anchor_on_noncanon_row', 'continue_offwalk_healer', 'continue_offwalk_curated', 'continue_provenance_missing', 'continue_source_without_kind', 'boundaries_degenerate', 'boundaries_wrong_page', 'boundaries_beyond_total', 'ruling_violation', 'repair_on_derivation_tier', 'mu_pin_unverified', 'rearranged_zone_unanchored', 'title_incomplete', 'airdate_incomplete', 'airdate_regression', 'airdate_withheld', 'asterisk_unreviewed', 'fractional_unmodeled', 'annotation_invalid', 'afl_anime_canon_unruled', 'format_missing', 'episode_without_component', 'watch_order_kind_missing', 'series_without_source_kind', 'original_with_source_status', 'source_status_drift', 'names_origins_drift', 'pending_airing_no_anchor', 'pending_finished_no_totals', 'pending_no_canon', 'identity_registry_gap', 'adoption_held'];
    const openBy = new Map<string, Set<string>>();
    const ids = new Set(series.map((s: any) => s.id));
    for (const c of OPEN_CLASSES) for (const line of classes[c] ?? []) {
      const sid = String(line).split(/[:\s]/)[0];
      if (!ids.has(sid)) continue;
      if (!openBy.has(sid)) openBy.set(sid, new Set());
      openBy.get(sid)!.add(c);
    }
    const full = new Set(classes.ok_full);
    const noMap = new Set([...classes.no_source, ...classes.no_instrument.map((x: string) => x.split(' ')[0])]);
    const researched = new Set(anchors.filter((a: any) => a.source !== 'afg' && a.source !== 'mu' && a.source !== 'afg-continua').map((a: any) => a.series_id));
    const verdict = (row: any): string | null => {
      if (row.status !== 'finished') return `anime ${row.status}`;
      if (!row.source_type || row.source_type === 'other') return `source kind ${row.source_type} (a ruling is pending, T25)`;
      const instrument = !noMap.has(row.id);
      const sourceBlock = lockSourceBlock(row, instrument); // T32: a closed source, finished or discontinued
      if (sourceBlock) return sourceBlock;
      if (instrument && !full.has(row.id)) return 'mapping not full';
      if (instrument && !researched.has(row.id)) return 'no research/manual-tier anchor';
      const open = openBy.get(row.id);
      if (open?.size) return `open: ${[...open].join(', ')}`;
      return null;
    };
    for (const row of series) {
      const why = verdict(row);
      if (LOCKED.has(row.id)) { if (why) classes.permanence_violation.push(`${row.id}: LOCKED but ${why}`); }
      else if (!why) classes.permanence_candidate.push(`${row.id} (${noMap.has(row.id) ? 'no instrument' : 'full'}) — meets every mechanical criterion; Sean signs → lib/rulings/permanence.ts`);
    }
  }

  // RM58 wave 4b stage 1 (2026-12-13): a stored word no label record names (lib/labels; P5: no rule of its own yet).
  // Every column the registry covers is read whole; a word outside its list waits on a ruling that adds its record,
  // or on a repair of the rows.
  {
    const byTable = new Map<string, string[]>();
    for (const tc of labelColumns()) { const [t, c] = tc.split('.'); byTable.set(t, [...(byTable.get(t) ?? []), c]); }
    for (const [t, cols] of byTable) {
      const rows = await selectAll<Record<string, string | null>>(t, cols.join(', '));
      for (const c of cols)
        for (const w of wordsOutsideList(t, c, rows.map((r) => r[c])))
          classes.label_outside_list.push(`${t}.${c}: ${w.value === null ? 'empty' : `'${w.value}'`} on ${w.rows} row(s) — no label record names it (lib/labels): a ruling adds the word, or the rows are repaired`);
    }
  }

  // R32 (my rulings of 2026-12-17, calls 77 and 80; RM96 piece 4; lib/census-checks.ts): where a researched list was
  // read. Both tables read whole once; the four classes read the same rows
  {
    const chapterRows = await selectAll<PositionChapterRow>('episode_chapters', 'series_id, episode, watch_position, chapter, written_by, certainty');
    const readFrom = await selectAll<ReadFromCensusRow>('episode_chapters_read_from', 'series_id, episode, watch_position, chapter, tells, kind, site, url, archived, lineage, written_by');
    const backlog = researchedListsWithoutReadFrom(chapterRows, readFrom);
    classes.researched_list_without_read_from.push(...backlog.map(listWithoutReadFromLine));
    const backlogBySeries = countBySeries(backlog);
    shown.researched_list_without_read_from = {
      head: [`by series, the first 20 of ${backlogBySeries.length}: ${backlogBySeries.slice(0, 20).map(([sid, n]) => `${sid} ${n}`).join(', ')}`, 'the first 40 positions:'],
      first: 40,
    };
    classes.read_from_outside_register.push(...readFromOutsideRegister(readFrom));
    classes.read_from_off_list.push(...readFromOffList(chapterRows, readFrom));
    classes.read_from_word_unused.push(...readFromWordsUnused(readFrom));
  }

  // --full=<class>[,<class>]: that class's every line (a delta is explained from the lines, P17; the default shows the first 60)
  const full = new Set((process.argv.find((a) => a.startsWith('--full='))?.slice('--full='.length) ?? '').split(',').filter(Boolean));
  for (const [k, v] of Object.entries(classes)) {
    console.log(`\n${k}: ${v.length}${censusKindMark(k)}`);
    const first = full.has(k) ? v.length : (shown[k]?.first ?? 60);
    for (const line of shown[k]?.head ?? []) console.log('   ' + line);
    for (const id of v.slice(0, first)) console.log('   ' + id);
    if (v.length > first) console.log(`   …+${v.length - first} more`);
  }
  console.log('\nlight_novel-source series:', lightNovel.length, '→', lightNovel.slice(0, 25).join(', '));
  // RM58 fix 6a: the closing lines total each kind; a class with no kind fails the census by name
  const summary = censusKindSummary(Object.fromEntries(Object.entries(classes).map(([k, v]) => [k, v.length])));
  console.log('\nby kind:');
  for (const line of censusKindLines(summary)) console.log('   ' + line);
  if (summary.unkinded.length) { console.error(`[audit-ui-truth] FAIL: ${summary.unkinded.length} class(es) with no kind in lib/census-kinds.ts: ${summary.unkinded.join(', ')}`); return 1; }
  return 0;
}
main().then((code) => process.exit(code));

// Shared anchor synchronization — used by afg-backfill, rederive-anchors,
// and the refresh-afg edge function (single source of truth for the anchor
// write path: monotonicity-filtered derivation, alignment gate, registry,
// A48's held / removed flags, G1's resolve of the flags a sync tests again,
// and the volumes-staleness event trigger).

import { deriveAnchors, deriveBonusChapters, parseChapters, type AfgPage, type AfgContinua } from './afg';
import { db, fileFlag, fileFlagOnce, selectAll } from './db';
import { upsertAnnotation } from './annotations';
import { CONTINUA_SUPPRESSED, registerIds, translateEpisodeNumber } from './resolve';
import { AFG_CHART_SUPPRESSED } from './rulings/afg-chart-suppressed';
import { isAnchorSuppressed } from './rulings/anchor-suppressed';
import { isParallelSeries } from './rulings/source-relations';
import { toRuledChapter } from './rulings/chapter-spaces';
import { volumeForChapter, type VolumeBound } from './volumes';

// THE VOLUME AT WRITE (2026-09-06, the consolidate after wave 6): heal-anchor-volumes re-derived 1385 volumes in one day — one-piece's
// 1029 AFG anchors alone — because the anchor writers left `volume` NULL and the daily AFG refresh re-wrote them null, so the healer
// filled them every heal (P8's churn shape on our own writer). Every anchor writer now derives the volume through the ONE derivation
// (lib/volumes.ts#volumeForChapter — the boundary table's volume for the END chapter) at write; the healer converges to 0 and a
// re-derive means the TABLE changed. No table → null (the volumes backfill / the healer fill it later).
const boundsCache = new Map<number, VolumeBound[]>();
export async function boundsFor(mangaAnilistId: number | null | undefined): Promise<VolumeBound[]> {
  if (!mangaAnilistId) return [];
  let bounds = boundsCache.get(mangaAnilistId);
  if (!bounds) {
    bounds = await selectAll<VolumeBound>('volume_boundaries', 'volume, chapter_start, chapter_end', (q) => q.eq('manga_anilist_id', mangaAnilistId));
    boundsCache.set(mangaAnilistId, bounds);
  }
  return bounds;
}
export const volumeAtWrite = async (mangaAnilistId: number | null | undefined, chapter: number | null | undefined): Promise<number | null> =>
  chapter == null ? null : volumeForChapter(await boundsFor(mangaAnilistId), Number(chapter));

// heading comparison: decode leftover entities, drop parenthetical year
// suffixes ("Rurouni Kenshin (1996)"), then collapse to word soup
const norm = (s: string) =>
  s
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&amp;/g, '&')
    .replace(/\(\s*\d{4}\s*\)/g, ' ')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// AFG continua-manga application (Sean's full-source ruling 2026-08-23):
// a staged continua table becomes an end-frontier anchor (source
// 'afg-continua') + a volume boundary — behind the full gate stack:
// identity guard (heading vs series names — SHY's page carried Kamonohashi
// Ron's heading), self-consistency (continue-1 = end), chapter-space gate,
// episode sanity. PRECEDENCE at the (series, episode) PK: manual/wiki are
// never overwritten (continua cross-CHECKS them, disagreement >1 flags);
// chart-'afg'/mu yield to the curated continua (>2 disagreement flags).
// Boundaries write absent-only; a disagreeing Wikipedia boundary flags —
// sources verify each other in conjunction, none limits another.
// Shared by afg-continua-apply.ts (sweep) and refresh-afg (inline upkeep).
export async function applyContinua(
  runId: number,
  seriesId: string,
  continua: AfgContinua | null | undefined,
  // the AFG page's own highest charted episode — tells us which numbering
  // space the page lives in (see the conversion note below)
  afgPageMax?: number,
): Promise<'applied' | 'withheld' | 'kept_curated' | 'no_data' | 'suppressed' | 'refused_episode_type'> {
  // research-ruled suppression (Claymore/Kimi lesson): a source value proven
  // WRONG for a series must not re-enter on any refresh — same-episode
  // precedence can't stop it landing on a different episode
  if (CONTINUA_SUPPRESSED[seriesId]) {
    await db.from('chapter_anchors').delete().eq('series_id', seriesId).eq('source', 'afg-continua');
    return 'suppressed';
  }
  // A46 (2026-08-28): positions on a PARALLEL series are correspondence, never
  // anchors — the continua's ep→ch is a counterpart, not an adaptation frontier
  if (isParallelSeries(seriesId)) {
    await db.from('chapter_anchors').delete().eq('series_id', seriesId).eq('source', 'afg-continua');
    return 'suppressed';
  }
  if (!continua || continua.endChapter === null) return 'no_data';
  // N35 sourceShifts: AFG's chapter numbers into the ruled space (the Dai 348-vs-349 ruling) — END as an end, the continue as a start
  continua = { ...continua, endChapter: toRuledChapter(seriesId, 'afg', continua.endChapter) ?? continua.endChapter, continueChapter: toRuledChapter(seriesId, 'afg', continua.continueChapter, 'start') ?? continua.continueChapter };
  const { data: s } = await db
    .from('series')
    .select('id, title, title_native, aired_episodes, total_chapters, latest_known_chapters, manga_anilist_id, search_text')
    .eq('id', seriesId)
    .maybeSingle();
  if (!s) return 'no_data';

  // parity-continue preservation (Sean's C2 rule 2026-08-24): snapshot the
  // old continua row's continue fields; restored below when the fresh pin
  // lands on the same episode
  const { data: prevContinua } = await db
    .from('chapter_anchors')
    .select('episode, continue_chapter, continue_kind, continue_note, continue_source')
    .eq('series_id', s.id)
    .eq('source', 'afg-continua')
    .not('continue_chapter', 'is', null)
    .maybeSingle();
  await db.from('chapter_anchors').delete().eq('series_id', s.id).eq('source', 'afg-continua');

  const heading = continua.heading ? norm(continua.heading) : null;
  const names = norm(`${s.title} ${s.title_native ?? ''} ${s.search_text ?? ''} ${s.id.replace(/-/g, ' ')}`);
  if (heading && !names.includes(heading)) {
    await fileFlagOnce(runId, s.id, 'afg', 'parse_integrity', {
      continuaHeading: continua.heading,
      note: 'continua table heading names a DIFFERENT series (AFG template bug class — Cuckoos carried Dandadan\'s table) — data withheld, verify by hand',
    });
    return 'withheld';
  }
  // continue-from is READING GUIDANCE, not a restatement of the frontier —
  // AFG legitimately says "skip ahead to 127" (recap chapters) or "restart
  // at 76" (rushed adaptation). Only an absurd gap (>40 ch) marks the parse
  // itself suspect.
  if (
    continua.continueChapter !== null &&
    Math.abs(continua.continueChapter - 1 - continua.endChapter) > 40
  ) {
    await fileFlagOnce(runId, s.id, 'afg', 'parse_integrity', {
      endChapter: continua.endChapter,
      continueChapter: continua.continueChapter,
      note: 'continua frontier and continue-from are wildly apart — parse suspect, withheld',
    });
    return 'withheld';
  }
  const spaceMax = Math.max(s.total_chapters ?? 0, s.latest_known_chapters ?? 0);
  if (spaceMax > 0 && continua.endChapter > spaceMax + 10) {
    await fileFlagOnce(runId, s.id, 'afg', 'count_mismatch', {
      continuaEndChapter: continua.endChapter,
      spaceMax,
      note: "continua frontier exceeds this entry's chapter space — partial structure or edition mismatch; withheld",
    });
    return 'withheld';
  }
  // NUMBERING CONVERSION (§10 rule, systematized 2026-08-23): AFG counts in
  // MAL-style numbering — our community count can insert numbered OVAs/
  // specials mid-run (Haikyu's Riku vs Kuu = our eps 61-62, so AFG's "ep 85"
  // finale is OUR ep 87). The components table knows every insert: walk the
  // non-season numbered components in order, shifting the claimed episode
  // past each insert that lands at or before it.
  let ep: number | null = null;
  if (continua.endEpisode !== null) {
    let shifted = continua.endEpisode;
    // a page whose own chart reaches our full count is ALREADY in our
    // numbering space (its count includes the inserts) — no conversion
    const pageMatchesOurs = afgPageMax !== undefined && afgPageMax >= (s.aired_episodes ?? 0);
    if (!pageMatchesOurs) {
      const inserts = await selectAll<{ episode_start: number | null; episode_end: number | null; kind: string | null }>(
        'series_components',
        'episode_start, episode_end, kind',
        (q) => q.eq('series_id', s.id).not('kind', 'eq', 'season').not('episode_start', 'is', null).order('episode_start'),
      );
      for (const c of inserts) {
        const len = (c.episode_end ?? c.episode_start!) - c.episode_start! + 1;
        if (c.episode_start! <= shifted) shifted += len;
      }
    }
    if (shifted <= (s.aired_episodes ?? 0)) ep = shifted;
  }
  ep ??= s.aired_episodes;
  if (!ep) return 'no_data';

  // A1 at the writer (Sean's D4 ruling, 2026-08-25 — extending D1 to the AFG
  // writers after 49/49 audit hits adjudicated 45 junk / 4 mistyped): filler
  // rows NEVER take anchors (and A44 position-less rows never do). A continua end-frontier landing
  // on one states adaptation for an episode that adapts nothing — refuse the
  // ANCHOR; the continue-from is READING GUIDANCE, not a position, so it
  // still applies. Allow-list (canon/mixed) so unknown types fail closed; a
  // row-less episode can't be typed — the pin stands (D1 parity).
  const { data: epRow } = await db
    .from('episodes')
    .select('type')
    .eq('series_id', s.id)
    .eq('number', ep)
    .maybeSingle();
  if (isAnchorSuppressed(s.id, ep)) return 'refused_episode_type'; // A44: position-less by ruling — no continua anchor, no flag needed (the ruling is the record)
  if (epRow && epRow.type !== 'canon' && epRow.type !== 'mixed') {
    await fileFlagOnce(runId, s.id, 'afg', 'count_mismatch', {
      pinEpisode: ep,
      episodeType: epRow.type,
      continuaEndChapter: continua.endChapter,
      note: `AFG continua frontier lands on a ${epRow.type} episode — A1 forbids the anchor; withheld for research to place the honest terminal on the last canon/mixed episode (D4 episode-type refusal)`,
    });
    if (continua.continueChapter !== null) {
      await db
        .from('series')
        .update({ continue_from_chapter: continua.continueChapter, updated_at: new Date().toISOString() })
        .eq('id', s.id);
    }
    return 'refused_episode_type';
  }

  const { data: holder } = await db
    .from('chapter_anchors')
    .select('source, chapter')
    .eq('series_id', s.id)
    .eq('episode', ep)
    .maybeSingle();
  const diff = holder ? Math.abs(Number(holder.chapter) - continua.endChapter) : 0;
  if (holder && (holder.source === 'manual' || holder.source === 'wiki')) {
    if (diff > 1) {
      await fileFlagOnce(runId, s.id, 'afg', 'count_mismatch', {
        episode: ep,
        [holder.source]: holder.chapter,
        afgContinua: continua.endChapter,
        note: `continua frontier disagrees with the ${holder.source} anchor at ep ${ep} — cross-check finding, ${holder.source} kept`,
      });
    }
    return 'kept_curated';
  }
  if (holder && diff > 2) {
    await fileFlagOnce(runId, s.id, 'afg', 'count_mismatch', {
      episode: ep,
      [holder.source]: holder.chapter,
      afgContinua: continua.endChapter,
      note: `continua frontier disagrees with the ${holder.source} anchor at ep ${ep} by ${diff} ch — continua (curated) applied, verify`,
    });
  }
  const { error } = await db.from('chapter_anchors').upsert({
    series_id: s.id,
    episode: ep,
    volume: await volumeAtWrite(s.manga_anilist_id, continua.endChapter), // the volume at write (2026-09-06)
    chapter: continua.endChapter,
    source: 'afg-continua',
    note: `AFG continua table: "${continua.text.slice(0, 180)}"`,
    ...(prevContinua && prevContinua.episode === ep
      ? { continue_chapter: prevContinua.continue_chapter, continue_kind: prevContinua.continue_kind, continue_note: prevContinua.continue_note, continue_source: prevContinua.continue_source } // C7: the marker travels with the fields
      : {}),
  });
  if (error) throw new Error(`applyContinua(${s.id}): ${error.message}`);
  // three-numbers model (2026-08-23): the explicit continue-from is data of
  // its own (may skip recaps or backtrack — never derived as frontier+1).
  // Continua owns it ONLY where it owns the frontier: where manual/wiki
  // rule (kept_curated above), research rules the continue-point too.
  if (continua.continueChapter !== null) {
    await db
      .from('series')
      .update({ continue_from_chapter: continua.continueChapter, updated_at: new Date().toISOString() })
      .eq('id', s.id);
  }

  if (s.manga_anilist_id && continua.continueVolume !== null && continua.volumeStart !== null && continua.volumeEnd !== null) {
    const { data: existing } = await db
      .from('volume_boundaries')
      .select('chapter_start, chapter_end')
      .eq('manga_anilist_id', s.manga_anilist_id)
      .eq('volume', continua.continueVolume)
      .maybeSingle();
    if (!existing) {
      // RM58 fix 2 (2026-12-12): stored under AFG's own name. Unnamed, the column's default stored it as 'wikipedia' and
      // the next volumes-backfill deleted it with the Wikipedia rows; volumes-backfill now leaves it (boundariesBesideHeld)
      const { error: bErr } = await db.from('volume_boundaries').insert({
        manga_anilist_id: s.manga_anilist_id,
        volume: continua.continueVolume,
        chapter_start: continua.volumeStart,
        chapter_end: continua.volumeEnd,
        source: CONTINUA_BOUNDARY_SOURCE,
      });
      if (bErr) throw new Error(`applyContinua(${s.id}) boundary: ${bErr.message}`);
    } else if (existing.chapter_start !== continua.volumeStart || existing.chapter_end !== continua.volumeEnd) {
      await fileFlagOnce(runId, s.id, 'afg', 'count_mismatch', {
        volume: continua.continueVolume,
        staged: existing,
        afg: { chapter_start: continua.volumeStart, chapter_end: continua.volumeEnd },
        note: 'AFG continua volume boundary disagrees with the staged (Wikipedia) boundary — verify which edition',
      });
    }
  }
  return 'applied';
}

/** the source name of a volume boundary applyContinua writes — the anchor tier's own name (P8's derivation tiers) */
export const CONTINUA_BOUNDARY_SOURCE = 'afg-continua';
type Bound = { volume: number; chapter_start: number; chapter_end: number | null };

/** RM58 fix 2: what volumes-backfill inserts beside the rows it does not own. A row of another source (research, the AFG
 *  continua) holds its volume: Wikipedia's row there is not inserted (the primary key allows one), and a Wikipedia row
 *  that disagrees with it is returned to be flagged — sources verify each other, neither deletes the other (V7). */
export function boundariesBesideHeld<T extends Bound>(wiki: readonly T[], held: readonly (Bound & { source: string })[]): { insert: T[]; disagree: { wiki: T; held: Bound & { source: string } }[] } {
  const byVol = new Map(held.map((h) => [Number(h.volume), h]));
  const insert: T[] = [];
  const disagree: { wiki: T; held: Bound & { source: string } }[] = [];
  for (const w of wiki) {
    const h = byVol.get(Number(w.volume));
    if (!h) insert.push(w);
    else if (Number(h.chapter_start) !== Number(w.chapter_start) || (h.chapter_end == null ? null : Number(h.chapter_end)) !== (w.chapter_end == null ? null : Number(w.chapter_end))) disagree.push({ wiki: w, held: h });
  }
  return { insert, disagree };
}

// New anchors reaching this far past the last known volume boundary mean the
// manga has published new volumes — the EVENT that triggers a volumes
// re-ingest for that manga (validation tier is event-driven, never scheduled).
const VOLUME_STALE_MARGIN = 20;

export async function syncAnchors(
  runId: number,
  seriesId: string,
  afgSlug: string,
  page: Pick<AfgPage, 'episodes'>,
): Promise<{ anchors: number; withheld: boolean; held: number; removed: number }> {
  // G26 on the CHART lane (2026-09-04, ranma): a ruled-unjoinable page is suppressed for the series — the standing afg anchors are
  // this writer's to delete (G57), and nothing from the chart lands
  if (AFG_CHART_SUPPRESSED[seriesId]) {
    // A48: the rows the ruling removes are named in a flag before the delete; a flag that cannot be filed deletes nothing
    const standing = await selectAll<{ episode: number; chapter: number }>('chapter_anchors', 'episode, chapter', (q) => q.eq('series_id', seriesId).eq('source', 'afg'));
    if (standing.length) {
      await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsRemovedDetail(seriesId, standing.map((r) => ({ episode: r.episode, chapter: Number(r.chapter), filter: 'G26' as const }))));
      const { error } = await db.from('chapter_anchors').delete().eq('series_id', seriesId).eq('source', 'afg');
      if (error) throw new Error(`anchors (${seriesId}): ${error.message}`);
    }
    return { anchors: 0, withheld: false, held: 0, removed: standing.length };
  }
  const anchors = deriveAnchors(page.episodes);
  if (!anchors.length) return { anchors: 0, withheld: false, held: 0, removed: 0 };
  // A46: no anchors on a parallel series (the ruling is the record; the healer removes standing rows)
  if (isParallelSeries(seriesId)) return { anchors: 0, withheld: false, held: 0, removed: 0 };
  const { data: mangaRow } = await db.from('series').select('manga_anilist_id').eq('id', seriesId).maybeSingle();
  const bounds = await boundsFor(mangaRow?.manga_anilist_id ?? null); // the volume at write (2026-09-06)

  const { data: maxRow } = await db
    .from('episodes')
    .select('number')
    .eq('series_id', seriesId)
    .order('number', { ascending: false })
    .limit(1);
  const ourMax = maxRow?.[0]?.number ?? 0;
  const afgMax = page.episodes.reduce((m, e) => Math.max(m, e.number), 0);
  if (ourMax && Math.abs(afgMax - ourMax) > 12) {
    await fileFlagOnce(runId, afgSlug, 'afg', 'count_mismatch', {
      afgMax,
      ourMax,
      seriesId,
      condition: 'afg_numbering_misaligned', // G1: the condition resolveAfgFlags tests again
      note: AFG_MISALIGNED_NOTE,
    });
    return { anchors: 0, withheld: true, held: 0, removed: 0 };
  }

  // CHAPTER-SPACE gate (Sean 2026-08-23, the Boruto ch-710 class): an AFG
  // page charted in franchise-continuous chapter numbering produces anchors
  // outside this series' own manga space (Boruto has 81 chapters; AFG's rows
  // said 702-710 — Naruto-space). One out-of-space anchor means the whole
  // page's numbering is suspect: withhold and flag, never partially write.
  // The margin absorbs a frontier slightly ahead of stale totals.
  const { data: chapterSpace } = await db
    .from('series')
    .select('total_chapters, latest_known_chapters')
    .eq('id', seriesId)
    .maybeSingle();
  const spaceMax = Math.max(chapterSpace?.total_chapters ?? 0, chapterSpace?.latest_known_chapters ?? 0);
  const maxAnchorCh = anchors.reduce((m, a) => Math.max(m, a.chapter), 0);
  if (spaceMax > 0 && maxAnchorCh > spaceMax + 10) {
    await fileFlagOnce(runId, afgSlug, 'afg', 'parse_integrity', {
      seriesId,
      maxAnchorCh,
      spaceMax,
      condition: 'afg_chapter_space', // G1: the condition resolveAfgFlags tests again
      note: AFG_CHAPTER_SPACE_NOTE,
    });
    return { anchors: 0, withheld: true, held: 0, removed: 0 };
  }

  // PARITY-CONTINUE PRESERVATION (Sean's C2 rule 2026-08-24): continue
  // fields are CURATED data that may live on derived rows — the
  // delete+reinsert rebuild must carry them over by episode, or the hourly
  // cron erodes the catalog-wide parity conversion one series at a time.
  // A48 (RM58 call 5a, 2026-12-12): the same complete read is the stored set the new one is compared with — selectAll throws
  // on a walk it cannot prove complete, so a comparison that cannot be made writes and deletes nothing.
  const stored = await selectAll<{ episode: number; chapter: number; continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null }>(
    'chapter_anchors',
    'episode, chapter, continue_chapter, continue_kind, continue_note, continue_source',
    (q) => q.eq('series_id', seriesId).eq('source', 'afg'),
  );
  const contByEp = new Map(stored.filter((c) => c.continue_chapter != null).map((c) => [c.episode, c]));
  // PRECEDENCE (completed 2026-08-23, the HxH ep-140 lesson): the PK allows
  // one anchor per episode, so a derived chart row at an episode holding a
  // manual/wiki (research-tier) anchor would OVERWRITE the ruling on every
  // refresh. Curated rows always win — derived rows at their episodes drop.
  const curated = await selectAll<{ episode: number; chapter: number }>('chapter_anchors', 'episode, chapter', (q) =>
    q.eq('series_id', seriesId).in('source', ['manual', 'wiki']),
  );
  // A48 / RM58 call 5b: the episodes' rearranged / graft annotations mark a curated anchor that is a ruled back-jump
  const marks = await selectAll<RearrangementMark>('episode_annotations', 'episode, kind, chapters', (q) =>
    q.eq('series_id', seriesId).in('kind', REARRANGEMENT_KINDS as unknown as string[]),
  );
  // NUMBERING TRANSLATION (2026-08-23): chart episode numbers live in the
  // source's space — shift-ruled series translate exactly like episode rows
  // (dropped order-only entries never anchor)
  const translated = anchors
    .map((a) => ({ ...a, episode: translateEpisodeNumber(seriesId, a.episode, 'afg'), chapter: toRuledChapter(seriesId, 'afg', a.chapter) ?? a.chapter, startChapter: toRuledChapter(seriesId, 'afg', a.startChapter, 'start') ?? a.startChapter })) // N35 sourceShifts: AFG's chapter column into the ruled space
    .filter((a): a is typeof anchors[number] => a.episode !== null);
  // A1 at the writer (Sean's D4 ruling, 2026-08-25, extending D1 to the AFG
  // chart writer): filler rows NEVER take anchors (A44 position-less rows neither). AFG's
  // chapter column is a READING-POSITION CONVERSION that plateaus across
  // noncanon rows (proven by its own duplicate values — one-piece eps
  // 214/216 both print 313 on rows AFG itself marks *Filler), so a chart
  // value on a noncanon row is a conversion artifact, not an adaptation
  // claim. Allow-list (canon/mixed) so unknown types fail closed; row-less
  // episodes pass (can't be typed — D1 parity). Outcome-checked by the
  // anchor_on_noncanon_row audit class.
  // P32 (2026-08-26): this read was UNPAGED — one-piece / detective-conan
  // exceed 1000 rows, so episodes past the cap passed as "row-less". selectAll
  // proves the walk complete or throws.
  const typeRows = await selectAll<{ number: number; type: string }>('episodes', 'number, type', (q) => q.eq('series_id', seriesId));
  const typeByEp = new Map(typeRows.map((e) => [e.number, e.type]));
  // the filters (A1, A44, precedence, curated consistency) and the comparison with the stored set: planAnchorSync, below
  const plan = planAnchorSync({
    derived: translated,
    curated,
    marks,
    typeOf: (ep) => typeByEp.get(ep),
    isSuppressed: (ep) => isAnchorSuppressed(seriesId, ep),
    stored: stored.map((r) => ({ episode: r.episode, chapter: Number(r.chapter) })),
  });
  // A48: a removal (A1 / A44 only: a hard invariant outranks keeping the row) is named in its flag BEFORE the delete — a
  // flag that cannot be filed throws, and nothing is deleted
  if (plan.removed.length) {
    await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsRemovedDetail(seriesId, plan.removed));
    const { error } = await db
      .from('chapter_anchors')
      .delete()
      .eq('series_id', seriesId)
      .eq('source', 'afg')
      .in('episode', plan.removed.map((r) => r.episode));
    if (error) throw new Error(`anchors (${seriesId}): ${error.message}`);
  }
  const rows = plan.write
    .map((a) => ({
      series_id: seriesId,
      episode: a.episode,
      volume: volumeForChapter(bounds, a.chapter),
      chapter: a.chapter,
      start_chapter: a.startChapter,
      chapters_adapted: a.chaptersAdapted,
      source: 'afg',
      note: a.arc,
      continue_chapter: contByEp.get(a.episode)?.continue_chapter ?? null,
      continue_kind: contByEp.get(a.episode)?.continue_kind ?? null,
      continue_note: contByEp.get(a.episode)?.continue_note ?? null,
      continue_source: contByEp.get(a.episode)?.continue_source ?? null, // C7
    }));
  for (let i = 0; i < rows.length; i += 500) {
    const { error } = await db.from('chapter_anchors').upsert(rows.slice(i, i + 500));
    if (error) throw new Error(`anchors (${seriesId}): ${error.message}`);
  }
  // bonus/fractional chapter associations → graft annotations, FILL-ONLY
  // (Sean's ruling 2026-08-23: never silently dropped — we must always know
  // what content makes up an episode; research-tier annotations at the same
  // episode+kind are never clobbered, and the pending review flags it)
  const bonus = deriveBonusChapters(page.episodes)
    .map((b) => ({ ...b, episode: translateEpisodeNumber(seriesId, b.episode, 'afg') }))
    .filter((b): b is { episode: number; chapters: number[] } => b.episode !== null);
  for (const b of bonus) {
    await upsertAnnotation(
      {
        series_id: seriesId,
        episode: b.episode,
        kind: 'graft',
        chapters: b.chapters.join(', '),
        note: `AFG chart lists bonus/fractional chapter(s) ${b.chapters.join(', ')} woven into this episode beyond the mainline (auto-recorded; research refines — may even BE the anchor if the episode adapts the bonus)`,
      },
      { ignoreDuplicates: true },
    );
  }
  if (bonus.length) {
    await db.from('series').update({ asterisk_review: 'pending' }).eq('id', seriesId).is('asterisk_review', null);
  }
  await registerIds(seriesId, { afg: afgSlug });
  // G1 (amended 2026-12-12, RM58 call 8): no writer dismisses a flag. The conditions this run tested again (numbering
  // aligned, chapters in space, which stored rows it held) close the flags they no longer hold as `resolved`; every other
  // open flag stays open for Sean.
  await resolveAfgFlags(runId, afgSlug, seriesId, { misaligned: false, chapterSpace: false, held: plan.held });

  // volumes-staleness event: anchors past the final boundary = new volumes exist
  const { data: series } = await db.from('series').select('manga_anilist_id').eq('id', seriesId).maybeSingle();
  if (series?.manga_anilist_id) {
    const { data: lastBoundary } = await db
      .from('volume_boundaries')
      .select('chapter_start')
      .eq('manga_anilist_id', series.manga_anilist_id)
      .order('volume', { ascending: false })
      .limit(1);
    const lastStart = lastBoundary?.[0]?.chapter_start;
    const maxChapter = Math.max(...rows.map((r) => r.chapter));
    if (lastStart != null && maxChapter > Number(lastStart) + VOLUME_STALE_MARGIN) {
      await fileFlagOnce(runId, `manga:${series.manga_anilist_id}`, 'wikipedia', 'count_mismatch', {
        seriesId,
        maxAnchorChapter: maxChapter,
        lastBoundaryStart: lastStart,
        note: 'anchors passed the last known volume boundary — published volumes likely grew; re-run volumes-backfill for this manga',
      });
    }
  }

  return { anchors: rows.length, withheld: false, held: plan.held.length, removed: plan.removed.length };
}

// ───────────────────────── A48: a re-derive never removes a stored anchor without a flag that names it ─────────────────
// (RM58 calls 5a and 5b, Sean 2026-12-12; the witness: Naruto Shippuden eps 1-31, lost on 2026-09-11 to the
// curated-consistency filter with no flag — docs/restructure/2026-12-12-rm58/E/findings.md.)

/** the filter that dropped a derived row, or the reason a stored row has no derived row this run */
export type AnchorDropFilter =
  | 'A1' // not a canon or mixed episode
  | 'A44' // ruled position-less
  | 'precedence' // a manual / wiki anchor holds the episode
  | 'curated_consistency' // its chapter contradicts the order around a curated anchor that is not a ruled rearrangement
  | 'not_derived' // the page derives no row for the episode (the spike filter, or the page no longer charts it)
  | 'G26'; // the series' chart lane is suppressed by ruling
export type AnchorDrop = { episode: number; chapter: number; filter: AnchorDropFilter };

/** the annotation kinds that mark a ruled reorder (the same two the audit's rearranged-zone classes read as settled) */
export const REARRANGEMENT_KINDS = ['rearranged', 'graft'] as const;
export type RearrangementMark = { episode: number; kind: string; chapters: string | null };

/** A curated anchor is a ruled back-jump, not an ordering limit, when its own episode carries a rearranged or graft
 *  annotation whose chapters name the anchor's chapter (Shippuden 119 / 120: graft{239-244}, anchors 241 / 244). No
 *  annotation, no chapters, or chapters that do not name it: the anchor stays a limit (fail closed). */
export function isRearrangementAnchor(c: { episode: number; chapter: number }, marks: readonly RearrangementMark[]): boolean {
  return marks.some(
    (m) =>
      m.episode === c.episode &&
      (REARRANGEMENT_KINDS as readonly string[]).includes(m.kind) &&
      !!m.chapters &&
      parseChapters(m.chapters).includes(Number(c.chapter)),
  );
}

type Derived = ReturnType<typeof deriveAnchors>[number];

/** The pure half of syncAnchors: which derived rows are written, and what happens to each stored row they do not
 *  replace. A stored row is REMOVED only where a hard invariant forbids it (A1, A44: its flag names it); every other
 *  stored row the new set would drop is HELD — kept as stored and named in the held flag with the filter that dropped it. */
export function planAnchorSync(input: {
  derived: readonly Derived[];
  curated: readonly { episode: number; chapter: number }[];
  marks: readonly RearrangementMark[];
  typeOf: (episode: number) => string | undefined;
  isSuppressed: (episode: number) => boolean;
  stored: readonly { episode: number; chapter: number }[];
}): { write: Derived[]; dropped: Map<number, AnchorDropFilter>; held: AnchorDrop[]; removed: AnchorDrop[] } {
  const typeOk = (ep: number) => {
    const t = input.typeOf(ep);
    return t === undefined || t === 'canon' || t === 'mixed'; // allow-list: unknown types fail closed; row-less episodes pass (D1)
  };
  const protectedEps = new Set(input.curated.map((c) => c.episode));
  // curated-CONSISTENCY (2026-08-23, the Boruto ep-219 lesson): a derived row that contradicts the ordering around a
  // research-tier anchor (chapter above a later curated anchor, or below an earlier one) is chart imprecision — the ruling
  // wins, the derived row drops. A curated anchor that is a ruled rearrangement (isRearrangementAnchor) is no ordering
  // limit: its chapter is out of order by ruling (A48, RM58 call 5b).
  const limits = input.curated.filter((c) => !isRearrangementAnchor(c, input.marks)).map((c) => ({ episode: c.episode, chapter: Number(c.chapter) }));
  const dropped = new Map<number, AnchorDropFilter>();
  const write: Derived[] = [];
  for (const a of input.derived) {
    const filter: AnchorDropFilter | null = !typeOk(a.episode)
      ? 'A1'
      : input.isSuppressed(a.episode)
        ? 'A44'
        : protectedEps.has(a.episode)
          ? 'precedence'
          : !limits.every((c) => (a.episode < c.episode ? a.chapter <= c.chapter : a.episode > c.episode ? a.chapter >= c.chapter : true))
            ? 'curated_consistency'
            : null;
    if (filter) dropped.set(a.episode, filter);
    else write.push(a);
  }
  const written = new Set(write.map((a) => a.episode));
  const held: AnchorDrop[] = [];
  const removed: AnchorDrop[] = [];
  for (const s of input.stored) {
    if (written.has(s.episode)) continue; // replaced in place by the new row
    if (!typeOk(s.episode)) removed.push({ episode: s.episode, chapter: s.chapter, filter: 'A1' });
    else if (input.isSuppressed(s.episode)) removed.push({ episode: s.episode, chapter: s.chapter, filter: 'A44' });
    else held.push({ episode: s.episode, chapter: s.chapter, filter: dropped.get(s.episode) ?? 'not_derived' });
  }
  const byEp = (x: AnchorDrop, y: AnchorDrop) => x.episode - y.episode;
  return { write, dropped, held: held.sort(byEp), removed: removed.sort(byEp) };
}

const FILTER_WHY: Record<AnchorDropFilter, string> = {
  A1: 'A1: the episode is not canon or mixed',
  A44: 'A44: the episode is ruled position-less',
  precedence: 'a manual or wiki anchor holds the episode',
  curated_consistency: 'curated consistency: its chapter contradicts the order around a curated anchor',
  not_derived: 'the page derives no row for it (the spike filter, or the page no longer charts it)',
  G26: 'G26: the chart lane is suppressed by ruling',
};
export const ANCHORS_HELD = 'anchors_held'; // a state: resolved by code once none of its episodes is held
export const ANCHORS_REMOVED = 'anchors_removed'; // an event: never resolved by code, only Sean closes it
const dropDetail = (d: AnchorDrop) => ({ ...d, why: FILTER_WHY[d.filter] });
export const anchorsRemovedDetail = (seriesId: string, removed: readonly AnchorDrop[]) => ({
  seriesId,
  condition: ANCHORS_REMOVED,
  episodes: removed.map((d) => d.episode),
  removed: removed.map(dropDetail),
  note: `the AFG re-derive removed ${removed.length} stored afg anchor(s) a hard invariant forbids — each named with its rule (A48)`,
});
export const anchorsHeldDetail = (seriesId: string, held: readonly AnchorDrop[]) => ({
  seriesId,
  condition: ANCHORS_HELD,
  episodes: held.map((d) => d.episode),
  held: held.map(dropDetail),
  note: `the AFG re-derive would remove ${held.length} stored afg anchor(s); kept as stored until ruled — each named with the filter that dropped it (A48)`,
});

export const AFG_MISALIGNED_NOTE = 'AFG numbering misaligned — anchors withheld';
export const AFG_CHAPTER_SPACE_NOTE = "AFG chapters exceed this series' own manga space — franchise-continuous numbering suspected; anchors withheld";

/** What a sync tested again this run: whether each withholding condition still holds, and the stored rows it held. */
export type AfgTested = { misaligned: boolean; chapterSpace: boolean; held: readonly AnchorDrop[] };
type OpenFlag = { id: number; kind: string; detail: Record<string, unknown> | null };

/** G1 (amended 2026-12-12): the open flags whose own condition was tested again and no longer holds. A flag whose
 *  condition this function does not know stays open — only Sean closes it. Flags filed before the `condition` key are
 *  read by their exact note. */
export function flagsNoLongerHolding(open: readonly OpenFlag[], tested: AfgTested): number[] {
  const heldEps = new Set(tested.held.map((d) => d.episode));
  return open
    .filter((f) => {
      const d = f.detail ?? {};
      const cond = d.condition ?? (d.note === AFG_MISALIGNED_NOTE ? 'afg_numbering_misaligned' : d.note === AFG_CHAPTER_SPACE_NOTE ? 'afg_chapter_space' : null);
      if (cond === 'afg_numbering_misaligned') return f.kind === 'count_mismatch' && !tested.misaligned;
      if (cond === 'afg_chapter_space') return f.kind === 'parse_integrity' && !tested.chapterSpace;
      if (cond === ANCHORS_HELD) return Array.isArray(d.episodes) && !d.episodes.some((e) => heldEps.has(Number(e)));
      return false;
    })
    .map((f) => f.id);
}

/** True when no open held flag already lists exactly these episodes (so a re-run files no copy). */
export function heldFlagNeeded(open: readonly OpenFlag[], held: readonly AnchorDrop[]): boolean {
  if (!held.length) return false;
  const key = held.map((d) => d.episode).join(',');
  return !open.some((f) => f.detail?.condition === ANCHORS_HELD && Array.isArray(f.detail.episodes) && f.detail.episodes.map(Number).join(',') === key);
}

/** The writer half: files the held flag when its list is new, and closes as `resolved` the open afg flags of the slug
 *  whose condition no longer holds. A flag read that fails throws: nothing is filed or closed on a guess. */
export async function resolveAfgFlags(runId: number, afgSlug: string, seriesId: string, tested: AfgTested): Promise<{ resolved: number; filed: boolean }> {
  const { data, error } = await db.from('ingest_flags').select('id, kind, detail').eq('series_key', afgSlug).eq('source', 'afg').eq('status', 'open');
  if (error) throw new Error(`flags (${afgSlug}): ${error.message}`);
  const open = (data ?? []) as OpenFlag[];
  const filed = heldFlagNeeded(open, tested.held);
  if (filed) await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsHeldDetail(seriesId, tested.held));
  const ids = flagsNoLongerHolding(open, tested);
  if (ids.length) {
    const { error: upErr } = await db.from('ingest_flags').update({ status: 'resolved', resolved_at: new Date().toISOString() }).in('id', ids);
    if (upErr) throw new Error(`flags (${afgSlug}): ${upErr.message}`);
  }
  return { resolved: ids.length, filed };
}

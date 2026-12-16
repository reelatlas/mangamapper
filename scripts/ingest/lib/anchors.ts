// Shared anchor synchronization — used by afg-backfill, rederive-anchors,
// and the refresh-afg edge function (single source of truth for the anchor
// write path: monotonicity-filtered derivation, alignment gate, registry,
// A48's held / removed flags, G1's resolve of the flags a sync tests again,
// and the volumes-staleness event trigger).

import { deriveAnchors, deriveBonusChapters, parseChapters, type AfgPage, type AfgContinua } from './afg';
import { db, fileFlag, fileFlagOnce, selectAll, type FlagKind } from './db';
import { upsertAnnotation } from './annotations';
import { CONTINUA_SUPPRESSED, registerIds, translateEpisodeNumber } from './resolve';
import { AFG_CHART_SUPPRESSED } from './rulings/afg-chart-suppressed';
import { isAnchorSuppressed } from './rulings/anchor-suppressed';
import { isParallelSeries } from './rulings/source-relations';
import { toRuledChapter } from './rulings/chapter-spaces';
import { volumeForChapter, type VolumeBound } from './volumes';
import { EPISODE_CHAPTER_DERIVATION_WRITERS } from './episode-chapters';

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
    bounds = await selectAll<VolumeBound>('volume_boundaries', 'volume, chapter_start, chapter_end', (q) => q.eq('manga_anilist_id', mangaAnilistId).order('volume'));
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
// chart-'afg'/mu yield to the curated continua, behind an anchors_replaced flag filed first (A48).
// Boundaries write absent-only; a disagreeing Wikipedia boundary flags —
// sources verify each other in conjunction, none limits another.
// A48 (RM58 round 2, item 7): nothing is deleted before the gates pass. A path that returns without rewriting keeps the
// stored afg-continua row and names it (condition continua_held, resolved by the next apply); a moved frontier's old
// row is removed only behind an anchors_removed flag with every column, filed before the write.
// Shared by afg-continua-apply.ts (sweep) and refresh-afg (inline upkeep).
export async function applyContinua(
  runId: number,
  seriesId: string,
  continua: AfgContinua | null | undefined,
  // the AFG page's own highest charted episode — tells us which numbering
  // space the page lives in (see the conversion note below)
  afgPageMax?: number,
): Promise<'applied' | 'withheld' | 'kept_curated' | 'no_data' | 'suppressed' | 'refused_episode_type'> {
  const standing = () => selectAll<StoredAnchor>('chapter_anchors', '*', (q) => q.eq('series_id', seriesId).eq('source', 'afg-continua').order('episode'));
  // research-ruled suppression (Claymore/Kimi lesson): a source value proven
  // WRONG for a series must not re-enter on any refresh — same-episode
  // precedence can't stop it landing on a different episode.
  // A46 (2026-08-28): positions on a PARALLEL series are correspondence, never
  // anchors — the continua's ep→ch is a counterpart, not an adaptation frontier.
  // A48: the rows either ruling removes are named, whole, before the delete.
  if (CONTINUA_SUPPRESSED[seriesId] || isParallelSeries(seriesId)) {
    const rows = await standing();
    if (rows.length) {
      await fileFlag(runId, seriesId, 'afg', 'large_diff', anchorsRemovedDetail(seriesId, rows.map((r) => dropOf(r, 'continua_suppressed'))));
      const { error } = await db.from('chapter_anchors').delete().eq('series_id', seriesId).eq('source', 'afg-continua').in('episode', rows.map((r) => r.episode));
      if (error) throw new Error(`applyContinua(${seriesId}): ${error.message}`);
    }
    return 'suppressed';
  }
  if (!continua || continua.endChapter === null) return 'no_data';
  // N35 sourceShifts: AFG's chapter numbers into the ruled space (the Dai 348-vs-349 ruling) — END as an end, the continue as a start
  continua = { ...continua, endChapter: toRuledChapter(seriesId, 'afg', continua.endChapter) ?? continua.endChapter, continueChapter: toRuledChapter(seriesId, 'afg', continua.continueChapter, 'start') ?? continua.continueChapter };
  const { data: s, error: sErr } = await db
    .from('series')
    .select('id, title, title_native, aired_episodes, total_chapters, latest_known_chapters, manga_anilist_id, search_text')
    .eq('id', seriesId)
    .maybeSingle();
  if (sErr) throw new Error(`applyContinua(${seriesId}) series: ${sErr.message}`);
  if (!s) return 'no_data';

  // parity-continue preservation (Sean's C2 rule 2026-08-24): the stored
  // continua rows, every column; the continue fields are restored below when
  // the fresh pin lands on the same episode. Nothing is deleted here (A48).
  const prev = await standing();
  const flagC = (kind: FlagKind, condition: string, detail: Record<string, unknown>) => fileFlagByCondition(runId, s.id, 'afg', kind, { ...detail, condition });
  // a path that returns without rewriting: the stored row stays, and is named
  const hold = async (why: string) => {
    if (prev.length) await flagC('large_diff', CONTINUA_HELD, { seriesId: s.id, episodes: prev.map((r) => r.episode), held: prev.map((r) => ({ ...dropOf(r, 'continua_held'), why })), note: `the AFG continua was not rewritten (${why}); the stored afg-continua row is kept until it is (A48)` });
  };

  const heading = continua.heading ? norm(continua.heading) : null;
  const names = norm(`${s.title} ${s.title_native ?? ''} ${s.search_text ?? ''} ${s.id.replace(/-/g, ' ')}`);
  if (heading && !names.includes(heading)) {
    await flagC('parse_integrity', 'continua_heading', {
      continuaHeading: continua.heading,
      note: 'continua table heading names a DIFFERENT series (AFG template bug class — Cuckoos carried Dandadan\'s table) — data withheld, verify by hand',
    });
    await hold('the heading names another series');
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
    await flagC('parse_integrity', 'continua_gap', {
      endChapter: continua.endChapter,
      continueChapter: continua.continueChapter,
      note: 'continua frontier and continue-from are wildly apart — parse suspect, withheld',
    });
    await hold('frontier and continue-from are wildly apart');
    return 'withheld';
  }
  const spaceMax = Math.max(s.total_chapters ?? 0, s.latest_known_chapters ?? 0);
  if (spaceMax > 0 && continua.endChapter > spaceMax + 10) {
    await flagC('count_mismatch', 'continua_space', {
      continuaEndChapter: continua.endChapter,
      spaceMax,
      note: "continua frontier exceeds this entry's chapter space — partial structure or edition mismatch; withheld",
    });
    await hold('the frontier exceeds the chapter space');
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
        (q) => q.eq('series_id', s.id).not('kind', 'eq', 'season').not('episode_start', 'is', null).order('episode_start').order('episode_end'),
      );
      for (const c of inserts) {
        const len = (c.episode_end ?? c.episode_start!) - c.episode_start! + 1;
        if (c.episode_start! <= shifted) shifted += len;
      }
    }
    if (shifted <= (s.aired_episodes ?? 0)) ep = shifted;
  }
  ep ??= s.aired_episodes;
  if (!ep) {
    await hold('no episode to pin');
    return 'no_data';
  }

  // A1 at the writer (Sean's D4 ruling, 2026-08-25 — extending D1 to the AFG
  // writers after 49/49 audit hits adjudicated 45 junk / 4 mistyped): filler
  // rows NEVER take anchors (and A44 position-less rows never do). A continua end-frontier landing
  // on one states adaptation for an episode that adapts nothing — refuse the
  // ANCHOR; the continue-from is READING GUIDANCE, not a position, so it
  // still applies. Allow-list (canon/mixed) so unknown types fail closed; a
  // row-less episode can't be typed — the pin stands (D1 parity).
  const { data: epRow, error: epErr } = await db
    .from('episodes')
    .select('type')
    .eq('series_id', s.id)
    .eq('number', ep)
    .maybeSingle();
  if (epErr) throw new Error(`applyContinua(${s.id}) episode: ${epErr.message}`);
  if (isAnchorSuppressed(s.id, ep)) {
    await hold(`A44: ep ${ep} is ruled position-less`); // no continua anchor there; the stored row is named, not removed
    return 'refused_episode_type';
  }
  if (epRow && epRow.type !== 'canon' && epRow.type !== 'mixed') {
    await flagC('count_mismatch', 'continua_episode_type', {
      pinEpisode: ep,
      episodeType: epRow.type,
      continuaEndChapter: continua.endChapter,
      note: `AFG continua frontier lands on a ${epRow.type} episode — A1 forbids the anchor; withheld for research to place the honest terminal on the last canon/mixed episode (D4 episode-type refusal)`,
    });
    await hold(`the pin lands on a ${epRow.type} episode`);
    if (continua.continueChapter !== null) {
      await db
        .from('series')
        .update({ continue_from_chapter: continua.continueChapter, updated_at: new Date().toISOString() })
        .eq('id', s.id);
    }
    return 'refused_episode_type';
  }

  const { data: holder, error: hErr } = await db.from('chapter_anchors').select('*').eq('series_id', s.id).eq('episode', ep).maybeSingle();
  if (hErr) throw new Error(`applyContinua(${s.id}) holder: ${hErr.message}`);
  const diff = holder ? Math.abs(Number(holder.chapter) - continua.endChapter) : 0;
  if (holder && (holder.source === 'manual' || holder.source === 'wiki')) {
    if (diff > 1) {
      await flagC('count_mismatch', 'continua_disagrees_curated', {
        episode: ep,
        [holder.source]: holder.chapter,
        afgContinua: continua.endChapter,
        note: `continua frontier disagrees with the ${holder.source} anchor at ep ${ep} — cross-check finding, ${holder.source} kept`,
      });
    }
    // TRADE-OFF, left for Sean (round 3): an old continua row at another episode stays, held and flagged, on every run
    // while a manual anchor blocks the new pin, and the chart cannot write its episode (precedence) — until a ruling.
    await hold(`a ${holder.source} anchor holds the pin episode ${ep}`);
    return 'kept_curated';
  }
  // A48: every flag this write owes is filed before it — the chart or mu row it takes over, and the old frontier rows it moves off.
  // TRADE-OFF, left for Sean (round 3): a write that then fails leaves these flags with the rows still standing (their
  // words say "to be removed" / "to be overwritten"), and a retry files them again.
  if (holder && holder.source !== 'afg-continua') {
    await fileFlag(runId, s.id, 'afg', 'large_diff', anchorsReplacedDetail(s.id, [dropOf(holder as StoredAnchor, 'continua_replaced')]));
  }
  const moved = prev.filter((r) => r.episode !== ep);
  if (moved.length) await fileFlag(runId, s.id, 'afg', 'large_diff', anchorsRemovedDetail(s.id, moved.map((r) => dropOf(r, 'continua_moved'))));
  const same = prev.find((r) => r.episode === ep && r.continue_chapter != null);
  const { error } = await db.from('chapter_anchors').upsert({
    series_id: s.id,
    episode: ep,
    volume: await volumeAtWrite(s.manga_anilist_id, continua.endChapter), // the volume at write (2026-09-06)
    chapter: continua.endChapter,
    source: 'afg-continua',
    note: `AFG continua table: "${continua.text.slice(0, 180)}"`,
    ...(same
      ? { continue_chapter: same.continue_chapter, continue_kind: same.continue_kind, continue_note: same.continue_note, continue_source: same.continue_source } // C7: the marker travels with the fields
      : holder && holder.source !== 'afg-continua' && holder.continue_chapter != null
        ? { continue_chapter: holder.continue_chapter, continue_kind: holder.continue_kind, continue_note: holder.continue_note, continue_source: holder.continue_source } // C7: the replaced row's curated continue travels too
        : {}),
  });
  if (error) throw new Error(`applyContinua(${s.id}): ${error.message}`);
  if (moved.length) {
    const { error: mErr } = await db.from('chapter_anchors').delete().eq('series_id', s.id).eq('source', 'afg-continua').in('episode', moved.map((r) => r.episode));
    if (mErr) throw new Error(`applyContinua(${s.id}): ${mErr.message}`);
  }
  // the continua was rewritten: a held flag of this series' continua no longer holds (G1)
  await resolveAfgFlags(s.id, { misaligned: null, chapterSpace: null, held: null, continuaApplied: true });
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
    const { data: existing, error: exErr } = await db
      .from('volume_boundaries')
      .select('chapter_start, chapter_end')
      .eq('manga_anilist_id', s.manga_anilist_id)
      .eq('volume', continua.continueVolume)
      .maybeSingle();
    if (exErr) throw new Error(`applyContinua(${s.id}) boundary: ${exErr.message}`);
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
      await flagC('count_mismatch', 'continua_boundary', {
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

/** RM58 round 2 item 9, round 3 item 5: the end of Wikipedia's last volume beside the LATER rows of other sources.
 *  Only an OPEN end (null) is closed, at the first later row's start − 1 (the Dragon Ball Z research rows). A stated end
 *  is never rewritten by another source's row. A later row that starts at or before the Wikipedia volume's start
 *  (Wikipedia v29 from 270, AFG's v30 from 265), or inside its stated range (v29 270-280, AFG's v30 from 275), closes
 *  nothing: it is held out and returned, to be filed as boundary_disagrees. */
export function closeLastWikiVolume(
  last: { volume: number; chapterStart: number; chapterEnd: number | null },
  held: readonly (Bound & { source: string })[],
): { chapterEnd: number | null; conflicts: (Bound & { source: string })[] } {
  const later = held.filter((r) => Number(r.volume) > last.volume);
  const clashes = (r: Bound) => Number(r.chapter_start) <= last.chapterStart || (last.chapterEnd != null && Number(r.chapter_start) <= last.chapterEnd);
  const conflicts = later.filter(clashes);
  const fits = later.filter((r) => !clashes(r));
  if (last.chapterEnd != null || !fits.length) return { chapterEnd: last.chapterEnd, conflicts };
  return { chapterEnd: Math.min(...fits.map((r) => Number(r.chapter_start))) - 1, conflicts };
}

/** RM58 round 2, item 9: the boundaries applyContinua stored before fix 2, under the column's default name. A row is
 *  AFG's when all of these stored facts say so: source 'wikipedia' with no source_page (volumes-backfill always names
 *  its page), and its volume and range equal to the staged continua (ingest_afg_pages.raw.continua: continueVolume,
 *  volumeStart, volumeEnd) of a page whose series has that manga. A row that matches no staged continua (the page has
 *  moved on to a later volume since) cannot be told from a Wikipedia row, and is left as it is. */
export function continuaBoundaryRelabels<T extends Bound & { manga_anilist_id: number; source: string; source_page: string | null }>(
  boundaries: readonly T[],
  staged: readonly { mangaAnilistId: number; continua: Pick<AfgContinua, 'continueVolume' | 'volumeStart' | 'volumeEnd'> | null }[],
): T[] {
  return boundaries.filter(
    (b) =>
      b.source === 'wikipedia' &&
      b.source_page == null &&
      staged.some(
        (p) =>
          p.continua != null &&
          Number(p.mangaAnilistId) === Number(b.manga_anilist_id) &&
          p.continua.continueVolume != null &&
          Number(p.continua.continueVolume) === Number(b.volume) &&
          Number(p.continua.volumeStart) === Number(b.chapter_start) &&
          p.continua.volumeEnd != null &&
          Number(p.continua.volumeEnd) === Number(b.chapter_end),
      ),
  );
}

// New anchors reaching this far past the last known volume boundary mean the
// manga has published new volumes — the EVENT that triggers a volumes
// re-ingest for that manga (validation tier is event-driven, never scheduled).
const VOLUME_STALE_MARGIN = 20;

/** the derived tiers (P8) whose rows a chart sync reads beside its own: afg is its own; it never takes an afg-continua
 *  row's episode (the continua outranks the chart), and takes a mu row's only with a flag filed first (A48) */
export const DERIVED_SOURCES = EPISODE_CHAPTER_DERIVATION_WRITERS; // P8's derivation tier, written once (lib/episode-chapters.ts)
/** a stored anchor row, every column as read (`*`), so a flag that names a removed or replaced row can put it back */
export type StoredAnchor = { episode: number; chapter: number; source: string; [column: string]: unknown };
export type SyncResult = { anchors: number; withheld: boolean; held: number; removed: number; replaced: number };

export async function syncAnchors(
  runId: number,
  seriesId: string,
  afgSlug: string,
  page: Pick<AfgPage, 'episodes'>,
): Promise<SyncResult> {
  const none: SyncResult = { anchors: 0, withheld: false, held: 0, removed: 0, replaced: 0 };
  // G26 on the CHART lane (2026-09-04, ranma): a ruled-unjoinable page is suppressed for the series — the standing afg anchors are
  // this writer's to delete (G57), and nothing from the chart lands
  if (AFG_CHART_SUPPRESSED[seriesId]) {
    // A48: the rows the ruling removes are named in a flag (every column) before the delete; a flag that cannot be filed deletes nothing
    const standing = await selectAll<StoredAnchor>('chapter_anchors', '*', (q) => q.eq('series_id', seriesId).eq('source', 'afg').order('episode'));
    if (standing.length) {
      await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsRemovedDetail(seriesId, standing.map((r) => dropOf(r, 'G26'))));
      const { error } = await db.from('chapter_anchors').delete().eq('series_id', seriesId).eq('source', 'afg').in('episode', standing.map((r) => r.episode));
      if (error) throw new Error(`anchors (${seriesId}): ${error.message}`);
    }
    return { ...none, removed: standing.length };
  }
  // A46: no anchors on a parallel series (the ruling is the record; the healer removes standing rows)
  if (isParallelSeries(seriesId)) return none;

  // RM58 round 2, item 1: every read the plan leans on is checked — a failed read throws, an empty one stops the sync,
  // both before any write. The series row carries the manga id (the volume at write) and the chapter space.
  const { data: s, error: sErr } = await db
    .from('series')
    .select('manga_anilist_id, total_chapters, latest_known_chapters')
    .eq('id', seriesId)
    .maybeSingle();
  if (sErr) throw new Error(`syncAnchors(${seriesId}) series: ${sErr.message}`);
  if (!s) throw new Error(`syncAnchors(${seriesId}): no series row — nothing written`);
  // A48: the stored derived rows, every column, the set the new one is compared with (P32: ordered, so no page skips a row)
  const stored = await selectAll<StoredAnchor>('chapter_anchors', '*', (q) => q.eq('series_id', seriesId).in('source', DERIVED_SOURCES as unknown as string[]).order('episode'));

  const anchors = deriveAnchors(page.episodes);
  if (!anchors.length) {
    // nothing derived: every stored afg row is HELD, named before anything else happens; nothing is written
    const held = stored.filter((r) => r.source === 'afg').map((r) => dropOf(r, 'not_derived'));
    await fileHeldFlag(runId, afgSlug, seriesId, held);
    return { ...none, held: held.length };
  }
  const bounds = await boundsFor(s.manga_anilist_id ?? null); // the volume at write (2026-09-06)

  const { data: maxRow, error: maxErr } = await db
    .from('episodes')
    .select('number')
    .eq('series_id', seriesId)
    .order('number', { ascending: false })
    .limit(1);
  if (maxErr) throw new Error(`syncAnchors(${seriesId}) episodes: ${maxErr.message}`);
  const ourMax = Number(maxRow?.[0]?.number ?? 0);
  // No episode rows is normal for one kind: a canon-tier series holds none by design (G52; G59 audits anchors on one).
  // The read succeeded, so the sync proceeds as it always did, with the alignment gate NOT tested: its flag is left as
  // it stands, never resolved (round 3, item 3). A read that failed threw above.
  const alignmentTested = ourMax > 0;
  const afgMax = page.episodes.reduce((m, e) => Math.max(m, e.number), 0);
  if (alignmentTested && Math.abs(afgMax - ourMax) > 12) {
    await fileFlagByCondition(runId, afgSlug, 'afg', 'count_mismatch', {
      afgMax,
      ourMax,
      seriesId,
      condition: 'afg_numbering_misaligned', // G1: the condition resolveAfgFlags tests again
      note: AFG_MISALIGNED_NOTE,
    });
    return { ...none, withheld: true };
  }

  // CHAPTER-SPACE gate (Sean 2026-08-23, the Boruto ch-710 class): an AFG
  // page charted in franchise-continuous chapter numbering produces anchors
  // outside this series' own manga space (Boruto has 81 chapters; AFG's rows
  // said 702-710 — Naruto-space). One out-of-space anchor means the whole
  // page's numbering is suspect: withhold and flag, never partially write.
  // The margin absorbs a frontier slightly ahead of stale totals. No totals: the gate is NOT tested (round 2, item 2).
  const spaceMax = Math.max(Number(s.total_chapters ?? 0), Number(s.latest_known_chapters ?? 0));
  const maxAnchorCh = anchors.reduce((m, a) => Math.max(m, a.chapter), 0);
  if (spaceMax > 0 && maxAnchorCh > spaceMax + 10) {
    await fileFlagByCondition(runId, afgSlug, 'afg', 'parse_integrity', {
      seriesId,
      maxAnchorCh,
      spaceMax,
      condition: 'afg_chapter_space', // G1: the condition resolveAfgFlags tests again
      note: AFG_CHAPTER_SPACE_NOTE,
    });
    return { ...none, withheld: true };
  }

  // PARITY-CONTINUE PRESERVATION (Sean's C2 rule 2026-08-24): continue
  // fields are CURATED data that may live on derived rows — the rewrite
  // carries them over by episode (C7: the marker travels with the fields), from whichever derived row it replaces.
  const contByEp = new Map(stored.filter((c) => c.source !== 'afg-continua' && c.continue_chapter != null).map((c) => [c.episode, c]));
  // PRECEDENCE (completed 2026-08-23, the HxH ep-140 lesson): the PK allows
  // one anchor per episode, so a derived chart row at an episode holding a
  // manual/wiki (research-tier) anchor would OVERWRITE the ruling on every
  // refresh. Curated rows always win — derived rows at their episodes drop.
  const curated = await selectAll<{ episode: number; chapter: number }>('chapter_anchors', 'episode, chapter', (q) =>
    q.eq('series_id', seriesId).in('source', ['manual', 'wiki']).order('episode'),
  );
  // A48 / RM58 call 5b: the episodes' rearranged / graft annotations mark a curated anchor that is a ruled back-jump
  const marks = await selectAll<RearrangementMark>('episode_annotations', 'episode, kind, chapters, note, origin', (q) =>
    q.eq('series_id', seriesId).in('kind', REARRANGEMENT_KINDS as unknown as string[]).order('episode').order('kind'),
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
  // proves the walk complete or throws; the order keeps the pages from skipping or doubling a row.
  const typeRows = await selectAll<{ number: number; type: string }>('episodes', 'number, type', (q) => q.eq('series_id', seriesId).order('number'));
  const typeByEp = new Map(typeRows.map((e) => [e.number, e.type]));
  // the filters (A1, A44, precedence, curated consistency) and the comparison with the stored set: planAnchorSync, below
  const plan = planAnchorSync({
    derived: translated,
    curated,
    marks,
    typeOf: (ep) => typeByEp.get(ep),
    isSuppressed: (ep) => isAnchorSuppressed(seriesId, ep),
    stored: stored.map((r) => ({ ...r, chapter: Number(r.chapter) })),
  });
  // A48, flag first (round 2, item 3): every flag this run owes is filed BEFORE its first write, so a throw after the
  // plan leaves no held, removed or replaced row unnamed. A flag that cannot be filed throws, and nothing is written.
  // TRADE-OFF, left for Sean (round 3): a write that then fails leaves a flag whose row still stands, and a retry files
  // another; the flag's words say what was about to happen ("to be removed", "to be overwritten"), never that it did.
  await fileHeldFlag(runId, afgSlug, seriesId, plan.held);
  if (plan.removed.length) await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsRemovedDetail(seriesId, plan.removed));
  if (plan.replaced.length) await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsReplacedDetail(seriesId, plan.replaced));
  if (plan.removed.length) {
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
      continue_chapter: (contByEp.get(a.episode)?.continue_chapter as number | null | undefined) ?? null,
      continue_kind: (contByEp.get(a.episode)?.continue_kind as string | null | undefined) ?? null,
      continue_note: (contByEp.get(a.episode)?.continue_note as string | null | undefined) ?? null,
      continue_source: (contByEp.get(a.episode)?.continue_source as string | null | undefined) ?? null, // C7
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
        note: `${AUTO_GRAFT_NOTE_PREFIX} ${b.chapters.join(', ')} woven into this episode beyond the mainline (auto-recorded; research refines — may even BE the anchor if the episode adapts the bonus)`,
      },
      { ignoreDuplicates: true },
    );
  }
  if (bonus.length) {
    await db.from('series').update({ asterisk_review: 'pending' }).eq('id', seriesId).is('asterisk_review', null);
  }
  await registerIds(seriesId, { afg: afgSlug });
  // G1 (amended 2026-12-12, RM58 call 8): no writer dismisses a flag. The conditions this run truly tested (numbering
  // aligned; chapters in space, only where totals exist; which stored rows it held) close the flags they no longer hold
  // as `resolved`; every other open flag stays open for Sean.
  await resolveAfgFlags(afgSlug, { misaligned: alignmentTested ? false : null, chapterSpace: spaceMax > 0 ? false : null, held: plan.held });

  // volumes-staleness event: anchors past the final boundary = new volumes exist
  if (s.manga_anilist_id && rows.length) {
    const { data: lastBoundary, error: lbErr } = await db
      .from('volume_boundaries')
      .select('chapter_start')
      .eq('manga_anilist_id', s.manga_anilist_id)
      .order('volume', { ascending: false })
      .limit(1);
    if (lbErr) throw new Error(`syncAnchors(${seriesId}) boundaries: ${lbErr.message}`);
    const lastStart = lastBoundary?.[0]?.chapter_start;
    const maxChapter = Math.max(...rows.map((r) => r.chapter));
    if (lastStart != null && maxChapter > Number(lastStart) + VOLUME_STALE_MARGIN) {
      // keyed by its own condition: an open boundary_disagrees flag on the same manga key and kind no longer hides it
      await fileFlagByCondition(runId, `manga:${s.manga_anilist_id}`, 'wikipedia', 'count_mismatch', {
        condition: 'volumes_stale',
        seriesId,
        maxAnchorChapter: maxChapter,
        lastBoundaryStart: lastStart,
        note: 'anchors passed the last known volume boundary — published volumes likely grew; re-run volumes-backfill for this manga',
      });
    }
  }

  return { anchors: rows.length, withheld: false, held: plan.held.length, removed: plan.removed.length, replaced: plan.replaced.length };
}

// ───────────────────────── A48: a re-derive never removes a stored anchor without a flag that names it ─────────────────
// (RM58 calls 5a and 5b, Sean 2026-12-12; the witness: Naruto Shippuden eps 1-31, lost on 2026-09-11 to the
// curated-consistency filter with no flag — docs/restructure/2026-12-12-rm58/E/findings.md.)
//
// A HELD ROW'S WAY OUT (round 2, item 10): (1) the next sync that derives the episode again writes it, the row is no
// longer held, and its flag is updated to the rows still held or, when none is, closed as `resolved` (resolveAfgFlags);
// (2) a ruling of Sean's removes it: ANCHOR_SUPPRESSED (A44) for the episode, or AFG_CHART_SUPPRESSED (G26) for the
// series, and the next sync removes the row with its `anchors_removed` flag. A held flag Sean has closed is not filed
// again for the same rows.

/** the filter that dropped a derived row, or the reason a stored row has no derived row this run */
export type AnchorDropFilter =
  | 'A1' // the episode is typed filler
  | 'A44' // ruled position-less
  | 'type_unclear' // the episode's type is neither canon, mixed nor filler: nothing written, nothing removed
  | 'precedence' // a manual / wiki anchor, or the AFG continua (afg-continua), holds the episode
  | 'curated_consistency' // its chapter contradicts the order around a curated anchor that is not a ruled rearrangement
  | 'not_derived' // the page derives no row for the episode (the spike filter, or the page no longer charts it)
  | 'G26' // the series' chart lane is suppressed by ruling
  | 'mu_replaced' // a chart row takes the episode of a mu row (A24's precedence), the mu row named first
  | 'continua_suppressed' // the continua is suppressed (CONTINUA_SUPPRESSED) or the series is parallel (A46), by ruling
  | 'continua_held' // the continua was not rewritten this run: its stored row stays
  | 'continua_moved' // the frontier moved to another episode: the old row goes, named first
  | 'continua_replaced'; // the continua takes the pin episode from a chart or mu row (precedence), named first
/** a stored row the plan does not keep as it is; `row` is every column as stored, so it can be put back */
export type AnchorDrop = { episode: number; chapter: number; filter: AnchorDropFilter; row?: Record<string, unknown> };
const dropOf = (r: StoredAnchor, filter: AnchorDropFilter): AnchorDrop => ({ episode: r.episode, chapter: Number(r.chapter), filter, row: { ...r } });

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

type Derived = ReturnType<typeof deriveAnchors>[number];

/** The pure half of syncAnchors: which derived rows are written, and what happens to each stored derived row.
 *  - a stored afg row the new set does not replace is HELD (kept as stored, named in the held flag with its filter),
 *    unless its episode is typed `filler` (A1) or ruled position-less (A44): then it is REMOVED, its flag first;
 *  - an afg-continua row's episode is never taken (precedence); a mu row's is, and the mu row is REPLACED, named first;
 *  - a type that is not canon, mixed or filler writes nothing and removes nothing (type_unclear, held and flagged). */
export function planAnchorSync(input: {
  derived: readonly Derived[];
  curated: readonly { episode: number; chapter: number }[];
  marks: readonly RearrangementMark[];
  typeOf: (episode: number) => string | undefined;
  isSuppressed: (episode: number) => boolean;
  stored: readonly StoredAnchor[];
}): { write: Derived[]; dropped: Map<number, AnchorDropFilter>; held: AnchorDrop[]; removed: AnchorDrop[]; replaced: AnchorDrop[] } {
  const typeFilter = (ep: number): AnchorDropFilter | null => {
    const t = input.typeOf(ep);
    if (t === undefined || t === 'canon' || t === 'mixed') return null; // allow-list; row-less episodes pass (D1)
    return t === 'filler' ? 'A1' : 'type_unclear';
  };
  const protectedEps = new Set(input.curated.map((c) => c.episode));
  const byEp = new Map(input.stored.map((s) => [s.episode, s]));
  // curated-CONSISTENCY (2026-08-23, the Boruto ep-219 lesson): a derived row that contradicts the ordering around a
  // research-tier anchor (chapter above a later curated anchor, or below an earlier one) is chart imprecision — the ruling
  // wins, the derived row drops. A curated anchor that is a ruled rearrangement (isRearrangementAnchor) is no ordering
  // limit: its chapter is out of order by ruling (A48, RM58 call 5b).
  const limits = input.curated.filter((c) => !isRearrangementAnchor(c, input.marks, input.curated)).map((c) => ({ episode: c.episode, chapter: Number(c.chapter) }));
  const dropped = new Map<number, AnchorDropFilter>();
  const write: Derived[] = [];
  const replaced: AnchorDrop[] = [];
  for (const a of input.derived) {
    const holder = byEp.get(a.episode);
    const filter: AnchorDropFilter | null =
      typeFilter(a.episode) ??
      (input.isSuppressed(a.episode)
        ? 'A44'
        : protectedEps.has(a.episode) || holder?.source === 'afg-continua'
          ? 'precedence'
          : !limits.every((c) => (a.episode < c.episode ? a.chapter <= c.chapter : a.episode > c.episode ? a.chapter >= c.chapter : true))
            ? 'curated_consistency'
            : null);
    if (filter) {
      dropped.set(a.episode, filter);
      continue;
    }
    write.push(a);
    if (holder?.source === 'mu') replaced.push(dropOf(holder, 'mu_replaced'));
  }
  const written = new Set(write.map((a) => a.episode));
  const held: AnchorDrop[] = [];
  const removed: AnchorDrop[] = [];
  for (const s of input.stored) {
    if (s.source !== 'afg' || written.has(s.episode)) continue; // another tier's row, or replaced in place by the new row
    const t = typeFilter(s.episode);
    if (t === 'A1') removed.push(dropOf(s, 'A1'));
    else if (input.isSuppressed(s.episode)) removed.push(dropOf(s, 'A44'));
    else held.push(dropOf(s, t ?? dropped.get(s.episode) ?? 'not_derived'));
  }
  const order = (x: AnchorDrop, y: AnchorDrop) => x.episode - y.episode;
  return { write, dropped, held: held.sort(order), removed: removed.sort(order), replaced: replaced.sort(order) };
}

const FILTER_WHY: Record<AnchorDropFilter, string> = {
  A1: 'A1: the episode is typed filler',
  A44: 'A44: the episode is ruled position-less',
  type_unclear: 'the episode type is not canon, mixed or filler — nothing written, nothing removed',
  precedence: 'a manual, wiki or AFG-continua anchor holds the episode',
  curated_consistency: 'curated consistency: its chapter contradicts the order around a curated anchor',
  not_derived: 'the page derives no row for it (the spike filter, or the page no longer charts it)',
  G26: 'G26: the chart lane is suppressed by ruling',
  mu_replaced: 'A24: the chart row takes the episode of the mu frontier',
  continua_suppressed: 'the continua is suppressed by ruling, or the series is parallel (A46)',
  continua_held: 'the continua was not rewritten this run',
  continua_moved: 'the continua frontier moved to another episode',
  continua_replaced: 'the continua (curated) takes the pin episode from a derived row',
};
export const ANCHORS_HELD = 'anchors_held'; // a state: updated in place, resolved by code once none of its rows is held
export const ANCHORS_REMOVED = 'anchors_removed'; // an event: never resolved by code, only Sean closes it
export const CONTINUA_HELD = 'continua_held'; // a state: the continua's stored row kept on a path that did not rewrite it
export const ANCHORS_REPLACED = 'anchors_replaced'; // an event: another tier's row overwritten, named first
const dropDetail = (d: AnchorDrop) => ({ ...d, why: FILTER_WHY[d.filter] });
export const anchorsRemovedDetail = (seriesId: string, removed: readonly AnchorDrop[]) => ({
  seriesId,
  condition: ANCHORS_REMOVED,
  episodes: removed.map((d) => d.episode),
  removed: removed.map(dropDetail),
  note: `${removed.length} stored anchor(s) to be removed — each named with its rule and every column as stored (A48)`,
});
export const anchorsReplacedDetail = (seriesId: string, replaced: readonly AnchorDrop[]) => ({
  seriesId,
  condition: ANCHORS_REPLACED,
  episodes: replaced.map((d) => d.episode),
  replaced: replaced.map(dropDetail),
  note: `${replaced.length} anchor(s) of another tier to be overwritten — each named with every column as stored (A48)`,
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

/** What a sync truly tested this run: `false` = tested and does not hold, `true` = holds, `null` = not tested (a gate
 *  skipped: no totals for the chapter space). Only `false` resolves a flag (round 2, item 2). */
export type AfgTested = { misaligned: boolean | null; chapterSpace: boolean | null; held: readonly AnchorDrop[] | null; continuaApplied?: boolean };
type FlagRow = { id: number; kind: string; status?: string; detail: Record<string, unknown> | null };
const conditionOf = (d: Record<string, unknown>) =>
  d.condition ?? (d.note === AFG_MISALIGNED_NOTE ? 'afg_numbering_misaligned' : d.note === AFG_CHAPTER_SPACE_NOTE ? 'afg_chapter_space' : null);
const sameEpisodes = (f: FlagRow, eps: readonly number[]) => Array.isArray(f.detail?.episodes) && (f.detail.episodes as unknown[]).map(Number).join(',') === eps.join(',');

/** G1 (amended 2026-12-12): the open flags whose own condition was tested again and no longer holds. A flag whose
 *  condition this function does not know, or was not tested, stays open — only Sean closes it. Flags filed before the
 *  `condition` key are read by their exact note. */
export function flagsNoLongerHolding(open: readonly FlagRow[], tested: AfgTested): number[] {
  const heldEps = new Set((tested.held ?? []).map((d) => d.episode));
  return open
    .filter((f) => {
      const d = f.detail ?? {};
      const cond = conditionOf(d);
      if (cond === 'afg_numbering_misaligned') return f.kind === 'count_mismatch' && tested.misaligned === false;
      if (cond === 'afg_chapter_space') return f.kind === 'parse_integrity' && tested.chapterSpace === false;
      if (cond === ANCHORS_HELD) return tested.held !== null && Array.isArray(d.episodes) && !d.episodes.some((e) => heldEps.has(Number(e)));
      if (cond === CONTINUA_HELD) return tested.continuaApplied === true;
      return false;
    })
    .map((f) => f.id);
}

/** What the held flag of a slug needs (round 2, items 3 and 10): one open flag per slug, updated in place when the held
 *  rows change; none filed when nothing is held, or when Sean already closed (dismissed or confirmed) a flag that lists
 *  exactly these rows. */
export function heldFlagAction(flags: readonly FlagRow[], held: readonly AnchorDrop[]): { file: boolean; update: number | null; supersede: number[] } {
  const mine = flags.filter((f) => f.detail?.condition === ANCHORS_HELD).sort((x, y) => x.id - y.id);
  const open = mine.filter((f) => (f.status ?? 'open') === 'open');
  const eps = held.map((d) => d.episode);
  if (!held.length) return { file: false, update: null, supersede: [] }; // resolveAfgFlags closes the open one
  if (open.length) {
    const [first, ...rest] = open;
    return { file: false, update: sameEpisodes(first, eps) ? null : first.id, supersede: rest.map((f) => f.id) };
  }
  // only a flag Sean closed (dismissed or confirmed) silences a later one for the same rows; a flag code closed as
  // `resolved` never does: a row held, resolved and held again is flagged again (round 3, item 4)
  const closedBySean = mine.filter((f) => f.status === 'dismissed' || f.status === 'confirmed');
  return { file: !closedBySean.some((f) => sameEpisodes(f, eps)), update: null, supersede: [] };
}

// every flag of the key, paged and ordered (P32: a key's flags are few today, and a read that stops at one page would
// silently miss the rest; the read throws on an error, before any anchor write)
const readFlags = async (key: string, source: string, kind?: string): Promise<FlagRow[]> =>
  selectAll<FlagRow>('ingest_flags', 'id, kind, status, detail', (q) => {
    const of = q.eq('series_key', key).eq('source', source);
    return (kind ? of.eq('kind', kind) : of).order('id');
  });

/** files, updates or leaves the slug's one held flag; a flag read or write that fails throws before any anchor write */
export async function fileHeldFlag(runId: number, afgSlug: string, seriesId: string, held: readonly AnchorDrop[]): Promise<void> {
  const act = heldFlagAction(await readFlags(afgSlug, 'afg', 'large_diff'), held);
  if (act.file) await fileFlag(runId, afgSlug, 'afg', 'large_diff', anchorsHeldDetail(seriesId, held));
  if (act.update != null) {
    const { error } = await db.from('ingest_flags').update({ run_id: runId, detail: anchorsHeldDetail(seriesId, held) }).eq('id', act.update);
    if (error) throw new Error(`flags (${afgSlug}): ${error.message}`);
  }
  if (act.supersede.length) {
    // a second open held flag of the slug (none is filed now): its rows are listed in the one kept open
    const { error } = await db.from('ingest_flags').update({ status: 'resolved', resolved_at: new Date().toISOString() }).in('id', act.supersede);
    if (error) throw new Error(`flags (${afgSlug}): ${error.message}`);
  }
}

/** fileFlagOnce keyed on the flag's own condition, not only its kind (round 2): an open flag of the same key and kind
 *  but another condition (a continua count_mismatch on a slug that is also the series id) no longer hides this one. */
export async function fileFlagByCondition(runId: number, key: string, source: string, kind: FlagKind, detail: Record<string, unknown> & { condition: string }): Promise<boolean> {
  const open = (await readFlags(key, source, kind)).filter((f) => (f.status ?? 'open') === 'open' && conditionOf(f.detail ?? {}) === detail.condition);
  if (open.length) return false;
  await fileFlag(runId, key, source, kind, detail);
  return true;
}

/** The writer half of G1's resolve: closes as `resolved` the open afg flags of the slug whose condition was tested and
 *  no longer holds. A flag read that fails throws: nothing is closed on a guess. */
export async function resolveAfgFlags(afgSlug: string, tested: AfgTested): Promise<{ resolved: number }> {
  const open = (await readFlags(afgSlug, 'afg')).filter((f) => (f.status ?? 'open') === 'open');
  const ids = flagsNoLongerHolding(open, tested);
  if (ids.length) {
    const { error } = await db.from('ingest_flags').update({ status: 'resolved', resolved_at: new Date().toISOString() }).in('id', ids);
    if (error) throw new Error(`flags (${afgSlug}): ${error.message}`);
  }
  return { resolved: ids.length };
}

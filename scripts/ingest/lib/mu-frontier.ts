// MU-frontier application + manga-status cross-check — the single source of
// truth shared by audit-manga-coverage, mu-backfill (inline upkeep) and the
// refresh-mu edge function.
//
// MU's anime field is MULTI-SEGMENT prose (MHA lists every season's endpoint;
// Naruto's covers three series with an EP number belonging to the Boruto
// clause): parse ALL Vol/Chap pairs, pick the largest inside THIS series'
// scope segment, and trust an EP pin only when the text holds exactly one
// pair. The write is behind five gates — sibling-scope ceiling, chapter-space,
// airing-pin, scope-consumed, A1 episode-type — plus the pin-episode
// redundancy skip and curated precedence. 'mu' anchors are derivations —
// refreshing a series re-derives its row so rule fixes heal everything: a
// refusal deletes every stored 'mu' row, a pin that differs from the stored set
// replaces it, and a pin identical to the stored set writes nothing (RM95, C7:
// the healer's continue on the row stays where it is).

import { db, fileFlagOnce, selectAll } from './db';
import { MU_FRONTIER_SUPPRESSED } from './rulings/mu-frontier-suppressed';
import { isAnchorSuppressed } from './rulings/anchor-suppressed';
import { isParallelSeries } from './rulings/source-relations';
import { ruledSourceStatus, SOURCE_STATUS_OVERRIDES } from './rulings/source-kinds';
import { honestTerminal, pinRedundant } from './honest-terminal';

export { parseCoverageAll, parseCoverageSegments, pickEntrySegments, segmentIsEntry, type CoverageSegment, type EntryWindow } from './mu-coverage';
import { parseCoverageAll, parseCoverageSegments, pickEntrySegments } from './mu-coverage';
import { toRuledChapter } from './rulings/chapter-spaces';
import { volumeAtWrite } from './anchors';

export interface FrontierSeries {
  id: string;
  aired_episodes: number;
  total_chapters: number | null;
  manga_start_chapter: number | null;
  // anime status — an MU pin without an explicit episode may only anchor a
  // FINISHED run (see the airing-pin rule below)
  status?: string | null;
  // the broadcast window (G32 gate 0: a segment labelled with a year inside it is this entry's)
  start_date?: string | null;
  end_date?: string | null;
}

export type FrontierResult =
  | 'applied'
  | 'unchanged' // RM95: the stored 'mu' set is already exactly the pin — nothing written
  | 'skipped_fresh'
  | 'skipped_terminal' // G56: the pin lands on a row that cannot take an anchor, but the honest terminal already reaches MU's chapter
  | 'no_progress'
  | 'no_coverage'
  | 'out_of_space'
  | 'refused_sibling_scope'
  | 'refused_scope_consumed'
  | 'refused_episode_type'
  | 'suppressed';

// Curated MU-frontier suppressions (declarative records, Sean's D1 ruling
// 2026-08-24): entries whose MU pin is WRONG for a reason NO structural gate
// can derive from held data. Each entry states its reasoning and the
// condition that retires it. A refusal still deletes the stored 'mu' rows, so
// a standing bad pin heals on the next pass; the suppression only blocks the rewrite.
export { MU_FRONTIER_SUPPRESSED } from './rulings/mu-frontier-suppressed';
/** the opening words of the note on a flag that withholds an MU frontier pin landing on a row that cannot take an anchor
 * (A1 / A44); the writer below and the readers (this file's re-file check, the census's G56 outcome check) use it */
export const MU_PIN_WITHHELD_NOTE = 'MU frontier pin lands on';

/** the one 'mu' row the writer wants for a series: every column it writes */
export interface MuFrontierRow {
  series_id: string;
  episode: number;
  volume: number | null;
  chapter: number;
  source: 'mu';
  note: string;
}
/** every column a MuFrontierRow writes, each with whether it compares as a number (a stored numeric may arrive as a
 * string: '90' is 90). The type below fails the build if MuFrontierRow gains a column this list lacks. */
const MU_ROW_WRITTEN = [
  ['series_id', false],
  ['episode', true],
  ['volume', true],
  ['chapter', true],
  ['source', false],
  ['note', false],
] as const satisfies readonly (readonly [keyof MuFrontierRow, boolean])[];
type MuRowUnlisted = Exclude<keyof MuFrontierRow, (typeof MU_ROW_WRITTEN)[number][0]>;
const muRowListed: [MuRowUnlisted] extends [never] ? true : never = true;
void muRowListed;
/** the columns a fresh insert of a MuFrontierRow leaves at null: a stored row holding a value in one is not the row
 * the writer would write. The continue columns (continue_chapter / _kind / _note / _source) are not here: the coverage
 * healer owns them on this row (C7), and keeping them is why an unchanged pin writes nothing (RM95). */
const MU_ROW_NULL_ON_INSERT = ['start_chapter', 'chapters_adapted'] as const;
/** the stored-set read selects exactly the columns muFrontierUnchanged compares, built from the same two lists */
export const MU_ROW_SELECT = [...MU_ROW_WRITTEN.map(([c]) => c), ...MU_ROW_NULL_ON_INSERT].join(', ');

const sameCell = (a: unknown, b: unknown, numeric: boolean) =>
  a == null || b == null ? a == null && b == null : numeric ? Number(a) === Number(b) : String(a) === String(b);

/** RM95 (C7): true when the series' stored 'mu' rows are already exactly the set the writer would leave — ONE row,
 * equal in every column it writes and null in every column a fresh insert leaves null. The comparison is of the whole
 * set: two stored rows, or one at another episode, is a difference, and the write replaces them. Pure. */
export function muFrontierUnchanged(stored: readonly Record<string, unknown>[], wanted: MuFrontierRow): boolean {
  if (stored.length !== 1) return false;
  const [row] = stored;
  return MU_ROW_WRITTEN.every(([c, numeric]) => sameCell(row[c], wanted[c], numeric)) && MU_ROW_NULL_ON_INSERT.every((c) => row[c] == null);
}

// nonMuMaxEp/nonMuMaxCh: the series' anchor maxima EXCLUDING source 'mu'
// (undefined when the series has no non-MU anchors at all).
//
// The gate stack (muFrontierDecision) runs first. Its only read that can
// receive a 'mu' row is the curated-precedence read at the pin episode, and it
// lets a 'mu' holder through; every other read excludes 'mu' — so it answers
// as it did when the delete ran first. Then: a refusal or skip deletes every
// stored 'mu' row (a standing bad pin heals); a pin compares the stored set
// with the one row it wants and writes only where they differ — a moved
// frontier is replaced whole, its old continue with it, for the healer to
// derive again (RM95, C7). Accepted trade-off: a gate that throws (a failed
// read) now leaves the stored pin where it stood; the next run decides it.
export async function applyMuFrontier(
  runId: number,
  s: FrontierSeries,
  muEnd: string | null,
  nonMuMaxEp: number | undefined,
  nonMuMaxCh: number | undefined,
): Promise<FrontierResult> {
  const decision = await muFrontierDecision(runId, s, muEnd, nonMuMaxEp, nonMuMaxCh);
  if (typeof decision === 'string') {
    await db.from('chapter_anchors').delete().eq('series_id', s.id).eq('source', 'mu');
    return decision;
  }
  const { data: stored, error: readError } = await db
    .from('chapter_anchors')
    .select(MU_ROW_SELECT)
    .eq('series_id', s.id)
    .eq('source', 'mu')
    .limit(2); // two rows already differ from the one wanted (P32: a bound, not a walk)
  // the select is built from the compared lists, so the client cannot type its rows: they are read as plain records
  if (!readError && muFrontierUnchanged((stored ?? []) as unknown as Record<string, unknown>[], decision)) return 'unchanged';
  await db.from('chapter_anchors').delete().eq('series_id', s.id).eq('source', 'mu');
  const { error } = await db.from('chapter_anchors').upsert(decision);
  return error ? 'no_coverage' : 'applied';
}

// The gates, in order (G32): a refusal or skip as its FrontierResult, or the row a pin would write. Writes only flags.
async function muFrontierDecision(
  runId: number,
  s: FrontierSeries,
  muEnd: string | null,
  nonMuMaxEp: number | undefined,
  nonMuMaxCh: number | undefined,
): Promise<Exclude<FrontierResult, 'applied' | 'unchanged'> | MuFrontierRow> {
  if (MU_FRONTIER_SUPPRESSED[s.id]) return 'suppressed';
  if (isParallelSeries(s.id)) return 'suppressed'; // A46: an MU frontier is not a position on a parallel telling

  // G32 gate 0 — labelled segments: only THIS entry's segments may pin
  const year = (d?: string | null) => (d && /^\d{4}/.test(d) ? Number(d.slice(0, 4)) : null);
  const segments = parseCoverageSegments(muEnd);
  // the mf-ghost S3 lesson (wave 6): a season-numbered segment beyond this entry's own
  // season count is another entry's — count the seasons we actually contain
  const { count: seasonComponents } = await db.from('series_components').select('*', { count: 'exact', head: true }).eq('series_id', s.id).eq('kind', 'season');
  const picked = pickEntrySegments(segments, { airedEpisodes: s.aired_episodes, startYear: year(s.start_date), endYear: year(s.end_date), seasonCount: Math.max(1, seasonComponents ?? 0) });
  // an UNRESOLVED string (no entry marker on any segment) keeps today's pin;
  // the coverage audit lists it (mu_pin_multiwork_unresolved) for a ruling
  // the cobra caller-bypass (wave 7 deep, 2026-08-28): a SINGLE labelled-foreign
  // segment must refuse here too — before this, only multi-segment strings
  // consulted the pick, so '(1983)' / '(As of EP 1168)' pins landed unexamined (P5)
  const usePick = segments.length > 1 || (segments.length === 1 && picked.chosen.length === 0);
  // N35 sourceShifts (2026-09-02): MU's chapter numbers arrive in MU's space — convert into the ruled (printed) space before every gate
  const pairs = (usePick ? picked.chosen.map((x) => ({ volume: x.volume, chapter: x.chapter })) : parseCoverageAll(muEnd).pairs).map((p) => ({ ...p, chapter: toRuledChapter(s.id, 'mu', p.chapter) ?? p.chapter }));
  const explicitEp = usePick
    ? (picked.chosen.find((x) => x.explicitEp != null)?.explicitEp ?? null)
    : parseCoverageAll(muEnd).explicitEp;
  const scopeStart = s.manga_start_chapter ?? 1;
  const scopeEnd = s.total_chapters ?? Number.POSITIVE_INFINITY;

  const { data: srow } = await db
    .from('series')
    .select('latest_known_chapters, manga_anilist_id')
    .eq('id', s.id)
    .maybeSingle();

  // SIBLING-SCOPE CEILING (Sean's D1 ruling, 2026-08-24, the batch-17
  // franchise-conflation class — ace-ii ep52→259, yowamushi ep38→544): a
  // sequel's endpoint sits INSIDE the manga's chapter space, so the
  // chapter-space gate can't tell it from this entry's own frontier. When
  // sibling entries share the manga, the successors' scope starts bound this
  // entry from above: Naruto's pin can never claim Shippuden's chapters.
  // Pairs at/past the ceiling are OUT OF SCOPE for this entry — filtering
  // them (rather than refusing outright) lets the multi-segment parse pick
  // this entry's OWN labeled endpoint, exactly as scopeStart already does
  // for later entries.
  let ceiling = Number.POSITIVE_INFINITY;
  let ceilingSib: string | null = null;
  if (srow?.manga_anilist_id != null) {
    const sibs = await selectAll<{ id: string; manga_start_chapter: number | null }>('series', 'id, manga_start_chapter', (q) =>
      q.eq('manga_anilist_id', srow.manga_anilist_id).neq('id', s.id).order('id'), // P32: a paged walk is ordered
    );
    for (const sib of sibs) {
      const sibStart = sib.manga_start_chapter ?? 1;
      if (sibStart > scopeStart && sibStart < ceiling) {
        ceiling = sibStart;
        ceilingSib = sib.id;
      }
    }
  }

  const inBand = pairs.filter((p) => p.chapter >= scopeStart && p.chapter <= scopeEnd);
  const inScope = inBand.filter((p) => p.chapter < ceiling);
  if (!inScope.length) {
    if (inBand.length) {
      // every candidate belongs to a successor entry's scope — MU's text
      // holds nothing for THIS entry; withhold + flag, never write
      await fileFlagOnce(runId, s.id, 'mangaupdates', 'count_mismatch', {
        muPairs: inBand,
        siblingCeiling: ceiling,
        siblingId: ceilingSib,
        note: `MU coverage pairs all sit at/past sibling entry '${ceilingSib}' scope start ${ceiling} — successor-entry endpoints, not this entry's frontier; withheld (D1 sibling-scope ceiling)`,
      });
      return 'refused_sibling_scope';
    }
    return 'no_coverage';
  }
  const coverage = inScope.reduce((a, b) => (b.chapter > a.chapter ? b : a));

  // CHAPTER-SPACE gate on MU pins (Sean 2026-08-23, the Slime/4KOTA class):
  // MU's coverage prose describes the whole FRANCHISE — against a partial
  // entry (Slime held only S1's 24 eps) the largest pair lands a chapter the
  // entry's own space can't contain. A pin past max(total, latest_known)+10
  // is a structure/edition mismatch: withhold + flag, never write.
  const spaceMax = Math.max(s.total_chapters ?? 0, srow?.latest_known_chapters ?? 0);
  // COUNT-SPACE → NUMBER-SPACE conversion (Sean's Tokyo Ghoul 144/143 report,
  // 2026-08-24): for a finished manga where AniList's total is a COUNT and
  // MU's latest is the last chapter NUMBER (same-edition band — the display
  // total shows the NUMBER), a pin that lands between them is count-space
  // (mid-run specials/oneshot padding) and must be converted, or the
  // position row renders coverage ABOVE its own denominator (144/143).
  // Mirrors the display rule in assemble.ts totalChapters exactly.
  let converted: number | null = null;
  const latest = srow?.latest_known_chapters ?? null;
  if (
    s.total_chapters != null && latest != null &&
    latest < s.total_chapters && latest >= s.total_chapters * 0.8 &&
    coverage.chapter > latest && coverage.chapter <= s.total_chapters
  ) {
    converted = coverage.chapter;
    coverage.chapter = latest;
  }
  if (spaceMax > 0 && coverage.chapter > spaceMax + 10) {
    await fileFlagOnce(runId, s.id, 'mangaupdates', 'count_mismatch', {
      muCoverageChapter: coverage.chapter,
      spaceMax,
      note: 'MU coverage pin exceeds this entry\'s chapter space — partial structure (unstitched seasons?) or edition mismatch; frontier withheld',
    });
    return 'out_of_space';
  }

  // AIRING-PIN rule (Sean's TYBW report, 2026-08-23): without an explicit
  // episode in MU's text, the pin lands at the RUN END — which is a MOVING
  // target while the series airs. MU's coverage can describe the completed
  // portion (or even the announced final coverage: TYBW's said ch 705 while
  // part 4 was mid-air), so pinning it to today's episode count claims
  // chapters the aired episodes haven't reached and inflates the whole back
  // curve. Finished runs only; airing series need the explicit episode or a
  // research anchor.
  if (!explicitEp && s.status && s.status !== 'finished') {
    return 'no_coverage';
  }
  const episode = explicitEp && explicitEp <= s.aired_episodes ? explicitEp : s.aired_episodes;
  // REDUNDANCY keys on the PIN EPISODE, never a freshness window (fixed
  // 2026-08-23, Sean's AoT 88-89 report): the old "non-MU anchors within 12
  // eps of the run end" blanket-skip deleted real run-end pins the moment
  // research added interior anchors nearby (AoT's ep-89 → 139 finale pin,
  // Kuroko's 75 → 275) and nulled every trailing episode — the beyond-
  // frontier display rule refuses to extrapolate past the last anchor, so
  // "fresh enough" and "covers the run end" are NOT the same thing. Chapter
  // no-progress was the same trap in chapter space (Naruto's ep-220 → 238
  // pin adds EPISODE-space knowledge even at zero chapter progress). The
  // pin is redundant only when a non-MU anchor covers the pin episode
  // itself.
  if (nonMuMaxEp !== undefined && nonMuMaxEp >= episode) return 'skipped_fresh';
  // BACKWARDS pin (A4/A19, 2026-08-27 — the kaguya ep-41 case): a pin whose
  // chapter sits BELOW the researched maximum would render the position
  // going backwards at the run end (kaguya 40 → 160 then a pin 41 → 137 once
  // the segment gate dropped the entry's own '(Movie)' segment; heavens-lost-
  // property 27 → 38 then 28 → 34). Zero progress (== the max) is still
  // written — the Naruto rule above — but below it the pin adds nothing true.
  if (nonMuMaxCh !== undefined && coverage.chapter < nonMuMaxCh) return 'no_progress';
  // curated precedence (the same one-anchor-per-episode PK rule as every
  // derived writer): a manual/wiki anchor at the pin episode IS the frontier
  const { data: holder } = await db
    .from('chapter_anchors')
    .select('source')
    .eq('series_id', s.id)
    .eq('episode', episode)
    .maybeSingle();
  if (holder && holder.source !== 'mu') return 'skipped_fresh';

  // SCOPE-CONSUMED refusal (Sean's D1 ruling, 2026-08-24, the prisma-illya
  // case): research anchors already reach the END of this entry's scope
  // (its total, or the last chapter below the sibling ceiling), yet the pin
  // episode extends BEYOND all research — the pin would claim later episodes
  // still sit inside a space that is fully adapted. Those episodes adapt
  // something else (a different manga, a sequel scope) or nothing; a
  // frontier pin there can only be conflation. Placed after the redundancy
  // skips so a fully-researched series (research to the run end AND the
  // scope end) stays a silent skipped_fresh, never a flag.
  const scopeCap = Math.min(scopeEnd, ceiling - 1);
  if (nonMuMaxCh !== undefined && Number.isFinite(scopeCap) && nonMuMaxCh >= scopeCap) {
    await fileFlagOnce(runId, s.id, 'mangaupdates', 'count_mismatch', {
      pinEpisode: episode,
      muCoverageChapter: coverage.chapter,
      nonMuMaxCh,
      scopeCap,
      note: 'non-MU anchors already consume this entry\'s whole chapter scope but the MU pin episode extends beyond them — the trailing episodes cannot adapt this scope; frontier withheld (D1 scope-consumed)',
    });
    return 'refused_scope_consumed';
  }

  // A1 at the writer (Sean's D1 ruling, 2026-08-24, the gantz/toriko case):
  // filler rows NEVER take anchors (A1, MHA ep 104; A44 position-less rows neither) — a
  // run-end pin landing on one states adaptation for an episode that adapts
  // nothing. Refuse + flag; research records the honest terminal on the
  // last canon/mixed episode instead (toriko ep146→253). Allow-list, so an
  // unknown future type fails closed. A row-less episode can't be typed —
  // the pin stands (synthesized-row entries keep their frontier).
  const { data: epRow } = await db
    .from('episodes')
    .select('type')
    .eq('series_id', s.id)
    .eq('number', episode)
    .maybeSingle();
  const cannotAnchor = isAnchorSuppressed(s.id, episode) || (epRow != null && epRow.type !== 'canon' && epRow.type !== 'mixed');
  if (cannotAnchor) {
    // G56 honest-terminal redundancy (2026-08-26, the claymore #945 class):
    // research may already have placed the terminal MU points at — the
    // non-MU anchor on the last canon/mixed row at or before the pin. If it
    // reaches MU's chapter the pin adds nothing: skip silently and close
    // the writer's own stale refusal flag. Otherwise the refusal below
    // stands — research still owes the terminal.
    const rows = await selectAll<{ number: number; type: string | null }>('episodes', 'number, type', (q) => q.eq('series_id', s.id).lte('number', episode).order('number')); // P32
    const nonMu = await selectAll<{ episode: number; chapter: number; source: string }>('chapter_anchors', 'episode, chapter, source', (q) => q.eq('series_id', s.id).lte('episode', episode).neq('source', 'mu').order('episode')); // P32
    const terminal = honestTerminal(rows, nonMu, episode, (n) => isAnchorSuppressed(s.id, n));
    if (pinRedundant(terminal, coverage.chapter)) {
      const stale = await selectAll<{ id: number; detail: unknown }>('ingest_flags', 'id, detail', (q) => q.eq('series_key', s.id).eq('source', 'mangaupdates').eq('kind', 'count_mismatch').eq('status', 'open').order('id')); // P32
      for (const f of stale) {
        if (!String((f.detail as { note?: string })?.note ?? '').startsWith(MU_PIN_WITHHELD_NOTE)) continue;
        await db.from('ingest_flags').update({ status: 'dismissed', resolved_at: new Date().toISOString(), detail: { ...(f.detail as object), dismissed: `G56: the honest terminal ep ${terminal!.episode} → ch ${terminal!.chapter} (${terminal!.source}) already reaches MU's ch ${coverage.chapter} — the pin is redundant` } }).eq('id', f.id);
      }
      return 'skipped_terminal';
    }
  }
  if (isAnchorSuppressed(s.id, episode)) return 'refused_episode_type'; // A44: position-less by ruling
  if (epRow && epRow.type !== 'canon' && epRow.type !== 'mixed') {
    await fileFlagOnce(runId, s.id, 'mangaupdates', 'count_mismatch', {
      pinEpisode: episode,
      episodeType: epRow.type,
      muCoverageChapter: coverage.chapter,
      note: `${MU_PIN_WITHHELD_NOTE} a ${epRow.type} episode — A1 forbids the anchor; withheld for research to place the honest terminal on the last canon/mixed episode (D1 episode-type refusal)`,
    });
    return 'refused_episode_type';
  }

  return {
    series_id: s.id,
    episode,
    // V11, the volume at write: the boundary table's volume for the END chapter (lib/anchors.ts#volumeAtWrite, the one
    // derivation heal-anchor-volumes also uses); MU's own volume only where the table gives none — the row the volume
    // healer would leave, so an unchanged pin stays unchanged across a heal (RM95)
    volume: (await volumeAtWrite(srow?.manga_anilist_id, coverage.chapter)) ?? coverage.volume,
    chapter: coverage.chapter,
    source: 'mu',
    note: `MU curated anime-coverage: "${muEnd}"${converted != null ? ` [count-space ${converted} → chapter-number ${coverage.chapter} per the same-edition band rule]` : ''}`,
  };
}

export { sameEditionLatest, muStatusChapterCount, bestLatestKnown, muCoverageChapterMax } from './mu-latest';

// MU's publication status: the explicit `completed` boolean when present
// (newer staged rows), else the status string ("182 Chapters (Ongoing)",
// "74 Volumes (Complete)") mapped onto our manga_status vocabulary.
export function muPublicationStatus(mu: {
  status?: string | null;
  completed?: boolean | null;
}): 'publishing' | 'finished' | 'hiatus' | null {
  if (mu.completed === true) return 'finished';
  // multi-part status strings ("27 Volumes (Ongoing)\nPart 1: … (Complete)")
  // state the OVERALL status on the first line
  const status = mu.status?.split('\n')[0];
  if (!status) return mu.completed === false ? 'publishing' : null;
  if (/complete/i.test(status)) return 'finished';
  if (/hiatus/i.test(status)) return 'hiatus';
  if (/ongoing/i.test(status)) return 'publishing';
  return mu.completed === false ? 'publishing' : null;
}

// Cross-check tier (Sean 2026-08-24): MU independently states the manga's
// publication status — disagreement with our AniList-derived manga_status
// flags for review, never auto-applies. Catches both AniList lag on
// just-finished manga and the null-totals-but-actually-finished gap.
// RM79 (T32): a series whose source status is ruled (SOURCE_STATUS_OVERRIDES) is not cross-checked — the ruling is the
// answer, and MU's mapping can never say 'discontinued'. For the same reason a 'discontinued' read from AniList's CANCELLED
// (T22, my yes of 2026-12-15) contradicts MU only where MU says the source is still publishing: MU's 'finished' or
// 'hiatus' is the nearest word it has for a stop without an ending, no conflict. Pure: the flag's payload, or null where
// there is nothing to file.
export function muStatusConflict(
  seriesId: string,
  ourStatus: string,
  mu: { status?: string | null; completed?: boolean | null },
  overrides: Record<string, string> = SOURCE_STATUS_OVERRIDES,
) {
  if (ruledSourceStatus(seriesId, overrides) !== undefined) return null;
  const muStatus = muPublicationStatus(mu);
  if (!muStatus || ourStatus === 'none' || muStatus === ourStatus) return null;
  if (ourStatus === 'discontinued' && muStatus !== 'publishing') return null;
  return {
    ourMangaStatus: ourStatus,
    muStatus: mu.status,
    muCompleted: mu.completed,
    muMapped: muStatus,
    note: 'MU and AniList disagree on the manga publication status — review (AniList lag on a just-finished manga, or a data gap)',
  };
}

export async function crossCheckMangaStatus(
  runId: number,
  seriesId: string,
  ourStatus: string,
  mu: { status?: string | null; completed?: boolean | null },
) {
  const conflict = muStatusConflict(seriesId, ourStatus, mu);
  if (!conflict) return;
  await fileFlagOnce(runId, seriesId, 'mangaupdates', 'taxonomy_conflict', conflict);
}

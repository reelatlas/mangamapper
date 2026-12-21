// Staging → canonical. Staging writes are hash-gated; anything suspicious
// files a flag and HOLDS (the previous data stands until Sean rules on it).
// Resolution rules live in docs/data-pipeline.md §2.

import { db, fileFlag, fileFlagOnce, selectAll } from './db';
import { namesAndOrigins, shortNamesOf } from './names';
import { adoptByIdentity } from './adoption';
import { contentHash } from './hash';
import { aniListStructural } from './anilist';
import { slugify } from './slug';
import type { AflShowPage } from './afl';
import type { AniListMedia } from './anilist';
import type { ResolveHold } from './anilist-refresh';
// Standing per-series rulings (T2.1): the records live in rulings/, each
// file exports the consumer lookup; re-exported below at the old names.
import { EXTRAS_ADOPTED } from './rulings/extras-adopted';
import { COMMUNITY_COUNT_OVERRIDES } from './rulings/community-counts';
import { SOURCE_NUMBERING_SHIFTS, applyNumberingShift, translatedMax } from './rulings/numbering-shifts';
import { syncMintedRows } from './minted';
import { EPISODE_TYPE_OVERRIDES } from './rulings/episode-types';

export type StageOutcome = 'unchanged' | 'changed' | 'held';

// >20% of previously known episode types changing in one pull is not how
// filler lists evolve — it's how parsers break. Hold for confirmation.
const LARGE_DIFF_RATIO = 0.2;

const decodeSlug = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

// Every name a series answers to, for search (english/romaji/native + synonyms).
export const searchTextFor = (parts: (string | null | undefined)[], synonyms: string[]): string =>
  [...new Set([...parts, ...synonyms].filter(Boolean).map((s) => String(s).toLowerCase()))].join(' ');

// Source-scope enforcement (DESIGN_SYSTEM §6): curated series_scopes rows
// override manga-wide totals with the entry's OWN range. Applied by every
// writer AND runnable standalone (scopes-apply) after curated edits.
export type ScopeRow = { start_volume?: number | null; end_volume?: number | null; start_chapter?: number | null; end_chapter?: number | null };
type ScopeFields = { total_volumes: number | null; total_chapters: number | null; manga_start_volume: number | null; manga_start_chapter: number | null };

/** applyScope's pure part: a scope's own range wins field by field, a field it leaves empty falls through */
export function scopeFields(scope: ScopeRow | null | undefined, fields: ScopeFields): ScopeFields {
  if (!scope) return fields;
  return {
    total_volumes: scope.end_volume ?? fields.total_volumes,
    total_chapters: scope.end_chapter ?? fields.total_chapters,
    manga_start_volume: scope.start_volume ?? fields.manga_start_volume,
    manga_start_chapter: scope.start_chapter ?? fields.manga_start_chapter,
  };
}

/** the series' scope row, keyed by the entry's series.id since 2026-09-03 (an AFL-less entry can own a scope — the Ranking of Kings side series) */
export async function readScope(seriesId: string): Promise<ScopeRow | null> {
  // a failed read is not "no scope": the caller would store the manga-wide total over a scoped one and stamp it, so it
  // throws as the reads beside it do, the series write is refused and nothing is stamped (the refresh retries next run)
  const { data: scope, error } = await db.from('series_scopes').select('*').eq('series_id', seriesId).maybeSingle();
  if (error) throw new Error(`readScope (${seriesId}): ${error.message}`);
  return scope ?? null;
}

export async function applyScope(seriesId: string, fields: ScopeFields) {
  return scopeFields(await readScope(seriesId), fields);
}

export type StagedTotals = { total_chapters: number | null; total_volumes: number | null };
type TotalsNode = { id: number; chapters?: number | null; volumes?: number | null };

/**
 * G61: the chapter and volume totals the full resolve would store for a standing row: the node its manga_anilist_id names
 * on the head's staged edges (stagedMangaNode, the lookup of the source status), its chapters and volumes through the
 * scope and then the ruled chapter space, field by field, exactly as resolveSeries composes them. undefined = cannot
 * tell (the stored id is off the edges, or the head is not staged).
 */
export function stagedTotals(
  seriesId: string,
  mangaAnilistId: number | null | undefined,
  head: { relations?: { edges?: { node: TotalsNode }[] | null } | null } | null | undefined,
  scope: ScopeRow | null | undefined,
): StagedTotals | undefined {
  const node = stagedMangaNode(mangaAnilistId, head);
  if (node === undefined) return undefined;
  const scoped = scopeFields(scope, { total_volumes: node?.volumes ?? null, total_chapters: node?.chapters ?? null, manga_start_volume: null, manga_start_chapter: null });
  const ruled = ruledChapterSpace(seriesId, scoped); // N35: a ruled chapter space wins
  return { total_chapters: ruled.total_chapters, total_volumes: ruled.total_volumes };
}

// Volatile-field refresh for STITCHED series (the daily AniList sweep):
// aggregates recompute from the components' freshly staged media without
// touching the stitcher's structure. Single-season series use resolveSeries.
// Episode-floor invariant (Sean 2026-08-24: displayed totals can NEVER be
// lower than our own episode numbering). Small overshoots (≤2: recap/ep-0
// numbering) floor automatically — a lumped multi-season page overshoots by
// a whole cour, so they can't be confused. Larger overshoots floor only once
// RULED (Sean's confirm loop via reconcile-structure flags); until then the
// flag is the research trigger. Every totals writer applies this.
export { EXTRAS_ADOPTED } from './rulings/extras-adopted';
export { AIR_DATE_OVERRIDES } from './rulings/air-dates';
import { AIR_DATE_OVERRIDES } from './rulings/air-dates';
import { EPISODE_TITLE_OVERRIDES } from './rulings/episode-titles';
import { aflAnimeCanonStanding, deriveSourceKind, mangaStatusFor, seriesHasSource, sourceStatusWrite, stagedMangaNode } from './rulings/source-kinds';
import { loadEpisodeTies, sideSourceStanding, type RowTies } from './side-source';
import { deriveSourceRelation, pickMangaNode } from './rulings/source-relations';
import { ruledChapterSpace } from './rulings/chapter-spaces';
import { withholdAirdateRegressions, type AirdateWithheld } from './airdate-order';
import { planComponents } from './structure-plan';
import { windowedEnd } from './window';

// Community-count rulings (Sean 2026-08-24: the community-consensus episode
// count is the truth — specials/ep-0s the community numbers are IN; large
// events it does not number are order-only components). Per-series caps for
// cases where a source numbers content the community consensus does not:
//   psycho-pass: AFL numbers First Inspector as 42-44, but community treats
//   it + the films as watch-order events → 41 episodes (Sean's ruling).
//   monogatari-series: AniList's Second Season count includes 3 recaps the
//   community numbering excludes → 100.
// Enforced at every episode-row write (rows above the cap are dropped) and
// as a totals clamp after the floor.
export { COMMUNITY_COUNT_OVERRIDES } from './rulings/community-counts';

export function applyCommunityCap(
  seriesId: string,
  row: { aired_episodes?: number | null; total_episodes?: number | null },
) {
  const o = COMMUNITY_COUNT_OVERRIDES[seriesId];
  if (!o) return;
  if (row.aired_episodes != null) row.aired_episodes = Math.min(row.aired_episodes, o.cap);
  if (row.total_episodes != null) row.total_episodes = Math.min(row.total_episodes, o.cap);
}

// Research-ruled per-episode TYPE corrections (Sean 2026-08-23): where a
// source site misclasses episodes against community consensus, the ruling
// lives here and re-applies on every episode write — a bare DB update would
// be clobbered by the next AFL page refresh. Each entry carries citations —
// the records live in rulings/episode-types.ts (T2.1).
export { EPISODE_TYPE_OVERRIDES } from './rulings/episode-types';

// Research-ruled SOURCE SUPPRESSIONS (2026-08-23, the Claymore/Kimi lesson):
// same-episode precedence cannot stop a ruled-WRONG source value landing on
// a DIFFERENT episode — when research proves a source's frontier wrong for a
// series, that source is suppressed there entirely. Applied by the source's
// writer; verified outcome-side by the ruling_violation audit.
export { CONTINUA_SUPPRESSED } from './rulings/continua-suppressed';

// SOURCE NUMBERING TRANSLATION (Sean's ruling 2026-08-23, the Dr. Stone /
// Ryuusui lesson): a source that NUMBERS an entry our community count holds
// order-only lives in a different numbering space — its rows past the
// insert must shift into ours, and the insert's own row drops (it exists as
// a watch-order component, never an episode). Without this, titles AND
// types downstream of the insert are silently off by the insert's length.
//   drop: source-space numbers whose rows are the order-only entry itself
//   shifts: source number n ≥ from maps to our number n + offset
//   spaces (optional, 2026-08-25 the mashle lesson): the SOURCE SPACES the
//   shift applies to ('afl' | 'afg' | 'wiki'). Absent = every space (the
//   historical entries: AFL and AFG both number the dropped entry). Sources
//   can genuinely disagree about one series' numbering — mashle's recap is
//   integer ep 7 on AFL but "6.5" (excluded) on AFG/fandom/Wikipedia — so a
//   blanket shift would corrupt the already-aligned source. Every caller
//   states its space; the shift skips spaces it does not name.
export { SOURCE_NUMBERING_SHIFTS } from './rulings/numbering-shifts';

// Translate ONE source-space episode number into ours (null = the number IS
// a dropped order-only entry). Anchor/annotation writers use this so a
// shift-ruled series (Bungo's OVA row, Dr. Stone's Ryuusui) can never
// receive per-episode data at untranslated numbers — the same rule
// filterEpisodeRows applies to episode rows (gap closed 2026-08-23,
// Sean's bake-into-sources directive).
export const translateEpisodeNumber = (seriesId: string, n: number, space: string): number | null => {
  const t = SOURCE_NUMBERING_SHIFTS[seriesId];
  if (!t || (t.spaces && !t.spaces.includes(space))) return n;
  if (t.drop.includes(n)) return null;
  // a resort span is translated by payload POSITION, which a bare number cannot carry — refuse (the caller treats null as "no claim")
  if (t.resort && n >= t.resort.from && n <= t.resort.to) return null;
  return n + t.shifts.reduce((s, x) => (n >= x.from ? s + x.offset : s), 0);
};

// Per-series episode-row rulings, applied by EVERY episode writer:
// source-numbering translation first, then community caps, then type
// overrides.
export const filterEpisodeRows = <T extends { number: number; type?: string; air_date?: string | null }>(
  seriesId: string,
  rows: T[],
  space: string,
  opts?: { onAirdateWithheld?: (withheld: AirdateWithheld[]) => void; sourceType?: string | null; ties?: Record<number, RowTies> },
): T[] => {
  const t0 = SOURCE_NUMBERING_SHIFTS[seriesId];
  const t = t0 && (!t0.spaces || t0.spaces.includes(space)) ? t0 : undefined;
  // N11: resort (payload order) → collapse exact duplicates → drop → shifts (lib/rulings/numbering-shifts.ts, pure)
  const translated = t ? applyNumberingShift(t, rows) : applyNumberingShift({ drop: [], shifts: [] }, rows);
  const o = COMMUNITY_COUNT_OVERRIDES[seriesId];
  const capped = o ? translated.filter((r) => r.number <= o.cap) : translated;
  // T27 (T4.3): AFL's `anime_canon` class ('anime-only-canon' in staging, kept
  // there — G51) is not a stored standing; it maps by the series' source kind
  // (original / game → canon, sourced series → filler) BEFORE the T6 rulings,
  // which then win row by row. No sourceType → filler (fail closed).
  const standing = aflAnimeCanonStanding(opts?.sourceType);
  const aflStood = capped.map((r) => ('type' in r && r.type === 'anime-only-canon' ? { ...r, type: standing } : r));
  // T26 (2026-09-05, the adoption sitting): a license is not adoption — a canon /
  // mixed row whose only source tie is an unadopted side_source defaults to
  // FILLER at every write (lib/side-source.ts), BEFORE the T6 pins so a pin still
  // wins row by row. Callers pass the row ties (loadEpisodeTies); a writer that
  // creates rows no annotation names yet passes none and nothing changes.
  const ties = opts?.ties;
  const stood = !ties ? aflStood : aflStood.map((r) => {
    if (!('type' in r) || typeof r.type !== 'string') return r;
    const t = ties[r.number];
    if (!t) return r;
    const s = sideSourceStanding(r.type, t);
    return s === r.type ? r : { ...r, type: s };
  });
  const types = EPISODE_TYPE_OVERRIDES[seriesId];
  const dates = AIR_DATE_OVERRIDES[seriesId]; // G53: ruled air dates re-applied at every write (a ruled NULL is a value)
  const titles = EPISODE_TITLE_OVERRIDES[seriesId]; // G53: a transposition carries the title with the date
  const ruled = !types && !dates && !titles ? stood : stood.map((r) => {
    let out = r;
    if (types?.[r.number] && 'type' in r) out = { ...out, type: types[r.number] };
    if (dates && Object.prototype.hasOwnProperty.call(dates, r.number) && 'air_date' in r) out = { ...out, air_date: dates[r.number] };
    if (titles?.[r.number] && 'title' in r) out = { ...out, title: titles[r.number] };
    return out;
  });
  // G54: after the ruled dates land, a date a year or more out of order
  // against its neighbours is withheld (NULL), never stored (P6)
  const gated = withholdAirdateRegressions(seriesId, ruled);
  if (gated.withheld.length) opts?.onAirdateWithheld?.(gated.withheld);
  return gated.rows;
};

// G54 write-side flag: the withheld dates, filed once per series so the
// confirm queue holds the proposed (wrong) value without a re-scrape.
export async function flagAirdateWithheld(runId: number, seriesKey: string, source: string, withheld: AirdateWithheld[]) {
  await fileFlagOnce(runId, seriesKey, source, 'airdate_withheld', {
    rule: 'G54',
    rows: withheld.map((w) => ({ episode: w.number, withheld: w.date, against: w.against, againstDate: w.againstDate, days: w.days })),
  });
}

export function applyEpisodeFloor(
  seriesId: string,
  row: { aired_episodes?: number | null; total_episodes?: number | null },
  epMax: number,
) {
  if (!epMax) return;
  const aired = row.aired_episodes ?? 0;
  const overshoot = epMax - Math.max(aired, row.total_episodes ?? 0);
  if (overshoot <= 0) return;
  if (overshoot > 2 && !EXTRAS_ADOPTED.has(seriesId)) return; // flag-first: research before adopting
  row.aired_episodes = Math.max(aired, epMax);
  if (row.total_episodes != null) row.total_episodes = Math.max(row.total_episodes, epMax);
}

/** what refreshStitchedVolatile reads for one series: the ranged components' staged media (season order), the row's
 * head media and stored manga id, and its top episode number */
export type StitchedVolatileInput = {
  seriesId: string;
  media: AniListMedia[];
  head: AniListMedia | null;
  mangaAnilistId: number | null;
  /** the row's stored totals: a null derivation is never written over a number (P6) */
  stored: StagedTotals;
  /** the row's source scope (series_scopes), read by readScope */
  scope: ScopeRow | null;
  /** the source status map (SOURCE_STATUS_OVERRIDES when not given): a case gives its own */
  statusOverrides?: Record<string, string>;
  topEpisode: number;
  now: string;
};

/** a chain's airing status from its components' AniList statuses, in this order: any RELEASING airing, any
 * NOT_YET_RELEASED upcoming, any HIATUS hiatus, else finished (read by chain.ts#aggregate and stitchedVolatileUpdate) */
export const chainStatus = (statuses: ReadonlySet<string | null | undefined>): 'airing' | 'upcoming' | 'hiatus' | 'finished' =>
  statuses.has('RELEASING') ? 'airing' : statuses.has('NOT_YET_RELEASED') ? 'upcoming' : statuses.has('HIATUS') ? 'hiatus' : 'finished';

/**
 * The series patch of the volatile refresh, pure (no database): aggregates from the components as staged now, and the
 * source status and the chapter and volume totals from the head (G61). Before 2026-12-15 this path wrote no manga_status and then stamped resolved, so a
 * stored status the staging had moved past was never queued again (Witch Watch and five more stored 'publishing' over a
 * FINISHED or CANCELLED manga, and five of them no totals). Where the lookup cannot tell, the fields are left out, so
 * the stored values stand (P6).
 */
export function stitchedVolatileUpdate(i: StitchedVolatileInput) {
  const { seriesId, media } = i;
  const aired = (m: AniListMedia) => (m.nextAiringEpisode ? m.nextAiringEpisode.episode - 1 : m.episodes ?? 0);
  const statuses = new Set(media.map((m) => m.status));
  const releasing = media.find((m) => m.status === 'RELEASING');
  const weightSum = media.reduce((s, m) => s + m.popularity, 0) || 1;
  const volatile = {
    aired_episodes: media.reduce((s, m) => s + aired(m), 0),
    total_episodes: media.every((m) => m.episodes != null) ? media.reduce((s, m) => s + (m.episodes ?? 0), 0) : null,
  };
  applyEpisodeFloor(seriesId, volatile, i.topEpisode);
  applyCommunityCap(seriesId, volatile);
  const status = chainStatus(statuses);
  // the WINDOW is volatile too (2026-09-04, the fist-of-the-blue-sky 1987 catch): the head's start, the tail's end when
  // finished, P6-windowed — before this, a stitched series' dates were written once at stitch time and never re-derived
  // The head is the row's own media (i.head, G61), the one chain.ts#aggregate takes its start from: the first ranged
  // component is not always it. A ruled episode-0 extra stands first in season order and may have aired after the series
  // (Another's prequel OVA of 2012-05-26 ahead of the TV run of 2012-01-10): read as the head, its day was stored as the
  // series' start and the P6 guard then dropped the true end (four series, found 2026-12-21). No head staged: the first.
  const startDate = fuzzyDate((i.head ?? media[0]).startDate);
  const endDate = status === 'finished' ? windowedEnd(startDate, fuzzyDate(media[media.length - 1].endDate)) : null;
  return {
    ...volatile,
    start_date: startDate,
    end_date: endDate,
    status,
    next_airing_at: releasing?.nextAiringEpisode
      ? new Date(releasing.nextAiringEpisode.airingAt * 1000).toISOString()
      : null,
    popularity: Math.max(...media.map((m) => m.popularity)),
    average_score: Math.round(media.reduce((s, m) => s + (m.averageScore ?? 0) * m.popularity, 0) / weightSum) || null,
    trending: Math.max(...media.map((m) => m.trending ?? 0)) || null,
    ...standingSourceWrite(seriesId, { manga_anilist_id: i.mangaAnilistId, ...i.stored }, i.head, i.scope, i.statusOverrides), // G61: the status and the totals, before the stamp, or the stamp hides the debt
    updated_at: i.now,
  };
}

/** What refreshStitchedVolatile would write for a series, and the components it read: the reads and the pure patch,
 * with no write, so a repair shows its change before it makes it. Null where the writer writes nothing: no ranged
 * component, no row, or no staged media. */
export async function planStitchedVolatile(seriesId: string): Promise<{ patch: ReturnType<typeof stitchedVolatileUpdate>; componentIds: number[] } | null> {
  // order-only components (null episode range — Kizu movies, Psycho-Pass
  // films) hold watch-order positions and NEVER count toward aired/totals
  const comps = await selectAll<{ anilist_id: number; season_order: number }>('series_components', 'anilist_id, season_order', (q) =>
    q.eq('series_id', seriesId).not('episode_start', 'is', null).order('season_order'),
  );
  if (!comps.length) return null;
  const { data: row, error: eRow } = await db.from('series').select('anilist_id, manga_anilist_id, total_chapters, total_volumes').eq('id', seriesId).maybeSingle();
  if (eRow) throw new Error(`refreshStitchedVolatile read (${seriesId}): ${eRow.message}`);
  if (!row) return null;
  const media: AniListMedia[] = [];
  for (const c of comps) {
    const { data } = await db.from('ingest_anilist_media').select('raw').eq('anilist_id', c.anilist_id).maybeSingle();
    if (data) media.push(data.raw as AniListMedia);
  }
  if (!media.length) return null;
  // G61: the head is the row's anilist_id. aggregate stores head.id there and picks the manga from head.relations.edges
  // (resolveSeries: the AFL page's media, whose id it stores), so the head's staged edges are the ones that hold the
  // node manga_anilist_id names. It is usually the first ranged component; read from staging when it is not.
  let head: AniListMedia | null = media.find((m) => m.id === row.anilist_id) ?? null;
  if (!head && row.anilist_id != null) {
    const { data } = await db.from('ingest_anilist_media').select('raw').eq('anilist_id', row.anilist_id).maybeSingle();
    head = (data?.raw as AniListMedia | undefined) ?? null;
  }
  const { data: topEp } = await db
    .from('episodes')
    .select('number')
    .eq('series_id', seriesId)
    .order('number', { ascending: false })
    .limit(1);
  return { patch: stitchedVolatileUpdate({ seriesId, media, head, mangaAnilistId: row.manga_anilist_id, stored: { total_chapters: row.total_chapters, total_volumes: row.total_volumes }, scope: await readScope(seriesId), topEpisode: topEp?.[0]?.number ?? 0, now: new Date().toISOString() }), componentIds: comps.map((c) => c.anilist_id) };
}

export async function refreshStitchedVolatile(seriesId: string) {
  const plan = await planStitchedVolatile(seriesId);
  if (!plan) return;
  const { error } = await db.from('series').update(plan.patch).eq('id', seriesId);
  if (error) throw new Error(`refreshStitchedVolatile write (${seriesId}): ${error.message}`);
  await stampResolved(plan.componentIds); // G58: the volatile fields were derived from these components as staged now
}

/** G61: the totals patch a refresh writer spreads. A field carries the derived total when it is a number, or null when
 * the stored value is empty too; a null is never written over a stored number (P6), and nothing at all where the lookup
 * cannot tell. manga_start_volume and manga_start_chapter are never touched here */
export function totalsWrite(stored: StagedTotals, derived: StagedTotals | undefined): Partial<StagedTotals> {
  if (!derived) return {};
  const out: Partial<StagedTotals> = {};
  for (const f of ['total_chapters', 'total_volumes'] as const) {
    if (derived[f] != null) out[f] = derived[f];
    else if (stored[f] == null) out[f] = null;
  }
  return out;
}

export type StandingRow = { manga_anilist_id: number | null } & StagedTotals;
type StagedHead = { relations?: { edges?: { node: TotalsNode & { status?: string | null } }[] | null } | null } | null | undefined;

/** G61, the one patch of a writer that keeps a row's manga (refreshStitchedVolatile, the stitched branch of resolveSeries,
 * heal-source-status): the source status and the two totals the full resolve would store, read from the row's head */
export const standingSourceWrite = (seriesId: string, row: StandingRow, head: StagedHead, scope: ScopeRow | null | undefined, statusOverrides?: Record<string, string>) => ({
  ...sourceStatusWrite(seriesId, row.manga_anilist_id, head, statusOverrides),
  ...totalsWrite(row, stagedTotals(seriesId, row.manga_anilist_id, head, scope)),
});

export type StagedTotalsRow = { id: string; anilist_id: number | null } & StandingRow;
export type StagedTotalsDrift = { id: string; field: 'total_chapters' | 'total_volumes'; stored: number | null; staged: number | null };

/** G61: every stored total the writer's patch (totalsWrite) would change — what heal-source-status prints and writes and
 * source_totals_drift lists, each field judged on its own */
export function stagedTotalsDrift(
  rows: StagedTotalsRow[],
  headOf: (anilistId: number | null) => StagedHead,
  scopeOf: (seriesId: string) => ScopeRow | null | undefined,
): StagedTotalsDrift[] {
  const out: StagedTotalsDrift[] = [];
  for (const r of rows) {
    const patch = totalsWrite(r, stagedTotals(r.id, r.manga_anilist_id, headOf(r.anilist_id), scopeOf(r.id)));
    for (const field of ['total_chapters', 'total_volumes'] as const) {
      if (field in patch && patch[field] !== (r[field] ?? null)) out.push({ id: r.id, field, stored: r[field] ?? null, staged: patch[field] ?? null });
    }
  }
  return out;
}

// The identity registry (data-pipeline.md): external ids map INTO our id.
// A different series already holding the id is a hard error — the exact
// cross-source mixup the registry exists to prevent.
export async function registerIds(
  seriesId: string,
  ids: Record<string, string | number | null | undefined>,
) {
  for (const [source, val] of Object.entries(ids)) {
    if (val == null) continue;
    const external_id = String(val);
    const { error } = await db.from('series_external_ids').insert({ series_id: seriesId, source, external_id });
    if (!error) continue;
    if (error.code !== '23505') throw new Error(`registerIds(${seriesId}/${source}): ${error.message}`);
    const { data: existing } = await db
      .from('series_external_ids')
      .select('series_id, external_id')
      .eq('source', source)
      .eq('external_id', external_id)
      .maybeSingle();
    if (existing && existing.series_id !== seriesId) {
      throw new Error(
        `ID COLLISION: ${source}:${external_id} already maps to "${existing.series_id}", refused for "${seriesId}"`,
      );
    }
    if (!existing) {
      // (series_id, source) unique hit: this series' id for the source changed
      await db
        .from('series_external_ids')
        .update({ external_id })
        .eq('series_id', seriesId)
        .eq('source', source);
    }
  }
}

const STOP = new Set(['the', 'a', 'an', 'of', 'on', 'in', 'to', 'and', 'no', 'wa', 'ga']);
const titleTokens = (s: string) =>
  new Set(
    decodeSlug(s)
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[^a-z0-9]+/g, ' ')
      .split(' ')
      .filter((w) => w && !STOP.has(w)),
  );

// Loose match: enough shared tokens that this is plausibly the same show.
export function titlesAgree(a: string, b: string): boolean {
  const ta = titleTokens(a);
  const tb = titleTokens(b);
  if (!ta.size || !tb.size) return true;
  let hit = 0;
  for (const w of ta) if (tb.has(w)) hit++;
  return hit / Math.min(ta.size, tb.size) >= 0.5;
}

/**
 * G9 (amended 2026-09-07 — the stuck rotation; the cadence is G47): a fetch that staged NOTHING still happened. refresh-afl takes the 20
 * ACTIVE pages with the oldest fetched_at each hour; before this, only a 304 (the edge) or a content change (the upsert
 * below) moved fetched_at, so a page answering 200 with the same hash — or held by a flag — kept its old timestamp,
 * led the queue again next hour, and the SAME twenty pages were refetched every hour from 2026-08-28 while 306 active
 * pages sat at 2026-08-22 (the counters read fetched 20 / unchanged 17 / flagged 3 / changed 0 every run). changed_at
 * is the content clock and is untouched here; fetched_at is the rotation clock and moves on every fetch.
 */
async function touchAflFetched(slug: string, meta: { etag?: string | null; lastModified?: string | null }): Promise<void> {
  const { error } = await db
    .from('ingest_afl_shows')
    .update({ fetched_at: new Date().toISOString(), etag: meta.etag ?? null, last_modified: meta.lastModified ?? null })
    .eq('slug', slug);
  if (error) throw new Error(`stageAfl touch (${slug}): ${error.message}`);
}

export async function stageAfl(
  runId: number,
  slug: string,
  page: AflShowPage,
  meta: { etag: string | null; lastModified: string | null; expectedTitle?: string },
): Promise<StageOutcome> {
  // AFL alias corruption, two forms (both real, 2026-08-22): the URL serves
  // another show's page. Episode links betray it when the node kept its true
  // alias; when Drupal swapped the primary alias the links lie too, and only
  // the index-anchor title exposes it. Never stage another show's data.
  const aliasMismatch = page.canonicalSlug && decodeSlug(page.canonicalSlug) !== decodeSlug(slug);
  const titleMismatch = meta.expectedTitle && !titlesAgree(meta.expectedTitle, page.title);
  if (aliasMismatch || titleMismatch) {
    await fileFlagOnce(runId, slug, 'afl', 'parse_integrity', {
      aliasServes: page.canonicalSlug,
      servedTitle: page.title,
      expectedTitle: meta.expectedTitle ?? null,
    });
    await touchAflFetched(slug, meta); // the fetch happened; the hold is a flag, not a reason to lead the queue again next hour
    return 'held';
  }

  const raw = { title: page.title, episodes: page.episodes, quickList: page.quickList };
  const hash = contentHash(raw);

  const { data: prev, error: readErr } = await db
    .from('ingest_afl_shows')
    .select('raw, content_hash')
    .eq('slug', slug)
    .maybeSingle();
  if (readErr) throw new Error(`stageAfl read (${slug}): ${readErr.message}`);

  if (prev?.content_hash === hash) {
    await touchAflFetched(slug, meta);
    return 'unchanged';
  }

  if (prev) {
    const oldTypes = new Map(
      (prev.raw as { episodes: { number: number; type: string }[] }).episodes.map((e) => [e.number, e.type]),
    );
    const changedTypes = page.episodes.filter(
      (e) => oldTypes.has(e.number) && oldTypes.get(e.number) !== e.type,
    ).length;
    if (oldTypes.size > 0 && changedTypes / oldTypes.size > LARGE_DIFF_RATIO) {
      await fileFlag(runId, slug, 'afl', 'large_diff', {
        changedTypes,
        previousCount: oldTypes.size,
        proposed: raw,
      });
      await touchAflFetched(slug, meta); // the fetch happened; the hold is a flag, not a reason to lead the queue again next hour
    return 'held';
    }
  }

  const { error } = await db.from('ingest_afl_shows').upsert({
    slug,
    raw,
    content_hash: hash,
    etag: meta.etag,
    last_modified: meta.lastModified,
    fetched_at: new Date().toISOString(),
    changed_at: new Date().toISOString(),
  });
  if (error) throw new Error(`stageAfl write (${slug}): ${error.message}`);
  return 'changed';
}

/** G58: the structural hash — the one change decision every AniList writer uses (the edge, anilist-restage). */
export const aniListHash = (media: AniListMedia): string => contentHash(aniListStructural(media));

export async function stageAniList(media: AniListMedia): Promise<StageOutcome> {
  const hash = aniListHash(media);
  const { data: prev, error: readErr } = await db
    .from('ingest_anilist_media')
    .select('content_hash')
    .eq('anilist_id', media.id)
    .maybeSingle();
  if (readErr) throw new Error(`stageAniList read (${media.id}): ${readErr.message}`);
  if (prev?.content_hash === hash) {
    // structure unchanged: the raw still refreshes (metrics, cover, next-airing pointer for readers of staging), changed_at does not
    await db.from('ingest_anilist_media').update({ raw: media, fetched_at: new Date().toISOString() }).eq('anilist_id', media.id);
    return 'unchanged';
  }
  const { error } = await db.from('ingest_anilist_media').upsert({
    anilist_id: media.id,
    raw: media,
    content_hash: hash,
    fetched_at: new Date().toISOString(),
    changed_at: new Date().toISOString(),
  });
  if (error) throw new Error(`stageAniList write (${media.id}): ${error.message}`);
  return 'changed';
}

/**
 * G58 (amended 2026-09-06): the series row was just DERIVED from these media as staged now —
 * copy content_hash → resolved_hash and stamp resolved_at. Only the resolvers call this
 * (resolveSeries for the head it read, refreshStitchedVolatile for the ranged components),
 * so a restage that stages without resolving leaves content_hash ≠ resolved_hash — the
 * RESOLVE DEBT the refresh loop clears (lib/anilist-refresh.ts) and anilist_resolve_debt lists.
 */
export async function stampResolved(ids: number[]): Promise<void> {
  if (!ids.length) return;
  const rows = await selectAll<{ anilist_id: number; content_hash: string | null }>('ingest_anilist_media', 'anilist_id, content_hash', (q) => q.in('anilist_id', ids).order('anilist_id')); // P32: a paged walk is ordered
  const now = new Date().toISOString();
  for (const r of rows) {
    const { error } = await db.from('ingest_anilist_media').update({ resolved_hash: r.content_hash, resolved_at: now }).eq('anilist_id', r.anilist_id);
    if (error) throw new Error(`stampResolved (${r.anilist_id}): ${error.message}`);
  }
}

/**
 * G58 (amended 2026-12-19, RM99): the one writer of a HOLD. A hold is a fact about one call of resolveSeries(slug), so
 * it is recorded by that slug in a table of its own (ingest_resolve_holds), never on the shared media row: another
 * series' resolve cannot erase it, and it exempts from anilist_resolve_debt only the series carrying that slug, while
 * held_at stays within two days (lib/anilist-refresh.ts#holdStands). Every held resolve renews it.
 */
export async function stampHeld(slug: string, reason: ResolveHold): Promise<void> {
  const { error } = await db.from('ingest_resolve_holds').upsert({ afl_slug: slug, reason, held_at: new Date().toISOString() }, { onConflict: 'afl_slug' }); // first_held_at is never written: a new row takes its default, a renewal keeps it
  if (error) throw new Error(`stampHeld (${slug}): ${error.message}`);
}

/** G58 (RM99): a resolve of this slug ran to its end — its hold, if any, ends. Only resolveSeries calls this. */
export async function clearHeld(slug: string): Promise<void> {
  const { error } = await db.from('ingest_resolve_holds').delete().eq('afl_slug', slug);
  if (error) throw new Error(`clearHeld (${slug}): ${error.message}`);
}

/** G58 (RM99): the AFL refresh has on file why this slug's page is not staged — an OPEN afl parse_integrity flag whose
 * detail names the page the site serves at that address instead (lib/resolve.ts#stageAfl files it) */
async function aliasServedOnFile(slug: string): Promise<boolean> {
  // paged and ordered (P32): one slug's open flags are few, and the read is held to the server's count all the same
  const flags = await selectAll<{ detail: Record<string, unknown> | null }>('ingest_flags', 'detail', (q) => q.eq('series_key', slug).eq('source', 'afl').eq('kind', 'parse_integrity').eq('status', 'open').order('id'));
  return flags.some((f) => f.detail?.aliasServes != null);
}

export const STATUS_MAP: Record<string, string> = {
  RELEASING: 'airing',
  FINISHED: 'finished',
  HIATUS: 'hiatus',
  NOT_YET_RELEASED: 'upcoming',
  CANCELLED: 'finished',
};

// T22 vocabulary lives with the source registry (pure, shared with the app);
// re-exported here so existing writers keep their import.
export { MANGA_STATUS_MAP, mangaStatusFor, mangaStatusOf } from './rulings/source-kinds';

// T25 (T4.1): source_type is DERIVED by the registry — AniList source × the
// picked manga node's country × SOURCE_TYPE_OVERRIDES — and fails closed
// (null + flag) on anything unregistered. chain.ts#aggregate calls the same
// function (the T2 unification, no values invented outside the registry).
export function sourceType(seriesId: string, media: AniListMedia, mangaNode: AniListMedia['relations']['edges'][number]['node'] | null | undefined) {
  return deriveSourceKind(seriesId, {
    source: media.source,
    mangaCountry: mangaNode ? mangaNode.countryOfOrigin : null,
    hasMangaEdge: !!mangaNode,
  });
}

export function fuzzyDate(d: { year: number | null; month: number | null; day: number | null }): string | null {
  // Display only uses years; month/day default to 1 when AniList omits them.
  if (!d.year) return null;
  return `${d.year}-${String(d.month ?? 1).padStart(2, '0')}-${String(d.day ?? 1).padStart(2, '0')}`;
}

// The source manga: ADAPTATION edge, format MANGA, most popular on ties —
// or, on a series whose link is a RULING (I40: a parallel telling has no
// ADAPTATION edge), the ruled node. The node always comes from staging.
export function pickManga(media: AniListMedia, seriesId?: string | null) {
  return pickMangaNode(media.relations.edges, seriesId);
}

// A season of natural lag between AFL's classified count and AniList's aired
// count is noise; more than that deserves eyes. Informational — resolve proceeds.
const COUNT_MISMATCH_THRESHOLD = 12;

export async function resolveSeries(runId: number, slug: string): Promise<{ episodes: number; flagged: boolean; held?: ResolveHold }> {
  const [{ data: afl, error: e1 }, { data: map, error: e2 }] = await Promise.all([
    db.from('ingest_afl_shows').select('raw').eq('slug', slug).maybeSingle(),
    db.from('source_map').select('anilist_id, mal_id').eq('afl_slug', slug).maybeSingle(),
  ]);
  if (e1 || e2) throw new Error(`resolve read (${slug}): ${(e1 ?? e2)!.message}`);
  if (!map?.anilist_id) throw new Error(`resolve (${slug}): no source_map row`);
  // G58 (RM99): no staged page is a HOLD only where the AFL refresh has on file that the site serves another show's
  // page at this address (stageAfl rightly stages none: cells-work-code-black, ranking-kings); a staging row lost any
  // other way stays an error, every day, as before
  if (!afl) {
    if (!(await aliasServedOnFile(slug))) throw new Error(`resolve (${slug}): no staged AFL page`);
    await stampHeld(slug, 'page_alias');
    return { episodes: 0, flagged: true, held: 'page_alias' };
  }

  const { data: alRow, error: e3 } = await db
    .from('ingest_anilist_media')
    .select('raw')
    .eq('anilist_id', map.anilist_id)
    .maybeSingle();
  if (e3) throw new Error(`resolve read anilist (${slug}): ${e3.message}`);
  if (!alRow) throw new Error(`resolve (${slug}): AniList ${map.anilist_id} not staged`);

  const media = alRow.raw as AniListMedia;
  const page = afl.raw as AflShowPage;

  // A show AFL hasn't classified yet has nothing for us to map — hold rather
  // than publish an empty instrument.
  if (page.episodes.length === 0) {
    await fileFlagOnce(runId, slug, 'resolve', 'parse_integrity', { empty: true });
    await stampHeld(slug, 'empty_page'); // G58 (RM99): a hold, recorded
    return { episodes: 0, flagged: true, held: 'empty_page' };
  }

  // I44 IDENTITY FIRST (2026-09-05, discovery step 3): a series that already OWNS
  // this AniList id in the registry (seeded / AFG-only — no afl_slug yet) is found
  // BEFORE any slug is minted, and the page ADOPTS it behind the span gate
  // (lib/adoption.ts); a held adoption writes nothing. Before this the slug-only
  // lookup below minted a second series and registerIds threw ID COLLISION.
  const adoption = await adoptByIdentity(runId, slug, map.anilist_id, page.episodes.reduce((m, e) => Math.max(m, e.number), 0));
  if (adoption === 'held') {
    await stampHeld(slug, 'adoption_held'); // G58 (RM99): a hold, recorded
    return { episodes: 0, flagged: true, held: 'adoption_held' };
  }

  // A STITCHED series (multiple components) is owned by the stitcher — a
  // plain resolve would collapse it back to one season. Refresh only the
  // episode rows (AFL's data) and leave the aggregate to the next stitch run.
  const { data: existing } = await db.from('series').select('id, source_type, anilist_id, manga_anilist_id, total_chapters, total_volumes').eq('afl_slug', slug).maybeSingle();
  if (existing) {
    const { count: compCount } = await db
      .from('series_components')
      .select('*', { count: 'exact', head: true })
      .eq('series_id', existing.id);
    if ((compCount ?? 0) > 1) {
      // MERGE, not full replace: AFL owns only its own numbering range —
      // rows beyond it (AFG-filled tails, curated specials) must survive a
      // page refresh. The boundary uses the TRANSLATED max: AFL's numbering
      // can sit +N of ours past an order-only insert (Ryuusui), and
      // deleting to the source-space max would eat rows the translation
      // doesn't refill.
      let stitchedWithheld: AirdateWithheld[] = [];
      const stitchedTies = await loadEpisodeTies(existing.id); // T26: the side_source default needs the row ties
      const stitchedRows = filterEpisodeRows(
        existing.id,
        page.episodes.map((e) => ({
          series_id: existing.id,
          number: e.number,
          title: e.title,
          type: e.type,
          air_date: e.airDate,
        })),
        'afl',
        { onAirdateWithheld: (w) => (stitchedWithheld = w), sourceType: existing.source_type, ties: stitchedTies },
      );
      if (stitchedWithheld.length) await flagAirdateWithheld(runId, slug, 'afl', stitchedWithheld);
      // G57 (2026-08-28): upsert AFL's rows stamped minted_by = 'afl' (re-stamping
      // in place any number another writer minted), then delete ONLY AFL's own
      // stale rows up to the translated max — a row another writer minted inside
      // the range (5D's wiki-backfilled 145; the stitched blocks) survives. The
      // STALE-ZONE healing (Sean 2026-08-23: pre-translation leftovers wearing
      // shifted titles above the translated max) is the same rule with the
      // ceiling at the source max — still only AFL's own rows.
      const ourPageMax = stitchedRows.reduce((m, e) => Math.max(m, e.number), 0);
      const srcMax = translatedMax(existing.id, page.episodes, 'afl', SOURCE_NUMBERING_SHIFTS);
      await syncMintedRows(existing.id, stitchedRows, 'afl', Math.max(ourPageMax, srcMax));
      // G61: the source status and the totals from the row's head (its anilist_id: the media aggregate picked the manga
      // from, whose staged edges hold the node manga_anilist_id names), before the stamp; the AFL page's media when it is
      // the head
      let stitchedHead: AniListMedia | null = existing.anilist_id === media.id ? media : null;
      if (!stitchedHead && existing.anilist_id != null) {
        const { data: h, error: eh } = await db.from('ingest_anilist_media').select('raw').eq('anilist_id', existing.anilist_id).maybeSingle();
        if (eh) throw new Error(`resolve read head (${slug}): ${eh.message}`);
        stitchedHead = (h?.raw as AniListMedia | undefined) ?? null;
      }
      const { error: eu } = await db
        .from('series')
        .update({ ...standingSourceWrite(existing.id, existing, stitchedHead, await readScope(existing.id)), updated_at: new Date().toISOString() })
        .eq('id', existing.id);
      if (eu) throw new Error(`series update (${slug}): ${eu.message}`);
      await stampResolved([map.anilist_id]); // G58: the rows were derived from the head as staged now
      await clearHeld(slug); // RM99: the resolve ran to its end
      return { episodes: stitchedRows.length, flagged: false };
    }
  }

  // Canonical id is OUR slug: once assigned to this afl_slug it is stable
  // (app identity survives AFL renames); new series slugify their title, with
  // year → anilist id as collision tiebreakers.
  const { data: prior } = await db.from('series').select('id').eq('afl_slug', slug).maybeSingle();
  let id = prior?.id ?? null;
  if (!id) {
    const base = slugify(media.title.english ?? media.title.romaji ?? page.title);
    for (const candidate of [base, `${base}-${media.startDate.year ?? ''}`, `${base}-${media.id}`]) {
      const clean = candidate.replace(/-$/, '');
      const { data: clash } = await db.from('series').select('afl_slug').eq('id', clean).maybeSingle();
      if (!clash || clash.afl_slug === slug) {
        id = clean;
        break;
      }
    }
    if (!id) throw new Error(`resolve (${slug}): could not assign id`);
  }

  // AniList's ADAPTATION edge is DIRECTIONLESS: on an anime-original show
  // (source=ORIGINAL) the linked manga is an adaptation OF the anime, not
  // source material — never attach it (Evangelion/Madoka class, 2026-08-23).
  // I40 (2026-08-28): a parallel series' link is a ruling keyed by OUR id
  // (dragon-ball-super → 86508, an ALTERNATIVE edge) — hence after the id.
  const mangaEdge = pickManga(media, id);
  const manga = media.source === 'ORIGINAL' ? null : mangaEdge;

  // the AFL max IN OUR SPACE (N11 translation first — the raw page max floored 5D's back to 155 on every re-resolve, undoing the ruled 154; 2026-08-28)
  const aflMax = translatedMax(id, page.episodes, 'afl', SOURCE_NUMBERING_SHIFTS);
  const anilistAired = media.nextAiringEpisode
    ? media.nextAiringEpisode.episode - 1
    : media.episodes ?? aflMax;

  // Sparse-classification hold (2026-08-22): some AFL pages were never fully
  // classified by the community (Kinnikuman: 4 of 137). A FINISHED show with
  // under 60% coverage publishes a misleading strip — hold it; it returns
  // automatically once AFL classification grows past the bar.
  if (
    media.status !== 'RELEASING' &&
    media.episodes != null &&
    page.episodes.length < media.episodes * 0.6
  ) {
    await fileFlagOnce(runId, slug, 'resolve', 'count_mismatch', {
      sparse: true,
      aflClassified: page.episodes.length,
      anilistTotal: media.episodes,
    });
    await stampHeld(slug, 'sparse_classification'); // G58 (RM99): a hold, recorded
    return { episodes: 0, flagged: true, held: 'sparse_classification' };
  }

  let flagged = false;
  if (Math.abs(anilistAired - aflMax) > COUNT_MISMATCH_THRESHOLD) {
    await fileFlag(runId, slug, 'resolve', 'count_mismatch', {
      aflClassified: aflMax,
      anilistAired,
    });
    flagged = true;
  }

  // T25: source kind from the registry; fail closed — an unregistered
  // AniList source / country is a ruling (flag), never a default
  const derived = sourceType(id, media, mangaEdge);
  if (!derived.value) {
    await fileFlagOnce(runId, slug, 'resolve', 'source_kind_unknown', { anilistSource: media.source, mangaCountry: mangaEdge?.countryOfOrigin ?? null, reason: derived.reason });
  }
  const series = {
    id,
    afl_slug: slug,
    anilist_id: media.id,
    mal_id: media.idMal,
    title: media.title.english ?? media.title.romaji ?? page.title,
    title_english: media.title.english,
    title_native: media.title.native,
    ...namesAndOrigins(media, manga?.id ?? null), // RM59: the romanized title and both origins
    synonyms: media.synonyms,
    short_names: shortNamesOf(media.synonyms), // RM60
    cover_url: media.coverImage.extraLarge,
    cover_color: media.coverImage.color,
    banner_url: media.bannerImage,
    format: media.format,
    status: STATUS_MAP[media.status] ?? 'finished',
    source_type: derived.value,
    source_relation: deriveSourceRelation(id, seriesHasSource(derived.value)), // I40
    start_date: fuzzyDate(media.startDate),
    end_date: windowedEnd(fuzzyDate(media.startDate), fuzzyDate(media.endDate)), // P6 window guard
    season: media.season,
    season_year: media.seasonYear,
    total_episodes: media.episodes,
    aired_episodes: anilistAired,
    next_airing_at: media.nextAiringEpisode
      ? new Date(media.nextAiringEpisode.airingAt * 1000).toISOString()
      : null,
    duration_min: media.duration,
    average_score: media.averageScore,
    mean_score: media.meanScore,
    popularity: media.popularity,
    favourites: media.favourites,
    trending: media.trending,
    genres: media.genres,
    tags: media.tags,
    studios: media.studios.nodes.map((s) => s.name),
    is_adult: media.isAdult,
    synopsis_html: media.description,
    external_links: media.externalLinks,
    manga_anilist_id: manga?.id ?? null,
    manga_status: mangaStatusFor(id, manga), // RM79: a ruled source status holds over AniList's (the gate)
    ...(await (async () => {
      const scoped = await applyScope(id, {
        total_volumes: manga?.volumes ?? null,
        total_chapters: manga?.chapters ?? null,
        manga_start_volume: null,
        manga_start_chapter: null,
      });
      return { ...scoped, ...ruledChapterSpace(id, scoped) }; // N35: a ruled chapter space wins
    })()),
    search_text: searchTextFor(
      [media.title.english, media.title.romaji, media.title.native, page.title],
      media.synonyms,
    ),
    updated_at: new Date().toISOString(),
  };
  applyEpisodeFloor(id, series, aflMax);
  applyCommunityCap(id, series);

  const { error: e4 } = await db.from('series').upsert(series);
  if (e4) throw new Error(`series upsert (${slug}): ${e4.message}`);
  await registerIds(id, { anilist: media.id, mal: media.idMal, afl: slug });

  // MERGE within AFL's own numbering range (staging writes already passed
  // the hash/large-diff gates); rows beyond aflMax — AFG tails, curated
  // specials — survive. Community-count caps drop rows the consensus does
  // not number (Psycho-Pass 42-44).
  let withheld: AirdateWithheld[] = [];
  const ties = await loadEpisodeTies(id); // T26: the side_source default needs the row ties
  const rows = filterEpisodeRows(id, page.episodes.map((e) => ({
    series_id: id,
    number: e.number,
    title: e.title,
    type: e.type,
    air_date: e.airDate,
  })), 'afl', { onAirdateWithheld: (w) => (withheld = w), sourceType: derived.value, ties });
  if (withheld.length) await flagAirdateWithheld(runId, slug, 'afl', withheld);
  // translated-max boundary (see the stitched-guard note): never delete past
  // what the translated rows refill
  const ourMax = rows.reduce((m, e) => Math.max(m, e.number), 0) || aflMax;
  // G57: upsert + re-stamp, then delete only AFL's own stale rows ≤ max(ourMax, aflMax) — never a foreign writer's row (see the stitched-guard note)
  await syncMintedRows(id, rows, 'afl', Math.max(ourMax, aflMax));

  // Baseline component row — kept in step by every resolve; the stitcher
  // replaces these with full chains for multi-season series. The SPAN comes
  // from the one planner (I39 / P2): a ruled span override (outlaw-star's
  // 1-26 over AniList's 24) must survive every re-resolve. Writing AniList's
  // raw count here bypassed the planner, so each AniList refresh re-broke
  // the ruling (ruling_violation 1, caught 2026-09-02 — the P5 class of the
  // §12.94 call-site catch; system-census now lists component writers).
  const planned = planComponents(id, [{ id: media.id, aired: anilistAired, label: media.title.romaji, kind: 'season', closed: media.episodes != null || !!media.nextAiringEpisode }]).find((r) => r.anilist_id === media.id)!;
  const { error: e7 } = await db.from('series_components').upsert({
    series_id: id,
    anilist_id: media.id,
    season_order: 1,
    episode_start: planned.episode_start,
    episode_end: planned.episode_end,
    afl_slug: slug,
    afl_offset: 0,
  });
  if (e7) throw new Error(`component (${slug}): ${e7.message}`);

  await stampResolved([map.anilist_id]); // G58: the row was derived from the head as staged now
  await clearHeld(slug); // RM99: the resolve ran to its end
  return { episodes: rows.length, flagged };
}

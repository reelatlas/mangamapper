// G32 gate 0 — MU's labelled coverage segments, proven on the seven batch-20
// wave-1 refusals (2026-08-27) and on season-split controls that must keep
// today's behaviour. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { bestLatestKnown, muCoverageChapterMax } from './mu-latest';
import { parseCoverageAll, parseCoverageSegments, pickEntrySegments, segmentIsEntry } from './mu-coverage';

const pick = (text: string, w: { airedEpisodes: number; startYear?: number | null; endYear?: number | null }) => {
  const p = pickEntrySegments(parseCoverageSegments(text), w);
  return { chosen: p.chosen.map((x) => x.chapter), foreign: p.foreign.map((x) => x.chapter), ep: p.chosen.find((x) => x.explicitEp != null)?.explicitEp ?? null };
};

describe('parseCoverageSegments', () => {
  it('splits on " / " and keeps the label and an explicit EP per segment', () => {
    const s = parseCoverageSegments('Vol 23, Chap 273 (1983 EP 119) Some differences / Vol 36, Chap 387 (Scramble for the Throne) / Vol 45, Chap 465 (Perfect Origin S2)');
    expect(s.map((x) => [x.chapter, x.label, x.explicitEp])).toEqual([[273, '1983 EP 119', 119], [387, 'Scramble for the Throne', null], [465, 'Perfect Origin S2', null]]);
  });
  it('drops a segment without a pair (TBA) and reads "Vol 36 Chap 315" without the comma', () => {
    expect(parseCoverageSegments('Vol 4, Chap 25 (S1) / Vol 5, Chap 38 (Movie 3) / TBA').length).toBe(2);
    expect(parseCoverageSegments('Vol 31, Chap 264 (S4) / Vol 36 Chap 315 (S5)').map((x) => x.chapter)).toEqual([264, 315]);
  });
});

describe('pickEntrySegments — the seven refusals', () => {
  it('slam-dunk: the TV segment wins over the film', () => {
    expect(pick('Vol 22, Chap 197 (TV) / Vol 31, Chap 276 (The First Slam Dunk) Abridged and different with an original epilogue', { airedEpisodes: 101, startYear: 1993, endYear: 1996 }).chosen).toEqual([197]);
  });
  it('kinnikuman: the explicit EP 119 segment wins; the unlisted sequels are foreign', () => {
    const k = pick('Vol 23, Chap 273 (1983 EP 119) Some differences / Vol 36, Chap 387 (Scramble for the Throne) / Vol 45, Chap 465 (Perfect Origin S2)', { airedEpisodes: 137, startYear: 1983, endYear: 1986 });
    expect(k.chosen).toEqual([273]); expect(k.ep).toBe(119);
  });
  it('hellsing: the (2001) segment is the TV series; (Ultimate) is foreign', () => {
    expect(pick('Vol 2, Chap 12 (2001) / Vol 10, Chap 95 (Ultimate) Skips most of Chap 2', { airedEpisodes: 13, startYear: 2001, endYear: 2002 })).toEqual({ chosen: [12], foreign: [95], ep: null });
  });
  it('gantz: (TV) wins; (Gantz:O) is a named other work', () => {
    const g = pick('Vol 8, Chap 91 (TV) Original Ending Ep 22-26 / Vol 25, Chap 280 (Gantz:O) Some differences', { airedEpisodes: 26, startYear: 2004, endYear: 2004 });
    expect(g.chosen).toEqual([91]); expect(g.ep).toBeNull();
  });
  it('single-segment strings (gto, zatch-bell, toriko) are untouched', () => {
    for (const t of ['Vol 13, Chap 106 Original Ending in EP 42-43, Skips chapters', 'Vol 22, Chap 212 (Original Ending EP 139-150)', 'Vol 29, Chap 263 (with some differences)']) {
      const p = pickEntrySegments(parseCoverageSegments(t), { airedEpisodes: 150 });
      expect(p.chosen.length).toBe(1); expect(p.reason).toBe('single segment');
    }
  });
});

describe('pickEntrySegments — controls that keep today\'s behaviour', () => {
  it('season splits on a whole-run entry: every segment is this entry\'s → the caller still takes the max', () => {
    expect(pick('Vol 7, Chap 50 (S1) / Vol 12, Chap 102 (S2) / Vol 20, Chap 167 (S3) / Vol 25, Chap 214 (S4) / Vol 29, Chap 255 (S5)', { airedEpisodes: 120, startYear: 2016, endYear: 2024 }).chosen).toEqual([50, 102, 167, 214, 255]);
    expect(pick('Vol 6, Chap 46 (S1P1) / Vol 13, Chap 113 (S1P2)', { airedEpisodes: 24, startYear: 2020 }).chosen).toEqual([46, 113]);
  });
  it('a (Movie) / (OVA) segment among seasons is foreign; the seasons stay', () => {
    expect(pick('Vol 4, Chap 25 (S1) / Vol 5, Chap 38 (Movie 3) / Vol 10, Chap 60 (S2) / TBA', { airedEpisodes: 24, startYear: 2019 })).toEqual({ chosen: [25, 60], foreign: [38], ep: null });
    expect(pick('Vol 30, Chap 269 (S1) / Vol 35, Chap 314 (Film + OVA) / Vol 44, Chap 398 (S2)', { airedEpisodes: 50, startYear: 2013 }).foreign).toEqual([314]);
  });
  it('year labels: the 2011 hunter x hunter takes (2011), not the 1999 series\' segments; berserk 1997 takes (1997), not (Golden Age Arc) or (2017)', () => {
    expect(pick('Vol 1, Chap 2 (1998) / Vol 18, Chap 185 Page 11 (1999 Greed Island Final) / Vol 32, Chap 339 (2011) Phantom Rouge Movie includes Vol 0', { airedEpisodes: 148, startYear: 2011, endYear: 2014 })).toEqual({ chosen: [339], foreign: [2, 185], ep: null });
    const b = pick('Vol 13, Chap 87 Page 15 (1997) / Vol 13, Chap 91 (Golden Age Arc) / Vol 29, Chap 249 (2017) All change/skip material', { airedEpisodes: 25, startYear: 1997, endYear: 1998 });
    expect(b.chosen).toEqual([87]); expect(b.foreign).toEqual([249]); // the bare title 'Golden Age Arc' is undecidable, not foreign — it simply is not chosen
  });
  it('bleach: ") /Vol" (no space before the slash) still splits; "(Bleach)" and "(TYBW P4)" carry no entry marker → UNRESOLVED, today\'s pin kept (batch 20 wave 2 verifier)', () => {
    const segs = parseCoverageSegments('Vol 54, Chap 479 (Bleach) /Vol 74, Chap 705 (TYBW P4)');
    expect(segs.map((x) => x.chapter)).toEqual([479, 705]);
    const p = pickEntrySegments(segs, { airedEpisodes: 366, startYear: 2004, endYear: 2012 });
    expect(p.chosen.map((x) => x.chapter)).toEqual([479, 705]);
    expect(p.unresolved).toBe(true);
  });
  it('no entry marker anywhere → UNRESOLVED: every segment kept (today\'s max) and the series listed, never refused', () => {
    const p = pickEntrySegments(parseCoverageSegments('Vol 16, Chap 194 (Dragon Ball) / Vol 42, Chap 519 (DBZ/Kai)'), { airedEpisodes: 291, startYear: 1989, endYear: 1996 });
    expect(p.unresolved).toBe(true); expect(p.chosen.map((x) => x.chapter)).toEqual([194, 519]);
    expect(segmentIsEntry({ volume: 2, chapter: 12, label: '2001', explicitEp: null }, { airedEpisodes: 13 })).toBeNull();
  });
  it('markers anywhere in the label: "S1+OVA", "E13", "TV Special", a year off by one ("1983 S1" for a 1984 run)', () => {
    expect(pick('Vol 4, Chap 12 (S1+OVA) / Vol 11, Chap 41 (S2+OVA) Skip Chap 40', { airedEpisodes: 25, startYear: 2014, endYear: 2015 }).chosen).toEqual([12, 41]);
    expect(pick('Vol 7, Chap 108 (E13) / Vol 15 , Chap 222 (Kanketsu-hen OVA 4) Heavily abridged', { airedEpisodes: 17, startYear: 2016, endYear: 2018 })).toEqual({ chosen: [108], foreign: [222], ep: null });
    expect(pick('Vol 1, Chap 0 (TV Special) / Vol 1, Chap 4 (Movie)', { airedEpisodes: 3, startYear: 2020, endYear: 2020 })).toEqual({ chosen: [0], foreign: [4], ep: null });
    expect(pick('Vol 16, Chap 136 (1983 S1) / Vol 24, Chap 210 (1983 S2) / Vol 9, Chap 72 (1986 Movie) Heavily abridged', { airedEpisodes: 152, startYear: 1984, endYear: 1988 })).toEqual({ chosen: [136, 210, 72], foreign: [], ep: null });
  });
  it('parseCoverageAll still reads a single pair with its EP; a ranged "EP 42-43" (a filler block) is not a pin episode', () => {
    expect(parseCoverageAll('Vol 23, Chap 273 (1983 EP 119)')).toEqual({ pairs: [{ volume: 23, chapter: 273 }], explicitEp: 119 });
    expect(parseCoverageAll('Vol 13, Chap 106 Original Ending in EP 42-43, Skips chapters').explicitEp).toBeNull();
  });
});

// wave 6 (2026-08-28): the mf-ghost S3 lesson — season-numbered segments
// beyond the entry's own season count are another entry's; a stitched
// whole-run entry keeps its seasons (shy).
import { parseCoverageSegments as pcs, pickEntrySegments as pes } from './mu-coverage';
describe('G32 gate 0 — season-scoped entries (wave 6)', () => {
  const MF = 'Vol 5, Chap 56 (S1) / Vol 10, Chap 116 (S2) / Vol 17, Chap 194 (S3)';
  it('a single-season entry claims only its own season segment', () => {
    const picked = pes(pcs(MF), { airedEpisodes: 12, startYear: 2023, endYear: 2023, seasonCount: 1 });
    expect(picked.unresolved).toBe(false);
    expect(picked.chosen.map((x) => x.chapter)).toEqual([56]);
    expect(picked.foreign.map((x) => x.chapter).sort()).toEqual([116, 194]);
  });
  it('a stitched two-season entry keeps S1+S2 and takes the S2 endpoint', () => {
    const SHY = 'Vol 4, Chap 30 (S1) / Vol 9, Chap 74 (S2)';
    const picked = pes(pcs(SHY), { airedEpisodes: 24, startYear: 2023, endYear: 2024, seasonCount: 2 });
    expect(picked.chosen.map((x) => x.chapter)).toEqual([30, 74]);
    expect(picked.foreign).toEqual([]);
  });
  it('without an explicit seasonCount today\'s whole-run behaviour is kept (only applyMuFrontier restricts)', () => {
    const picked = pes(pcs(MF), { airedEpisodes: 12, startYear: 2023, endYear: 2023 });
    expect(picked.chosen.map((x) => x.chapter)).toEqual([56, 116, 194]);
  });
  it('the cobra lesson: a SINGLE foreign-labelled segment yields nothing (the frontier refuses)', () => {
    const picked = pes(pcs('Vol 8, Chap 14 (1983)'), { airedEpisodes: 13, startYear: 2010, endYear: 2010, seasonCount: 1 });
    expect(picked.chosen).toEqual([]);
    expect(picked.foreign.map((x) => x.chapter)).toEqual([14]);
    // a single UNLABELLED segment keeps today's behaviour
    expect(pes(pcs('Vol 8, Chap 74'), { airedEpisodes: 24, seasonCount: 2 }).chosen.map((x) => x.chapter)).toEqual([74]);
  });
  it('a TV label is unaffected', () => {
    const picked = pes(pcs('Vol 22, Chap 197 (TV) / Vol 31, Chap 276 (The First Slam Dunk)'), { airedEpisodes: 101, startYear: 1993, endYear: 1996, seasonCount: 1 });
    expect(picked.chosen.map((x) => x.chapter)).toEqual([197]);
  });
});

describe('bestLatestKnown — the coverage floor (G38, four-knights 2026-09-04)', () => {
  it('never sits below a chapter MU\'s own anime-coverage field names', () => {
    const mu = { latest_chapter: 103, status: '27 Volumes (Ongoing)', anime: { start: 'Vol 1, Chap 1 (S1) / Vol 9, Chap 77 (S2)', end: 'Vol 9, Chap 77 (S1) / Vol 14, Chap 120 Page 12 (S2)' } };
    expect(muCoverageChapterMax(mu)).toBe(120);
    expect(bestLatestKnown(mu, null, 77, 'the-seven-deadly-sins-four-knights-of-the-apocalypse')).toBe(120);
    expect(bestLatestKnown({ latest_chapter: 130, status: null, anime: mu.anime }, null, 0)).toBe(130);
    expect(bestLatestKnown({ latest_chapter: null, status: null, anime: null }, null, 0, undefined, 88)).toBe(88);
  });
});

import { beforeEach, vi } from 'vitest';
import { applyMuFrontier, muStatusConflict, MU_FRONTIER_SUPPRESSED, type FrontierSeries } from './mu-frontier';
import { FakeDb } from './fixtures/fake-db';
// lib/db needs credentials: every case here runs on the in-memory stand-in; the RM95 cases below seed their own world
const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb }));
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake));
describe('muStatusConflict — the MU cross-check of the source status (RM79, T32)', () => {
  const ongoing = { status: '3 Volumes (Ongoing)', completed: false };
  const complete = { status: '3 Volumes (Complete)', completed: true };
  it('does not cross-check a series whose source status is ruled: the ruling is the answer', () => {
    expect(muStatusConflict('ruled', 'discontinued', complete, { ruled: 'discontinued' })).toBeNull();
    expect(muStatusConflict('ruled', 'discontinued', ongoing, { ruled: 'discontinued' })).toBeNull();
  });
  it('checks an unruled series exactly as before: a conflict where MU and the stored status differ', () => {
    expect(muStatusConflict('other', 'publishing', complete, { ruled: 'discontinued' })).toEqual({
      ourMangaStatus: 'publishing', muStatus: '3 Volumes (Complete)', muCompleted: true, muMapped: 'finished',
      note: 'MU and AniList disagree on the manga publication status — review (AniList lag on a just-finished manga, or a data gap)',
    });
    expect(muStatusConflict('other', 'finished', complete, {})).toBeNull();
    expect(muStatusConflict('other', 'none', ongoing, {})).toBeNull();
    expect(muStatusConflict('other', 'finished', { status: null, completed: null }, {})).toBeNull();
    expect(muStatusConflict('other', 'hiatus', { status: '12 Chapters (Hiatus)' }, {})).toBeNull();
    expect(muStatusConflict('other', 'finished', { status: '12 Chapters (Hiatus)' }, {})?.muMapped).toBe('hiatus');
  });
  it("against a derived 'discontinued' (AniList's CANCELLED, my yes of 2026-12-15) flags only MU's 'publishing'", () => {
    expect(muStatusConflict('made-up-cancelled', 'discontinued', ongoing, {})).toMatchObject({ ourMangaStatus: 'discontinued', muMapped: 'publishing' });
    expect(muStatusConflict('made-up-cancelled', 'discontinued', complete, {})).toBeNull();
    expect(muStatusConflict('made-up-cancelled', 'discontinued', { status: '12 Chapters (Hiatus)' }, {})).toBeNull();
  });
});

// RM95 (C7): an MU frontier that has not changed writes nothing, so the coverage healer's continue on the row is never
// dropped and restored between two steps of a heal. A moved frontier is replaced whole, and a refusal still deletes.
describe('applyMuFrontier — an unchanged frontier writes nothing (RM95, C7)', () => {
  const SID = 'made-up-frontier';
  const S: FrontierSeries = { id: SID, aired_episodes: 24, total_chapters: 200, manga_start_chapter: 1, status: 'finished' };
  const MU = 'Vol 10, Chap 90';
  const pin = (over: Record<string, unknown> = {}) => ({ series_id: SID, episode: 24, volume: 10, chapter: 90, source: 'mu', note: `MU curated anime-coverage: "${MU}"`, ...over });
  const continued = { continue_chapter: 91, continue_kind: 'post_series', continue_note: 'the story goes on in ch 91', continue_source: 'healer', created_at: '2026-12-01T00:00:00Z', start_chapter: null, chapters_adapted: null };
  const research = { series_id: SID, episode: 12, volume: 5, chapter: 45, source: 'manual', note: 'researched' };
  const world = (anchors: Record<string, unknown>[] = [], latest = 200) =>
    new FakeDb({
      series: [{ id: SID, latest_known_chapters: latest, manga_anilist_id: null }],
      episodes: Array.from({ length: 24 }, (_, i) => ({ series_id: SID, number: i + 1, type: 'canon' })),
      series_components: [],
      chapter_anchors: anchors,
      ingest_flags: [],
    });
  const muRows = () => h.fake.rows('chapter_anchors').filter((r) => r.source === 'mu');
  const anchorWrites = () => h.fake.writes.filter((w) => w.endsWith(':chapter_anchors'));
  beforeEach(() => { h.fake = world(); });

  it('1. a second call with the same inputs deletes nothing, inserts nothing, and reports unchanged', async () => {
    expect(await applyMuFrontier(1, S, MU, undefined, undefined)).toBe('applied');
    expect(muRows()).toEqual([pin()]);
    h.fake.writes = [];
    expect(await applyMuFrontier(2, S, MU, undefined, undefined)).toBe('unchanged');
    expect(h.fake.writes).toEqual([]);
  });

  it('2. a row carrying a continue whose frontier is unchanged keeps it, byte for byte', async () => {
    h.fake = world([pin(continued), research]);
    const before = JSON.stringify(h.fake.tables.chapter_anchors);
    expect(await applyMuFrontier(1, S, MU, 12, 45)).toBe('unchanged');
    expect(JSON.stringify(h.fake.tables.chapter_anchors)).toBe(before);
    expect(h.fake.writes).toEqual([]);
  });

  it('3. a changed frontier (a new chapter) still deletes and inserts, reports applied, and carries no continue across', async () => {
    h.fake = world([pin({ ...continued, chapter: 85, volume: 9 }), research]);
    expect(await applyMuFrontier(1, S, MU, 12, 45)).toBe('applied');
    expect(anchorWrites()).toEqual(['delete:chapter_anchors', 'upsert:chapter_anchors']);
    expect(muRows()).toEqual([pin()]);
    expect(h.fake.rows('chapter_anchors').find((r) => r.source === 'manual')).toEqual(research);
  });

  it('3b. a stored row equal in the written columns but holding a START or a chapters list is not the row a fresh insert makes: replaced', async () => {
    h.fake = world([pin({ ...continued, start_chapter: 88 })]);
    expect(await applyMuFrontier(1, S, MU, undefined, undefined)).toBe('applied');
    expect(muRows()).toEqual([pin()]);
    h.fake = world([pin({ chapters_adapted: '88-90' })]);
    expect(await applyMuFrontier(1, S, MU, undefined, undefined)).toBe('applied');
    expect(muRows()).toEqual([pin()]);
  });

  it('4. two stored mu rows, or one at another episode, are reduced to the one wanted row', async () => {
    h.fake = world([pin(continued), pin({ episode: 20, chapter: 80, volume: 9 }), research]);
    expect(await applyMuFrontier(1, S, MU, 12, 45)).toBe('applied');
    expect(muRows()).toEqual([pin()]);
    h.fake = world([pin({ ...continued, episode: 20 }), research]);
    expect(await applyMuFrontier(1, S, MU, 12, 45)).toBe('applied');
    expect(muRows()).toEqual([pin()]);
    expect(h.fake.rows('chapter_anchors')).toHaveLength(2);
  });

  it('5. every refusal and skip still answers as before and still deletes the stored mu rows', async () => {
    const suppressedId = Object.keys(MU_FRONTIER_SUPPRESSED)[0];
    const unbounded = { ...S, total_chapters: null }; // the chapter-space gate reads latest_known (60 below) where no total bounds the scope
    const cases: [string, FrontierSeries, string | null, number | undefined, number | undefined, Record<string, unknown>[], number?][] = [
      ['suppressed', { ...S, id: suppressedId }, MU, undefined, undefined, [pin({ series_id: suppressedId })]],
      ['out_of_space', unbounded, MU, undefined, undefined, [pin(continued)], 60],
      ['no_coverage', { ...S, status: 'airing' }, MU, undefined, undefined, [pin(continued)]],
      ['no_coverage', S, null, undefined, undefined, [pin(continued)]],
      ['skipped_fresh', S, MU, 24, 95, [pin(continued)]],
      ['skipped_fresh', S, MU, 20, 45, [pin({ ...continued, episode: 22 }), { ...research, episode: 24 }]], // a curated holder at the pin episode
      ['no_progress', S, MU, 20, 95, [pin(continued)]],
      ['refused_scope_consumed', S, 'Vol 20, Chap 200', 20, 200, [pin(continued)]],
    ];
    for (const [want, series, muEnd, ep, ch, anchors, latest] of cases) {
      h.fake = world(anchors, latest);
      expect([want, await applyMuFrontier(1, series, muEnd, ep, ch)]).toEqual([want, want]);
      expect([want, muRows()]).toEqual([want, []]);
    }
    // the two that file a flag still file it
    h.fake = world([pin(continued)], 60);
    await applyMuFrontier(1, unbounded, MU, undefined, undefined);
    expect(h.fake.rows('ingest_flags').map((f) => f.kind)).toEqual(['count_mismatch']);
    h.fake = world([pin(continued)]);
    await applyMuFrontier(1, S, 'Vol 20, Chap 200', 20, 200);
    expect(h.fake.rows('ingest_flags').map((f) => String(f.detail.note))).toEqual([expect.stringContaining('D1 scope-consumed')]);
  });
});

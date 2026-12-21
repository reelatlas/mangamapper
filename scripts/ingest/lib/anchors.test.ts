// @vitest-environment node
// A48 (RM58 calls 5a and 5b) and G1 as amended (call 8): the pure half of syncAnchors.
//   - planAnchorSync: what the re-derive writes, and what becomes of every stored row it does not replace;
//   - isRearrangementAnchor: a ruled back-jump is not an ordering limit;
//   - flagsNoLongerHolding / heldFlagNeeded: which open flags a sync closes as `resolved`, and when it files one.
// The witness is Naruto Shippuden as stored on 2026-12-12 (fixtures/naruto-shippuden-afg-2026-12-12.json, read from the
// RM58 E pull): its staged AFG page, every episode type, the 148 manual anchors, the 66 stored afg anchors. The two marks
// are the graft annotations on eps 119 / 120 (lib/rulings/applied/batch-11.ts: graft '239-244', Kakashi Gaiden); the
// live rows exist (the RM58 G pull), their chapters were not read back. No clock and no database: every case is data.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { AfgEpisode } from './afg';
import { FakeDb } from './fixtures/fake-db';

const h = vi.hoisted(() => ({ fake: null as unknown as FakeDb }));
vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => h.fake));
vi.mock('./resolve', async (orig) => ({ ...(await orig<typeof import('./resolve')>()), registerIds: vi.fn(async () => {}) }));

const { deriveAnchors } = await import('./afg');
const { planAnchorSync, isRearrangementAnchor, flagsNoLongerHolding, heldFlagAction, boundariesBesideHeld, syncAnchors, resolveAfgFlags, applyContinua, closeLastWikiVolume, continuaBoundaryRelabels, fileFlagByCondition, CONTINUA_HELD, AFG_MISALIGNED_NOTE, ANCHORS_HELD, ANCHORS_REMOVED, ANCHORS_REPLACED, CONTINUA_BOUNDARY_SOURCE } = await import('./anchors');

type Fixture = {
  page: AfgEpisode[];
  types: [number, string][];
  curated: [number, number][];
  storedAfg: [number, number][];
  marks: { episode: number; kind: string; chapters: string | null }[];
};
const fx = JSON.parse(readFileSync(new URL('./fixtures/naruto-shippuden-afg-2026-12-12.json', import.meta.url), 'utf8')) as Fixture;
const types = new Map(fx.types);
const curated = fx.curated.map(([episode, chapter]) => ({ episode, chapter }));
const storedAfg = fx.storedAfg.map(([episode, chapter]) => ({ episode, chapter, source: 'afg' }));
const derived = deriveAnchors(fx.page);
const LOST = [...Array.from({ length: 7 }, (_, i) => i + 1), ...Array.from({ length: 19 }, (_, i) => i + 9), 29, 30, 31];

const shippuden = (over: Partial<Parameters<typeof planAnchorSync>[0]> = {}) =>
  planAnchorSync({ derived, curated, marks: fx.marks, typeOf: (ep) => types.get(ep), isSuppressed: () => false, stored: storedAfg, ...over });
const upTo31 = (p: ReturnType<typeof planAnchorSync>) => p.write.map((a) => a.episode).filter((e) => e <= 31);

describe('A48 / call 5b: a ruled rearrangement is not an ordering limit (Naruto Shippuden)', () => {
  it('with the graft marks read, the staged page writes eps 1-7, 9-27 and 29-31 back', () => {
    expect(upTo31(shippuden())).toEqual(LOST);
  });
  it('without the marks (the filter as it stood), eps 1-31 drop by curated consistency alone', () => {
    const p = shippuden({ marks: [] });
    expect(upTo31(p)).toEqual([]);
    for (const ep of LOST) expect(p.dropped.get(ep)).toBe('curated_consistency');
  });
  it('the marks change nothing else: every stored afg row is rewritten, none held, none removed', () => {
    const p = shippuden();
    const written = new Set(p.write.map((a) => a.episode));
    expect(storedAfg.every((s) => written.has(s.episode))).toBe(true);
    expect(p.held).toEqual([]);
    expect(p.removed).toEqual([]);
  });
  it('a mark whose chapters do not name the anchor, or that is not a reorder kind, leaves it a limit (fail closed)', () => {
    const c = { episode: 119, chapter: 241 };
    const around = [{ episode: 118, chapter: 352 }, c];
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'graft', chapters: '239-244' }], around)).toBe(true);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'rearranged', chapters: '241, 300' }], around)).toBe(true);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'graft', chapters: '300-310' }], around)).toBe(false);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'graft', chapters: null }], around)).toBe(false);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'partial', chapters: '239-244' }], around)).toBe(false);
    expect(isRearrangementAnchor(c, [{ episode: 118, kind: 'graft', chapters: '239-244' }], around)).toBe(false);
    expect(upTo31(shippuden({ marks: fx.marks.map((m) => ({ ...m, chapters: null })) }))).toEqual([]);
  });
});

describe('round 2, item 4: the mark is what a person or research settled, on an anchor truly out of order', () => {
  it('a graft this writer recorded from AFG\'s bonus chapters does not lift the limit (the checker\'s case a)', () => {
    const curatedA = [{ episode: 5, chapter: 30 }, { episode: 10, chapter: 20.5 }];
    const auto = [{ episode: 10, kind: 'graft', chapters: '20.5', note: 'AFG chart lists bonus/fractional chapter(s) 20.5 woven into this episode beyond the mainline (auto-recorded; research refines)', origin: 'research' }];
    expect(isRearrangementAnchor({ episode: 10, chapter: 20.5 }, auto, curatedA)).toBe(false);
    expect(isRearrangementAnchor({ episode: 10, chapter: 20.5 }, [{ ...auto[0], note: 'research: ep 10 grafts the omake 20.5' }], curatedA)).toBe(true);
  });
  it('an in-order curated anchor stays a limit even with a researched graft naming its chapter (case b)', () => {
    const inOrder = [{ episode: 5, chapter: 10 }, { episode: 10, chapter: 20 }, { episode: 15, chapter: 30 }];
    const researched = [{ episode: 10, kind: 'graft', chapters: '19-20', note: 'research', origin: 'research' }];
    expect(isRearrangementAnchor({ episode: 10, chapter: 20 }, researched, inOrder)).toBe(false);
    const d = [ep(9, [25]), ep(11, [15])];
    const p = planAnchorSync({ derived: deriveAnchors(d), curated: inOrder, marks: researched, typeOf: () => 'canon', isSuppressed: () => false, stored: [] });
    expect(p.write).toEqual([]);
  });
});

describe('round 3, item 1: only the anchor that goes down is the back-jump', () => {
  it('the checker\'s case: an in-order anchor before a real back-jump stays a limit, its graft notwithstanding', () => {
    const curatedB = [{ episode: 10, chapter: 20 }, { episode: 15, chapter: 5 }];
    const marksB = [{ episode: 10, kind: 'graft', chapters: '19-20', note: 'research', origin: 'research' }];
    expect(isRearrangementAnchor({ episode: 10, chapter: 20 }, marksB, curatedB)).toBe(false);
    const p = planAnchorSync({ derived: deriveAnchors([ep(9, [25]), ep(11, [15])]), curated: curatedB, marks: marksB, typeOf: () => 'canon', isSuppressed: () => false, stored: [] });
    expect(p.write).toEqual([]);
  });
  it('round 3, item 2: the writer\'s own graft is read trimmed and case-insensitive', () => {
    const curatedA = [{ episode: 5, chapter: 30 }, { episode: 10, chapter: 20.5 }];
    const m = (note: string) => [{ episode: 10, kind: 'graft', chapters: '20.5', note, origin: 'research' }];
    expect(isRearrangementAnchor({ episode: 10, chapter: 20.5 }, m('  afg CHART lists bonus/fractional chapter(s) 20.5 woven in'), curatedA)).toBe(false);
    expect(isRearrangementAnchor({ episode: 10, chapter: 20.5 }, m('Research: ep 10 grafts the omake 20.5'), curatedA)).toBe(true);
  });
  it('a back-jump that is the only curated anchor stays a limit (the safe side)', () => {
    expect(isRearrangementAnchor({ episode: 50, chapter: 10 }, [{ episode: 50, kind: 'rearranged', chapters: '8-10' }], [{ episode: 50, chapter: 10 }])).toBe(false);
  });
});

describe('A48 / call 5a: a re-derive never removes a stored anchor without a flag that names it', () => {
  it('the 2026-09-11 event: stored eps 1-31 that the filter would drop are HELD, each with its filter', () => {
    const before = [...storedAfg, ...derived.filter((a) => LOST.includes(a.episode)).map((a) => ({ episode: a.episode, chapter: a.chapter, source: 'afg' }))];
    const p = shippuden({ marks: [], stored: before });
    expect(p.held.map((h) => h.episode)).toEqual(LOST);
    expect(new Set(p.held.map((h) => h.filter))).toEqual(new Set(['curated_consistency']));
    expect(p.removed).toEqual([]);
  });
  it('a stored row the page no longer derives is held as not_derived', () => {
    // ep 600 is past the page and has no episode row: nothing derives it and no type gate removes it
    const p = shippuden({ stored: [...storedAfg, { episode: 600, chapter: 699, source: 'afg' }] });
    expect(p.held).toMatchObject([{ episode: 600, chapter: 699, filter: 'not_derived' }]);
  });
  it('a stored row on a filler (A1) or position-less (A44) episode is REMOVED, named with its rule and its whole row', () => {
    const ep = storedAfg[0].episode;
    const a1 = shippuden({ typeOf: (e) => (e === ep ? 'filler' : types.get(e)) });
    expect(a1.removed).toEqual([{ episode: ep, chapter: storedAfg[0].chapter, filter: 'A1', row: storedAfg[0] }]);
    const a44 = shippuden({ isSuppressed: (e) => e === ep });
    expect(a44.removed).toMatchObject([{ episode: ep, chapter: storedAfg[0].chapter, filter: 'A44' }]);
    expect(a1.held).toEqual([]);
  });
  it('round 2, item 5: a type that is not canon, mixed or filler removes nothing: the row is held as type_unclear', () => {
    const ep = storedAfg[1].episode;
    for (const t of ['', 'anime-only-canon', 'unknown']) {
      const p = shippuden({ typeOf: (e) => (e === ep ? t : types.get(e)) });
      expect(p.write.some((a) => a.episode === ep)).toBe(false);
      expect(p.removed).toEqual([]);
      expect(p.held).toMatchObject([{ episode: ep, filter: 'type_unclear' }]);
    }
  });
  it('a stored row the new set replaces at its episode is neither held nor removed', () => {
    const p = shippuden({ stored: [{ episode: storedAfg[2].episode, chapter: 1, source: 'afg' }] });
    expect(p.held).toEqual([]);
    expect(p.removed).toEqual([]);
  });
});

describe('G1 as amended / call 8: a writer resolves only the flags whose condition it tested again', () => {
  const tested = { misaligned: false, chapterSpace: false, held: [{ episode: 5, chapter: 249, filter: 'curated_consistency' as const }] };
  it('closes a passed misalignment flag (new key or the legacy note), and leaves every other flag open', () => {
    const open = [
      { id: 1, kind: 'count_mismatch', detail: { condition: 'afg_numbering_misaligned' } },
      { id: 2, kind: 'count_mismatch', detail: { note: AFG_MISALIGNED_NOTE } },
      { id: 3, kind: 'parse_integrity', detail: { note: 'a parser flag this sync never tested' } },
      { id: 4, kind: 'count_mismatch', detail: { note: 'continua frontier disagrees with the manual anchor at ep 10' } },
      { id: 5, kind: 'large_diff', detail: { condition: ANCHORS_REMOVED, episodes: [7] } },
    ];
    expect(flagsNoLongerHolding(open, tested)).toEqual([1, 2]);
  });
  it('a held flag resolves only once none of its episodes is held; a removal flag never does', () => {
    const open = [
      { id: 10, kind: 'large_diff', detail: { condition: ANCHORS_HELD, episodes: [5, 6] } },
      { id: 11, kind: 'large_diff', detail: { condition: ANCHORS_HELD, episodes: [8] } },
      { id: 12, kind: 'large_diff', detail: { condition: ANCHORS_REMOVED, episodes: [8] } },
    ];
    expect(flagsNoLongerHolding(open, tested)).toEqual([11]);
    expect(flagsNoLongerHolding(open, { ...tested, held: [] })).toEqual([10, 11]);
  });
  it('one held flag per slug: filed once, updated in place when the rows change, not filed again once Sean closed it', () => {
    const held = tested.held;
    expect(heldFlagAction([], held)).toEqual({ file: true, update: null, supersede: [] });
    const open = { id: 1, kind: 'large_diff', status: 'open', detail: { condition: ANCHORS_HELD, episodes: [5] } };
    expect(heldFlagAction([open], held)).toEqual({ file: false, update: null, supersede: [] });
    expect(heldFlagAction([{ ...open, detail: { condition: ANCHORS_HELD, episodes: [5, 6] } }], held)).toEqual({ file: false, update: 1, supersede: [] });
    expect(heldFlagAction([{ ...open, status: 'dismissed' }], held)).toEqual({ file: false, update: null, supersede: [] });
    expect(heldFlagAction([{ ...open, status: 'confirmed' }], held)).toEqual({ file: false, update: null, supersede: [] });
    // round 3, item 4: a flag code resolved never silences one: held, resolved, held again is flagged again
    expect(heldFlagAction([{ ...open, status: 'resolved' }], held)).toEqual({ file: true, update: null, supersede: [] });
    expect(heldFlagAction([], [])).toEqual({ file: false, update: null, supersede: [] });
  });
  it('round 2, item 2: a gate that was not tested (null) leaves its flag open', () => {
    const open = [
      { id: 1, kind: 'count_mismatch', detail: { condition: 'afg_numbering_misaligned' } },
      { id: 2, kind: 'parse_integrity', detail: { condition: 'afg_chapter_space' } },
    ];
    expect(flagsNoLongerHolding(open, { misaligned: null, chapterSpace: null, held: [] })).toEqual([]);
    expect(flagsNoLongerHolding(open, { misaligned: false, chapterSpace: null, held: [] })).toEqual([1]);
  });
});

describe('RM58 fix 2: an AFG continua boundary is stored as AFG\'s, and volumes-backfill leaves it', () => {
  const wiki = [
    { volume: 1, chapter_start: 1, chapter_end: 8, source: 'wikipedia' },
    { volume: 2, chapter_start: 9, chapter_end: 17, source: 'wikipedia' },
    { volume: 3, chapter_start: 18, chapter_end: null, source: 'wikipedia' },
  ];
  it('the continua writes under its own name, never the column default', () => {
    expect(CONTINUA_BOUNDARY_SOURCE).toBe('afg-continua');
  });
  it('a volume the continua holds is not overwritten: an agreeing Wikipedia row is skipped, a disagreeing one is returned to flag', () => {
    const agree = boundariesBesideHeld(wiki, [{ volume: 2, chapter_start: 9, chapter_end: 17, source: 'afg-continua' }]);
    expect(agree.insert.map((r) => r.volume)).toEqual([1, 3]);
    expect(agree.disagree).toEqual([]);
    const differ = boundariesBesideHeld(wiki, [{ volume: 3, chapter_start: 18, chapter_end: 26, source: 'afg-continua' }]);
    expect(differ.insert.map((r) => r.volume)).toEqual([1, 2]);
    expect(differ.disagree.map((d) => [d.wiki.volume, d.held.source])).toEqual([[3, 'afg-continua']]);
  });
  it('with nothing held, every Wikipedia row is inserted', () => {
    expect(boundariesBesideHeld(wiki, []).insert).toEqual(wiki);
  });
});

// ───────────────────── round 2: the writers themselves, against the in-memory client (fixtures/fake-db.ts) ─────────────────────
const SID = 'test-series-b';
const ep = (number: number, chapters: number[]): AfgEpisode => ({ number, title: '', arc: null, canonStart: null, chapters, type: 'canon' });
/** ten canon episodes, episode n adapting chapters 2n-1 and 2n (its anchor: chapter 2n) */
const page10 = { episodes: Array.from({ length: 10 }, (_, i) => ep(i + 1, [2 * i + 1, 2 * i + 2])) };
const world = (over: Record<string, Record<string, unknown>[]> = {}) =>
  new FakeDb({
    series: [{ id: SID, manga_anilist_id: null, total_chapters: 100, latest_known_chapters: null }],
    episodes: Array.from({ length: 10 }, (_, i) => ({ series_id: SID, number: i + 1, type: 'canon' })),
    chapter_anchors: [],
    episode_annotations: [],
    ingest_flags: [],
    ...over,
  });
const afgRow = (episode: number, chapter: number, extra: Record<string, unknown> = {}) => ({ series_id: SID, episode, chapter, source: 'afg', ...extra });
const anchorAt = (f: FakeDb, e: number) => f.rows('chapter_anchors').find((r) => r.episode === e);
const openFlags = (f: FakeDb, condition?: string) => f.rows('ingest_flags').filter((r) => r.status === 'open' && (!condition || r.detail?.condition === condition));
const anchorWrites = (f: FakeDb) => f.writes.filter((w) => w.endsWith(':chapter_anchors'));

describe('round 2, item 1: a read the plan leans on fails closed, before any write', () => {
  it('a failed episodes read throws, and nothing is written (no anchor, no flag)', async () => {
    h.fake = world({ chapter_anchors: [afgRow(3, 6)] });
    h.fake.failOn = (op, t) => op === 'select' && t === 'episodes';
    await expect(syncAnchors(1, SID, SID, page10)).rejects.toThrow(/episodes/);
    expect(h.fake.writes).toEqual([]);
  });
  it('a failed series read throws, and nothing is written', async () => {
    h.fake = world();
    h.fake.failOn = (op, t) => op === 'select' && t === 'series';
    await expect(syncAnchors(1, SID, SID, page10)).rejects.toThrow(/series/);
    expect(h.fake.writes).toEqual([]);
  });
  it('round 3, item 3: no episode rows (a canon-tier series, G52) syncs as before; the alignment flag is left open, no new flag', async () => {
    h.fake = world({ episodes: [], ingest_flags: [{ id: 7, series_key: SID, source: 'afg', kind: 'count_mismatch', status: 'open', detail: { note: AFG_MISALIGNED_NOTE } }] });
    const r = await syncAnchors(1, SID, SID, page10);
    expect(r).toMatchObject({ withheld: false, anchors: 10 });
    expect(h.fake.rows('ingest_flags').map((f) => [f.id, f.status])).toEqual([[7, 'open']]);
  });
});

describe('round 2, item 2: resolve only what was truly tested', () => {
  it('no chapter totals: the space gate is skipped and its open flag stays open; the tested alignment flag resolves', async () => {
    h.fake = world({
      series: [{ id: SID, manga_anilist_id: null, total_chapters: null, latest_known_chapters: null }],
      ingest_flags: [
        { id: 1, series_key: SID, source: 'afg', kind: 'parse_integrity', status: 'open', detail: { condition: 'afg_chapter_space' } },
        { id: 2, series_key: SID, source: 'afg', kind: 'count_mismatch', status: 'open', detail: { condition: 'afg_numbering_misaligned' } },
        { id: 3, series_key: SID, source: 'afg', kind: 'parse_integrity', status: 'open', detail: { note: 'a parser flag no sync tests' } },
      ],
    });
    await syncAnchors(1, SID, SID, page10);
    expect(h.fake.rows('ingest_flags').map((f) => [f.id, f.status])).toEqual([[1, 'open'], [2, 'resolved'], [3, 'open']]);
  });
  it('resolveAfgFlags closes nothing when its read fails', async () => {
    h.fake = world({ ingest_flags: [{ id: 2, series_key: SID, source: 'afg', kind: 'count_mismatch', status: 'open', detail: { condition: 'afg_numbering_misaligned' } }] });
    h.fake.failOn = (op, t) => op === 'select' && t === 'ingest_flags';
    await expect(resolveAfgFlags(SID, { misaligned: false, chapterSpace: false, held: [] })).rejects.toThrow();
    expect(h.fake.rows('ingest_flags')[0].status).toBe('open');
  });
});

describe('round 2, item 3: the held flag is filed before the first write, on every path, once per slug', () => {
  it('a page that derives no anchor while rows are stored: every row kept, one held flag names them', async () => {
    h.fake = world({ chapter_anchors: [afgRow(3, 6), afgRow(4, 8)] });
    const r = await syncAnchors(1, SID, SID, { episodes: [ep(1, []), ep(2, [])] });
    expect(r.held).toBe(2);
    expect(h.fake.rows('chapter_anchors')).toHaveLength(2);
    expect(openFlags(h.fake, ANCHORS_HELD).map((f) => f.detail.episodes)).toEqual([[3, 4]]);
  });
  it('a throw after the plan (the upsert fails) leaves the held row named', async () => {
    h.fake = world({ chapter_anchors: [afgRow(12, 40)] }); // ep 12 is past the page: not derived, held
    h.fake.failOn = (op, t) => op === 'upsert' && t === 'chapter_anchors';
    await expect(syncAnchors(1, SID, SID, page10)).rejects.toThrow();
    expect(openFlags(h.fake, ANCHORS_HELD).map((f) => f.detail.episodes)).toEqual([[12]]);
    expect(anchorAt(h.fake, 12)?.chapter).toBe(40);
  });
  it('a second run that holds more rows updates the one open flag; it never leaves two', async () => {
    h.fake = world({ chapter_anchors: [afgRow(12, 40)] });
    await syncAnchors(1, SID, SID, page10);
    h.fake.rows('chapter_anchors').push(afgRow(13, 42));
    await syncAnchors(2, SID, SID, page10);
    const held = openFlags(h.fake, ANCHORS_HELD);
    expect(held).toHaveLength(1);
    expect(held[0].detail.episodes).toEqual([12, 13]);
  });
});

describe('round 3, item 4: a row held, resolved and held again has an open flag', () => {
  it('the page charts ep 12 again (flag resolved), then drops it again: one open held flag names it', async () => {
    const p11 = { episodes: [...page10.episodes, ep(11, [21, 22]), ep(12, [23, 24])] };
    h.fake = world({ chapter_anchors: [afgRow(12, 24)] });
    h.fake.rows('episodes').push({ series_id: SID, number: 11, type: 'canon' }, { series_id: SID, number: 12, type: 'canon' });
    await syncAnchors(1, SID, SID, page10); // ep 12 not on the page: held
    await syncAnchors(2, SID, SID, p11); // charted again: written, flag resolved
    expect(openFlags(h.fake, ANCHORS_HELD)).toEqual([]);
    await syncAnchors(3, SID, SID, page10); // dropped again (ep 11, written in run 2, with it)
    expect(openFlags(h.fake, ANCHORS_HELD).map((f) => f.detail.episodes)).toEqual([[11, 12]]);
  });
});

describe('round 2, items 5 and 6: removal only for what A1 / A44 say; another tier is never overwritten silently', () => {
  it('a row on a filler episode is removed with every column in its flag, filed before the delete', async () => {
    h.fake = world({ chapter_anchors: [afgRow(3, 6, { continue_chapter: 9, continue_kind: 'straddle', start_chapter: 5 })] });
    h.fake.rows('episodes').find((e) => e.number === 3)!.type = 'filler';
    await syncAnchors(1, SID, SID, page10);
    expect(anchorAt(h.fake, 3)).toBeUndefined();
    const [flag] = openFlags(h.fake, ANCHORS_REMOVED);
    expect(flag.detail.removed[0].row).toEqual(afgRow(3, 6, { continue_chapter: 9, continue_kind: 'straddle', start_chapter: 5 }));
    expect(h.fake.writes.indexOf('insert:ingest_flags')).toBeLessThan(h.fake.writes.indexOf('delete:chapter_anchors'));
  });
  it('a row on an episode of another type word is not removed, and is held', async () => {
    h.fake = world({ chapter_anchors: [afgRow(3, 6)] });
    h.fake.rows('episodes').find((e) => e.number === 3)!.type = 'anime-only-canon';
    await syncAnchors(1, SID, SID, page10);
    expect(anchorAt(h.fake, 3)).toMatchObject({ source: 'afg', chapter: 6 });
    expect(openFlags(h.fake, ANCHORS_HELD)[0].detail.held[0].filter).toBe('type_unclear');
  });
  it('an afg-continua row keeps its episode and its continue fields; a mu row is replaced only with its flag first, its continue fields carried', async () => {
    h.fake = world({
      chapter_anchors: [
        { series_id: SID, episode: 5, chapter: 11, source: 'afg-continua', continue_chapter: 12, continue_kind: 'parity' },
        { series_id: SID, episode: 6, chapter: 13, source: 'mu', continue_chapter: 14, continue_kind: 'straddle' },
      ],
    });
    const r = await syncAnchors(1, SID, SID, page10);
    expect(anchorAt(h.fake, 5)).toMatchObject({ source: 'afg-continua', chapter: 11, continue_chapter: 12, continue_kind: 'parity' });
    expect(anchorAt(h.fake, 6)).toMatchObject({ source: 'afg', chapter: 12, continue_chapter: 14, continue_kind: 'straddle' });
    expect(r.replaced).toBe(1);
    expect(openFlags(h.fake, ANCHORS_REPLACED)[0].detail.replaced[0].row).toMatchObject({ source: 'mu', chapter: 13 });
    expect(h.fake.writes.indexOf('insert:ingest_flags')).toBeLessThan(h.fake.writes.indexOf('upsert:chapter_anchors'));
  });
});

describe('round 2, item 8: every paged read has a stable order', () => {
  // leans on the fake: its selectAll does no paging and no count check, so this proves every walk declares an order,
  // not that PostgREST's 1,000-row pages join (and the fake enforces no constraint, e.g. on ingest_flags.status)
  it('a full sync passes the fake, which refuses any unordered walk (fake: no paging, order declared only)', async () => {
    h.fake = world({ series: [{ id: SID, manga_anilist_id: 77, total_chapters: 100, latest_known_chapters: null }], volume_boundaries: [{ manga_anilist_id: 77, volume: 1, chapter_start: 1, chapter_end: 30 }] });
    const r = await syncAnchors(1, SID, SID, page10);
    expect(r.anchors).toBe(10);
    expect(anchorAt(h.fake, 10)).toMatchObject({ chapter: 20, volume: 1 });
  });
});

describe('round 2, item 10: a held row\'s way out', () => {
  it('the next sync that derives the episode again writes it and resolves the held flag', async () => {
    // run 1: a manual anchor at ep 8, ch 10 holds ep 6 (ch 12 above it) by curated consistency
    h.fake = world({ chapter_anchors: [afgRow(6, 12), { series_id: SID, episode: 8, chapter: 10, source: 'manual' }] });
    await syncAnchors(1, SID, SID, page10);
    expect(openFlags(h.fake, ANCHORS_HELD).map((f) => f.detail.episodes)).toEqual([[6]]);
    // run 2: the manual anchor is corrected to ch 16; ep 6 derives again
    h.fake.rows('chapter_anchors').find((r) => r.source === 'manual')!.chapter = 16;
    await syncAnchors(2, SID, SID, page10);
    expect(openFlags(h.fake, ANCHORS_HELD)).toEqual([]);
    expect(h.fake.rows('ingest_flags').find((f) => f.detail?.condition === ANCHORS_HELD)?.status).toBe('resolved');
    expect(anchorAt(h.fake, 6)).toMatchObject({ source: 'afg', chapter: 12 });
  });
});

describe('round 2, item 7: applyContinua under A48', () => {
  const C = (endEpisode: number, endChapter: number, heading: string | null = null) => ({ heading, endEpisode, endSeason: null, endChapter, continueChapter: endChapter + 1, continueVolume: null, volumeStart: null, volumeEnd: null, text: 'continua' });
  const cWorld = (anchors: Record<string, unknown>[]) =>
    world({ series: [{ id: SID, title: 'Test Series B', title_native: null, search_text: null, aired_episodes: 10, manga_anilist_id: null, total_chapters: 100, latest_known_chapters: null }], chapter_anchors: anchors, series_components: [] });
  const contRow = (episode: number, chapter: number) => ({ series_id: SID, episode, chapter, source: 'afg-continua', continue_chapter: chapter + 1, continue_kind: 'parity' });
  it('a path that returns without rewriting (a heading for another series) keeps the stored row and names it', async () => {
    h.fake = cWorld([contRow(8, 16)]);
    expect(await applyContinua(1, SID, C(10, 20, 'Another Show'), 10)).toBe('withheld');
    expect(anchorAt(h.fake, 8)).toMatchObject({ source: 'afg-continua', chapter: 16, continue_kind: 'parity' });
    expect(openFlags(h.fake, CONTINUA_HELD)[0].detail.held[0].row).toMatchObject(contRow(8, 16));
  });
  it('a moved frontier removes the old row only behind its flag, filed before the write; the held flag resolves', async () => {
    h.fake = cWorld([contRow(8, 16)]);
    await applyContinua(1, SID, C(10, 20, 'Another Show'), 10);
    expect(await applyContinua(2, SID, C(10, 20), 10)).toBe('applied');
    expect(anchorAt(h.fake, 8)).toBeUndefined();
    expect(anchorAt(h.fake, 10)).toMatchObject({ source: 'afg-continua', chapter: 20 });
    expect(openFlags(h.fake, ANCHORS_REMOVED)[0].detail.removed[0]).toMatchObject({ filter: 'continua_moved', row: contRow(8, 16) });
    expect(h.fake.writes.indexOf('insert:ingest_flags')).toBeLessThan(h.fake.writes.indexOf('upsert:chapter_anchors'));
    expect(openFlags(h.fake, CONTINUA_HELD)).toEqual([]);
  });
  it('the pin episode held by an afg row: taken only with the row named first, its continue fields carried', async () => {
    h.fake = cWorld([afgRow(10, 19, { continue_chapter: 21, continue_kind: 'straddle' })]);
    expect(await applyContinua(1, SID, C(10, 20), 10)).toBe('applied');
    expect(anchorAt(h.fake, 10)).toMatchObject({ source: 'afg-continua', chapter: 20, continue_chapter: 21, continue_kind: 'straddle' });
    expect(openFlags(h.fake, ANCHORS_REPLACED)[0].detail.replaced[0].row).toMatchObject({ source: 'afg', chapter: 19 });
  });
  it('a failed series read throws before any write', async () => {
    h.fake = cWorld([contRow(8, 16)]);
    h.fake.failOn = (op, t) => op === 'select' && t === 'series';
    await expect(applyContinua(1, SID, C(10, 20), 10)).rejects.toThrow();
    expect(h.fake.writes).toEqual([]);
  });
});

describe('round 2, item 9: the boundary fix closes no inverted range, keeps its flag apart, and has a healer', () => {
  it('the checker\'s case: Wikipedia v29 from 270, AFG\'s v30 from 265 — v29 stays open, v30 is returned to flag', () => {
    const r = closeLastWikiVolume({ volume: 29, chapterStart: 270, chapterEnd: null }, [{ volume: 30, chapter_start: 265, chapter_end: 275, source: 'afg-continua' }]);
    expect(r.chapterEnd).toBeNull();
    expect(r.conflicts.map((x) => x.volume)).toEqual([30]);
  });
  it('a later row past the volume still closes it (the Dragon Ball Z research rows)', () => {
    expect(closeLastWikiVolume({ volume: 16, chapterStart: 180, chapterEnd: null }, [{ volume: 17, chapter_start: 195, chapter_end: 206, source: 'research' }])).toEqual({ chapterEnd: 194, conflicts: [] });
  });
  it('round 3, item 5: a stated end is never clipped: Wikipedia v29 270-280 beside AFG\'s v30 from 275 stays 270-280, v30 held out to flag', () => {
    const r = closeLastWikiVolume({ volume: 29, chapterStart: 270, chapterEnd: 280 }, [{ volume: 30, chapter_start: 275, chapter_end: 285, source: 'afg-continua' }]);
    expect(r.chapterEnd).toBe(280);
    expect(r.conflicts.map((x) => x.volume)).toEqual([30]);
    expect(closeLastWikiVolume({ volume: 29, chapterStart: 270, chapterEnd: 280 }, [{ volume: 30, chapter_start: 281, chapter_end: 290, source: 'afg-continua' }])).toEqual({ chapterEnd: 280, conflicts: [] });
  });
  it('the disagreement flag files beside an open staleness flag of the same key and kind', async () => {
    h.fake = world({ ingest_flags: [{ id: 1, series_key: 'manga:77', source: 'wikipedia', kind: 'count_mismatch', status: 'open', detail: { note: 'anchors passed the last known volume boundary' } }] });
    expect(await fileFlagByCondition(1, 'manga:77', 'wikipedia', 'count_mismatch', { condition: 'boundary_disagrees' })).toBe(true);
    expect(await fileFlagByCondition(1, 'manga:77', 'wikipedia', 'count_mismatch', { condition: 'boundary_disagrees' })).toBe(false);
    expect(openFlags(h.fake)).toHaveLength(2);
  });
  it('G3: an open flag filed before the condition key is known by its note, so its finding is not filed again (solo-leveling 1106, read 2026-12-21)', async () => {
    h.fake = world({ ingest_flags: [{ id: 1106, series_key: 'solo-leveling', source: 'afg', kind: 'count_mismatch', status: 'open', detail: { note: 'continua frontier disagrees with the manual anchor at ep 25 — cross-check finding, manual kept', manual: 110, episode: 25, afgContinua: 108 } }] });
    expect(await fileFlagByCondition(1, 'solo-leveling', 'afg', 'count_mismatch', { condition: 'continua_disagrees_curated', manual: 110, episode: 25, afgContinua: 108 })).toBe(false);
    expect(openFlags(h.fake)).toHaveLength(1);
  });
  it('the healer relabels only a page-less wikipedia row equal to a staged continua of that manga', () => {
    const b = (volume: number, chapter_start: number, chapter_end: number | null, source = 'wikipedia', source_page: string | null = null) => ({ manga_anilist_id: 77, volume, chapter_start, chapter_end, source, source_page });
    const staged = [{ mangaAnilistId: 77, continua: { continueVolume: 30, volumeStart: 265, volumeEnd: 275 } }];
    const rows = [b(30, 265, 275), b(30, 265, 275, 'wikipedia', 'List of X chapters'), b(29, 255, 264), b(30, 265, 276)];
    expect(continuaBoundaryRelabels(rows, staged)).toEqual([b(30, 265, 275)]);
    expect(continuaBoundaryRelabels(rows, [{ mangaAnilistId: 78, continua: staged[0].continua }])).toEqual([]);
  });
  it('applyContinua stores a new boundary under its own name', async () => {
    h.fake = world({ series: [{ id: SID, title: 'Test Series B', title_native: null, search_text: null, aired_episodes: 10, manga_anilist_id: 77, total_chapters: 100, latest_known_chapters: null }], series_components: [], volume_boundaries: [] });
    await applyContinua(1, SID, { heading: null, endEpisode: 10, endSeason: null, endChapter: 20, continueChapter: 21, continueVolume: 3, volumeStart: 19, volumeEnd: 27, text: 't' }, 10);
    expect(h.fake.rows('volume_boundaries')).toEqual([{ manga_anilist_id: 77, volume: 3, chapter_start: 19, chapter_end: 27, source: CONTINUA_BOUNDARY_SOURCE }]);
  });
});

describe('round 2: the staleness flag and the disagreement flag do not hide each other', () => {
  it('a sync past the last boundary files volumes_stale beside an open boundary_disagrees flag', async () => {
    h.fake = world({
      series: [{ id: SID, manga_anilist_id: 77, total_chapters: 100, latest_known_chapters: null }],
      volume_boundaries: [{ manga_anilist_id: 77, volume: 1, chapter_start: -30, chapter_end: null }],
      ingest_flags: [{ id: 1, series_key: 'manga:77', source: 'wikipedia', kind: 'count_mismatch', status: 'open', detail: { condition: 'boundary_disagrees' } }],
    });
    await syncAnchors(1, SID, SID, page10);
    expect(openFlags(h.fake, 'volumes_stale')).toHaveLength(1);
  });
});

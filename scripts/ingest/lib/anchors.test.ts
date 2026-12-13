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

vi.mock('./db', () => ({ db: {}, fileFlag: vi.fn(), fileFlagOnce: vi.fn(), selectAll: vi.fn(async () => []) }));

const { deriveAnchors } = await import('./afg');
const { planAnchorSync, isRearrangementAnchor, flagsNoLongerHolding, heldFlagNeeded, boundariesBesideHeld, AFG_MISALIGNED_NOTE, ANCHORS_HELD, ANCHORS_REMOVED, CONTINUA_BOUNDARY_SOURCE } = await import('./anchors');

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
const storedAfg = fx.storedAfg.map(([episode, chapter]) => ({ episode, chapter }));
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
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'graft', chapters: '239-244' }])).toBe(true);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'rearranged', chapters: '241, 300' }])).toBe(true);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'graft', chapters: '300-310' }])).toBe(false);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'graft', chapters: null }])).toBe(false);
    expect(isRearrangementAnchor(c, [{ episode: 119, kind: 'partial', chapters: '239-244' }])).toBe(false);
    expect(isRearrangementAnchor(c, [{ episode: 118, kind: 'graft', chapters: '239-244' }])).toBe(false);
    expect(upTo31(shippuden({ marks: fx.marks.map((m) => ({ ...m, chapters: null })) }))).toEqual([]);
  });
});

describe('A48 / call 5a: a re-derive never removes a stored anchor without a flag that names it', () => {
  it('the 2026-09-11 event: stored eps 1-31 that the filter would drop are HELD, each with its filter', () => {
    const before = [...storedAfg, ...derived.filter((a) => LOST.includes(a.episode)).map((a) => ({ episode: a.episode, chapter: a.chapter }))];
    const p = shippuden({ marks: [], stored: before });
    expect(p.held.map((h) => h.episode)).toEqual(LOST);
    expect(new Set(p.held.map((h) => h.filter))).toEqual(new Set(['curated_consistency']));
    expect(p.removed).toEqual([]);
  });
  it('a stored row the page no longer derives is held as not_derived', () => {
    // ep 600 is past the page and has no episode row: nothing derives it and no type gate removes it
    const p = shippuden({ stored: [...storedAfg, { episode: 600, chapter: 699 }] });
    expect(p.held).toEqual([{ episode: 600, chapter: 699, filter: 'not_derived' }]);
  });
  it('a stored row on a filler (A1) or position-less (A44) episode is REMOVED, named with its rule', () => {
    const ep = storedAfg[0].episode;
    const a1 = shippuden({ typeOf: (e) => (e === ep ? 'filler' : types.get(e)) });
    expect(a1.removed).toEqual([{ episode: ep, chapter: storedAfg[0].chapter, filter: 'A1' }]);
    const a44 = shippuden({ isSuppressed: (e) => e === ep });
    expect(a44.removed).toEqual([{ episode: ep, chapter: storedAfg[0].chapter, filter: 'A44' }]);
    expect(a1.held).toEqual([]);
  });
  it('an unknown type fails closed: the derived row is not written and the stored row is removed with its flag, not silently', () => {
    const ep = storedAfg[1].episode;
    const p = shippuden({ typeOf: (e) => (e === ep ? 'unknown' : types.get(e)) });
    expect(p.write.some((a) => a.episode === ep)).toBe(false);
    expect(p.removed.map((r) => r.episode)).toEqual([ep]);
  });
  it('a stored row the new set replaces at its episode is neither held nor removed', () => {
    const p = shippuden({ stored: [{ episode: storedAfg[2].episode, chapter: 1 }] });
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
  it('files a held flag only when no open one lists the same episodes', () => {
    expect(heldFlagNeeded([], tested.held)).toBe(true);
    expect(heldFlagNeeded([{ id: 1, kind: 'large_diff', detail: { condition: ANCHORS_HELD, episodes: [5] } }], tested.held)).toBe(false);
    expect(heldFlagNeeded([{ id: 1, kind: 'large_diff', detail: { condition: ANCHORS_HELD, episodes: [5, 6] } }], tested.held)).toBe(true);
    expect(heldFlagNeeded([], [])).toBe(false);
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
    expect(CONTINUA_BOUNDARY_SOURCE).not.toBe('wikipedia');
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

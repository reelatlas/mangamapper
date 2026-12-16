// The writer of a researched sentence, START or END (batch 26 wave 1, RM89): the plan's gates, the read value it is held
// to, and the apply's compare-and-set, over a fake client that runs each UPDATE as one statement. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { applyResearchedPlan, planResearchedChanges, researchApplyFlags, type AnchorClient, type ResearchChange, type ResearchInput, type StoredAnchor } from './anchor-research-write';

const row = (o: Partial<StoredAnchor> & { episode: number }): StoredAnchor => ({ series_id: 's', chapter: 6, start_chapter: 5, chapters_adapted: '5-6', volume: 1, source: 'manual', note: null, ...o });
const input = (anchors: StoredAnchor[], type = 'canon'): ResearchInput => ({
  anchors,
  types: anchors.map((a) => ({ series_id: a.series_id, number: a.episode, type })),
  bounds: new Map([['s', [{ volume: 1, chapter_start: 1, chapter_end: 6 }, { volume: 2, chapter_start: 7, chapter_end: 12 }]]]),
});
const change = (o: Partial<ResearchChange>): ResearchChange => ({ series_id: 's', episode: 2, field: 'chapters_adapted', old: '5-6', new: '5, 6 (part)', why: 'w', ...o });

describe('planResearchedChanges', () => {
  it('plans a change held to the value it read, every written column set and expected', () => {
    const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({})]);
    expect(plan.refused).toEqual([]);
    expect(plan.changes).toBe(1);
    expect(plan.positions[0].set).toEqual({ chapters_adapted: '5, 6 (part)', start_chapter: 5, chapter: 6, volume: 1, source: 'manual' });
    expect(plan.positions[0].expect).toEqual({ chapters_adapted: '5-6', start_chapter: 5, chapter: 6, volume: 1, source: 'manual' });
    expect(researchApplyFlags(plan)).toBe(`--apply --expect-changes 1 --expect-plan ${plan.hash}`);
  });
  it('refuses a change whose stored value is not the one the verdict read, naming both', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, chapters_adapted: '5-7' })]), [change({})]);
    expect(plan.refused).toEqual(['s ep 2 chapters_adapted: stored "5-7", the verdict was written against "5-6"']);
    expect(plan.positions).toEqual([]);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('a change already at its new value stands, so a second run plans nothing', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, chapters_adapted: '5, 6 (part)' })]), [change({})]);
    expect(plan.standing).toHaveLength(1);
    expect(plan.positions).toEqual([]);
    expect(plan.changes).toBe(0);
  });
  it('P8: a derivation-tier row moves to the manual tier', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, source: 'afg' })]), [change({})]);
    expect(plan.positions[0].set.source).toBe('manual');
    expect(plan.positions[0].expect.source).toBe('afg');
  });
  it('A44: a position ruled position-less is held', () => {
    const a = row({ series_id: 'sailor-moon', episode: 74 });
    const plan = planResearchedChanges(input([a]), [change({ series_id: 'sailor-moon', episode: 74 })]);
    expect(plan.positions[0].held).toEqual(['A44: ruled position-less; refused']);
  });
  it('A1: a filler row is held', () => {
    const plan = planResearchedChanges(input([row({ episode: 2 })], 'filler'), [change({})]);
    expect(plan.positions[0].held).toEqual(['A1: a filler row carries no anchor; refused']);
  });
  it('A10: a START the leading partial moves is held, never forced', () => {
    const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({ new: '4 (the second half), 5-6' })]);
    expect(plan.positions[0].held[0]).toMatch(/^A10 would move START 5 -> 4/);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('A47: an END the trailing scrap moves is held, read against the planned START of ep + 1', () => {
    const stored = [row({ episode: 2, chapter: 7, chapters_adapted: '5-7' }), row({ episode: 3, start_chapter: 8, chapter: 9, chapters_adapted: '8-9' })];
    const ch = [change({ old: '5-7', new: '5-6, 7 (teaser)' })];
    expect(planResearchedChanges(input(stored), ch).positions[0].held).toEqual([]); // the stored ep 3 starts on 8: the tail is no one's
    const plan = planResearchedChanges(input(stored), [...ch, change({ episode: 3, field: 'start_chapter', old: '8', new: '7' })]);
    expect(plan.positions[0].held[0]).toMatch(/^A47 would move END 7 -> 6/);
  });
  it('derives the volume of a moved END from the boundary table', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, chapter: 7, volume: 2, chapters_adapted: '5-7' })]), [change({ old: '5-7', new: '5-6' }), change({ field: 'end_chapter', old: '7', new: '6' })]);
    expect(plan.positions[0].set).toMatchObject({ chapter: 6, volume: 1 });
    expect(plan.positions[0].gates).toContain('volume v2 -> v1 (derived from the boundary table)');
  });
  it('appends the batch\'s note words after the stored note once, and expects the stored note', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, note: 'old words' })]), [change({})], { note: 'batch words' });
    expect(plan.positions[0].set.note).toBe('old words | batch words');
    expect(plan.positions[0].expect.note).toBe('old words');
    const again = planResearchedChanges(input([row({ episode: 2, note: 'old words | batch words' })]), [change({})], { note: 'batch words' });
    expect(again.positions[0].set.note).toBe('old words | batch words');
  });
  it('the hash moves with any value the plan writes', () => {
    const a = planResearchedChanges(input([row({ episode: 2 })]), [change({})]);
    const b = planResearchedChanges(input([row({ episode: 2 })]), [change({ new: '5, 6 (most)' })]);
    expect(a.hash).not.toBe(b.hash);
  });
});

/** a fake client: each update(...)…select() is ONE statement over the rows, its filters its WHERE */
function fakeClient(tables: Record<string, Record<string, unknown>[]>): AnchorClient {
  const filtered = (table: string, onRun: (rows: Record<string, unknown>[]) => Record<string, unknown>[]) => {
    const tests: ((r: Record<string, unknown>) => boolean)[] = [];
    const run = () => onRun(tables[table].filter((r) => tests.every((t) => t(r))));
    const f = {
      eq: (c: string, v: unknown) => (tests.push((r) => r[c] === v), f),
      is: (c: string, v: null) => (tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (tests.push((r) => vs.includes(r[c])), f),
      select: () => Promise.resolve({ data: run(), error: null }),
      then: (ok: (x: { data: Record<string, unknown>[]; error: null }) => unknown) => Promise.resolve({ data: run(), error: null }).then(ok),
    };
    return f;
  };
  return {
    from: (table) => ({
      update: (set) => filtered(table, (rows) => rows.map((r) => Object.assign(r, set))),
      select: () => filtered(table, (rows) => rows.map((r) => ({ ...r }))),
    }),
  } as unknown as AnchorClient;
}

describe('applyResearchedPlan', () => {
  const log = () => {};
  it('writes each planned position by compare-and-set', async () => {
    const stored = row({ episode: 2, source: 'afg' });
    const plan = planResearchedChanges(input([stored]), [change({})]);
    const table = [{ ...stored }];
    const got = await applyResearchedPlan({ client: fakeClient({ chapter_anchors: table, series: [] }), plan, expectChanges: 1, expectPlan: plan.hash, log });
    expect(got).toEqual({ positions: 1, changes: 1 });
    expect(table[0]).toMatchObject({ chapters_adapted: '5, 6 (part)', source: 'manual' });
  });
  it('a row changed between the dry run and the apply is never overwritten: the run stops naming both values', async () => {
    const stored = row({ episode: 2, source: 'afg' });
    const plan = planResearchedChanges(input([stored]), [change({})]);
    const table = [{ ...stored, chapters_adapted: '5-7', chapter: 7 }]; // the afg cron re-derived the row after the dry run
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: table, series: [] }), plan, expectChanges: 1, expectPlan: plan.hash, log }))
      .rejects.toThrow(/s ep 2: the row is not what the plan read\. Planned against .*"chapters_adapted":"5-6".*stored now .*"chapters_adapted":"5-7"/);
    expect(table[0].chapters_adapted).toBe('5-7');
  });
  it('a race that leaves the counts equal still stops the run (a count is no guard)', async () => {
    const stored = row({ episode: 2 });
    const plan = planResearchedChanges(input([stored]), [change({})]);
    const table = [{ ...stored, source: 'wiki' }]; // one row, as planned; another session's write changed its tier
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: table, series: [] }), plan, expectChanges: 1, expectPlan: plan.hash, log })).rejects.toThrow(/not what the plan read/);
    expect(table[0].chapters_adapted).toBe('5-6');
  });
  it('refuses a plan other than the dry run\'s, and a held one, before any write', async () => {
    const stored = row({ episode: 2 });
    const plan = planResearchedChanges(input([stored]), [change({})]);
    const table = [{ ...stored }];
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: table, series: [] }), plan, expectChanges: 1, expectPlan: '000000000000', log })).rejects.toThrow(/Dry-run again/);
    const held = planResearchedChanges(input([stored], 'filler'), [change({})]);
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: table, series: [] }), plan: held, expectChanges: 1, expectPlan: held.hash, log })).rejects.toThrow(/held by a gate/);
    expect(table[0].chapters_adapted).toBe('5-6');
  });
  it('review sets asterisk_review pending only where it is null', async () => {
    const stored = row({ episode: 2 });
    const plan = planResearchedChanges(input([stored]), [change({})]);
    const series = [{ id: 's', asterisk_review: null as string | null }, { id: 't', asterisk_review: null as string | null }];
    await applyResearchedPlan({ client: fakeClient({ chapter_anchors: [{ ...stored }], series }), plan, expectChanges: 1, expectPlan: plan.hash, review: true, log });
    expect(series.map((s) => s.asterisk_review)).toEqual(['pending', null]);
    const approved = [{ id: 's', asterisk_review: 'approved' as string | null }];
    await applyResearchedPlan({ client: fakeClient({ chapter_anchors: [{ ...stored }], series: approved }), plan, expectChanges: 1, expectPlan: plan.hash, review: true, log });
    expect(approved[0].asterisk_review).toBe('approved');
  });
});

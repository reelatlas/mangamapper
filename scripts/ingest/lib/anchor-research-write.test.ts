// The writer of a researched sentence, START or END (batch 26 wave 1, RM89): the plan's gates, the read value it is held
// to, and the apply's compare-and-set, over a fake client that runs each UPDATE as one statement. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { applyResearchedPlan, planResearchedChanges, researchApplyFlags, type AnchorClient, type ResearchChange, type ResearchInput, type StoredAnchor } from './anchor-research-write';
import { EPISODE_CHAPTER_DERIVATION_WRITERS, EPISODE_CHAPTER_RESEARCH_WRITERS } from './episode-chapters';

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
  it.each(EPISODE_CHAPTER_DERIVATION_WRITERS.map((w) => [w]))('P8: a %s row moves to the manual tier', (source) => {
    const plan = planResearchedChanges(input([row({ episode: 2, source })]), [change({})]);
    expect(plan.positions[0].set.source).toBe('manual');
    expect(plan.positions[0].expect.source).toBe(source);
  });
  it.each(EPISODE_CHAPTER_RESEARCH_WRITERS.map((w) => [w]))('P8: a %s row keeps its tier', (source) => {
    expect(planResearchedChanges(input([row({ episode: 2, source })]), [change({})]).positions[0].set.source).toBe(source);
  });
  it('START above END after the changes is held, both named', () => {
    const end = planResearchedChanges(input([row({ episode: 2 })]), [change({ field: 'end_chapter', old: '6', new: '3' })]);
    expect(end.positions[0].held).toContain('START 5 is above END 3');
    expect(researchApplyFlags(end)).toBeNull();
    const start = planResearchedChanges(input([row({ episode: 2 })]), [change({ field: 'start_chapter', old: '5', new: '9' })]);
    expect(start.positions[0].held).toContain('START 9 is above END 6');
  });
  it.each([[''], [' '], ['1e1'], ['0x10'], ['7 '], ['null'], ['-1'], ['+5'], ['07'], ['6.']])('a START written as %j is refused by name, never coerced', (v) => {
    const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({ field: 'start_chapter', old: '5', new: v })]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused).toEqual([`s ep 2 start_chapter: ${JSON.stringify(v)} is not a chapter number (digits, or digits with a decimal part)`]);
  });
  it('a decimal END, as the numeric column holds (545.5), is a chapter number', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, chapters_adapted: '5-6, 6.5' })]), [change({ field: 'end_chapter', old: '6', new: '6.5' })]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions[0].set.chapter).toBe(6.5);
  });
  it('a second change of one field of one position is refused, both named; never last-wins', () => {
    const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({ new: 'A 5, 6' }), change({ new: 'B 5, 6' })]);
    expect(plan.refused).toEqual(['s ep 2 chapters_adapted: changed twice ("A 5, 6" and "B 5, 6"); one change a field']);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('a change whose old is its new is no change: not planned, not counted, no tier move', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, source: 'afg' })]), [change({ old: '5-6', new: '5-6' })]);
    expect(plan.positions).toEqual([]);
    expect(plan.changes).toBe(0);
    expect(plan.standing).toEqual(['s ep 2 chapters_adapted: its old and new are both "5-6"; no change']);
  });
  it('a stored NULL is matched by no old, "" included', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, chapters_adapted: null })]), [change({ old: '', new: '5-6' })]);
    expect(plan.refused).toEqual(['s ep 2 chapters_adapted: stored null, the verdict was written against ""']);
  });
  it('a START change is read against the stored previous position\'s END (A47 on ep - 1)', () => {
    const stored = [row({ episode: 2, chapter: 7, chapters_adapted: '5-6, 7 (teaser)', volume: 2 }), row({ episode: 3, start_chapter: 8, chapter: 9, chapters_adapted: '7 (rest), 8-9', volume: 2 })];
    const plan = planResearchedChanges(input(stored), [change({ episode: 3, field: 'start_chapter', old: '8', new: '7' })]);
    expect(plan.positions[0].held).toEqual([expect.stringMatching(/^A47 would move END 7 -> 6 on ep 2, against this START 7/)]);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  // the neighbor table (the writer's header), one case a row; ep 2 ends on a teaser of ch 7, ep 3 starts on 8 today
  describe('the neighbor table', () => {
    const pair = (o2: Partial<StoredAnchor> = {}) => [row({ episode: 2, chapter: 7, chapters_adapted: '5-6, 7 (teaser)', volume: 2, ...o2 }), row({ episode: 3, start_chapter: 8, chapter: 9, chapters_adapted: '7 (rest), 8-9', volume: 2 })];
    const start7 = change({ episode: 3, field: 'start_chapter', old: '8', new: '7' });
    const heldOf = (p: ReturnType<typeof planResearchedChanges>) => p.positions.flatMap((x) => x.held);
    it('next absent: the END is read against no next START (the tail stands)', () => {
      const plan = planResearchedChanges(input([row({ episode: 2, chapter: 7, chapters_adapted: '5-7' })]), [change({ old: '5-7', new: '5-6, 7 (teaser)' })]);
      expect(plan.positions[0].gates).toContain('A47 END 7 holds (no-next; next START none)');
    });
    it('next present, not planned (here a filler row): the END is read against its stored START', () => {
      const st = [row({ episode: 2, chapter: 7, chapters_adapted: '5-7' }), row({ episode: 3, start_chapter: 7, chapter: 9, chapters_adapted: null })];
      const plan = planResearchedChanges({ ...input(st), types: [{ series_id: 's', number: 2, type: 'canon' }, { series_id: 's', number: 3, type: 'filler' }] }, [change({ old: '5-7', new: '5-6, 7 (teaser)' })]);
      expect(heldOf(plan)).toEqual([expect.stringMatching(/^A47 would move END 7 -> 6/)]);
    });
    it('next planned: the END is read against its planned START', () => {
      const plan = planResearchedChanges(input(pair({ chapters_adapted: '5-7' })), [start7, change({ old: '5-7', new: '5-6, 7 (teaser)' })]);
      expect(heldOf(plan)).toEqual([expect.stringMatching(/^A47 would move END 7 -> 6 \(/)]);
    });
    it('previous, this START unchanged: nothing is read on it', () => {
      const plan = planResearchedChanges(input(pair()), [change({ episode: 3, old: '7 (rest), 8-9', new: '7 (rest), 8, 9' })]);
      expect(plan.positions[0].gates.join()).not.toMatch(/ep 2/);
    });
    it('previous absent: nothing is read, nothing held', () => {
      expect(heldOf(planResearchedChanges(input([pair()[1]]), [start7]))).toEqual([]);
    });
    it('previous present, not planned, with no sentence: read, and nothing to move', () => {
      expect(heldOf(planResearchedChanges(input(pair({ chapters_adapted: null })), [start7]))).toEqual([]);
    });
    it('previous present and only LISTED (its change already stands, or its old is its new): read as stored, held', () => {
      for (const listed of [change({ old: '5-7', new: '5-6, 7 (teaser)' }), change({ old: '5-6, 7 (teaser)', new: '5-6, 7 (teaser)' })]) {
        const plan = planResearchedChanges(input(pair()), [start7, listed]);
        expect(plan.positions.map((x) => x.episode)).toEqual([3]);
        expect(heldOf(plan)).toEqual([expect.stringMatching(/^A47 would move END 7 -> 6 on ep 2, against this START 7/)]);
      }
    });
    it('previous planned (its END lowered off the teaser): read once, on its own row at its planned END; nothing held', () => {
      const plan = planResearchedChanges(input(pair()), [start7, change({ field: 'end_chapter', old: '7', new: '6' })]);
      expect(heldOf(plan)).toEqual([]);
      expect(plan.positions.find((x) => x.episode === 3)!.gates.join()).not.toMatch(/on ep 2/);
      expect(researchApplyFlags(plan)).toMatch(/--expect-changes 2 /);
    });
    it('previous planned: read on its own row, against this planned START', () => {
      const plan = planResearchedChanges(input(pair({ chapters_adapted: '5-7' })), [start7, change({ old: '5-7', new: '5-6, 7 (teaser)' })]);
      expect(plan.positions.find((x) => x.episode === 2)!.held).toEqual([expect.stringMatching(/^A47 would move END 7 -> 6 \(/)]);
      expect(plan.positions.find((x) => x.episode === 3)!.gates.join()).not.toMatch(/on ep 2/);
    });
  });
  it('a START or END equal to the stored number written another way ("5.0" on 5) is no change: no tier move', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, source: 'afg' })]), [change({ field: 'start_chapter', old: '5', new: '5.0' })]);
    expect(plan.positions).toEqual([]);
    expect(plan.standing).toEqual(['s ep 2 start_chapter: "5.0" is the stored "5"; no change']);
  });
  it('a sentence-only change keeps the stored volume', () => {
    const plan = planResearchedChanges(input([row({ episode: 2, volume: 9 })]), [change({})]);
    expect(plan.positions[0].set.volume).toBe(9);
  });
  it('an END change with no boundary table writes no volume (null, as volumeAtWrite answers)', () => {
    const noTable: ResearchInput = { ...input([row({ episode: 2, chapter: 7, volume: 2, chapters_adapted: '5-7' })]), bounds: new Map() };
    const plan = planResearchedChanges(noTable, [change({ field: 'end_chapter', old: '7', new: '6' }), change({ old: '5-7', new: '5-6' })]);
    expect(plan.positions[0].set.volume).toBeNull();
    expect(plan.positions[0].gates).toContain('volume v2 -> v· (no boundary row for the new END)');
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
    expect(plan.positions[0].gates).toContain("volume v2 -> v1 (the boundary table's for the new END)");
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

/** a fake client with SQL's NULL semantics: each update(...)…select() is ONE statement over the rows, its filters its
 * WHERE; `= x` never matches a NULL (nor `= NULL` anything), only IS NULL does */
function fakeClient(tables: Record<string, Record<string, unknown>[]>): AnchorClient {
  const filtered = (table: string, onRun: (rows: Record<string, unknown>[]) => Record<string, unknown>[]) => {
    const tests: ((r: Record<string, unknown>) => boolean)[] = [];
    const run = () => onRun(tables[table].filter((r) => tests.every((t) => t(r))));
    const f = {
      eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && r[c] === v), f),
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
  it('a NULL the plan read is compared by IS: a row whose NULL START was filled since the dry run is not written', async () => {
    const stored = row({ episode: 2, start_chapter: null });
    const plan = planResearchedChanges(input([stored]), [change({})]);
    const same = [{ ...stored }];
    await applyResearchedPlan({ client: fakeClient({ chapter_anchors: same, series: [] }), plan, expectChanges: 1, expectPlan: plan.hash, log });
    expect(same[0].chapters_adapted).toBe('5, 6 (part)');
    const filled = [{ ...stored, start_chapter: 4 }];
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: filled, series: [] }), plan, expectChanges: 1, expectPlan: plan.hash, log })).rejects.toThrow(/not what the plan read/);
    expect(filled[0].chapters_adapted).toBe('5-6');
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

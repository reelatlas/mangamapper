// The writer of a researched sentence, START or END (batch 26 wave 1, RM89): the plan's gates, the read value it is held
// to, and the apply's compare-and-set, over a fake client that runs each UPDATE as one statement. Pure; no DB: lib/db.ts
// is stood in for (lib/anchors.ts opens it on import), so the back-jump check is the repo's own isRearrangementAnchor.
import { describe, expect, it, vi } from 'vitest';
import { annotationLines, applyResearchedPlan, deletionLines, firstPositionLines, holdsWords, planResearchedChanges, positionItemsOf, readResearchInput, researchApplyFlags, researchPlanHash, seasonLines, type AnchorClient, type FirstPosition, type NewAnnotation, type PositionMapEntry, type ResearchChange, type ResearchInput, type ResearchOptions, type SeriesMark, type StoredAnchor } from './anchor-research-write';
import { ENTRIES as STANDING, standingAnnotationHolds } from './rulings/standing-annotations';
import { unruledLines } from '../research/batch26/w1-common';
import { isRearrangementAnchor, REARRANGEMENT_KINDS } from './rearrangement';
import { EPISODE_CHAPTER_DERIVATION_WRITERS, EPISODE_CHAPTER_RESEARCH_WRITERS } from './episode-chapters';
import { edgeKey, type EdgeRow } from './episode-edges';

vi.mock('./db', async () => (await import('./fixtures/fake-db')).fakeDbModule(() => { throw new Error('no database in this test'); }));

const row = (o: Partial<StoredAnchor> & { episode: number }): StoredAnchor => ({ series_id: 's', chapter: 6, start_chapter: 5, chapters_adapted: '5-6', volume: 1, source: 'manual', note: null, ...o });
const input = (anchors: StoredAnchor[], type = 'canon'): ResearchInput => ({
  anchors,
  types: anchors.map((a) => ({ series_id: a.series_id, number: a.episode, type })),
  bounds: new Map([['s', [{ volume: 1, chapter_start: 1, chapter_end: 6 }, { volume: 2, chapter_start: 7, chapter_end: 12 }]]]),
});
/** a position's chapter rows as A10 and A47 read them (lib/episode-edges.ts), keyed as the writer keys them */
const er = (unit: number, extent: EdgeRow['extent'] = 'whole', more: Partial<EdgeRow> = {}): EdgeRow => ({ unit, extent, reshown: false, ...more });
const rowsAt = (...at: [number, EdgeRow[]][]): Map<string, EdgeRow[]> => new Map(at.map(([ep, rs]) => [edgeKey('s', ep), rs]));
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
  // `old: null` (RM81 wave 1): the verdict read the field stored NULL; a position that holds only an END gains its START
  // and its sentence as changes, through every gate (hunter-x-hunter eps 80-136, jujutsu-kaisen eps 47 and 59)
  describe('a field stored NULL, filled by `old: null`', () => {
    const bare = (o: Partial<StoredAnchor> = {}) => row({ episode: 2, start_chapter: null, chapters_adapted: null, source: 'afg', ...o });
    it('a NULL START and a NULL sentence are filled, held to the NULLs read; A10 and A47 run, P8 moves the tier', () => {
      const plan = planResearchedChanges(input([bare()]), [change({ field: 'start_chapter', old: null, new: '5' }), change({ old: null, new: '5-6' })]);
      expect(plan.refused).toEqual([]);
      expect(plan.changes).toBe(2);
      expect(plan.positions[0].changes.map((c) => [c.field, c.old, c.new])).toEqual([['start_chapter', null, 5], ['chapters_adapted', null, '5-6']]);
      expect(plan.positions[0].set).toEqual({ chapters_adapted: '5-6', start_chapter: 5, chapter: 6, volume: 1, source: 'manual' });
      expect(plan.positions[0].expect).toEqual({ chapters_adapted: null, start_chapter: null, chapter: 6, volume: 1, source: 'afg' });
      expect(plan.positions[0].gates).toEqual(expect.arrayContaining(['A10, A47: the position holds no chapter rows; its edges are not read (RM78)', 'tier afg -> manual (P8)']));
      expect(researchApplyFlags(plan)).toBe(`--apply --expect-changes 2 --expect-plan ${plan.hash}`);
    });
    it('a NULL START filled is held where A10 moves it, never forced', () => {
      const plan = planResearchedChanges({ ...input([bare({ chapters_adapted: '4 (the second half), 5-6' })]), rows: rowsAt([2, [er(4, 'partially_adapted'), er(5), er(6)]]) }, [change({ field: 'start_chapter', old: null, new: '5' })]);
      expect(plan.positions[0].held).toEqual(['A10 would move START 5 -> 4 (first-showing-before)']);
      expect(researchApplyFlags(plan)).toBeNull();
    });
    it('a NULL sentence filled alone keeps the stored START and END; A10 reads it', () => {
      const plan = planResearchedChanges({ ...input([row({ episode: 2, chapters_adapted: null })]), rows: rowsAt([2, [er(5), er(6)]]) }, [change({ old: null, new: '5-6' })]);
      expect(plan.refused).toEqual([]);
      expect(plan.positions[0].set).toMatchObject({ chapters_adapted: '5-6', start_chapter: 5, chapter: 6 });
      expect(plan.positions[0].expect).toMatchObject({ chapters_adapted: null });
      expect(plan.positions[0].gates).toEqual(expect.arrayContaining(['A10 START 5 holds on its rows', 'A47 END 6 holds on its rows']));
    });
    it('`old: null` against a stored value is refused, both named; one already at its new stands', () => {
      const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({ field: 'start_chapter', old: null, new: '4' }), change({ old: null, new: '5, 6 (part)' })]);
      expect(plan.refused).toEqual(['s ep 2 start_chapter: stored "5", the verdict was written against a stored NULL', 's ep 2 chapters_adapted: stored "5-6", the verdict was written against a stored NULL']);
      expect(plan.positions).toEqual([]);
      expect(planResearchedChanges(input([row({ episode: 2 })]), [change({ field: 'start_chapter', old: null, new: '5' })]).standing).toEqual(['s ep 2 start_chapter: already "5"']);
    });
    it('a stored NULL against a string old is refused as before, both named', () => {
      const plan = planResearchedChanges(input([bare()]), [change({ field: 'start_chapter', old: '5', new: '4' })]);
      expect(plan.refused).toEqual(['s ep 2 start_chapter: stored null, the verdict was written against "5"']);
    });
    it('`old: null` on END is refused by name: an END is never NULL on a stored row', () => {
      const plan = planResearchedChanges(input([bare()]), [change({ field: 'end_chapter', old: null, new: '7' })]);
      expect(plan.refused).toEqual(['s ep 2 end_chapter: the verdict was written against a stored NULL, and an END is never NULL on a stored row (the column is the position)']);
      expect(plan.positions).toEqual([]);
    });
  });
  // A10 and A47 since 2026-12-20 (my call 5 of RM81 wave 2): each edge on its own position's rows, never a neighbor's
  describe('the edges, on the position\'s own rows', () => {
    it('reads no neighbor: ep 3\'s START moved onto a chapter ep 2 ends in is a shared chapter, both stand', () => {
      const stored = [row({ episode: 2, chapter: 7, chapters_adapted: '5-6, 7 (p.1-3)', volume: 2 }), row({ episode: 3, start_chapter: 8, chapter: 9, chapters_adapted: '7 (p.4-19), 8-9', volume: 2 })];
      const rows = rowsAt([2, [er(5), er(6), er(7, 'partially_adapted')]], [3, [er(7, 'partially_adapted'), er(8), er(9)]]);
      const plan = planResearchedChanges({ ...input(stored), rows }, [change({ episode: 3, field: 'start_chapter', old: '8', new: '7' })]);
      expect(plan.positions[0].held).toEqual([]);
      expect(plan.positions[0].gates).toEqual(expect.arrayContaining(['A10 START 7 holds on its rows', 'A47 END 9 holds on its rows']));
      expect(plan.positions[0].gates.join()).not.toMatch(/ep 2/);
    });
    it('the rows the package writes win over the stored ones', () => {
      const plan = planResearchedChanges({ ...input([row({ episode: 2 })]), rows: rowsAt([2, [er(4, 'partially_adapted'), er(5), er(6)]]) }, [change({})], { rows: rowsAt([2, [er(5), er(6)]]) });
      expect(plan.positions[0].held).toEqual([]);
    });
    it('a position with no rows has its edges unread, said in its gates, never held', () => {
      const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({})]);
      expect(plan.positions[0].gates).toContain('A10, A47: the position holds no chapter rows; its edges are not read (RM78)');
      expect(plan.positions[0].held).toEqual([]);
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
  it('A10: a first showing of the chapter before START, at any size, moves it: held, never forced', () => {
    const plan = planResearchedChanges({ ...input([row({ episode: 2 })]), rows: rowsAt([2, [er(4, 'partially_adapted', { story_weight: null }), er(5), er(6)]]) }, [change({ new: '4 (p.18-19), 5-6' })]);
    expect(plan.positions[0].held).toEqual(['A10 would move START 5 -> 4 (first-showing-before)']);
    expect(researchApplyFlags(plan)).toBeNull();
    // a re-shown page, a moved scene and a glimpse never do
    for (const lead of [er(4, 'partially_adapted', { reshown: true }), er(4, 'moved_scene'), er(4, 'partially_adapted', { story_weight: 'glimpse' })]) {
      expect(planResearchedChanges({ ...input([row({ episode: 2 })]), rows: rowsAt([2, [lead, er(5), er(6)]]) }, [change({})]).positions[0].held).toEqual([]);
    }
  });
  it('A10 and A47: a story row two chapters or more beyond an edge holds the position for curation', () => {
    const plan = planResearchedChanges({ ...input([row({ episode: 2 })]), rows: rowsAt([2, [er(2), er(5), er(6), er(9)]]) }, [change({})]);
    expect(plan.positions[0].held).toEqual([
      'A10: a first showing of 2, two chapters or more before START 5: a moved scene not marked so, or the START; curate',
      'A47: a first showing of 9, two chapters or more past END 6: a moved scene not marked so, or the END; curate',
    ]);
  });
  it('A47: a first-time tail of the chapter after END, at any size, moves it; a later scene pulled forward does not (call 3)', () => {
    const plan = planResearchedChanges({ ...input([row({ episode: 2 })]), rows: rowsAt([2, [er(5), er(6), er(7, 'partially_adapted')]]) }, [change({ new: '5-6, 7 (p.1-3)' })]);
    expect(plan.positions[0].held).toEqual(['A47 would move END 6 -> 7 (first-showing-after)']);
    expect(planResearchedChanges({ ...input([row({ episode: 2 })]), rows: rowsAt([2, [er(5), er(6), er(7, 'moved_scene')]]) }, [change({})]).positions[0].held).toEqual([]);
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

/** upsertAnnotation over a fake table, its key (series_id, episode, kind): `ignoreDuplicates` leaves a stored row as it
 * is, as the database's ON CONFLICT DO NOTHING does; without it the row is replaced (a merge upsert). `race` lands a row
 * of the key between the writer's read and its write */
function upsertInto(table: Record<string, unknown>[], race?: Record<string, unknown>) {
  return async (a: Record<string, unknown>, opts?: { ignoreDuplicates?: boolean }) => {
    if (race) table.push({ ...race });
    const stored = table.find((r) => r.series_id === a.series_id && r.episode === a.episode && r.kind === a.kind);
    if (stored && opts?.ignoreDuplicates) return;
    if (stored) Object.assign(stored, a); else table.push({ ...a });
  };
}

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
      // a plain INSERT under chapter_anchors' key (series_id, episode): a row that stands refuses it, as the database does
      insert: (row: Record<string, unknown>) => ({
        select: () => {
          const t = tables[table];
          if (t.some((r) => r.series_id === row.series_id && r.episode === row.episode)) return Promise.resolve({ data: null, error: { message: 'duplicate key value violates unique constraint "chapter_anchors_pkey"' } });
          t.push({ ...row });
          return Promise.resolve({ data: [{ series_id: row.series_id, episode: row.episode }], error: null });
        },
      }),
      delete: () => filtered(table, (rows) => { for (const r of rows) tables[table].splice(tables[table].indexOf(r), 1); return rows; }),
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
  it('a NULL START and sentence filled by `old: null` are written by IS NULL; one filled since the dry run is not written over', async () => {
    const stored = row({ episode: 2, start_chapter: null, chapters_adapted: null, source: 'afg' });
    const plan = planResearchedChanges(input([stored]), [change({ field: 'start_chapter', old: null, new: '5' }), change({ old: null, new: '5-6' })]);
    const same = [{ ...stored }];
    expect(await applyResearchedPlan({ client: fakeClient({ chapter_anchors: same, series: [] }), plan, expectChanges: 2, expectPlan: plan.hash, log })).toEqual({ positions: 1, changes: 2 });
    expect(same[0]).toMatchObject({ start_chapter: 5, chapters_adapted: '5-6', chapter: 6, source: 'manual' });
    const filled = [{ ...stored, chapters_adapted: '5-6 (another session)' }];
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: filled, series: [] }), plan, expectChanges: 2, expectPlan: plan.hash, log }))
      .rejects.toThrow(/s ep 2: the row is not what the plan read\. Planned against .*"chapters_adapted":null.*stored now .*"chapters_adapted":"5-6 \(another session\)"/);
    expect(filled[0]).toMatchObject({ start_chapter: null, chapters_adapted: '5-6 (another session)', source: 'afg' });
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

// A FIRST POSITION (the writer's header): a position for an episode that holds none, planned with the changes and the
// deletions in one plan and one hash, the back-jump read by lib/anchors.ts#isRearrangementAnchor
describe('first positions', () => {
  const check: ResearchOptions = { isRearrangement: isRearrangementAnchor };
  const first = (o: Partial<FirstPosition> = {}): FirstPosition => ({ series_id: 's', episode: 2, sentence: '5-6', start: '5', end: '6', why: 'w', ...o });
  const typed = (anchors: ResearchInput['anchors'], types: Record<number, string | null>, sid = 's'): ResearchInput => ({
    ...input(anchors),
    types: Object.entries(types).map(([n, type]) => ({ series_id: sid, number: Number(n), type })),
  });

  it('a first position on a canon row with no position plans an insert with the derived volume, the manual tier and the note', () => {
    const plan = planResearchedChanges(typed([], { 2: 'canon' }), [], { ...check, firsts: [first()], note: 'batch words' });
    expect(plan.refused).toEqual([]);
    expect(plan.firsts[0].held).toEqual([]);
    expect(plan.firsts[0].set).toEqual({ series_id: 's', episode: 2, chapters_adapted: '5-6', start_chapter: 5, chapter: 6, volume: 1, source: 'manual', note: 'batch words' });
    expect(plan.firsts[0].gates).toContain("volume v1 (the boundary table's for the END)");
    expect(plan.changes).toBe(1);
    expect(researchApplyFlags(plan)).toBe(`--apply --expect-changes 1 --expect-plan ${plan.hash}`);
  });
  it('a first position on a filler row is held (A1)', () => {
    const plan = planResearchedChanges(typed([], { 2: 'filler' }), [], { ...check, firsts: [first()] });
    expect(plan.firsts[0].held).toEqual(['A1: a filler row carries no anchor; held']);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('a first position on a row ruled position-less is held (A44)', () => {
    const plan = planResearchedChanges(typed([], { 74: 'canon' }, 'sailor-moon'), [], { ...check, firsts: [first({ series_id: 'sailor-moon', episode: 74 })] });
    expect(plan.firsts[0].held).toEqual(['A44: ruled position-less; held']);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('a first position on an episode with no row is held', () => {
    const plan = planResearchedChanges(typed([], {}), [], { ...check, firsts: [first()] });
    expect(plan.firsts[0].held).toEqual([expect.stringMatching(/^no episode row/)]);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('a first position where a position is stored is refused, both named', () => {
    const plan = planResearchedChanges(typed([row({ episode: 2 })], { 2: 'canon' }), [], { ...check, firsts: [first({ sentence: '5, 6' })] });
    expect(plan.refused).toEqual(['s ep 2 first position: a position is stored there ("5-6", START 5, END 6); the first position is "5, 6", START 5, END 6. A stored position is changed, stated as changes']);
    expect(plan.firsts).toEqual([]);
    expect(researchApplyFlags(plan)).toBeNull();
  });
  it('a first position standing at its planned values is reported standing and writes nothing', () => {
    const plan = planResearchedChanges(typed([row({ episode: 2 })], { 2: 'canon' }), [], { ...check, firsts: [first({ start: '5.0' })] });
    expect(plan.standing).toEqual(['s ep 2 first position: already stands at "5-6", START 5, END 6']);
    expect(plan.firsts).toEqual([]);
    expect(plan.changes).toBe(0);
  });
  it.each([[{ start: 'x' }, 'START "x" is not a chapter number'], [{ end: '6 ' }, 'END "6 " is not a chapter number'], [{ start: '7' }, 'START 7 is above END 6'], [{ sentence: ' ' }, 'no sentence']])('a first position %j is refused by name', (o, said) => {
    const plan = planResearchedChanges(typed([], { 2: 'canon' }), [], { ...check, firsts: [first(o)] });
    expect(plan.firsts).toEqual([]);
    expect(plan.refused).toEqual([expect.stringContaining(`s ep 2 first position: ${said}`)]);
  });
  it('with no check handed in, the plan reads the lib\'s own isRearrangementAnchor (lib/rearrangement.ts)', () => {
    const stored = [row({ episode: 7, start_chapter: 9, chapter: 9, chapters_adapted: '9' })];
    const plan = planResearchedChanges(typed(stored, { 6: 'canon', 7: 'canon' }), [], { firsts: [first({ episode: 6, sentence: '11', start: '11', end: '11' })] });
    expect(plan.firsts[0].held).toEqual([expect.stringMatching(/^A41 back-jump made: this END 11 puts ep 7's END 9 below it/)]);
  });
  it('a first position that puts a later stored END below it is held on itself (the back-jump it makes)', () => {
    const stored = [row({ episode: 7, start_chapter: 9, chapter: 9, chapters_adapted: '9' })];
    const plan = planResearchedChanges(typed(stored, { 6: 'canon', 7: 'canon' }), [], { ...check, firsts: [first({ episode: 6, sentence: '11', start: '11', end: '11' })] });
    expect(plan.firsts[0].held).toEqual([expect.stringMatching(/^A41 back-jump made: this END 11 puts ep 7's END 9 below it/)]);
  });
  it('a first position\'s edges are read on the rows the package writes for it, never on ep - 1', () => {
    const teaser = { ...row({ episode: 2, chapter: 7, chapters_adapted: '5-6, 7 (p.1-3)', volume: 2 }), continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null };
    const third = first({ episode: 3, sentence: '7 (p.4-19), 8', start: '7', end: '8' });
    const read = planResearchedChanges(typed([teaser], { 2: 'canon', 3: 'canon' }), [], { ...check, firsts: [third], rows: rowsAt([3, [er(7, 'partially_adapted'), er(8)]]) });
    expect(read.firsts[0].held).toEqual([]);
    expect(read.firsts[0].gates).toEqual(expect.arrayContaining(['A10 START 7 holds on its rows', 'A47 END 8 holds on its rows']));
    const moved = planResearchedChanges(typed([teaser], { 2: 'canon', 3: 'canon' }), [], { ...check, firsts: [third], rows: rowsAt([3, [er(6, 'partially_adapted'), er(7, 'partially_adapted'), er(8)]]) });
    expect(moved.firsts[0].held).toEqual(['A10 would move START 7 -> 6 (first-showing-before)']);
  });
  it('a plan of changes alone hashes as main\'s writer hashed it (pinned: a printed apply line holds)', () => {
    // the literals are what origin/main 1fffa26f's planResearchedChanges gives for these two plans (computed 2026-12-16)
    const plan = planResearchedChanges(input([row({ episode: 2 })]), [change({})]);
    expect(plan.hash).toBe('132e5f6dcc9d');
    expect(plan.hash).toBe(researchPlanHash(plan.positions));
    const moved = planResearchedChanges(input([row({ episode: 2, chapter: 7, volume: 2, chapters_adapted: '5-7' })]), [change({ old: '5-7', new: '5-6' }), change({ field: 'end_chapter', old: '7', new: '6' })]);
    expect(moved.hash).toBe('cadafafc189f');
    expect(moved.positions[0].held).toEqual([]);
  });
  it('the plan hash changes when a first position\'s value changes', () => {
    const at = (o: Partial<FirstPosition>) => planResearchedChanges(typed([], { 2: 'canon' }), [], { ...check, firsts: [first(o)] }).hash;
    expect(new Set([at({}), at({ end: '7', sentence: '5-7' }), at({ sentence: '5, 6' }), at({ start: '6' })]).size).toBe(4);
  });
  it('the reader reads every annotation of the series (no kind filter): isRearrangementAnchor picks the back-jump\'s kinds', async () => {
    const asked: [string, string, unknown][] = [];
    const reader = async <T,>(table: string, select: string, filter: (q: any) => any): Promise<T[]> => { // eslint-disable-line @typescript-eslint/no-explicit-any
      const rec = { in: (c: string, v: unknown) => (asked.push([table, c, v]), rec), order: () => rec };
      filter(rec);
      void select;
      return [];
    };
    await readResearchInput(reader, ['s'], async () => []);
    expect(asked.filter(([t]) => t === 'episode_annotations')).toEqual([['episode_annotations', 'series_id', ['s']]]);
    expect(REARRANGEMENT_KINDS).toEqual(['rearranged', 'graft']); // the kinds the stored rows are read for, by the function
  });

  // blood-blockade-battlefront season 1, the case in hand: the list stored as one sentence on the filler finale (ep 12),
  // canon eps 1-10 bare. Ten first positions, the rearranged annotation on the jump row and A6's deletion of the
  // carrier, one plan; the back-jump at ep 7 (ch 9 after ep 6's 11); chs 3, 7 and 10 never adapted
  describe('the season case: ten first positions, the jump row\'s annotation and the filler carrier\'s deletion', () => {
    const SENTENCE = 'S1 out of order: 1 (+2-3 elem.), 4, 5, 6, 8, 11, 9, 12, 13, 14; 11-12 anime-original';
    const carrier = (episode = 12, continued: number | null = null) => ({ ...row({ episode, start_chapter: 1, chapter: 14, chapters_adapted: SENTENCE, volume: 3, note: 'august' }), continue_chapter: continued, continue_kind: continued == null ? null : 'walk', continue_note: null, continue_source: continued == null ? null : 'healer' });
    const lists: [number, string, string, string][] = [[1, '1-2', '1', '2'], [2, '4', '4', '4'], [3, '5', '5', '5'], [4, '6', '6', '6'], [5, '8', '8', '8'], [6, '11', '11', '11'], [7, '9', '9', '9'], [8, '12', '12', '12'], [9, '13', '13', '13'], [10, '14', '14', '14']];
    const firsts = lists.map(([episode, sentence, start, end]) => first({ episode, sentence, start, end }));
    const season = (carrierAt = 12, annotations: ResearchInput['annotations'] = [], continued: number | null = null): ResearchInput => ({
      anchors: [carrier(carrierAt, continued)],
      types: [...Array.from({ length: 10 }, (_, i) => ({ series_id: 's', number: i + 1, type: 'canon' })), { series_id: 's', number: 11, type: 'filler' }, { series_id: 's', number: 12, type: 'filler' }],
      bounds: new Map([['s', [{ volume: 1, chapter_start: 1, chapter_end: 4 }, { volume: 2, chapter_start: 5, chapter_end: 9 }, { volume: 3, chapter_start: 10, chapter_end: 14 }]]]),
      annotations,
    });
    const del = (episode = 12) => [{ series_id: 's', episode, rule: 'A1' as const, why: 'the carrier on a filler row (A1, A6)' }];
    const ruled = { series_id: 's', episode: 7, kind: 'rearranged', chapters: '9', note: 'ch 9 after ch 11' };
    const ruling: NewAnnotation = { ...ruled, kind: 'rearranged', why: 'w' };
    // the map, as a batch states it: ONE list of entries, applyMap's shape
    const MAP: PositionMapEntry[] = [
      ...lists.map(([episode, sentence, start, end]): PositionMapEntry => ({ kind: 'first_position', series: 's', episode, sentence, start, end, source: 'bbb.json', why: 'w' })),
      { kind: 'annotation_new', series: 's', episode: 7, annotation: 'rearranged', chapters: '9', note: 'ch 9 after ch 11', why: 'w' },
      { kind: 'delete_position', series: 's', episode: 12, sentence: SENTENCE, start: '1', end: '14', why: 'the carrier on a filler row (A1, A6)' },
    ];

    it('orders the plan: the first positions by episode, the deletion apart; one count, one hash', () => {
      const plan = planResearchedChanges(season(), [], { ...check, firsts, deletions: del() });
      expect(plan.refused).toEqual([]);
      expect(plan.firsts.map((f) => f.episode)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
      expect(plan.deletions.map((d) => d.episode)).toEqual([12]);
      expect(plan.changes).toBe(11);
      expect(plan.firsts.map((f) => f.set.volume)).toEqual([1, 1, 2, 2, 2, 3, 2, 3, 3, 3]);
    });
    it('reads each first position\'s edges on its own rows: none stored or planned here, so none is read', () => {
      const plan = planResearchedChanges(season(), [], { ...check, firsts, deletions: del() });
      expect(plan.firsts.every((f) => f.gates.includes('A10, A47: the position holds no chapter rows; its edges are not read (RM78)'))).toBe(true);
    });
    it('holds the back-jump at ep 7 without its legal-maker, and only it', () => {
      const plan = planResearchedChanges(season(), [], { ...check, firsts, deletions: del() });
      expect(plan.firsts.filter((f) => f.held.length).map((f) => f.episode)).toEqual([7]);
      expect(plan.firsts[6].held).toEqual(["A41 back-jump: END 9 falls below ep 6's END 11, and no rearranged or graft annotation on ep 7 names ch 9, stored or new (isRearrangementAnchor); held"]);
      expect(researchApplyFlags(plan)).toBeNull();
      // an annotation that does not name ch 9, or syncAnchors' own auto-graft, is no legal-maker (fail closed)
      expect(planResearchedChanges(season(12, [{ ...ruled, chapters: '8' }]), [], { ...check, firsts }).firsts[6].held).toHaveLength(1);
      expect(planResearchedChanges(season(12, [{ ...ruled, kind: 'graft', note: 'AFG chart lists bonus/fractional chapter(s) 9' }]), [], { ...check, firsts }).firsts[6].held).toHaveLength(1);
    });
    it('passes the back-jump with its legal-maker stored, or written new by the same plan', () => {
      const stored = planResearchedChanges(season(12, [ruled]), [], { ...check, firsts, deletions: del() });
      expect(stored.firsts.flatMap((f) => f.held)).toEqual([]);
      expect(stored.firsts[6].gates).toContain("A41 back-jump ruled: END 9 below ep 6's END 11, by a rearranged or graft annotation on ep 7 naming ch 9");
      expect(researchApplyFlags(stored)).toMatch(/^--apply --expect-changes 11 /);
      const fresh = planResearchedChanges(season(), [], { ...check, firsts, deletions: del(), annotations: [ruling] });
      expect(fresh.firsts.flatMap((f) => f.held)).toEqual([]);
      expect(fresh.annotations.map((a) => a.set)).toEqual([{ ...ruled, origin: 'research' }]);
      expect(fresh.changes).toBe(12);
      expect(fresh.hash).not.toBe(stored.hash); // the new annotation is part of what the apply is held to
      // a new one that meets a stored one of its kind is refused; the stored one (it names ch 9) still rules the jump
      const refusedOne = planResearchedChanges(season(12, [{ ...ruled, chapters: '9, 10' }]), [], { ...check, firsts, annotations: [ruling] });
      expect(refusedOne.firsts[6].held).toHaveLength(0);
      expect(refusedOne.refused).toEqual([expect.stringMatching(/^s ep 7 new rearranged: one of its kind stands/)]);
    });
    it('the season as ONE map: the plan, and the dry run\'s three line shapes and the season table, as text', () => {
      const input = season(12, [], 15);
      const plan = planResearchedChanges(input, [], { ...check, ...positionItemsOf(MAP) });
      expect(plan.refused).toEqual([]);
      expect([...plan.firsts, ...plan.positions].flatMap((p) => p.held)).toEqual([]);
      expect(plan.changes).toBe(12);
      expect(researchApplyFlags(plan)).toBe(`--apply --expect-changes 12 --expect-plan ${plan.hash}`);
      expect(annotationLines(plan)).toEqual(['  s ep 7 — stored: canon → proposed: + rearranged 9: "ch 9 after ch 11"', '    why: w']);
      expect(firstPositionLines(plan).filter((l) => /^ {2}s ep/.test(l))).toEqual(lists.map(([ep, sentence, start, end], i) => `  s ep ${ep} — stored: canon, no position → proposed: "${sentence}", START ${start}, END ${end}, vol ${[1, 1, 2, 2, 2, 3, 2, 3, 3, 3][i]} (derived)`));
      expect(firstPositionLines(plan)).toContain('    why: w (rests on bbb.json)');
      expect(deletionLines(plan)).toEqual([
        `  s ep 12 — stored: filler, "${SENTENCE}", START 1, END 14, continue 15 → proposed: no position (A1)`,
        "    said: its continue 15 (healer) goes with the row; the coverage healer derives the season's continue on the rows that stand after the apply (C2)",
        '    why: the carrier on a filler row (A1, A6)',
      ]);
      expect(seasonLines(input, plan).join('\n')).toBe([
        '  s after the apply, eps 1-12 (stored and planned together):',
        '    ep 1  canon  "1-2"  START 1  END 2  vol 1  (placed)',
        '    ep 2  canon  "4"  START 4  END 4  vol 1  (placed)',
        '    ep 3  canon  "5"  START 5  END 5  vol 2  (placed)',
        '    ep 4  canon  "6"  START 6  END 6  vol 2  (placed)',
        '    ep 5  canon  "8"  START 8  END 8  vol 2  (placed)',
        '    ep 6  canon  "11"  START 11  END 11  vol 3  (placed)',
        '    ep 7  canon  "9"  START 9  END 9  vol 2  (placed)',
        '    ep 8  canon  "12"  START 12  END 12  vol 3  (placed)',
        '    ep 9  canon  "13"  START 13  END 13  vol 3  (placed)',
        '    ep 10  canon  "14"  START 14  END 14  vol 3  (placed)',
        '    ep 11  filler  no position',
        '    ep 12  filler  no position (deleted)',
      ].join('\n'));
    });
    it('an annotation_new meeting a stored one of its kind with other content is refused, both named; the same content stands', () => {
      const other = planResearchedChanges(season(12, [{ ...ruled, chapters: '9-10', note: 'older words' }]), [], { ...check, firsts, annotations: [ruling] });
      expect(other.refused).toEqual(['s ep 7 new rearranged: one of its kind stands (chapters "9-10", note "older words"); the new one is chapters "9", note "ch 9 after ch 11", and an upsert of the kind replaces the stored fact. A stored annotation is corrected (lib/annotation-research-write.ts) or retired (A45), never written over']);
      expect(other.annotations).toEqual([]);
      expect(researchApplyFlags(other)).toBeNull();
      const same = planResearchedChanges(season(12, [ruled]), [], { ...check, firsts, annotations: [ruling] });
      expect(same.standing).toEqual(['s ep 7 new rearranged: already stands (chapters "9", note "ch 9 after ch 11")']);
      expect(same.annotations).toEqual([]);
    });
    it('an annotation_new upsertAnnotation\'s gate refuses, or a standing T26 ruling holds, is refused by name', () => {
      const unlabelled = planResearchedChanges(season(), [], { ...check, annotations: [{ ...ruling, kind: 'side_source', chapters: '9', note: 'a work' }] });
      expect(unlabelled.refused).toEqual([expect.stringMatching(/^s ep 7 new side_source: upsertAnnotation's gate refuses it: kind 'side_source' must carry the work label/)]);
      const e = STANDING.find((x) => x.value.some((y) => ['rearranged', 'partial', 'divergence', 'graft'].includes(y.kind)))!, v = e.value.find((y) => ['rearranged', 'partial', 'divergence', 'graft'].includes(y.kind))!;
      const held = planResearchedChanges({ ...season(), types: [{ series_id: e.seriesId, number: v.episodes[0], type: 'canon' }] }, [], { ...check, annotations: [{ series_id: e.seriesId, episode: v.episodes[0], kind: v.kind, chapters: null, note: 'n', why: 'w' }] });
      expect(held.refused).toEqual([expect.stringContaining('a standing T26 ruling holds this key')]);
    });
    it('a delete_position whose stored sentence changed since the ruling is refused, both named', () => {
      const moved = { ...season(), anchors: [{ ...carrier(), chapters_adapted: 'S1 out of order: 1, 4' }] };
      const plan = planResearchedChanges(moved, [], { ...check, ...positionItemsOf(MAP.filter((e) => e.kind === 'delete_position')) });
      expect(plan.refused).toEqual([`s ep 12: stored "S1 out of order: 1, 4", START 1, END 14; the deletion was ruled against "${SENTENCE}", START 1, END 14`]);
      expect(plan.deletions).toEqual([]);
      expect(researchApplyFlags(plan)).toBeNull();
    });
    it('applies the annotation, the first positions, then deletes the carrier; a second run plans and writes nothing', async () => {
      const plan = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(MAP) });
      const anchors: Record<string, unknown>[] = [{ ...carrier() }];
      const annotations: Record<string, unknown>[] = [];
      const upsert = upsertInto(annotations);
      const said: string[] = [];
      const client = fakeClient({ chapter_anchors: anchors, series: [], episode_annotations: annotations });
      expect(await applyResearchedPlan({ client, plan, expectChanges: 12, expectPlan: plan.hash, upsert, log: (s) => said.push(s) })).toEqual({ positions: 12, changes: 12 });
      expect(said.map((s) => s.match(/^ {2}(annotated|placed|deleted) s ep (\d+)/)!.slice(1).join(' '))).toEqual(['annotated 7', ...lists.map(([ep]) => `placed ${ep}`), 'deleted 12']);
      expect(anchors.map((a) => [a.episode, a.chapters_adapted, a.start_chapter, a.chapter, a.source])).toEqual(lists.map(([ep, sentence, start, end]) => [ep, sentence, Number(start), Number(end), 'manual']));
      const again = planResearchedChanges({ ...season(), anchors: anchors as unknown as StoredAnchor[], annotations: annotations as unknown as SeriesMark[] }, [], { ...check, ...positionItemsOf(MAP) });
      expect(again.changes).toBe(0);
      expect(again.standing).toHaveLength(12);
      const before = JSON.stringify([anchors, annotations]);
      expect(await applyResearchedPlan({ client, plan: again, expectChanges: 0, expectPlan: again.hash, upsert, log: () => {} })).toEqual({ positions: 0, changes: 0 });
      expect(JSON.stringify([anchors, annotations])).toBe(before);
    });
    it('an annotation of the kind that appeared since the dry run stops the run before any write, both named', async () => {
      const plan = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(MAP) });
      const anchors: Record<string, unknown>[] = [{ ...carrier() }];
      const annotations: Record<string, unknown>[] = [{ ...ruled, chapters: '9-10' }];
      const upsert = vi.fn(async () => {});
      await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: anchors, series: [], episode_annotations: annotations }), plan, expectChanges: 12, expectPlan: plan.hash, upsert, log: () => {} }))
        .rejects.toThrow(/s ep 7 rearranged: a row of the kind appeared since the dry run \(.*"chapters":"9-10".*\); the plan writes .*"chapters":"9".*Nothing written there\. Already written: no annotation written; no position placed; nothing deleted$/);
      expect(upsert).not.toHaveBeenCalled();
      expect(anchors).toHaveLength(1);
    });
    // ---- round 3 (the blind read of 2026-12-16): the season's stops, its hash, its held entries in print
    const placeMap = (o: { annotation?: Partial<NewAnnotation> } = {}) => MAP.map((e) => (e.kind === 'annotation_new' && o.annotation ? { ...e, ...o.annotation } as PositionMapEntry : e));
    it('the season with an annotation_new on ep 7 naming ch 8: ep 7 is held, the jump unruled', () => {
      const plan = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(placeMap({ annotation: { chapters: '8' } })) });
      expect(plan.firsts.filter((f) => f.held.length).map((f) => f.episode)).toEqual([7]);
      expect(researchApplyFlags(plan)).toBeNull();
    });
    it('a first position END 9.5 on ep 7: ruled by an annotation naming "9.5", held by one naming "9-10"', () => {
      const at95 = firsts.map((f) => (f.episode === 7 ? { ...f, sentence: '9.5', start: '9.5', end: '9.5' } : f));
      const plan = (chapters: string) => planResearchedChanges(season(), [], { ...check, firsts: at95, annotations: [{ ...ruling, chapters }] });
      expect(plan('9.5').firsts[6].held).toEqual([]);
      expect(plan('9-10').firsts[6].held).toEqual([expect.stringMatching(/^A41 back-jump: END 9.5 falls below ep 6's END 11/)]);
    });
    it('the season\'s hash moves with the deletion\'s stored values and with the annotation\'s note', () => {
      const base = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(MAP) }).hash;
      const noted = planResearchedChanges({ ...season(), anchors: [{ ...carrier(), note: 'august | later words' }] }, [], { ...check, ...positionItemsOf(MAP) });
      expect(noted.refused).toEqual([]);
      expect(noted.hash).not.toBe(base);
      expect(planResearchedChanges(season(), [], { ...check, ...positionItemsOf(placeMap({ annotation: { note: 'other words' } })) }).hash).not.toBe(base);
    });
    it('the season, the carrier\'s note changed before the delete: the run stops naming all it wrote; a new dry run plans the one deletion', async () => {
      const plan = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(MAP) });
      const anchors: Record<string, unknown>[] = [{ ...carrier(), note: 'august | a cron wrote here' }];
      const annotations: Record<string, unknown>[] = [];
      const client = fakeClient({ chapter_anchors: anchors, series: [], episode_annotations: annotations });
      await expect(applyResearchedPlan({ client, plan, expectChanges: 12, expectPlan: plan.hash, upsert: upsertInto(annotations), log: () => {} }))
        .rejects.toThrow(/^s ep 12 delete: the row is not what the plan read \(planned against .*"note":"august".*\)\. Nothing deleted there\. Already written: annotation rearranged\{9\} on s ep 7 written; positions placed: s 1-10; nothing deleted$/);
      const again = planResearchedChanges({ ...season(), anchors: anchors as unknown as StoredAnchor[], annotations: annotations as unknown as SeriesMark[] }, [], { ...check, ...positionItemsOf(MAP) });
      expect(again.standing).toHaveLength(11); // ten placements and the annotation
      expect(again.deletions.map((d) => [d.episode, d.expect.note])).toEqual([[12, 'august | a cron wrote here']]);
      expect(again.changes).toBe(1);
      // the same flags as the first run: the plan moved, so the apply refuses before any write
      await expect(applyResearchedPlan({ client, plan: again, expectChanges: 12, expectPlan: plan.hash, upsert: upsertInto(annotations), log: () => {} })).rejects.toThrow(/the plan is 1 changes, .*; the run expected 12, .*\. Dry-run again\. Nothing written/);
    });
    it('the season, the INSERT refused at ep 7: the stop names the annotation left written and the placements before it', async () => {
      const plan = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(MAP) });
      const anchors: Record<string, unknown>[] = [{ ...carrier() }, { ...row({ episode: 7, chapters_adapted: '9', start_chapter: 9, chapter: 9 }) }];
      const annotations: Record<string, unknown>[] = [];
      await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: anchors, series: [], episode_annotations: annotations }), plan, expectChanges: 12, expectPlan: plan.hash, upsert: upsertInto(annotations), log: () => {} }))
        .rejects.toThrow(/^s ep 7: the INSERT was refused .*Nothing written there\. Already written: annotation rearranged\{9\} on s ep 7 written; positions placed: s 1-6; nothing deleted$/);
    });
    it('the new annotation is written by an upsert that cannot replace: a row that lands between the read and the write stays, and the run stops', async () => {
      const plan = planResearchedChanges(season(), [], { ...check, ...positionItemsOf(MAP) });
      const anchors: Record<string, unknown>[] = [{ ...carrier() }];
      const annotations: Record<string, unknown>[] = [];
      const raced = { ...ruled, chapters: '9-10', note: 'landed in between' };
      await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: anchors, series: [], episode_annotations: annotations }), plan, expectChanges: 12, expectPlan: plan.hash, upsert: upsertInto(annotations, raced), log: () => {} }))
        .rejects.toThrow(/^s ep 7 rearranged: read back after the write, .*"chapters":"9-10".*; planned .*"chapters":"9".*nothing written over it\. Already written: no annotation written; no position placed; nothing deleted$/);
      expect(annotations).toEqual([raced]); // never replaced
      expect(anchors).toHaveLength(1);
    });
    it('a held entry prints as held, never as proposed, and the season table says it is not the apply\'s', () => {
      const input = season();
      const plan = planResearchedChanges(input, [], { ...check, ...positionItemsOf(MAP.filter((e) => e.kind !== 'annotation_new')) });
      expect(firstPositionLines(plan)).toContain(`  s ep 7 — stored: canon, no position → held: A41 back-jump: END 9 falls below ep 6's END 11, and no rearranged or graft annotation on ep 7 names ch 9, stored or new (isRearrangementAnchor); held (would place "9", START 9, END 9, vol 2 (derived))`);
      const table = seasonLines(input, plan);
      expect(table[0]).toBe('  s as it would stand if the held entries were curated, eps 1-12 (stored and planned together):');
      expect(table[7]).toBe(`    ep 7  canon  "9"  START 9  END 9  vol 2  (held: A41 back-jump: END 9 falls below ep 6's END 11, and no rearranged or graft annotation on ep 7 names ch 9, stored or new (isRearrangementAnchor); held)`);
    });
    it('a refused first position prints as refused, with its reason, in the lines and the table', () => {
      const input = { ...season(), anchors: [carrier(), { ...row({ episode: 3, chapters_adapted: '5 (part)', start_chapter: 5, chapter: 5 }), continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }] };
      const plan = planResearchedChanges(input, [], { ...check, ...positionItemsOf(MAP) });
      const reason = 'a position is stored there ("5 (part)", START 5, END 5); the first position is "5", START 5, END 5. A stored position is changed, stated as changes';
      expect(firstPositionLines(plan)).toContain(`  s ep 3 — stored: canon, "5 (part)", START 5, END 5 → refused: ${reason} (asked "5", START 5, END 5)`);
      expect(seasonLines(input, plan)[3]).toBe(`    ep 3  canon  "5 (part)"  START 5  END 5  vol 1  (stored; first position refused: ${reason})`);
    });
  });
  it('the apply: an insert that meets a row that appeared since the dry run stops, naming both', async () => {
    const plan = planResearchedChanges(typed([], { 2: 'canon', 3: 'canon' }), [], { ...check, firsts: [first(), first({ episode: 3, sentence: '7', start: '7', end: '7' })] });
    const appeared = { ...row({ episode: 3, chapters_adapted: '7-8', start_chapter: 7, chapter: 8 }) };
    const table: Record<string, unknown>[] = [appeared];
    await expect(applyResearchedPlan({ client: fakeClient({ chapter_anchors: table, series: [] }), plan, expectChanges: 2, expectPlan: plan.hash, log: () => {} }))
      .rejects.toThrow(/s ep 3: the INSERT was refused \(duplicate key[^)]*\)\. Planned .*"chapters_adapted":"7".*; stored now .*"chapters_adapted":"7-8".*Nothing written there\. Already written: no annotation written; positions placed: s 2; nothing deleted$/);
    expect(table.find((r) => r.episode === 3)).toEqual(appeared); // never written over
    expect(table.find((r) => r.episode === 2)).toMatchObject({ chapters_adapted: '5-6', source: 'manual' }); // the one before it stays written
  });
  // ---- round 3 (the blind read of 2026-12-16): the table's cases, one a row
  it('filler ep 11 END 14 and canon ep 13 END 12 stored; first ep 10 END 14 and delete ep 11: ep 10 is held (the carrier hides no jump)', () => {
    const anchors = [{ ...row({ episode: 11, chapters_adapted: '14', start_chapter: 14, chapter: 14 }), continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }, row({ episode: 13, chapters_adapted: '12', start_chapter: 12, chapter: 12 })];
    const ten = first({ episode: 10, sentence: '14', start: '14', end: '14' });
    const plan = planResearchedChanges(typed(anchors, { 10: 'canon', 11: 'filler', 13: 'canon' }), [], { ...check, firsts: [ten], deletions: [{ series_id: 's', episode: 11, rule: 'A1', why: 'w' }] });
    expect(plan.firsts[0].held).toEqual([expect.stringMatching(/^A41 back-jump made: this END 14 puts ep 13's END 12 below it/)]);
    // the same end state with no carrier stored: held the same way
    expect(planResearchedChanges(typed([anchors[1]], { 10: 'canon', 13: 'canon' }), [], { ...check, firsts: [ten] }).firsts[0].held).toEqual(plan.firsts[0].held);
  });
  it('filler ep 2 "5-6" stored; the same first position and the deletion of ep 2: the first position is refused', () => {
    const plan = planResearchedChanges(typed([{ ...row({ episode: 2 }), continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }], { 2: 'filler' }), [], { ...check, firsts: [first()], deletions: [{ series_id: 's', episode: 2, rule: 'A1', why: 'w' }] });
    expect(plan.refused).toEqual([expect.stringMatching(/^s ep 2 first position: the same plan deletes the position stored here/)]);
    expect(plan.firsts).toEqual([]);
    expect(plan.standing).toEqual([]);
  });
  it('two first positions on ep 2: "placed twice"', () => {
    const plan = planResearchedChanges(typed([], { 2: 'canon' }), [], { ...check, firsts: [first(), first({ sentence: '5' , end: '5' })] });
    expect(plan.refused).toEqual(['s ep 2 first position: placed twice; one first position an episode']);
  });
  it('a first position and a change on ep 2: the change is refused, the first position planned', () => {
    const plan = planResearchedChanges(typed([], { 2: 'canon' }), [change({})], { ...check, firsts: [first()] });
    expect(plan.refused).toEqual(['s ep 2: no chapter_anchors position today; a change never mints one (a first position does)']);
    expect(plan.firsts.map((f) => f.episode)).toEqual([2]);
  });
  it('a read-back that finds 0 rows after the INSERT throws', async () => {
    const plan = planResearchedChanges(typed([], { 2: 'canon' }), [], { ...check, firsts: [first()] });
    const client = fakeClient({ chapter_anchors: [], series: [] });
    const from = client.from.bind(client);
    client.from = ((t: 'chapter_anchors') => ({ ...from(t), insert: () => ({ select: async () => ({ data: [{ series_id: 's', episode: 2 }], error: null }) }) })) as typeof client.from; // the INSERT answers, no row lands
    await expect(applyResearchedPlan({ client, plan, expectChanges: 1, expectPlan: plan.hash, log: () => {} })).rejects.toThrow(/^s ep 2: read back after the INSERT, 0 rows hold the planned columns .*; one expected\./);
  });
  it('a first position\'s END is never held back by the next episode\'s START (the neighbor table retired 2026-12-20)', () => {
    const stored = [row({ episode: 3, chapters_adapted: '7 (p.4-19), 8-9', start_chapter: 7, chapter: 9, volume: 2 })];
    const plan = planResearchedChanges(typed(stored, { 2: 'canon', 3: 'canon' }), [], { ...check, firsts: [first({ sentence: '5-6, 7 (p.1-3)', end: '7' })], rows: rowsAt([2, [er(5), er(6), er(7, 'partially_adapted')]]) });
    expect(plan.firsts[0].held).toEqual([]);
  });
  it('an untyped episode row holds a first position (its type decides)', () => {
    const plan = planResearchedChanges(typed([], { 2: null }), [], { ...check, firsts: [first()] });
    expect(plan.firsts[0].held).toEqual(['an untyped row: its type decides whether it takes a position (A1); held until it is typed']);
  });
  it('an annotation_new on an episode with no row is held, and printed as held', () => {
    const plan = planResearchedChanges(typed([], {}), [], { ...check, annotations: [{ series_id: 's', episode: 7, kind: 'rearranged', chapters: '9', note: 'n', why: 'w' }] });
    expect(plan.annotations[0].held).toEqual([expect.stringMatching(/^no episode row/)]);
    expect(researchApplyFlags(plan)).toBeNull();
    expect(annotationLines(plan)[0]).toMatch(/^ {2}s ep 7 — stored: no row → held: no episode row.* \(would write \+ rearranged 9: "n"\)$/);
  });
  it('the T26 test is one function: standingAnnotationHolds reads the map or the entries handed in', () => {
    const entries = [{ seriesId: 's', value: [{ episodes: [7], kind: 'rearranged' }] }];
    expect(standingAnnotationHolds('s', 7, 'rearranged', entries)).toBe(true);
    expect(standingAnnotationHolds('s', 7, 'graft', entries)).toBe(false);
  });

  // A41 on CHANGES (round 3): a changed END is read by the same function, on the same set, as a placed one
  describe('A41 on a changed END', () => {
    const pair = () => [row({ episode: 2, chapters_adapted: '5-6', start_chapter: 5, chapter: 6 }), row({ episode: 3, chapters_adapted: '7-8', start_chapter: 7, chapter: 8 })];
    it('a changed END raised above a later stored END is held, the later row named (6 -> 9 above ep 3\'s 8)', () => {
      const plan = planResearchedChanges(input(pair()), [change({ field: 'end_chapter', old: '6', new: '9' })]);
      expect(plan.positions[0].held).toEqual([expect.stringMatching(/^A41 back-jump made: this END 9 puts ep 3's END 8 below it/)]);
      expect(researchApplyFlags(plan)).toBeNull();
    });
    it('a changed END lowered below an earlier END is held on itself', () => {
      const plan = planResearchedChanges(input(pair()), [change({ episode: 3, old: '7-8', new: '4' }), change({ episode: 3, field: 'start_chapter', old: '7', new: '4' }), change({ episode: 3, field: 'end_chapter', old: '8', new: '4' })]);
      expect(plan.positions[0].held).toEqual([expect.stringMatching(/^A41 back-jump: END 4 falls below ep 2's END 6/)]);
    });
    it('ruled by a stored annotation on its own episode naming the END, it applies', () => {
      const plan = planResearchedChanges({ ...input(pair()), annotations: [{ series_id: 's', episode: 3, kind: 'rearranged', chapters: '4', note: 'n' }] }, [change({ episode: 3, old: '7-8', new: '4' }), change({ episode: 3, field: 'start_chapter', old: '7', new: '4' }), change({ episode: 3, field: 'end_chapter', old: '8', new: '4' })]);
      expect(plan.positions[0].held).toEqual([]);
      expect(plan.positions[0].gates).toContain("A41 back-jump ruled: END 4 below ep 2's END 6, by a rearranged or graft annotation on ep 3 naming ch 4");
    });
  });
  it('the dry run does not say "not ruled" of a verdict list the map places by first_position (blood-blockade-battlefront\'s could_not_settle ep 12)', () => {
    const entries: PositionMapEntry[] = [
      { kind: 'first_position', series: 'blood-blockade-battlefront', episode: 1, sentence: '1-2', start: '1', end: '2', source: 'out/blood-blockade-battlefront.json', why: 'w' },
      { kind: 'delete_position', series: 'blood-blockade-battlefront', episode: 12, sentence: 's', start: '1', end: '14', why: 'w' },
    ];
    const lines = unruledLines([], [], 'apart', [], entries);
    expect(lines).toContain('  blood-blockade-battlefront ep 12: could_not_settle in the verdict; the map places the series by first_position on eps 1 and deletes ep 12, its values typed in the map and resting on their own source (out/blood-blockade-battlefront.json), which this check does not read');
    expect(lines.join('\n')).not.toMatch(/blood-blockade-battlefront ep 12: could_not_settle, not ruled/);
    expect(unruledLines([], [], 'apart')).toContain('  blood-blockade-battlefront ep 12: could_not_settle, not ruled');
  });
});

describe('holdsWords (R33: the words a note already carries, as whole words)', () => {
  it('"ch 3" is not held by "ch 30" or inside a longer word; it is held as whole words, past an earlier hit inside one', () => {
    expect(holdsWords('ends at ch 30', 'ch 3')).toBe(false);
    expect(holdsWords('epch 3 opens', 'ch 3')).toBe(false);
    expect(holdsWords('ends at ch 3.', 'ch 3')).toBe(true);
    expect(holdsWords('ch 30, then ch 3', 'ch 3')).toBe(true);
  });
  it('an edge of the words that is not a letter or a digit asks nothing of its neighbor', () => {
    expect(holdsWords('x(p.3)y', '(p.3)')).toBe(true);
  });
  it('an empty note or empty words hold nothing', () => {
    expect(holdsWords(null, 'ch 3')).toBe(false);
    expect(holdsWords('ch 3', '')).toBe(false);
  });
});

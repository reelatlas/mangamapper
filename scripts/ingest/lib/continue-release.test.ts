// lib/continue-release.ts — the release of the hand-set continue points that equal the rule (RM78 step 4, RULES.md line
// 12; my yes of 2026-12-20 to the dry run's call 3; C7): every equal row written what the healer writes once released,
// the rest left; held to the row as read; converges.
import { describe, expect, it } from 'vitest';
import type { AnchorWriteClient } from './anchor-research-write';
import { walkFromInput } from './continues';
import { planContinueReleases, planHealerContinues } from './continue-plans';
import { applyHandContinueRelease, handReleaseFlags, planHandContinueRelease, type ReleaseAnchor } from './continue-release';
import type { WalkAnchor, WalkInput, WalkSeriesRow } from './walk-input';

const S = 'mm-test';
type Cont = Partial<Pick<WalkAnchor, 'continue_chapter' | 'continue_kind' | 'continue_note' | 'continue_source'>>;
const anchor = (series_id: string, episode: number, start: number | null, chapter: number | null, list: string | null, c: Cont = {}): WalkAnchor =>
  ({ series_id, episode, chapter: chapter as number, start_chapter: start, chapters_adapted: list, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'manual', ...c });
const seriesRow = (id: string, o: Partial<WalkSeriesRow> = {}): WalkSeriesRow => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: null, latest_known_chapters: null, ...o });
const M = (chapter: number | null, kind: string | null, note: string | null): Cont => ({ continue_chapter: chapter, continue_kind: kind, continue_note: note, continue_source: 'manual' });
const SERIES = [seriesRow(S), seriesRow('nov', { source_type: 'light_novel', mapping_mode: 'volume' }), seriesRow('loose-one', { mapping_mode: 'loose' })];
/** ep 1 to 6 of S, each END + 1 but ep 3, whose END 9 ep 4 starts on (open, C1); a volume series; a loose one */
const rows = (): WalkAnchor[] => [
  anchor(S, 1, 1, 3, '1-3', M(4, 'walk', 'set by hand')), // equal: the walk stores nothing, so the release clears all four
  anchor(S, 2, 4, 6, '4-6', M(10, 'walk', 'set by hand')), // differs
  anchor(S, 3, 7, 9, '7-9', M(9, 'open', 'mid-chapter, by hand')), // equal: the walk's 9 [open] and its note
  anchor(S, 4, 9, 11, '9-11'),
  anchor(S, 5, 12, 14, '12-14', M(20, 'walk', 'a page-level fact')), // stands by a ruling
  anchor(S, 6, 15, 16, '15-16', { continue_chapter: 17, continue_kind: 'walk', continue_source: 'healer' }), // not manual: not read
  anchor('nov', 1, 1, 2, '1-2'), anchor('nov', 2, 3, 4, '3, 4 (part)', M(4, 'open', 'Vol 4 by hand')), anchor('nov', 3, 4, 5, '4, 5'), // equal, in volumes
  anchor('loose-one', 1, 1, 3, '1-3', M(4, 'walk', 'loose by hand')), // not walked
];
const ruled = (sid: string, ep: number) => (sid === S && ep === 5 ? { episode: 5, chapter: 20, kind: 'walk' as const } : undefined);
const inputOf = (anchors: WalkAnchor[]): WalkInput => ({ series: SERIES, anchors, types: [], annotations: [], chapterRows: new Map() });
const releasePlanOf = (anchors: WalkAnchor[]) => { const input = inputOf(anchors); return planContinueReleases(input, walkFromInput(input, 'healer'), ruled); };
const asAnchors = (xs: WalkAnchor[]): ReleaseAnchor[] => xs as unknown as ReleaseAnchor[];

/** a fake client with SQL's NULL semantics: each update(...)…select() is ONE statement, its filters its WHERE */
function fakeClient(table: Record<string, unknown>[]): AnchorWriteClient {
  const filtered = (onRun: (rs: Record<string, unknown>[]) => Record<string, unknown>[]) => {
    const tests: ((r: Record<string, unknown>) => boolean)[] = [];
    const f = {
      eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && r[c] === v), f),
      is: (c: string, v: null) => (tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (tests.push((r) => vs.includes(r[c])), f),
      select: () => Promise.resolve({ data: onRun(table.filter((r) => tests.every((t) => t(r)))).map((r) => ({ ...r })), error: null }),
    };
    return f;
  };
  return { from: () => ({ update: (set: Record<string, unknown>) => filtered((rs) => rs.map((r) => Object.assign(r, set))), delete: () => filtered((rs) => rs) }) } as unknown as AnchorWriteClient;
}
const log = () => {};

describe('planHandContinueRelease: the equal rows written, every other bucket left', () => {
  const read = rows();
  const plan = planHandContinueRelease(releasePlanOf(read), asAnchors(read));
  const rel = (sid: string, ep: number) => plan.releases.find((x) => x.series_id === sid && x.episode === ep);
  const left = (sid: string, ep: number) => plan.left.find((x) => x.series_id === sid && x.episode === ep);

  it('an equal row: the healer\'s value, kind and note, source healer, held to every column as read', () => {
    expect(rel(S, 3)).toMatchObject({
      set: { continue_chapter: 9, continue_kind: 'open', continue_note: 'Ch 9 partially adapted', continue_source: 'healer' },
      expect: { chapters_adapted: '7-9', start_chapter: 7, chapter: 9, continue_chapter: 9, continue_kind: 'open', continue_note: 'mid-chapter, by hand', continue_source: 'manual' },
      note_changes: true, value_cleared: false,
    });
  });
  it('an equal row whose walk stores nothing: all four cleared', () => {
    expect(rel(S, 1)).toMatchObject({ set: { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null }, value_cleared: true });
    expect(plan.counts.cleared).toBe(1);
  });
  it('a volume-unit series: equal in volumes, released in volumes', () => {
    expect(rel('nov', 2)).toMatchObject({ unit: 'vol', set: { continue_chapter: 4, continue_kind: 'open', continue_source: 'healer' } });
  });
  it('differs, stands by a ruling and not walked are left, each with why, never written', () => {
    expect(left(S, 2)).toMatchObject({ bucket: 'differs', why: expect.stringMatching(/the row or the rule is put right/) });
    expect(left(S, 5)).toMatchObject({ bucket: 'stands_by_ruling', why: 'stands by ruled in CURATED_CONTINUES' });
    expect(left('loose-one', 1)).toMatchObject({ bucket: 'not_walked', why: 'not walked: a loose series (A40)' });
    for (const [sid, ep] of [[S, 2], [S, 5], ['loose-one', 1]] as const) expect(rel(sid, ep)).toBeUndefined();
    expect(rel(S, 6)).toBeUndefined();
  });
  it('the counts, and the apply line', () => {
    expect(plan.counts).toEqual({ releases: 3, cleared: 1, kind_changes: 1, note_changes: 3, refused: 0, differs: 1, stands_by_ruling: 1, not_walked: 1 });
    expect(handReleaseFlags(plan)).toBe(`--apply --expect-rows 3 --expect-plan ${plan.hash}`);
    expect(plan.hash).toMatch(/^[0-9a-f]{12}$/);
  });
  it('a row whose stored value moved since the release plan read it is refused, never planned', () => {
    const moved = rows().map((a) => (a.series_id === S && a.episode === 3 ? { ...a, continue_chapter: 10 } : a));
    const p = planHandContinueRelease(releasePlanOf(read), asAnchors(moved));
    expect(p.releases.map((x) => `${x.series_id}#${x.episode}`)).toEqual([`${S}#1`, 'nov#2']);
    expect(p.refused).toEqual([expect.stringMatching(/^mm-test ep 3: the row is not what the release plan read/)]);
  });
});

describe('applyHandContinueRelease: one compare-and-set UPDATE a row', () => {
  it('writes every release, reads it back, and converges: a second plan releases nothing and the healer leaves the rows', async () => {
    const table = rows();
    const plan = planHandContinueRelease(releasePlanOf(table), asAnchors(table));
    const done = await applyHandContinueRelease({ client: fakeClient(table as unknown as Record<string, unknown>[]), plan, expectRows: 3, expectPlan: plan.hash, log });
    expect(done).toEqual({ written: 3, refused: [] });
    expect(table.find((a) => a.series_id === S && a.episode === 3)).toMatchObject({ continue_chapter: 9, continue_kind: 'open', continue_note: 'Ch 9 partially adapted', continue_source: 'healer' });
    expect(table.find((a) => a.series_id === S && a.episode === 2)).toMatchObject({ continue_chapter: 10, continue_source: 'manual' }); // differs: untouched
    expect(table.find((a) => a.series_id === 'loose-one')).toMatchObject({ continue_chapter: 4, continue_source: 'manual' }); // not walked: untouched
    const again = releasePlanOf(table);
    expect(again.counts.equal).toBe(0);
    expect(planHandContinueRelease(again, asAnchors(table)).counts.releases).toBe(0);
    const input = inputOf(table);
    const heal = planHealerContinues(input, walkFromInput(input, 'healer'));
    for (const x of plan.releases) expect(heal.steps.find((s) => s.series_id === x.series_id && s.episode === x.episode)).toMatchObject({ action: 'leave', reason: 'settled' });
  });
  it('a row changed since the read is refused and reported, never overwritten; the others are written', async () => {
    const table = rows();
    const plan = planHandContinueRelease(releasePlanOf(table), asAnchors(table));
    const row3 = table.find((a) => a.series_id === S && a.episode === 3)!;
    row3.continue_note = 'changed by another writer';
    const done = await applyHandContinueRelease({ client: fakeClient(table as unknown as Record<string, unknown>[]), plan, expectRows: 3, expectPlan: plan.hash, log });
    expect(done.written).toBe(2);
    expect(done.refused).toEqual([expect.stringMatching(/^mm-test ep 3: the row is not what the plan read/)]);
    expect(row3).toMatchObject({ continue_chapter: 9, continue_note: 'changed by another writer', continue_source: 'manual' });
  });
  it('refuses before any write on a count or a hash not the dry run\'s, or a refused row', async () => {
    const table = rows();
    const plan = planHandContinueRelease(releasePlanOf(table), asAnchors(table));
    const client = fakeClient(table as unknown as Record<string, unknown>[]);
    await expect(applyHandContinueRelease({ client, plan, expectRows: 2, expectPlan: plan.hash, log })).rejects.toThrow(/Dry-run again/);
    await expect(applyHandContinueRelease({ client, plan, expectRows: 3, expectPlan: '000000000000', log })).rejects.toThrow(/Dry-run again/);
    await expect(applyHandContinueRelease({ client, plan: { ...plan, refused: ['x'] }, expectRows: 3, expectPlan: plan.hash, log })).rejects.toThrow(/refused by the plan/);
    expect(table.every((a) => a.continue_source !== 'healer' || (a.series_id === S && a.episode === 6))).toBe(true);
  });
});

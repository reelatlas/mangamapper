// The note corrections and the curated deletions of lib/anchor-research-write.ts (batch 26's follow-ups, 2026-12-16): the
// words a plan holds to, what it refuses by name, and each apply's compare-and-set over a fake client that runs each
// UPDATE or DELETE as one statement. Since R33 (my ruling of 2026-12-20) a note's correction puts its words in place of
// the untrue ones, which the note holds once. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { applyAnchorDeletions, applyNoteCorrections, noteCorrectionLines, planAnchorDeletions, planNoteCorrections, type AnchorWriteClient, type DeletableAnchor, type NoteCorrection, type StoredNotes } from './anchor-research-write';

const notes = (o: Partial<StoredNotes> & { episode: number }): StoredNotes => ({ series_id: 's', note: 'batch 9: ends at ch 4', continue_note: null, source: 'manual', chapter: 3, start_chapter: 3, chapters_adapted: '3', continue_chapter: null, ...o });
const correction = (o: Partial<NoteCorrection>): NoteCorrection => ({ series_id: 's', episode: 2, field: 'note', untrue: 'ends at ch 4', words: 'ends inside ch 3', why: 'w', restsOn: [], ...o });
const anchor = (o: Partial<DeletableAnchor> & { episode: number }): DeletableAnchor => ({ series_id: 's', chapter: 14, start_chapter: 1, chapters_adapted: '1-14', volume: 6, source: 'manual', note: 'n', continue_chapter: 14, continue_kind: null, continue_note: null, continue_source: 'manual', ...o });
const types = (t: Record<number, string>) => Object.entries(t).map(([n, type]) => ({ series_id: 's', number: Number(n), type }));

/** a fake client with SQL's NULL semantics: each update(...) or delete() ... select() is ONE statement over the rows */
function fakeClient(rows: Record<string, unknown>[]): AnchorWriteClient {
  const filtered = (onRun: (hit: Record<string, unknown>[]) => Record<string, unknown>[]) => {
    const tests: ((r: Record<string, unknown>) => boolean)[] = [];
    const f = {
      eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && r[c] === v), f),
      is: (c: string, v: null) => (tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (tests.push((r) => vs.includes(r[c])), f),
      select: () => Promise.resolve({ data: onRun(rows.filter((r) => tests.every((t) => t(r)))), error: null }),
    };
    return f;
  };
  return {
    from: () => ({
      update: (set: Record<string, unknown>) => filtered((hit) => hit.map((r) => Object.assign(r, set))),
      delete: () => filtered((hit) => { for (const r of hit) rows.splice(rows.indexOf(r), 1); return hit; }),
    }),
  } as unknown as AnchorWriteClient;
}
const log = () => {};

describe('planNoteCorrections', () => {
  it('R33 (was: appends after " | "): puts the words in place of the untrue ones, holding the stored note as read', () => {
    const plan = planNoteCorrections([notes({ episode: 2 })], [correction({})]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions[0].set).toEqual({ note: 'batch 9: ends inside ch 3' });
    expect(plan.positions[0].expect).toEqual({ note: 'batch 9: ends at ch 4' });
  });
  it('R33: corrects a continue_note the same way, and leaves the note alone', () => {
    const plan = planNoteCorrections([notes({ episode: 2, continue_note: 'CURATED: ep 3 opens at ch 5' })], [correction({ field: 'continue_note', untrue: 'opens at ch 5' })]);
    expect(Object.keys(plan.positions[0].set)).toEqual(['continue_note']);
    expect(plan.positions[0].set.continue_note).toBe('CURATED: ep 3 ends inside ch 3');
  });
  it('R33: a note of several rulings\' clauses keeps every other clause, word for word', () => {
    const note = 'CONVERTED: open the book at ch 139 | was 140 [parity]: | batch 9: ends at ch 4 — 金牛宮 | ';
    const plan = planNoteCorrections([notes({ episode: 2, note })], [correction({})]);
    expect(plan.positions[0].set.note).toBe('CONVERTED: open the book at ch 139 | was 140 [parity]: | batch 9: ends inside ch 3 — 金牛宮 | ');
  });
  it('R33: untrue found twice is refused, naming the count', () => {
    const plan = planNoteCorrections([notes({ episode: 2, note: 'batch 9: ends at ch 4 | batch 12: ends at ch 4' })], [correction({})]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused).toEqual(['s ep 2 note: the stored note holds "ends at ch 4" 2 times; a correction replaces words found once, so name enough of them to be found once']);
  });
  it('R33: words that hold the untrue ones are refused; a note that holds both the untrue words and the words is refused', () => {
    expect(planNoteCorrections([notes({ episode: 2 })], [correction({ words: 'ends at ch 4, not 5' })]).refused[0]).toContain('a second run would find them again');
    expect(planNoteCorrections([notes({ episode: 2, note: 'batch 9: ends at ch 4 | ends inside ch 3' })], [correction({})]).refused[0]).toContain('holds both');
  });
  it('R33: the plan prints each position\'s stored note and its planned one', () => {
    const plan = planNoteCorrections([notes({ episode: 2 }), notes({ episode: 3, note: 'ends inside ch 3' })], [correction({}), correction({ episode: 3 }), correction({ episode: 4 })]);
    expect(noteCorrectionLines(plan)).toEqual([
      '  s ep 2 note',
      '    stored:  "batch 9: ends at ch 4"',
      '    planned: "batch 9: ends inside ch 3"',
      '  STANDS s ep 3 note: already carries the words in place of "ends at ch 4"',
      '  REFUSED s ep 4 note: no chapter_anchors position today',
    ]);
  });
  it('R33: a note that holds the words in the untrue ones\' place stands, so a second run plans nothing', () => {
    const plan = planNoteCorrections([notes({ episode: 2, note: 'batch 9: ends inside ch 3' })], [correction({})]);
    expect(plan.positions).toEqual([]);
    expect(plan.standing).toEqual(['s ep 2 note: already carries the words in place of "ends at ch 4"']);
  });
  it.each([
    ['the corrected words are gone from the note', [notes({ episode: 2, note: 'reworded' })], correction({}), 'does not hold "ends at ch 4" today (found 0 times)'],
    ['a NULL note', [notes({ episode: 2, note: null })], correction({}), 'does not hold "ends at ch 4" today (found 0 times)'],
    ['no row', [], correction({}), 'no chapter_anchors position today'],
    ['empty words', [notes({ episode: 2 })], correction({ words: ' ' }), 'names the words it replaces'],
  ])('refuses by name: %s', (_, stored, a, said) => {
    const plan = planNoteCorrections(stored, [a]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused[0]).toContain(said);
  });
  it('refuses a second correction of one field of one position', () => {
    const plan = planNoteCorrections([notes({ episode: 2 })], [correction({}), correction({ words: 'other' })]);
    expect(plan.positions).toHaveLength(1);
    expect(plan.refused).toEqual(['s ep 2 note: corrected twice; one correction a field']);
  });
  it('refuses a correction of a position the same apply deletes (a write there lands nothing)', () => {
    const plan = planNoteCorrections([notes({ episode: 2 })], [correction({})], new Set(['s#2']));
    expect(plan.refused[0]).toContain('the same apply deletes');
  });
  it('the hash moves with the words', () => {
    const a = planNoteCorrections([notes({ episode: 2 })], [correction({})]);
    const b = planNoteCorrections([notes({ episode: 2 })], [correction({ words: 'batch 26: other words' })]);
    expect(a.hash).not.toBe(b.hash);
  });
});

describe('applyNoteCorrections', () => {
  it('writes by compare-and-set', async () => {
    const rows: Record<string, unknown>[] = [{ ...notes({ episode: 2 }) }];
    const plan = planNoteCorrections([notes({ episode: 2 })], [correction({})]);
    expect(await applyNoteCorrections({ client: fakeClient(rows), plan, log })).toBe(1);
    expect(rows[0].note).toBe('batch 9: ends inside ch 3');
  });
  it('stops on a row changed since the dry run, writing nothing there', async () => {
    const plan = planNoteCorrections([notes({ episode: 2 })], [correction({})]);
    const rows: Record<string, unknown>[] = [{ ...notes({ episode: 2, note: 'batch 9: ends at ch 4 | another session' }) }];
    await expect(applyNoteCorrections({ client: fakeClient(rows), plan, log })).rejects.toThrow(/not what the plan read/);
    expect(rows[0].note).toBe('batch 9: ends at ch 4 | another session');
  });
  it('refuses a plan with a refusal in it', async () => {
    const plan = planNoteCorrections([], [correction({})]);
    await expect(applyNoteCorrections({ client: fakeClient([]), plan, log })).rejects.toThrow(/refused/);
  });
});

describe('planAnchorDeletions', () => {
  it('plans A1\'s deletion of a filler row, held to every column', () => {
    const plan = planAnchorDeletions({ anchors: [anchor({ episode: 12 })], types: types({ 12: 'filler' }) }, [{ series_id: 's', episode: 12, rule: 'A1', why: 'w' }]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions[0].type).toBe('filler');
    expect(plan.positions[0].expect).toEqual({ chapter: 14, start_chapter: 1, chapters_adapted: '1-14', volume: 6, source: 'manual', note: 'n', continue_chapter: 14, continue_kind: null, continue_note: null, continue_source: 'manual' });
  });
  it.each(['canon', 'mixed'])('refuses to delete a %s row: A1 does not forbid it', (type) => {
    const plan = planAnchorDeletions({ anchors: [anchor({ episode: 12 })], types: types({ 12: type }) }, [{ series_id: 's', episode: 12, rule: 'A1', why: 'w' }]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused[0]).toContain(`typed ${type}, not filler`);
  });
  it('an absent row stands', () => {
    const plan = planAnchorDeletions({ anchors: [], types: types({ 12: 'filler' }) }, [{ series_id: 's', episode: 12, rule: 'A1', why: 'w' }]);
    expect(plan.standing).toEqual(['s ep 12: no anchor stands; nothing to delete']);
  });
});

describe('applyAnchorDeletions', () => {
  const del = [{ series_id: 's', episode: 12, rule: 'A1' as const, why: 'w' }];
  it('deletes the row as read', async () => {
    const rows: Record<string, unknown>[] = [{ ...anchor({ episode: 12 }), episode: 12 }, { ...anchor({ episode: 13 }) }];
    const plan = planAnchorDeletions({ anchors: [anchor({ episode: 12 })], types: types({ 12: 'filler' }) }, del);
    expect(await applyAnchorDeletions({ client: fakeClient(rows), plan, log })).toBe(1);
    expect(rows.map((r) => r.episode)).toEqual([13]);
  });
  it('deletes nothing when a column changed since the dry run', async () => {
    const plan = planAnchorDeletions({ anchors: [anchor({ episode: 12 })], types: types({ 12: 'filler' }) }, del);
    const rows: Record<string, unknown>[] = [{ ...anchor({ episode: 12, continue_kind: 'open' }) }];
    await expect(applyAnchorDeletions({ client: fakeClient(rows), plan, log })).rejects.toThrow(/not what the plan read/);
    expect(rows).toHaveLength(1);
  });
});

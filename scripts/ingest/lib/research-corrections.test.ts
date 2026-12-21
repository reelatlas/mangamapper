// What decides between a batch's word corrections (lib/research-corrections.ts, batch 26's follow-ups, round 2 of the
// blind read, 2026-12-16): the apply held until every A45 entry is in the lib, the count-and-hash hold, a retirement
// inside the hash, the standing-T26 collision, and the order of the writes. The stored annotation's note holds its
// correction's untrue '2-4', since R33 (my ruling of 2026-12-20) reads the untrue words in the note alone. Pure; no DB: a
// fake client records every statement.
import { describe, expect, it } from 'vitest';
import type { DeletableAnchor, StoredNotes } from './anchor-research-write';
import type { StoredAnnotation } from './annotation-research-write';
import { applyCorrections, correctionsApplyFlags, planCorrections, retirementsMissing, type CorrectionInput, type CorrectionItems } from './research-corrections';

type Row = Record<string, unknown>;
const anchor = (o: Partial<DeletableAnchor & StoredNotes> = {}): DeletableAnchor & StoredNotes => ({ series_id: 's', episode: 2, chapter: 3, start_chapter: 3, chapters_adapted: '3', volume: 1, source: 'manual', note: 'batch 9: ends at ch 4', continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, ...o });
const ann = (o: Partial<StoredAnnotation> = {}): StoredAnnotation => ({ series_id: 's', episode: 2, kind: 'rearranged', chapters: '2-4', note: 'batch 10: moved to 2-4', basis: null, origin: 'research', ...o });
const input = (o: Partial<CorrectionInput> = {}): CorrectionInput => ({
  anchors: [anchor(), anchor({ episode: 12 })],
  types: [{ series_id: 's', number: 2, type: 'canon' }, { series_id: 's', number: 12, type: 'filler' }],
  annotations: [ann(), ann({ kind: 'graft', chapters: '139 + pages', note: 'grafts pages' })],
  standing: [],
  ...o,
});
const items = (o: Partial<CorrectionItems> = {}): CorrectionItems => ({
  deletions: [{ series_id: 's', episode: 12, rule: 'A1', why: 'w' }],
  noteCorrections: [{ series_id: 's', episode: 2, field: 'note', untrue: 'ends at ch 4', words: 'batch 26: it ends inside ch 3', why: 'w', restsOn: ['chapter'] }],
  corrections: [{ series_id: 's', episode: 2, kind: 'rearranged', untrue: '2-4', chapters: '3-4', words: 'batch 26: ch 2 is ep 1\'s', why: 'w', restsOn: [] }],
  retirements: [{ series_id: 's', episode: 2, kind: 'graft', why: 'w' }],
  ...o,
});
function fake(anchors: Row[], annotations: Row[]) {
  const order: string[] = [];
  const table = (name: string, rows: Row[]) => ({
    update: (set: Row) => statement(`${name}:update`, rows, (hit) => hit.map((r) => Object.assign(r, set))),
    delete: () => statement(`${name}:delete`, rows, (hit) => { for (const r of hit) rows.splice(rows.indexOf(r), 1); return hit; }),
  });
  const statement = (label: string, rows: Row[], run: (hit: Row[]) => Row[]) => {
    const tests: ((r: Row) => boolean)[] = [];
    const f = {
      eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && r[c] === v), f),
      is: (c: string, v: null) => (tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (tests.push((r) => vs.includes(r[c])), f),
      select: () => { order.push(label); return Promise.resolve({ data: run(rows.filter((r) => tests.every((t) => t(r)))), error: null }); },
    };
    return f;
  };
  return { anchorClient: { from: () => table('anchors', anchors) } as never, annotationClient: { from: () => table('annotations', annotations) } as never, order };
}
const log = () => {};
const rowsOf = (i: CorrectionInput) => ({ anchors: i.anchors.map((a) => ({ ...a }) as Row), annotations: i.annotations.map((a) => ({ ...a }) as Row) });

describe('planCorrections', () => {
  it('plans every part and counts them', () => {
    const p = planCorrections(input(), items());
    expect(p.refused).toEqual([]);
    expect([p.deletions.positions.length, p.notes.positions.length, p.annotations.positions.length, p.retirements.length]).toEqual([1, 1, 1, 1]);
    expect(p.changes).toBe(4);
    expect(correctionsApplyFlags(p)).toBe(`--apply --expect-changes 4 --expect-plan ${p.hash}`);
  });
  it('a retirement is inside the hash: adding one, or its row read otherwise, moves it', () => {
    const without = planCorrections(input(), items({ retirements: [] })).hash;
    const withOne = planCorrections(input(), items()).hash;
    const otherRow = planCorrections(input({ annotations: [ann(), ann({ kind: 'graft', chapters: '139 + pages', note: 'grafts pages.' })] }), items()).hash;
    expect(withOne).not.toBe(without);
    expect(otherRow).not.toBe(withOne);
  });
  it('the hash moves with each part (the values read and the values set)', () => {
    const base = planCorrections(input(), items()).hash;
    expect(planCorrections(input({ anchors: [anchor({ chapter: 4 }), anchor({ episode: 12 })] }), items()).hash).not.toBe(base); // a restsOn value read
    expect(planCorrections(input(), items({ corrections: [{ ...items().corrections[0], chapters: '3-5' }] })).hash).not.toBe(base);
  });
  it('refuses a retirement where a standing T26 ruling holds the same key', () => {
    const p = planCorrections(input({ standing: [{ seriesId: 's', value: [{ episodes: [2], kind: 'graft' }] }] }), items());
    expect(p.retirements).toEqual([]);
    expect(p.refused).toEqual(["s ep 2 graft: a standing T26 ruling holds the kind; update that entry, never retire it (apply-batch's A45 trap)"]);
    expect(correctionsApplyFlags(p)).toBeNull();
  });
  it('a retirement with no row stands; one both corrected and retired is refused', () => {
    expect(planCorrections(input({ annotations: [ann()] }), items()).standing).toContain('s ep 2 graft: no row stands; nothing to retire');
    const both = planCorrections(input(), items({ retirements: [{ series_id: 's', episode: 2, kind: 'rearranged', why: 'w' }] }));
    expect(both.refused).toEqual(['s ep 2 rearranged: both corrected and retired; one answer a row']);
  });
  it('a note correction on a row the same plan deletes is refused there', () => {
    const p = planCorrections(input(), items({ noteCorrections: [{ ...items().noteCorrections[0], episode: 12, untrue: 'ends at ch 4' }] }));
    expect(p.refused[0]).toContain('the same apply deletes');
  });
});

describe('applyCorrections', () => {
  const yes = () => true, no = () => false;
  it('refuses until every A45 entry is in the lib, writing nothing', async () => {
    const i = input(); const p = planCorrections(i, items()); const r = rowsOf(i); const f = fake(r.anchors, r.annotations);
    expect(retirementsMissing(p, no)).toHaveLength(1);
    await expect(applyCorrections({ ...f, plan: p, expectChanges: p.changes, expectPlan: p.hash, isRetired: no, log })).rejects.toThrow(/A45 entries are not in/);
    expect(f.order).toEqual([]);
  });
  it('is held to the count and the hash, writing nothing on either', async () => {
    const i = input(); const p = planCorrections(i, items()); const r = rowsOf(i); const f = fake(r.anchors, r.annotations);
    await expect(applyCorrections({ ...f, plan: p, expectChanges: p.changes + 1, expectPlan: p.hash, isRetired: yes, log })).rejects.toThrow(/Dry-run again/);
    await expect(applyCorrections({ ...f, plan: p, expectChanges: p.changes, expectPlan: '000000000000', isRetired: yes, log })).rejects.toThrow(/Dry-run again/);
    expect(f.order).toEqual([]);
  });
  it('refuses a plan with a refusal, writing nothing', async () => {
    const i = input({ standing: [{ seriesId: 's', value: [{ episodes: [2], kind: 'graft' }] }] }); const p = planCorrections(i, items()); const r = rowsOf(i); const f = fake(r.anchors, r.annotations);
    await expect(applyCorrections({ ...f, plan: p, expectChanges: p.changes, expectPlan: p.hash, isRetired: yes, log })).rejects.toThrow(/refused/);
    expect(f.order).toEqual([]);
  });
  it('writes the annotations, then the notes, then the deletions; the retirement is the heal\'s', async () => {
    const i = input(); const p = planCorrections(i, items()); const r = rowsOf(i); const f = fake(r.anchors, r.annotations);
    const got = await applyCorrections({ ...f, plan: p, expectChanges: p.changes, expectPlan: p.hash, isRetired: yes, log });
    expect(f.order).toEqual(['annotations:update', 'anchors:update', 'anchors:delete']);
    expect(got).toEqual({ annotations: 1, notes: 1, deletions: 1, retirements: 1 });
    expect(r.anchors.map((a) => a.episode)).toEqual([2]);
    expect(r.annotations.map((a) => a.kind)).toEqual(['rearranged', 'graft']);
  });
});

// The writer of a researched correction to a stored annotation (batch 26's follow-ups, 2026-12-16): the words it holds
// to, the gate it asks, what it refuses by name, and the apply's compare-and-set over a fake client. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type AnnotationCorrection, type StoredAnnotation } from './annotation-research-write';

const stored = (o: Partial<StoredAnnotation> = {}): StoredAnnotation => ({ series_id: 's', episode: 9, kind: 'rearranged', chapters: '2-4', note: 'batch 10: vol-1 material moved', basis: null, origin: 'research', ...o });
const fix = (o: Partial<AnnotationCorrection> = {}): AnnotationCorrection => ({ series_id: 's', episode: 9, kind: 'rearranged', untrue: '2-4', chapters: '3-4', words: 'batch 26: ch 2 is ep 8\'s', why: 'w', restsOn: [], ...o });

function fakeClient(rows: Record<string, unknown>[]): AnnotationClient {
  return {
    from: () => ({
      update: (set: Record<string, unknown>) => {
        const tests: ((r: Record<string, unknown>) => boolean)[] = [];
        const f = {
          eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && r[c] === v), f),
          is: (c: string, v: null) => (tests.push((r) => r[c] === v), f),
          select: () => Promise.resolve({ data: rows.filter((r) => tests.every((t) => t(r))).map((r) => Object.assign(r, set)), error: null }),
        };
        return f;
      },
    }),
  } as unknown as AnnotationClient;
}
const log = () => {};

describe('planAnnotationCorrections', () => {
  it('sets the chapters and appends to the note after " | ", holding both as read; kind, basis and origin kept', () => {
    const plan = planAnnotationCorrections([stored()], [fix()]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions[0].set).toEqual({ chapters: '3-4', note: "batch 10: vol-1 material moved | batch 26: ch 2 is ep 8's" });
    expect(plan.positions[0].expect).toEqual({ chapters: '2-4', note: 'batch 10: vol-1 material moved', origin: 'research' });
    expect(plan.positions[0].row).toMatchObject({ kind: 'rearranged', origin: 'research', basis: null });
  });
  it('reads `untrue` in the note as well as the chapters', () => {
    const plan = planAnnotationCorrections([stored()], [fix({ untrue: 'vol-1 material', chapters: '2-4' })]);
    expect(plan.positions[0].set.chapters).toBe('2-4');
  });
  it('a row that already carries the words and the chapters stands', () => {
    const plan = planAnnotationCorrections([stored({ chapters: '3-4', note: "batch 10: vol-1 material moved | batch 26: ch 2 is ep 8's" })], [fix()]);
    expect(plan.positions).toEqual([]);
    expect(plan.standing).toHaveLength(1);
  });
  it.each([
    ['no row of that kind', [stored({ kind: 'graft' })], fix(), 'never mints a fact'],
    ['the corrected words are gone', [stored({ chapters: '3' })], fix(), 'does not hold'],
    ['empty words', [stored()], fix({ words: '' }), 'names the words'],
  ])('refuses by name: %s', (_, rows, c, said) => {
    const plan = planAnnotationCorrections(rows as StoredAnnotation[], [c]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused[0]).toContain(said);
  });
  it('refuses a row the gate refuses (a side_source with no work label)', () => {
    const plan = planAnnotationCorrections([stored({ kind: 'side_source', chapters: 'X: 1-2', note: 'the X novel' })], [fix({ kind: 'side_source', untrue: '1-2', chapters: '1-3' })]);
    expect(plan.refused[0]).toContain('work label');
  });
  it('refuses a second correction of one row', () => {
    const plan = planAnnotationCorrections([stored()], [fix(), fix({ words: 'other' })]);
    expect(plan.refused).toEqual(['s ep 9 rearranged: corrected twice; one correction a row']);
  });
});

describe('applyAnnotationCorrections', () => {
  it('writes by compare-and-set', async () => {
    const rows: Record<string, unknown>[] = [{ ...stored() }];
    const plan = planAnnotationCorrections([stored()], [fix()]);
    expect(await applyAnnotationCorrections({ client: fakeClient(rows), plan, log })).toBe(1);
    expect(rows[0]).toMatchObject({ chapters: '3-4', note: "batch 10: vol-1 material moved | batch 26: ch 2 is ep 8's", origin: 'research' });
  });
  it('stops on a row changed since the dry run', async () => {
    const plan = planAnnotationCorrections([stored()], [fix()]);
    const rows: Record<string, unknown>[] = [{ ...stored({ note: 'reworded' }) }];
    await expect(applyAnnotationCorrections({ client: fakeClient(rows), plan, log })).rejects.toThrow(/not what the plan read/);
    expect(rows[0].note).toBe('reworded');
  });
});

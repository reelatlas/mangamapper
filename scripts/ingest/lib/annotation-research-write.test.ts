// The writer of a researched correction to a stored annotation (batch 26's follow-ups, 2026-12-16): the words it holds
// to, the gate it asks, what it refuses by name, and the apply's compare-and-set over a fake client. Since R33 (my ruling
// of 2026-12-20) the words go in place of the untrue ones, which the note holds once. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { annotationCorrectionLines, applyAnnotationCorrections, planAnnotationCorrections, type AnnotationClient, type AnnotationCorrection, type StoredAnnotation } from './annotation-research-write';

const stored = (o: Partial<StoredAnnotation> = {}): StoredAnnotation => ({ series_id: 's', episode: 9, kind: 'rearranged', chapters: '2-4', note: 'batch 10: ch 2-4 hold vol-1 material', basis: null, origin: 'research', ...o });
const fix = (o: Partial<AnnotationCorrection> = {}): AnnotationCorrection => ({ series_id: 's', episode: 9, kind: 'rearranged', untrue: 'ch 2-4 hold', chapters: '3-4', words: 'ch 3-4 hold', why: 'w', restsOn: [], ...o });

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
  it('R33: sets the chapters and puts the words in place of the untrue ones, holding both as read; kind, basis and origin kept', () => {
    const plan = planAnnotationCorrections([stored()], [fix()]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions[0].set).toEqual({ chapters: '3-4', note: 'batch 10: ch 3-4 hold vol-1 material' });
    expect(plan.positions[0].expect).toEqual({ chapters: '2-4', note: 'batch 10: ch 2-4 hold vol-1 material', origin: 'research' });
    expect(plan.positions[0].row).toMatchObject({ kind: 'rearranged', origin: 'research', basis: null });
  });
  it('R33: a note of several rulings\' clauses keeps every other clause, word for word', () => {
    const note = 'CONVERTED: ch 139 [parity] | batch 10: ch 2-4 hold vol-1 material | batch 15: 聖域 — see ep 8';
    const plan = planAnnotationCorrections([stored({ note })], [fix()]);
    expect(plan.positions[0].set.note).toBe('CONVERTED: ch 139 [parity] | batch 10: ch 3-4 hold vol-1 material | batch 15: 聖域 — see ep 8');
  });
  it('R33: untrue words only in the chapters are corrected by the chapters, and the words join the note as a new fact', () => {
    const plan = planAnnotationCorrections([stored({ note: 'batch 10: vol-1 material' })], [fix({ untrue: '2-4' })]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions.map((p) => p.set)).toEqual([{ chapters: '3-4', note: 'batch 10: vol-1 material | ch 3-4 hold' }]);
  });
  it('R33: untrue words that are the chapters, with the chapters left as they are, are refused', () => {
    const plan = planAnnotationCorrections([stored({ note: 'batch 10: vol-1 material' })], [fix({ untrue: '2-4', chapters: '2-4' })]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused).toEqual(['s ep 9 rearranged: the untrue words "2-4" are the row\'s chapters, and the correction leaves them as they are']);
  });
  it('R33: words found in neither the note nor the chapters are refused', () => {
    const plan = planAnnotationCorrections([stored({ note: 'batch 10: vol-1 material' })], [fix({ untrue: '9-9' })]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused).toEqual(['s ep 9 rearranged: the stored note does not hold "9-9" today (found 0 times); read it again']);
  });
  it('R33: untrue found twice is refused, naming the count', () => {
    const plan = planAnnotationCorrections([stored({ note: 'batch 10: ch 2-4 hold vol-1 material; ch 2-4 hold' })], [fix()]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused).toEqual(['s ep 9 rearranged: the stored note holds "ch 2-4 hold" 2 times; a correction replaces words found once, so name enough of them to be found once']);
  });
  it('R33: a row whose note holds the words in the untrue ones\' place, with the chapters, stands', () => {
    const plan = planAnnotationCorrections([stored({ chapters: '3-4', note: 'batch 10: ch 3-4 hold vol-1 material' })], [fix()]);
    expect(plan.positions).toEqual([]);
    expect(plan.standing).toEqual(['s ep 9 rearranged: already carries the words in place of "ch 2-4 hold", and the chapters']);
  });
  it('R33: the words in place but other chapters is refused as untrue absent, naming both chapters', () => {
    const plan = planAnnotationCorrections([stored({ note: 'batch 10: ch 3-4 hold vol-1 material' })], [fix()]);
    expect(plan.refused[0]).toContain('found 0 times; it carries the words, and its chapters are "2-4", not "3-4"');
  });
  it('R33: words that hold the untrue ones are refused (a second run would replace them again); a note that holds both too', () => {
    expect(planAnnotationCorrections([stored()], [fix({ words: 'ch 2-4 hold, not ch 1' })]).refused[0]).toContain('a second run would find them again');
    expect(planAnnotationCorrections([stored({ note: 'batch 10: ch 2-4 hold vol-1 material | ch 3-4 hold' })], [fix()]).refused[0]).toContain('holds both');
  });
  it('R33: the words are placed as given, so a "$&" in them is kept as written', () => {
    expect(planAnnotationCorrections([stored()], [fix({ words: 'ch 3-4 hold $& $1' })]).positions[0].set.note).toBe('batch 10: ch 3-4 hold $& $1 vol-1 material');
  });
  it.each([
    ['no row of that kind', [stored({ kind: 'graft' })], fix(), 'never mints a fact'],
    ['the corrected words are gone', [stored({ note: 'batch 10: reworded' })], fix(), 'does not hold'],
    ['empty words', [stored()], fix({ words: '' }), 'names the words'],
  ])('refuses by name: %s', (_, rows, c, said) => {
    const plan = planAnnotationCorrections(rows as StoredAnnotation[], [c]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused[0]).toContain(said);
  });
  it('refuses a row the gate refuses (a side_source with no work label)', () => {
    const plan = planAnnotationCorrections([stored({ kind: 'side_source', chapters: 'X: 1-2', note: 'the X novel, ch 1-2' })], [fix({ kind: 'side_source', untrue: 'ch 1-2', words: 'ch 1-3', chapters: '1-3' })]);
    expect(plan.refused[0]).toContain('work label');
  });
  it('refuses a second correction of one row', () => {
    const plan = planAnnotationCorrections([stored()], [fix(), fix({ words: 'other' })]);
    expect(plan.refused).toEqual(['s ep 9 rearranged: corrected twice; one correction a row']);
  });
  it('R33: the plan prints each row\'s stored note and its planned one', () => {
    const plan = planAnnotationCorrections([stored(), stored({ episode: 10, chapters: '3-4', note: 'ch 3-4 hold' })], [fix(), fix({ episode: 10 }), fix({ episode: 11 })]);
    expect(annotationCorrectionLines(plan)).toEqual([
      '  s ep 9 rearranged: chapters "2-4" -> "3-4"',
      '    stored:  "batch 10: ch 2-4 hold vol-1 material"',
      '    planned: "batch 10: ch 3-4 hold vol-1 material"',
      '  STANDS s ep 10 rearranged: already carries the words in place of "ch 2-4 hold", and the chapters',
      '  REFUSED s ep 11 rearranged: no stored row of that kind; a correction never mints a fact',
    ]);
  });
});

describe('applyAnnotationCorrections', () => {
  it('writes by compare-and-set', async () => {
    const rows: Record<string, unknown>[] = [{ ...stored() }];
    const plan = planAnnotationCorrections([stored()], [fix()]);
    expect(await applyAnnotationCorrections({ client: fakeClient(rows), plan, log })).toBe(1);
    expect(rows[0]).toMatchObject({ chapters: '3-4', note: 'batch 10: ch 3-4 hold vol-1 material', origin: 'research' });
  });
  it('stops on a row changed since the dry run', async () => {
    const plan = planAnnotationCorrections([stored()], [fix()]);
    const rows: Record<string, unknown>[] = [{ ...stored({ note: 'reworded' }) }];
    await expect(applyAnnotationCorrections({ client: fakeClient(rows), plan, log })).rejects.toThrow(/not what the plan read/);
    expect(rows[0].note).toBe('reworded');
  });
});

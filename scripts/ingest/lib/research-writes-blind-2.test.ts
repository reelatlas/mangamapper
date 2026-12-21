// The blind reader's round-2 cases on the logic added since a67dd785, lifted (round 3, 2026-12-16), with the changes
// round 3 made said where they are: `restsOn` is required (R05), a note-only correction on a derivation-tier row is refused
// and rides only on a value repair's move (P01-P05), a clause holding '|' is refused (C02). Then the round-3 cases:
// annotation `restsOn`, the annotation whole-clause match, the lib's hand-over of a map (S01-S03), the two A45 entries.
// Since R33 (my ruling of 2026-12-20) a correction's words go in place of the untrue ones, which the note holds once:
// P04, C01, C03-C06 say R33 in their titles, the stored annotation's note holds its untrue '2-4', and a note correction
// logs 'corrected'. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { applyNoteCorrections, movedToManual, planAnchorDeletions, planNoteCorrections, planResearchedChanges, type DeletableAnchor, type NoteCorrection, type RestsOn, type StoredNotes } from './anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationCorrection, type StoredAnnotation } from './annotation-research-write';
import { applyCorrections, correctionItemsOf, correctionsApplyFlags, planCorrections, readCorrectionInput, type CorrectionInput, type CorrectionItems, type MapItem } from './research-corrections';
import { isAnnotationRetired } from './rulings/retired-annotations';
import { ENTRIES as STANDING } from './rulings/standing-annotations';

type Row = Record<string, unknown>;
function fake(tables: Record<string, Row[]>) {
  const statements: { table: string; op: string; where: string[]; set?: Row }[] = [];
  const filtered = (table: string, op: string, set: Row | undefined, onRun: (hit: Row[]) => Row[]) => {
    const rows = tables[table] ?? (tables[table] = []);
    const tests: ((r: Row) => boolean)[] = [], where: string[] = [];
    const f = {
      eq: (c: string, v: unknown) => (where.push(c), tests.push((r) => v != null && r[c] != null && r[c] === v), f),
      is: (c: string, v: null) => (where.push(c), tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (where.push(c), tests.push((r) => vs.includes(r[c])), f),
      select: () => { statements.push({ table, op, where, set }); return Promise.resolve({ data: onRun(rows.filter((r) => tests.every((t) => t(r)))), error: null }); },
    };
    return f;
  };
  const client = { from: (table: string) => ({
    select: () => { const rows = tables[table] ?? []; const tests: ((r: Row) => boolean)[] = []; const where: string[] = [];
      const q = { eq: (c: string, v: unknown) => (where.push(c), tests.push((r) => v != null && r[c] != null && r[c] === v), q), is: (c: string, v: null) => (where.push(c), tests.push((r) => r[c] === v), q),
        then: (ok: (x: unknown) => unknown) => { statements.push({ table, op: 'select', where }); return Promise.resolve({ data: rows.filter((r) => tests.every((t) => t(r))), error: null }).then(ok); } };
      return q; },
    update: (set: Row) => filtered(table, 'update', set, (hit) => hit.map((r) => Object.assign(r, set))),
    delete: () => filtered(table, 'delete', undefined, (hit) => { const rows = tables[table]; for (const r of hit) rows.splice(rows.indexOf(r), 1); return hit.map((r) => ({ ...r })); }),
  }) };
  return { client: client as never, statements };
}
const log = () => {};
const W = 'batch 26 follow-up (2026-12-16, Sean ruled, call 47): END 4 → 3';
const N = (o: Partial<StoredNotes> = {}): StoredNotes => ({ series_id: 's', episode: 2, note: 'batch 9: ends at ch 4', continue_note: 'opens at ch 5', source: 'manual', chapter: 3, start_chapter: 2, chapters_adapted: '2-3', continue_chapter: 4, ...o });
const A = (o: Partial<NoteCorrection> = {}): NoteCorrection => ({ series_id: 's', episode: 2, field: 'note', untrue: 'ends at ch 4', words: W, why: 'w', restsOn: [], ...o });
const anchor = (o: Partial<DeletableAnchor & StoredNotes> = {}): DeletableAnchor & StoredNotes => ({ ...N(), volume: 1, continue_kind: null, continue_source: 'manual', ...o } as DeletableAnchor & StoredNotes);
const S = (o: Partial<StoredAnnotation> = {}): StoredAnnotation => ({ series_id: 's', episode: 2, kind: 'rearranged', chapters: '2-4', note: 'batch 10: vol-1 material moved to 2-4', basis: null, origin: 'research', ...o });
const C = (o: Partial<AnnotationCorrection> = {}): AnnotationCorrection => ({ series_id: 's', episode: 2, kind: 'rearranged', untrue: '2-4', chapters: '3-4', words: W, why: 'w', restsOn: [], ...o });
const types = (t: Record<number, string | null>) => Object.entries(t).map(([n, type]) => ({ series_id: 's', number: Number(n), type }));
const input = (o: Partial<CorrectionInput> = {}): CorrectionInput => ({ anchors: [anchor()], types: types({ 2: 'canon' }), annotations: [S(), S({ kind: 'graft' })], standing: [], ...o });
const items = (o: Partial<CorrectionItems> = {}): CorrectionItems => ({ deletions: [], noteCorrections: [A({ restsOn: ['chapter'] })], corrections: [C()], retirements: [{ series_id: 's', episode: 2, kind: 'graft', why: 'w' }], ...o });
const ALL: RestsOn[] = ['chapters_adapted', 'start_chapter', 'chapter', 'continue_chapter'];
const moved: Record<RestsOn, unknown> = { chapters_adapted: '2-4', start_chapter: 3, chapter: 4, continue_chapter: 5 };

describe('restsOn', () => {
  it.each(ALL)('R01 %s named: a row whose value moved since the plan is not written', async (c) => {
    const plan = planNoteCorrections([N()], [A({ restsOn: [c] })]);
    const rows: Row[] = [{ ...N(), [c]: moved[c] }];
    await expect(applyNoteCorrections({ client: fake({ chapter_anchors: rows }).client, plan, log })).rejects.toThrow(/not what the plan read/);
    expect(rows[0].note).toBe('batch 9: ends at ch 4');
  });
  it.each(ALL)('R02 %s named: the hash moves with the value read', (c) => {
    expect(planNoteCorrections([{ ...N(), [c]: moved[c] } as StoredNotes], [A({ restsOn: [c] })]).hash).not.toBe(planNoteCorrections([N()], [A({ restsOn: [c] })]).hash);
  });
  it('R03 a NULL value rested on is held by IS, and written when unchanged', async () => {
    const st = N({ start_chapter: null, continue_chapter: null }); const plan = planNoteCorrections([st], [A({ restsOn: ['start_chapter', 'continue_chapter'] })]);
    const rows: Row[] = [{ ...st }]; const f = fake({ chapter_anchors: rows });
    expect(await applyNoteCorrections({ client: f.client, plan, log })).toBe(1);
    expect(f.statements[0].where.sort()).toEqual(['continue_chapter', 'episode', 'note', 'series_id', 'start_chapter']);
  });
  it('R04 naming a value changes the hash against naming none (the plan binds what is held)', () => {
    expect(planNoteCorrections([N()], [A({ restsOn: ['chapter'] })]).hash).not.toBe(planNoteCorrections([N()], [A({ restsOn: [] })]).hash);
  });
  it('R05 the lib does not let a note correction go unheld by omission: `restsOn` left out is refused or required', () => {
    const p = planNoteCorrections([N()], [{ ...A(), restsOn: undefined } as never]); // no restsOn at all (lifted: the type requires it)
    expect(p.refused).toEqual(['s ep 2 note: restsOn is required; an empty list says the words rest on no position value']);
    expect(planAnnotationCorrections([S()], [{ ...C(), restsOn: undefined } as never]).refused[0]).toMatch(/restsOn is required/);
  });
});

describe('a note correction on a derivation-tier row (round 3: refused unless a value repair moves the row)', () => {
  it.each(['afg', 'mu', 'afg-continua'])('P01 a note-only correction on a %s row is refused by name', (source) => {
    const p = planNoteCorrections([N({ source })], [A()]);
    expect(p.positions).toEqual([]);
    expect(p.refused).toEqual([`s ep 2 note: a ${source} row's note is its source's (P8 moves a row for a repaired value, never for a note); the fact belongs in a ruling map, or with a repaired value on this row`]);
  });
  it.each(['manual', 'research', 'wiki'])('P02 a %s row is planned and keeps its tier', (source) => { expect(planNoteCorrections([N({ source })], [A()]).positions[0].set.source).toBeUndefined(); });
  it('P03 a note correction rides on the move a value repair on the same row makes (movedToManual), and lands', async () => {
    const st = N({ source: 'afg' });
    const repair = planResearchedChanges({ anchors: [{ series_id: 's', episode: 2, chapter: 3, start_chapter: 2, chapters_adapted: '2-3', volume: 1, source: 'afg', note: st.note }], types: [{ series_id: 's', number: 2, type: 'canon' }], bounds: new Map() }, [{ series_id: 's', episode: 2, field: 'chapters_adapted', old: '2-3', new: '2, 3 (part)', why: 'w' }]);
    const moving = movedToManual(repair);
    expect([...moving]).toEqual(['s#2']);
    const plan = planNoteCorrections([st], [A()], new Set(), moving);
    expect(plan.refused).toEqual([]); expect(plan.positions[0].set.source).toBeUndefined(); expect(plan.positions[0].expect.source).toBeUndefined();
    const rows: Row[] = [{ ...st, source: 'manual' }]; // the repair's UPDATE ran first: the correction still lands
    expect(await applyNoteCorrections({ client: fake({ chapter_anchors: rows }).client, plan, log })).toBe(1);
  });
  it('P04 R33: note AND continue_note corrected on one manual row: both land, each in place', async () => {
    const st = N();
    const plan = planNoteCorrections([st], [A(), A({ field: 'continue_note', untrue: 'opens at ch 5' })]);
    const rows: Row[] = [{ ...st }];
    expect(await applyNoteCorrections({ client: fake({ chapter_anchors: rows }).client, plan, log })).toBe(2);
    expect(rows[0]).toMatchObject({ note: `batch 9: ${W}`, continue_note: W });
  });
  it('P05 note AND continue_note on a derivation-tier row a value repair moves: both land (nothing strands the second)', async () => {
    const st = N({ source: 'mu' });
    const plan = planNoteCorrections([st], [A(), A({ field: 'continue_note', untrue: 'opens at ch 5' })], new Set(), new Set(['s#2']));
    const rows: Row[] = [{ ...st }];
    expect(await applyNoteCorrections({ client: fake({ chapter_anchors: rows }).client, plan, log })).toBe(2);
  });
});

describe('whole-word match and the separator (R33: the words in place of the untrue ones)', () => {
  it('C01 R33 (was: words that are one stored clause stand): the words in place stand; inside a longer word they do not', () => {
    expect(planNoteCorrections([N({ note: `batch 9: ${W}` })], [A()]).standing).toHaveLength(1);
    expect(planNoteCorrections([N({ note: `batch 9: ${W}s` })], [A()]).refused[0]).toContain('found 0 times');
  });
  it('C02 words that themselves hold a "|" are refused by name (they could never read as carried), notes and annotations', () => {
    const words = 'batch 26: see a | b';
    expect(planNoteCorrections([N()], [A({ words })]).refused[0]).toMatch(/hold a '\|'/);
    expect(planAnnotationCorrections([S()], [C({ words })]).refused[0]).toMatch(/hold a '\|'/);
  });
  it('C06 R33 (was: appended): annotation side, the words go in place of the untrue ones and every other clause is kept', () => {
    const p = planAnnotationCorrections([S({ note: 'batch 9: x | batch 10: vol-1 material moved to 2-4 | batch 12: 金牛宮 — more' })], [C()]);
    expect(p.positions[0].set.note).toBe(`batch 9: x | batch 10: vol-1 material moved to ${W} | batch 12: 金牛宮 — more`);
    expect(planAnnotationCorrections([S({ note: `batch 10: vol-1 material moved to 2-4 | ${W} and more` })], [C()]).refused[0]).toContain('holds both');
  });
  it('C03 R33 (was: a trailing separator gains exactly one): a trailing separator in any spacing is kept as stored', () => {
    for (const tail of [' | ', ' |', '|', ' |  ']) expect(planNoteCorrections([N({ note: `batch 9: ends at ch 4${tail}` })], [A()]).positions[0].set.note).toBe(`batch 9: ${W}${tail}`);
  });
  it('C04 R33: the stored words around the untrue ones are kept character for character', () => {
    const note = 'CONVERTED: open the book at ch 139 | was 140 [parity]: ends at ch 4 ';
    expect(planNoteCorrections([N({ note })], [A()]).positions[0].set.note).toBe(`CONVERTED: open the book at ch 139 | was 140 [parity]: ${W} `);
  });
  it('C05 R33: untrue words only in the chapters, the note already carrying the words: the chapters are corrected, the note kept', () => {
    const p = planAnnotationCorrections([S({ note: `batch 10: vol-1 material moved to ${W}` })], [C()]);
    expect(p.refused).toEqual([]);
    expect(p.positions.map((x) => x.set)).toEqual([{ chapters: '3-4', note: `batch 10: vol-1 material moved to ${W}` }]);
  });
});

describe('deletion and annotation holds', () => {
  it.each([['canon'], ['mixed'], [null], ['special'], ['Filler']])('D01 a row typed %s is refused', (t) => { expect(planAnchorDeletions({ anchors: [anchor()], types: types({ 2: t }) }, [{ series_id: 's', episode: 2, rule: 'A1', why: 'w' }]).positions).toEqual([]); });
  it('D02 a curated continue on a filler row is named; a healer one is not', () => {
    const del = [{ series_id: 's', episode: 2, rule: 'A1' as const, why: 'w' }];
    expect(planAnchorDeletions({ anchors: [anchor()], types: types({ 2: 'filler' }) }, del).positions[0].said.join(' ')).toMatch(/C7/);
    expect(planAnchorDeletions({ anchors: [anchor({ continue_source: 'healer' } as never)], types: types({ 2: 'filler' }) }, del).positions[0].said).toEqual([]);
  });
  it('N01 a ruling-origin row is refused by name; origin is in the WHERE and the hash', async () => {
    expect(planAnnotationCorrections([S({ origin: 'ruling' })], [C()]).refused[0]).toMatch(/ruling-origin/);
    const plan = planAnnotationCorrections([S()], [C()]); const f = fake({ episode_annotations: [{ ...S() }] });
    await applyAnnotationCorrections({ client: f.client, plan, log }); expect(f.statements[0].where).toContain('origin');
    expect(plan.positions[0].expect.origin).toBe('research');
  });
  it('N02 two stored rows of one key are refused, whatever their order', () => {
    expect(planAnnotationCorrections([S({ note: 'a 2-4' }), S({ note: 'b 2-4' })], [C()]).refused[0]).toMatch(/2 stored rows/);
  });
});

describe('planCorrections / applyCorrections', () => {
  it('X01 counts every part and one hash; a retirement is planned while its row stands', () => {
    const p = planCorrections(input(), items()); expect(p.refused).toEqual([]); expect(p.changes).toBe(3); expect(p.retirements).toHaveLength(1);
  });
  it('X02 the hash moves with a retirement\'s row as read (chapters, note, origin) and with each part', () => {
    const base = planCorrections(input(), items()).hash;
    for (const g of [{ chapters: '9' }, { note: 'other' }, { origin: 'ruling' as const }]) expect(planCorrections(input({ annotations: [S(), S({ kind: 'graft', ...g })] }), items()).hash).not.toBe(base);
    expect(planCorrections(input(), items({ noteCorrections: [A({ restsOn: ['chapter'], words: W + '.' })] })).hash).not.toBe(base);
    expect(planCorrections(input(), items({ corrections: [C({ chapters: '3' })] })).hash).not.toBe(base);
    expect(planCorrections(input(), items({ retirements: [] })).hash).not.toBe(base);
  });
  it('X03 refused: a standing T26 ruling on the key; a key both corrected and retired; a key retired twice', () => {
    expect(planCorrections(input({ standing: [{ seriesId: 's', value: [{ episodes: [2], kind: 'graft' }] }] }), items()).refused[0]).toMatch(/T26/);
    expect(planCorrections(input(), items({ retirements: [{ series_id: 's', episode: 2, kind: 'rearranged', why: 'w' }] })).refused[0]).toMatch(/both corrected and retired/);
    const r = { series_id: 's', episode: 2, kind: 'graft' as const, why: 'w' }; expect(planCorrections(input(), items({ retirements: [r, r] })).refused[0]).toMatch(/twice/);
  });
  it('X04 a retirement with no row stands and is not counted', () => { const p = planCorrections(input({ annotations: [S()] }), items()); expect(p.retirements).toEqual([]); expect(p.changes).toBe(2); expect(p.standing).toHaveLength(1); });
  const run = (plan: ReturnType<typeof planCorrections>, tables: Record<string, Row[]>, o: { n?: number; h?: string; retired?: boolean; lines?: string[] } = {}) => { const f = fake(tables);
    return applyCorrections({ anchorClient: f.client, annotationClient: f.client, plan, expectChanges: o.n ?? plan.changes, expectPlan: o.h ?? plan.hash, isRetired: () => o.retired ?? true, log: (s) => o.lines?.push(s) }); };
  const fresh = () => ({ chapter_anchors: [{ ...anchor() }] as Row[], episode_annotations: [{ ...S() }, { ...S({ kind: 'graft' }) }] as Row[] });
  it('X05 a missing A45 entry, a wrong count, a wrong hash, a refusal: each writes nothing at all', async () => {
    const plan = planCorrections(input(), items());
    for (const o of [{ retired: false }, { n: plan.changes + 1 }, { h: '000000000000' }]) { const t = fresh(); await expect(run(plan, t, o)).rejects.toThrow(/Nothing written/); expect(t.chapter_anchors[0].note).toBe('batch 9: ends at ch 4'); expect(t.episode_annotations[0].chapters).toBe('2-4'); }
    const bad = planCorrections(input(), items({ noteCorrections: [A({ episode: 99 })] })); const t = fresh(); await expect(run(bad, t)).rejects.toThrow(/refused/); expect(t.episode_annotations[0].chapters).toBe('2-4');
  });
  it('X06 writes the annotations, then the notes, then the deletions; a retirement row is left for the heal (R33: a note logs corrected)', async () => {
    const inp = input({ anchors: [anchor(), anchor({ episode: 3 } as never)], types: types({ 2: 'canon', 3: 'filler' }) });
    const plan = planCorrections(inp, items({ deletions: [{ series_id: 's', episode: 3, rule: 'A1', why: 'w' }] }));
    const t = { chapter_anchors: [{ ...anchor() }, { ...anchor({ episode: 3 } as never) }] as Row[], episode_annotations: [{ ...S() }, { ...S({ kind: 'graft' }) }] as Row[] }; const lines: string[] = [];
    const got = await run(plan, t, { lines });
    expect(got).toEqual({ annotations: 1, notes: 1, deletions: 1, retirements: 1 });
    expect(lines.map((l) => l.trim().split(' ')[0])).toEqual(['corrected', 'corrected', 'deleted']);
    expect(t.episode_annotations).toHaveLength(2);
  });
  it('X07 a note correction on a position the same plan deletes is refused, so nothing is written', () => {
    const inp = input({ types: types({ 2: 'filler' }) });
    const p = planCorrections(inp, items({ deletions: [{ series_id: 's', episode: 2, rule: 'A1', why: 'w' }] })); expect(p.refused.join(' ')).toMatch(/same apply deletes/); expect(correctionsApplyFlags(p)).toBeNull();
  });
  it('X08 a retirement of a ruling-origin row the standing map does not name is planned (the heal removes such a row anyway), its origin in the hash', () => {
    const p = planCorrections(input({ annotations: [S(), S({ kind: 'graft', origin: 'ruling' })] }), items()); expect(p.retirements).toHaveLength(1);
  });
});

describe('round 3: annotation restsOn', () => {
  const pos = N({ chapters_adapted: '2-3' });
  it('A01 the values named are read from the position, held in the hash and printed with the plan', () => {
    const p = planAnnotationCorrections([S()], [C({ restsOn: ['chapters_adapted'] })], [pos]);
    expect(p.positions[0].rests).toEqual({ chapters_adapted: '2-3' });
    expect(p.hash).not.toBe(planAnnotationCorrections([S()], [C({ restsOn: ['chapters_adapted'] })], [N({ chapters_adapted: '2-4' })]).hash);
    expect(p.hash).not.toBe(planAnnotationCorrections([S()], [C()], [pos]).hash);
  });
  it('A02 no position to hold them: refused by name', () => {
    expect(planAnnotationCorrections([S()], [C({ restsOn: ['chapters_adapted'] })], []).refused[0]).toMatch(/no chapter_anchors position/);
  });
  it('A03 the apply reads the position first: a sentence moved since the plan writes nothing', async () => {
    const plan = planAnnotationCorrections([S()], [C({ restsOn: ['chapters_adapted'] })], [pos]);
    const t = { chapter_anchors: [{ ...pos, chapters_adapted: '2-4' }] as Row[], episode_annotations: [{ ...S() }] as Row[] };
    await expect(applyAnnotationCorrections({ client: fake(t).client, plan, log })).rejects.toThrow(/its position is not what the plan read/);
    expect(t.episode_annotations[0].chapters).toBe('2-4');
  });
  it('A04 the position as read: the guard holds every value named, then the annotation lands', async () => {
    const plan = planAnnotationCorrections([S()], [C({ restsOn: ['chapters_adapted', 'chapter'] })], [pos]);
    const t = { chapter_anchors: [{ ...pos }] as Row[], episode_annotations: [{ ...S() }] as Row[] }; const f = fake(t);
    expect(await applyAnnotationCorrections({ client: f.client, plan, log })).toBe(1);
    expect(f.statements[0]).toMatchObject({ table: 'chapter_anchors', op: 'select' }); expect(f.statements[0].where.sort()).toEqual(['chapter', 'chapters_adapted', 'episode', 'series_id']);
  });
});

describe('round 3: the hand-over of a map (S01-S03) and the two A45 entries', () => {
  const base = { item: 'x', series: 's', episode: 2, source: 'src', why: 'w' };
  const map: MapItem[] = [
    { ...base, kind: 'note', field: 'note', untrue: 'ends at ch 4', words: W, restsOn: ['chapter', 'start_chapter'] },
    { ...base, kind: 'annotation', annotation: 'rearranged', untrue: '2-4', chapters: '3-4', words: W, restsOn: ['chapters_adapted'] },
    { ...base, kind: 'retire', annotation: 'graft' },
    { ...base, kind: 'for_sean', field: 'f', options: ['a', 'b'] },
    { ...base, kind: 'flag', field: 'f', says: 'x' },
  ];
  it('S01 correctionItemsOf passes restsOn on, and plans no for_sean or flag item', () => {
    const it2 = correctionItemsOf(map);
    expect(it2.noteCorrections[0].restsOn).toEqual(['chapter', 'start_chapter']); expect(it2.corrections[0].restsOn).toEqual(['chapters_adapted']);
    expect([it2.noteCorrections.length, it2.corrections.length, it2.retirements.length, it2.deletions.length]).toEqual([1, 1, 1, 0]);
    const p = planCorrections(input(), it2);
    expect(p.refused).toEqual([]);
    expect(p.notes.positions[0].expect).toEqual({ note: 'batch 9: ends at ch 4', chapter: 3, start_chapter: 2 });
    expect(p.annotations.positions[0].rests).toEqual({ chapters_adapted: '2-3' }); // the anchors handed to the annotation plan
  });
  it('S05 planCorrections hands the moving set on: a note correction on a derivation-tier row a repair moves is planned', () => {
    const inp = input({ anchors: [anchor({ source: 'afg' })] });
    expect(planCorrections(inp, items()).refused[0]).toMatch(/afg row's note is its source's/);
    expect(planCorrections({ ...inp, moving: new Set(['s#2']) }, items()).refused).toEqual([]);
  });
  it('S06 movedToManual names only a row the repair moves from a derivation tier, never a manual one', () => {
    const plan = (source: string) => planResearchedChanges({ anchors: [{ series_id: 's', episode: 2, chapter: 3, start_chapter: 2, chapters_adapted: '2-3', volume: 1, source, note: null }], types: [{ series_id: 's', number: 2, type: 'canon' }], bounds: new Map() }, [{ series_id: 's', episode: 2, field: 'chapters_adapted', old: '2-3', new: '2, 3 (part)', why: 'w' }]);
    expect([...movedToManual(plan('mu'))]).toEqual(['s#2']);
    expect([...movedToManual(plan('manual'))]).toEqual([]);
  });
  const reader = (tables: Record<string, Row[]>) => (async (table: string, _sel: string, filter: (q: unknown) => unknown) => { const q = { in: () => q, order: () => q }; filter(q); return tables[table] ?? []; }) as never;
  it('S02 readCorrectionInput hands the lib\'s standing T26 map: a retirement on a standing key is refused', async () => {
    const e = STANDING.find((x) => x.value.some((v) => v.episodes.length))!; const v = e.value[0];
    const inp = await readCorrectionInput(reader({ chapter_anchors: [], episodes: [], episode_annotations: [{ ...S({ series_id: e.seriesId, episode: v.episodes[0], kind: v.kind }) }] }), [e.seriesId]);
    expect(inp.standing).toBe(STANDING);
    const p = planCorrections(inp, { deletions: [], noteCorrections: [], corrections: [], retirements: [{ series_id: e.seriesId, episode: v.episodes[0], kind: v.kind, why: 'w' }] });
    expect(p.refused[0]).toMatch(/standing T26 ruling/);
  });
  it('S03 applyCorrections asks the lib\'s retirement map when none is handed: a key not in it refuses, writing nothing', async () => {
    expect(isAnnotationRetired('s', 2, 'graft')).toBe(false);
    const plan = planCorrections(input(), items()); const t = { chapter_anchors: [{ ...anchor() }] as Row[], episode_annotations: [{ ...S() }, { ...S({ kind: 'graft' }) }] as Row[] }; const f = fake(t);
    await expect(applyCorrections({ anchorClient: f.client, annotationClient: f.client, plan, expectChanges: plan.changes, expectPlan: plan.hash, log })).rejects.toThrow(/A45 entries are not in/);
    expect(f.statements).toEqual([]);
  });
  it('S04 the two A45 entries of 2026-12-16 are in the map and collide with no standing T26 ruling', () => {
    for (const [sid, ep, kind] of [['attack-on-titan', 89, 'graft'], ['kamisama-kiss', 13, 'rearranged']] as const) {
      expect(isAnnotationRetired(sid, ep, kind)).toBe(true);
      const p = planCorrections({ anchors: [], types: [], annotations: [S({ series_id: sid, episode: ep, kind })], standing: STANDING }, { deletions: [], noteCorrections: [], corrections: [], retirements: [{ series_id: sid, episode: ep, kind, why: 'w' }] });
      expect(p.refused).toEqual([]); expect(p.retirements).toHaveLength(1);
    }
  });
});

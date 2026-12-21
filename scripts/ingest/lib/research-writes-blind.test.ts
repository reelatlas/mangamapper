// The blind reader's cases for the batch-26 follow-ups' writers (round 2 of its read, 2026-12-16), lifted as they were
// written, with these changes said where they are: a stored row carries the columns the plan now reads (source, START,
// END, sentence, continue; P8 and `restsOn`), case 13 holds P8's move, case 22 names the values its words rest on, and
// the deletion's refusal guard has a case of its own (53); since R33 (my ruling of 2026-12-20) a correction's words go
// in place of the untrue ones, which the note holds once (cases 04-06, 08, 13, 16, 38, 46, 50 say R33 in their titles,
// and the stored annotation's note holds its untrue '2-4'). Each `it` states what holds. Pure; no DB.
import { describe, expect, it } from 'vitest';
import { applyAnchorDeletions, applyNoteCorrections, planAnchorDeletions, planNoteCorrections, type DeletableAnchor, type NoteCorrection, type StoredNotes } from './anchor-research-write';
import { applyAnnotationCorrections, planAnnotationCorrections, type AnnotationCorrection, type StoredAnnotation } from './annotation-research-write';
import { ENTRIES as RETIRED } from './rulings/retired-annotations';

type Row = Record<string, unknown>;
/** SQL semantics: eq never matches NULL; each statement runs once over the rows; records every statement's WHERE */
function fake(rows: Row[]) {
  const statements: { op: string; where: string[]; set?: Row }[] = [];
  const filtered = (op: string, set: Row | undefined, onRun: (hit: Row[]) => Row[]) => {
    const tests: ((r: Row) => boolean)[] = [], where: string[] = [];
    const f = {
      eq: (c: string, v: unknown) => (where.push(c), tests.push((r) => v != null && r[c] != null && r[c] === v), f),
      is: (c: string, v: null) => (where.push(c), tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (where.push(c), tests.push((r) => vs.includes(r[c])), f),
      select: () => { statements.push({ op, where, set }); return Promise.resolve({ data: onRun(rows.filter((r) => tests.every((t) => t(r)))), error: null }); },
    };
    return f;
  };
  const client = { from: () => ({
    update: (set: Row) => filtered('update', set, (hit) => hit.map((r) => Object.assign(r, set))),
    delete: () => filtered('delete', undefined, (hit) => { for (const r of hit) rows.splice(rows.indexOf(r), 1); return hit.map((r) => ({ ...r })); }),
  }) };
  return { client: client as never, statements };
}
const log = () => {};
const W = 'batch 26 follow-up (2026-12-16, Sean ruled, call 47): it ends inside ch 3';
const N = (o: Partial<StoredNotes> = {}): StoredNotes => ({ series_id: 's', episode: 2, note: 'batch 9: ends at ch 4', continue_note: null, source: 'manual', chapter: 3, start_chapter: 3, chapters_adapted: '3', continue_chapter: null, ...o });
const A = (o: Partial<NoteCorrection> = {}): NoteCorrection => ({ series_id: 's', episode: 2, field: 'note', untrue: 'ends at ch 4', words: W, why: 'w', restsOn: [], ...o });
const anchor = (o: Partial<DeletableAnchor> = {}): DeletableAnchor => ({ series_id: 's', episode: 12, chapter: 14, start_chapter: 1, chapters_adapted: '1-14', volume: 6, source: 'manual', note: 'n', continue_chapter: 14, continue_kind: null, continue_note: null, continue_source: 'manual', ...o });
const types = (t: Record<number, string | null>, sid = 's') => Object.entries(t).map(([n, type]) => ({ series_id: sid, number: Number(n), type }));
const D = [{ series_id: 's', episode: 12, rule: 'A1' as const, why: 'w' }];
const S = (o: Partial<StoredAnnotation> = {}): StoredAnnotation => ({ series_id: 's', episode: 9, kind: 'rearranged', chapters: '2-4', note: 'batch 10: vol-1 material moved to 2-4', basis: null, origin: 'research', ...o });
const C = (o: Partial<AnnotationCorrection> = {}): AnnotationCorrection => ({ series_id: 's', episode: 9, kind: 'rearranged', untrue: '2-4', chapters: '3-4', words: W, why: 'w', restsOn: [], ...o });

describe('note corrections: the plan', () => {
  it('01 a stale row (the corrected words reworded) is refused', () => { expect(planNoteCorrections([N({ note: 'batch 9: ends at chapter four' })], [A()]).refused).toHaveLength(1); });
  it('02 a missing row is refused, never minted', () => { const p = planNoteCorrections([], [A()]); expect(p.positions).toEqual([]); expect(p.refused).toHaveLength(1); });
  it('03 an empty stored note ("") is refused', () => { expect(planNoteCorrections([N({ note: '' })], [A()]).refused).toHaveLength(1); });
  it('04 R33: a 20,000-character note keeps every other character, nothing cut', () => {
    const long = 'x'.repeat(20000) + ' ends at ch 4';
    const p = planNoteCorrections([N({ note: long })], [A()]);
    expect(p.positions[0].set.note).toBe(`${'x'.repeat(20000)} ${W}`);
    expect(p.positions[0].set.note.length).toBe(long.length - 'ends at ch 4'.length + W.length);
  });
  it('05 R33 (was: gains one separator, not two): a stored note that ends in " | " keeps it as stored, and gains none', () => {
    const p = planNoteCorrections([N({ note: 'batch 9: ends at ch 4 | ' })], [A()]);
    expect(p.positions[0].set.note).toBe(`batch 9: ${W} | `);
  });
  it('06 R33 (was: a note carrying the clause beside the untrue words stands): the words in place stand; both held is refused', () => {
    const p = planNoteCorrections([N({ note: `batch 9: ${W}` })], [A()]); expect(p.positions).toEqual([]); expect(p.standing).toHaveLength(1);
    expect(planNoteCorrections([N({ note: `batch 9: ends at ch 4 | ${W}` })], [A()]).refused[0]).toContain('holds both');
  });
  it('07 short words found INSIDE other stored words are not "already carried"', () => {
    // the stored note holds 'ch 30'; the correction's words are 'ch 3' — never written, yet it must not read as standing
    const p = planNoteCorrections([N({ note: 'batch 9: ends at ch 4; see ch 30' })], [A({ words: 'ch 3' })]);
    expect(p.standing).toEqual([]);
  });
  it('08 Japanese and typographic dashes are held and kept exactly', () => {
    const note = "ep title ビッグバン！金牛宮の戦闘 is exactly the stored ch 29 title 金牛宮の戦闘 | space migration −1 (phantom ch 30 removed)";
    const p = planNoteCorrections([N({ note })], [A({ untrue: 'is exactly the stored ch 29 title 金牛宮の戦闘', words: 'batch 26: 金牛宮の戦闘 is ch 30’s title — Deluxe' })]);
    expect(p.refused).toEqual([]);
    expect(p.positions[0].set.note).toBe('ep title ビッグバン！金牛宮の戦闘 batch 26: 金牛宮の戦闘 is ch 30’s title — Deluxe | space migration −1 (phantom ch 30 removed)'); // R33: in place
    expect(p.positions[0].expect.note).toBe(note);
  });
  it('09 a decomposed (NFD) stored note against composed (NFC) `untrue` refuses rather than guesses', () => {
    const p = planNoteCorrections([N({ note: 'tankōbon version ends at ch 4'.normalize('NFD') })], [A({ untrue: 'tankōbon version' })]);
    expect(p.positions).toEqual([]);
  });
  it('10 `untrue` held in the OTHER note field is refused', () => { expect(planNoteCorrections([N({ continue_note: null })], [A({ field: 'continue_note' })]).refused).toHaveLength(1); });
  it('11 note and continue_note of one position are two corrections, each its own field', () => {
    const p = planNoteCorrections([N({ continue_note: 'opens at ch 5' })], [A(), A({ field: 'continue_note', untrue: 'opens at ch 5' })]);
    expect(p.positions.map((x) => Object.keys(x.set))).toEqual([['continue_note'], ['note']]);
  });
  it('12 the hash moves on one character of the words, on the field, on the stored note; not on input order', () => {
    const h = (stored: StoredNotes[], a: NoteCorrection[]) => planNoteCorrections(stored, a).hash;
    const base = h([N()], [A()]);
    expect(h([N()], [A({ words: W.replace('ch 3', 'ch 2') })])).not.toBe(base);
    expect(h([N({ note: 'batch 9: ends at ch 4.' })], [A()])).not.toBe(base);
    expect(h([N({ continue_note: 'batch 9: ends at ch 4' })], [A({ field: 'continue_note' })])).not.toBe(base);
    const two = [A(), A({ episode: 3 })], st = [N(), N({ episode: 3 })];
    expect(h(st, two)).toBe(h(st, [...two].reverse()));
  });
  it('13 P8: a note correction to a derivation-tier row (afg) is moved to manual or refused, never left for the re-derive', () => {
    // round 3: refused (a note is not a repaired value; the conservative answer); a manual row is planned, no source set
    for (const source of ['afg', 'mu', 'afg-continua']) expect(planNoteCorrections([N({ source })], [A()]).refused).toHaveLength(1);
    expect(planNoteCorrections([N({ source: 'manual' })], [A()]).positions[0].set).toEqual({ note: `batch 9: ${W}` }); // R33: in place
  });
  it('14 whitespace-only words or untrue are refused', () => { expect(planNoteCorrections([N()], [A({ untrue: '  ' })]).refused).toHaveLength(1); expect(planNoteCorrections([N()], [A({ words: '\n' })]).refused).toHaveLength(1); });
  it('15 same episode number in another series is not touched', () => { const p = planNoteCorrections([N({ series_id: 't' })], [A()]); expect(p.positions).toEqual([]); });
});

describe('note corrections: the apply', () => {
  it('16 R33: a second apply of the same plan writes nothing and the words are not placed twice', async () => {
    const rows: Row[] = [{ ...N() }]; const plan = planNoteCorrections([N()], [A()]); const f = fake(rows);
    await applyNoteCorrections({ client: f.client, plan, log });
    await expect(applyNoteCorrections({ client: f.client, plan, log })).rejects.toThrow();
    expect(rows[0].note).toBe(`batch 9: ${W}`);
  });
  it('17 a plan made again after the apply plans nothing', async () => {
    const rows: Row[] = [{ ...N() }]; await applyNoteCorrections({ client: fake(rows).client, plan: planNoteCorrections([N()], [A()]), log });
    const again = planNoteCorrections(rows as StoredNotes[], [A()]);
    expect(again.positions).toEqual([]); expect(again.refused).toEqual([]); expect(again.standing).toHaveLength(1);
  });
  it('18 the row gone: stops, writes nothing', async () => { await expect(applyNoteCorrections({ client: fake([]).client, plan: planNoteCorrections([N()], [A()]), log })).rejects.toThrow(/not what the plan read/); });
  it('19 the WHERE holds series, episode and the note as read', async () => {
    const f = fake([{ ...N() }]); await applyNoteCorrections({ client: f.client, plan: planNoteCorrections([N()], [A()]), log });
    expect(f.statements[0].where.sort()).toEqual(['episode', 'note', 'series_id']); expect(Object.keys(f.statements[0].set!)).toEqual(['note']);
  });
  it('20 another series with the same episode and the same note is not written', async () => {
    const rows: Row[] = [{ ...N({ series_id: 't' }) }, { ...N() }]; await applyNoteCorrections({ client: fake(rows).client, plan: planNoteCorrections([N()], [A()]), log });
    expect(rows[0].note).toBe('batch 9: ends at ch 4');
  });
  it('21 two positions, the second stale: the first is written, the second not, and the error says so', async () => {
    const rows: Row[] = [{ ...N() }, { ...N({ episode: 3, note: 'changed' }) }];
    const plan = planNoteCorrections([N(), N({ episode: 3 })], [A(), A({ episode: 3 })]);
    await expect(applyNoteCorrections({ client: fake(rows).client, plan, log })).rejects.toThrow(/1 written before it/);
    expect(rows[1].note).toBe('changed');
  });
  it('22 the words speak of the sentence: a note correction is not written when the sentence or END changed since the plan', async () => {
    // the plan read the row with sentence '3' / END 3; before the apply another writer puts END back to 4. Lifted: the
    // entry names what its words rest on (a note correction that names nothing holds its note only, case 19)
    const stored = N({ chapter: 3, chapters_adapted: '3' });
    const plan = planNoteCorrections([stored], [A({ words: 'batch 26: END 4 → 3', restsOn: ['chapters_adapted', 'chapter'] })]);
    expect(plan.positions[0].expect).toEqual({ note: 'batch 9: ends at ch 4', chapters_adapted: '3', chapter: 3 });
    expect(plan.hash).not.toBe(planNoteCorrections([N({ chapter: 4 })], [A({ words: 'batch 26: END 4 → 3', restsOn: ['chapters_adapted', 'chapter'] })]).hash);
    const rows: Row[] = [{ ...stored, chapter: 4, chapters_adapted: '3-4' }];
    await applyNoteCorrections({ client: fake(rows).client, plan, log }).catch(() => {});
    expect(rows[0].note).toBe('batch 9: ends at ch 4');
  });
  it('23 a plan carrying a refusal writes nothing at all', async () => {
    const rows: Row[] = [{ ...N() }]; const plan = planNoteCorrections([N()], [A(), A({ episode: 9 })]);
    await expect(applyNoteCorrections({ client: fake(rows).client, plan, log })).rejects.toThrow(/refused/); expect(rows[0].note).toBe('batch 9: ends at ch 4');
  });
});

describe('deletions', () => {
  it.each(['canon', 'mixed'])('24 a %s row is refused', (t) => { expect(planAnchorDeletions({ anchors: [anchor()], types: types({ 12: t }) }, D).positions).toEqual([]); });
  it.each(['manual', 'afg', 'mu', 'afg-continua', 'research', 'wiki'])('25 a filler row of tier %s is planned, held to that tier', (source) => {
    const p = planAnchorDeletions({ anchors: [anchor({ source })], types: types({ 12: 'filler' }) }, D);
    expect(p.positions[0].expect.source).toBe(source);
  });
  it('26 an episode with no episodes row, or an untyped one, is refused (it cannot be typed filler)', () => {
    expect(planAnchorDeletions({ anchors: [anchor()], types: [] }, D).positions).toEqual([]);
    expect(planAnchorDeletions({ anchors: [anchor()], types: types({ 12: null }) }, D).positions).toEqual([]);
  });
  it('27 a type outside the three tokens is not deleted as filler', () => { expect(planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'special' }) }, D).positions).toEqual([]); });
  it('28 another series typed filler at the same number does not make this canon row deletable', () => {
    expect(planAnchorDeletions({ anchors: [anchor()], types: [...types({ 12: 'canon' }), ...types({ 12: 'filler' }, 't')] }, D).positions).toEqual([]);
  });
  it('29 the hash moves with any held column', () => {
    const h = (o: Partial<DeletableAnchor>) => planAnchorDeletions({ anchors: [anchor(o)], types: types({ 12: 'filler' }) }, D).hash;
    for (const o of [{ chapter: 15 }, { start_chapter: null }, { chapters_adapted: '1-15' }, { volume: 7 }, { source: 'afg' }, { note: 'm' }, { continue_chapter: null }, { continue_kind: 'open' }, { continue_note: 'x' }, { continue_source: 'healer' }] as Partial<DeletableAnchor>[]) expect(h(o)).not.toBe(h({}));
  });
  it('30 deletes exactly one row: not another episode, not another series with identical columns', async () => {
    const rows: Row[] = [{ ...anchor() }, { ...anchor({ episode: 13 }) }, { ...anchor({ series_id: 't' }) }];
    const f = fake(rows);
    expect(await applyAnchorDeletions({ client: f.client, plan: planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, D), log })).toBe(1);
    expect(rows.map((r) => `${r.series_id}#${r.episode}`)).toEqual(['s#13', 't#12']);
    expect(f.statements[0].where.sort()).toEqual(['chapter', 'chapters_adapted', 'continue_chapter', 'continue_kind', 'continue_note', 'continue_source', 'episode', 'note', 'series_id', 'source', 'start_chapter', 'volume']);
  });
  it.each([['source', 'afg'], ['chapter', 15], ['start_chapter', null], ['chapters_adapted', null], ['volume', null], ['note', null], ['continue_chapter', null], ['continue_kind', 'open'], ['continue_note', 'x'], ['continue_source', 'healer']])('31 deletes nothing when %s changed since the plan', async (c, v) => {
    const rows: Row[] = [{ ...anchor(), [c]: v }];
    await expect(applyAnchorDeletions({ client: fake(rows).client, plan: planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, D), log })).rejects.toThrow(/not what the plan read/);
    expect(rows).toHaveLength(1);
  });
  it('32 the row already gone at the apply: stops (nothing to delete), no other row touched', async () => {
    const rows: Row[] = [{ ...anchor({ episode: 13 }) }];
    await expect(applyAnchorDeletions({ client: fake(rows).client, plan: planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, D), log })).rejects.toThrow(); expect(rows).toHaveLength(1);
  });
  it('33 a second apply deletes nothing more; a plan made again stands', async () => {
    const rows: Row[] = [{ ...anchor() }]; const plan = planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, D); const f = fake(rows);
    await applyAnchorDeletions({ client: f.client, plan, log });
    await expect(applyAnchorDeletions({ client: f.client, plan, log })).rejects.toThrow();
    expect(planAnchorDeletions({ anchors: [], types: types({ 12: 'filler' }) }, D).standing).toHaveLength(1);
  });
  it('34 C7: a curated continue (continue_source manual) on the row is named as held or gated, not deleted without a word in the plan', () => {
    const p = planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, D);
    expect(JSON.stringify({ ...p, positions: p.positions.map(({ expect: _e, ...rest }) => rest) })).toMatch(/continue|C7/i);
  });
  it('35 the same deletion listed twice is refused once and planned once', () => { const p = planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, [...D, ...D]); expect(p.positions).toHaveLength(1); expect(p.refused).toHaveLength(1); });
  it('53 the deletion apply refuses a plan with a refusal in it and deletes nothing (its guard)', async () => {
    const rows: Row[] = [{ ...anchor() }];
    const plan = planAnchorDeletions({ anchors: [anchor()], types: types({ 12: 'filler' }) }, [...D, ...D]);
    expect(plan.refused).toEqual(['s ep 12: deleted twice']);
    await expect(applyAnchorDeletions({ client: fake(rows).client, plan, log })).rejects.toThrow(/refused/); expect(rows).toHaveLength(1);
  });
  it('36 a note correction to the deleted position is refused by the note plan', () => { expect(planNoteCorrections([N({ episode: 12 })], [A({ episode: 12 })], new Set(['s#12'])).refused).toHaveLength(1); });
});

describe('annotation corrections', () => {
  it('37 stored chapters NULL, `untrue` in the note: planned, the NULL held by IS', async () => {
    const st = S({ chapters: null, note: 'batch 10: covers 2-4' });
    const plan = planAnnotationCorrections([st], [C()]);
    expect(plan.positions[0].expect).toEqual({ chapters: null, note: 'batch 10: covers 2-4', origin: 'research' }); // lifted: origin held (point 6)
    const rows: Row[] = [{ ...st }]; expect(await applyAnnotationCorrections({ client: fake(rows).client, plan, log })).toBe(1); expect(rows[0].chapters).toBe('3-4');
  });
  it('38 R33: a stored note NULL with the untrue words in the chapters: the chapters are corrected and the words become the note', () => { const p = planAnnotationCorrections([S({ note: null })], [C()]); expect(p.refused).toEqual([]); expect(p.positions[0].set.note).toBe(C().words.trim()); });
  it('39 only chapters and note are ever set; kind, origin, basis never', async () => {
    const f = fake([{ ...S() }]); await applyAnnotationCorrections({ client: f.client, plan: planAnnotationCorrections([S()], [C()]), log });
    expect(Object.keys(f.statements[0].set!).sort()).toEqual(['chapters', 'note']);
  });
  it('40 the WHERE holds series, episode, kind, origin and the two values read', async () => {
    const f = fake([{ ...S() }]); await applyAnnotationCorrections({ client: f.client, plan: planAnnotationCorrections([S()], [C()]), log });
    expect(f.statements[0].where.sort()).toEqual(['chapters', 'episode', 'kind', 'note', 'origin', 'series_id']);
  });
  it('41 a row that became ruling-origin since the plan is not written', async () => {
    const rows: Row[] = [{ ...S({ origin: 'ruling' }) }];
    await applyAnnotationCorrections({ client: fake(rows).client, plan: planAnnotationCorrections([S()], [C()]), log }).catch(() => {});
    expect(rows[0].chapters).toBe('2-4');
  });
  it('42 a ruling-origin row (owned by standing-annotations.ts, reconciled by the healer) is refused at the plan', () => {
    expect(planAnnotationCorrections([S({ origin: 'ruling' })], [C()]).positions).toEqual([]);
  });
  it('43 another kind on the same episode is never touched', async () => {
    const rows: Row[] = [{ ...S({ kind: 'graft' }) }, { ...S() }]; await applyAnnotationCorrections({ client: fake(rows).client, plan: planAnnotationCorrections(rows as StoredAnnotation[], [C()]), log });
    expect(rows[0]).toMatchObject({ kind: 'graft', chapters: '2-4', note: 'batch 10: vol-1 material moved to 2-4' });
  });
  it('44 two stored rows of one kind on one episode (the reader handed a duplicate) are refused, not picked between', () => {
    const p = planAnnotationCorrections([S({ note: 'first: 2-4' }), S({ note: 'second: 2-4' })], [C()]);
    expect(p.positions).toEqual([]);
  });
  it('45 a note that carries the words while the chapters differ: the words are not written a second time', () => {
    const p = planAnnotationCorrections([S({ note: `batch 10: vol-1 material moved | ${W}` })], [C()]);
    const note = p.positions[0]?.set.note ?? '';
    expect(note.split(W).length - 1).toBeLessThanOrEqual(1);
  });
  it('46 R33: a second apply writes nothing; a plan made again stands', async () => {
    const rows: Row[] = [{ ...S() }]; const plan = planAnnotationCorrections([S()], [C()]); const f = fake(rows);
    await applyAnnotationCorrections({ client: f.client, plan, log });
    await expect(applyAnnotationCorrections({ client: f.client, plan, log })).rejects.toThrow();
    expect(rows[0].note).toBe(`batch 10: vol-1 material moved to ${W}`);
    const again = planAnnotationCorrections(rows as StoredAnnotation[], [C()]); expect(again.positions).toEqual([]); expect(again.standing).toHaveLength(1);
  });
  it('47 the hash moves on one character of the words, the chapters, the kind, the stored values', () => {
    const h = (s: StoredAnnotation, c: AnnotationCorrection) => planAnnotationCorrections([s], [c]).hash; const base = h(S(), C());
    expect(h(S(), C({ words: W + '.' }))).not.toBe(base); expect(h(S(), C({ chapters: '3-5' }))).not.toBe(base);
    expect(h(S({ kind: 'graft' }), C({ kind: 'graft' }))).not.toBe(base); expect(h(S({ note: 'batch 10: vol-1 material moved to 2-4.' }), C())).not.toBe(base);
  });
  it('48 a retired key (A45) is refused at the plan', () => {
    const e = RETIRED[0]; const v = e.value as { episodes: number[]; kind: string };
    const p = planAnnotationCorrections([S({ series_id: e.seriesId, episode: v.episodes[0], kind: v.kind as never })], [C({ series_id: e.seriesId, episode: v.episodes[0], kind: v.kind as never })]);
    expect(p.positions).toEqual([]); expect(p.refused[0]).toMatch(/A45/);
  });
  it('49 the gate is asked again at the apply: a position on a retired key writes nothing', async () => {
    const e = RETIRED[0]; const v = e.value as { episodes: number[]; kind: string };
    const good = planAnnotationCorrections([S()], [C()]);
    const pos = { ...good.positions[0], series_id: e.seriesId, episode: v.episodes[0], kind: v.kind as never, row: { ...good.positions[0].row, series_id: e.seriesId, episode: v.episodes[0], kind: v.kind as never } };
    const rows: Row[] = [{ ...S({ series_id: e.seriesId, episode: v.episodes[0], kind: v.kind as never }) }];
    await expect(applyAnnotationCorrections({ client: fake(rows).client, plan: { ...good, positions: [pos] }, log })).rejects.toThrow(/A45/); expect(rows[0].chapters).toBe('2-4');
  });
  it('50 R33: a 20,000-character note with Japanese keeps every other character', () => {
    const long = '聖域！十二の宮殿 '.repeat(2000) + '2-4'; const p = planAnnotationCorrections([S({ note: long })], [C()]);
    expect(p.positions[0].set.note).toBe(`${'聖域！十二の宮殿 '.repeat(2000)}${W}`);
  });
  it('51 a stale row, a missing row and a plan with a refusal each write nothing', async () => {
    const plan = planAnnotationCorrections([S()], [C()]);
    const stale: Row[] = [{ ...S({ chapters: '2-5' }) }]; await expect(applyAnnotationCorrections({ client: fake(stale).client, plan, log })).rejects.toThrow(/not what the plan read/); expect(stale[0].chapters).toBe('2-5');
    await expect(applyAnnotationCorrections({ client: fake([]).client, plan, log })).rejects.toThrow();
    const bad = planAnnotationCorrections([S()], [C(), C({ episode: 77 })]); const rows: Row[] = [{ ...S() }];
    await expect(applyAnnotationCorrections({ client: fake(rows).client, plan: bad, log })).rejects.toThrow(/refused/); expect(rows[0].chapters).toBe('2-4');
  });
  it('52 a correction that leaves the row exactly as stored (same chapters, words empty) is refused, not a silent no-op', () => { expect(planAnnotationCorrections([S()], [C({ words: ' ' })]).refused).toHaveLength(1); });
});

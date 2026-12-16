// lib/continues.ts#planContinueRulings / applyContinueRulings / walksOf / healerContinueFor — the release of a curated
// continue to the walk and a curated continue held to the row as read (batch 26 wave 5, call 57, 2026-12-16; C5, C6, C7),
// proven on the rows that ruled it (dragon-ball-z-kai 117-119, hunter-x-hunter 79, naruto-shippuden 154, read 2026-12-16).
import { describe, expect, it } from 'vitest';
import type { AnchorWriteClient } from './anchor-research-write';
import { continueSourceWithoutKind } from './census-map';
import { applyContinueRulings, CONTINUE_NOTE_MAX, continueRulingFlags, continueUnprovenanced, curatedOffWalkKeys, curatedOverwritten, displayTotal, healerContinueFor, planContinueRulings, walkSeries, walksOf, type ContinueRuling, type ContinueRulingRow } from './continues';
import { curatedListedOffWalk, healerRowSettled, type WalkResult } from './coverage';

const CONVERTED = 'CONVERTED to the walk (C2 amended 2026-09-07; Sean with Cursor): open the book at ch 453 — ch 453 is left open here | was 454 [parity]: ';
const DBZ = 'dragon-ball-z-kai';
const row = (o: Partial<ContinueRulingRow> & { episode: number; chapter: number }): ContinueRulingRow => ({ series_id: DBZ, start_chapter: null, chapters_adapted: null, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, ...o });
const r118 = row({ episode: 118, chapter: 453, start_chapter: 453, chapters_adapted: '453 (p.6-end), 454 (p.1-2)', continue_chapter: 453, continue_kind: 'open', continue_note: CONVERTED, continue_source: 'manual' });
const r119 = row({ episode: 119, chapter: 454, start_chapter: 454, chapters_adapted: '452 (p.1-3), 454 (p.3-end), 455 (p.1-5)', continue_chapter: 454, continue_kind: 'open', continue_note: CONVERTED, continue_source: 'manual' });
const r117 = row({ episode: 117, chapter: 453, start_chapter: 452, chapters_adapted: '451 (p.10-end), 452 (p.4-end), 453 (p.1-6)', continue_chapter: 453, continue_kind: 'open', continue_note: null, continue_source: 'manual' });
const walk = (episode: number, o: Partial<WalkResult>): WalkResult => ({ episode, end: 0, value: 0, kind: 'default', stored: false, note: '', facts: {} as WalkResult['facts'], ...o });
const walks = new Map<string, WalkResult>([
  [`${DBZ}#118`, walk(118, { end: 453, value: 454, kind: 'default', stored: false, note: '' })],
  [`${DBZ}#119`, walk(119, { end: 454, value: 455, kind: 'default', stored: true, note: 'Skips ch 453, previously adapted in ep 117, 118' })],
]);
const release = (o: Partial<Extract<ContinueRuling, { action: 'release' }>> = {}): ContinueRuling => ({ action: 'release', series_id: DBZ, episode: 118, was: 453, ruled: 454, why: 'call 57', ...o });

describe('healerContinueFor (what heal-coverage-continues writes on a non-curated row)', () => {
  it('a stored walk: its value, its stored kind (default is walk, C6), its note, source healer', () => {
    expect(healerContinueFor(walk(119, { value: 455, kind: 'default', stored: true, note: 'Skips ch 453, previously adapted in ep 117, 118' })))
      .toEqual({ continue_chapter: 455, continue_kind: 'walk', continue_note: 'Skips ch 453, previously adapted in ep 117, 118', continue_source: 'healer' });
    expect(healerContinueFor(walk(79, { value: 145, kind: 'open', stored: true, note: 'Ch 145 partially adapted' })).continue_kind).toBe('open');
  });
  it('a walk that stores nothing (END + 1, no note) clears all four: the display derives it', () => {
    expect(healerContinueFor(walk(118, { value: 454, stored: false }))).toEqual({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null });
  });
});

describe('planContinueRulings: a release (C5: a curated value that restates the walk is dead weight)', () => {
  it('writes continue_source healer only, held to the row as read, and says what the heal writes', () => {
    const plan = planContinueRulings({ rows: [r118, r119], walks }, [release(), release({ episode: 119, was: 454, ruled: 455 })]);
    expect(plan.refused).toEqual([]);
    expect(plan.changes).toBe(2);
    const [p118, p119] = plan.positions;
    expect(p118.set).toEqual({ continue_source: 'healer' });
    expect(p118.expect).toEqual({ chapters_adapted: r118.chapters_adapted, start_chapter: 453, chapter: 453, continue_chapter: 453, continue_kind: 'open', continue_note: CONVERTED, continue_source: 'manual' });
    expect(p118.afterHeal).toEqual({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null });
    expect(p119.afterHeal).toEqual({ continue_chapter: 455, continue_kind: 'walk', continue_note: 'Skips ch 453, previously adapted in ep 117, 118', continue_source: 'healer' });
    expect(p118.between).toHaveLength(1);
    expect(p118.between[0]).toMatch(/^continue_offwalk_healer/);
    expect(p118.listedAfterHeal).toEqual([]);
    expect(continueRulingFlags(plan)).toBe(`--apply --expect-changes 2 --expect-plan ${plan.hash}`);
  });
  it('the released row lists under none of the provenance classes in between', () => {
    const [p] = planContinueRulings({ rows: [r118], walks }, [release()]).positions;
    expect(continueSourceWithoutKind({ series_id: DBZ, episode: 118, ...p.after })).toBe(false);
    expect(continueUnprovenanced(p.after)).toBe(false);
    expect(curatedOverwritten(p.after)).toBe(false);
  });
  it('refuses a ruled value the walk does not derive: that is a curated continue', () => {
    const plan = planContinueRulings({ rows: [r118], walks }, [release({ ruled: 455 })]);
    expect(plan.positions).toEqual([]);
    expect(plan.refused[0]).toMatch(/the walk says 454 .* not the ruled 455/);
    expect(continueRulingFlags(plan)).toBeNull();
  });
  it('refuses a stored value that is not the one the ruling read', () => {
    expect(planContinueRulings({ rows: [{ ...r118, continue_chapter: 452 }], walks }, [release()]).refused[0]).toMatch(/stored continue 452, the ruling was written against 453/);
  });
  it('refuses a row the healer does not walk (it would be left to no one)', () => {
    expect(planContinueRulings({ rows: [r118], walks: new Map() }, [release()]).refused[0]).toMatch(/does not walk this row/);
  });
  it('refuses a row with no stored kind (continue_source_without_kind would list it)', () => {
    expect(planContinueRulings({ rows: [{ ...r118, continue_kind: null }], walks }, [release()]).refused[0]).toMatch(/continue_source_without_kind/);
  });
  it('refuses an afg-continua row and a ruling given twice', () => {
    expect(planContinueRulings({ rows: [{ ...r118, continue_source: 'source' }], walks }, [release()]).refused[0]).toMatch(/afg-continua/);
    expect(planContinueRulings({ rows: [r118], walks }, [release(), release()]).refused[0]).toMatch(/ruled twice/);
  });
  it('a row no longer curated stands (a second run plans nothing)', () => {
    const plan = planContinueRulings({ rows: [{ ...r118, continue_source: 'healer' }], walks }, [release()]);
    expect(plan.positions).toEqual([]);
    expect(plan.standing[0]).toMatch(/not curated today/);
  });
});

describe('planContinueRulings: a curated continue off the walk (C7, C6)', () => {
  const NS = 'naruto-shippuden';
  const r154 = row({ series_id: NS, episode: 154, chapter: 409, start_chapter: 407, chapters_adapted: "407 (the decryption), 409 (reverse-summoned)", continue_chapter: 409, continue_kind: 'open', continue_note: 'CONVERTED to the walk (C2 amended 2026-09-07; Sean with Cursor): open the book at ch 409', continue_source: 'manual' });
  const w154 = new Map([[`${NS}#154`, walk(154, { end: 409, value: 416, kind: 'walk', stored: true, note: 'Ch 410-415 previously adapted in ep 142, 143' })]]);
  const curate = (o: Partial<Extract<ContinueRuling, { action: 'curate' }>> = {}): ContinueRuling => ({ action: 'curate', series_id: NS, episode: 154, was: 409, chapter: 410, kind: 'walk', note: 'CURATED (call 57): 410 is not finished before ep 155', why: 'call 57', ...o });
  it('writes the value, kind, note and manual, held to the row as read, and stays listed off the walk', () => {
    const plan = planContinueRulings({ rows: [r154], walks: w154, ruled: () => undefined }, [curate()]);
    expect(plan.refused).toEqual([]);
    expect(plan.positions[0].set).toEqual({ continue_chapter: 410, continue_kind: 'walk', continue_note: 'CURATED (call 57): 410 is not finished before ep 155', continue_source: 'manual' });
    expect(plan.positions[0].expect.continue_chapter).toBe(409);
    expect(plan.positions[0].afterHeal).toBeNull();
    expect(plan.positions[0].listedAfterHeal[0]).toMatch(/^continue_offwalk_curated \(the walk says 416/);
  });
  it('refuses the walk\'s own value (dead weight: release it)', () => {
    expect(planContinueRulings({ rows: [r154], walks: w154 }, [curate({ chapter: 416 })]).refused[0]).toMatch(/restates the walk/);
  });
  it('refuses a note that opens with a healer prefix, an empty note, and the walk\'s own note', () => {
    const at = (note: string) => planContinueRulings({ rows: [r154], walks: w154 }, [curate({ note })]).refused[0];
    expect(at('C2 walk (2026-09-07): open at 410')).toMatch(/healer prefix/);
    expect(at('  ')).toMatch(/note is empty/);
    expect(at('Ch 410-415 previously adapted in ep 142, 143')).toMatch(/walk's own/);
  });
  it('refuses a word outside the stored kinds, and a kind that does not fit the value', () => {
    const at = (o: Partial<Extract<ContinueRuling, { action: 'curate' }>>) => planContinueRulings({ rows: [r154], walks: w154 }, [curate(o)]).refused[0];
    expect(at({ kind: 'hole' as never })).toMatch(/not a stored word/);
    expect(at({ kind: 'default' as never })).toMatch(/not a stored word/);
    expect(at({ kind: 'open' })).toMatch(/kind open is the END itself/);
    expect(at({ chapter: 409, kind: 'walk' })).toMatch(/is the END; its kind is open/);
    expect(at({ chapter: 408 })).toMatch(/sits below the END/);
  });
  it('a second run of the same map after the write stands (was still 409; round 2)', async () => {
    const table = [{ ...r154 }];
    const first = planContinueRulings({ rows: [r154], walks: w154 }, [curate()]);
    expect(await applyContinueRulings({ client: fakeClient(table), plan: first, expectChanges: 1, expectPlan: first.hash, log: () => {} })).toBe(1);
    const again = planContinueRulings({ rows: table as unknown as ContinueRulingRow[], walks: w154 }, [curate()]);
    expect({ changes: again.changes, refused: again.refused }).toEqual({ changes: 0, refused: [] });
    expect(again.standing[0]).toMatch(/already the curated 410/);
  });
  it('refuses a stored value that is not the ruling\'s `was` (mutation: the was check dropped)', () => {
    expect(planContinueRulings({ rows: [r154], walks: w154 }, [curate({ was: 408 })]).refused[0]).toMatch(/stored continue 409, the ruling was written against 408/);
    expect(planContinueRulings({ rows: [r154], walks: w154 }, [curate({ was: null })]).refused[0]).toMatch(/written against null/);
  });
  it('refuses a parallel series (A46; mutation: the parallel check dropped)', () => {
    const sid = 'dragon-ball-super';
    const p = planContinueRulings({ rows: [{ ...r154, series_id: sid }], walks: new Map([[`${sid}#154`, w154.get(`${NS}#154`)!]]) }, [curate({ series_id: sid })]);
    expect(p.refused[0]).toMatch(/A46/);
  });
  it('refuses a value that is not a whole chapter: a fraction, NaN, Infinity (round 2)', () => {
    for (const c of [410.5, Number.NaN, Number.POSITIVE_INFINITY, 0]) expect(planContinueRulings({ rows: [r154], walks: w154 }, [curate({ chapter: c })]).refused[0], String(c)).toMatch(/not a whole chapter number/);
  });
  it('post_series only on the row the walk marks the finale (C6)', () => {
    expect(planContinueRulings({ rows: [r154], walks: w154 }, [curate({ kind: 'post_series' })]).refused[0]).toMatch(/post_series is the finale/);
    const finale = new Map([[`${NS}#154`, walk(154, { end: 409, value: 416, kind: 'post_series', stored: true, note: '' })]]);
    expect(planContinueRulings({ rows: [r154], walks: finale }, [curate({ kind: 'post_series' })]).changes).toBe(1);
  });
  it('never more than one past the display total (C5)', () => {
    const at = (total: number) => planContinueRulings({ rows: [r154], walks: w154, totals: new Map([[NS, total]]) }, [curate()]);
    expect(at(409).changes).toBe(1);
    expect(at(408).refused[0]).toMatch(/more than one past the display total 408/);
    expect(displayTotal(700, 690)).toBe(690);
    expect(displayTotal(700, 400)).toBe(700);
    expect(displayTotal(null, 400)).toBeNull();
  });
  it('a note over the column\'s limit is refused by name, never cut (an emoji across the old cut too)', () => {
    const long = `CURATED: ${'a'.repeat(CONTINUE_NOTE_MAX - 10)}\u{1F600}tail`;
    const p = planContinueRulings({ rows: [r154], walks: w154 }, [curate({ note: long })]);
    expect(p.positions).toEqual([]);
    expect(p.refused[0]).toMatch(new RegExp(`the note is ${long.length} characters, over the ${CONTINUE_NOTE_MAX}`));
    const exact = `CURATED: ${'a'.repeat(CONTINUE_NOTE_MAX - 9)}`;
    expect(planContinueRulings({ rows: [r154], walks: w154 }, [curate({ note: exact })]).positions[0].set.continue_note).toBe(exact);
  });
  it('a named C1 (value = END, the walk END + 1, a note saying C1) is not said to be listed (the audit\'s curatedStandsByRuling)', () => {
    const c1 = planContinueRulings({ rows: [{ ...r154, continue_chapter: 412, continue_kind: 'walk' }], walks: new Map([[`${NS}#154`, walk(154, { end: 409, value: 410, kind: 'default', stored: false })]]) }, [curate({ was: 412, chapter: 409, kind: 'open', note: 'CURATED: C1, the episode stops mid-chapter' })]);
    expect(c1.positions[0].listedAfterHeal).toEqual([]);
  });
  it('a continue ruled in lib/rulings/curated-continues.ts is not said to be listed', () => {
    const p = planContinueRulings({ rows: [r154], walks: w154, ruled: () => ({ chapter: 410 }) }, [curate()]);
    expect(p.positions[0].listedAfterHeal).toEqual([]);
    expect(planContinueRulings({ rows: [r154], walks: w154, ruled: () => undefined }, [curate()]).positions[0].listedAfterHeal[0]).toMatch(/continue_offwalk_curated/);
  });
});

describe('walksOf (the rows the coverage healer walks, as it walks them)', () => {
  const anchors = [r117, r118, r119].map((r) => ({ ...r, source: 'manual' }));
  const types = [117, 118, 119].map((n) => ({ series_id: DBZ, number: n, type: 'mixed' }));
  it('a closing share finishes its chapter (C2, amended 2026-12-16): ep 118 opens the book at 454, ep 119 at 455', () => {
    const w = walksOf([{ id: DBZ, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga' }], anchors, [], types);
    expect(w.get(`${DBZ}#117`)?.value).toBe(453);
    expect(w.get(`${DBZ}#117`)?.kind).toBe('open');
    expect(w.get(`${DBZ}#118`)?.value).toBe(454);
    expect(w.get(`${DBZ}#118`)?.stored).toBe(false);
    expect(w.get(`${DBZ}#119`)?.value).toBe(455);
  });
  it('a loose series and one with no instrument are not walked (A40, T25)', () => {
    expect(walksOf([{ id: DBZ, status: 'releasing', mapping_mode: 'loose', source_type: 'manga' }], anchors, [], types).size).toBe(0);
    expect(walksOf([{ id: DBZ, status: 'releasing', mapping_mode: 'chapter', source_type: null }], anchors, [], types).size).toBe(0);
  });
});

/** a fake client with SQL's NULL semantics: each update(...)…select() is ONE statement, its filters its WHERE */
function fakeClient(rows: Record<string, unknown>[]): AnchorWriteClient {
  const filtered = (onRun: (rs: Record<string, unknown>[]) => Record<string, unknown>[]) => {
    const tests: ((r: Record<string, unknown>) => boolean)[] = [];
    const f = {
      eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && r[c] === v), f),
      is: (c: string, v: null) => (tests.push((r) => r[c] === v), f),
      in: (c: string, vs: readonly unknown[]) => (tests.push((r) => vs.includes(r[c])), f),
      select: () => Promise.resolve({ data: onRun(rows.filter((r) => tests.every((t) => t(r)))), error: null }),
    };
    return f;
  };
  return { from: () => ({ update: (set: Record<string, unknown>) => filtered((rs) => rs.map((r) => Object.assign(r, set))), delete: () => filtered((rs) => rs) }) } as unknown as AnchorWriteClient;
}

describe('applyContinueRulings (one compare-and-set UPDATE a position)', () => {
  const log = () => {};
  it('writes the plan where the row is as read', async () => {
    const table = [{ ...r118 }];
    const plan = planContinueRulings({ rows: [r118], walks }, [release()]);
    expect(await applyContinueRulings({ client: fakeClient(table), plan, expectChanges: 1, expectPlan: plan.hash, log })).toBe(1);
    expect(table[0].continue_source).toBe('healer');
    expect(table[0].continue_chapter).toBe(453);
  });
  it('writes nothing where the row moved since the dry run (a note reworded)', async () => {
    const table = [{ ...r118, continue_note: 'reworded' }];
    const plan = planContinueRulings({ rows: [r118], walks }, [release()]);
    await expect(applyContinueRulings({ client: fakeClient(table), plan, expectChanges: 1, expectPlan: plan.hash, log })).rejects.toThrow(/not what the plan read/);
    expect(table[0].continue_source).toBe('manual');
  });
  it('refuses a count or hash the dry run did not print, and a plan with a refusal', async () => {
    const plan = planContinueRulings({ rows: [r118], walks }, [release()]);
    await expect(applyContinueRulings({ client: fakeClient([{ ...r118 }]), plan, expectChanges: 1, expectPlan: '000000000000', log })).rejects.toThrow(/Dry-run again/);
    const bad = planContinueRulings({ rows: [r118], walks }, [release({ ruled: 455 })]);
    await expect(applyContinueRulings({ client: fakeClient([{ ...r118 }]), plan: bad, expectChanges: 0, expectPlan: bad.hash, log })).rejects.toThrow(/refused/);
  });
});

describe('the plan hash binds what is read, written, and the walk the ruling rests on (round 2)', () => {
  const NS = 'naruto-shippuden';
  const r154 = row({ series_id: NS, episode: 154, chapter: 409, start_chapter: 407, chapters_adapted: '407, 409', continue_chapter: 409, continue_kind: 'open', continue_note: 'CONVERTED x', continue_source: 'manual' });
  const w154 = (o: Partial<WalkResult> = {}) => new Map([[`${NS}#154`, walk(154, { end: 409, value: 416, kind: 'walk', stored: true, note: 'Ch 410-415 previously adapted in ep 142, 143', ...o })]]);
  const cur = (o = {}): ContinueRuling => ({ action: 'curate', series_id: NS, episode: 154, was: 409, chapter: 410, kind: 'walk', note: 'CURATED: x', why: 'w', ...o });
  it('a different row read is a different hash (mutation: the hash without expect)', () => {
    const a = planContinueRulings({ rows: [r118], walks }, [release()]).hash;
    expect(planContinueRulings({ rows: [{ ...r118, continue_note: 'other' }], walks }, [release()]).hash).not.toBe(a);
  });
  it('a different value written is a different hash (mutation: the hash without set)', () => {
    const a = planContinueRulings({ rows: [r154], walks: w154() }, [cur()]).hash;
    expect(planContinueRulings({ rows: [r154], walks: w154() }, [cur({ note: 'CURATED: y' })]).hash).not.toBe(a);
  });
  it('a release binds the walk\'s whole answer: value, kind, note, stored', () => {
    const at = (o: Partial<WalkResult>) => planContinueRulings({ rows: [r119], walks: new Map([[`${DBZ}#119`, walk(119, { end: 454, value: 455, kind: 'default', stored: true, note: 'Skips ch 453, previously adapted in ep 117, 118', ...o })]]) }, [release({ episode: 119, was: 454, ruled: 455 })]).hash;
    const base = at({});
    for (const o of [{ note: 'Skips ch 452' }, { stored: false }, { kind: 'walk' as const }]) expect(at(o), JSON.stringify(o)).not.toBe(base);
  });
  it('a curated continue binds the walk\'s value it is set against, not its words', () => {
    const base = planContinueRulings({ rows: [r154], walks: w154() }, [cur()]).hash;
    expect(planContinueRulings({ rows: [r154], walks: w154({ value: 417 }) }, [cur()]).hash).not.toBe(base);
    expect(planContinueRulings({ rows: [r154], walks: w154({ note: 'other words' }) }, [cur()]).hash).toBe(base);
  });
  it('a neighbor\'s sentence that moves the walk moves the hash: the apply then refuses', async () => {
    const series = [{ id: DBZ, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga' }];
    const types = [117, 118].map((n) => ({ series_id: DBZ, number: n, type: 'mixed' }));
    const asRead = walkSeries(series, [r117, r118].map((r) => ({ ...r, source: 'manual' })), [], types).walks;
    const plan = planContinueRulings({ rows: [r118], walks: asRead }, [release()]);
    // ep 117 re-read with ch 454 whole in it: ep 118's walk now steps over 454 (its row and value as read are unchanged)
    const moved = walkSeries(series, [{ ...r117, chapter: 454, chapters_adapted: '451 (p.10-end), 452 (p.4-end), 453 (p.1-6), 454' }, r118].map((r) => ({ ...r, source: 'manual' })), [], types).walks;
    expect(moved.get(`${DBZ}#118`)?.value).toBe(455);
    const again = planContinueRulings({ rows: [r118], walks: moved }, [release({ ruled: 455 })]);
    expect(again.hash).not.toBe(plan.hash);
    await expect(applyContinueRulings({ client: fakeClient([{ ...r118 }]), plan: again, expectChanges: 1, expectPlan: plan.hash, log: () => {} })).rejects.toThrow(/Dry-run again/);
  });
  it('the apply refuses a count the dry run did not print, with the right hash (mutation: the count ignored)', async () => {
    const plan = planContinueRulings({ rows: [r118], walks }, [release()]);
    const table = [{ ...r118 }];
    await expect(applyContinueRulings({ client: fakeClient(table), plan, expectChanges: 2, expectPlan: plan.hash, log: () => {} })).rejects.toThrow(/Dry-run again/);
    expect(table[0].continue_source).toBe('manual');
  });
});

describe('the healer\'s own test: no healer value stands where the walk stores nothing (C2, C7; round 2)', () => {
  const unstored = walk(118, { end: 453, value: 454, kind: 'default', stored: false, note: '' });
  const asRow = (c: Partial<ContinueRulingRow>) => ({ episode: 118, chapter: 453, start_chapter: 453, chapters_adapted: null, ...c });
  it('a healer END + 1 [walk] with a note the walk no longer has is not settled, so the healer clears it', () => {
    expect(healerRowSettled(asRow({ continue_chapter: 454, continue_kind: 'walk', continue_note: 'research words', continue_source: 'healer' }), unstored)).toBe(false);
    expect(healerRowSettled(asRow({ continue_chapter: null }), unstored)).toBe(true);
  });
  it('where the walk stores a value: settled only on its value, kind and note', () => {
    const w = walk(119, { end: 454, value: 455, kind: 'default', stored: true, note: 'Skips ch 453' });
    expect(healerRowSettled(asRow({ continue_chapter: 455, continue_kind: 'walk', continue_note: 'Skips ch 453' }), w)).toBe(true);
    expect(healerRowSettled(asRow({ continue_chapter: 455, continue_kind: 'walk', continue_note: 'other' }), w)).toBe(false);
    expect(healerRowSettled(asRow({ continue_chapter: null }), w)).toBe(false);
  });
  it('a release of a curated END + 1 [walk] the walk does not store: the plan says the heal clears it, and lists it in between', () => {
    const r = { ...r118, continue_chapter: 454, continue_kind: 'walk', continue_note: 'research words' };
    const [p] = planContinueRulings({ rows: [r], walks: new Map([[`${DBZ}#118`, unstored]]) }, [release({ was: 454, ruled: 454 })]).positions;
    expect(p.afterHeal).toEqual({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null });
    expect(p.between[0]).toMatch(/^continue_offwalk_healer/);
  });
  it('a release already at the walk\'s stored answer: the heal leaves it, nothing listed', () => {
    const w = walk(119, { end: 454, value: 455, kind: 'default', stored: true, note: 'Skips ch 453' });
    const r = { ...r119, continue_chapter: 455, continue_kind: 'walk', continue_note: 'Skips ch 453' };
    const [p] = planContinueRulings({ rows: [r], walks: new Map([[`${DBZ}#119`, w]]) }, [release({ episode: 119, was: 455, ruled: 455 })]).positions;
    expect([p.afterHeal, p.between]).toEqual([null, []]);
  });
  it('a curated END + 1 [walk] the walk does not store is not listed by continue_offwalk_curated (C6: it stands for its note)', () => {
    expect(curatedListedOffWalk(asRow({ continue_chapter: 454, continue_kind: 'walk', continue_source: 'manual' }), unstored, null)).toBe(false);
    expect(curatedOffWalkKeys({ rows: [{ ...r118, continue_chapter: 454, continue_kind: 'walk' }], walks: new Map([[`${DBZ}#118`, unstored]]), ruled: () => undefined })).toEqual([]);
    expect(curatedOffWalkKeys({ rows: [r118], walks: new Map([[`${DBZ}#118`, unstored]]), ruled: () => undefined })).toEqual([`${DBZ}#118`]);
    // a healer row off the walk is continue_offwalk_healer's, never counted here (mutation: the curated filter dropped)
    expect(curatedOffWalkKeys({ rows: [{ ...r118, continue_source: 'healer' }], walks: new Map([[`${DBZ}#118`, unstored]]), ruled: () => undefined })).toEqual([]);
  });
});

describe('walkSeries marks the finale and mirrors the healer\'s read (round 2)', () => {
  const anchors = [r117, r118].map((r) => ({ ...r, source: 'manual' }));
  const types = [117, 118].map((n) => ({ series_id: DBZ, number: n, type: 'mixed' }));
  it('the last row of a finished series is the finale; of a releasing one it is not (mutation: the finale never marked)', () => {
    expect(walksOf([{ id: DBZ, status: 'finished', mapping_mode: 'chapter', source_type: 'manga' }], anchors, [], types).get(`${DBZ}#118`)?.kind).toBe('post_series');
    expect(walksOf([{ id: DBZ, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga' }], anchors, [], types).get(`${DBZ}#118`)?.kind).not.toBe('post_series');
  });
  it('an empty mapping_mode is left out of the healer\'s walk (SQL\'s <> leaves NULL out) and kept in the audit\'s', () => {
    const s = [{ id: DBZ, status: 'releasing', mapping_mode: null, source_type: 'manga' }];
    expect(walkSeries(s, anchors, [], types, 'healer').walks.size).toBe(0);
    expect(walkSeries(s, anchors, [], types, 'audit').walks.size).toBe(2);
  });
});

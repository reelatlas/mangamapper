// The checker's own cases from the blind read of 00985678 (batch 26 wave 5, 2026-12-16), lifted whole into the repo as
// research-writes-blind.test.ts was. The ten that failed there were the round-2 findings; one case is changed with its
// answer: 34, a note past 600 characters, is now refused by name and never cut (round 2, point 4); and `healerWould`, the
// healer's loop body line for line, follows the healer as fixed in round 2 (point 1: lib/coverage.ts#healerRowSettled), the
// plan's afterHeal null meaning the healer leaves the row as the apply left it.
import { describe, expect, it } from 'vitest';
import type { AnchorWriteClient } from './anchor-research-write';
import { continueSourceWithoutKind } from './census-map';
import { applyContinueRulings, continueRulingFlags, continueUnprovenanced, curatedOverwritten, healerContinueFor, isCuratedContinue, planContinueRulings, walksOf, HEALER_NOTE_PREFIXES, type ContinueRuling, type ContinueRulingPlan, type ContinueRulingRow } from './continues';
import { healerRowSettled, kindFor, type WalkResult } from './coverage';

const S = 'dragon-ball-z-kai';
const NOTE = 'CONVERTED to the walk (C2 amended 2026-09-07; Sean with Cursor): open the book at ch 453 — ch 453 is left open here | was 454 [parity]: ';
const row = (o: Partial<ContinueRulingRow> = {}): ContinueRulingRow => ({ series_id: S, episode: 118, chapter: 453, start_chapter: 453, chapters_adapted: '453 (p.6-end), 454 (p.1-2)', continue_chapter: 453, continue_kind: 'open', continue_note: NOTE, continue_source: 'manual', ...o });
const walk = (o: Partial<WalkResult> = {}): WalkResult => ({ episode: 118, end: 453, value: 454, kind: 'default', stored: false, note: '', facts: {} as WalkResult['facts'], ...o });
const walksAt = (w: WalkResult, sid = S) => new Map([[`${sid}#${w.episode}`, w]]);
type Rel = Extract<ContinueRuling, { action: 'release' }>; type Cur = Extract<ContinueRuling, { action: 'curate' }>;
const rel = (o: Partial<Rel> = {}): ContinueRuling => ({ action: 'release', series_id: S, episode: 118, was: 453, ruled: 454, why: 'w', ...o });
const cur = (o: Partial<Cur> = {}): ContinueRuling => ({ action: 'curate', series_id: S, episode: 118, was: 453, chapter: 455, kind: 'walk', note: 'CURATED: page facts the walk cannot see', why: 'w', ...o });

/** my fake: one UPDATE a call, SQL NULL semantics (eq never matches NULL), PostgREST's text comparison of numbers; counts statements and rows written */
function fake(table: Record<string, unknown>[], opts: { error?: string } = {}) {
  const stats = { statements: 0, rowsWritten: 0 };
  const client = {
    from: () => ({
      update: (set: Record<string, unknown>) => {
        const tests: ((r: Record<string, unknown>) => boolean)[] = [];
        const f = {
          eq: (c: string, v: unknown) => (tests.push((r) => v != null && r[c] != null && String(r[c]) === String(v)), f),
          is: (c: string, v: null) => (tests.push((r) => r[c] === v || r[c] === undefined), f),
          in: (c: string, vs: readonly unknown[]) => (tests.push((r) => vs.includes(r[c])), f),
          select: () => {
            stats.statements++;
            if (opts.error) return Promise.resolve({ data: null, error: { message: opts.error } });
            const hit = table.filter((r) => tests.every((t) => t(r)));
            for (const r of hit) Object.assign(r, set);
            stats.rowsWritten += hit.length;
            return Promise.resolve({ data: hit.map((r) => ({ series_id: r.series_id, episode: r.episode })), error: null });
          },
        };
        return f;
      },
      delete: () => { throw new Error('no delete here'); },
    }),
  } as unknown as AnchorWriteClient;
  return { client, stats };
}
const apply = (client: AnchorWriteClient, plan: ContinueRulingPlan, o: { n?: number; h?: string } = {}) => applyContinueRulings({ client, plan, expectChanges: o.n ?? plan.changes, expectPlan: o.h ?? plan.hash, log: () => {} });
/** heal-coverage-continues.ts, its loop body for one row, line for line (the restamp of a curated kind left out: it changes no released row) */
function healerWould(r: { continue_chapter: number | null; continue_kind: string | null; continue_note: string | null; continue_source: string | null }, w: WalkResult) {
  const asRow = { episode: w.episode, chapter: null, start_chapter: null, chapters_adapted: null, ...r };
  if (isCuratedContinue(r) || r.continue_source === 'source') return { ...r };
  if (healerRowSettled(asRow, w)) return { ...r };
  if (!w.stored) return r.continue_chapter == null ? { ...r } : { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null };
  return { continue_chapter: w.value, continue_kind: kindFor(w), continue_note: w.note || null, continue_source: 'healer' };
}
const deepFreeze = <T>(o: T): T => { if (o && typeof o === 'object') { Object.freeze(o); for (const v of Object.values(o as object)) deepFreeze(v); } return o; };

describe('the plan is pure', () => {
  it('01 the same input twice gives the same plan, and frozen inputs are not written to', () => {
    const input = deepFreeze({ rows: [row(), row({ episode: 119, chapter: 454, continue_chapter: 454 })], walks: new Map([[`${S}#118`, walk()], [`${S}#119`, walk({ episode: 119, end: 454, value: 455, stored: true, note: 'Skips ch 453, previously adapted in ep 117, 118' })]]) });
    const rs = deepFreeze([rel({ episode: 119, was: 454, ruled: 455 }), rel()]);
    expect(planContinueRulings(input, rs)).toEqual(planContinueRulings(input, rs));
  });
  it('02 the order of the rulings does not move the hash', () => {
    const input = { rows: [row(), row({ episode: 119, chapter: 454, continue_chapter: 454 })], walks: new Map([[`${S}#118`, walk()], [`${S}#119`, walk({ episode: 119, end: 454, value: 455 })]]) };
    const a = rel(), b = rel({ episode: 119, was: 454, ruled: 455 });
    expect(planContinueRulings(input, [a, b]).hash).toBe(planContinueRulings(input, [b, a]).hash);
  });
});

describe('the hash binds what is read and what is written', () => {
  const base = () => planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [rel()]).hash;
  for (const [c, v] of [['chapters_adapted', 'other'], ['start_chapter', 452], ['chapter', 454], ['continue_kind', 'walk'], ['continue_note', 'other'], ['continue_note', null]] as const)
    it(`03 a different ${c} read (${String(v)}) is a different hash`, () => {
      const r = row({ [c]: v } as Partial<ContinueRulingRow>);
      const w = walk({ end: Number(r.chapter), value: 454 });
      const p = planContinueRulings({ rows: [r], walks: walksAt(w) }, [rel()]);
      expect(p.positions).toHaveLength(1);
      expect(p.hash).not.toBe(base());
    });
  it('04 a different value written (a curated chapter, kind, note) is a different hash', () => {
    const at = (o: Partial<Cur>) => planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [cur(o)]).hash;
    expect(new Set([at({}), at({ chapter: 456 }), at({ note: 'CURATED: other facts' }), at({ chapter: 453, kind: 'open' })]).size).toBe(4);
  });
  it('05 a release and a curated continue on the same row as read are different hashes', () => {
    expect(planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [cur()]).hash).not.toBe(base());
  });
});

describe('a release', () => {
  it('06 writes continue_source only', () => {
    const p = planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [rel()]);
    expect(p.positions[0].set).toEqual({ continue_source: 'healer' });
  });
  it('07 a healer-owned row stands, nothing planned', () => {
    const p = planContinueRulings({ rows: [row({ continue_source: 'healer' })], walks: walksAt(walk()) }, [rel()]);
    expect([p.changes, p.standing.length, p.refused.length]).toEqual([0, 1, 0]);
  });
  it('08 a row with a value and no source (unprovenanced) stands, nothing planned', () => {
    const p = planContinueRulings({ rows: [row({ continue_source: null })], walks: walksAt(walk()) }, [rel()]);
    expect([p.changes, p.standing.length]).toEqual([0, 1]);
  });
  it('09 a row with no continue at all stands or is refused, never planned', () => {
    const p = planContinueRulings({ rows: [row({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null })], walks: walksAt(walk()) }, [rel()]);
    expect(p.changes).toBe(0);
  });
  it('10 a row missing from the read is refused', () => {
    expect(planContinueRulings({ rows: [], walks: walksAt(walk()) }, [rel()]).refused).toHaveLength(1);
  });
  it('11 where the walk stores nothing: the heal clears all four, and the row is listed in between', () => {
    const [p] = planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [rel()]).positions;
    expect(p.afterHeal).toEqual({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null });
    expect(p.between).toHaveLength(1);
  });
  it('12 the row in between is no fault of the three provenance checks', () => {
    const [p] = planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [rel()]).positions;
    expect([continueSourceWithoutKind({ series_id: S, episode: 118, ...p.after }), continueUnprovenanced(p.after), curatedOverwritten(p.after)]).toEqual([false, false, false]);
  });
  it('13 a curated row whose note opens with a healer prefix (curatedOverwritten today) can be released, and is not listed by it after', () => {
    const [p] = planContinueRulings({ rows: [row({ continue_note: 'C2 walk (2026-09-07): open at 453' })], walks: walksAt(walk()) }, [rel()]).positions;
    expect(p).toBeDefined();
    expect(curatedOverwritten(p.after)).toBe(false);
  });
  it('14 EXPECT what the plan says the heal writes IS what heal-coverage-continues does: a curated END + 1 [walk] the walk does not store', () => {
    // stored 454 [walk] manual with a curated note; the walk says 454, END + 1, nothing stored (dragon-ball-z-kai ep 135 is this shape today: 477 [walk] manual, END 476)
    const r = row({ continue_chapter: 454, continue_kind: 'walk', continue_note: 'research words' });
    const w = walk();
    const [p] = planContinueRulings({ rows: [r], walks: walksAt(w) }, [rel({ was: 454, ruled: 454 })]).positions;
    expect(p).toBeDefined();
    expect(p.afterHeal ?? p.after).toEqual(healerWould(p.after as never, w));
  });
  it('15 EXPECT the same over a grid of stored rows and walks: afterHeal is the healer\'s own answer, and `between` is empty only where the healer changes nothing', () => {
    const wrong: string[] = [];
    for (const stored of [453, 454, 455]) for (const kind of ['open', 'walk', 'post_series', 'parity', 'hole']) for (const note of [null, 'x', 'Skips ch 9, not adapted in later ep'])
      for (const w of [walk(), walk({ value: 454, kind: 'default', stored: true, note: 'Skips ch 9, not adapted in later ep' }), walk({ value: 453, kind: 'open', stored: true, note: 'Ch 453 partially adapted' }), walk({ value: 455, kind: 'walk', stored: true, note: 'Ch 454 previously adapted in ep 3' }), walk({ value: 454, kind: 'post_series', stored: true, note: '' })]) {
        const plan = planContinueRulings({ rows: [row({ continue_chapter: stored, continue_kind: kind, continue_note: note })], walks: walksAt(w) }, [rel({ was: stored, ruled: w.value })]);
        const [p] = plan.positions;
        if (!p) continue;
        const real = healerWould(p.after as never, w);
        const same = JSON.stringify(real) === JSON.stringify(p.afterHeal ?? p.after);
        const changes = JSON.stringify(real) !== JSON.stringify(p.after);
        if (!same || changes !== (p.between.length > 0)) wrong.push(`stored ${stored} [${kind}] note ${JSON.stringify(note)} vs walk ${w.value} [${w.kind}] stored ${w.stored}: plan says ${JSON.stringify(p.afterHeal)}, the healer leaves ${JSON.stringify(real)}; between ${p.between.length}`);
      }
    expect(wrong).toEqual([]);
  });
  it('16 a row on a loose series, a series with no instrument, a filler row and a row with no END are not walked, so refused', () => {
    const anchors = [{ ...row(), source: 'manual' }];
    const t = (type: string) => [{ series_id: S, number: 118, type }];
    const refusedWith = (w: Map<string, WalkResult>) => planContinueRulings({ rows: [row()], walks: w }, [rel()]).refused.length;
    expect(refusedWith(walksOf([{ id: S, status: 'finished', mapping_mode: 'loose', source_type: 'manga' }], anchors, [], t('canon')))).toBe(1);
    expect(refusedWith(walksOf([{ id: S, status: 'finished', mapping_mode: 'chapter', source_type: null }], anchors, [], t('canon')))).toBe(1);
    expect(refusedWith(walksOf([{ id: S, status: 'finished', mapping_mode: 'chapter', source_type: 'manga' }], anchors, [], t('filler')))).toBe(1);
    expect(refusedWith(walksOf([{ id: S, status: 'finished', mapping_mode: 'chapter', source_type: 'manga' }], [{ ...row({ chapter: null as never }), source: 'manual' }], [], t('canon')))).toBe(1);
  });
  it('17 a numeric column that arrives as text ("453") is read as its number', () => {
    const p = planContinueRulings({ rows: [row({ continue_chapter: '453' as never })], walks: walksAt(walk()) }, [rel()]);
    expect(p.changes).toBe(1);
  });
  it('18 an afg-continua continue (source) is refused', () => {
    expect(planContinueRulings({ rows: [row({ continue_source: 'source' })], walks: walksAt(walk()) }, [rel()]).refused).toHaveLength(1);
  });
});

describe('a curated continue', () => {
  const plan = (o: Partial<Cur> = {}, r = row(), w = walk()) => planContinueRulings({ rows: [r], walks: walksAt(w) }, [cur(o)]);
  it('19 the walk\'s own value is refused (C5: dead weight)', () => { expect(plan({ chapter: 454 }).refused[0]).toMatch(/restates the walk/); });
  it('20 a loose series (no walk) is refused', () => { expect(planContinueRulings({ rows: [row()], walks: new Map() }, [cur()]).refused).toHaveLength(1); });
  it('21 a null kind, an empty kind and every word outside open | walk | post_series are refused', () => {
    for (const k of [null, undefined, '', 'hole', 'parity', 'unseen', 'default', 'OPEN', 'Walk', ' walk']) expect(plan({ kind: k as never }).changes, String(k)).toBe(0);
  });
  it('22 an empty note, a blank one and an ideographic-space one are refused', () => {
    for (const n of ['', '   ', '\n\t', '　 ']) expect(plan({ note: n }).refused[0], JSON.stringify(n)).toMatch(/note is empty/);
  });
  it('23 each healer prefix is refused, also behind leading space, a newline or a byte-order mark', () => {
    for (const pre of HEALER_NOTE_PREFIXES) for (const lead of ['', '  ', '\n', '﻿']) expect(plan({ note: `${lead}${pre} and more` }).refused[0], `${JSON.stringify(lead)}${pre}`).toMatch(/healer prefix/);
  });
  it('24 the note written never trips curatedOverwritten (C7), whatever led it', () => {
    for (const lead of ['​', '⁠', '"', '(']) for (const pre of HEALER_NOTE_PREFIXES) {
      const [p] = plan({ note: `${lead}${pre} x` }).positions;
      if (p) expect(curatedOverwritten(p.after), `${JSON.stringify(lead)}${pre}`).toBe(false);
    }
  });
  it('25 a value below the END, and below the START, is refused (C2: the point flows forward)', () => {
    expect(plan({ chapter: 452 }).refused[0]).toMatch(/below the END/);
    expect(plan({ chapter: 400 }, row({ start_chapter: 450 })).refused[0]).toMatch(/below the END/);
  });
  it('26 EXPECT a value that is not a chapter number (NaN, Infinity) is refused, never planned as a write', () => {
    for (const c of [Number.NaN, Number.POSITIVE_INFINITY]) {
      const p = plan({ chapter: c });
      expect(p.positions.map((x) => JSON.parse(JSON.stringify(x.set))), String(c)).toEqual([]);
    }
  });
  it('27 EXPECT a fractional value (455.5) is refused: a continue is a chapter the book opens at', () => { expect(plan({ chapter: 455.5 }).changes).toBe(0); });
  it('28 EXPECT post_series on a row that is not the finale is refused (C6: post_series is the finale)', () => {
    // the walk of this row is `default`: not a finale
    expect(plan({ kind: 'post_series', chapter: 460 }).changes).toBe(0);
  });
  it('29 EXPECT a second run after the apply finds the curated continue standing (the map unchanged: was 453)', async () => {
    const table = [{ ...row() }];
    const first = plan();
    const { client } = fake(table);
    expect(await apply(client, first)).toBe(1);
    const second = planContinueRulings({ rows: table as unknown as ContinueRulingRow[], walks: walksAt(walk()) }, [cur()]);
    expect({ changes: second.changes, standing: second.standing.length, refused: second.refused }).toEqual({ changes: 0, standing: 1, refused: [] });
  });
  it('30 a row with no continue, was null: planned, held to the four NULLs by IS', async () => {
    const r = row({ continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null });
    const p = plan({ was: null }, r);
    expect(p.changes).toBe(1);
    const table = [{ ...r }];
    expect(await apply(fake(table).client, p)).toBe(1);
    expect(table[0]).toMatchObject({ continue_chapter: 455, continue_kind: 'walk', continue_source: 'manual' });
  });
  it('31 a stored value that is not `was` is refused', () => { expect(plan({ was: 450 }).refused).toHaveLength(1); expect(plan({ was: null }).refused).toHaveLength(1); });
  it('32 a filler or position-less row (not walked) is refused', () => {
    const w = walksOf([{ id: S, status: 'finished', mapping_mode: 'chapter', source_type: 'manga' }], [{ ...row(), source: 'manual' }], [], [{ series_id: S, number: 118, type: 'filler' }]);
    expect(planContinueRulings({ rows: [row()], walks: w }, [cur()]).refused).toHaveLength(1);
  });
  it('33 a parallel series is refused (A46)', () => {
    const sid = 'dragon-ball-super';
    const p = planContinueRulings({ rows: [row({ series_id: sid })], walks: walksAt(walk(), sid) }, [cur({ series_id: sid })]);
    expect(p.refused[0]).toMatch(/A46/);
  });
  it('34 a note past 600 with an emoji across the old cut is refused by name, never cut (round 2)', () => {
    const note = `${'a'.repeat(599)}\u{1F600} tail`;
    const p = plan({ note });
    expect(p.positions).toEqual([]);
    expect(p.refused[0]).toMatch(/over the 600 a continue_note holds/);
  });
  it('35 EXPECT a note longer than 600 is refused or said, not cut in silence (the ruled words are what Sean read)', () => {
    const p = plan({ note: `CURATED: ${'facts '.repeat(200)}END` });
    expect(p.changes === 0 || /cut|600|truncat/i.test(JSON.stringify([p.refused, p.standing, p.positions[0]?.between]))).toBe(true);
  });
  it('36 Unicode in a note (kana, a combining mark, an em dash, quotes) is written as given and held as read', async () => {
    const note = 'CURATED: 第410話 — "Narutó" ‘half’ · é';
    const r = row({ continue_note: 'ナルト — "x" | é', chapters_adapted: '453 (p.6-end) — 終' });
    const p = plan({ note }, r);
    const table = [{ ...r }];
    expect(await apply(fake(table).client, p)).toBe(1);
    expect(table[0].continue_note).toBe(note);
  });
  it('37 the walk\'s own note as the curated note is refused', () => { expect(plan({ note: 'Skips ch 9' }, row(), walk({ stored: true, note: 'Skips ch 9' })).refused).toHaveLength(1); });
  it('38 the same position ruled twice: no apply line', () => {
    const p = planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [rel(), cur()]);
    expect(continueRulingFlags(p)).toBeNull();
  });
  it('39 EXPECT the plan says truly whether the census lists the curated row: a named C1 (value = END, the walk END + 1, the note saying C1) is NOT listed by continue_offwalk_curated', () => {
    const [p] = plan({ chapter: 453, kind: 'open', note: 'CURATED: C1, the episode stops mid-chapter', was: 453 }, row({ continue_kind: 'walk' })).positions;
    expect(p).toBeDefined();
    expect(p.listedAfterHeal).toEqual([]);
  });
});

describe('the apply', () => {
  const two = () => {
    const rows = [row(), row({ episode: 119, chapter: 454, start_chapter: 454, continue_chapter: 454 })];
    const walks = new Map([[`${S}#118`, walk()], [`${S}#119`, walk({ episode: 119, end: 454, value: 455 })]]);
    return { rows, walks, plan: planContinueRulings({ rows, walks }, [rel(), rel({ episode: 119, was: 454, ruled: 455 })]) };
  };
  for (const [c, v] of [['chapters_adapted', 'reworded'], ['start_chapter', 452], ['start_chapter', null], ['chapter', 454], ['continue_chapter', 454], ['continue_chapter', null], ['continue_kind', 'walk'], ['continue_kind', null], ['continue_note', 'reworded'], ['continue_note', null], ['continue_note', ''], ['continue_source', 'healer'], ['continue_source', null]] as const)
    it(`40 a row whose ${c} moved to ${JSON.stringify(v)} since the plan: refused, nothing written`, async () => {
      const plan = planContinueRulings({ rows: [row()], walks: walksAt(walk()) }, [rel()]);
      const table = [{ ...row(), [c]: v }];
      const { client, stats } = fake(table);
      await expect(apply(client, plan)).rejects.toThrow(/not what the plan read/);
      expect(stats.rowsWritten).toBe(0);
    });
  it('41 a planned NULL is held by IS: a note that was null and is now a word refuses', async () => {
    const r = row({ continue_note: null, chapters_adapted: null, start_chapter: null });
    const plan = planContinueRulings({ rows: [r], walks: walksAt(walk()) }, [rel()]);
    for (const moved of [{ continue_note: 'x' }, { chapters_adapted: '453' }, { start_chapter: 453 }]) {
      const { client, stats } = fake([{ ...r, ...moved }]);
      await expect(apply(client, plan)).rejects.toThrow(/not what the plan read/);
      expect(stats.rowsWritten).toBe(0);
    }
    expect(await apply(fake([{ ...r }]).client, plan)).toBe(1);
  });
  it('42 a row gone since the plan: refused, nothing written', async () => {
    const { plan } = two();
    const { client, stats } = fake([]);
    await expect(apply(client, plan)).rejects.toThrow(/not what the plan read/);
    expect(stats).toEqual({ statements: 1, rowsWritten: 0 });
  });
  it('43 writes exactly one row a position, and no other row of the series', async () => {
    const { rows, plan } = two();
    const other = row({ episode: 120, chapter: 456, continue_chapter: 456 });
    const table = [...rows.map((r) => ({ ...r })), { ...other }];
    const { client, stats } = fake(table);
    expect(await apply(client, plan)).toBe(2);
    expect(stats).toEqual({ statements: 2, rowsWritten: 2 });
    expect(table[2]).toEqual(other);
  });
  it('44 a second apply with the first run\'s count and hash: every row stands, no statement is sent', async () => {
    const { rows, walks, plan } = two();
    const table = rows.map((r) => ({ ...r }));
    await apply(fake(table).client, plan);
    const again = planContinueRulings({ rows: table as ContinueRulingRow[], walks }, [rel(), rel({ episode: 119, was: 454, ruled: 455 })]);
    expect([again.changes, again.standing.length, again.refused.length]).toEqual([0, 2, 0]);
    const { client, stats } = fake(table);
    await expect(apply(client, again, { n: plan.changes, h: plan.hash })).rejects.toThrow(/Dry-run again/);
    expect(stats.statements).toBe(0);
  });
  it('45 a wrong count with the right hash, and a right count with a wrong hash, send no statement', async () => {
    const { rows, plan } = two();
    for (const o of [{ n: 3 }, { h: 'ffffffffffff' }, { n: 0, h: '' }]) {
      const { client, stats } = fake(rows.map((r) => ({ ...r })));
      await expect(apply(client, plan, o)).rejects.toThrow(/Dry-run again/);
      expect(stats.statements).toBe(0);
    }
  });
  it('46 a plan with a refusal sends no statement, also with its own count and hash', async () => {
    const rows = [row()];
    const plan = planContinueRulings({ rows, walks: walksAt(walk()) }, [rel(), rel({ episode: 200 })]);
    const { client, stats } = fake(rows.map((r) => ({ ...r })));
    await expect(apply(client, plan)).rejects.toThrow(/refused/);
    expect(stats.statements).toBe(0);
  });
  it('47 the second position stale: the first is written, the run stops and says one was written', async () => {
    const { rows, plan } = two();
    const table = [{ ...rows[0] }, { ...rows[1], continue_note: 'moved' }];
    await expect(apply(fake(table).client, plan)).rejects.toThrow(/1 written before it/);
    expect(table.map((r) => r.continue_source)).toEqual(['healer', 'manual']);
  });
  it('48 a database error stops the run with the count written', async () => {
    const { rows, plan } = two();
    await expect(apply(fake(rows.map((r) => ({ ...r })), { error: 'boom' }).client, plan)).rejects.toThrow(/boom; 0 written/);
  });
  it('49 an empty plan (every ruling standing) applied with 0 and its hash writes nothing and returns 0', async () => {
    const plan = planContinueRulings({ rows: [row({ continue_source: 'healer' })], walks: walksAt(walk()) }, [rel()]);
    const { client, stats } = fake([{ ...row({ continue_source: 'healer' }) }]);
    expect(await apply(client, plan)).toBe(0);
    expect(stats.statements).toBe(0);
  });
});

describe('healerContinueFor and walksOf', () => {
  it('50 a stored walk with no note stores a NULL note, never an empty string', () => {
    expect(healerContinueFor(walk({ kind: 'post_series', stored: true, note: '' })).continue_note).toBeNull();
  });
  it('51 the last anchored row of a finished series is the finale (post_series); of a releasing one it is not', () => {
    const anchors = [{ ...row(), source: 'manual' }];
    const types = [{ series_id: S, number: 118, type: 'canon' }];
    expect(walksOf([{ id: S, status: 'finished', mapping_mode: 'chapter', source_type: 'manga' }], anchors, [], types).get(`${S}#118`)?.kind).toBe('post_series');
    expect(walksOf([{ id: S, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga' }], anchors, [], types).get(`${S}#118`)?.kind).not.toBe('post_series');
  });
  it('52 EXPECT walksOf walks what heal-coverage-continues walks: the healer reads series by mapping_mode <> loose, which in SQL leaves a NULL mode out', () => {
    const w = walksOf([{ id: S, status: 'finished', mapping_mode: null, source_type: 'manga' }], [{ ...row(), source: 'manual' }], [], [{ series_id: S, number: 118, type: 'canon' }]);
    expect(w.size).toBe(0);
  });
});

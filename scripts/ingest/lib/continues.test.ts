// C7 — continue provenance, proven on the rows that ruled it (2026-08-27).
import { describe, expect, it } from 'vitest';
import { continueUnprovenanced, curatedOverwritten, isCuratedContinue, isHealerNote, restampedKind, UNWRITTEN_CONTINUE_KINDS, writeCuratedContinue } from './continues';
import { READ_CONTINUE_KINDS, STORED_CONTINUE_KINDS } from './coverage';
import { HEAL } from '../rosters';

describe('C7 continue provenance', () => {
  it('a manual continue is curated; healer and source rows are not', () => {
    expect(isCuratedContinue({ continue_chapter: 18, continue_source: 'manual' })).toBe(true);
    expect(isCuratedContinue({ continue_chapter: 20, continue_source: 'healer' })).toBe(false);
    expect(isCuratedContinue({ continue_chapter: 108, continue_source: 'source' })).toBe(false);
    expect(isCuratedContinue({ continue_chapter: null, continue_source: 'manual' })).toBe(false);
  });
  it("recognises the healer's own note shapes (the migration backfill's rule)", () => {
    expect(isHealerNote('parity with anime (Sean C2 2026-08-24): ep 36 starts ch 20; chs 18-19 not yet seen')).toBe(true);
    expect(isHealerNote('C3 (Sean 2026-08-25): this episode also covered ch 97,98 — skip on arrival')).toBe(true);
    expect(isHealerNote('research-tier batch 19 wave 2 (2026-08-27): C2 parity — ep 28 starts ch 12')).toBe(false);
    expect(isHealerNote(null)).toBe(false);
  });
  it('the outcome: a curated row wearing a healer note was overwritten (tokyo-mew-mew 28, 2026-08-27)', () => {
    expect(curatedOverwritten({ continue_chapter: 20, continue_source: 'manual', continue_note: 'parity with anime (Sean C2 2026-08-24): ep 36 starts ch 20' })).toBe(true);
    expect(curatedOverwritten({ continue_chapter: 18, continue_source: 'manual', continue_note: 'C2/C3 — ep 28 closes the backfill' })).toBe(false);
  });
  it('a continue with no marker is unprovenanced (a writer forgot the column)', () => {
    expect(continueUnprovenanced({ continue_chapter: 5, continue_source: null })).toBe(true);
    expect(continueUnprovenanced({ continue_chapter: null, continue_source: null })).toBe(false);
  });
  it("recognises the coverage walk's note shape (C2 amended 2026-09-07)", () => {
    expect(isHealerNote('C2 walk (2026-09-07): open the book at ch 111 — ch 110 already adapted (ep 52)')).toBe(true);
  });
});

// RM58 fix 9 (j-11): 11 stored rows still held the retired kind parity on 2026-12-12
describe('C6 retired continue kinds', () => {
  it('a curated row with a retired kind is brought to walk, the kind C6 names for a curated continue', () => {
    expect(restampedKind({ continue_chapter: 44, continue_kind: 'parity', continue_source: 'manual' })).toBe('walk');
    expect(restampedKind({ continue_chapter: 44, continue_kind: 'unseen', continue_source: 'source' })).toBe('walk');
    expect(STORED_CONTINUE_KINDS).toContain(restampedKind({ continue_chapter: 1, continue_kind: 'parity', continue_source: 'manual' }));
  });
  it('a healer row, a stored kind, or a row with no value is not this rule\'s to change', () => {
    expect(restampedKind({ continue_chapter: 44, continue_kind: 'parity', continue_source: 'healer' })).toBeNull();
    expect(restampedKind({ continue_chapter: 44, continue_kind: 'parity', continue_source: null })).toBeNull();
    expect(restampedKind({ continue_chapter: 44, continue_kind: 'walk', continue_source: 'manual' })).toBeNull();
    expect(restampedKind({ continue_chapter: null, continue_kind: 'parity', continue_source: 'manual' })).toBeNull();
  });
  it('the healer is rostered after the coverage healer, with a dry run', () => {
    const files = HEAL.map((e) => e.file);
    const at = files.indexOf('heal-retired-continue-kinds.ts');
    expect(at).toBeGreaterThan(files.indexOf('heal-coverage-continues.ts'));
    expect(HEAL[at]).toMatchObject({ when: 'standard', dryRun: 'reads-flag' });
  });
});

// C6 (amended 2026-12-13; Sean, RM58 wave 4b): 'hole' is retired from the kinds a writer stores, and a stored one is still read
describe('C6 the hole kind, retired 2026-12-13', () => {
  it('is read, never written', () => {
    expect(STORED_CONTINUE_KINDS).not.toContain('hole');
    expect(READ_CONTINUE_KINDS.has('hole')).toBe(true);
    expect(UNWRITTEN_CONTINUE_KINDS.has('hole')).toBe(true);
    for (const k of STORED_CONTINUE_KINDS) expect(UNWRITTEN_CONTINUE_KINDS.has(k)).toBe(false);
  });
  it('the writer refuses it before it reaches the database', async () => {
    await expect(writeCuratedContinue('food-wars', 15, { chapter: 35, kind: 'hole', note: 'x' })).rejects.toThrow(/retired/);
  });
  it('a stored hole is not restamped as a kind: its row is re-derived whole', () => {
    expect(restampedKind({ continue_chapter: 35, continue_kind: 'hole', continue_source: 'manual' })).toBeNull();
  });
});

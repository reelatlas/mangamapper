// RM58 fix 6a / 6b (2026-12-12): the UI-truth census reads its kinds map. Every class it declares has a kind; the
// closing totals count each kind. Pure; reads the census's source text, never runs it (it reads the database).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { AUDIT } from './fixtures/audit-source';
import { CENSUS_CLASS_KINDS, censusKindLines, censusKindMark, censusKindSummary } from './census-kinds';

/** every class name the census declares in its `classes` record or pushes to */
const auditClasses = (): string[] => {
  const decl = AUDIT.slice(AUDIT.indexOf('const classes: Record<string, string[]> = {'), AUDIT.indexOf('};', AUDIT.indexOf('const classes: Record<string, string[]> = {')));
  const names = new Set<string>();
  for (const m of decl.matchAll(/([a-z][a-z0-9_]+):\s*(\[|degenerateSpans)/g)) names.add(m[1]);
  for (const m of AUDIT.matchAll(/classes\.([a-z][a-z0-9_]+)\.push/g)) names.add(m[1]);
  return [...names].sort();
};

describe('the UI-truth census kinds (RM58 fix 6a)', () => {
  it('finds the census classes it checks (the extraction itself works)', () => {
    const cs = auditClasses();
    expect(cs.length).toBeGreaterThan(80);
    expect(cs).toContain('ruling_violation');
    expect(cs).toContain('integrity_degenerate_span');
    expect(cs).toContain('flags_open');
  });

  it('gives every class the census declares a kind', () => {
    expect(auditClasses().filter((c) => !CENSUS_CLASS_KINDS[c])).toEqual([]);
  });

  it('reads the map: the census imports it and prints the mark and the totals', () => {
    expect(AUDIT).toMatch(/from '\.\/lib\/census-kinds'/);
    expect(AUDIT).toMatch(/censusKindMark\(k\)/);
    expect(AUDIT).toMatch(/censusKindSummary\(/);
  });

  it('G61: the stored source status against staging is a violation, the empty totals beside it a listing', () => {
    expect(auditClasses()).toEqual(expect.arrayContaining(['source_status_drift', 'source_status_untold', 'source_totals_drift']));
    expect(CENSUS_CLASS_KINDS.source_status_untold).toBe('queue');
    expect(CENSUS_CLASS_KINDS.source_status_drift).toBe('violation');
    expect(CENSUS_CLASS_KINDS.source_totals_drift).toBe('listing');
  });

  it('ruling_violation is a violation (P18 must be 0)', () => {
    expect(CENSUS_CLASS_KINDS.ruling_violation).toBe('violation');
    expect(censusKindMark('ruling_violation')).toContain('must be 0');
  });
});

describe('censusKindSummary', () => {
  it('totals each kind and names an unkinded class', () => {
    const s = censusKindSummary({ ruling_violation: 0, anchor_on_noncanon_row: 1, asterisk_unreviewed: 181, ok_full: 255, a_class_nobody_kinded: 3 });
    expect(s.totals.violation).toEqual({ classes: 2, nonZero: 1, rows: 1 });
    expect(s.totals.queue).toEqual({ classes: 1, nonZero: 1, rows: 181 });
    expect(s.totals.listing).toEqual({ classes: 1, nonZero: 1, rows: 255 });
    expect(s.unkinded).toEqual(['a_class_nobody_kinded']);
    expect(censusKindLines(s).at(-1)).toBe('UNKINDED — add each to lib/census-kinds.ts: a_class_nobody_kinded');
  });

  it('prints no unkinded line when every class has a kind', () => {
    const lines = censusKindLines(censusKindSummary({ ruling_violation: 0 }));
    expect(lines).toHaveLength(3);
    expect(lines[0]).toBe('violation: 0 of 1 classes non-zero, 0 rows (must be 0)');
  });
});

describe('the resolve holds (G58, RM99)', () => {
  // the discovery census's own source text, read, never run (it reads the database); vitest runs from the repo root
  const DISCOVERY = readFileSync(resolve(process.cwd(), 'scripts/ingest/audit-discovery.ts'), 'utf8');
  it('anilist_resolve_held is a listing the discovery census prints; anilist_resolve_debt stays a violation', () => {
    expect(CENSUS_CLASS_KINDS.anilist_resolve_held).toBe('listing');
    expect(CENSUS_CLASS_KINDS.anilist_resolve_debt).toBe('violation');
    expect(DISCOVERY).toMatch(/anilist_resolve_held: resolveHeldLines,/);
    expect(DISCOVERY).toMatch(/'ingest_resolve_holds', 'afl_slug, reason, held_at, first_held_at'/);
    expect(DISCOVERY).toMatch(/holdsCensus\(/);
    expect(DISCOVERY).toMatch(/if \(heldOut\.has\(inp\.seriesId\)\) continue;/);
  });
});

describe('pending_other has no kind (RM58 fix 6b)', () => {
  it('the map never names the class that could not fire', () => {
    expect(CENSUS_CLASS_KINDS.pending_other).toBeUndefined();
  });
});

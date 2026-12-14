// RM58 wave 4b, stage 1 (2026-12-13): the census classes the mapping of stored labels found, held without a database.
// Pure; every row is the case's own, the clock is never read.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { anchorsOnNoncanonRows, continueSourceWithoutKind, originalWithSourceStatus, seriesWithoutSourceStatus, type AnchorRow, type ContinueRow, type StatusSeries, type TypedRow } from './census-map';
import { CENSUS_CLASS_KINDS } from './census-kinds';
import { MAPPING_MODES } from './rulings/mapping-modes';
import { SIBLING_STATUS_ENTRIES, keepsSiblingStatus } from './rulings/source-kinds';

// vitest runs from the repo root (vite.config.ts); the test environment's import.meta.url is not a file URL
const AUDIT = readFileSync(resolve(process.cwd(), 'scripts/ingest/audit-ui-truth.ts'), 'utf8');

const anchor = (a: Partial<AnchorRow>): AnchorRow => ({ series_id: 's', episode: 1, chapter: 1, source: 'manual', ...a });
const ep = (e: Partial<TypedRow>): TypedRow => ({ series_id: 's', number: 1, type: 'canon', ...e });

describe('anchorsOnNoncanonRows (A1 on every series)', () => {
  it('lists an anchor on a filler row and passes canon and mixed', () => {
    const rows = [ep({ number: 1, type: 'canon' }), ep({ number: 2, type: 'mixed' }), ep({ number: 3, type: 'filler' })];
    const out = anchorsOnNoncanonRows([anchor({ episode: 1 }), anchor({ episode: 2 }), anchor({ episode: 3, chapter: 9, source: 'afg' })], rows);
    expect(out).toEqual([{ anchor: anchor({ episode: 3, chapter: 9, source: 'afg' }), rowType: 'filler' }]);
  });

  it('reads a loose series too (the blood-blockade-battlefront 12 shape)', () => {
    expect(MAPPING_MODES['blood-blockade-battlefront']).toBe('loose');
    const out = anchorsOnNoncanonRows([anchor({ series_id: 'blood-blockade-battlefront', episode: 12, chapter: 30 })], [ep({ series_id: 'blood-blockade-battlefront', number: 12, type: 'filler' })]);
    expect(out.map((h) => `${h.anchor.series_id} ${h.anchor.episode}`)).toEqual(['blood-blockade-battlefront 12']);
  });

  it('fails closed on an unknown type, and passes a row-less episode (it cannot be typed: anchor_without_row lists it)', () => {
    const out = anchorsOnNoncanonRows([anchor({ episode: 4 }), anchor({ episode: 5 })], [ep({ number: 4, type: 'recap' })]);
    expect(out.map((h) => h.rowType)).toEqual(['recap']);
  });

  it('matches on the series as well as the number', () => {
    expect(anchorsOnNoncanonRows([anchor({ series_id: 'a', episode: 3 })], [ep({ series_id: 'b', number: 3, type: 'filler' })])).toEqual([]);
  });

  it('the census calls it over every anchor, outside the loose skip', () => {
    expect(AUDIT).toMatch(/anchorsOnNoncanonRows\(anchors, episodes\)/);
    const skip = AUDIT.indexOf('if (looseAll.has(sid)) continue;');
    const loopEnd = AUDIT.indexOf('anchorsOnNoncanonRows(anchors, episodes)');
    expect(skip).toBeGreaterThan(0);
    expect(loopEnd).toBeGreaterThan(skip);
    expect(AUDIT.slice(skip, loopEnd)).not.toMatch(/classes\.anchor_on_noncanon_row\.push/);
  });
});

describe('continueSourceWithoutKind (C6 / C7)', () => {
  const c = (r: Partial<ContinueRow>): ContinueRow => ({ series_id: 's', episode: 1, continue_chapter: 10, continue_kind: 'walk', continue_source: 'manual', ...r });

  it('lists a source with no kind, with or without a continue value', () => {
    expect(continueSourceWithoutKind(c({ continue_kind: null }))).toBe(true);
    expect(continueSourceWithoutKind(c({ continue_kind: null, continue_chapter: null, continue_source: 'healer' }))).toBe(true);
  });

  it('passes a source with a kind, and no source at all (continue_provenance_missing is that class)', () => {
    expect(continueSourceWithoutKind(c({}))).toBe(false);
    expect(continueSourceWithoutKind(c({ continue_source: null, continue_kind: null }))).toBe(false);
    expect(continueSourceWithoutKind(c({ continue_source: '', continue_kind: null }))).toBe(false);
  });

  it('the census counts it as a violation', () => {
    expect(AUDIT).toMatch(/continueSourceWithoutKind\(a\)\) classes\.continue_source_without_kind\.push/);
    expect(CENSUS_CLASS_KINDS.continue_source_without_kind).toBe('violation');
  });
});

describe('originalWithSourceStatus (T22 / T25)', () => {
  const s = (r: Partial<StatusSeries>): StatusSeries => ({ id: 's', source_type: 'original', manga_status: 'none', manga_anilist_id: null, ...r });

  it('lists an ordinary anime-first series with a status', () => {
    expect(originalWithSourceStatus(s({ manga_status: 'publishing', manga_anilist_id: 1 }))).toBe(true);
    expect(originalWithSourceStatus(s({ manga_status: 'finished' }))).toBe(true);
  });

  it("passes a series whose ruling keeps a sibling manga's status (W7: outlaw-star, read from SIBLING_STATUS)", () => {
    const [ruled] = SIBLING_STATUS_ENTRIES;
    expect(ruled.seriesId).toBe('outlaw-star');
    expect(keepsSiblingStatus(ruled.seriesId)).toBe(true);
    expect(originalWithSourceStatus(s({ id: ruled.seriesId, manga_status: 'publishing', manga_anilist_id: 37438 }))).toBe(false);
    expect(originalWithSourceStatus(s({ id: ruled.seriesId, manga_status: 'finished' }))).toBe(false);
    // the same shape on a series with no such ruling is still listed
    expect(keepsSiblingStatus('outlaw-star-2')).toBe(false);
    expect(originalWithSourceStatus(s({ id: 'outlaw-star-2', manga_status: 'publishing', manga_anilist_id: 37438 }))).toBe(true);
  });

  it("passes an anime-first series at 'none' or null, a series with a source, and an unregistered kind", () => {
    expect(originalWithSourceStatus(s({}))).toBe(false);
    expect(originalWithSourceStatus(s({ manga_status: null }))).toBe(false);
    expect(originalWithSourceStatus(s({ source_type: 'manga', manga_status: 'publishing' }))).toBe(false);
    expect(originalWithSourceStatus(s({ source_type: 'video_game', manga_status: 'finished' }))).toBe(false);
    expect(originalWithSourceStatus(s({ source_type: null, manga_status: 'publishing' }))).toBe(false);
    expect(originalWithSourceStatus(s({ source_type: 'not_a_kind', manga_status: 'publishing' }))).toBe(false);
  });

  it('the census counts it as a violation', () => {
    expect(AUDIT).toMatch(/originalWithSourceStatus\(row\)\) classes\.original_with_source_status\.push/);
    expect(CENSUS_CLASS_KINDS.original_with_source_status).toBe('violation');
  });
});

describe('seriesWithoutSourceStatus (T22 / T25)', () => {
  const s = (r: Partial<StatusSeries>): StatusSeries => ({ id: 's', source_type: 'light_novel', manga_status: 'none', manga_anilist_id: null, ...r });

  it("lists every kind with a source at 'none' (a light novel, a visual novel, a game, a webtoon, a manga)", () => {
    for (const k of ['light_novel', 'visual_novel', 'video_game', 'webtoon', 'manga']) expect(seriesWithoutSourceStatus(s({ source_type: k }))).toBe(true);
  });

  it('passes a series with a status, an anime-first series, and an unregistered or missing kind', () => {
    expect(seriesWithoutSourceStatus(s({ manga_status: 'publishing' }))).toBe(false);
    expect(seriesWithoutSourceStatus(s({ manga_status: null }))).toBe(false);
    expect(seriesWithoutSourceStatus(s({ source_type: 'original' }))).toBe(false);
    expect(seriesWithoutSourceStatus(s({ source_type: null }))).toBe(false);
    expect(seriesWithoutSourceStatus(s({ source_type: 'not_a_kind' }))).toBe(false);
  });

  it('the census lists it, saying the source status is not read yet (W7)', () => {
    expect(AUDIT).toMatch(/seriesWithoutSourceStatus\(row\)\) classes\.series_without_source_status\.push\(`\$\{row\.id\}: source_type '\$\{row\.source_type\}' — source status not read yet/);
    expect(CENSUS_CLASS_KINDS.series_without_source_status).toBe('listing');
  });
});

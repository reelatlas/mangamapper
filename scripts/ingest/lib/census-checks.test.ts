// RM58 wave 4a (2026-12-12): the census's checks, held without a database. Call 12 (the census only reads; the
// asterisk healer's targets), fix 6b (the class that could never fire), fix 6c (three checks read what their names
// say) and call 8 (the open flags by source and kind). Pure; every date is the
// case's own, the clock is never read.
import { describe, expect, it } from 'vitest';
import { AUDIT } from './fixtures/audit-source';
import { walkTouchOffRows, edgesOffRows, neighborShareWholeLine, neighborsShareWhole, neighborsShareWholeOf, shortShowingUnweightedLine, shortShowingsUnweighted, rowOutsideRunLine, rowsOutsideRunUnplaced, continueHandSet, annotationAgainstRowLine, annotationsAgainstRows, type ReadingRow, type RuleRow, type RulePosition } from './census-checks';
import { edgeKey, type EdgeRow } from './episode-edges';
import { flagsDismissedAgain, FLAG_DISMISSED_AGAIN_MARK, anchorNotesRepeated, asteriskPendingTargets, boundariesBeyondTotal, lockSourceBlock, continueBehindUnmapped, jumpsAcrossUnmapped, openFlagGroups, openFlagLine, positionlessUnexplained, secondShowingsUnexplained, tableVolumeMismatch, unmappedStretches, type BoundaryRow, type MangaSeries } from './census-checks';
import { annotationChapters, buildCoverage, rowFacts, type CoverageAnchor } from './coverage';
import { walkFromInput } from './continues';
import { planContinueReleases } from './continue-plans';
import type { WalkAnchor, WalkInput, WalkSeriesRow } from './walk-input';
import { CENSUS_CLASS_KINDS } from './census-kinds';
import { countBySeries, listWithoutReadFromLine, readFromOffList, readFromOutsideReason, readFromOutsideRegister, readFromWordsUnused, researchedListsWithoutReadFrom, type PositionChapterRow, type ReadFromCensusRow } from './census-checks';
import { EPISODE_CHAPTER_SOURCE_KINDS, READ_FROM_TELLS } from './episode-chapters';
import { LINEAGE_KIND_OPENINGS, SITES } from './read-from';

const finished = new Map<number, MangaSeries[]>([[7, [{ id: 'dragon-ball', total_chapters: 194, manga_status: 'finished' }]]]);
const row = (b: Partial<BoundaryRow>): BoundaryRow => ({ manga_anilist_id: 7, volume: 1, chapter_start: 1, chapter_end: 10, source: 'wikipedia', source_page: 'List of Dragon Ball chapters', ...b });

describe('boundariesBeyondTotal (fix 6c: research rows are checked too)', () => {
  it('lists a research-tier row that starts past the finished total', () => {
    const out = boundariesBeyondTotal([row({ volume: 17, chapter_start: 195, chapter_end: 206, source: 'research', source_page: null })], finished);
    expect(out).toEqual(['manga 7 (dragon-ball) total 194 [research]: v17:195-206']);
  });

  it('keeps the Wikipedia line as it read before', () => {
    const out = boundariesBeyondTotal([row({ volume: 43, chapter_start: 200, chapter_end: null })], finished);
    expect(out).toEqual(['manga 7 (dragon-ball) total 194: v43:200-?']);
  });

  it('lists nothing within the total, for an unfinished manga, or with no total', () => {
    expect(boundariesBeyondTotal([row({ chapter_start: 194, source: 'research', source_page: null })], finished)).toEqual([]);
    const airing = new Map([[7, [{ id: 'x', total_chapters: 100, manga_status: 'releasing' }]]]);
    expect(boundariesBeyondTotal([row({ chapter_start: 150, source: 'research' })], airing)).toEqual([]);
    const noTotal = new Map([[7, [{ id: 'x', total_chapters: null, manga_status: 'finished' }]]]);
    expect(boundariesBeyondTotal([row({ chapter_start: 150 })], noTotal)).toEqual([]);
  });
});

describe('tableVolumeMismatch (fix 6c: V11 for every anchor, loose series included)', () => {
  const table = [{ volume: 1, chapter_start: 1, chapter_end: 9 }, { volume: 2, chapter_start: 10, chapter_end: null }];
  it('returns the table volume when the stored one differs', () => {
    expect(tableVolumeMismatch({ chapter: 12, volume: 1 }, table)).toBe(2);
  });
  it('returns null when they agree, when the stored volume is null, or with no table', () => {
    expect(tableVolumeMismatch({ chapter: 12, volume: 2 }, table)).toBeNull();
    expect(tableVolumeMismatch({ chapter: 12, volume: null }, table)).toBeNull();
    expect(tableVolumeMismatch({ chapter: 12, volume: 1 }, undefined)).toBeNull();
  });
  it('is called outside the loose skip in the census', () => {
    const src = AUDIT;
    expect(src.indexOf('tableVolumeMismatch(a, tableVols)')).toBeGreaterThan(0);
    expect(src.indexOf('tableVolumeMismatch(a, tableVols)')).toBeLessThan(src.indexOf('if (looseAll.has(sid)) continue;'));
  });
});

describe('anchorNotesRepeated (fix 6c: every anchor note)', () => {
  it('lists a derived anchor and a manual anchor with no start', () => {
    const out = anchorNotesRepeated([
      { series_id: 'one-piece', episode: 52, note: 'REPAIR x | REPAIR x', source: 'afg' },
      { series_id: 'naruto', episode: 3, note: 'from the chart | from the chart', source: 'manual' },
      { series_id: 'bleach', episode: 1, note: 'a | b', source: 'manual' },
      { series_id: 'bleach', episode: 2, note: null, source: 'mu' },
    ]);
    expect(out).toHaveLength(2);
    expect(out[0]).toMatch(/^one-piece: ep 52 \(afg\) — the note repeats 'REPAIR x/);
    expect(out[1]).toMatch(/^naruto: ep 3 \(manual\)/);
  });
  it('the census selects the note it checks', () => {
    const src = AUDIT;
    expect(src).toMatch(/selectAll<any>\('chapter_anchors', '[^']*\bnote'\)/);
  });
});

describe('flagsDismissedAgain (G3: one finding dismissed twice since the mark)', () => {
  const M = FLAG_DISMISSED_AGAIN_MARK;
  const note = 'continua frontier disagrees with the manual anchor at ep 25 — cross-check finding, manual kept';
  const f = (id: number, series_key: string, detail: Record<string, unknown> | null, source = 'afg', kind = 'count_mismatch') => ({ id, series_key, source, kind, detail });
  it('lists the fault of 2026-12-21 the day it comes back: hells-paradise filed and dismissed by two heals', () => {
    const lines = flagsDismissedAgain([f(M + 1, 'hells-paradise', { condition: 'continua_disagrees_curated', note }), f(M + 12, 'hells-paradise', { condition: 'continua_disagrees_curated', note })]);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain('hells-paradise | afg | count_mismatch | continua_disagrees_curated: dismissed 2 times');
    expect(lines[0]).toContain(`flags ${M + 1}, ${M + 12}`);
  });
  it('reads nothing at or below the mark: the 324 copies before it stand as history', () => {
    expect(flagsDismissedAgain([f(M - 10, 'hells-paradise', { condition: 'continua_disagrees_curated' }), f(M, 'hells-paradise', { condition: 'continua_disagrees_curated' }), f(M + 1, 'hells-paradise', { condition: 'continua_disagrees_curated' })])).toEqual([]);
  });
  it('one dismissal is not a repeat; another condition, source, kind or series is another finding', () => {
    expect(flagsDismissedAgain([
      f(M + 1, 'witch-watch', { condition: 'continua_gap' }, 'afg', 'parse_integrity'),
      f(M + 2, 'witch-watch', { condition: 'continua_heading' }, 'afg', 'parse_integrity'),
      f(M + 3, 'witch-watch', { condition: 'continua_gap' }, 'wikipedia', 'parse_integrity'),
      f(M + 4, 'witch-watch', { condition: 'continua_gap' }, 'afg', 'count_mismatch'),
      f(M + 5, 'shy', { condition: 'continua_gap' }, 'afg', 'parse_integrity'),
    ])).toEqual([]);
  });
  it('a flag with no condition is read by its note as written, and one with neither by its key, source and kind', () => {
    expect(flagsDismissedAgain([f(M + 1, 'a', { note: 'n at ep 1' }), f(M + 2, 'a', { note: 'n at ep 2' })])).toEqual([]);
    expect(flagsDismissedAgain([f(M + 1, 'a', { note: 'n at ep 1' }), f(M + 2, 'a', { note: 'n at ep 1' })])).toHaveLength(1);
    expect(flagsDismissedAgain([f(M + 1, 'a', null), f(M + 2, 'a', { empty: true })])).toHaveLength(1);
  });
});

describe('openFlagGroups (call 8: open flags by source and kind, with the oldest)', () => {
  const flags = [
    { id: 518, source: 'afl', kind: 'match_ambiguous', created_at: '2026-08-22T10:00:00Z' },
    { id: 120, source: 'afl', kind: 'count_mismatch', created_at: '2026-08-22T09:00:00Z' },
    { id: 300, source: 'afl', kind: 'count_mismatch', created_at: '2026-09-01T00:00:00Z' },
    { id: 119, source: 'afl', kind: 'count_mismatch', created_at: '2026-08-22T09:00:00Z' },
    { id: 900, source: 'mu', kind: 'count_mismatch', created_at: '2026-10-01T00:00:00Z' },
  ];
  it('groups, counts, and names the oldest flag of each group, largest first', () => {
    const g = openFlagGroups(flags);
    expect(g.map(openFlagLine)).toEqual([
      'afl count_mismatch: 3 open, oldest 2026-08-22 (flag #119)',
      'afl match_ambiguous: 1 open, oldest 2026-08-22 (flag #518)',
      'mu count_mismatch: 1 open, oldest 2026-10-01 (flag #900)',
    ]);
    expect(g.reduce((n, x) => n + x.count, 0)).toBe(flags.length);
  });
  it('reads nothing when no flag is open', () => {
    expect(openFlagGroups([])).toEqual([]);
  });
});

describe('asteriskPendingTargets (call 12: the healer, not the census, writes pending)', () => {
  it('is every annotated series with no review state, and nothing else', () => {
    const series = [
      { id: 'b', asterisk_review: null },
      { id: 'a', asterisk_review: null },
      { id: 'c', asterisk_review: 'approved' },
      { id: 'd', asterisk_review: 'pending' },
      { id: 'e', asterisk_review: null },
    ];
    expect(asteriskPendingTargets(series, new Set(['a', 'b', 'c', 'd']))).toEqual(['a', 'b']);
  });
});

describe('the class that could never fire (RM58 fix 6b)', () => {
  it('pending_other is gone from the census, its record and its permanence list', () => {
    expect(AUDIT).not.toMatch(/classes\.pending_other|pending_other: \[\]|'pending_other'/);
  });
});

describe('the census only reads (RM58 call 12)', () => {
  it('writes nothing: no update, insert, upsert or delete', () => {
    expect(AUDIT).not.toMatch(/\.(update|insert|upsert|delete)\(/);
    expect(AUDIT).not.toMatch(/import \{[^}]*\bdb\b[^}]*\} from '\.\/lib\/db'/);
  });
});

// RM58 wave 4b (Sean, 2026-12-13): the four listings for rows the continue rules cannot settle. The rows are copied from the
// stored data of 2026-12-13 (Kenichi, One Piece); no database, no clock.
describe('the continue listings (RM58 wave 4b, 2026-12-13)', () => {
  type A = [episode: number, start: number | null, end: number, list: string | null];
  const anchors = (rows: A[]): CoverageAnchor[] => rows.map(([episode, start_chapter, chapter, chapters_adapted]) => ({ episode, start_chapter, chapter, chapters_adapted }));
  const types: Record<number, string> = Object.fromEntries(Array.from({ length: 22 }, (_, k) => [37 + k, k + 37 === 51 ? 'mixed' : 'canon']));
  const kenichi = anchors([
    [37, 97, 99, '97-99'], [38, 101, 103, '101-103'], [39, 103, 105, '103-105'],
    [51, 144, 145, '144, 145 (elements only; bulk of 145 in ep 53)'],
    [52, 158, 166, "158-166 (Spark arc; wiki marks 157, the arc opening, as unadapted — OVA page says 'most of the Spark arc')"],
    [53, 145, 150, '145-146, 148-150 (147 unmarked on wiki chapter page but inside the Eclair arc 144-150 — presumed covered)'],
    [54, 167, 172, '167, 170-172 (168-169 unmarked on wiki chapter pages — possibly compressed or skipped)'],
    [55, 106, 109, '106-109 (Apachai Flashback arc — the exact chapters the 2006 TV series skipped between our eps 39-40)'],
    [56, 175, 177, '175-177'], [57, 178, 180, '178-179, 180 (first half only per Battle 180 infobox)'], [58, 173, 174, '173-174 (Takeda finds James Shiba — deferred from earlier in the YOMI Introduction arc)'],
  ]);
  const index = buildCoverage(kenichi, [], (n) => types[n]);

  it('positionless_unexplained: a ruled position-less row with no annotation that says what it adapts', () => {
    // One Piece 453-456 (the cover-page serial) carry side_story: explained; a fifth ruled row with none is listed
    const anns = [453, 454, 455, 456].map((episode) => ({ episode, kind: 'side_story', chapters: null }));
    expect(positionlessUnexplained('one-piece', [453, 454, 455, 456], anns)).toEqual([]);
    expect(positionlessUnexplained('one-piece', [453, 454, 455, 456, 457], [...anns, { episode: 457, kind: 'rearranged', chapters: '1' }])).toEqual([
      'one-piece: ep 457 is ruled position-less (A44) and no annotation says what it adapts — the row would show a dash and nothing to say why',
    ]);
  });

  // RM78 step 4; the blind check of 2026-12-20
  it('unmappedStretches: a position with no START whose rows leave its chapters list empty is bounded by its stored END, never dropped (P5)', () => {
    // ep 4 stores its END alone and its one row is a glimpse of that chapter: its list is empty
    const rows = anchors([[1, 1, 5, '1-5'], [4, null, 20, null], [5, 3, 3, '3']]);
    const glimpse = { chapter: 20, volume: null, work: null, extent: 'partially_adapted', story_weight: 'glimpse', reshown: false, first_episode: null, pages_from: null, pages_to: null };
    const idx = buildCoverage(rows, [], () => 'canon', { chapterRows: new Map([[4, [glimpse]]]) });
    expect(rowFacts(rows[1], idx).cell).toEqual([]);
    expect(unmappedStretches(idx)).toEqual([{ from: 1, to: 4, episodes: [2, 3], lo: 5, hi: 20 }]);
    expect(continueBehindUnmapped('s', idx)).toEqual(['s: ep 5 reads 6, inside ch 6-19 that ep 2, 3 (not mapped) may hold — map them, then the point is sure']);
  });
  it('continue_behind_unmapped: Kenichi 55 reads 110, inside 106-143 that 40-50 may hold; 39 (before them) is not listed', () => {
    expect(unmappedStretches(index)).toEqual([{ from: 39, to: 51, episodes: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50], lo: 105, hi: 144 }]);
    expect(continueBehindUnmapped('kenichi', index)).toEqual(['kenichi: ep 55 reads 110, inside ch 106-143 that ep 40-50 (not mapped) may hold — map them, then the point is sure']);
    const mapped = buildCoverage(kenichi, [], (n) => types[n], { suppressed: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50] });
    expect(continueBehindUnmapped('kenichi', mapped)).toEqual([]);
  });

  it('jump_across_unmapped: Kenichi 51 jumps over 106-143 after 40-50, never claimed', () => {
    expect(jumpsAcrossUnmapped('kenichi', index)).toEqual(['kenichi: ep 51 jumps over ch 106-143 after ep 40-50 (not mapped) — no skip is claimed until they are mapped']);
  });

  it('second_showing_unexplained: a chapter far below the START that an earlier episode adapted, with nothing that says why', () => {
    // One Piece 320 holds "358, 435": 358 was first adapted by ep 252 (copied shape, the rows between left out)
    const op = buildCoverage(anchors([[252, 357, 358, '357-358'], [319, 433, 434, '433-434'], [320, 435, 435, '358, 435']]), [], () => 'canon');
    expect(secondShowingsUnexplained('one-piece', op, [])).toEqual(['one-piece: ep 320 (START 435) holds ch 358 (first adapted in ep 252) as adapted, and nothing says why it is shown again — a piece, or a first showing?']);
    expect(secondShowingsUnexplained('one-piece', op, [{ episode: 320, kind: 'rearranged', chapters: '358' }])).toEqual([]);
    // a far chapter shown for the first time (The 100 Girlfriends 35's 79) is not a second showing
    const gf = buildCoverage(anchors([[34, 82, 83, '82-83'], [35, 134, 134, '79, 134']]), [], () => 'canon');
    expect(secondShowingsUnexplained('gf', gf, [])).toEqual([]);
    // five below is near: never listed
    const near = buildCoverage(anchors([[1, 10, 12, '10-12'], [2, 15, 16, '10, 15-16']]), [], () => 'canon');
    expect(secondShowingsUnexplained('near', near, [])).toEqual([]);
  });

  it('the census prints all four as listings', () => {
    for (const c of ['positionless_unexplained', 'continue_behind_unmapped', 'jump_across_unmapped', 'second_showing_unexplained']) {
      expect(CENSUS_CLASS_KINDS[c]).toBe('listing');
      expect(AUDIT).toMatch(new RegExp(`classes\\.${c}\\.push`));
      expect(AUDIT).toMatch(new RegExp(`${c}: \\[\\]`));
    }
  });
});

describe('a discontinued source is closed, as a finished one is (T32, 2026-12-15)', () => {
  const beside = (status: string) => new Map<number, MangaSeries[]>([[7, [{ id: 'made-up-series', total_chapters: 194, manga_status: status }]]]);
  it('boundariesBeyondTotal lists a row past the total of a discontinued source beside a finished one, never a publishing or hiatus one', () => {
    const past = [row({ volume: 17, chapter_start: 195, chapter_end: 206 })];
    for (const s of ['finished', 'discontinued']) expect(boundariesBeyondTotal(past, beside(s))).toEqual(['manga 7 (made-up-series) total 194: v17:195-206']);
    for (const s of ['publishing', 'hiatus', 'none']) expect(boundariesBeyondTotal(past, beside(s))).toEqual([]);
  });
  it('the LOCK check passes a discontinued source beside a finished one, and names any other', () => {
    expect(lockSourceBlock({ manga_status: 'finished' }, true)).toBeNull();
    expect(lockSourceBlock({ manga_status: 'discontinued' }, true)).toBeNull();
    expect(lockSourceBlock({ manga_status: 'publishing' }, true)).toBe('source publishing');
    expect(lockSourceBlock({ manga_status: 'hiatus' }, true)).toBe('source hiatus');
    expect(lockSourceBlock({ manga_status: 'publishing' }, false)).toBeNull();
  });
  it('the census reads the LOCK condition from the shared check', () => {
    expect(AUDIT).toMatch(/lockSourceBlock\(row, instrument\)/);
    expect(AUDIT).not.toMatch(/manga_status !== 'finished'/);
  });
});

describe('walk_touch_offrows: the walk\'s reading of a sentence against its readings\' rows (C2, 2026-12-16)', () => {
  const r = (episode: number, chapter: number | null, extent: string, extra: Partial<ReadingRow> = {}): ReadingRow => ({ episode, chapter, volume: null, work: null, extent, ...extra });
  // ranking-of-kings 2 as stored, and its rows: 5 and 11 to 13 are partially_adapted; 6 to 8 as the readings hold them
  const sentence = { episode: 2, chapters_adapted: "5 (rest), 6 (part: the beating and Apeas's spear), 11 (from the Shadow clan's fall), 13 (part: the man's death and Kage's wandering)" };
  it('agrees where the walk reads a part and the rows say partially_adapted (few_pages until 2026-12-20)', () => {
    expect(walkTouchOffRows('ranking-of-kings', [sentence], [r(2, 5, 'partially_adapted'), r(2, 6, 'partially_adapted'), r(2, 11, 'partially_adapted'), r(2, 13, 'partially_adapted')])).toEqual([]);
  });
  it('lists a chapter the walk reads whole while its row says a part, with the words it read', () => {
    expect(walkTouchOffRows('golden-kamuy', [{ episode: 24, chapters_adapted: '137-138, 139 (to the voyage)' }], [r(24, 137, 'whole'), r(24, 138, 'shortened'), r(24, 139, 'partially_adapted')]))
      .toEqual(['golden-kamuy: ep 24 ch 139 the walk reads whole, the rows say partially_adapted — "139 (to the voyage)"']);
  });
  it('moved_scene is never, as the walk reads a piece pulled forward; a chapter the sentence names that no row holds is listed', () => {
    const s = { episode: 1, chapters_adapted: '1-2, 8 (Bebin-Kage scene pulled forward), 9 (part)' };
    expect(walkTouchOffRows('ranking-of-kings', [s], [r(1, 1, 'whole'), r(1, 2, 'whole'), r(1, 8, 'moved_scene')]))
      .toEqual(['ranking-of-kings: ep 1 ch 9 the walk reads part, the rows say nothing (left out) — "9 (part)"']);
  });
  it('a row the sentence does not name is listed; another work\'s rows, a film\'s rows and an episode with no sentence are not read', () => {
    expect(walkTouchOffRows('x', [{ episode: 3, chapters_adapted: '10' }, { episode: 4, chapters_adapted: null }], [
      r(3, 10, 'whole'), r(3, 11, 'whole'), r(3, 5, 'whole', { work: 'Side Story' }), r(4, 12, 'partially_adapted'), { ...r(0, 1, 'whole'), episode: null },
    ])).toEqual(['x: ep 3 ch 11 the walk reads never, the rows say whole — not in the sentence']);
  });
  it('two rows of one chapter read as the stronger, as the walk keeps the stronger of a chapter written twice', () => {
    expect(walkTouchOffRows('x', [{ episode: 5, chapters_adapted: '95 (p.1-3), 94-96' }], [r(5, 95, 'partially_adapted'), r(5, 94, 'whole'), r(5, 95, 'whole'), r(5, 96, 'whole')])).toEqual([]);
  });
  it('a fractional chapter is read at its whole number, as the walk reads it', () => {
    expect(walkTouchOffRows('x', [{ episode: 6, chapters_adapted: '10, 10.5' }], [r(6, 10, 'whole'), r(6, 10.5, 'whole')])).toEqual([]);
  });
});

describe('R32: where a researched list was read (RM96 piece 4; my rulings of 2026-12-17, calls 77 and 80)', () => {
  const ch = (series_id: string, episode: number | null, chapter: number | null, written_by: string, certainty: string, watch_position: number | null = null): PositionChapterRow => ({ series_id, episode, watch_position, chapter, written_by, certainty });
  const src = (o: Partial<ReadFromCensusRow> = {}): ReadFromCensusRow => ({
    series_id: 's', episode: 1, watch_position: null, chapter: null, tells: 'mapping', kind: 'licensor', site: 'bandai-channel', url: 'https://www.b-ch.com/titles/1/001', archived: false, lineage: null, written_by: 'manual', ...o,
  });

  it('researched_list_without_read_from: a research writer\'s researched list with no source, never a derivation writer\'s, a worked-out list or a list with one', () => {
    const rows = [
      ch('s', 1, 10, 'manual', 'researched'), ch('s', 1, 11, 'manual', 'worked_out'), // researched, and a source below: not listed
      ch('s', 2, 12, 'manual', 'researched'), ch('s', 2, 13, 'manual', 'worked_out'), // researched, no source: listed (2 rows)
      ch('s', 3, 14, 'manual', 'worked_out'), // a rule sized it, no research: not asked
      ch('s', 4, 15, 'afg', 'derived'), // a derivation writer: not asked
      ch('t', null, 1, 'wiki', 'researched', 1.5), // a film's list, by the other research writer: listed
      ch('a', 9, 1, 'manual', 'researched'),
    ];
    const got = researchedListsWithoutReadFrom(rows, [src({ episode: 1 })]);
    expect(got).toEqual([
      { series_id: 'a', episode: 9, watch_position: null, rows: 1, writer: 'manual' },
      { series_id: 's', episode: 2, watch_position: null, rows: 2, writer: 'manual' },
      { series_id: 't', episode: null, watch_position: 1.5, rows: 1, writer: 'wiki' },
    ]);
    expect(got.map(listWithoutReadFromLine)).toEqual([
      'a: ep 9 — 1 row(s) by manual, researched, and no read-from row (R32: its sources come from its verdict)',
      's: ep 2 — 2 row(s) by manual, researched, and no read-from row (R32: its sources come from its verdict)',
      't: watch position 1.5 — 1 row(s) by wiki, researched, and no read-from row (R32: its sources come from its verdict)',
    ]);
    // numeric arrives as a string from some clients: the position is the same
    expect(researchedListsWithoutReadFrom([ch('t', null, 1, 'wiki', 'researched', 1.5)], [src({ series_id: 't', episode: null, watch_position: '1.5' as unknown as number })])).toEqual([]);
    expect(countBySeries([...got, ...got.filter((l) => l.series_id === 't')])).toEqual([['t', 2], ['a', 1], ['s', 1]]);
  });

  it('read_from_outside_register: a url no record resolves, a site no record names, the two apart, a kind not its record\'s with no reason; by host with counts', () => {
    expect(readFromOutsideReason(src())).toBeNull();
    expect(readFromOutsideReason(src({ url: 'https://example.org/x', site: null }))).toBe('url resolves to no record');
    expect(readFromOutsideReason(src({ url: null, site: 'no-such-site' }))).toBe("site 'no-such-site' names no record");
    expect(readFromOutsideReason(src({ site: 'opwiki' }))).toBe("site 'opwiki', url resolves to 'bandai-channel'");
    expect(readFromOutsideReason(src({ kind: 'a_fan_wiki' }))).toBe("kind a_fan_wiki, its record 'bandai-channel' licensor");
    // the one excuse: a lineage opening with a kind word that names the row's own kind (LINEAGE_KIND_OPENINGS)
    expect(readFromOutsideReason(src({ kind: 'a_fan_wiki', lineage: 'read 2026-12-16' }))).toBe("kind a_fan_wiki, its record 'bandai-channel' licensor");
    expect(readFromOutsideReason(src({ kind: 'a_fan_wiki', lineage: 'a fan wiki mirrored on the licensor\'s host' }))).toBe("kind a_fan_wiki, its record 'bandai-channel' licensor");
    expect(readFromOutsideReason(src({ kind: 'scan_reader', lineage: 'fan scan: uploader not shown, read 2026-12-16' }))).toBeNull();
    expect(readFromOutsideReason(src({ kind: 'my_viewing', lineage: "Sean's viewing of the episode" }))).toBeNull();
    expect(readFromOutsideReason(src({ kind: 'subtitle_track', lineage: '  subtitles: subf2m.co' }))).toBeNull();
    expect(readFromOutsideReason(src({ kind: 'stills', lineage: 'stills: 6 minutes' }))).toBeNull();
    // a kind word that names another kind than the row's explains nothing
    expect(readFromOutsideReason(src({ kind: 'stills', lineage: 'fan scan: a page' }))).toBe("kind stills, its record 'bandai-channel' licensor");
    expect(LINEAGE_KIND_OPENINGS.map(([o]) => o)).toEqual(['fan scan:', "Sean's viewing", 'subtitles:', 'stills:']);
    // an archive's copy filed under the archive's own record is listed, archived or not
    for (const archived of [true, false]) expect(readFromOutsideReason(src({ kind: 'licensor', site: 'wayback-machine', url: null, archived }))).toBe("kind licensor, its record 'wayback-machine' another_site");
    // an archive's copy resolves to its page's record, and its kind is that record's
    const archived = { site: 'tv-tokyo', url: 'https://web.archive.org/web/2012/http://www.tv-tokyo.co.jp/anime/', archived: true };
    expect(readFromOutsideReason(src({ ...archived }))).toBeNull();
    expect(readFromOutsideReason(src({ ...archived, kind: 'episode_writeup' }))).toBe("kind episode_writeup, its record 'tv-tokyo' licensor");
    // resolved against the register itself: the functions take no copy of it
    expect([readFromOutsideReason.length, readFromOutsideRegister.length]).toEqual([1, 1]);
    expect(readFromOutsideReason(src({ url: null, site: SITES[0].id, kind: SITES[0].kind }))).toBeNull();
    // a source with neither a url nor a site names nothing to look up
    expect(readFromOutsideReason(src({ url: null, site: null, kind: 'stills' }))).toBeNull();
    expect(readFromOutsideRegister([
      src(),
      src({ url: 'https://example.org/1', site: null }), src({ url: 'https://example.org/2', site: null }), src({ url: 'https://example.org/3', site: 'no-such-site' }),
      src({ url: 'https://web.archive.org/web/2020/https://example.org/4', site: null, archived: true }),
      src({ url: null, site: 'no-such-site' }),
    ])).toEqual([
      'example.org: 3 row(s) — url resolves to no record 3',
      '(no url) site no-such-site: 1 row(s) — site \'no-such-site\' names no record 1',
      'example.org (archived): 1 row(s) — url resolves to no record 1',
    ]);
  });

  it('read_from_off_list: the writer\'s own check over what is stored: no chapter rows, a chapter not theirs, another writer', () => {
    const rows = [ch('s', 1, 10, 'manual', 'researched'), ch('s', 1, 10.5, 'manual', 'researched'), ch('s', 2, 20, 'afg', 'derived')];
    expect(readFromOffList(rows, [src({ chapter: 10 }), src({ chapter: '10.5' as unknown as number }), src({ chapter: null })])).toEqual([]);
    expect(readFromOffList(rows, [
      src({ episode: 3 }), src({ episode: 3, url: 'https://www.b-ch.com/titles/1/003' }),
      src({ chapter: 11 }),
      src({ episode: 2, written_by: 'manual' }),
    ])).toEqual([
      "s: ep 1 — source 1: chapter 11 is not a chapter of the list's rows (10, 10.5)",
      's: ep 2 — source 1: written by manual, the list\'s rows by afg; a source\'s writer is its rows\' writer (P8)',
      's: ep 3 — 2 source(s) and no chapter rows at the position',
    ]);
  });

  it('read_from_word_unused: each word of the kinds and of tells that no row holds (the kit\'s B60)', () => {
    const none = readFromWordsUnused([]);
    expect(none).toHaveLength(EPISODE_CHAPTER_SOURCE_KINDS.length + READ_FROM_TELLS.length);
    expect(none[0]).toBe("kind 'anime_filler_list': held by no read-from row");
    expect(none.at(-1)).toBe("tells 'episode': held by no read-from row");
    const some = readFromWordsUnused([src({ kind: 'licensor', tells: 'episode' }), src({ kind: 'stills', tells: 'mapping' })]);
    expect(some).not.toContain("kind 'licensor': held by no read-from row");
    expect(some).not.toContain("kind 'stills': held by no read-from row");
    expect(some.filter((l) => l.startsWith('tells'))).toEqual(["tells 'chapters': held by no read-from row"]);
  });

  it('the census prints the four with their kinds, reads both tables, and the queue shows its series and its first 40', () => {
    expect([
      CENSUS_CLASS_KINDS.researched_list_without_read_from, CENSUS_CLASS_KINDS.read_from_outside_register,
      CENSUS_CLASS_KINDS.read_from_off_list, CENSUS_CLASS_KINDS.read_from_word_unused,
    ]).toEqual(['queue', 'listing', 'violation', 'listing']);
    for (const c of ['researched_list_without_read_from', 'read_from_outside_register', 'read_from_off_list', 'read_from_word_unused']) {
      expect(AUDIT).toMatch(new RegExp(`classes\\.${c}\\.push`));
      expect(AUDIT).toMatch(new RegExp(`${c}: \\[\\]`));
    }
    expect(AUDIT).toMatch(/selectAll<ReadFromCensusRow>\('episode_chapters_read_from'/);
    expect(AUDIT).toMatch(/by series, the first 20 of/);
    expect(AUDIT).toMatch(/first: 40/);
  });
});

describe('edgesOffRows: A10 and A47 on the rows (2026-12-20, RM101)', () => {
  const er = (unit: number, extent: EdgeRow['extent'] = 'whole', more: Partial<EdgeRow> = {}): EdgeRow => ({ unit, extent, reshown: false, ...more });
  const an = (episode: number, start: number | null, chapter: number, source = 'manual') => ({ series_id: 's', episode, chapter, start_chapter: start, chapters_adapted: 'x', source });
  it('lists a stored START or END its rows would move, a story row two or more beyond, and a START with no rows', () => {
    const rows = new Map([[edgeKey('s', 1), [er(4, 'partially_adapted'), er(5), er(6), er(7, 'partially_adapted')]], [edgeKey('s', 2), [er(2), er(8), er(9)]]]);
    const c = edgesOffRows([an(1, 5, 6), an(2, 8, 9), an(3, 10, 11)], rows);
    expect(c.start_off_rows).toEqual(['s: ep 1 START ch5, its rows say 4 (first-showing-before) — A10; the repair\'s, or a hold\'s to rule']);
    expect(c.end_off_rows).toEqual(['s: ep 1 END ch6, its rows say 7 (first-showing-after) — A47; the repair\'s, or a hold\'s to rule']);
    expect(c.edge_beyond_rows).toEqual(['s: ep 2 START ch8: a first showing of 2 on its rows, two or more before it — a moved scene not marked so, or the START']);
    expect(c.edges_without_rows).toEqual(['s: ep 3 START ch10 END ch11: no chapter rows; its edges are unread (RM78)']);
  });
  it('a ruled hold is never listed; a derivation-tier anchor is not read', () => {
    const rows = new Map([[edgeKey('s', 1), [er(5), er(6), er(7, 'partially_adapted')]]]);
    expect(edgesOffRows([an(1, 5, 6)], rows, (_s, _e, edge) => (edge === 'end' ? { value: 6 } : undefined)).end_off_rows).toEqual([]);
    expect(edgesOffRows([an(1, 5, 6, 'afg')], rows).end_off_rows).toEqual([]);
  });
  it('RULES.md line 23 (RM78 step 4; the blind check of 2026-12-20): a row marked out_of_order is listed by no edge class; unmarked, the same row is', () => {
    const marked = { placement: 'out_of_order' };
    const at = (more: Partial<EdgeRow>) => new Map([[edgeKey('s', 1), [er(5), er(6), er(7, 'whole', more)]], [edgeKey('s', 2), [er(3, 'whole', more), er(8), er(9), er(20, 'partially_adapted', more)]]]);
    expect(edgesOffRows([an(1, 5, 6), an(2, 8, 9)], at(marked))).toEqual({ start_off_rows: [], end_off_rows: [], edge_beyond_rows: [], edges_without_rows: [] });
    const unread = edgesOffRows([an(1, 5, 6), an(2, 8, 9)], at({}));
    expect([unread.end_off_rows.length, unread.edge_beyond_rows.length]).toEqual([1, 2]);
  });
});

// RM78 step 4 piece 5 (RULES.md lines 12, 21, 22 and 23, ruled 2026-12-20): the audits of what already stands
const rr = (episode: number, chapter: number | null, extent: RuleRow['extent'] = 'whole', more: Partial<RuleRow> = {}): RuleRow =>
  ({ series_id: 's', episode, work: null, volume: null, chapter, extent, reshown: false, story_weight: null, placement: null, pages_from: null, pages_to: null, note: null, ...more });
const byEp = (...rows: RuleRow[]): Map<number, RuleRow[]> => {
  const m = new Map<number, RuleRow[]>();
  for (const r of rows) m.set(Number(r.episode), [...(m.get(Number(r.episode)) ?? []), r]);
  return m;
};
const pos = (episode: number, start: number | null, chapter: number | null, list: string | null = 'x'): RulePosition => ({ series_id: 's', episode, chapter, start_chapter: start, chapters_adapted: list });
/** a walk index's two members these classes read: its rows (with an END) and the next of them */
const idx = (...rows: RulePosition[]) => {
  const rs = rows.filter((r) => r.chapter != null).sort((a, b) => a.episode - b.episode);
  return { rows: rs, nextRow: (e: number) => rs.find((r) => r.episode > e) ?? null };
};

describe('neighbors_share_whole (RULES.md line 22, 2026-12-20): two neighbors that share a chapter each hold a part of it', () => {
  it('lists a whole or shortened story row on either side of a shared chapter, with what the other side says', () => {
    const out = neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 3, 5), pos(3, 5, 7)), byEp(rr(1, 3, 'whole'), rr(2, 3, 'partially_adapted'), rr(2, 5, 'shortened'), rr(3, 5, 'whole')));
    expect(out).toEqual([
      { series_id: 's', episode: 1, chapter: 3, unit: 'ch', extent: 'whole', side: 'ends_on_it', other_episode: 2, other_says: 'part' },
      { series_id: 's', episode: 2, chapter: 5, unit: 'ch', extent: 'shortened', side: 'ends_on_it', other_episode: 3, other_says: 'whole' },
      { series_id: 's', episode: 3, chapter: 5, unit: 'ch', extent: 'whole', side: 'starts_on_it', other_episode: 2, other_says: 'whole' },
    ]);
    expect(neighborShareWholeLine(out[0])).toBe('s: ep 1 ch 3 stored whole, and the episode ends on it; ep 2 starts on it and holds a part of it — two neighbors that share a chapter each hold a part of it (RULES.md line 22)');
  });
  it('two parts are not listed; a pair that shares no chapter is not read; numbers are read as numbers', () => {
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 3, 5)), byEp(rr(1, 3, 'partially_adapted'), rr(2, 3, 'partially_adapted')))).toEqual([]);
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 4, 5)), byEp(rr(1, 3), rr(2, 4)))).toEqual([]);
    const asText = { ...pos(2, 3, 5), start_chapter: '3' as unknown as number };
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), asText), byEp(rr(1, '3' as unknown as number)))).toHaveLength(1);
  });
  it('a re-shown row, a glimpse and a moved scene are no story row: never listed, and on the other side they read no row', () => {
    const rows = byEp(rr(1, 3, 'whole', { reshown: true }), rr(1, 3, 'whole', { story_weight: 'glimpse' }), rr(1, 3, 'moved_scene'), rr(2, 3, 'whole'));
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 3, 5)), rows).map((f) => `${f.episode} ${f.side} ${f.other_says}`)).toEqual(['2 starts_on_it no row']);
  });
  it('another work\'s chapter is not the series\' chapter', () => {
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 3, 5)), byEp(rr(1, 3, 'whole', { work: 'side-story' }), rr(2, 3, 'whole', { work: 'side-story' })))).toEqual([]);
  });
  it('T24: two positions in volumes share a volume; one in volumes beside one in chapters shares nothing', () => {
    const vol = byEp(rr(1, 30, 'whole', { volume: 3 }), rr(2, 31, 'partially_adapted', { volume: 3 }));
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3, 'Vol 1-3'), pos(2, 3, 4, 'Vol 3-4')), vol)).toEqual([{ series_id: 's', episode: 1, chapter: 3, unit: 'vol', extent: 'whole', side: 'ends_on_it', other_episode: 2, other_says: 'part' }]);
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3, 'Vol 1-3'), pos(2, 3, 4, '3-4')), byEp(rr(1, 3, 'whole', { volume: 3 }), rr(2, 3)))).toEqual([]);
  });
  it('a fractional chapter: an END of 12.5 and a START of 12.5 share it; 12.5 and 12 do not', () => {
    expect(neighborsShareWhole('s', idx(pos(1, 10, 12.5), pos(2, 12.5, 14)), byEp(rr(1, 12.5), rr(2, 12.5, 'partially_adapted')))).toHaveLength(1);
    expect(neighborsShareWhole('s', idx(pos(1, 10, 12.5), pos(2, 12, 14)), byEp(rr(1, 12.5), rr(2, 12)))).toEqual([]);
  });
  it('an episode with no rows lists nothing of its own, and reads no row on the other side; a series with one position lists nothing', () => {
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 3, 5)), byEp(rr(2, 3)))).toEqual([{ series_id: 's', episode: 2, chapter: 3, unit: 'ch', extent: 'whole', side: 'starts_on_it', other_episode: 1, other_says: 'no row' }]);
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, 3, 5)), undefined)).toEqual([]);
    expect(neighborsShareWhole('s', idx(pos(1, 3, 3)), byEp(rr(1, 3)))).toEqual([]);
  });
  it('the neighbor is the next position with an END: one with none between them is stepped over', () => {
    expect(neighborsShareWhole('s', idx(pos(1, 1, 3), pos(2, null, null), pos(3, 3, 5)), byEp(rr(1, 3), rr(3, 3, 'partially_adapted'))).map((f) => f.other_episode)).toEqual([3]);
  });
  it('over every series, sorted by series, episode, chapter, the earlier side first; the census prints it as a queue from the walk', () => {
    const rows = new Map([['b', byEp(rr(1, 3), rr(2, 3))], ['a', byEp(rr(1, 3), rr(2, 3))]]);
    const out = neighborsShareWholeOf(new Map([['b', idx(pos(1, 1, 3), pos(2, 3, 5))], ['a', idx(pos(1, 1, 3), pos(2, 3, 5))]]), rows);
    expect(out.map((f) => `${f.series_id} ${f.episode} ${f.side}`)).toEqual(['a 1 ends_on_it', 'a 2 starts_on_it', 'b 1 ends_on_it', 'b 2 starts_on_it']);
    expect(CENSUS_CLASS_KINDS.neighbors_share_whole).toBe('queue');
    expect(AUDIT).toMatch(/neighbors_share_whole: \[\]/);
    expect(AUDIT).toMatch(/classes\.neighbors_share_whole\.push\(\.\.\.neighborsShareWholeOf\(indexes, walkInput\.chapterRows\)/);
  });
});

describe('short_showing_unweighted (RULES.md line 21, 2026-12-20): every short first showing carries its weight, with the reason in words', () => {
  const series = (...rows: RuleRow[]) => new Map([['s', byEp(...rows)]]);
  const short = (episode: number, chapter: number | null, more: Partial<RuleRow> = {}) => rr(episode, chapter, 'partially_adapted', { pages_from: 4, pages_to: 5, ...more });
  it('lists a part or a moved scene of one or two pages with no weight, and where its chapter stands', () => {
    const out = shortShowingsUnweighted([pos(1, 3, 6)], series(short(1, 3), short(1, 6, { pages_from: 2, pages_to: 2 }), rr(1, 4, 'moved_scene', { pages_from: 9, pages_to: 10 }), short(1, 9)));
    expect(out.map((f) => `${f.chapter} ${f.extent} ${f.pages} ${f.where} ${f.reason}`)).toEqual([
      '3 partially_adapted p.4-5 at START no_weight', '6 partially_adapted p.2 at END no_weight', '4 moved_scene p.9-10 inside no_weight', '9 partially_adapted p.4-5 outside no_weight',
    ]);
    expect(shortShowingUnweightedLine(out[0])).toBe('s: ep 1 ch 3 partially_adapted p.4-5 (at START): a short first showing with no weight (turning point, carries the story, glimpse) — RULES.md line 21; research fills it');
  });
  it('not listed: three pages, a page with no end, no pages, a span that runs backward, a re-shown row, a whole row, a weight with its reason', () => {
    expect(shortShowingsUnweighted([pos(1, 3, 6)], series(
      short(1, 3, { pages_to: 6 }), short(1, 4, { pages_to: null }), short(1, 5, { pages_from: null, pages_to: null }), short(1, 5, { pages_from: 5, pages_to: 4 }),
      short(1, 4, { reshown: true }), rr(1, 5, 'whole', { pages_from: 1, pages_to: 1 }), short(1, 6, { story_weight: 'turning_point', note: 'the duel turns here' }),
    ))).toEqual([]);
  });
  it('a weight with no reason in words is listed as the second reason, on any row; an empty note is blank text too', () => {
    const out = shortShowingsUnweighted([pos(1, 3, 6)], series(short(1, 4, { story_weight: 'glimpse' }), rr(1, 5, 'whole', { story_weight: 'main_story', note: '  ' })));
    expect(out.map((f) => `${f.chapter} ${f.reason} ${f.story_weight}`)).toEqual(['4 weight_without_reason glimpse', '5 weight_without_reason main_story']);
    expect(shortShowingUnweightedLine(out[1])).toBe('s: ep 1 ch 5 whole (inside): weight main_story and no reason in words (the note is empty) — RULES.md line 21');
  });
  it('a fractional chapter, a T24 volume position, another work, an episode with no position, a one-chapter position', () => {
    const out = shortShowingsUnweighted([pos(1, 3, 6), pos(2, 2, 3, 'Vol 2-3'), pos(4, 8, 8)], series(
      short(1, 5.5), short(2, 21, { volume: 3 }), short(1, 2, { work: 'side-story' }), short(3, 7), short(4, 8),
    ));
    expect(out.map((f) => `${f.episode} ${f.chapter} ${f.where}`)).toEqual(['1 5.5 inside', '1 2 another work', '2 21 at END', '3 7 no position', '4 8 at START and END']);
  });
  it('a series with one position and an episode with no rows list nothing; numbers stored as text are numbers', () => {
    expect(shortShowingsUnweighted([pos(1, 3, 6)], new Map([['s', new Map()]]))).toEqual([]);
    expect(shortShowingsUnweighted([pos(1, 3, 6)], series(short(1, 3, { pages_from: '4' as unknown as number, pages_to: '5' as unknown as number })))).toHaveLength(1);
  });
  it('the census prints it as a queue over the walk\'s own rows', () => {
    expect(CENSUS_CLASS_KINDS.short_showing_unweighted).toBe('queue');
    expect(AUDIT).toMatch(/short_showing_unweighted: \[\]/);
    expect(AUDIT).toMatch(/classes\.short_showing_unweighted\.push\(\.\.\.shortShowingsUnweighted\(walkInput\.anchors, walkInput\.chapterRows\)/);
  });
});

describe('row_outside_run_unplaced (RULES.md line 23, 2026-12-20): in order or out of place is stored apart from the extent', () => {
  const series = (...rows: RuleRow[]) => new Map([['s', byEp(...rows)]]);
  it('lists a whole, shortened or partial story row below START or above END with no placement, and how far out; one chapter out is listed', () => {
    const out = rowsOutsideRunUnplaced([pos(1, 5, 8)], series(rr(1, 4), rr(1, 2, 'shortened'), rr(1, 5), rr(1, 8), rr(1, 9, 'partially_adapted')));
    expect(out.map((f) => `${f.chapter} ${f.extent} ${f.side} ${f.by}`)).toEqual(['4 whole below START 1', '2 shortened below START 3', '9 partially_adapted above END 1']);
    expect(rowOutsideRunLine(out[0])).toBe('s: ep 1 ch 4 whole, 1 below START ch 5, and no placement stored — in order or out of place is stored apart from its extent (RULES.md line 23)');
  });
  it('not listed: a placement stored (either word), a moved scene, a re-shown row, a glimpse, another work\'s row, a row inside', () => {
    expect(rowsOutsideRunUnplaced([pos(1, 5, 8)], series(
      rr(1, 2, 'whole', { placement: 'out_of_order' }), rr(1, 3, 'whole', { placement: 'in_order' }), rr(1, 2, 'moved_scene'), rr(1, 2, 'whole', { reshown: true }),
      rr(1, 9, 'partially_adapted', { story_weight: 'glimpse' }), rr(1, 2, 'whole', { work: 'side-story' }), rr(1, 6), rr(1, 7, 'partially_adapted'),
    ))).toEqual([]);
  });
  it('a position with no START is judged by its END alone; one with no END, or no rows, lists nothing; a series with one position', () => {
    expect(rowsOutsideRunUnplaced([pos(1, null, 8)], series(rr(1, 1), rr(1, 9))).map((f) => `${f.chapter} ${f.side}`)).toEqual(['9 above END']);
    expect(rowsOutsideRunUnplaced([pos(1, 5, null)], series(rr(1, 1)))).toEqual([]);
    expect(rowsOutsideRunUnplaced([pos(1, 5, 8), pos(2, 9, 10)], series(rr(1, 9)))).toHaveLength(1);
  });
  it('a fractional chapter is read as a number, its distance without float error; a T24 volume position is read in volumes', () => {
    expect(rowsOutsideRunUnplaced([pos(1, 5, 10)], series(rr(1, 10.1), rr(1, 4.5))).map((f) => `${f.chapter} ${f.side} ${f.by}`)).toEqual(['10.1 above END 0.1', '4.5 below START 0.5']);
    const out = rowsOutsideRunUnplaced([pos(1, 2, 3, 'Vol 2-3')], series(rr(1, 40, 'whole', { volume: 4 }), rr(1, 25, 'whole', { volume: 3 })));
    expect(out.map((f) => `${f.unit} ${f.chapter} ${f.side} ${f.by}`)).toEqual(['vol 4 above END 1']);
  });
  it('the census prints it as a queue over the walk\'s own rows; edge_beyond_rows stays as it was', () => {
    expect(CENSUS_CLASS_KINDS.row_outside_run_unplaced).toBe('queue');
    expect(AUDIT).toMatch(/row_outside_run_unplaced: \[\]/);
    expect(AUDIT).toMatch(/classes\.row_outside_run_unplaced\.push\(\.\.\.rowsOutsideRunUnplaced\(walkInput\.anchors, walkInput\.chapterRows\)/);
    expect(AUDIT).toMatch(/classes\.edge_beyond_rows\.push\(\.\.\.edges\.edge_beyond_rows\)/);
  });
});

describe('continue_hand_set (RULES.md line 12, 2026-12-20): no continue point is set by hand', () => {
  type Cont = Partial<Pick<WalkAnchor, 'continue_chapter' | 'continue_kind' | 'continue_note' | 'continue_source'>>;
  const wa = (series_id: string, episode: number, start: number | null, chapter: number | null, list: string, c: Cont = {}): WalkAnchor =>
    ({ series_id, episode, chapter: chapter as number, start_chapter: start, chapters_adapted: list, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'manual', ...c });
  const sr = (id: string, o: Partial<WalkSeriesRow> = {}): WalkSeriesRow => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: null, latest_known_chapters: null, ...o });
  const hand = (chapter: number, note: string | null = null): Cont => ({ continue_chapter: chapter, continue_kind: 'walk', continue_note: note, continue_source: 'manual' });
  const input: WalkInput = {
    series: [sr('b'), sr('a'), sr('loose', { mapping_mode: 'loose' }), sr('modeless', { mapping_mode: null }), sr('ln', { source_type: 'light_novel' }), sr('one')],
    anchors: [
      wa('a', 1, 1, 3, '1-3', hand(4)), wa('a', 2, 4, 6, '4-6', hand(9)), wa('a', 3, 7, 9, '7-9', hand(9, 'C1: ends mid-chapter')), wa('a', 4, 10, 12, '10-12'),
      wa('a', 5, null, null, '', hand(13)),
      wa('b', 1, 1, 3, '1-3', hand(4)), wa('b', 2, 4, 6, '4-6', { continue_chapter: 7, continue_kind: 'walk', continue_source: 'healer' }),
      wa('loose', 1, 1, 3, '1-3', hand(4)), wa('modeless', 1, 1, 3, '1-3', hand(4)),
      wa('ln', 1, 1, 2, 'Vol 1-2', hand(3)), wa('one', 1, 1, 3, '1-3'),
    ],
    types: [], annotations: [], chapterRows: new Map(),
  };
  const out = continueHandSet(input, walkFromInput(input, 'audit'));
  it('counts every hand-set row by the release plan\'s buckets: the same as the dry run\'s walk in the healer\'s scope', () => {
    expect(out.counts).toEqual(planContinueReleases(input, walkFromInput(input, 'healer')).counts);
    expect([out.counts.manual, out.counts.equal, out.counts.differs, out.counts.stands_by_ruling, out.counts.not_walked]).toEqual([8, 3, 1, 1, 3]);
    expect(out.lines).toHaveLength(out.counts.manual);
  });
  it('names the rows not equal first, by bucket then position, and the equal ones after them; the head says the breakdown', () => {
    expect(out.named).toBe(5);
    expect(out.lines.slice(0, 5)).toEqual([
      'a: ep 2 hand-set 9 [walk] differs: the walk says 7 [default] (END + 1, not stored) — the rows or the rule are put right (RULES.md line 12)',
      'a: ep 3 hand-set 9 [walk] stands by a named C1: the walk says 10 [default] (END + 1, not stored) — a named question once the equal ones are released (RULES.md line 12)',
      'a: ep 5 hand-set 13 [walk] not walked: no END stored (RULES.md line 12)',
      'loose: ep 1 hand-set 4 [walk] not walked: a loose series (A40) (RULES.md line 12)',
      'modeless: ep 1 hand-set 4 [walk] not walked: mapping mode empty (RULES.md line 12)',
    ]);
    expect(out.lines.slice(5)).toEqual([
      'a: ep 1 hand-set 4 [walk] equal to the walk: released, the healer owns it (RULES.md line 12)',
      'b: ep 1 hand-set 4 [walk] equal to the walk: released, the healer owns it (RULES.md line 12)',
      'ln: ep 1 hand-set vol 3 [walk] equal to the walk: released, the healer owns it (RULES.md line 12)',
    ]);
    expect(out.head[0]).toBe('hand-set 8: equal 3, differs 1, stands by a ruling 1, not walked 3 (the release plan, lib/continue-plans.ts#planContinueReleases)');
  });
  it('a row ruled in the curated map stands by it; no hand-set row lists nothing', () => {
    const ruled = continueHandSet(input, walkFromInput(input, 'audit'), (s, e) => (s === 'a' && e === 2 ? { episode: 2, chapter: 9, kind: 'walk' } : undefined));
    expect([ruled.counts.differs, ruled.counts.stands_by_ruling]).toEqual([0, 2]);
    const none = { ...input, anchors: input.anchors.filter((a) => a.continue_source !== 'manual') };
    expect(continueHandSet(none, walkFromInput(none, 'audit'))).toMatchObject({ lines: [], named: 0, counts: { manual: 0 } });
  });
  it('the census prints it as a listing over its own walk, its head above, the rows not equal by default', () => {
    expect(CENSUS_CLASS_KINDS.continue_hand_set).toBe('listing');
    expect(AUDIT).toMatch(/continue_hand_set: \[\]/);
    expect(AUDIT).toMatch(/const handSet = continueHandSet\(walkInput, \{ walks, indexes \}\);/);
    expect(AUDIT).toMatch(/shown\.continue_hand_set = \{ head: handSet\.head, first: handSet\.named \};/);
    expect(AUDIT.indexOf('const shown:')).toBeLessThan(AUDIT.indexOf('shown.continue_hand_set'));
  });
});

describe('annotation_against_row (T28; RM78 step 4 piece 5, 2026-12-20): an annotation and its row that disagree', () => {
  const ann = (episode: number, kind: string, chapters: string | null) => ({ series_id: 's', episode, kind, chapters });
  const series = (...rows: RuleRow[]) => new Map([['s', byEp(...rows)]]);
  const certain = { certainty: 'researched' as const };
  it('a partial, graft or recap over a whole or shortened row, an abridged over a part, with the certainty and where it stands', () => {
    const out = annotationsAgainstRows([pos(1, 3, 6)], [ann(1, 'partial', '6'), ann(1, 'graft', '4'), ann(1, 'recap', '3'), ann(1, 'abridged', '5')],
      series(rr(1, 3, 'shortened', certain), rr(1, 4, 'whole', certain), rr(1, 5, 'partially_adapted', certain), rr(1, 6, 'whole', { certainty: 'worked_out' })));
    expect(out.map((f) => `${f.chapter} ${f.annotation} ${f.extent} ${f.certainty} ${f.where}`)).toEqual([
      '3 recap shortened researched at START', '4 graft whole researched inside', '5 abridged partially_adapted researched inside', '6 partial whole worked_out at END',
    ]);
    expect(annotationAgainstRowLine(out[3])).toBe('s: ep 1 ch 6 (at END) says partial, row says whole (whole, worked_out) — research settles the row (T28)');
    expect(annotationAgainstRowLine(out[2])).toBe('s: ep 1 ch 5 (inside) says abridged, row says a part (partially_adapted, researched) — research settles the row (T28)');
  });
  it('reads the annotation\'s chapters by the walk\'s own reader: a range, a bonus unit and a page fact', () => {
    const out = annotationsAgainstRows([pos(1, 3, 8)], [ann(1, 'partial', 'B5, 4-6 (pp.1-3)')], series(rr(1, 4), rr(1, 5), rr(1, 6), rr(1, 7)));
    expect(out.map((f) => f.chapter)).toEqual([4, 5, 6]);
  });
  it('not listed: agreement, no row for the chapter, a re-shown, glimpse or moved-scene row, another work\'s row, another kind, an episode with no rows', () => {
    expect(annotationsAgainstRows([pos(1, 3, 6), pos(2, 7, 9)], [
      ann(1, 'partial', '3'), ann(1, 'abridged', '4'), ann(1, 'partial', '9'), ann(1, 'partial', '5'), ann(1, 'recap', '6'), ann(1, 'graft', '2'),
      ann(1, 'rearranged', '4'), ann(1, 'filler', '4'), ann(2, 'partial', '8'),
    ], series(
      rr(1, 3, 'partially_adapted'), rr(1, 4, 'whole'), rr(1, 5, 'whole', { reshown: true }), rr(1, 5, 'whole', { story_weight: 'glimpse' }), rr(1, 6, 'moved_scene'),
      rr(1, 2, 'whole', { work: 'side-story' }),
    ))).toEqual([]);
  });
  it('a fractional chapter, a T24 volume position, two annotations of one kind on one chapter count once, a series with one position', () => {
    expect(annotationsAgainstRows([pos(1, 1, 3, 'Vol 1-3')], [ann(1, 'partial', '3')], series(rr(1, null, 'whole', { volume: 3 })))).toMatchObject([{ chapter: 3, unit: 'vol', says: 'whole', where: 'at END' }]);
    // a row naming a chapter inside the volume is a part of it, as the walk reads it: partial agrees, abridged does not
    const inside = series(rr(1, 30, 'whole', { volume: 3 }));
    expect(annotationsAgainstRows([pos(1, 1, 3, 'Vol 1-3')], [ann(1, 'partial', '3')], inside)).toEqual([]);
    expect(annotationsAgainstRows([pos(1, 1, 3, 'Vol 1-3')], [ann(1, 'abridged', '3')], inside)).toMatchObject([{ extent: 'whole', says: 'a part' }]);
    expect(annotationsAgainstRows([pos(1, 3, 6)], [ann(1, 'partial', '5'), ann(1, 'partial', '5')], series(rr(1, 5)))).toHaveLength(1);
    // the walk's reader names 5 for '5.5' (annotationChapters), and a row of 5.5 is its own unit: no conflict at 5.5
    expect(annotationChapters('5.5')).toEqual([5]);
    expect(annotationsAgainstRows([pos(1, 3, 6)], [ann(1, 'partial', '5.5')], series(rr(1, 5.5)))).toEqual([]);
    expect(annotationsAgainstRows([pos(1, 3, 6)], [ann(1, 'partial', '5.5')], series(rr(1, 5)))).toMatchObject([{ chapter: 5, says: 'whole' }]);
    expect(annotationsAgainstRows([], [ann(1, 'partial', '5')], series(rr(1, 5)))).toMatchObject([{ where: 'no position' }]);
  });
  it('the census prints it as a queue over the walk\'s own annotations and rows', () => {
    expect(CENSUS_CLASS_KINDS.annotation_against_row).toBe('queue');
    expect(AUDIT).toMatch(/annotation_against_row: \[\]/);
    expect(AUDIT).toMatch(/classes\.annotation_against_row\.push\(\.\.\.annotationsAgainstRows\(walkInput\.anchors, walkInput\.annotations, walkInput\.chapterRows\)/);
  });
});

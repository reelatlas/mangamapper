// lib/dry-continues.ts — the dry run's plan and its two files (RM78 step 4 piece 6, 2026-12-20; RULES.md line 12): a
// small fixture walked by the repo's own code, the counts, the same bytes on a second call, the "more" line past 40
// rows, and the flags (no apply mode). No clock, no database.
import { describe, expect, it } from 'vitest';
import { walkFromInput } from './continues';
import { planContinueReleases, planHealerContinues, type ContinueCols } from './continue-plans';
import { dryContinuesPlan, dryContinuesReport, dryContinuesSummary, DRY_CONTINUES_OUT, healerMoves, readDryContinuesArgs, REPORT_ROWS } from './dry-continues';
import { groupChapterRows, type WalkAnchor, type WalkChapterRow, type WalkInput, type WalkSeriesRow } from './walk-input';
import { annotationsAgainstRows, neighborsShareWholeOf } from './census-checks';

type Cont = Partial<Pick<WalkAnchor, 'continue_chapter' | 'continue_kind' | 'continue_note' | 'continue_source'>>;
const anchor = (series_id: string, episode: number, start: number, chapter: number, list: string, c: Cont = {}): WalkAnchor =>
  ({ series_id, episode, chapter, start_chapter: start, chapters_adapted: list, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'manual', ...c });
const seriesRow = (id: string, o: Partial<WalkSeriesRow> = {}): WalkSeriesRow => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: null, latest_known_chapters: null, ...o });
const lists = (input: WalkInput, walked: ReturnType<typeof walkFromInput>) => ({
  neighbors_share_whole: neighborsShareWholeOf(walked.indexes, input.chapterRows),
  annotation_against_row: annotationsAgainstRows(input.anchors, input.annotations, input.chapterRows),
});
const report = (input: WalkInput, scope: string[] | null = null) => {
  const walked = walkFromInput(input, 'healer');
  return dryContinuesPlan(planHealerContinues(input, walked), planContinueReleases(input, walked), scope, lists(input, walked));
};

// b: ep 3's END 9 is open (ep 4 starts on it); a: three hand-set points and a healer value the walk does not store
const fixture: WalkInput = {
  series: [seriesRow('b-series'), seriesRow('a-series'), seriesRow('c-loose', { mapping_mode: 'loose' })],
  anchors: [
    anchor('b-series', 1, 1, 3, '1-3'), anchor('b-series', 2, 4, 6, '4-6'), anchor('b-series', 3, 7, 9, '7-9', { continue_chapter: 10, continue_kind: 'walk', continue_note: 'old | words', continue_source: 'healer' }), anchor('b-series', 4, 9, 11, '9-11'),
    anchor('a-series', 1, 1, 3, '1-3', { continue_chapter: 4, continue_kind: 'walk', continue_note: 'by hand', continue_source: 'manual' }),
    anchor('a-series', 2, 4, 6, '4-6', { continue_chapter: 9, continue_kind: 'walk', continue_note: 'by hand', continue_source: 'manual' }),
    anchor('a-series', 3, 7, 9, '7-9', { continue_chapter: 10, continue_kind: 'walk', continue_source: 'healer' }),
    anchor('c-loose', 1, 1, 3, '1-3', { continue_chapter: 4, continue_kind: 'walk', continue_source: 'healer' }),
    anchor('c-loose', 2, 4, 6, '4-6', { continue_chapter: 7, continue_kind: 'walk', continue_source: 'manual' }),
  ],
  types: [], annotations: [], chapterRows: new Map(),
};

describe('dryContinuesPlan: the healer\'s writes and every hand-set point, sorted, counted, hashed', () => {
  const plan = report(fixture);
  it('rows by series id, then episode; a leave is not a row', () => {
    expect(plan.healer.map((r) => `${r.series_id}#${r.episode}`)).toEqual(['a-series#3', 'b-series#3', 'c-loose#1']);
    expect(plan.release.map((r) => `${r.series_id}#${r.episode} ${r.bucket}`)).toEqual(['a-series#1 equal', 'a-series#2 differs', 'c-loose#2 not_walked']);
  });
  it('what each healer row moves', () => {
    expect(plan.healer.map((r) => r.moves)).toEqual([['cleared'], ['value', 'kind', 'note'], ['cleared']]);
  });
  it('the counts', () => {
    expect(plan.counts).toEqual({
      hand_set: 3, equal: 1, equal_note_changes: 1, equal_kind_changes: 1, equal_value_cleared: 1, differs: 1, stands_by_ruling: 0, not_walked: 1, hand_set_without_value: 0,
      healer_values_move: 1, healer_kinds_move: 1, healer_notes_move: 1, cleared: 2, cleared_not_walked: 1, gains: 0, restamped: 0, neighbors_share_whole: 0, annotation_against_row: 0, annotation_against_row_at_end: 0,
    });
  });
  it('the hash is twelve hex digits and moves with the plan, never with the order rows were read in', () => {
    expect(plan.hash).toMatch(/^[0-9a-f]{12}$/);
    expect(report({ ...fixture, anchors: [...fixture.anchors].reverse(), series: [...fixture.series].reverse() }).hash).toBe(plan.hash);
    const moved = { ...fixture, anchors: fixture.anchors.map((a) => (a.series_id === 'a-series' && a.episode === 2 ? { ...a, continue_chapter: 8 } : a)) };
    expect(report(moved).hash).not.toBe(plan.hash);
  });
});

describe('healerMoves', () => {
  const c = (chapter: number | null, kind: string | null, note: string | null): ContinueCols => ({ continue_chapter: chapter, continue_kind: kind, continue_note: note, continue_source: 'healer' });
  it('a point gained, a value read as a number, a kind and a note', () => {
    expect(healerMoves(c(null, null, null), 'write', c(5, 'walk', 'x'))).toEqual(['gains']);
    expect(healerMoves(c('5' as unknown as number, 'walk', null), 'write', c(5, 'open', 'Ch 5 partially adapted'))).toEqual(['kind', 'note']);
  });
});

describe('dryContinuesReport: the two files', () => {
  const plan = report(fixture);
  const { json, md } = dryContinuesReport(plan);
  it('byte-identical on a second call, and from a plan made again', () => {
    expect(dryContinuesReport(plan)).toEqual({ json, md });
    expect(dryContinuesReport(report(fixture))).toEqual({ json, md });
  });
  it('the JSON is the whole plan, the hash and the counts in it', () => {
    expect(JSON.parse(json)).toEqual(JSON.parse(JSON.stringify(plan)));
    expect(json.endsWith('}\n')).toBe(true);
  });
  it('the page: the counts first, then each kind as a table; a pipe in a note is escaped', () => {
    expect(md.split('\n').slice(0, 12)).toEqual([
      '# Continue points and notes that would move', '',
      'The dry run of RM78 step 4 piece 6: every continue point and note the coverage healer would write, every hand-set point read against the rule (`RULES.md` line 12), every row a rule would put right where two neighboring episodes share a chapter (line 22), and every chapter an annotation and its row disagree on (T28). Nothing was written to the database.', '',
      `- Plan: \`${plan.hash}\``, '- Scope: every series', '- Made by: `scripts/ingest/dry-continues.ts`; every row is in `dry-continues.json`', '',
      '## Counts', '', '| What | Rows |', '|---|---|',
    ]);
    expect(md).toContain('| Hand-set points | 3 |');
    expect(md).toContain('| Of them, notes that would change | 1 |');
    expect(md).toContain('## Hand-set points equal to the rule, released (1)');
    expect(md).toContain('| a-series | 1 | 4 [walk] "by hand" | cleared (the display derives END + 1) |');
    expect(md).toContain('| a-series | 2 | 9 [walk] "by hand" | 7 [default] (END + 1, not stored) |');
    expect(md).toContain('| c-loose | 2 | 7 [walk] | not walked: a loose series (A40) |');
    expect(md).toContain('| b-series | 3 | old \\| words | Ch 9 partially adapted |');
    expect(md).toContain('## Rows that would gain a point (0)\n\nNone.');
    expect(md).not.toMatch(/more in `dry-continues.json`/);
    expect(md).not.toMatch(/\d{4}-\d{2}-\d{2}T/); // no timestamp
  });
  it('past 40 rows of a kind: the first 40, and a line saying how many more are in the JSON', () => {
    const n = REPORT_ROWS + 7;
    const big: WalkInput = {
      ...fixture, series: [seriesRow('many')],
      anchors: Array.from({ length: n }, (_, i) => anchor('many', i + 1, 3 * i + 1, 3 * i + 3, `${3 * i + 1}-${3 * i + 3}`, { continue_chapter: 3 * i + 9, continue_kind: 'walk', continue_note: 'by hand', continue_source: 'manual' })),
    };
    const p = report(big);
    expect(p.counts.differs).toBe(n);
    const page = dryContinuesReport(p).md;
    const section = page.split('## Hand-set points differing from the rule')[1].split('\n## ')[0];
    expect(section.split('\n').filter((l) => l.startsWith('| many |'))).toHaveLength(REPORT_ROWS);
    expect(section).toContain('\n7 more in `dry-continues.json`.\n');
    expect(JSON.parse(dryContinuesReport(p).json).release).toHaveLength(n);
  });
  it('a scope is named in both files and the printed lines', () => {
    const p = report(fixture, ['b-series', 'a-series']);
    expect(p.scope).toEqual(['a-series', 'b-series']);
    expect(dryContinuesReport(p).md).toContain('- Scope: the series a-series, b-series');
    expect(dryContinuesSummary(p)[0]).toBe(`[dry-continues] plan ${p.hash} (the series a-series, b-series)`);
  });
});

describe('readDryContinuesArgs: --out and --series, nothing else', () => {
  it('the defaults, and the two flags', () => {
    expect(readDryContinuesArgs([])).toEqual({ out: DRY_CONTINUES_OUT, series: null });
    expect(readDryContinuesArgs(['--series', 'naruto, bleach,naruto', '--out', '/tmp/x'])).toEqual({ out: '/tmp/x', series: ['bleach', 'naruto'] });
  });
  it('refuses --apply, any flag it does not know, by name, and a stray word', () => {
    expect(readDryContinuesArgs(['--apply'])).toEqual({ refused: expect.stringMatching(/^--apply is not a flag of this script .*has no apply mode$/) });
    expect(readDryContinuesArgs(['--dry-run'])).toEqual({ refused: expect.stringMatching(/^--dry-run is not a flag/) });
    expect(readDryContinuesArgs(['naruto'])).toEqual({ refused: expect.stringMatching(/^naruto: an unexpected word/) });
  });
  it('refuses a flag with no value', () => {
    expect(readDryContinuesArgs(['--out'])).toEqual({ refused: '--out needs a folder' });
    expect(readDryContinuesArgs(['--series', '--out', 'x'])).toEqual({ refused: '--series needs a comma-separated list of series ids' });
    expect(readDryContinuesArgs(['--series', ' , '])).toEqual({ refused: '--series needs a comma-separated list of series ids' });
  });
});

describe('the rows a rule would put right (RULES.md line 22, 2026-12-20; RM78 step 4 piece 5)', () => {
  let id = 0;
  const chapterRow = (series_id: string, episode: number, chapter: number, extent: WalkChapterRow['extent'], more: Partial<WalkChapterRow> = {}): WalkChapterRow =>
    ({ id: ++id, series_id, episode, watch_position: null, seq: chapter, work: null, volume: null, chapter, extent, pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: null, story_weight: null, placement: null, ...more });
  // d: ep 1 ends on 3 and ep 2 starts on 3, both stored whole; e: ep 1 ends on 5 whole, ep 2 holds a part of 5
  const shared: WalkInput = {
    ...fixture,
    series: [...fixture.series, seriesRow('e-series'), seriesRow('d-series')],
    anchors: [...fixture.anchors, anchor('e-series', 1, 1, 5, '1-5'), anchor('e-series', 2, 5, 8, '5-8'), anchor('d-series', 1, 1, 3, '1-3'), anchor('d-series', 2, 3, 6, '3-6')],
    chapterRows: groupChapterRows([
      chapterRow('e-series', 2, 5, 'partially_adapted'), chapterRow('e-series', 2, 6, 'whole'), chapterRow('e-series', 1, 4, 'whole'), chapterRow('e-series', 1, 5, 'whole'),
      chapterRow('d-series', 2, 3, 'whole'), chapterRow('d-series', 1, 3, 'shortened'), chapterRow('d-series', 1, 2, 'whole'),
    ]),
  };
  const plan = report(shared);
  const { json, md } = dryContinuesReport(plan);
  it('the rows, from the census\'s own function on the dry run\'s walk, sorted by series, episode, chapter', () => {
    expect(plan.neighbors_share_whole.map((r) => `${r.series_id} ${r.episode} ch ${r.chapter} ${r.extent} ${r.side} ep ${r.other_episode} ${r.other_says}`)).toEqual([
      'd-series 1 ch 3 shortened ends_on_it ep 2 whole', 'd-series 2 ch 3 whole starts_on_it ep 1 whole', 'e-series 1 ch 5 whole ends_on_it ep 2 part',
    ]);
    expect(plan.counts.neighbors_share_whole).toBe(3);
    expect(JSON.parse(json).neighbors_share_whole).toHaveLength(3);
  });
  it('the page: a count row and its own section, after the continue points', () => {
    expect(md).toContain('| Rows a rule would put right (line 22) | 3 |');
    const section = md.split('## Rows a rule would put right (line 22) (3)\n\n')[1];
    expect(section.split('\n').slice(0, 5)).toEqual([
      '| Series | Episode | Chapter | Stored | Side | The other side |', '|---|---|---|---|---|---|',
      '| d-series | 1 | 3 | shortened | ends on it | ep 2: whole |', '| d-series | 2 | 3 | whole | starts on it | ep 1: whole |', '| e-series | 1 | 5 | whole | ends on it | ep 2: part |',
    ]);
    expect(md.indexOf('## Hand-set kinds restamped (C6)')).toBeLessThan(md.indexOf('## Rows a rule would put right (line 22)'));
    expect(dryContinuesSummary(plan)[2]).toBe('  line 22: 3 rows a rule would put right (a whole row on a chapter two neighbors share)');
    expect(dryContinuesReport(report(fixture)).md).toContain('## Rows a rule would put right (line 22) (0)\n\nNone.');
  });
  it('the same bytes on a second run; the hash holds the rows, never the order they were read in', () => {
    expect(dryContinuesReport(report(shared))).toEqual({ json, md });
    const reread = { ...shared, chapterRows: groupChapterRows([...[...shared.chapterRows.values()].flatMap((m) => [...m.values()].flat())].reverse()) };
    expect(report(reread).hash).toBe(plan.hash);
    expect(dryContinuesPlan(planHealerContinues(shared, walkFromInput(shared)), planContinueReleases(shared, walkFromInput(shared)), null, { neighbors_share_whole: [...plan.neighbors_share_whole].reverse(), annotation_against_row: [] })).toEqual(plan);
    const parted = { ...shared, chapterRows: groupChapterRows([...shared.chapterRows.get('d-series')!.values()].flat().map((r) => (r.episode === 2 ? { ...r, extent: 'partially_adapted' as const } : r)).concat([...shared.chapterRows.get('e-series')!.values()].flat())) };
    expect(report(parted).hash).not.toBe(plan.hash);
    expect(report(parted).counts.neighbors_share_whole).toBe(2);
    const walked = walkFromInput(shared);
    const without = dryContinuesPlan(planHealerContinues(shared, walked), planContinueReleases(shared, walked), null, { neighbors_share_whole: plan.neighbors_share_whole.slice(1), annotation_against_row: [] });
    expect([without.healer, without.release]).toEqual([plan.healer, plan.release]);
    expect(without.hash).not.toBe(plan.hash); // the rows of line 22 alone move the hash
  });
  it('past 40 rows: the first 40, and how many more are in the JSON', () => {
    const n = REPORT_ROWS + 3;
    const many = { ...plan.neighbors_share_whole[0] };
    const rows = Array.from({ length: n }, (_, i) => ({ ...many, series_id: 'm', episode: i + 1 }));
    const p = dryContinuesPlan(planHealerContinues(fixture, walkFromInput(fixture)), planContinueReleases(fixture, walkFromInput(fixture)), null, { neighbors_share_whole: rows, annotation_against_row: [] });
    const page = dryContinuesReport(p).md.split('## Rows a rule would put right (line 22)')[1];
    expect(page.split('\n').filter((l) => l.startsWith('| m |'))).toHaveLength(REPORT_ROWS);
    expect(page).toContain('3 more in `dry-continues.json`.');
  });
});

describe('where an annotation and a row disagree (T28, 2026-12-20; RM78 step 4 piece 5)', () => {
  let id = 1000;
  const chapterRow = (series_id: string, episode: number, chapter: number, extent: WalkChapterRow['extent'], certainty: WalkChapterRow['certainty'] = 'researched'): WalkChapterRow =>
    ({ id: ++id, series_id, episode, watch_position: null, seq: chapter, work: null, volume: null, chapter, extent, pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: 'manual', source_kind: null, certainty, verdict: null, story_weight: null, placement: null });
  // g: ep 1's END 5 is annotated partial and its row says whole; ep 2 is annotated abridged over 7, its row a part
  const input: WalkInput = {
    ...fixture,
    series: [...fixture.series, seriesRow('g-series')],
    anchors: [...fixture.anchors, anchor('g-series', 1, 1, 5, '1-5'), anchor('g-series', 2, 6, 8, '6-8')],
    annotations: [{ series_id: 'g-series', episode: 2, kind: 'abridged', chapters: '7' }, { series_id: 'g-series', episode: 1, kind: 'partial', chapters: '5' }],
    chapterRows: groupChapterRows([chapterRow('g-series', 1, 4, 'whole'), chapterRow('g-series', 1, 5, 'whole', 'worked_out'), chapterRow('g-series', 2, 6, 'whole'), chapterRow('g-series', 2, 7, 'partially_adapted'), chapterRow('g-series', 2, 8, 'whole')]),
  };
  const plan = report(input);
  const { json, md } = dryContinuesReport(plan);
  it('the rows, from the census\'s own function on the dry run\'s input, sorted; the count and how many at an END', () => {
    expect(plan.annotation_against_row.map((r) => `${r.series_id} ${r.episode} ch ${r.chapter} ${r.annotation} ${r.says} ${r.where}`)).toEqual(['g-series 1 ch 5 partial whole at END', 'g-series 2 ch 7 abridged a part inside']);
    expect([plan.counts.annotation_against_row, plan.counts.annotation_against_row_at_end]).toEqual([2, 1]);
    expect(JSON.parse(json).annotation_against_row).toHaveLength(2);
  });
  it('the page: two count rows and its own section, after line 22\'s', () => {
    expect(md).toContain('| Where an annotation and a row disagree (T28) | 2 |\n| Of them, at the END | 1 |');
    const section = md.split('## Where an annotation and a row disagree (2)\n\n')[1];
    expect(section.split('\n').slice(0, 6)).toEqual([
      'At the END: 1.', '', '| Series | Episode | Chapter | Where | The annotation | The row |', '|---|---|---|---|---|---|',
      '| g-series | 1 | 5 | at END | partial | whole (whole, worked_out) |', '| g-series | 2 | 7 | inside | abridged | a part (partially_adapted, researched) |',
    ]);
    expect(md.indexOf('## Rows a rule would put right (line 22)')).toBeLessThan(md.indexOf('## Where an annotation and a row disagree'));
    expect(dryContinuesSummary(plan)[3]).toBe('  T28: 2 chapters an annotation and its row disagree on (1 at the END)');
    expect(dryContinuesReport(report(fixture)).md).toContain('## Where an annotation and a row disagree (0)\n\nNone.');
  });
  it('the same bytes on a second run and from annotations read in another order; the rows alone move the hash', () => {
    expect(dryContinuesReport(report({ ...input, annotations: [...input.annotations].reverse() }))).toEqual({ json, md });
    const walked = walkFromInput(input);
    const without = dryContinuesPlan(planHealerContinues(input, walked), planContinueReleases(input, walked), null, { ...lists(input, walked), annotation_against_row: plan.annotation_against_row.slice(1) });
    expect([without.healer, without.release, without.neighbors_share_whole]).toEqual([plan.healer, plan.release, plan.neighbors_share_whole]);
    expect(without.hash).not.toBe(plan.hash);
  });
});

// lib/dry-continues.ts — the dry run's plan and its two files (RM78 step 4 piece 6, 2026-12-20; RULES.md line 12): a
// small fixture walked by the repo's own code, the counts, the same bytes on a second call, the "more" line past 40
// rows, and the flags (no apply mode). No clock, no database.
import { describe, expect, it } from 'vitest';
import { walkFromInput } from './continues';
import { planContinueReleases, planHealerContinues, type ContinueCols } from './continue-plans';
import { dryContinuesPlan, dryContinuesReport, dryContinuesSummary, DRY_CONTINUES_OUT, healerMoves, readDryContinuesArgs, REPORT_ROWS } from './dry-continues';
import type { WalkAnchor, WalkInput, WalkSeriesRow } from './walk-input';

type Cont = Partial<Pick<WalkAnchor, 'continue_chapter' | 'continue_kind' | 'continue_note' | 'continue_source'>>;
const anchor = (series_id: string, episode: number, start: number, chapter: number, list: string, c: Cont = {}): WalkAnchor =>
  ({ series_id, episode, chapter, start_chapter: start, chapters_adapted: list, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'manual', ...c });
const seriesRow = (id: string, o: Partial<WalkSeriesRow> = {}): WalkSeriesRow => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: null, latest_known_chapters: null, ...o });
const report = (input: WalkInput, scope: string[] | null = null) => {
  const walked = walkFromInput(input, 'healer');
  return dryContinuesPlan(planHealerContinues(input, walked), planContinueReleases(input, walked), scope);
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
      healer_values_move: 1, healer_kinds_move: 1, healer_notes_move: 1, cleared: 2, cleared_not_walked: 1, gains: 0, restamped: 0,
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
      'The dry run of RM78 step 4 piece 6: every continue point and note the coverage healer would write, and every hand-set point read against the rule (`RULES.md` line 12). Nothing was written to the database.', '',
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

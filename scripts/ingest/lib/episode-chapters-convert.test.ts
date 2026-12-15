// RM78 step 2: the plain entries of the sentence turned into rows. Every shape of the design note's table of shapes
// (DESIGN §1) as a literal case, the places kept for a worded entry, the shared-chapter rule both ways, the numbers the
// column cannot hold, and the totals a second way on a made-up series of a dozen positions.
import { describe, expect, it } from 'vitest';
import {
  classesOf,
  convertSeries,
  exactChapter,
  exampleText,
  readList,
  sharedChapter,
  tally,
  type ConvertPosition,
  type Listing,
} from './episode-chapters-convert';

const one = (sentence: string | null, source = 'afg', episode = 1) => convertSeries('s', [{ episode, chapters_adapted: sentence, source }]);
const chaptersOf = (c: ReturnType<typeof convertSeries>) => c.rows.map((r) => [r.episode, r.seq, r.chapter, r.extent]);

describe('the shapes of DESIGN §1, one literal case each', () => {
  it('a bare chapter is one row, whole', () => {
    const c = one('3');
    expect(chaptersOf(c)).toEqual([[1, 1, 3, 'whole']]);
    expect(c.lists[0].leftOut).toBeNull();
  });

  it('a range is one row a chapter', () => {
    expect(chaptersOf(one('12-13'))).toEqual([[1, 1, 12, 'whole'], [1, 2, 13, 'whole']]);
    expect(chaptersOf(one('12–13'))).toEqual([[1, 1, 12, 'whole'], [1, 2, 13, 'whole']]);
  });

  it.each([
    ['a chapter and its pages', '25 (tail pages)', [1]],
    ['a chapter and its pages, worded', '28 (bulk: remaining pages)', [1]],
    ['a chapter and words', '32 (first half)', [1]],
    ['a range and words', '1-16 (Level Upper main story)', Array.from({ length: 16 }, (_, i) => i + 1)],
  ])('%s is left for step 3, its places kept: %s', (_name, sentence, seqs) => {
    const c = one(sentence);
    expect(c.rows).toEqual([]);
    expect(c.lists[0].leftOut).toBeNull();
    expect(c.lists[0].entries).toEqual([expect.objectContaining({ entry: sentence, shape: 'worded', leftOut: 'worded', seqs })]);
  });

  it.each([
    ['a chapter with words around it', '4 (most) + minor ch-5 pulls'],
    ['numbered by volume', 'v1 ch 3 (from the respawn)'],
    ['free prose', 'NOT adapted'],
    ['free prose', '+ ending of 53 grafted'],
    ['a word and a number', 'flashback 50-51'],
  ])('%s leaves its list out whole: %s', (_name, sentence) => {
    const c = one(`10, ${sentence}, 11`);
    expect(c.rows).toEqual([]);
    expect(c.lists[0]).toEqual(expect.objectContaining({ leftOut: 'no_span', culprit: sentence }));
    expect(c.lists[0].entries.every((e) => e.leftOut === 'in_list')).toBe(true);
  });
});

describe('places in the list (seq)', () => {
  it('a range of three is three rows, in order', () => {
    expect(chaptersOf(one('40-42'))).toEqual([[1, 1, 40, 'whole'], [1, 2, 41, 'whole'], [1, 3, 42, 'whole']]);
  });

  it('a worded entry in the middle keeps the later rows’ places', () => {
    const c = one('10, 11 (first half), 12-13');
    expect(chaptersOf(c)).toEqual([[1, 1, 10, 'whole'], [1, 3, 12, 'whole'], [1, 4, 13, 'whole']]);
    expect(c.lists[0].entries[1]).toEqual(expect.objectContaining({ shape: 'worded', seqs: [2], chapters: [11] }));
    const wide = one('10, 11-13 (main story), 14');
    expect(chaptersOf(wide)).toEqual([[1, 1, 10, 'whole'], [1, 5, 14, 'whole']]);
  });

  it('splits as allSegments does: a semicolon and a spaced dot separate, a comma inside parentheses does not', () => {
    expect(chaptersOf(one('1; 2 · 3'))).toEqual([[1, 1, 1, 'whole'], [1, 2, 2, 'whole'], [1, 3, 3, 'whole']]);
    const c = one('25 (pp 1-3, 7), 26');
    expect(c.lists[0].entries.map((e) => e.entry)).toEqual(['25 (pp 1-3, 7)', '26']);
    expect(chaptersOf(c)).toEqual([[1, 2, 26, 'whole']]);
  });
});

describe('numbers (P6: never a made-up number)', () => {
  it('a decimal chapter is a row of its own number', () => {
    expect(chaptersOf(one('10, 10.5, 11'))).toEqual([[1, 1, 10, 'whole'], [1, 2, 10.5, 'whole'], [1, 3, 11, 'whole']]);
  });

  it.each([
    ['a range with a decimal end', '10.5-12', 'decimal_range'],
    ['a range that runs backward', '13-12', 'backward_range'],
    ['a range too wide', '1-500', 'wide_range'],
    ['a chapter no number holds exactly', '12345678901234567890', 'inexact'],
  ])('%s leaves its list out: %s', (_name, entry, reason) => {
    const c = one(`9, ${entry}`);
    expect(c.rows).toEqual([]);
    expect(c.lists[0]).toEqual(expect.objectContaining({ leftOut: reason, culprit: entry }));
  });

  it('holds a number only where it reads back as written', () => {
    expect(exactChapter('012')).toBe(12);
    expect(exactChapter('12.50')).toBe(12.5);
    expect(exactChapter('545.5')).toBe(545.5);
    expect(exactChapter('9007199254740993')).toBeNull();
  });

  it('an empty and a null sentence are a list left out, with no entry', () => {
    for (const s of ['', '   ', null]) {
      const c = one(s);
      expect(c.rows).toEqual([]);
      expect(c.lists[0]).toEqual(expect.objectContaining({ leftOut: 'no_sentence', entries: [] }));
    }
  });
});

describe('who wrote it, and how sure', () => {
  it.each([
    ['afg', 'derived', 'anime_filler_guide'],
    ['afg-continua', 'derived', 'anime_filler_guide'],
    ['mu', 'derived', 'mangaupdates'],
    ['wiki', 'researched', 'a_fan_wiki'],
    ['manual', 'researched', null],
  ])('a %s row is %s, read from %s', (source, certainty, kind) => {
    expect(one('7', source).rows).toEqual([{
      series_id: 's', episode: 1, watch_position: null, seq: 1, work: null, volume: null, chapter: 7, extent: 'whole', pages_from: null, pages_to: null,
      reshown: false, first_episode: null, note: null, written_by: source, source_kind: kind, certainty, verdict: null,
    }]);
  });

  it('a writer outside the words leaves its list out', () => {
    expect(one('7', 'research').lists[0].leftOut).toBe('unknown_writer');
    expect(one('7', 'research').rows).toEqual([]);
  });
});

describe('the shared-chapter rule (the session’s, by principle)', () => {
  const series = (...ps: [number, string | null, string?][]): ConvertPosition[] => ps.map(([episode, s, source]) => ({ episode, chapters_adapted: s, source: source ?? 'afg' }));

  it('two positions in a row both listing a chapter: both rows partially_adapted, worked out', () => {
    const c = convertSeries('s', series([11, '11-12'], [12, '12-13']));
    expect(chaptersOf(c)).toEqual([[11, 1, 11, 'whole'], [11, 2, 12, 'partially_adapted'], [12, 1, 12, 'partially_adapted'], [12, 2, 13, 'whole']]);
    expect(c.rows.filter((r) => r.chapter === 12).map((r) => [r.certainty, r.source_kind])).toEqual([['worked_out', 'anime_filler_guide'], ['worked_out', 'anime_filler_guide']]);
    expect(c.held).toEqual([]);
  });

  it('positions apart: neither row is written, both held with the reason', () => {
    const c = convertSeries('s', series([11, '11-12'], [12, '20'], [13, '12-13']));
    expect(chaptersOf(c)).toEqual([[11, 1, 11, 'whole'], [12, 1, 20, 'whole'], [13, 2, 13, 'whole']]);
    expect(c.held).toEqual([
      { episode: 11, chapter: 12, seq: 2, entry: '11-12', reason: 'apart', with: [13] },
      { episode: 13, chapter: 12, seq: 1, entry: '12-13', reason: 'apart', with: [11] },
    ]);
  });

  it('a position with no sentence between them sets them apart', () => {
    const c = convertSeries('s', series([11, '12'], [12, null], [13, '12']));
    expect(c.rows).toEqual([]);
    expect(c.held.map((h) => h.reason)).toEqual(['apart', 'apart']);
  });

  it('reads a plain entry of a list left out: its neighbor’s row is still a part', () => {
    const c = convertSeries('s', series([11, '11-12'], [12, '12, NOT adapted']));
    expect(chaptersOf(c)).toEqual([[11, 1, 11, 'whole'], [11, 2, 12, 'partially_adapted']]);
  });

  it('one position listing a chapter twice: held', () => {
    const c = convertSeries('s', series([5, '12, 12']));
    expect(c.rows).toEqual([]);
    expect(c.held.map((h) => [h.seq, h.reason])).toEqual([[1, 'twice'], [2, 'twice']]);
  });

  it('is one function, read alone', () => {
    const l = (place: number, episode: number, chapter: number): Listing => ({ place, episode, chapter, seq: 1 });
    const a = l(0, 1, 5), b = l(1, 2, 5), c = l(2, 3, 5), d = l(4, 9, 6), e = l(6, 12, 6), f = l(7, 13, 8);
    const v = sharedChapter([a, b, c, d, e, f]);
    expect([a, b, c].map((x) => v.get(x))).toEqual([{ extent: 'partially_adapted' }, { extent: 'partially_adapted' }, { extent: 'partially_adapted' }]);
    expect(v.get(d)).toEqual({ held: 'apart', with: [12] });
    expect(v.get(e)).toEqual({ held: 'apart', with: [9] });
    expect(v.get(f)).toEqual({ extent: 'whole' });
  });
});

describe('the totals, a second way', () => {
  // a made-up series of a dozen positions, every class once
  const DOZEN: ConvertPosition[] = [
    { episode: 1, chapters_adapted: '1-2', source: 'afg' },
    { episode: 2, chapters_adapted: '2-3', source: 'afg' }, // 2 shared with ep 1: a part
    { episode: 3, chapters_adapted: '4, 5 (first half), 6', source: 'manual' },
    { episode: 4, chapters_adapted: null, source: 'afg' },
    { episode: 5, chapters_adapted: '7 · 8; 9', source: 'mu' },
    { episode: 6, chapters_adapted: 'v1 ch 3 (from the respawn), 10', source: 'manual' },
    { episode: 7, chapters_adapted: '10.5, 11-12 (Level Upper main story)', source: 'wiki' },
    { episode: 8, chapters_adapted: '13', source: 'afg-continua' },
    { episode: 9, chapters_adapted: '', source: 'afg' },
    { episode: 10, chapters_adapted: '13-14', source: 'afg' }, // 13 also ep 8, two positions apart: held
    { episode: 11, chapters_adapted: '15, 15', source: 'manual' }, // held twice
    { episode: 12, chapters_adapted: '16, 17-16', source: 'afg' }, // a backward range
  ];
  const conv = convertSeries('dozen', DOZEN);
  const t = tally([conv]);

  it('keeps every identity', () => {
    for (const c of t.checks) expect(c.ok, `${c.name}: ${c.left} vs ${c.right}`).toBe(true);
  });

  it('counts what it read, by hand', () => {
    expect(t.lists).toEqual({ read: 12, converted: 8, leftOut: { no_sentence: 2, unknown_writer: 0, no_span: 1, decimal_range: 0, backward_range: 1, wide_range: 0, inexact: 0 } });
    expect(t.entries).toEqual({ read: 18, plain: 15, worded: 2, other: 1, written: 8, writtenInPart: 1, heldWhole: 3, worded_kept: 2, inLeftOutList: 4 });
    expect(t.chapters).toEqual({ plainInConverted: 15, written: 11, held: { apart: 2, twice: 2 } });
    expect(t.rows).toEqual({
      total: 11,
      byExtent: { whole: 9, partially_adapted: 2 },
      byWriter: { afg: 5, manual: 2, mu: 3, wiki: 1 },
      byCertainty: { derived: 6, worked_out: 2, researched: 3 },
    });
    expect(t.shared).toEqual({ consecutive: 2, apart: 2, twice: 2 });
  });

  it('shows a miscount as a false identity', () => {
    const broken = { ...conv, rows: conv.rows.slice(1) };
    expect(tally([broken]).checks.filter((c) => !c.ok).map((c) => c.name)).toEqual(['chapters of plain entries in converted lists = rows + held']);
  });

  it('writes an example as "series, episode: the sentence → the rows"', () => {
    const at = (ep: number) => [conv.lists.find((l) => l.episode === ep)!, conv.rows.filter((r) => r.episode === ep), conv.held.filter((h) => h.episode === ep)] as const;
    expect(exampleText('dozen', ...at(2))).toBe('dozen, 2: 2-3 → #1 2 partially_adapted (worked_out) · #2 3 whole');
    expect(exampleText('dozen', ...at(3))).toBe('dozen, 3: 4, 5 (first half), 6 → #1 4 whole · #3 6 whole · #2 kept for step 3: 5 (first half)');
    expect(exampleText('dozen', ...at(4))).toBe('dozen, 4: null → nothing (no sentence)');
    expect(exampleText('dozen', ...at(10))).toBe('dozen, 10: 13-14 → #2 14 whole · #1 13 held: listed by two episodes apart (also ep 8)');
    expect(classesOf(...at(2))).toEqual(['two positions in a row list a chapter: partially_adapted']);
    expect(classesOf(...at(6))).toEqual(['left out: an entry whose chapters cannot be counted']);
    expect(classesOf(...at(5))).toEqual(['converted: every entry plain, every row whole']);
  });

  it('reads the list as readList does, position by position', () => {
    expect(readList(3, '4, 5 (first half), 6', 'manual')).toEqual(conv.lists[2]);
  });
});

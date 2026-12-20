// RM78 step 2, round 2: a list is written whole, or it waits whole for step 3 with one reason. Every shape of DESIGN
// §1's table as a literal case, each waiting reason in its order, the boundary case both ways, and the proof's
// identities made to fail by a deliberately wrong count.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  WAIT_ORDER,
  boundaryChapters,
  chaptersNamedAnywhere,
  namedAnywhereByHand,
  namedBy,
  onlyFillerBetween,
  classOf,
  convertSeries,
  exactChapter,
  exampleText,
  facingPair,
  plainPass,
  proof,
  readEntry,
  researchedEdge,
  spread,
  tally,
  type ConvertPosition,
  type SeriesConversion,
  type SeriesFacts,
  workNotStored,
} from './episode-chapters-convert';

type P = [episode: number, sentence: string | null, opts?: { source?: string; start?: number | null; end?: number | null }];
const pos = ([episode, sentence, o]: P): ConvertPosition => ({ episode, chapters_adapted: sentence, source: o?.source ?? 'afg', start_chapter: o?.start ?? null, chapter: o?.end ?? null });
/** every episode 1..n canon, unless typed otherwise */
const facts = (n = 40, types: Record<number, string> = {}, workNot = false): SeriesFacts => ({
  workNotStored: workNot,
  episodeTypes: new Map(Array.from({ length: n }, (_, i) => [i + 1, types[i + 1] ?? 'canon'])),
});
const conv = (ps: P[], f = facts()) => convertSeries('s', ps.map(pos), f);
const one = (sentence: string | null, o?: P[2], f = facts()) => conv([[1, sentence, o]], f);
const rowsOf = (c: SeriesConversion) => c.rows.map((r) => [r.episode, r.seq, r.chapter, r.extent]);
const waits = (c: SeriesConversion) => c.lists.map((l) => [l.episode, l.wait]);
const upTo = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** RM78 step 3 decision 1's table: a sentence, and every chapter 0 to 400 it names after the page list */
const PAGE_LISTS: [sentence: string, after: number[]][] = [
  ['16, 14 (p.21-24), 15 (p.10), 17 (p.1-2, 6-23, 33-37, 39-40)', [14, 15, 16, 17]],
  ['32 (pp.1-5, 9-29, 33-38), 33 (pp.1-26), 34 (pp.28-30), 35, 36 (pp.1-14)', [32, 33, 34, 35, 36]],
  ['91 (p1-2, 6-19), 92, 93', [91, 92, 93]],
  ['1 (graft: p25, 36, 44-65 — bulk of ch 1 backstory as flashback), 11', [1, 11]],
  ['169-171 + ch 172 pp 3-6 (the Shachi/Lin exchange at the shore)', upTo(169, 172)],
  ['56 (+start of 57; ch-55 recap; ch-60 bit)', [55, 56, 57, 60]],
  ['58 (last 5 pages), 59-60', [5, 58, 59, 60]],
  ['212 (pp. 2-10 of 18 — first-time pages)', [18, 212]],
  ['68, 69 (p.2, 4, 6-8, 10, 11), Kalego Gaiden 1', [1, 68, 69]],
];

describe('the shapes of DESIGN §1, one literal case each', () => {
  it('a bare chapter is one row, whole', () => {
    expect(rowsOf(one('3'))).toEqual([[1, 1, 3, 'whole']]);
  });
  it('a range is one row a chapter, in order', () => {
    expect(rowsOf(one('40-42'))).toEqual([[1, 1, 40, 'whole'], [1, 2, 41, 'whole'], [1, 3, 42, 'whole']]);
    expect(rowsOf(one('12 - 13'))).toEqual([[1, 1, 12, 'whole'], [1, 2, 13, 'whole']]);
  });
  it.each(['25 (tail pages)', '28 (bulk: remaining pages)', '32 (first half)', '1-16 (Level Upper main story)'])('1a a worded entry: the list waits whole, %s', (entry) => {
    const c = one(`10, ${entry}, 11`);
    expect(c.rows).toEqual([]);
    expect(c.lists[0]).toEqual(expect.objectContaining({ wait: 'worded_entry', why: entry }));
  });
  it('a worded entry with pages after a plain one: nothing of the list is written (no place is kept)', () => {
    expect(one('25 (pp 1-3, 7), 26').rows).toEqual([]);
  });
  it.each(['4 (most) + minor ch-5 pulls', 'v1 ch 3 (from the respawn)', 'NOT adapted', '+ ending of 53 grafted', 'flashback 50-51', '10.5-12', '13-12', '1-500'])(
    '1a an entry whose chapters cannot be counted: the list waits, %s', (entry) => {
      const c = one(`9, ${entry}`);
      expect(c.rows).toEqual([]);
      expect(c.lists[0].wait).toBe('uncountable_entry');
    });
  it('1a a worded entry is tried before an uncountable one', () => {
    expect(one('NOT adapted, 5 (first half)').lists[0].wait).toBe('worded_entry');
  });
});

describe('1b a number written oddly (never a zero stripped to make one, P6)', () => {
  it.each([
    ['a leading zero', '012'],
    ['the thousands comma, split at its comma', '1,044'],
    ['a trailing zero', '12.50'],
    ['an en dash', '12–13'],
    ['an em dash', '12—13'],
    ['a non-breaking space', '12 - 13'],
    ['a full-width digit', '１２'],
    ['two dots', '12.5.1'],
  ])('%s waits: %s', (_name, sentence) => {
    const c = one(sentence);
    expect(c.rows).toEqual([]);
    expect(c.lists[0].wait).toBe('odd_number');
  });
  it('holds a thousands comma of any shape outside parentheses, never page talk inside them', () => {
    expect(one('1,144').lists[0]).toEqual(expect.objectContaining({ wait: 'odd_number', why: 'a thousands comma' }));
    expect(one('1,144').rows).toEqual([]);
    expect(one('437 (p.1-2,7-end)').lists[0].wait).toBe('worded_entry');
    expect(rowsOf(one('1, 144'))).toEqual([[1, 1, 1, 'whole'], [1, 2, 144, 'whole']]);
    expect(waits(conv([[1, '1,144'], [2, '145']]))).toEqual([[1, 'odd_number'], [2, 'neighbor_uncountable']]);
  });
  it('reads a range of 400 chapters and refuses 401 (WIDEST_RANGE)', () => {
    expect(one('1-400').rows).toHaveLength(400);
    expect(one('1-401').lists[0]).toEqual(expect.objectContaining({ wait: 'uncountable_entry', why: '1-401 (a range of more than 400 chapters)' }));
  });
  it('trims a non-breaking space at an entry’s edge, as intended: the entry reads plain', () => {
    expect(rowsOf(one('12\u00a0, \u00a013'))).toEqual([[1, 1, 12, 'whole'], [1, 2, 13, 'whole']]);
  });
  it('refuses a leading zero outright', () => {
    expect(exactChapter('012')).toBeNull();
    expect(exactChapter('12.50')).toBeNull();
    expect(exactChapter('9007199254740993')).toBeNull();
    expect(exactChapter('545.5')).toBe(545.5);
    expect(exactChapter('0')).toBe(0);
  });
  it('chapter 0 and a decimal chapter are rows of their own number', () => {
    expect(rowsOf(one('0, 0.5, 1'))).toEqual([[1, 1, 0, 'whole'], [1, 2, 0.5, 'whole'], [1, 3, 1, 'whole']]);
  });
  it('an uncountable entry is tried before an odd one', () => {
    expect(one('012, NOT adapted').lists[0].wait).toBe('uncountable_entry');
  });
});

describe('1c a source not counted in chapters: which work its numbers count in is not stored', () => {
  it('waits on a novel series, whatever its list', () => {
    expect(one('3-4', undefined, facts(40, {}, true)).lists[0].wait).toBe('work_not_stored');
  });
  it('decides from the kind alone: a light novel waits with a manga attached or without; an unknown kind waits', () => {
    for (const kind of ['light_novel', 'web_novel', 'novel', 'visual_novel', 'original', null]) expect(workNotStored(kind), String(kind)).toBe(true);
  });
  it('a manga, manhwa, manhua, webtoon or doujinshi series converts', () => {
    for (const kind of ['manga', 'manhwa', 'manhua', 'webtoon', 'doujinshi']) {
      expect(workNotStored(kind), kind).toBe(false);
      expect(rowsOf(one('128-129', undefined, facts(40, {}, workNotStored(kind))))).toEqual([[1, 1, 128, 'whole'], [1, 2, 129, 'whole']]);
    }
  });
});

describe('1d a chapter outside its START to END', () => {
  it('waits on 12-130 typed for 12-13', () => {
    expect(one('12-130', { start: 12, end: 13 }).lists[0]).toEqual(expect.objectContaining({ wait: 'outside_start_end', why: '14 outside 12 to 13' }));
  });
  it('waits below START; a null START is no lower bound', () => {
    expect(one('11-13', { start: 12, end: 13 }).lists[0].wait).toBe('outside_start_end');
    expect(rowsOf(one('11-13', { start: null, end: 13 }))).toEqual([[1, 1, 11, 'whole'], [1, 2, 12, 'whole'], [1, 3, 13, 'whole']]);
  });
});

describe('1e a chapter listed twice', () => {
  it('waits, and its neighbor that lists it too waits under 1f', () => {
    const c = conv([[5, '12, 12'], [6, '12-13']]);
    expect(waits(c)).toEqual([[5, 'listed_twice'], [6, 'shared_chapter']]);
    expect(c.rows).toEqual([]);
  });
});

describe('1f and 2: a chapter two positions list', () => {
  it('2 the boundary case: back to back, A ends on it and B starts on it, both partially_adapted, worked out', () => {
    const c = conv([[11, '11-12', { end: 12 }], [12, '12-13', { start: 12 }]]);
    expect(rowsOf(c)).toEqual([[11, 1, 11, 'whole'], [11, 2, 12, 'partially_adapted'], [12, 1, 12, 'partially_adapted'], [12, 2, 13, 'whole']]);
    expect(c.rows.filter((r) => r.chapter === 12).map((r) => r.certainty)).toEqual(['worked_out', 'worked_out']);
    expect(c.rows.filter((r) => r.chapter !== 12).map((r) => r.certainty)).toEqual(['derived', 'derived']);
  });
  it('2 three in a row (places 0, 1, 3, a filler row with no sentence between): the boundary case on all three', () => {
    const c = conv([[1, '10-12', { end: 12 }], [2, '12', { start: 12, end: 12 }], [3, null], [4, '12-14', { start: null }]], facts(40, { 3: 'filler' }));
    expect(c.rows.filter((r) => r.chapter === 12).map((r) => [r.episode, r.extent])).toEqual([[1, 'partially_adapted'], [2, 'partially_adapted'], [4, 'partially_adapted']]);
    expect(waits(c)).toEqual([[1, null], [2, null], [3, 'no_sentence'], [4, null]]);
  });
  it('1f places 0, 1, 3 with a canon row between: every list that holds the chapter waits', () => {
    const c = conv([[1, '10-12'], [2, '12'], [3, null], [4, '12-14']]);
    expect(waits(c)).toEqual([[1, 'shared_chapter'], [2, 'shared_chapter'], [3, 'no_sentence'], [4, 'shared_chapter']]);
  });
  it('2 an episode-number gap with only filler between holds; with a canon episode between it breaks', () => {
    expect(rowsOf(conv([[11, '11-12', { end: 12 }], [14, '12-13', { start: 12 }]], facts(40, { 12: 'filler', 13: 'filler' })))).toHaveLength(4);
    expect(waits(conv([[11, '11-12'], [14, '12-13']], facts(40, { 12: 'filler', 13: 'canon' })))).toEqual([[11, 'shared_chapter'], [14, 'shared_chapter']]);
    expect(waits(conv([[11, '11-12'], [14, '12-13']], facts(40, { 12: 'filler', 13: 'mixed' })))).toEqual([[11, 'shared_chapter'], [14, 'shared_chapter']]);
  });
  it('2 an episode number the series does not hold breaks it: unknown is never filler', () => {
    const f: SeriesFacts = { workNotStored: false, episodeTypes: new Map([[11, 'canon'], [13, 'canon']]) };
    expect(waits(conv([[11, '11-12'], [13, '12-13']], f))).toEqual([[11, 'shared_chapter'], [13, 'shared_chapter']]);
  });
  it('1f an overlap of two chapters or more is never the boundary case', () => {
    expect(waits(conv([[1, '10-14'], [2, '12-16']]))).toEqual([[1, 'shared_chapter'], [2, 'shared_chapter']]);
  });
  it('1f a shared chapter that is not at both edges waits: A ends elsewhere', () => {
    expect(waits(conv([[1, '12, 15'], [2, '12-13']], facts()))).toEqual([[1, 'shared_chapter'], [2, 'shared_chapter']]);
  });
  it('1f plain beside a worded neighbor: the worded list waits under 1a, the plain one under 1f', () => {
    expect(waits(conv([[11, '11-12'], [12, '12 (rest), 13']]))).toEqual([[11, 'shared_chapter'], [12, 'worded_entry']]);
  });
  it('1f positions apart', () => {
    expect(waits(conv([[1, '11-12'], [2, '20'], [3, '12-13']]))).toEqual([[1, 'shared_chapter'], [2, null], [3, 'shared_chapter']]);
  });
  it('B: the stored positions must agree: ep 48 starting on 139 makes both wait', () => {
    expect(waits(conv([[47, '136-138', { start: 136, end: 138 }], [48, '138-141', { start: 139, end: 141 }]]))).toEqual([[47, 'shared_chapter'], [48, 'outside_start_end']]);
    expect(waits(conv([[47, '136-138', { start: 136, end: 140 }], [48, '138-141', { start: 138, end: 141 }]]))).toEqual([[47, 'shared_chapter'], [48, 'shared_chapter']]);
    expect(waits(conv([[47, '136-138', { start: 136, end: 138 }], [48, '138-141', { start: 138, end: 141 }]]))).toEqual([[47, null], [48, null]]);
    expect(waits(conv([[47, '136-138', { start: 136, end: 138 }], [48, '138-141', { start: null, end: 141 }]]))).toEqual([[47, null], [48, null]]);
  });
  it('B: the shared chapter must be B’s first listed (B holds it later, all else passing)', () => {
    expect(waits(conv([[1, '11-12', { end: 12 }], [2, '13, 12', { end: 13 }]]))).toEqual([[1, 'shared_chapter'], [2, 'shared_chapter']]);
  });
  it('B: last listed is not enough; it must be A’s highest (12, 10 then 10-11)', () => {
    expect(waits(conv([[1, '12, 10', { end: 10 }], [2, '10-11', { start: 10 }]]))).toEqual([[1, 'outside_start_end'], [2, 'shared_chapter']]);
  });
  it('B: a partner waiting for a reason that does not dispute the chapter leaves the other’s row as it is', () => {
    const c = conv([[11, '11-12', { end: 12 }], [12, '12-13, 14 (first half)', { start: 12 }]]);
    expect(waits(c)).toEqual([[11, null], [12, 'worded_entry']]);
    expect(rowsOf(c)).toEqual([[11, 1, 11, 'whole'], [11, 2, 12, 'partially_adapted']]);
  });
  it('2 is one function, read alone', () => {
    const s = (episode: number, chapters: number[], plain = true) => ({ episode, chapters, plainAt: new Set(plain ? chapters : []), first: chapters[0] ?? null, last: chapters[chapters.length - 1] ?? null, start: chapters[0] ?? null, end: chapters[chapters.length - 1] ?? null, names: new Set(chapters) });
    const types = facts().episodeTypes;
    expect([...boundaryChapters([s(1, [1, 2]), s(2, [2, 3])], types).keys()]).toEqual([2]);
    expect([...boundaryChapters([s(1, [1, 2]), s(2, [2, 3], false)], types).keys()]).toEqual([]);
    expect([...boundaryChapters([s(1, [1, 2]), s(2, [2]), s(3, [2, 3])], types).keys()]).toEqual([2]);
    expect([...boundaryChapters([s(1, [1, 2]), s(2, [2, 5]), s(3, [2, 3])], types).keys()]).toEqual([]);
  });
});

describe('the order of reasons, pair by pair: a list that meets both gets the earlier', () => {
  const lv = facts(40, {}, true);
  const cases: [string, string, () => SeriesConversion, number][] = [
    ['no_sentence', 'unknown_writer', () => one(null, { source: 'research' }), 1],
    ['unknown_writer', 'worded_entry', () => one('5 (half)', { source: 'research' }), 1],
    ['worded_entry', 'uncountable_entry', () => one('NOT adapted, 5 (first half)'), 1],
    ['uncountable_entry', 'odd_number', () => one('012, NOT adapted'), 1],
    ['odd_number', 'work_not_stored', () => one('012', undefined, lv), 1],
    ['work_not_stored', 'outside_start_end', () => one('12-130', { start: 12, end: 13 }, lv), 1],
    ['outside_start_end', 'listed_twice', () => one('14, 14', { end: 13 }), 1],
    ['listed_twice', 'shared_chapter', () => conv([[1, '12, 12'], [2, '12']]), 1],
    ['shared_chapter', 'neighbor_uncountable', () => conv([[1, 'NOT adapted'], [2, '5-6'], [3, '6-8']]), 2],
  ];
  it('covers every adjacent pair of WAIT_ORDER', () => {
    expect(cases.map(([a, b]) => [a, b])).toEqual(WAIT_ORDER.slice(0, -1).map((r, k) => [r, WAIT_ORDER[k + 1]]));
  });
  it.each(cases)('%s before %s', (earlier, _later, make, episode) => {
    expect(make().lists.find((l) => l.episode === episode)!.wait).toBe(earlier);
  });
});

describe('round 5: a chapter named far away by an entry that cannot be written (check 9’s 23)', () => {
  it.each([
    ['words after its parenthesis', '4 (most) + minor ch-5 pulls', '4'],
    ['a range broken by its words', '24 (2nd half)-28 + first pages of 29', '24'],
    ['two parentheses', '7 (part) (re-shown)', '7'],
    ['a leading zero, in a worded list', '012, 5 (half)', '12'],
    ['a range too wide to write', '1-500', '450'],
  ])('%s still names its chapter, and the far list waits: %s', (_name, far, near) => {
    const series: P[] = [[1, near], [5, '30'], [9, far]];
    const c = conv(series);
    expect(c.lists[0]).toEqual(expect.objectContaining({ wait: 'shared_chapter', partners: [9] }));
    const st = series.map((p) => ({ series_id: 's', ...pos(p) }));
    expect(proof(st, [c], new Map([['s', 'manga']])).checks.filter((k) => !k.ok).map((k) => k.name)).toEqual([]);
  });
  it('names by the leading span alone, as the plain pass does', () => {
    expect(namedBy('4 (most) + minor ch-5 pulls', readEntry('4 (most) + minor ch-5 pulls'))).toEqual([4]);
    expect(namedBy('v1 ch 3 (from the respawn)', readEntry('v1 ch 3 (from the respawn)'))).toEqual([]);
    expect(namedBy('12–13', readEntry('12–13'))).toEqual([]);
    expect(plainPass('4 (most) + minor ch-5 pulls').spans).toEqual([[4]]);
  });
});

describe('round 6: the greedy reading holds a list another sentence names anywhere', () => {
  // the real cases of the session's count: each a whole row that was not certain; canon episodes between, so neither
  // the boundary case nor the neighbor rule applies
  it.each([
    ['beastars: a letter-suffixed half', '65b, 66b, 67, 68a, 69b', 18, '68', 20],
    ['reborn 43: a tail named in the words', '99 (opens on the tail of 98)', 44, '98', 43],
    ['reborn 95: an opening after a plus', '168 (+ opening of 169)', 94, '169', 95],
    ['boruto 288: a start inside the words', '56 (+start of 57; ch-55 recap; ch-60 bit)', 287, '57', 288],
    ['fist-of-the-north-star 104: a graft', '126 (+ grafted 129)', 102, '129', 104],
    ['hayate 44: a cold-open gag', '68 (+ ch 100 cold-open gag only)', 17, '100', 44],
  ])('%s holds', (_name, far, farEp, near, nearEp) => {
    const c = conv([[farEp, far], [nearEp, near]]);
    expect(c.lists.find((l) => l.episode === nearEp)).toEqual(expect.objectContaining({ wait: 'shared_chapter', greedy: true, partners: [farEp] }));
    expect(c.rows.filter((r) => r.episode === nearEp)).toEqual([]);
  });

  // the false hits the same count met: each holds or converts, and why
  it.each([
    ['135-139 + vol-34 extended-ending pages', '137', 'holds', 'a range names its chapters'],
    ['135-139 + vol-34 extended-ending pages', '34', 'converts', 'vol- sets 34 aside'],
    ['52, 54, 56.5', '56', 'holds', 'a decimal names its integer part: safe'],
    ['45, 53, Kanna ch 12, 60', '12', 'holds', 'another work’s chapter after words: a false hit, held, safe'],
    ['126, Side Story 3', '3', 'holds', 'a side story’s number: a false hit, held, safe'],
    ['67-70 [+ ch149 graft]', '149', 'holds', 'inside brackets after words: a true naming'],
    ['61(1/2)', '1', 'converts', 'either side of a fraction is set aside'],
    ['61(1/2)', '61', 'holds', 'the chapter before the fraction is named'],
    ['212 (pp. 2-10 of 18 …)', '5', 'converts', 'a range after pp. is pages'],
    ['212 (pp. 2-10 of 18 …)', '18', 'holds', '“of 18” is not set aside: a false hit, held, safe'],
    ['26 (pt.1)', '1', 'holds', '“pt.” is not in the list: a false hit, held, safe'],
    ['100 (partial - selected 4-koma strips only)', '4', 'converts', 'a number before -koma is set aside'],
    ['300 (the duel) is animated in ep 114', '114', 'converts', 'a number after ep is an episode'],
    ['v1 ch 30 (from the respawn)', '1', 'converts', 'a v touching the number is a volume'],
    ['30 (2nd half)', '2', 'converts', 'a number before nd is an ordinal'],
  ])('%s beside %s: %s (%s)', (far, near, verdict) => {
    const c = conv([[1, far], [5, near]]);
    expect(c.lists[1].wait).toBe(verdict === 'holds' ? 'shared_chapter' : null);
  });

  it('never holds a list alone in its series', () => {
    expect(waits(one('12-13'))).toEqual([[1, null]]);
  });
  it('leaves the boundary case to boundaryChapters: the partner names it at its edge, the row is written', () => {
    const c = conv([[11, '11-12', { end: 12 }], [12, '12-13', { start: 12 }]]);
    expect(rowsOf(c).filter((r) => r[2] === 12)).toEqual([[11, 2, 12, 'partially_adapted'], [12, 1, 12, 'partially_adapted']]);
  });
  it('a third position far away naming the boundary chapter holds the list', () => {
    const c = conv([[11, '11-12', { end: 12 }], [12, '12-13', { start: 12 }], [20, '40 (+ a ch 12 flashback)']]);
    expect(waits(c)).toEqual([[11, 'shared_chapter'], [12, 'shared_chapter'], [20, 'worded_entry']]);
  });
  it('the proof reads it a second time by hand and stops on a whole row named anywhere', () => {
    const series: P[] = [[17, '68 (+ ch 100 cold-open gag only)'], [44, '100']];
    const st = series.map((p) => ({ series_id: 's', ...pos(p) }));
    const c = conv(series);
    expect(proof(st, [c], new Map([['s', 'manga']])).checks.every((k) => k.ok)).toBe(true);
    const forced = { ...c, lists: c.lists.map((l) => (l.episode === 44 ? { ...l, wait: null, greedy: undefined } : l)), rows: [{ ...one('100').rows[0], episode: 44 }] };
    const miss = proof(st, [forced], new Map([['s', 'manga']])).checks.filter((k) => !k.ok);
    expect(miss.map((k) => k.name)).toEqual(['whole rows whose chapter any other position’s sentence names anywhere = 0']);
    expect(miss[0].offenders).toEqual(['s, 44: 100 → #1 100 whole | ep 17: 68 (+ ch 100 cold-open gag only)']);
  });
  it('both readings agree, number by number, on every sentence above', () => {
    const sentences = ['65b, 66b, 67, 68a, 69b', '99 (opens on the tail of 98)', '56 (+start of 57; ch-55 recap; ch-60 bit)', '135-139 + vol-34 extended-ending pages', '52, 54, 56.5', '61(1/2)', '212 (pp. 2-10 of 18 …)', '100 (partial - selected 4-koma strips only)', '300 (the duel) is animated in ep 114', 'v1 ch 30 (from the respawn)', '30 (2nd half)', '12–13, 14—15', '20-18', '10.5-12', ...PAGE_LISTS.map(([sentence]) => sentence), '40 pp 1-5, 6', '7 (p.2 ~ 4, 9.5)', '157 (p.18-20, 158 p.1-3)', '157 (p.18-20, 158)', '10 (p.3-5, 11 pp. 2-4, 12 page 1)', '157 (1p 5)', '157 (_p 5)', '157 (ép 5)', '157 (1p 5, 9)'];
    for (const sentence of sentences) {
      const mine = chaptersNamedAnywhere(sentence);
      const st = [{ series_id: 's', episode: 1, chapters_adapted: sentence }];
      for (let ch = 0; ch <= 310; ch += 0.5) {
        const lists = [{ episode: 2, sentence: String(ch), wait: null, why: null, entries: [], writer: 'afg', partners: [] }];
        const rows = [{ ...one(String(ch)).rows[0] ?? one('1').rows[0], episode: 2, chapter: ch }];
        const byHand = !proof([...st, { series_id: 's', episode: 2, chapters_adapted: String(ch) }], [{ seriesId: 's', lists, rows }], new Map([['s', 'manga']])).checks.find((k) => k.name.startsWith('whole rows whose chapter any other'))!.ok;
        expect(byHand, `${sentence} @ ${ch}`).toBe(mine.has(ch));
      }
    }
    // The runner's clock is set far off: the case builds a proof for every half chapter to 310 under each sentence,
    // 767 ms alone, and it met the default five seconds three times on 2026-12-16 while other gates loaded the machine
    // (5,195 ms at a load of 52, 6,350 ms at 74, 6,937 ms at 145). What it claims is agreement, never a time (kit T109).
  }, 120_000);
});

describe('RM78 step 3, decision 1: a page list inside a parenthesis names no chapters', () => {
  const named = (has: (c: number) => boolean) => Array.from({ length: 401 }, (_, c) => c).filter(has);
  it.each(PAGE_LISTS)('%s names %j, by both readings', (sentence, after) => {
    expect(named((c) => chaptersNamedAnywhere(sentence).has(c))).toEqual(after);
    expect(named(namedAnywhereByHand(sentence))).toEqual(after);
  });
  it.each([
    ['40 pp 1-5, 6', [6, 40], 'a marker outside a parenthesis sets aside its own number, and no list follows'],
    ['7 (p.2 ~ 4, 9.5)', [7], 'a tilde joins the list; a decimal in it is a page too'],
    ['7 (p.2. 9)', [7, 9], 'a dot is not one of the list’s characters: the list has ended'],
    ['7 (p.2, ep 4, 9)', [7, 9], 'a letter ends the list; 4 is set aside after ep, and 9 is read as before'],
    // the blind read of 8abc272c: a number of the list followed by a page marker is a chapter and ends the list
    ['157 (p.18-20, 158 p.1-3)', [157, 158], 'a page marker after 158 makes it a chapter; 18-20 and 1-3 stay pages'],
    ['157 (p.18-20, 158)', [157], 'the rule’s accepted risk: a chapter in a page list with no marker after it is read as a page'],
    ['10 (p.3-5, 11 pp. 2-4, 12 page 1)', [10, 11, 12], 'each marker after a number ends the list, and the next marker opens one'],
    // and a marker glued to a letter of any script, a digit or an underscore is no marker (naming more holds more)
    ['157 (1p 5)', [1, 5, 157], 'a digit before p (the 1 is a number of its own, named as before)'],
    ['157 (_p 5)', [5, 157], 'an underscore before p'],
    ['157 (ép 5)', [5, 157], 'a letter outside ASCII before p'],
    ['157 (1p 5, 9)', [1, 5, 9, 157], 'no marker, so no page list'],
  ])('%s names %j (%s)', (sentence, after) => {
    expect(named((c) => chaptersNamedAnywhere(sentence).has(c))).toEqual(after);
    expect(named(namedAnywhereByHand(sentence))).toEqual(after);
  });
  // RM78 step 3, builder Y, decision 2: the plural volume words are set aside too, in both readings
  it.each([
    ['10, Volumes 2-3', [10]],
    ['10, volumes. 2-3', [10]],
    ['10, vols 4', [10]],
    ['10, vols. 4-5, 6', [6, 10]],
    ['10 (novel vol 2, volume 3)', [10]],
    ['10, xvols 4', [4, 10]], // a marker glued to a letter is no marker
  ])('%s names %j (the plural volume words, decision 2)', (sentence, after) => {
    expect(named((c) => chaptersNamedAnywhere(sentence).has(c))).toEqual(after);
    expect(named(namedAnywhereByHand(sentence))).toEqual(after);
  });
  it('the plural volume words agree in both readings, number by number, halves too', () => {
    for (const sentence of ['10, Volumes 2-3', '10, vols. 4-5, 6', '1 (vols 2.5), 3']) {
      const mine = chaptersNamedAnywhere(sentence);
      const byHand = namedAnywhereByHand(sentence);
      for (let ch = 0; ch <= 12; ch += 0.5) expect(byHand(ch), `${sentence} @ ${ch}`).toBe(mine.has(ch));
    }
  });
  it('a list named only by volumes in the plural converts (the volumes\' own list waits for its own reason)', () => {
    expect(waits(conv([[1, '2'], [5, '10, Volumes 2-3 (novel)']]))).toEqual([[1, null], [5, 'uncountable_entry']]);
  });

  // RM78 step 3, builder Y, decision 1: the same reading as places, each with where it stands
  it('gives each thing it names with its place: a number as written, a span with both ends, a backward span as two numbers', () => {
    const s = '157 (p.10-19), 158-159, 56.5, 20-18, 10.5-12';
    const { places } = chaptersNamedAnywhere(s);
    expect(places).toEqual([
      { kind: 'number', value: 157, from: 0, to: 3 },
      { kind: 'span', lo: 158, hi: 159, from: 15, to: 22 },
      { kind: 'number', value: 56.5, from: 24, to: 28 },
      { kind: 'number', value: 20, from: 30, to: 32 },
      { kind: 'number', value: 18, from: 33, to: 35 },
      { kind: 'span', lo: 10.5, hi: 12, from: 37, to: 44 },
    ]);
    for (const p of places) expect(s.slice(p.from, p.to)).toMatch(/^\d/);
    expect(places.map((p) => s.slice(p.from, p.to))).toEqual(['157', '158-159', '56.5', '20', '18', '10.5-12']);
  });
  it('places leave out what is set aside, and spaces at a dash stay inside a span', () => {
    const s = '12 – 14 (ep 3), 30 (2nd half), v2, 61(1/2), 4-koma';
    expect(chaptersNamedAnywhere(s).places.map((p) => s.slice(p.from, p.to))).toEqual(['12 – 14', '30', '61']);
    expect(chaptersNamedAnywhere(null).places).toEqual([]);
  });
  it('places name exactly what has names, on every sentence of the cases above', () => {
    const sentences = [...PAGE_LISTS.map(([s]) => s), '65b, 66b, 67, 68a, 69b', '52, 54, 56.5', '20-18', '10.5-12', '12–13, 14—15', '157 (p.18-20, 158 p.1-3)', '10, Volumes 2-3'];
    for (const s of sentences) {
      const { has, places } = chaptersNamedAnywhere(s);
      const byPlace = (c: number) => places.some((p) => (p.kind === 'number' ? c === p.value || c === Math.floor(p.value) : c >= Math.floor(p.lo) && c <= p.hi));
      for (let ch = 0; ch <= 400; ch += 0.5) expect(byPlace(ch), `${s} @ ${ch}`).toBe(has(ch));
    }
  });

  it('a list named only by a page list converts, and the proof agrees', () => {
    const series: P[] = [[8, '6'], [26, '16, 14 (p.21-24), 15 (p.10), 17 (p.1-2, 6-23, 33-37, 39-40)']];
    const c = conv(series);
    expect(waits(c)).toEqual([[8, null], [26, 'worded_entry']]);
    expect(rowsOf(c)).toEqual([[8, 1, 6, 'whole']]);
    const st = series.map((p) => ({ series_id: 's', ...pos(p) }));
    expect(proof(st, [c], new Map([['s', 'manga']])).checks.filter((k) => !k.ok)).toEqual([]);
  });

  // the 131 lists the greedy reading alone held on 2026-12-16 (fixtures/greedy-held-2026-12-16.jsonl, a byte copy of
  // docs/restructure/2026-12-16-rm78-step3/greedy-held.jsonl), each with the partner sentences that
  // held it; the expected answer was made by this code and then read line by line: every list that clears was held
  // only by numbers in a page list, and the 46 still held are held by a number outside one
  const lines = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  const held = lines('scripts/ingest/lib/fixtures/greedy-held-2026-12-16.jsonl') as { series_id: string; episode: number; sentence: string; partners: { sentence: string }[] }[];
  const expected = lines('scripts/ingest/lib/fixtures/greedy-held-2026-12-16.expected.jsonl') as { series_id: string; episode: number; sentence: string; held_before: number[]; held: number[] }[];
  it('reads every one of the 131 lists, in the fixture’s order; 85 clear, 46 stay held', () => {
    expect(held).toHaveLength(131);
    expect(expected.map((e) => [e.series_id, e.episode, e.sentence])).toEqual(held.map((h) => [h.series_id, h.episode, h.sentence]));
    expect(expected.filter((e) => e.held.length === 0)).toHaveLength(85);
  });
  it.each(held.map((h, n) => [`${h.series_id} ${h.episode}`, h, expected[n]] as const))('%s: held by the chapters the fixture names, by both readings', (_name, h, e) => {
    const chapters = plainPass(h.sentence).expanded!;
    expect(chapters.filter((c) => h.partners.some((p) => chaptersNamedAnywhere(p.sentence).has(c)))).toEqual(e.held);
    expect(chapters.filter((c) => h.partners.some((p) => namedAnywhereByHand(p.sentence)(c)))).toEqual(e.held);
    expect(e.held_before.length).toBeGreaterThan(0);
    expect(e.held.every((c) => e.held_before.includes(c))).toBe(true);
  });
});

describe('only filler between (fails closed)', () => {
  it('an episode whose type is not one of the three stored words blocks the boundary case and the neighbor', () => {
    expect(waits(conv([[11, '11-12', { end: 12 }], [13, '12-13', { start: 12 }]], facts(40, { 12: 'special' })))).toEqual([[11, 'shared_chapter'], [13, 'shared_chapter']]);
    expect(waits(conv([[1, 'NOT adapted'], [3, '12-13']], facts(40, { 2: 'recap' })))).toEqual([[1, 'uncountable_entry'], [3, null]]);
    expect(onlyFillerBetween(1, 3, new Map([[2, 'filler']]))).toBe(true);
    expect(onlyFillerBetween(1, 3, new Map([[2, 'Filler']]))).toBe(false);
  });
});

describe('its neighbor cannot be counted (last in the order)', () => {
  it('waits when the previous position waits for an uncountable entry, and when the next one is written oddly', () => {
    expect(waits(conv([[1, 'NOT adapted'], [2, '12-13']]))).toEqual([[1, 'uncountable_entry'], [2, 'neighbor_uncountable']]);
    expect(waits(conv([[1, '12-13'], [2, '014']]))).toEqual([[1, 'neighbor_uncountable'], [2, 'odd_number']]);
    expect(conv([[1, '12-13'], [2, '014']]).lists[0].why).toBe('ep 2: 014');
  });
  it('reads the neighbor’s entries, not its first reason: a worded and an uncountable entry together hide', () => {
    const c = conv([[3, '2 (tail), the rest of the arc'], [4, '5-6']]);
    expect(waits(c)).toEqual([[3, 'worded_entry'], [4, 'neighbor_uncountable']]);
    expect(c.rows).toEqual([]);
    // the round 4 case: since round 6 the greedy reading names ch-5 first, and the list is held one rule earlier
    expect(conv([[3, '2 (tail), 4 (most) + minor ch-5 pulls'], [4, '5-6']]).lists[1]).toEqual(expect.objectContaining({ wait: 'shared_chapter', greedy: true }));
    expect(waits(conv([[3, '2 (tail), 10.5-12 (most)'], [4, '13-14']]))).toEqual([[3, 'worded_entry'], [4, 'neighbor_uncountable']]);
  });
  it('reads past a filler episode between, and past a position with no sentence', () => {
    expect(waits(conv([[1, 'NOT adapted'], [3, '12-13']], facts(40, { 2: 'filler' })))).toEqual([[1, 'uncountable_entry'], [3, 'neighbor_uncountable']]);
    expect(waits(conv([[1, 'NOT adapted'], [2, null], [3, '12-13']], facts(40, { 2: 'filler' })))).toEqual([[1, 'uncountable_entry'], [2, 'no_sentence'], [3, 'neighbor_uncountable']]);
  });
  it('a canon episode between: the far list hides nothing, and the list converts', () => {
    expect(waits(conv([[1, 'NOT adapted'], [3, '12-13']]))).toEqual([[1, 'uncountable_entry'], [3, null]]);
    expect(waits(conv([[1, 'NOT adapted'], [2, null], [3, '12-13']]))).toEqual([[1, 'uncountable_entry'], [2, 'no_sentence'], [3, null]]);
  });
  it('a worded neighbor needs no such rule', () => {
    expect(waits(conv([[1, '5 (first half)'], [2, '12-13']]))).toEqual([[1, 'worded_entry'], [2, null]]);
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
    expect(one('7', { source }).rows).toEqual([{
      series_id: 's', episode: 1, watch_position: null, seq: 1, work: null, volume: null, chapter: 7, extent: 'whole', story_weight: null, pages_from: null, pages_to: null,
      reshown: false, first_episode: null, note: null, written_by: source, source_kind: kind, certainty, verdict: null,
    }]);
  });
  it('a writer outside the words waits; an empty and a null sentence wait as no sentence', () => {
    expect(one('7', { source: 'research' }).lists[0].wait).toBe('unknown_writer');
    for (const s of ['', '   ', null]) expect(one(s).lists[0]).toEqual(expect.objectContaining({ wait: 'no_sentence', entries: [] }));
  });
});

describe('the proof: the totals a second way, made to fail', () => {
  const DOZEN: P[] = [
    [1, '1-2', { end: 2 }], [2, '2-3', { start: 2 }], [3, '4, 5 (first half), 6', { source: 'manual' }], [4, null], [5, '7 · 8; 9', { source: 'mu' }],
    [60, 'v1 ch 30 (from the respawn), 10'], [7, '10.5, 11', { source: 'wiki' }], [8, '13'], [9, ''], [10, '13-14'], [11, '15, 15'], [12, '012'],
  ];
  const stored = DOZEN.map((p) => ({ series_id: 's', ...pos(p) }));
  const c = conv(DOZEN);
  const TYPES = new Map([['s', 'manga']]);
  const prove = (st: Parameters<typeof proof>[0], xs: SeriesConversion[], types: ReadonlyMap<string, string | null> = TYPES) => proof(st, xs, types);
  const ok = (x: ReturnType<typeof proof>) => x.checks.filter((k) => !k.ok).map((k) => k.name);

  it('counts the dozen by hand, and every identity holds', () => {
    const t = tally([c]);
    expect(waits(c)).toEqual([[1, null], [2, null], [3, 'worded_entry'], [4, 'no_sentence'], [5, null], [7, null], [8, 'shared_chapter'], [9, 'no_sentence'], [10, 'shared_chapter'], [11, 'listed_twice'], [12, 'odd_number'], [60, 'uncountable_entry']]);
    expect(t.lists.converted).toBe(4);
    expect(t.rows).toEqual({ total: 9, byExtent: { whole: 7, partially_adapted: 2 }, byWriter: { afg: 4, mu: 3, wiki: 2 }, byCertainty: { derived: 5, worked_out: 2, researched: 2 } });
    expect(t.boundary).toEqual({ lists: 2, rows: 2 });
    expect(ok(prove(stored, [c]))).toEqual([]);
    expect(prove(stored, [c]).figures).toEqual({ listsWithSentence: 10, entries: 17, plainEntries: 15 });
  });
  const edit = (episode: number, chapter: number, change: Partial<SeriesConversion['rows'][number]>) => ({ ...c, rows: c.rows.map((r) => (r.episode === episode && r.chapter === chapter ? { ...r, ...change } : r)) });
  it('D1 two rows in the wrong order, or a seq that skips, fail', () => {
    const swapped = { ...c, rows: c.rows.map((r) => (r.episode === 5 && r.chapter === 7 ? { ...r, chapter: 8 } : r.episode === 5 && r.chapter === 8 ? { ...r, chapter: 7 } : r)) };
    expect(ok(prove(stored, [swapped]))).toEqual(['converted lists whose rows are not the plain pass’s chapters in seq order, seq 1..n = 0']);
    expect(ok(prove(stored, [edit(5, 9, { seq: 5 })]))).toEqual(['converted lists whose rows are not the plain pass’s chapters in seq order, seq 1..n = 0']);
  });
  it('D2 a whole row on a chapter another position names fails', () => {
    // decision I: the forged row keeps its worked_out, so the provenance check fires beside the two
    expect(ok(prove(stored, [edit(1, 2, { extent: 'whole' })]))).toEqual(['whole rows whose chapter another position of the series names = 0', 'whole rows whose chapter any other position’s sentence names anywhere = 0', 'decision I: rows whose written_by, source_kind or certainty is not the position’s own by hand (worked_out exactly on a rule’s partially_adapted, few_pages or moved_scene row; on a first-round list on its partially_adapted row) = 0']);
  });
  it('D2 names its offenders: the row, and the other position with its sentence', () => {
    const miss = prove(stored, [edit(1, 2, { extent: 'whole' })]).checks.find((k) => k.name.startsWith('whole rows whose chapter another'))!;
    expect(miss.offenders).toEqual(['s, 1: 1-2 → #2 2 whole (worked_out) | ep 2: 2-3']);
    expect(prove(stored, [c]).checks.every((k) => k.offenders.length === 0)).toBe(true);
  });
  it('D3 a partially_adapted row inside its list, or one no neighbor shares, fails', () => {
    // decision I: the forged rows keep their derived, so the provenance check fires beside it
    expect(ok(prove(stored, [edit(5, 8, { extent: 'partially_adapted' })]))).toEqual(['partially_adapted rows not at an edge shared with the neighboring position = 0', 'decision I: rows whose written_by, source_kind or certainty is not the position’s own by hand (worked_out exactly on a rule’s partially_adapted, few_pages or moved_scene row; on a first-round list on its partially_adapted row) = 0']);
    expect(ok(prove(stored, [edit(5, 9, { extent: 'partially_adapted' })]))).toEqual(['partially_adapted rows not at an edge shared with the neighboring position = 0', 'decision I: rows whose written_by, source_kind or certainty is not the position’s own by hand (worked_out exactly on a rule’s partially_adapted, few_pages or moved_scene row; on a first-round list on its partially_adapted row) = 0']);
  });
  it('D4 a converted list of a series not counted in chapters fails', () => {
    expect(ok(prove(stored, [c], new Map([['s', 'light_novel']])))).toEqual(['converted lists of a series not counted in chapters = 0']);
  });
  it('D5 a converted list outside its stored START to END fails', () => {
    const moved = stored.map((p) => (p.episode === 5 ? { ...p, chapter: 8 } : p));
    expect(ok(prove(moved, [c]))).toEqual(['converted lists with a chapter outside their stored START to END = 0']);
  });
  it('a row dropped fails the row identities', () => {
    expect(ok(prove(stored, [{ ...c, rows: c.rows.slice(1) }]))).toEqual(['rows = the converted lists’ chapters (plain pass)', 'converted lists whose rows are not the plain pass’s chapters in seq order, seq 1..n = 0']);
  });
  it('a row on a waiting list fails', () => {
    expect(ok(prove(stored, [{ ...c, rows: [...c.rows, { ...c.rows[0], episode: 8 }] }]))).toEqual(expect.arrayContaining(['rows on a waiting list = 0']));
  });
  it('a position the converter never read fails', () => {
    expect(ok(prove([...stored, { series_id: 's', episode: 13, chapters_adapted: '20' }], [c]))).toEqual(expect.arrayContaining(['positions read = lists read']));
  });
  it('a worded list counted as converted fails', () => {
    const lists = c.lists.map((l) => (l.episode === 3 ? { ...l, wait: null } : l));
    expect(ok(prove(stored, [{ ...c, lists }]))).toEqual(['converted lists the plain pass does not read as plain = 0']);
  });
  it('an entry the converter lost fails', () => {
    const lists = c.lists.map((l) => (l.episode === 5 ? { ...l, entries: l.entries.slice(1) } : l));
    expect(ok(prove(stored, [{ ...c, lists }]))).toEqual(['converted lists the two passes split differently = 0']);
  });
  it('a waiting list split differently is listed and stops nothing; an entry of different text fails', () => {
    const lists = c.lists.map((l) => (l.episode === 60 ? { ...l, entries: l.entries.slice(1) } : l));
    const p = prove(stored, [{ ...c, lists }]);
    expect(ok(p)).toEqual([]);
    expect(p.splitDiffers).toEqual([{ seriesId: 's', episode: 60, sentence: 'v1 ch 30 (from the respawn), 10', plainPass: 2, converter: 1, converted: false }]);
    const typo = c.lists.map((l) => (l.episode === 3 ? { ...l, entries: l.entries.map((e, k) => (k === 0 ? { ...e, entry: '4 ' } : e)) } : l));
    expect(ok(prove(stored, [{ ...c, lists: typo }]))).toEqual(['entries agree, over the lists both passes split into as many entries']);
  });
  it('splits a real sentence the same way both passes do: no list differs on the dozen', () => {
    expect(prove(stored, [c]).splitDiffers).toEqual([]);
  });
  it('the plain pass splits by hand, as the stored form separates', () => {
    expect(plainPass('7 · 8; 9, 10 (pp 1, 2)')).toEqual({ entries: ['7', '8', '9', '10 (pp 1, 2)'], plain: 3, chapters: null, expanded: null, spans: [[7], [8], [9], [10]] });
    expect(plainPass('12 - 14, 15')).toEqual({ entries: ['12 - 14', '15'], plain: 2, chapters: 4, expanded: [12, 13, 14, 15], spans: [[12, 13, 14], [15]] });
  });
});

describe('examples', () => {
  it('spreads across a class: every k-th, never the first ten met', () => {
    const xs = Array.from({ length: 95 }, (_, i) => i);
    expect(spread(xs)).toEqual([0, 9, 18, 27, 36, 45, 54, 63, 72, 81]);
    expect(spread([1, 2, 3])).toEqual([1, 2, 3]);
  });
  it('writes "series, episode: the sentence → the rows", and names its class', () => {
    const c = conv([[11, '11-12', { end: 12 }], [12, '12-13', { start: 12 }], [13, '14 (first half)']]);
    const at = (ep: number) => [c.lists.find((l) => l.episode === ep)!, c.rows.filter((r) => r.episode === ep)] as const;
    const sentenceOf = (e: number) => c.lists.find((l) => l.episode === e)!.sentence;
    expect(exampleText('s', ...at(11), sentenceOf)).toBe('s, 11: 11-12 → #1 11 whole · #2 12 partially_adapted (worked_out) | ep 12: 12-13');
    const shared = conv([[1, '11-12'], [2, '12-13']]);
    expect(exampleText('s', shared.lists[0], [], (e) => shared.lists.find((l) => l.episode === e)!.sentence)).toBe('s, 1: 11-12 → waits (a chapter another position also lists: 12, also ep 2) | ep 2: 12-13');
    expect(tally([shared]).lists.waitingByWriter).toEqual({ afg: 2 });
    expect(exampleText('s', ...at(13))).toBe('s, 13: 14 (first half) → waits (a worded entry: 14 (first half))');
    expect(classOf(...at(11))).toBe('converted: a boundary chapter, partially_adapted');
    expect(classOf(...at(13))).toBe('waiting: a worded entry');
    expect(readEntry('12')).toEqual({ kind: 'plain', chapters: [12] });
  });
});

// RM78 step 3, RECORD.md "The 603 plain lists: measured, then ruled": the converter's second round. Each case is a
// real sentence of plain/SHAPES.md with its stored START, END and writer; the first round's answer is shown beside
// the second's, so each case fails before its rule and passes after it
describe('the second round (rules 27 to 33)', () => {
  const two = (ps: P[], f = facts(2000)) => convertSeries('s', ps.map(pos), f, 2);
  const at = (c: SeriesConversion, episode: number) => c.lists.find((l) => l.episode === episode)!;
  const rowsAt = (c: SeriesConversion, episode: number) => c.rows.filter((r) => r.episode === episode).map((r) => [r.chapter, r.extent, r.certainty]);
  const misses = (ps: P[], c: SeriesConversion) => proof(ps.map((p) => ({ series_id: 's', ...pos(p) })), [c], new Map([['s', 'manga']])).checks.filter((k) => !k.ok).map((k) => k.name);

  it('rule 31: a number a derived list names twice is one row, at the first place it stands (to-your-eternity 12)', () => {
    const series: P[] = [[12, '28, 28, 30-31', { start: 28, end: 31 }]];
    expect(waits(conv(series))).toEqual([[12, 'listed_twice']]);
    expect(rowsAt(two(series), 12)).toEqual([[28, 'whole', 'derived'], [30, 'whole', 'derived'], [31, 'whole', 'derived']]);
    expect(at(two(series), 12).second).toEqual({ first: 'listed_twice', read: true, rules: [31], sized: [] });
    expect(two([[3, '6-7, 6, 9-10', { start: 6, end: 10 }]]).rows.map((r) => [r.seq, r.chapter])).toEqual([[1, 6], [2, 7], [3, 9], [4, 10]]);
  });
  it('rule 31: a researched list that names a number twice waits as today', () => {
    expect(waits(two([[12, '28, 28, 30-31', { start: 28, end: 31, source: 'manual' }]]))).toEqual([[12, 'listed_twice']]);
  });
  it('rule 30: a derived row\'s stored START holds nothing back (a-couple-of-cuckoos 35, read alone)', () => {
    const series: P[] = [[35, '104-109', { start: 105, end: 109 }]];
    expect(waits(conv(series))).toEqual([[35, 'outside_start_end']]);
    expect(rowsAt(two(series), 35).map((r) => r[0])).toEqual([104, 105, 106, 107, 108, 109]);
    expect(at(two(series), 35).second!.rules).toEqual([30]);
  });
  it('rule 30: a decimal is a row and never fails a range test on a derived row (spy-x-family 39)', () => {
    const series: P[] = [[39, '61, 62.1, 62.2', { start: 61, end: 61 }]];
    expect(waits(conv(series))).toEqual([[39, 'outside_start_end']]);
    expect(rowsAt(two(series), 39)).toEqual([[61, 'whole', 'derived'], [62.1, 'whole', 'derived'], [62.2, 'whole', 'derived']]);
  });
  it('rule 30: on a researched row a decimal is inside when its whole part is; an integer outside still waits', () => {
    expect(waits(conv([[47, '61-64, 64.5', { start: 61, end: 64, source: 'manual' }]]))).toEqual([[47, 'outside_start_end']]);
    expect(rowsAt(two([[47, '61-64, 64.5', { start: 61, end: 64, source: 'manual' }]]), 47).map((r) => r[0])).toEqual([61, 62, 63, 64, 64.5]);
    expect(at(two([[47, '61-65', { start: 61, end: 64, source: 'manual' }]]), 47)).toEqual(expect.objectContaining({ wait: 'outside_researched_range', why: '65 outside 61 to 64' }));
    expect(at(two([[47, '61-64', { start: 62, end: 64, source: 'wiki' }]]), 47).wait).toBe('outside_researched_range');
  });
  it('rule 33: a derived chapter below the previous position\'s highest that no earlier position names waits, stray_unheld (rurouni-kenshin 3)', () => {
    const series: P[] = [[2, '3', { start: 3, end: 3 }], [3, '2, 4', { start: 4, end: 4 }]];
    expect(at(conv(series), 3).wait).toBe('outside_start_end');
    expect(at(two(series), 3)).toEqual(expect.objectContaining({ wait: 'stray_unheld', why: '2 below ep 2\'s 3, held by no earlier position', partners: [2] }));
  });
  it('rule 27: neighbors at facing edges sharing two chapters, partially_adapted in both, worked out (a-couple-of-cuckoos 34/35)', () => {
    const series: P[] = [[34, '100-105', { start: 100, end: 105 }], [35, '104-109', { start: 105, end: 109 }]];
    expect(waits(conv(series))).toEqual([[34, 'shared_chapter'], [35, 'outside_start_end']]);
    const c = two(series);
    expect(rowsAt(c, 34)).toEqual([[100, 'whole', 'derived'], [101, 'whole', 'derived'], [102, 'whole', 'derived'], [103, 'whole', 'derived'], [104, 'partially_adapted', 'worked_out'], [105, 'partially_adapted', 'worked_out']]);
    expect(rowsAt(c, 35).slice(0, 3)).toEqual([[104, 'partially_adapted', 'worked_out'], [105, 'partially_adapted', 'worked_out'], [106, 'whole', 'derived']]);
    expect(at(c, 34).second).toEqual({ first: 'shared_chapter', read: true, rules: [27], sized: [{ seq: 5, chapter: 104, rule: 27, partner: 35 }, { seq: 6, chapter: 105, rule: 27, partner: 35 }] });
    expect(at(c, 35).partners).toEqual([34]);
  });
  it('rule 27: identical neighbors, every chapter partially_adapted in both (detective-conan 1178/1179, researched)', () => {
    const series: P[] = [[1178, '1116-1118', { start: 1116, end: 1118, source: 'manual' }], [1179, '1116-1118', { start: 1116, end: 1118, source: 'manual' }]];
    expect(waits(conv(series))).toEqual([[1178, 'shared_chapter'], [1179, 'shared_chapter']]);
    expect(two(series).rows.map((r) => [r.episode, r.chapter, r.extent, r.certainty])).toEqual([1178, 1179].flatMap((e) => [1116, 1117, 1118].map((ch) => [e, ch, 'partially_adapted', 'worked_out'])));
  });
  it('rule 27: a chain of three, identical then facing (one-piece 685/686/687)', () => {
    const series: P[] = [[685, '749-750', { start: 749, end: 750 }], [686, '749-750', { start: 750, end: 750 }], [687, '750-751', { start: 750, end: 751 }]];
    expect(waits(conv(series))).toEqual([[685, 'shared_chapter'], [686, 'outside_start_end'], [687, 'shared_chapter']]);
    expect(two(series).rows.map((r) => [r.episode, r.chapter, r.extent])).toEqual([
      [685, 749, 'partially_adapted'], [685, 750, 'partially_adapted'], [686, 749, 'partially_adapted'], [686, 750, 'partially_adapted'], [687, 750, 'partially_adapted'], [687, 751, 'whole'],
    ]);
  });
  it('rule 27 and rule 30: the old boundary case on a derived row no longer asks for its START; with no only-filler test', () => {
    const disagree: P[] = [[47, '136-138', { start: 136, end: 138 }], [48, '138-141', { start: 139, end: 141 }]];
    expect(waits(conv(disagree))).toEqual([[47, 'shared_chapter'], [48, 'outside_start_end']]);
    expect(two(disagree).rows.filter((r) => r.chapter === 138).map((r) => [r.episode, r.extent])).toEqual([[47, 'partially_adapted'], [48, 'partially_adapted']]);
    const canonBetween: P[] = [[1, '10-12'], [2, '12'], [3, null], [4, '12-14']];
    expect(waits(conv(canonBetween))).toEqual([[1, 'shared_chapter'], [2, 'shared_chapter'], [3, 'no_sentence'], [4, 'shared_chapter']]);
    expect(two(canonBetween).rows.filter((r) => r.chapter === 12).map((r) => [r.episode, r.extent])).toEqual([[1, 'partially_adapted'], [2, 'partially_adapted'], [4, 'partially_adapted']]);
  });
  it('rule 27 on a researched row asks its stored START to END: a shared chapter outside it is not partially_adapted', () => {
    const c = two([[1, '10-12', { start: 10, end: 10, source: 'manual' }], [2, '12-14', { start: 12, end: 14, source: 'manual' }]]);
    expect(at(c, 1)).toEqual(expect.objectContaining({ wait: 'outside_researched_range', why: '12 outside 10 to 10' }));
    // decision F: the pair is sized only when the edge sits inside both researched ranges, so the later waits too
    expect(at(c, 2)).toEqual(expect.objectContaining({ wait: 'outside_researched_range', why: '12 outside 10 to 10 (ep 1, its rule 27 partner)', partners: [1] }));
    const blind = two([[1, '8-10', { start: 8, end: 11, source: 'manual' }], [3, '10-12', { start: 11, end: 12, source: 'manual' }]]);
    expect(conv([[1, '8-10', { start: 8, end: 11, source: 'manual' }], [3, '10-12', { start: 11, end: 12, source: 'manual' }]]).lists.map((l) => l.wait)).toEqual(['shared_chapter', 'outside_start_end']);
    expect(blind.lists.map((l) => [l.episode, l.wait])).toEqual([[1, 'outside_researched_range'], [3, 'outside_researched_range']]);
    expect(blind.rows).toEqual([]);
  });
  it('rule 28: a researched START leaves out a few pages of the chapter the previous position ends on (seven-deadly-sins 81/82, 36/37)', () => {
    const series: P[] = [[81, '274-277', { start: 274, end: 277, source: 'manual' }], [82, '277-280', { start: 278, end: 280, source: 'manual' }]];
    expect(waits(conv(series))).toEqual([[81, 'shared_chapter'], [82, 'outside_start_end']]);
    const c = two(series);
    expect(rowsAt(c, 81)).toEqual([274, 275, 276, 277].map((ch) => [ch, 'whole', 'researched']));
    expect(rowsAt(c, 82)).toEqual([[277, 'partially_adapted', 'worked_out'], [278, 'whole', 'researched'], [279, 'whole', 'researched'], [280, 'whole', 'researched']]);
    expect(at(c, 82).second!.sized).toEqual([{ seq: 1, chapter: 277, rule: 28, partner: 81 }]);
    expect(at(c, 81).second!.sized).toEqual([{ seq: 4, chapter: 277, rule: 28, partner: 82 }]);
    const sins: P[] = [[36, '127-130', { start: 127, end: 130, source: 'manual' }], [37, '130-131, 138-139', { start: 131, end: 139, source: 'manual' }]];
    expect(rowsAt(two(sins), 37)).toEqual([[130, 'partially_adapted', 'worked_out'], [131, 'whole', 'researched'], [138, 'whole', 'researched'], [139, 'whole', 'researched']]);
    expect(rowsAt(two(sins), 36).map((r) => r[1])).toEqual(['whole', 'whole', 'whole', 'whole']);
  });
  it('rule 28 turned around: a researched END leaves out a few pages of the chapter the next position starts on (zatch-bell 121/124)', () => {
    const series: P[] = [[121, '186-187', { start: 186, end: 186, source: 'manual' }], [122, null], [124, '187', { start: 187, end: 187, source: 'manual' }]];
    expect(waits(conv(series))).toEqual([[121, 'outside_start_end'], [122, 'no_sentence'], [124, 'shared_chapter']]);
    const c = two(series);
    expect(rowsAt(c, 121)).toEqual([[186, 'whole', 'researched'], [187, 'partially_adapted', 'worked_out']]);
    expect(rowsAt(c, 124)).toEqual([[187, 'whole', 'researched']]);
  });
  it('rule 28 asks the researched side only: a derived later row\'s START is no evidence', () => {
    expect(researchedEdge(pos([81, '274-277', { start: 274, end: 277, source: 'manual' }]), pos([82, '277-280', { start: 278, end: 280 }]), 277)).toBeNull();
    expect(researchedEdge(pos([81, '274-277', { start: 274, end: 277 }]), pos([82, '277-280', { start: 278, end: 280, source: 'wiki' }]), 277, [274, 275, 276, 277], [277, 278, 279, 280])).toBe('later');
    expect(researchedEdge(pos([121, '186-187', { start: 186, end: 186, source: 'wiki' }]), pos([124, '187', { start: 187, end: 187 }]), 187, [186, 187], [187])).toBe('earlier');
    // decision E: a derived neighbor agrees by listing the chapter at its facing edge, whatever its computed START
    expect(researchedEdge(pos([121, '186-187', { start: 186, end: 186, source: 'manual' }]), pos([124, '187', { start: 188, end: 188 }]), 187, [186, 187], [187])).toBe('earlier');
    expect(researchedEdge(pos([121, '186-187', { start: 186, end: 186, source: 'manual' }]), pos([124, '185, 187', { start: 188, end: 188 }]), 187, [186, 187], [185, 187])).toBeNull();
    expect(researchedEdge(pos([121, '186-187', { start: 186, end: 186, source: 'manual' }]), pos([124, '187', { start: 188, end: 188, source: 'manual' }]), 187, [186, 187], [187])).toBeNull();
  });
  it('decision E: manual 8-10 END 9 then afg 10-12 (its computed START 11): 10 a part in the manual list (few_pages until 2026-12-20), whole in the afg list', () => {
    const series: P[] = [[1, '8-10', { start: 8, end: 9, source: 'manual' }], [3, '10-12', { start: 11, end: 12 }]];
    expect(conv(series).lists.map((l) => l.wait)).toEqual(['outside_start_end', 'outside_start_end']);
    const c = two(series);
    expect(rowsAt(c, 1)).toEqual([[8, 'whole', 'researched'], [9, 'whole', 'researched'], [10, 'partially_adapted', 'worked_out']]);
    expect(rowsAt(c, 3)).toEqual([[10, 'whole', 'derived'], [11, 'whole', 'derived'], [12, 'whole', 'derived']]);
  });
  it('neighbors sharing three chapters or more, not identical, both wait (cardcaptor-sakura 70/71)', () => {
    const c = two([[70, '47-50', { start: 47, end: 50, source: 'manual' }], [71, '46-50', { start: 46, end: 50, source: 'manual' }]]);
    expect(c.lists.map((l) => [l.episode, l.wait, l.why])).toEqual([[70, 'overlap_three_or_more', '4 with ep 71: 47, 48, 49, 50'], [71, 'overlap_three_or_more', '4 with ep 70: 47, 48, 49, 50']]);
    expect(c.rows).toEqual([]);
  });
  it('a shared chapter a sentence with words names stays held as the first round held it', () => {
    const c = two([[11, '11-12', { start: 12, end: 12 }], [12, '12-13, 14 (first half)', { start: 12 }]]);
    expect(at(c, 11)).toEqual(expect.objectContaining({ wait: 'shared_chapter', why: '12, named with words in ep 12', partners: [12] }));
    const held = conv([[11, '11-12', { start: 11 }], [13, '12-13, 14 (first half)']]);
    expect(at(two([[11, '11-12', { start: 11 }], [13, '12-13, 14 (first half)']]), 11)).toEqual({ ...at(held, 11), second: { first: 'shared_chapter', read: true, rules: [], sized: [] } });
  });
  it('rule 29: a stray chapter an earlier list holds is a moved scene in the later; the earlier keeps it as its own rules give it (a-couple-of-cuckoos 35/36)', () => {
    const series: P[] = [[35, '104-109', { start: 105, end: 109 }], [36, '108, 110-112', { start: 110, end: 112 }]];
    expect(waits(conv(series))).toEqual([[35, 'outside_start_end'], [36, 'outside_start_end']]);
    const c = two(series);
    expect(rowsAt(c, 36)).toEqual([[108, 'moved_scene', 'worked_out'], [110, 'whole', 'derived'], [111, 'whole', 'derived'], [112, 'whole', 'derived']]);
    expect(rowsAt(c, 35).map((r) => r[1])).toEqual(['whole', 'whole', 'whole', 'whole', 'whole', 'whole']);
    expect(at(c, 35).second!.sized).toEqual([{ seq: 1, chapter: 104, rule: 30, partner: null }, { seq: 5, chapter: 108, rule: 29, partner: 36 }]);
  });
  // the fix round, decision A (2026-12-16): facing edges are judged with the later list's strays and the earlier's
  // unshared decimals set aside, on the shared chapters at the earlier's END
  it('decision A: a stray below the later list\'s run does not break the seam (one-piece 316/320: 435 partially_adapted, 358 a moved scene)', () => {
    const op: P[] = [[256, '358, 366', { start: 366, end: 366 }], [316, '433-435', { start: 433, end: 435 }], [320, '358, 435', { start: 435, end: 435 }]];
    expect(at(conv(op), 320).wait).toBe('outside_start_end');
    expect(at(two(op), 320).second!.sized).toEqual([{ seq: 1, chapter: 358, rule: 29, partner: 256 }, { seq: 2, chapter: 435, rule: 27, partner: 316, gap: true }]); // canon 317 to 319 hold no sentence
    expect(rowsAt(two(op), 320).map((r) => r[1])).toEqual(['moved_scene', 'partially_adapted']);
    expect(rowsAt(two(op), 316).map((r) => r[1])).toEqual(['whole', 'whole', 'partially_adapted']);
    expect(facingPair([433, 434, 435], [358, 435])).toEqual({ shared: [435], edge: [435], identical: false, facing: true });
  });
  it('decision A: a shared stray below the edge is the later list\'s own, and the edge chapter faces (haikyu 11/12)', () => {
    const haikyu = two([[11, '25-27', { start: 25, end: 27 }], [12, '25, 27-30', { start: 27, end: 30 }]]);
    expect(rowsAt(haikyu, 12).map((r) => [r[0], r[1]])).toEqual([[25, 'moved_scene'], [27, 'partially_adapted'], [28, 'whole'], [29, 'whole'], [30, 'whole']]);
    expect(rowsAt(haikyu, 11).map((r) => r[1])).toEqual(['whole', 'whole', 'partially_adapted']);
    expect(facingPair([25, 26, 27], [25, 27, 28, 29, 30])).toEqual({ shared: [25, 27], edge: [27], identical: false, facing: true });
  });
  it('decision A: an unshared decimal after the earlier\'s END does not break it; a shared one stays on the edge (blue-exorcist 47/48, 69/70)', () => {
    const series: P[] = [[47, '61-64, 64.5', { start: 61, end: 64 }], [48, '64-66', { start: 64, end: 66 }]];
    expect(waits(conv(series))).toEqual([[47, 'outside_start_end'], [48, 'shared_chapter']]);
    const c = two(series);
    expect(rowsAt(c, 47).map((r) => [r[0], r[1]])).toEqual([[61, 'whole'], [62, 'whole'], [63, 'whole'], [64, 'partially_adapted'], [64.5, 'whole']]);
    expect(at(c, 47).second!.rules).toEqual([27, 29, 30]); // 29: the greedy reading of `64-66` names 64.5, a later mention
    expect(rowsAt(c, 48).map((r) => [r[0], r[1]])).toEqual([[64, 'partially_adapted'], [65, 'whole'], [66, 'whole']]);
    const decimal = two([[69, '115-116, 116.1', { start: 115, end: 116 }], [70, '116.1, 117', { start: 117, end: 117 }]]);
    expect(decimal.rows.filter((r) => r.chapter === 116.1).map((r) => [r.episode, r.extent])).toEqual([[69, 'partially_adapted'], [70, 'partially_adapted']]);
  });
  it('decision A: neither rule 27 nor its edge is read wider than one or two chapters at the earlier\'s END', () => {
    expect(facingPair([104, 105, 106, 107, 108, 109], [108, 110, 111, 112]).facing).toBe(false); // a-couple-of-cuckoos 35/36: 108 is not the END
    expect(facingPair([8, 10], [8, 9]).facing).toBe(false); // cardcaptor-sakura 8/9: the earlier's own stray 10 is its highest
  });
  it('rule 29 and rule 33: the edge chapter faces, and the chapter below it no earlier list names waits (black-clover 38/39, hells-paradise 23/24)', () => {
    const bc = two([[38, '54, 56', { start: 54, end: 56 }], [39, '55-56', { start: 56, end: 56 }]]);
    expect(waits(conv([[38, '54, 56', { start: 54, end: 56 }], [39, '55-56', { start: 56, end: 56 }]]))).toEqual([[38, 'shared_chapter'], [39, 'outside_start_end']]);
    expect(waits(bc)).toEqual([[38, null], [39, 'stray_unheld']]);
    expect(rowsAt(bc, 38).map((r) => r[1])).toEqual(['whole', 'partially_adapted']);
    expect(at(two([[23, '82-85', { start: 82, end: 85 }], [24, '68-70, 85', { start: 85, end: 85 }]]), 24)).toEqual(expect.objectContaining({ wait: 'stray_unheld', why: '68 below ep 23\'s 85, held by no earlier position' }));
  });
  // the fix round, decision B (2026-12-16): an earlier list holds a chapter only inside its own run
  it('decision B: a researched earlier list\'s flash-forward outside its START to END holds nothing (seven-deadly-sins 53/61)', () => {
    const series: P[] = [[53, '197, 219, 225', { start: 197, end: 197, source: 'manual' }], [54, '198-201', { start: 198, end: 201 }], [61, '219-223', { start: 219, end: 223 }]];
    const c = two(series);
    expect(rowsAt(c, 61).map((r) => [r[0], r[1]])).toEqual([[219, 'whole'], [220, 'whole'], [221, 'whole'], [222, 'whole'], [223, 'whole']]);
    expect(at(c, 61).second!.sized).toEqual([{ seq: 1, chapter: 219, rule: 29, partner: 53 }]);
    expect(at(c, 53)).toEqual(expect.objectContaining({ wait: 'outside_researched_range', why: '219 outside 197 to 197' }));
    expect(misses(series, c)).toEqual([]);
  });
  it('decision B: a derived earlier list\'s own stray holds nothing; both stay what the unshared rule makes them (hells-paradise 12/13/14)', () => {
    const series: P[] = [[12, '35, 37-40', { start: 37, end: 40 }], [13, '36, 41-45', { start: 41, end: 45 }], [14, '35-36, 45, 47-48, 50', { start: 45, end: 50 }]];
    const c = two(series);
    expect(at(c, 14)).toEqual(expect.objectContaining({ wait: 'stray_unheld', why: '36 below ep 13\'s 45, held by no earlier position' }));
    expect(at(c, 13)).toEqual(expect.objectContaining({ wait: 'stray_unheld', why: '36 below ep 12\'s 40, held by no earlier position' }));
    // the chapter an earlier list holds in its run is still a moved scene: 35, which ep 12 lists first
    expect(waits(two([[12, '35, 37-40', { start: 35, end: 40 }], [13, '41-45', { start: 41, end: 45 }], [14, '35, 45, 47-48, 50', { start: 45, end: 50 }]]))).toEqual([[12, null], [13, null], [14, null]]);
    expect(rowsAt(two([[12, '35, 37-40', { start: 35, end: 40 }], [13, '41-45', { start: 41, end: 45 }], [14, '35, 45, 47-48, 50', { start: 45, end: 50 }]]), 14)[0]).toEqual([35, 'moved_scene', 'worked_out']);
  });
  it('a later position\'s stray mention never holds the earlier list, and an earlier stray never waits as stray_unheld', () => {
    expect(waits(two([[1, '10-12', { start: 10, end: 12 }], [2, '13-15', { start: 13, end: 15 }], [3, '11, 16', { start: 16, end: 16 }]]))).toEqual([[1, null], [2, null], [3, null]]);
  });
  it('decision C: the edge by rank, the largest k of 2 and 1 (the blind read\'s 10, 12 then 10, 12-13)', () => {
    expect(facingPair([10, 12], [10, 12, 13])).toEqual({ shared: [10, 12], edge: [10, 12], identical: false, facing: true });
    expect(facingPair([25, 26, 27], [25, 27, 28, 29, 30]).edge).toEqual([27]);
    expect(facingPair([100, 101, 102, 103, 104, 105], [104, 105, 106, 107, 108, 109]).edge).toEqual([104, 105]);
    expect(facingPair([433, 434, 435], [358, 435]).edge).toEqual([435]);
    expect(facingPair([61, 62, 63, 64, 64.5], [64, 65, 66]).edge).toEqual([64]);
    const series: P[] = [[1, '10, 12', { start: 10, end: 12 }], [3, '10, 12-13', { start: 12, end: 13 }]];
    expect(two(series).rows.map((r) => [r.episode, r.chapter, r.extent])).toEqual([[1, 10, 'partially_adapted'], [1, 12, 'partially_adapted'], [3, 10, 'partially_adapted'], [3, 12, 'partially_adapted'], [3, 13, 'whole']]);
  });
  it('decision D: a derived list with a whole-number chapter above its stored END waits before any rule sizes it', () => {
    const c = two([[1, '8-10', { start: 8, end: 9 }], [3, '10-12', { start: 10, end: 12 }]]);
    expect(at(c, 1)).toEqual(expect.objectContaining({ wait: 'outside_start_end', why: '10 outside 8 to 9' }));
    const d = two([[1, '5-7', { start: 5, end: 7 }], [3, '20-22', { start: 20, end: 22 }], [5, '5, 7', { start: 1, end: 6 }]]);
    expect(at(d, 5)).toEqual(expect.objectContaining({ wait: 'outside_start_end', why: '7 outside 1 to 6' }));
  });
  it('decision G: a filler row between two neighbors is skipped, and is never a position (the blind read\'s 8-10, filler 50, 10-12)', () => {
    const series: P[] = [[1, '8-10', { end: 10 }], [2, '50', { start: 50, end: 50 }], [3, '10-12', { start: 10, end: 12 }]];
    const f = facts(20, { 2: 'filler' });
    expect(convertSeries('s', series.map(pos), f, 1).lists.map((l) => l.wait)).toEqual([null, null, null]);
    const c = convertSeries('s', series.map(pos), f, 2);
    expect(c).toEqual(convertSeries('s', series.map(pos), f, 1));
    const later: P[] = [[1, '8-10', { start: 9, end: 10 }], [2, '50', { start: 50, end: 50 }], [3, '10-12', { start: 11, end: 12 }]];
    expect(convertSeries('s', later.map(pos), f, 2).rows.filter((r) => r.chapter === 10).map((r) => [r.episode, r.extent])).toEqual([[1, 'partially_adapted'], [3, 'partially_adapted']]);
    const named = convertSeries('s', [[1, '8-10', { start: 9, end: 10 }], [2, '10', { start: 10, end: 10 }], [3, '10-12', { start: 11, end: 12 }]].map((x) => pos(x as P)), f, 2);
    expect(named.lists.map((l) => [l.episode, l.wait, l.why])).toEqual([[1, 'shared_chapter', '10, named in filler ep 2'], [2, 'shared_chapter', '10, also ep 1, 3'], [3, 'shared_chapter', '10, named in filler ep 2']]);
  });
  it('reads only the first round\'s three reasons; every other list, and every converted one, is as the first round left it', () => {
    const series: P[] = [[1, '1-2', { end: 2 }], [2, '2-3', { start: 2 }], [3, '5 (first half)'], [4, 'NOT adapted'], [5, '9-10'], [7, '30, 30', { start: 30, end: 30 }]];
    const [a, b] = [conv(series), two(series)];
    expect(b.lists.filter((l) => !l.second)).toEqual(a.lists.filter((l) => l.episode !== 7));
    expect(b.rows.filter((r) => r.episode !== 7)).toEqual(a.rows);
    expect(at(b, 7).second!.first).toBe('listed_twice');
  });
  it('keeps the first round\'s outcome for a list whose own sentence is not plain, and beside a neighbor that cannot be counted', () => {
    const kept = two([[1, '7 · 8; 8', { start: 7, end: 8 }]]);
    expect(at(kept, 1)).toEqual(expect.objectContaining({ wait: 'listed_twice', second: { first: 'listed_twice', read: false, rules: [], sized: [] } }));
    const beside = two([[1, '10, 12-14', { start: 12, end: 14 }], [5, '4 (most) + minor ch-5 pulls']]);
    expect(at(conv([[1, '10, 12-14', { start: 12, end: 14 }], [5, '4 (most) + minor ch-5 pulls']]), 1).wait).toBe('outside_start_end');
    expect(at(beside, 1)).toEqual(expect.objectContaining({ wait: 'neighbor_uncountable', why: 'ep 5: 4 (most) + minor ch-5 pulls' }));
  });
});

describe('the second round\'s checks: the rules by hand, each made to fail', () => {
  const two = (ps: P[]) => convertSeries('s', ps.map(pos), facts(2000), 2);
  const stored = (ps: P[]) => ps.map((p) => ({ series_id: 's', ...pos(p) }));
  const misses = (ps: P[], c: SeriesConversion) => proof(stored(ps), [c], new Map([['s', 'manga']])).checks.filter((k) => !k.ok).map((k) => k.name.split(':')[0]);
  const setRow = (c: SeriesConversion, episode: number, chapter: number, extent: SeriesConversion['rows'][number]['extent']) => ({ ...c, rows: c.rows.map((r) => (r.episode === episode && r.chapter === chapter ? { ...r, extent } : r)) });
  const force = (c: SeriesConversion, episode: number, rows: [number, SeriesConversion['rows'][number]['extent']][], source = 'afg') => ({
    ...c,
    lists: c.lists.map((l) => (l.episode === episode ? { ...l, wait: null, why: null, second: { first: l.wait ?? 'shared_chapter', read: true, rules: [], sized: [] } } : l)),
    rows: [...c.rows, ...rows.map(([chapter, extent], k) => ({ ...one('1').rows[0], written_by: source as 'afg', episode, seq: k + 1, chapter, extent }))],
  } as SeriesConversion);
  const CASES: P[][] = [
    [[34, '100-105', { start: 100, end: 105 }], [35, '104-109', { start: 105, end: 109 }], [36, '108, 110-112', { start: 110, end: 112 }]],
    [[81, '274-277', { start: 274, end: 277, source: 'manual' }], [82, '277-280', { start: 278, end: 280, source: 'manual' }]],
    [[121, '186-187', { start: 186, end: 186, source: 'manual' }], [124, '187', { start: 187, end: 187, source: 'manual' }]],
    [[685, '749-750', { start: 749, end: 750 }], [686, '749-750', { start: 750, end: 750 }], [687, '750-751', { start: 750, end: 751 }]],
    [[256, '358, 366', { start: 366, end: 366 }], [316, '433-435', { start: 433, end: 435 }], [320, '358, 435', { start: 435, end: 435 }]],
    [[38, '54, 56', { start: 54, end: 56 }], [39, '55-56', { start: 56, end: 56 }]],
    [[47, '61-64, 64.5', { start: 61, end: 64 }], [48, '64-66', { start: 64, end: 66 }]],
    [[12, '28, 28, 30-31', { start: 28, end: 31 }], [13, '32', { start: 32, end: 32 }]],
    [[70, '47-50', { start: 47, end: 50, source: 'manual' }], [71, '46-50', { start: 46, end: 50, source: 'manual' }]],
  ];
  it.each(CASES.map((c) => [c.map((p) => p[0]).join('/'), c] as const))('every check holds on the second round of %s', (_name, ps) => {
    expect(misses(ps, two(ps))).toEqual([]);
  });
  it('rule 27: a facing chapter written whole fails', () => {
    expect(misses(CASES[0], setRow(two(CASES[0]), 34, 104, 'whole'))).toContain('rule 27 by hand');
  });
  // rule 28's row is a part since 2026-12-20 (few_pages retired, RM101), read under rule 27's count
  it('rule 28: its part written whole, or a part where no researched range leaves it out, fails', () => {
    expect(misses(CASES[1], setRow(two(CASES[1]), 82, 277, 'whole'))).toContain('rule 27 by hand');
    expect(misses(CASES[1], setRow(two(CASES[1]), 81, 277, 'partially_adapted'))).toContain('rule 27 by hand');
  });
  it('rule 29: a moved scene written whole, or a whole row of the earlier list written as a moved scene, fails', () => {
    expect(misses(CASES[0], setRow(two(CASES[0]), 36, 108, 'whole'))).toContain('rule 29 by hand');
    expect(misses(CASES[0], setRow(two(CASES[0]), 35, 108, 'moved_scene'))).toContain('rule 29 by hand');
  });
  it('the whole-row checks excuse the earlier list of a later stray and the untouched side of rule 28, and nothing else', () => {
    expect(misses(CASES[0], two(CASES[0]))).toEqual([]);
    expect(misses(CASES[1], two(CASES[1]))).toEqual([]);
    const moved = setRow(two(CASES[0]), 36, 108, 'whole');
    expect(proof(stored(CASES[0]), [moved], new Map([['s', 'manga']])).checks.filter((k) => !k.ok).map((k) => k.name)).toEqual(expect.arrayContaining([expect.stringMatching(/^second round: whole rows another position names plainly/), expect.stringMatching(/^second round: whole rows any other sentence/)]));
  });
  it('rule 31: two rows of one chapter fail, and a researched list naming a number twice', () => {
    const c = two(CASES[7]);
    expect(misses(CASES[7], { ...c, rows: [...c.rows, { ...c.rows[0], seq: 4 }] })).toContain('rule 31');
    const manual: P[] = [[12, '28, 28, 30-31', { start: 28, end: 31, source: 'manual' }]];
    expect(misses(manual, force(two(manual), 12, [[28, 'whole'], [30, 'whole'], [31, 'whole']], 'manual'))).toContain('rule 31');
  });
  it('rule 33: a stray no earlier list names, written whole, fails; two neighbors sharing four, converted, fail', () => {
    expect(misses(CASES[5], force(two(CASES[5]), 39, [[55, 'whole'], [56, 'moved_scene']]))).toContain('rule 33');
    const both = force(force(two(CASES[8]), 70, [[47, 'whole'], [48, 'whole'], [49, 'whole'], [50, 'whole']], 'manual'), 71, [[46, 'whole'], [47, 'moved_scene'], [48, 'moved_scene'], [49, 'moved_scene'], [50, 'moved_scene']], 'manual');
    expect(misses(CASES[8], both)).toContain('rule 33');
  });
  it('a second-round list converted beside a sentence with words fails', () => {
    const ps: P[] = [[11, '11-12', { start: 11, end: 11 }], [12, '12-13, 14 (first half)', { start: 12 }]];
    expect(misses(ps, force(two(ps), 11, [[11, 'whole'], [12, 'partially_adapted']]))).toContain('second-round lists converted with a chapter a sentence with words or a filler row names = 0');
  });
  it('rule 30: an integer above END on a derived row fails; a decimal there, or a researched few pages below START, does not', () => {
    const above: P[] = [[1, '10-12', { start: 10, end: 11 }]];
    expect(misses(above, force(two(above), 1, [[10, 'whole'], [11, 'whole'], [12, 'whole']]))).toContain('converted lists with a chapter outside their stored START to END (rule 30');
    expect(misses(CASES[6], two(CASES[6]))).toEqual([]);
    expect(misses(CASES[1], two(CASES[1]))).toEqual([]);
  });
});

// the second fix round, decision H: the first round's checks over first-round lists as they stood at 51f9f909, the
// second round's apart, the first round's rows held row for row, and each check made to fire by a forged fault
describe('decision H: each check fires on the fault it guards', () => {
  const f = facts(40);
  const types = (ff: SeriesFacts) => new Map([['s', ff.episodeTypes]]);
  const run = (ps: P[], ff = f) => ({ one: convertSeries('s', ps.map(pos), ff, 1), two: convertSeries('s', ps.map(pos), ff, 2) });
  const names = (ps: P[], c: SeriesConversion, first: SeriesConversion, ff = f) => proof(ps.map((p) => ({ series_id: 's', ...pos(p) })), [c], new Map([['s', 'manga']]), { first: [first], episodeTypes: types(ff) }).checks.filter((k) => !k.ok).map((k) => k.name);
  const row = (episode: number, seq: number, chapter: number, extent: SeriesConversion['rows'][number]['extent'] = 'whole', source = 'afg') => ({ ...one('1').rows[0], written_by: source as 'afg', certainty: (extent === 'whole' ? (source === 'afg' ? 'derived' : 'researched') : 'worked_out') as 'derived', episode, seq, chapter, extent });
  const converted = (c: SeriesConversion, episode: number, rows: ReturnType<typeof row>[], second = true): SeriesConversion => ({
    ...c,
    lists: c.lists.map((l) => (l.episode === episode ? { ...l, wait: null, why: null, greedy: undefined, second: second ? { first: l.wait ?? 'shared_chapter', read: true, rules: [], sized: [] } : undefined } : l)),
    rows: [...c.rows.filter((r) => r.episode !== episode), ...rows],
  });
  it('H1: a first-round list forged converted with 12 whole while a later plain list names 12 (the blind read\'s W)', () => {
    const ps: P[] = [[1, '10-12', { start: 10, end: 12 }], [3, '13', { start: 13, end: 13 }], [5, '12, 14', { start: 14, end: 14 }]];
    const { one: a, two: b } = run(ps);
    expect(names(ps, b, a)).toEqual([]);
    const forged = converted(b, 1, [row(1, 1, 10), row(1, 2, 11), row(1, 3, 12)], false);
    expect(names(ps, forged, a)).toEqual(expect.arrayContaining(['whole rows whose chapter another position of the series names = 0', 'whole rows whose chapter any other position’s sentence names anywhere = 0']));
  });
  it('H2: a first-round list whose rows the second round changed, or left waiting, fires the row-for-row check', () => {
    const ps: P[] = [[1, '1-2', { end: 2 }], [2, '2-3', { start: 2 }], [5, '9-10']];
    const { one: a, two: b } = run(ps);
    const moved = { ...b, rows: b.rows.map((r) => (r.episode === 5 && r.chapter === 10 ? { ...r, certainty: 'worked_out' as const } : r)) };
    expect(names(ps, moved, a).some((n) => n.startsWith('first-round lists whose rows the second round changed'))).toBe(true);
    const held = { ...b, lists: b.lists.map((l) => (l.episode === 5 ? { ...l, second: { first: 'shared_chapter' as const, read: true, rules: [], sized: [] } } : l)) };
    expect(names(ps, held, a).some((n) => n.startsWith('first-round lists whose rows the second round changed'))).toBe(true);
  });
  it('H3: a second-round whole row another position names plainly, with no excuse, fails alone', () => {
    const ps: P[] = [[11, '25-27', { start: 25, end: 27 }], [12, '25, 27-30', { start: 27, end: 30 }]];
    const { one: a, two: b } = run(ps);
    expect(names(ps, b, a)).toEqual([]);
    const forged = { ...b, rows: b.rows.map((r) => (r.episode === 12 && r.chapter === 25 ? { ...r, extent: 'whole' as const, certainty: 'derived' as const } : r)) };
    expect(names(ps, forged, a)).toEqual(expect.arrayContaining([expect.stringMatching(/^second round: whole rows another position names plainly/)]));
  });
  it('H4: rule 27 by rank: 10 written whole on the edge of 10, 12 then 10, 12-13 fires', () => {
    const ps: P[] = [[1, '10, 12', { start: 10, end: 12 }], [3, '10, 12-13', { start: 12, end: 13 }]];
    const { one: a, two: b } = run(ps);
    expect(names(ps, b, a)).toEqual([]);
    const forged = { ...b, rows: b.rows.map((r) => (r.episode === 1 && r.chapter === 10 ? { ...r, extent: 'whole' as const } : r)) };
    expect(names(ps, forged, a).some((n) => n.startsWith('rule 27 by hand'))).toBe(true);
  });
  it('the stray check: 20-22 then 5, 23 forged converted with 5 whole (the blind read\'s S)', () => {
    const ps: P[] = [[1, '20-22', { start: 20, end: 22 }], [3, '5, 23', { start: 23, end: 23 }]];
    const { one: a, two: b } = run(ps);
    expect(b.lists[1].wait).toBe('stray_unheld');
    expect(names(ps, converted(b, 3, [row(3, 1, 5), row(3, 2, 23)]), a).some((n) => n.startsWith('rule 33: second-round derived whole rows'))).toBe(true);
  });
  it('decision D: a derived list above its END forged converted fires the outside check', () => {
    const ps: P[] = [[1, '8-10', { start: 8, end: 9 }], [3, '10-12', { start: 10, end: 12 }]];
    const { one: a, two: b } = run(ps);
    expect(names(ps, b, a)).toEqual([]);
    expect(names(ps, converted(b, 1, [row(1, 1, 8), row(1, 2, 9), row(1, 3, 10, 'partially_adapted')]), a).some((n) => n.startsWith('converted lists with a chapter outside their stored START to END (rule 30'))).toBe(true);
  });
  it('decision F: the two manual lists forged converted fire the pair\'s range check', () => {
    const ps: P[] = [[1, '8-10', { start: 8, end: 11, source: 'manual' }], [3, '10-12', { start: 11, end: 12, source: 'manual' }]];
    const { one: a, two: b } = run(ps);
    const forged = converted(converted(b, 1, [row(1, 1, 8, 'whole', 'manual'), row(1, 2, 9, 'whole', 'manual'), row(1, 3, 10, 'partially_adapted', 'manual')]), 3, [row(3, 1, 10, 'partially_adapted', 'manual'), row(3, 2, 11, 'whole', 'manual'), row(3, 3, 12, 'whole', 'manual')]);
    expect(names(ps, forged, a).some((n) => n.startsWith('rule 27 and decision F'))).toBe(true);
  });
  it('decision G: a list a filler row names, forged converted, fires; the filler row between neighbors is skipped by hand too', () => {
    const ff = facts(20, { 2: 'filler' });
    const ps: P[] = [[1, '8-10', { start: 9, end: 10 }], [2, '10', { start: 10, end: 10 }], [3, '10-12', { start: 11, end: 12 }]];
    const { one: a, two: b } = run(ps, ff);
    expect(names(ps, b, a, ff)).toEqual([]);
    expect(names(ps, converted(b, 3, [row(3, 1, 10, 'partially_adapted'), row(3, 2, 11), row(3, 3, 12)]), a, ff).some((n) => n.startsWith('second-round lists converted with a chapter a sentence with words or a filler row'))).toBe(true);
    const skip: P[] = [[1, '8-10', { end: 10 }], [2, '50', { start: 50, end: 50 }], [3, '10-12', { start: 10, end: 12 }]];
    const r = run(skip, ff);
    expect(names(skip, r.two, r.one, ff)).toEqual([]);
  });

  // the blind read's fuzz, two seeds: every list the lib converts passes every check of the proof, and every
  // first-round list keeps its rows
  const fuzz = (seed0: number, n: number) => {
    let seed = seed0;
    const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const pick = <T,>(xs: T[]) => xs[Math.floor(rnd() * xs.length)];
    const missed: string[] = [];
    for (let t = 0; t < n; t++) {
      const ps: ConvertPosition[] = [];
      const ty: [number, string][] = [];
      let ep = 1, base = 1 + Math.floor(rnd() * 5);
      const count = 3 + Math.floor(rnd() * 3);
      for (let k = 0; k < count; k++) {
        ty.push([ep, pick(['canon', 'canon', 'filler', 'mixed'])]);
        const r = rnd();
        let s: string | null;
        let lo = base + Math.floor(rnd() * 3) - 1;
        const hi0 = lo + Math.floor(rnd() * 3);
        if (lo < 1) lo = 1;
        const hi = Math.max(lo, hi0);
        if (r < 0.1) s = null;
        else if (r < 0.15) s = `${lo} (tail pages)`;
        else {
          const parts = [lo === hi ? `${lo}` : `${lo}-${hi}`];
          if (rnd() < 0.25) parts.unshift(String(Math.max(1, lo - 1 - Math.floor(rnd() * 4))));
          if (rnd() < 0.15) parts.push(`${hi}.5`);
          if (rnd() < 0.05) parts.push(String(lo));
          s = parts.join(', ');
        }
        const src = pick(['afg', 'afg', 'manual', 'wiki']);
        const st = rnd() < 0.15 ? null : lo + pick([-1, 0, 0, 0, 1]);
        let en = rnd() < 0.1 ? null : hi + pick([-1, 0, 0, 0, 1]);
        if (en != null && st != null && en < st) en = st;
        ps.push({ episode: ep, chapters_adapted: s, source: src, start_chapter: st, chapter: en });
        if (rnd() < 0.3) { ep++; ty.push([ep, pick(['canon', 'filler'])]); }
        ep++;
        base = hi + pick([0, 0, 1, 1, -2]);
      }
      const ff = { workNotStored: false, episodeTypes: new Map(ty) };
      const a = convertSeries('s', ps, ff, 1), b = convertSeries('s', ps, ff, 2);
      const bad = proof(ps.map((p) => ({ series_id: 's', ...p })), [b], new Map([['s', 'manga']]), { first: [a], episodeTypes: new Map([['s', ff.episodeTypes]]) }).checks.filter((k) => !k.ok);
      if (bad.length) missed.push(`${bad.map((k) => k.name.slice(0, 60)).join(' | ')} :: ${ps.map((p) => `ep${p.episode}/${p.source}/${p.start_chapter}-${p.chapter}/[${p.chapters_adapted}]`).join(' ; ')} types ${JSON.stringify(ty)}`);
    }
    return missed;
  };
  it.each([[1], [7]])('the fuzz, seed %i, 2,000 series: every converted list passes every check', (seed) => {
    expect(fuzz(seed, 2000).slice(0, 5)).toEqual([]);
  }, 120_000);
});

// the third fix round, decisions I and J
describe('decision I: who wrote each row and how sure, by hand', () => {
  const f = facts(40);
  const PV = /^decision I: rows whose written_by/;
  const names = (ps: P[], c: SeriesConversion, first?: SeriesConversion) => proof(ps.map((p) => ({ series_id: 's', ...pos(p) })), [c], new Map([['s', 'manga']]), first ? { first: [first], episodeTypes: new Map([['s', f.episodeTypes]]) } : {}).checks.filter((k) => !k.ok).map((k) => k.name);
  const set = (c: SeriesConversion, episode: number, chapter: number, change: Partial<SeriesConversion['rows'][number]>) => ({ ...c, rows: c.rows.map((r) => (r.episode === episode && r.chapter === chapter ? { ...r, ...change } : r)) });
  // a second-round pair: 34 converts in the second round with 104 and 105 partially_adapted (rule 27)
  const ps: P[] = [[34, '100-105', { start: 100, end: 105 }], [35, '104-109', { start: 105, end: 109 }]];
  const one1 = convertSeries('s', ps.map(pos), f, 1), two2 = convertSeries('s', ps.map(pos), f, 2);
  it('holds on the real shapes, both rounds', () => {
    expect(names(ps, two2, one1)).toEqual([]);
  });
  it.each([
    ['a partially_adapted row marked derived', 34, 104, { certainty: 'derived' as const }],
    ['a whole row marked worked_out', 34, 101, { certainty: 'worked_out' as const }],
    ['an afg row marked manual', 34, 101, { written_by: 'manual' as const }],
    ['an afg row read from another place', 34, 101, { source_kind: 'a_fan_wiki' as const }],
  ])('a second-round list: %s fires it, and it alone', (_name, episode, chapter, change) => {
    expect(names(ps, set(two2, episode, chapter, change), one1)).toEqual([expect.stringMatching(PV)]);
  });
  it('a first-round list: its boundary row marked derived, or a whole row marked worked_out, fires it (alone, without the row-for-row check)', () => {
    const fr: P[] = [[11, '11-12', { end: 12 }], [12, '12-13', { start: 12 }]];
    const c = conv(fr);
    expect(names(fr, c)).toEqual([]);
    expect(names(fr, set(c, 11, 12, { certainty: 'derived' }))).toEqual([expect.stringMatching(PV)]);
    expect(names(fr, set(c, 11, 11, { certainty: 'worked_out' }))).toEqual([expect.stringMatching(PV)]);
    expect(names(fr, set(c, 12, 13, { written_by: 'wiki', certainty: 'researched', source_kind: 'a_fan_wiki' }))).toEqual([expect.stringMatching(PV)]);
  });
});

describe('decision J: the three redundant checks fire with the checks their labels name', () => {
  const f = facts(40);
  const names = (ps: P[], c: SeriesConversion) => proof(ps.map((p) => ({ series_id: 's', ...pos(p) })), [c], new Map([['s', 'manga']]), { episodeTypes: new Map([['s', f.episodeTypes]]) }).checks.filter((k) => !k.ok).map((k) => k.name.slice(0, 40));
  const ps: P[] = [[11, '25-27', { start: 25, end: 27 }], [12, '25, 27-30', { start: 27, end: 30 }]];
  const c = convertSeries('s', ps.map(pos), f, 2);
  it('an extra row: the rows count, held also by the order check', () => {
    const extra = { ...c, rows: [...c.rows, { ...c.rows.find((r) => r.episode === 12 && r.chapter === 30)!, seq: 6, chapter: 31 }] };
    expect(names(ps, extra)).toEqual(expect.arrayContaining(['second round: rows = its lists’ chapters', 'second round: lists whose rows are not t']));
  });
  it('a moved scene written whole: both whole-row checks, held also by rule 29 by hand', () => {
    const whole = { ...c, rows: c.rows.map((r) => (r.episode === 12 && r.chapter === 25 ? { ...r, extent: 'whole' as const, certainty: 'derived' as const } : r)) };
    expect(names(ps, whole)).toEqual(expect.arrayContaining(['second round: whole rows another positio', 'second round: whole rows any other sente', 'rule 29 by hand: second-round rows moved']));
  });
});

// C2 (amended 2026-09-07, then 2026-12-13: the point flows forward) — the coverage walk, proven on the rows that ruled it
// (batch 23 wave 1 + the consolidate), and on the rows Sean ruled on by hand on 2026-12-13 (at the foot).
import { describe, expect, it } from 'vitest';
import { annotationChapters, buildCoverage, healerLeftoverOffWalk, continueAgrees, continueNote, curatedStandsByRuling, formatNumbers, rowFacts, spanContributions, spanReadings, walkContinue, type CoverageAnchor, type CoverageIndex } from './coverage';

const canon = () => 'canon';
const row = (episode: number, chapter: number, start: number | null, span: string | null, extra: Partial<CoverageAnchor> = {}): CoverageAnchor => ({ episode, chapter, start_chapter: start, chapters_adapted: span, ...extra });

describe('spanContributions reads what a chapters_adapted record says per chapter', () => {
  it('bare chapters and ranges are whole; a page range or partial wording touches; scrap wording never finishes', () => {
    const m = spanContributions('41, 42, 43 (pp.1-15, 22-43)');
    expect(m.get(41)).toBe('whole'); expect(m.get(42)).toBe('whole'); expect(m.get(43)).toBe('part');
    expect(spanContributions('36-38').get(37)).toBe('whole');
    expect(spanContributions('19 (partial: Pluto\'s debut, ahead of the time warp)').get(19)).toBe('part');
    expect(spanContributions('66-77 (Round 8 complete)').get(70)).toBe('whole');
    expect(spanContributions('54 (pp.17-24, recap), 55 (pp.19-34), 56').get(54)).toBe('never');
    expect(spanContributions('123 (first half, relocated flashback), 130 (remainder)').get(123)).toBe('never');
    expect(spanContributions('15-17 (abduction motif condensed), 18 (opening)').get(16)).toBe('never');
  });
  it('T24 volume space: a bare volume is whole, units inside it touch', () => {
    const m = spanContributions('v10 ch 5-8, v11, v12 ch 1-2');
    expect(m.get(10)).toBe('part'); expect(m.get(11)).toBe('whole'); expect(m.get(12)).toBe('part');
  });
  it('annotationChapters expands ranges and ignores bonus units and page facts', () => {
    expect(annotationChapters('116-118')).toEqual([116, 117, 118]);
    expect(annotationChapters('B5, 84-85')).toEqual([84, 85]);
    expect(annotationChapters('43 (pp.16-21)')).toEqual([43]);
  });
});

describe('the walk — record-of-ragnarok (a skip inside the episode is a note; the open END)', () => {
  const rows = [
    row(17, 30, 29, '29 (pp.25-50), 30, 32 (pp.6-8, 30-32), 33 (pp.27-60)'),
    row(18, 34, 34, '31, 34 (pp.1-27)'),
    row(19, 36, 32, '32 (pp.1-5, 9-29, 33-38), 33 (pp.1-26), 34 (pp.28-30), 35, 36 (pp.1-14)'),
    row(20, 38, 36, '36 (pp.15-34), 37, 38'),
    row(21, 40, 39, '39, 40'),
    row(22, 43, 41, '41, 42, 43 (pp.1-15, 22-43)'),
    row(23, 45, 43, '43 (pp.16-21), 44, 45 (pp.1-12)'),
    row(24, 46, 45, '45 (pp.13-68), 46'),
  ];
  const index = buildCoverage(rows, [], canon);
  it('ep 18 plays 31 then 34: the skip of 32-33 is a note and the point stays forward, on the open 34 (pp.1-27)', () => {
    const w = walkContinue(rows[1], index, { finale: false });
    expect(w.value).toBe(34); expect(w.kind).toBe('open'); expect(w.stored).toBe(true);
    // 32 is first finished by ep 19's START; 33 is only ever touched (pages, eps 17 and 19), so it is never finished
    // and the note says so (2026-12-16: "partly adapted in ep N", ruled by Sean; it read "not adapted in later ep")
    expect(w.facts.skips).toEqual([{ chapter: 32, outcome: 'later', episodes: [19] }, { chapter: 33, outcome: 'partly', episodes: [17, 19] }]);
    expect(w.note).toBe('Skips ch 32, 33: 32 not adapted until ep 19; 33 partly adapted in ep 17, 19 · Ch 34 partially adapted');
  });
  it('ep 22 leaves ch 43 open (pp.16-21 are ep 23\'s): continue 43 (C1)', () => {
    const w = walkContinue(rows[5], index, { finale: false });
    expect(w.value).toBe(43); expect(w.kind).toBe('open'); expect(w.note).toBe('Ch 43 partially adapted');
  });
  it('ep 21 → 41 is END + 1: derived, nothing stored; the note is not needed', () => {
    const w = walkContinue(rows[4], index, { finale: false });
    expect(w.value).toBe(41); expect(w.kind).toBe('default'); expect(w.stored).toBe(false);
  });
  it('ep 17 → 31 (END 30; 32-33 only touched, ep 18 opens on 31)', () => {
    const w = walkContinue(rows[0], index, { finale: false });
    expect(w.value).toBe(31); expect(w.kind).toBe('default');
  });
  it('a hole an EARLIER episode made never pulls a later row back (the binge reader after ep 24 opens at 47)', () => {
    const early = [row(18, 34, 34, '31, 34'), row(24, 46, 45, '45, 46')];
    const w = walkContinue(early[1], buildCoverage(early, [], canon), { finale: false });
    expect(w.value).toBe(47); expect(w.facts.skips).toEqual([]);
  });
});

describe('the walk — eyeshield-21 (the walk over chapters earlier episodes finished; the next episode is never the note)', () => {
  const rows = [
    row(52, 110, 110, '110'),
    row(54, 109, 109, '109'),
    row(55, 113, 112, '112 (pp.20-24), 113'),
    row(56, 114, 114, '114'),
    row(57, 112, 111, '111 (pp.6-19), 112 (pp.5-19)'),
    row(58, 116, 116, '116'),
  ];
  const index = buildCoverage(rows, [{ episode: 58, kind: 'abridged', chapters: '116-118' }], canon);
  it('ep 54: 110 was ep 52, 111 is unread until ep 57 → 111; the note says what was stepped over, never the next episode', () => {
    const w = walkContinue(rows[1], index, { finale: false });
    expect(w.value).toBe(111); expect(w.kind).toBe('walk');
    expect(w.facts.steppedOver).toEqual({ chapters: [110], episodes: [52] });
    expect(w.note).toBe('Ch 110 previously adapted in ep 52');
  });
  it('ep 57: 113-114 were eps 55-56, 115 never → 115', () => {
    const w = walkContinue(rows[4], index, { finale: false });
    expect(w.value).toBe(115); expect(w.kind).toBe('walk');
    expect(w.note).toBe('Ch 113, 114 previously adapted in ep 55, 56');
  });
  it('ep 56: END + 1 = 115 is unread — nothing stored, nothing noted (the back-jump of ep 57 is its own row\'s)', () => {
    const w = walkContinue(rows[3], index, { finale: false });
    expect(w.value).toBe(115); expect(w.stored).toBe(false); expect(w.note).toBe('');
  });
  it('abridged finishes what the row lists: a later back-jump row walks over 116-118 (ep 58 abridged them)', () => {
    const rows2 = [row(58, 118, 116, '116-118 (abridged)'), row(59, 115, 115, '115')];
    const index2 = buildCoverage(rows2, [{ episode: 58, kind: 'abridged', chapters: '116-118' }], canon);
    const w = walkContinue(rows2[1], index2, { finale: false });
    expect(w.value).toBe(119); expect(w.kind).toBe('walk'); expect(w.facts.steppedOver).toEqual({ chapters: [116, 117, 118], episodes: [58] });
  });
});

describe('the reader on the shapes stored data actually has', () => {
  it('a block-level abridged annotation copied onto every row finishes only what each row lists (eyeshield 58-63)', () => {
    const rows = [row(58, 116, 116, '116'), row(59, 121, 119, '119-121'), row(60, 123, 122, '122-123 (game beats only)')];
    const ann = [58, 59, 60].map((episode) => ({ episode, kind: 'abridged', chapters: '116-126' }));
    const index = buildCoverage(rows, ann, canon);
    expect(index.finishedAt(117, 58)).toBe(false);
    expect(walkContinue(rows[0], index, { finale: false }).value).toBe(117);
  });
  it('a chapter listed above the END is a tail or an echo, never finished here (sailor-moon 46)', () => {
    const rows = [row(46, 13, 12, '12-13 (heavily altered: Beryl/Metalia destroyed), 14 (daily-life reset echoed)'), row(60, 15, 14, '14-15')];
    const index = buildCoverage(rows, [], canon);
    expect(index.finishedAt(14, 46)).toBe(false);
    const w = walkContinue(rows[0], index, { finale: false });
    expect(w.value).toBe(14); expect(w.kind).toBe('default');
  });
  it('a flash-forward inside the span is a skip the episode names, never the point (kingdom 16 plays 48 then 96-100)', () => {
    const rows = [row(15, 47, 45, '44 (tail), 45-47'), row(16, 100, 48, '48, 96-100'), row(17, 52, 49, '49-52')];
    const w = walkContinue(rows[1], buildCoverage(rows, [], canon), { finale: false });
    expect(w.value).toBe(101); expect(w.kind).toBe('default'); expect(w.stored).toBe(true);
    expect(w.note).toBe('Skips ch 49-95: 49-52 not adapted until ep 17; 53-95 not adapted in later ep');
  });
  it('a graft block annotation lists its chapters as touched, so they are neither skips nor finished (kingdom 44-48)', () => {
    const rows = [row(22, 82, 71, '71-73, 82'), row(44, 185, 184, '74, 184-185')];
    const index = buildCoverage(rows, [{ episode: 44, kind: 'graft', chapters: '74-82' }], canon);
    const w = walkContinue(rows[1], index, { finale: false });
    // 74 is the row's own scrap (the graft): not in its cell, and no chapter of the graft is a skip
    expect(w.facts.cell).toEqual([184, 185]); expect(w.facts.skips).toEqual([]); expect(index.finishedAt(75, 44)).toBe(false);
  });
});

describe('a segment naming another work contributes nothing (dragon-maid 25)', () => {
  it("'Elma OL ch 6' is a spin-off reference, never main-line chapter 6; 'Act 18' and 'Lesson 105' are the instrument's own units", () => {
    const m = spanContributions('40, 48, Elma OL ch 6');
    expect(m.has(6)).toBe(false); expect(m.get(40)).toBe('whole'); expect(m.get(48)).toBe('whole');
    expect(spanContributions('Act 18').get(18)).toBe('whole');
    expect(spanContributions('Act 18 (opening)').get(18)).toBe('part');
    expect(spanContributions('Lesson 105').get(105)).toBe('whole');
  });
  it('the finale walks from its own chapters, not from the spin-off number (49-64 finished earlier → post_series 65)', () => {
    const rows = [row(16, 64, 49, '49-64'), row(24, 47, 41, '41-47'), row(25, 48, 40, '40, 48, Elma OL ch 6')];
    const w = walkContinue(rows[2], buildCoverage(rows, [], canon), { finale: true });
    expect(w.value).toBe(65); expect(w.kind).toBe('post_series');
    expect(w.note).toBe('Skips ch 41-47, previously adapted in ep 24 · Ch 49-64 previously adapted in ep 16');
  });
});

describe('a chapter far back in the cell never moves the point (nagatoro 12)', () => {
  it("'43-46; ch 8 epilogue (post-credits scene, first animated here)' walks from 47, and the cell rule names what lies between", () => {
    const rows = [row(11, 42, 39, '39-42'), row(12, 46, 43, '43-46; ch 8 epilogue (post-credits scene, first animated here)')];
    const w = walkContinue(rows[1], buildCoverage(rows, [], canon), { finale: true });
    expect(w.value).toBe(47); expect(w.kind).toBe('post_series');
    // 8 is a first showing (in the cell); 9-38 nothing anchored here adapts, 39-42 were ep 11 (Sean 2026-12-13: the cell rule stands with its cost)
    expect(w.facts.cell).toEqual([8, 43, 44, 45, 46]);
    expect(w.note).toBe('Skips ch 9-42: 39-42 previously adapted in ep 11; 9-38 not adapted in later ep');
  });
});

describe('a fractional END walks to the next integer unit (ajin 19)', () => {
  it('27.5 → 28, never 28.5', () => {
    const rows = [row(18, 26, 25, '25-26'), row(19, 27.5, 27, '27, 27.5')];
    const w = walkContinue(rows[1], buildCoverage(rows, [], canon), { finale: true });
    expect(w.value).toBe(28); expect(w.kind).toBe('post_series');
  });
});

describe('a curated continue stands by ruling (the two facts the walk cannot see)', () => {
  it('a named C1 on a clamp stands; the same value with no C1 wording does not', () => {
    const rows = [row(35, 35, 34, '34-35'), row(36, 37, 36, '36-37', { continue_chapter: 37, continue_kind: 'parity', continue_source: 'manual', continue_note: "C1 straddle (Sean 2026-08-26): ep 36 ends mid-ch-37" }), row(37, 40, 38, '38-40')];
    const index = buildCoverage(rows, [], canon);
    const w = walkContinue(rows[1], index, { finale: false });
    expect(w.value).toBe(38);
    expect(curatedStandsByRuling(rows[1], w, index)).toBe('named-c1');
    expect(curatedStandsByRuling({ ...rows[1], continue_note: 'parity' }, w, index)).toBeNull();
  });
  it('a researched finale above a walk that stopped at an unknown stands (ippo 127)', () => {
    const rows = [row(102, 420, 415, '415-420'), row(127, 557, 555, '555-557', { continue_chapter: 558, continue_kind: 'post_series', continue_source: 'manual', continue_note: 'C5 coverage + 1' })];
    const index = buildCoverage(rows, [], canon);
    const w = walkContinue(rows[1], index, { finale: true });
    expect(w.value).toBe(558);
    const rows2 = [row(102, 420, 415, '415-420'), row(127, 420, 419, '419-420', { continue_chapter: 558, continue_kind: 'post_series', continue_source: 'manual' })];
    const index2 = buildCoverage(rows2, [], canon);
    const w2 = walkContinue(rows2[1], index2, { finale: true });
    expect(w2.value).toBe(421);
    expect(curatedStandsByRuling(rows2[1], w2, index2)).toBe('finale-above-unknown');
  });
});

describe('annotation precedence is fixed, never the row order', () => {
  it('kinnikuman 33: abridged{95-120} + partial{98} in either order → 98 stays open', () => {
    const rows = [row(32, 97, 95, '95-97'), row(33, 98, 98, '98 (second half)'), row(34, 101, 99, '99-101')];
    const a = { episode: 33, kind: 'abridged', chapters: '95-120' }, b = { episode: 33, kind: 'partial', chapters: '98' };
    for (const anns of [[a, b], [b, a]]) {
      const w = walkContinue(rows[1], buildCoverage(rows, anns, canon), { finale: false });
      expect(w.value).toBe(98); expect(w.kind).toBe('open');
    }
  });
  it('an explicit partial on an END-only pin keeps it open (the-seven-deadly-sins 76)', () => {
    const rows = [row(76, 267, null, null), row(77, 270, 268, '268-270')];
    const w = walkContinue(rows[0], buildCoverage(rows, [{ episode: 76, kind: 'partial', chapters: 'ch 198-267 rushed; 268/272/285 cherry-picked' }], canon), { finale: false });
    expect(w.value).toBe(267); expect(w.kind).toBe('open');
  });
});

describe('the walk — finales, unknown rows, curated agreement', () => {
  it('beelzebub 59: END 121 finished, 122 unread → post_series 122', () => {
    const rows = [row(58, 118, 116, '116-118, 123 (graft)'), row(59, 121, 119, '119, 120, 121')];
    const w = walkContinue(rows[1], buildCoverage(rows, [], canon), { finale: true });
    expect(w.value).toBe(122); expect(w.kind).toBe('post_series'); expect(w.stored).toBe(true);
    expect(w.note).toBe('');
  });
  it('a grafted chapter is touched, never finished: 123 stays unread after ep 58', () => {
    const rows = [row(58, 118, 116, '116-118, 123 (graft)')];
    const index = buildCoverage(rows, [{ episode: 58, kind: 'graft', chapters: '123' }], canon);
    expect(index.finishedAt(123, 58)).toBe(false); expect(index.finishedAt(117, 58)).toBe(true);
  });
  it('unknown is never finished: unanchored canon rows between leave the walk at END + 1 (ranma 93 → 59)', () => {
    const rows = [row(93, 58, 57, '57-58'), row(121, 183, 158, '158-183')];
    const w = walkContinue(rows[0], buildCoverage(rows, [], canon), { finale: false });
    expect(w.value).toBe(59); expect(w.kind).toBe('default'); expect(w.note).toBe('');
  });
  it('a filler row contributes nothing and gets no walk', () => {
    const rows = [row(10, 20, 19, '19-20'), row(11, 22, 21, '21-22')];
    const index = buildCoverage(rows, [], (n) => (n === 11 ? 'filler' : 'canon'));
    expect(index.rows.map((r) => r.episode)).toEqual([10]);
  });
  it('continueAgrees compares the stored value and kind against the walk', () => {
    const rows = [row(54, 109, 109, '109', { continue_chapter: 112, continue_kind: 'parity', continue_source: 'manual' }), row(55, 113, 112, '112 (pp.20-24), 113')];
    const rows2 = [row(52, 110, 110, '110'), ...rows];
    const index = buildCoverage(rows2, [], canon);
    const w = walkContinue(rows2[1], index, { finale: false });
    expect(w.value).toBe(111);
    expect(continueAgrees(rows2[1], w)).toBe(false);
    expect(continueAgrees({ ...rows2[1], continue_chapter: 111, continue_kind: 'walk' }, w)).toBe(true);
    const d = walkContinue(rows2[0], index, { finale: false });
    expect(d.stored).toBe(false); expect(continueAgrees(rows2[0], d)).toBe(true);
  });
});

// C2 / C5 / C6 (amended 2026-12-13; Sean, RM58 wave 4b, docs/restructure/2026-12-12-rm58/wave4b.md notes 9 to 12): the
// point flows forward, a skip is a fact on the row, and the note is worded by the ruling. The rows are the ones Sean ruled
// on by hand (page6's CHECKS), copied from the stored data of 2026-12-13 (chapter_anchors, episodes, episode_annotations);
// nothing here reads a database or the clock.

type A = [episode: number, start: number | null, end: number, list: string | null];
const anchors = (rows: A[]): CoverageAnchor[] => rows.map(([episode, start, chapter, list]) => ({ episode, start_chapter: start, chapter, chapters_adapted: list }));
const typed = (types: Record<number, string>) => (n: number) => types[n];
const range = (a: number, b: number, t: string): Record<number, string> => Object.fromEntries(Array.from({ length: b - a + 1 }, (_, k) => [a + k, t]));
const at = (index: CoverageIndex, episode: number) => {
  const row = index.rows.find((r) => r.episode === episode)!;
  return { w: walkContinue(row, index, { finale: false }), f: rowFacts(row, index) };
};

describe('formatNumbers: a pair is written out, a run of three or more takes a hyphen', () => {
  it('chapters and episodes alike', () => {
    expect(formatNumbers([40, 41])).toBe('40, 41');
    expect(formatNumbers([35, 36, 37, 38, 39])).toBe('35-39');
    expect(formatNumbers([147, 151, 152, 153, 154, 155, 156, 157])).toBe('147, 151-157');
    expect(formatNumbers([18, 17, 17])).toBe('17, 18');
    expect(formatNumbers([])).toBe('');
  });
});

describe('Food Wars 15-19 (a skip inside an episode; a row that stores its END alone)', () => {
  const rows = anchors([
    [12, null, 27, null], [14, null, 33, null], [15, 34, 41, '34, 40-41'], [16, 42, 44, '41 (tail), 42-44, 102 (fragment)'],
    [17, 35, 37, '35-37'], [18, null, 39, null], [19, 45, 46, '40 (fragment), 44 (tail), 45-46, 50 (fragment)'],
    [20, 46, 48, '46-48, 49-50 (fragments), 54 (fragment), 56 (fragment)'],
  ]);
  const index = buildCoverage(rows, [{ episode: 3, kind: 'graft', chapters: '9, 17' }], typed(range(1, 24, 'canon')));
  it('15 reads 42: the skip of 35-39 is a note, never the value', () => {
    const { w, f } = at(index, 15);
    expect(w.value).toBe(42); expect(w.kind).toBe('default'); expect(w.stored).toBe(true);
    expect(f.cell).toEqual([34, 40, 41]);
    expect(f.skips.map((s) => `${s.chapter}:${s.outcome}:${s.episodes.join(',')}`).join('|')).toBe('35:later:17|36:later:17|37:later:17|38:later:18|39:later:18');
    expect(w.note).toBe('Skips ch 35-39, not adapted until ep 17, 18');
  });
  it('16 reads 45; 17 reads 38', () => {
    expect(at(index, 16).w.value).toBe(45);
    expect(at(index, 17).w.value).toBe(38);
  });
  it('18 stores END 39 alone after 17\'s 35-37: it finishes 38 and 39, and steps over 40-44 (eps 15, 16) to 45', () => {
    const row18 = index.rows.find((r) => r.episode === 18)!;
    expect(index.startOf(row18)).toBe(38);
    expect(index.finishedAt(38, 18)).toBe(true); expect(index.finishedAt(38, 17)).toBe(false);
    const { w, f } = at(index, 18);
    expect(w.value).toBe(45); expect(w.kind).toBe('walk');
    expect(f.cell).toEqual([38, 39]); expect(f.skips).toEqual([]);
    expect(f.steppedOver).toEqual({ chapters: [40, 41, 42, 43, 44], episodes: [15, 16] });
    expect(w.note).toBe('Ch 40-44 previously adapted in ep 15, 16');
  });
  it('19 reads 46 (ep 20 opens on it): the END is open', () => {
    const { w } = at(index, 19);
    expect(w.value).toBe(46); expect(w.kind).toBe('open'); expect(w.note).toBe('Ch 46 partially adapted');
  });
  it('an END alone after a not-mapped episode derives no START (14 follows 12 across 13)', () => {
    const row14 = index.rows.find((r) => r.episode === 14)!;
    expect(index.notMapped(13)).toBe(true);
    expect(index.startOf(row14)).toBeNull();
    expect(index.finishedAt(30, 14)).toBe(false);
  });
  it('without D, 38 would never be finished: 15 would say 38 is never adapted (the case fails on a broken D)', () => {
    const noD = buildCoverage(rows.map((r) => (r.episode === 18 ? { ...r, chapters_adapted: '39' } : r)), [], typed(range(1, 24, 'canon')));
    expect(at(noD, 15).w.note).not.toBe('Skips ch 35-39, not adapted until ep 17, 18');
  });
  it('an END alone whose previous END is not below it derives nothing', () => {
    const i2 = buildCoverage(anchors([[1, 10, 12, '10-12'], [2, null, 12, null]]), [], typed(range(1, 2, 'canon')));
    expect(i2.startOf(i2.rows[1])).toBeNull();
  });
});

describe('One Piece 425, 432, 504, 510', () => {
  const types: Record<number, string> = { ...range(500, 512, 'canon'), 506: 'filler', ...range(420, 434, 'canon'), 426: 'filler', 427: 'filler', 428: 'filler', 429: 'filler', 420: 'mixed', 421: 'mixed' };
  const rows = anchors([
    [424, 527, 527, '527'], [425, 528, 530, '528, 530'], [431, 530, 530, '530'], [432, 530, 531, '530-531'], [433, 532, 532, '532'],
    [503, 588, 589, '588-589'], [504, 589, 589, '1, 589'], [505, 590, 590, '590'], [507, 591, 591, '591'], [508, 592, 592, '592'],
    [509, 592, 592, '592'], [510, 593, 593, '591, 593'], [511, 594, 594, '594'], [512, 594, 594, '593-594'],
  ]);
  const index = buildCoverage(rows, [{ episode: 506, kind: 'graft', chapters: '593' }], typed(types));
  it('425 ("528, 530") reads 530, ep 431 opens on it; 529 is never adapted', () => {
    const { w } = at(index, 425);
    expect(w.value).toBe(530); expect(w.kind).toBe('open');
    expect(w.note).toBe('Skips ch 529, not adapted in later ep · Ch 530 partially adapted');
  });
  it('432 reads 532 with no note', () => {
    const { w } = at(index, 432);
    expect(w.value).toBe(532); expect(w.note).toBe(''); expect(w.stored).toBe(false);
  });
  it('510 ("591, 593") reads 594: 592 was eps 508 and 509', () => {
    const { w } = at(index, 510);
    expect(w.value).toBe(594); expect(w.note).toBe('Skips ch 592, previously adapted in ep 508, 509');
  });
  it('504 ("1, 589"): more than 100 apart is another numbering, no skip; both stay in the cell', () => {
    const { w, f } = at(index, 504);
    expect(f.cell).toEqual([1, 589]); expect(f.skips).toEqual([]); expect(w.value).toBe(590); expect(w.note).toBe('');
  });
});

describe('Kenichi 38, 51-56 (a jump across episodes not mapped is flagged, never claimed)', () => {
  const types = { ...range(35, 60, 'canon'), 51: 'mixed' };
  const rows = anchors([
    [37, 97, 99, '97-99'], [38, 101, 103, '101-103'], [39, 103, 105, '103-105'],
    [51, 144, 145, '144, 145 (elements only; bulk of 145 in ep 53)'],
    [52, 158, 166, "158-166 (Spark arc; wiki marks 157, the arc opening, as unadapted — OVA page says 'most of the Spark arc')"],
    [53, 145, 150, '145-146, 148-150 (147 unmarked on wiki chapter page but inside the Eclair arc 144-150 — presumed covered)'],
    [54, 167, 172, '167, 170-172 (168-169 unmarked on wiki chapter pages — possibly compressed or skipped)'],
    [55, 106, 109, '106-109 (Apachai Flashback arc — the exact chapters the 2006 TV series skipped between our eps 39-40)'],
    [56, 175, 177, '175-177'], [57, 178, 180, '178-179, 180 (first half only per Battle 180 infobox)'],
    [58, 173, 174, '173-174 (Takeda finds James Shiba — deferred from earlier in the YOMI Introduction arc)'],
  ]);
  const index = buildCoverage(rows, [], typed(types));
  it('38 reads 103 (ep 39 opens on it) and names 100, never adapted', () => {
    const { w } = at(index, 38);
    expect(w.value).toBe(103); expect(w.note).toBe('Skips ch 100, not adapted in later ep · Ch 103 partially adapted');
  });
  it('51 reads 145, open; its jump over 106-143 is not claimed (40-50 are not mapped) but is flagged', () => {
    const { w, f } = at(index, 51);
    expect(w.value).toBe(145); expect(w.kind).toBe('open');
    expect(index.unmappedBetween(39, 51)).toEqual([40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50]);
    expect(f.skips).toEqual([]);
    expect(f.unclaimed.map((s) => s.chapter)).toEqual(Array.from({ length: 38 }, (_, k) => 106 + k));
    expect(f.unclaimed.every((s) => s.acrossUnmapped)).toBe(true);
    expect(f.unclaimed.find((s) => s.chapter === 106)).toMatchObject({ outcome: 'later', episodes: [55] });
    expect(w.note).toBe('Ch 145 partially adapted');
  });
  it('52 reads 167 and names 146-157 with two outcomes', () => {
    const { w } = at(index, 52);
    expect(w.value).toBe(167);
    expect(w.note).toBe('Skips ch 146-157: 146, 148-150 not adapted until ep 53; 147, 151-157 not adapted in later ep');
  });
  it('53 reads 151 and names 147 again (an episode names its own skips every time)', () => {
    const { w } = at(index, 53);
    expect(w.value).toBe(151); expect(w.note).toBe('Skips ch 147, not adapted in later ep');
  });
  it('55 reads 110, no note; 56 reads 178 and names 173, 174 (ep 58)', () => {
    expect(at(index, 55).w.value).toBe(110); expect(at(index, 55).w.note).toBe('');
    const { w } = at(index, 56);
    expect(w.value).toBe(178); expect(w.note).toBe('Skips ch 173, 174, not adapted until ep 58');
  });
  it('an annotation that says what an episode adapts, or a ruling that it is position-less, makes it no longer "not mapped"', () => {
    const explained = buildCoverage(rows, [40, 41, 42, 43, 44, 45, 46, 47, 48, 49].map((episode) => ({ episode, kind: 'side_story', chapters: null })), typed(types), { suppressed: [50] });
    expect(explained.unmappedBetween(39, 51)).toEqual([]);
    expect(at(explained, 51).f.unclaimed).toEqual([]);
    expect(at(explained, 51).f.skips.length).toBe(38);
  });
});

describe('The 100 Girlfriends 19, 22, 35 (every gap in the cell; episodes with no row are not "not mapped")', () => {
  const rows = anchors([
    [18, 35, 36, '35-36'], [19, 38, 39, '38-39'], [20, 40, 41, '40-41'], [21, 42, 43, '42-43'], [22, 45, 46, '45-46'],
    [23, 48, 49, '48-49'], [24, 50, 50, '50, 37'], [33, 77, 81, '77, 81'], [34, 82, 83, '82-83'], [35, 134, 134, '79, 134'], [36, 135, 135, '135, 85, 56'],
  ]);
  const index = buildCoverage(rows, [], typed(range(15, 33, 'canon')));
  it('19 reads 40: 37 waits for ep 24', () => {
    const { w } = at(index, 19);
    expect(w.value).toBe(40); expect(w.note).toBe('Skips ch 37, not adapted until ep 24');
  });
  it('22 reads 47: 44 is never adapted', () => {
    const { w } = at(index, 22);
    expect(w.value).toBe(47); expect(w.note).toBe('Skips ch 44, not adapted in later ep');
  });
  it('35 ("79, 134") reads 135 and names every chapter between, by outcome', () => {
    const { w } = at(index, 35);
    expect(w.value).toBe(135);
    expect(w.note).toBe('Skips ch 80-133: 81-83 previously adapted in ep 33, 34; 85 not adapted until ep 36; 80, 84, 86-133 not adapted in later ep');
  });
});

describe('continueNote orders its parts by the first chapter each names', () => {
  it('a skip below the END comes before the open END; stepped over comes after a skip', () => {
    expect(continueNote({ skips: [{ chapter: 50, outcome: 'never', episodes: [] }], steppedOver: { chapters: [], episodes: [] }, partial: 40 })).toBe('Ch 40 partially adapted · Skips ch 50, not adapted in later ep');
    expect(continueNote({ skips: [{ chapter: 36, outcome: 'previous', episodes: [17] }], steppedOver: { chapters: [40, 41], episodes: [15] }, partial: null })).toBe('Skips ch 36, previously adapted in ep 17 · Ch 40, 41 previously adapted in ep 15');
  });
  it('volume space says vol', () => {
    expect(continueNote({ skips: [], steppedOver: { chapters: [], episodes: [] }, partial: 3 }, 'vol')).toBe('Vol 3 partially adapted');
  });
});

describe('batch 26 words a share in a parenthesis the walk must read as a part (C2, 2026-12-16; rows as stored)', () => {
  it('ranking-of-kings 2 ("13 (part: the man\'s death …)", ep 3 starts 14 with "13 (tail)") leaves 13 open: continue 13', () => {
    const rows = anchors([
      [1, 1, 5, "1-2, 3 (part: Domas's past cut), 4 (part: Domas's motivations cut), 5 (start), 8 (Bebin-Kage scene pulled forward), 11 (Bebin's shadow-clan taunt pulled forward)"],
      [2, 5, 13, "5 (rest), 6 (part: the beating and Apeas's spear), 7 (part: Bojji's attempt at the sword), 8 (part: Kage's pledge of friendship), 11 (from the Shadow clan's fall), 12 (part: the apple and the thief who takes Kage in), 13 (part: the man's death and Kage's wandering)"],
      [3, 14, 17, '8 (part: the will and the demon), 9-10, 13 (tail), 14-17'],
    ]);
    const index = buildCoverage(rows, [{ episode: 1, kind: 'graft', chapters: '8-9 (partial)' }, { episode: 2, kind: 'rearranged', chapters: '8-13' }], typed(range(1, 4, 'canon')));
    const { w } = at(index, 2);
    expect(w.value).toBe(13); expect(w.kind).toBe('open');
  });
  it('golden-kamuy 24 ("139 (up to the voyage, …)", ep 25 starts 140) leaves 139 open: continue 139', () => {
    const rows = anchors([
      [24, 135, 139, '135 (second part: the Hijikata–Inudou duel), 136 (rest), 137-138, 139 (up to the voyage, before the arrival at Karafuto)'],
      [25, 140, 143, '140-143'], [26, 144, 147, '144-147'],
    ]);
    const index = buildCoverage(rows, [], typed(range(24, 26, 'canon')));
    const { w } = at(index, 24);
    expect(w.value).toBe(139); expect(w.kind).toBe('open');
  });
});

describe('the share words read as a part, each on a stored sentence, and where the same word is not a share (C2, 2026-12-16)', () => {
  const touch = (sentence: string, chapter: number) => spanContributions(sentence).get(chapter);
  const ROK1 = "1-2, 3 (part: Domas's past cut), 4 (part: Domas's motivations cut), 5 (start), 8 (Bebin-Kage scene pulled forward), 11 (Bebin's shadow-clan taunt pulled forward)";
  const ROK2 = "5 (rest), 6 (part: the beating and Apeas's spear), 7 (part: Bojji's attempt at the sword), 8 (part: Kage's pledge of friendship), 11 (from the Shadow clan's fall), 12 (part: the apple and the thief who takes Kage in), 13 (part: the man's death and Kage's wandering)";
  const GK24 = '135 (second part: the Hijikata–Inudou duel), 136 (rest), 137-138, 139 (up to the voyage, before the arrival at Karafuto)';
  it('part, second part, partly, pt.N (ranking-of-kings 2, golden-kamuy 24, gintama 352, shugo-chara 43)', () => {
    expect(touch(ROK2, 12)).toBe('part'); expect(touch(ROK2, 13)).toBe('part');
    expect(touch(GK24, 135)).toBe('part');
    expect(touch('627, 628, 629(Partly)', 629)).toBe('part');
    expect(touch('26 (pt.1)', 26)).toBe('part');
  });
  it("…but not 'part' inside quoted words, and WHOLE_WORDS still win (naruto-shippuden 116: 348 'adapted whole … for part of the way')", () => {
    expect(touch("347 (re-shown close only: Karin sensing their chakra as they approach the Southern Hideout — animated at the end of ep 115), 348 (adapted whole: Suigetsu's objections, the Kubikiribōchō through the door, the prisoners debating the rumour, Karin's refusal, the freshly dug graves and the informer, the prisoners released on the promise to spread word of Orochimaru's death, Karin alone with Sasuke and her change of tone, and her joining 'for part of the way')", 348)).toBe('whole');
    expect(touch('135-138, 139 (complete, tankōbon version with its added pages)', 139)).toBe('whole'); // attack-on-titan 89
  });
  it('up to, most, bulk, cont.; a fraction is not a share (golden-kamuy 24, black-lagoon 9, to-love-ru-darkness 20, dragon-quest 31, fist-of-the-north-star 150, gintama 34, 35)', () => {
    expect(touch(GK24, 139)).toBe('part');
    expect(touch("3 (up to Roberta's knife in the car's trunk), 4 (Balalaika's mobilization scene, pulled forward)", 3)).toBe('part');
    expect(touch('31-32, 33 (most)', 33)).toBe('part');
    expect(touch('108 (bulk), 109, 110, 111 (partial)', 108)).toBe('part');
    expect(touch("205 (cont.: the fall into the depths, the Ryuma-Ouen gas and the Hokuto Gyakushiso — pages the manga plays BEFORE Zebra's death, which ep 149 pulled forward) - 207", 205)).toBe('part');
    // a fraction sizes an amount, not a place: gintama 34 and 35 both store "86(1/2)"; it stays whole (round 2)
    expect(touch('85, 86(1/2)', 86)).toBe('whole'); expect(touch('86(1/2)', 86)).toBe('whole');
  });
  it('rest / the rest, from, finished from, start, end, tail, head, a / b as the entry\'s first word (ranking-of-kings 1 and 2, black-lagoon 10, kinnikuman 35, beastars 14 and 23, kingdom 51 and 60)', () => {
    expect(touch(ROK2, 5)).toBe('part'); expect(touch(ROK2, 11)).toBe('part');
    expect(touch('3 (rest: Dutch fires, Roberta on the roof, the dead end), 4 (the rest, from the crash into the container)', 4)).toBe('part');
    expect(touch('100 (finished from ep 34B), 101', 100)).toBe('part');
    expect(touch(ROK1, 5)).toBe('part');
    expect(touch('53, 54 (end), 55, 56 (a), 50 (end)', 54)).toBe('part'); expect(touch('53, 54 (end), 55, 56 (a), 50 (end)', 56)).toBe('part');
    expect(touch('82, 89 (b), 88, 90 (parts), 91 (b), 92 (a)', 91)).toBe('part');
    expect(touch('191 (tail), 192-193', 191)).toBe('part');
    expect(touch('213 (tail), 214, 215 (head)', 215)).toBe('part');
  });
  it('…but the same words inside a description name something else, and stay whole', () => {
    // naruto-shippuden 114: "to start the Living Corpse Reincarnation" (and a scene it mentions on its way), read whole
    expect(touch("345 (the dismembered snake, the paralysing evaporating blood, Orochimaru swallowing Sasuke to start the Living Corpse Reincarnation, the mental plane, Sasuke's Sharingan reversing the technique, Kabuto returning to a finished ritual; the Akatsuki/Itachi arm-severing scene is ch 345's own material, cited as such by Narutopedia)", 345)).toBe('whole');
    // saint-seiya 110: "the Dead End Symphony"
    expect(touch("58 (tail - the Galaxian Explosion and the removed helmet), 59 (Kanon of Gemini revealed, Ikki sent off by the Golden Triangle; Shaina finishes Thetis and is beaten by Poseidon; the Kanon/Sorrento exchange; Shun at the South Atlantic pillar, the Dead End Symphony cut off by Athena's song)", 59)).toBe('whole');
    // naruto-shippuden 167: "six-tails", "eighth tail"; reborn 44: "the tail of 98" is another chapter's
    const NARUTO167 = '437 (tail: the transformation), 438 (four- to six-tails; the necklace destroyed; Yamato senses it; Pain retreats), 439 (Chibaku Tensei; eighth tail; the Fourth Hokage appears)';
    expect(touch(NARUTO167, 437)).toBe('part'); expect(touch(NARUTO167, 438)).toBe('whole'); expect(touch(NARUTO167, 439)).toBe('whole');
    expect(touch('99 (opens on the tail of 98)', 99)).toBe('whole');
    // sailor-moon 193: "emerges from"
    expect(touch('54 (Princess Kakyuu emerges from the incense burner)', 54)).toBe('whole');
    // cells-at-work-code-black 7: an 'a' that is an article
    expect(touch('15, 12 (a back-reach — rearranged)', 12)).toBe('whole');
  });
  it('a named scene is a part (ajin-demi-human 5, golden-kamuy 12); another chapter\'s scene after a + is not (reborn 16)', () => {
    expect(touch('6 (final scenes), 7, 8 (one scene), 9', 6)).toBe('part'); expect(touch('6 (final scenes), 7, 8 (one scene), 9', 8)).toBe('part');
    expect(touch("55, 60-62, 59 (scene: Ogata hands Hijikata the Barato skin), 70 (scene: Tsurumi's graveyard ambush)", 59)).toBe('part');
    expect(touch('30 (+ Enzio scene from 29)', 30)).toBe('whole');
  });
  it('a piece pulled forward is read as a relocated one: never (ranking-of-kings 1, black-lagoon 9)', () => {
    expect(touch(ROK1, 8)).toBe('never'); expect(touch(ROK1, 11)).toBe('never');
    expect(touch("3 (up to Roberta's knife in the car's trunk), 4 (Balalaika's mobilization scene, pulled forward)", 4)).toBe('never');
  });
  it('…but not what another chapter or episode pulled forward (reborn 122, fist-of-the-north-star 150, heavens-lost-property 5), nor a piece "moved" or an "interlude" (naruto-shippuden 117, prince-of-tennis 2)', () => {
    expect(touch('198 (+ threads pulled forward from 199, 201)', 198)).toBe('whole');
    expect(touch("205 (cont.: the fall into the depths, the Ryuma-Ouen gas and the Hokuto Gyakushiso — pages the manga plays BEFORE Zebra's death, which ep 149 pulled forward) - 207", 205)).toBe('part');
    expect(touch("7-8 (island-survival half possibly ch 17 'Camp' pulled forward)", 7)).toBe('whole');
    // 350 is a part by its own 'half', never a moved scrap
    expect(touch("350 (the horde of escaped prisoners put down without killing, the descent into the hideout, Jūgo in his cell remembering Kimimaro, Karin sending Suigetsu down the wrong corridor, the cell unlocked and Jūgo attacking as the door opens; plus the chapter's Konoha half, moved to the end of the episode — Naruto and Sakura summoned to Tsunade's office and told by her and Jiraiya that Sasuke has killed Orochimaru)", 350)).toBe('part');
    expect(touch('253-259; 245 (interlude, first-time)', 245)).toBe('whole'); // "first-time" is no share (round 3; the row says whole)
  });
});

describe('a CLOSING share finishes its chapter at its episode (C1: an END is open only while a remainder is pending; 2026-12-16)', () => {
  it('black-lagoon 10: ep 9 pulled a scene of 4 forward, ep 10 has "the rest" of 4; 5-10 were eps 4-7 → 11 [walk], as stored', () => {
    const rows = anchors([
      [4, 5, 6, '5-6'], [5, 6, 7, '6-7'], [6, 7, 8, '7-8'], [7, 9, 10, '9-10'], [8, 2, 2, '2'],
      [9, 3, 3, "3 (up to Roberta's knife in the car's trunk), 4 (Balalaika's mobilization scene, pulled forward)"],
      [10, 3, 4, '3 (rest: Dutch fires, Roberta on the roof, the dead end), 4 (the rest, from the crash into the container)'],
      [11, 16, 19, '16-19'],
    ]);
    const index = buildCoverage(rows, [], typed(range(1, 12, 'canon')));
    const { w } = at(index, 10);
    expect(w.value).toBe(11); expect(w.kind).toBe('walk'); expect(w.note).toBe('Ch 5-10 previously adapted in ep 4-7');
    expect(at(index, 9).w).toMatchObject({ value: 3, kind: 'open' }); // ep 10 starts on 3: C1 (a) wins
  });
  it('black-lagoon 3: ep 2 has "1 (start)", ep 3 "1 (end)" → END + 1 = 2, nothing stored', () => {
    const rows = anchors([[1, 0, 0, '0 (part; stretched with original expansion)'], [2, 0, 1, '0 (end), 1 (start)'], [3, 1, 1, '1 (end)'], [4, 5, 6, '5-6'], [8, 2, 2, '2']]);
    const index = buildCoverage(rows, [], typed(range(1, 8, 'canon')));
    expect(at(index, 3).w).toMatchObject({ value: 2, stored: false });
    expect(at(index, 2).w).toMatchObject({ value: 1, kind: 'open' }); // ep 3 starts on 1
  });
  it('the-ancient-magus-bride 43 and 44: "84 (part)" holds 84 open; "84 (rest)" closes it → 85, nothing stored', () => {
    const rows = anchors([[42, 80, 80, '79 (rest), 80'], [43, 81, 84, '81-82, 83 (part), 84 (part)'], [44, 83, 84, '83, 84 (rest)'], [45, 85, 87, '85-86, 87 (part)']]);
    const index = buildCoverage(rows, [], typed(range(42, 46, 'canon')));
    expect(at(index, 43).w).toMatchObject({ value: 84, kind: 'open' });
    expect(at(index, 44).w).toMatchObject({ value: 85, stored: false });
  });
  it('saint-seiya 112: ep 111 ends on 61 (ep 112 starts on it), ep 112 has its "tail - …" → 62, nothing stored', () => {
    const rows = anchors([
      [111, 60, 61, "60 (Seiya finds Shaina fallen and attacks Poseidon), 61 (opening - Shun's Nebula Stream and Nebula Storm against Sorrento's Dead End Climax)"],
      [112, 61, 61, "61 (tail - Sorrento felled by the Nebula Storm, Kiki brings the Libra Cloth and the South Atlantic pillar falls; Ikki returns from the Golden Triangle and lands the Hoo Genma Ken), 62 (Kanon's Cape Sounion flashback)"],
      [113, 62, 64, '62 (the first two Golden Arrow shots), 63, 64 (opening)'],
    ]);
    const index = buildCoverage(rows, [], typed(range(110, 114, 'canon')));
    expect(at(index, 111).w).toMatchObject({ value: 61, kind: 'open' });
    expect(at(index, 112).w).toMatchObject({ value: 62, stored: false });
  });
  it('that-time-i-got-reincarnated-as-a-slime 23: ep 22 "52 (start)", ep 23 "52 (rest: …)" → 53, nothing stored', () => {
    const rows = anchors([[21, 47, 50, "47 (rest), 48, 49, 50 (start: Mjollmile's restaurant, dark-elf tip)"], [22, 50, 52, '50 (rest: labyrinth/golem), 51, 52 (start)'], [23, 52, 52, "52 (rest: elemental fusions, Chloe's 'hero' spirit), 54 (part: Western Holy Church epilogue tease)"], [25, 40, 40, '40']]);
    const index = buildCoverage(rows, [], typed({ ...range(21, 25, 'canon'), 24: 'filler' }));
    expect(at(index, 22).w).toMatchObject({ value: 52, kind: 'open' });
    expect(at(index, 23).w).toMatchObject({ value: 53, stored: false });
  });
  it('beastars 10: "40 (part), 38, 40 (end)" names 40 twice; the closing share decides → 41, nothing stored', () => {
    const rows = anchors([[9, 33, 36, '33, 34, 35, 36'], [10, 37, 40, '37, 39, 40 (part), 38, 40 (end)'], [12, 44, 48, '44 (2nd half), 45-48, + ending of 53 grafted']]);
    const index = buildCoverage(rows, [], typed({ ...range(9, 12, 'canon') }));
    expect(at(index, 10).w).toMatchObject({ value: 41, stored: false });
  });
  it('ranking-of-kings: "11 (from the Shadow clan\'s fall)" closes 11 at ep 2, "12 (part: …)" never closes 12, and ep 3\'s "13 (tail)" closes 13', () => {
    const rows = anchors([
      [1, 1, 5, "1-2, 3 (part: Domas's past cut), 4 (part: Domas's motivations cut), 5 (start), 8 (Bebin-Kage scene pulled forward), 11 (Bebin's shadow-clan taunt pulled forward)"],
      [2, 5, 13, "5 (rest), 6 (part: the beating and Apeas's spear), 7 (part: Bojji's attempt at the sword), 8 (part: Kage's pledge of friendship), 11 (from the Shadow clan's fall), 12 (part: the apple and the thief who takes Kage in), 13 (part: the man's death and Kage's wandering)"],
      [3, 14, 17, '8 (part: the will and the demon), 9-10, 13 (tail), 14-17'],
    ]);
    const index = buildCoverage(rows, [{ episode: 1, kind: 'graft', chapters: '8-9 (partial)' }], typed(range(1, 4, 'canon')));
    expect(at(index, 2).w).toMatchObject({ value: 13, kind: 'open' });
    expect(index.finishedBy(13, 2)).toEqual([]); expect(index.finishedBy(13, 3)).toContain(3); // finished after ep 3, not before
    expect(at(index, 3).w.note).toBe('Skips ch 11, 12: 11 previously adapted in ep 2; 12 partly adapted in ep 2');
  });
  it('the three kinds, on stored entries: opening and middle shares hold, closing ones close', () => {
    const closes = (sentence: string, n: number) => spanReadings(sentence).get(n)?.closes;
    expect(closes('5 (rest), 6 (part: x)', 5)).toBe(true); expect(closes('5 (rest), 6 (part: x)', 6)).toBe(false);
    expect(closes('100 (finished from ep 34B), 101', 100)).toBe(true); // kinnikuman 35
    expect(closes('82, 89 (b), 88, 90 (parts), 91 (b), 92 (a)', 91)).toBe(true); expect(closes('82, 89 (b), 88, 90 (parts), 91 (b), 92 (a)', 92)).toBe(false); // beastars 23
    expect(closes('189 (remainder; its Hyunckel scenes ran in ep 52)', 189)).toBe(true); // dragon-quest 53
    expect(closes('213 (tail), 214, 215 (head)', 213)).toBe(true); expect(closes('213 (tail), 214, 215 (head)', 215)).toBe(false); // kingdom 60
    expect(closes('111, 108 (p.1-9), 107 (p.15-18), 110 (p.18), 112, 113 (p.1-17), 114 (start)', 114)).toBe(false); // oshi-no-ko 33
    // "from its opening" names the chapter's start (fist-of-the-north-star 134); "the rest of 660 opens ep …" is not a lead word
    expect(closes("180 (from its opening — Jūkei leaving Leia and Tao to go to Hyoh's palace)", 180)).toBe(false);
    expect(closes("660 (through Shukaku deflecting the Susanoo sword; the rest of 660 opens ep 393)", 660)).toBe(false);
  });
  it('"Part A" / "Part B" names the episode\'s halves, not a share (gintama 111, 120: typed mixed, the chapter in no other episode)', () => {
    expect(spanContributions('172 (Part B; Part A anime-original)').get(172)).toBe('whole');
    expect(spanContributions('187 (Part B; Part A anime-original)').get(187)).toBe('whole');
    expect(spanContributions('63 (part)').get(63)).toBe('part'); // a lower-case part is a share (hunter-x-hunter 42)
  });
});

describe('round 3 (2026-12-16): a share bounded at both ends, the closing halves of pairs, and the cases mutation found', () => {
  // (episode, START, END, sentence), as the stored rows read
  const r3 = (episode: number, start: number | null, chapter: number, span: string | null): CoverageAnchor => ({ episode, chapter, start_chapter: start, chapters_adapted: span });
  const rd = (s: string, n: number) => { const r = spanReadings(s).get(n); return r ? `${r.touch}${r.closes ? '+closes' : ''}` : 'absent'; };
  const walk = (rows: CoverageAnchor[], ep: number, anns: { episode: number; kind: string; chapters: string | null }[] = []) => {
    const i = buildCoverage(rows, anns, canon); return walkContinue(i.rows.find((r) => r.episode === ep)!, i, { finale: false });
  };
  it('"from … to …" and "from p.N-M" are middle shares; "from … to the end" closes', () => {
    expect(rd('13 (from the duel up to the fall)', 13)).toBe('part');
    expect(rd('13 (from p.3 to p.10)', 13)).toBe('part');
    expect(rd('13 (from p.3-10)', 13)).toBe('part');
    expect(rd('13 (from p.3)', 13)).toBe('part+closes');
    expect(rd('13 (from p.12 to the end)', 13)).toBe('part+closes');
  });
  it('the four stored "from … to" entries keep their readings', () => {
    expect(rd('398 (from p.12 to the end; ch 398 p.6-11 replaced by the anime-original Laxus vs Tempester fight)', 398)).toBe('part+closes'); // fairy-tail 256
    expect(rd("180 (from its opening — Jūkei leaving Leia and Tao to go to Hyoh's palace, then Shachi and Lin at the razed village; its closing Kaioh-debut pages were played at the end of ep 133) - 181", 180)).toBe('part'); // fist-of-the-north-star 134
    expect(rd("26 (from Alex's dream/flashback to the chapter's end — the chapter's opening Yang & Delico search pages are in ep 11), 27", 26)).toBe('never'); // gangsta 12: the scrap word outranks
    expect(rd("v20 ch 7 (from Anastasia's proposal to the chapter's end), v21 prologue, v21 ch 1, v21 interlude", 20)).toBe('part'); // re-zero 67: a volume entry's words are not read
  });
  it('a bounded "from" holds the END open for the rest in the next episode (constructed: a false close is the costly direction)', () => {
    expect(walk([r3(1, 1, 2, '1, 2 (from the duel to the fall)'), r3(2, 3, 3, '2 (rest), 3')], 1).value).toBe(2);
  });
  it('second half after first half closes (that-time-i-got-reincarnated-as-a-slime 44, 45) → 82', () => {
    const rows = [r3(44, 79, 81, '79-80, 81 (first half)'), r3(45, 81, 81, '81 (second half), 78 (Rimuru arrives at Walpurgis)'), r3(46, 82, 83, '78 (venue entry, part), 82, 83 (part)')];
    expect(walk(rows, 44)).toMatchObject({ value: 81, kind: 'open' });
    expect(walk(rows, 45)).toMatchObject({ value: 82, kind: 'default', note: 'Skips ch 79, 80, previously adapted in ep 44' }); // its 78 (description) opens the cell
  });
  const tmmTypes = (n: number) => (n === 5 || n === 6 ? 'filler' : n === 4 ? 'mixed' : 'canon');
  it('constructed, tokyo-mew-mew 4 and 7 without their annotation: back half closes → 6', () => {
    const rows = [r3(3, 3, 4, '3-4'), r3(4, 4, 5, '4-5 (front half of ch 5)'), r3(7, 5, 5, '5 (back half)')];
    const i = buildCoverage(rows, [], tmmTypes);
    expect(walkContinue(rows[1], i, { finale: false })).toMatchObject({ value: 5, kind: 'open' });
    expect(walkContinue(rows[2], i, { finale: false })).toMatchObject({ value: 6, stored: false });
  });
  it('tokyo-mew-mew 7 as stored: its partial annotation over 1-10 cancels the close → 5 [open], as stored', () => {
    const rows = [r3(3, 3, 4, '3-4'), r3(4, 4, 5, '4-5 (front half of ch 5)'), r3(7, 5, 5, '5 (back half)')];
    const i = buildCoverage(rows, [{ episode: 4, kind: 'partial', chapters: '1-10' }, { episode: 7, kind: 'partial', chapters: '1-10' }], tmmTypes);
    expect(walkContinue(rows[2], i, { finale: false })).toMatchObject({ value: 5, kind: 'open' });
  });
  it('constructed, zatch-bell 116 and 117 without their annotation: closing scene closes → 184', () => {
    const rows = [r3(116, 182, 183, '182-183'), r3(117, 183, 183, '183 (closing scene only; ch 183 is otherwise adapted at ep 116)')];
    expect(walk(rows, 116)).toMatchObject({ value: 183, kind: 'open' });
    expect(walk(rows, 117)).toMatchObject({ value: 184, stored: false });
  });
  it('zatch-bell 117 as stored: the partial annotations on 183 (eps 116 and 117) cancel the close → 183 [open], as stored; "minus its closing pages" does not close (fist-of-the-north-star 110)', () => {
    const rows = [r3(116, 182, 183, '182-183'), r3(117, 183, 183, '183 (closing scene only; ch 183 is otherwise adapted at ep 116)')];
    expect(walk(rows, 117, [{ episode: 116, kind: 'partial', chapters: '183' }, { episode: 117, kind: 'partial', chapters: '183' }])).toMatchObject({ value: 183, kind: 'open' });
    expect(rd("137 (minus its closing pages — Kenshiro on Kokuoh killing the Imperial Executioner in front of the doubled bounty posters — which the anime cuts entirely)", 137)).toBe('part');
  });
  it('the other closing halves, each on a stored entry', () => {
    expect(rd('13 (latter part), 14, 15, 16', 13)).toBe('part+closes'); // d-gray-man 5
    expect(rd('16 (2nd half), 18, 19', 16)).toBe('part+closes'); // we-never-learn-bokuben 6
    expect(rd("24 (back half — Shaina arrives, the cliff jump)", 24)).toBe('part+closes'); // saint-seiya 30
    expect(rd("43 (closing pages: Daisya's death), 44", 43)).toBe('part+closes'); // d-gray-man 39
    expect(rd('427 (p.15-end), 428, 429, 430', 427)).toBe('part+closes'); // kingdom 125
    expect(rd('62 (p.7-), 55 (part), 63 (part)', 62)).toBe('part+closes'); // hunter-x-hunter 42
    expect(rd('28 (bulk: remaining pages), 29 (most; last few pages left for ep 34)', 28)).toBe('part+closes'); // railgun 33
    expect(rd('28 (bulk: remaining pages), 29 (most; last few pages left for ep 34)', 29)).toBe('part');
    expect(rd('62 (p.1-6)', 62)).toBe('part');
  });
  it('a letter written onto the number is touched, never closing (beastars 18: 66b and 69b air before their first halves)', () => {
    expect(rd('65b, 66b, 67, 68a, 69b', 69)).toBe('part'); expect(rd('65b, 66b, 67, 68a, 69b', 65)).toBe('part');
  });
  it('begun and beginning are opening words (gintama 357, a few_pages row)', () => {
    expect(rd('643(1/2), 644-647, 648(beginning)', 648)).toBe('part');
    expect(rd('13 (begun)', 13)).toBe('part');
  });
  it('another row\'s closing share closes this END too (endOpenAt reads `closes` on the others)', () => {
    const i = buildCoverage([r3(1, 1, 2, '1, 2 (part)'), r3(2, 5, 5, '2 (rest), 5')], [], canon);
    expect(i.endOpenAt(i.rows[0], 1)).toBe(true); expect(i.endOpenAt(i.rows[0], 2)).toBe(false);
    expect(i.finishedBy(2, 2)).toEqual([1, 2]);
  });
  it('a closing share on the END with the next row starting on it stays open (C1 clause a)', () => {
    expect(walk([r3(1, 5, 6, '5, 6 (end)'), r3(2, 6, 7, '6, 7')], 1)).toMatchObject({ value: 6, kind: 'open' });
  });
  it('an annotation that names the chapter cancels its close (as it stands: partial / graft / recap win)', () => {
    const rows = [r3(1, 1, 2, '1, 2 (first half)'), r3(2, 2, 2, '2 (rest)')];
    expect(walk(rows, 2).value).toBe(3);
    expect(walk(rows, 2, [{ episode: 2, kind: 'partial', chapters: '2' }])).toMatchObject({ value: 2, kind: 'open' });
  });
  it('a closing share above the END never finishes there (A47)', () => {
    expect(walk([r3(1, 1, 1, '1, 3 (rest)'), r3(2, 2, 2, '2'), r3(3, 4, 4, '4')], 2).value).toBe(3);
  });
  it('quoted words are stripped before the share words are read', () => {
    expect(rd("348 (Karin joining 'for part of the way')", 348)).toBe('whole');
    expect(rd('348 (Karin joining for part of the way)', 348)).toBe('part');
  });
  it('a chapter first finished later by a closing share is "not adapted until" that episode (finishedLaterBy reads `closes`)', () => {
    expect(walk([r3(1, 1, 3, '1, 3'), r3(2, 4, 4, '2 (rest), 4')], 1).note).toBe('Skips ch 2, not adapted until ep 2');
  });
  it('a scene named only further into a description is not a named scene', () => {
    expect(rd('13 (the duel, then the farewell scene, the dawn)', 13)).toBe('whole');
    expect(rd('13 (the farewell scene, the dawn)', 13)).toBe('part');
  });
  it('cont alone is a middle share (toriko 96, fist-of-the-north-star 24)', () => {
    expect(rd('169(cont)-171', 169)).toBe('part'); expect(rd('26 (cont.)-27', 26)).toBe('part');
  });
  it('the skip note names a chapter other episodes hold only as a part (beastars 25 and 27; words ruled by Sean, 2026-12-16)', () => {
    const rows = [
      r3(25, 101, 104, '99 (part), 98 (part), 100 (part), 101, 104 (part), 119 (part), 73 (part), 156 (part)'),
      r3(26, 110, 113, '101 (tail), 105 (part), 143 (part), 110, 138 (part), 113 (part)'),
      r3(27, 114, 114, '114 (part), 125 (part), 102 (part), 103 (part), 104 (end), 106, 107 (start)'),
    ];
    expect(walk(rows, 25).facts.skips.filter((x) => x.chapter > 100)).toEqual([{ chapter: 102, outcome: 'partly', episodes: [27] }, { chapter: 103, outcome: 'partly', episodes: [27] }]);
    expect(walk(rows, 25).note).toContain('102, 103 partly adapted in ep 27');
  });
});

describe('round 4 (2026-12-16): the cases the re-read of 8354fd9a found uncovered', () => {
  const r4 = (episode: number, start: number | null, chapter: number, span: string | null): CoverageAnchor => ({ episode, chapter, start_chapter: start, chapters_adapted: span });
  const rd = (s: string, n: number) => { const r = spanReadings(s).get(n); return r ? `${r.touch}${r.closes ? '+closes' : ''}` : 'absent'; };
  const note = (rows: CoverageAnchor[], ep: number, anns: { episode: number; kind: string; chapters: string | null }[] = []) => {
    const i = buildCoverage(rows, anns, canon); return walkContinue(i.rows.find((r) => r.episode === ep)!, i, { finale: false }).note;
  };
  it('"from its opening" names the chapter\'s start and never closes, with nothing else to bound it', () => {
    expect(rd('180 (from its opening — Jūkei leaving Leia and Tao)', 180)).toBe('part');
    expect(rd('180 (from the opening)', 180)).toBe('part');
  });
  it('through, until and till bound a "from" share as "to" does', () => {
    expect(rd('13 (from the duel through the fall)', 13)).toBe('part');
    expect(rd('13 (from the duel until the fall)', 13)).toBe('part');
    expect(rd('13 (from the duel till the fall)', 13)).toBe('part');
  });
  // "partly adapted" names only a part the other episode's own words give (three filters)
  const skipOf2 = [r4(1, 1, 1, '1'), r4(2, 3, 4, '3, 4')];
  it('a part a prose head reads is not named "partly adapted"', () => {
    expect(note([...skipOf2, r4(3, 5, 5, '5 + 2 (the duel)')], 2)).toBe('Skips ch 2, not adapted in later ep');
    expect(note([...skipOf2, r4(3, 5, 5, '5, 2 (part)')], 2)).toBe('Skips ch 2, partly adapted in ep 3');
  });
  it('a part an annotation sets is not named "partly adapted" (how a note was filed sizes nothing)', () => {
    expect(note([...skipOf2, r4(3, 5, 5, '5, 2')], 2, [{ episode: 3, kind: 'partial', chapters: '2' }])).toBe('Skips ch 2, not adapted in later ep');
  });
  it('a bare chapter listed above another row\'s END is not named "partly adapted" (dagashi-kashi 3 lists 25 bare above its END)', () => {
    expect(note([r4(1, 1, 5, '1-5'), r4(2, 6, 8, '6, 8'), r4(3, 5, 5, '5, 7')], 2)).toBe('Skips ch 7, not adapted in later ep');
    expect(note([r4(1, 1, 5, '1-5'), r4(2, 6, 8, '6, 8'), r4(3, 5, 5, '5, 7 (part)')], 2)).toBe('Skips ch 7, partly adapted in ep 3');
  });
  it('a chapter named twice keeps the share a later mention gives it', () => {
    expect(spanReadings('40 + 41 (the duel), 40 (part)').get(40)?.share).toBe(true);
  });
  it('one note with both "partly adapted" and "not adapted in later ep" puts them in that order', () => {
    expect(continueNote({ skips: [{ chapter: 12, outcome: 'never', episodes: [] }, { chapter: 13, outcome: 'partly', episodes: [2] }], steppedOver: { chapters: [], episodes: [] }, partial: null }))
      .toBe('Skips ch 12, 13: 13 partly adapted in ep 2; 12 not adapted in later ep');
  });
  it('a quote holding an apostrophe is stripped whole (naruto-shippuden 154: its 409 row is whole)', () => {
    expect(rd("406, 409 (reverse-summoned to Mount Myoboku; 'you'd have to die first')", 409)).toBe('whole');
    expect(rd('409 (first pages)', 409)).toBe('part');
  });
  it('known, left for RM78 step 4: "half" inside a description is read as a share (naruto-shippuden 302: its 557 row is whole)', () => {
    // holding "half" to the brief's positions would also turn naruto-shippuden 142's "408 (Taka half: …)" and
    // tokyo-mew-mew 41's "21 (the Tokyo-harbour red-tide half of the chapter …)", both partially_adapted rows, whole
    expect(rd("557 (the Second Mizukage sealed; Mū's split half; Kabuto's trump card)", 557)).toBe('part');
    expect(rd('408 (Taka half: the Kumo interrogation of Kiyoi Yotsuki)', 408)).toBe('part');
  });
});

describe('healerLeftoverOffWalk (C7 on a series the healer does not walk: a loose series, A40; no instrument, T25)', () => {
  const blank = { continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null };
  it("the witnesses: the retired healer's values, no kind, are leftovers (to-love-ru 32, we-never-learn-bokuben 26)", () => {
    expect(healerLeftoverOffWalk({ continue_chapter: 44, continue_kind: null, continue_note: 'C3 (Sean 2026-08-25): this episode also covered ch 121, 142, 143 ahead of the continue point — skip on arrival unless re-reading.', continue_source: 'healer' })).toBe(true);
    expect(healerLeftoverOffWalk({ continue_chapter: 69, continue_kind: null, continue_note: null, continue_source: 'healer' })).toBe(true);
  });
  it('a healer value with a kind is a leftover too: the kind had a walk behind it once, and none is made here', () => {
    expect(healerLeftoverOffWalk({ ...blank, continue_chapter: 12, continue_kind: 'walk', continue_source: 'healer' })).toBe(true);
  });
  it('a curated row is never the healer\'s, with a kind or without (ouran-high-school-host-club 26; rosario-vampire 13)', () => {
    expect(healerLeftoverOffWalk({ ...blank, continue_chapter: 37, continue_source: 'manual' })).toBe(false);
    expect(healerLeftoverOffWalk({ ...blank, continue_chapter: 20, continue_kind: 'post_series', continue_note: 'C5 post-series', continue_source: 'manual' })).toBe(false);
    expect(healerLeftoverOffWalk({ ...blank, continue_chapter: 86, continue_source: 'source' })).toBe(false);
  });
  it('a row with nothing stored is no leftover; a value, a kind or a note nobody claimed is one', () => {
    expect(healerLeftoverOffWalk(blank)).toBe(false);
    expect(healerLeftoverOffWalk({ ...blank, continue_chapter: 5 })).toBe(true);
    expect(healerLeftoverOffWalk({ ...blank, continue_kind: 'walk' })).toBe(true);
    expect(healerLeftoverOffWalk({ ...blank, continue_note: 'Skips ch 4' })).toBe(true);
  });
});

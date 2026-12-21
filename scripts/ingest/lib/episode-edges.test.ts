import { describe, expect, it } from 'vitest';
import { deriveEnd, deriveStart, edgeKey, edgeRowsOf, isEdgeRow, isMainRunRow, isStoryRow, reshownOverAPart, reshownOverAPartLine, type EdgeRow, type EdgeSourceRow } from './episode-edges';

const r = (unit: number, extent: EdgeRow['extent'] = 'whole', more: Partial<EdgeRow> = {}): EdgeRow => ({ unit, extent, reshown: false, ...more });

describe('deriveStart (A10, ruled again 2026-12-20)', () => {
  it('a first showing of the chapter before START is the START, at any size (Naruto 94: 165 p.14-19)', () => {
    expect(deriveStart([r(165, 'partially_adapted'), r(166), r(167)], 166)).toMatchObject({ start: 165, reason: 'first-showing-before' });
  });
  it('a re-shown page never counts, a first-time part of the same chapter does (My Hero Academia 61)', () => {
    expect(deriveStart([r(117, 'partially_adapted', { reshown: true }), r(117, 'partially_adapted'), r(118), r(121)], 118).start).toBe(117);
    expect(deriveStart([r(117, 'partially_adapted', { reshown: true }), r(118), r(121)], 118)).toMatchObject({ start: 118, reason: 'holds' });
  });
  it('a moved scene and a glimpse never set START', () => {
    expect(deriveStart([r(72, 'moved_scene'), r(73), r(74)], 73).reason).toBe('holds');
    expect(deriveStart([r(9, 'partially_adapted', { story_weight: 'glimpse' }), r(10)], 10).reason).toBe('holds');
  });
  it('a stored START whose own chapter is only re-shown here moves to the next (Kimi ni Todoke 39: 46 a reprise of what ep 38 adapted)', () => {
    expect(deriveStart([r(258, 'whole', { reshown: true }), r(259), r(260)], 258)).toMatchObject({ start: 259, reason: 'start-not-shown' });
  });
  it('a story row two chapters or more before START is reported, never moved (A12)', () => {
    expect(deriveStart([r(85), r(88), r(89)], 88)).toMatchObject({ start: 88, reason: 'holds', beyond: 85 });
  });
  it('no rows: nothing is derived', () => {
    expect(deriveStart([], 10)).toMatchObject({ start: 10, reason: 'no-rows' });
  });
});

describe('deriveEnd (A47, ruled again 2026-12-20)', () => {
  it('a first-time tail of the next chapter is the END, at any size (Kingdom 103: 364 p.1-5)', () => {
    expect(deriveEnd([r(359, 'partially_adapted'), r(360), r(363), r(364, 'partially_adapted')], 363)).toMatchObject({ end: 364, reason: 'first-showing-after' });
  });
  it('a later scene pulled forward and stored as a moved scene never moves END (call 3: Demon Slayer 25)', () => {
    expect(deriveEnd([r(50), r(51), r(53, 'moved_scene')], 51).reason).toBe('holds');
  });
  it('a stored END whose own chapter is only a moved scene here moves back', () => {
    expect(deriveEnd([r(130, 'partially_adapted'), r(131), r(138), r(139, 'moved_scene')], 139)).toMatchObject({ end: 138, reason: 'end-not-shown' });
  });
  it('a story row two chapters or more past END is reported, never moved', () => {
    expect(deriveEnd([r(195), r(199), r(205, 'partially_adapted')], 199)).toMatchObject({ end: 199, reason: 'holds', beyond: 205 });
  });
});

// RULES.md line 23 (RM78 step 4; the blind check of 2026-12-20): a row marked out of order is no row an edge rests on.
describe('placement: a row marked out_of_order never sets START or END, as a moved scene never does', () => {
  const marked = { placement: 'out_of_order' };
  it('deriveEnd: a whole chapter told out of order just past END never moves it; in order, or not read yet, it does', () => {
    expect(deriveEnd([r(50), r(51), r(52, 'whole', marked)], 51)).toMatchObject({ end: 51, reason: 'holds', beyond: null });
    expect(deriveEnd([r(50), r(51), r(52, 'whole', { placement: 'in_order' })], 51)).toMatchObject({ end: 52, reason: 'first-showing-after' });
    expect(deriveEnd([r(50), r(51), r(52)], 51)).toMatchObject({ end: 52, reason: 'first-showing-after' });
  });
  it('deriveEnd: a stored END whose own row is marked moves back to the story row before it; a marked row far past END is not reported', () => {
    expect(deriveEnd([r(138), r(139, 'whole', marked)], 139)).toMatchObject({ end: 138, reason: 'end-not-shown' });
    expect(deriveEnd([r(195), r(199), r(205, 'partially_adapted', marked)], 199)).toMatchObject({ end: 199, reason: 'holds', beyond: null });
  });
  it('deriveStart: a marked row before START never moves it nor is reported; a stored START whose own row is marked moves to the next', () => {
    expect(deriveStart([r(72, 'whole', marked), r(73), r(74)], 73)).toMatchObject({ start: 73, reason: 'holds', beyond: null });
    expect(deriveStart([r(60, 'whole', marked), r(73), r(74)], 73)).toMatchObject({ start: 73, reason: 'holds', beyond: null });
    expect(deriveStart([r(258, 'whole', marked), r(259), r(260)], 258)).toMatchObject({ start: 259, reason: 'start-not-shown' });
  });
  it('isEdgeRow is isStoryRow less the marked rows; isMainRunRow is an edge row between START and END', () => {
    expect([isStoryRow(r(5, 'whole', marked)), isEdgeRow(r(5, 'whole', marked)), isEdgeRow(r(5)), isEdgeRow(r(5, 'moved_scene'))]).toEqual([true, false, true, false]);
    expect([isMainRunRow(r(5), 4, 6), isMainRunRow(r(5, 'whole', marked), 4, 6), isMainRunRow(r(7), 4, 6), isMainRunRow(r(3), 4, 6), isMainRunRow(r(3), null, 6)]).toEqual([true, false, false, false, true]);
  });
  it('edgeRowsOf carries a stored mark, and leaves a row nobody has read as it was', () => {
    const src = (chapter: number, placement?: string | null): EdgeSourceRow => ({ series_id: 's', episode: 1, chapter, volume: null, extent: 'whole', reshown: false, placement });
    expect(edgeRowsOf([src(5, 'out_of_order'), src(6, null), src(7)], new Map()).get(edgeKey('s', 1))).toEqual([
      { unit: 5, extent: 'whole', reshown: false, story_weight: null, placement: 'out_of_order' },
      { unit: 6, extent: 'whole', reshown: false, story_weight: null },
      { unit: 7, extent: 'whole', reshown: false, story_weight: null },
    ]);
  });
});

describe('edgeRowsOf (T24: a position whose sentence leads with a volume is counted in volumes)', () => {
  const src = (episode: number | null, chapter: number | string | null, volume: number | null, o: Partial<EdgeSourceRow> = {}): EdgeSourceRow => ({ series_id: 's', episode, chapter, volume, extent: 'whole', reshown: false, ...o });
  it('the unit is the volume where the sentence leads with one, the chapter where it does not (re-zero 51 beside a chapter-space position)', () => {
    const rows = [src(51, 7, 20, { extent: 'partially_adapted' }), src(51, 1, 21), src(52, '84', 9, { extent: 'partially_adapted' }), src(52, 85, 9, { story_weight: 'glimpse' })];
    const got = edgeRowsOf(rows, new Map([[edgeKey('s', 51), "v20 ch 7 (from the proposal to the chapter's end), v21 prologue, v21 ch 1"], [edgeKey('s', 52), '84 (p.17-18), 85']]));
    expect(got.get(edgeKey('s', 51))).toEqual([{ unit: 20, extent: 'partially_adapted', reshown: false, story_weight: null }, { unit: 21, extent: 'whole', reshown: false, story_weight: null }]);
    expect(got.get(edgeKey('s', 52))).toEqual([{ unit: 84, extent: 'partially_adapted', reshown: false, story_weight: null }, { unit: 85, extent: 'whole', reshown: false, story_weight: 'glimpse' }]);
  });
  it('a watch position is not read; with no sentence a position is in chapters, and a row with no chapter has no unit', () => {
    const got = edgeRowsOf([src(null, 3, 1), src(4, null, 2), src(5, 6, 1)], new Map());
    expect([...got.keys()]).toEqual([edgeKey('s', 4), edgeKey('s', 5)]);
    expect(got.get(edgeKey('s', 4))).toEqual([{ unit: null, extent: 'whole', reshown: false, story_weight: null }]);
    expect(got.get(edgeKey('s', 5))?.map((x) => x.unit)).toEqual([6]);
  });
});

describe('isStoryRow', () => {
  it('a row with no unit is never story', () => {
    expect(isStoryRow({ unit: null, extent: 'whole', reshown: false })).toBe(false);
  });
});

describe('reshownOverAPart (RM101: re-shown belongs on the pages shown before, never on the chapter)', () => {
  const r = (episode: number, chapter: number, extent: EdgeSourceRow['extent'], o: Partial<EdgeSourceRow> = {}): EdgeSourceRow => ({ series_id: 's', episode, chapter, volume: null, extent, reshown: false, story_weight: null, ...o });
  it('a whole re-shown row whose every earlier showing is a part is listed (My Hero Academia 114: ch 258, three teaser pages in 113)', () => {
    const rows = [r(113, 257, 'whole'), r(113, 258, 'partially_adapted'), r(113, 258, 'partially_adapted'), r(114, 258, 'whole', { reshown: true }), r(114, 259, 'whole')];
    const got = reshownOverAPart(rows);
    expect(got).toEqual([{ series_id: 's', episode: 114, chapter: 258, volume: null, work: null, extent: 'whole', pages: null, earlier: [{ episode: 113, extent: 'partially_adapted', pages: null }, { episode: 113, extent: 'partially_adapted', pages: null }] }]);
    expect(reshownOverAPartLine(got[0])).toMatch(/s: ep 114 ch 258 is stored re-shown whole.*ep 113 partially_adapted\).*A10, A47/);
  });
  it('the fault is gone once the row is not re-shown: the proof can fail', () => {
    expect(reshownOverAPart([r(113, 258, 'partially_adapted'), r(114, 258, 'whole')])).toEqual([]);
  });
  it('an earlier whole showing makes the re-showing true (Kimi ni Todoke 39: 46 whole in ep 38)', () => {
    expect(reshownOverAPart([r(38, 46, 'whole'), r(39, 46, 'whole', { reshown: true })])).toEqual([]);
    expect(reshownOverAPart([r(37, 46, 'partially_adapted'), r(38, 46, 'shortened'), r(39, 46, 'whole', { reshown: true })])).toEqual([]);
  });
  it('a re-shown PART over an earlier part is a page-level claim, not listed', () => {
    expect(reshownOverAPart([r(60, 117, 'partially_adapted'), r(61, 117, 'partially_adapted', { reshown: true })])).toEqual([]);
  });
  it('an earlier moved scene or glimpse is a part; a later or a re-shown row is no earlier showing; no earlier row at all is not this fault', () => {
    expect(reshownOverAPart([r(10, 5, 'moved_scene'), r(12, 5, 'shortened', { reshown: true })])).toHaveLength(1);
    expect(reshownOverAPart([r(10, 5, 'whole', { story_weight: 'glimpse' }), r(12, 5, 'whole', { reshown: true })])).toHaveLength(1);
    expect(reshownOverAPart([r(12, 5, 'whole', { reshown: true }), r(14, 5, 'partially_adapted')])).toEqual([]);
    expect(reshownOverAPart([r(10, 5, 'partially_adapted', { reshown: true }), r(12, 5, 'whole', { reshown: true })])).toEqual([]);
  });
  it('a re-shown part whose pages no earlier showing holds is listed; one page shared and it is not (World Trigger 74: 121 p.1-11 against ep 73 p.15-19)', () => {
    const p = (episode: number, from: number, to: number | null, o: Partial<EdgeSourceRow> = {}) => r(episode, 121, 'partially_adapted', { pages_from: from, pages_to: to, ...o });
    const got = reshownOverAPart([p(73, 15, 19), p(74, 1, 11, { reshown: true })]);
    expect(got).toHaveLength(1);
    expect(reshownOverAPartLine(got[0])).toMatch(/ep 74 ch 121 p\.1-11 is stored re-shown, and no earlier showing holds those pages \(ep 73 partially_adapted p\.15-19\)/);
    expect(reshownOverAPart([p(73, 1, 8), p(73, 12, 13), p(74, 9, 19, { reshown: true })])).toEqual([]); // p.12-13 were shown
    expect(reshownOverAPart([p(73, 10, null), p(74, 12, 14, { reshown: true })])).toEqual([]); // "p.10 onward" holds them
    expect(reshownOverAPart([r(73, 121, 'partially_adapted'), p(74, 1, 11, { reshown: true })])).toEqual([]); // an earlier part with no pages: undecidable, not listed
    expect(reshownOverAPart([r(73, 121, 'whole'), p(74, 1, 11, { reshown: true })])).toEqual([]);
  });
  // the blind read of 2026-12-20: each fault it found, as a case
  it('the unit is the work, the volume and the chapter: another work\'s chapter 5, or another volume\'s chapter 1, is no earlier showing, and no cover either', () => {
    expect(reshownOverAPart([r(10, 5, 'partially_adapted'), r(12, 5, 'whole', { reshown: true, work: 'gaiden' })])).toEqual([]);
    expect(reshownOverAPart([r(1, 1, 'partially_adapted', { volume: 1 }), r(6, 1, 'whole', { reshown: true, volume: 2 })])).toEqual([]);
    expect(reshownOverAPart([r(1, 5, 'whole', { work: 'spin' }), r(5, 5, 'partially_adapted'), r(6, 5, 'whole', { reshown: true })])).toHaveLength(1);
    expect(reshownOverAPart([r(1, 1, 'whole', { volume: 1 }), r(5, 1, 'partially_adapted', { volume: 2 }), r(6, 1, 'whole', { reshown: true, volume: 2 })])).toHaveLength(1);
  });
  it('a row counted in volumes (no chapter, T24) is read by its volume', () => {
    const v = (episode: number, extent: EdgeSourceRow['extent'], o: Partial<EdgeSourceRow> = {}): EdgeSourceRow => ({ series_id: 's', episode, chapter: null, volume: 2, extent, reshown: false, story_weight: null, ...o });
    const got = reshownOverAPart([v(3, 'partially_adapted'), v(4, 'whole', { reshown: true })]);
    expect(got).toHaveLength(1);
    expect(reshownOverAPartLine(got[0])).toMatch(/s: ep 4 vol 2 is stored re-shown whole/);
  });
  it('a film or an OVA at a watch position that first shows the chapter whole makes the re-showing true; its part does not', () => {
    const film = (extent: EdgeSourceRow['extent']): EdgeSourceRow => ({ series_id: 's', episode: null, chapter: 5, volume: null, extent, reshown: false, story_weight: null });
    expect(reshownOverAPart([r(10, 5, 'partially_adapted'), film('whole'), r(14, 5, 'whole', { reshown: true })])).toEqual([]);
    expect(reshownOverAPart([r(10, 5, 'partially_adapted'), film('partially_adapted'), r(14, 5, 'whole', { reshown: true })])).toHaveLength(1);
  });
  it('parts in two earlier episodes may hold the whole chapter between them: not decided, not listed; a re-shown glimpse claims no chapter', () => {
    expect(reshownOverAPart([r(72, 9, 'partially_adapted', { pages_from: 1, pages_to: 10 }), r(73, 9, 'partially_adapted', { pages_from: 11, pages_to: 19 }), r(74, 9, 'whole', { reshown: true })])).toEqual([]);
    expect(reshownOverAPart([r(72, 9, 'moved_scene'), r(73, 9, 'partially_adapted'), r(74, 9, 'whole', { reshown: true })])).toHaveLength(1); // one episode's part and a moved scene
    expect(reshownOverAPart([r(10, 5, 'partially_adapted'), r(12, 5, 'whole', { reshown: true, story_weight: 'glimpse' })])).toEqual([]);
  });
  it('pages given by their last page alone start at 1; a shortened row is called shortened', () => {
    const p = (episode: number, from: number | null, to: number | null, o: Partial<EdgeSourceRow> = {}) => r(episode, 121, 'partially_adapted', { pages_from: from, pages_to: to, ...o });
    expect(reshownOverAPart([p(73, 15, 19), p(74, null, 11, { reshown: true })])).toHaveLength(1);
    expect(reshownOverAPart([p(73, null, 12), p(74, 5, 11, { reshown: true })])).toEqual([]);
    expect(reshownOverAPartLine(reshownOverAPart([r(10, 5, 'partially_adapted'), r(12, 5, 'shortened', { reshown: true })])[0])).toMatch(/is stored re-shown shortened/);
  });
  it('another series, or another chapter, is never an earlier showing', () => {
    expect(reshownOverAPart([r(1, 5, 'partially_adapted', { series_id: 'other' }), r(1, 6, 'partially_adapted'), r(2, 5, 'whole', { reshown: true })])).toEqual([]);
  });
});

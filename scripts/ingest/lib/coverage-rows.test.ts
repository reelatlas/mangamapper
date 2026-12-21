// RM78 step 4, pieces 3 and 4 (my rulings of 2026-12-20): the coverage walk and the continue note read the rows of
// episode_chapters. One or more cases for each line of docs/restructure/2026-12-20-rm78-step4/RULES.md the walk holds
// (1 to 11, 13 to 20, 22), named by its line number, on small hand-built series walked through
// lib/continues.ts#walkSeries, as the healer, the census and a plan walk them. The cases named after a series are the
// page's own (docs/restructure/2026-12-20-rm78-step4/page/data.json), rebuilt from the rows it prints. An episode's
// sentence is left empty, or says something else on purpose, wherever its rows are what must be read. No database, no
// clock.
import { describe, expect, it } from 'vitest';
import { walkKey, walkSeries } from './continues';
import { BEGUN_WINDOW, formatNumbers, type CoverageIndex, type WalkResult } from './coverage';
import { groupChapterRows, type WalkChapterRow } from './walk-input';

const S = 'a-series';
type Row = Partial<WalkChapterRow>;
type Ep = {
  ep: number;
  /** the stored START and END; an episode with no END holds no position */
  start?: number | null;
  end?: number | null;
  /** the sentence (chapter_anchors.chapters_adapted) */
  says?: string | null;
  type?: string;
  rows?: Row[];
  continue_source?: string | null;
};
type Options = { status?: string; source_type?: string; mapping_mode?: string; annotations?: { episode: number; kind: string; chapters: string | null }[] };

function walked(eps: Ep[], o: Options = {}) {
  const series = [{ id: S, status: o.status ?? 'releasing', mapping_mode: o.mapping_mode ?? 'chapter', source_type: o.source_type ?? 'manga' }];
  const anchors = eps.filter((e) => e.end != null).map((e) => ({ series_id: S, episode: e.ep, chapter: e.end!, start_chapter: e.start ?? null, chapters_adapted: e.says ?? null, continue_source: e.continue_source ?? null }));
  const types = eps.map((e) => ({ series_id: S, number: e.ep, type: e.type ?? 'canon' }));
  let id = 0;
  const rows = eps.flatMap((e) => (e.rows ?? []).map((r, k): WalkChapterRow => ({
    id: ++id, series_id: S, episode: e.ep, watch_position: null, seq: k + 1, work: null, volume: null, chapter: null, extent: 'whole', story_weight: null,
    pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: 'manual', source_kind: null, certainty: 'researched', verdict: null, ...r,
  })));
  const { walks, indexes } = walkSeries(series, anchors, (o.annotations ?? []).map((a) => ({ ...a, series_id: S })), types, 'healer', { chapterRows: groupChapterRows(rows) });
  const index = indexes.get(S) as CoverageIndex;
  const of = (ep: number): WalkResult => walks.get(walkKey(S, ep))!;
  return {
    of, index, walks,
    /** the chapters list as the screen writes it */
    list: (ep: number): string => formatNumbers(of(ep).facts.cell),
    /** the continue point and its kind */
    point: (ep: number): [number, string] => [of(ep).value, of(ep).kind],
    note: (ep: number): string => of(ep).note,
    skipped: (ep: number): number[] => of(ep).facts.skips.map((s) => s.chapter),
  };
}

const ch = (chapter: number, extent: WalkChapterRow['extent'] = 'whole', o: Row = {}): Row => ({ chapter, extent, ...o });
const part = (chapter: number, o: Row = {}): Row => ch(chapter, 'partially_adapted', o);
const shortened = (chapter: number, o: Row = {}): Row => ch(chapter, 'shortened', o);
const scene = (chapter: number, o: Row = {}): Row => ch(chapter, 'moved_scene', o);
const glimpse = (chapter: number, o: Row = {}): Row => ch(chapter, 'partially_adapted', { story_weight: 'glimpse', ...o });
const reshown = (chapter: number, from: number | null, o: Row = {}): Row => ch(chapter, 'whole', { reshown: true, first_episode: from, ...o });
const pages = (from: number, to: number | null): Row => ({ pages_from: from, pages_to: to });
const outOfOrder: Row = { placement: 'out_of_order' };
const workedOut: Row = { certainty: 'worked_out' };
const run = (from: number, to: number): Row[] => Array.from({ length: to - from + 1 }, (_, k) => ch(from + k));

describe('an episode with a position and no rows keeps today\'s reading of its sentence', () => {
  it('its chapters list, value, kind and note are the sentence\'s', () => {
    const w = walked([{ ep: 22, start: 41, end: 43, says: '41, 42, 43 (pp.1-15, 22-43)' }]);
    expect(w.list(22)).toBe('41-43');
    expect(w.point(22)).toEqual([43, 'open']);
    expect(w.note(22)).toBe('Ch 43 partially adapted');
    expect(w.of(22).facts.rows).toBeUndefined();
    expect(w.index.rowsOf(w.index.rows[0])).toBeNull();
  });
  it('line 13: it gets today\'s note, unchanged: the open END alone, never a part earlier in its list', () => {
    const w = walked([{ ep: 17, start: 29, end: 30, says: '29 (pp.25-50), 30' }, { ep: 18, start: 31, end: 34, says: '31, 34 (pp.1-27)' }]);
    expect(w.note(17)).toBe('');
    expect(w.note(18)).toBe('Skips ch 32, 33, not adapted in later ep · Ch 34 partially adapted');
  });
});

// PIECE 3 (lines 1 to 11, 19, 20, 22): the list, where a chapter is finished, the continue point
describe('the shape: rows where an episode has them, its sentence where it has none, one index', () => {
  it('an episode with rows is read from them, whatever its sentence says', () => {
    const w = walked([{ ep: 22, start: 41, end: 43, says: '41, 42, 43 (pp.1-15, 22-43)', rows: [ch(41), ch(42), ch(43)] }, { ep: 23, start: 44, end: 45, rows: run(44, 45) }]);
    expect(w.point(22)).toEqual([44, 'default']);
    expect(w.index.rowsOf(w.index.rows[0])?.map((x) => [x.unit, x.kind])).toEqual([[41, 'whole'], [42, 'whole'], [43, 'whole']]);
  });
  it('an episode without rows between two with rows: its sentence feeds the same index (mixed feeding)', () => {
    const w = walked([
      { ep: 1, start: 10, end: 11, rows: [ch(10), part(11)] },
      { ep: 2, start: 11, end: 12, says: '11 (the rest), 12' },
      { ep: 3, start: 13, end: 13, rows: [ch(13)] },
      { ep: 4, start: 9, end: 9, rows: [ch(9)] },
    ]);
    expect(w.point(1)).toEqual([11, 'open']); // the next episode starts on 11, by its stored START
    expect(w.index.finishedAt(11, 1)).toBe(false);
    expect(w.index.finishedAt(11, 2)).toBe(true); // the sentence's closing share at its START
    expect(w.point(2)).toEqual([13, 'default']);
    // ep 4 goes back to 9: 10 is ep 1's row, 11 and 12 ep 2's sentence, 13 ep 3's row
    expect(w.point(4)).toEqual([14, 'walk']);
    expect(w.of(4).facts.steppedOver).toEqual({ chapters: [10, 11, 12, 13], episodes: [1, 2, 3] });
  });
  it('a chapter a waiting list names later is never counted finished by one partial row (step 3\'s record)', () => {
    const w = walked([{ ep: 5, start: 20, end: 20, rows: [part(20)] }, { ep: 6, start: 22, end: 22, says: '22, 20 (p.3-5)' }]);
    expect(w.index.finishedAt(20, 5)).toBe(false);
    expect(w.index.finishedAt(20, 6)).toBe(false);
    expect(w.point(5)).toEqual([20, 'open']);
  });
  it('a waiting list that showed a part earlier is a showing: the row\'s part after it is the last, and finishes', () => {
    const w = walked([{ ep: 4, start: 18, end: 20, says: '18, 19, 20 (p.1-9)' }, { ep: 5, start: 20, end: 21, rows: [part(20), ch(21)] }]);
    expect(w.point(4)).toEqual([20, 'open']);
    expect(w.index.finishedAt(20, 4)).toBe(false);
    expect(w.index.finishedAt(20, 5)).toBe(true);
    expect(w.point(5)).toEqual([22, 'default']);
  });
  it('a scrap in a waiting list\'s words is no showing of story: the one partial row after it finishes nothing', () => {
    const w = walked([{ ep: 4, start: 18, end: 19, says: '18, 19, 20 (flashback)' }, { ep: 5, start: 20, end: 20, rows: [part(20)] }]);
    expect(w.index.finishedAt(20, 5)).toBe(false);
  });
  it('another work\'s rows are not this series\' chapters: out of the list and of the index', () => {
    const w = walked([{ ep: 1, start: 5, end: 6, rows: [ch(5), ch(6), ch(3, 'whole', { work: 'Spin-off' })] }]);
    expect(w.list(1)).toBe('5, 6');
    expect(w.index.byChapter.has(3)).toBe(false);
    expect(w.note(1)).toBe('');
  });
  it('an episode whose rows are all another work\'s has no rows of its own: its sentence is read', () => {
    const w = walked([{ ep: 1, start: 8, end: 8, says: '8 (p.1-5)', rows: [ch(2, 'whole', { work: 'Spin-off' })] }]);
    expect(w.list(1)).toBe('8');
    expect(w.point(1)).toEqual([8, 'open']);
    expect(w.note(1)).toBe('Ch 8 partially adapted');
  });
  it('T24, a series that counts in volumes, on rows: a unit inside a volume is a part of it, a volume alone what its extent says', () => {
    const inVolume = (volume: number, from: number, to: number): Row[] => Array.from({ length: to - from + 1 }, (_, k) => ({ chapter: from + k, volume }));
    const w = walked([
      { ep: 1, start: 1, end: 1, says: 'v1 ch 1-3', rows: inVolume(1, 1, 3) },
      { ep: 2, start: 1, end: 2, says: 'v1 ch 4-6, v2', rows: [...inVolume(1, 4, 6), { chapter: null, volume: 2 }] },
      { ep: 3, start: 3, end: 3, says: null, rows: [{ chapter: null, volume: 3, extent: 'shortened' }] },
    ], { source_type: 'light_novel' });
    expect(w.list(1)).toBe('1');
    expect(w.point(1)).toEqual([1, 'open']);
    expect(w.list(2)).toBe('1, 2');
    expect(w.index.finishedAt(1, 1)).toBe(false);
    expect(w.index.finishedAt(1, 2)).toBe(true); // the volume's last part
    expect(w.point(2)).toEqual([3, 'default']);
    expect(w.list(3)).toBe('3'); // no sentence: the series' unit says the rows are volumes
    expect(w.point(3)).toEqual([4, 'default']);
  });
  it('a row that names a volume alone has no unit on a position counted in chapters, and is not read', () => {
    const w = walked([{ ep: 1, start: 5, end: 6, rows: [ch(5), ch(6), { chapter: null, volume: 9 }] }]);
    expect(w.list(1)).toBe('5, 6');
    expect(w.index.byChapter.has(9)).toBe(false);
  });
  it('a fractional chapter keeps its own number on the rows, as the edges read it: 27.5 told whole never finishes 27', () => {
    const w = walked([{ ep: 1, start: 27, end: 28, rows: [ch(27), ch(27.5), ch(28)] }]);
    expect(w.list(1)).toBe('27, 27.5, 28');
    expect(w.skipped(1)).toEqual([]);
    expect(w.point(1)).toEqual([29, 'default']);
    const bonus = walked([{ ep: 1, start: 27, end: 27.5, rows: [part(27), ch(27.5)] }]);
    expect(bonus.list(1)).toBe('27, 27.5');
    expect(bonus.index.finishedAt(27, 1)).toBe(false);
    expect(bonus.index.finishedAt(27.5, 1)).toBe(true);
    expect(bonus.point(1)).toEqual([28, 'default']); // from the next whole number, as a fractional END always continued
  });
  it('the scopes, A44 and the finale keep working: a loose series is not walked; a finished series\' last row is post_series', () => {
    expect(walked([{ ep: 1, start: 1, end: 2, rows: run(1, 2) }], { mapping_mode: 'loose' }).walks.size).toBe(0);
    const w = walked([{ ep: 35, start: 106, end: 109, rows: run(106, 109) }, { ep: 36, start: 110, end: 112, rows: [scene(108), ...run(110, 112)] }], { status: 'finished' });
    expect(w.point(35)).toEqual([110, 'default']);
    expect(w.point(36)).toEqual([113, 'post_series']);
  });
  it('line 12 is not applied here, and the walk\'s result stands for a hand-set row as for any other', () => {
    const w = walked([{ ep: 1, start: 1, end: 2, rows: [ch(1), part(2)], continue_source: 'manual' }]);
    expect(w.point(1)).toEqual([2, 'open']);
    expect(w.of(1).stored).toBe(true);
  });
});

describe('lines 1 to 3: the chapters list', () => {
  it('line 1: every chapter the episode adapts, whole, shortened or in part, in number order, whatever the rows\' order', () => {
    const w = walked([{ ep: 1, start: 104, end: 107, says: '104', rows: [part(107), part(104), ch(106), shortened(105)] }]);
    expect(w.of(1).facts.cell).toEqual([104, 105, 106, 107]); // the list itself: formatNumbers would sort any order
    expect(w.list(1)).toBe('104-107');
  });
  it('line 2: a scene from another chapter, a glimpse and a re-shown chapter stay out of the list', () => {
    const w = walked([{ ep: 1, start: 1, end: 3, rows: run(1, 3) }, { ep: 5, start: 50, end: 51, rows: [reshown(3, 1), ch(50), ch(51), scene(53), glimpse(54)] }]);
    expect(w.list(5)).toBe('50, 51');
    expect(w.index.finishedAt(53, 5)).toBe(false);
    expect(w.index.finishedAt(54, 5)).toBe(false);
  });
  it('line 2: a stored START its rows hold only re-shown is out of the list; the walk moves no edge (kingdom 82)', () => {
    const w = walked([{ ep: 82, start: 276, end: 280, rows: [reshown(276, 81, { extent: 'partially_adapted' }), ...run(277, 280)] }]);
    expect(w.list(82)).toBe('277-280');
    expect(w.of(82).end).toBe(280);
    expect(w.index.startOf(w.index.rows[0])).toBe(276);
    expect(w.point(82)).toEqual([281, 'default']);
  });
  it('line 3: a whole row outside START to END is in the list and finishes its chapter; its gap is skipped chapters like any other; it never moves the point', () => {
    const w = walked([
      { ep: 1, start: 100, end: 103, rows: run(100, 103) },
      { ep: 2, start: 104, end: 107, rows: [...run(104, 107), ch(150)] },
      { ep: 3, start: 149, end: 149, rows: [ch(149)] },
    ]);
    expect(w.list(2)).toBe('104-107, 150');
    expect(w.of(2).end).toBe(107); // a whole row far outside the run does not pull an edge
    expect(w.index.finishedAt(150, 2)).toBe(true);
    // the skips are counted over the list, as the walk always counted them over a sentence's (jujutsu-kaisen 30 on the page)
    expect(w.skipped(2)).toEqual(Array.from({ length: 42 }, (_, k) => 108 + k));
    expect(w.of(2).facts.skips[41]).toEqual({ chapter: 149, outcome: 'later', episodes: [3] });
    expect(w.point(2)).toEqual([108, 'default']);
    // a later episode steps past the chapter that row finished
    expect(w.point(3)).toEqual([151, 'walk']);
  });
  it('line 3: a bigger piece from elsewhere is a part, and a part is in the list: it touches its chapter, its gap is skipped chapters, and it never moves the point', () => {
    const w = walked([{ ep: 1, start: 100, end: 103, rows: run(100, 103) }, { ep: 2, start: 104, end: 107, rows: [part(60), ...run(104, 107)] }]);
    expect(w.list(2)).toBe('60, 104-107');
    expect(w.index.finishedAt(60, 2)).toBe(false);
    expect(w.skipped(2)).toEqual(Array.from({ length: 43 }, (_, k) => 61 + k));
    expect(w.of(2).facts.skips[42]).toEqual({ chapter: 103, outcome: 'previous', episodes: [1] });
    expect(w.point(2)).toEqual([108, 'default']);
  });
  it('line 3: a row marked out_of_order inside START to END is in the list and finishes its chapter; the point and the skips are as without the mark', () => {
    const rows = (mark: Row): Row[] => [ch(104), ch(105), ch(107, 'whole', mark), ch(110)];
    const marked = walked([{ ep: 1, start: 104, end: 110, rows: rows(outOfOrder) }]);
    const plain = walked([{ ep: 1, start: 104, end: 110, rows: rows({}) }]);
    for (const w of [marked, plain]) {
      expect(w.list(1)).toBe('104, 105, 107, 110');
      expect(w.index.finishedAt(107, 1)).toBe(true);
      expect(w.skipped(1)).toEqual([106, 108, 109]);
      expect(w.point(1)).toEqual([111, 'default']);
    }
  });
  it('line 3: a chapter far out of order in the list: marked out_of_order or not read yet, its gap is counted the same (pinned, an open question for the session)', () => {
    const marked = walked([{ ep: 1, end: 107, rows: [ch(60, 'whole', outOfOrder), ...run(104, 107)] }]);
    const unread = walked([{ ep: 1, end: 107, rows: [ch(60), ...run(104, 107)] }]);
    for (const w of [marked, unread]) {
      expect(w.list(1)).toBe('60, 104-107');
      expect(w.skipped(1)).toHaveLength(43); // 61 to 103
      expect(w.point(1)).toEqual([108, 'default']);
    }
  });
  it('line 3: two chapters of the list more than 100 apart are another numbering: no skip between them, as on a sentence', () => {
    const w = walked([{ ep: 1, start: 589, end: 589, rows: [ch(1), ch(589)] }]);
    expect(w.list(1)).toBe('1, 589');
    expect(w.skipped(1)).toEqual([]);
  });
});

describe('lines 4 and 5: a glimpse, and the rest of a chapter after one', () => {
  it('line 4: a glimpse never finishes its chapter and never opens it (demon-slayer 31)', () => {
    const before: Ep = { ep: 30, start: 58, end: 59, rows: run(58, 59) };
    const seen: Ep = { ep: 31, start: 60, end: 61, rows: [ch(60), ch(61), glimpse(62, pages(1, 2))] };
    // the glimpse is no showing of story: a later lone part of 62 finishes nothing, so an episode that goes back to 57
    // stops on 62 (were the glimpse a part, ep 32's would be the last of two and the point would read 65)
    const later = walked([before, seen, { ep: 32, start: 63, end: 64, rows: [part(62), ...run(63, 64)] }, { ep: 33, start: 57, end: 57, rows: [ch(57)] }]);
    expect(later.point(33)).toEqual([62, 'walk']);
    const w = walked([seen, { ep: 32, start: 63, end: 64, rows: run(63, 64) }]);
    expect(w.list(31)).toBe('60, 61');
    expect(w.of(31).kind).toBe('default');
    expect(w.index.finishedAt(62, 32)).toBe(false);
    expect(w.of(32).facts.skips).toEqual([{ chapter: 62, outcome: 'never', episodes: [] }]);
  });
  it('line 4: a first showing that carries the story is a part at any size: one page opens the END', () => {
    const w = walked([{ ep: 1, start: 70, end: 71, rows: [ch(70), part(71, pages(1, 1))] }]);
    expect(w.list(1)).toBe('70, 71');
    expect(w.point(1)).toEqual([71, 'open']);
  });
  it('line 5: the rest of a chapter after a glimpse counts as the whole chapter (demon-slayer 32 and its 62)', () => {
    const w = walked([
      { ep: 31, start: 60, end: 61, rows: [ch(60), ch(61), glimpse(62, pages(1, 2))] },
      { ep: 32, start: 62, end: 63, rows: [part(62, pages(3, 19)), ch(63), glimpse(64, pages(1, 2))] },
      { ep: 33, start: 64, end: 65, rows: [part(64, pages(3, 20)), ch(65)] },
    ]);
    expect(w.list(32)).toBe('62, 63');
    expect(w.index.finishedAt(62, 31)).toBe(false);
    expect(w.index.finishedAt(62, 32)).toBe(true);
    expect(w.point(31)).toEqual([62, 'default']);
    expect(w.point(32)).toEqual([64, 'default']);
    expect(w.index.finishedAt(64, 33)).toBe(true);
    expect(w.point(33)).toEqual([66, 'default']);
  });
  it('line 5: a part that does not start on the page after the glimpse stays a part', () => {
    const w = walked([{ ep: 1, start: 10, end: 10, rows: [ch(10), glimpse(11, pages(1, 2))] }, { ep: 2, start: 11, end: 12, rows: [part(11, pages(4, 19)), ch(12)] }]);
    expect(w.index.finishedAt(11, 2)).toBe(false);
    expect(w.index.rowsOf(w.index.rows[1])?.[0]).toMatchObject({ unit: 11, kind: 'part', afterGlimpse: false });
  });
  it('line 5: a glimpse with no pages stored, or a part with none, is never read as the rest', () => {
    const noGlimpsePages = walked([{ ep: 1, start: 10, end: 10, rows: [ch(10), glimpse(11)] }, { ep: 2, start: 11, end: 12, rows: [part(11, pages(3, 19)), ch(12)] }]);
    expect(noGlimpsePages.index.finishedAt(11, 2)).toBe(false);
    const noPartPages = walked([{ ep: 1, start: 10, end: 10, rows: [ch(10), glimpse(11, pages(1, 2))] }, { ep: 2, start: 11, end: 12, rows: [part(11), ch(12)] }]);
    expect(noPartPages.index.finishedAt(11, 2)).toBe(false);
  });
});

describe('line 6: START and END stay the stored ones', () => {
  it('line 6: the walk derives and moves no edge: a story row past the stored END leaves the END, and the point, where they are', () => {
    const w = walked([{ ep: 1, start: 104, end: 107, rows: run(104, 108) }]);
    expect(w.of(1).end).toBe(107);
    expect(w.list(1)).toBe('104-108');
    // pinned, an open question for the session: the episode's own row for 108 does not move its point (lines 10, 11)
    expect(w.point(1)).toEqual([108, 'default']);
  });
  it('line 6: a scene, a glimpse and a re-shown chapter never set an edge the walk reads', () => {
    const w = walked([{ ep: 1, start: 1, end: 2, rows: run(1, 2) }, { ep: 2, start: 50, end: 51, rows: [reshown(2, 1), ch(50), ch(51), scene(53), glimpse(54)] }]);
    expect([w.index.startOf(w.index.rows[1]), w.of(2).end]).toEqual([50, 51]);
    expect(w.point(2)).toEqual([52, 'default']);
  });
  it('line 6: an edge no row names is read as the position it is, whole (pinned, an open question for the session)', () => {
    const w = walked([{ ep: 1, start: 10, end: 13, rows: [ch(11), ch(12)] }]);
    expect(w.list(1)).toBe('10-13');
    expect(w.point(1)).toEqual([14, 'default']);
  });
});

describe('lines 7 to 11: the continue point (C1 and C2 as they stand, read from the rows)', () => {
  it('line 7: where the episode stops partway through its last chapter, the point is that chapter (shown once, as a part, at the END)', () => {
    const w = walked([{ ep: 30, start: 79, end: 80, rows: [ch(64), part(79, pages(8, 21)), part(80, pages(1, 13))] }]);
    expect(w.point(30)).toEqual([80, 'open']);
    expect(w.of(30).facts.partial).toBe(80);
  });
  it('line 8: it holds a part that is not the chapter\'s last one, though the next episode does not start on it (a-couple-of-cuckoos 34)', () => {
    const w = walked([
      { ep: 34, start: 100, end: 105, rows: [...run(100, 103), part(104), part(105)] },
      { ep: 35, start: 104, end: 109, rows: [part(104), part(105), ...run(106, 109)] },
    ]);
    expect(w.point(34)).toEqual([105, 'open']);
    expect(w.point(35)).toEqual([110, 'default']);
  });
  it('lines 8 and 22: the next episode starts on that chapter, also where this episode\'s own row says whole (dragon-ball-z 19)', () => {
    const w = walked([{ ep: 19, start: 210, end: 211, rows: [part(210, pages(10, null)), ch(211)] }, { ep: 20, start: 211, end: 212, rows: [part(211), ch(212)] }]);
    expect(w.point(19)).toEqual([211, 'open']);
  });
  it('line 8: several episodes starting on one chapter (saint-seiya 39 to 41, dragon-ball-z 17 to 19)', () => {
    const seiya = walked([
      { ep: 39, start: 28, end: 28, rows: [part(28)] },
      { ep: 40, start: 28, end: 28, rows: [part(28)] },
      { ep: 41, start: 28, end: 29, rows: [part(28), part(29)] },
    ]);
    expect([seiya.point(39), seiya.point(40), seiya.point(41)]).toEqual([[28, 'open'], [28, 'open'], [29, 'open']]);
    expect(seiya.list(40)).toBe('28');
    expect(seiya.index.finishedAt(28, 40)).toBe(false);
    expect(seiya.index.finishedAt(28, 41)).toBe(true);
    const dbz = walked([
      { ep: 17, start: 210, end: 210, type: 'mixed', rows: [part(210, pages(1, 4))] },
      { ep: 18, start: 210, end: 210, type: 'mixed', rows: [part(210, pages(5, 9))] },
      { ep: 19, start: 210, end: 211, rows: [part(210, pages(10, null)), ch(211)] },
    ]);
    expect([dbz.point(17), dbz.point(18)]).toEqual([[210, 'open'], [210, 'open']]);
    expect(dbz.index.finishedBy(210, 19)).toEqual([17, 18, 19]);
    expect(dbz.point(19)).toEqual([212, 'default']);
  });
  it('line 9: the last part of a chapter finishes it, so the point is the next chapter', () => {
    const w = walked([
      { ep: 1, start: 48, end: 50, rows: [ch(48), ch(49), part(50)] },
      { ep: 2, start: 50, end: 51, rows: [part(50), ch(51)] },
      { ep: 3, start: 55, end: 56, rows: [ch(55), ch(56), part(60)] },
      { ep: 4, start: 58, end: 60, rows: [ch(58), ch(59), part(60)] },
    ]);
    expect(w.point(1)).toEqual([50, 'open']);
    expect(w.index.finishedAt(50, 1)).toBe(false);
    expect(w.index.finishedAt(50, 2)).toBe(true);
    expect(w.point(2)).toEqual([52, 'default']);
    // ep 4 ends on the last part of 60, begun in ep 3: finished there, nothing pending
    expect(w.point(4)).toEqual([61, 'default']);
    expect(w.of(4).facts.partial).toBeNull();
  });
  it('line 10: otherwise the next chapter not yet adapted, stepping past chapters an earlier episode adapted (black-butler 2 and 3)', () => {
    const w = walked([{ ep: 1, start: 1, end: 1, rows: [ch(1)] }, { ep: 2, start: 3, end: 4, rows: run(3, 4) }, { ep: 3, start: 2, end: 2, type: 'mixed', rows: [ch(2)] }]);
    expect(w.point(2)).toEqual([5, 'default']);
    expect(w.point(3)).toEqual([5, 'walk']);
    expect(w.of(3).facts.steppedOver).toEqual({ chapters: [3, 4], episodes: [2] });
  });
  it('line 11: a chapter left open earlier in the episode never moves the point (mid-episode, shown once as a part)', () => {
    const w = walked([{ ep: 98, start: 172, end: 174, rows: [ch(172), part(173), ch(174)] }, { ep: 99, start: 175, end: 175, rows: [ch(175)] }]);
    expect(w.point(98)).toEqual([175, 'default']);
    expect(w.index.finishedAt(173, 99)).toBe(false);
  });
  it('line 11: a scene and a glimpse never move it', () => {
    const w = walked([{ ep: 1, start: 50, end: 51, rows: [ch(50), ch(51), scene(52), glimpse(53)] }]);
    expect(w.point(1)).toEqual([52, 'default']);
  });
  it('line 11: a chapter out of order never moves it, at END + 1 either (pinned, an open question for the session)', () => {
    const w = walked([{ ep: 1, start: 104, end: 107, rows: [...run(104, 107), ch(108, 'whole', outOfOrder)] }, { ep: 2, start: 109, end: 110, rows: run(109, 110) }]);
    expect(w.point(1)).toEqual([108, 'default']);
    expect(w.of(1).facts.steppedOver.chapters).toEqual([]);
    // the next episode knows an earlier one adapted it
    expect(w.of(2).facts.skips).toEqual([{ chapter: 108, outcome: 'previous', episodes: [1] }]);
  });
  it('line 11: a skip never moves it (a-couple-of-cuckoos 24)', () => {
    const w = walked([{ ep: 24, start: 56, end: 60, rows: [ch(56), ch(59), ch(60)] }]);
    expect(w.skipped(24)).toEqual([57, 58]);
    expect(w.point(24)).toEqual([61, 'default']);
  });
});

describe('lines 19, 20 and 22: where a chapter is finished', () => {
  it('line 19: a part in one episode and whole in another: finished at the first episode that holds it whole', () => {
    const w = walked([{ ep: 1, start: 10, end: 10, rows: [part(10)] }, { ep: 2, start: 10, end: 11, rows: [ch(10), ch(11)] }, { ep: 9, start: 20, end: 20, rows: [part(11), ch(20)] }]);
    expect(w.index.finishedAt(10, 1)).toBe(false);
    expect(w.index.finishedBy(10, 2)).toEqual([2]);
    expect(w.index.finishedAt(11, 2)).toBe(true); // whole in ep 2; ep 9's later part changes nothing before it
  });
  it('line 19: two part-episodes: the later finishes, and both are the episodes that adapted it', () => {
    const w = walked([{ ep: 3, start: 55, end: 56, rows: [ch(55), ch(56), part(60)] }, { ep: 4, start: 58, end: 60, rows: [ch(58), ch(59), part(60)] }]);
    expect(w.index.finishedAt(60, 3)).toBe(false);
    expect(w.index.finishedBy(60, 4)).toEqual([3, 4]);
    expect(w.index.finishedLaterBy(60, 3)).toBe(4);
  });
  it('line 19: three part-episodes: only the last finishes', () => {
    const w = walked([{ ep: 1, start: 5, end: 5, rows: [part(5)] }, { ep: 2, start: 5, end: 5, rows: [part(5)] }, { ep: 3, start: 5, end: 6, rows: [part(5), ch(6)] }]);
    expect([w.index.finishedAt(5, 1), w.index.finishedAt(5, 2), w.index.finishedAt(5, 3)]).toEqual([false, false, true]);
  });
  it('line 19: a chapter shown once only, as a part, is not finished by that part, at a START either (naruto 100 and its 179)', () => {
    const w = walked([{ ep: 100, start: 179, end: 180, type: 'mixed', rows: [part(179), ch(180)] }, { ep: 101, start: 178, end: 178, rows: [ch(178)] }]);
    expect(w.index.finishedAt(179, 101)).toBe(false);
    expect(w.point(100)).toEqual([181, 'default']);
    expect(w.point(101)).toEqual([179, 'default']);
  });
  it('line 19: a lone part is finished where an earlier episode showed story of it, a scene moved ahead (demon-slayer 25 and 26, chapter 53)', () => {
    const w = walked([
      { ep: 25, start: 50, end: 51, rows: [part(50, pages(14, 21)), part(51, pages(1, 11)), scene(53, pages(1, 4))] },
      { ep: 26, start: 51, end: 54, rows: [part(51, pages(12, 19)), ch(52), part(53, pages(5, 21)), part(54, pages(1, 4))] },
    ]);
    expect(w.point(25)).toEqual([51, 'open']);
    expect(w.index.finishedAt(53, 25)).toBe(false);
    expect(w.index.finishedAt(53, 26)).toBe(true);
    expect(w.index.finishedAt(51, 26)).toBe(true);
    expect(w.index.finishedAt(54, 26)).toBe(false);
    expect(w.point(26)).toEqual([54, 'open']);
    expect(w.list(25)).toBe('50, 51');
    expect(w.list(26)).toBe('51-54');
  });
  it('line 19: an earlier glimpse or re-showing is no story shown: the lone part after it finishes nothing', () => {
    const w = walked([{ ep: 1, start: 9, end: 9, rows: [ch(9), glimpse(11), reshown(12, null)] }, { ep: 3, start: 11, end: 12, rows: [part(11), part(12)] }]);
    expect(w.index.finishedAt(11, 3)).toBe(false);
    expect(w.index.finishedAt(12, 3)).toBe(false);
  });
  // (the case that stood here, "an annotation does not re-read a row (d-gray-man 98)", is ruled the other way since the
  // dry run of 2026-12-20: see "annotations over rows" at the foot, where d-gray-man 98 reads 143, open)
  it('line 20: shortened is the whole chapter told with material cut, and counts as adapted; partially adapted is one stretch of it', () => {
    const cut = walked([{ ep: 1, start: 1, end: 1, says: '1 (minus torture panels)', rows: [shortened(1)] }]);
    expect(cut.list(1)).toBe('1');
    expect(cut.index.finishedAt(1, 1)).toBe(true);
    expect(cut.point(1)).toEqual([2, 'default']);
    const stretch = walked([{ ep: 1, start: 1, end: 1, rows: [part(1)] }]);
    expect(stretch.index.finishedAt(1, 1)).toBe(false);
    expect(stretch.point(1)).toEqual([1, 'open']);
  });
  it('line 22: two neighbors that share a chapter each hold a part: a row that says whole there is read as open, and still finishes nothing early for its neighbor', () => {
    const w = walked([{ ep: 1, start: 10, end: 11, rows: [ch(10), ch(11)] }, { ep: 2, start: 11, end: 12, rows: [part(11), ch(12)] }]);
    expect(w.point(1)).toEqual([11, 'open']);
    expect(w.point(2)).toEqual([13, 'default']);
  });
});

// PIECE 4 (lines 13 to 18): every note written by rule from the rows
describe('lines 13 to 18: the note, one phrase a fact', () => {
  it('line 13: one phrase a fact, ordered by the first chapter each names, joined by " · " (beastars 47)', () => {
    const w = walked([
      { ep: 46, start: 166, end: 168, rows: run(166, 168) },
      { ep: 47, start: 172, end: 176, says: '181 (part), 156 (part), 172-176 (abridged)', rows: [scene(181), scene(156), ...[172, 173, 174, 175, 176].map((c) => shortened(c))] },
      { ep: 48, start: 176, end: 177, rows: [part(176), ch(177)] },
    ]);
    expect(w.list(47)).toBe('172-176');
    expect(w.point(47)).toEqual([176, 'open']);
    expect(w.note(47)).toBe('Scenes from ch 156, 181 · Skips ch 169-171, not adapted in later ep · Ch 172-176 shortened · Ch 176 partially adapted');
  });
  it('line 13: an episode with nothing to say has no note and stores nothing (demon-slayer 47)', () => {
    const w = walked([{ ep: 47, start: 105, end: 107, rows: run(105, 107) }]);
    expect(w.note(47)).toBe('');
    expect(w.of(47).stored).toBe(false);
  });
  it('line 13: the note is cut at 600 characters', () => {
    const w = walked([{ ep: 1, start: 2, end: 600, rows: Array.from({ length: 300 }, (_, k) => part(2 + 2 * k)) }]);
    expect(w.note(1).length).toBe(600);
    expect(w.note(1).startsWith('Ch 2, 4, 6, ')).toBe(true);
  });
  it('line 14: a part is named whether the episode leaves it open or finishes it (kingdom 81; naruto 98)', () => {
    const kingdom = walked([
      { ep: 80, start: 270, end: 272, rows: [ch(270), ch(271), part(272)] },
      { ep: 81, start: 272, end: 276, rows: [part(272, pages(16, 18)), ...run(273, 275), part(276)] },
      { ep: 82, start: 277, end: 280, rows: [reshown(276, 81, { extent: 'partially_adapted' }), ...run(277, 280)] },
    ]);
    expect(kingdom.point(81)).toEqual([276, 'open']);
    expect(kingdom.note(81)).toBe('Ch 272, 276 partially adapted');
    const naruto = walked([{ ep: 98, start: 172, end: 174, type: 'mixed', rows: [ch(172), part(173), part(174, pages(1, 7))] }]);
    expect(naruto.point(98)).toEqual([174, 'open']);
    expect(naruto.note(98)).toBe('Ch 173, 174 partially adapted');
  });
  it('line 14: a part outside START to END is named too, and a chapter held as a part and whole in one episode is not', () => {
    const w = walked([{ ep: 1, start: 100, end: 103, rows: run(100, 103) }, { ep: 2, start: 104, end: 107, rows: [part(60), part(105), ...run(104, 107)] }]);
    expect(w.note(2)).toBe('Ch 60 partially adapted · Skips ch 61-103: 100-103 previously adapted in ep 1; 61-99 not adapted in later ep');
  });
  it('lines 14 and 22: the END the next episode starts on is named a part, also where its own row says whole (dragon-ball-z 19)', () => {
    const w = walked([
      { ep: 18, start: 210, end: 210, type: 'mixed', rows: [part(210, pages(5, 9))] },
      { ep: 19, start: 210, end: 211, rows: [part(210, pages(10, null)), ch(211)] },
      { ep: 20, start: 211, end: 212, rows: [part(211), ch(212)] },
    ]);
    expect(w.note(18)).toBe('Ch 210 partially adapted');
    expect(w.note(19)).toBe('Ch 210, 211 partially adapted');
  });
  it('line 14: the rest of a chapter after a glimpse is whole, so it is not named a part (demon-slayer 31 and 32)', () => {
    const w = walked([
      { ep: 31, start: 60, end: 61, rows: [ch(60), ch(61), glimpse(62, pages(1, 2))] },
      { ep: 32, start: 62, end: 63, rows: [part(62, pages(3, 19)), ch(63), glimpse(64, pages(1, 2))] },
    ]);
    expect(w.note(31)).toBe('Glimpse of ch 62');
    expect(w.note(32)).toBe('Glimpse of ch 64');
  });
  it('line 14: the rest after a glimpse is a part, and named one, where an earlier episode had shown story of the chapter', () => {
    const w = walked([
      { ep: 1, start: 9, end: 9, rows: [ch(9), scene(11, pages(7, 8))] },
      { ep: 2, start: 10, end: 10, rows: [ch(10), glimpse(11, pages(1, 2))] },
      { ep: 3, start: 11, end: 12, rows: [part(11, pages(3, 19)), ch(12)] },
    ]);
    expect(w.note(3)).toBe('Ch 11 partially adapted');
  });

  // the series of line 15: ep 1 holds chapter 2 as a part; 2 and 5 are filler; `later` holds the next part. The later
  // chapters stand more than 100 past chapter 2 (another numbering to the skips), so the part claims no skip between
  const begun = (later: Ep[], between: Ep[] = []): Ep[] => [
    { ep: 1, start: 1, end: 2, rows: [ch(1), part(2)] },
    { ep: 2, type: 'filler' },
    { ep: 3, start: 203, end: 204, rows: run(203, 204) },
    { ep: 4, start: 205, end: 206, rows: run(205, 206) },
    { ep: 5, type: 'filler' },
    { ep: 6, start: 207, end: 208, type: 'mixed', rows: run(207, 208) },
    ...between,
    ...later,
  ];
  const seven: Ep = { ep: 7, start: 209, end: 210, rows: run(209, 210) };
  it('line 15: the window is one named constant, five canon or mixed episodes', () => {
    expect(BEGUN_WINDOW).toBe(5);
  });
  it('line 15: the earlier part five canon or mixed episodes back, filler between not counted: the note does not say where it began', () => {
    const w = walked(begun([{ ep: 8, start: 211, end: 212, rows: [part(2), ...run(211, 212)] }], [seven]));
    expect(w.index.toldBetween(1, 8)).toBe(4); // 3, 4, 6, 7: ep 1 is the fifth back
    expect(w.note(8)).toBe('Ch 2 partially adapted');
  });
  it('line 15: six back: "begun in ep N", the first episode that showed it (naruto-shippuden 112: "Ch 317, 318 partially adapted, begun in ep 56")', () => {
    const w = walked(begun([{ ep: 9, start: 213, end: 214, rows: [part(2), ...run(213, 214)] }], [seven, { ep: 8, start: 211, end: 212, rows: run(211, 212) }]));
    expect(w.index.toldBetween(1, 9)).toBe(5);
    expect(w.note(9)).toBe('Ch 2 partially adapted, begun in ep 1');
    const two = walked(begun([{ ep: 9, start: 213, end: 214, rows: [part(1), part(2), ...run(213, 214)] }], [seven, { ep: 8, start: 211, end: 212, rows: run(211, 212) }]));
    // chapter 1 was held whole in ep 1: no part began there, so it is named without "begun in"
    expect(two.note(9)).toBe('Ch 1 partially adapted · Ch 2 partially adapted, begun in ep 1');
  });
  it('line 15: a canon or mixed episode with no position counts as one of the five; a filler one never does', () => {
    const unplaced = walked(begun([{ ep: 9, start: 211, end: 212, rows: [part(2), ...run(211, 212)] }], [seven, { ep: 8, type: 'mixed' }]));
    expect(unplaced.index.toldBetween(1, 9)).toBe(5); // 3, 4, 6, 7 and 8, which holds no position
    expect(unplaced.note(9)).toBe('Ch 2 partially adapted, begun in ep 1');
    const filler = walked(begun([{ ep: 9, start: 211, end: 212, rows: [part(2), ...run(211, 212)] }], [seven, { ep: 8, type: 'filler' }]));
    expect(filler.note(9)).toBe('Ch 2 partially adapted');
  });
  it('line 15: a part begun far back and one begun in the episode before are two phrases', () => {
    const w = walked(begun([{ ep: 9, start: 212, end: 214, rows: [part(2), part(212), ...run(213, 214)] }], [seven, { ep: 8, start: 211, end: 212, rows: [ch(211), part(212)] }]));
    expect(w.note(9)).toBe('Ch 2 partially adapted, begun in ep 1 · Ch 212 partially adapted');
  });
  it('line 16: "Scene from ch 184", and "Scenes from ch …" for more than one (naruto 107; bleach-thousand-year-blood-war 31)', () => {
    const naruto = walked([
      { ep: 98, start: 172, end: 174, type: 'mixed', rows: [ch(172), part(173), part(174, pages(1, 7))] },
      { ep: 107, start: 172, end: 175, rows: [part(172, pages(11, 12)), part(173), ch(174), ch(175), scene(184)] },
    ]);
    expect(naruto.list(107)).toBe('172-175');
    expect(naruto.point(107)).toEqual([176, 'default']);
    expect(naruto.note(107)).toBe('Ch 172, 173 partially adapted · Scene from ch 184');
    const bleach = walked([{ ep: 31, start: 621, end: 624, says: '612-614 flashback pages + 621-624', rows: [scene(612), scene(613), scene(614), ...run(621, 624)] }]);
    expect(bleach.list(31)).toBe('621-624');
    expect(bleach.note(31)).toBe('Scenes from ch 612-614');
  });
  it('line 16: "Glimpse of ch 62"; a moved scene of one panel is a glimpse (jujutsu-kaisen 26; a-certain-scientific-railgun 62)', () => {
    const jjk = walked([{ ep: 26, start: 67, end: 69, rows: [ch(67), scene(74, { story_weight: 'glimpse', ...pages(11, 11) }), ch(68), ch(69)] }]);
    expect(jjk.note(26)).toBe('Glimpse of ch 74');
    const railgun = walked([{ ep: 62, start: 67, end: 69, rows: [ch(67), glimpse(68), ch(69)] }]);
    expect(railgun.list(62)).toBe('67, 69');
    expect(railgun.skipped(62)).toEqual([]);
    expect(railgun.note(62)).toBe('Glimpse of ch 68');
  });
  it('line 16: "Ch 276 re-shown from ep 81", and no "from ep" where the first episode is empty; a re-shown moved scene is re-shown (kingdom 82; my-hero-academia 169; kimi-ni-todoke 39)', () => {
    const kingdom = walked([{ ep: 82, start: 277, end: 280, rows: [reshown(276, 81, { extent: 'partially_adapted' }), ...run(277, 280)] }]);
    expect(kingdom.note(82)).toBe('Ch 276 re-shown from ep 81');
    const mha = walked([{ ep: 169, start: 426, end: 429, rows: [scene(425, { reshown: true, ...pages(13, 14) }), part(426, pages(13, 14)), ch(427), ch(428), part(429, pages(3, 3)), part(429, pages(5, 14))] }]);
    expect(mha.list(169)).toBe('426-429');
    expect(mha.point(169)).toEqual([429, 'open']);
    expect(mha.note(169)).toBe('Ch 425 re-shown · Ch 426, 429 partially adapted');
    const kimi = walked([{ ep: 39, start: 47, end: 53, says: '46 (reprise), 47-49, 52, 53 — 50-51 skipped', rows: [reshown(46, null), ...run(47, 49), ch(52), ch(53)] }]);
    expect(kimi.list(39)).toBe('47-49, 52, 53');
    expect(kimi.note(39)).toBe('Ch 46 re-shown · Skips ch 50, 51, not adapted in later ep');
  });
  it('line 16: re-shown chapters are grouped by the episode that first showed them', () => {
    const w = walked([{ ep: 9, start: 20, end: 20, rows: [reshown(3, 1), reshown(4, 2), reshown(5, 1), ch(20)] }]);
    expect(w.note(9)).toBe('Ch 3, 5 re-shown from ep 1 · Ch 4 re-shown from ep 2');
  });
  it('line 16: "Ch 172-176 shortened" (ajin 1: "Ch 1 shortened")', () => {
    const ajin = walked([{ ep: 1, start: 1, end: 1, says: '1 (minus torture panels)', rows: [shortened(1)] }]);
    expect(ajin.note(1)).toBe('Ch 1 shortened');
    expect(ajin.of(1).stored).toBe(true);
  });
  it('line 17: "(best estimate)" after the words it qualifies, where every row behind the phrase was worked out (saint-seiya 41; a-couple-of-cuckoos 36)', () => {
    const seiya = walked([{ ep: 41, start: 28, end: 29, rows: [part(28, workedOut), part(29, workedOut)] }]);
    expect(seiya.note(41)).toBe('Ch 28, 29 partially adapted (best estimate)');
    const cuckoos = walked([{ ep: 35, start: 106, end: 109, rows: run(106, 109) }, { ep: 36, start: 110, end: 112, rows: [scene(108, workedOut), ...run(110, 112)] }]);
    expect(cuckoos.list(36)).toBe('110-112');
    expect(cuckoos.note(36)).toBe('Scene from ch 108 (best estimate)');
  });
  it('line 17: off where one row behind the phrase was read from a page; each phrase is judged on its own rows', () => {
    const mixed = walked([{ ep: 41, start: 28, end: 29, rows: [part(28, workedOut), part(29), glimpse(31, workedOut), shortened(27, workedOut), reshown(3, null, workedOut)] }]);
    expect(mixed.note(41)).toBe('Ch 3 re-shown (best estimate) · Ch 27 shortened (best estimate) · Ch 28, 29 partially adapted · Glimpse of ch 31 (best estimate)');
  });
  it('line 17: it follows "begun in ep N"', () => {
    const w = walked(begun([{ ep: 9, start: 213, end: 214, rows: [part(2, workedOut), ...run(213, 214)] }], [seven, { ep: 8, start: 211, end: 212, rows: run(211, 212) }]));
    expect(w.note(9)).toBe('Ch 2 partially adapted, begun in ep 1 (best estimate)');
  });
  it('line 18: a skip says what became of each chapter, worked out from the rows and, for an episode without rows, its sentence (a-couple-of-cuckoos 24 and 25; black-butler 2 and 3)', () => {
    const cuckoos = walked([{ ep: 24, start: 56, end: 60, rows: [ch(56), ch(59), ch(60)] }, { ep: 25, start: 57, end: 61, says: '57-58, 61' }]);
    expect(cuckoos.note(24)).toBe('Skips ch 57, 58, not adapted until ep 25');
    expect(cuckoos.note(25)).toBe('Skips ch 59, 60, previously adapted in ep 24');
    const butler = walked([{ ep: 1, start: 1, end: 1, rows: [ch(1)] }, { ep: 2, start: 3, end: 4, rows: run(3, 4) }, { ep: 3, start: 2, end: 2, type: 'mixed', rows: [ch(2)] }]);
    expect(butler.note(2)).toBe('Skips ch 2, not adapted until ep 3');
    expect(butler.note(3)).toBe('Ch 3, 4 previously adapted in ep 2');
  });
  it('line 18: a skipped chapter other episodes hold as a part, or show a scene of, is "partly adapted in ep" (golden-kamuy 44; beastars 25)', () => {
    const kamuy = walked([
      { ep: 43, start: 214, end: 215, rows: [ch(214), ch(215), part(216)] },
      { ep: 44, start: 217, end: 221, rows: [part(217, pages(4, 4)), part(217, pages(9, 17)), ...run(218, 221)] },
    ]);
    expect(kamuy.note(44)).toBe('Skips ch 216, partly adapted in ep 43 · Ch 217 partially adapted');
    const beastars = walked([
      { ep: 1, start: 100, end: 101, rows: run(100, 101) },
      { ep: 2, start: 104, end: 105, rows: run(104, 105) },
      { ep: 3, start: 106, end: 106, rows: [scene(102), part(103, outOfOrder), ch(106)] },
    ]);
    expect(beastars.note(2)).toBe('Skips ch 102, 103, partly adapted in ep 3');
  });
  it('line 18: a skip with more than one outcome, each worked out from the rows (a glimpse is no adaptation)', () => {
    const w = walked([
      { ep: 1, start: 1, end: 1, rows: [ch(1), ch(3, 'whole', outOfOrder)] },
      { ep: 2, start: 7, end: 7, rows: [ch(7)] },
      { ep: 3, start: 4, end: 4, rows: [ch(4), part(5, outOfOrder), glimpse(6)] },
    ]);
    expect(w.note(2)).toBe('Skips ch 2-6: 3 previously adapted in ep 1; 4 not adapted until ep 3; 5 partly adapted in ep 3; 2, 6 not adapted in later ep');
  });
  it('line 18: chapters stepped over name the episodes that adapted them, every part-episode of a chapter finished by its last part', () => {
    const w = walked([
      { ep: 1, start: 11, end: 12, rows: [ch(11), part(12)] },
      { ep: 2, start: 12, end: 13, rows: [part(12), ch(13)] },
      { ep: 3, start: 10, end: 10, rows: [ch(10)] },
    ]);
    expect(w.point(3)).toEqual([14, 'walk']);
    expect(w.note(3)).toBe('Ch 11-13 previously adapted in ep 1, 2');
  });
  it('T24: the note counts in volumes on a series that does', () => {
    const inVolume = (volume: number, from: number, to: number): Row[] => Array.from({ length: to - from + 1 }, (_, k) => ({ chapter: from + k, volume }));
    const w = walked([
      { ep: 1, start: 1, end: 1, says: 'v1 ch 1-3', rows: inVolume(1, 1, 3) },
      { ep: 2, start: 1, end: 2, says: 'v1 ch 4-6, v2', rows: [...inVolume(1, 4, 6), { chapter: null, volume: 2 }] },
      { ep: 3, start: 3, end: 3, says: null, rows: [{ chapter: null, volume: 3, extent: 'shortened' }, { chapter: null, volume: 5, extent: 'moved_scene' }] },
    ], { source_type: 'light_novel' });
    expect(w.note(1)).toBe('Vol 1 partially adapted');
    expect(w.note(2)).toBe('Vol 1 partially adapted');
    expect(w.note(3)).toBe('Vol 3 shortened · Scene from vol 5');
  });
});

// THE BLIND CHECK of 2026-12-20 (a checker on another model read the walk against RULES.md, and the page's 41 answers
// were run on the stored input): its faults, each a case, written before its fix. A case still skipped names the fix
// that un-skips it.
describe('the blind check of 2026-12-20: its faults, each a case', () => {
  it('line 18: skips are counted over the episode\'s chapters list, a piece outside START to END among it (jujutsu-kaisen 30)', () => {
    const w = walked([
      { ep: 24, start: 62, end: 63, rows: run(62, 63) },
      { ep: 25, start: 65, end: 67, rows: run(65, 67) },
      { ep: 26, start: 68, end: 70, rows: run(68, 70) },
      { ep: 27, start: 71, end: 73, rows: run(71, 73) },
      { ep: 28, start: 74, end: 76, rows: run(74, 76) },
      { ep: 29, start: 77, end: 78, rows: run(77, 78) },
      { ep: 30, start: 79, end: 80, says: '64, 79 (p.8-21), 80 (p.1-13)', rows: [ch(64), part(79, pages(8, 21)), part(80, pages(1, 13))] },
    ]);
    expect(w.list(30)).toBe('64, 79, 80');
    expect(w.point(30)).toEqual([80, 'open']);
    expect(w.note(30)).toBe('Skips ch 65-78, previously adapted in ep 25-29 · Ch 79, 80 partially adapted');
  });
  it('line 18: a stored START its rows contradict takes no skip away (beastars 27: START and END both 114)', () => {
    const w = walked([{ ep: 27, start: 114, end: 114, rows: [part(114), scene(125), scene(102), scene(103), part(104), ch(106), part(107)] }]);
    expect(w.list(27)).toBe('104, 106, 107, 114');
    expect(w.point(27)).toEqual([114, 'open']);
    expect(w.note(27)).toBe('Scenes from ch 102, 103, 125 · Ch 104, 107, 114 partially adapted · Skips ch 105, 108-113, not adapted in later ep');
  });
  it('line 5: a part after a glimpse is the rest only where no later episode holds a part of the chapter: a middle stretch stays a part', () => {
    const glimpsed: Ep = { ep: 1, start: 10, end: 10, rows: [ch(10), glimpse(11, pages(1, 2))] };
    const middle: Ep = { ep: 2, start: 11, end: 11, rows: [part(11, pages(3, 10))] };
    const rows = walked([glimpsed, middle, { ep: 3, start: 12, end: 12, rows: [ch(12), part(11, pages(11, 20))] }]);
    expect(rows.index.finishedAt(11, 2)).toBe(false);
    expect(rows.point(2)).toEqual([11, 'open']);
    expect(rows.note(2)).toBe('Ch 11 partially adapted');
    expect(rows.index.finishedAt(11, 3)).toBe(true); // the last of two parts
    // the later part named by a waiting list's words
    const words = walked([glimpsed, middle, { ep: 3, start: 12, end: 12, says: '12, 11 (p.11-20)' }]);
    expect(words.index.finishedAt(11, 2)).toBe(false);
    expect(words.point(2)).toEqual([11, 'open']);
  });
  it('line 19: parts in two episodes and whole in a later one: finished at the first episode that holds it whole, not at the last part', () => {
    const w = walked([
      { ep: 1, start: 10, end: 10, rows: [part(10)] },
      { ep: 3, start: 10, end: 10, rows: [part(10)] },
      { ep: 4, start: 9, end: 9, rows: [ch(9)] },
      { ep: 5, start: 10, end: 11, rows: [ch(10), ch(11)] },
    ]);
    expect([1, 3, 4].map((e) => w.index.finishedAt(10, e))).toEqual([false, false, false]);
    expect(w.index.finishedBy(10, 5)).toEqual([5]);
    expect(w.point(3)).toEqual([10, 'open']);
    expect(w.point(4)).toEqual([10, 'default']);
  });
  // PINNED, an open question for the session (line 22 against the page): the blind check asks that the later neighbor's
  // whole row be named a part too. The page I ruled on says otherwise for exactly this shape, a-certain-scientific-railgun
  // 61 and 62 (ep 61 ENDs on 67 as a part, ep 62 STARTs on 67 with a whole row, and its note is "Glimpse of ch 68"), so
  // the whole row is left as it says
  it('line 22: the later neighbor: its own whole row finishes the chapter there and is not named a part, as the page rules (a-certain-scientific-railgun 61 and 62)', () => {
    const w = walked([
      { ep: 61, start: 65, end: 67, rows: [part(65), ch(66), part(67)] },
      { ep: 62, start: 67, end: 69, rows: [ch(67), glimpse(68), ch(69)] },
    ]);
    expect(w.point(61)).toEqual([67, 'open']);
    expect(w.note(61)).toBe('Ch 65, 67 partially adapted');
    expect(w.index.finishedAt(67, 61)).toBe(false);
    expect(w.index.finishedAt(67, 62)).toBe(true);
    expect(w.note(62)).toBe('Glimpse of ch 68');
    expect(w.point(62)).toEqual([70, 'default']);
  });
  it('line 15: "begun in ep N" names an earlier part only: where the earlier episode held the chapter whole, the part has no "begun in"', () => {
    const w = walked([
      { ep: 1, start: 1, end: 1, rows: [ch(1)] },
      ...[2, 3, 4, 5, 6, 7].map((ep): Ep => ({ ep, start: 199 + ep, end: 199 + ep, rows: [ch(199 + ep)] })),
      { ep: 8, start: 207, end: 207, rows: [part(1), ch(207)] },
    ]);
    expect(w.note(8)).toBe('Ch 1 partially adapted');
  });
  it('line 16: a chapter the episode\'s rows hold only as re-shown, a glimpse or a scene is never also named "partially adapted", at an END the next episode starts on either', () => {
    const w = walked([
      { ep: 1, start: 1, end: 3, rows: run(1, 3) },
      { ep: 2, start: 4, end: 5, rows: [ch(4), reshown(5, null)] },
      { ep: 3, start: 5, end: 6, rows: [glimpse(5), ch(6)] },
      { ep: 4, start: 7, end: 8, rows: [ch(7), scene(8)] },
      { ep: 5, start: 8, end: 9, rows: run(8, 9) },
    ]);
    expect(w.note(2)).toBe('Ch 5 re-shown');
    // the point is what C1 gives: the stored END contradicts its rows, which is the edge classes' to list
    expect(w.point(2)).toEqual([5, 'open']);
    expect(w.note(3)).toBe('Glimpse of ch 5');
    expect(w.note(4)).toBe('Scene from ch 8');
    expect(w.point(4)).toEqual([8, 'open']);
  });
});

// THE DRY RUN of 2026-12-20: of 185 continue points the walk on rows would move to another chapter, 78 moved only
// because an annotation and the END's row disagree (57: `partial` over a row the converter wrote whole from a bare
// number; 20: `abridged` over a row that says a part). Until research settles each row, an episode's annotations keep
// over its ROWS the precedence they have over its sentence (C1, C2, T28). The cases, written before the fix.
describe('annotations over rows: the precedence they have over a sentence, an interim reading (the dry run of 2026-12-20)', () => {
  const ann = (episode: number, kind: string, chapters: string | null) => ({ episode, kind, chapters });
  it('partial over a whole END row: the chapter is read as a part, the point stays the END, open, and that row never finishes it (angel-heart 1)', () => {
    const eps: Ep[] = [{ ep: 1, start: 1, end: 1, says: '1', rows: [ch(1)] }, { ep: 2, start: 2, end: 2, rows: [ch(2)] }, { ep: 3, start: 0, end: 0, rows: [ch(0)] }];
    const w = walked(eps, { annotations: [ann(1, 'partial', '1')] });
    expect(w.point(1)).toEqual([1, 'open']);
    expect(w.list(1)).toBe('1');
    expect(w.note(1)).toBe('Ch 1 partially adapted');
    expect(w.index.finishedAt(1, 3)).toBe(false);
    expect(w.point(3)).toEqual([1, 'default']); // a later episode that goes back stops on it
    // without the annotation the row's whole is read
    expect(walked(eps).point(1)).toEqual([2, 'default']);
  });
  it('partial over a whole END row is never the last part that finishes: an earlier episode\'s part does not close it', () => {
    const eps: Ep[] = [{ ep: 1, start: 4, end: 4, rows: [ch(4), part(5)] }, { ep: 2, start: 5, end: 5, rows: [ch(5)] }];
    const w = walked(eps, { annotations: [ann(2, 'partial', '5')] });
    expect(w.index.finishedAt(5, 2)).toBe(false);
    expect(w.point(2)).toEqual([5, 'open']);
    expect(w.note(2)).toBe('Ch 5 partially adapted');
  });
  it('abridged over a part END row: the chapter counts as adapted, the point is the next chapter, and it is not named a part (one-piece-log-fish-man-island-saga 1)', () => {
    const eps: Ep[] = [{ ep: 1, start: 1, end: 3, rows: [ch(1), ch(2), part(3)] }, { ep: 2, start: 4, end: 4, rows: [ch(4)] }];
    const w = walked(eps, { annotations: [ann(1, 'abridged', '1-3')] });
    expect(w.index.finishedAt(3, 1)).toBe(true);
    expect(w.point(1)).toEqual([4, 'default']);
    expect(w.list(1)).toBe('1-3');
    expect(w.note(1)).toBe('');
    expect(walked(eps).point(1)).toEqual([3, 'open']);
  });
  it('abridged upgrades only a chapter the episode\'s rows hold as a part, and a partial on the same chapter wins (kinnikuman 33)', () => {
    const w = walked([{ ep: 33, start: 95, end: 98, rows: [part(95), ch(96), ch(97), part(98)] }], { annotations: [ann(33, 'partial', '98'), ann(33, 'abridged', '95-120')] });
    expect(w.index.finishedAt(95, 33)).toBe(true);
    expect(w.index.byChapter.has(110)).toBe(false); // the block's other chapters are not credited to this episode
    expect(w.point(33)).toEqual([98, 'open']);
    expect(w.note(33)).toBe('Ch 98 partially adapted');
  });
  it('abridged never finishes a chapter above the END, as on a sentence (A47): the row there keeps what it says (golden-kamuy 43 and 44)', () => {
    const w = walked([
      { ep: 43, start: 214, end: 215, rows: [ch(214), ch(215), part(216, pages(15, 15)), part(216, pages(18, 18))] },
      { ep: 44, start: 217, end: 221, rows: [part(217, pages(4, 4)), part(217, pages(9, 17)), ...run(218, 221)] },
    ], { annotations: [ann(43, 'abridged', '216')] });
    expect(w.index.finishedAt(216, 44)).toBe(false);
    expect(w.note(43)).toBe('Ch 216 partially adapted');
    expect(w.note(44)).toBe('Skips ch 216, partly adapted in ep 43 · Ch 217 partially adapted');
  });
  // PINNED, an open question for the session: on rows only `partial` and `abridged` read. A `graft` or `recap` annotation
  // over a row that says whole or a part is NOT read by the walk; the census class annotation_against_row lists it
  it('graft and recap are left to the rows: over a row that says whole or a part they re-read nothing (saint-seiya 40; kimi-ni-todoke 39)', () => {
    const above: Ep[] = [{ ep: 1, start: 5, end: 6, rows: [ch(5), ch(6), ch(9)] }, { ep: 2, start: 7, end: 8, rows: run(7, 8) }];
    const graft = walked(above, { annotations: [ann(1, 'graft', '9')] });
    expect(graft.list(1)).toBe('5, 6, 9');
    expect(graft.index.finishedAt(9, 1)).toBe(true);
    expect(graft.of(1)).toEqual(walked(above).of(1));
    const below: Ep[] = [{ ep: 1, start: 5, end: 6, rows: [part(4), ch(5), ch(6)] }];
    const recap = walked(below, { annotations: [ann(1, 'recap', '4')] });
    expect(recap.list(1)).toBe('4-6');
    expect(recap.note(1)).toBe('Ch 4 partially adapted');
    const seiya = walked([
      { ep: 39, start: 28, end: 28, rows: [part(28, workedOut)] },
      { ep: 40, start: 28, end: 28, rows: [part(28, workedOut)] },
      { ep: 41, start: 28, end: 29, rows: [part(28, workedOut), part(29, workedOut)] },
    ], { annotations: [ann(40, 'graft', '28'), ann(41, 'graft', '28')] });
    expect([seiya.list(40), seiya.point(40), seiya.note(40)]).toEqual(['28', [28, 'open'], 'Ch 28 partially adapted (best estimate)']);
    expect([seiya.list(41), seiya.note(41)]).toEqual(['28, 29', 'Ch 28, 29 partially adapted (best estimate)']);
    // an annotation that lists the whole episode as grafted takes no chapter out of its list
    const kimi = walked([{ ep: 39, start: 47, end: 53, rows: [reshown(46, null), ...run(47, 49), ch(52), ch(53)] }], { annotations: [ann(39, 'graft', '46 + 47-49 + 52-53')] });
    expect([kimi.list(39), kimi.note(39)]).toEqual(['47-49, 52, 53', 'Ch 46 re-shown · Skips ch 50, 51, not adapted in later ep']);
  });
  it('a sentence still reads all four kinds, as it always did: the same graft over an episode with no rows reads never', () => {
    const w = walked([{ ep: 1, start: 5, end: 6, says: '5, 6, 9' }], { annotations: [ann(1, 'graft', '9')] });
    expect(w.index.byChapter.get(9)?.map((k) => k.touch)).toEqual(['never']);
    expect(walked([{ ep: 1, start: 5, end: 6, says: '4 (p.1-3), 5, 6' }], { annotations: [ann(1, 'recap', '4')] }).list(1)).toBe('5, 6');
  });
  it('an annotation naming a range where only the last chapter is the END: the index reads every whole row it names as a part; the note speaks from the rows and names the open END alone (d-gray-man 98)', () => {
    const eps: Ep[] = [{ ep: 98, start: 141, end: 143, says: '141, 142, 143 (+ a 1-page glimpse of ch 144)', rows: [...run(141, 143), glimpse(144)] }];
    const w = walked(eps, { annotations: [ann(98, 'partial', '141-144')] });
    expect(w.list(98)).toBe('141-143');
    expect(w.point(98)).toEqual([143, 'open']);
    expect([141, 142, 143].map((c) => w.index.finishedAt(c, 98))).toEqual([false, false, false]);
    // not "Ch 141-143 partially adapted": no row says a part of 141 or 142. The glimpse stays what its row says
    expect(w.note(98)).toBe('Ch 143 partially adapted · Glimpse of ch 144');
    expect(walked(eps).point(98)).toEqual([144, 'default']);
  });
  it('a range annotation whose inner chapters are whole rows names none of them a part; a chapter its own row holds as a part is named (beastars 34)', () => {
    const next: Ep = { ep: 35, start: 136, end: 137, rows: run(136, 137) };
    const partial = [ann(34, 'partial', '130-135')];
    const whole = walked([{ ep: 34, start: 130, end: 135, rows: run(130, 135) }, next], { annotations: partial });
    expect(whole.list(34)).toBe('130-135');
    expect(whole.point(34)).toEqual([135, 'open']);
    expect(whole.note(34)).toBe('Ch 135 partially adapted');
    expect(whole.index.finishedAt(132, 35)).toBe(false); // the index holds what the annotation says of every chapter
    const mixed = walked([{ ep: 34, start: 130, end: 135, rows: [ch(130), part(131), ...run(132, 135)] }, next], { annotations: partial });
    expect(mixed.note(34)).toBe('Ch 131, 135 partially adapted');
  });
  it('an annotation on a chapter the episode has no row for: a touch in the index, as on a sentence, never in the list nor the note, and no skip', () => {
    const w = walked([{ ep: 1, start: 5, end: 6, rows: run(5, 6) }, { ep: 2, start: 7, end: 9, rows: [ch(7), ch(9)] }], { annotations: [ann(1, 'partial', '8')] });
    expect(w.list(1)).toBe('5, 6');
    expect(w.note(1)).toBe('');
    expect(w.point(1)).toEqual([7, 'default']);
    expect(w.index.finishedAt(8, 2)).toBe(false);
    expect(w.index.byChapter.get(8)?.map((k) => [k.episode, k.touch])).toEqual([[1, 'part']]);
    // ep 2 skips 8: no row of any episode says a part of it, so it is not named "partly adapted", as on a sentence
    expect(w.of(2).facts.skips).toEqual([{ chapter: 8, outcome: 'never', episodes: [] }]);
  });
  it('an annotation and a row that agree change nothing: partial over a part row (which may still be the last part that finishes), abridged over a whole or shortened row, any of them over a scrap', () => {
    const cases: [Ep[], ReturnType<typeof ann>[]][] = [
      [[{ ep: 80, start: 270, end: 272, rows: [ch(270), ch(271), part(272)] }, { ep: 81, start: 272, end: 276, rows: [part(272), ...run(273, 275), part(276)] }, { ep: 82, start: 277, end: 280, rows: [reshown(276, 81, { extent: 'partially_adapted' }), ...run(277, 280)] }],
        [ann(81, 'partial', '276'), ann(82, 'partial', '276')]],
      [[{ ep: 17, start: 210, end: 210, rows: [part(210, pages(1, 4))] }, { ep: 18, start: 210, end: 210, rows: [part(210, pages(5, 9))] }, { ep: 19, start: 210, end: 211, rows: [part(210, pages(10, null)), ch(211)] }],
        [ann(17, 'partial', '210 (p.1-4)'), ann(19, 'partial', '210')]],
      [[{ ep: 47, start: 172, end: 176, rows: [scene(181), scene(156), ...[172, 173, 174, 175, 176].map((c) => shortened(c))] }, { ep: 48, start: 177, end: 178, rows: run(177, 178) }],
        [ann(47, 'abridged', '172-196'), ann(47, 'graft', '156'), ann(47, 'recap', '181')]],
      [[{ ep: 26, start: 67, end: 69, rows: [ch(67), scene(74, { story_weight: 'glimpse' }), ch(68), ch(69)] }], [ann(26, 'graft', '74 (p.11)'), ann(26, 'partial', '74')]],
    ];
    for (const [eps, annotations] of cases) {
      const marked = walked(eps, { annotations }), plain = walked(eps);
      for (const e of eps) expect(marked.of(e.ep), `ep ${e.ep}`).toEqual(plain.of(e.ep));
    }
    // the agreeing part is still the last part: dragon-ball-z 210 is finished at ep 19
    expect(walked(cases[1][0], { annotations: cases[1][1] }).index.finishedBy(210, 19)).toEqual([17, 18, 19]);
  });
  it('an annotation kind that is no reading of a share (rearranged, divergence) re-reads nothing', () => {
    const eps: Ep[] = [{ ep: 1, start: 1, end: 2, rows: [ch(1), part(2)] }];
    expect(walked(eps, { annotations: [ann(1, 'rearranged', '1-2'), ann(1, 'divergence', '2')] }).of(1)).toEqual(walked(eps).of(1));
  });
});

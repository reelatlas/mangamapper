// lib/neighbors-share-repair.ts — the rows RULES.md line 22 names, put right where the neighbor's own row is the evidence
// (RM78 step 4; Sean's yes of 2026-12-20 to the dry run's call 6; P8). Proven over the census class's own rows
// (neighborsShareWholeOf) on the walk the script builds.
import { describe, expect, it } from 'vitest';
import { neighborsShareWholeOf } from './census-checks';
import { walkFromInput } from './continues';
import type { EpisodeChapterWriter } from './episode-chapters';
import type { HeldReadFrom, HeldRow } from './episode-chapters-write';
import { planNeighborShareRepairs, rewrittenByOwner } from './neighbors-share-repair';
import { groupChapterRows, type WalkAnchor, type WalkInput, type WalkSeriesRow } from './walk-input';

const anchor = (series_id: string, episode: number, start: number, chapter: number): WalkAnchor =>
  ({ series_id, episode, chapter, start_chapter: start, chapters_adapted: `${start}-${chapter}`, continue_chapter: null, continue_kind: null, continue_note: null, continue_source: null, source: 'afg' });
const seriesRow = (id: string): WalkSeriesRow => ({ id, status: 'releasing', mapping_mode: 'chapter', source_type: 'manga', total_chapters: null, latest_known_chapters: null });
let nextId = 1;
const row = (series_id: string, episode: number, seq: number, chapter: number, extent: HeldRow['extent'], writer: EpisodeChapterWriter = 'afg'): HeldRow => ({
  id: nextId++, series_id, episode, watch_position: null, seq, work: null, volume: null, chapter, extent, story_weight: null, placement: null,
  pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: writer,
  source_kind: writer === 'afg' ? 'anime_filler_guide' : null, certainty: writer === 'afg' ? 'derived' : 'researched', verdict: null,
});
const source = (series_id: string, episode: number, chapter: number | null, url: string): HeldReadFrom => ({
  id: nextId++, series_id, episode, watch_position: null, chapter, tells: 'chapters', kind: 'a_fan_wiki', site: 'fandom', url, archived: false,
  read_on: '2026-12-17', lineage: null, verdict: 'docs/research/verdicts/t.json', written_by: 'manual',
});

/** S: the four shapes. ep1/ep2 share 3 (whole / a part); ep2/ep3 share 5 (whole / whole); ep3/ep4 share 7 (whole / no
 * row); ep4/ep5 share 9 (shortened / a part). T: ep 2 starts and ends on a shared chapter (2 and 4), its middle row 3
 * unlisted, its two sources by manual. U: a position whose rows are of afg and manual (P8 refuses the replacement) */
function fixture() {
  const series = [seriesRow('s'), seriesRow('t'), seriesRow('u')];
  const anchors = [
    anchor('s', 1, 1, 3), anchor('s', 2, 3, 5), anchor('s', 3, 5, 7), anchor('s', 4, 7, 9), anchor('s', 5, 9, 10),
    anchor('t', 1, 1, 2), anchor('t', 2, 2, 4), anchor('t', 3, 4, 5),
    anchor('u', 1, 1, 2), anchor('u', 2, 2, 3),
  ];
  const rows: HeldRow[] = [
    row('s', 1, 1, 1, 'whole'), row('s', 1, 2, 2, 'whole'), row('s', 1, 3, 3, 'whole'),
    row('s', 2, 1, 3, 'partially_adapted'), row('s', 2, 2, 4, 'whole'), row('s', 2, 3, 5, 'whole'),
    row('s', 3, 1, 5, 'whole'), row('s', 3, 2, 6, 'whole'), row('s', 3, 3, 7, 'whole'),
    row('s', 4, 1, 8, 'whole'), row('s', 4, 2, 9, 'shortened'),
    row('s', 5, 1, 9, 'partially_adapted'), row('s', 5, 2, 10, 'whole'),
    row('t', 1, 1, 1, 'whole', 'manual'), row('t', 1, 2, 2, 'partially_adapted', 'manual'),
    row('t', 2, 1, 2, 'whole', 'manual'), row('t', 2, 2, 3, 'whole', 'manual'), row('t', 2, 3, 4, 'whole', 'manual'),
    row('t', 3, 1, 4, 'partially_adapted', 'manual'), row('t', 3, 2, 5, 'whole', 'manual'),
    row('u', 1, 1, 1, 'whole'), row('u', 1, 2, 2, 'partially_adapted'),
    row('u', 2, 1, 2, 'whole', 'afg'), row('u', 2, 2, 3, 'whole', 'manual'),
  ];
  const readFrom = [source('t', 2, null, 'https://t.fandom.com/wiki/Episode_2'), source('t', 2, 3, 'https://t.fandom.com/wiki/Chapter_3')];
  return { series, anchors, rows, readFrom };
}
const planOf = (f: ReturnType<typeof fixture>) => {
  const input: WalkInput = { series: f.series, anchors: f.anchors, types: [], annotations: [], chapterRows: groupChapterRows(f.rows) };
  const walked = walkFromInput(input, 'healer');
  const findings = neighborsShareWholeOf(walked.indexes, input.chapterRows);
  return { findings, plan: planNeighborShareRepairs(findings, input.chapterRows, f.readFrom) };
};

describe('planNeighborShareRepairs: the four shapes', () => {
  const f = fixture();
  const { findings, plan } = planOf(f);
  const listAt = (sid: string, ep: number) => plan.lists.find((l) => l.list.series_id === sid && l.list.episode === ep);
  const leftAt = (sid: string, ep: number) => plan.left.filter((l) => l.finding.series_id === sid && l.finding.episode === ep).map((l) => l.reason);

  it('a whole row whose neighbor holds a part: rewritten partially_adapted, worked_out, every other column as stored', () => {
    const l = listAt('s', 1)!;
    expect(l.rewritten).toEqual([{ id: f.rows[2].id, seq: 3, chapter: 3, unit: 'ch', side: 'ends_on_it', other_episode: 2, written_by: 'afg', certainty: 'derived' }]);
    const { id: _id, ...stored } = f.rows[2]; void _id;
    expect(l.list.rows[2]).toEqual({ ...stored, extent: 'partially_adapted', certainty: 'worked_out' });
    expect(l.list.rows.slice(0, 2)).toEqual(f.rows.slice(0, 2).map(({ id: _i, ...r }) => (void _i, r)));
    expect(l.list.read_from).toBeUndefined(); // no stored source: none sent, none removed
  });
  it('both whole, no row on the other side, and a shortened row are left for research, with the reason', () => {
    expect(leftAt('s', 2)).toEqual(['both_whole']);
    expect(leftAt('s', 3)).toEqual(['both_whole', 'other_no_row']);
    expect(leftAt('s', 4)).toEqual(['shortened']);
    for (const ep of [2, 3, 4, 5]) expect(listAt('s', ep)).toBeUndefined();
  });
  it('two listed rows in one position: one list, both rows changed; its unlisted row and its sources as stored', () => {
    const l = listAt('t', 2)!;
    expect(l.rewritten.map((r) => [r.chapter, r.side])).toEqual([[2, 'starts_on_it'], [4, 'ends_on_it']]);
    expect(l.list.rows.map((r) => [r.chapter, r.extent, r.certainty])).toEqual([[2, 'partially_adapted', 'worked_out'], [3, 'whole', 'researched'], [4, 'partially_adapted', 'worked_out']]);
    expect(l.list.read_from).toEqual(f.readFrom.map(({ id: _i, series_id: _s, episode: _e, watch_position: _w, ...e }) => (void [_i, _s, _e, _w], e)));
  });
  it('a replacement P8 refuses is left, the refusal not weakened', () => {
    expect(listAt('u', 2)).toBeUndefined();
    expect(plan.left.find((l) => l.finding.series_id === 'u')).toMatchObject({ reason: 'writer_p8', detail: expect.stringMatching(/afg, manual/) });
  });
  it('the counts, by shape and by owner', () => {
    expect(findings.length).toBe(8);
    expect(plan.counts).toEqual({ positions: 2, rows: 3, both_whole: 2, other_no_row: 1, shortened: 1, no_stored_row: 0, writer_list_fault: 0, writer_p8: 1, writer_reshown: 0 });
    expect([...rewrittenByOwner(plan)]).toEqual([['afg · derived', 1], ['manual · researched', 2]]);
  });
  it('a listed row with no stored row to match is left, never guessed', () => {
    const p = planNeighborShareRepairs(findings, new Map(), f.readFrom);
    expect(p.lists).toEqual([]);
    expect(p.counts.no_stored_row).toBe(4);
  });
});

describe('planNeighborShareRepairs: converges', () => {
  it('the rows as the lists leave them: the class no longer lists a rewritten row, and a second plan rewrites nothing', () => {
    const f = fixture();
    const first = planOf(f).plan;
    const written = new Map(first.lists.map((l) => [`${l.list.series_id}#${l.list.episode}`, l.list.rows]));
    const after = { ...f, rows: [...f.rows.filter((r) => !written.has(`${r.series_id}#${r.episode}`)), ...[...written.values()].flat().map((r) => ({ ...r, id: nextId++ }))] };
    const { findings, plan } = planOf(after);
    expect(plan.lists).toEqual([]);
    expect(findings.filter((x) => x.extent === 'whole' && x.other_says === 'part').map((x) => `${x.series_id}#${x.episode}`)).toEqual(['u#2']);
  });
});

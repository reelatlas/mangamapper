// RM78 step 3, builder W: the packets over a fake reader, the reading's check rule by rule (each a broken copy of a
// passing reading that must fail, with words an agent can act on), and the rows a checked reading gives. Real
// sentences from docs/restructure/2026-12-16-rm78-step3/greedy-held.jsonl where a rule needs one. No case here rests
// on what chaptersNamedAnywhere names inside a page list with a comma (builder N narrows that while this is built).
import { describe, expect, it } from 'vitest';
import {
  PACKET_REASONS,
  buildPackets,
  checkFolders,
  checkReading,
  couldName,
  readPacketSource,
  rowsFromReading,
  type Packet,
  type PacketList,
  type PacketSource,
  type Reading,
  type ReadingList,
  type ReadingRow,
  type TableReader,
} from './episode-chapter-readings';

// ————————————————————————————————— fixtures

type Pos = [episode: number, sentence: string | null, start: number | null, end: number | null, source?: string];
const positions = (series: string, ps: Pos[]): PacketSource['positions'] =>
  ps.map(([episode, chapters_adapted, start_chapter, chapter, source]) => ({ series_id: series, episode, chapters_adapted, start_chapter, chapter, source: source ?? 'afg' }));
const episodes = (series: string, n: number): PacketSource['episodes'] =>
  Array.from({ length: n }, (_, i) => ({ series_id: series, number: i + 1, title: `Episode ${i + 1}`, type: 'canon' }));

/** s1: ep 1 plain (converts), ep 2 worded (waits), ep 3 no sentence, ep 4 shares 5 with ep 5 (waits, partner 5),
 * ep 5 lists 5 below its START (waits), ep 6 plain; nov: a novel, so every list waits for RM80 and has no packet */
const SOURCE: PacketSource = {
  positions: [
    ...positions('s1', [[1, '1-2', 1, 2], [2, '3 (most)', 3, 3, 'manual'], [3, null, null, null], [4, '4-5', 4, 5], [5, '5-6', 6, 6], [6, '7', 7, 7]]),
    ...positions('nov', [[1, '1', 1, 1]]),
  ],
  series: [{ id: 's1', title: 'Series One', source_type: 'manga' }, { id: 'nov', title: 'A Novel', source_type: 'light_novel' }],
  episodes: [...episodes('s1', 6), ...episodes('nov', 1)],
  notes: [{ series_id: 's1', episode: 2, kind: 'partial', chapters: '3', note: 'most of 3' }, { series_id: 's1', episode: 1, kind: 'divergence', chapters: null, note: 'x' }],
};

const list = (episode: number, sentence: string, o: Partial<PacketList> = {}): PacketList => ({
  episode, episode_title: null, episode_type: 'canon', sentence, wait: 'worded_entry', why: null, writer: 'manual', start: null, end: null,
  notes: [], before: [], after: [], partners: [], ...o,
});
const packet = (lists: PacketList[], series_id = 'wt'): Packet => ({ series_id, title: null, source_type: 'manga', lists });
const row = (chapter: number, read_from: string, o: Partial<ReadingRow> = {}): ReadingRow => ({
  chapter, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, work: null, volume: null, note: null, read_from, ...o,
});
const answer = (episode: number, sentence: string, rows: ReadingRow[], o: Partial<ReadingList> = {}): ReadingList => ({
  episode, sentence, outcome: 'rows', rows, left_out: [], question: null, remark: null, ...o,
});

// the contract's example (RECORD.md), its last page list without the comma
const WT = '157 (p.10-19), 158-159, 160 (p.1-11)';
const wtPacket = () => packet([list(85, WT, { writer: 'afg' })]);
const wtReading = (): Reading => ({
  series_id: 'wt',
  lists: [answer(85, WT, [
    row(157, '157 (p.10-19)', { extent: 'partially_adapted', pages_from: 10, pages_to: 19 }),
    row(158, '158-159'),
    row(159, '158-159'),
    row(160, '160 (p.1-11)', { extent: 'partially_adapted', pages_from: 1, pages_to: 11 }),
  ])],
});
/** the failures of a reading of one list, flattened */
const failuresOf = (p: Packet, r: unknown) => { const c = checkReading(p, r); return [...c.failures, ...c.lists.flatMap((l) => l.failures)]; };
/** a broken copy of the passing reading: `edit` changes its one list */
const broken = (edit: (l: ReadingList) => void, p = wtPacket(), r = wtReading()) => { edit(r.lists[0]); return failuresOf(p, r); };

// ————————————————————————————————— the packet

describe('the packet', () => {
  it('reads the four tables, with the columns the converter reads and the notes where the app reads them', async () => {
    const calls: [string, string, string[]][] = [];
    const read: TableReader = async <T,>(table: string, select: string, order: string[]) => {
      calls.push([table, select, order]);
      const rows = { chapter_anchors: SOURCE.positions, series: SOURCE.series, episodes: SOURCE.episodes, episode_annotations: SOURCE.notes }[table];
      return rows as unknown as T[];
    };
    const src = await readPacketSource(read);
    expect(calls).toEqual([
      ['chapter_anchors', 'series_id, episode, chapters_adapted, source, start_chapter, chapter', ['series_id', 'episode']],
      ['series', 'id, title, source_type', ['id']],
      ['episodes', 'series_id, number, title, type', ['series_id', 'number']],
      ['episode_annotations', 'series_id, episode, kind, chapters, note', ['series_id', 'episode', 'kind']],
    ]);
    expect(src).toEqual(SOURCE);
  });

  it('holds every list waiting for a reading, and no converted, sentence-less or RM80 list', () => {
    expect(PACKET_REASONS).not.toContain('no_sentence');
    expect(PACKET_REASONS).not.toContain('work_not_stored');
    const { packets } = buildPackets(SOURCE);
    expect(packets.map((p) => p.series_id)).toEqual(['s1']);
    expect(packets[0].lists.map((l) => [l.episode, l.wait])).toEqual([[2, 'worded_entry'], [4, 'shared_chapter'], [5, 'outside_start_end']]);
  });

  it('gives each list its episode, sentence, reason, START and END, notes, neighbors and partners', () => {
    const [p] = buildPackets(SOURCE).packets;
    expect([p.title, p.source_type]).toEqual(['Series One', 'manga']);
    const [ep2, ep4, ep5] = p.lists;
    expect(ep2).toMatchObject({ episode_title: 'Episode 2', episode_type: 'canon', sentence: '3 (most)', why: '3 (most)', writer: 'manual', start: 3, end: 3 });
    expect(ep2.notes).toEqual([{ kind: 'partial', chapters: '3', note: 'most of 3' }]);
    expect(ep2.before.map((x) => x.episode)).toEqual([1]);
    expect(ep2.after.map((x) => x.episode)).toEqual([3, 4]);
    expect(ep4.before).toEqual([
      { episode: 2, episode_type: 'canon', sentence: '3 (most)', start: 3, end: 3 },
      { episode: 3, episode_type: 'canon', sentence: null, start: null, end: null },
    ]);
    expect(ep4.after.map((x) => x.episode)).toEqual([5, 6]);
    expect(ep4.partners).toEqual([{ episode: 5, episode_type: 'canon', sentence: '5-6', start: 6, end: 6 }]);
    expect(ep4.why).toBe('5, also ep 5');
    expect(ep5).toMatchObject({ why: '5 outside 6 to 6', partners: [], notes: [] });
  });

  it('writes the index: every series with its lists by reason', () => {
    const { index } = buildPackets(SOURCE);
    expect(index).toMatchObject({ series: 1, lists: 3 });
    expect(index.by_reason).toMatchObject({ worded_entry: 1, shared_chapter: 1, outside_start_end: 1, uncountable_entry: 0 });
    expect(index.every_series).toEqual([{ series_id: 's1', title: 'Series One', lists: 3, by_reason: index.by_reason }]);
    expect(index.left_out_work_not_stored).toEqual([{ series_id: 'nov', lists: 1 }]);
  });

  it('gives a series not counted in chapters no packet, whatever its lists wait for, and names it in the index', () => {
    const src: PacketSource = {
      positions: [
        ...positions('ln', [[1, '1 (prologue)', 1, 1], [2, '2', 2, 2], [3, null, null, null]]),
        ...positions('mg', [[1, '1 (most)', 1, 1], [2, '2', 2, 2]]),
      ],
      series: [{ id: 'ln', title: 'A Light Novel', source_type: 'light_novel' }, { id: 'mg', title: 'A Manga', source_type: 'manga' }],
      episodes: [...episodes('ln', 3), ...episodes('mg', 2)],
      notes: [],
    };
    const { packets, index } = buildPackets(src);
    expect(packets.map((p) => [p.series_id, p.lists.map((l) => [l.episode, l.wait])])).toEqual([['mg', [[1, 'worded_entry']]]]);
    expect(index.left_out_work_not_stored).toEqual([{ series_id: 'ln', lists: 2 }]);
    expect(index).toMatchObject({ series: 1, lists: 1 });
  });

  it('narrows to the named series, the converter still seeing each series whole', () => {
    expect(buildPackets(SOURCE, new Set(['nov'])).packets).toEqual([]);
    const narrowed = buildPackets(SOURCE, new Set(['s1'])).packets;
    expect(narrowed).toEqual(buildPackets(SOURCE).packets);
  });
});

// ————————————————————————————————— what a sentence could name

describe('what a sentence could name', () => {
  it('names the chapters, sets aside the pages, and may still read a page span', () => {
    const { named, could } = couldName(WT);
    expect(named).toEqual([157, 158, 159, 160]);
    expect(could(12)).toBe(true); // a whole number inside a span the sentence writes (p.10-19)
    expect(could(161)).toBe(false);
  });
  it('names a decimal it writes out, and every whole number in a span', () => {
    const s = '34.5, 60, 61 (p.1-12), 67 (p.1-2)';
    expect(couldName(s).named).toEqual([34.5, 60, 61, 67]);
    expect(couldName('12-15').named).toEqual([12, 13, 14, 15]);
    expect(couldName('12-15').could(12.5)).toBe(true); // the greedy reading's span holds it
  });
  it('names what the greedy reading names that is not a chapter, so the agent must say so', () => {
    expect(couldName('58 (last 5 pages), 59-60').named).toEqual([5, 58, 59, 60]);
    expect(couldName('78, 80-81 (ch 79 held back to ep 32)').named).toEqual([78, 79, 80, 81]);
  });
});

// ————————————————————————————————— the check

describe('the check: a passing reading', () => {
  it('the contract example passes', () => {
    expect(checkReading(wtPacket(), wtReading())).toMatchObject({ ok: true, failures: [], lists: [{ episode: 85, failures: [] }] });
  });
  it('real sentences pass, with what they leave out', () => {
    const cases: [string, ReadingRow[], ReadingList['left_out']][] = [
      ['78, 80-81 (ch 79 held back to ep 32)', [row(78, '78'), row(80, '80-81'), row(81, '80-81')], [{ chapter: 79, why: 'held back to ep 32' }]],
      ['58 (last 5 pages), 59-60', [row(58, '58 (last 5 pages)', { extent: 'few_pages' }), row(59, '59-60'), row(60, '59-60')], [{ chapter: 5, why: 'a count of pages' }]],
      ['34.5, 60, 61 (p.1-12), 67 (p.1-2)', [row(34.5, '34.5'), row(60, '60'), row(61, '61 (p.1-12)', { extent: 'partially_adapted', pages_from: 1, pages_to: 12 }), row(67, '67 (p.1-2)', { extent: 'few_pages', pages_from: 1, pages_to: 2 })], []],
      ['126 (+ grafted 129)', [row(126, '126'), row(129, 'grafted 129', { extent: 'moved_scene' })], []],
    ];
    for (const [s, rows, left_out] of cases) {
      expect(failuresOf(packet([list(1, s)]), { series_id: 'wt', lists: [answer(1, s, rows, { left_out })] }), s).toEqual([]);
    }
  });
  it('needs_research passes with no rows and a question', () => {
    const r: Reading = { series_id: 'wt', lists: [answer(85, WT, [], { outcome: 'needs_research', question: 'Which pages of 160?' })] };
    expect(checkReading(wtPacket(), r).ok).toBe(true);
  });
  it('the same chapter twice passes where the pages differ', () => {
    const s = '12 (p.1-4), 12 (p.9-10)';
    const r: Reading = { series_id: 'wt', lists: [answer(1, s, [row(12, '12 (p.1-4)', { extent: 'partially_adapted', pages_from: 1, pages_to: 4 }), row(12, '12 (p.9-10)', { extent: 'partially_adapted', pages_from: 9, pages_to: 10 })])] };
    expect(failuresOf(packet([list(1, s)]), r)).toEqual([]);
  });
  it('a re-shown chapter names its earlier episode', () => {
    const s = '40 (recap of ep 12)';
    const r: Reading = { series_id: 'wt', lists: [answer(30, s, [row(40, s, { reshown: true, first_episode: 12 })])] };
    expect(failuresOf(packet([list(30, s)]), r)).toEqual([]);
  });
});

describe('the check: every rule, each broken copy fails', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };

  it('every list of the packet answered once, and no other', () => {
    const p = packet([list(85, WT), list(86, '161')]);
    const r = wtReading();
    only(failuresOf(p, r), /episode 86 is not answered/);
    r.lists.push(answer(86, '161', [row(161, '161')]), answer(86, '161', [row(161, '161')]));
    only(failuresOf(p, r), /episode 86 is answered twice/);
    r.lists.pop(); r.lists.push(answer(99, '1', [row(1, '1')]));
    only(failuresOf(p, r), /episode 99 is not a list of the packet/);
    const noEp = wtReading(); (noEp.lists as unknown[]).push({ sentence: 'x' });
    only(failuresOf(wtPacket(), noEp), /answer 2 has no episode number/);
  });
  it('the reading is the packet series\' and holds a list of answers', () => {
    only(failuresOf(wtPacket(), { ...wtReading(), series_id: 'other' }), /series_id "other" is not the packet's "wt"/);
    expect(failuresOf(wtPacket(), { series_id: 'wt' })).toContain('lists must be a list, one answer a list of the packet');
    expect(failuresOf(wtPacket(), null)).toEqual(['the reading is not an object { series_id, lists }']);
  });
  it('the sentence copied character for character', () => {
    only(broken((l) => { l.sentence = WT.replace('158-159', '158–159'); }), /sentence differs from the packet's/);
  });
  it('outcome one of the two, rows on one, a question on the other', () => {
    only(broken((l) => { (l as { outcome: string }).outcome = 'done'; }), /outcome "done" is not one of rows, needs_research/);
    only(broken((l) => { l.rows = []; }), /outcome rows needs at least one row/);
    only(broken((l) => { l.question = 'is 160 whole?'; }), /has no question/);
    only(broken((l) => { l.outcome = 'needs_research'; l.question = 'which?'; }), /needs_research carries no rows/);
    only(broken((l) => { l.outcome = 'needs_research'; l.rows = []; }), /needs_research needs a question/);
  });
  it('each row\'s extent one of the table\'s five', () => {
    only(broken((l) => { (l.rows[1] as { extent: string }).extent = 'most'; }), /row 2 \(chapter 158\): extent "most" is not one of whole, shortened, partially_adapted, few_pages, moved_scene/);
  });
  it('its pages whole numbers, in order', () => {
    only(broken((l) => { l.rows[0].pages_from = 19; l.rows[0].pages_to = 10; }), /pages_from 19 is after pages_to 10/);
    only(broken((l) => { l.rows[0].pages_from = 1.5; }), /pages_from must be a whole page number/);
    only(broken((l) => { l.rows[0].pages_to = 0; }), /pages_to must be a whole page number of 1 or more/);
  });
  it('first_episode only with reshown, and lower than the episode', () => {
    only(broken((l) => { l.rows[1].first_episode = 12; }), /first_episode is set but reshown is not true/);
    only(broken((l) => { l.rows[1].reshown = true; l.rows[1].first_episode = 85; }), /first_episode 85 is not before this episode \(85\)/);
    only(broken((l) => { (l.rows[1] as { reshown: unknown }).reshown = 'yes'; }), /reshown must be true or false/);
  });
  it('each field the column holds', () => {
    expect(broken((l) => { (l.rows[1] as { chapter: unknown }).chapter = '158'; })[0]).toMatch(/row 2: chapter must be a number/);
    only(broken((l) => { l.rows[1].work = ''; }), /work must be the other work's name, or null/);
    only(broken((l) => { l.rows[1].volume = 2.5; }), /volume must be a whole number or null/);
    only(broken((l) => { l.rows[1].note = ''; }), /note must be words or null/);
    only(broken((l) => { (l as { left_out: unknown }).left_out = null; }), /left_out must be a list/);
    only(broken((l) => { (l as { remark: unknown }).remark = 3; }), /remark must be words or null/);
    expect(broken((l) => { (l.rows as unknown[])[1] = 158; }).some((f) => /row 2 is not an object/.test(f))).toBe(true);
  });
  it('each read_from a stretch of the sentence', () => {
    only(broken((l) => { l.rows[1].read_from = '158 - 159'; }), /read_from "158 - 159" is not a stretch of the sentence/);
    only(broken((l) => { l.rows[1].read_from = ''; }), /read_from must be the stretch of the sentence/);
  });
  it('every chapter the sentence names a row or left out with a why', () => {
    only(broken((l) => { l.rows.splice(2, 1); }), /the sentence names 159, neither a row nor left out/);
    const s = '78, 80-81 (ch 79 held back to ep 32)';
    const p = packet([list(1, s)]);
    const rows = [row(78, '78'), row(80, '80-81'), row(81, '80-81')];
    only(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, rows)] }), /the sentence names 79, neither a row nor left out/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, rows, { left_out: [{ chapter: 79, why: '' }] })] }), /left_out chapter 79: say why/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, rows, { left_out: [{ chapter: 79, why: 'held back' }, { chapter: 90, why: 'x' }] })] }), /left_out chapter 90: the sentence does not write it/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, [...rows, row(79, 'ch 79')], { left_out: [{ chapter: 79, why: 'held back' }] })] }), /chapter 79 is both a row and left out/);
    expect(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, rows, { left_out: [{ chapter: '79', why: 'x' } as never] })] })[0]).toMatch(/left_out 1: write it as/);
  });
  it('no row holds a chapter the sentence could not name', () => {
    only(broken((l) => { l.rows.push(row(161, '160 (p.1-11)')); }), /row 5 \(chapter 161\): the sentence does not write chapter 161/);
    const s = '78, 80-81 (ch 79 held back to ep 32)'; // 32 is an episode, set aside: never a row
    const rows = [row(78, '78'), row(79, 'ch 79'), row(80, '80-81'), row(81, '80-81'), row(32, 'ep 32')];
    only(failuresOf(packet([list(1, s)]), { series_id: 'wt', lists: [answer(1, s, rows)] }), /the sentence does not write chapter 32/);
  });
  it('the same chapter twice only where pages, extent or reshown differ', () => {
    only(broken((l) => { l.rows.push({ ...l.rows[1] }); }), /rows 2 and 5 are chapter 158 twice with the same pages, extent and reshown/);
    expect(broken((l) => { l.rows.push({ ...l.rows[1], extent: 'shortened' }); })).toEqual([]);
    expect(broken((l) => { l.rows.push({ ...l.rows[1], reshown: true }); })).toEqual([]);
    expect(broken((l) => { l.rows.push({ ...l.rows[1], work: 'Gaiden' }); })).toEqual([]); // another work's chapter is another chapter
  });
});

describe('the check over two folders', () => {
  const p2 = packet([list(1, '7')], 'two');
  const r2: Reading = { series_id: 'two', lists: [answer(1, '7', [row(7, '7')])] };
  it('prints a line a list, and the count', () => {
    const { lines, ok } = checkFolders([wtPacket(), p2], [{ series_id: 'wt', path: 'r/wt.json', json: wtReading() }, { series_id: 'two', path: 'r/two.json', json: r2 }]);
    expect(ok).toBe(true);
    expect(lines).toEqual(['ok   wt ep 85', 'ok   two ep 1', '2 lists: 2 ok, 0 failed']);
  });
  it('fails a list, a packet with no reading, a reading with no packet, and a file that cannot be read', () => {
    const bad = wtReading(); bad.lists[0].sentence = 'x';
    const { lines, ok } = checkFolders([wtPacket(), p2], [{ series_id: 'wt', path: 'r/wt.json', json: bad }, { series_id: 'ghost', path: 'r/ghost.json', json: {} }]);
    expect(ok).toBe(false);
    expect(lines[0]).toMatch(/^FAIL wt ep 85: sentence differs/);
    expect(lines.slice(1)).toEqual(['FAIL two: no reading (1 lists)', 'FAIL ghost: r/ghost.json has no packet', '2 lists: 0 ok, 2 failed']);
    const unreadable = checkFolders([p2], [{ series_id: 'two', path: 'r/two.json', error: 'Unexpected token' }]);
    expect(unreadable).toEqual({ ok: false, lines: ['FAIL two: r/two.json cannot be read: Unexpected token', '1 lists: 0 ok, 1 failed'] });
  });
  it('narrows to the named series', () => {
    const { lines, ok } = checkFolders([wtPacket(), p2], [{ series_id: 'two', path: 'r/two.json', json: r2 }], new Set(['two']));
    expect(ok).toBe(true);
    expect(lines).toEqual(['ok   two ep 1', '1 lists: 1 ok, 0 failed']);
  });
});

// ————————————————————————————————— the rows

describe('rows from a reading', () => {
  it('keeps the position\'s owner, seq from the order, the verdict the reading\'s file', () => {
    const out = rowsFromReading(wtPacket(), wtReading(), 'docs/restructure/2026-12-16-rm78-step3/readings/wt.json');
    expect(out.needsResearch).toEqual([]);
    expect(out.lists.map((l) => [l.series_id, l.episode, l.rows.length])).toEqual([['wt', 85, 4]]);
    expect(out.lists[0].rows[0]).toEqual({
      series_id: 'wt', episode: 85, watch_position: null, seq: 1, work: null, volume: null, chapter: 157, extent: 'partially_adapted',
      pages_from: 10, pages_to: 19, reshown: false, first_episode: null, note: null,
      written_by: 'afg', source_kind: 'anime_filler_guide', certainty: 'derived', verdict: 'docs/restructure/2026-12-16-rm78-step3/readings/wt.json',
    });
    expect(out.lists[0].rows.map((r) => [r.seq, r.chapter])).toEqual([[1, 157], [2, 158], [3, 159], [4, 160]]);
  });
  it('a manual position stays manual: researched, its place of reading not stored', () => {
    const p = packet([list(1, '7', { writer: 'manual' }), list(2, '8 (most)', { writer: 'wiki' }), list(3, '9 (?)')]);
    const r: Reading = { series_id: 'wt', lists: [answer(1, '7', [row(7, '7', { note: 'the duel' })]), answer(2, '8 (most)', [row(8, '8 (most)', { extent: 'shortened' })]), answer(3, '9 (?)', [], { outcome: 'needs_research', question: 'Is 9 shown?' })] };
    const out = rowsFromReading(p, r, 'v.json');
    expect(out.lists.map((l) => l.rows.map((x) => [x.written_by, x.source_kind, x.certainty, x.note]))).toEqual([[['manual', null, 'researched', 'the duel']], [['wiki', 'a_fan_wiki', 'researched', null]]]);
    expect(out.needsResearch).toEqual([{ episode: 3, question: 'Is 9 shown?' }]);
  });
  it('refuses a reading that fails its check, a missing verdict, and a writer outside the table\'s words', () => {
    const bad = wtReading(); bad.lists[0].sentence = 'x';
    expect(() => rowsFromReading(wtPacket(), bad, 'v.json')).toThrow(/fails its check/);
    expect(() => rowsFromReading(wtPacket(), wtReading(), '')).toThrow(/verdict/);
    expect(() => rowsFromReading(packet([list(85, WT, { writer: 'scraper' })]), wtReading(), 'v.json')).toThrow(/writer "scraper" is not one of the table's words/);
  });
});

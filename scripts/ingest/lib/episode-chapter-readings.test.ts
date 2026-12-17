// RM78 step 3, builder W: the packets over a fake reader, the reading's check rule by rule (each a broken copy of a
// passing reading that must fail, with words an agent can act on), and the rows a checked reading gives. Real
// sentences from docs/restructure/2026-12-16-rm78-step3/greedy-held.jsonl where a rule needs one. Cases here
// (`157 (p.18-20, 158 p.1-3)` among them) rest on what chaptersNamedAnywhere names inside a page list with a comma,
// as builder N narrowed it (8abc272c).
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { StoredEpisodeChapterRow } from './episode-chapters';
import {
  PACKET_REASONS,
  READING_READ_FROM_KEYS,
  READ_FROM_HOW_TO_SUPPLY,
  READ_FROM_REQUIRED_FOR_RESEARCH,
  SPAN_LIMIT,
  applyLines,
  applyReadings,
  readingLists,
  readingsReport,
  verdictFault,
  buildPackets,
  checkFolders,
  checkReading,
  couldName,
  extentsByPages,
  governedNumbers,
  hasWords,
  manifestOf,
  namesOf,
  packetFiles,
  readPacketFolder,
  readReadingFolder,
  seriesOfFile,
  stretchOf,
  volumesWritten,
  readPacketSource,
  rowsFromReading,
  type Packet,
  type PacketList,
  type PacketSource,
  type Reading,
  type ReadingList,
  type AnchorRow,
  type ReadingFile,
  type ReadingReadFrom,
  type ReadingRow,
  type TableReader,
} from './episode-chapter-readings';
import { fakeStore } from './fixtures/fake-episode-store';

// ————————————————————————————————— fixtures

type Pos = [episode: number, sentence: string | null, start: number | null, end: number | null, source?: string];
const positions = (series: string, ps: Pos[]): PacketSource['positions'] =>
  ps.map(([episode, chapters_adapted, start_chapter, chapter, source]) => ({ series_id: series, episode, chapters_adapted, start_chapter, chapter, source: source ?? 'afg' }));
const episodes = (series: string, n: number): PacketSource['episodes'] =>
  Array.from({ length: n }, (_, i) => ({ series_id: series, number: i + 1, title: `Episode ${i + 1}`, type: 'canon' }));

/** s1: ep 1 plain (converts), ep 2 worded (waits), ep 3 no sentence, ep 4 plain and shares 5 with ep 5 (waits; its
 * partner's words send it to an agent), ep 5 worded (waits), ep 6 plain, ep 7 plain outside its START with no partner
 * (waits, but no agent reads it: plain.json); s2: ep 1 worded (waits), ep 2 a writer outside the table's words (no
 * packet entry, counted), ep 3 plain; nov: a novel, so every list waits for RM80 and has no packet */
const SOURCE: PacketSource = {
  positions: [
    ...positions('s1', [[1, '1-2', 1, 2], [2, '3 (most)', 3, 3, 'manual'], [3, null, null, null], [4, '4-5', 4, 5], [5, '5-6 (start of 6)', 6, 6], [6, '7', 7, 7], [7, '9', 8, 8]]),
    ...positions('s2', [[1, '9 (half)', 9, 9, 'manual'], [2, '10', 10, 10, 'scraper'], [3, '11', 11, 11]]),
    ...positions('nov', [[1, '1', 1, 1]]),
  ],
  series: [{ id: 's1', title: 'Series One', source_type: 'manga' }, { id: 's2', title: 'Series Two', source_type: 'manga' }, { id: 'nov', title: 'A Novel', source_type: 'light_novel' }],
  episodes: [...episodes('s1', 7), ...episodes('s2', 3), ...episodes('nov', 1)],
  notes: [{ series_id: 's1', episode: 2, kind: 'partial', chapters: '3', note: 'most of 3' }, { series_id: 's1', episode: 1, kind: 'divergence', chapters: null, note: 'x' }],
};

const list = (episode: number, sentence: string, o: Partial<PacketList> = {}): PacketList => ({
  episode, episode_title: null, episode_type: 'canon', sentence, wait: 'worded_entry', why: null, writer: 'manual', start: null, end: null,
  notes: [], before: [], after: [], partners: [], partners_more: 0, ...o,
});
const packet = (lists: PacketList[], series_id = 'wt'): Packet => ({ series_id, title: null, source_type: 'manga', lists });
const row = (chapter: number | null, read_from: string, o: Partial<ReadingRow> = {}): ReadingRow => ({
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
const upTo = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** the reading contract's cases, not R32's: the switch is held off here, so they stand whichever way the constant is set */
const OFF = { requireReadFrom: false } as const;
const failuresOf = (p: Packet, r: unknown) => { const c = checkReading(p, r, OFF); return [...c.failures, ...c.lists.flatMap((l) => l.failures)]; };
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
    expect(PACKET_REASONS).not.toContain('unknown_writer');
    const { packets } = buildPackets(SOURCE);
    expect(packets.map((p) => p.series_id)).toEqual(['s1', 's2']);
    expect(packets[0].lists.map((l) => [l.episode, l.wait])).toEqual([[2, 'worded_entry'], [4, 'shared_chapter'], [5, 'worded_entry']]); // ep 7 is plain, with no worded partner
    expect(packets[1].lists.map((l) => [l.episode, l.wait])).toEqual([[1, 'worded_entry']]); // ep 2's writer is outside the table's words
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
    expect(ep4.partners).toEqual([{ episode: 5, episode_type: 'canon', sentence: '5-6 (start of 6)', start: 6, end: 6, common: [5] }]);
    expect(ep4.partners_more).toBe(0);
    expect(ep4.why).toBe('5, also ep 5');
    expect(ep5).toMatchObject({ why: '5-6 (start of 6)', partners: [{ episode: 4, common: [5] }], notes: [] });
  });

  it('writes the index: every series with its lists by reason', () => {
    // the counts written by hand from the fixture, never the code's own tally
    const none = { worded_entry: 0, uncountable_entry: 0, odd_number: 0, outside_start_end: 0, listed_twice: 0, shared_chapter: 0, neighbor_uncountable: 0 };
    expect(buildPackets(SOURCE).index).toEqual({
      series: 2,
      lists: 4,
      by_reason: { ...none, worded_entry: 3, shared_chapter: 1 },
      every_series: [
        { series_id: 's1', title: 'Series One', lists: 3, by_reason: { ...none, worded_entry: 2, shared_chapter: 1 } },
        { series_id: 's2', title: 'Series Two', lists: 1, by_reason: { ...none, worded_entry: 1 } },
      ],
      left_out_work_not_stored: [{ series_id: 'nov', lists: 1 }],
      left_out_unknown_writer: 1,
      left_out_plain: { ...none, outside_start_end: 1 },
    });
    expect(buildPackets(SOURCE).plain).toEqual([{ series_id: 's1', episode: 7, sentence: '9', wait: 'outside_start_end', start: 8, end: 8, partners: [], partners_more: 0 }]);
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
    expect(index).toMatchObject({ series: 1, lists: 1, left_out_unknown_writer: 0 });
  });

  it('narrows to the named series, the converter still seeing each series whole', () => {
    expect(buildPackets(SOURCE, new Set(['nov'])).packets).toEqual([]);
    const narrowed = buildPackets(SOURCE, new Set(['s1']));
    expect(narrowed.packets.map((p) => p.series_id)).toEqual(['s1']);
    expect(narrowed.packets).toEqual(buildPackets(SOURCE).packets.filter((p) => p.series_id === 's1'));
    expect(narrowed.index).toMatchObject({ series: 1, lists: 3, left_out_unknown_writer: 0 });
  });
});

describe('builder Y: the packets (decisions 10 to 12)', () => {
  /** one series: ep 20 worded and waiting; 15 other positions name 50 at distances 1 to 15 (alternating sides), one
   * names it only as a page (no partner), and one far off names it after words */
  const big = (): PacketSource => {
    const ps: Pos[] = [[20, '49, 50 (start)', 49, 50]];
    for (let d = 1; d <= 15; d++) ps.push([d % 2 ? 20 - (d + 1) / 2 : 20 + d / 2, d === 2 ? '50-51' : `${50 + d}, 50`, null, null]);
    ps.push([60, '10 (p.50)', 10, 10], [61, '90 (+ a ch 50 flashback)', 90, 90]);
    return { positions: positions('b', ps), series: [{ id: 'b', title: 'B', source_type: 'manga' }], episodes: episodes('b', 61), notes: [] };
  };
  it('10: partners by the places, nearest episode first, at most twelve, each with the chapters in common', () => {
    const l = buildPackets(big()).packets[0].lists.find((x) => x.episode === 20)!;
    expect(l.partners.map((x) => x.episode)).toEqual([19, 21, 18, 22, 17, 23, 16, 24, 15, 25, 14, 26]);
    expect(l.partners_more).toBe(4); // 13, 27, 12 and 61; never 60, whose 50 is a page
    expect(l.partners[1]).toEqual({ episode: 21, episode_type: 'canon', sentence: '50-51', start: null, end: null, common: [50] });
    expect(l.partners.every((x) => x.common.includes(50))).toBe(true);
  });
  it('10: a neighbor that names the same chapter is a partner, whatever reason the converter gave the list first', () => {
    const src: PacketSource = { positions: positions('n', [[1, '5 (most)', 5, 5], [2, '5-6', 7, 7]]), series: [{ id: 'n', title: null, source_type: 'manga' }], episodes: episodes('n', 2), notes: [] };
    const [p] = buildPackets(src).packets;
    expect(p.lists.map((l) => [l.episode, l.wait, l.partners.map((x) => [x.episode, x.common])])).toEqual([[1, 'worded_entry', [[2, [5]]]], [2, 'outside_start_end', [[1, [5]]]]]);
  });
  it('10 (the fix round, decision 4): a partner by the converter\'s own test, a decimal\'s whole part too', () => {
    for (const [far, near] of [['56.5 (extra)', '56'], ['10.5-12 (end of arc)', '10']]) {
      const src: PacketSource = { positions: positions('d', [[1, far, null, null], [5, near, null, null]]), series: [{ id: 'd', title: null, source_type: 'manga' }], episodes: episodes('d', 5), notes: [] };
      const { packets, plain } = buildPackets(src);
      const l = packets[0]?.lists.find((x) => x.episode === 5);
      expect(l?.wait, far).toBe('shared_chapter');
      expect(l?.partners.map((x) => [x.episode, x.common]), far).toEqual([[1, [Number(near)]]]);
      expect(plain, far).toEqual([]);
    }
  });
  it('11: words are anything but digits, spaces, commas, dots, hyphens and en dashes', () => {
    expect(['12-13, 14', '12–13', '12.5', ' 7 ,8'].map(hasWords)).toEqual([false, false, false, false]);
    expect(['12—13', '12 (p.3)', '12a', '12~13', '12/13', null].map(hasWords)).toEqual([true, true, true, true, true, false]);
  });
  it('11: a plain list goes to an agent only with a worded partner; the rest wait in plain.json, counted by reason', () => {
    const src: PacketSource = { positions: positions('q', [[1, '3-5', 3, 5], [2, '4-6', 4, 6], [3, '8 (half)', 8, 8], [4, '8, 9', 8, 9]]), series: [{ id: 'q', title: null, source_type: 'manga' }], episodes: episodes('q', 4), notes: [] };
    const { packets, plain, index } = buildPackets(src);
    expect(packets[0].lists.map((l) => l.episode)).toEqual([3, 4]);
    expect(plain.map((x) => [x.episode, x.wait, x.partners.map((y) => y.episode)])).toEqual([[1, 'shared_chapter', [2]], [2, 'shared_chapter', [1]]]);
    expect(index.left_out_plain.shared_chapter).toBe(2);
    expect(index.lists).toBe(2);
  });
  it('12: a series with more lists than the most is written as parts, each a packet of its own', () => {
    const lists = Array.from({ length: 130 }, (_, i) => list(i + 1, String(i + 1)));
    const files = packetFiles([packet(lists.slice(0, 10), 'a'), packet(lists, 'big'), packet(lists.slice(0, 60), 'c')], 60);
    expect(files.map((f) => [f.name, f.packet.series_id, f.packet.lists.length])).toEqual([['a', 'a', 10], ['big.part-1', 'big', 44], ['big.part-2', 'big', 44], ['big.part-3', 'big', 42], ['c', 'c', 60]]);
    expect(files.slice(1, 4).flatMap((f) => f.packet.lists.map((l) => l.episode))).toEqual(lists.map((l) => l.episode));
    expect(seriesOfFile('big.part-3')).toBe('big');
    expect(seriesOfFile('a.part')).toBe('a.part');
    expect(() => packetFiles([], 0)).toThrow(/--max-lists/);
  });
  it('12: the manifest packs the files into batches of at most N lists, in series order', () => {
    const lists = (n: number) => Array.from({ length: n }, (_, i) => list(i + 1, String(i + 1)));
    const files = packetFiles([packet(lists(10), 'a'), packet(lists(130), 'big'), packet(lists(5), 'c'), packet(lists(60), 'd')], 60);
    expect(manifestOf(files, 60)).toEqual({
      max_lists: 60, files: 6, lists: 205,
      batches: [['a.json', 'big.part-1.json'], ['big.part-2.json'], ['big.part-3.json', 'c.json'], ['d.json']],
    });
  });
  it('12: a reading is named as its packet file is, and --series covers every part', () => {
    const parts = packetFiles([packet([list(1, '7'), list(2, '8')], 'big')], 1);
    const r = (ep: number, c: number): Reading => ({ series_id: 'big', lists: [answer(ep, String(c), [row(c, String(c))])] });
    const ok = checkFolders(parts, [{ name: 'big.part-1', path: 'r/big.part-1.json', json: r(1, 7) }, { name: 'big.part-2', path: 'r/big.part-2.json', json: r(2, 8) }], new Set(['big']), OFF);
    expect(ok).toEqual({ ok: true, lines: ['ok   big.part-1 ep 1', 'ok   big.part-2 ep 2', '2 lists: 2 ok, 0 failed'] });
    const wrong = checkFolders(parts, [{ name: 'big', path: 'r/big.json', json: r(1, 7) }], undefined, OFF);
    expect(wrong.lines).toEqual(['FAIL big.part-1: no reading (1 lists)', 'FAIL big.part-2: no reading (1 lists)', 'FAIL big: r/big.json has no packet', '2 lists: 0 ok, 2 failed']);
  });
  it('the folders are read by name, the index, the manifest and plain.json set aside', () => {
    const disk: Record<string, string> = { 'p/a.json': JSON.stringify(packet([], 'a')), 'p/index.json': '{}', 'p/manifest.json': '{}', 'p/plain.json': '[]', 'p/notes.txt': 'x', 'r/a.json': '{"series_id":"a"', 'r/b.part-1.json': '{}' };
    const io = { files: (dir: string) => Object.keys(disk).filter((k) => k.startsWith(`${dir}/`)).map((k) => k.slice(dir.length + 1)), text: (path: string) => disk[path] };
    expect(readPacketFolder(io, 'p').map((f) => f.name)).toEqual(['a']);
    const rs = readReadingFolder(io, 'r');
    expect(rs.map((x) => [x.name, x.error === undefined])).toEqual([['a', false], ['b.part-1', true]]);
  });
});

// ————————————————————————————————— what a sentence could name

describe('what a sentence could name', () => {
  it('names the chapters, and a span of pages counts for nothing (decision 1: the opposite of the first build)', () => {
    const { named, could } = couldName(WT);
    expect(named).toEqual([157, 158, 159, 160]);
    expect(could(12)).toBe(false); // inside p.10-19, a span whose ends the greedy reading sets aside
    expect(could(161)).toBe(false);
  });
  it('a span counts where both its ends are named, a parenthesis between the first and the dash', () => {
    const { named, could } = couldName('24 (2nd half)-28');
    expect(named).toEqual([24, 25, 26, 27, 28]); // builder Y, decision 4: every whole number of a worded span is answered
    expect([25, 26, 27].map(could)).toEqual([true, true, true]);
    expect([23, 29, 2].map(could)).toEqual([false, false, false]);
  });
  it('names a decimal only where it is written out (decision 2: the opposite of the first build), every whole number in a span', () => {
    const s = '34.5, 60, 61 (p.1-12), 67 (p.1-2)';
    expect(couldName(s).named).toEqual([34.5, 60, 61, 67]);
    expect(couldName('12-15').named).toEqual([12, 13, 14, 15]);
    expect(couldName('12-15').could(12.5)).toBe(false);
    expect(couldName('34.5, 60').could(34.5)).toBe(true);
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
      ['34.5, 60, 61 (p.1-12), 67 (p.1-2)', [row(34.5, '34.5'), row(60, '60'), row(61, '61 (p.1-12)', { extent: 'partially_adapted', pages_from: 1, pages_to: 12 }), row(67, '67 (p.1-2)', { extent: 'partially_adapted', pages_from: 1, pages_to: 2 })], []],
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
    only(broken((l) => { l.rows[0].pages_to = 0; }), /pages_to must be a whole page number from 1 up/);
  });
  it('first_episode only with reshown, and lower than the episode', () => {
    only(broken((l) => { l.rows[1].first_episode = 12; }), /first_episode is set but reshown is not true/);
    only(broken((l) => { l.rows[1].reshown = true; l.rows[1].first_episode = 85; }), /first_episode 85 is not before this episode \(85\)/);
    only(broken((l) => { (l.rows[1] as { reshown: unknown }).reshown = 'yes'; }), /reshown must be true or false/);
  });
  it('each field the column holds', () => {
    expect(broken((l) => { (l.rows[1] as { chapter: unknown }).chapter = '158'; })[0]).toMatch(/row 2: chapter must be a number/);
    only(broken((l) => { l.rows[1].work = ''; }), /work must be the other work's name, or null/);
    only(broken((l) => { l.rows[1].volume = 2.5; }), /volume must be a whole number below 2,147,483,648, or null/);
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
    only(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, rows, { left_out: [{ chapter: 79, why: 'held back' }, { chapter: 90, why: 'x' }] })] }), /left_out chapter 90: the sentence does not name it/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, [...rows, row(79, 'ch 79')], { left_out: [{ chapter: 79, why: 'held back' }] })] }), /chapter 79 is both a row and left out/);
    expect(failuresOf(p, { series_id: 'wt', lists: [answer(1, s, rows, { left_out: [{ chapter: '79', why: 'x' } as never] })] })[0]).toMatch(/left_out 1: write it as/);
  });
  it('no row holds a chapter the sentence could not name', () => {
    expect(broken((l) => { l.rows.push(row(161, '160 (p.1-11)')); })).toContain('row 5 (chapter 161): the sentence does not name chapter 161; a row holds only a chapter its words name (a page span names no chapter)');
    const s = '78, 80-81 (ch 79 held back to ep 32)'; // 32 is an episode, set aside: never a row
    const rows = [row(78, '78'), row(79, 'ch 79'), row(80, '80-81'), row(81, '80-81'), row(32, 'ep 32')];
    expect(failuresOf(packet([list(1, s)]), { series_id: 'wt', lists: [answer(1, s, rows)] })).toContain('row 5 (chapter 32): the sentence does not name chapter 32; a row holds only a chapter its words name (a page span names no chapter)');
  });
  it('the same chapter twice only where pages, extent, reshown, first_episode or work differ', () => {
    only(broken((l) => { l.rows.push({ ...l.rows[1] }); }), /rows 2 and 5 are chapter 158 twice with the same pages, extent, reshown, first_episode and work/);
    expect(broken((l) => { l.rows.push({ ...l.rows[1], extent: 'shortened' }); })).toEqual([]);
    expect(broken((l) => { l.rows.push({ ...l.rows[1], reshown: true }); })).toEqual([]);
    expect(broken((l) => { l.rows.push({ ...l.rows[1], work: 'Gaiden' }); })).toEqual([]); // another work's chapter is another chapter
  });
});

describe('the check, tightened and loosened on the blind read (the session\'s decisions 1 to 10)', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };
  const S = '157 (p.10-19), 158';
  const sp = () => packet([list(5, S)]);
  const sr = (extra: ReadingRow[] = [], o: Partial<ReadingRow> = {}): Reading => ({
    series_id: 'wt', lists: [answer(5, S, [row(157, '157 (p.10-19)', { extent: 'partially_adapted', pages_from: 10, pages_to: 19 }), row(158, '158', o), ...extra])],
  });
  it('1: a chapter inside a span of pages is no row', () => {
    expect(failuresOf(sp(), sr())).toEqual([]);
    expect(failuresOf(sp(), sr([row(15, '157 (p.10-19)')]))).toContain('row 3 (chapter 15): the sentence does not name chapter 15; a row holds only a chapter its words name (a page span names no chapter)');
    const s = '24 (2nd half)-28';
    expect(failuresOf(packet([list(5, s)]), { series_id: 'wt', lists: [answer(5, s, [24, 25, 26, 27, 28].map((c) => row(c, s, { extent: c === 24 ? 'partially_adapted' : 'whole' })))] })).toEqual([]);
  });
  it('2: a chapter that is not whole only where the sentence writes it out', () => {
    expect(failuresOf(packet([list(5, '12-15')]), { series_id: 'wt', lists: [answer(5, '12-15', [12, 13, 13.7, 14, 15].map((c) => row(c, '12-15')))] })).toContain('row 3 (chapter 13.7): the sentence does not write 13.7 out; a chapter that is not a whole number is only one the sentence writes');
    expect(failuresOf(packet([list(5, '34.5, 60')]), { series_id: 'wt', lists: [answer(5, '34.5, 60', [row(34.5, '34.5'), row(60, '60')])] })).toEqual([]);
  });
  it('3: first_episode a whole number from 1 up to the episode before', () => {
    only(failuresOf(sp(), sr([], { reshown: true, first_episode: -1 })), /first_episode must be a whole episode number from 0 up/);
    expect(failuresOf(sp(), sr([], { reshown: true, first_episode: 0 }))).toEqual([]); // decision 4 of the third round: an episode 0 exists
    expect(failuresOf(sp(), sr([], { reshown: true, first_episode: 4 }))).toEqual([]);
    only(failuresOf(sp(), sr([], { reshown: true, first_episode: 5 })), /first_episode 5 is not before this episode \(5\); it names an earlier episode, 0 to 4/);
  });
  it('4: read_from holds the row\'s own chapter, or its volume', () => {
    only(failuresOf(sp(), sr([], { read_from: '157 (p.10-19)' })), /row 2 \(chapter 158\): read_from "157 \(p.10-19\)" does not name chapter 158/);
    only(failuresOf(sp(), sr([], { read_from: '1' })), /read_from "1" cuts a number of the sentence/);
    expect(failuresOf(packet([list(5, '158-160')]), { series_id: 'wt', lists: [answer(5, '158-160', [158, 159, 160].map((c) => row(c, '158-160')))] })).toEqual([]);
    const s = '677-678 + Itachi Shinden novel v1';
    only(failuresOf(packet([list(5, s)]), { series_id: 'wt', lists: [answer(5, s, [row(677, '677-678'), row(678, '677-678'), row(null, 'Itachi Shinden novel', { volume: 1, work: 'Itachi Shinden novel' })])] }), /row 3 \(volume 1\): read_from "Itachi Shinden novel" does not hold volume 1 after a volume word/);
  });
  it('5: a field the contract does not name fails, at every level', () => {
    only(failuresOf(sp(), { ...sr(), confidence: 'high' }), /the reading: the field "confidence" is not in the contract/);
    const r = sr(); (r.lists[0] as Record<string, unknown>).notes = 'x';
    only(failuresOf(sp(), r), /the list: the field "notes" is not in the contract/);
    only(failuresOf(sp(), sr([], { why: 'x' } as never)), /row 2 \(chapter 158\): the field "why" is not in the contract/);
    const s = '78, 80-81 (ch 79 held back to ep 32)';
    const rows = [row(78, '78'), row(80, '80-81'), row(81, '80-81')];
    only(failuresOf(packet([list(1, s)]), { series_id: 'wt', lists: [answer(1, s, rows, { left_out: [{ chapter: 79, why: 'held back', episode: 32 } as never] })] }), /left_out chapter 79: the field "episode" is not in the contract/);
  });
  it('6: one page end alone is allowed; a row with pages may be whole (builder Y, decision 7)', () => {
    expect(failuresOf(sp(), sr([], { extent: 'partially_adapted', pages_from: 16 }))).toEqual([]);
    expect(failuresOf(sp(), sr([], { extent: 'partially_adapted', pages_to: 6 }))).toEqual([]);
    expect(failuresOf(sp(), sr([], { pages_from: 106, pages_to: 146 }))).toEqual([]); // `6 (complete — pp.106-146)`
  });
  it('7: every whole-number field below 2,147,483,648', () => {
    const big = 2 ** 31;
    only(failuresOf(sp(), sr([], { extent: 'partially_adapted', pages_from: big })), /pages_from must be a whole page number from 1 up, below 2,147,483,648/);
    only(failuresOf(sp(), sr([], { extent: 'partially_adapted', pages_to: big })), /pages_to must be a whole page number from 1 up, below 2,147,483,648/);
    only(failuresOf(sp(), sr([], { volume: big })), /volume must be a whole number below 2,147,483,648/);
    only(failuresOf(sp(), sr([], { reshown: true, first_episode: big })), /first_episode must be a whole episode number from 0 up, below 2,147,483,648/);
    expect(failuresOf(sp(), sr([], { extent: 'partially_adapted', pages_from: big - 1, pages_to: big - 1, volume: big - 1 }))).toEqual([]);
    const r = sr(); r.lists[0].episode = big;
    expect(failuresOf(sp(), r)).toContain('answer 1: episode 2147483648 is not a whole number from 0 up, below 2,147,483,648');
  });
  it('8: a row counted in volumes, where the sentence writes the volume after a volume word', () => {
    const s = '677-678 + Itachi Shinden novel v1';
    const vrow = (o: Partial<ReadingRow> = {}) => row(null, 'Itachi Shinden novel v1', { volume: 1, work: 'Itachi Shinden novel', ...o });
    const read = (r: ReadingRow) => failuresOf(packet([list(5, s)]), { series_id: 'wt', lists: [answer(5, s, [row(677, '677-678'), row(678, '677-678'), r])] });
    expect(read(vrow())).toEqual([]);
    expect(read(vrow({ volume: 2, read_from: 'v1' }))[0]).toMatch(/row 3 \(volume 2\): the sentence writes no volume 2 after a volume word/);
    only(read(vrow({ volume: null })), /row 3: chapter is null, so the row is counted in volumes and needs its volume number/);
    expect(couldName(s).named).toEqual([677, 678]); // v1 is set aside: nothing to answer for 1
  });
  it('9: left_out may name a work; both a row and left out only for the same chapter of the same work', () => {
    const s = '45, Kanna ch 45';
    const p = packet([list(5, s)]);
    expect(failuresOf(p, { series_id: 'wt', lists: [answer(5, s, [row(45, '45')], { left_out: [{ chapter: 45, work: 'Kanna', why: 'the Kanna chapter is ep 6' }] })] })).toEqual([]);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(5, s, [row(45, '45')], { left_out: [{ chapter: 45, why: 'x' }] })] }), /chapter 45 is both a row and left out/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(5, s, [row(45, '45')], { left_out: [{ chapter: 45, work: null, why: 'x' }] })] }), /chapter 45 is both a row and left out/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(5, s, [row(45, 'Kanna ch 45', { work: 'Kanna' })], { left_out: [{ chapter: 45, work: 'Kanna', why: 'x' }] })] }), /chapter 45 of Kanna is both a row and left out/);
    only(failuresOf(p, { series_id: 'wt', lists: [answer(5, s, [row(45, '45')], { left_out: [{ chapter: 45, work: '', why: 'x' }] })] }), /left_out chapter 45: work must be the other work's name/);
  });
  it('10: the same chapter twice passes where first_episode differs too', () => {
    const s = '12 (recap of ep 3 and ep 4)';
    const two = (b: number) => [row(12, s, { reshown: true, first_episode: 3 }), row(12, s, { reshown: true, first_episode: b })];
    expect(failuresOf(packet([list(9, s)]), { series_id: 'wt', lists: [answer(9, s, two(4))] })).toEqual([]);
    only(failuresOf(packet([list(9, s)]), { series_id: 'wt', lists: [answer(9, s, two(3))] }), /rows 1 and 2 are chapter 12 twice/);
  });
});

describe('the check, third round: one reading of spans, the converter\'s', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };
  /** a reading of one list whose rows are the sentence's chapters, each read from the stretch given */
  const read = (s: string, rows: [number, string][], o: Partial<ReadingRow> = {}) =>
    failuresOf(packet([list(30, s)]), { series_id: 'wt', lists: [answer(30, s, rows.map(([c, from]) => row(c, from, o)))] });
  it('1: a whole number passes only where the greedy reading names it, or inside a worded span', () => {
    const named = (c: number) => `row 2 (chapter ${c}): the sentence does not name chapter ${c}; a row holds only a chapter its words name (a page span names no chapter)`;
    expect(read('1 (p.1-20), 20', [[1, '1 (p.1-20)'], [15, '1 (p.1-20), 20'], [20, '20']])).toContain(named(15));
    expect(read('3 (p.3-9), 9', [[3, '3 (p.3-9)'], [5, '3 (p.3-9), 9'], [9, '9']])).toContain(named(5));
    expect(read('12 (anime original) — 20', [[12, '12'], [15, '12 (anime original) — 20'], [20, '20']])).toContain(named(15));
    expect(read('20 (cont.)-23', [20, 21, 22, 23].map((c) => [c, '20 (cont.)-23'] as [number, string]))).toEqual([]);
    expect(read('12 (recap)–15', [12, 13, 14, 15].map((c) => [c, '12 (recap)–15'] as [number, string]))).toEqual([]);
    // a space at the dash was no worded span until builder Z, decision 1: it is one now (its cases are below)
    expect(couldName('12 (recap) - 15').could(13)).toBe(true);
  });
  it('2: read_from cuts no number, and names the row\'s chapter by the same reading', () => {
    only(read('14 (p.10-19), 15', [[14, '14 (p.10-19)'], [15, '14 (p.10-19)']]), /row 2 \(chapter 15\): read_from "14 \(p.10-19\)" does not name chapter 15/);
    only(read('5 (p.10), 10', [[5, '5'], [10, 'p.10']]), /row 2 \(chapter 10\): read_from "p.10" does not name chapter 10/);
    only(read('157-160', [[157, '157-160'], [158, '7-160'], [159, '157-160'], [160, '157-160']]), /row 2 \(chapter 158\): read_from "7-160" cuts a number of the sentence/);
    expect(read('157-160', [157, 158, 159, 160].map((c) => [c, '157-160'] as [number, string]))).toEqual([]);
    expect(read('24 (2nd half)-28', [24, 25, 26, 27, 28].map((c) => [c, '24 (2nd half)-28'] as [number, string]))).toEqual([]);
    expect(stretchOf('12.5, 13', '5, 13')).toBe(false); // a dot between digits
    expect(stretchOf('12.5, 13', '12.5')).toBe(true);
  });
  it('3: volume words, and a span of volumes after one', () => {
    expect([...volumesWritten('vol 1-3')]).toEqual([1, 2, 3]);
    expect([...volumesWritten('Volumes 2-3')]).toEqual([2, 3]);
    expect([...volumesWritten('vols. 4, vol.5, volume 6, v7')]).toEqual([4, 5, 6, 7]);
    const s = '10, novel Volumes 2-3';
    const vrow = (volume: number, read_from: string) => row(null, read_from, { volume, work: 'novel' });
    const r = (rows: ReadingRow[]) => failuresOf(packet([list(30, s)]), { series_id: 'wt', lists: [answer(30, s, [row(10, '10'), ...rows])] });
    expect(r([vrow(2, 'Volumes 2-3'), vrow(3, 'Volumes 2-3')])).toEqual([]);
    only(r([vrow(2, 'Volumes 2-3'), vrow(3, 'novel')]), /row 3 \(volume 3\): read_from "novel" does not hold volume 3 after a volume word/);
    expect(r([vrow(2, 'Volumes 2-3'), vrow(3, 'Volumes 2-3'), vrow(4, 'Volumes 2-3')])[0]).toMatch(/row 4 \(volume 4\): the sentence writes no volume 4/);
  });
  it('4: a span of volumes counts its whole numbers as namesOf does: SPAN_LIMIT of them is read, one more names its two ends', () => {
    const atLimit = volumesWritten(`vol 1-${SPAN_LIMIT}`);
    expect(atLimit.size).toBe(SPAN_LIMIT);
    expect(atLimit.has(1) && atLimit.has(SPAN_LIMIT)).toBe(true);
    expect([...volumesWritten(`vol 1-${SPAN_LIMIT + 1}`)]).toEqual([1, SPAN_LIMIT + 1]);
  });
});

describe('builder Y: the check on the places (decisions 3 to 9)', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };
  const P = (c: number, from: string, o: Partial<ReadingRow> = {}): ReadingRow => row(c, from, o);
  const read = (s: string, rows: ReadingRow[], left_out: ReadingList['left_out'] = [], episode = 30) =>
    failuresOf(packet([list(episode, s)]), { series_id: 'wt', lists: [answer(episode, s, rows, { left_out })] });

  it('3: a row\'s chapter is named at a place inside its read_from, where the stretch stands (a page list names nothing)', () => {
    const s = '14 (p.10-19), 15';
    const pages = P(14, '14 (p.10-19)', { extent: 'partially_adapted', pages_from: 10, pages_to: 19 });
    expect(read(s, [pages, P(15, '15')])).toEqual([]);
    only(read(s, [pages, P(15, '10-19')]), /row 2 \(chapter 15\): read_from "10-19" does not name chapter 15 where it stands in the sentence/);
    // the same stretch twice: one place is a page, the other the chapter
    expect(read('20 (p.5), 5', [P(20, '20 (p.5)', { extent: 'partially_adapted', pages_from: 5, pages_to: 5 }), P(5, '5')])).toEqual([]);
    only(read('20 (p.5), 5', [P(20, '20 (p.5)', { extent: 'partially_adapted', pages_from: 5, pages_to: 5 }), P(5, '(p.5)')]), /read_from "\(p.5\)" does not name chapter 5/);
    expect(namesOf(s).namings.map((n) => [n.text, n.from, n.to])).toEqual([['14', 0, 2], ['15', 14, 16]]);
  });
  it('4: every whole number of a named span is answered, a worded span too', () => {
    only(read('24 (2nd half)-28', [P(24, '24 (2nd half)', { extent: 'partially_adapted' }), P(28, '28')]), /the sentence names 25, 26, 27, neither a row nor left out/);
    expect(read('24 (2nd half)-28', [24, 25, 26, 27, 28].map((c) => P(c, '24 (2nd half)-28')))).toEqual([]);
  });
  it('4: a decimal removes no whole number a span names', () => {
    const s = '10-20, 15.5';
    const span = upTo(10, 20).map((c) => P(c, '10-20'));
    expect(read(s, [...span, P(15.5, '15.5')])).toEqual([]);
    only(read(s, [...span.filter((r) => r.chapter !== 15), P(15.5, '15.5')]), /the sentence names 15, neither a row nor left out/);
    expect(couldName(s).named).toEqual([...upTo(10, 15), 15.5, ...upTo(16, 20)]);
  });
  it('4: a span that starts on a decimal names it, and the whole numbers after, never its integer part', () => {
    const s = '10.5-12';
    expect(couldName(s).named).toEqual([10.5, 11, 12]);
    expect(read(s, [10.5, 11, 12].map((c) => P(c, s)))).toEqual([]);
    expect(read(s, [10, 10.5, 11, 12].map((c) => P(c, s)))).toContain('row 1 (chapter 10): the sentence does not name chapter 10; a row holds only a chapter its words name (a page span names no chapter)');
    expect(couldName('56.5').named).toEqual([56.5]);
    expect(couldName('56.5').could(56)).toBe(false);
  });
  it('4: a span of more than 10,000 chapters is no list\'s', () => {
    expect(read('1-20000', [P(1, '1-20000'), P(20000, '1-20000')])).toContain('the sentence writes "1-20000", a span of more than 10,000 chapters; no list is that long: answer needs_research with the question');
  });
  it('5: a row counted in volumes answers for its volume only, never for a chapter', () => {
    const s = '12, vol 12';
    only(read(s, [row(null, 'vol 12', { volume: 12 })]), /the sentence names 12, neither a row nor left out/);
    expect(read(s, [P(12, '12'), row(null, 'vol 12', { volume: 12 })])).toEqual([]);
    expect(couldName('10, novel Volumes 2-3').named).toEqual([10]); // decision 2: the plural is set aside
  });
  it('6: the same chapter twice passes where the two are read from different places', () => {
    const s = '40 (part), 38, 40 (end)';
    const part = { extent: 'partially_adapted' as const };
    expect(read(s, [P(40, '40 (part)', part), P(38, '38'), P(40, '40 (end)', part)])).toEqual([]);
    only(read(s, [P(40, '40 (part)', part), P(38, '38'), P(40, '40 (part)', part)]), /rows 1 and 3 are chapter 40 twice with the same pages, extent, reshown, first_episode and work, read from the same place/);
    // the same stretch written twice is two places; a third row has none left
    expect(read('40, 41, 40', [P(40, '40'), P(41, '41'), P(40, '40')])).toEqual([]);
    only(read('40, 41, 40', [P(40, '40'), P(41, '41'), P(40, '40'), P(40, '40')]), /rows 1 and 4 are chapter 40 twice/);
  });
  it('7: a row with pages may be whole', () => {
    const s = '6 (complete — pp.106-146)';
    expect(read(s, [P(6, s, { pages_from: 106, pages_to: 146 })])).toEqual([]);
  });
  it('8: the check of one list grows no worse than the square of its rows: 4,000 rows cost under 600 times what 250 do', () => {
    // A ratio of the process's own CPU time, never a clock. The first form of this case held 9,999 rows under two
    // seconds: it failed once at a load of 13.7 (2,231 ms, 2026-12-16) and could not fail on what it claimed, since the
    // check is not linear (a comma list: 5.7 ms at 1,000 rows, 447 ms at 9,999, 78 times). The second form measured a
    // ratio at 9,999 rows and met the runner's own five-second clock under another gate's load the same day. The third
    // took the ratio of two wall-clock times (4,000 rows against 500, under 150) and failed at a load of 62 with five
    // agents reading the repo: 2.9 ms against 638.8 ms, 222 times, because a run of milliseconds fits between two
    // preemptions and a run of half a second is preempted many times. So: the time counted is the CPU this process
    // spent (`process.cpuUsage`), which waiting for a core does not add to; each size is run several times and its
    // least taken; and the sizes stand sixteen times apart (linear is 16, the square 256, a cube 4,096), the bound
    // between the square and the cube with room for a slower core. Measured nine times at loads of 63 to 109: the
    // comma list 52 to 84 times (2 ms, 110 ms), the span 14 to 28, the shared sentence 22 to 25; with the bound at 40
    // the case fails on the comma list. The longest stored list has under 100 rows.
    const shapes: Array<(cs: number[]) => [string, ReadingRow[]]> = [
      (cs) => [cs.join(', '), cs.map((c) => P(c, String(c)))],
      (cs) => [`1-${cs.length}`, cs.map((c) => P(c, `1-${cs.length}`))],
      (cs) => [cs.join(', '), cs.map((c) => P(c, cs.join(', ')))],
    ];
    const cpuMs = (): number => {
      const u = process.cpuUsage();
      return (u.user + u.system) / 1000;
    };
    const timed = (make: (cs: number[]) => [string, ReadingRow[]], n: number): number => {
      const [sentence, rows] = make(upTo(1, n));
      const t = cpuMs();
      expect(read(sentence, rows, [], 10_000)).toEqual([]);
      return cpuMs() - t;
    };
    const least = (make: (cs: number[]) => [string, ReadingRow[]], n: number, runs: number): number =>
      Math.min(...Array.from({ length: runs }, () => timed(make, n)));
    for (const make of shapes) {
      timed(make, 250); // warm the path before it is measured
      const small = Math.max(least(make, 250, 5), 0.05);
      const big = least(make, 4000, 2);
      expect(big / small, `small ${small.toFixed(2)} ms, big ${big.toFixed(1)} ms`).toBeLessThan(600);
    }
  }, 120_000);
  it('8b: a list of 9,999 rows passes the check', () => {
    const many = upTo(1, 9999);
    expect(read(many.join(', '), many.map((c) => P(c, String(c))), [], 10_000)).toEqual([]);
  }, 120_000);
  it('9: a reading never writes few_pages on a row with pages: the lib decides', () => {
    const s = '58 (last 5 pages), 59, 60 (p.1-3)';
    const rows = [P(58, '58 (last 5 pages)', { extent: 'few_pages' }), P(59, '59'), P(60, '60 (p.1-3)', { extent: 'partially_adapted', pages_from: 1, pages_to: 3 })];
    expect(read(s, rows, [{ chapter: 5, why: 'a count of pages' }])).toEqual([]);
    rows[2].extent = 'few_pages';
    only(read(s, rows, [{ chapter: 5, why: 'a count of pages' }]), /row 3 \(chapter 60\): few_pages is not written on a row with pages; the lib decides it from the page count/);
    only(read('60 (p.3)', [P(60, '60 (p.3)', { extent: 'few_pages', pages_from: 3 })]), /few_pages is not written on a row with pages/);
  });
});

describe('builder Z: a worded span written with a spaced dash is a span (decision 1)', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };
  const P = (c: number, from: string, o: Partial<ReadingRow> = {}): ReadingRow => row(c, from, o);
  const read = (s: string, rows: ReadingRow[], left_out: ReadingList['left_out'] = []) =>
    failuresOf(packet([list(30, s)]), { series_id: 'wt', lists: [answer(30, s, rows, { left_out })] });
  // real sentences of the wave (docs/restructure/2026-12-16-rm78-step3/packets)
  const GOJIBA = "36 (cont.; includes the Gojiba fight, which the manga plays BEFORE ep 28's Ken/Rei duel) - 38";
  const DEPTHS = '205 (cont.: the fall into the depths, … which ep 149 pulled forward) - 207';
  const GANTZ = '80 (all but its opening page or two — ch 80 split with ep 20) - 90, heavily compressed: eleven chapters in one episode; ch 90 is carried to its final page (Kurono alone in the Gantz room, 8 pts / 46 total, then leaving)';
  const YUDA = "78 (Komaku's report to Yuda) - 79 (Toki's Shinreidai and Rei's white-haired revival)";

  it('a spaced dash after one parenthesis spans the two numbers, every whole number between required', () => {
    expect(couldName(GOJIBA).named).toEqual([36, 37, 38]);
    expect(read(GOJIBA, [P(36, '36 (cont.'), P(37, GOJIBA), P(38, '38')])).toEqual([]);
    only(read(GOJIBA, [P(36, '36 (cont.'), P(38, '38')]), /the sentence names 37, neither a row nor left out/);
    expect(read(GOJIBA, [P(36, '36 (cont.'), P(38, '38')], [{ chapter: 37, why: 'held to ep 13' }])).toEqual([]);
    expect(couldName(DEPTHS).named).toEqual([205, 206, 207]);
    expect(read(DEPTHS, [205, 206, 207].map((c) => P(c, DEPTHS)))).toEqual([]);
  });
  it('a place inside the parenthesis stays its own, and the span still runs from the first number', () => {
    expect(couldName(GANTZ).named).toEqual([8, 46, ...upTo(80, 90)]);
    const span = upTo(80, 90).map((c) => P(c, '80 (all but its opening page or two — ch 80 split with ep 20) - 90'));
    // 8 and 46 are points: numbers the sentence names that are not chapters, answered in left_out as `last 5 pages` is
    expect(read(GANTZ, span, [{ chapter: 8, why: 'points, not a chapter' }, { chapter: 46, why: 'points, not a chapter' }])).toEqual([]);
    only(read(GANTZ, span.filter((r) => r.chapter !== 85), [{ chapter: 8, why: 'points' }, { chapter: 46, why: 'points' }]), /the sentence names 85, neither a row nor left out/);
  });
  it('two worded numbers joined by a spaced dash still pass as two rows', () => {
    expect(couldName(YUDA).named).toEqual([78, 79]);
    expect(read(YUDA, [P(78, "78 (Komaku's report to Yuda)"), P(79, "79 (Toki's Shinreidai and Rei's white-haired revival)")])).toEqual([]);
  });
  it('spaces on either side of the dash, an en dash, a bracket group', () => {
    expect(couldName('12 (recap)- 15').named).toEqual(upTo(12, 15));
    expect(couldName('12 (recap) -15').named).toEqual(upTo(12, 15));
    expect(couldName('12 (recap) – 15').named).toEqual(upTo(12, 15));
    expect(couldName('12 [recap] - 15').named).toEqual(upTo(12, 15));
    expect(couldName('12 [recap]-15').named).toEqual(upTo(12, 15));
  });
  it('a dash that begins words is not a span', () => {
    expect(couldName('36 (cont.) - the duel, 38').named).toEqual([36, 38]);
    expect(couldName('36 (cont.) - ch 38').named).toEqual([36, 38]);
  });
  it('an em dash is no worded span\'s dash; with nothing between, it is the greedy reading\'s span, as before', () => {
    expect(couldName('12 (x) — 14').named).toEqual([12, 14]);
    expect(couldName('12 (x)—14').named).toEqual([12, 14]);
    expect(couldName('12 — 14').named).toEqual([12, 13, 14]);
  });
  it('a second number lower than or equal to the first is not a span', () => {
    expect(couldName('38 (cont.) - 36').named).toEqual([36, 38]);
    expect(namesOf('36 (cont.) - 36').namings.map((n) => n.text)).toEqual(['36', '36']);
  });
  it('two groups are not one: the span takes one parenthesis between its numbers', () => {
    expect(couldName('12 (a) (b) - 15').named).toEqual([12, 15]);
  });
  it('the spaced form has no cap of its own: a span wider than SPAN_LIMIT is too wide, as the unspaced form\'s is', () => {
    expect(couldName('5 (x) - 300').named).toEqual(upTo(5, 300));
    expect(namesOf('1 (x) - 20002').tooWide).toEqual(['1 (x) - 20002']);
    expect(namesOf('1 (x)-20002').tooWide).toEqual(['1 (x)-20002']);
  });
});

describe('builder Z: a chapter of the extras named by its title alone is left out by name (decision 2)', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };
  const s = "12-13, the bonus chapter 'Kanna's Day Off'";
  const read = (left_out: unknown[]) =>
    failuresOf(packet([list(30, s)]), { series_id: 'wt', lists: [answer(30, s, [row(12, '12-13'), row(13, '12-13')], { left_out: left_out as ReadingList['left_out'] })] });
  it('a titled entry passes, and answers for no number', () => {
    expect(read([{ chapter: null, work: "Kanna's Day Off", why: 'the bonus chapter is ep 31' }])).toEqual([]);
    expect(read([{ chapter: null, work: "the bonus chapter 'Kanna's Day Off'", why: 'held to ep 31' }])).toEqual([]);
    // it answers for no number: a chapter the sentence names is still a row or a numbered entry
    only(failuresOf(packet([list(30, s)]), { series_id: 'wt', lists: [answer(30, s, [row(12, '12-13')], { left_out: [{ chapter: null, work: "Kanna's Day Off", why: 'x' }] })] }), /the sentence names 13, neither a row nor left out/);
  });
  it('fails where work is not in the sentence character for character', () => {
    only(read([{ chapter: null, work: "Kanna's day off", why: 'x' }]), /left_out 1 \(chapter null\): work "Kanna's day off" is not in the sentence/);
    only(read([{ chapter: null, work: 'Kanna’s Day Off', why: 'x' }]), /is not in the sentence; copy the title/);
  });
  it('fails where chapter is null and work is missing, empty, or not words', () => {
    only(read([{ chapter: null, why: 'x' }]), /left_out 1 \(chapter null\): a left_out entry with chapter null names a chapter by its title/);
    only(read([{ chapter: null, work: '', why: 'x' }]), /names a chapter by its title/);
    only(read([{ chapter: null, work: null, why: 'x' }]), /names a chapter by its title/);
    only(read([{ chapter: null, work: "Kanna's Day Off" }]), /left_out 1 \(chapter null\): say why the episode leaves it out/);
    only(read([{ chapter: null, work: "Kanna's Day Off", why: 'x', volume: 2 }]), /the field "volume" is not in the contract/);
  });
  it('a numbered entry is held as before', () => {
    only(read([{ chapter: 'bonus', why: 'x' }]), /left_out 1: write it as \{ "chapter": <number>/);
  });
});

describe('the fix round on 98fd501d: the check (decisions 1 to 3)', () => {
  const only = (fs: string[], words: RegExp) => { expect(fs.length, fs.join(' | ')).toBe(1); expect(fs[0]).toMatch(words); };
  const read = (s: string, rows: ReadingRow[], left_out: ReadingList['left_out'] = []) =>
    failuresOf(packet([list(30, s)]), { series_id: 'wt', lists: [answer(30, s, rows, { left_out })] });
  it('1: two rows of one chapter stand on different places only where the named place differs', () => {
    for (const from of [' 12', '10, 12', '12']) only(read('10, 12', [row(10, '10'), row(12, '12'), row(12, from)]), /rows 2 and 3 are chapter 12 twice/);
    expect(read('12, 10, 12', [row(12, '12, 10'), row(10, '10'), row(12, '10, 12')])).toEqual([]); // two places of 12
    const v = (from: string) => row(null, from, { volume: 2 });
    only(read('10, vol 2', [row(10, '10'), v('vol 2'), v(' vol 2')]), /rows 2 and 3 are volume 2 twice/);
  });
  it('2: the numbers a marker governs, the list after it too', () => {
    const texts = (s: string) => governedNumbers(s).map((g) => s.slice(g.from, g.to));
    expect(texts('10, vols 2 and 3')).toEqual(['2', '3']);
    // the change on 6e803935: outside a parenthesis a comma or a semicolon ends the list; inside, it joins
    expect(texts('10, vols 2, 3')).toEqual(['2']);
    expect(texts('40 pp 1-5, 6')).toEqual(['1', '5']);
    expect(texts('40 pp 1-5; 6')).toEqual(['1', '5']);
    expect(texts('169-171 + ch 172 pp 3-6, 173')).toEqual(['3', '6']);
    expect(texts('12 pages 5 to 9')).toEqual(['5', '9']);
    expect(texts('7 (p.1, 3; 5), 9')).toEqual(['1', '3', '5']);
    expect(texts('157 (eps 5, 6)')).toEqual(['5', '6']);
    expect(texts('30, episodes 12 and 13')).toEqual(['12', '13']);
    expect(texts('157 (pp. 3 and 5)')).toEqual(['3', '5']);
    expect(texts('12 (pages 5 to 9)')).toEqual(['5', '9']);
    expect(texts('17 (p.1-2; 6-23)')).toEqual(['1', '2', '6', '23']);
    expect(texts('12 (p.3 & 7 ~ 9), 14')).toEqual(['3', '7', '9']); // the closing parenthesis ends it
    expect(texts('12 (p.3 of 18), 4')).toEqual(['3']); // another word ends it
    expect(texts('157 (p.18-20, 158 p.1-3)')).toEqual(['18', '20', '1', '3']); // 158 heads its own pages
    expect(texts('v1 ch 30, vol-34, ép 5, 7p 2')).toEqual(['1', '34']); // a marker glued to a letter or digit is none
  });
  it('2: a governed number is never a row\'s chapter; left out, it passes', () => {
    const governed = /is a number the sentence gives after a page, episode or volume word .*: never a chapter; put it in left_out/;
    const cases: [string, ReadingRow[], number][] = [
      ['10, vols 2 and 3', [row(10, '10')], 3],
      ['12 pages 5 to 9', [row(12, '12')], 9],
      ['157 (eps 5, 6)', [row(157, '157')], 6],
      ['30, episodes 12 and 13', [row(30, '30')], 13],
      ['157 (pp. 3 and 5)', [row(157, '157')], 5],
      ['12 (pages 5 to 9)', [row(12, '12')], 9],
      ['17 (p.1-2; 6-23)', [row(17, '17')], 10],
    ];
    for (const [s, rows, c] of cases) {
      const named = couldName(s).named.filter((x) => x !== rows[0].chapter);
      const left = named.map((x) => ({ chapter: x, why: 'a page, an episode or a volume number, not a chapter' }));
      expect(read(s, rows, left), s).toEqual([]);
      const as = row(c, s);
      const fs = read(s, [...rows, as], left.filter((x) => x.chapter !== c));
      expect(fs.length, `${s}: ${fs.join(' | ')}`).toBe(1);
      expect(fs[0], s).toMatch(governed);
    }
    // outside a parenthesis a comma ends the list: the number after it may be a row (the change on 6e803935)
    expect(read('40 pp 1-5, 6', [row(40, '40 pp 1-5', { extent: 'partially_adapted', pages_from: 1, pages_to: 5 }), row(6, '6')])).toEqual([]);
    expect(read('169-171 + ch 172 pp 3-6, 173', [...[169, 170, 171].map((c) => row(c, '169-171')), row(172, 'ch 172 pp 3-6', { extent: 'partially_adapted', pages_from: 3, pages_to: 6 }), row(173, '173')])).toEqual([]);
    expect(read('157 (p.18-20, 158 p.1-3)', [row(157, '157', { extent: 'partially_adapted', pages_from: 18, pages_to: 20 }), row(158, '158 p.1-3', { extent: 'partially_adapted', pages_from: 1, pages_to: 3 })])).toEqual([]);
    // a number governed in one place and written as a chapter in another stands on the chapter
    expect(read('5 (ep 3), 3', [row(5, '5'), row(3, '3')], [])).toEqual([]);
  });
  it('3: the page rule\'s edge is the first and the last chapter row; a volume row at an end is skipped over', () => {
    const pg = (c: number) => row(c, String(c), { extent: 'partially_adapted', pages_from: 1, pages_to: 3 });
    const vol = row(null, 'vol 2', { volume: 2 });
    expect(extentsByPages([vol, pg(14), row(15, '15')])).toEqual(['whole', 'few_pages', 'whole']);
    expect(extentsByPages([row(15, '15'), pg(16), vol])).toEqual(['whole', 'few_pages', 'whole']);
    expect(extentsByPages([vol])).toEqual(['whole']);
  });
});

describe('builder Y: five pages or fewer is the lib\'s (decision 9)', () => {
  const pg = (c: number, from: number | null, to: number | null, o: Partial<ReadingRow> = {}) => row(c, String(c), { extent: 'partially_adapted', pages_from: from, pages_to: to, ...o });
  const whole = (c: number) => row(c, String(c));
  it('a chapter of five pages or fewer at the list\'s edge is few_pages; inside, or longer, it stays', () => {
    expect(extentsByPages([pg(67, 1, 2)])).toEqual(['few_pages']);
    expect(extentsByPages([whole(12), whole(13), pg(14, 1, 3)])).toEqual(['whole', 'whole', 'few_pages']);
    expect(extentsByPages([pg(14, 18, 22), whole(15), whole(16)])).toEqual(['few_pages', 'whole', 'whole']);
    expect(extentsByPages([whole(12), pg(13, 1, 3), whole(14)])).toEqual(['whole', 'partially_adapted', 'whole']);
    expect(extentsByPages([pg(14, 1, 6), whole(15)])).toEqual(['partially_adapted', 'whole']);
  });
  it('counts a chapter\'s pages together, over every row of it', () => {
    expect(extentsByPages([pg(14, 1, 3), pg(14, 9, 10), whole(15)])).toEqual(['few_pages', 'few_pages', 'whole']);
    expect(extentsByPages([pg(14, 1, 3), pg(14, 9, 11), whole(15)])).toEqual(['partially_adapted', 'partially_adapted', 'whole']);
    expect(extentsByPages([pg(14, 1, 3), whole(15), pg(14, 9, 10)])).toEqual(['few_pages', 'whole', 'few_pages']); // first and last
  });
  it('needs both page ends on every row, and leaves what the words gave', () => {
    expect(extentsByPages([pg(14, 3, null), whole(15)])).toEqual(['partially_adapted', 'whole']);
    expect(extentsByPages([pg(14, 1, 3), pg(14, null, null), whole(15)])).toEqual(['partially_adapted', 'partially_adapted', 'whole']);
    expect(extentsByPages([pg(14, 1, 3, { extent: 'whole' }), whole(15)])).toEqual(['whole', 'whole']);
    expect(extentsByPages([pg(14, 1, 3, { extent: 'moved_scene' }), whole(15)])).toEqual(['moved_scene', 'whole']);
    expect(extentsByPages([pg(14, 1, 3, { reshown: true }), whole(15)])).toEqual(['partially_adapted', 'whole']);
  });
  it('another work\'s chapter is a chapter of its own', () => {
    expect(extentsByPages([whole(45), pg(45, 1, 2, { work: 'Kanna' })])).toEqual(['whole', 'few_pages']);
    expect(extentsByPages([pg(45, 1, 2), whole(46), row(45, '45', { work: 'Kanna' })])).toEqual(['few_pages', 'whole', 'whole']);
  });
  it('rowsFromReading stores it', () => {
    const s = '12, 13 (p.1-4)';
    const r: Reading = { series_id: 'wt', lists: [answer(9, s, [whole(12), row(13, '13 (p.1-4)', { extent: 'partially_adapted', pages_from: 1, pages_to: 4 })])] };
    expect(rowsFromReading(packet([list(9, s)]), r, 'v.json', OFF).lists[0].rows.map((x) => [x.chapter, x.extent, x.pages_from, x.pages_to])).toEqual([[12, 'whole', null, null], [13, 'few_pages', 1, 4]]);
  });
});

describe('the check over two folders', () => {
  const p2 = { name: 'two', packet: packet([list(1, '7')], 'two') };
  const wtFile = () => ({ name: 'wt', packet: wtPacket() });
  const r2: Reading = { series_id: 'two', lists: [answer(1, '7', [row(7, '7')])] };
  it('prints a line a list, and the count', () => {
    const { lines, ok } = checkFolders([wtFile(), p2], [{ name: 'wt', path: 'r/wt.json', json: wtReading() }, { name: 'two', path: 'r/two.json', json: r2 }], undefined, OFF);
    expect(ok).toBe(true);
    expect(lines).toEqual(['ok   wt ep 85', 'ok   two ep 1', '2 lists: 2 ok, 0 failed']);
  });
  it('fails a list, a packet with no reading, a reading with no packet, and a file that cannot be read', () => {
    const bad = wtReading(); bad.lists[0].sentence = 'x';
    const { lines, ok } = checkFolders([wtFile(), p2], [{ name: 'wt', path: 'r/wt.json', json: bad }, { name: 'ghost', path: 'r/ghost.json', json: {} }], undefined, OFF);
    expect(ok).toBe(false);
    expect(lines[0]).toMatch(/^FAIL wt ep 85: sentence differs/);
    expect(lines.slice(1)).toEqual(['FAIL two: no reading (1 lists)', 'FAIL ghost: r/ghost.json has no packet', '2 lists: 0 ok, 2 failed']);
    const unreadable = checkFolders([p2], [{ name: 'two', path: 'r/two.json', error: 'Unexpected token' }], undefined, OFF);
    expect(unreadable).toEqual({ ok: false, lines: ['FAIL two: r/two.json cannot be read: Unexpected token', '1 lists: 0 ok, 1 failed'] });
  });
  it('narrows to the named series', () => {
    const { lines, ok } = checkFolders([wtFile(), p2], [{ name: 'two', path: 'r/two.json', json: r2 }], new Set(['two']), OFF);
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
    const out = rowsFromReading(p, r, 'v.json', OFF);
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

// ————————————————————————————————— the apply (builder Y, decision 13)

// the fake episode_chapters is the writer's own (fixtures/fake-episode-store.ts)

describe('builder Y: the readings\' apply (decision 13)', () => {
  const KEPT = 'docs/restructure/2026-12-16-rm78-step3/readings';
  const files = () => [
    { name: 'wt', packet: wtPacket() },
    { name: 'two', packet: packet([list(1, '7 (most)', { writer: 'manual' }), list(2, '8 (?)', { writer: 'manual' })], 'two') },
    { name: 'later', packet: packet([list(1, '9')], 'later') },
  ];
  const readings = () => [
    { name: 'wt', path: 'r/wt.json', json: wtReading() },
    { name: 'two', path: 'r/two.json', json: { series_id: 'two', lists: [answer(1, '7 (most)', [row(7, '7 (most)', { extent: 'shortened' })]), answer(2, '8 (?)', [], { outcome: 'needs_research', question: 'Is 8 shown?', remark: 'the guide is silent' })] } },
  ];
  const runs: string[] = [];
  /** chapter_anchors as the packets were made from it */
  const anchorsOf = (fs: ReturnType<typeof files>): AnchorRow[] => fs.flatMap((f) => f.packet.lists.map((l) => ({ series_id: f.packet.series_id, episode: l.episode, chapters_adapted: l.sentence, source: l.writer })));
  let anchorReads = 0;
  const go = (store: ReturnType<typeof fakeStore>, mode: Parameters<typeof applyReadings>[0]['mode'], o: { readings?: ReadingFile[]; verdict?: string; only?: Set<string>; anchors?: AnchorRow[] } = {}) =>
    applyReadings({
      client: store.client, packets: files(), readings: o.readings ?? readings(), verdict: o.verdict ?? KEPT, only: o.only, mode, log: () => {}, ...OFF,
      readAnchors: async () => { anchorReads++; return o.anchors ?? anchorsOf(files()); },
      run: { start: async () => 1, finish: async (_i, status, _c, note) => { runs.push(`${status}: ${note}`); } },
    });

  it('the dry run: every reading checked, its rows planned through the writer, research and unread named', async () => {
    const store = fakeStore();
    const { got, plan, written } = await go(store, { mode: 'dry' });
    expect(written).toBeNull();
    expect(store.calls).toEqual([]);
    expect(store.reads).toEqual([['two', 'wt']]);
    expect(got.failures).toEqual([]);
    expect(got.unread).toEqual(['later']);
    expect(got.lists.map((l) => [l.series_id, l.episode, l.rows.length, l.rows[0].verdict, l.rows[0].written_by])).toEqual([
      ['wt', 85, 4, `${KEPT}/wt.json`, 'afg'],
      ['two', 1, 1, `${KEPT}/two.json`, 'manual'],
    ]);
    expect(got.research).toEqual([{ file: 'two', series_id: 'two', episode: 2, sentence: '8 (?)', question: 'Is 8 shown?', remark: 'the guide is silent' }]);
    expect(plan!.counts).toEqual({ new: 2, same: 0, replacement: 0 });
    const report = readingsReport(got, plan!);
    expect(report.lines).toEqual([
      '  readings: 3 lists checked, every one passes; 2 answered with rows, 1 sent to research',
      '  packet files with no reading yet: 1 (later)',
      '  lists: new 2 · replacement 0 · held the same 0 (skipped)',
      '  to write: 2 lists, 5 rows',
      '  rows by extent: partially_adapted 2 · whole 2 · shortened 1',
      '  rows by writer: afg 4 · manual 1',
      '  rows by series: wt 4 · two 1',
      '  lists sent to research, by series: two 1',
    ]);
    expect(report.out).toBe(`wt, episode 85 [new] (wt.json): ${WT}\n  → #1 157 partially_adapted pp 10-19 · #2 158 whole · #3 159 whole · #4 160 partially_adapted pp 1-11 [afg · derived · anime_filler_guide · ${KEPT}/wt.json]\ntwo, episode 1 [new] (two.json): 7 (most)\n  → #1 7 shortened [manual · researched · ${KEPT}/two.json]\n`);
    expect(report.researchOut).toBe('two, episode 2 (two.json): 8 (?)\n  question: Is 8 shown?\n  remark: the guide is silent\n');
  });
  it('one failing list stops the run before anything is read', async () => {
    const store = fakeStore();
    const bad = readings(); (bad[0].json as Reading).lists[0].sentence = 'x';
    const { got, plan } = await go(store, { mode: 'dry' }, { readings: bad });
    expect(plan).toBeNull();
    expect(store.reads).toEqual([]);
    expect(got.failures).toHaveLength(1);
    expect(got.failures[0]).toMatch(/^FAIL wt ep 85: sentence differs/);
    const ghost = [...readings(), { name: 'ghost', path: 'r/ghost.json', json: {} }];
    expect((await go(fakeStore(), { mode: 'dry' }, { readings: ghost })).got.failures).toEqual(['FAIL ghost: r/ghost.json has no packet']);
  });
  it('the verdict is a path inside the repo', async () => {
    for (const v of ['/private/tmp/r', '../r', 'docs/../r', 'C:/r', 'docs\\r', '']) expect(verdictFault(v), v).not.toBeNull();
    expect(verdictFault(KEPT)).toBeNull();
    await expect(go(fakeStore(), { mode: 'dry' }, { verdict: '/private/tmp/r' })).rejects.toThrow(/not a path inside the repo/);
    expect(readingLists(files(), readings(), `${KEPT}/`, undefined, OFF).lists[0].rows[0].verdict).toBe(`${KEPT}/wt.json`);
  });
  it('--series narrows the readings and the packets alike', async () => {
    const { got } = await go(fakeStore(), { mode: 'dry' }, { only: new Set(['two']) });
    expect([got.checked, got.lists.map((l) => l.series_id), got.unread]).toEqual([2, ['two'], []]);
  });
  it('the apply writes through the writer, held to the dry run, and a second dry run finds every list the same', async () => {
    const store = fakeStore();
    const { plan } = await go(store, { mode: 'dry' });
    const held = { mode: 'apply' as const, expectRows: plan!.toWrite.rows, expectLists: plan!.toWrite.lists, expectPlan: plan!.hash, replace: false };
    await expect(go(store, { ...held, expectRows: 4 })).rejects.toThrow(/the dry run read said 2 and 4: refused, nothing written/);
    expect(store.calls).toEqual([]);
    const { written } = await go(store, held);
    expect(written).toEqual({ lists: 2, rows: 5 });
    expect(store.calls).toHaveLength(1);
    expect(store.table().map((r) => [r.series_id, r.episode, r.seq, r.chapter, r.extent, r.verdict])).toEqual([
      ['wt', 85, 1, 157, 'partially_adapted', `${KEPT}/wt.json`], ['wt', 85, 2, 158, 'whole', `${KEPT}/wt.json`], ['wt', 85, 3, 159, 'whole', `${KEPT}/wt.json`], ['wt', 85, 4, 160, 'partially_adapted', `${KEPT}/wt.json`],
      ['two', 1, 1, 7, 'shortened', `${KEPT}/two.json`],
    ]);
    expect(runs.at(-1)).toBe(`ok: apply-episode-chapter-readings: 2 lists (5 rows) read from ${KEPT}; 0 held the same; 1 lists sent to research (RM78 step 3)`);
    expect((await go(store, { mode: 'dry' })).plan!.counts).toEqual({ new: 0, same: 2, replacement: 0 });
  });
  it('5 (the fix round): with no list to write, --apply still holds its three expectations, and the dry run still reports', async () => {
    const research: ReadingFile[] = [{ name: 'two', path: 'r/two.json', json: { series_id: 'two', lists: [answer(1, '7 (most)', [], { outcome: 'needs_research', question: 'Most of 7?' }), answer(2, '8 (?)', [], { outcome: 'needs_research', question: 'Is 8 shown?' })] } }];
    const store = fakeStore();
    const dry = await go(store, { mode: 'dry' }, { readings: research, only: new Set(['two']) });
    expect(dry.plan!.toWrite).toEqual({ lists: 0, rows: 0, replaced: 0 });
    expect(store.reads).toEqual([]);
    const report = readingsReport(dry.got, dry.plan!);
    expect(report.out).toBe('');
    expect(report.researchOut).toBe('two, episode 1 (two.json): 7 (most)\n  question: Most of 7?\ntwo, episode 2 (two.json): 8 (?)\n  question: Is 8 shown?\n');
    const empty = dry.plan!.hash;
    expect(applyLines(dry.plan!)).toEqual([`--apply --expect-rows 0 --expect-lists 0 --expect-plan ${empty}`]);
    const held = { mode: 'apply' as const, expectRows: 0, expectLists: 0, expectPlan: empty, replace: false };
    for (const wrong of [{ expectRows: 1 }, { expectLists: 2 }, { expectPlan: '0123456789ab' }]) await expect(go(store, { ...held, ...wrong }, { readings: research, only: new Set(['two']) }), JSON.stringify(wrong)).rejects.toThrow(/refused, nothing written/);
    expect((await go(store, held, { readings: research, only: new Set(['two']) })).written).toEqual({ lists: 0, rows: 0 });
    expect(store.calls).toEqual([]);
  });
  it('5 (the fix round): a --series with no packet file is refused by name, before anything else', async () => {
    const before = anchorReads;
    await expect(go(fakeStore(), { mode: 'dry' }, { only: new Set(['two', 'ghost', 'nobody']) })).rejects.toThrow('--series ghost, nobody: no packet file of those series in the packets folder; refused, nothing read');
    await expect(go(fakeStore(), { mode: 'dry' }, { verdict: '/abs', only: new Set(['ghost']) })).rejects.toThrow(/--series ghost: no packet file of that series/);
    expect(anchorReads).toBe(before);
  });
  it('6 (the fix round): every packet list is held to chapter_anchors before any plan, both versions named, dry or not', async () => {
    const store = fakeStore();
    const today = anchorsOf(files()).map((a) => (a.series_id === 'two' && a.episode === 1 ? { ...a, chapters_adapted: '7 (all)' } : a.series_id === 'wt' ? { ...a, source: 'manual' } : a)).filter((a) => a.series_id !== 'later');
    for (const mode of [{ mode: 'dry' as const }, { mode: 'apply' as const, expectRows: 5, expectLists: 2, expectPlan: '0123456789ab', replace: false }]) {
      const e = await go(store, mode, { anchors: today }).catch((x: Error) => x);
      expect((e as Error).message).toBe(['3 packet lists are not what chapter_anchors holds today; make the packets again and read them again. Nothing planned or written:',
        `wt, episode 85 (wt.json): the packet holds ${JSON.stringify(WT)} (writer afg); chapter_anchors holds ${JSON.stringify(WT)} (writer manual) today`,
        'two, episode 1 (two.json): the packet holds "7 (most)" (writer manual); chapter_anchors holds "7 (all)" (writer manual) today',
        'later, episode 1 (later.json): the packet holds "9" (writer manual); chapter_anchors holds no such position today'].join('\n'));
    }
    expect(store.reads).toEqual([]);
    expect(store.calls).toEqual([]);
  });
  it('7 (the fix round): the printed apply line never carries --replace; a line under it says how many and to add it by hand', async () => {
    const stored: StoredEpisodeChapterRow = { series_id: 'wt', episode: 85, watch_position: null, seq: 1, work: null, volume: null, chapter: 157, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: 'afg', source_kind: null, certainty: 'derived', verdict: 'v' };
    const { plan } = await go(fakeStore([stored]), { mode: 'dry' });
    expect(applyLines(plan!)).toEqual([
      `--apply --expect-rows 5 --expect-lists 2 --expect-plan ${plan!.hash}`,
      '1 positions would be replaced (their stored rows beside the read ones are in --out): read them, then add --replace to the line by hand',
    ]);
    expect(applyLines(plan!).join(' ')).not.toMatch(/--replace(?! to)/);
  });
  it('a replacement needs --replace, and P8 holds a derivation writer off a researched position', async () => {
    const stored = (writer: 'manual' | 'afg'): StoredEpisodeChapterRow => ({ series_id: 'wt', episode: 85, watch_position: null, seq: 1, work: null, volume: null, chapter: 157, extent: 'whole', pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: writer, source_kind: null, certainty: 'researched', verdict: 'v' });
    const mine = fakeStore([stored('afg')]);
    const { plan } = await go(mine, { mode: 'dry' });
    expect(plan!.counts).toEqual({ new: 1, same: 0, replacement: 1 });
    const held = { mode: 'apply' as const, expectRows: plan!.toWrite.rows, expectLists: plan!.toWrite.lists, expectPlan: plan!.hash, replace: false };
    await expect(go(mine, held)).rejects.toThrow(/would replace stored rows and --replace was not given/);
    expect((await go(mine, { ...held, replace: true })).written).toEqual({ lists: 2, rows: 5 });
    const theirs = fakeStore([stored('manual')]);
    const p8 = (await go(theirs, { mode: 'dry' })).plan!;
    expect(readingsReport((await go(theirs, { mode: 'dry' })).got, p8).lines.at(-1)).toBe("  P8: 1 lists of a derivation writer would replace a researched position's rows; --apply refuses the run: wt, episode 85");
    await expect(go(theirs, { mode: 'apply', expectRows: p8.toWrite.rows, expectLists: p8.toWrite.lists, expectPlan: p8.hash, replace: true })).rejects.toThrow(/^P8: 1 lists/);
    expect(theirs.calls).toEqual([]);
  });
});

// ————————————————————————————————— RM96: where a list was read (my rulings of 2026-12-17, calls 76, 77 and 80)

describe('RM96: a reading says where a list was read (its `sources`)', () => {
  const source = (kind: ReadingReadFrom['kind'], url: string | null = null, o: Partial<ReadingReadFrom> = {}): ReadingReadFrom => ({
    chapter: null, tells: 'mapping', kind, site: null, url, archived: false, read_on: '2026-12-17', lineage: null, ...o,
  });
  const manualPacket = () => packet([list(1, '7 (most)', { writer: 'manual' }), list(2, '8 (?)', { writer: 'manual' })], 'two');
  const manualReading = (sources?: unknown, o: Partial<ReadingList> = {}): Reading => ({ series_id: 'two', lists: [
    { ...answer(1, '7 (most)', [row(7, '7 (most)', { extent: 'shortened' })]), ...(sources !== undefined ? { sources: sources as ReadingReadFrom[] } : {}), ...o },
    answer(2, '8 (?)', [], { outcome: 'needs_research', question: 'Is 8 shown?' }),
  ] });
  const failures = (c: ReturnType<typeof checkReading>) => [...c.failures, ...c.lists.flatMap((l) => l.failures)];

  it('the switch that makes it required of a research writer is one constant; a reader writes neither the writer nor the verdict', () => {
    expect(typeof READ_FROM_REQUIRED_FOR_RESEARCH).toBe('boolean');
    expect(READING_READ_FROM_KEYS).toEqual(['chapter', 'tells', 'kind', 'site', 'url', 'archived', 'read_on', 'lineage']);
  });
  it('off: a reading without sources checks as before; on: a research writer\'s list answered with rows must carry them', () => {
    expect(checkReading(manualPacket(), manualReading()).ok).toBe(!READ_FROM_REQUIRED_FOR_RESEARCH);
    expect(checkReading(manualPacket(), manualReading(), { requireReadFrom: false }).ok).toBe(true);
    const on = checkReading(manualPacket(), manualReading(), { requireReadFrom: true });
    expect(failures(on)).toEqual([`sources is required: say where the list was read, one source an entry { chapter, tells, kind, site, url, archived, read_on, lineage }: ${READ_FROM_HOW_TO_SUPPLY}`]);
    // a derivation writer's list, and a list sent to research, are not asked
    expect(checkReading(wtPacket(), wtReading(), { requireReadFrom: true }).ok).toBe(true);
    expect(checkReading(manualPacket(), manualReading([source('licensor', 'https://a')]), { requireReadFrom: true }).ok).toBe(true);
  });
  it('the switch, both ways (R32): on, each research writer\'s list with rows and no sources is refused with how to supply them; off, it passes; a derivation writer\'s list is asked neither way', () => {
    const of = (writer: PacketList['writer']) => packet([list(1, '7 (most)', { writer }), list(2, '8 (?)', { writer })], 'two');
    for (const writer of ['manual', 'wiki'] as const) {
      expect(checkReading(of(writer), manualReading(), { requireReadFrom: false }).ok, writer).toBe(true);
      const on = checkReading(of(writer), manualReading(), { requireReadFrom: true });
      expect(on.ok, writer).toBe(false);
      // the refusal is the list's, by its episode, and says where the sources come from and that a site needs its record
      expect(on.lists.map((l) => l.failures.length), writer).toEqual([1, 0]);
      expect(on.lists[0].failures[0]).toContain("copy them from the verdict's sources for this episode");
      expect(on.lists[0].failures[0]).toContain('scripts/ingest/lib/read-from/');
      expect(checkReading(of(writer), manualReading([source('licensor', 'https://www.b-ch.com/titles/1/001', { site: 'bandai-channel' })]), { requireReadFrom: true }).ok, writer).toBe(true);
    }
    for (const writer of ['afg', 'afg-continua', 'mu'] as const) {
      expect(checkReading(of(writer), manualReading(), { requireReadFrom: true }).ok, writer).toBe(true);
      expect(checkReading(of(writer), manualReading(), { requireReadFrom: false }).ok, writer).toBe(true);
    }
    // every function that calls the check passes the word through: the folders' check and the apply refuse alike
    const files = [{ name: 'two', packet: of('manual') }], reads = [{ name: 'two', path: 'r/two.json', json: manualReading() }];
    expect(checkFolders(files, reads, undefined, { requireReadFrom: true }).lines[0]).toMatch(/^FAIL two ep 1: sources is required/);
    expect(checkFolders(files, reads, undefined, OFF).ok).toBe(true);
    expect(() => rowsFromReading(of('manual'), manualReading(), 'v.json', { requireReadFrom: true })).toThrow(/fails its check/);
    // with no word given, the check reads the constant
    expect(checkReading(of('manual'), manualReading()).ok).toBe(!READ_FROM_REQUIRED_FOR_RESEARCH);
    // the words the refusal names are the skill's own, so a session that meets it finds the step
    expect(readFileSync(resolve(process.cwd(), '.claude/skills/apply-batch/SKILL.md'), 'utf8')).toContain('READ_FROM_REQUIRED_FOR_RESEARCH');
  });
  it('fix 6: the list\'s field is `sources`, never `read_from`, which is a row\'s stretch of its sentence', () => {
    const r = manualReading();
    (r.lists[0] as Record<string, unknown>).read_from = [source('licensor', 'https://a')];
    expect(failures(checkReading(manualPacket(), r, OFF))).toEqual([expect.stringContaining('the field "read_from" is not in the contract')]);
  });
  it('passes a list\'s sources, and refuses each one by its number, with words an agent can act on', () => {
    expect(checkReading(manualPacket(), manualReading([source('licensor', 'https://a'), source('subtitle_track', null, { tells: 'episode', archived: true, chapter: 7 })])).ok).toBe(true);
    for (const [sources, words] of [
      [[], "the list's sources, where given, is a list of at least one source (this writer never empties a position's sources)"],
      [null, "the list's sources, where given, is a list of at least one source"],
      [[{ ...source('stills'), written_by: 'manual' }], "the list's sources source 1: the field \"written_by\" is not a column of a source (chapter, tells, kind, site, url, archived, read_on, lineage)"],
      [[{ ...source('stills'), verdict: 'docs/v.json' }], "the list's sources source 1: the field \"verdict\" is not a column of a source"],
      [[source('licensor'), source('archive' as never)], "the list's sources source 2: kind: \"archive\" is not one of"],
      [[source('stills', null, { read_on: 'yesterday' })], "the list's sources source 1: read_on: \"yesterday\" is not a day written YYYY-MM-DD"],
      [[source('licensor', 'https://a'), source('licensor', 'https://a', { lineage: 'again' })], "the list's sources 1 and 2 are the same source (licensor https://a, tells mapping): one row a source"],
      [[source('stills', null, { chapter: 8 })], "the list's sources source 1: chapter 8 is not a chapter of the list's rows (7)"],
    ] as const) {
      const c = checkReading(manualPacket(), manualReading(sources));
      expect(c.ok, JSON.stringify(sources)).toBe(false);
      expect(failures(c), JSON.stringify(sources)).toEqual([expect.stringContaining(words)]);
    }
  });
  it('a list sent to research carries no sources', () => {
    const r = manualReading();
    r.lists[1] = { ...r.lists[1], sources: [source('stills')] };
    expect(failures(checkReading(manualPacket(), r, OFF))).toEqual(['needs_research carries no sources; the sources go with a list answered with rows']);
  });
  it('fix 3: the rows take the sources, each written by the position\'s owner, its verdict the rows\' own; a list without them takes none', () => {
    const out = rowsFromReading(manualPacket(), manualReading([source('licensor', 'https://a'), source('my_viewing', null, { tells: 'episode' })]), 'v.json');
    expect(out.lists[0].read_from).toEqual([{ ...source('licensor', 'https://a'), verdict: 'v.json', written_by: 'manual' }, { ...source('my_viewing', null, { tells: 'episode' }), verdict: 'v.json', written_by: 'manual' }]);
    expect(out.lists[0].read_from![0].verdict).toBe(out.lists[0].rows[0].verdict);
    expect('read_from' in rowsFromReading(manualPacket(), manualReading(), 'v.json', OFF).lists[0]).toBe(false);
    const wiki = packet([list(1, '7 (most)', { writer: 'wiki' }), list(2, '8 (?)', { writer: 'wiki' })], 'two');
    expect(rowsFromReading(wiki, manualReading([source('stills')]), 'v.json').lists[0].read_from![0].written_by).toBe('wiki');
  });
  it("the dry run says, before the write, how many stored sources a list rewritten without sources removes", async () => {
    const KEPT = 'docs/restructure/2026-12-17-rm96/readings';
    const anchors: AnchorRow[] = manualPacket().lists.map((l) => ({ series_id: 'two', episode: l.episode, chapters_adapted: l.sentence, source: l.writer }));
    const held = { series_id: 'two', episode: 1, watch_position: null, chapter: 6, tells: 'mapping' as const, kind: 'stills' as const, site: null, url: null, archived: false, read_on: null, lineage: null, verdict: null, written_by: 'manual' as const };
    const row6 = { series_id: 'two', episode: 1, watch_position: null, seq: 1, work: null, volume: null, chapter: 6, extent: 'whole' as const, pages_from: null, pages_to: null, reshown: false, first_episode: null, note: null, written_by: 'manual' as const, source_kind: null, certainty: 'researched' as const, verdict: null };
    const store = fakeStore([row6], { sources: [held] });
    const { got, plan } = await applyReadings({
      client: store.client, packets: [{ name: 'two', packet: manualPacket() }], readings: [{ name: 'two', path: 'r/two.json', json: manualReading() }], verdict: KEPT, mode: { mode: 'dry' }, log: () => {}, ...OFF,
      readAnchors: async () => anchors, run: { start: async () => 1, finish: async () => {} },
    });
    const report = readingsReport(got, plan!);
    expect(report.lines).toContain('  sources removed: 1 stored sources of lists replaced without sources');
    expect(report.out).toContain('\n  removes 1 stored sources (the list they were read for no longer stands)');
  });
  it('the plan\'s hash covers them, the dry run says them, and the apply writes them with the rows', async () => {
    const KEPT = 'docs/restructure/2026-12-17-rm96/readings';
    const files = [{ name: 'two', packet: manualPacket() }];
    const anchors: AnchorRow[] = manualPacket().lists.map((l) => ({ series_id: 'two', episode: l.episode, chapters_adapted: l.sentence, source: l.writer }));
    const run = (store: ReturnType<typeof fakeStore>, sources: unknown, mode: Parameters<typeof applyReadings>[0]['mode'] = { mode: 'dry' }) => applyReadings({
      client: store.client, packets: files, readings: [{ name: 'two', path: 'r/two.json', json: manualReading(sources) }], verdict: KEPT, mode, log: () => {}, ...OFF,
      readAnchors: async () => anchors, run: { start: async () => 1, finish: async () => {} },
    });
    const none = (await run(fakeStore(), undefined)).plan!;
    const one = await run(fakeStore(), [source('licensor', 'https://a')]);
    const other = (await run(fakeStore(), [source('licensor', 'https://b')])).plan!;
    expect(one.got.lists[0].read_from).toEqual([{ ...source('licensor', 'https://a'), verdict: `${KEPT}/two.json`, written_by: 'manual' }]);
    expect(new Set([none.hash, one.plan!.hash, other.hash]).size).toBe(3);
    expect([none.toWrite, one.plan!.toWrite]).toEqual([{ lists: 1, rows: 1, replaced: 0 }, { lists: 1, rows: 1, replaced: 0 }]);
    expect(readingsReport(one.got, one.plan!).lines).toContain('  sources: 1 on 1 lists; by kind: licensor 1');
    expect(readingsReport((await run(fakeStore(), undefined)).got, none).lines.some((l) => l.startsWith('  sources:'))).toBe(false);
    const store = fakeStore();
    const p = one.plan!;
    expect((await run(store, [source('licensor', 'https://a')], { mode: 'apply', expectRows: p.toWrite.rows, expectLists: p.toWrite.lists, expectPlan: p.hash, replace: false })).written).toEqual({ lists: 1, rows: 1 });
    expect(store.sources().map((r) => [r.series_id, r.episode, r.kind, r.url, r.written_by, r.verdict])).toEqual([['two', 1, 'licensor', 'https://a', 'manual', `${KEPT}/two.json`]]);
    await expect(run(fakeStore(), [source('licensor', 'https://b')], { mode: 'apply', expectRows: p.toWrite.rows, expectLists: p.toWrite.lists, expectPlan: p.hash, replace: false })).rejects.toThrow(`the plan hashes ${other.hash}, the dry run read said ${p.hash}`);
  });
});

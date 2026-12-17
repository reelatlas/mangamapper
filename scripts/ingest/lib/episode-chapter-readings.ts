// RM78 step 3 (my go, call 13 of 2026-12-16; docs/restructure/2026-12-16-rm78-step3/RECORD.md ▸ "The shape of a
// reading" and "Builder W"): the lists that wait in chapter_anchors.chapters_adapted, read by agents from their own
// words into episode_chapters rows. Three pieces, each pure (no database import, P2):
//   THE PACKET   what an agent is handed, one a series: every list the converter leaves waiting for a reading (every
//                wait reason but no_sentence), read through convertSeries itself, never a second reading of what
//                waits; no packet for a series whose source is not counted in chapters, whatever its lists wait for
//                (index.json names it, with its count, until RM80); with the position's stored START and END, its notes (episode_annotations, the
//                place the app reads an episode's notes from), its two positions before and two after, and every
//                position the converter names as holding it (its partners)
//   THE CHECK    a reading held to its packet, list by list, each failure in words an agent can act on
//   THE ROWS     a checked reading turned into the table's rows: a reading keeps its position's owner (decision 2:
//                `written_by` the position's source, `source_kind` and `certainty` as WRITER_PROVENANCE gives them,
//                `verdict` the reading's file). The model's reading is a way of reading the same words, not a source
// scripts/ingest/episode-chapter-packets.ts writes the packets; scripts/ingest/check-episode-chapter-readings.ts runs
// the check over two folders; scripts/ingest/apply-episode-chapter-readings.ts turns checked readings into rows and
// writes them through lib/episode-chapters-write.ts (planWrite, applyPlan), the one writer: THE APPLY below is handed
// the client, never opens one.
// RM96 (my rulings of 2026-12-17, calls 76, 77 and 80): a list answered with rows may carry `sources`, where it was
// read (episode_chapters_read_from's columns less the position, the writer and the verdict, which a source takes as
// its rows take theirs: the position's owner, the reading's file); the check holds each by the writer's own rule
// (readFromListFaults, and a source's chapter a chapter of the list's rows), the rows take them to the writer, and the
// plan's hash covers them. A list without it checks and applies as before, until READ_FROM_REQUIRED_FOR_RESEARCH is
// switched on. ONE WORD, ONE SENSE: in a reading the list's field is `sources` (the verdict files' own key), since a
// row's `read_from` is already the stretch of the sentence it was read from; the table, the functions' list key and
// the writer's types keep the name `read_from`.
import {
  MARKER_WORDS,
  NO_SENTENCE,
  PAGE_NEXT,
  UNKNOWN_WRITER,
  WAIT_ORDER,
  WORK_NOT_STORED,
  chaptersNamedAnywhere,
  convertSeries,
  workNotStored,
  type ConvertPosition,
  type WaitReason,
} from './episode-chapters-convert';
import {
  EPISODE_CHAPTER_EXTENTS,
  READ_FROM_ENTRY_KEYS,
  WRITER_PROVENANCE,
  isEpisodeChapterExtent,
  isEpisodeChapterWriter,
  isResearchWriter,
  type EpisodeChapterCertainty,
  type EpisodeChapterExtent,
  type EpisodeChapterSourceKind,
  type EpisodeChapterWriter,
  type ReadFromEntry,
} from './episode-chapters';
import { applyPlan, listWords, planLists, planWrite, positionText, readFromListFaults, sourceFaultsAgainstRows, type PositionClient, type PositionList, type RunLog, type WritePlan } from './episode-chapters-write';

// ————————————————————————————————— the packet

/** the reasons a list is read for: every wait reason of the converter but a list with no sentence (nothing to read),
 * one whose writer is outside the table's words (it cannot be turned into rows; the index counts it), and one whose
 * source is not counted in chapters (it waits for RM80, my ruling on which work its numbers count in;
 * buildPackets leaves out every other list of such a series too) */
export const PACKET_REASONS: readonly WaitReason[] = WAIT_ORDER.filter((r) => r !== NO_SENTENCE && r !== UNKNOWN_WRITER && r !== WORK_NOT_STORED);

/** a position beside the list (one of the two before or after it), or one that holds it (a partner) */
export type PacketPosition = { episode: number; episode_type: string | null; sentence: string | null; start: number | null; end: number | null };
/** a note stored on the position: an episode_annotations row */
export type PacketNote = { kind: string; chapters: string | null; note: string | null };
export type PacketList = {
  episode: number;
  episode_title: string | null;
  episode_type: string | null;
  /** chapter_anchors.chapters_adapted, as stored */
  sentence: string;
  /** the converter's reason, and its why */
  wait: WaitReason;
  why: string | null;
  /** the position's owner, chapter_anchors.source: the rows read from it keep it (decision 2) */
  writer: string;
  /** START (chapter_anchors.start_chapter) and END (chapter_anchors.chapter) */
  start: number | null;
  end: number | null;
  notes: PacketNote[];
  /** the two positions before it and the two after, nearest last and nearest first */
  before: PacketPosition[];
  after: PacketPosition[];
  /** every other position of the series whose sentence names a chapter this sentence names, by the places (namesOf;
   * builder Y, decision 10), nearest episode first, at most PARTNERS_SHOWN, each with the chapters in common */
  partners: PacketPartner[];
  /** how many more partners there are than are shown */
  partners_more: number;
};
/** a partner: the position, and the chapters its sentence and the list's both name */
export type PacketPartner = PacketPosition & { common: number[] };
export type Packet = { series_id: string; title: string | null; source_type: string | null; lists: PacketList[] };
/** a plain list with no worded partner (decision 11): no agent reads it; plain.json lists each for the session */
export type PlainList = { series_id: string; episode: number; sentence: string; wait: WaitReason; start: number | null; end: number | null; partners: PacketPartner[]; partners_more: number };
export type PacketIndexSeries = { series_id: string; title: string | null; lists: number; by_reason: Record<string, number> };
/** `left_out_work_not_stored`: every series whose source is not counted in chapters (workNotStored), with its count of
 * waiting lists: none gets a packet, whatever reason the converter gave a list first, until my ruling on RM80 (which
 * work its numbers count in); listed so the count is seen and nothing is dropped silently */
export type PacketIndex = {
  series: number;
  lists: number;
  by_reason: Record<string, number>;
  every_series: PacketIndexSeries[];
  left_out_work_not_stored: { series_id: string; lists: number }[];
  /** lists whose position's writer is outside the table's words (unknown_writer): no packet entry, since no row can be
   * written for them; counted here so none is dropped silently */
  left_out_unknown_writer: number;
  /** the plain lists with no worded partner, by reason (decision 11): no packet entry; plain.json lists each */
  left_out_plain: Record<string, number>;
};

/** the most partners a list shows (decision 10); partners_more counts the rest */
export const PARTNERS_SHOWN = 12;
/** a sentence with words of its own: any character but digits, spaces, commas, dots, hyphens and en dashes (decision 11) */
export const hasWords = (sentence: string | null): boolean => /[^0-9 ,.\-–]/.test(sentence ?? '');

/** what the packets are made from: the four tables, as read */
export type PacketSource = {
  positions: (ConvertPosition & { series_id: string })[];
  series: { id: string; title: string | null; source_type: string | null }[];
  episodes: { series_id: string; number: number; title: string | null; type: string }[];
  notes: { series_id: string; episode: number; kind: string; chapters: string | null; note: string | null }[];
};

/** a catalog-sized read of one table, ordered by the given columns (the script passes lib/db.ts#selectAll, which
 * throws on a walk it cannot prove complete, P32; a test passes fixtures) */
export type TableReader = <T>(table: string, select: string, order: string[]) => Promise<T[]>;

/** the four reads the packets need: the converter's own three (as convert-episode-chapters.ts reads them), with the
 * titles, and the notes from where the app reads them (src/data/catalog/supabaseSource.ts#allAnnotations) */
export async function readPacketSource(read: TableReader): Promise<PacketSource> {
  const [positions, series, episodes, notes] = await Promise.all([
    read<PacketSource['positions'][number]>('chapter_anchors', 'series_id, episode, chapters_adapted, source, start_chapter, chapter', ['series_id', 'episode']),
    read<PacketSource['series'][number]>('series', 'id, title, source_type', ['id']),
    read<PacketSource['episodes'][number]>('episodes', 'series_id, number, title, type', ['series_id', 'number']),
    read<PacketSource['notes'][number]>('episode_annotations', 'series_id, episode, kind, chapters, note', ['series_id', 'episode', 'kind']),
  ]);
  return { positions, series, episodes, notes };
}

/** every series with a list waiting for a reading → its packet, and the index of them all. A series whose source is
 * not counted in chapters gets no packet at all (a worded list of a light novel waits as worded_entry, the converter's
 * first reason, and is still left out): it is named in the index's left_out_work_not_stored with its waiting lists.
 * `only` narrows to the named series (the converter still sees every position of each, so a list waits exactly as it
 * does in the full run) */
export function buildPackets(src: PacketSource, only?: ReadonlySet<string>): { packets: Packet[]; index: PacketIndex; plain: PlainList[] } {
  const plain: PlainList[] = [];
  const seriesOf = new Map(src.series.map((s) => [s.id, s]));
  const episodesOf = new Map<string, Map<number, { title: string | null; type: string }>>();
  for (const e of src.episodes) episodesOf.set(e.series_id, (episodesOf.get(e.series_id) ?? new Map()).set(e.number, { title: e.title, type: e.type }));
  const notesOf = new Map<string, PacketNote[]>();
  for (const n of src.notes) {
    const k = `${n.series_id}:${n.episode}`;
    notesOf.set(k, [...(notesOf.get(k) ?? []), { kind: n.kind, chapters: n.chapters, note: n.note }]);
  }
  const bySeries = new Map<string, ConvertPosition[]>();
  for (const p of src.positions) bySeries.set(p.series_id, [...(bySeries.get(p.series_id) ?? []), p]);

  const packets: Packet[] = [];
  const leftOut: PacketIndex['left_out_work_not_stored'] = [];
  let unknownWriter = 0;
  for (const id of [...bySeries.keys()].sort()) {
    if (only && !only.has(id)) continue;
    const eps = episodesOf.get(id) ?? new Map<number, { title: string | null; type: string }>();
    const types = new Map([...eps].map(([n, e]) => [n, e.type]));
    // the same facts convert-episode-chapters.ts gives the converter
    const workNot = workNotStored(seriesOf.get(id)?.source_type);
    const conv = convertSeries(id, bySeries.get(id)!, { workNotStored: workNot, episodeTypes: types });
    if (workNot) {
      const waiting = conv.lists.filter((l) => l.wait && l.wait !== NO_SENTENCE && l.sentence !== null).length;
      if (waiting) leftOut.push({ series_id: id, lists: waiting });
      continue;
    }
    const ordered = [...bySeries.get(id)!].sort((a, b) => a.episode - b.episode);
    const at = new Map(ordered.map((p, i) => [p.episode, i]));
    const position = (p: ConvertPosition): PacketPosition => ({ episode: p.episode, episode_type: eps.get(p.episode)?.type ?? null, sentence: p.chapters_adapted, start: p.start_chapter, end: p.chapter });
    // decision 10: a partner is a position whose sentence names a chapter this list names, by the same test that holds
    // a list in the converter (chaptersNamedAnywhere's `has`: `56.5 (extra)` names 56, `10.5-12` names 10; the fix
    // round on 98fd501d, decision 4); this list's chapters are its places (namesOf)
    const named = ordered.map((p) => (p.chapters_adapted === null ? [] : namesOf(p.chapters_adapted).named));
    const greedy = ordered.map((p) => chaptersNamedAnywhere(p.chapters_adapted));
    const partnersOf = (i: number): { all: { i: number; common: number[] }[]; shown: PacketPartner[]; more: number } => {
      const common = new Map<number, number[]>();
      greedy.forEach((g, k) => {
        if (k === i) return;
        const cs = named[i].filter((c) => g.has(c));
        if (cs.length) common.set(k, cs);
      });
      const ep = ordered[i].episode;
      const all = [...common].map(([k, cs]) => ({ i: k, common: cs })).sort((a, b) => Math.abs(ordered[a.i].episode - ep) - Math.abs(ordered[b.i].episode - ep) || ordered[a.i].episode - ordered[b.i].episode);
      const shown = all.slice(0, PARTNERS_SHOWN).map((x) => ({ ...position(ordered[x.i]), common: x.common }));
      return { all, shown, more: all.length - shown.length };
    };
    const lists: PacketList[] = [];
    for (const l of conv.lists) {
      if (l.wait === UNKNOWN_WRITER && l.sentence !== null) unknownWriter++;
      if (!l.wait || !PACKET_REASONS.includes(l.wait) || l.sentence === null) continue;
      const i = at.get(l.episode)!, p = ordered[i];
      const partners = partnersOf(i);
      // decision 11: a plain list goes to an agent only where a partner's sentence has words
      if (!hasWords(l.sentence) && !partners.all.some((x) => hasWords(ordered[x.i].chapters_adapted))) {
        plain.push({ series_id: id, episode: l.episode, sentence: l.sentence, wait: l.wait, start: p.start_chapter, end: p.chapter, partners: partners.shown, partners_more: partners.more });
        continue;
      }
      lists.push({
        episode: l.episode,
        episode_title: eps.get(l.episode)?.title ?? null,
        episode_type: eps.get(l.episode)?.type ?? null,
        sentence: l.sentence,
        wait: l.wait,
        why: l.why,
        writer: l.writer,
        start: p.start_chapter,
        end: p.chapter,
        notes: notesOf.get(`${id}:${l.episode}`) ?? [],
        before: ordered.slice(Math.max(0, i - 2), i).map(position),
        after: ordered.slice(i + 1, i + 3).map(position),
        partners: partners.shown,
        partners_more: partners.more,
      });
    }
    if (lists.length) packets.push({ series_id: id, title: seriesOf.get(id)?.title ?? null, source_type: seriesOf.get(id)?.source_type ?? null, lists });
  }
  const zero = () => Object.fromEntries(PACKET_REASONS.map((r) => [r, 0])) as Record<string, number>;
  const index: PacketIndex = { series: packets.length, lists: 0, by_reason: zero(), every_series: [], left_out_work_not_stored: leftOut, left_out_unknown_writer: unknownWriter, left_out_plain: zero() };
  for (const x of plain) index.left_out_plain[x.wait]++;
  for (const pk of packets) {
    const by = zero();
    for (const l of pk.lists) { by[l.wait]++; index.by_reason[l.wait]++; }
    index.lists += pk.lists.length;
    index.every_series.push({ series_id: pk.series_id, title: pk.title, lists: pk.lists.length, by_reason: by });
  }
  return { packets, index, plain };
}

/** a packet as a file: its name (no `.json`) and what it holds */
export type PacketFile = { name: string; packet: Packet };
/** the files of the packet folder that are not packets */
export const FOLDER_FILES = ['index.json', 'manifest.json', 'plain.json'] as const;
/** the series a packet or a reading file is of, from its name: `<series>` or `<series>.part-<n>` */
export const seriesOfFile = (name: string): string => name.replace(/\.part-\d+$/, '');
/** decision 12: each packet as its files. A series with more than `maxLists` lists is written as parts, each a packet
 * of its own, `<series>.part-1` and on, its lists in order and split as evenly as the count allows */
export function packetFiles(packets: readonly Packet[], maxLists: number): PacketFile[] {
  if (!Number.isInteger(maxLists) || maxLists < 1) throw new Error(`--max-lists must be a whole number from 1 up, not ${maxLists}`);
  return packets.flatMap((p) => {
    if (p.lists.length <= maxLists) return [{ name: p.series_id, packet: p }];
    const parts = Math.ceil(p.lists.length / maxLists), size = Math.ceil(p.lists.length / parts);
    return Array.from({ length: parts }, (_, k) => ({ name: `${p.series_id}.part-${k + 1}`, packet: { ...p, lists: p.lists.slice(k * size, (k + 1) * size) } }));
  });
}
/** manifest.json: the packet files packed into batches of at most `maxLists` lists, in series order, each batch a list
 * of file names (one agent a batch) */
export type Manifest = { max_lists: number; files: number; lists: number; batches: string[][] };
export function manifestOf(files: readonly PacketFile[], maxLists: number): Manifest {
  const batches: string[][] = [];
  let held = 0;
  for (const f of files) {
    const n = f.packet.lists.length;
    if (batches.length && held + n <= maxLists) { batches[batches.length - 1].push(`${f.name}.json`); held += n; } else { batches.push([`${f.name}.json`]); held = n; }
  }
  return { max_lists: maxLists, files: files.length, lists: files.reduce((n, f) => n + f.packet.lists.length, 0), batches };
}

// ————————————————————————————————— the reading (the contract: RECORD.md ▸ "The shape of a reading")

export const READING_OUTCOMES = ['rows', 'needs_research'] as const;
export type ReadingOutcome = (typeof READING_OUTCOMES)[number];
export type ReadingRow = {
  /** null only on a row counted in volumes: `volume` set, and the sentence writes it after a volume word */
  chapter: number | null;
  extent: EpisodeChapterExtent;
  pages_from: number | null;
  pages_to: number | null;
  reshown: boolean;
  first_episode: number | null;
  work: string | null;
  volume: number | null;
  note: string | null;
  /** the exact stretch of the sentence the row was read from: it holds the row's chapter (or its volume) as written */
  read_from: string;
};
/** RM96: one source of a list as a reading writes it (the list's `sources`): every column of a read-from row but the
 * position's, `written_by` and `verdict`, which a source takes as the list's rows take theirs: the position's owner
 * (decision 2) and the reading's file (rowsFromReading's `verdict`) */
export type ReadingReadFrom = Omit<ReadFromEntry, 'written_by' | 'verdict'>;
/** the fields of a reading's source, in the table's order */
export const READING_READ_FROM_KEYS: readonly string[] = READ_FROM_ENTRY_KEYS.filter((k) => k !== 'written_by' && k !== 'verdict');
/** RM96 (R32): the switch a later piece flips, when every list a research writer's position answers with rows must say
 * where it was read; it is switched on in the change that lets the verdict's export supply them, and the tests of both
 * states stand (episode-chapter-readings.test.ts, "the switch, both ways"). Off: a list without `sources` checks and
 * applies as before. On: checkReading refuses a research writer's (`manual`, `wiki`) list answered with rows and no
 * `sources`, saying how to supply them (READ_FROM_HOW_TO_SUPPLY); a derivation writer's list is never asked.
 * checkReading reads it unless told.
 * ON since 2026-12-17 (my call 80; RM96 piece 3 merged `caf179ea`: the batch-26 exporter writes `sources` on each
 * reading from its verdict's sources).
 * For the next piece: while it is off, a research list rewritten without sources loses the old list's sources (the
 * sources of a list that no longer stands do not survive it) and stands with none until it is read again. */
export const READ_FROM_REQUIRED_FOR_RESEARCH = true;
/** R32: a case's word on the switch, read by checkReading and passed through by every function that calls it
 * (checkFolders, rowsFromReading, readingLists, applyReadings). Absent: READ_FROM_REQUIRED_FOR_RESEARCH. The scripts
 * never pass it; the tests of the reading contract that are not about R32 pass `false`, so the suite stands whichever
 * way the constant is set */
export type ReadFromRequirement = { requireReadFrom?: boolean };
/** R32: what the refusal says of where a list's sources come from (the same words as .claude/skills/apply-batch ▸
 * "Sequence", where a list's sources come from) */
export const READ_FROM_HOW_TO_SUPPLY =
  "copy them from the verdict's sources for this episode, each with its kind and what it tells, and its site the id of its record in scripts/ingest/lib/read-from/ where one exists (a site with no record is written as it is, and the census lists it); a research writer's list is not written without them (R32)";

export type ReadingList = {
  episode: number;
  /** the packet's sentence, character for character */
  sentence: string;
  outcome: ReadingOutcome;
  /** in the list's order: `seq` is made from it */
  rows: ReadingRow[];
  /** a chapter the sentence mentions that this episode does not adapt; `work` where it is another work's chapter. Or a
   * chapter of the source's extras the sentence names by its title alone (`the bonus chapter 'Kanna's Day Off'`): a
   * titled entry, `chapter` null and `work` the title as the sentence writes it, character for character; it answers
   * for no number (RM78 step 3, builder Z, decision 2) */
  left_out: ({ chapter: number; why: string; work?: string | null } | { chapter: null; work: string; why: string })[];
  question: string | null;
  remark: string | null;
  /** RM96: where the list was read, on a list answered with rows; absent where it does not say (stored as the
   * position's `read_from` rows: the reading's name differs from a row's `read_from`, the stretch of its sentence) */
  sources?: ReadingReadFrom[];
};
export type Reading = { series_id: string; lists: ReadingList[] };

/** the fields of the contract, at each level: any other field fails the reading, by name */
const READING_FIELDS = ['series_id', 'lists'];
const LIST_FIELDS = ['episode', 'sentence', 'outcome', 'rows', 'left_out', 'question', 'remark', 'sources'];
const ROW_FIELDS = ['chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'work', 'volume', 'note', 'read_from'];
const LEFT_OUT_FIELDS = ['chapter', 'why', 'work'];

// ————————————————————————————————— what a sentence could name

/** a volume number written after a volume word (`vol`, `vol.`, `vols`, `vols.`, `volume`, `volumes`, or a `v` touching
 * it), or a span of them (`vol 1-3` names 1, 2 and 3) */
const VOLUME = /(?:\b(?:vols?\.?|volumes?)\s*|\bv)(\d+)(?:\s*[-–—]\s*(\d+))?(?!\d)/gi;
/** the most whole numbers one span may name: a span wider is no list's (the check fails it, and the list goes to
 * research); a span of volumes that wide names its two ends */
export const SPAN_LIMIT = 10_000;

/** the volume numbers a stretch writes after a volume word, every one of a span */
export function volumesWritten(s: string): Set<number> {
  const out = new Set<number>();
  for (const m of s.matchAll(VOLUME)) {
    const a = Number(m[1]), b = m[2] === undefined ? a : Number(m[2]);
    if (b < a || b - a + 1 > SPAN_LIMIT) { out.add(a); out.add(b); continue; }
    for (let n = a; n <= b; n++) out.add(n);
  }
  return out;
}

/** a page, an episode or a volume marker, glued to nothing before it (no letter of any script, digit or underscore),
 * directly before a number: `p.10`, `pp 3`, `eps 5`, `episodes 12`, `vols. 2`, `volume 4`, `vol-34`, `v1` */
const MARKER = new RegExp(String.raw`(?<![\p{L}0-9_])(?:(?:${MARKER_WORDS})\.?\s*|vol-|v)(?=\d)`, 'giu');
const NUMBER_AT = /^\d+(?:\.\d+)?/;
/** what joins a marker's list inside a parenthesis: commas, semicolons, spaces, hyphens, en dashes, `~`, `&`, `and`,
 * `to`; outside one a comma or a semicolon separates entries, so only the rest join there */
const LIST_JOIN = /^(?:\s*(?:[,;\-–~&]|(?:and|to)(?!\p{L}))\s*)+(?=\d)|^\s+(?=\d)/iu;
const LIST_JOIN_OUTSIDE = /^(?:\s*(?:[-–~&]|(?:and|to)(?!\p{L}))\s*)+(?=\d)|^\s+(?=\d)/iu;
/** the numbers a marker governs (the fix round on 98fd501d, decision 2): the number right after a page, episode or
 * volume marker, and every number that continues that marker's list, joined to the one before by commas, semicolons,
 * spaces, hyphens, en dashes, `~`, `&`, `and` or `to`, until any other word or a closing parenthesis; outside a
 * parenthesis a comma or a semicolon separates entries and ends the list (`40 pp 1-5, 6` keeps 6; the change on
 * 6e803935). A number of the
 * list followed by a space and a page marker is a chapter heading its own pages and ends the list, as the converter
 * reads it (`157 (p.18-20, 158 p.1-3)`). Each is never a row's chapter; where the converter's reading names it, the
 * reading answers for it in left_out */
export function governedNumbers(sentence: string): { from: number; to: number }[] {
  const out: { from: number; to: number }[] = [];
  // the parentheses open before each character, never below none
  const open: number[] = [];
  for (let k = 0, depth = 0; k <= sentence.length; k++) {
    open.push(depth);
    const ch = sentence[k];
    depth = ch === '(' ? depth + 1 : ch === ')' ? Math.max(0, depth - 1) : depth;
  }
  for (const m of sentence.matchAll(MARKER)) {
    let i = (m.index ?? 0) + m[0].length, first = true;
    for (;;) {
      const n = NUMBER_AT.exec(sentence.slice(i));
      if (!n) break;
      const to = i + n[0].length;
      if (!first && PAGE_NEXT.test(sentence.slice(to))) break; // a page marker after a number and a space: that number heads its own pages, a chapter (the converter's own rule)
      out.push({ from: i, to });
      first = false;
      const j = (open[to] > 0 ? LIST_JOIN : LIST_JOIN_OUTSIDE).exec(sentence.slice(to));
      if (!j) break;
      i = to + j[0].length;
    }
  }
  return out;
}
/** each volume a volume word writes, where it stands */
const volumePlaces = (sentence: string) =>
  [...sentence.matchAll(VOLUME)].map((m) => ({ from: m.index ?? 0, to: (m.index ?? 0) + m[0].length, values: volumesWritten(m[0]) }));

/** one thing the sentence names, where it stands (`from` its first character, `to` after its last), and every chapter
 * it names: a number names itself as written (`34.5` names 34.5, never 34); a span names its ends as written and every
 * whole number between (`10.5-12` names 10.5, 11 and 12, never 10) */
export type Naming = { from: number; to: number; values: number[]; text: string };
/** what a sentence names, the check's one reading (RM78 step 3, builder Y, decisions 3 and 4): the places of
 * chaptersNamedAnywhere (the converter's greedy reading, imported, never copied), and THE WORDED SPAN, the one span this
 * file reads itself: a place, then one parenthesis or bracket group, then a hyphen or an en dash with or without spaces
 * on either side, then the place that stands right after it, its low end below its high (`24 (2nd half)-28`,
 * `20 (cont.)-23`, `12 (recap)–15`, `36 (cont.; the Gojiba fight) - 38`, `80 (… ch 80 split with ep 20) - 90`: a place
 * inside the group stays a naming of its own). No letter stands between the closing parenthesis and the second place
 * (`36 (cont.) - the duel, 38` is two numbers), and an em dash is never this span's dash (`12 (x) — 14` is two numbers;
 * `12 — 14`, with nothing between, is the greedy reading's own span). The spaced form is RM78 step 3, builder Z,
 * decision 1: it has no cap of its own; a span of more than SPAN_LIMIT whole numbers is tooWide, as the unspaced form's
 * is. `could(c)`: some naming names c. `named`: every chapter some naming names,
 * each a row or left out with a why, so a number it names that is not a chapter (`last 5 pages`, `S1`) is answered.
 * `at(c)`: the namings that name c. `tooWide`: each span of more than SPAN_LIMIT whole numbers, in words */
export type SentenceNames = { namings: Naming[]; could: (chapter: number) => boolean; named: number[]; at: (chapter: number) => Naming[]; forRows: (chapter: number) => Naming[]; tooWide: string[] };
/** what stands between a worded span's first place and its second: one parenthesis or bracket group, then a hyphen or
 * an en dash, spaces allowed on either side of the dash and before the group, nothing else */
const WORDED_GAP = /^\s*(?:\([^()]*\)|\[[^[\]]*\])\s*[-–]\s*/;
export function namesOf(sentence: string): SentenceNames {
  const { places } = chaptersNamedAnywhere(sentence);
  const namings: Naming[] = [], tooWide: string[] = [];
  const span = (lo: number, hi: number, from: number, to: number) => {
    const text = sentence.slice(from, to);
    const first = Math.ceil(lo), last = Math.floor(hi);
    if (last - first + 1 > SPAN_LIMIT) { tooWide.push(text); namings.push({ from, to, values: [lo, hi], text }); return; }
    const values: number[] = [];
    if (!Number.isInteger(lo)) values.push(lo);
    for (let n = first; n <= last; n++) values.push(n);
    if (!Number.isInteger(hi) && hi !== lo) values.push(hi);
    namings.push({ from, to, values, text });
  };
  const startingAt = new Map(places.map((p) => [p.from, p]));
  places.forEach((p) => {
    if (p.kind === 'number') namings.push({ from: p.from, to: p.to, values: [p.value], text: sentence.slice(p.from, p.to) });
    else span(p.lo, p.hi, p.from, p.to);
    const gap = WORDED_GAP.exec(sentence.slice(p.to));
    const q = gap ? startingAt.get(p.to + gap[0].length) : undefined;
    if (!q) return;
    const lo = p.kind === 'number' ? p.value : p.hi, hi = q.kind === 'number' ? q.value : q.lo;
    if (lo < hi) span(lo, hi, p.from, q.to);
  });
  const of = new Map<number, Naming[]>();
  for (const n of namings) for (const v of new Set(n.values)) of.set(v, [...(of.get(v) ?? []), n]);
  // `forRows(c)`: the namings of c a row may stand on: none that starts on a number a marker governs
  const governed = new Set(governedNumbers(sentence).map((g) => g.from));
  return { namings, could: (c) => of.has(c), named: [...of.keys()].sort((x, y) => x - y), at: (c) => of.get(c) ?? [], forRows: (c) => (of.get(c) ?? []).filter((n) => !governed.has(n.from)), tooWide };
}
/** the two sides of namesOf, as the tests and the first builds read them */
export const couldName = (sentence: string): { could: (chapter: number) => boolean; named: number[] } => {
  const n = namesOf(sentence);
  return { could: n.could, named: n.named };
};

const digit = (ch: string | undefined) => ch !== undefined && ch >= '0' && ch <= '9';
/** a stretch standing at `i` cuts no number: the character before it and the character after it are neither digits nor
 * a dot between digits (`7-160` cuts `157-160`) */
const cutsNone = (sentence: string, i: number, length: number) => {
  const j = i + length, before = sentence[i - 1], after = sentence[j];
  const cutBefore = digit(before) || (before === '.' && digit(sentence[i - 2]) && digit(sentence[i]));
  const cutAfter = digit(after) || (after === '.' && digit(sentence[j - 1]) && digit(sentence[j + 1]));
  return !cutBefore && !cutAfter;
};
/** every place a stretch stands in the sentence: `all` its starts, `whole` the starts where it cuts no number */
export function placesOf(sentence: string, stretch: string): { all: number[]; whole: number[] } {
  const all: number[] = [];
  if (stretch) for (let i = sentence.indexOf(stretch); i >= 0; i = sentence.indexOf(stretch, i + 1)) all.push(i);
  return { all, whole: all.filter((i) => cutsNone(sentence, i, stretch.length)) };
}
/** a stretch of the sentence that cuts no number, at some place it stands */
export const stretchOf = (sentence: string, stretch: string): boolean => placesOf(sentence, stretch).whole.length > 0;
/** the starts, among `whole` (sorted), of a stretch `length` long that holds the place whole */
const holding = (whole: readonly number[], length: number, n: { from: number; to: number }): number[] => {
  const lo = n.to - length, hi = n.from;
  let a = 0, b = whole.length;
  while (a < b) { const m = (a + b) >> 1; if (whole[m] < lo) a = m + 1; else b = m; }
  const out: number[] = [];
  for (let k = a; k < whole.length && whole[k] <= hi; k++) out.push(whole[k]);
  return out;
};

// ————————————————————————————————— the check

export type ListCheck = { episode: number | null; failures: string[] };
/** `failures`: what is wrong with the reading as a whole; `lists`: one entry a list of the packet, then one a list the
 * packet does not hold */
export type ReadingCheck = { series_id: string; failures: string[]; lists: ListCheck[]; ok: boolean };

/** the integer column's bound: every whole-number field is below it */
const INT_LIMIT = 2 ** 31;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
/** a whole number from `min` up, below the integer column's bound */
const isWhole = (v: unknown, min: number): v is number => isInt(v) && v >= min && v < INT_LIMIT;
const nullOr = (v: unknown, ok: (x: unknown) => boolean) => v === null || ok(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';
const BELOW = '2,147,483,648';
const extraFields = (o: Record<string, unknown>, fields: string[], where: string) =>
  Object.keys(o).filter((k) => !fields.includes(k)).map((k) => `${where}: the field ${JSON.stringify(k)} is not in the contract; remove it (anything to say goes in remark)`);

/** the places a list's read_from stretches stand, each found once a list */
type Stretches = (stretch: string) => { all: number[]; whole: number[] };
const stretchesOf = (sentence: string): Stretches => {
  const seen = new Map<string, { all: number[]; whole: number[] }>();
  return (x) => { let got = seen.get(x); if (!got) seen.set(x, (got = placesOf(sentence, x))); return got; };
};

/** one row of a list: every field of the contract, each held to the column it lands in. `at`: the places in the
 * sentence where its read_from stands and holds what the row names (its chapter, or its volume) */
function rowFailures(row: unknown, n: number, list: PacketList, names: SentenceNames, stretches: Stretches): { failures: string[]; at: number[] } {
  const at = `row ${n}`;
  if (!isObj(row)) return { failures: [`${at} is not an object: write each row as { chapter, extent, pages_from, pages_to, reshown, first_episode, work, volume, note, read_from }`], at: [] };
  const c = row.chapter, v = row.volume;
  const me = isNum(c) ? `${at} (chapter ${c})` : c === null && isInt(v) ? `${at} (volume ${v})` : at;
  const out: string[] = extraFields(row, ROW_FIELDS, me);
  if (c === null) {
    if (!isWhole(v, 0)) out.push(`${at}: chapter is null, so the row is counted in volumes and needs its volume number`);
    else if (!volumesWritten(list.sentence).has(v)) out.push(`${me}: the sentence writes no volume ${v} after a volume word (vol, vol., vols, volume, volumes, v); a row counted in volumes holds only a volume its words name`);
  } else if (!isNum(c)) out.push(`${at}: chapter must be a number (10.5 is allowed), or null on a row counted in volumes, not ${JSON.stringify(c)}`);
  if (!isEpisodeChapterExtent(row.extent)) out.push(`${me}: extent ${JSON.stringify(row.extent)} is not one of ${EPISODE_CHAPTER_EXTENTS.join(', ')}`);
  for (const k of ['pages_from', 'pages_to'] as const) {
    if (!nullOr(row[k], (x) => isWhole(x, 1))) out.push(`${me}: ${k} must be a whole page number from 1 up, below ${BELOW}, or null, not ${JSON.stringify(row[k])}`);
  }
  if (isWhole(row.pages_from, 1) && isWhole(row.pages_to, 1) && row.pages_from > row.pages_to) out.push(`${me}: pages_from ${row.pages_from} is after pages_to ${row.pages_to}; write the pages in order`);
  // decision 5 of 2026-12-16 (builder Y, decision 9): five pages or fewer is the lib's rule, never a reading's
  if (row.extent === 'few_pages' && (row.pages_from != null || row.pages_to != null)) out.push(`${me}: few_pages is not written on a row with pages; the lib decides it from the page count (five pages or fewer, at the list's edge). Write the extent the words give (partially_adapted where they give only pages) and the pages as written`);
  if (typeof row.reshown !== 'boolean') out.push(`${me}: reshown must be true or false`);
  if (!nullOr(row.first_episode, (x) => isWhole(x, 0))) out.push(`${me}: first_episode must be a whole episode number from 0 up, below ${BELOW}, or null`);
  else if (row.first_episode !== null && row.reshown !== true) out.push(`${me}: first_episode is set but reshown is not true; a first episode is named only for a chapter shown again`);
  else if (isInt(row.first_episode) && row.first_episode >= list.episode) out.push(`${me}: first_episode ${row.first_episode} is not before this episode (${list.episode}); it names an earlier episode, 0 to ${list.episode - 1}`);
  if (!nullOr(row.work, text)) out.push(`${me}: work must be the other work's name, or null for the series' own source (never an empty string)`);
  if (c !== null && !nullOr(v, (x) => isWhole(x, 0))) out.push(`${me}: volume must be a whole number below ${BELOW}, or null`);
  if (!nullOr(row.note, text)) out.push(`${me}: note must be words or null (never an empty string)`);
  let found: number[] = [];
  const r = row.read_from;
  if (!text(r)) out.push(`${me}: read_from must be the stretch of the sentence the row was read from`);
  else {
    const { all, whole } = stretches(r);
    if (!all.length) out.push(`${me}: read_from ${JSON.stringify(r)} is not a stretch of the sentence; copy it from the sentence exactly`);
    else if (!whole.length) out.push(`${me}: read_from ${JSON.stringify(r)} cuts a number of the sentence; start and end it on whole numbers`);
    else if (isNum(c)) {
      if (!names.could(c)) {
        out.push(Number.isInteger(c)
          ? `${me}: the sentence does not name chapter ${c}; a row holds only a chapter its words name (a page span names no chapter)`
          : `${me}: the sentence does not write ${c} out; a chapter that is not a whole number is only one the sentence writes`);
      } else if (!names.forRows(c).length) {
        out.push(`${me}: ${c} is a number the sentence gives after a page, episode or volume word (p., pp., ep, eps, vol, vols, v), or in the list that follows one: never a chapter; put it in left_out with a why that says what it is`);
      } else {
        // the place a row stands on is the naming's own start in the sentence (decision 1 of the fix round on 98fd501d)
        found = [...new Set(names.forRows(c).filter((x) => holding(whole, r.length, x).length).map((x) => x.from))].sort((a, b) => a - b);
        if (!found.length) out.push(`${me}: read_from ${JSON.stringify(r)} does not name chapter ${c} where it stands in the sentence; it is the stretch that names the chapter, the number itself or a span that holds it (a page span names no chapter)`);
      }
    } else if (c === null && isInt(v)) {
      if (!volumesWritten(r).has(v)) out.push(`${me}: read_from ${JSON.stringify(r)} does not hold volume ${v} after a volume word; it is the stretch that writes the volume`);
      else found = volumePlaces(list.sentence).filter((p) => p.values.has(v) && holding(whole, r.length, p).length).map((p) => p.from);
    }
  }
  return { failures: out, at: found };
}

/** one list of the reading, against the packet's list. RM96: `sources`, where given, only on a list answered with
 * rows, each source held by the writer's rule and to the list's rows (a chapter of them); required of a research
 * writer's list answered with rows when `requireReadFrom` */
function listFailures(answer: Record<string, unknown>, list: PacketList, requireReadFrom: boolean): string[] {
  const out: string[] = extraFields(answer, LIST_FIELDS, 'the list');
  if (answer.sentence !== list.sentence) out.push(`sentence differs from the packet's; copy it character for character: ${JSON.stringify(list.sentence)}`);
  const outcome = answer.outcome;
  if (!(READING_OUTCOMES as readonly unknown[]).includes(outcome)) out.push(`outcome ${JSON.stringify(outcome)} is not one of ${READING_OUTCOMES.join(', ')}`);
  if (!Array.isArray(answer.rows)) out.push('rows must be a list (empty for needs_research)');
  if (!Array.isArray(answer.left_out)) out.push('left_out must be a list (empty when the sentence mentions no chapter the episode leaves out)');
  if (!nullOr(answer.remark, (x) => typeof x === 'string')) out.push('remark must be words or null');
  const rows: unknown[] = Array.isArray(answer.rows) ? answer.rows : [];
  const leftOut: unknown[] = Array.isArray(answer.left_out) ? answer.left_out : [];
  if (answer.sources !== undefined) {
    if (outcome === 'needs_research') out.push('needs_research carries no sources; the sources go with a list answered with rows');
    else {
      const own = readFromListFaults(answer.sources, READING_READ_FROM_KEYS, 'sources');
      const tied = own.length ? [] : sourceFaultsAgainstRows((answer.sources as ReadingReadFrom[]).map((e) => ({ chapter: e.chapter, written_by: list.writer as EpisodeChapterWriter })), rows.filter(isObj).map((r) => ({ chapter: isNum(r.chapter) ? r.chapter : null, written_by: list.writer as EpisodeChapterWriter })), false);
      for (const f of [...own, ...tied]) out.push(`the list's ${f.startsWith('sources') ? f : `sources ${f}`}`);
    }
  } else if (requireReadFrom && outcome === 'rows' && isResearchWriter(list.writer)) {
    out.push(`sources is required: say where the list was read, one source an entry { ${READING_READ_FROM_KEYS.join(', ')} }: ${READ_FROM_HOW_TO_SUPPLY}`);
  }
  if (outcome === 'needs_research') {
    if (rows.length) out.push('needs_research carries no rows; either answer with rows (outcome rows) or leave rows empty');
    if (!text(answer.question)) out.push('needs_research needs a question: what the words do not settle');
    return out;
  }
  if (outcome !== 'rows') return out;
  if (!rows.length) { out.push('outcome rows needs at least one row; a list its words do not settle is needs_research with a question'); return out; }
  if (answer.question !== null && answer.question !== undefined) out.push('a list answered with rows has no question (null); if a question remains, answer needs_research instead');
  const names = namesOf(list.sentence), stretches = stretchesOf(list.sentence);
  for (const w of names.tooWide) out.push(`the sentence writes ${JSON.stringify(w)}, a span of more than ${SPAN_LIMIT.toLocaleString('en-US')} chapters; no list is that long: answer needs_research with the question`);
  const found = rows.map((r, k) => { const f = rowFailures(r, k + 1, list, names, stretches); out.push(...f.failures); return f.at; });
  const asRows = rows.filter(isObj);
  const rowChapters = new Set(asRows.map((r) => r.chapter).filter(isNum));
  const leftChapters = new Set<number>();
  leftOut.forEach((x, k) => {
    // a titled entry (builder Z, decision 2): a chapter named by its title alone, which no row can hold; it answers for no number
    if (isObj(x) && x.chapter === null) {
      const where = `left_out ${k + 1} (chapter null)`;
      out.push(...extraFields(x, LEFT_OUT_FIELDS, where));
      if (!text(x.work)) out.push(`${where}: a left_out entry with chapter null names a chapter by its title: write the title as the sentence writes it in "work"`);
      else if (!list.sentence.includes(x.work)) out.push(`${where}: work ${JSON.stringify(x.work)} is not in the sentence; copy the title from the sentence character for character`);
      if (!text(x.why)) out.push(`${where}: say why the episode leaves it out`);
      return;
    }
    if (!isObj(x) || !isNum(x.chapter)) { out.push(`left_out ${k + 1}: write it as { "chapter": <number>, "why": "<words>" }, with "work" where it is another work's chapter, or as { "chapter": null, "work": "<the title as the sentence writes it>", "why": "<words>" } for a chapter the sentence names by its title alone`); return; }
    const where = `left_out chapter ${x.chapter}`;
    out.push(...extraFields(x, LEFT_OUT_FIELDS, where));
    if (!text(x.why)) out.push(`${where}: say why the episode leaves it out`);
    if (x.work !== undefined && !nullOr(x.work, text)) out.push(`${where}: work must be the other work's name, or left out for the series' own source`);
    if (!names.could(x.chapter)) out.push(`${where}: the sentence does not name it; left_out holds only a chapter the sentence mentions`);
    const work = x.work ?? null;
    if (asRows.some((r) => r.chapter === x.chapter && (r.work ?? null) === work)) out.push(`chapter ${x.chapter}${work === null ? '' : ` of ${work}`} is both a row and left out; it is one or the other`);
    leftChapters.add(x.chapter);
  });
  // decision 5 of builder Y: a row counted in volumes answers for its volume only, never for a chapter the sentence names
  const missing = names.named.filter((c) => !rowChapters.has(c) && !leftChapters.has(c));
  if (missing.length) out.push(`the sentence names ${missing.join(', ')}, neither a row nor left out; make each a row, or put it in left_out with a why (a page count, a season, an episode: say so; a row counted in volumes answers for no chapter)`);
  // the same chapter twice: only where the two rows differ in pages, extent, reshown, first_episode or work, or stand on
  // different places of the sentence (decision 6 of builder Y: `40 (part), 38, 40 (end)`): a place is the named
  // number's own start, never where a read_from string starts (`10, 12` read from "12" and " 12" is one place); each
  // row of the same kind takes the first place its read_from holds that is not taken already
  const taken = new Map<string, { row: number; at: Set<number> }>();
  rows.forEach((r, k) => {
    if (!isObj(r) || !(isNum(r.chapter) || r.chapter === null)) return;
    const unit = r.chapter === null ? ['volume', r.volume ?? null] : ['chapter', r.chapter];
    const key = JSON.stringify([r.work ?? null, ...unit, r.pages_from ?? null, r.pages_to ?? null, r.extent, r.reshown, r.first_episode ?? null]);
    const kin = taken.get(key);
    if (!kin) { taken.set(key, { row: k + 1, at: new Set(found[k].slice(0, 1)) }); return; }
    const free = found[k].find((i) => !kin.at.has(i));
    if (free === undefined) out.push(`rows ${kin.row} and ${k + 1} are ${unit.join(' ')} twice with the same pages, extent, reshown, first_episode and work, read from the same place; merge them, or write what tells them apart (each read_from the stretch where the sentence writes that row)`);
    else kin.at.add(free);
  });
  return out;
}

/** a reading held to its packet: every list of the packet answered once and no other, each by the contract.
 * `requireReadFrom` (RM96): whether a research writer's list answered with rows must carry `read_from`; by default
 * READ_FROM_REQUIRED_FOR_RESEARCH */
export function checkReading(packet: Packet, reading: unknown, opts: ReadFromRequirement = {}): ReadingCheck {
  const requireReadFrom = opts.requireReadFrom ?? READ_FROM_REQUIRED_FOR_RESEARCH;
  const failures: string[] = [];
  const lists: ListCheck[] = packet.lists.map((l) => ({ episode: l.episode, failures: [] }));
  const of = new Map(packet.lists.map((l, k) => [l.episode, k]));
  const done = (): ReadingCheck => ({ series_id: packet.series_id, failures, lists, ok: !failures.length && lists.every((l) => !l.failures.length) });
  if (!isObj(reading)) { failures.push('the reading is not an object { series_id, lists }'); return done(); }
  failures.push(...extraFields(reading, READING_FIELDS, 'the reading'));
  if (reading.series_id !== packet.series_id) failures.push(`series_id ${JSON.stringify(reading.series_id)} is not the packet's ${JSON.stringify(packet.series_id)}`);
  if (!Array.isArray(reading.lists)) { failures.push('lists must be a list, one answer a list of the packet'); return done(); }
  const answered = new Set<number>();
  reading.lists.forEach((a: unknown, k: number) => {
    const ep = isObj(a) ? a.episode : undefined;
    if (!isObj(a) || !isInt(ep)) { lists.push({ episode: null, failures: [`answer ${k + 1} has no episode number; each answer names the episode of a list in the packet`] }); return; }
    if (!isWhole(ep, 0)) { lists.push({ episode: ep, failures: [`answer ${k + 1}: episode ${ep} is not a whole number from 0 up, below ${BELOW}`] }); return; }
    const i = of.get(ep);
    if (i === undefined) { lists.push({ episode: ep, failures: [`episode ${ep} is not a list of the packet; answer only the packet's lists`] }); return; }
    if (answered.has(ep)) { lists[i].failures.push(`episode ${ep} is answered twice; answer each list once`); return; }
    answered.add(ep);
    lists[i].failures.push(...listFailures(a, packet.lists[i], requireReadFrom));
  });
  packet.lists.forEach((l, i) => { if (!answered.has(l.episode)) lists[i].failures.push(`episode ${l.episode} is not answered; every list of the packet is answered once`); });
  return done();
}

/** what the scripts read the two folders with (node:fs in a script, a fixture in a test) */
export type FolderReader = { files(dir: string): string[]; text(path: string): string };
const jsonNames = (io: FolderReader, dir: string) =>
  io.files(dir).filter((f) => f.endsWith('.json') && !(FOLDER_FILES as readonly string[]).includes(f)).sort().map((f) => f.slice(0, -'.json'.length));
/** the packet files of a folder (every `.json` but index, manifest and plain), each by its name */
export function readPacketFolder(io: FolderReader, dir: string): PacketFile[] {
  return jsonNames(io, dir).map((name) => ({ name, packet: JSON.parse(io.text(`${dir}/${name}.json`)) as Packet }));
}
/** the reading files of a folder, each by its name: its JSON, or why it could not be read */
export function readReadingFolder(io: FolderReader, dir: string): ReadingFile[] {
  return jsonNames(io, dir).map((name) => {
    const path = `${dir}/${name}.json`;
    try { return { name, path, json: JSON.parse(io.text(path)) as unknown }; } catch (e) { return { name, path, error: (e as Error).message }; }
  });
}

/** a reading's file as the script found it, by its name (the packet file's: decision 12): its JSON, or why it could
 * not be read */
export type ReadingFile = { name: string; path: string; json?: unknown; error?: string };

/** the script's lines: one a list (`ok` or `FAIL`), one a reading-wide failure, then the count; ok only when nothing
 * failed. A reading is matched to the packet file of its name (`<series>` or `<series>.part-<n>`); every packet needs a
 * reading and every reading a packet, within `only` (series ids) when it is given */
export function checkFolders(packets: readonly PacketFile[], readings: readonly ReadingFile[], only?: ReadonlySet<string>, opts: ReadFromRequirement = {}): { lines: string[]; ok: boolean } {
  const lines: string[] = [];
  let ok = true, good = 0, bad = 0;
  const inScope = (name: string) => !only || only.has(seriesOfFile(name));
  const byName = new Map(readings.filter((r) => inScope(r.name)).map((r) => [r.name, r]));
  const packetNames = new Set(packets.map((p) => p.name));
  for (const { name, packet: p } of packets.filter((x) => inScope(x.name))) {
    const r = byName.get(name);
    if (!r) { ok = false; bad += p.lists.length; lines.push(`FAIL ${name}: no reading (${p.lists.length} lists)`); continue; }
    if (r.error !== undefined) { ok = false; bad += p.lists.length; lines.push(`FAIL ${name}: ${r.path} cannot be read: ${r.error}`); continue; }
    const c = checkReading(p, r.json, opts);
    for (const f of c.failures) { ok = false; lines.push(`FAIL ${name}: ${f}`); }
    for (const l of c.lists) {
      const where = `${name} ep ${l.episode ?? '?'}`;
      if (l.failures.length) { ok = false; bad++; lines.push(`FAIL ${where}: ${l.failures.join('; ')}`); } else { good++; lines.push(`ok   ${where}`); }
    }
  }
  for (const r of byName.values()) if (!packetNames.has(r.name)) { ok = false; lines.push(`FAIL ${r.name}: ${r.path} has no packet`); }
  lines.push(`${good + bad} lists: ${good} ok, ${bad} failed`);
  return { lines, ok };
}

// ————————————————————————————————— the rows

/** one stored row of episode_chapters as a reading writes it (every column but the key and the times). Declared here
 * until the full stored row type of lib/episode-chapters.ts (builder X) lands; the session joins the two at the merge */
export type ReadingStoredRow = {
  series_id: string;
  episode: number;
  watch_position: null;
  seq: number;
  work: string | null;
  volume: number | null;
  /** null only on a row counted in volumes */
  chapter: number | null;
  extent: EpisodeChapterExtent;
  pages_from: number | null;
  pages_to: number | null;
  reshown: boolean;
  first_episode: number | null;
  note: string | null;
  written_by: EpisodeChapterWriter;
  source_kind: EpisodeChapterSourceKind | null;
  certainty: EpisodeChapterCertainty;
  verdict: string;
};
export type ReadingRows = {
  /** one a list answered with rows, in the packet's order: a position's rows, written whole; RM96: and its sources,
   * where the reading gives them, each written by the position's owner with the rows' verdict */
  lists: { series_id: string; episode: number; rows: ReadingStoredRow[]; read_from?: ReadFromEntry[] }[];
  needsResearch: { episode: number; question: string }[];
};

/** five pages or fewer: the most a chapter's pages may come to for the lib to call it a few pages */
export const FEW_PAGES = 5;
/** decision 5 of 2026-12-16 (builder Y, decision 9): the extents of a list's rows once the lib has set `few_pages` from
 * the pages. A chapter (of its work) is a few pages when it is the first or the last chapter row of its list (a volume
 * row at either end is skipped over) and every row of it carries both page ends, together FEW_PAGES pages or fewer.
 * DECISION 5'S READING (builder Y, held by the fix round on 98fd501d): the rule applies only to rows the reading wrote
 * `partially_adapted` and not re-shown. A whole chapter whose pages say where it sits (decision 11), a shortened one, a
 * moved scene and a re-shown scrap keep what their words give, and so does a chapter with any such row */
export function extentsByPages(rows: readonly ReadingRow[]): EpisodeChapterExtent[] {
  const out = rows.map((r) => r.extent);
  if (!rows.length) return out;
  const unit = (r: ReadingRow) => (r.chapter === null ? null : JSON.stringify([r.work ?? null, r.chapter]));
  // the edge is the first and the last chapter row: a volume row at either end is skipped over (the fix round's decision 3)
  const chapters = rows.filter((r) => r.chapter !== null);
  if (!chapters.length) return out;
  for (const edge of new Set([unit(chapters[0]), unit(chapters[chapters.length - 1])])) {
    if (edge === null) continue;
    const of = rows.flatMap((r, k) => (unit(r) === edge ? [k] : []));
    const scrap = of.every((k) => {
      const r = rows[k];
      return r.extent === 'partially_adapted' && !r.reshown && r.pages_from !== null && r.pages_to !== null;
    });
    if (scrap && of.reduce((n, k) => n + rows[k].pages_to! - rows[k].pages_from! + 1, 0) <= FEW_PAGES) for (const k of of) out[k] = 'few_pages';
  }
  return out;
}

/** a checked reading and its packet → the stored rows. Refused (thrown) on a reading the check fails, and on a list
 * whose position's writer is not one of the table's words. `verdict` is the reading's file, as the caller names it.
 * The extents are the reading's, with few_pages set by the lib from the pages (extentsByPages) */
export function rowsFromReading(packet: Packet, reading: Reading, verdict: string, opts: ReadFromRequirement = {}): ReadingRows {
  const c = checkReading(packet, reading, opts);
  if (!c.ok) throw new Error(`the reading of ${packet.series_id} fails its check; run check-episode-chapter-readings.ts and fix it first`);
  if (!text(verdict)) throw new Error('a reading\'s rows name the reading\'s file as their verdict');
  const answers = new Map(reading.lists.map((l) => [l.episode, l]));
  const out: ReadingRows = { lists: [], needsResearch: [] };
  for (const list of packet.lists) {
    const a = answers.get(list.episode)!;
    if (a.outcome === 'needs_research') { out.needsResearch.push({ episode: list.episode, question: a.question! }); continue; }
    if (!isEpisodeChapterWriter(list.writer)) throw new Error(`${packet.series_id} ep ${list.episode}: its position's writer ${JSON.stringify(list.writer)} is not one of the table's words`);
    const own = WRITER_PROVENANCE[list.writer];
    const extents = extentsByPages(a.rows);
    out.lists.push({
      series_id: packet.series_id,
      episode: list.episode,
      rows: a.rows.map((r, k) => ({
        series_id: packet.series_id, episode: list.episode, watch_position: null, seq: k + 1,
        work: r.work, volume: r.volume, chapter: r.chapter, extent: extents[k], pages_from: r.pages_from, pages_to: r.pages_to,
        reshown: r.reshown, first_episode: r.first_episode, note: r.note,
        written_by: list.writer as EpisodeChapterWriter, source_kind: own.sourceKind, certainty: own.certainty, verdict,
      })),
      ...(a.sources !== undefined ? { read_from: a.sources.map((e) => ({ ...e, verdict, written_by: list.writer as EpisodeChapterWriter })) } : {}),
    });
  }
  return out;
}

// ————————————————————————————————— the apply (builder Y, decision 13)

/** a list a reading sent to research, for the session */
export type ResearchItem = { file: string; series_id: string; episode: number; sentence: string; question: string; remark: string | null };
/** the checked readings of two folders as the writer's lists. `failures`: the check's FAIL lines (any stops the run);
 * `unread`: packet files in scope with no reading yet (named, never a failure: a wave may land in parts) */
export type ReadingLists = { failures: string[]; checked: number; lists: PositionList[]; research: ResearchItem[]; unread: string[]; sentences: Map<string, { file: string; sentence: string }> };

/** the readings' kept folder as the rows' verdict names it: a path inside the repo, never absolute, never `..` */
export function verdictFault(folder: string | null): string | null {
  if (!folder) return '--verdict <repo path of the readings\' kept folder> is required (each row\'s verdict is that path and its file\'s name)';
  if (folder.startsWith('/') || /^[A-Za-z]:/.test(folder) || folder.split('/').includes('..') || folder.includes('\\')) return `--verdict ${folder} is not a path inside the repo (relative, with / between folders, no ..)`;
  return null;
}

/** every reading in scope checked against the packet file of its name, then each list answered with rows turned into
 * its position's list by rowsFromReading (verdict: `<folder>/<file>.json`), each sent to research kept for the session */
export function readingLists(packets: readonly PacketFile[], readings: readonly ReadingFile[], verdictFolder: string, only?: ReadonlySet<string>, opts: ReadFromRequirement = {}): ReadingLists {
  const fault = verdictFault(verdictFolder);
  if (fault) throw new Error(fault);
  const folder = verdictFolder.replace(/\/+$/, '');
  const inScope = (name: string) => !only || only.has(seriesOfFile(name));
  const mine = readings.filter((r) => inScope(r.name));
  const read = new Set(mine.map((r) => r.name));
  const files = packets.filter((p) => inScope(p.name) && read.has(p.name));
  const checked = checkFolders(files, mine, undefined, opts);
  const out: ReadingLists = { failures: checked.lines.filter((l) => l.startsWith('FAIL')), checked: files.reduce((n, f) => n + f.packet.lists.length, 0), lists: [], research: [], unread: packets.filter((p) => inScope(p.name) && !read.has(p.name)).map((p) => p.name), sentences: new Map() };
  if (out.failures.length) return out;
  for (const f of files) {
    const reading = mine.find((r) => r.name === f.name)!.json as Reading;
    const got = rowsFromReading(f.packet, reading, `${folder}/${f.name}.json`, opts);
    const sentence = new Map(f.packet.lists.map((l) => [l.episode, l.sentence]));
    for (const l of got.lists) {
      out.lists.push({ series_id: l.series_id, episode: l.episode, watch_position: null, rows: l.rows, ...(l.read_from !== undefined ? { read_from: l.read_from } : {}) });
      out.sentences.set(positionText({ series_id: l.series_id, episode: l.episode, watch_position: null }), { file: f.name, sentence: sentence.get(l.episode)! });
    }
    const remark = new Map(reading.lists.map((l) => [l.episode, l.remark]));
    for (const q of got.needsResearch) out.research.push({ file: f.name, series_id: f.packet.series_id, episode: q.episode, sentence: sentence.get(q.episode)!, question: q.question, remark: remark.get(q.episode) ?? null });
  }
  return out;
}

const tallyBy = (xs: readonly string[]) => {
  const m = new Map<string, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return [...m].sort(([a, n], [b, k]) => k - n || a.localeCompare(b)).map(([k, n]) => `${k} ${n}`).join(' · ') || 'none';
};
/** the dry run's words: the counts (lists, rows, by extent, by writer, by series, new against replacement), the lists
 * sent to research by series; `out` every list as its sentence and rows, `researchOut` every list sent to research with
 * its question */
export function readingsReport(got: ReadingLists, plan: WritePlan): { lines: string[]; out: string; researchOut: string } {
  const sent = plan.lists.filter((p) => p.kind !== 'same');
  const rows = sent.flatMap((p) => p.list.rows);
  const lines = [
    `  readings: ${got.checked} lists checked, every one passes; ${got.lists.length} answered with rows, ${got.research.length} sent to research`,
    `  packet files with no reading yet: ${got.unread.length}${got.unread.length ? ` (${got.unread.slice(0, 20).join(', ')}${got.unread.length > 20 ? `, … and ${got.unread.length - 20} more` : ''})` : ''}`,
    `  lists: new ${plan.counts.new} · replacement ${plan.counts.replacement} · held the same ${plan.counts.same} (skipped)`,
    `  to write: ${plan.toWrite.lists} lists, ${plan.toWrite.rows} rows${plan.toWrite.replaced ? `, replacing ${plan.toWrite.replaced} stored rows` : ''}`,
    `  rows by extent: ${tallyBy(rows.map((r) => r.extent))}`,
    `  rows by writer: ${tallyBy(rows.map((r) => r.written_by))}`,
    `  rows by series: ${tallyBy(rows.map((r) => r.series_id))}`,
    `  lists sent to research, by series: ${tallyBy(got.research.map((r) => r.series_id))}`,
  ];
  // RM96: the sources a write sends with its lists, said only where a reading gave some (the plan's hash holds them)
  if (plan.readFrom.lists) lines.push(`  sources: ${plan.readFrom.rows} on ${plan.readFrom.lists} lists${plan.readFrom.replaced ? `, replacing ${plan.readFrom.replaced} stored sources` : ''}; by kind: ${tallyBy(sent.flatMap((p) => (p.list.read_from ?? []).map((e) => e.kind)))}`);
  if (plan.readFrom.removed) lines.push(`  sources removed: ${plan.readFrom.removed} stored sources of lists replaced without sources`);
  if (plan.refusedByP8.length) lines.push(`  P8: ${plan.refusedByP8.length} lists of a derivation writer would replace a researched position's rows; --apply refuses the run: ${plan.refusedByP8.map((p) => positionText(p.list)).join('; ')}`);
  const said = (p: WritePlan['lists'][number]) => got.sentences.get(positionText(p.list));
  const out = plan.lists.map((p) => {
    const at = said(p);
    const head = `${positionText(p.list)} [${p.kind}] (${at?.file ?? '?'}.json): ${at?.sentence ?? '?'}`;
    // RM96: a list sent without sources over stored ones says, before the write, how many it removes
    const removes = p.kind !== 'same' && p.list.read_from === undefined && p.storedReadFrom.length ? `\n  removes ${p.storedReadFrom.length} stored sources (the list they were read for no longer stands)` : '';
    return p.kind === 'replacement' ? `${head}\n  stored: ${listWords(p.stored)}\n  read:   ${listWords(p.list.rows)}${removes}` : `${head}\n  → ${listWords(p.list.rows)}${removes}`;
  }).join('\n');
  const researchOut = got.research.map((r) => `${r.series_id}, episode ${r.episode} (${r.file}.json): ${r.sentence}\n  question: ${r.question}${r.remark ? `\n  remark: ${r.remark}` : ''}`).join('\n');
  return { lines, out: out ? `${out}\n` : '', researchOut: researchOut ? `${researchOut}\n` : '' };
}

/** a chapter_anchors position as the apply reads it, to hold the packets to the table */
export type AnchorRow = { series_id: string; episode: number; chapters_adapted: string | null; source: string };
/** every list of the packet files in scope whose sentence or writer is not the stored one today, in words, both
 * versions (the fix round on 98fd501d, decision 6): any one stops the run, and the packets are made again */
export function staleLists(packets: readonly PacketFile[], anchors: readonly AnchorRow[], only?: ReadonlySet<string>): string[] {
  const at = new Map(anchors.map((a) => [`${a.series_id}\t${a.episode}`, a]));
  return packets.filter((f) => !only || only.has(seriesOfFile(f.name))).flatMap((f) => f.packet.lists.flatMap((l) => {
    const a = at.get(`${f.packet.series_id}\t${l.episode}`);
    const here = `${f.packet.series_id}, episode ${l.episode} (${f.name}.json)`;
    if (!a) return [`${here}: the packet holds ${JSON.stringify(l.sentence)} (writer ${l.writer}); chapter_anchors holds no such position today`];
    if (a.chapters_adapted === l.sentence && a.source === l.writer) return [];
    return [`${here}: the packet holds ${JSON.stringify(l.sentence)} (writer ${l.writer}); chapter_anchors holds ${JSON.stringify(a.chapters_adapted)} (writer ${a.source}) today`];
  }));
}

/** the apply line a dry run prints (the fix round's decision 7): never with --replace; where the plan replaces stored
 * rows, a sentence under it says how many positions, and that --replace is added by hand after reading them */
export function applyLines(plan: WritePlan): string[] {
  const line = `--apply --expect-rows ${plan.toWrite.rows} --expect-lists ${plan.toWrite.lists} --expect-plan ${plan.hash}`;
  return plan.counts.replacement
    ? [line, `${plan.counts.replacement} positions would be replaced (their stored rows beside the read ones are in --out): read them, then add --replace to the line by hand`]
    : [line];
}

/** the apply, over the client it is handed: refused on a --series with no packet file, before anything else; on a
 * verdict outside the repo; on any failing list (every reading is checked first); on a packet list that is not the
 * stored one today (one read of chapter_anchors, `readAnchors`); and on a caller's mistake in the lists. Then planWrite
 * (the stored rows of the readings' series) and, under `apply`, applyPlan held to the dry run's counts and hash, the
 * empty plan too (no silent success). Nothing else writes */
export async function applyReadings(o: {
  client: PositionClient; packets: readonly PacketFile[]; readings: readonly ReadingFile[]; verdict: string; only?: ReadonlySet<string>;
  mode: { mode: 'dry' } | { mode: 'apply'; expectRows: number; expectLists: number; expectPlan: string; replace: boolean };
  readAnchors: () => Promise<AnchorRow[]>; run: RunLog; log: (s: string) => void;
} & ReadFromRequirement): Promise<{ got: ReadingLists; plan: WritePlan | null; written: { lists: number; rows: number } | null }> {
  if (o.only) {
    const have = new Set(o.packets.map((p) => seriesOfFile(p.name)));
    const none = [...o.only].filter((id) => !have.has(id));
    if (none.length) throw new Error(`--series ${none.join(', ')}: no packet file of ${none.length === 1 ? 'that series' : 'those series'} in the packets folder; refused, nothing read`);
  }
  const got = readingLists(o.packets, o.readings, o.verdict, o.only, { requireReadFrom: o.requireReadFrom });
  if (got.failures.length) return { got, plan: null, written: null };
  const stale = staleLists(o.packets, await o.readAnchors(), o.only);
  if (stale.length) throw new Error(`${stale.length} packet lists are not what chapter_anchors holds today; make the packets again and read them again. Nothing planned or written:\n${stale.join('\n')}`);
  const plan = got.lists.length ? await planWrite(o.client, got.lists) : planLists([], []);
  if (o.mode.mode === 'dry') return { got, plan, written: null };
  const note = `apply-episode-chapter-readings: ${plan.toWrite.lists} lists (${plan.toWrite.rows} rows) read from ${o.verdict}; ${plan.counts.same} held the same; ${got.research.length} lists sent to research (RM78 step 3)`;
  const written = await applyPlan({
    client: o.client, plan, expectRows: o.mode.expectRows, expectLists: o.mode.expectLists, expectPlan: o.mode.expectPlan, replace: o.mode.replace,
    fetched: got.checked, run: o.run, log: o.log, note, name: 'apply-episode-chapter-readings',
  });
  return { got, plan, written };
}

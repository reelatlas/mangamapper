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
// the check over two folders. Nothing here writes the table: lib/episode-chapters-write.ts does.
import {
  NO_SENTENCE,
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
  WRITER_PROVENANCE,
  isEpisodeChapterExtent,
  isEpisodeChapterWriter,
  type EpisodeChapterCertainty,
  type EpisodeChapterExtent,
  type EpisodeChapterSourceKind,
  type EpisodeChapterWriter,
} from './episode-chapters';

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
  partners: PacketPosition[];
};
export type Packet = { series_id: string; title: string | null; source_type: string | null; lists: PacketList[] };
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
};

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
export function buildPackets(src: PacketSource, only?: ReadonlySet<string>): { packets: Packet[]; index: PacketIndex } {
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
    const lists: PacketList[] = [];
    for (const l of conv.lists) {
      if (l.wait === UNKNOWN_WRITER && l.sentence !== null) unknownWriter++;
      if (!l.wait || !PACKET_REASONS.includes(l.wait) || l.sentence === null) continue;
      const i = at.get(l.episode)!, p = ordered[i];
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
        partners: l.partners.map((e) => ordered[at.get(e)!]).filter(Boolean).map(position),
      });
    }
    if (lists.length) packets.push({ series_id: id, title: seriesOf.get(id)?.title ?? null, source_type: seriesOf.get(id)?.source_type ?? null, lists });
  }
  const zero = () => Object.fromEntries(PACKET_REASONS.map((r) => [r, 0])) as Record<string, number>;
  const index: PacketIndex = { series: packets.length, lists: 0, by_reason: zero(), every_series: [], left_out_work_not_stored: leftOut, left_out_unknown_writer: unknownWriter };
  for (const pk of packets) {
    const by = zero();
    for (const l of pk.lists) { by[l.wait]++; index.by_reason[l.wait]++; }
    index.lists += pk.lists.length;
    index.every_series.push({ series_id: pk.series_id, title: pk.title, lists: pk.lists.length, by_reason: by });
  }
  return { packets, index };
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
export type ReadingList = {
  episode: number;
  /** the packet's sentence, character for character */
  sentence: string;
  outcome: ReadingOutcome;
  /** in the list's order: `seq` is made from it */
  rows: ReadingRow[];
  /** a chapter the sentence mentions that this episode does not adapt; `work` where it is another work's chapter */
  left_out: { chapter: number; why: string; work?: string | null }[];
  question: string | null;
  remark: string | null;
};
export type Reading = { series_id: string; lists: ReadingList[] };

/** the fields of the contract, at each level: any other field fails the reading, by name */
const READING_FIELDS = ['series_id', 'lists'];
const LIST_FIELDS = ['episode', 'sentence', 'outcome', 'rows', 'left_out', 'question', 'remark'];
const ROW_FIELDS = ['chapter', 'extent', 'pages_from', 'pages_to', 'reshown', 'first_episode', 'work', 'volume', 'note', 'read_from'];
const LEFT_OUT_FIELDS = ['chapter', 'why', 'work'];

// ————————————————————————————————— what a sentence could name

const NUMBER = String.raw`\d+(?:\.\d+)?`;
/** every number written, whole: `34.5` is one number, `p.10` writes 10 */
const WRITTEN = new RegExp(NUMBER, 'g');
/** THE WORDED SPAN, the one span this file reads itself (every plain span is the converter's, read through
 * chaptersNamedAnywhere): a number, one parenthesis, then a hyphen or an en dash touching both the closing parenthesis
 * and the next number (`24 (2nd half)-28`, `20 (cont.)-23`, `12 (recap)–15`); never an em dash, never a space at the
 * dash; both ends must be numbers the greedy reading names (the session's decision of 2026-12-16, third round) */
const WORDED_SPAN = new RegExp(String.raw`(?<!\d)(?<!\d\.)(${NUMBER})\s*\([^()]*\)[-–](${NUMBER})(?![\d])`, 'g');
/** a volume number written after a volume word (`vol`, `vol.`, `vols`, `vols.`, `volume`, `volumes`, or a `v` touching
 * it), or a span of them (`vol 1-3` names 1, 2 and 3) */
const VOLUME = /(?:\b(?:vols?\.?|volumes?)\s*|\bv)(\d+)(?:\s*[-–—]\s*(\d+))?(?!\d)/gi;
/** the widest stretch between two written numbers whose whole numbers are tried, one by one, for the must-answer side
 * (`named`); wider, nothing between them is asked for (it errs toward passing; `could` is never bounded) */
const ENUMERATE_LIMIT = 10_000;

const numbersOf = (s: string) => (s.match(WRITTEN) ?? []).map(Number);
/** the volume numbers a stretch writes after a volume word, every one of a span */
export function volumesWritten(s: string): Set<number> {
  const out = new Set<number>();
  for (const m of s.matchAll(VOLUME)) {
    const a = Number(m[1]), b = m[2] === undefined ? a : Number(m[2]);
    if (b < a || b - a > ENUMERATE_LIMIT) { out.add(a); out.add(b); continue; }
    for (let n = a; n <= b; n++) out.add(n);
  }
  return out;
}

/** the chapters a sentence could name, the check's two sides (the session's decisions of 2026-12-16, third round).
 * `could(c)`: a whole number passes where chaptersNamedAnywhere (the converter's greedy reading, imported, never
 * copied) names it, which covers every plain span and leaves out a span of pages, or where it lies inside a worded
 * span (WORDED_SPAN); a number that is not whole only where the sentence writes it out (`34.5`). `named`: the numbers
 * the sentence writes, and the whole numbers between them, that `could` holds and the greedy reading names: each must
 * be a row or be left out with a why. So a number it names that is not a chapter (`last 5 pages`, `S1`) is answered */
export function couldName(sentence: string): { could: (chapter: number) => boolean; named: number[] } {
  const greedy = chaptersNamedAnywhere(sentence);
  const written = numbersOf(sentence);
  const decimals = new Set(written.filter((n) => !Number.isInteger(n)));
  const worded: [number, number][] = [];
  for (const m of sentence.matchAll(WORDED_SPAN)) {
    const a = Number(m[1]), b = Number(m[2]);
    if (greedy.has(a) && greedy.has(b) && a <= b) worded.push([a, b]);
  }
  const could = (c: number) => (Number.isInteger(c) ? greedy.has(c) || worded.some(([a, b]) => a <= c && c <= b) : decimals.has(c));
  // the candidates for the must-answer side: every number written, and the whole numbers between two numbers written
  // next to each other; which of them the sentence names is the greedy reading's word alone. A whole number the greedy
  // reading names only as a decimal's integer part (`34.5` holds 34) is never asked for unless it is written itself
  // (it errs toward passing: `30-40, 34.5` does not ask for 34)
  const candidates = new Set(written);
  for (let k = 0; k + 1 < written.length; k++) {
    const lo = Math.min(written[k], written[k + 1]), hi = Math.max(written[k], written[k + 1]);
    if (hi - lo <= ENUMERATE_LIMIT) for (let n = Math.ceil(lo); n <= Math.floor(hi); n++) candidates.add(n);
  }
  const writtenSet = new Set(written);
  for (const d of decimals) if (!writtenSet.has(Math.floor(d))) candidates.delete(Math.floor(d));
  const named = [...candidates].filter((c) => greedy.has(c)).sort((x, y) => x - y);
  return { could, named };
}

/** a stretch of the sentence that cuts no number: some place it stands where the character before it and the character
 * after it are neither digits nor a dot between digits (`7-160` cuts `157-160`) */
export function stretchOf(sentence: string, stretch: string): boolean {
  const digit = (ch: string | undefined) => ch !== undefined && ch >= '0' && ch <= '9';
  for (let i = sentence.indexOf(stretch); i >= 0; i = sentence.indexOf(stretch, i + 1)) {
    const j = i + stretch.length;
    const before = sentence[i - 1], after = sentence[j];
    const cutBefore = digit(before) || (before === '.' && digit(sentence[i - 2]) && digit(sentence[i]));
    const cutAfter = digit(after) || (after === '.' && digit(sentence[j - 1]) && digit(sentence[j + 1]));
    if (!cutBefore && !cutAfter) return true;
  }
  return false;
}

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

/** one row of a list: every field of the contract, each held to the column it lands in */
function rowFailures(row: unknown, n: number, list: PacketList): string[] {
  const at = `row ${n}`;
  if (!isObj(row)) return [`${at} is not an object: write each row as { chapter, extent, pages_from, pages_to, reshown, first_episode, work, volume, note, read_from }`];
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
  if (row.extent === 'whole' && (row.pages_from != null || row.pages_to != null)) out.push(`${me}: a row with pages is not whole; give the extent that says how much (partially_adapted, few_pages, shortened, moved_scene)`);
  if (typeof row.reshown !== 'boolean') out.push(`${me}: reshown must be true or false`);
  if (!nullOr(row.first_episode, (x) => isWhole(x, 0))) out.push(`${me}: first_episode must be a whole episode number from 0 up, below ${BELOW}, or null`);
  else if (row.first_episode !== null && row.reshown !== true) out.push(`${me}: first_episode is set but reshown is not true; a first episode is named only for a chapter shown again`);
  else if (isInt(row.first_episode) && row.first_episode >= list.episode) out.push(`${me}: first_episode ${row.first_episode} is not before this episode (${list.episode}); it names an earlier episode, 0 to ${list.episode - 1}`);
  if (!nullOr(row.work, text)) out.push(`${me}: work must be the other work's name, or null for the series' own source (never an empty string)`);
  if (c !== null && !nullOr(v, (x) => isWhole(x, 0))) out.push(`${me}: volume must be a whole number below ${BELOW}, or null`);
  if (!nullOr(row.note, text)) out.push(`${me}: note must be words or null (never an empty string)`);
  if (!text(row.read_from)) out.push(`${me}: read_from must be the stretch of the sentence the row was read from`);
  else if (!list.sentence.includes(row.read_from)) out.push(`${me}: read_from ${JSON.stringify(row.read_from)} is not a stretch of the sentence; copy it from the sentence exactly`);
  else if (!stretchOf(list.sentence, row.read_from)) out.push(`${me}: read_from ${JSON.stringify(row.read_from)} cuts a number of the sentence; start and end it on whole numbers`);
  else if (isNum(c) && !couldName(row.read_from).could(c)) out.push(`${me}: read_from ${JSON.stringify(row.read_from)} does not name chapter ${c}; it is the stretch that names the chapter, the number itself or a span that holds it (a page span names no chapter)`);
  else if (c === null && isInt(v) && !volumesWritten(row.read_from).has(v)) out.push(`${me}: read_from ${JSON.stringify(row.read_from)} does not hold volume ${v} after a volume word; it is the stretch that writes the volume`);
  if (isNum(c) && !couldName(list.sentence).could(c)) {
    out.push(Number.isInteger(c)
      ? `${me}: the sentence does not name chapter ${c}; a row holds only a chapter its words name (a page span names no chapter)`
      : `${me}: the sentence does not write ${c} out; a chapter that is not a whole number is only one the sentence writes`);
  }
  return out;
}

/** one list of the reading, against the packet's list */
function listFailures(answer: Record<string, unknown>, list: PacketList): string[] {
  const out: string[] = extraFields(answer, LIST_FIELDS, 'the list');
  if (answer.sentence !== list.sentence) out.push(`sentence differs from the packet's; copy it character for character: ${JSON.stringify(list.sentence)}`);
  const outcome = answer.outcome;
  if (!(READING_OUTCOMES as readonly unknown[]).includes(outcome)) out.push(`outcome ${JSON.stringify(outcome)} is not one of ${READING_OUTCOMES.join(', ')}`);
  if (!Array.isArray(answer.rows)) out.push('rows must be a list (empty for needs_research)');
  if (!Array.isArray(answer.left_out)) out.push('left_out must be a list (empty when the sentence mentions no chapter the episode leaves out)');
  if (!nullOr(answer.remark, (x) => typeof x === 'string')) out.push('remark must be words or null');
  const rows: unknown[] = Array.isArray(answer.rows) ? answer.rows : [];
  const leftOut: unknown[] = Array.isArray(answer.left_out) ? answer.left_out : [];
  if (outcome === 'needs_research') {
    if (rows.length) out.push('needs_research carries no rows; either answer with rows (outcome rows) or leave rows empty');
    if (!text(answer.question)) out.push('needs_research needs a question: what the words do not settle');
    return out;
  }
  if (outcome !== 'rows') return out;
  if (!rows.length) { out.push('outcome rows needs at least one row; a list its words do not settle is needs_research with a question'); return out; }
  if (answer.question !== null && answer.question !== undefined) out.push('a list answered with rows has no question (null); if a question remains, answer needs_research instead');
  rows.forEach((r, k) => out.push(...rowFailures(r, k + 1, list)));
  const { could, named } = couldName(list.sentence);
  const asRows = rows.filter(isObj);
  const rowChapters = new Set(asRows.map((r) => r.chapter).filter(isNum));
  const leftChapters = new Set<number>();
  leftOut.forEach((x, k) => {
    if (!isObj(x) || !isNum(x.chapter)) { out.push(`left_out ${k + 1}: write it as { "chapter": <number>, "why": "<words>" }, with "work" where it is another work's chapter`); return; }
    const where = `left_out chapter ${x.chapter}`;
    out.push(...extraFields(x, LEFT_OUT_FIELDS, where));
    if (!text(x.why)) out.push(`${where}: say why the episode leaves it out`);
    if (x.work !== undefined && !nullOr(x.work, text)) out.push(`${where}: work must be the other work's name, or left out for the series' own source`);
    if (!could(x.chapter)) out.push(`${where}: the sentence does not name it; left_out holds only a chapter the sentence mentions`);
    const work = x.work ?? null;
    if (asRows.some((r) => r.chapter === x.chapter && (r.work ?? null) === work)) out.push(`chapter ${x.chapter}${work === null ? '' : ` of ${work}`} is both a row and left out; it is one or the other`);
    leftChapters.add(x.chapter);
  });
  // a row counted in volumes answers its volume's number: the greedy reading sets aside only `vol` and `volume` (and a
  // touching `v`), so `Volumes 2-3` is named there as chapters 2 and 3, and the volume rows for 2 and 3 answer them
  const rowVolumes = new Set(asRows.filter((r) => r.chapter === null).map((r) => r.volume).filter(isInt));
  const missing = named.filter((c) => !rowChapters.has(c) && !leftChapters.has(c) && !rowVolumes.has(c));
  if (missing.length) out.push(`the sentence names ${missing.join(', ')}, neither a row nor left out; make each a row, or put it in left_out with a why (a page count, a season, an episode: say so)`);
  // the same chapter twice: only where the two rows differ in pages, extent, reshown, first_episode or work
  const seen = new Map<string, number>();
  rows.forEach((r, k) => {
    if (!isObj(r) || !(isNum(r.chapter) || r.chapter === null)) return;
    const unit = r.chapter === null ? ['volume', r.volume ?? null] : ['chapter', r.chapter];
    const key = JSON.stringify([r.work ?? null, ...unit, r.pages_from ?? null, r.pages_to ?? null, r.extent, r.reshown, r.first_episode ?? null]);
    const first = seen.get(key);
    if (first !== undefined) out.push(`rows ${first} and ${k + 1} are ${unit.join(' ')} twice with the same pages, extent, reshown, first_episode and work; merge them, or write what tells them apart`);
    else seen.set(key, k + 1);
  });
  return out;
}

/** a reading held to its packet: every list of the packet answered once and no other, each by the contract */
export function checkReading(packet: Packet, reading: unknown): ReadingCheck {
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
    lists[i].failures.push(...listFailures(a, packet.lists[i]));
  });
  packet.lists.forEach((l, i) => { if (!answered.has(l.episode)) lists[i].failures.push(`episode ${l.episode} is not answered; every list of the packet is answered once`); });
  return done();
}

/** a reading's file as the script found it: its JSON, or why it could not be read */
export type ReadingFile = { series_id: string; path: string; json?: unknown; error?: string };

/** the script's lines: one a list (`ok` or `FAIL`), one a reading-wide failure, then the count; ok only when nothing
 * failed. Every packet needs a reading and every reading a packet, within `only` when it is given */
export function checkFolders(packets: Packet[], readings: ReadingFile[], only?: ReadonlySet<string>): { lines: string[]; ok: boolean } {
  const lines: string[] = [];
  let ok = true, good = 0, bad = 0;
  const inScope = (id: string) => !only || only.has(id);
  const byId = new Map(readings.filter((r) => inScope(r.series_id)).map((r) => [r.series_id, r]));
  const packetIds = new Set(packets.map((p) => p.series_id));
  for (const p of packets.filter((x) => inScope(x.series_id))) {
    const r = byId.get(p.series_id);
    if (!r) { ok = false; bad += p.lists.length; lines.push(`FAIL ${p.series_id}: no reading (${p.lists.length} lists)`); continue; }
    if (r.error !== undefined) { ok = false; bad += p.lists.length; lines.push(`FAIL ${p.series_id}: ${r.path} cannot be read: ${r.error}`); continue; }
    const c = checkReading(p, r.json);
    for (const f of c.failures) { ok = false; lines.push(`FAIL ${p.series_id}: ${f}`); }
    for (const l of c.lists) {
      const where = `${p.series_id} ep ${l.episode ?? '?'}`;
      if (l.failures.length) { ok = false; bad++; lines.push(`FAIL ${where}: ${l.failures.join('; ')}`); } else { good++; lines.push(`ok   ${where}`); }
    }
  }
  for (const r of byId.values()) if (!packetIds.has(r.series_id)) { ok = false; lines.push(`FAIL ${r.series_id}: ${r.path} has no packet`); }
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
  /** one a list answered with rows, in the packet's order: a position's rows, written whole */
  lists: { series_id: string; episode: number; rows: ReadingStoredRow[] }[];
  needsResearch: { episode: number; question: string }[];
};

/** a checked reading and its packet → the stored rows. Refused (thrown) on a reading the check fails, and on a list
 * whose position's writer is not one of the table's words. `verdict` is the reading's file, as the caller names it */
export function rowsFromReading(packet: Packet, reading: Reading, verdict: string): ReadingRows {
  const c = checkReading(packet, reading);
  if (!c.ok) throw new Error(`the reading of ${packet.series_id} fails its check; run check-episode-chapter-readings.ts and fix it first`);
  if (!text(verdict)) throw new Error('a reading\'s rows name the reading\'s file as their verdict');
  const answers = new Map(reading.lists.map((l) => [l.episode, l]));
  const out: ReadingRows = { lists: [], needsResearch: [] };
  for (const list of packet.lists) {
    const a = answers.get(list.episode)!;
    if (a.outcome === 'needs_research') { out.needsResearch.push({ episode: list.episode, question: a.question! }); continue; }
    if (!isEpisodeChapterWriter(list.writer)) throw new Error(`${packet.series_id} ep ${list.episode}: its position's writer ${JSON.stringify(list.writer)} is not one of the table's words`);
    const own = WRITER_PROVENANCE[list.writer];
    out.lists.push({
      series_id: packet.series_id,
      episode: list.episode,
      rows: a.rows.map((r, k) => ({
        series_id: packet.series_id, episode: list.episode, watch_position: null, seq: k + 1,
        work: r.work, volume: r.volume, chapter: r.chapter, extent: r.extent, pages_from: r.pages_from, pages_to: r.pages_to,
        reshown: r.reshown, first_episode: r.first_episode, note: r.note,
        written_by: list.writer as EpisodeChapterWriter, source_kind: own.sourceKind, certainty: own.certainty, verdict,
      })),
    });
  }
  return out;
}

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

/** the reasons a list is read for: every wait reason of the converter but a list with no sentence (nothing to read)
 * and one whose source is not counted in chapters (it waits for RM80, my ruling on which work its numbers count in;
 * buildPackets leaves out every other list of such a series too) */
export const PACKET_REASONS: readonly WaitReason[] = WAIT_ORDER.filter((r) => r !== NO_SENTENCE && r !== WORK_NOT_STORED);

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
  const index: PacketIndex = { series: packets.length, lists: 0, by_reason: zero(), every_series: [], left_out_work_not_stored: leftOut };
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
  chapter: number;
  extent: EpisodeChapterExtent;
  pages_from: number | null;
  pages_to: number | null;
  reshown: boolean;
  first_episode: number | null;
  work: string | null;
  volume: number | null;
  note: string | null;
  /** the exact stretch of the sentence the row was read from */
  read_from: string;
};
export type ReadingList = {
  episode: number;
  /** the packet's sentence, character for character */
  sentence: string;
  outcome: ReadingOutcome;
  /** in the list's order: `seq` is made from it */
  rows: ReadingRow[];
  /** a chapter the sentence mentions that this episode does not adapt */
  left_out: { chapter: number; why: string }[];
  question: string | null;
  remark: string | null;
};
export type Reading = { series_id: string; lists: ReadingList[] };

// ————————————————————————————————— what a sentence could name

/** the chapters a sentence could name, the check's two sides. `could(c)`: chaptersNamedAnywhere of the sentence (the
 * converter's greedy reading, imported, never copied), together with every whole number inside a span the sentence
 * writes (`12-15`, with a hyphen, an en or an em dash: 12, 13, 14, 15) and every number with a decimal it writes out
 * (`34.5`). `named`: the numbers the sentence writes, and the whole numbers inside its spans, that the greedy reading
 * names: each must be a row or be left out with a why. So a page list the greedy reading sets aside (`p.10-19`) may be
 * read but need not be answered, and a number it names that is not a chapter (`last 5 pages`, `S1`) must be */
export function couldName(sentence: string): { could: (chapter: number) => boolean; named: number[] } {
  const greedy = chaptersNamedAnywhere(sentence);
  const written = new Set<number>(), inSpans = new Set<number>(), decimals = new Set<number>();
  for (const m of sentence.matchAll(/(\d+(?:\.\d+)?)(?:\s*[-–—]\s*(\d+(?:\.\d+)?))?/g)) {
    const ends = m[2] === undefined ? [m[1]] : [m[1], m[2]];
    for (const t of ends) { written.add(Number(t)); if (t.includes('.')) decimals.add(Number(t)); }
    if (m[2] !== undefined) {
      const a = Number(m[1]), b = Number(m[2]);
      for (let n = Math.ceil(a); n <= Math.floor(b); n++) inSpans.add(n);
    }
  }
  const named = [...new Set([...written, ...inSpans])].filter((c) => greedy.has(c)).sort((x, y) => x - y);
  return { could: (c) => greedy.has(c) || inSpans.has(c) || decimals.has(c), named };
}

// ————————————————————————————————— the check

export type ListCheck = { episode: number | null; failures: string[] };
/** `failures`: what is wrong with the reading as a whole; `lists`: one entry a list of the packet, then one a list the
 * packet does not hold */
export type ReadingCheck = { series_id: string; failures: string[]; lists: ListCheck[]; ok: boolean };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isInt = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const nullOr = (v: unknown, ok: (x: unknown) => boolean) => v === null || ok(v);
const text = (v: unknown): v is string => typeof v === 'string' && v.trim() !== '';

/** one row of a list: every field of the contract, each held to the column it lands in */
function rowFailures(row: unknown, n: number, list: PacketList): string[] {
  const at = `row ${n}`;
  if (!isObj(row)) return [`${at} is not an object: write each row as { chapter, extent, pages_from, pages_to, reshown, first_episode, work, volume, note, read_from }`];
  const out: string[] = [];
  const c = row.chapter;
  const me = isNum(c) ? `${at} (chapter ${c})` : at;
  if (!isNum(c)) out.push(`${at}: chapter must be a number (10.5 is allowed), not ${JSON.stringify(c)}`);
  if (!isEpisodeChapterExtent(row.extent)) out.push(`${me}: extent ${JSON.stringify(row.extent)} is not one of ${EPISODE_CHAPTER_EXTENTS.join(', ')}`);
  for (const k of ['pages_from', 'pages_to'] as const) {
    if (!nullOr(row[k], (x) => isInt(x) && x >= 1)) out.push(`${me}: ${k} must be a whole page number of 1 or more, or null, not ${JSON.stringify(row[k])}`);
  }
  if (isInt(row.pages_from) && isInt(row.pages_to) && row.pages_from >= 1 && row.pages_to >= 1 && row.pages_from > row.pages_to) out.push(`${me}: pages_from ${row.pages_from} is after pages_to ${row.pages_to}; write the pages in order`);
  if (typeof row.reshown !== 'boolean') out.push(`${me}: reshown must be true or false`);
  if (!nullOr(row.first_episode, isInt)) out.push(`${me}: first_episode must be a whole episode number or null`);
  else if (row.first_episode !== null && row.reshown !== true) out.push(`${me}: first_episode is set but reshown is not true; a first episode is named only for a chapter shown again`);
  else if (isInt(row.first_episode) && row.first_episode >= list.episode) out.push(`${me}: first_episode ${row.first_episode} is not before this episode (${list.episode}); it names the earlier episode that first showed the chapter`);
  if (!nullOr(row.work, text)) out.push(`${me}: work must be the other work's name, or null for the series' own source (never an empty string)`);
  if (!nullOr(row.volume, isInt)) out.push(`${me}: volume must be a whole number or null`);
  if (!nullOr(row.note, text)) out.push(`${me}: note must be words or null (never an empty string)`);
  if (!text(row.read_from)) out.push(`${me}: read_from must be the stretch of the sentence the row was read from`);
  else if (!list.sentence.includes(row.read_from)) out.push(`${me}: read_from ${JSON.stringify(row.read_from)} is not a stretch of the sentence; copy it from the sentence exactly`);
  if (isNum(c) && !couldName(list.sentence).could(c)) out.push(`${me}: the sentence does not write chapter ${c}; a row holds only a chapter its words name`);
  return out;
}

/** one list of the reading, against the packet's list */
function listFailures(answer: Record<string, unknown>, list: PacketList): string[] {
  const out: string[] = [];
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
  const rowChapters = new Set(rows.filter(isObj).map((r) => r.chapter).filter(isNum));
  const leftChapters = new Set<number>();
  leftOut.forEach((x, k) => {
    if (!isObj(x) || !isNum(x.chapter)) { out.push(`left_out ${k + 1}: write it as { "chapter": <number>, "why": "<words>" }`); return; }
    if (!text(x.why)) out.push(`left_out chapter ${x.chapter}: say why the episode leaves it out`);
    if (!could(x.chapter)) out.push(`left_out chapter ${x.chapter}: the sentence does not write it; left_out holds only a chapter the sentence mentions`);
    if (rowChapters.has(x.chapter)) out.push(`chapter ${x.chapter} is both a row and left out; it is one or the other`);
    leftChapters.add(x.chapter);
  });
  const missing = named.filter((c) => !rowChapters.has(c) && !leftChapters.has(c));
  if (missing.length) out.push(`the sentence names ${missing.join(', ')}, neither a row nor left out; make each a row, or put it in left_out with a why (a page count, a season, an episode: say so)`);
  // the same chapter twice: only where the two rows differ in pages, extent or reshown
  const seen = new Map<string, number>();
  rows.forEach((r, k) => {
    if (!isObj(r) || !isNum(r.chapter)) return;
    const key = JSON.stringify([r.work ?? null, r.chapter, r.pages_from ?? null, r.pages_to ?? null, r.extent, r.reshown]);
    const first = seen.get(key);
    if (first !== undefined) out.push(`rows ${first} and ${k + 1} are chapter ${r.chapter} twice with the same pages, extent and reshown; merge them, or write the pages that tell them apart`);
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
  if (reading.series_id !== packet.series_id) failures.push(`series_id ${JSON.stringify(reading.series_id)} is not the packet's ${JSON.stringify(packet.series_id)}`);
  if (!Array.isArray(reading.lists)) { failures.push('lists must be a list, one answer a list of the packet'); return done(); }
  const answered = new Set<number>();
  reading.lists.forEach((a: unknown, k: number) => {
    const ep = isObj(a) ? a.episode : undefined;
    const i = isInt(ep) ? of.get(ep) : undefined;
    if (!isObj(a) || !isInt(ep)) { lists.push({ episode: null, failures: [`answer ${k + 1} has no episode number; each answer names the episode of a list in the packet`] }); return; }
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
  chapter: number;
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

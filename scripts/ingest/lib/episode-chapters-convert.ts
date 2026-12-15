// RM78 step 2 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md): the plain entries of today's
// sentences (chapter_anchors.chapters_adapted) turned into episode_chapters rows. Pure: one series' positions in,
// the rows and every thing left out (with its reason) out; scripts/ingest/convert-episode-chapters.ts reads and
// writes (P2). The sentence is split by the one splitter today's readers use, lib/sliver.ts#allSegments (a comma or a
// semicolon outside parentheses, or a spaced dot); nothing here splits it a third way.
//
//   a plain entry is a bare chapter (`3`, `10.5`) or a range of whole chapters (`12-13`): one row a chapter, `whole`
//   a worded entry (`25 (tail pages)`, `1-16 (Level Upper main story)`) is never read here: it is left out for step 3,
//     and the places in its list its chapters will take are kept, so every row's seq is final
//   a list holding an entry whose chapters cannot be counted (prose, a volume, a word before the number, a range with
//     a decimal end) is left out whole: the later rows' places could not be known
//   a chapter two positions both list plainly: sharedChapter (below), the session's rule by principle
//   never a made-up number (P6): a chapter the column cannot hold exactly leaves its list out
import { allSegments } from './sliver';
import {
  WRITER_PROVENANCE,
  isEpisodeChapterWriter,
  type EpisodeChapterCertainty,
  type EpisodeChapterExtent,
  type EpisodeChapterSourceKind,
  type EpisodeChapterWriter,
} from './episode-chapters';

/** one position as chapter_anchors stores it: what the converter reads */
export type ConvertPosition = { episode: number; chapters_adapted: string | null; source: string };

/** one row of episode_chapters, every column but the key and the times */
export type EpisodeChapterRow = {
  series_id: string;
  episode: number;
  watch_position: null;
  seq: number;
  work: null;
  volume: null;
  chapter: number;
  extent: EpisodeChapterExtent;
  pages_from: null;
  pages_to: null;
  reshown: false;
  first_episode: null;
  note: null;
  written_by: EpisodeChapterWriter;
  source_kind: EpisodeChapterSourceKind | null;
  certainty: EpisodeChapterCertainty;
  verdict: null;
};

/** why a list, an entry or a row was left out */
export const LIST_REASONS = {
  no_sentence: 'no sentence',
  unknown_writer: 'a writer outside the table’s words',
  no_span: 'an entry whose chapters cannot be counted',
  decimal_range: 'a range with a decimal end',
  backward_range: 'a range that runs backward',
  wide_range: 'a range of more than 400 chapters',
  inexact: 'a chapter the column cannot hold exactly',
} as const;
export const ENTRY_REASONS = {
  worded: 'worded: read in step 3',
  in_list: 'its list was left out',
} as const;
export const ROW_REASONS = {
  apart: 'listed by two episodes apart',
  twice: 'listed twice by one episode',
} as const;
export type ListReason = keyof typeof LIST_REASONS;
export type EntryReason = keyof typeof ENTRY_REASONS;
export type RowReason = keyof typeof ROW_REASONS;

export type ListOutcome = {
  episode: number;
  sentence: string | null;
  /** null: converted (its plain entries' rows written, its worded entries kept for step 3) */
  leftOut: ListReason | null;
  /** the entry that left the list out, where one did */
  culprit: string | null;
  entries: EntryOutcome[];
};
export type EntryOutcome = {
  entry: string;
  /** plain: a bare chapter or a range; worded: a chapter span and words; neither: left its list out */
  shape: 'plain' | 'worded' | 'other';
  /** the chapters it names, where they can be counted */
  chapters: number[];
  /** the places in the episode's list its chapters take */
  seqs: number[];
  leftOut: EntryReason | null;
};
export type HeldRow = { episode: number; chapter: number; seq: number; entry: string; reason: RowReason; with: number[] };

export type SeriesConversion = {
  seriesId: string;
  lists: ListOutcome[];
  rows: EpisodeChapterRow[];
  held: HeldRow[];
};

const NUM = String.raw`\d+(?:\.\d+)?`;
const BARE = new RegExp(`^(${NUM})$`);
const RANGE = new RegExp(`^(${NUM})\\s*[-–]\\s*(${NUM})$`);
/** a chapter span and its words in parentheses, nothing after them: `25 (tail pages)`, `47-49 (to p 7 of 49)` */
const WORDED = new RegExp(`^(${NUM})(?:\\s*[-–]\\s*(${NUM}))?\\s*\\([^()]*\\)$`);
const WIDEST = 400; // as coverage.ts#spanContributions: a range wider than this is no list's

/** the number as written, if a JS number (and so the numeric column, through the client) holds it exactly */
export function exactChapter(text: string): number | null {
  const n = Number(text);
  if (!Number.isFinite(n)) return null;
  const canon = text.replace(/^0+(?=\d)/, '').replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
  return String(n) === canon ? n : null;
}

type Span = { ok: true; chapters: number[] } | { ok: false; reason: ListReason };
function spanOf(a: string, b: string | undefined): Span {
  const x = exactChapter(a), y = b === undefined ? x : exactChapter(b);
  if (x === null || y === null) return { ok: false, reason: 'inexact' };
  if (b === undefined) return { ok: true, chapters: [x] };
  if (!Number.isInteger(x) || !Number.isInteger(y)) return { ok: false, reason: 'decimal_range' };
  if (y < x) return { ok: false, reason: 'backward_range' };
  if (y - x >= WIDEST) return { ok: false, reason: 'wide_range' };
  return { ok: true, chapters: Array.from({ length: y - x + 1 }, (_, i) => x + i) };
}

/** one entry: plain, worded with a span that can be counted, or neither (which leaves its list out) */
export function readEntry(entry: string): { shape: EntryOutcome['shape']; span: Span } {
  const bare = entry.match(BARE);
  if (bare) return { shape: 'plain', span: spanOf(bare[1], undefined) };
  const range = entry.match(RANGE);
  if (range) return { shape: 'plain', span: spanOf(range[1], range[2]) };
  const worded = entry.match(WORDED);
  if (worded) return { shape: 'worded', span: spanOf(worded[1], worded[2]) };
  return { shape: 'other', span: { ok: false, reason: 'no_span' } };
}

/** one list: its entries, their places, and whether it converts */
export function readList(episode: number, sentence: string | null, writer: string): ListOutcome {
  const entries = allSegments(sentence);
  const blank = (leftOut: ListReason, culprit: string | null): ListOutcome => ({
    episode,
    sentence,
    leftOut,
    culprit,
    entries: entries.map((entry) => ({ entry, shape: readEntry(entry).shape, chapters: [], seqs: [], leftOut: 'in_list' })),
  });
  if (!entries.length) return blank('no_sentence', null);
  if (!isEpisodeChapterWriter(writer)) return blank('unknown_writer', null);
  const out: EntryOutcome[] = [];
  let seq = 0;
  for (const entry of entries) {
    const { shape, span } = readEntry(entry);
    if ('reason' in span) return blank(span.reason, entry);
    const seqs = span.chapters.map(() => ++seq);
    out.push({ entry, shape, chapters: span.chapters, seqs, leftOut: shape === 'plain' ? null : 'worded' });
  }
  return { episode, sentence, leftOut: null, culprit: null, entries: out };
}

/** one plain listing of a chapter: the position's place in the series' order, and which row it is */
export type Listing = { place: number; episode: number; chapter: number; seq: number };
/** what the shared-chapter rule makes of a listing: kept whole, a part, or held with its reason */
export type SharedVerdict = { extent: 'whole' } | { extent: 'partially_adapted' } | { held: RowReason; with: number[] };

/** THE SHARED-CHAPTER RULE (the session's, by principle; RM78 DESIGN §3, mine to reverse). A chapter that the plain
 * entries of two or more positions list:
 *   each position lists it once and the positions follow one another (the filler guide's `11-12` then `12-13`): every
 *     listing is `partially_adapted`, worked out. Today's reading says the same: the first episode's stored continue
 *     point is "partially adapted" on that chapter (C1)
 *   the positions do not follow one another: none is written; each is held as "listed by two episodes apart", for a
 *     reading in step 3
 *   one position lists it twice: none is written; each is held as "listed twice by one episode"
 * `place` is the position's index in the series' positions in episode order, every position counted (one with no
 * sentence too), so "follow one another" means no position stands between them. A chapter one position lists is
 * kept whole. Kept alone, so it can be changed alone. */
export function sharedChapter(listings: Listing[]): Map<Listing, SharedVerdict> {
  const out = new Map<Listing, SharedVerdict>();
  const byChapter = new Map<number, Listing[]>();
  for (const l of listings) byChapter.set(l.chapter, [...(byChapter.get(l.chapter) ?? []), l]);
  for (const group of byChapter.values()) {
    if (group.length === 1) { out.set(group[0], { extent: 'whole' }); continue; }
    const places = group.map((l) => l.place).sort((a, b) => a - b);
    const episodes = [...new Set(group.map((l) => l.episode))].sort((a, b) => a - b);
    const twice = new Set(places).size < places.length;
    const consecutive = places.every((p, i) => i === 0 || p === places[i - 1] + 1);
    for (const l of group) {
      const others = episodes.filter((e) => e !== l.episode);
      out.set(l, twice ? { held: 'twice', with: others } : consecutive ? { extent: 'partially_adapted' } : { held: 'apart', with: others });
    }
  }
  return out;
}

/** all of one series' positions → its rows, its lists, and every row held */
export function convertSeries(seriesId: string, positions: ConvertPosition[]): SeriesConversion {
  const ordered = [...positions].sort((a, b) => a.episode - b.episode);
  const lists = ordered.map((p) => readList(p.episode, p.chapters_adapted, p.source));
  // every plain listing of the series, its list converted or not: a plain entry is one whatever its neighbors say
  const listings: { l: Listing; entry: string; converted: boolean }[] = [];
  lists.forEach((list, place) => {
    const plain = list.leftOut === null
      ? list.entries.filter((e) => e.shape === 'plain').map((e) => ({ entry: e.entry, chapters: e.chapters, seqs: e.seqs }))
      : list.entries.filter((e) => e.shape === 'plain').flatMap((e) => {
          const span = readEntry(e.entry).span;
          return 'chapters' in span ? [{ entry: e.entry, chapters: span.chapters, seqs: span.chapters.map(() => 0) }] : [];
        });
    for (const e of plain) e.chapters.forEach((chapter, i) => listings.push({ l: { place, episode: list.episode, chapter, seq: e.seqs[i] }, entry: e.entry, converted: list.leftOut === null }));
  });
  const verdicts = sharedChapter(listings.map((x) => x.l));
  const rows: EpisodeChapterRow[] = [];
  const held: HeldRow[] = [];
  const writerOf = new Map(ordered.map((p) => [p.episode, p.source]));
  for (const { l, entry, converted } of listings) {
    if (!converted) continue;
    const v = verdicts.get(l)!;
    if ('held' in v) { held.push({ episode: l.episode, chapter: l.chapter, seq: l.seq, entry, reason: v.held, with: v.with }); continue; }
    const writer = writerOf.get(l.episode) as EpisodeChapterWriter; // a converted list's writer is in the words (readList)
    const own = WRITER_PROVENANCE[writer];
    rows.push({
      series_id: seriesId,
      episode: l.episode,
      watch_position: null,
      seq: l.seq,
      work: null,
      volume: null,
      chapter: l.chapter,
      extent: v.extent,
      pages_from: null,
      pages_to: null,
      reshown: false,
      first_episode: null,
      note: null,
      written_by: writer,
      source_kind: own.sourceKind,
      certainty: v.extent === 'partially_adapted' ? 'worked_out' : own.certainty,
      verdict: null,
    });
  }
  rows.sort((a, b) => a.episode - b.episode || a.seq - b.seq);
  held.sort((a, b) => a.episode - b.episode || a.seq - b.seq);
  return { seriesId, lists, rows, held };
}

/** the dry run's counts, and the same totals a second way, so a miscount shows */
export type Tally = {
  lists: { read: number; converted: number; leftOut: Record<ListReason, number> };
  entries: { read: number; plain: number; worded: number; other: number; written: number; writtenInPart: number; heldWhole: number; worded_kept: number; inLeftOutList: number };
  chapters: { plainInConverted: number; written: number; held: Record<RowReason, number> };
  rows: { total: number; byExtent: Record<string, number>; byWriter: Record<string, number>; byCertainty: Record<string, number> };
  shared: { consecutive: number; apart: number; twice: number };
  /** every identity the counts must keep; a false one is a miscount */
  checks: { name: string; ok: boolean; left: number; right: number }[];
};

const bump = (m: Record<string, number>, k: string) => { m[k] = (m[k] ?? 0) + 1; };

export function tally(all: SeriesConversion[]): Tally {
  const t: Tally = {
    lists: { read: 0, converted: 0, leftOut: Object.fromEntries(Object.keys(LIST_REASONS).map((k) => [k, 0])) as Record<ListReason, number> },
    entries: { read: 0, plain: 0, worded: 0, other: 0, written: 0, writtenInPart: 0, heldWhole: 0, worded_kept: 0, inLeftOutList: 0 },
    chapters: { plainInConverted: 0, written: 0, held: { apart: 0, twice: 0 } },
    rows: { total: 0, byExtent: {}, byWriter: {}, byCertainty: {} },
    shared: { consecutive: 0, apart: 0, twice: 0 },
    checks: [],
  };
  for (const s of all) {
    const rowsAt = new Set(s.rows.map((r) => `${r.episode}:${r.seq}`));
    for (const list of s.lists) {
      t.lists.read++;
      if (list.leftOut) t.lists.leftOut[list.leftOut]++; else t.lists.converted++;
      for (const e of list.entries) {
        t.entries.read++;
        t.entries[e.shape]++;
        if (list.leftOut) { t.entries.inLeftOutList++; continue; }
        if (e.shape === 'worded') { t.entries.worded_kept++; continue; }
        t.chapters.plainInConverted += e.seqs.length;
        const written = e.seqs.filter((q) => rowsAt.has(`${list.episode}:${q}`)).length;
        if (written === e.seqs.length) t.entries.written++;
        else if (written > 0) t.entries.writtenInPart++;
        else t.entries.heldWhole++;
      }
    }
    for (const r of s.rows) {
      t.rows.total++;
      bump(t.rows.byExtent, r.extent);
      bump(t.rows.byWriter, r.written_by);
      bump(t.rows.byCertainty, r.certainty);
      if (r.extent === 'partially_adapted') t.shared.consecutive++;
    }
    for (const h of s.held) { t.chapters.held[h.reason]++; t.shared[h.reason]++; }
  }
  t.chapters.written = t.rows.total;
  const sum = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);
  const e = t.entries;
  t.checks = [
    { name: 'lists read = converted + left out', left: t.lists.read, right: t.lists.converted + sum(t.lists.leftOut) },
    { name: 'entries read = plain + worded + other', left: e.read, right: e.plain + e.worded + e.other },
    { name: 'entries read = written + written in part + held whole + worded kept + in a left-out list', left: e.read, right: e.written + e.writtenInPart + e.heldWhole + e.worded_kept + e.inLeftOutList },
    { name: 'chapters of plain entries in converted lists = rows + held', left: t.chapters.plainInConverted, right: t.rows.total + sum(t.chapters.held) },
    { name: 'rows = rows by extent', left: t.rows.total, right: sum(t.rows.byExtent) },
    { name: 'rows = rows by writer', left: t.rows.total, right: sum(t.rows.byWriter) },
    { name: 'rows = rows by certainty', left: t.rows.total, right: sum(t.rows.byCertainty) },
  ].map((c) => ({ ...c, ok: c.left === c.right }));
  return t;
}

/** a row as the dry run prints it: `#2 12 whole` or `#2 12 partially_adapted (worked_out)` */
export const rowText = (r: EpisodeChapterRow): string => `#${r.seq} ${r.chapter} ${r.extent}${r.certainty === 'worked_out' ? ' (worked_out)' : ''}`;

/** the classes the dry run shows examples of: a list's own class, and one for each kind of row it holds */
export function classesOf(list: ListOutcome, rows: EpisodeChapterRow[], held: HeldRow[]): string[] {
  if (list.leftOut) return [`left out: ${LIST_REASONS[list.leftOut]}`];
  const out: string[] = [];
  if (rows.length && rows.every((r) => r.extent === 'whole') && !held.length && list.entries.every((e) => e.shape === 'plain')) out.push('converted: every entry plain, every row whole');
  if (list.entries.some((e) => e.shape === 'worded')) out.push('converted: a worded entry kept for step 3');
  if (rows.some((r) => r.extent === 'partially_adapted')) out.push('two positions in a row list a chapter: partially_adapted');
  for (const reason of new Set(held.map((h) => h.reason))) out.push(`row held: ${ROW_REASONS[reason]}`);
  if (!out.length) out.push('converted: other');
  return out;
}

/** one example as the dry run prints it: "series, episode: the sentence → the rows" */
export function exampleText(seriesId: string, list: ListOutcome, rows: EpisodeChapterRow[], held: HeldRow[]): string {
  const parts = [
    ...rows.map(rowText),
    ...list.entries.filter((e) => e.leftOut === 'worded').map((e) => `#${e.seqs.join(',')} kept for step 3: ${e.entry}`),
    ...held.map((h) => `#${h.seq} ${h.chapter} held: ${ROW_REASONS[h.reason]} (also ep ${h.with.join(', ')})`),
  ];
  const tail = list.leftOut ? `nothing (${LIST_REASONS[list.leftOut]}${list.culprit ? `: ${list.culprit}` : ''})` : parts.join(' · ') || 'nothing';
  return `${seriesId}, ${list.episode}: ${list.sentence ?? 'null'} → ${tail}`;
}

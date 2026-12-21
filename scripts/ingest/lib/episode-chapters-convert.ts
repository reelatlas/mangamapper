// RM78 step 2 (my yes of 2026-12-15 on docs/restructure/2026-12-14-rm78/DESIGN.md; round 2 of 2026-12-15): the plain
// lists of today's sentences (chapter_anchors.chapters_adapted) turned into episode_chapters rows. Pure: one series'
// positions and facts in, each list converted whole or waiting whole for step 3 with ONE reason; the script
// scripts/ingest/convert-episode-chapters.ts reads and writes (P2). The sentence is split by the one splitter today's
// readers use, lib/list-segments.ts#allSegments; nothing here splits it a third way.
//
// A LIST IS WRITTEN WHOLE, OR IT WAITS WHOLE. A worded entry can become more or fewer rows than its span (a chapter in
// two stretches of pages is two rows), so no place in a list can be kept for it; step 2 writes only the lists whose
// every row is certain. A list waits for the first of these that applies (WAIT_ORDER):
//   no sentence; a writer outside the table's words
//   1a a worded entry; an entry whose chapters cannot be counted
//   1b a number written oddly: a leading zero (`044`), a trailing zero after a dot (`12.50`), a thousands comma of any
//      shape outside parentheses (`1,044`, `1,144`), or a character outside digits, one dot, one hyphen and spaces (an
//      en or em dash, a non-breaking space inside an entry, a full-width digit). A space of any kind at an entry's
//      edge is trimmed by the splitter, and the entry reads plain. Never a zero stripped to make a number (P6)
//   1c the series' source is not counted in chapters (its kind's unit is not `chapter`; a manhwa converts): which work its numbers count in is not
//      stored yet, pending my ruling on that shape
//   1d a chapter outside the position's own START to END (a null START: no lower bound)
//   1e a chapter listed twice in the list
//   1f a chapter another position of the series also lists (a plain entry, or a worded entry's span), unless it is
//      the boundary case (boundaryChapters)
//   its neighbor cannot be counted: the previous or the next position with a sentence, only filler between, holds ANY entry whose chapters cannot be read (one that cannot be counted, one written oddly, a worded
//      entry whose span cannot be read), whatever its own reason, so a chapter it shares with this list could not be
//      seen (rounds 3 and 4). A worded neighbor whose span reads needs no such rule: 1f reads its span
import { allSegments } from './list-segments';
import { WIDEST_RANGE } from './coverage';
import { sourceKindOf } from './rulings/source-kinds';
import {
  WRITER_PROVENANCE,
  isEpisodeChapterWriter,
  isResearchWriter,
  type EpisodeChapterCertainty,
  type EpisodeChapterExtent,
  type EpisodeChapterSourceKind,
  type EpisodeChapterWriter,
} from './episode-chapters';

/** one position as chapter_anchors stores it: what the converter reads */
export type ConvertPosition = {
  episode: number;
  chapters_adapted: string | null;
  source: string;
  /** START (chapter_anchors.start_chapter); null = no lower bound */
  start_chapter: number | null;
  /** END (chapter_anchors.chapter); null = no upper bound */
  chapter: number | null;
};

/** what the converter needs to know of the series beyond its positions */
export type SeriesFacts = {
  /** the series' source kind's unit is not `chapter` (a novel, or a kind with no instrument): which work its numbers
   * count in is not stored yet */
  workNotStored: boolean;
  /** every episode of the series by number, its type (episodes.type: canon, mixed, filler) */
  episodeTypes: ReadonlyMap<number, string>;
};

/** the source is not counted in chapters: its kind's unit is not `chapter` (a manhwa, a manhua, a webtoon convert) (lib/rulings/source-kinds.ts). Decided from the kind
 * alone: Re:Zero counts in the novel's volumes, Slime in its manga's chapters, The Apothecary Diaries with no manga
 * attached, and no stored fact says which work a series' numbers count in, so an empty `work` would say something
 * false (RM78 round 3, 2026-12-15; the shape is mine to rule). An unknown kind waits too */
export const workNotStored = (sourceType: string | null | undefined): boolean => sourceKindOf(sourceType)?.unit !== 'chapter';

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
  story_weight: null;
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

/** why a list waits, in the order they are tried: the first that applies is its one reason */
export const NO_SENTENCE = 'no_sentence';
export const UNKNOWN_WRITER = 'unknown_writer';
export const WORDED_ENTRY = 'worded_entry'; // 1a
export const UNCOUNTABLE_ENTRY = 'uncountable_entry'; // 1a
export const ODD_NUMBER = 'odd_number'; // 1b
export const WORK_NOT_STORED = 'work_not_stored'; // 1c
export const OUTSIDE_START_END = 'outside_start_end'; // 1d
export const LISTED_TWICE = 'listed_twice'; // 1e
export const SHARED_CHAPTER = 'shared_chapter'; // 1f
export const NEIGHBOR_UNCOUNTABLE = 'neighbor_uncountable'; // round 3
export const WAIT_ORDER = [NO_SENTENCE, UNKNOWN_WRITER, WORDED_ENTRY, UNCOUNTABLE_ENTRY, ODD_NUMBER, WORK_NOT_STORED, OUTSIDE_START_END, LISTED_TWICE, SHARED_CHAPTER, NEIGHBOR_UNCOUNTABLE] as const;
/** the reasons only the second round gives (RM78 step 3, RECORD.md rule 33: kept waiting for research) */
export const OVERLAP_THREE_OR_MORE = 'overlap_three_or_more';
export const STRAY_UNHELD = 'stray_unheld';
export const OUTSIDE_RESEARCHED_RANGE = 'outside_researched_range';
export const SECOND_ROUND_WAITS = [OVERLAP_THREE_OR_MORE, STRAY_UNHELD, OUTSIDE_RESEARCHED_RANGE] as const;
/** every reason a list can wait for, the first round's in their order, then the second round's */
export const WAIT_REASONS = [...WAIT_ORDER, ...SECOND_ROUND_WAITS] as const;
export type WaitReason = (typeof WAIT_REASONS)[number];
/** the first round's reasons the second round reads again; every other reason stays as the first round gave it */
export const SECOND_ROUND_FROM: readonly WaitReason[] = [OUTSIDE_START_END, LISTED_TWICE, SHARED_CHAPTER];
export const WAIT_WORDS: Record<WaitReason, string> = {
  no_sentence: 'no sentence',
  unknown_writer: 'a writer outside the table’s words',
  worded_entry: 'a worded entry',
  uncountable_entry: 'an entry whose chapters cannot be counted',
  odd_number: 'a number written oddly',
  work_not_stored: 'the source is not counted in chapters: which work its numbers count in is not stored yet',
  outside_start_end: 'a chapter outside its START to END',
  listed_twice: 'a chapter listed twice',
  shared_chapter: 'a chapter another position also lists',
  neighbor_uncountable: 'its neighbor cannot be counted',
  overlap_three_or_more: 'two neighbors share three chapters or more',
  stray_unheld: 'a chapter below the previous position’s highest that no earlier position names',
  outside_researched_range: 'a chapter outside its researched START to END',
};

// ————————————————————————————————— one entry

const NUM = String.raw`\d+(?:\.\d+)?`;
/** plain: digits, one dot a number, one hyphen, ASCII spaces; nothing else */
const PLAIN = new RegExp(`^(${NUM})(?: *- *(${NUM}))?$`);
/** a chapter span and its words in one parenthesis, nothing after it: `25 (tail pages)`, `1-16 (Level Upper main story)` */
const WORDED = new RegExp(`^(${NUM})(?:\\s*[-–]\\s*(${NUM}))?\\s*\\([^()]*\\)$`);
/** made only of digits of any script, spaces of any kind, dashes of any kind and dots: a number, written oddly */
const NUMBERISH = /^[\p{Nd}\p{Zs}\p{Pd}.\s−]+$/u;
const LEADING_ZERO = /(?:^|[^\d.])0\d/;
const TRAILING_ZERO = /\.\d*0(?!\d)/;

/** the number as written, if it is written plainly and a JS number (so the numeric column) holds it exactly: no
 * leading zero is stripped and no trailing zero dropped to make one (P6) */
export function exactChapter(text: string): number | null {
  if (!/^\d+(?:\.\d+)?$/.test(text) || LEADING_ZERO.test(text) || TRAILING_ZERO.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) && String(n) === text ? n : null;
}

export type EntryRead =
  | { kind: 'plain'; chapters: number[] }
  | { kind: 'worded'; chapters: number[] | null }
  | { kind: 'uncountable'; why: string }
  | { kind: 'odd'; why: string };

function span(a: string, b: string | undefined): number[] | string {
  const x = exactChapter(a), y = b === undefined ? x : exactChapter(b);
  if (x === null || y === null) return 'a number the column cannot hold exactly';
  if (b === undefined) return [x];
  if (!Number.isInteger(x) || !Number.isInteger(y)) return 'a range with a decimal end';
  if (y < x) return 'a range that runs backward';
  // WIDEST_RANGE (coverage.ts) bounds the difference: `1-400` (400 chapters) is read, `1-401` (401 chapters) is not
  if (y - x >= WIDEST_RANGE) return `a range of more than ${WIDEST_RANGE} chapters`;
  return Array.from({ length: y - x + 1 }, (_, i) => x + i);
}

/** one entry: plain, worded, one whose chapters cannot be counted, or a number written oddly */
export function readEntry(entry: string): EntryRead {
  const plain = entry.match(PLAIN);
  if (plain) {
    if (LEADING_ZERO.test(entry)) return { kind: 'odd', why: 'a leading zero' };
    if (TRAILING_ZERO.test(entry)) return { kind: 'odd', why: 'a trailing zero after the dot' };
    const s = span(plain[1], plain[2]);
    return typeof s === 'string' ? { kind: 'uncountable', why: s } : { kind: 'plain', chapters: s };
  }
  const worded = entry.match(WORDED);
  if (worded) {
    const s = span(worded[1], worded[2]);
    return { kind: 'worded', chapters: typeof s === 'string' ? null : s };
  }
  if (NUMBERISH.test(entry)) return { kind: 'odd', why: 'a character outside digits, one dot, one hyphen and spaces' };
  return { kind: 'uncountable', why: 'no chapter span' };
}

// ————————————————————————————————— one series

export type ListOutcome = {
  episode: number;
  sentence: string | null;
  /** null: converted, its rows written; else the one reason it waits for step 3 */
  wait: WaitReason | null;
  /** the entry, chapter or neighbor that set the reason, as the dry run shows it */
  why: string | null;
  entries: { entry: string; read: EntryRead }[];
  /** the position's writer (chapter_anchors.source) */
  writer: string;
  /** the other positions that list its shared chapter: the 1f partners of a waiting list, or the boundary partners of a
   * converted one */
  partners: number[];
  /** a shared_chapter list held by the greedy reading alone (chaptersNamedAnywhere), and by no earlier rule */
  greedy?: true;
  /** set on a list the second round read again (it waited for a reason of SECOND_ROUND_FROM in the first) */
  second?: SecondRound;
};

/** the rules of RECORD.md's "The 603 plain lists" that size a chapter or free a list (27 to 31) */
export type SizingRule = 27 | 28 | 29 | 30 | 31;
/** one row the second round sized by a rule: its place, its chapter, the rule, and the position the rule paired it with */
export type SizedRow = { seq: number; chapter: number; rule: SizingRule; partner: number | null; gap?: true };
export type SecondRound = {
  /** the reason the first round gave */
  first: WaitReason;
  /** false: the second round left the first round's outcome as it was (its own sentence is not plain, or no rule yet
   * settles it); the list's `wait` and `why` are then the first round's */
  read: boolean;
  /** the rules that sized a row of it or freed it, in order (a converted list only) */
  rules: SizingRule[];
  /** each row a rule sized (a converted list only) */
  sized: SizedRow[];
};

export type SeriesConversion = { seriesId: string; lists: ListOutcome[]; rows: EpisodeChapterRow[] };

/** the words of a page, an episode or a volume marker, as one alternation; this reading's BEFORE and the readings'
 * MARKER (lib/episode-chapter-readings.ts) are both built from it */
export const MARKER_WORDS = String.raw`pp?|pages?|eps?|episodes?|vols?|volumes?`;
/** a page marker directly after a number: that number is a chapter, and it ends the page list (`158 p.1-3`) */
export const PAGE_NEXT = /^\s+(?:pp?|pages?)(?!\p{L})/iu;
/** a marker directly before a number (chaptersNamedAnywhere's reading): a marker is a marker only when no letter of any
 * script, no digit and no underscore stands directly before it */
const BEFORE = new RegExp(String.raw`(?:(?<![\p{L}0-9_])(?:${MARKER_WORDS})\.?\s*|(?<![\p{L}0-9_])vol-|(?<![\p{L}0-9_])v)$`, 'iu');

/** THE GREEDY READING (round 6, the session's rule; only ever holds, never writes): every chapter a sentence could be
 * naming, ANYWHERE in it: outside or inside parentheses and brackets, after words, with a letter suffix (`68a` names
 * 68), in a range with a hyphen, an en or an em dash (a range names every chapter from its lower end's integer part to
 * its upper end; one that runs backward names its two ends). A decimal names its value and its integer part (`56.5`
 * holds 56). Set aside, as surely not a chapter: either side of a fraction (`1/2`); a number directly after `p`, `pp`,
 * `page`, `pages`, `ep`, `eps`, `episode`, `episodes`, `vol`, `vols`, `volume`, `volumes` (each with or without a dot
 * and a space; `vols` and `volumes` since RM78 step 3, builder Y, decision 2: `10, Volumes 2-3` names 10 alone),
 * `vol-`, or a `v` touching it (`v1`); a number directly followed by `-koma`, `-page`, `-character`, `st`, `nd`, `rd`
 * or `th`. THE PAGE LIST (RM78 step 3, decision 1): inside a parenthesis, once a page marker (`p`, `pp`, `page`,
 * `pages`) has set a number aside, each number after it is a page too while only digits, hyphens, commas, spaces and
 * `~` stand between it and the number before; a letter or the closing parenthesis ends the list, so
 * `17 (p.1-2, 6-23, 33-37)` names 17 alone, and `212 (pp. 2-10 of 18)` still names 18. A number of the list that a page
 * marker directly follows is a chapter, and ends the list: `157 (p.18-20, 158 p.1-3)` names 157 and 158 (`157 (p.18-20,
 * 158)` names 157 alone: the rule's accepted risk). A marker of any kind is one only when no letter of any script, no
 * digit and no underscore stands directly before it. When unsure, it names: a held list is read by step 3.
 * `places` (RM78 step 3, builder Y, decision 1) is the same reading as a list: each thing it names, in the sentence's
 * order, with where it stands (`from` the index of its first character, `to` the index after its last): a number as
 * written (`56.5`, whose integer part `has` also holds), or a span with both ends as written (`10.5-12`). A span that
 * runs backward is its two numbers. `has` is unchanged by it */
export type NamedPlace =
  | { kind: 'number'; value: number; from: number; to: number }
  | { kind: 'span'; lo: number; hi: number; from: number; to: number };
export function chaptersNamedAnywhere(sentence: string | null): { has(chapter: number): boolean; places: NamedPlace[] } {
  const s = String(sentence ?? '');
  const singles = new Set<number>(), spans: [number, number][] = [];
  const places: NamedPlace[] = [];
  // a marker is a marker only when no letter of any script, no digit and no underscore stands directly before it (the
  // blind read of 8abc272c: `157 (ép 5)` and `157 (1p 5)` name 5; naming more holds more)
  const PAGE = /(?<![\p{L}0-9_])(?:pp?|pages?)\.?\s*$/iu;
  const AFTER = /^(?:-koma|-page|-character|(?:st|nd|rd|th)(?![a-z]))/i;
  const inParenthesis = (at: number) => {
    let depth = 0;
    for (const ch of s.slice(0, at)) depth = ch === '(' ? depth + 1 : ch === ')' ? Math.max(0, depth - 1) : depth;
    return depth > 0;
  };
  /** where the page list's last number ends; null when no list is open */
  let pageEnd: number | null = null;
  for (const m of s.matchAll(/(\d+(?:\.\d+)?)(?:\s*[-–—]\s*(\d+(?:\.\d+)?))?/g)) {
    const at = m.index ?? 0, before = s.slice(0, at), after = s.slice(at + m[0].length);
    const listed = pageEnd !== null && /^[\d\-, ~]*$/.test(s.slice(pageEnd, at)) && !PAGE_NEXT.test(after);
    pageEnd = listed || (PAGE.test(before) && inParenthesis(at)) ? at + m[0].length : null;
    if (pageEnd !== null) continue;
    if (BEFORE.test(before) || /\d\/$/.test(before) || /^\//.test(after) || AFTER.test(after)) continue;
    const a = Number(m[1]), end = at + m[0].length;
    if (m[2] === undefined) { singles.add(a); singles.add(Math.floor(a)); places.push({ kind: 'number', value: a, from: at, to: end }); continue; }
    const b = Number(m[2]);
    if (b >= a) { spans.push([Math.floor(a), b]); places.push({ kind: 'span', lo: a, hi: b, from: at, to: end }); continue; }
    for (const x of [a, b]) { singles.add(x); singles.add(Math.floor(x)); }
    places.push({ kind: 'number', value: a, from: at, to: at + m[1].length }, { kind: 'number', value: b, from: end - m[2].length, to: end });
  }
  return { has: (c) => singles.has(c) || spans.some(([lo, hi]) => c >= lo && c <= hi), places };
}

/** a list's chapters as another list sees them: every plain entry's and every worded entry's readable span, in order,
 * with the position's stored START and END */
export type Seen = {
  episode: number;
  chapters: number[];
  plainAt: Set<number>;
  first: number | null;
  last: number | null;
  /** chapter_anchors.start_chapter and .chapter */
  start: number | null;
  end: number | null;
  /** every chapter the list NAMES, for the sharing rule (namedBy): wider than `chapters` */
  names: Set<number>;
};

/** the chapters an entry names, read as widely as either reading reads it: its own span where the converter reads
 * one (plain, or worded with a readable span); else the leading chapter or range before its first parenthesis, or the
 * whole entry when it has none, wherever that is digits, one dot a number, one hyphen and spaces. So
 * `4 (most) + minor ch-5 pulls` names 4, `24 (2nd half)-28 + first pages of 29` names 24, `012` names 12, `1-500` names
 * 1 to 500: none of them can be written, and each still names its chapters. The dry run's plain pass names the same
 * chapters by its own code (check 9, round 5: 23 whole rows were named by such an entry far from them) */
export function namedBy(entry: string, read: EntryRead): number[] {
  if (read.kind === 'plain') return read.chapters;
  if (read.kind === 'worded' && read.chapters) return read.chapters;
  const head = (entry.includes('(') ? entry.slice(0, entry.indexOf('(')) : entry).trim();
  const m = head.match(/^(\d+(?:\.\d+)?)(?: *- *(\d+(?:\.\d+)?))?$/);
  if (!m) return [];
  const a = Number(m[1]);
  if (m[2] === undefined) return [a];
  const b = Number(m[2]);
  if (!Number.isInteger(a) || !Number.isInteger(b) || b < a) return [];
  return Array.from({ length: b - a + 1 }, (_, i) => a + i);
}

function seenOf(p: ConvertPosition, entries: { entry: string; read: EntryRead }[]): Seen {
  const chapters: number[] = [], plainAt = new Set<number>(), names = new Set<number>();
  for (const { entry, read } of entries) {
    for (const c of namedBy(entry, read)) names.add(c);
    if (read.kind === 'plain') { chapters.push(...read.chapters); read.chapters.forEach((c) => plainAt.add(c)); }
    else if (read.kind === 'worded' && read.chapters) chapters.push(...read.chapters);
  }
  const at = (e: { read: EntryRead } | undefined, end: 'first' | 'last') => {
    const r = e?.read;
    const cs = r && (r.kind === 'plain' || r.kind === 'worded') ? r.chapters : null;
    return cs?.length ? (end === 'first' ? cs[0] : cs[cs.length - 1]) : null;
  };
  return { episode: p.episode, chapters, plainAt, first: at(entries[0], 'first'), last: at(entries[entries.length - 1], 'last'), start: p.start_chapter, end: p.chapter, names };
}

/** only filler sits strictly between two episodes. It fails closed: canon, mixed, any type that is not one of the three
 * stored words, and an episode number the series does not hold all block (unknown is never filler) */
export function onlyFillerBetween(a: number, b: number, episodeTypes: ReadonlyMap<number, string>): boolean {
  for (let n = Math.min(a, b) + 1; n < Math.max(a, b); n++) if (episodeTypes.get(n) !== 'filler') return false;
  return true;
}

/** a thousands comma of any shape: a digit, a comma and exactly three digits with no space after it, outside
 * parentheses (`1,144` splits into the plain `1` and `144`). Inside parentheses it is page talk (`437 (p.1-2,7-end)`) */
export function thousandsMark(sentence: string | null): boolean {
  let depth = 0, out = '';
  for (const ch of String(sentence ?? '')) {
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else out += depth ? ' ' : ch;
  }
  return /\d,\d{3}(?!\d)/.test(out);
}

/** the reasons a list's own entries and writer give, the first five of WAIT_ORDER; null when none applies */
function ownReason(p: ConvertPosition, entries: { entry: string; read: EntryRead }[]): { reason: WaitReason; why: string | null } | null {
  const first = (kind: EntryRead['kind']) => entries.find((e) => e.read.kind === kind);
  if (!entries.length) return { reason: NO_SENTENCE, why: null };
  if (!isEpisodeChapterWriter(p.source)) return { reason: UNKNOWN_WRITER, why: p.source };
  const worded = first('worded');
  if (worded) return { reason: WORDED_ENTRY, why: worded.entry };
  const uncountable = first('uncountable');
  if (uncountable) return { reason: UNCOUNTABLE_ENTRY, why: `${uncountable.entry} (${(uncountable.read as { why: string }).why})` };
  const odd = first('odd');
  if (odd) return { reason: ODD_NUMBER, why: `${JSON.stringify(odd.entry)} (${(odd.read as { why: string }).why})` };
  if (thousandsMark(p.chapters_adapted)) return { reason: ODD_NUMBER, why: 'a thousands comma' };
  return null;
}

/** THE BOUNDARY CASE (the session's, by principle; RM78 DESIGN §3, mine to reverse), the only shared chapter step 2
 * writes. The positions that list a chapter, in episode order, are the boundary case when every one of these holds:
 *   every one lists it once, in a plain entry
 *   the first (A) lists it last AND it is A's highest chapter AND A's stored END is it
 *   the last (B) lists it first AND it is B's lowest chapter AND B's stored START is it or empty
 *   any between lists only it, its stored END is it and its START is it or empty (A ends on it, B is only it, C starts)
 *   each one and the next share that chapter and no other (implied by the highest and lowest, kept as a guard)
 *   only filler sits between one and the next (onlyFillerBetween: canon, mixed, an unknown type or number block)
 * Then the chapter is `partially_adapted`, worked out, on every one: today's continue point reads the same (C1). An
 * overlap of two or more chapters is never the boundary case, nor a pair whose stored positions disagree (ep 47
 * `136-138`, ep 48 `138-141` with START 139: both wait). A partner that waits for a reason that does not dispute the
 * shared chapter leaves the other's row as it is: ep 11 `11-12` (END 12), ep 12 `12-13, 14 (first half)` (START 12):
 * ep 12 waits as worded_entry, and ep 11 writes 12 partially_adapted. Returns the chapters that are, with their
 * positions. */
export function boundaryChapters(seen: Seen[], episodeTypes: ReadonlyMap<number, string>): Map<number, Set<number>> {
  const out = new Map<number, Set<number>>();
  const byChapter = new Map<number, Seen[]>();
  for (const s of seen) for (const c of s.names) byChapter.set(c, [...(byChapter.get(c) ?? []), s]); // a position that only names it is in the group, and breaks it
  for (const [c, group] of byChapter) {
    if (group.length < 2) continue;
    const g = [...group].sort((x, y) => x.episode - y.episode);
    const startsOn = (s: Seen) => s.start === null || s.start === c;
    const ok = g.every((s, i) => {
      if (!s.plainAt.has(c) || s.chapters.filter((x) => x === c).length !== 1) return false;
      const isA = i === 0, isB = i === g.length - 1;
      if (isA && !(s.last === c && Math.max(...s.chapters) === c && s.end === c)) return false;
      if (isB && !(s.first === c && Math.min(...s.chapters) === c && startsOn(s))) return false;
      if (!isA && !isB && !(s.chapters.length === 1 && s.end === c && startsOn(s))) return false;
      if (isA) return true;
      const prev = g[i - 1];
      const shared = new Set(s.chapters.filter((x) => prev.chapters.includes(x)));
      return shared.size === 1 && onlyFillerBetween(prev.episode, s.episode, episodeTypes);
    });
    if (ok) out.set(c, new Set(g.map((s) => s.episode)));
  }
  return out;
}

/** a sentence made only of digits, spaces, commas, dots and hyphens, every entry plain, no thousands comma: the lists
 * the packets left out as plain (lib/episode-chapter-readings.ts#hasWords, decision 11, which also allows an en dash:
 * an en dash is a number written oddly here, so this is the narrower of the two). The second round reads a list only
 * when its own sentence and the sentence of every position naming one of its chapters is plain, since a list a
 * sentence with words names went to the reading agents */
export function plainSentence(sentence: string | null, entries: { read: EntryRead }[]): boolean {
  return /^[0-9 ,.-]*$/.test(sentence ?? '') && entries.length > 0 && entries.every((e) => e.read.kind === 'plain') && !thousandsMark(sentence);
}

/** a chapter inside a stored START to END (a null end: no bound). On a researched row a decimal is inside when its
 * whole part is (rule 30: `64.5` sits in 61 to 64) */
const insideRange = (c: number, start: number | null, end: number | null) => {
  const n = Math.floor(c);
  return (start == null || n >= Number(start)) && (end == null || n <= Number(end));
};

/** all of one series' positions → each list converted or waiting with its one reason, and the rows. `rounds` 2 adds
 * the second round (RM78 step 3, RECORD.md "The 603 plain lists: measured, then ruled", rules 27 to 33): a list that
 * waited in the first round for a chapter outside its START to END, a chapter listed twice or a chapter another
 * position lists is read again, and written whole or left waiting whole; a list the first round converted is never
 * read again, and keeps its rows. The default is the first round alone, as the readings' packets read it
 * (lib/episode-chapter-readings.ts) */
export function convertSeries(seriesId: string, positions: ConvertPosition[], facts: SeriesFacts, rounds: 1 | 2 = 1): SeriesConversion {
  const ordered = [...positions].sort((a, b) => a.episode - b.episode);
  const read = ordered.map((p) => ({ p, entries: allSegments(p.chapters_adapted).map((entry) => ({ entry, read: readEntry(entry) })) }));
  const seen = read.map(({ p, entries }) => seenOf(p, entries));
  const boundary = boundaryChapters(seen, facts.episodeTypes);
  const greedy = read.map(({ p }) => chaptersNamedAnywhere(p.chapters_adapted));
  const ownReasons = read.map(({ p, entries }) => ownReason(p, entries));
  /** a neighbor hides a chapter when ANY of its entries cannot be read for its chapters: one that cannot be counted, one
   * written oddly, or a worded entry whose span cannot be read; whatever reason the neighbor itself waits under (a
   * worded entry beside `4 (most) + minor ch-5 pulls` still hides chapter 5) */
  const hides = (k: number) => thousandsMark(read[k].p.chapters_adapted) || read[k].entries.some(({ read: r }) => r.kind === 'uncountable' || r.kind === 'odd' || (r.kind === 'worded' && r.chapters === null));
  const hiddenBy = (k: number) => thousandsMark(read[k].p.chapters_adapted) ? 'a thousands comma' : read[k].entries.find(({ read: r }) => r.kind === 'uncountable' || r.kind === 'odd' || (r.kind === 'worded' && r.chapters === null))!.entry;
  /** the nearest position before (step -1) or after (+1) that holds a sentence, if only filler sits between */
  const neighbor = (i: number, step: -1 | 1): number | null => {
    for (let k = i + step; k >= 0 && k < read.length; k += step) {
      if (!read[k].entries.length) continue;
      return onlyFillerBetween(read[i].p.episode, read[k].p.episode, facts.episodeTypes) ? k : null;
    }
    return null;
  };
  const lists: ListOutcome[] = [];
  const rows: EpisodeChapterRow[] = [];
  read.forEach(({ p, entries }, i) => {
    const wait = (reason: WaitReason, why: string | null, partners: number[] = []) => lists.push({ episode: p.episode, sentence: p.chapters_adapted, wait: reason, why, entries, writer: p.source, partners });
    const mine = ownReasons[i];
    if (mine) return wait(mine.reason, mine.why);
    if (facts.workNotStored) return wait(WORK_NOT_STORED, null);
    const chapters = seen[i].chapters;
    const outside = chapters.find((c) => (p.start_chapter != null && c < p.start_chapter) || (p.chapter != null && c > p.chapter));
    if (outside !== undefined) return wait(OUTSIDE_START_END, `${outside} outside ${p.start_chapter ?? '…'} to ${p.chapter ?? '…'}`);
    const twice = chapters.find((c, k) => chapters.indexOf(c) !== k);
    if (twice !== undefined) return wait(LISTED_TWICE, String(twice));
    for (const c of chapters) {
      const others = seen.filter((s, k) => k !== i && s.names.has(c)).map((s) => s.episode);
      if (others.length && !boundary.has(c)) return wait(SHARED_CHAPTER, `${c}, also ep ${others.join(', ')}`, others);
    }
    // the greedy reading, after every narrower one: a chapter any other position's sentence names anywhere holds the
    // list, except a boundary chapter's own partners (boundaryChapters excuses them, as before)
    for (const c of chapters) {
      const chain = boundary.get(c);
      const named = read.flatMap(({ p: q }, k) => (k !== i && !chain?.has(q.episode) && greedy[k].has(c) ? [q.episode] : []));
      if (named.length) {
        lists.push({ episode: p.episode, sentence: p.chapters_adapted, wait: SHARED_CHAPTER, why: `${c}, named in ep ${named.join(', ')}`, entries, writer: p.source, partners: named, greedy: true });
        return;
      }
    }
    for (const k of [neighbor(i, -1), neighbor(i, 1)]) if (k !== null && hides(k)) return wait(NEIGHBOR_UNCOUNTABLE, `ep ${read[k].p.episode}: ${hiddenBy(k)}`);
    const own = WRITER_PROVENANCE[p.source as EpisodeChapterWriter];
    const partners = [...new Set(chapters.flatMap((c) => [...(boundary.get(c) ?? [])]))].filter((e) => e !== p.episode).sort((a, b) => a - b);
    lists.push({ episode: p.episode, sentence: p.chapters_adapted, wait: null, why: null, entries, writer: p.source, partners });
    chapters.forEach((c, k) => {
      const part = boundary.has(c);
      rows.push({
        series_id: seriesId, episode: p.episode, watch_position: null, seq: k + 1, work: null, volume: null, chapter: c,
        extent: part ? 'partially_adapted' : 'whole', story_weight: null, pages_from: null, pages_to: null, reshown: false, first_episode: null,
        note: null, written_by: p.source as EpisodeChapterWriter, source_kind: own.sourceKind, certainty: part ? 'worked_out' : own.certainty, verdict: null,
      });
    });
  });
  if (rounds === 1) return { seriesId, lists, rows };
  return { seriesId, ...secondRound(seriesId, { read, seen, greedy, hides, hiddenBy }, lists, rows, facts.episodeTypes) };
}

/** two neighbors' lists, the earlier first: the chapters both list (each once), whether the two lists are the same
 * chapters, and their edge (the second fix round, decision C, 2026-12-16: the edge by rank). The edge is the k highest
 * of the earlier's whole-number chapters by rank in its own list, the largest k of 2 and 1 for which the later lists
 * all k and they are its k lowest chapters among those not lower than the lowest of them. So `10, 12` then `10, 12-13`
 * face on 10 and 12; `25-27` then `25, 27-30` on 27 alone (26 is not shared), 25 being the later's stray; `433-435`
 * then `358, 435` on 435. A decimal the two do not share does not rank (`64.5` after `61-64`); one they share does
 * (`116.1` after `115-116, 116.1`), as it did before. The two face when the edge is not empty */
export type Pair = { shared: number[]; edge: number[]; identical: boolean; facing: boolean };
export function facingPair(earlier: readonly number[], later: readonly number[]): Pair {
  const a = [...new Set(earlier)], b = [...new Set(later)];
  const shared = a.filter((c) => b.includes(c));
  const ranked = a.filter((c) => Number.isInteger(c) || shared.includes(c)).sort((x, y) => y - x);
  let edge: number[] = [];
  for (const k of [2, 1]) {
    const top = ranked.slice(0, k);
    if (top.length < k || !top.every((c) => b.includes(c))) continue;
    const low = Math.min(...top);
    const bottom = b.filter((c) => c >= low).sort((x, y) => x - y).slice(0, k);
    if (bottom.every((c) => top.includes(c))) { edge = top.sort((x, y) => x - y); break; }
  }
  return { shared, edge, identical: shared.length > 0 && shared.length === a.length && shared.length === b.length, facing: edge.length > 0 };
}
/** RULE 27, the boundary extended: a chapter both neighbors list is partially_adapted in both when it is on the edge
 * of two neighbors that face and share one or two chapters, or when the two lists are identical (any number) */
export const rule27 = (pair: Pair, c: number): boolean => pair.shared.includes(c) && (pair.identical || (pair.shared.length <= 2 && pair.edge.includes(c)));
/** RULE 28, a researched range is evidence (A10, A47): of two neighbors that both list chapter c plainly, the side
 * that has c as a part outside its stored START to END, or null (a few pages until 2026-12-20: few_pages retired with
 * A10's and A47's five pages, RM101; the row is partially_adapted, and the edge repair of that day brings c inside the
 * range). The later is `manual` or `wiki` and c is its stored START − 1; or, turned around,
 * the earlier is researched and c is its stored END + 1. The neighbor must agree: a researched neighbor by its stored
 * END (the earlier's END is c) or START (the later's START is c); a derived neighbor, whose START is computed, by listing
 * c at its facing edge: the earlier's highest whole-number chapter, the later's lowest chapter (the second fix round,
 * decision E: manual `8-10` END 9 then afg `10-12` has 10 as a part in the manual list). The other side's row is not
 * touched by the few pages' mention. `earlierChapters` and `laterChapters` are the two lists' chapters */
export function researchedEdge(earlier: ConvertPosition, later: ConvertPosition, c: number, earlierChapters: readonly number[] = [], laterChapters: readonly number[] = []): 'earlier' | 'later' | null {
  const whole = earlierChapters.filter((x) => Number.isInteger(x));
  const earlierAgrees = isResearchWriter(earlier.source) ? earlier.chapter != null && Number(earlier.chapter) === c : whole.length > 0 && Math.max(...whole) === c;
  const laterAgrees = isResearchWriter(later.source) ? later.start_chapter != null && Number(later.start_chapter) === c : laterChapters.length > 0 && Math.min(...laterChapters) === c;
  if (isResearchWriter(later.source) && later.start_chapter != null && c === Number(later.start_chapter) - 1 && earlierAgrees) return 'later';
  if (isResearchWriter(earlier.source) && earlier.chapter != null && c === Number(earlier.chapter) + 1 && laterAgrees) return 'earlier';
  return null;
}

type RoundOne = {
  read: { p: ConvertPosition; entries: { entry: string; read: EntryRead }[] }[];
  seen: Seen[];
  greedy: ReturnType<typeof chaptersNamedAnywhere>[];
  hides: (k: number) => boolean;
  hiddenBy: (k: number) => string;
};

/** THE SECOND ROUND (RM78 step 3, RECORD.md rules 27 to 33; mine to reverse). One list a position, as the first round
 * left them (lists[i] is read[i]'s); only a list that waited for a reason of SECOND_ROUND_FROM is read, and it is
 * written whole or waits whole. Positions are the rows with a sentence, in episode order; two are neighbors when no
 * other position sits between them, whatever stands between that holds no sentence. A list is read only when its
 * sentence is plain (plainSentence); everything else keeps the first round's outcome */
function secondRound(seriesId: string, one: RoundOne, lists: ListOutcome[], rows: EpisodeChapterRow[], episodeTypes: ReadonlyMap<number, string>): { lists: ListOutcome[]; rows: EpisodeChapterRow[] } {
  const { read, seen } = one;
  const out = [...lists];
  /** the positions for rules 27 to 29, in episode order (read is in episode order): the rows with a sentence whose
   * episode is not filler (the second fix round, decision G: a filler row, with or without a sentence, is skipped
   * between two neighbors and is never a position; an episode of no known type is one, failing closed) */
  const isFiller = (k: number) => episodeTypes.get(read[k].p.episode) === 'filler';
  const order = read.flatMap((r, k) => (r.entries.length && !isFiller(k) ? [k] : []));
  const place = new Map(order.map((k, n) => [k, n]));
  const prevOf = (i: number): number | null => { const n = place.get(i)!; return n > 0 ? order[n - 1] : null; };
  const nextOf = (i: number): number | null => { const n = place.get(i)!; return n < order.length - 1 ? order[n + 1] : null; };
  const pairOf = (a: number, b: number) => facingPair(seen[a].chapters, seen[b].chapters);
  /** a position names chapter c inside its own run: a researched row inside its stored START to END; a derived row at
   * or above the highest chapter of the position before it (so not its own stray) */
  const holdsInRun = (k: number, c: number) => {
    const q = read[k].p;
    if (isResearchWriter(q.source)) return insideRange(c, q.start_chapter, q.chapter);
    if (!place.has(k)) return true;
    const pv = prevOf(k);
    return pv === null || !seen[pv].chapters.length || c >= Math.max(...seen[pv].chapters);
  };
  const rowsOf = new Map<number, EpisodeChapterRow[]>();
  for (const r of rows) rowsOf.set(r.episode, [...(rowsOf.get(r.episode) ?? []), r]);
  read.forEach(({ p, entries }, i) => {
    const first = lists[i];
    if (!first.wait || !SECOND_ROUND_FROM.includes(first.wait)) return;
    const keep = () => { out[i] = { ...first, second: { first: first.wait!, read: false, rules: [], sized: [] } }; };
    const wait = (reason: WaitReason, why: string, partners: number[] = []) => {
      out[i] = { ...first, wait: reason, why, partners, greedy: undefined, second: { first: first.wait!, read: true, rules: [], sized: [] } };
    };
    if (!plainSentence(p.chapters_adapted, entries) || !place.has(i)) return keep();
    const before = prevOf(i), after = nextOf(i);
    const ep = (k: number) => read[k].p.episode;
    // a neighbor whose entries cannot all be read could hide a chapter it shares with this list (the first round asks
    // this of a neighbor with only filler between; here of the neighbor, and of every row with a sentence between)
    const between = (k: number | null, step: -1 | 1) => { const xs: number[] = []; for (let j = i + step; j >= 0 && j < read.length; j += step) { if (read[j].entries.length) xs.push(j); if (j === k) break; } return xs; };
    const hidden = [...between(before, -1), ...between(after, 1)].find((k) => one.hides(k));
    if (hidden != null) return wait(NEIGHBOR_UNCOUNTABLE, `ep ${ep(hidden)}: ${one.hiddenBy(hidden)}`);
    const researched = isResearchWriter(p.source);
    const all = seen[i].chapters;
    // rule 31: a number a derived list names twice is one row, at the first place it stands; a researched list waits
    const twice = all.find((c, k) => all.indexOf(c) !== k);
    if (researched && twice !== undefined) return wait(LISTED_TWICE, String(twice));
    const chapters = all.filter((c, k) => all.indexOf(c) === k);
    // decision D (the second fix round): a derived list with a whole-number chapter above its stored END is stale data
    // (the chart's END is its highest whole number), and waits as the first round has it, before any rule sizes it
    const above = researched ? undefined : chapters.find((c) => Number.isInteger(c) && p.chapter != null && c > Number(p.chapter));
    if (above !== undefined) return wait(OUTSIDE_START_END, `${above} outside ${p.start_chapter ?? '…'} to ${p.chapter}`);
    const rules = new Set<SizingRule>();
    if (chapters.length !== all.length) rules.add(31);
    // every position naming a chapter of this list, by the first round's two readings (namedBy and the greedy one)
    const namersOf = (c: number) => read.flatMap((_, k) => (k !== i && (one.greedy[k].has(c) || seen[k].names.has(c)) ? [k] : []));
    const namers = new Map(chapters.map((c) => [c, namersOf(c)]));
    // a chapter a sentence with words names stays held as the first round held it: those lists went to the readers
    for (const [c, ks] of namers) {
      const worded = ks.filter((k) => !plainSentence(read[k].p.chapters_adapted, read[k].entries));
      // a filler row is never a position (decision G): one naming the chapter settles nothing, and the list waits
      const filler = ks.filter((k) => isFiller(k) && !worded.includes(k));
      if (!worded.length && !filler.length) continue;
      if (first.wait === SHARED_CHAPTER) { out[i] = { ...first, second: { first: first.wait, read: true, rules: [], sized: [] } }; return; }
      if (worded.length) return wait(SHARED_CHAPTER, `${c}, named with words in ep ${worded.map(ep).join(', ')}`, worded.map(ep));
      return wait(SHARED_CHAPTER, `${c}, named in filler ep ${filler.map(ep).join(', ')}`, filler.map(ep));
    }
    // rule 33: two neighbors sharing three chapters or more, not identical, both wait for research
    for (const k of [before, after]) {
      if (k === null) continue;
      const x = k < i ? pairOf(k, i) : pairOf(i, k);
      if (x.shared.length >= 3 && !x.identical) return wait(OVERLAP_THREE_OR_MORE, `${x.shared.length} with ep ${ep(k)}: ${x.shared.join(', ')}`, [ep(k)]);
    }
    const edgeSide = (k: number, c: number) => (k < i ? researchedEdge(read[k].p, p, c, seen[k].chapters, seen[i].chapters) : researchedEdge(p, read[k].p, c, seen[i].chapters, seen[k].chapters));
    // decision F (the second fix round): rule 27 sizes a pair only when every chapter it would size is inside the
    // stored START to END of each researched list of the pair; else, where rule 28 does not fit, both lists wait
    for (const k of [before, after]) {
      if (k === null) continue;
      const x = k < i ? pairOf(k, i) : pairOf(i, k);
      const sizes = x.shared.filter((c) => rule27(x, c) && edgeSide(k, c) === null);
      for (const c of sizes) for (const q of [p, read[k].p]) {
        if (isResearchWriter(q.source) && !insideRange(c, q.start_chapter, q.chapter)) return wait(OUTSIDE_RESEARCHED_RANGE, `${c} outside ${q.start_chapter ?? '…'} to ${q.chapter ?? '…'}${q === p ? '' : ` (ep ${q.episode}, its rule 27 partner)`}`, q === p ? [] : [q.episode]);
      }
    }
    const extents: EpisodeChapterExtent[] = [];
    const sized: SizedRow[] = [];
    for (const [n, c] of chapters.entries()) {
      let ks = namers.get(c)!;
      const size = (extent: EpisodeChapterExtent, rule: SizingRule, partner: number) => {
        extents.push(extent);
        // a pair of neighbors a rule 27 or 28 row is written across with a canon, mixed or unknown episode between
        const gap = rule !== 29 && !onlyFillerBetween(ep(partner), p.episode, episodeTypes);
        sized.push({ seq: n + 1, chapter: c, rule, partner: ep(partner), ...(gap ? { gap: true as const } : {}) });
        rules.add(rule);
      };
      // rule 28: a researched range is evidence. The side whose stored START or END leaves the chapter out has it as a
      // part (a few pages until 2026-12-20); the other side's row is as its own rules give it, that mention set aside
      let few: number | null = null, untouched: number | null = null;
      for (const k of [before, after]) {
        if (k === null || !ks.includes(k) || !seen[k].plainAt.has(c) || !seen[i].plainAt.has(c)) continue;
        const side = edgeSide(k, c);
        if (side === null) continue;
        if ((side === 'later') === (k < i)) few = k;
        else { untouched = k; ks = ks.filter((x) => x !== k); }
      }
      if (few !== null) { size('partially_adapted', 28, few); continue; }
      // rule 27: neighbors at facing edges sharing one or two chapters, or identical neighbors: partially_adapted in both
      const facing = [before, after].find((k) => k !== null && ks.includes(k) && rule27(k < i ? pairOf(k, i) : pairOf(i, k), c));
      if (facing != null) {
        // a list the first round converted is never read again: its row of the chapter must already say so
        if (!lists[facing].wait && !lists[facing].second && !(rowsOf.get(ep(facing)) ?? []).some((r) => r.chapter === c && r.extent === 'partially_adapted')) return wait(SHARED_CHAPTER, `${c}, ep ${ep(facing)} converted otherwise`, [ep(facing)]);
        if (researched && !insideRange(c, p.start_chapter, p.chapter)) return wait(OUTSIDE_RESEARCHED_RANGE, `${c} outside ${p.start_chapter ?? '…'} to ${p.chapter ?? '…'}`);
        size('partially_adapted', 27, facing);
        continue;
      }
      // rule 29: a chapter an earlier position names, that no rule above sized here, is a moved scene here; a later
      // position's mention never changes or holds this list
      // decision B (the fix round, 2026-12-16): an earlier list holds the chapter only inside its own run; its own
      // stray or a mention outside its researched range does not, and the chapter is sized here as if unnamed
      const earlier = ks.filter((k) => k < i && holdsInRun(k, c));
      if (earlier.length) { size('moved_scene', 29, earlier[earlier.length - 1]); continue; }
      if (researched) {
        if (!insideRange(c, p.start_chapter, p.chapter)) return wait(OUTSIDE_RESEARCHED_RANGE, `${c} outside ${p.start_chapter ?? '…'} to ${p.chapter ?? '…'}`);
      } else {
        // rule 30: a derived row's START is computed from its neighbor (lib/afg.ts:231-238), so it holds nothing back,
        // and a decimal never fails a range test there; an integer above END cannot be on a chart row, and waits
        if (Number.isInteger(c) && p.chapter != null && c > Number(p.chapter)) return wait(OUTSIDE_START_END, `${c} outside ${p.start_chapter ?? '…'} to ${p.chapter}`);
        // rule 33: a chapter below the previous position's highest that no earlier position holds waits for research
        const top = before !== null && seen[before].chapters.length ? Math.max(...seen[before].chapters) : null;
        if (top !== null && c < top) return wait(STRAY_UNHELD, `${c} below ep ${ep(before!)}'s ${top}, held by no earlier position`, [ep(before!)]);
        if ((p.start_chapter != null && c < Number(p.start_chapter)) || (p.chapter != null && c > Number(p.chapter))) { rules.add(30); sized.push({ seq: n + 1, chapter: c, rule: 30, partner: null }); }
      }
      // a whole row a rule frees: the earlier side of a rule 28 pair, or the earlier list of a later stray (rule 29)
      if (untouched !== null) { sized.push({ seq: n + 1, chapter: c, rule: 28, partner: ep(untouched), ...(!onlyFillerBetween(ep(untouched), p.episode, episodeTypes) ? { gap: true as const } : {}) }); rules.add(28); }
      else if (ks.length) { sized.push({ seq: n + 1, chapter: c, rule: 29, partner: ep(ks[0]) }); rules.add(29); }
      extents.push('whole');
    }
    const own = WRITER_PROVENANCE[p.source as EpisodeChapterWriter];
    const mine: EpisodeChapterRow[] = chapters.map((c, k) => ({
      series_id: seriesId, episode: p.episode, watch_position: null, seq: k + 1, work: null, volume: null, chapter: c,
      extent: extents[k], story_weight: null, pages_from: null, pages_to: null, reshown: false, first_episode: null,
      note: null, written_by: p.source as EpisodeChapterWriter, source_kind: own.sourceKind, certainty: extents[k] === 'whole' ? own.certainty : 'worked_out', verdict: null,
    }));
    rowsOf.set(p.episode, mine);
    out[i] = { ...first, wait: null, why: null, partners: [...new Set(sized.flatMap((z) => (z.partner === null ? [] : [z.partner])))].sort((a, b) => a - b), greedy: undefined, second: { first: first.wait, read: true, rules: [...rules].sort((a, b) => a - b), sized } };
  });
  return { lists: out, rows: read.flatMap(({ p }) => rowsOf.get(p.episode) ?? []) };
}

// ————————————————————————————————— the dry run's counts, and its proof

export type Tally = {
  lists: { read: number; converted: number; waiting: Record<WaitReason, number>; waitingByWriter: Record<string, number> };
  entries: { read: number; plain: number; worded: number; uncountable: number; odd: number };
  rows: { total: number; byExtent: Record<string, number>; byWriter: Record<string, number>; byCertainty: Record<string, number> };
  /** first-round lists that hold a boundary chapter, and the rows written partially_adapted */
  boundary: { lists: number; rows: number };
  /** shared_chapter lists the greedy reading alone holds */
  greedyOnly: number;
  /** the second round (rounds 2): the lists it read again, those it converted (by each rule that sized or freed a row
   * of them, a list under every rule it used) with their rows by extent, and those still waiting by reason */
  second: {
    read: number;
    kept: number;
    converted: number;
    rows: Record<string, number>;
    byRule: Record<string, { lists: number; rows: Record<string, number> }>;
    waiting: Record<WaitReason, number>;
    /** neighbor pairs a rule 27 or 28 row was written across that have a canon, mixed or unknown episode without a
     * sentence between them (the first round's boundary case asked for only filler there) */
    gapPairs: number;
  };
};

const bump = (m: Record<string, number>, k: string) => { m[k] = (m[k] ?? 0) + 1; };
const sum = (m: Record<string, number>) => Object.values(m).reduce((a, b) => a + b, 0);

export function tally(all: SeriesConversion[]): Tally {
  const zero = () => Object.fromEntries(WAIT_REASONS.map((k) => [k, 0])) as Record<WaitReason, number>;
  const t: Tally = {
    lists: { read: 0, converted: 0, waiting: zero(), waitingByWriter: {} },
    entries: { read: 0, plain: 0, worded: 0, uncountable: 0, odd: 0 },
    rows: { total: 0, byExtent: {}, byWriter: {}, byCertainty: {} },
    boundary: { lists: 0, rows: 0 },
    greedyOnly: 0,
    second: { read: 0, kept: 0, converted: 0, rows: {}, byRule: {}, waiting: zero(), gapPairs: 0 },
  };
  for (const s of all) {
    const secondRows = new Set<number>();
    const gaps = new Set<string>();
    for (const l of s.lists) {
      t.lists.read++;
      if (l.wait) { t.lists.waiting[l.wait]++; bump(t.lists.waitingByWriter, l.writer); if (l.greedy) t.greedyOnly++; } else t.lists.converted++;
      for (const e of l.entries) { t.entries.read++; t.entries[e.read.kind]++; }
      if (!l.second) continue;
      t.second.read++;
      if (!l.second.read) t.second.kept++;
      if (l.wait) { t.second.waiting[l.wait]++; continue; }
      t.second.converted++;
      secondRows.add(l.episode);
      const mine = s.rows.filter((r) => r.episode === l.episode);
      for (const r of mine) bump(t.second.rows, r.extent);
      for (const rule of l.second.rules) {
        const b = (t.second.byRule[rule] ??= { lists: 0, rows: {} });
        b.lists++;
        for (const r of mine) bump(b.rows, r.extent);
      }
      for (const z of l.second.sized) if (z.gap) gaps.add([z.partner, l.episode].sort((a, b) => a! - b!).join(':'));
    }
    t.second.gapPairs += gaps.size;
    const partLists = new Set<number>();
    for (const r of s.rows) {
      t.rows.total++;
      bump(t.rows.byExtent, r.extent);
      bump(t.rows.byWriter, r.written_by);
      bump(t.rows.byCertainty, r.certainty);
      if (r.extent === 'partially_adapted' && !secondRows.has(r.episode)) { t.boundary.rows++; partLists.add(r.episode); }
    }
    t.boundary.lists += partLists.size;
  }
  return t;
}

/** DESIGN §1's figures (read on the live data on 2026-12-14), which the dry run's own plain pass is read against */
export const DESIGN_FIGURES = { listsWithSentence: 9091, entries: 12508, plainEntries: 9613 } as const;

/** THE PLAIN PASS: the stored sentence read a second way, by hand, calling nothing the converter calls. It splits on a
 * comma or a semicolon outside parentheses and on a spaced dot (the separators the stored form uses), and calls an
 * entry plain when it is digits, at most one dot a number, at most one hyphen, and spaces. `expanded` is the list's
 * chapters in order when every entry is plain (else null); `spans` every chapter an entry names, a parenthesized
 * entry by its leading span, in order */
export function plainPass(sentence: string | null): { entries: string[]; plain: number; chapters: number | null; expanded: number[] | null; spans: number[][] } {
  const entries: string[] = [];
  let depth = 0, cur = '';
  const s = String(sentence ?? '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === '(') depth++;
    if (ch === ')') depth = Math.max(0, depth - 1);
    const dot = ch === '·' && s[i - 1] === ' ' && s[i + 1] === ' ';
    if ((depth === 0 && (ch === ',' || ch === ';')) || dot) { entries.push(cur); cur = ''; continue; }
    cur += ch;
  }
  entries.push(cur);
  const kept = entries.map((e) => e.trim()).filter((e) => e !== '');
  const isPlain = (e: string) => {
    const sides = e.split('-');
    return e !== '' && [...e].every((c) => (c >= '0' && c <= '9') || c === '.' || c === '-' || c === ' ') && sides.length <= 2 && sides.every((x) => x.trim() !== '' && x.split('.').length <= 2);
  };
  const expand = (e: string): number[] | null => {
    if (!isPlain(e)) return null;
    const [a, b] = e.split('-').map((x) => x.trim());
    if (b === undefined) return [Number(a)];
    if (a.includes('.') || b.includes('.') || Number(b) < Number(a)) return null;
    const out: number[] = [];
    for (let n = Number(a); n <= Number(b); n++) out.push(n);
    return out;
  };
  let plain = 0;
  const each = kept.map((e) => {
    if (isPlain(e)) plain++;
    return expand(e);
  });
  const all = each.every((x) => x !== null) ? (each as number[][]).flat() : null;
  const spans = kept.map((e) => expand(e) ?? (e.includes('(') ? expand(e.slice(0, e.indexOf('(')).trim()) : null)).filter((x): x is number[] => x !== null);
  return { entries: kept, plain, chapters: all ? all.length : null, expanded: all, spans };
}

/** a check, and every list or row that broke it, as the dry run prints them (series, episode: the sentence → the row) */
/** THE GREEDY READING WRITTEN A SECOND TIME, by hand (a character scan, never a call of chaptersNamedAnywhere), for the
 * proof: a number anywhere names its chapter, a dash between two numbers makes a range, and the same few things are set
 * aside (a fraction's sides; a number after p, pp, page(s), ep(s), episode(s), vol(s), volume(s), vol-, a touching v; one
 * followed by -koma, -page, -character, st, nd, rd, th), and the page list: inside a parenthesis, a number after p, pp,
 * page(s), and every number after that one with only digits, hyphens, commas, spaces and ~ between, are pages, unless
 * a space and a page marker follow it: then it is a chapter and the list ends. A marker glued to a letter of any script,
 * a digit or an underscore before it is no marker) */
export function namedAnywhereByHand(sentence: string | null): (chapter: number) => boolean {
  const s = String(sentence ?? ''), low = s.toLowerCase();
  const digit = (ch: string | undefined) => ch !== undefined && ch >= '0' && ch <= '9';
  const letter = (ch: string | undefined) => ch !== undefined && ch.toLowerCase() !== ch.toUpperCase();
  const tokens: { from: number; to: number; value: number; open: number }[] = [];
  let open = 0; // parentheses open at i, never below none
  for (let i = 0; i < s.length;) {
    if (!digit(s[i])) {
      if (s[i] === '(') open++;
      if (s[i] === ')' && open > 0) open--;
      i++;
      continue;
    }
    let j = i;
    while (digit(s[j])) j++;
    if (s[j] === '.' && digit(s[j + 1])) { j++; while (digit(s[j])) j++; }
    tokens.push({ from: i, to: j, value: Number(s.slice(i, j)), open });
    i = j;
  }
  /** a marker glued to what stands before it is no marker: a letter of any script, a digit or an underscore */
  const anyLetter = (ch: string | undefined) => ch !== undefined && /^\p{L}$/u.test(ch);
  const glued = (ch: string | undefined) => anyLetter(ch) || digit(ch) || ch === '_';
  const marked = (from: number, words: string[]) => {
    const t = low.slice(0, from).trimEnd();
    return words.some((w) => t.endsWith(w) && !glued(t[t.length - w.length - 1]));
  };
  const PAGE_WORDS = ['pp.', 'pp', 'p.', 'p', 'pages.', 'pages', 'page.', 'page'];
  /** a page marker after a number and at least one space: that number is a chapter, and the page list ends */
  const pageNext = (to: number) => {
    const rest = low.slice(to), t = rest.trimStart();
    return t.length < rest.length && ['pages', 'page', 'pp', 'p'].some((w) => t.startsWith(w) && !anyLetter(t[w.length]));
  };
  const asideBefore = (from: number) => {
    const raw = low.slice(0, from);
    if (raw.endsWith('vol-') && !glued(raw[raw.length - 5])) return true;
    if (raw.endsWith('v') && !glued(raw[raw.length - 2])) return true;
    if (digit(raw[raw.length - 2]) && raw.endsWith('/')) return true;
    return marked(from, [...PAGE_WORDS, 'eps.', 'eps', 'ep.', 'ep', 'episodes.', 'episodes', 'episode.', 'episode', 'vols.', 'vols', 'vol.', 'vol', 'volumes.', 'volumes', 'volume.', 'volume']);
  };
  /** only the page list's own characters between two numbers */
  const listGap = (from: number, to: number) => [...s.slice(from, to)].every((ch) => digit(ch) || ch === '-' || ch === ',' || ch === ' ' || ch === '~');
  const asideAfter = (to: number) => {
    const rest = low.slice(to);
    return rest.startsWith('/') || ['-koma', '-page', '-character'].some((w) => rest.startsWith(w)) || (['st', 'nd', 'rd', 'th'].some((w) => rest.startsWith(w)) && !letter(rest[2]));
  };
  const singles: number[] = [], spans: [number, number][] = [];
  let pageTo = -1; // where the open page list's last number ends; -1, none open
  for (let k = 0; k < tokens.length; k++) {
    const a = tokens[k], gap = tokens[k + 1] ? s.slice(a.to, tokens[k + 1].from) : null;
    const joined = gap !== null && /^\s*[-–—]\s*$/.test(gap);
    const last = joined ? tokens[k + 1] : a;
    if (joined) k++;
    const page = (pageTo >= 0 && listGap(pageTo, a.from) && !pageNext(last.to)) || (a.open > 0 && marked(a.from, PAGE_WORDS));
    pageTo = page ? last.to : -1;
    if (page) continue;
    if (asideBefore(a.from) || asideAfter(last.to)) continue;
    if (!joined) { singles.push(a.value, Math.floor(a.value)); continue; }
    if (last.value >= a.value) spans.push([Math.floor(a.value), last.value]);
    else singles.push(a.value, Math.floor(a.value), last.value, Math.floor(last.value));
  }
  return (c) => singles.includes(c) || spans.some(([lo, hi]) => c >= lo && c <= hi);
}

export type Check = { name: string; left: number; right: number; ok: boolean; offenders: string[] };
/** a list the two passes split differently: its sentence, and each pass's count of entries */
export type SplitDiffers = { seriesId: string; episode: number; sentence: string | null; plainPass: number; converter: number; converted: boolean };
export type Proof = { figures: { listsWithSentence: number; entries: number; plainEntries: number }; checks: Check[]; splitDiffers: SplitDiffers[] };
export type StoredPosition = { series_id: string; episode: number; chapters_adapted: string | null; start_chapter?: number | null; chapter?: number | null; source?: string };

/** the totals a second way, made by the plain pass and the stored values, never by the converter's own reading: every
 * check can fail, and a false one stops the script before it writes. (Lists read = converted + waiting and the rows by
 * extent, writer and certainty are the converter's own sums: the script prints them as tallies, not as checks) */
/** what the second round's checks read beyond the stored positions: the first round's own output (the row-for-row
 * check) and each series' episode types (decision G: a filler row is never a position) */
export type ProofExtra = { first?: SeriesConversion[]; episodeTypes?: ReadonlyMap<string, ReadonlyMap<number, string>> };
export function proof(stored: StoredPosition[], all: SeriesConversion[], sourceTypes: ReadonlyMap<string, string | null>, extra: ProofExtra = {}): Proof {
  const t = tally(all);
  const figures = { listsWithSentence: 0, entries: 0, plainEntries: 0 };
  const key = (series: string, episode: number) => `${series}:${episode}`;
  const raw = new Map<string, ReturnType<typeof plainPass>>();
  const at = new Map<string, StoredPosition>();
  /** series → chapter → the episodes that name it, by the plain pass */
  const named = new Map<string, Map<number, Set<number>>>();
  for (const p of stored) {
    const r = plainPass(p.chapters_adapted);
    raw.set(key(p.series_id, p.episode), r);
    at.set(key(p.series_id, p.episode), p);
    if (String(p.chapters_adapted ?? '').trim() !== '') figures.listsWithSentence++;
    figures.entries += r.entries.length;
    figures.plainEntries += r.plain;
    const m = named.get(p.series_id) ?? new Map<number, Set<number>>();
    for (const c of r.spans.flat()) m.set(c, (m.get(c) ?? new Set()).add(p.episode));
    named.set(p.series_id, m);
  }
  const edge = (series: string, episode: number, end: 'first' | 'last'): number | null => {
    const sp = raw.get(key(series, episode))?.spans ?? [];
    const run = end === 'first' ? sp[0] : sp[sp.length - 1];
    return run?.length ? (end === 'first' ? run[0] : run[run.length - 1]) : null;
  };
  const anywhere = new Map<string, (c: number) => boolean>();
  for (const p of stored) anywhere.set(key(p.series_id, p.episode), namedAnywhereByHand(p.chapters_adapted));
  const bySeries = new Map<string, StoredPosition[]>();
  for (const p of stored) bySeries.set(p.series_id, [...(bySeries.get(p.series_id) ?? []), p]);
  const rowsAt = new Map<string, EpisodeChapterRow[]>();
  for (const s of all) for (const r of s.rows) rowsAt.set(key(s.seriesId, r.episode), [...(rowsAt.get(key(s.seriesId, r.episode)) ?? []), r]);

  const second = secondRoundProof(stored, all, sourceTypes, extra, { raw, at, named, anywhere, bySeries });

  let sameCountEntries = 0, sameCountAgree = 0, convertedSplitDiffers = 0;
  const splitDiffers: SplitDiffers[] = [];
  let greedyShared = 0, notPlain = 0, notInOrder = 0, onWaiting = 0, expected = 0, wholeShared = 0, partNotEdge = 0, notChapters = 0, outside = 0;
  const offenders = new Map<string, string[]>();
  const offend = (check: string, text: string) => offenders.set(check, [...(offenders.get(check) ?? []), text]);
  for (const s of all) for (const l of s.lists) {
    const k = key(s.seriesId, l.episode), r = raw.get(k), rows = [...(rowsAt.get(k) ?? [])].sort((a, b) => a.seq - b.seq);
    const here = () => `${s.seriesId}, ${l.episode}: ${l.sentence ?? 'null'}`;
    // the two splits, list by list: where they give as many entries the entries must be the same text; a list they
    // split differently is listed, and stops the run only when it was converted (a waiting list writes nothing)
    const mine = l.entries.map((e) => e.entry), theirs = r?.entries ?? [];
    if (mine.length === theirs.length) { sameCountEntries += theirs.length; sameCountAgree += theirs.filter((e, n) => e === mine[n]).length; }
    if (mine.length !== theirs.length || mine.some((e, n) => e !== theirs[n])) {
      splitDiffers.push({ seriesId: s.seriesId, episode: l.episode, sentence: l.sentence, plainPass: theirs.length, converter: mine.length, converted: !l.wait });
      if (!l.wait) { convertedSplitDiffers++; offend('split', `${here()} (plain pass ${theirs.length} entries, converter ${mine.length})`); }
    }
    if (l.wait) { onWaiting += rows.length; if (rows.length) offend('waiting', `${here()} → ${rows.map(rowText).join(' · ')} (waits: ${WAIT_WORDS[l.wait]})`); continue; }
    if (!r || !r.expanded || r.plain !== r.entries.length) { notPlain++; offend('notPlain', here()); continue; }
    // a second-round list is held by the second round's checks (secondRoundProof); the checks below are the first
    // round's, word for word as they stood at 51f9f909, over the first round's lists alone
    if (l.second) { if (sourceKindOf(sourceTypes.get(s.seriesId))?.unit !== 'chapter') { notChapters++; offend('kind', `${here()} (source ${sourceTypes.get(s.seriesId) ?? 'none'})`); } continue; }
    expected += r.expanded.length;
    // (1) the rows are the plain pass's chapters, in seq order, element by element, seq running 1..n
    if (rows.length !== r.expanded.length || rows.some((row, n) => row.seq !== n + 1 || row.chapter !== r.expanded![n])) { notInOrder++; offend('order', `${here()} → ${rows.map(rowText).join(' · ')} (plain pass ${r.expanded.join(', ')})`); }
    if (sourceKindOf(sourceTypes.get(s.seriesId))?.unit !== 'chapter') { notChapters++; offend('kind', `${here()} (source ${sourceTypes.get(s.seriesId) ?? 'none'})`); } // (4)
    const p = at.get(k);
    if (r.expanded.some((c) => (p?.start_chapter != null && c < p.start_chapter) || (p?.chapter != null && c > p.chapter))) { outside++; offend('outside', `${here()} (START ${p?.start_chapter ?? '…'}, END ${p?.chapter ?? '…'})`); } // (5)
    for (const row of rows) {
      const others = [...(named.get(s.seriesId)?.get(row.chapter) ?? [])].filter((e) => e !== l.episode);
      if (row.extent === 'whole') {
        const anyOther = (bySeries.get(s.seriesId) ?? []).filter((q) => q.episode !== l.episode && anywhere.get(key(s.seriesId, q.episode))!(row.chapter));
        if (anyOther.length) { greedyShared++; offend('anywhere', `${here()} → ${rowText(row)}${anyOther.map((q) => ` | ep ${q.episode}: ${q.chapters_adapted ?? 'null'}`).join('')}`); }
      }
      if (row.extent === 'whole' && others.length) { wholeShared++; offend('whole', `${here()} → ${rowText(row)}${others.map((e) => ` | ep ${e}: ${at.get(key(s.seriesId, e))?.chapters_adapted ?? 'null'}`).join('')}`); } // (2)
      if (row.extent === 'partially_adapted') {
        // (3) at an edge of its list, and the edge chapter of the neighboring position(s) the rule names
        const isLast = row.seq === rows.length, isFirst = row.seq === 1, c = row.chapter;
        const before = others.filter((e) => e < l.episode), after = others.filter((e) => e > l.episode);
        const neighborsOk = before.every((e) => edge(s.seriesId, e, 'last') === c) && after.every((e) => edge(s.seriesId, e, 'first') === c);
        const sideOk = rows.length === 1 ? true : isLast && !isFirst ? after.length > 0 && before.length === 0 : isFirst && !isLast ? before.length > 0 && after.length === 0 : false;
        const edgesOk = others.length > 0 && neighborsOk && sideOk;
        if (!edgesOk) { partNotEdge++; offend('edge', `${here()} → ${rowText(row)}${others.map((e) => ` | ep ${e}: ${at.get(key(s.seriesId, e))?.chapters_adapted ?? 'null'}`).join('')}`); }
      }
    }
  }
  const checks: (Omit<Check, 'ok' | 'offenders'> & { tag?: string })[] = [
    { name: 'positions read = lists read', left: stored.length, right: t.lists.read },
    { name: 'lists with a sentence (plain pass) = lists read − no sentence', left: figures.listsWithSentence, right: t.lists.read - t.lists.waiting.no_sentence },
    { name: 'entries agree, over the lists both passes split into as many entries', left: sameCountEntries, right: sameCountAgree },
    { name: 'converted lists the two passes split differently = 0', tag: 'split', left: convertedSplitDiffers, right: 0 },
    { name: 'converted lists the plain pass does not read as plain = 0', tag: 'notPlain', left: notPlain, right: 0 },
    { name: 'rows = the converted lists’ chapters (plain pass)', left: t.rows.total - second.rows, right: expected },
    { name: 'converted lists whose rows are not the plain pass’s chapters in seq order, seq 1..n = 0', tag: 'order', left: notInOrder, right: 0 },
    { name: 'rows on a waiting list = 0', tag: 'waiting', left: onWaiting, right: 0 },
    { name: 'whole rows whose chapter another position of the series names = 0', tag: 'whole', left: wholeShared, right: 0 },
    { name: 'whole rows whose chapter any other position’s sentence names anywhere = 0', left: greedyShared, right: 0, tag: 'anywhere' },
    { name: 'partially_adapted rows not at an edge shared with the neighboring position = 0', tag: 'edge', left: partNotEdge, right: 0 },
    { name: 'converted lists of a series not counted in chapters = 0', tag: 'kind', left: notChapters, right: 0 },
    { name: 'converted lists with a chapter outside their stored START to END = 0', tag: 'outside', left: outside, right: 0 },
  ];
  const all13 = checks.map(({ tag, ...c }) => ({ ...c, ok: c.left === c.right, offenders: tag ? offenders.get(tag) ?? [] : [] }));
  return { figures, checks: [...all13, ...second.checks], splitDiffers };
}

/** THE SECOND ROUND'S CHECKS (RM78 step 3, rules 27 to 33 and the fix rounds' decisions A to H), over the lists the
 * second round converted (`second` set) and nothing else: the rules read a second time by hand, from the plain pass and
 * the stored values, never by facingPair, researchedEdge or the converter's Seen. The positions are the rows with a
 * sentence whose episode is not filler (decision G; with no types given, every row is one) */
function secondRoundProof(
  stored: StoredPosition[], all: SeriesConversion[], sourceTypes: ReadonlyMap<string, string | null>, extra: ProofExtra,
  m: { raw: Map<string, ReturnType<typeof plainPass>>; at: Map<string, StoredPosition>; named: Map<string, Map<number, Set<number>>>; anywhere: Map<string, (c: number) => boolean>; bySeries: Map<string, StoredPosition[]> },
): { rows: number; checks: Check[] } {
  void stored; void sourceTypes;
  const key = (series: string, episode: number) => `${series}:${episode}`;
  const { raw, at, named, anywhere, bySeries } = m;
  const offenders = new Map<string, string[]>();
  const offend = (tag: string, text: string) => offenders.set(tag, [...(offenders.get(tag) ?? []), text]);
  const filler = (q: StoredPosition) => extra.episodeTypes?.get(q.series_id)?.get(q.episode) === 'filler';
  const plainChars = (q: StoredPosition) => /^[0-9 ,.-]*$/.test(q.chapters_adapted ?? '') && (raw.get(key(q.series_id, q.episode))?.expanded ?? null) !== null;
  const researchedBy = (q: StoredPosition | undefined) => q?.source === 'manual' || q?.source === 'wiki';
  const chaptersOf = (q: StoredPosition) => [...new Set(raw.get(key(q.series_id, q.episode))?.spans.flat() ?? [])];
  const expandedHas = (q: StoredPosition, c: number) => raw.get(key(q.series_id, q.episode))?.expanded?.includes(c) ?? false;
  const positions = new Map<string, StoredPosition[]>();
  for (const [sid, ps] of bySeries) positions.set(sid, ps.filter((q) => (raw.get(key(sid, q.episode))?.entries.length ?? 0) > 0 && !filler(q)).sort((a, b) => a.episode - b.episode));
  const neighborsOf = (q: StoredPosition): [StoredPosition | null, StoredPosition | null] => {
    const xs = positions.get(q.series_id) ?? [], n = xs.findIndex((x) => x.episode === q.episode);
    return n < 0 ? [null, null] : [xs[n - 1] ?? null, xs[n + 1] ?? null];
  };
  /** every other row naming c: by the plain pass's spans, or by the reading by hand where the namer's sentence is plain
   * characters (`56.5` names 56); filler rows included (they are judged apart) */
  const namersOf = (q: StoredPosition, c: number) => (bySeries.get(q.series_id) ?? []).filter((o) => o.episode !== q.episode && ((named.get(q.series_id)?.get(c)?.has(o.episode) ?? false) || (plainChars(o) && anywhere.get(key(o.series_id, o.episode))!(c))));
  /** decision C by hand: the edge of two neighbors (a the earlier). A set E of one or two chapters is the edge when
   * every chapter of a that ranks (a whole number, or one b also lists) and is not in E lies below every chapter of E,
   * every chapter of E is in b, and every chapter of b at or above E's lowest that is not in E lies above E's highest;
   * the edge is the largest such E */
  const edgeOf = (a: StoredPosition, b: StoredPosition): number[] => {
    const A = chaptersOf(a), B = chaptersOf(b);
    const ranks = A.filter((c) => Number.isInteger(c) || B.includes(c));
    const desc = [...ranks].sort((x, y) => y - x);
    for (const size of [2, 1]) {
      if (desc.length < size) continue;
      const E = desc.slice(0, size), lo = Math.min(...E), hi = Math.max(...E);
      const okA = ranks.every((x) => E.includes(x) || x < lo);
      const okB = E.every((c) => B.includes(c)) && B.every((x) => E.includes(x) || x < lo || x > hi);
      if (okA && okB) return E;
    }
    return [];
  };
  const shareOf = (a: StoredPosition, b: StoredPosition) => { const A = chaptersOf(a), B = chaptersOf(b); const s = A.filter((c) => B.includes(c)); return { shared: s, identical: s.length > 0 && s.length === A.length && s.length === B.length }; };
  const ordered = (x: StoredPosition, y: StoredPosition): [StoredPosition, StoredPosition] => (x.episode < y.episode ? [x, y] : [y, x]);
  /** rule 27 by hand: the pair sizes c (identical lists, or c on the edge of a pair sharing one or two) */
  const pairSizes = (x: StoredPosition, y: StoredPosition, c: number) => { const [a, b] = ordered(x, y); const sh = shareOf(a, b); return sh.shared.includes(c) && (sh.identical || (sh.shared.length <= 2 && edgeOf(a, b).includes(c))); };
  /** rule 28 by hand (decision E): which of two neighbors (a the earlier) has c as a few pages */
  const fewOf = (x: StoredPosition, y: StoredPosition, c: number): StoredPosition | null => {
    const [a, b] = ordered(x, y);
    if (!expandedHas(a, c) || !expandedHas(b, c)) return null;
    const aWhole = chaptersOf(a).filter(Number.isInteger);
    const aOk = researchedBy(a) ? a.chapter != null && Number(a.chapter) === c : aWhole.length > 0 && Math.max(...aWhole) === c;
    const bOk = researchedBy(b) ? b.start_chapter != null && Number(b.start_chapter) === c : chaptersOf(b).length > 0 && Math.min(...chaptersOf(b)) === c;
    if (researchedBy(b) && b.start_chapter != null && Number(b.start_chapter) - 1 === c && aOk) return b;
    if (researchedBy(a) && a.chapter != null && Number(a.chapter) + 1 === c && bOk) return a;
    return null;
  };
  const inRange = (q: StoredPosition, c: number) => (q.start_chapter == null || Math.floor(c) >= Number(q.start_chapter)) && (q.chapter == null || Math.floor(c) <= Number(q.chapter));
  /** decision B by hand: o names c inside its own run */
  const holds = (o: StoredPosition, c: number) => {
    if (researchedBy(o)) return inRange(o, c);
    const pv = neighborsOf(o)[0], cs = pv ? chaptersOf(pv) : [];
    return !cs.length || c >= Math.max(...cs);
  };
  /** the extent the rules give c in q, by hand, from the namers that are positions */
  const extentOf = (q: StoredPosition, c: number): EpisodeChapterExtent => {
    let others = namersOf(q, c).filter((o) => !filler(o));
    const near = neighborsOf(q).filter((x): x is StoredPosition => !!x && others.some((o) => o.episode === x.episode));
    for (const x of near) {
      const few = fewOf(q, x, c);
      if (few?.episode === q.episode) return 'partially_adapted';
      if (few) others = others.filter((o) => o.episode !== x.episode);
    }
    if (near.some((x) => others.some((o) => o.episode === x.episode) && pairSizes(q, x, c))) return 'partially_adapted';
    if (others.some((o) => o.episode < q.episode && holds(o, c))) return 'moved_scene';
    return 'whole';
  };
  /** H3: the exact excuse a whole row (q, c) has for one other namer o, found by hand, or null */
  const excuse = (q: StoredPosition, c: number, o: StoredPosition): string | null => {
    if (filler(o)) return null;
    const [prev, next] = neighborsOf(q);
    const isNeighbor = prev?.episode === o.episode || next?.episode === o.episode;
    if (isNeighbor && fewOf(q, o, c)?.episode === o.episode) return 'the untouched side of a rule 28 pair';
    if (o.episode > q.episode && !(isNeighbor && pairSizes(q, o, c)) && holds(q, c)) return 'the earlier holder of a later stray (rule 29)';
    if (o.episode < q.episode && !holds(o, c) && !(isNeighbor && pairSizes(q, o, c))) return 'the other list’s own stray (decision B)';
    return null;
  };

  // rule 28's rows are parts since 2026-12-20 (few_pages retired, RM101) and counted under r27; its count stays, at 0
  const r28 = 0;
  let rows = 0, expected = 0, order = 0, wholeBad = 0, anyBad = 0, outside = 0, r27 = 0, r29 = 0, rangeBad = 0, twice = 0, stray = 0, overlap = 0, worded = 0, changed = 0;
  for (const s of all) for (const l of s.lists) {
    if (l.wait || !l.second) continue;
    const k = key(s.seriesId, l.episode), r = raw.get(k), p = at.get(k);
    const mine = s.rows.filter((x) => x.episode === l.episode).sort((a, b) => a.seq - b.seq);
    rows += mine.length;
    const here = () => `${s.seriesId}, ${l.episode}: ${l.sentence ?? 'null'}`;
    if (!r?.expanded || !p) continue; // the first round's notPlain check names it
    const once = r.expanded.filter((c, n) => r.expanded!.indexOf(c) === n);
    expected += once.length;
    if (mine.length !== once.length || mine.some((row, n) => row.seq !== n + 1 || row.chapter !== once[n])) { order++; offend('order2', `${here()} → ${mine.map(rowText).join(' · ')}`); }
    const research = researchedBy(p);
    if ((research && once.length !== r.expanded.length) || new Set(mine.map((x) => x.chapter)).size !== mine.length) { twice++; offend('twice', here()); }
    const out = research
      ? mine.some((row) => row.extent !== 'moved_scene' && !inRange(p, row.chapter) && !neighborsOf(p).some((x) => !!x && fewOf(p, x, row.chapter)?.episode === p.episode))
      : once.some((c) => Number.isInteger(c) && p.chapter != null && c > Number(p.chapter));
    if (out) { outside++; offend('outside2', `${here()} (START ${p.start_chapter ?? '…'}, END ${p.chapter ?? '…'})`); }
    const [prev, next] = neighborsOf(p);
    for (const x of [prev, next]) {
      if (!x) continue;
      const [a, b] = ordered(p, x), sh = shareOf(a, b);
      if (sh.shared.length >= 3 && !sh.identical) { overlap++; offend('overlap', `${here()} | ep ${x.episode}: ${x.chapters_adapted}`); }
      // decision F: a pair rule 27 sizes leaves no edge chapter outside a researched list's START to END
      const sized = sh.shared.filter((c) => pairSizes(a, b, c) && !fewOf(a, b, c));
      if (sized.some((c) => [a, b].some((q) => researchedBy(q) && !inRange(q, c)))) { rangeBad++; offend('range27', `${here()} | ep ${x.episode}: ${x.chapters_adapted}`); }
    }
    if (mine.some((row) => (bySeries.get(s.seriesId) ?? []).some((o) => o.episode !== l.episode && (!plainChars(o) || filler(o)) && (anywhere.get(key(o.series_id, o.episode))!(row.chapter) || (named.get(s.seriesId)?.get(row.chapter)?.has(o.episode) ?? false))))) { worded++; offend('worded', here()); }
    for (const row of mine) {
      const hand = extentOf(p, row.chapter);
      // rule 28's rows are partially_adapted since 2026-12-20 and are read under r27's tag (the by-hand extent says the same)
      for (const [extent, tag] of [['partially_adapted', 'r27'], ['moved_scene', 'r29']] as const) {
        if ((row.extent === extent) === (hand === extent)) continue;
        if (tag === 'r27') r27++; else r29++;
        offend(tag, `${here()} → ${rowText(row)} (by hand ${hand})`);
      }
      if (!research && row.extent === 'whole' && prev && chaptersOf(prev).length && row.chapter < Math.max(...chaptersOf(prev)) && !namersOf(p, row.chapter).some((o) => !filler(o) && o.episode < p.episode && holds(o, row.chapter))) { stray++; offend('stray', `${here()} → ${rowText(row)} | ep ${prev.episode}: ${prev.chapters_adapted ?? 'null'}`); }
      if (row.extent !== 'whole') continue;
      const plainly = [...(named.get(s.seriesId)?.get(row.chapter) ?? [])].filter((e) => e !== l.episode).map((e) => at.get(key(s.seriesId, e))!);
      const bare = plainly.filter((o) => excuse(p, row.chapter, o) === null);
      if (bare.length) { wholeBad++; offend('whole2', `${here()} → ${rowText(row)}${bare.map((o) => ` | ep ${o.episode}: ${o.chapters_adapted ?? 'null'}`).join('')}`); }
      const anyOther = (bySeries.get(s.seriesId) ?? []).filter((o) => o.episode !== l.episode && anywhere.get(key(o.series_id, o.episode))!(row.chapter) && !(plainChars(o) && excuse(p, row.chapter, o) !== null));
      if (anyOther.length) { anyBad++; offend('anywhere2', `${here()} → ${rowText(row)}${anyOther.map((o) => ` | ep ${o.episode}: ${o.chapters_adapted ?? 'null'}`).join('')}`); }
    }
  }
  // decision I (the third fix round): who wrote each row and how sure, by hand, apart from WRITER_PROVENANCE: every
  // row of every converted list, both rounds, is written by the position's own writer from its own place of reading;
  // on a second-round list a row is worked_out exactly where a rule sized it (partially_adapted, moved_scene; few_pages
  // until 2026-12-20), and on a first-round list exactly where the boundary case did (partially_adapted, the first round's
  // rule at 51f9f909); every other row carries the writer's own certainty
  const OWN: Record<string, [string, string | null]> = { afg: ['derived', 'anime_filler_guide'], 'afg-continua': ['derived', 'anime_filler_guide'], mu: ['derived', 'mangaupdates'], wiki: ['researched', 'a_fan_wiki'], manual: ['researched', null] };
  let provenance = 0;
  for (const s of all) for (const l of s.lists) {
    if (l.wait) continue;
    const q = at.get(key(s.seriesId, l.episode)), own = q?.source ? OWN[q.source] : undefined;
    for (const row of s.rows.filter((x) => x.episode === l.episode)) {
      const sized = l.second ? row.extent === 'partially_adapted' || row.extent === 'moved_scene' : row.extent === 'partially_adapted';
      const want = sized ? 'worked_out' : own?.[0];
      if (!own || row.written_by !== q!.source || row.source_kind !== own[1] || row.certainty !== want) { provenance++; offend('provenance', `${s.seriesId}, ${l.episode}: ${l.sentence ?? 'null'} → ${rowText(row)} written_by ${row.written_by}, source_kind ${row.source_kind ?? 'null'}, certainty ${row.certainty} (by hand ${q?.source ?? '?'}, ${own?.[1] ?? 'null'}, ${want ?? '?'})`); }
    }
  }
  // H2: every list the first round converts keeps its rows in the second round's output, row for row
  let firstLists = 0;
  for (const f of extra.first ?? []) {
    const now = all.find((x) => x.seriesId === f.seriesId);
    for (const l of f.lists) {
      if (l.wait) continue;
      firstLists++;
      const after = now?.lists.find((x) => x.episode === l.episode);
      const a = JSON.stringify(f.rows.filter((x) => x.episode === l.episode)), b = JSON.stringify(now?.rows.filter((x) => x.episode === l.episode) ?? []);
      if (!after || after.wait || after.second || a !== b) { changed++; offend('firstSame', `${f.seriesId}, ${l.episode}: ${l.sentence ?? 'null'}`); }
    }
  }
  const checks: (Omit<Check, 'ok' | 'offenders'> & { tag: string })[] = [
    { name: 'second round: rows = its lists’ chapters (plain pass), a number named twice counted once (held also by the order check below: any count that differs differs on a list)', tag: 'none', left: rows, right: expected },
    { name: 'second round: lists whose rows are not the plain pass’s chapters in seq order, a repeat at its first place, seq 1..n = 0', tag: 'order2', left: order, right: 0 },
    { name: 'second round: whole rows another position names plainly with no excuse found by hand (the earlier holder of a later stray, the untouched side of a rule 28 pair, the other list’s own stray; held also by rule 27, 28 and 29 by hand, the stray, outside and words-or-filler checks) = 0', tag: 'whole2', left: wholeBad, right: 0 },
    { name: 'second round: whole rows any other sentence names anywhere, but with that excuse from a plain sentence (held also by rule 27, 28 and 29 by hand, the stray, outside and words-or-filler checks) = 0', tag: 'anywhere2', left: anyBad, right: 0 },
    { name: 'converted lists with a chapter outside their stored START to END (rule 30: second-round lists; a derived list by any whole number above END, decision D; a researched row by its whole part, but a few pages or a moved scene) = 0', tag: 'outside2', left: outside, right: 0 },
    { name: 'rule 27 by hand: second-round rows partially_adapted on the edge by rank (decision C) of neighbors sharing one or two, or on identical neighbors, and nowhere else = 0', tag: 'r27', left: r27, right: 0 },
    { name: 'rule 28 by hand: second-round rows few_pages where a researched START or END leaves out the chapter its neighbor agrees on (decision E), and nowhere else = 0', tag: 'r28', left: r28, right: 0 },
    { name: 'rule 29 by hand: second-round rows moved_scene where an earlier position holds the chapter inside its own run and no rule above sizes it, and nowhere else = 0', tag: 'r29', left: r29, right: 0 },
    { name: 'rule 27 and decision F: second-round lists in a pair whose sized edge leaves a researched START to END = 0', tag: 'range27', left: rangeBad, right: 0 },
    { name: 'rule 31: second-round lists with two rows of one chapter, or researched lists naming a number twice = 0', tag: 'twice', left: twice, right: 0 },
    { name: 'rule 33: second-round derived whole rows below the previous position’s highest that no earlier position holds inside its run = 0', tag: 'stray', left: stray, right: 0 },
    { name: 'rule 33: second-round lists sharing three chapters or more with a neighbor, not identical = 0', tag: 'overlap', left: overlap, right: 0 },
    { name: 'second-round lists converted with a chapter a sentence with words or a filler row names = 0', tag: 'worded', left: worded, right: 0 },
    { name: 'decision I: rows whose written_by, source_kind or certainty is not the position’s own by hand (worked_out exactly on a rule’s partially_adapted, few_pages or moved_scene row; on a first-round list on its partially_adapted row) = 0', tag: 'provenance', left: provenance, right: 0 },
    ...(extra.first ? [{ name: `first-round lists whose rows the second round changed, row for row (of ${firstLists}) = 0`, tag: 'firstSame', left: changed, right: 0 }] : []),
  ];
  return { rows, checks: checks.map(({ tag, ...c }) => ({ ...c, ok: c.left === c.right, offenders: offenders.get(tag) ?? [] })) };
}

/** up to n examples spread across a class: every k-th, k from the class's size, never the first n met */
export function spread<T>(items: T[], n = 10): T[] {
  if (items.length <= n) return items;
  const k = Math.floor(items.length / n);
  return Array.from({ length: n }, (_, i) => items[i * k]);
}

/** the class a list is shown under in the dry run */
export function classOf(list: ListOutcome, rows: EpisodeChapterRow[]): string {
  if (list.wait) return `waiting: ${WAIT_WORDS[list.wait]}`;
  if (list.second) return `converted in the second round: rule ${list.second.rules.join(' + ')}`;
  return rows.some((r) => r.extent === 'partially_adapted') ? 'converted: a boundary chapter, partially_adapted' : 'converted: every row whole';
}

/** a row as the dry run prints it: `#2 12 whole` or `#2 12 partially_adapted (worked_out)` */
export const rowText = (r: EpisodeChapterRow): string => `#${r.seq} ${r.chapter} ${r.extent}${r.certainty === 'worked_out' ? ' (worked_out)' : ''}`;

/** decision F's count: every written second-round list that holds a rule 27 or rule 28 row whose partner list waits,
 * as "series, episode: the sentence → the row | ep partner: its sentence (waits: its reason)" */
export function oneSided(all: SeriesConversion[]): string[] {
  const out: string[] = [];
  for (const s of all) for (const l of s.lists) {
    if (l.wait || !l.second) continue;
    const hit = l.second.sized.find((z) => (z.rule === 27 || z.rule === 28) && z.partner !== null && s.lists.find((x) => x.episode === z.partner)?.wait);
    if (!hit) continue;
    const pl = s.lists.find((x) => x.episode === hit.partner)!;
    out.push(`${s.seriesId}, ${l.episode}: ${l.sentence ?? 'null'} → ${hit.chapter} by rule ${hit.rule} | ep ${pl.episode}: ${pl.sentence ?? 'null'} (waits: ${pl.wait}${pl.why ? `, ${pl.why}` : ''})`);
  }
  return out;
}

/** a second-round list's rows as the dry run prints them, each row a rule sized or freed marked with the rule and the
 * position it paired it with: `#1 104 partially_adapted (worked_out) [rule 27, ep 35]`, `#2 62.1 whole [rule 30]` */
export function sizedRowsText(list: ListOutcome, rows: EpisodeChapterRow[]): string {
  return rows.map((r) => {
    const z = list.second?.sized.filter((x) => x.seq === r.seq) ?? [];
    return `${rowText(r)}${z.map((x) => ` [rule ${x.rule}${x.partner === null ? '' : `, ep ${x.partner}`}]`).join('')}`;
  }).join(' · ');
}

/** one example as the dry run prints it: "series, episode: the sentence → the rows", and each partner position's
 * sentence beside it where the list has partners (a shared chapter, a boundary) */
export function exampleText(seriesId: string, list: ListOutcome, rows: EpisodeChapterRow[], sentenceOf: (episode: number) => string | null = () => null): string {
  const tail = list.wait ? `waits (${WAIT_WORDS[list.wait]}${list.why ? `: ${list.why}` : ''})` : rows.map(rowText).join(' · ');
  const partners = list.partners.map((e) => ` | ep ${e}: ${sentenceOf(e) ?? 'null'}`).join('');
  return `${seriesId}, ${list.episode}: ${list.sentence ?? 'null'} → ${tail}${partners}`;
}

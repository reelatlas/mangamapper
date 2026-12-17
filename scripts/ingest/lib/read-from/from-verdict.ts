// A verdict's sources for one list, as read-from rows (RM96 piece 3; my ruling of 2026-12-17, call 79: "what exists is
// filled from the register, a dry run first: every past citation gets its kind"). One function, read by the batch-26
// exporter (research/batch26/readings-w1.ts, a reading's `sources`) and the back-fill (backfill-read-from.ts, through
// the alone writer), so both turn a citation into a row by the same rule (P2).
//
// A verdict file writes a source three ways: a bare URL (batches 14 to 25), a line of free text with no URL (128 of
// them, batches 21 to 23 and discovery), or an object { url, quote, shows, lineage } (batch 26; discovery's
// { url, what, tier }). For each:
//   site      the register's record for the URL (siteOf), its id; null where no record names the host
//   archived  the URL is the Internet Archive's copy of a page, or the lineage opens by saying it is one
//   kind      the lineage's own opening where it names one (LINEAGE_KINDS); else the register record's kind (an
//             archive's copy: the inner page's site's); else another_site
//   tells     chapters for a scan; episode for a write-up, a track, a viewing, stills or a licensor's page; the record's
//             own `tells` where it has exactly one; else mapping
//   read_on   the latest day the lineage says the page was read (readDayOf); a capture, a publication or a calibration
//             day is not a read day; null where it states none
//   lineage   the verdict's own words, trimmed: an object's `lineage` (or discovery's `what`), a free-text line whole,
//             a URL with words after it whole; null for a bare URL
//   chapter   null: a source of the whole list (no citation ties a chapter today)
// ONE ROW A PAGE: entries that cite the same URL fold into the first (its lineage kept, the rest counted in `folded`);
// entries with no URL are one row a distinct lineage. An entry no row can be made of (neither a URL nor words; a value
// the table refuses, readFromFaults) is returned unplaced with its reason, never guessed.
// Pure: no database, no file read, no clock (P2).
import { isEpisodeChapterSourceKind, type EpisodeChapterWriter, type ReadFromEntry } from '../episode-chapters';
import { readFromFaults } from '../episode-chapters-write';
import { siteOf } from './index';
import type { ReadFromKind, ReadFromSite, Tells } from './types';

/** a lineage's own opening that names its kind: the verdict's words win over the host's record (a fan scan on a host
 * whose record is a catalog is a scan). An archive's copy is not a kind (call 76): `archive of` takes the inner site's */
export const LINEAGE_KINDS: readonly { opens: RegExp; kind: ReadFromKind }[] = [
  { opens: /^fan scan\s*:/i, kind: 'scan_reader' },
  { opens: /^sean'?s viewing\b/i, kind: 'my_viewing' },
  { opens: /^subtitles\s*:/i, kind: 'subtitle_track' },
  { opens: /^stills\s*:/i, kind: 'stills' },
];

/** a lineage that says the page was the Internet Archive's copy: it opens so, or a clause of it does */
const SAYS_ARCHIVE = /(^|[;(]\s*)(archive of\b|archived copy\b|the archive's (raw )?copy\b|wayback (machine'?s? )?(raw )?(copy|capture)\b)/i;
const WAYBACK = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?web\.archive\.org(?::\d+)?\/web\/(?:\d+[a-z_]*\*?\/)?(.+)$/i;

/** the kinds whose word says what they tell, whatever their record says */
const TELLS_BY_KIND: Partial<Record<ReadFromKind, Tells>> = {
  scan_reader: 'chapters',
  episode_writeup: 'episode',
  subtitle_track: 'episode',
  my_viewing: 'episode',
  stills: 'episode',
  licensor: 'episode',
};

/** the host of an address, lower-case, no port; the inner page's host for an archive's copy; null for words */
export function hostOf(url: string): string | null {
  const inner = WAYBACK.exec(url.trim());
  if (inner) return hostOf(inner[1]);
  const m = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?([^/?#\s]+)/i.exec(url.trim());
  if (!m) return null;
  const host = m[1].toLowerCase().replace(/^.*@/, '').replace(/:\d*$/, '').replace(/[.,;:)]+$/, '');
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : null;
}
/** the address is the Internet Archive's copy of a page (web.archive.org/web/<stamp>/<url>) */
export const isArchiveCopy = (url: string): boolean => WAYBACK.test(url.trim());

/** the kind a lineage's opening names, or null */
export function kindOfLineage(lineage: string | null): ReadFromKind | null {
  const t = (lineage ?? '').trim();
  return LINEAGE_KINDS.find((k) => k.opens.test(t))?.kind ?? null;
}

/** what a source tells, by its kind, then its record */
export function tellsOf(kind: ReadFromKind, site: ReadFromSite | null): Tells {
  return TELLS_BY_KIND[kind] ?? (site && site.tells.length === 1 ? site.tells[0] : 'mapping');
}

const DAY = /\b(\d{4})-(\d{2})-(\d{2})(?!\d|T\d)/g;
/** a read verb: the page was read, fetched, viewed or opened (a fetch's own answer, `HTTP 200`, and a fetch's client,
 * `a plain client name`, say the same) */
const READ_VERB = /\b(read|re-?read|fetched|re-fetched|fetch|viewing|viewed|opened|HTTP \d{3}|client name)\b/gi;
/** a stamp that is not a read: a capture, a publication, a printing, a calibration, a check, a revision, an edit */
const NOT_A_READ = /\b(captured|capture|published|publishedtime|published_time|datepublished|datemodified|modified|printed|calibrat\w*|checked|revision|written for|aired|airing|broadcast)\b/i;
/** the most characters between a read verb and its day (`read by a plain fetch (client 'mangamapper-research/1.0'),
 * 2026-12-16` is 64) */
const READ_REACH = 90;
/** after a read day, `and` or `or` a second one (`read 2026-12-16 by the first reader and 2026-12-17 by the second`) */
const AND_AFTER_READ = /\b(and|or)(\s+again)?\s+$/i;

const isCalendarDay = (y: number, m: number, d: number) => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};

/** the latest day a lineage says its page was read, `YYYY-MM-DD`, or null. A date is a read day when, inside its own
 * clause (from the last `;`) and since the last date before it, a read verb stands at most READ_REACH characters before
 * it with no stamp of another kind between (NOT_A_READ: `captured`, `published`, `calibrated on`, `checked` …); or when
 * `and` / `or` joins it to a read day just before (`read 2026-12-16 by the first reader and 2026-12-17 by the second`).
 * A stamp with a time (`2012-09-17T15:00:02Z`) is no day here */
export function readDayOf(lineage: string | null): string | null {
  const text = lineage ?? '';
  let latest: string | null = null, lastDateEnd = 0, lastWasRead = false;
  for (const m of text.matchAll(DAY)) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (!isCalendarDay(y, mo, d)) continue;
    const before = text.slice(0, m.index);
    const from = Math.max(before.lastIndexOf(';') + 1, lastDateEnd, m.index - READ_REACH);
    const span = text.slice(from, m.index);
    const verbs = [...span.matchAll(READ_VERB)];
    const after = verbs.length ? span.slice(verbs[verbs.length - 1].index) : null;
    const between = text.slice(lastDateEnd, m.index);
    const read = (after !== null && !NOT_A_READ.test(after)) || (lastWasRead && !between.includes(';') && between.length <= 60 && AND_AFTER_READ.test(between));
    lastDateEnd = m.index + m[0].length;
    lastWasRead = read;
    if (read && (latest === null || m[0] > latest)) latest = m[0];
  }
  return latest;
}

/** one entry no row could be made of: its place in the list (from 1), the entry as written, and why */
export type Unplaced = { index: number; entry: unknown; reason: string };
/** a row, with where it came from: the entry it was made of (from 1) and, where no record names its host, the host */
export type PlacedSource = { entry: ReadFromEntry; index: number; noRecordHost: string | null };
export type FromVerdict = {
  /** the rows, one a page (or one a distinct lineage where there is no URL), in the order first cited */
  entries: ReadFromEntry[];
  placed: PlacedSource[];
  /** the entries that cited a page (or words) an earlier entry already cited: folded into it */
  folded: number;
  unplaced: Unplaced[];
};

const words = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
const SCHEME = /^(https?:)?\/\//i;

/** an entry as the verdict wrote it, as a URL and words: an object's url and lineage (or `what`); a string that opens
 * with a scheme is a URL, the words after it (if any) its lineage, whole; any other string is words alone */
function readEntry(e: unknown): { url: string | null; lineage: string | null } | { refused: string } {
  if (typeof e === 'string') {
    const t = e.trim();
    if (!t) return { refused: 'an empty line: neither a URL nor words' };
    if (!SCHEME.test(t)) return { url: null, lineage: t };
    const url = t.split(/\s/)[0];
    return { url, lineage: url === t ? null : t };
  }
  if (typeof e !== 'object' || e === null || Array.isArray(e)) return { refused: `not a URL, words or an object of them (${Array.isArray(e) ? 'a list' : typeof e})` };
  const o = e as Record<string, unknown>;
  if (o.url !== undefined && o.url !== null && typeof o.url !== 'string') return { refused: `its url is not words (${typeof o.url})` };
  const url = words(o.url), lineage = words(o.lineage) ?? words(o.what);
  if (url === null && lineage === null) return { refused: 'neither a URL nor a lineage' };
  return { url, lineage };
}

/** one list's source entries, as the verdict wrote them, to read-from rows. `writtenBy` the position's rows' writer
 * and `verdict` the verdict file (a repo path) or null: every row takes both (a reading's sources leave them out and the
 * apply sets them) */
export function readFromOfVerdict(sources: readonly unknown[], o: { writtenBy: EpisodeChapterWriter; verdict: string | null }): FromVerdict {
  const placed: PlacedSource[] = [], unplaced: Unplaced[] = [];
  const seen = new Set<string>();
  let folded = 0;
  sources.forEach((raw, i) => {
    const index = i + 1;
    const got = readEntry(raw);
    if ('refused' in got) { unplaced.push({ index, entry: raw, reason: got.refused }); return; }
    const key = got.url !== null ? `url ${got.url}` : `words ${got.lineage}`;
    if (seen.has(key)) { folded++; return; }
    const match = got.url !== null ? siteOf(got.url) : got.lineage !== null ? siteOf(got.lineage.split(/[\s,]/)[0]) : null;
    const archived = (got.url !== null && isArchiveCopy(got.url)) || (match?.archived ?? false) || SAYS_ARCHIVE.test(got.lineage ?? '');
    const kind = kindOfLineage(got.lineage) ?? match?.site.kind ?? 'another_site';
    if (!isEpisodeChapterSourceKind(kind)) { unplaced.push({ index, entry: raw, reason: `kind '${kind}' is not a word of the vocabulary` }); return; }
    const entry: ReadFromEntry = {
      chapter: null,
      tells: tellsOf(kind, match?.site ?? null),
      kind,
      site: match?.site.id ?? null,
      url: got.url,
      archived,
      read_on: readDayOf(got.lineage),
      lineage: got.lineage,
      verdict: o.verdict,
      written_by: o.writtenBy,
    };
    const faults = readFromFaults(entry);
    if (faults.length) { unplaced.push({ index, entry: raw, reason: faults.join('; ') }); return; }
    seen.add(key);
    // where no record names it: the URL's host, or the host free words open with (`itsahanzo.wordpress.com/…`), if any
    placed.push({ entry, index, noRecordHost: match ? null : got.url !== null ? hostOf(got.url) ?? '(no host)' : hostOf(got.lineage!.split(/[\s,]/)[0]) });
  });
  return { entries: placed.map((p) => p.entry), placed, folded, unplaced };
}

// A verdict's sources for one list, as read-from rows (RM96 piece 3; my ruling of 2026-12-17, call 79: "what exists is
// filled from the register, a dry run first: every past citation gets its kind"). One function, read by the batch-26
// exporter (research/batch26/readings-w1.ts, a reading's `sources`) and the back-fill (backfill-read-from.ts, through
// the alone writer), so both turn a citation into a row by the same rule (P2).
//
// A verdict file writes a source three ways: a bare URL (batches 14 to 25), a line of free text with no URL (128 of
// them, batches 21 to 23 and discovery), or an object { url, quote, shows, lineage } (batch 26; discovery's
// { url, what, tier }). For each:
//   site      the register's record for the URL (siteOf), its id; for words with no URL, the record of the address they
//             open with, or of the reader they name where they say its page images were read; null where none
//   archived  the URL is the Internet Archive's copy of a page, or the lineage says the page was one
//   kind      the lineage's own opening where it names one (LINEAGE_KINDS), or a scan where words with no URL say page
//             images were read (SCAN_READ); else the register record's kind (an archive's copy: the inner page's
//             site's); else another_site
//   tells     NEVER A GUESS (the blind read of 2026-12-17; P6): set only where it is known, in this order, and else null
//             ("not said", 20261217100400): (i) the lineage's kind (a scan: chapters; a viewing, a track, stills:
//             episode); (ii) the page's address (ADDRESS_TELLS); (iii) the register record's own `tells` where it has
//             exactly one; (iv) the entry's `shows` where it says outright what was read (SHOWS_TELLS). A licensor is
//             not forced: its record or its address decides
//   read_on   the latest day the lineage says the page was read (readDayOf); a capture, a publication or a calibration
//             day is not a read day, nor a day said of a robots file or a refusal; null where it states none
//   lineage   the verdict's own words, trimmed: an object's `lineage` (or discovery's `what`), a free-text line whole,
//             a URL with words after it whole; null for a bare URL
//   chapter   null: a source of the whole list (no citation ties a chapter today)
// ONE ROW A PAGE AND A KIND: entries that cite the same URL as the same kind fold into the first (its lineage kept, the
// latest read day of them all, the rest counted in `folded`); one page cited as two kinds (my viewing and the
// licensor's synopsis) is two sources. Entries with no URL are one row a distinct lineage and kind. An entry no row can
// be made of is returned unplaced with its reason, never guessed: neither a URL nor words; a robots file; words that
// name no page and no kind of reading; a value the table refuses (readFromFaults).
// Pure: no database, no file read, no clock (P2).
import { isEpisodeChapterSourceKind, type EpisodeChapterWriter, type ReadFromEntry } from '../episode-chapters';
import { readFromFaults } from '../episode-chapters-write';
import { SITES, siteOf } from './index';
import type { ReadFromKind, ReadFromSite, Tells } from './types';

/** a lineage's own opening that names its kind: the verdict's words win over the host's record (a fan scan on a host
 * whose record is a catalog is a scan). An archive's copy is not a kind (call 76): `archive of` takes the inner site's */
export const LINEAGE_KINDS: readonly { opens: RegExp; kind: ReadFromKind }[] = [
  { opens: /^fan scan\s*:/i, kind: 'scan_reader' },
  { opens: /^sean'?s viewing\b/i, kind: 'my_viewing' },
  { opens: /^subtitles\s*:/i, kind: 'subtitle_track' },
  { opens: /^stills\s*:/i, kind: 'stills' },
];
/** what a kind named by the verdict's words tells, rule (i) */
const TELLS_OF_SAID_KIND: Partial<Record<ReadFromKind, Tells>> = { scan_reader: 'chapters', my_viewing: 'episode', subtitle_track: 'episode', stills: 'episode' };

/** words with no URL that say a reader's page images were read ("MangaDex ch 109 'Sting' — 20 page images read",
 * "ch 111 images 2-5", "all 25 images read", "read image by image", "the extra chapter's own 5 pages read directly") */
export const SCAN_READ = /\bpage images?\b|\ball \d+ (page )?images\b|\bimages? \d+(-\d+)?\b|\bimage by image\b|\bimages read\b|\bpages read directly\b/i;

/** a lineage that says the page was the Internet Archive's copy: it opens so, a clause of it does, or it was read
 * "via web.archive.org" */
const SAYS_ARCHIVE = /(^|[;(]\s*)(archive of\b|archived copy\b|the archive's (raw )?copy\b|wayback (machine'?s? )?(raw )?(copy|capture)\b)|\bvia web\.archive\.org\b/i;
const WAYBACK = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?web\.archive\.org(?::\d+)?\/web\/(?:\d+[a-z_]*\*?\/)?(.+)$/i;
/** a robots file is what a site allows, never a source of a fact */
const ROBOTS = /\/robots\.txt(?:[?#]|$)/i;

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

/** a page's title, as a wiki's address gives it: `/wiki/<title>`, or `page=` / `titles=` of its API; `_` read as a
 * space; the inner page's for an archive's copy; null where the address names none */
export function pageTitleOf(url: string): { host: string; title: string } | null {
  const inner = WAYBACK.exec(url.trim());
  const u = inner ? (/^[a-z][a-z0-9+.-]*:\/\//i.test(inner[1]) ? inner[1] : `http://${inner[1]}`) : url.trim();
  let parsed: URL;
  try { parsed = new URL(u); } catch { return null; }
  const dec = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };
  const wiki = /\/wiki\/(.+)$/.exec(parsed.pathname);
  const raw = wiki ? dec(wiki[1]) : parsed.searchParams.get('page') ?? parsed.searchParams.get('titles');
  return raw ? { host: parsed.hostname.toLowerCase(), title: raw.replace(/_/g, ' ').trim() } : null;
}

const WIKIPEDIA = /(^|\.)wikipedia\.org$/;
/** rule (ii): what a page tells, read from its address, first match wins; each row counted in the verdicts (all 526
 * files, 2026-12-17) and held by a test on real addresses. A fan wiki is any other host whose address names a page
 * title (`/wiki/<title>`, or its API's `page=`): its chapter pages carry the series' own word for a chapter */
export const ADDRESS_TELLS: readonly { name: string; tells: Tells; test: (host: string, title: string) => boolean }[] = [
  // Wikipedia: 1,050 "List of … episodes", 625 a season's page, 245 a Japanese episode list
  { name: "Wikipedia's list of episodes", tells: 'episode', test: (h, t) => WIKIPEDIA.test(h) && /^List of .+ episodes\b/i.test(t) },
  { name: "Wikipedia's page of a season", tells: 'episode', test: (h, t) => WIKIPEDIA.test(h) && /\bseason \d+\b|\(season \d+\)/i.test(t) },
  { name: "Japanese Wikipedia's list of episodes", tells: 'episode', test: (h, t) => WIKIPEDIA.test(h) && /エピソード一覧|各話リスト/.test(t) },
  // 1,697 "List of … chapters", 259 "List of … volumes"
  { name: "Wikipedia's list of chapters or volumes", tells: 'chapters', test: (h, t) => WIKIPEDIA.test(h) && /^List of .+ (chapters|volumes)\b/i.test(t) },
  // fan wikis: a title that ends by saying what it is wins over its opening word: "(Episode)" 194 (Sailor Moon Crystal's
  // "Act 1 Usagi - Sailor Moon (episode)" is the anime's, its "Act 2 …" the manga's), "(Manga)" 98
  { name: "a fan wiki's page titled '… (Episode)'", tells: 'episode', test: (h, t) => !WIKIPEDIA.test(h) && /\((anime |tv )?episode\)$/i.test(t) },
  { name: "a fan wiki's page titled '… (Manga)'", tells: 'chapters', test: (h, t) => !WIKIPEDIA.test(h) && /\((manga|chapter)\)$/i.test(t) },
  // "Episode" 3,125, "Episodio" 147, "Episodes" 3
  { name: "a fan wiki's episode page", tells: 'episode', test: (h, t) => !WIKIPEDIA.test(h) && /^(Episode|Episodes|Episodio|Épisode)\b/i.test(t) },
  // the Toaru wiki's titles name the series first: "Toaru Kagaku no Railgun T Episode 01" (151 with the chapters')
  { name: "a fan wiki's page titled '<series> Episode NN'", tells: 'episode', test: (h, t) => !WIKIPEDIA.test(h) && /\bEpisode \d+(\.\d+)?$/i.test(t) },
  { name: "a fan wiki's page titled '<series> Manga Chapter NNN'", tells: 'chapters', test: (h, t) => !WIKIPEDIA.test(h) && /\bManga Chapter \d+(\.\d+)?( special)?$/i.test(t) },
  // "Chapter" 2,117, "Chapters" 46, "Kapitel" 13, "Capítulo" 3, "Volume" 107, "Volumes" 16; a series' own word for a
  // chapter: "Act" 233 (Sailor Moon, Rurouni Kenshin), "Scene" 77 (Claymore), "ACT.002" 37 (Skip Beat), "Lesson" 34
  // (Gintama, GTO), "Report" 10 (ReLIFE)
  { name: "a fan wiki's chapter or volume page", tells: 'chapters', test: (h, t) => !WIKIPEDIA.test(h) && /^(Chapter|Chapters|Chapitre|Kapitel|Capítulo|Volume|Volumes|Act|Scene|Lesson|Report)\b|^ACT\.\d/i.test(t) },
];

/** rule (iv): the entry's own `shows`, where it says outright what was read */
export const SHOWS_TELLS: readonly { says: RegExp; tells: Tells }[] = [
  { says: /\bevents( and their order)?( in the episode)? only\b/i, tells: 'episode' },
  { says: /^(chapter-level\b|a chapter-level summary\b)/i, tells: 'chapters' },
];

/** which rule set a row's `tells`: (i) the lineage's kind, (ii) the address, (iii) the record, (iv) the entry's
 * `shows`; null where none did and the row says nothing */
export type TellsRule = 'lineage' | 'address' | 'record' | 'shows';

/** what a source tells and which rule said it, or null and null */
export function tellsOf(o: { saidKind: ReadFromKind | null; url: string | null; site: ReadFromSite | null; shows: string | null }): { tells: Tells | null; by: TellsRule | null } {
  const said = o.saidKind ? TELLS_OF_SAID_KIND[o.saidKind] : undefined;
  if (said) return { tells: said, by: 'lineage' };
  const page = o.url ? pageTitleOf(o.url) : null;
  const byAddress = page ? ADDRESS_TELLS.find((p) => p.test(page.host, page.title)) : undefined;
  if (byAddress) return { tells: byAddress.tells, by: 'address' };
  if (o.site && o.site.tells.length === 1) return { tells: o.site.tells[0], by: 'record' };
  const shows = (o.shows ?? '').trim();
  const byShows = SHOWS_TELLS.find((s) => s.says.test(shows));
  if (byShows) return { tells: byShows.tells, by: 'shows' };
  return { tells: null, by: null };
}

const DAY = /\b(\d{4})-(\d{2})-(\d{2})(?!\d|T\d)/g;
/** a read verb: the page was read, fetched, viewed or opened (a fetch's own answer, `HTTP 200`, and a fetch's client,
 * `a plain client name`, say the same) */
const READ_VERB = /\b(read|re-?read|fetched|re-fetched|fetch|viewing|viewed|opened|HTTP 2\d\d|client name)\b/gi;
/** a stamp that is not a read: a capture, a publication, a printing, a calibration, a check, a revision, an edit */
const NOT_A_READ = /\b(captured|capture|published|publishedtime|published_time|datepublished|datemodified|modified|printed|calibrat\w*|checked|revision|written for|aired|airing|broadcast)\b/i;
/** words about a robots file or a refusal: a day said there is the day a door was read, never the page */
const ABOUT_A_DOOR = /\brobots\b|\brefus\w*|\bHTTP [45]\d\d\b|\b(403|404|429)\b|\bchallenge\b|\bdisallow\w*|\bcaptcha\b|\bblocked\b|\bSERVFAIL\b|\bdoes not resolve\b/i;
/** how far before a read verb its words are read for a robots file or a refusal */
const DOOR_REACH = 30;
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
 * it with no stamp of another kind between (NOT_A_READ: `captured`, `published`, `calibrated on`, `checked` …) and no
 * word of a robots file or a refusal from just before that verb to the day (ABOUT_A_DOOR); or when `and` / `or` joins
 * it to a read day just before (`read 2026-12-16 by the first reader and 2026-12-17 by the second`). A stamp with a
 * time (`2012-09-17T15:00:02Z`) is no day here */
export function readDayOf(lineage: string | null): string | null {
  const text = lineage ?? '';
  let latest: string | null = null, lastDateEnd = 0, lastWasRead = false;
  for (const m of text.matchAll(DAY)) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (!isCalendarDay(y, mo, d)) continue;
    const before = text.slice(0, m.index);
    const clauseStart = before.lastIndexOf(';') + 1;
    const from = Math.max(clauseStart, lastDateEnd, m.index - READ_REACH);
    const span = text.slice(from, m.index);
    const verbs = [...span.matchAll(READ_VERB)];
    const verbAt = verbs.length ? from + verbs[verbs.length - 1].index : -1;
    const after = verbAt >= 0 ? text.slice(verbAt, m.index) : null;
    const door = verbAt >= 0 && ABOUT_A_DOOR.test(text.slice(Math.max(clauseStart, verbAt - DOOR_REACH), m.index));
    const between = text.slice(lastDateEnd, m.index);
    const read = (after !== null && !NOT_A_READ.test(after) && !door) || (lastWasRead && !between.includes(';') && between.length <= 60 && AND_AFTER_READ.test(between));
    lastDateEnd = m.index + m[0].length;
    lastWasRead = read;
    if (read && (latest === null || m[0] > latest)) latest = m[0];
  }
  return latest;
}

/** one entry no row could be made of: its place in the list (from 1), the entry as written, and why */
export type Unplaced = { index: number; entry: unknown; reason: string };
/** a row, with where it came from: the entry it was made of (from 1), where no record names its host the host, and
 * which rule set its `tells` (null: not said) */
export type PlacedSource = { entry: ReadFromEntry; index: number; noRecordHost: string | null; tellsBy: TellsRule | null };
export type FromVerdict = {
  /** the rows, one a page and a kind (or one a distinct lineage and kind where there is no URL), in the order first cited */
  entries: ReadFromEntry[];
  placed: PlacedSource[];
  /** the entries that cited a page (or words) an earlier entry already cited as the same kind: folded into it */
  folded: number;
  unplaced: Unplaced[];
};

const words = (v: unknown): string | null => (typeof v === 'string' && v.trim() !== '' ? v.trim() : null);
const SCHEME = /^(https?:)?\/\//i;
/** the address free words open with (`tv-tokyo.co.jp/contents/…`, `en.wikipedia.org, '…'`), or null */
const openingAddress = (w: string): string | null => {
  const token = w.split(/[\s,]/)[0];
  return hostOf(token) !== null && !token.startsWith('/') ? token : null;
};
/** the reader a scan read's words name: a record of a reader whose host's name (`mangadex` of mangadex.org) stands in
 * them as a word, the first to appear; null where none or the words name two at one place */
export function readerNamed(text: string): ReadFromSite | null {
  const lower = text.toLowerCase();
  let best: { at: number; site: ReadFromSite } | null = null;
  for (const s of SITES.filter((x) => x.kind === 'scan_reader')) {
    for (const h of s.hosts) {
      const labels = h.split('.');
      const name = labels[labels.length - 2];
      if (!name || name.length < 4) continue;
      const m = new RegExp(`(^|[^a-z0-9])${name}([^a-z0-9]|$)`).exec(lower);
      if (m && (best === null || m.index < best.at)) best = { at: m.index, site: s };
    }
  }
  return best?.site ?? null;
}

/** an entry as the verdict wrote it, as a URL, words and `shows`: an object's url, lineage (or `what`) and shows; a
 * string that opens with a scheme is a URL, the words after it (if any) its lineage, whole; any other string is words */
function readEntry(e: unknown): { url: string | null; lineage: string | null; shows: string | null } | { refused: string } {
  if (typeof e === 'string') {
    const t = e.trim();
    if (!t) return { refused: 'an empty line: neither a URL nor words' };
    if (!SCHEME.test(t)) return { url: null, lineage: t, shows: null };
    const url = t.split(/\s/)[0];
    return { url, lineage: url === t ? null : t, shows: null };
  }
  if (typeof e !== 'object' || e === null || Array.isArray(e)) return { refused: `not a URL, words or an object of them (${Array.isArray(e) ? 'a list' : typeof e})` };
  const o = e as Record<string, unknown>;
  if (o.url !== undefined && o.url !== null && typeof o.url !== 'string') return { refused: `its url is not words (${typeof o.url})` };
  const url = words(o.url), lineage = words(o.lineage) ?? words(o.what);
  if (url === null && lineage === null) return { refused: 'neither a URL nor a lineage' };
  return { url, lineage, shows: words(o.shows) };
}

/** one list's source entries, as the verdict wrote them, to read-from rows. `writtenBy` the position's rows' writer
 * and `verdict` the verdict file (a repo path) or null: every row takes both (a reading's sources leave them out and the
 * apply sets them) */
export function readFromOfVerdict(sources: readonly unknown[], o: { writtenBy: EpisodeChapterWriter; verdict: string | null }): FromVerdict {
  const placed: PlacedSource[] = [], unplaced: Unplaced[] = [];
  const at = new Map<string, PlacedSource>();
  let folded = 0;
  sources.forEach((raw, i) => {
    const index = i + 1;
    const got = readEntry(raw);
    if ('refused' in got) { unplaced.push({ index, entry: raw, reason: got.refused }); return; }
    if (got.url !== null && ROBOTS.test(got.url)) { unplaced.push({ index, entry: raw, reason: 'a robots file: what a site allows, not a source' }); return; }
    let saidKind = kindOfLineage(got.lineage);
    let match = got.url !== null ? siteOf(got.url) : null;
    let site: ReadFromSite | null = match?.site ?? null;
    if (got.url === null) {
      const text = got.lineage!;
      const address = openingAddress(text);
      if (address) { match = siteOf(address); site = match?.site ?? null; }
      if (!saidKind && SCAN_READ.test(text)) { saidKind = 'scan_reader'; site = site ?? readerNamed(text); }
      if (!saidKind && !address) { unplaced.push({ index, entry: raw, reason: 'words with no URL that name no page and no kind of reading' }); return; }
    }
    const archived = (got.url !== null && isArchiveCopy(got.url)) || (match?.archived ?? false) || SAYS_ARCHIVE.test(got.lineage ?? '');
    const kind = saidKind ?? site?.kind ?? 'another_site';
    if (!isEpisodeChapterSourceKind(kind)) { unplaced.push({ index, entry: raw, reason: `kind '${kind}' is not a word of the vocabulary` }); return; }
    const read_on = readDayOf(got.lineage);
    const key = `${got.url !== null ? `url ${got.url}` : `words ${got.lineage}`}\t${kind}`;
    const first = at.get(key);
    if (first) {
      // the same page as the same kind: one source, its first words kept, the latest day any of its entries was read
      folded++;
      if (read_on !== null && (first.entry.read_on === null || read_on > first.entry.read_on)) first.entry.read_on = read_on;
      return;
    }
    const { tells, by } = tellsOf({ saidKind, url: got.url, site, shows: got.shows });
    const entry: ReadFromEntry = { chapter: null, tells, kind, site: site?.id ?? null, url: got.url, archived, read_on, lineage: got.lineage, verdict: o.verdict, written_by: o.writtenBy };
    const faults = readFromFaults(entry);
    if (faults.length) { unplaced.push({ index, entry: raw, reason: faults.join('; ') }); return; }
    const noRecordHost = site ? null : got.url !== null ? hostOf(got.url) ?? '(no host)' : hostOf(openingAddress(got.lineage!) ?? '');
    const p: PlacedSource = { entry, index, noRecordHost, tellsBy: by };
    at.set(key, p);
    placed.push(p);
  });
  return { entries: placed.map((p) => p.entry), placed, folded, unplaced };
}

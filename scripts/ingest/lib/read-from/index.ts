// READ FROM — the one register of the sites and sources the research and the pipeline read from (RM96; Sean's
// ruling of 2026-12-17, call 78). The records are in one file a group (./sites-*.ts); this file only reads them.
//
// Read by: the docs generator (scripts/restructure/gen-read-from.ts → docs/read-from.md, and tool-hosts.json beside
// this file, which batch26/wcget.py reads), ledger-check (checkSites), and the register's tests. Pure: no database,
// no file read, no clock (P2); a check that needs the disk is handed a function that reads it.
import { ARCHIVE_SITES } from './sites-archives';
import { EPISODE_SITES } from './sites-episode';
import { PIPELINE_SITES } from './sites-pipeline';
import { READER_SITES } from './sites-readers';
import { REFUSED_SITES } from './sites-refused';
import { WIKI_SITES } from './sites-wikis';
import {
  CLOSED_STANDINGS,
  CONFIDENCE_CAPS,
  JOIN_KEYS,
  LANGUAGES,
  LOOK_AGAIN_DAYS,
  MARK_MAX,
  MARK_MIN,
  NEVER_A_DOOR,
  READ_FROM_KINDS,
  STAGING_TABLES,
  STANDINGS,
  TELLS,
} from './types';
import type { ReadFromKind, ReadFromSite, Standing } from './types';

export * from './types';

/** every record, in the order the doc shows them within a kind */
export const SITES: ReadFromSite[] = [...PIPELINE_SITES, ...WIKI_SITES, ...READER_SITES, ...EPISODE_SITES, ...ARCHIVE_SITES, ...REFUSED_SITES];

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;
const isDay = (s: string | undefined): boolean => {
  const m = s ? DAY.exec(s) : null;
  if (!m) return false;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3];
};
/** a day (YYYY-MM-DD) plus n days, by the calendar: no clock is read */
export const addDays = (day: string, n: number): string => {
  const m = DAY.exec(day);
  if (!m) throw new Error(`addDays: '${day}' is not YYYY-MM-DD`);
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + n)).toISOString().slice(0, 10);
};

export const isClosed = (standing: Standing): boolean => CLOSED_STANDINGS.includes(standing);
/** a closed door's day to look again: its own, or LOOK_AGAIN_DAYS after its standing was read; null for an open site
 * and for a kind that is never a door (my viewing) */
export const lookAgainOn = (site: ReadFromSite): string | null =>
  isClosed(site.standing) && !NEVER_A_DOOR.includes(site.kind) ? site.lookAgainOn ?? addDays(site.standingReadOn, LOOK_AGAIN_DAYS) : null;

export type SiteMatch = {
  site: ReadFromSite;
  /** the host the match was made on (the inner page's host for an archive's copy) */
  host: string;
  /** the address is the Internet Archive's copy of the page */
  archived: boolean;
  by: 'prefix' | 'host' | 'www' | 'suffix';
};

const HOST_OK = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
/** an address as host (lower case; no user, port, trailing dot) and path, the path both as written and lower-cased.
 * Takes a URL with any scheme, a leading `//`, or none, with or without a query or a fragment; null for free text */
function parse(urlOrHost: string): { host: string; path: string; rawPath: string } | null {
  const m = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?([^/?#\s]+)([^?#\s]*)/i.exec(urlOrHost.trim()); // a scheme only where `//` follows: `host:443/x` keeps its host
  if (!m) return null;
  const host = m[1].toLowerCase().replace(/^.*@/, '').replace(/:\d*$/, '').replace(/\*+$/, '').replace(/\.+$/, '');
  if (!HOST_OK.test(host)) return null;
  return { host, path: m[2].toLowerCase(), rawPath: m[2] };
}

const BY_HOST = new Map<string, ReadFromSite>();
const SUFFIXES: [string, ReadFromSite][] = [];
const PREFIXES: [string, ReadFromSite][] = [];
for (const s of SITES) {
  for (const h of s.hosts) BY_HOST.set(h, s);
  for (const x of s.hostSuffixes ?? []) SUFFIXES.push([x, s]);
  for (const p of s.urlPrefixes ?? []) PREFIXES.push([p, s]);
}
SUFFIXES.sort((a, b) => b[0].length - a[0].length);
PREFIXES.sort((a, b) => b[0].length - a[0].length);

const WAYBACK = 'web.archive.org';
/** the record a URL or a host is read from. The address is normalized first (parse); then a record's path on a shared
 * host (longest first), the exact host, the host with `www.` added or taken off, the longest host suffix; null when
 * no record names it. The Internet Archive's copy of a page (web.archive.org/web/<stamp>/<url>, the stamp optional,
 * the wrapper in any of the forms parse takes) is the inner page's site with `archived: true` (null when no record
 * names that site); any other web.archive.org address is the Wayback Machine's own record */
export function siteOf(urlOrHost: string): SiteMatch | null {
  const p = parse(urlOrHost);
  if (!p) return null;
  if (p.host === WAYBACK) {
    const web = /^\/web\/(?:\d+[a-z_]*\*?\/)?(.+)$/i.exec(p.rawPath);
    if (web) {
      const m = siteOf(web[1]);
      return m ? { ...m, archived: true } : null;
    }
  }
  const at = p.host + p.path;
  for (const [prefix, site] of PREFIXES) if (at === prefix || at.startsWith(prefix + '/')) return { site, host: p.host, archived: false, by: 'prefix' };
  const exact = BY_HOST.get(p.host);
  if (exact) return { site: exact, host: p.host, archived: false, by: 'host' };
  const folded = BY_HOST.get(p.host.startsWith('www.') ? p.host.slice(4) : `www.${p.host}`);
  if (folded) return { site: folded, host: p.host, archived: false, by: 'www' };
  for (const [suffix, site] of SUFFIXES) if (p.host.endsWith(suffix)) return { site, host: p.host, archived: false, by: 'suffix' };
  return null;
}

/** a page's path and query (`/forum/?topicid=637237`), the inner page's for an archive's copy; null for words. What a
 * record's tellsWhen patterns are tested on */
export function pagePathOf(url: string): string | null {
  const t = url.trim();
  if (!parse(t)) return null;
  const web = /^(?:[a-z][a-z0-9+.-]*:\/\/|\/\/)?web\.archive\.org(?::\d+)?\/web\/(?:\d+[a-z_]*\*?\/)?(.+)$/i.exec(t);
  if (web) return pagePathOf(web[1]);
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(t) ? t : `http://${t}`); return u.pathname + u.search; } catch { return null; }
}

/** the kind of source a URL or a host is read from, or null */
export const kindOf = (urlOrHost: string): ReadFromKind | null => siteOf(urlOrHost)?.site.kind ?? null;

/** the hosts the shared fetch tool (batch26/wcget.py) may reach: every host of a record read through it only */
export const toolHosts = (sites: ReadFromSite[] = SITES): string[] =>
  sites.filter((s) => s.standing === 'read through the shared tool only').flatMap((s) => s.hosts).sort();

/** the closed doors, by the day each is looked at again, earliest first */
/** the closed doors whose look-again day is `today` or earlier (a day the caller hands in: no clock is read) */
export const dueToLookAgain = (today: string, sites: ReadFromSite[] = SITES) => closedDoors(sites).filter((d) => d.lookAgainOn <= today);

export const closedDoors = (sites: ReadFromSite[] = SITES): { site: ReadFromSite; lookAgainOn: string }[] =>
  sites
    .filter((s) => lookAgainOn(s) !== null)
    .map((site) => ({ site, lookAgainOn: lookAgainOn(site)! }))
    .sort((a, b) => a.lookAgainOn.localeCompare(b.lookAgainOn) || a.site.id.localeCompare(b.site.id));

const KEBAB = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;
const RULED_BY = /^(call \d+|RM\d+ call \d+|S\d+|Sean, unnumbered)$/;
const has = <T extends string>(list: readonly T[], v: unknown): v is T => typeof v === 'string' && (list as readonly string[]).includes(v);

const count = (text: string, mark: string) => text.split(mark).length - 1;

/** the register's own check: every id unique and kebab-case, no host, suffix or path in two records, every closed list
 * respected and every standing word in use, every day a real day, a closed door's look-again day after its reading,
 * every home's mark 10 to 60 characters and (given `read`, a file's text or null) found exactly once in its file.
 * A look-again day already past is not an error: the doc lists it as due. Returns the errors; an empty list is a pass */
export function checkSites(sites: ReadFromSite[] = SITES, opts: { read?: (path: string) => string | null } = {}): string[] {
  const errors: string[] = [];
  for (const st of STANDINGS) if (!sites.some((s) => s.standing === st)) errors.push(`standing '${st}' is used by no record: take it out of STANDING_MEANS`);
  const seenKind = new Set<string>();
  for (const k of READ_FROM_KINDS) {
    if (seenKind.has(k)) errors.push(`kind '${k}' is listed twice in READ_FROM_KINDS`);
    seenKind.add(k);
  }
  const ids = new Set<string>();
  const owner = new Map<string, string>();
  const claim = (key: string, id: string) => {
    const o = owner.get(key);
    if (o && o !== id) errors.push(`${id}: ${key} is also claimed by ${o}`);
    else if (o) errors.push(`${id}: ${key} is listed twice`);
    owner.set(key, id);
  };
  for (const s of sites) {
    const id = s.id;
    if (!KEBAB.test(id)) errors.push(`${id}: id is not kebab-case`);
    if (ids.has(id)) errors.push(`${id}: duplicate id`);
    ids.add(id);
    if (!s.name?.trim()) errors.push(`${id}: no name`);
    if (!s.serves?.trim()) errors.push(`${id}: no serves`);
    if (!s.how?.trim()) errors.push(`${id}: no how`);
    for (const h of s.hosts) {
      if (!HOST.test(h)) errors.push(`${id}: host '${h}' is not a lower-case host with no scheme or port`);
      claim(`host ${h}`, id);
    }
    for (const x of s.hostSuffixes ?? []) {
      if (!x.startsWith('.') || !HOST.test(x.slice(1))) errors.push(`${id}: suffix '${x}' is not '.<host>'`);
      claim(`suffix ${x}`, id);
    }
    for (const p of s.urlPrefixes ?? []) {
      const [host, ...rest] = p.split('/');
      if (!HOST.test(host) || !rest.length || p !== p.toLowerCase() || p.endsWith('/')) errors.push(`${id}: prefix '${p}' is not a lower-case host and path`);
      claim(`prefix ${p}`, id);
    }
    if (!has(READ_FROM_KINDS, s.kind)) errors.push(`${id}: kind '${s.kind}' is not one of the ${READ_FROM_KINDS.length}`);
    // an empty `tells` is allowed: a record says what its pages tell only where its `serves` or a home says it (RM96 piece 3)
    if (!Array.isArray(s.tells)) errors.push(`${id}: tells is not a list`);
    // each kind of page with one real address from the verdicts: it must match its own pattern and no earlier one, so a
    // pattern that swallows a later one, or one path listed twice with two words, fails here
    const earlier: RegExp[] = [];
    (s.tellsWhen ?? []).forEach((w, i) => {
      let rx: RegExp | null = null;
      if (typeof w.path !== 'string' || !w.path.startsWith('^/')) errors.push(`${id}: tellsWhen path '${w.path}' does not open '^/'`);
      else { try { rx = new RegExp(w.path); } catch { errors.push(`${id}: tellsWhen path '${w.path}' is not a pattern`); } }
      if (!has(TELLS, w.tells)) errors.push(`${id}: tellsWhen tells '${w.tells}' is not one of ${TELLS.join(', ')}`);
      const at = typeof w.example === 'string' ? pagePathOf(w.example) : null;
      if (at === null || siteOf(w.example)?.site.id !== id) errors.push(`${id}: tellsWhen ${i + 1}'s example '${w.example}' is not an address of this record`);
      else {
        if (rx && !rx.test(at)) errors.push(`${id}: tellsWhen ${i + 1}'s example '${w.example}' does not match its own path '${w.path}'`);
        const first = earlier.findIndex((e) => e.test(at));
        if (first >= 0) errors.push(`${id}: tellsWhen ${i + 1}'s example '${w.example}' is taken first by tellsWhen ${first + 1}`);
      }
      if (rx) earlier.push(rx);
    });
    for (const t of s.tells ?? []) if (!has(TELLS, t)) errors.push(`${id}: tells '${t}' is not one of ${TELLS.join(', ')}`);
    if (new Set(s.tells).size !== s.tells?.length) errors.push(`${id}: a word in tells is listed twice`);
    if (!has(STANDINGS, s.standing)) errors.push(`${id}: standing '${s.standing}' is not one of the ${STANDINGS.length}`);
    if (!isDay(s.standingReadOn)) errors.push(`${id}: standingReadOn '${s.standingReadOn}' is not a day`);
    if (s.lookAgainOn !== undefined) {
      if (!isDay(s.lookAgainOn)) errors.push(`${id}: lookAgainOn '${s.lookAgainOn}' is not a day`);
      else if (lookAgainOn({ ...s, lookAgainOn: undefined }) === null) errors.push(`${id}: lookAgainOn on a site that is no closed door ('${s.standing}', ${s.kind})`);
      else if (s.lookAgainOn <= s.standingReadOn) errors.push(`${id}: lookAgainOn is not after standingReadOn`);
    }
    if (s.confidenceCap !== null && !has(CONFIDENCE_CAPS, s.confidenceCap)) errors.push(`${id}: confidenceCap '${s.confidenceCap}' is not high, medium or null`);
    if (s.language !== undefined && !has(LANGUAGES, s.language)) errors.push(`${id}: language '${s.language}' is not one of ${LANGUAGES.join(', ')}`);
    if (s.joinKey !== undefined && !has(JOIN_KEYS, s.joinKey)) errors.push(`${id}: joinKey '${s.joinKey}' is not one of ${JOIN_KEYS.join(', ')}`);
    for (const t of s.pipeline?.stagesIn ?? []) if (!has(STAGING_TABLES, t)) errors.push(`${id}: stagesIn '${t}' is not a staging table`);
    if ((s.ruledBy === undefined) !== (s.ruledOn === undefined)) errors.push(`${id}: ruledBy and ruledOn go together`);
    if (s.ruledBy !== undefined && !RULED_BY.test(s.ruledBy)) errors.push(`${id}: ruledBy '${s.ruledBy}' is not "call N", "RM<n> call N", "S<n>" or "Sean, unnumbered"`);
    if (s.ruledOn !== undefined && !isDay(s.ruledOn)) errors.push(`${id}: ruledOn '${s.ruledOn}' is not a day`);
    if (s.standing === 'not surveyed' && !s.cited && !s.pipeline) errors.push(`${id}: 'not surveyed' holds only what the verdicts show: its citation count (cited) is missing`);
    if (s.cited && (!Number.isInteger(s.cited.entries) || s.cited.entries < 1)) errors.push(`${id}: cited.entries is not a positive whole number`);
    if (!s.homes?.length) errors.push(`${id}: no home`);
    for (const h of s.homes ?? []) {
      if (!h.path || h.path.startsWith('/') || h.path.includes('..')) {
        errors.push(`${id}: home '${h.path}' is not a path from the repo's root`);
        continue;
      }
      if (typeof h.mark !== 'string' || h.mark.length < MARK_MIN || h.mark.length > MARK_MAX || /\n/.test(h.mark))
        errors.push(`${id}: home ${h.path} mark '${h.mark}' is not one line of ${MARK_MIN} to ${MARK_MAX} characters`);
      else if (opts.read) {
        const text = opts.read(h.path);
        if (text === null) errors.push(`${id}: home '${h.path}' does not exist`);
        else {
          const n = count(text, h.mark);
          if (n !== 1) errors.push(`${id}: home ${h.path} mark '${h.mark}' is found ${n} times, not once`);
        }
      }
    }
  }
  return errors;
}

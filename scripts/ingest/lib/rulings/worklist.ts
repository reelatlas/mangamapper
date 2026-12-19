// RM81's worklist, pure: every ruling in the maps with its day and tier (./tier.ts), what it cites, the kinds of source
// those cites rest on (the Read-from register, lib/read-from/#siteOf), the strongest of them, and whether a stronger
// kind is in reach (the subtitle mirror's folders, SUB-SURVEY-3). Read by scripts/restructure/rulings-worklist.ts,
// which reads the files and hands their text here. No database, no clock, no fetch (P2): a cite's kind is read from
// the register and from the repo's own files, never from the web.
import { sourceEntries } from '../read-from/coverage';
import { SCHEME } from '../read-from/from-verdict';
import { siteOf } from '../read-from/index';
import type { ReadFromKind } from '../read-from/types';
import type { RulingEntry } from './types';
import { TIER_NAMES, tierOf, type Tier } from './tier';

/** the register's thirteen kinds, strongest first: the work itself read or watched (my viewing, a subtitle track,
 * stills, a reader's pages, the publisher's or licensor's page), then pages written about it, then the catalogs.
 * The session's reading of RM81's "a stronger kind" (a subtitle track, a publisher's page, a reader), 2026-12-19;
 * mine to reorder, and one list: the order of the worklist reads only this */
export const KIND_STRENGTH: readonly ReadFromKind[] = [
  'my_viewing',
  'subtitle_track',
  'stills',
  'scan_reader',
  'licensor',
  'episode_writeup',
  'wikipedia',
  'a_fan_wiki',
  'anime_filler_guide',
  'anime_filler_list',
  'mangaupdates',
  'anilist',
  'another_site',
];
/** the strongest kind of a row that cites no URL the register knows, directly or inside a file */
export const NO_KIND = 'none';
export type Strongest = ReadFromKind | typeof NO_KIND;
/** higher is stronger; NO_KIND is 0 */
export const strengthOf = (k: Strongest): number => (k === NO_KIND ? 0 : KIND_STRENGTH.length - KIND_STRENGTH.indexOf(k));

/** what a file of the repo is, for a cite that names one: its text, a folder, or nothing there */
export type Look = { file: string } | { dir: true } | null;
export type CiteReading =
  | { cite: string; as: 'url'; url: string; site: string | null; kind: ReadFromKind | null; archived: boolean }
  | { cite: string; as: 'record' }
  | { cite: string; as: 'verdict'; path: string; kinds: ReadFromKind[]; urls: number; noRecord: number }
  | { cite: string; as: 'repo file'; path: string }
  | { cite: string; as: 'moved'; path: string; now: string; by: MovedBy; kinds: ReadFromKind[]; urls: number; noRecord: number }
  | { cite: string; as: 'missing file'; path: string }
  | { cite: string; as: 'free text' };

const URL_IN_TEXT = /(?:https?:)?\/\/[^\s"'<>`|\])]+|\bweb\.archive\.org\/web\/[^\s"'<>`|\])]+/gi;
const REPO_ROOT = /^(?:scripts|docs|src|supabase|e2e|public|\.claude|\.agents)\//;
const FILE_EXT = /\.(?:json|jsonl|md|ts|tsx|mjs|js|py|sql|txt|html|csv)$/i;
const CHANGELOG_SECTION = /^(?:docs\/changelog\.md\s*)?§\s*\d/;
const TRAILING = /[.,;:)]+$/;

/** a cite's path as written: its first word, with any `#anchor` or `:line` taken off */
const pathOf = (cite: string): string => cite.trim().split(/\s+/)[0].replace(/#.*$/, '').replace(/:\d+(?::\d+)?$/, '').replace(TRAILING, '');

/** the URLs a file's text holds: every address with a scheme or an archive's copy, and for JSON every `sources` and
 * `citations` entry (lib/read-from/coverage.ts#sourceEntries, the verdicts' own reading), once each */
export function urlsIn(path: string, text: string): string[] {
  const out = new Set<string>();
  for (const m of text.match(URL_IN_TEXT) ?? []) out.add(m.replace(TRAILING, ''));
  if (/\.json$/i.test(path)) {
    let json: unknown;
    try { json = JSON.parse(text); } catch { json = null; }
    for (const e of sourceEntries(json)) if (siteOf(e)) out.add(e.trim());
  }
  return [...out];
}

/** how a moved file was found: git's own record of the rename, or the same file name under the history folder */
export type MovedBy = 'git' | 'history';
/** where the files cited have moved: git's renames, old path to the path it ended at, and the files under
 * scripts/ingest/history/ by their file name */
export type MoveRecord = { renames: ReadonlyMap<string, string>; history: ReadonlyMap<string, readonly string[]> };
export const NO_MOVES: MoveRecord = { renames: new Map(), history: new Map() };
export const HISTORY_DIR = 'scripts/ingest/history';

/** git's renames, read once for the repo (`git log --diff-filter=R --name-status --format=`, newest first): each old
 * path to the last path its chain of renames reached. Where one old path was renamed twice, the newest rename wins */
export function renamesOf(nameStatus: string): Map<string, string> {
  const step = new Map<string, string>();
  for (const line of nameStatus.split('\n')) {
    const m = /^R\d*\t([^\t]+)\t([^\t]+)$/.exec(line.trim());
    if (m && !step.has(m[1])) step.set(m[1], m[2]);
  }
  const out = new Map<string, string>();
  for (const from of step.keys()) {
    let at = from;
    const seen = new Set<string>([at]);
    while (step.has(at) && !seen.has(step.get(at)!)) { at = step.get(at)!; seen.add(at); }
    out.set(from, at);
  }
  return out;
}

/** the files under the history folder by their file name, from a listing of paths */
export function historyByName(paths: readonly string[]): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const p of paths) {
    const name = p.split('/').pop()!;
    out.set(name, [...(out.get(name) ?? []), p].sort());
  }
  return out;
}

/** where a cited path that is not there now is: git's rename first, where the file it reached is there; else the one
 * file of that name under the history folder (two of one name is no answer); else null */
export function movedTo(path: string, look: (path: string) => Look, moves: MoveRecord): { now: string; by: MovedBy } | null {
  const isFile = (p: string) => { const l = look(p); return !!l && 'file' in l; };
  const git = moves.renames.get(path);
  if (git && git !== path && isFile(git)) return { now: git, by: 'git' };
  const named = (moves.history.get(path.split('/').pop()!) ?? []).filter(isFile);
  return named.length === 1 ? { now: named[0], by: 'history' } : null;
}

/** what a file of the repo gives: for a JSON or markdown file, the kinds of the URLs inside it */
function kindsInFile(path: string, text: string): { kinds: ReadFromKind[]; urls: number; noRecord: number } {
  if (!/\.(?:json|md)$/i.test(path)) return { kinds: [], urls: 0, noRecord: 0 };
  const urls = urlsIn(path, text);
  const kinds: ReadFromKind[] = [];
  let noRecord = 0;
  for (const u of urls) {
    const m = siteOf(u);
    if (m) kinds.push(m.site.kind);
    else noRecord++;
  }
  return { kinds: byStrength(kinds), urls: urls.length, noRecord };
}

/** a span of a script's text as scriptSpans reads it: a comment, a plain string (a quoted string, or a template with
 * no `${}`), a template with a substitution, or a regex literal */
export type ScriptSpan = { as: 'comment' | 'string' | 'template' | 'regex'; text: string };
/** the words after which a `/` opens a regex literal, not a division */
const REGEX_AFTER_WORD = new Set(['return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'instanceof', 'yield', 'await']);
const WORD_CHAR = /[A-Za-z0-9_$]/;

/** a script's comments, strings, templates and regex literals, in the order they open. A JavaScript lexer of its
 * own, no compiler, since the rulings index re-exports this file; a `/` opens a regex where the token before it
 * cannot end an expression (an operator, an opening bracket, a keyword such as `return`), else it is a division.
 * Held against TypeScript's own parser over every script under scripts/ingest/history/ by its test */
export function scriptSpans(src: string): ScriptSpan[] {
  const spans: ScriptSpan[] = [];
  let i = 0;
  const regex = () => {
    const start = i++;
    let inClass = false;
    while (i < src.length && src[i] !== '\n') {
      const c = src[i];
      if (c === '\\') { i += 2; continue; }
      if (c === '[') inClass = true;
      else if (c === ']') inClass = false;
      else if (c === '/' && !inClass) break;
      i++;
    }
    i++;
    while (i < src.length && /[a-z]/i.test(src[i])) i++;
    spans.push({ as: 'regex', text: src.slice(start, i) });
  };
  const template = () => {
    const start = ++i;
    let subs = false;
    while (i < src.length && src[i] !== '`') {
      if (src[i] === '\\') i += 2;
      else if (src[i] === '$' && src[i + 1] === '{') { subs = true; i += 2; code(true); i++; }
      else i++;
    }
    spans.push({ as: subs ? 'template' : 'string', text: src.slice(start, i) });
    i++;
  };
  /** code up to the end, or, inside a template's `${`, up to its closing `}` */
  const code = (inSub: boolean) => {
    let depth = 0;
    let regexOk = true;
    while (i < src.length) {
      const c = src[i];
      const n = src[i + 1];
      if (c === '/' && n === '/') {
        const e = src.indexOf('\n', i);
        const end = e < 0 ? src.length : e;
        spans.push({ as: 'comment', text: src.slice(i + 2, end) });
        i = end;
      } else if (c === '/' && n === '*') {
        const e = src.indexOf('*/', i + 2);
        spans.push({ as: 'comment', text: src.slice(i + 2, e < 0 ? src.length : e) });
        i = e < 0 ? src.length : e + 2;
      } else if (c === "'" || c === '"') {
        const start = ++i;
        while (i < src.length && src[i] !== c && src[i] !== '\n') i += src[i] === '\\' ? 2 : 1;
        spans.push({ as: 'string', text: src.slice(start, i) });
        i++;
        regexOk = false;
      } else if (c === '`') {
        template();
        regexOk = false;
      } else if (c === '/') {
        if (regexOk) { regex(); regexOk = false; } else { i++; regexOk = true; }
      } else if (WORD_CHAR.test(c)) {
        const start = i;
        while (i < src.length && WORD_CHAR.test(src[i])) i++;
        regexOk = REGEX_AFTER_WORD.has(src.slice(start, i));
      } else if (/\s/.test(c)) {
        i++;
      } else {
        if (inSub && c === '{') depth++;
        if (inSub && c === '}') { if (depth === 0) return; depth--; }
        regexOk = c !== ')' && c !== ']';
        i++;
      }
    }
  };
  code(false);
  return spans;
}

/** a bare address in words (`animefillerguide.com/anime/claymore`): counted only where the register knows its host,
 * since a bare word with dots is as often a file name */
const BARE_HOST = /(?<![\w@./:-])(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/[^\s"'<>`|\])]*)?/gi;
/** the URLs in a span's words: every address with a scheme or an archive's copy, then every bare address whose host
 * the register knows */
export function urlsInWords(text: string): string[] {
  const out: string[] = [];
  const rest = text.replace(URL_IN_TEXT, (m) => { out.push(m.replace(TRAILING, '')); return ' '; });
  for (const m of rest.match(BARE_HOST) ?? []) { const u = m.replace(TRAILING, ''); if (siteOf(u)) out.push(u); }
  return out;
}

/** the URLs a script names, once each: those in its comments and its strings are read (someone once read that page);
 * a URL that is itself code is skipped: any in a regex literal (a pattern to match), and in a template one whose own
 * text holds a `${}` (an address built to fetch). A template's other URLs are words around a substitution (a note
 * that names the page it was read from) and are read */
export type ScriptUrls = { read: string[]; skipped: { url: string; in: 'template' | 'regex' }[] };
const SCRIPT_MEMO = new Map<string, ScriptUrls>();
export function scriptUrls(text: string): ScriptUrls {
  const memo = SCRIPT_MEMO.get(text);
  if (memo) return memo;
  const read = new Set<string>();
  const skipped = new Map<string, 'template' | 'regex'>();
  for (const s of scriptSpans(text))
    for (const u of urlsInWords(s.text)) {
      if (s.as === 'comment' || s.as === 'string' || (s.as === 'template' && !u.includes('${'))) read.add(u);
      else if (!skipped.has(u)) skipped.set(u, s.as === 'regex' ? 'regex' : 'template');
    }
  const out: ScriptUrls = { read: [...read], skipped: [...skipped].filter(([u]) => !read.has(u)).map(([url, k]) => ({ url, in: k })) };
  SCRIPT_MEMO.set(text, out);
  return out;
}

/** the kind a URL named in a script gives: its register record's kind, or this for a host with no record */
export const NO_RECORD = 'no record';
export type NamedKind = ReadFromKind | typeof NO_RECORD;
/** the cited files a ruling's named-in-a-script kinds are read from: a `.ts` file in the repo, where it is cited or
 * where it has moved */
const SCRIPT_FILE = /\.ts$/i;
export const scriptPathOf = (r: CiteReading): string | null =>
  r.as === 'repo file' && SCRIPT_FILE.test(r.path) ? r.path : r.as === 'moved' && SCRIPT_FILE.test(r.now) ? r.now : null;
/** the kinds of the URLs a ruling's cited scripts name (scriptUrls' read ones), strongest first, "no record" last,
 * each once. Kept apart from the verdicts' kinds: it never enters `strongest` */
export function namedInScriptOf(readings: readonly CiteReading[], look: (path: string) => Look): NamedKind[] {
  const kinds: ReadFromKind[] = [];
  let noRecord = false;
  for (const r of readings) {
    const p = scriptPathOf(r);
    const there = p ? look(p) : null;
    if (!there || !('file' in there)) continue;
    for (const u of scriptUrls(there.file).read) {
      const m = siteOf(u);
      if (m) kinds.push(m.site.kind);
      else noRecord = true;
    }
  }
  return [...byStrength(kinds), ...(noRecord ? [NO_RECORD] as const : [])];
}

/** what a ruling's kinds come from, for the counts: a kind from its own cites (a URL or a verdict), only kinds named
 * in a script, or neither */
export const SOURCE_CLASSES = ['verdict kinds', 'script only', 'none'] as const;
export type SourceClass = (typeof SOURCE_CLASSES)[number];
export const sourceClassOf = (r: Pick<WorklistRow, 'strongest' | 'named_in_script'>): SourceClass =>
  r.strongest !== NO_KIND ? 'verdict kinds' : r.named_in_script.length ? 'script only' : 'none';

/** a kind list, strongest first, each once */
export const byStrength = (kinds: Iterable<ReadFromKind>): ReadFromKind[] => [...new Set(kinds)].sort((a, b) => strengthOf(b) - strengthOf(a));

/** how one cite is read. A URL (a scheme, `//`, or a host the register knows): its record and kind, or no record; a
 * changelog §: a record; a repo path: a verdict when it is a JSON or markdown file in the repo (with the kinds of the
 * URLs inside it), a repo file when it is another file or a folder; a path with nothing there that has moved
 * (movedTo), the file where it is now, read the same way; a missing file when neither finds it; else free text.
 * `look` reads the repo and `moves` is the record of moves: the caller's, so this stays pure */
export function readCite(cite: string, look: (path: string) => Look, moves: MoveRecord = NO_MOVES): CiteReading {
  const t = cite.trim();
  if (CHANGELOG_SECTION.test(t)) return { cite, as: 'record' };
  const first = pathOf(t);
  const seen = first ? look(first) : null;
  if (seen && 'dir' in seen) return { cite, as: 'repo file', path: first };
  if (seen && 'file' in seen) {
    if (!/\.(?:json|md)$/i.test(first)) return { cite, as: 'repo file', path: first };
    return { cite, as: 'verdict', path: first, ...kindsInFile(first, seen.file) };
  }
  if (REPO_ROOT.test(first) || (FILE_EXT.test(first) && !SCHEME.test(first) && !siteOf(first))) {
    if (first === 'docs/changelog.md') return { cite, as: 'record' };
    const moved = movedTo(first, look, moves);
    const there = moved ? look(moved.now) : null;
    if (moved && there && 'file' in there) return { cite, as: 'moved', path: first, ...moved, ...kindsInFile(moved.now, there.file) };
    return { cite, as: 'missing file', path: first };
  }
  const url = SCHEME.test(first) || siteOf(first) ? first : (t.match(URL_IN_TEXT)?.[0]?.replace(TRAILING, '') ?? null);
  if (url) {
    const m = siteOf(url);
    return { cite, as: 'url', url, site: m?.site.id ?? null, kind: m?.site.kind ?? null, archived: m?.archived ?? false };
  }
  return { cite, as: 'free text' };
}

/** a reading in a few words, for the list */
export function citeWords(r: CiteReading): string {
  switch (r.as) {
    case 'url': return r.site ? `${r.site} (${r.kind}${r.archived ? ', archived' : ''})` : 'no record';
    case 'verdict': return `verdict: ${r.kinds.length ? r.kinds.join(', ') : 'no URL a record names'}`;
    case 'moved': return `moved: ${r.now}${r.kinds.length ? ` (${r.kinds.join(', ')})` : ''}`;
    default: return r.as;
  }
}

/** the register kinds a ruling's cites rest on, directly or inside a verdict, strongest first */
export const kindsOf = (readings: readonly CiteReading[]): ReadFromKind[] =>
  byStrength(readings.flatMap((r) => (r.as === 'url' && r.kind ? [r.kind] : r.as === 'verdict' || r.as === 'moved' ? r.kinds : [])));

/** SUB-SURVEY-3's two lists of series, read from its text: those with no folder in the mirror, and those it names as
 * having a folder with no file. Throws when the survey's words have moved, never reads an empty list as "all" */
export function subtitleSurvey(text: string): { noFolder: Set<string>; emptyFolder: Set<string> } {
  const no = /\*\*No folder for:\*\*\s*([^\n]+)/.exec(text);
  const empty = /\*\*A folder with no file exists\*\*\s*\([^:]*:\s*([^)]+?)\s+among them\)/.exec(text);
  if (!no || !empty) throw new Error('subtitleSurvey: the no-folder or the empty-folder line is not where SUB-SURVEY-3 had it');
  const list = (s: string) => new Set(s.replace(/\.\s*$/, '').split(',').map((x) => x.trim()).filter(Boolean));
  return { noFolder: list(no[1]), emptyFolder: list(empty[1]) };
}

export const IN_REACH = ['subtitle track', 'none known'] as const;
export type InReach = (typeof IN_REACH)[number];
/** a subtitle track is in reach where the series is one of ours, SUB-SURVEY-3 gives it a mirror folder that is not
 * one it names empty, and the ruling rests on nothing at least as strong as a track */
export function inReach(seriesId: string, strongest: Strongest, o: { catalog: ReadonlySet<string>; noFolder: ReadonlySet<string>; emptyFolder: ReadonlySet<string> }): InReach {
  if (!o.catalog.has(seriesId) || o.noFolder.has(seriesId) || o.emptyFolder.has(seriesId)) return 'none known';
  return strengthOf(strongest) < strengthOf('subtitle_track') ? 'subtitle track' : 'none known';
}

export type WorklistRow = {
  map: string;
  seriesId: string;
  ruleId: string;
  ruledOn: string;
  tier: Tier;
  cites: string[];
  citeKinds: string[];
  /** each cite whose file has moved: the path as cited, where it is now, and which route found it */
  moved: { from: string; now: string; by: MovedBy }[];
  strongest: Strongest;
  /** the kinds of the URLs named in its cited `.ts` files (namedInScriptOf): counted, never in `strongest` */
  named_in_script: NamedKind[];
  inReach: InReach;
};

export function rowOf(map: string, r: RulingEntry, look: (path: string) => Look, reach: Parameters<typeof inReach>[2], moves: MoveRecord = NO_MOVES): WorklistRow {
  const readings = (r.cite ?? []).map((c) => readCite(c, look, moves));
  const strongest: Strongest = kindsOf(readings)[0] ?? NO_KIND;
  return {
    map,
    seriesId: r.seriesId,
    ruleId: r.ruleId,
    ruledOn: r.ruledOn,
    tier: tierOf(r.ruledOn),
    cites: r.cite ?? [],
    citeKinds: readings.map(citeWords),
    moved: readings.flatMap((x) => (x.as === 'moved' ? [{ from: x.path, now: x.now, by: x.by }] : [])),
    strongest,
    named_in_script: namedInScriptOf(readings, look),
    inReach: inReach(r.seriesId, strongest, reach),
  };
}

/** the order research works the list in: tier (the oldest first), then the weakest strongest kind first (a ruling
 * whose only kinds are named in a script sorts as none), then the map, the series and the rule; ties keep the maps'
 * own order */
export const ordered = (rows: readonly WorklistRow[]): WorklistRow[] =>
  rows
    .map((row, i) => ({ row, i }))
    .sort((a, b) =>
      TIER_NAMES.indexOf(a.row.tier) - TIER_NAMES.indexOf(b.row.tier) ||
      strengthOf(a.row.strongest) - strengthOf(b.row.strongest) ||
      a.row.map.localeCompare(b.row.map) ||
      a.row.seriesId.localeCompare(b.row.seriesId) ||
      a.row.ruleId.localeCompare(b.row.ruleId) ||
      a.i - b.i)
    .map((x) => x.row);

export type Counts = {
  rows: number;
  byTier: Record<string, number>;
  byMap: Record<string, number>;
  byStrongest: Record<string, number>;
  byTierAndStrongest: Record<string, Record<string, number>>;
  byInReach: Record<string, number>;
  /** rulings with any kind named in a script, and those with them and no kind of their own */
  withNamedInScript: number;
  scriptOnly: number;
  byTierAndSource: Record<string, Record<string, number>>;
};

const tally = (rows: readonly WorklistRow[], key: (r: WorklistRow) => string, order?: readonly string[]): Record<string, number> => {
  const m = new Map<string, number>();
  for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
  const keys = [...m.keys()].sort((a, b) => (order ? order.indexOf(a) - order.indexOf(b) : 0) || a.localeCompare(b));
  return Object.fromEntries(keys.map((k) => [k, m.get(k)!]));
};
const sum = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
/** the strongest kinds as the counts list them: strongest first, NO_KIND last */
export const STRONGEST_ORDER: readonly string[] = [...KIND_STRENGTH, NO_KIND];

/** every count from the rows; each tally is held to sum to the row count (throws if one does not) */
export function countsOf(rows: readonly WorklistRow[]): Counts {
  const byTier = tally(rows, (r) => r.tier, TIER_NAMES);
  const byMap = tally(rows, (r) => r.map);
  const byStrongest = tally(rows, (r) => r.strongest, STRONGEST_ORDER);
  const byInReach = tally(rows, (r) => r.inReach, IN_REACH);
  const byTierAndStrongest: Record<string, Record<string, number>> = {};
  for (const t of Object.keys(byTier)) byTierAndStrongest[t] = tally(rows.filter((r) => r.tier === t), (r) => r.strongest, STRONGEST_ORDER);
  const cells = Object.values(byTierAndStrongest).reduce((a, o) => a + sum(o), 0);
  const byTierAndSource: Record<string, Record<string, number>> = {};
  for (const t of Object.keys(byTier)) byTierAndSource[t] = Object.fromEntries(SOURCE_CLASSES.map((k) => [k, rows.filter((r) => r.tier === t && sourceClassOf(r) === k).length]));
  const sourceCells = Object.values(byTierAndSource).reduce((a, o) => a + sum(o), 0);
  for (const [name, n] of [['byTier', sum(byTier)], ['byMap', sum(byMap)], ['byStrongest', sum(byStrongest)], ['byInReach', sum(byInReach)], ['byTierAndStrongest', cells], ['byTierAndSource', sourceCells]] as const)
    if (n !== rows.length) throw new Error(`countsOf: ${name} sums to ${n}, not the ${rows.length} rows`);
  const withNamedInScript = rows.filter((r) => r.named_in_script.length).length;
  const scriptOnly = rows.filter((r) => sourceClassOf(r) === 'script only').length;
  return { rows: rows.length, byTier, byMap, byStrongest, byTierAndStrongest, byInReach, withNamedInScript, scriptOnly, byTierAndSource };
}

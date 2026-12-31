// The shape of the Read-from register (RM96; Sean's ruling of 2026-12-17, call 78): one typed record a site the
// research and the pipeline read from, with what it serves, its standing and the day that standing was read, how it
// is read, the cap on confidence it carries, its join key where it has one, and, for a closed door, its reason and a
// day to look again. A new kind of source is added by a record, not a paragraph. The word "source" is kept in this
// repo for the work an anime adapts (RM80 row 6); the question a value's origin answers is "Read from".
//
// Pure: no database import, no file read, no clock (P2). The records are in ./sites-*.ts; ./index.ts reads them.
import { EPISODE_CHAPTER_SOURCE_KINDS, READ_FROM_TELLS } from '../episode-chapters';

// The thirteen kinds are the stored column's own vocabulary (lib/episode-chapters.ts), one list for both (S29).
export const READ_FROM_KINDS = EPISODE_CHAPTER_SOURCE_KINDS;
export type ReadFromKind = (typeof READ_FROM_KINDS)[number];

/** R32 (RM96 piece 4): the four openings of a verdict source's `lineage` that name its kind, each with the kind it
 * names, read exactly as written at the start of the trimmed words. The census excuses a read-from row whose kind
 * differs from its site's record only when its lineage opens with one of these and its kind is the one named
 * (lib/census-checks.ts#readFromOutsideReason). ONE LIST: the back-fill's function (lib/read-from/from-verdict.ts,
 * another piece of RM96) must read this same constant, never a copy of it */
export const LINEAGE_KIND_OPENINGS = [
  ['fan scan:', 'scan_reader'],
  ["Sean's viewing", 'my_viewing'],
  ['subtitles:', 'subtitle_track'],
  ['stills:', 'stills'],
] as const satisfies readonly (readonly [string, ReadFromKind])[];
/** the kind a lineage's opening names (LINEAGE_KIND_OPENINGS), or null */
export const kindOfLineage = (lineage: string | null): ReadFromKind | null =>
  lineage === null ? null : LINEAGE_KIND_OPENINGS.find(([open]) => lineage.trim().startsWith(open))?.[1] ?? null;

/** what a site tells: which chapters an episode adapts (mapping), what a chapter holds or how chapters are numbered
 * (chapters), what an episode shows or when it aired (episode). A site may tell more than one */
export const TELLS = READ_FROM_TELLS;
export type Tells = (typeof TELLS)[number];
/** one kind of page of a site and what it tells: `path` a RegExp source tested on the page's path and query as
 * written (its case kept: `^/wiki/StS_Chapitre_`, while a host and a urlPrefix are matched lower-cased), opening `^/`; `example` one real address of that kind from the verdict files, which checkSites holds to match it and no
 * earlier entry of the record */
export type TellsWhen = { path: string; tells: Tells; example: string };

/** a site's standing, as last read, each word with its one line of meaning (the records are held to it). Derived
 * from docs/restructure/2026-12-17-rm96/LIST.md section 3, whose homes use these words. A word no record uses leaves
 * the list: checkSites fails on it */
export const STANDING_MEANS = {
  'read by a plain script': 'a plain client read its pages and met no wall; the protocol reads its robots file first and alone each time',
  'read through the shared tool only': 'read, but only through batch26/wcget.py, which paces every agent of a wave on one clock',
  'an API or a dump': "read through the site's own channel for programs (an API, a feed, a dump), never by crawling its pages",
  'a chapter listing only': 'its chapter list is read; its pages are not (scripts, a refused image host, or a barred path)',
  'ruled, not yet run': 'ruled usable, and a step of mine comes before the first request',
  'behind a script': "what would be read (pages, a track) is built by the site's own script; no address a plain client may read",
  'hard-subbed or none': 'the video carries its words burned in, or no track at all: nothing to read as text',
  'barred by its robots file': "its robots file bars every agent from the path that would be read, or names `Claude-User`, or says in its own words that it bars assistants. That is weighed and never a stop alone (my ruling of 2026-12-31, kit S73): the page may be read where it holds the best answer, at a considerate pace; a file that names `Claude-User` is put to me first, with the other sources, which are read meanwhile (a file that names only training crawlers is no bar at all: my call 87)",
  'a challenge': 'a challenge page answered ("Just a moment...", "Attention Required!", a Turnstile, a captcha, a proof-of-work page)',
  refused: 'a 403 or a 429 answered with no challenge page',
  'a sign-in': 'an account or a key is needed, and none is made',
  'lending only': 'the work is there to borrow under an account, never open',
  'not carried': 'the site answered and does not hold what was asked',
  'could not reach': 'no page answered: a timeout, a name that does not resolve, a failed TLS handshake, a 5xx, or every address leading elsewhere',
  "Sean's, by hand": 'not read by an agent; mine to open in my own browser',
  dropped: 'ruled out of use on a reading of what it holds, not on a wall',
  'not judged': 'surveyed or ruled, and its reading not settled',
  'not surveyed': 'cited by the verdicts, with no standing written anywhere: its robots file is read first and alone before the next read',
} as const;
export type Standing = keyof typeof STANDING_MEANS;
export const STANDINGS = Object.keys(STANDING_MEANS) as Standing[];

/** a closed door: no agent can read the site's pages today. Each carries a day to look again (lookAgainOn). A robots
 * file alone is none since my ruling of 2026-12-31 (kit S73): what a site states is weighed, never a stop by itself */
export const CLOSED_STANDINGS: readonly Standing[] = [
  'ruled, not yet run',
  'behind a script',
  'hard-subbed or none',
  'a challenge',
  'refused',
  'a sign-in',
  'lending only',
  'not carried',
  'could not reach',
  "Sean's, by hand",
  'dropped',
];

/** my viewing is mine by its nature, never a door that closed: it carries no look-again day whatever its standing */
export const NEVER_A_DOOR: readonly ReadFromKind[] = ['my_viewing'];

/** the days after standingReadOn a closed door is looked at again, unless its record names a day */
export const LOOK_AGAIN_DAYS = 90;

/** the cap a site puts on a list that rests on it alone: high, medium, or null for no cap of its own */
export const CONFIDENCE_CAPS = ['high', 'medium'] as const;
export type ConfidenceCap = (typeof CONFIDENCE_CAPS)[number];

export const LANGUAGES = ['en', 'ja', 'zh', 'de', 'es', 'fr', 'it', 'multi'] as const;
export type Language = (typeof LANGUAGES)[number];

/** the id a site's records are joined to ours by */
export const JOIN_KEYS = ['anilist_id', 'mal_id', 'afl_slug'] as const;
export type JoinKey = (typeof JOIN_KEYS)[number];

/** the staging tables the pipeline's automated sources write (docs/architecture.md §1; docs/runbook.md §1) */
export const STAGING_TABLES = [
  'ingest_afl_shows',
  'ingest_anilist_media',
  'ingest_anilist_rankings',
  'ingest_afg_pages',
  'ingest_mangaupdates',
  'ingest_wikipedia_chapters',
  'ingest_fractionals',
] as const;
export type StagingTable = (typeof STAGING_TABLES)[number];

/** a file of the repo a record's facts were read from: a path from the repo's root, and a `mark`, a short exact run
 * of words (10 to 60 characters) found exactly once in that file, on the line meant. A line number rots at the next
 * edit above it; a mark moves with its words, and checkSites fails when it is gone or found twice */
export type Home = { path: string; mark: string };
export const MARK_MIN = 10;
export const MARK_MAX = 60;

/** an automated source of the pipeline (LIST.md section 4): the tables it stages in (none named: empty) and the
 * stored words that say a row came from it */
export type Pipeline = { stagesIn: StagingTable[]; storedAs: string[] };

/** how often the verdicts cite the site (LIST.md section 2, read 2026-12-17): source entries and verdict files */
export type Cited = { entries: number; files?: number };

/** where Sean's call set the standing: `call 73` (docs/FINDINGS.md), `RM73 call 12` (a run's own numbered calls), or
 * one of his standing rules (`S57`) */
export type RuledBy = `call ${number}` | `RM${number} call ${number}` | `S${number}` | 'Sean, unnumbered';

export type ReadFromSite = {
  /** kebab-case, stable: a record is renamed by a new record, never by editing its id */
  id: string;
  name: string;
  /** exact hosts, lower-case, no scheme or port */
  hosts: string[];
  /** a family of hosts by its ending, leading dot included (`.fandom.com`) */
  hostSuffixes?: string[];
  /** a site that is one path of a shared host (a GitHub repository): host and path, no scheme. Matched before hosts */
  urlPrefixes?: string[];
  kind: ReadFromKind;
  /** what the site's pages tell, as its `serves` or a home says; empty where neither says it (never a default) */
  tells: Tells[];
  /** where one site serves two kinds of page (a forum and an episode page): the word each kind of page tells, by a
   * pattern on the page's path (a RegExp source opening `^/`), read before `tells`, first match wins */
  tellsWhen?: TellsWhen[];
  /** what the site serves, in a line */
  serves: string;
  standing: Standing;
  /** the day that standing was read (YYYY-MM-DD) */
  standingReadOn: string;
  /** a closed door's day to look again; LOOK_AGAIN_DAYS after standingReadOn where absent */
  lookAgainOn?: string;
  /** how it is read: the tool, the pacing, the address pattern, in words */
  how: string;
  confidenceCap: ConfidenceCap | null;
  joinKey?: JoinKey;
  language?: Language;
  pipeline?: Pipeline;
  homes: Home[];
  notes?: string;
  ruledBy?: RuledBy;
  ruledOn?: string;
  cited?: Cited;
};

/** the words of `how` for a site no file gives a reading of */
export const NOT_SURVEYED_HOW = 'not surveyed: its robots file first and alone before the next read';
/** the default reading of `call87OpenHow`: nothing of the pages read yet */
export const NOT_READ_BY_A_PLAIN_CLIENT = 'Its pages have not been read by a plain client';
/** the words of `how` for a host whose robots file, read 2026-12-17, no longer closes it (my call 87): what the file
 * says (`names only training crawlers`, `names no Anthropic agent`), what a plain client has read of its pages (by
 * default nothing), and that the next read is where a challenge, a sign-in or a script would show. Its standing says
 * nothing more */
export const call87OpenHow = (file: string, read: string = NOT_READ_BY_A_PLAIN_CLIENT): string =>
  `its robots file ${file}, read 2026-12-17, which closes nothing since my call 87; the site's own channel for programs first where it has one, then the pages one question needs, never a walk of the site. ${read}. The next read says whether a challenge, a sign-in or a script stands in the way, and each of those is still the pause`;
/** the words a reader site's `how` adds: the robots door is not the fan-scan test (PROTOCOL.md) */
export const READER_NOT_YET_USABLE = "a reader site is surveyed and calibrated under PROTOCOL.md's fan-scan rules, and added to the shared tool, before any list leans on it: opening the robots door does not make a reader usable";
/** the day the back-fill's hosts with no record were recorded from the verdicts (RM96, 2026-12-17) */
export const CITED_ON = '2026-12-17';
/** a site the verdicts cite, recorded from what their own words say of it: `not surveyed` on CITED_ON unless a file
 * of the repo records how the host answered (searched in the whole repo, not only the files that cite it: then that
 * standing, its day and how it was read, no more open than the file), no cap of its own, and its citation count always.
 * `read by a plain script` needs a file that says a plain client, raw bytes or curl read the host; a verifier's
 * "fetched" does not say which client, so it is kept as a note with its file as a home and the standing stays.
 * A one-word `tells` holds for every series whose rows it decides, or the record carries none */
export type CitedSite = Omit<ReadFromSite, 'standing' | 'standingReadOn' | 'how' | 'confidenceCap' | 'cited'> &
  Partial<Pick<ReadFromSite, 'standing' | 'standingReadOn' | 'how'>> & { cited: Cited };
export const citedSite = (c: CitedSite): ReadFromSite => ({ standing: 'not surveyed', standingReadOn: CITED_ON, how: NOT_SURVEYED_HOW, confidenceCap: null, ...c });

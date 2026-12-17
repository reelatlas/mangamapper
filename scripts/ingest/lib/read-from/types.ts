// The shape of the Read-from register (RM96; Sean's ruling of 2026-12-17, call 78): one typed record a site the
// research and the pipeline read from, with what it serves, its standing and the day that standing was read, how it
// is read, the cap on confidence it carries, its join key where it has one, and, for a closed door, its reason and a
// day to look again. A new kind of source is added by a record, not a paragraph. The word "source" is kept in this
// repo for the work an anime adapts (RM80 row 6); the question a value's origin answers is "Read from".
//
// Pure: no database import, no file read, no clock (P2). The records are in ./sites-*.ts; ./index.ts reads them.
import { EPISODE_CHAPTER_SOURCE_KINDS } from '../episode-chapters';

// ---- SHIM (RM96, 2026-12-17) -------------------------------------------------------------------------------------
// The five kinds Sean added on 2026-12-17 (licensor, episode_writeup, subtitle_track, my_viewing, stills) are being
// added to EPISODE_CHAPTER_SOURCE_KINDS by another builder at the same time. Until that merges they are declared on
// this ONE line; after it, the line becomes `export const READ_FROM_KINDS = EPISODE_CHAPTER_SOURCE_KINDS;` and nothing
// else changes. checkSites() fails on a kind word listed twice, so a merge that leaves the shim in place is caught.
export const READ_FROM_KINDS = [...EPISODE_CHAPTER_SOURCE_KINDS, 'licensor', 'episode_writeup', 'subtitle_track', 'my_viewing', 'stills'] as const;
// ---- end of the shim ---------------------------------------------------------------------------------------------
export type ReadFromKind = (typeof READ_FROM_KINDS)[number];

/** what a site tells: which chapters an episode adapts (mapping), what a chapter holds or how chapters are numbered
 * (chapters), what an episode shows or when it aired (episode). A site may tell more than one */
export const TELLS = ['mapping', 'chapters', 'episode'] as const;
export type Tells = (typeof TELLS)[number];

/** a site's standing, as last read. Derived from docs/restructure/2026-12-17-rm96/LIST.md section 3, whose homes use
 * these words; `not surveyed` is a cited host with no standing written anywhere */
export const STANDINGS = [
  'read by a plain script',
  'read through the shared tool only',
  'an API or a dump',
  'a chapter listing only',
  'behind a script',
  'barred by its robots file',
  'a challenge',
  'refused',
  'a sign-in',
  'paid',
  'lending only',
  'not carried',
  'could not reach',
  "Sean's, by hand",
  'dropped',
  'not judged',
  'not surveyed',
] as const;
export type Standing = (typeof STANDINGS)[number];

/** a closed door: no agent reads the site's pages today. Each carries a day to look again (lookAgainOn) */
export const CLOSED_STANDINGS: readonly Standing[] = [
  'behind a script',
  'barred by its robots file',
  'a challenge',
  'refused',
  'a sign-in',
  'paid',
  'lending only',
  'not carried',
  'could not reach',
  "Sean's, by hand",
  'dropped',
];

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

/** a file of the repo a record's facts were read from: a path from the repo's root, and the lines where they sit */
export type Home = { path: string; lines?: string };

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
  tells: Tells[];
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

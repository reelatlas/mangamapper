// The three rosters (restructure T2.4, 2026-08-26; rule P20 healers-rostered,
// P33 system census). A script under scripts/ingest/ is exactly one of:
// PULL (fetches/stages from a source), HEAL (idempotent rescan of stored
// data), CENSUS (read-only audit/verify), LIB_SUPPORT (tooling, no DB
// walk), or HISTORY (scripts/ingest/history/ — a one-shot apply whose
// rulings were extracted to lib/rulings/applied; never run). The system
// census asserts that every file is listed somewhere; an unlisted script
// is a healer nobody runs — coverage that does not exist.
//
// `when: 'standard'` runs in the listed ORDER on every `npm run heal` /
// `npm run census` / `npm run pull`; `when: 'event'` runs only on its named
// trigger, by hand, and is listed so it cannot be forgotten.

import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { DRY_RUN_ENV } from './lib/dry-run';

// RM67 / RM58 fix 4: every STANDARD entry says whether it has a dry run.
//   'reads-flag' — the script reads --dry-run: it reads everything, writes
//                  nothing, prints what it would write
//   'read-only'  — the entry, in its rostered form, writes nothing at all
//   'none'       — no dry run: a roster dry run REFUSES it, by name, in its
//                  output ("a script with no dry-run is never assumed to have one", P40)
// Whatever an entry says, a dry run's writes are refused again at the client
// (lib/db.ts#readOnlyFetch, under INGEST_DRY_RUN=1, which run-roster sets).
export type DryRun = 'reads-flag' | 'read-only' | 'none';

type EntryBase = {
  file: string; // relative to scripts/ingest/
  note: string;
  args?: string[];
};
export type RosterEntry =
  | (EntryBase & { when: 'standard'; dryRun: DryRun; trigger?: undefined })
  | (EntryBase & { when: 'event'; trigger: string; dryRun?: DryRun }); // trigger: when a human runs it

export type RosterStep = { entry: RosterEntry; args: string[]; refused: string | null };

// The standard entries of a roster, in order, as run-roster runs them. On a
// dry run each gets --dry-run, and an entry with no dry run is refused with
// the reason run-roster prints; nothing is skipped silently.
export function planRoster(entries: readonly RosterEntry[], dry: boolean): RosterStep[] {
  return entries
    .filter((e) => e.when === 'standard')
    .map((e) => ({
      entry: e,
      args: [...(e.args ?? []), ...(dry && !e.args?.includes('--dry-run') ? ['--dry-run'] : [])],
      refused: dry && e.dryRun === 'none' ? `${e.file} has no dry run, refused on a dry run (RM67)` : null,
    }));
}

// The environment each entry is spawned with: on a dry run INGEST_DRY_RUN=1,
// which lib/db.ts reads to build its read-only client.
export function stepEnv(dry: boolean, base: Record<string, string | undefined>): Record<string, string | undefined> {
  return dry ? { ...base, [DRY_RUN_ENV]: '1' } : base;
}

export const PULL: RosterEntry[] = [
  { file: 'backfill.ts', when: 'standard', dryRun: 'none', note: 'AFL sweep honoring source_map dispositions; 24h resume window; integrity/large-diff holds (G5–G9)' },
  { file: 'afg-backfill.ts', when: 'standard', dryRun: 'none', note: 'AFG sitemap sweep, hash-gated staging (G19 alignment gate at apply)' },
  { file: 'afg-continua-backfill.ts', when: 'standard', dryRun: 'none', note: 'continua tables for staged AFG pages missing a parse' },
  { file: 'mu-backfill.ts', when: 'standard', dryRun: 'none', note: 'MangaUpdates, universal targets, MangaDex-bridge identity (I6), frontier gate stack (G32)' },
  { file: 'volumes-backfill.ts', when: 'event', trigger: 'volumes-staleness flag (V8) or a new anchored manga', note: 'Wikipedia chapter-list ingest into volume_boundaries (V5/V6)' },
  { file: 'minted-by-backfill.ts', when: 'event', trigger: 'row_minted_by_missing census rows (G57: an unstamped episode row — nobody may delete it until its minter is inferred from the writers\' reach)', note: 'row provenance backfill by reach: afl → afg → stitch → wiki → anilist; --restamp re-infers every row' },
  { file: 'wiki-episodes-backfill.ts', when: 'event', trigger: 'title_incomplete / airdate_incomplete census rows, or a ruled extension', note: 'Wikipedia episode titles/dates under evidence-locked offsets (G41)' },
  { file: 'afg-expansion.ts', when: 'event', trigger: 'audit-afg-structure reports unregistered AFG-only pages', note: 'creates canonical series from AFG-only pages behind exact-match-or-flag (I30/I31)' },
  { file: 'refresh-anilist.ts', when: 'event', trigger: 'after anilist-restage.ts (the resolve debt it leaves), after any MEDIA_FIELDS change, or when anilist_resolve_debt lists series; --all = the catch-up that resolves every series once (G58 amended 2026-09-06). The daily edge is the standard form of the same lib loop', note: 'lib/anilist-refresh.ts#refreshAniList without the edge budgets — fetch, decide against resolved_hash, stage everything, resolve airing-first' },
  { file: 'discovery-stage.ts', when: 'event', trigger: 'before a /discover sitting, or when discovery_new_since_sitting lists unstaged candidates (I42)', note: 'stages the HALO — every unowned TV-shaped story relation of an owned entry, SEQUEL chains walked transitively, budgeted (G58); writes staging only, never a series or a component' },
];

export const HEAL: RosterEntry[] = [
  { file: 'heal-source-kinds.ts', when: 'standard', dryRun: 'reads-flag', note: 'series.source_type re-derived from staging through SOURCE_KINDS + SOURCE_TYPE_OVERRIDES; unregistered → NULL + flag (T25)' },
  { file: 'heal-source-status.ts', when: 'standard', dryRun: 'reads-flag', note: "series.manga_status := the ruled source status of SOURCE_STATUS_OVERRIDES over standing rows (RM79, T22); a ruling outside the vocabulary refused and listed; then every other series := what its staged manga reads (G61: the row's manga on its head's staged edges), a row it cannot tell named and never written; then the chapter and volume totals the full resolve would store (G61), apart, left out by --status-only (the body: lib/source-status-heal.ts); prints the stored value first" },
  { file: 'heal-names-origins.ts', when: 'standard', dryRun: 'reads-flag', note: 'series.title_romanized, origin_country, source_origin_country re-derived from staging through lib/names.ts (RM59)' },
  { file: 'scopes-apply.ts', when: 'standard', dryRun: 'reads-flag', note: 'curated series_scopes → canonical; flags unscoped shared-manga siblings (I36)' },
  { file: 'afg-continua-apply.ts', when: 'standard', dryRun: 'none', note: 'applyContinua over every staged page (G22–G26)' },
  { file: 'audit-manga-coverage.ts', when: 'standard', dryRun: 'none', note: 'SELF-HEALING despite the name: MU frontier pins, latest_known, status cross-check (G31–G38); classes are a census by-product' },
  { file: 'heal-volume-boundaries.ts', when: 'standard', dryRun: 'reads-flag', note: 'monotonic-start rule over stored boundaries (V1/V2)' },
  { file: 'heal-anchor-volumes.ts', when: 'standard', dryRun: 'reads-flag', note: 'volume := the boundary table\'s volume for the END chapter over every anchor (lib/volumes.ts, the one derivation — anchor_volume_mismatch reads 0)' },
  { file: 'wiki-episodes-backfill.ts', args: ['--ruled'], when: 'standard', dryRun: 'reads-flag', note: 'G59 path B: the wiki writer for the RULED-page keys only (lib/rulings/wiki-pages.ts) — two fetches per heal; the full lag fill stays the event entry below' },
  { file: 'mint-grids.ts', when: 'standard', dryRun: 'reads-flag', note: 'G59 path C: ruled manual grids (lib/rulings/minted-grids.ts) minted / asserted for entries AFL and the wiki cannot serve (minted_by manual)' },
  { file: 'heal-stuck-runs.ts', when: 'standard', dryRun: 'reads-flag', note: "ingest runs left 'running' hours after start, whose invocation never closed them, are marked killed (G58) — run_stuck reads as backlog, never as a live run" },
  { file: 'assert-overrides.ts', when: 'standard', dryRun: 'reads-flag', note: 'EPISODE_TYPE_OVERRIDES (T6) + AIR_DATE_OVERRIDES (G53) + the air-date order gate (G54) asserted over standing rows' },
  { file: 'heal-asterisk-review.ts', when: 'standard', dryRun: 'reads-flag', note: "series.asterisk_review := 'pending' on every annotated series with none (A43) — moved out of the census, RM58 call 12; the census only reads" },
  { file: 'heal-coverage-continues.ts', when: 'standard', dryRun: 'reads-flag', note: 'C2 (amended 2026-09-07, the coverage walk): continue = the first chapter not yet finished at this episode (lib/coverage.ts) over every anchored canon / mixed row; curated rows never touched (C7) except a retired kind on an agreeing value — the parity healer it replaced is history/heal-parity-continues.ts (never run); runs AFTER assert-overrides and the pin healers because the walk reads annotations and anchors they assert (the fixed-point lesson, 2026-09-07)' },
  { file: 'heal-retired-continue-kinds.ts', when: 'standard', dryRun: 'reads-flag', note: 'C6 (RM58 fix 9): a curated continue still holding a retired kind (parity / unseen) → walk, value and note kept (lib/continues.ts#restampedKind); a healer row is left to heal-coverage-continues and listed; runs AFTER it' },
  { file: 'heal-continua-boundary-source.ts', when: 'event', trigger: 'once, after the RM58 fix-2 deploy', dryRun: 'reads-flag', note: 'V7: AFG continua boundaries stored under the default name relabelled afg-continua (dry run first)' },
  { file: 'sync-watch-order.ts', when: 'standard', dryRun: 'reads-flag', note: 'order-only fractionals → watch_order_entries (N31); kind from the matching order-only component (T29)' },
  { file: 'sync-related-works.ts', when: 'standard', dryRun: 'reads-flag', note: 'THE RELATED-WORKS LEDGER (I45): every staged recap / special / OVA / film of an owned series → a watch_order_entries row (origin halo; standing by rule or pending; derived position; never surfaced, never deleted here)' },
  { file: 'heal-structure.ts', when: 'standard', dryRun: 'reads-flag', note: 'series_components re-planned for RULED_STRUCTURE series — numbered extras + span overrides through the one planner (I39); before heal-format' },
  { file: 'heal-format.ts', when: 'standard', dryRun: 'reads-flag', note: 'episodes.format from the containing component kind + FORMAT_OVERRIDES (T29); null = format_missing queue' },
  { file: 'relations.ts', when: 'standard', dryRun: 'reads-flag', note: 'series_relations from AniList edges + ruled overrides (I16)' },
  { file: 'cleanup-flags.ts', when: 'standard', dryRun: 'reads-flag', note: 'dismiss the copies among the open flags, one finding by lib/flag-identity.ts (G3)' },
  { file: 'convert-curated-continues.ts', when: 'event', trigger: "the C2 amendment (2026-09-07): the one-time conversion of CURATED continues to the coverage walk under Sean's split (holes / clamps / other convert; a named C1 and a researched finale above an unknown are kept) — dry-run first (P40); re-run only on a ruling that changes the split", note: 'C2 amended 2026-09-07 — the curated queue conversion' },
  { file: 'convert-episode-chapters.ts', when: 'event', trigger: "RM78 step 2: once, after the episode_chapters migration (20261215100000) is applied and my read of its --dry-run; --apply needs --expect-rows N, the dry run's row count; refused while the table holds any row. RM78 step 3, --top-up: after the replace_episode_chapters migration (20261216100000) is applied, whenever the converter learns lists the table does not hold (a narrowed rule, a rewritten sentence), after my read of --top-up --dry-run; --top-up --apply needs --expect-rows N --expect-lists M --expect-plan H, as its dry run prints them; it never replaces, and names every held position it no longer converts", dryRun: 'reads-flag', note: 'every list of chapter_anchors.chapters_adapted converted whole into episode_chapters rows, or left waiting whole for step 3 with its one reason (lib/episode-chapters-convert.ts: plain lists only; the boundary case partially_adapted); reads chapter_anchors, series and episodes; writes episode_chapters and its ingest_runs row. --top-up writes only the lists not held yet, through the one writer of a position\'s rows (lib/episode-chapters-write.ts#applyPlan); a stored list that differs stops it' },
  { file: 'episode-chapter-packets.ts', when: 'event', trigger: 'RM78 step 3: before each wave of readings, by the session; --out <folder> (required, refused when it holds a file), --series a,b to narrow, --max-lists N (60) the most lists a file and a batch hold', dryRun: 'read-only', note: "the step 3 agents' packets: one JSON a series (or its parts, <series>.part-<n>.json, past --max-lists) for every list the converter leaves waiting for a reading but a plain list with no worded partner (plain.json, counted in index.json's left_out_plain), partners by the places with the chapters in common, manifest.json the batches (every wait reason but no_sentence and unknown_writer, which index.json counts; a series whose source is not counted in chapters gets none, named in index.json's left_out_work_not_stored with its count until RM80), with its START and END, its notes (episode_annotations), two positions before and after and its partners, and index.json (lib/episode-chapter-readings.ts#buildPackets); reads chapter_anchors, series, episodes and episode_annotations; writes files only" },
  { file: 'check-episode-chapter-readings.ts', when: 'event', trigger: 'RM78 step 3: on each wave of readings, before any reading is turned into rows; --packets <folder> --readings <folder>, --series a,b to narrow', dryRun: 'read-only', note: "every agent's reading held to its packet (lib/episode-chapter-readings.ts#checkReading): a line a list, nonzero exit on any failure; reads two folders, never the database" },
  { file: 'apply-episode-chapter-readings.ts', when: 'event', trigger: 'RM78 step 3: on a wave of readings the session has read, after check-episode-chapter-readings.ts passes; --packets <folder> --readings <folder> --verdict <repo path of the kept readings>, --series a,b to narrow; --dry-run --out <file> --research-out <file>, then --apply --expect-rows N --expect-lists M --expect-plan H (--replace added by hand where the dry run says positions would be replaced)', dryRun: 'reads-flag', note: "the one path a reading takes to episode_chapters (lib/episode-chapter-readings.ts#applyReadings): every reading checked first, one failing list stops the run; every packet list held to chapter_anchors (one read), a changed sentence or writer stopping the run; rowsFromReading's rows (the position's owner kept, the extent the reading's) and, where a list says where it was read (its `sources`, RM96), its sources, through lib/episode-chapters-write.ts#planWrite and #applyPlan (replace_episode_chapters, P8 held there); writes only episode_chapters, episode_chapters_read_from and its ingest_runs row" },
  { file: 'backfill-read-from.ts', when: 'event', trigger: "RM96 piece 3 (my call 79): after the episode_chapters_read_from migrations (20261217100100 to 20261217100400) are applied, by the session after my read of its --dry-run; --apply needs --expect-positions N --expect-rows M --expect-plan H, as its dry run prints them. It fills only positions that hold no source and never replaces: run again, it plans what is still empty (after a failure mid-way the written positions stand whole, the rest are planned again, and the old holds refuse). Giving filled rows another kind when a register record is added later is another event, not this one", dryRun: 'reads-flag', note: "the sources of every researched position that holds none and whose rows are of its stored sentence (a reading of that sentence, or the converter's rows of it today; the rest declined and listed), from the verdict its research came from (batch 26 by its readings file, a neighbor by the chapters_adapted repair the maps rule for it; earlier batches by an entry that states its stored sentence), made rows by lib/read-from/from-verdict.ts#readFromOfVerdict and written through lib/episode-chapters-write.ts#planReadFromWrite and #applyReadFromPlan (replace_episode_chapters_read_from, one call a position); reads episode_chapters, episode_chapters_read_from, chapter_anchors, series, episodes and the verdict and reading files; writes only episode_chapters_read_from and its ingest_runs row; a file's series-level sources are counted, never written" },
  { file: 'resite-read-from.ts', when: 'event', trigger: "read_from_outside_register lists a row whose address resolves to another record; after its dry run is read (RM99 (c), R32); --apply needs --expect-rows N --expect-plan H, as its dry run prints them", dryRun: 'reads-flag', note: "every stored source whose site is not the record its address resolves to today, found by the census's own reason (lib/census-checks.ts#readFromOutsideReason, through lib/read-from/resite.ts#planResite; an archive's copy by its page's record), re-pointed through lib/episode-chapters-write.ts#planReadFromWrite and #applyReadFromPlan (replace_episode_chapters_read_from, one call a position, its every source sent as stored but the planned rows' site); a row whose address resolves to no record, or that the new record would still leave outside the register, or the writer would refuse, is listed apart with its reason and left; reads episode_chapters_read_from and episode_chapters; writes only episode_chapters_read_from and its ingest_runs row, reading back before the run row closes that only `site` changed and the chapter rows did not" },
  { file: 'release-hand-continues.ts', when: 'event', trigger: "RM78 step 4 (RULES.md line 12, my yes of 2026-12-20 to the dry run's call 3): once, by the session after my read of its --dry-run; --apply needs --expect-rows N --expect-plan H, as its dry run prints them; again only on a ruling that releases more", dryRun: 'reads-flag', note: "every hand-set continue point (continue_source manual) whose value is the walk's written what the coverage healer writes once it is released (lib/continue-release.ts#planHandContinueRelease over lib/continue-plans.ts#planContinueReleases: the walk's value, kind and note, source healer, or all four cleared), one compare-and-set UPDATE a row (lib/continues.ts#updateContinue); a row changed since the read is refused and reported, never overwritten; the rows that differ, stand by a ruling or are not walked are listed as left and never touched (C7); reads what the walk is built from; writes chapter_anchors' four continue columns only; read again after the apply, it plans 0" },
  { file: 'repair-neighbors-share-whole.ts', when: 'event', trigger: "RM78 step 4 (RULES.md line 22, my yes of 2026-12-20 to the dry run's call 6): once, by the session after my read of its --dry-run; --apply needs --expect-rows N --expect-lists M --expect-plan H --replace, as its dry run prints them; again only when neighbors_share_whole lists a whole row whose neighbor holds a part", dryRun: 'reads-flag', note: "every row neighbors_share_whole lists stored whole where the neighbor's own row says a part, rewritten partially_adapted, certainty worked_out, every other column as stored (lib/neighbors-share-repair.ts#planNeighborShareRepairs over lib/census-checks.ts#neighborsShareWholeOf): its position's whole list re-sent as stored with that row changed and its sources carried as stored, through lib/episode-chapters-write.ts#planWrite and #applyPlan (replace_episode_chapters, P8 held there); both-whole pairs, rows whose neighbor has none and shortened rows are listed as left for research, and a list the writer refuses as left; reads what the walk is built from and episode_chapters_read_from; writes episode_chapters, episode_chapters_read_from (as stored) and its ingest_runs row; read again after the apply, it plans 0" },
  { file: 'reconcile-structure.ts', when: 'event', trigger: 'integrity_eps_beyond_total / late-airing entries', note: 'episodes outrunning components → chain walk + rebuild (I33)' },
  { file: 'stitch.ts', when: 'event', trigger: 'count_mismatch candidates or a ruled extension', note: 'the stitcher (I24–I27)' },
  { file: 'seed.ts', when: 'event', trigger: 'from /discover ONLY, after the dry-run recap (I42 mint rule; discovery_ruled_unbuilt lists what it would create)', note: 'THE SEED WRITER (G52 rostered form): a `series` ruling → a staged series row + identity + components; no rows, no anchors' },
  { file: 'afg-extend.ts', when: 'event', trigger: 'AFG page outruns our structure (audit-afg-structure)', note: 'merge-never-replace extension (I28/I29)' },
  { file: 'afg-restage.ts', when: 'event', trigger: 'any lib/afg.ts parser change', note: 're-parse stored raw_html, no refetch (G44)' },
  { file: 'anilist-restage.ts', when: 'event', trigger: 'any change to MEDIA_FIELDS in lib/anilist.ts', note: 'THEN run refresh-anilist.ts the same day — a restage leaves a resolve debt by design (G58); refetch + hash-gated restage of every series/component media so staging carries the current query shape (G44 analogue; T4.1 added relation countryOfOrigin)' },
  { file: 'rederive-anchors.ts', when: 'event', trigger: 'any change to lib/afg deriveAnchors or lib/anchors syncAnchors', note: 're-derive AFG anchors from staging (A20/A24)' },
  { file: 'refix.ts', when: 'event', trigger: 'parse_integrity flags after an AFL page change', note: 'no-conditional re-scrape of held slugs' },
  { file: 'rebuild.ts', when: 'event', trigger: 'CANONICAL-SHAPE MIGRATION ONLY — wipes canonical; not idempotent; Sean-authorized', note: 'full re-resolve from staging' },
];

export const CENSUS: RosterEntry[] = [
  { file: 'audit-ui-truth.ts', when: 'standard', dryRun: 'read-only', note: 'THE census: every rule class (P5); ruling_violation must be 0 (P18)' },
  { file: 'verify-series-display.ts', when: 'standard', dryRun: 'read-only', args: ['--all'], note: 'whole-series render through the app path (P19)' },
  { file: 'audit-afg-structure.ts', when: 'standard', dryRun: 'read-only', note: 'AFG page ↔ canonical structure cross-check; --register by hand (I3–I5)' },
  { file: 'audit-discovery.ts', when: 'standard', dryRun: 'read-only', note: 'the DISCOVERY census (I42): the halo buckets, the proposals (never written), the sitting trigger, stale rulings' },
  { file: 'wiki-title-verify.ts', when: 'event', trigger: 'before declaring a wiki numbering shift', note: 'title alignment at offsets −1/0/+1' },
  { file: 'dry-continues.ts', when: 'event', trigger: "RM78 step 4 piece 6: by the session, once the walk reads the rows, before any continue point is released or re-healed, and again after any change to the walk or the note; --out <dir> (default docs/restructure/2026-12-20-rm78-step4/build/dry/), --series a,b to narrow", dryRun: 'read-only', note: "every continue point and note that would move (C2, C7; RULES.md line 12): the coverage healer's plan (lib/continue-plans.ts#planHealerContinues, every step but a leave) and every hand-set point sorted equal / differs / stands_by_ruling / not_walked (planContinueReleases), as dry-continues.json and dry-continues.md with the plan's hash; writes files only, never the database, and has no apply mode" },
];

export const LIB_SUPPORT: string[] = ['build-functions.ts', 'deploy-functions.ts', 'parser-check.ts', 'rosters.ts', 'run-roster.ts', 'lib-hash.ts'];

export const ROSTERED = new Set([...PULL, ...HEAL, ...CENSUS].map((e) => e.file));

/** every scripts/ingest/*.ts on a roster or LIB_SUPPORT, nothing in history/ still rostered, no rostered file missing.
 * The system census prints it and a unit test holds it in the gate (the tidy of 2026-12-19: a new script on no roster
 * reached `main`, and only the census, run later, would have said so) */
export function rosterCheck(dir: string): { ok: boolean; msg: string } {
  const files = readdirSync(dir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));
  const unlisted = files.filter((f) => !ROSTERED.has(f) && !LIB_SUPPORT.includes(f));
  const hist = existsSync(join(dir, 'history')) ? readdirSync(join(dir, 'history')).filter((f) => f.endsWith('.ts')) : [];
  const rosteredHistory = hist.filter((f) => ROSTERED.has(f));
  const missing = [...ROSTERED].filter((f) => !existsSync(join(dir, f)));
  const msg = `${files.length} scripts, ${unlisted.length} unlisted${unlisted.length ? ` (${unlisted.join(', ')})` : ''}, ${rosteredHistory.length} history files still rostered, ${missing.length} rostered files missing${missing.length ? ` (${missing.join(', ')})` : ''}`;
  return { ok: !unlisted.length && !rosteredHistory.length && !missing.length, msg };
}

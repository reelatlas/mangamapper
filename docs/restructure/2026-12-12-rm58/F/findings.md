The census holds 121 classes across four scripts, and 15 of them are settled by a healer with no person involved. That leaves most of what it finds waiting on a person: 34 classes wait for my ruling, 27 are found by code and fixed by hand, 12 wait for research, 16 depend on something else (a source catching up, an event script someone runs, the hourly edge) and 17 are counts nobody acts on. The flag queue, the catalog's other human loop, has no class at all: 399 flags are open, the oldest filed 2026-08-22, and nothing counts them or their age. All five rules the brief sent me to without an audit cell (P15, P16, P20, P21, P30) still say "audit: none — automation backlog" (f-172 to f-176).

**What I read.** Everything the brief named. The 121 classes are 85 in `audit-ui-truth.ts`, 29 in `audit-discovery.ts`, 5 by-products of `audit-manga-coverage.ts` (which sits on the heal roster, f-170) and 2 from the verifier. Each class has a row quoting the line where it is filled, and a second row where `lib/census-kinds.ts` gives it a kind. Who settles each class is my own reading of the code and its comments (level `reasoned`). A checker should test it against the comment above each push site.

**Counts.** Only 12 classes have a count in a record: changelog §12.167 and its addendum of 2026-12-12. Those are:
- `ruling_violation` 0
- `continue_offwalk_healer` 0
- `run_stuck` 0
- `related_work_short_unlisted` 0
- `anchor_beyond_chapter_space` 0
- `frontier_tail_null` 10
- `anchor_without_row` 14
- `anchor_on_noncanon_row` 1
- `continue_offwalk_curated` 6
- `title_incomplete` 26
- `related_work_unruled` 431
- `anilist_resolve_debt` 17

Every other class has `count: null`. Its last figure would need a census run, which the brief ruled out.

**Findings.**
1. **The census writes to the database.** `audit-ui-truth.ts:635` runs `db.from('series').update({ asterisk_review: 'pending' })` on every annotated series that has no value yet (f-168). Runbook §4 calls the same script "read-only" (f-169). Running the census is therefore not a pure read. The brief warned that repo scripts write, and this is one place it happens.
2. **The flag queue has no class.** Live counts, 2026-12-12 (f-182 to f-188):
   - 1,159 flags in total, 399 open, 747 dismissed, only 13 ever confirmed.
   - `count_mismatch`: 217 open, oldest 2026-08-22 (flag 120).
   - `match_ambiguous`: 90 open, oldest 2026-08-22 (flag 518), none filed after 2026-09-06.
   - `parse_integrity`: 56 open, oldest 2026-08-22.
   - `taxonomy_conflict`: 34 open, oldest 2026-08-23.
   - `large_diff`: 2 open, from 2026-08-22.

   `audit-ui-truth` reads open flags in only three places (f-189): MU frontier-pin flags, open `parse_integrity` (to excuse a registry gap), and `adoption_held`. No stored flag has the kind `adoption_held`, so that class can only ever read 0 (f-182). The volumes-backfill trigger names a "volumes-staleness flag (V8)" kind that no stored flag has either (f-197). Runbook §6 makes open flags my confirm-or-dismiss loop (f-190); `cleanup-flags` removes exact duplicates only (f-191).
3. **No check compares a manual anchor with its sources.** Every class that reads `chapter_anchors.chapter` checks it against other stored values: the volume boundaries, the chapter-space and display totals, neighboring anchors, the row's type. The fractional-chapter check skips manual and wiki rows outright (f-204). When a source page changes, only AFG-tier and MU-tier values re-derive (f-194, f-200). A research-tier anchor comes back for another look only if a person brings new information; the class that names this case, `unverified_share`, says "revisit when better information lands" and nothing detects that information (f-203).
4. **What brings a stored value back for another look** (`lookback.jsonl`, 15 lines). Automatic triggers:
   - the hourly AFL refetch, with `afl_page_stale` reporting a stall (f-192);
   - AniList's content changing, caught as `anilist_resolve_debt` (f-193);
   - AFG page hashes (f-194);
   - MU's latest chapter, through the coverage healer (f-200);
   - a ruling entering a map, asserted on the next heal (f-201);
   - a newly aired episode, listed in `title_incomplete` and `frontier_tail_null` (f-198).

   By hand:
   - code changes to the parser or the AniList field list (f-195);
   - `parse_integrity` flags, through `refix` (f-196);
   - episodes outrunning the components, through `reconcile-structure` (f-199);
   - a rule change, through `/consolidate deep`, whose rule P21 has no audit (f-202, f-175);
   - every open flag (f-190).
5. **Smaller gaps in the classes themselves.**
   - The permanence verdict counts only the classes in a hand-written list; `type_source_disagreement` and `afl_page_stale`, for example, are not on it and so never block a lock (f-179).
   - `permanence_violation` reads the LOCKED ruling map, not the `series.permanence` column, so nothing checks that the two agree (f-180).
   - `census-kinds.ts` gives a kind (violation, queue or listing) to the discovery classes and only three UI-truth classes; the rest print with no kind (f-178).
   - P17 (every census delta explained) is a person comparing two printouts; no script stores the previous census (f-177).
6. **Facts a page shows that no class reads** (`unchecked.jsonl`). `assemble.ts` maps these `series` columns into what the pages read, and no census script names any of them:
   - `title_native`, `cover_url`, `genres`, `synopsis_html`
   - `external_links` (the streaming list), `manga_start_volume`, `search_text`

   That is f-206 to f-219. `series.popularity` orders the list and search (f-220); the census's series select leaves it out (f-181). The one census mention is staged candidate data in `audit-discovery`. These columns are also named by no census script, but I did not trace them to a page: `series_scopes` start and end volume and end chapter, `series_components.afl_offset`, `franchises.base_series_id`.

**How I looked, and where it falls short.** `scripts/columns_unread.py` searches the four census scripts for each column name as a whole word.
- **Too generous:** a name that appears counts as "read" even when it never reaches a check. `series.format`, `season` and `permanence` match only as other words; I confirmed against the select at `audit-ui-truth.ts:53`.
- **Too strict:** it does not follow the lib functions the census calls (`lib/coverage`, `lib/discovery`, `lib/names`), so a column read only inside a lib would show as unread.
- **Not traced:** whether a page actually shows the other AniList fields (`format`, `season_year`, `studios`, `tags`, `next_airing_at`). For most of them I saw only `types.ts`.

**Gaps.** Nothing was refused and I fetched no web page.
- The current count of 109 classes needs one census run, which only you can authorize (the census writes, finding 1).
- Which columns lib code reads needs a trace through `lib/*.ts`.
- Who settles each class is my reading; a checker reading each push site's comment would settle it.

---

1. Answer: of 121 census classes, 15 heal themselves, 34 wait for my ruling, 27 are fixed by hand, 12 wait for research and 33 are other or counts nobody acts on; the 399 open flags (oldest 2026-08-22) and every manual anchor have no check that brings them back.
2. Strongest: the census writes `asterisk_review = 'pending'` (`audit-ui-truth.ts:635`, f-168) while the runbook calls it read-only (f-169).
3. Strongest: no class counts the open flag queue; 399 open, 13 ever confirmed (f-182 to f-189), and `adoption_held` reads a kind no flag carries.
4. Strongest: no class compares a manual anchor's chapter with any source; only internal-consistency checks reread it (f-204, f-203).
5. Could not settle: counts for 109 classes, which need a census run (it writes, so your call); lib-level column reads, which need a trace through `lib/*.ts`. No page refused.
6. Surprised me: a census that writes; a flag-driven trigger (V8) and a flag-reading class (`adoption_held`) whose flag kinds no stored flag has; 747 dismissed against 13 confirmed.
7. Tool calls: 43.
8. rowcheck: `225 rows: 188 code, 18 doc, 19 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`.
9. Files: /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/rows.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/classes.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/lookback.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/unchecked.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/findings_ids.json
10. Data and scripts: /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/data/schema.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/data/flags.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/data/flags_grouped.txt, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/data/columns_unread.txt, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/data/src_usage.txt, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/scripts/flags_group.py, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/scripts/columns_unread.py, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/F/scripts/build.py
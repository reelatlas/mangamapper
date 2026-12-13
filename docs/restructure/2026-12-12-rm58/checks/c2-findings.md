Of the 96 claims, 83 are confirmed and 13 are corrected. None is wrong and none was out of reach. `verdictcheck` ends in `ok`, and my verdicts are in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c2/verdicts.jsonl`.

Rows not confirmed, worst first:

| id | verdict | what the source says |
|---|---|---|
| c-36 | corrected | "77 of 285, 40 over 12" is not a single-entry count. It covers every series with a staged AFL page. Limited to series with at most one component row it is 25 of 149, with 17 over 12. Only the unfiltered reading gives 285/77/40. |
| c-15 | corrected | Confirmed: the count_mismatch flag has no return before the upsert. But the same pass also writes AFL's episode rows up to its max (resolve.ts 711-720), so the AFL figure survives in the episodes table too, not only in the flag and staging. For an `EXTRAS_ADOPTED` series, `applyEpisodeFloor` raises `aired_episodes` to the AFL max. |
| f-97 | corrected | `pending_other` can never be reached. Its conditions (no anchor, lastCanon > 0, finished, total_chapters set) are the same ones that already set latestKnown at line 985. |
| j-71 | corrected | audit-ui-truth never imports census-kinds, so it prints no kind and no reminder. The "[unkinded — add it]" reminder prints only in audit-discovery (line 197). Nothing fails. |
| f-178 | corrected | The map gives a kind to every discovery class and to four UI-truth classes: `anchor_note_repeated`, `continue_offwalk_healer`, `continue_offwalk_curated`, `afl_page_stale`. Because the UI-truth census never reads the map, even those four print no kind. |
| a-38 | corrected | Only `total_volumes` and `total_chapters` start as AniList values. `manga_start_volume` and `manga_start_chapter` start null. The "scope map" is the `series_scopes` database table, and `ruledChapterSpace` then wins. |
| f-177 | corrected | P17 names no person. It is ruled by the session, at the process layer, and enforced by steps in the consolidate and apply-batch skills. "No script holds the previous census" holds: my search found none. |
| c-42 | corrected | Using the writer's END rule (highest whole-number chapter, afg.ts line 189), 118 of 821 differ and 53 by more than 2. The 119/54 figures appear only if fractional chapters count toward the max. The stored-sources part matches. |
| f-18 | corrected | `anchor_note_repeated` only checks manual anchors that have a start_chapter (line 787 skips the rest). Manual anchors without a start are never checked. |
| f-96 | corrected | `pending_no_canon` needs no anchor, and also no canon or mixed row. A series with no rows counts only if it has aired nothing (lastCanon = aired_episodes). |
| f-1 | corrected | `boundaries_wrong_page` measures each series name's own tokens found in the page title. A page is listed when no name reaches half. Only Wikipedia rows with a source_page are checked. |
| f-2 | corrected | `boundaries_beyond_total` checks only Wikipedia rows with a source_page. The 182 research-sourced boundary rows are never checked. |
| f-11 | corrected | `anchor_volume_mismatch` skips loose series (line 815) and anchors whose stored volume is null. |

- **Counts:** 83 confirmed, 13 corrected, 0 could not reach, 0 wrong.
- **verdictcheck's last two lines:** "96 claims: 83 confirmed, 13 corrected, 0 could not reach, 0 wrong" / "ok".
- **Tool calls:** 42.
- **Read these yourself first:** c-36 (its figure would be stated as a single-entry count), c-15, f-97 and j-71 with f-178.
- **Noticed beside the claims:** resolveSeries falls back to the AFL page title when AniList has no English or romaji title (resolve.ts line 653), so `series.title` is not always AniList's.

My scripts are in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c2/scripts/` and my pulls in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c2/data/`.
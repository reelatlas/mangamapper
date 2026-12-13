**Answer.** Permanence exists as a rule and a column, but nothing holds it. The column takes only NULL or `'locked'`, all 375 series rows are NULL, and the LOCKED map is empty by my ruling of 2026-08-26. The only code that reads it is the healer, which mirrors the map into the column, and the census, which counts. No refresh, writer or app page reads it, so a lock protects nothing from being written over. What it does is keep a series out of routine deep rescans and research work-lists. Sessions carry that out by following the skills; no code enforces it. I could not list the exact candidates: two of the census's criteria are only computed by running `audit-ui-truth.ts`, which the brief rules out. What I can give is the 178 series that pass the rest of the criteria. The last recorded count of real candidates is 53 (2026-09-07).

**The rule.**
- P25's own words (h-1): a series "FINISHED and FULLY PUBLISHED, with its mapping researched, cross-verified and Sean-signed, is LOCKED: its decisions are permanent and it drops out of routine deep rescans, revisited only when a rule change explicitly touches it."
- Its census half is `permanence_candidate`, the signing queue (h-2).
- P22 adds the two levels: a routine deep skips locked series, a rule-change deep never does (h-3).
- Two other rules use the words, in other senses:
  - G4's `dismissed_permanent` is about flags and is not built (h-4).
  - G44's "episode-list locks" are proven Wikipedia offsets, unrelated to `series.permanence` (h-5).
- `docs/rulings.md` holds no permanence ruling; its four matches are "permanently" and "boundary-locked" in other rulings (h-25).

**The column and the values.**
- The migration allows only `permanence is null or permanence in ('locked')` (h-6). Its stated purpose is display: "so the app / a future API can show" it (h-7).
- Live data: `permanence None 375` (h-8), so no series holds `'locked'`.
- `lib/rulings/permanence.ts` ENTRIES is empty: "NONE BY RULING (Sean, 2026-08-26): no series is locked until the UI pass…" (h-9).

**Where the code reads it** (`reads.jsonl`, 8 lines):
- **The healer** (`assert-overrides.ts:219`) writes `'locked'` for each LOCKED id and null for every other row. It is the only writer of the column (h-11, h-12).
- **The census** (`audit-ui-truth.ts:1230`) counts a locked series that fails any criterion as `permanence_violation`. Line 1231 counts an unlocked series that passes every criterion as `permanence_candidate` (h-13, h-14). Neither writes anything.
- **The rulings index** (`index.ts:81`) adds the entries to `ALL_RULINGS`, which feeds `docs/rulings.md`. It labels only (h-24).
- **Never used:** `isLocked` is exported and never called (h-22). `src` reads the column nowhere outside the generated types (h-21).
- **No edge function** (bundles or `_src`) names `permanence`, `LOCKED` or `isLocked` as a word (h-20).
- **Only three files import the map:** the census, the healer and the index (h-23).
- **The two skips are process only:**
  - The consolidate skill: a routine deep skips locked series (h-26).
  - The research-batch skill: locked series are left off work-lists unless a rule changed (h-27).
  - The map's own header says "every writer still runs" (h-10).

**What makes a candidate** (the census verdict, `audit-ui-truth.ts:1217-1227`, h-15). Checked in this order:
1. The anime is finished.
2. The source kind is stored and is not `other`.
3. If the series has an instrument (something to map to):
   - the source is finished;
   - the mapping is in `ok_full`;
   - it has at least one research or manual-tier anchor (any anchor source other than afg, mu or afg-continua, h-16).
4. It has no line in any of the 50 open classes (h-17).

Studio originals, visual novels and games have no instrument, so only step 4 applies to them (h-18, h-19).

**The candidates** (`candidates.jsonl`, 178 lines, each marked "not confirmed a candidate"):
- From the live series and anchor columns, 178 series pass steps 1-3 except "mapping full" (h-31):
  - 51 have no instrument;
  - 127 have one (h-32).
- What each one waits on:
  - the census's open-item check, plus "mapping full" for the 127;
  - then my entry in `lib/rulings/permanence.ts`, which is held until the UI pass (h-9).
- Why the others fail, among finished series: 76 have no research anchor, 67 have a source still publishing, and 44 have a source status of none (h-33).
- The recorded history of the queue:
  - 34 at the build, 2026-08-26: 33 with no instrument, plus dr-stone (h-28);
  - 53 at §12.158, 2026-09-07 (h-29).
- Two of P25's fifteen named witnesses now fail on the columns alone: d-gray-man and x are stored as `manga_status: publishing` (h-34, h-35).

**What a refresh does to a series holding `'locked'`, from the code alone:**
1. Nothing different. No edge refresh reads the column or the map (h-20), and every writer runs and overwrites as on any series (h-10).
2. The healer puts back only the column's value (h-11). No anchor, row or ruling is held back from the write.
3. The only response is after the fact: the next census lists `permanence_violation` if a criterion then fails (h-13, h-36).

---

1. **Answer:** permanence is a rule, a column holding NULL in all 375 rows, and an empty map. Only the healer and the census read it, and no refresh or writer is stopped by it.
2. **Finding:** no edge function names `permanence`, `LOCKED` or `isLocked`, so a lock refuses no write (h-20, h-10).
3. **Finding:** live, all 375 rows are NULL and the LOCKED map is empty by my 2026-08-26 ruling (h-8, h-9).
4. **Finding:** 178 series pass the part of the census verdict the columns decide; the last recorded true count is 53 (h-31, h-29).
5. **Not settled:** the exact candidate list needs `audit-ui-truth.ts` run for `ok_full` and the 50 open classes (h-37). Running the census and reading `permanence_candidate` would settle it. No page refused me; I used no web.
6. **Surprised me:** two of P25's own witnesses (d-gray-man, x) are now stored as publishing, and `series` has 375 rows against the router's ~343 (h-34, h-35, h-38).
7. **Surprised me:** the healer runs and writes on every run, but with an empty map it can only write nulls.
8. **Tool calls:** 25.
9. **rowcheck:** `38 rows: 15 code, 10 doc, 13 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`.
10. **Files I wrote:**
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/rows.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/reads.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/candidates.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/series.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/anchors.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/series-permanence-notnull.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/series-groups.txt
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/prefilter.jsonl
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/prefilter.txt
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/data/readers-grep.txt
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/scripts/group.py
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/scripts/prefilter.py
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/scripts/readers-grep.sh
    - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/H/scripts/write_rows.py
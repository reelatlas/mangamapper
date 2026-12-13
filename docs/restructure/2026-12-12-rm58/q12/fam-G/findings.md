The G family does not stand as written. Of its 50 rules, 19 are sound. Ten contradict a sibling, six are unheld, twelve overlap another rule, one is stale, one is unclear and one rests on judgment. The four clashes that matter most: code closes flags that G1 says only a person closes; the once-per-kind flag key hides a sparse hold behind an older informational flag; G32 and G34 disagree on whether the airing-pin refusal files a flag; and the AFL integrity check and the "raw HTML is kept" rule don't hold for AFL. I changed nothing in any repo.

**Flags (G1, G3, G4, G12, G13, G49, G56)**
- G1 says only a person closes a flag (g-1). G49 tells the AFG chart sync to dismiss open afg flags (g-2), and G56 tells applyMuFrontier to close its own refusal flag (g-3). The code does that close at `mu-frontier.ts:262` (g-4). The anchor-sync half was already found in `ANSWERS.md:47` (g-52); the MU half is new. Verdict: G1, G49 and G56 contradict.
- `fileFlagOnce` checks only `series_key`, `kind` and open status. Source and detail are not part of the check (g-11).
  - In the data the once-gate holds: no open (series_key, kind) pair has two flags (g-12).
  - But `count_mismatch` is 217 of the 399 open flags, in at least 14 detail shapes from five sources (g-13, g-14). G3's own text admits the collapse (g-15).
  - The cost: G12's sparse hold files its flag through that same key (g-16). Sixteen open G13 "information" flags have sat on resolve slugs since 2026-08-22 or 08-23 (g-17).
  - All eight series I sampled under such a flag are finished and below G12's 60% bar now (g-18). Summertime Render is one: 25 episodes, 12 classified on AFL, open flag #181. The code holds the series, but its sparse flag can never file, so my queue reads "information, never a hold" (g-19) where G12 holds (g-20).
  - That case makes G3, G12 and G13 contradict. It is my one question, below.
- G4 is planned and still unbuilt: the only stored statuses are confirmed, dismissed and open (g-21, g-22). Verdict: unheld.

**The MU gate stack (G31 to G39, G56)**
- G32 says every refusal files a `count_mismatch` flag, and its stack includes the airing-pin gate (g-5). G34 says that refusal is silent (g-6). The code follows G34: an airing series with no explicit episode returns `no_coverage` and files no flag (g-7). Verdict: G32 and G34 contradict.
- G32 says an unresolved string means "today's pin is kept" (g-9). But applyMuFrontier deletes the mu anchor before any gate runs (g-8). What `mu-coverage.ts:116` actually keeps is today's selection behavior, every segment chosen and re-derived (g-10). The text can be read as the stored pin surviving, so I listed G38 with G32's contradiction.
- G39 says frontier anchors apply "only where anchors are absent or stale" (g-56). Next to G38's re-derive on every run, that reads either as a live filter or as G32's redundancy skips. Verdict: unclear.
- Held as written, each checked in code: G33's sibling ceiling (g-60), G37's suppression return (g-61), G38's delete at entry (g-8).

**Freshness and staging (G6, G9, G28, G29, G47, G51, G57)**
- G6: only `backfill.ts` refuses a page whose table and Quick List disagree (g-39). The hourly `refresh-afl` edge stages through `stageAfl` (g-37), which holds only on an alias or title mismatch and never reads `page.integrity` (g-38). G6's own record flagged this as unconfirmed (g-36). Verdict: unheld on the cron path.
- G51 says scraped sources keep their raw HTML (g-40). G28 says every staged page is re-parsed from stored `raw_html` after a parser change (g-41). But `ingest_afl_shows` has no `raw_html` column (g-42), its `raw` is the parsed result (g-43), and the one restage tool reads only AFG pages (g-44). Both rules are unheld for AFL; Wikipedia has no restage tool either.
- G47 says every writing source has exactly one scheduled path (g-26). G29 says Wikipedia, a writer under G5 (g-28), is never scheduled (g-27). G47 is also still aliased "the four crons" while G60 adds a fifth bundle (g-29). Verdict: G47 contradicts G29 and G60.
- G9 holds in the data: none of the 303 active AFL pages is older than 8 days (g-45, g-47). The 40 pages fetched about 112 days ago are all inactive (g-46). The other two `stageAfl` checks are in the code as G8 and G9 say: the alias and title hold (g-38) and the fetch-time bump on a held page (g-59).
- G57 still says `minted_by` is "nullable until backfilled" (g-25). The column is NOT NULL and none of 20,365 rows is null (g-23, g-24), so `row_minted_by_missing` can never fire. Verdict: stale. It may be the "one class can never fire" that ANSWERS.md mentions; I could not tell which class that line means.

**Overlaps and dead citations**
- G22 and G38 both state the afg-continua wipe-and-rebuild contract (g-54).
- G9 and G15 both state the `fetched_at` accounting (g-55).
- G43, G55 and G59 each state the order of title forms in Wikipedia search (g-57).
- G36 is A1 applied at the MU writer.
- Five rules cite ids of the retired S family, which no rule carries now (g-30): S32 in G31, S37 in G35, S42 in G9, S47 in G29 and S28 in G51 (g-31 to g-35). `ledger-check` does not catch these, as far as I can see, because they sit in prose rather than in `see`.

**Thresholds read and matching their records:** G10 at 0.2 (g-48), G13 at 12 (g-49), G12 at 60% of a non-airing show (g-50), G11's `parse_integrity {empty}` flag (g-51). G16's AniList clause is already in `ANSWERS.md:42` (g-53), so I cite it rather than repeat it. G27 is unheld: planned, not built (g-58).

**Coverage:** `held_by_checked` is true for 14 rules, false for 6 and null for 30, the null ones mostly the Wikipedia, date and seed rules, whose code I did not open. One question for my call is in `questions.jsonl` (G12, the Summertime Render case).

**Caveats**
- Source files moved while I read them, so the build is still running. `db.ts` moved from line 103 to 122 and `audit-ui-truth.ts` from 1197 to 1210; I re-pointed those rows. rowcheck says `ok` now, but a row citing `g.ts` may drift if that file is amended later.
- A flag was filed and dismissed between 22:38 and 22:47 tonight (#1163, sket-dance), so my flag counts are a snapshot of a database that is changing.

---

1. Answer: 19 of the 50 G rules are sound; 10 contradict a sibling, 6 are unheld, 12 overlap, 1 is stale, 1 is unclear, 1 rests on judgment.
2. Strongest: an open G13 flag on the same key stops G12's sparse-hold flag from filing; 8 of 8 sampled finished series are held without one (g-11, g-16, g-17, g-18).
3. Strongest: G6's integrity refusal is not on the hourly `refresh-afl` path; `stageAfl` never reads `page.integrity` (g-37, g-38, g-39).
4. Strongest: G51 and G28 assume AFL raw HTML is stored, but `ingest_afl_shows` has none and its `raw` is the parse (g-40 to g-44).
5. Not settled: the code for the 30 rules marked null (Wikipedia, dates, seed, G15 and G16 in `http.ts`). Opening each named symbol would settle them. No page was refused (no web in this brief).
6. Not settled: whether the eight sampled series show a strip from another source. Reading their stored anchors and rows, and the display, would settle it.
7. Surprised me: the code was being edited while I read it (`db.ts` +19 lines, `audit-ui-truth.ts` +13), and flag #1163 was filed and dismissed tonight.
8. Tool calls: 53.
9. rowcheck: `61 rows: 48 code, 2 doc, 11 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`; my own check: `g.ts ids 50 rules.jsonl lines 50 missing [] extra [] duplicated []` / `rules ok`.
10. Files: /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-G/rows.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-G/rules.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-G/questions.jsonl; scripts in /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-G/scripts/ and saved query output in /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-G/data/.
**The answer.** The two repos have the same skeleton: raw jsonb first, rules kept in code or data files, a canonical schema built by hand, upserts on the source's id, and pipeline tables the client cannot read. Past that, they split. mangamapper does far more on stored data: it stages every source, gates on a content hash and conditional GETs, records which writer made each row, keeps rules in an id'd ledger with audit classes, and runs standing audits that sort each class by kind. konomi is better in three places: its fetchers set timeouts and cap their retries, it sizes each take against a probed pool, and it records rejections and rejected ideas as first-class records. Of the 28 practices in `compare.jsonl`, 15 are in both repos (done differently), 10 only in mangamapper and 3 only in konomi. 10 have no kit rule yet. konomi was read as checked out, on branch `wip-2026-10` (k-1).

**Stored shapes**
- konomi has a raw landing on the TMDB side only. Its AniList side drops spoiler and adult flags at import, and stores the description already cleaned (k-2, k-4, k-63). mangamapper stages every source in full, raw HTML included (k-33). The kit's rule is B17/B18.
- Each repo keeps a source that re-ranks as dated snapshots. konomi does it through KN5's pinned snapshot, mangamapper through its rankings, which are kept as history and keyed by list and date (k-7, k-53). The kit moved this rule out to konomi as KN5, so it no longer says it as a general rule. Yet both repos do it.
- konomi's promote deletes and refills three tables on every run. It has no guard against stopping half way; that guard is queued (k-22, k-65).

**Provenance**
- What a pull drops is stored in a table in both repos: konomi's `tmdb_ingest_exclusions` and mangamapper's `ingest_flags` (k-12, k-34). mangamapper's flag rule G1 has no audit class (k-35).
- mangamapper records which writer made each row, and a writer may delete only its own rows (G57). It also keeps a tombstone ledger written by triggers (k-40, k-41). konomi records only why a film entered the pull (k-66).
- mangamapper keeps fetch time and change time as two separate clocks (G9). It learned this from a stuck rotation (k-43). konomi's `fetched_at` is one stamp per run (k-11).

**Pulls and politeness**
- Only mangamapper skips unchanged content: conditional GETs and a hash gate. konomi's import scripts have no hash or etag code at all (k-44, k-45, k-46).
- **Timeouts and retries: konomi does what kit B20 asks, and mangamapper does not.** konomi sets 30 s timeouts and caps retries at 5 (k-18, k-19). mangamapper sets no timeout on any fetch (k-51). Its AniList client retries a 429 by calling itself with no cap (k-50). Its MangaUpdates client returns null on any error status, so a 429 reads as "no data" (k-52).
- **AniList sends no User-Agent from mangamapper**, although its rule G16 says every request carries one. G16 has no audit (k-48, k-49). konomi sends no User-Agent anywhere (k-20).
- **konomi's AniList pull runs faster than AniList's limit.** It waits 1,500 ms after each page, about 40 requests a minute, while its own doc records the limit as 30 (k-59, k-6). mangamapper waits 2,200 ms, about 27 a minute (k-47).
- Only konomi probes the size of the pool before taking from it, a take of min(target, pool) (k-21). Only mangamapper has scheduled pulls, crons built from the same shared lib as its scripts (k-60).

**Checks on stored data**
- konomi's gate checks code only (k-27). The section-audit script its doc credits with the promote's check is not in `scripts/` (k-26). Its delta report runs by hand, with a baseline that moves only when you pass `--update` (k-23).
- mangamapper's audits are idempotent and read the outcome. Its census sorts each class by kind: a violation must be zero, a queue is my work-list, a listing is inventory (k-54, k-61). Its window gate checks each row rather than each page (k-62).
- konomi's own lesson ("the cross-checks verified what was built, not the banked spec") is now kit T42 (k-25, k-32).

**Rules and lessons**
- mangamapper keeps a ledger: each rule has an id, aliases, the function that enforces it and an audit, and the doc is generated from it (k-55, k-56). konomi has one indexed data rule, KN5. The rest is prose in a 175 KB doc with four "resume here" headings, and its own learnings log records that this sent a session to finished work (k-10, k-29, k-67).
- konomi keeps the better record of rejected ideas, each with its measurement: §4 of its data doc (k-8). mangamapper's equivalent is the dropped-sources row of its source roster (k-57).

**Ids and names**
- mangamapper keys everything by its own slug, with a registry that maps every source's id into it. Its columns are named for the value (`origin_country`). konomi keys by the source's id and named its 0001 columns after AniList's fields (`title_romaji`) (k-36, k-37, k-38). The kit's rules are B47 and B56.

**What could not be settled**
- I did not run either pull, so k-59's 40 a minute is worked out from the code (60,000 ms / 1,500 ms), not measured. AniList's 429 count from a real run would settle it.
- Whether the section-audit script konomi's doc mentions exists outside `scripts/`: I only listed `scripts/` (k-26).
- I read none of konomi's live data. Its `tag-rules/` files were read by their heads only, and none of `_sandbox/`.

**What surprised me**
- mangamapper's G16 says a User-Agent goes on every request, and its own AniList client sends none (k-48).
- konomi's AniList pace is faster than the limit written in its own doc (k-59).
- mangamapper's fetchers fall short of kit B20 on timeouts and retry caps, a rule that cites mangamapper as a source (k-64).

---

- **Answer:** the same raw → rules → canonical skeleton. mangamapper leads on hash gates, row provenance, the ledger and audits; konomi leads on timeouts, capped retries, pool probes, and records of rejections and rejected ideas.
- **Strongest 1:** k-48 with k-49. mangamapper's AniList request sends no User-Agent, though G16 says every request does (`anilist.ts:18`, `rules.md:2801`).
- **Strongest 2:** k-50, k-51 and k-52. mangamapper has no fetch timeout, an uncapped 429 retry, and treats a MangaUpdates 429 as null. konomi has 30 s timeouts and 5 tries (k-18, k-19).
- **Strongest 3:** k-59. konomi's AniList pull runs at about 40 a minute against the 30 its own doc records (`import-anilist.ts:284`, `DATA_SOURCING.md:161`).
- **Not reached:** no page was refused; the brief allowed no web. A real pull's 429 log would settle k-59, and a search of konomi beyond `scripts/` would settle k-26.
- **Surprise:** the gap in G16, and that kit B20's "timeout and bounded retries" is met by konomi and not by mangamapper.
- **Tool calls:** 35.
- **rowcheck:** `67 rows: 32 code, 35 doc, 0 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files:** /private/tmp/claude-501/s/538199409266/scratchpad/rm58/K/rows.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/K/compare.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/K/scripts/compare.py
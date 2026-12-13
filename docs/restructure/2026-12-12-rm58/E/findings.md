**Answer.** Naruto Shippuden's anchors on eps 1-31 were not lost to an AFG page that changed what it says. The page still charts them (e-11). What happened is a re-derive on 2026-09-11 09:20 UTC. It deleted all of the series' afg rows, and the writer's curated-consistency filter refused to write eps 1-31 back. That filter (`anchors.ts` 385-389) drops a derived row whose chapter is above a curated anchor at a later episode. The manual anchors on eps 119 and 120 hold Part I chapters 241 and 244 (the Kakashi Gaiden back-jump, written 2026-08-24). Every chapter on eps 1-31 (245-280) is above them, so all 29 rows were dropped (e-8, e-9, e-10, e-13).

I rebuilt the derive by hand from today's staged page, curated anchors and episode types. It gives exactly the 66 stored afg rows, the same episodes (e-12). With eps 119-120 taken out of the curated set, all 29 rows come back (e-13). The verdict is "likely", not "proven", only because the writer's own code was not run (no script runs, per my brief). The same mechanism shows a recorded loss on one other series, Kowloon Generic Romance ep 11.

**The timeline** (`timeline.jsonl`):
- The filter landed 2026-08-23 (e-21).
- The manual anchors on 119-120 were written the next morning (e-10).
- From then on, any re-derive of this page would drop eps 1-118. The rows survived only because the edge re-derives a page only when its parsed hash changes (e-7). `afg-restage` updates the hash and the raw data but never calls `syncAnchors` (e-20).
- On 2026-09-11:
  - AFG run 1564 started at 09:20:01 and never closed, so it holds no counts (e-6).
  - The staged page changed at 09:20:22.619 (e-5).
  - All 66 afg rows carry one created_at, 09:20:23.084816: one transaction, a delete and a reinsert (e-4).
  - No commit touched the writers, the parser or the AFG edge function between 09-08 and 09-15 (e-22). No flag was filed (e-37).

**The rows existed before the loss** (the brief's open "never stored" case is ruled out):
- The walk of 2026-09-07 names eps 1-7, 9-27, 29-32 (e-15). That is exactly the set the AFG spike filter keeps: ep 8 (ch 250 after ep 7's 251) is dropped and ep 28 has no chapters (e-14). That set marks them as afg-derived rows.
- The C5 queue of 2026-09-04 says the same. It also shows ch 282-295 adapted by no anchored row then (e-17). The other 27 episodes the filter drops today (33-118) were never anchored. They sit in the newer AFG row format, which the parser misread before 2026-09-03 (e-18, e-19).
- So the loss is exactly 29 rows: eps 1-7, 9-27, 29-31.

**What changed the hash on 09-11** (the trigger, separate from the cause): likely the parser fix of 2026-09-03, not the site. The edge hashes the parsed page (e-7). All 266 staged pages last changed on or after 2026-09-04, 238 of them by 09-20, which is one 13-day fetch cycle after the fix (e-34, e-35, e-36). A site change is still possible: the server's Last-Modified is 2026-08-30 (e-5). The earlier staged raw was overwritten, so this cannot be settled from what is stored. The save point of 09-08 fell in the middle of that catalog-wide re-derive.

**P8** (e-23) treats afg rows as wipe-and-re-derive by contract. It protects repairs moved to manual. It does not cover a derived value that a curated anchor elsewhere blocks. So nothing in the rules stopped this, and the census read the hole as `anchor_gap_research`.

**Hypotheses** (`hypotheses.jsonl`):
- Re-derive plus the consistency filter: **likely**.
- The parser change as the trigger: **likely**.
- The site's chart lost eps 1-31: **ruled out**.
- Never stored: **ruled out**.
- Another gate withheld them: **ruled out** for today's types. The types as of 09-11 were not tested.
- A hand delete between 09-08 and 09-11: **possible**, but unlikely. The rewrite is one afg transaction in the refresh minute (e-4), though nothing I read records every delete.

**Other series** (`others.jsonl`, script `sweep_others.py`). The signature I counted: an episode the AFG page charts, that the filter drops only because a later curated anchor is lower, that has no anchor of any source now, in a series whose afg rows were all rewritten after the save point. Nine series have such episodes and six were rewritten after the save point (e-26):
- **Kowloon Generic Romance, ep 11: the same event, recorded.** Staged ep 11 charts ch 77-82, and its 82 sits above ep 12's manual 81 (e-28). The C5 queue of 2026-09-04 has ch 80-82 adapted by eps 11-12 (e-29). The rewrite came in run 1781 on 2026-09-19 (e-30, e-31).
- **Haikyu, eps 63, 69, 71, 73 (rewritten 09-12):** possible. No record from before names them as anchored.
- **Ayakashi Triangle, eps 10-11:** possible. My simulation does not match its stored set, so read it with care.
- **Hajime no Ippo, 16 episodes:** not a loss. They were unanchored on 2026-09-04 (e-32).
- **Boruto ep 219:** dropped by design; it is the filter's own witness (e-33).
- **Kenichi:** rewritten before the save point.
- **Ranma 1/2:** its chart lane is suppressed (e-40).
- **Tokyo Ghoul:** unclear.

**Records of the anchors at the save point:**
- Ep 120's `continue_note` in the live table, written 2026-09-08 (e-16).
- `CURATED-CONTINUES-OFF-WALK.md` line 90, in git (e-15).
- `C5-QUEUE.md` lines 8 and 33 (e-17, e-29).
- The staged page itself, from which the rows can be derived again (e-39).

There is no anchor history table (e-38), no flag, no run count and no export.

---

1. Answer: a 2026-09-11 AFG re-derive deleted the afg rows, and the curated-consistency filter, tripped by the manual Part I anchors on eps 119-120, kept the 29 rows of eps 1-31 out; one more series (Kowloon ep 11) shows the same loss.
2. Strongest: a hand re-derive reproduces the stored 66 afg rows exactly, and eps 1-31 come back without 119-120 (e-12, e-13).
3. Strongest: all 66 afg rows share one microsecond, 2026-09-11 09:20:23.084816, half a second after the page's changed_at (e-4, e-5).
4. Strongest: the walk's set "eps 1-7, 9-27, 29-32" is exactly what the spike filter keeps, so the rows existed as afg rows (e-14, e-15).
5. Not settled: whether the 09-11 hash change came from the parser or the site. A re-parse of `raw_html` under the parser before and after eda11b37, in a copy, would settle it. No page was refused (no web used).
6. Not settled: the writer's own run (a dry `syncAnchors` in a copy of the database), whether there were deletes outside the writer (the Supabase logs, which I did not read), and whether Haikyu's or Ayakashi's rows existed before.
7. Surprise: the last change of every one of the 266 AFG pages falls on or after 2026-09-04, so the whole catalog was re-derived around the save point, and the AFG runs of 09-08 to 09-12 never closed.
8. Tool calls: 47.
9. rowcheck: "40 rows: 8 code, 9 doc, 23 data, 0 web; 0 web unproven (read by the fetcher alone)" / "ok".
10. Files: `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/E/rows.jsonl`, `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/E/timeline.jsonl`, `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/E/hypotheses.jsonl`, `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/E/others.jsonl`, the scripts in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/E/scripts/`, and the saved data in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/E/data/`.
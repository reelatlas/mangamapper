Under the stored data, no series finished on both sides has nothing open. All 254 fail at least the lock: `series.permanence` is null on all 375 series (g-20). Leave out the lock and open flags, and 52 of the 254 pass every condition I can count, close to the 53 lock candidates `docs/STATE.md` names (g-26). Leave out only the lock, and 41 pass. Four conditions cannot be read from the data at all, so even a perfect series would still be "unknown" on them.

## The checklist (`checklist.jsonl`, 24 conditions)

P25's mechanical half is five tests (g-2), and the code applies them in this order:
- **Anime finished** (g-5).
- **A source kind is set, and it is not "other"** (g-6).
- **The source is finished, where an instrument exists** (g-7).
- **The mapping is "full"** (g-8).
- **At least one research- or manual-tier anchor** (g-9).
- **Nothing open in any of the 50 census classes the lock test names** (g-12).

Two more conditions are hidden inside "mapping full". A loose-mode series (g-10) or a parallel series (g-11) is set aside before the "full" list is built, so it can never become a candidate.

I broke the 50-class test into the 11 parts I can read from the stored rows:
- an anchor on a filler row (A1/A44)
- a fractional anchor from a derived source
- annotations not yet signed (asterisk review)
- fractionals not yet ruled
- episode rows missing a title, air date, format or `minted_by`
- episode rows not equal to aired episodes
- canon episodes past the last anchor
- a gap of more than 12 canon episodes between anchors
- episodes outside every component span
- volume boundaries past the chapter total
- boundary starts that do not rise

Two conditions sit outside the lock test:
- **No open `ingest_flags` row.** It comes from G1 and runbook §6, which calls it my human loop (g-18). The lock test never reads it (g-19).
- **Signed into the lock:** `permanence` set (g-20).

Four cannot be counted:
- the mapping is researched and cross-verified (P25 text, g-1)
- no rule change has touched it since its last deep read (P21/P22). P21 has no audit class, and P22 says even a locked series is revisited on a rule change (g-3, g-4).
- it is on no standing queue in STATE, such as a sliver sign-off or soul-eater-not's N22 anchor (g-21)
- the 50-class test as a whole. Only the audit computes it, and the audit writes to `series` (g-15), so it stayed unrun.

## The five series (`five.jsonl`)

| series | chosen for | fails | rows |
|---|---|---|---|
| dragon-ball-z | 291 episodes, one component | annotations unsigned, open count_mismatch flag, not locked | g-30, g-35 |
| 07-ghost | a single season: 25 episodes, one component, no filler | no research-tier anchor, not locked | g-31 |
| rurouni-kenshin | 44 filler episodes of 100 | annotations unsigned, open flag, not locked | g-32, g-36 |
| dr-stone | 8 components | not locked | g-33 |
| solo-leveling | source is a manhwa | annotations unsigned, open flag, not locked | g-34, g-37 |

Rurouni-kenshin is one of P25's own 15 witnesses (g-27), yet it is not locked and still has an open flag.

Dr-stone passes every countable condition except the lock. It is still "unknown" on the four uncountable ones.

No light novel could be the non-manga pick. 42 of the 44 are finished anime with `manga_status = none`, and line 1221 reads the source's end from that one field for every kind. So no novel can pass "source finished": nothing stored says a novel has ended (g-24, g-7).

## Counts (`counts.jsonl`, rows g-101 to g-120)

Finished on both sides, by the lock test's own definition: 254 of 375 (g-25). That is 201 manga, 2 manhwa, and 51 with no instrument (38 studio originals, 9 visual novels, 4 games). Those 51 pass the source test with no source end stored at all (g-28).

How many of the 254 meet each condition:

| condition | meet |
|---|---|
| not loose | 246 |
| mapping full | 185 (approximate) |
| research-tier anchor | 178 |
| no anchor on a non-canon row | 252 |
| no derived fractional anchor | 254 |
| annotations signed or none | 125 |
| no unruled fractional | 253 |
| episode rows complete | 241 |
| rows equal aired | 245 |
| no canon past the last anchor | 242 (approximate) |
| no anchor gap over 12 | 246 (approximate) |
| every row in a component | 252 (approximate) |
| boundaries within total | 252 |
| boundaries rise | 254 |
| no open flag | 121 |
| locked | 0 |
| all but the lock | 41 |
| all | 0 |

The biggest blockers after the lock:
- **Unsigned annotations.** 181 series are pending and none is approved (g-17), which matches STATE's 181.
- **Open flags.** 148 sit on finished series, 113 of them count_mismatch (g-23).

## What the code shows that the rules do not say

- **Five classes the lock test names can never hold a series back** (g-13, g-14). A census line is tied to a series by its first word. The three volume-boundary classes start with "manga …" and integrity_double_claimed starts with "anilist …", so those lines are dropped. This is reasoned from the code, not run.
- **Open flags do not stop a lock candidate** (g-19). A series with an open count_mismatch flag can still enter my signing queue.
- **Open flags today are 399 rows, not STATE's 359** (g-22). They sit on 358 keys, and 159 of those keys are not series ids, for example `afg:` prefixes and source slugs.

## Limits

- The countable conditions are my rebuild from the live rows, not the audit's output. Where a rule needs a code map I did not read (ANCHOR_SUPPRESSED, offSource, the parallel list, volumeFor), the figure is marked as an approximation. My 52 against STATE's 53 is consistent with that, but not proven (g-26).
- I did not read `lib/rulings/permanence.ts`; it was not in my brief. So I cannot say whether the LOCKED map is empty, or only the `permanence` column is unset.

---
- **Answer:** no finished series has nothing open: all 254 are unlocked (g-20). Without the lock 41 pass every countable condition; without the lock and flags, 52 (g-26).
- **Strongest 1:** the lock test drops census lines that start "manga" or "anilist", so the volume-boundary classes and double-claimed never hold a series back (g-13, g-14).
- **Strongest 2:** no light novel can pass "source finished", because the end is read from `manga_status` only (g-24, g-7).
- **Strongest 3:** open flags are outside the lock test, and 148 sit on finished series (g-19, g-23).
- **Not settled:** the 50-class test whole needs the audit run on a copy of the database, because it writes (g-15). Whether LOCKED is empty needs a read of `scripts/ingest/lib/rulings/permanence.ts`. The approximations need the audit's own list diffed against `data/per_series.jsonl`. No page refused me; I made no web requests.
- **Surprise:** rurouni-kenshin, a P25 witness, is not locked and still has an open flag; and the open-flag count is 399, not STATE's 359.
- **Tool calls:** 22.
- **rowcheck's last two lines:** `57 rows: 15 code, 7 doc, 35 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files:** /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/rows.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/checklist.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/five.jsonl, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/counts.jsonl
- **Scripts:** /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/scripts/conditions.py, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/scripts/stats.py, /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/scripts/write_rows.py
- **Data:** /private/tmp/claude-501/s/538199409266/scratchpad/rm58/G/data/ (schema, series, anchors, episodes, flags_open, components, boundaries, annotations, fractionals, per_series, counts_raw, spreads, count_rows)
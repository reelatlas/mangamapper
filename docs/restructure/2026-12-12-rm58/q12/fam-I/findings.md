The I family holds up mostly: of 48 rules, 29 are sound. One pair contradicts (I19 against N4 and I27), two can be read two ways (I17, I46), one is held by nothing (I12) and 14 overlap a sibling. Nothing breaks an identity rule in the live registry or the ownership data. The problems are in structure and the related-works ledger, and in rules whose text has drifted from their code.

**The contradiction: I19 against N4 and I27.**
- I19, as amended on 2026-09-05, says only extras that count keep a component, and every other related work lives in the related-works ledger, "never as structure" (fI-5).
- N4 says the opposite: un-numbered in-flow content holds a season_order position with a NULL episode range (fI-6). I27 also says order-only extras hold null spans (fI-7).
- What is stored: 34 movie, OVA and special components with a null span, in 20 series (fI-8). Among them are the three Kizumonogatari films in monogatari-series, which I19's own `why` names as belonging inside their series. This is question 2.

**Read two ways.**
- **I17 (relation direction).** It says rows link "newer/derived → base", and that "a RULED pair replaces the auto rows for that pair" (fI-1). But `relations.ts` writes each auto row in the direction of its AniList edge, and a ruled pair deletes only the auto rows keyed from→to (fI-2).
  - The result: 86 pairs are stored in both directions, and every prequel row mirrors a sequel row (fI-3).
  - Clannad and After Story carry two kinds each way, alternative with sequel and alternative with prequel (fI-4).
  - I43 builds its continuities from these rows, so the direction question reaches it too.
- **I46 (related-work identity).** It says the identity is "(series_id, anilist_id)" (fI-9). The code and the table key it by AniList id alone; `related_work_external_ids` has no series_id column (fI-10).
  - 32 AniList ids sit in two or more series' ledgers, for example the Dragon Ball films under dragon-ball-super, dragon-ball-z and dragon-ball-z-kai (fI-11). Each has one registry row.
  - Either the statement or the key is wrong.

**Held by nothing.**
- **I12.** "The page with more classified episodes wins" (fI-55) is enforced only by `history/cleanup.ts` and `history/stabilize.ts` (fI-21). That folder is "the cited record, never run" (fI-22).
- I44 now sends a second AFL page to a ruling as I12's duplicate question (fI-23). So no live code applies I12's automatic choice, and nothing checks that a duplicate disposition fell on the smaller page.

**Breaks and drift inside rules I marked sound or overlaps.**
- **I13 (d)** says a series mint keeps the parent's ledger row (fI-17), and I45 says an alternative adaptation is attributed once to the franchise base (fI-56).
  - jujutsu-kaisen-0 keeps its row on jujutsu-kaisen (24.5).
  - ghost-in-the-shell-1995 (AniList 43) and sword-art-online-progressive (124140) are named by no ledger row of any series (fI-18).
  - I13's `why` still says "the exclusion itself stands", which its own films ruling replaced (fI-20).
  - The skip-split does hold: all 23 rows naming another series' work name a one-row, extras-shaped owner (fI-19).
- **I25.** The ±2 predicate is held, but by four copies written inline: stitch.ts:140, afg-extend.ts:117, afg-expansion.ts:143 and reconcile-structure.ts:80 (fI-25 to fI-28). That breaks P2 (fI-29), and the record's own `why` says so.
- **I33.** It says an unconfirmed chain "flags as accepted-extras" (fI-30). In reconcile-structure.ts:63-77, when the chain shows no progress (fI-31):
  - an overshoot of more than 2 reaches `continue` with no flag and no rebuild;
  - an overshoot of 2 or less floors the totals and dismisses every open `count_mismatch` flag of the series.
  - The I36 scope flags and the I38 data-hole flags are filed under that same kind (fI-32). dragon-ball-gt has data-hole flag 970 dismissed and 1015 open (fI-33). I did not settle what dismissed 970.
- **I7.** Its audit class compares AFG's title to our names, not our title to AniList's (fI-41). The data holds the rule for 374 of 375 series. The one exception is monogatari-series, titled "Monogatari Series" where the AniList head is "Bakemonogatari" (fI-40). This is question 3.
- **I44** calls its two-signal gate "I3's rule" (fI-42). But I3 asks for span agreement only at its prefix tier (fI-43). adoptionVerdict does hold I44's own gate (fI-44).
- **I5's "never overwritten"** is held at the `--register` caller (audit-afg-structure.ts:195), not inside `registerIds`. `registerIds` updates a changed id in place, which is I2's clause (fI-34, fI-35).
- **Small drift:**
  - I14's enforcement list still names a retired history file (fI-24).
  - I41's alias list holds its own id, 'I41' (fI-48).
  - I36's and I38's audit classes live in `audit-manga-coverage.ts`, not `audit-ui-truth.ts` (fI-52).

**Held in the live data.**
- Registry: 0 cross-series clashes, 0 (series, source) duplicates, and every head AniList id and AFL slug registered (fI-36).
- Ownership: 0 AniList ids claimed by two series (fI-37).
- Spans: 0 backward spans (fI-38).
- Franchises: 54 franchises with 142 members, every related series a member, and no relation crossing two franchises (fI-39).
- Dispositions: backfill and refresh-afl read active slugs only (fI-47).
- I36's auto-flag stands open on the one unscoped sequel pair, the Prince of Tennis pair (1095 and 1096).
- I38: both manga-sourced series without a manga link carry an open flag (fI-33).
- Constants: MAX_CHAIN is 15 (fI-53) and the short-form bound is 5 minutes (fI-54).

**Overlaps.**
- I1 with I30 on the id-clash fallback (fI-46).
- I15 with I42 on OPEN_ENDED (fI-45).
- I13 with I42 (i) on the skip-split (fI-49).
- I32 with I34 on the refresh range (fI-50).
- I45 with I47 on the owner-instrument edge (fI-51).
- I16, I20 and I21 on "a ruled split stays split".
- I4 with I3; I9 with I12 and I44; I27 with I25 and I32.
- I45 with N31: N31 parks surfacing, and 0 of 854 ledger rows carry a display_label. The app reads only labeled rows (supabaseSource.ts:98), so no related work shows on any series page (fI-12 to fI-15).

**Questions for me (`questions.jsonl`).**
1. **I45.** Does a canon film placed between seasons stay off the series page while N31 parks surfacing? The example is made-in-abyss 13.52, "Dawn of the Deep Soul": a movie, standing canon, display_label null (fI-16).
2. **I19 against N4 and I27.** Do uncounted in-flow films stay null-span components, or move to the ledger? The example is monogatari-series component 9260, Kizumonogatari I.
3. **I7.** May a stitched series carry a title of ours rather than its head entry's AniList title? The example is monogatari-series.

Ten lines:
1. Answer: 29 of 48 rules sound; 1 contradiction (I19 with N4 and I27), 2 unclear (I17, I46), 1 unheld (I12), 1 judgment (I18), 14 overlaps.
2. Strongest: 34 uncounted extra components in 20 series break I19's amended text, which N4 and I27 allow (fI-8, fI-5, fI-6).
3. Strongest: relation direction holds for neither auto nor ruled rows: 86 pairs stored both ways, and a ruled pair clears only one direction (fI-3, fI-2).
4. Strongest: the related-work registry is keyed by AniList id alone, against I46's "(series_id, anilist_id)", with 32 works shared across series (fI-10, fI-11).
5. Not settled: what dismissed dragon-ball-gt's flag 970 (reading `ingest_runs` against the flag's resolved_at would settle it). Not opened: `match.ts` and `mangaupdates.ts` (contact-address files), so I6, I8 and I9 are unchecked. No page was refused.
6. Surprise: reconcile-structure's small-overshoot path dismisses every open `count_mismatch` flag of a series, the kind I36 and I38 use for flags that have nothing to do with counts (fI-31, fI-32).
7. Surprise: no ledger row anywhere carries a display_label, so the three-layer model's page layer is empty.
8. Tool calls: 41.
9. rowcheck: "56 rows: 40 code, 1 doc, 15 data, 0 web; 0 web unproven (read by the fetcher alone)" / "ok". My own check: 48 ids in the family file, 48 in `rules.jsonl`, "rules ok".
10. Files, all under `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-I/`:
    - `rows.jsonl`, `rules.jsonl`, `questions.jsonl`
    - `scripts/`: `checks.py`, `checks2.py`, `checks3.py`, `checks5.py`, `titles.py`, `nullspan.py`, `rows.py`, `rules.py`, `check_rules.py`
    - `data/`: the jsonl pulls plus `checks.txt`, `checks2.txt`, `checks3.txt`, `checks4.txt`, `checks5.txt`, `titles.txt`, `nullspan.txt`
Of the P family's 38 rules, 9 are sound as they stand. The other 29 break down like this:

- **14 overlap** with another rule, mostly the same clause said twice inside the family.
- **5 are unheld**: code could check them and nothing does (P3, P4, P16, P17, P37).
- **4 are stale** (P10, P27, P31, P36).
- **4 can be read two ways** (P12, P22, P25, P33).
- **2 are judgment** by design (P9, P23).

No pair contradicts on a stored case. The nearest one, P22 against P25 on locked series, has no case because nothing is locked.

How each rule is held: 18 only by prose (a skill's step or CLAUDE.md), 13 by an audit or census check, 4 by both, 2 by a code gate (P41, P42), and 1 by nothing (P37). Files are in `PAD`; `rowcheck` says `ok` and my id check says `idcheck ok` (38 of 38).

**Unheld, with code that is said to hold them**
- **P4 (bundles carry the lib hash).** The rule says the census "compares the deployed hash to the lib on disk" and that "every refresh run logs the hash" (fp-7).
  - The census reads the built bundle file in the repo, `supabase/functions/<f>/index.ts` (fp-8).
  - None of the five runners under `_src` names the hash (fp-9). I did not search `lib/` itself, which the privacy rule bars.
- **P3 (rebuild and deploy every bundle).** Only the rebuild half is checked.
  - The consolidate skill says so itself: "The hash proves the bundles are current; that they are DEPLOYED is read, never assumed" (fp-66).
  - This bears on ANSWERS call 11: its recommended route uses "the census's edge-hash check as the catch for a forgotten deploy" (fp-65). That check catches a forgotten rebuild, not a forgotten deploy.
- **P16 (held verdict files).** `HELD_FILES` exists only in the history script.
  - None of the 13 live batch apply scripts declares it (fp-18, fp-20).
  - The apply-batch skill still says "HOLD it (`HELD_FILES`, `P16`)" (fp-22).
- **P17 (every census delta explained).** Nothing does a class-by-class diff against the previous census. ANSWERS already found 109 classes with no count on record (fp-62), and 3 `anchor_nonmonotonic` hits stand in the 2026-12-12 census (fp-61).
- **P37 (cards read the hydrated series).** `const anime = hydrated ?? listItem;` hands the shallow item to the position lookup until hydration lands, and no test or type keeps episode facts off it (fp-64).

**Stale**
- **P31 (the add-rule sequence).**
  - It is still `status: 'planned'` (fp-3), though the skill exists and names P31 (fp-5) and CLAUDE.md calls it "proven T3.1" (fp-4).
  - It says "deploy all four edges" (fp-1), where P3 says five (fp-2).
  - P3's retired phrase is the exact string "all four, never a subset", so the P38 grep misses P31's wording (fp-6). That is the limit P38 itself names.
- **P10 (the curated map decides).** The six approval maps it names are in no live apply script (fp-19, fp-23). Rulings now live in `lib/rulings/` (fp-24). The principle itself stands.
- **P27 (gates before commit).** It names four gates (fp-32). The CLAUDE.md gate that cites P27 runs more, ledger-check among them (fp-33), and no git hook runs any of them (fp-34).
- **P36 (cross-model check of the frame).** It records a one-time check as "PERFORMED 2026-08-26" inside a live rule (fp-42), and it cites a CLAUDE.md section that no longer exists (fp-43).

**Overlaps inside the family**
- P13 and P15 both ask the mechanical summary-against-rows scan (fp-49, fp-50).
- P20 and P32 both state that healers are idempotent (fp-25, fp-26), and nothing checks it (fp-27). ANSWERS already found the dry-run fault (fp-54).
- P24 and P34 both keep historical scripts as records (fp-71, fp-72).
- P5, P18 and P30 restate each other (fp-28, fp-29).
- P29, P30 and P31 all describe the same route from a rule to a gate to an audit.
- ledger-check counts the P30 backlog only per family and leaves out every process-layer rule (`r.layer !== 'process'`, fp-30). So none of the 33 process-layer P rules is ever counted as missing an audit (count read from p.ts, not saved as a row).
- P1 asks a different-model verify of every verdict (fp-44). R23 asks it only of a verdict of unusual weight (fp-45), and CLAUDE.md says the session's own review already meets it (fp-46).
- P28's "memory refreshed" reads against the consolidate skill's "Memory points here" (fp-41).

**Unclear (two readings)**
- **P22 (deep is required when an enforcement site changed).**
  - One reading: any change to an enforcement-site file, so an added ruling entry counts.
  - The other is the skill's: "Deep when gate CODE moved; standard when only entries did" (fp-12). P21 sides with the first, since it counts "a typing ruling" as a rule change (fp-14).
  - "Mechanically" is in fact a `git diff` run by hand (fp-11). The system census only checks that enforcement paths resolve (fp-13).
- **P25 and P22 on locked series.** P25 says a locked series is "revisited only when a rule change explicitly touches it" (fp-15). P22 says a rule-change deep never skips locked series, whatever the rule touches (fp-16). The map is empty (fp-17); ANSWERS §5 already found the lock does nothing.
- **P12 (6 to 8 agents a wave).** It caps "research-agents"; its loss-control reason covers any fan-out, and this run sends thirteen workers at once (fp-47, fp-48).
- **P33 (the system census).** It is "blocking during the restructure phase" (fp-67), which reads as either still in force or lapsed. The commit gate does not run it (fp-68).

**A citation fault.** P40 cites "(G44 / G51)" for its clause that the AFL fixture index is never an authority (fp-51). G44 is about proving a Wikipedia offset and G51 is about staging the raw payload (fp-52, fp-53). Neither says that clause. I read their statements only, not their aliases.

**Sound, with the check read**
- P38: ledger-check fails on a surviving phrase and is in the gate (fp-73).
- P39: the list and search filter to public series, and getById adds no filter of its own (fp-57, fp-58); 34 series were staged on 2026-12-12 (fp-59).
- P41: a test covers every runner (fp-56).
- P42: the runner exits at the first failing step (fp-55).
- P8's census class reads 0 but finds a repair only by the words in its note (fp-63).
- P18's `ruling_violation` read 0 (fp-60); I filed P18 under overlaps, not sound.

**Overlaps with the kit** (noted in `why`, `with` left empty)
- P2 is the kit's B26 (fp-36).
- P27's `tsc -b` clause is T54 (fp-35).
- P11's artifacts clause is D15 (fp-37).
- P1 and P10 are B38 (fp-38).
- P20's re-run clause is B19 (fp-39).
- P36 is D60 (fp-40).

**Three questions** are in `questions.jsonl`: P12's scope, P22's trigger for a sitting that only adds ruling entries, and P25's reach for locked series. None has a stored series as its example: my brief had no live data, and nothing is locked.

---

- Answer: 9 of 38 P rules are sound; 14 overlap, 5 are unheld, 4 stale, 4 unclear, 2 judgment; 18 are held only by prose.
- Strongest 1: the edge-hash check proves a rebuild, not a deploy, so P4's "deployed hash" and ANSWERS call 11's "catch for a forgotten deploy" rest on a check that reads a file in the repo (fp-8, fp-65, fp-66).
- Strongest 2: P31 is marked planned though built, and still says four edges against P3's five; the retired-phrase grep misses it (fp-1 to fp-6).
- Strongest 3: P16's `HELD_FILES` and P10's six maps are in no live apply script, yet the apply-batch skill still points at them (fp-18, fp-19, fp-22, fp-23).
- Not reached: whether lib code logs the hash at run time (I did not grep `lib/` under the privacy rule; reading lib's run-log writer with the Read tool would settle it). Not settled: whether `fetchSeriesRow` filters by visibility (unopened; reading it settles it). No page refused me; no web was used.
- Surprised me: ledger-check leaves every process-layer rule out of the audit backlog, so the 33 process-layer P rules never count as lacking an audit class (fp-30).
- Tool calls: 38.
- rowcheck: `73 rows: 41 code, 23 doc, 9 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`.
- Files: /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/rows.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/rules.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/questions.jsonl
- Data and scripts: /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/data/enforcement.tsv, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/data/greps.txt, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/data/applymaps.txt, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/data/cited.tsv, and the six scripts in /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-P/scripts/
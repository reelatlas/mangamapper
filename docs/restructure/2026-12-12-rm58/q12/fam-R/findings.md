The R family's 30 rules are mostly sound, but only 10 of them are held by code. One contradicts a later rule, one is out of date, four overlap other rules, and several name an enforcement file that does not hold them. Of the 30, 10 are `sound`, 7 `judgment`, 6 `unheld`, 4 `overlaps`, 1 `stale`, 1 `contradicts` and 1 `unclear`. By what holds them: 16 `prose`, 6 `gate`, 4 `both`, 3 `audit`, 1 `nothing`. I wrote no questions for you: no R rule's result reaches the screen in a way I could set against a stored row without live data.

**The one contradiction: R11 against T27.** R11 still allows `anime-only-canon` as a type correction (fr-7). T27 says it "is not a stored value" (fr-8), and `validate.ts` refuses any verdict that mentions it (fr-9). Eleven type corrections in the stored verdicts carry it, from batches 14, 15 and 17 (fr-10). R11's own enforcement path, batch 17's protocol, still allows it (fr-11). Every R rule that names `PROTOCOL` points at batch 17's file (fr-12), not at the batch 24 protocol now in use.

**Out of date: R10.** Its statement lists 10 annotation kinds as the closed vocabulary (fr-13). `ANNOTATION_KINDS` holds 13: `recap` and `unverified` (T28) and `chain_source` (I41) are missing from R10 (fr-14). Stored verdicts carry 15 `recap` and 7 `chain_source` annotations (fr-15, fr-16). The gate reads the code's list, so nothing breaks; only the record's words are behind.

**Overlaps.**
- **R8 and A30:** A30 already requires every research anchor to carry "all four plus volume" (fr-2). R8 also cites an R9 for `chapters_adapted`, and no ledger file holds an R9 (fr-1). 31 of 4,087 stored anchors have no volume (fr-56). `validate.ts` only checks that END is a number and that START is not above it.
- **R2 and R1:** R1's research-first already covers what R2 says (fr-37). Neither file R2 names holds it: `docs/data-pipeline.md` has been a redirect stub since 2026-08-26 (fr-35), and the research-batch skill has no word on precedence (fr-36).
- **R5 with R3 and R4:** "never the sole basis" is R3's two-source count, and "two citations beat one instant answer" is R4 (fr-38). Its enforcement is the same stub.
- **R29 and A41:** both say a reorder's annotations are derived per episode from anchors that actually jump (fr-43). R29's gate is the `REORDER_REGIMES` map in batch 17's history script, which the applied-rulings file says is a cited record that is not changed. No later batch passes through it (fr-44, fr-45).

**Unheld: code could check these, nothing does.**
- **R25, the scripted scan:** `validate.ts` covers four of R25's six checks: it parses, has `series_id`, has no duplicate episodes, keeps A1 against its own type corrections, and has a "no anchor" summary test. It has no `chapters_adapted` against END test and no END-order test (fr-30, fr-31). Those are the two checks behind the worst defect this project has shipped. The verifier is instead told to "Scan every verdict mechanically" for that class (fr-32), so a model is doing what R25 gives a script. The rule's word "agrees" has no defined test either: 278 stored anchors end below their last listed chapter (fr-33), and some of those are legal under the A47 trailing-scrap rule (fr-34).
- **R3, two independent sources:** the count is a gate (fr-3). All 314 anchors with fewer than two sources are in batch 17, and batches 20 to 24, the ones with a `validate.ts`, have none (fr-4). Independence and the URL are not checked anywhere. The verifier R3 names is not told to count sources (fr-5). The agent's definition widens the rule to count sources by who edits them, not by language (fr-6); the record does not say this. Your ruling 4 in ANSWERS.md, to record which sources are independent, is what would make this checkable.
- **R21, the verdict's shape:** only `series_id` is refused when missing. `structure` is in 299 of 361 verdicts (fr-52). `anchor_hostile`, which `validate.ts` reads, is in 186 verdicts but is not in R21's field list (fr-51, fr-53).
- **R23, cross-model verification:** whether a weight-bearing verdict has a verify report beside it could be checked on disk, and is not. Three texts drift:
  - The skill's list of weight-bearing verdicts names "a chapter-space claim" where R23 names a re-anchor proposal (fr-47).
  - Batch 24's protocol cites R24 for the cross-model rule, which is R23's subject (fr-46).
  - CLAUDE.md says the session's own review "already satisfies the cross-model" property (fr-48), while R23 asks for `verdict-verifier` itself.
- **R15, season and arc boundaries:** an anchor on each boundary could be checked against the stored boundaries. The two audit classes named are about the tail and the frontier (fr-62).
- **R30, `rules_applied`:** planned, and no stored verdict carries `rules_applied` (fr-28). The agent's definition named as its enforcement never mentions it (fr-29).

**Unclear: R31, the protocol pin.** R31 says one pin per batch, by hash, named in every verdict (fr-25). The skill agrees on per batch (fr-26), but batch 24's protocol says "pinned per wave, R31" (fr-24). Both cite R31 as live while the record still says `planned`. Nothing is pinned by hash, and no verdict names a pin (fr-27).

**Enforcement files that do not hold the rule.**
- R26 (orphaned verdicts) and R28 (small samples) name the research-batch skill, which has none of their wording. They stand only in batch 17's recovery record (fr-49, fr-50).
- R14's density rule stands only in batch 17's protocol (fr-42). Its audit, `anchor_gap_research`, fires only when more than 12 canon or mixed rows sit between two anchors (fr-41). The rule asks for every 3 to 5 episodes, or about 10 on long series.
- R12's repair check in `validate.ts` never tests `old`, though its message names it (fr-17). All 374 stored repairs carry it anyway (fr-18).
- R13 names `zone_level_only` (fr-20), which no verdict has used since batch 16 (fr-21). `validate.ts` holds the honest gap as `anchor_hostile` with a why and a source (fr-19). The rule is sound; only its key has moved.

**Sound as they stand:** R1, R6, R12, R13, R16, R17, R18, R22, R24, R27.
- R16 is fully gated: 2,665 anchors high and 1,422 medium, nothing else stored (fr-22, fr-23).
- R6 stands as written. Whether Fandom may be read automatically at all is call 13 in ANSWERS.md, already open (fr-40), not new here.

Judgment rules, which only the agent or the session can apply: R4, R7, R14, R19, R20, R26, R28. R20's own why says the writer side still joins charts by position (fr-63).

What I did not open: the logic of the audit classes beyond whether they exist (`frontier_tail_null`, `stale_anchor_no_frontier`, `anchor_on_noncanon_row`, `anchor_beyond_display_total`); the T28, I41 and A47 records themselves, which I cite from code comments and the agent's definition; and restructure-plan T3.2, so I cannot say whether R30 and R31 are still planned there. My verdict counts come from the 361 stored verdict files in the repo (`batch*/out/*.json`), not from the database.

- Answer: the R family is mostly sound but under-held. 1 contradicts (R11/T27), 1 out of date (R10), 4 overlap (R2, R5, R8, R29), 6 unheld (R3, R15, R21, R23, R25, R30), 1 unclear (R31).
- Strongest: fr-7 to fr-11, R11 allows `anime-only-canon`, which T27 and `validate.ts` refuse; 11 stored corrections carry it.
- Strongest: fr-30 to fr-33, R25's `chapters_adapted` against END and END-order checks are not in `validate.ts`; 278 anchors differ, and "agrees" is undefined.
- Strongest: fr-24 to fr-27, R31 is marked planned but cited as live, per wave against per batch; no hash, no verdict names a pin.
- Not reached or settled: no web page was refused. Not opened: the audit-class logic for R15 and R27 (opening `audit-ui-truth.ts` and `audit-manga-coverage.ts` would settle it); restructure-plan T3.2 status for R30 and R31 (reading its section would settle it).
- Surprised me: R8 cites a rule R9 that does not exist; R26 and R28 name a skill that does not carry them.
- Surprised me: `rowcheck.py` at first refused `q: 12` ("not 1 to 12" now): the tool was updated while I worked. A copy of the rows with `q: 11`, made to test the quotes in the meantime, is left at `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/check11/` and is not my output.
- Tool calls: 37.
- rowcheck's last two lines: `67 rows: 52 code, 2 doc, 13 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`. My id check: 30 ids, 30 lines, none missing, extra or duplicated, `ok`.
- Files: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/rows.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/rules.jsonl`, the data files `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/data/verdicts.txt`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/data/perbatch.txt`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/data/keys.txt`, and the scripts in `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-R/scripts/` (`verdicts.py`, `perbatch.py`, `keys.py`, `rows.py`, `rules.py`, `idcheck.py`).
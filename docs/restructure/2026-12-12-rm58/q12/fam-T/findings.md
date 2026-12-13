The T family has six rules that are live but replaced, beyond the T1/T27 pair you already have (ANSWERS.md:115, row t-41). Three pairs of rules contradict each other on cases that are actually stored, and two live rules are broken by their own witness series. Of the 31 rules, 10 are `stale`, 3 `contradicts`, 3 `overlaps`, 2 `unheld`, 1 `unclear` and 12 `sound`.

**Live rules that were replaced**
- **T2** is still live and still lists `anime-only-canon` as a type (t-1, t-3). T27 retired that type (t-2). T28's sliver and "job" tests took over T2's "a single scene is a judgment call".
- **T21** still says an original anime gets manga_status `'anime_only'` (t-5). T22 retired that value for `'none'` (t-6). Stored: finished 209, publishing 71, none 95, and no `anime_only` (t-7).
- **T17** says a gap pads with the series' own base type, `anime-only-canon` for originals, "never a hardcoded canon" (t-19). The code it names pads every series with a hardcoded `'canon'`, citing T27 (assemble.ts:290–292, t-20, t-21).
- **T10** still says the only-ending class is "marked for re-evaluation once the taxonomy rule lands", and that the asterisk mechanism "is not built" (t-12).
  - The A-7 parking was retired on 2026-08-26 (t-10).
  - The asterisk queue exists: `asterisk_unreviewed` lists every series not approved (t-13).
  - 181 series are pending and none has been approved, X included (t-14, t-51).
- **T11**'s reason still lists claymore 24–26 and gto 42–43 as standing anime-only-canon rulings that contradict it (t-8). The maps now pin them filler (t-9). Stored, they are filler with divergence, like DSQ 44–45 and X 21–24 (t-11). T11 now says what T10 and T28 say: `overlaps`.
- **T4 and T15** say AFG's blue row means mixed and that "AFG has no anime-canon class" (t-23).
  - The parser reads a `* Anime Canon` note inside blue rows (171 boruto rows) and types those rows filler (afg.ts:17, :125, t-24).
  - That makes a second AFG-to-type mapping that ignores the source kind, while T27 maps AFL's anime_canon by source kind (t-25, reasoned).
- **Superseded rules whose words still read as live.**
  - T3's "filler = outside both canons" and the old anime-only-canon wording head the live overrides map (episode-types.ts:10–12). T3 has no retiredPhrases, so the P38 check cannot catch them (t-35).
  - T5's "AFL stays the type authority everywhere it exists" is still in afg.ts:20 (t-26).
- **T6** points at file names that have moved: it says `assert-type-overrides.ts` and `lib/resolve.ts`, but the files are `assert-overrides.ts` and `lib/rulings/episode-types.ts` (t-36). The rule itself is `sound`.
- **T23**'s "until a format dimension exists, format facts are annotations" no longer applies: T29 stores `episodes.format`, with 18 rows null (t-38, t-39). The pair `overlaps`.

**Contradictions on stored rows**
- **T7 against T28.** T7 says "any real canon in it → not filler" (t-30). T28 says a sliver weighs nothing (t-31). claymore 26 is stored filler with a graft: a real manga scene, typed filler (t-32).
- **T8 against T28.** T8 says a rehash is "mixed only when it ALSO contains new canon" (t-27). T28's recap clause says a pure-source remainder makes the row canon (t-28). fist-of-the-north-star 130 is stored canon with a divergence note (t-29).
  - The detective-conan 128/1000/1001 re-check that T8 called for is still open; all three are pinned mixed (t-33).
  - T8 cites C3 for "re-use never anchors". C3 is the skip-note rule (t-34).
- **T28 against its own data.** Its unverified clause says the anchor lands and the row is mixed (t-45). one-piece 214, 216 and 319 carry `unverified` but are filler with no anchor (t-43, t-44). The census class still lists them as if anchored (t-46).

**Rules not held**
- **T13** says any final-episode debate is annotated (t-16). Only a doc holds it (t-18). Its own witness, neon-genesis-evangelion 25–26, is canon with no annotation (t-17).
- **T12** is "planned" because "the annotation encoding is not built", but 3538 annotations exist (t-52).

**Unclear**
- **T25** says "spans pad canon on hasSource alone". It can be read as "only when there is a source" or as "a source is enough". The code pads canon everywhere (t-22).

**Holding in the data**
- **T26:**
  - every `adopted` row has a basis: 60 author, 61 community (all on boruto), 1 studio (t-47, t-48);
  - the three canon or mixed `side_source` rows without adoption each have a tie: side_story, or a parallel series (t-49).
- **T16:** no stored title carries `* Filler` (t-37).
- **T14:** the gap audit skips off-source rows, as the rule says (t-40).
- **T19:** the agent text forbids the retired words (t-42).

**Questions for me** (in `questions.jsonl`, each with a stored example)
1. T28: should one-piece 214, 216 and 319 become mixed with an anchor, have the note re-kinded as a sliver, or should T28 allow `unverified` on filler?
2. T8 against T28: is fist-of-the-north-star 130 canon or mixed? The same answer decides detective-conan 128/1000/1001.
3. T13: should neon-genesis-evangelion 25–26 be annotated now?
4. T26: is the sign-off on the 181 pending series still wanted?

**Not opened or not settled**
- I took the enforcement and audit code of T18, T24, T30 and T31 as named; `held_by_checked` is `null` for those.
- The 31 annotations on 29 episode keys that no stored row has (to-love-ru, we-never-learn-bokuben, one-piece-log-fish-man-island-saga; t-50) are not tied to any T rule. I don't know which class, if any, should list them.
- **The tree changed while I read it.**
  - `audit-ui-truth.ts` was edited mid-run: the census is now read-only, and its asterisk write moved to `heal-asterisk-review.ts`, uncommitted.
  - Row t-15 was rewritten to say so. The rows on that file quote the working tree, not a commit.
  - `rowcheck.py` also changed mid-run: it first refused `q: 12`, then accepted it.

---
- **Answer:** six live T rules have been replaced (T2, T4, T10, T15, T17, T21), plus T1, already known; T7 and T8 each contradict T28 on stored rows; T13 and T28 are broken by their own witnesses.
- **Strongest 1:** T17 forbids a hardcoded canon, and assemble.ts:292 pads with a hardcoded `'canon'` (t-19, t-20).
- **Strongest 2:** T8 against T28: fist-of-the-north-star 130 is stored canon where T8 says mixed (t-27, t-28, t-29).
- **Strongest 3:** T28's unverified clause against one-piece 214/216/319, stored filler with no anchor (t-43 to t-46).
- **Not reached:** the code behind T18, T24, T30 and T31 (opening those files would settle it). No web page was refused.
- **Not settled:** whether an AFG Anime Canon row on an original-source series exists. A join of the staged AFG pages against `series.source_type` would settle it.
- **Surprised me:** 181 series wait on the asterisk sign-off and none has ever been approved; and the audit file was rewritten while I read it.
- **Tool calls:** 49.
- **rowcheck:** `54 rows: 36 code, 2 doc, 16 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`. My own check: `ok: 31 ledger ids, 31 rules, each once`.
- **Files:**
  - Findings: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/rows.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/rules.jsonl`, `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/questions.jsonl`
  - Saved data: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/data/` (schema, all-episodes, all-annotations, series-kinds, witness-episodes, witness-annotations, anchors-check, counts.txt, annos.txt, annos2.txt, anch.txt, kinds6.txt)
  - Scripts: `/private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-T/scripts/` (add.py, count.py, annos.py, annos2.py, anch.py, rules_write.py, rulecheck.py)
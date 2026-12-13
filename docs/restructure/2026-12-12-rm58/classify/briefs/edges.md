# Your brief: edges

`PAD` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/edges`

1. **Goal.** List every stored episode whose type the project's rules and stored data cannot decide today,
   or decide two ways, and say of each what kind of not-sure it is; then set down, as counted tables, which
   stored or staged data lines up with an episode's type and is not used to decide it.

2. **Ruled out.** No fix, no rule and no type proposed: you sort and count. No script of the repo's run
   (the census was run for you). No web.

3. **Read.**
   - `INPUT/census.txt`: the project's census, run 2026-12-13 (read-only). Its classes on typing, each with
     its rows: `afl_anime_canon_unruled`, `mixed_fragment_only`, `unverified_share`, `sliver_only_anchor`,
     `type_source_disagreement`, `type_default_unclassified`, `format_missing`, `anchor_on_noncanon_row`,
     `annotation_contradicts_row`, `side_source_unadopted`, `arc_row_conflict`, and any other class whose
     lines speak of an episode's type (search the file for "type", "canon", "filler", "mixed").
   - `REPO/docs/restructure/2026-12-12-rm58/model/fit/combos.jsonl`: every combination of classifying words
     stored on an episode, with a `fit` of `one`, `two`, `none` or `fault` and its `why`; `findings.md`
     beside it says how it was made. The combinations that are not `one` are yours.
   - `REPO/docs/restructure/2026-12-12-rm58/q12/fam-T/findings.md` and `questions.jsonl`: where two typing
     rules pull apart on stored rows.
   - `INPUT/episodes.jsonl`, `INPUT/annotations.jsonl`, `INPUT/anchors.jsonl`, `INPUT/series.jsonl` (the
     live tables, pulled whole 2026-12-13) and `INPUT/entries.jsonl` (every episode whose type I pinned by a
     ruling, with its reason).
   - The two lists' own labels as staged, through the live reader:
     `node --env-file=/Users/sean/Projects/mangamapper/.env.ingest TOOLS/q.mjs --schema --out PAD/schema.jsonl`
     first (find the staging tables of Anime Filler List and Anime Filler Guide and their columns), then
     `... TOOLS/q.mjs '<table>?select=<columns>' --all --out PAD/<file>`. A page is 1,000 rows: always `--all`,
     and read the count from the last line, "rows <returned> of <total>".

4. **Method.** One line an episode, or a run of episodes of one series in one state. `kind` is one of:
   - `fact_missing`: a fact about the episode that typing needs was never recorded (say which fact)
   - `word_missing`: the fact is known from a note or a reason, and no stored word can say it (say which)
   - `no_rule`: the facts are stored and no rule says what type follows from them
   - `rules_collide`: two rules give two types for the facts as stored (name both)
   - `sources_split`: the two lists, or a list and what is stored, disagree, and no ruling of mine pins it
   - `default_only`: the stored type is a default that nothing classified
   - `stored_fault`: the row breaks a rule as it stands
   - `other`: none of these; say what it is in plain words
   These words were tried on the classes above before this brief was sent; where an episode is two of them,
   give the one that would have to be settled first and put the second in `also`.
   For the tables: every figure is counted by a script of yours over saved files, and the script and its
   output are in PAD.

5. **Output**, in `PAD`:
   - `rows.jsonl` (the shared block's form; `rowcheck.py` must end `ok`)
   - `edges.jsonl`: `series`, `episodes` (a list), `stored_type`, `kind`, `also`, `what` (one sentence: the
     fact, the word or the two rules), `would_settle` (`research` | `a new word` | `a rule` | `my ruling` |
     `a script`), `from` (the census class, the combination's id, or the question it came from), `rows`
   - `kinds.jsonl`: one line a kind: `kind`, `episodes` (count, by script), `series` (count), `examples`
     (three), `largest_groups` (the three largest `what` values with their counts)
   - `signals.jsonl`: one line a table you counted: `signal` (Anime Filler List's label; Anime Filler Guide's
     label; the two together; the episode's format; each annotation kind; a word in the title such as
     "Recap" or "Special"; the series' source type and relation), `against` (`stored_type`, and
     `pinned_type` where a ruling pins it), `table` (the counts), `used_by_typing_today` (`yes` | `no` |
     `partly`, with the file and line that shows it, or null where you did not find it), `rows`
   - Before you reply, a script of yours proves that no episode is in `edges.jsonl` twice.

6. **Budget.** 70 tool calls. Stop there and report what stands.

# Your brief: cases-SLICE

`PAD` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-SLICE`

1. **Goal.** For every episode whose type I pinned by a ruling, in your slice, set down what the ruling's
   reason says the episode is made of and what decided its type, in the reason's own words.

2. **Ruled out.**
   - You do not judge whether a ruling is right, and you propose no rule and no type.
   - You do not use the pinned type to fill a fact in: if the reason does not say how much of the episode a
     part is, the answer is `not_said`, even when "mixed" makes it easy to guess.
   - No web. No live database. No rule rewritten.

3. **Read.**
   - `INPUT/cases-SLICE.jsonl`, whole, in parts: one line a case (one ruling block). It holds the `reason` I
     ruled on, the files it cites, and for each pinned episode the type as pinned (`ruled`), the type as
     stored, its title, its annotation kinds and its anchor.
   - Where a reason is thin on an episode, the stored notes on it:
     `python3 -I RUN/note.py INPUT/notes-SLICE.jsonl <series> <episode> [<episode> ...]`.
   - Where it is still thin, the files the case cites, under `REPO/` (a verdict JSON, a verify note). Open the
     part about your episode, not the whole file.
   - For what the annotation kinds mean: `REPO/scripts/ingest/lib/annotations.ts`. Do not read the T family's
     rules: I want what the reasons say, not what the rules say they should.

4. **Method.** One line for each group of episodes of one case that the reason treats in one clause (a
   range ruled in one sentence is one group; an episode with its own sentence is its own group). Every pinned
   episode of the slice lands in exactly one group.

   An episode is described as **parts**: each stretch of it that comes from somewhere different or is treated
   differently (the manga scenes; the studio's own plot; a recap of earlier episodes; a scene lifted from a
   later chapter). An episode that is one thing has one part.

   The words below are **for sorting only, and they are probably not the right labels**. Finding better ones
   is part of what this pass is for. So: pick the nearest word, and always give the reason's own words beside
   it; where no word is near, write `other`.

   For each part:
   - `what`: the part in a few words of your own ("the maid cafe scene from ch 69")
   - `adapts`: `source` (the series' own source work) | `chain` (another named work in the same continuous
     story, earlier or later) | `other_work` (a different work: a novel, a game, a film; named in `work`) |
     `nothing` (made for the anime) | `earlier_episode` (shows again or retells what an earlier episode
     already animated) | `not_said` | `other`
   - `work`: the other work's name, or null
   - `chapters`: the chapters or pages as the reason gives them, or null
   - `measure_kind`: what the reason measures this part by: `runtime` (minutes, a timestamp, "the first
     half") | `pages` (page ranges) | `chapters` (whole chapters) | `scenes` (a scene, a beat, a cameo) |
     `plot` (said as a share of the episode's story) | `none` | `other`
   - `measure_words`: the reason's exact words for how much of the episode this part is ("~21 of ~22
     minutes", "a single restaged scene", "a substantial share"), or `not_said`
   - `amount`: `all` | `most` | `part` | `moment` (one scene or beat, or less) | `not_said` | `other`
   - `first_time`: `only_here` (the reason says no other episode adapts this material) | `also_elsewhere`
     (another episode adapts it or already did; put which in `elsewhere`) | `not_said`
   - `elsewhere`: the other episode, or null
   - `treatment`: `as_written` | `changed` (the events kept; the order, staging or framing changed) |
     `contradicts` (the events differ from the source's) | `echoes` (follows a thread of the source loosely
     without adapting its scenes) | `reshown` (old footage) | `retold` (newly animated retelling of what was
     already adapted) | `not_said` | `other`
   - `carries_plot`: does the reason say this part carries the episode's own story: `yes` | `no` | `not_said`
   - `quote`: the reason's words this part rests on

   For the group as a whole:
   - `source_weight`: does the reason say the adapted material matters to the source's story (a death, a
     reveal, an arc's close): `yes` | `no` (it calls it a cameo, a gag, flavor) | `not_said`; with
     `source_weight_quote`
   - `standing`: a list, empty when none: each `{who, act}`, where `who` is `author` | `studio` | `community`
     | `publisher` | `other` and `act` is the quoted words for what they did (wrote it, supervised it, later
     put its events into the source, accept it as canon, dropped it)
   - `story_depends`: `later_story_needs_it` | `skippable_said` | `contradicts_later_story` | `not_said` |
     `other`; with `story_quote`
   - `sources_said`: `{afl, afg, other}`: what the reason reports Anime Filler List, Anime Filler Guide and
     any other list or wiki called the episode, each in a few of the reason's words, or `not_said`
   - `decided_by`: the words of the reason that decide the type, quoted
   - `decider`: which fact that is: `adapts` | `amount` | `first_time` | `source_weight` | `carries_plot` |
     `treatment` | `standing` | `story_depends` | `sources` | `confirmed_default` (the reason only confirms
     what was stored) | `other`
   - `rule_named`: the rule ids the reason names for this group, a list
   - `fits`: `true`, or `false` when the episode cannot honestly be described as parts with the fields above;
     then `unseen` says in plain words what it is and what a description of it would need
   - `not_said`: a list of the facts above the reason leaves out for this group

5. **Output**, in `PAD`:
   - `groups.jsonl`: the lines above, with `case`, `series`, `episodes` (a list of numbers) and `ruled`.
     Checked by
     `python3 -I RUN/casecheck.py INPUT/cases-SLICE.jsonl INPUT/notes-SLICE.jsonl PAD REPO`
     (its first lines say what it proves). Run it early on your first ten lines, and it must end `ok` before
     you reply.
   - `labels.jsonl`: one line for each distinct way the reasons in your slice measure or name how much of an
     episode a part is, how much it matters, or what role it plays: `words` (as written), `measures` (what it
     is a measure of, in your words), `count` (groups that use it, counted by a script over your
     `groups.jsonl`), `examples` (three: case and episode).
   - `shapes.jsonl`: one line for each group with `fits: false`, and for any pattern you met three times
     that the fields above describe badly: `pattern` (plain words), `needs` (what a description would need),
     `examples`.

6. **Budget.** 70 tool calls. Stop there and report what stands, with the count of episodes left.

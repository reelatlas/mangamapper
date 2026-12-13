# Your brief: check-N

`PAD` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/check-N`

You are a checker, read-only, blind to whoever wrote the claims and to what was made of them.

1. **Goal.** For each group of episodes in `PAD/claims.jsonl`, say whether the facts claimed about what the
   episodes are made of are what my ruling's reason and the stored notes say, and correct them where they are
   not, in the words below.

2. **Ruled out.** You do not judge whether a ruling's type is right, and you propose no type and no rule. You
   do not guess a fact the reason and the notes leave unsaid: that is `unknown`. No web. No live database.

3. **Read.** For each group, what the ruling said and what is stored:
   `python3 -I RUN/case.py PAD/claims.jsonl <g id> [<g id> <g id>]` (three groups a call reads well). Where
   that is thin on an episode, the files the case cites, under `REPO/` (the part about your episode only).

4. **The facts, and their words.** An episode is described as parts: each stretch of it that comes from
   somewhere different or is treated differently. Each part has:
   - `from`: `source` (the series' own source work) | `chain` (another named work of the same continuous
     story) | `other_work` (a different work: a novel, a game, a film) | `author_unpublished` (made by the
     source's author and in no published work) | `outline` (the author's outline of a story told in parallel
     by the anime and the manga) | `anime` (made for the anime) | `earlier` (earlier episodes, shown again or
     retold) | `unknown`
   - `here`: is this episode where that material is adapted: `here` | `elsewhere` (another episode is its
     adaptation: this one duplicates, teases or glimpses it) | `unknown`. Two episodes that share a chapter
     number are not `elsewhere` unless the reason says the same scenes or pages are shown in both.
   - `role`: in this episode: `carries` (it carries the episode's story, alone or beside another part) |
     `scene` (a whole scene that does not carry the episode) | `moment` (less than a scene: a few panels, a
     cameo, a line, a tag) | `unknown`. An episode's only part carries it.
   - `story`: its weight in the story it belongs to: `turning` (the story turns on it: a death, a reveal, an
     arc's close) | `part` (ordinary story) | `beside` (outside the main line: a gag, an omake, flavor) |
     `unknown`
   - `how`: `as_written` | `changed` (events kept; order, staging or framing changed) | `outcome_changed`
     (events of the source given another outcome) | `loose` (follows a thread of the source without adapting
     its scenes) | `reshown` (old footage) | `retold` (newly animated retelling of what was already adapted) |
     `unknown`
   And the group has `adopted`: `accepted` (I ruled that its author, its studio or the community stands
   behind material that is not in the source, and it counts as the story's own) | `refused` (someone's hand
   is named and I ruled it does not count) | `none` (nobody's hand is named) | `unknown`.

5. **Output.** `PAD/verdicts.jsonl`, one JSON object a line, one line for every group of the claims file:
   - `g`
   - `verdict`: `holds` (every claimed fact is what the reason or a note says, or is rightly `unknown`) |
     `corrected` (one or more facts differ: a part missing, a part that is not there, a wrong word) |
     `silent` (the claim states a fact the reason and notes do not state: it should be `unknown`)
   - `parts`: the parts as you read them, each with `what`, `from`, `here`, `role`, `story`, `how`, and
     `quote` (the exact words of the reason, a note or a cited file that the part rests on; `...` marks a gap)
   - `adopted`, with `adopted_quote`
   - `changed`: for `corrected` and `silent`, a list of what you changed and why, each a short sentence
   - `hard`: any word of the lists above that was hard to apply to this group, and why (a word that fits
     badly is a finding, not your failure), or null
   Before you reply, a script of yours proves every line parses, every `g` of the claims file is there once,
   and every word is one of its list.

6. **Budget.** 70 tool calls. Stop there and report what stands, with the groups left.

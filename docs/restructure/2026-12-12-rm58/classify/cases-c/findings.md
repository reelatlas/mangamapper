The rulings in my slice decide an episode's type on at least eight different kinds of fact, and most of them never say how much of the episode a part is. Across 276 pinned episodes in 54 cases (123 groups), the deciding fact was:

| deciding fact | groups |
|---|---|
| whether anything is adapted at all | 26 |
| a confirmation of the stored type, with no content given | 20 |
| whether the material is adapted first here, or only here | 19 |
| who stands behind it (author, studio, publisher) | 16 |
| how much of the episode it is | 12 |
| what the lists and wikis say | 8 |
| which part carries the episode's story | 7 |
| how the material is treated (recap, changed, faithful) | 7 |

Of the 177 parts I set down, 89 have no stated amount, and 96 have nothing the reason measures them by. Where a reason does give a size, it mixes units: timestamps, chapter pages, segments, scenes, halves and thirds. Seven groups (37 episodes) cannot honestly be written as parts with these fields. The check ends `ok`.

**What the reasons measure with.** I found 24 distinct ways of saying how much, how important, or what role. Counted by a script over my groups:
- **Page ranges (19 groups) measure the chapter, not the episode.** "this row alone holds the chapter's last five pages of fourteen" (e110 ep 43) and "pp 8-19" (e151 eps 46/47) say nothing about how much of the episode the material fills.
- **Weight words are rulings on whether a part counts, not sizes.** They are SLIVER (10 groups), SIGNIFICANT (9), and "weightless" / "counts for nothing" (3). The amount field cannot hold them, so a `weight` field per part is needed.
- **Runtime appears rarely:** "0:00-4:05", "a 15:08 clip-show RECAP", "~5.5 min", "roughly the first eight minutes".
- **Shares of the story appear rarely too:** "about two thirds the anime-only Tenzen Daikoku plot", "≈ ¾ anime-original", "half of en-WP's summary", "エピソードの半分はアニメオリジナル".
- **Role words name the part that carries the plot:** "the episode's spine", "its core IS ch 74", "The episode's A-story", "a story-carrying original act".

**Two facts often decide together.** The sole-adaptation exception needs both "SOLE" and "MAJOR PLOT POINT" (e110 43, e112 179, e85 12, e81 57). It fails on one half or the other: "fails on its second half (not a major plot point)" (e96 39), "fails on its first half" (e97 66). The `decider` field holds one fact, so I picked the nearer one; a test with each half marked met or failed would describe these better.

**Recaps have a boundary.** A recap "counts for nothing and the remainder ... decides" (e87 190, e137 113). But a newly animated retrospective "of significant length is anime production that shapes the episode ... it weighs toward filler" (e88 388, e132 20). The `treatment` field cannot tell plain re-shown footage from a newly drawn retelling with new scenes.

**The groups that do not fit:**
- **Material my source's author made that the published source does not hold:**
  - Akame 23-24 "was Takahiro's own planned outline", and the manga "later changed it".
  - Kenichi 51 "is an author-original scenario (ja-WP 原作者オリジナルの書き下ろし)".
  - The SAO movie: "Kawahara wrote story + screenplay ... it adapts no book".
  - The `adapts` field has no value for this.
- **Outlaw Star (3 groups, 26 episodes) is a studio original:** "With the anime as its own source every story episode is canon". The episode is the source, which is neither "source" nor "nothing".
- **TPN 23 is mixed because outcomes change, not because anything is added:** "beat-for-beat with ruled substitutions (Isabella lives, Emma keeps memories)".

**Reasons that disagree with the pin.** On two series, the reason's own words give a different type than the pin, and the deciding words are in a stored note:
- **Railgun:** the reason says "anime-only-canon → filler", but 15-24 and 42-48 are pinned canon. The note says "Ruled canon + adopted{author} by INCORPORATION (batch 18 wave 2), except 13 (filler, outside every arc) and 41 (mixed)".
- **Ajin:** the reason calls "S2 (14-26)" anime-original, but the pins run canon, mixed and filler.

The check requires one pinned type per line. So I split those ranges by type and took the deciding words from the notes, which the brief allows where a reason is thin.

**Gaps in the stored records:**
- Three stored reasons stop mid-word: e110 "launches for Name", e112 "if this row sta", e96 "left the typing to h".
- TBATE e28 says "rows 14/15 carry none" (no ties), yet both are stored with loose_parallel{57}.
- Twenty groups are confirmation only ("CONFIRMED AS STORED by chapter accounting"). They name nothing the episode is made of, so their parts come from annotation chapters or notes, or are left `not_said`.

**My judgment calls:**
- Where a reason calls the whole episode one thing ("anime-original") with no measure, I put amount `all` with measure `none`.
- Where several facts decide, the single `decider` is my pick.
- Label counts are a regex over the text I quoted in my groups, not over the reasons directly.
- The e8 Dragon Maid source part quotes only the annotation kind "rearranged"; that row is weak.

The answer in one sentence: my rulings decide type on eight kinds of fact, mostly without sizing the parts, and the size words they do use (SLIVER, SIGNIFICANT, page ranges) are weight rulings or chapter measures, not shares of the episode.

Three strongest findings:
1. **Amount is mostly unsaid.** 89 of 177 parts have no amount, and 96 have no measure (tally printed by `PAD/scripts/labels.py`). Page ranges measure the chapter: e110 "the chapter's last five pages of fourteen".
2. **Weight words stand in for amounts:** SLIVER in 10 groups, SIGNIFICANT in 9, weightless in 3 (`labels.jsonl`). An example is e96: "two pages of ch 89 carried as background, weight SLIVER".
3. **Seven groups do not fit.** They are author-made material the source never published (e64 23-24, e11 51, e77 50), a studio-original series (e61, three groups) and changed outcomes as the only reason for mixed (e41 23). The lines are in `shapes.jsonl`.

What I could not reach: nothing refused. I used no web and no live database, as the brief rules out.

What surprised me: the same episode is pinned in two cases with different types, because superseded cases sit beside the ones that replaced them:
- Beelzebub 49: canon in e133, mixed in e145.
- Naruto 452-457: canon in e9, filler in e141.
- Eyeshield 39 and 66: mixed in e21, filler in e96 and e97.

Tool calls: 22.

Last line the check printed: `ok`

Files I wrote:
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/groups.jsonl
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/labels.jsonl
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/shapes.jsonl
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/dump.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/lib.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/b1.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/b2.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/b3.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/b4.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/b5.py
- /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-c/scripts/labels.py
I sorted all 239 episodes I pinned in this slice into 103 groups, and the check passes. On 38 groups the reason decides the type by what the episode adapts. On 21 it only confirms the type that was already stored, and that is the weakest part of the slice: those reasons say little or nothing about what the episodes contain. The rest split between how big a part is (10), whether it carries the episode's story (6), whether later episodes depend on it (6), who stands behind it (6) and what the outside lists said (5). Five groups don't fit the fields, and three patterns came up often enough to need new fields (counts from a tally over `groups.jsonl`).

**What the reasons say episodes are made of.** Most of my rulings split an episode into source segments and an anime-original remainder, and judge each segment by its weight rather than its size. "Sliver" is the most common label: it appears in 22 of the 103 groups (counted in `labels.jsonl`). The reasons are explicit that size alone is not the test:
- Black Clover 3: "ch 2 p.4-5 = SLIVER (2 pages, AFG's own window 06:37-09:07 = 2m30s of a ~16-minute body)" (e108's reason).
- Fairy Tail 246: a single closing scene is "Segment 2 (weight: SIGNIFICANT)" because "these pages appear in NO other episode" (e111).
- A stored note on Fairy Tail 69 says it outright: "Size is not the test".

So `amount` and `source_weight` keep blurring together. A part needs its own weight (sliver, significant or weightless) next to its size.

**How size is given.** It comes in many units, often in one episode:
- Pages ("~9 pages, past the sliver line", e40).
- Minutes ("~21 of ~22 minutes", e111; "~6m23s of the episode", e114).
- Halves ("its first half", e83; "half the Gourmet 251-253 Froese/Midora flashback", e80).
- A third ("roughly a third of the episode", e113) or a percentage ("about 74% of the body", e116).
- Role-shaped words rather than amounts: "the episode's premise and spine" (e117), "a closing hook" (e109), "the remainder (all original) decides" (e90).

**Patterns the fields describe badly** (in `shapes.jsonl`):
1. **The pin disagrees with its own case's reason.**
   - Rosario 14: the case's reason concludes "the row is filler + side_source", but the pin is mixed. The mixed comes from a later stored note: "the row is MIXED (canon chapters inside Gonzo's original Kokoa plot)".
   - Sailor Moon 167-168: the reason says "anime-only-canon → filler", but they are pinned mixed. The note says "Mixed, substantial (not a sliver)".
   - GTO 25-26 (canon, through the Shonan Junai Gumi! chain note) and 27 (mixed) are filed under a reason that calls 22-28 an "Anime-original mid-series block". For 27, neither the reason nor the notes say why it is mixed.
2. **One episode pinned under two cases with different types.**
   - Black Clover 55-56: canon in e65, filler in e143.
   - Trigun 6: mixed in e31, filler in e105, which says it "SUPERSEDES the T6 override".
3. **Confirmation cases that say nothing about content.**
   - e123: 12 One Piece rows in one clause.
   - e131: seven one-line confirmations, "209 confirmed as stored (canon)" and so on.
   - Also e3, e150 and e154.
   - For e123's eleven filler rows, each one's sliver is only in its own stored note.
4. **Dragon Ball Super's parallel telling.** Parts are measured against Toriyama's outline and the manga at once, and timeline letters decide: "50 canon B (installs the destroyed time machine and Black's Time Ring that eps 51/53 run on". `source` can't say which of the two works is meant, so I used `other` with the outline named.
5. **Reasons cut off in the input** at about 800 characters (e108 is 823 long and ends "An origina"). e115 stops before it reaches episode 225, so that group rests on the stored note alone.

**Other things that stood out:**
- The outside lists are reported as wrong more often than right. The reasons say "AFL 'Filler' (wrong — it cannot see a bookended manga share)" (e113), "AFG's '*Mixed' is the outlier" (e116), and that for D.Gray-man "AFL and AFG ... are ONE source (AFG reproduces AFL's column)" (e30).
- Who stands behind an episode decides six groups. Some examples:
  - "Tabata-supervised side stories = anime-only-canon (T9)" (e44).
  - "34 → canon + adopted{author} (Watsuki's storyboard)" (e13).
  - The other way: "'same author' is the blanket credit the rule rejects" (e118), and "a licence is not adoption" (e143).
- Whether later story depends on an episode is named explicitly in six DBS groups. For example, "nothing later depends on the Gohan visit" (e60, ep 52, filler) and "the later beats depend on the VISIT, not the arrival" (e147).

**Method and limits:**
- I read every case in full. Where a reason was thin I used the stored notes (Black Clover 67/85/88, Fairy Tail 69, GTO 22-42, Inuyasha 62/79/147, One Piece's confirmation rows, Sailor Moon 167-168, Rosario 14). I opened one cited file: the Rosario lines of `w16-types.md`.
- Where I filled a part from a note rather than the reason, its `what` says "(from the stored note)".
- I did not open the other cited verdict JSONs.
- The label counts are regex matches over each group's quotes. A few hits refer to a chapter rather than the episode; for example, e71's "front half" is the front half of a chapter, yet it counts under "half".
- No web, no live database; nothing was refused.

---
- **Answer:** All 239 pinned episodes are in 103 groups. Reasons mostly decide by what is adapted (38) or just confirm what was stored (21), and five groups plus four patterns don't fit the fields.
- **Finding 1:** Weight is ruled apart from size. e108 calls "2m30s of a ~16-minute body" a SLIVER, e111 rates one closing scene "weight: SIGNIFICANT", and the Fairy Tail 69 note says "Size is not the test".
- **Finding 2:** Pins differ from their own case's reason. e100 says "the row is filler + side_source" but the pin is mixed, and e15 says "→ filler" but 167-168 are pinned mixed. The deciding words are in later stored notes.
- **Finding 3:** Confirmation cases carry no content. e123 covers 12 rows in one clause, and e131 has seven "confirmed as stored (canon)" clauses, so those parts come from notes or are `not_said`.
- **Could not reach:** Nothing was refused. The only gap is e115's reason cut off in `input/cases-b.jsonl` before episode 225; reading the full ruling text would settle it.
- **Surprise:** The same episodes are pinned opposite ways under two cases: Black Clover 55-56 canon in e65 and filler in e143; Trigun 6 mixed in e31 and filler in e105.
- **Tool calls:** 21.
- **Last line of the check:** `ok`
- **Files written:**
  - `/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-b/groups.jsonl`
  - `/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-b/labels.jsonl`
  - `/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-b/shapes.jsonl`
  - Scripts in `/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-b/scripts/` (`h.py`, `b1.py` to `b4.py`, `b05.py`, `nn.py`, `labels.py`) and per-batch output in `/private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-b/scripts/out/`
Every one of the 429 pinned episodes in my slice is now in a group: 88 groups across the 44 cases that pin anything. Case e103 pins no episode at all. The check ends `ok`.

Across my rulings' reasons, what decides the type is mostly one fact: whether the episode adapts anything from the source. That is 49 of the 88 groups. Next come the size of the source piece (a "sliver", a fragment, "half": 9 groups), standing (who made or adopted the material: 8), a plain confirmation of the stored type (8), whether the source piece is animated anywhere else (5), and a few that turn on plot, the source's own weight, later story or the lists (2 each).

The reasons measure amount in at least five different ways, often in the same sentence:
- **Pages:** "ch 7 p.3-9,12-19 + ch 8 p.2-4", "the two-panel Round 383 graft".
- **Runtime:** "canon to ~14:05", "~half the episode", "about a third of the episode", "it runs from 19:14 to the end of a ~23-minute episode" (that last is from a stored note).
- **Scenes or beats:** "a transplanted single beat", "ch 183 closing scene".
- **Plot share:** "the episode's own plot is 100% anime-original", "the bonus chapter IS the episode's plot end to end".
- **What is left over:** "the REMAINDER decides".

The typical filler case after the sliver clause (my T28) has two parts measured on different scales. The original part is sized by plot ("100% anime-original"). The source part is sized by pages ("a page-level sliver"). One `amount` field cannot hold both, so I logged it as a shape.

**What the groups show**

1. **Older and newer pins for the same episode both sit in the slice, with different types.** 22 episodes are pinned in more than one case; 21 of them disagree.
   - Boruto 93-95, 106-111 and 282-286 are canon in e57 (and 93-95 in e140) but filler in e142.
   - Chrono Crusade 8, 14 and 17 are mixed in e10 but filler in e92, e93 and e94.
   - Fullmetal Alchemist 11-12 are canon in e59 but filler in e144, and 37 is canon in e59 but mixed in e146.
   - Zatch Bell 122 is mixed in e19 but filler in e106.

   The stored type follows the later case each time. Where e10's pins say mixed, the export shows `stored_type: filler` for 8, 14 and 17. So the older reasons are being exported as if they were still pinned.

2. **Some reasons do not cover their own pins.** Zatch Bell 139 is pinned mixed in e19, but e19's reason never mentions 139. Its whole description rests on the stored anchor note: "a substantial share of canon in an episode that then diverges = MIXED". Two reasons are cut off mid-word in the input: e95 ends "ep 1 is the row that was left h" and e98 ends "animefillerlist prints 'Mixed Canon/Fille". Whether the ledger holds the full text, I could not settle; reading the ruling's source file in `scripts/ingest/lib/rulings/` would settle it.

3. **Standing is named both to grant canon and to refuse it, and the fields can't tell which.**
   - Granted: "Kishimoto's own story, 20th-anniversary project" and "Kishimoto 原案 + dialogue" (canon); "the community and the manga-era story treat the stretch as having happened" (Boruto 221-281, canon).
   - Refused: "Yana Toboso wrote the script" (Black Butler 37, still filler); "Ep 34 (Kodachi co-script) declined"; "author-COMMISSIONED but never author-declared canon" (Kinnikuman 120-137); "Arakawa ORDERED a different ending" (FMA 42-51).

   A `{who, act}` list without an accepted/refused mark reads the same either way.

**Labels worth a better name** (counts by script over groups.jsonl, in labels.jsonl; their sum is not a group count):
- **Words that rule a piece out:** sliver (7), fragment (4), gag (3), framing (3), premise (4), and excuse / tease / recall / punchline / cameo (6). Each names a source piece that does not earn the type.
- **Role words for original parts:** "bridges on canon continuity", "connective", "breather", "arc-launching", "story-carrying" (7 together). These say what an original part does for the longer story. The FMA 13 ruling turns on exactly this: "the Marcoh thread is arc-launching, not connective".
- **Correspondence without adaptation:** parallel / echoes / slot / concept (9 groups). "it merely parallels the source's SLOT" fits neither `source` nor `nothing` in `adapts`, so I used `other`.

**Shapes** (shapes.jsonl, 7 lines):
- **One group cannot be described (`fits: false`):** Chrono Crusade 5/7/8/11/12. They are "original bridges on canon continuity" and typed mixed, though no part adapts a scene.
- **"First-time":** used in e139 ep 1, e29 ep 91 and e19 ep 139, and none of them says whether a later episode animates the same pages. It needs its own value; I left `first_time` at `not_said` there.
- **Plot share against page share:** the two-scale problem above.
- **Standing accepted or refused:** finding 3.
- **The parallel/slot correspondence:** from the labels.
- **One sentence giving each of several episodes its own piece:** for example "37/39/40 → filler — a ch-38 sliver, the ch-40 opening scene, the grafted ch-44/45 deal".
- **Mixed with only the source part named:** for example FMA 8/21/29/30/32 and Hunter x Hunter 7. That is a gap in the reasons, not in the fields.

**Judgment calls I made**
- Where a reason was thin I quoted the stored notes: My Hero Academia 39, Slam Dunk 92, Soul Eater 32/36/38, Zatch Bell 51/57/103/117/139, the beastars 44 studio basis, and several others.
- For the Arise case I set `adapts: source` and put "under `original` the anime IS the source" beside it.
- I split groups where a sentence gives an episode its own parenthetical, as in Zatch Bell 51/57/103/117/122. I kept one group where a single clause rules a range, as in e142's three novels and e59's 24/40/41.

---

- **Answer:** My reasons mostly decide the type by whether the episode adapts anything (49 of 88 groups). They size the parts on five scales (pages, runtime, scenes, plot share, the leftover remainder) that one field cannot hold.
- **Finding:** 21 episodes carry two or three conflicting pins in the slice (e.g. Boruto 93: e57 canon, e140 canon, e142 filler; Chrono Crusade 8: e10 mixed, e92 filler, stored filler). Printed by `python3 -I cases-a/scripts/labels.py`: "episodes pinned in more than one case: 22 ; with different types: 21".
- **Finding:** e19 pins Zatch Bell 139 mixed without naming it. The e95 and e98 reasons are cut mid-word in `INPUT/cases-a.jsonl` ("left h", "Mixed Canon/Fille").
- **Finding:** standing acts are named to refuse canon as often as to grant it: "Yana Toboso wrote the script" (filler) against "Kishimoto's own story" (canon), with no field to mark which.
- **Could not reach:** nothing refused. No web or live database was used, per the brief. Whether the full e95/e98 reason text exists in the repo is unsettled.
- **Surprised me:** e10's older pins (8/14/17 mixed) are still exported though the store says filler. Cardcaptor Sakura 5 is mixed on "ch-1 flashback video only", one scene, a call that predates the sliver clause.
- **Tool calls:** 29.
- **Last check line:** `ok` (after "groups 88 episodes covered 429 of 429").
- **Files:**
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/groups.jsonl
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/labels.jsonl
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/shapes.jsonl
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/build.py
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/labels.py
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/batches/b01.py
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/batches/b02.py
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/batches/b03.py
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/batches/b04.py
  - /private/tmp/claude-501/s/222588466362/scratchpad/classify/cases-a/scripts/batches/b05.py
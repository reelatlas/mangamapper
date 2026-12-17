**Verdict: holds with fixes.** The scene, the pages and the opening placements check out. END 139 is not forced, because the evidence reads equally as 139 being the honest running-order END or a moved scene. The sentence wording reads 112, 113 and 139 as "never" or oddly. Ep 15's START 129 looks wrong under either END.

## Fetch note

- **Weeb Central:** all of it through `wcget.py`, list `relife-14-v2`, `--cap 40`. I fetched the chapter list and 10 reader pages (the 26-character chapter ids in the series' list). Every call exited 0. No exit 3, no 404.
- **Page images:** 33 of 40, all 200. They came from scans.lastation.us (Whiteout Scans, named on the pages), and I read each with the Read tool and deleted it. The pages folder is empty (listed, 0 files).
- **Other hosts:** `curl` with `mangamapper-research/1.0`.
  - Robots files were read first and alone for web.archive.org (404, none), relife-anime.com (none), lostinanime.com, tvguide.com and thetvdb.com. None names an Anthropic agent.
  - The en-WP API gave the ep 13 to 17 rows. Lost in Anime posts 01 and 02, TV Guide, TheTVDB episodes 6480072 and 6480073, and relife-anime.com/story/ all answered 200.
- **Archive captures** (relife.fandom.com, 2022-12-19): Report 131, 133, 138 and 139 answered 200. Reports 128, 129, 130, 137 and 140 answered 404. `archive.org/wayback/available` returned no capture for 128, 129, 130, 132, 134 to 137 and 140. The wiki is thin where it matters most.
- **Quotes:** the 139, 128, 112 and 113 sources and quotes match the pages and bytes I fetched. The b-ch "quote" is Sean's own words filed under a licensor URL; the lineage line says so.

| image (chapter, slice) | what it shows |
|---|---|
| 139 sl. 1 | classroom chatter, Kaizaki and Ōga |
| 139 sl. 14 | Kaizaki: "Today we're also taking a break on the festival preparations... drink some beers"; Hishiro asleep alone at her desk in the sunset classroom |
| 139 sl. 15-16 | "could it be she still has a fever"; "Hishi..." at her desk |
| 139 sl. 18 | he slides a chair beside her |
| 139 sl. 22 | his hand over her hair, "such an honest and straightforward girl" |
| 139 sl. 24 | seated at the next desk, head down, "I love her after all", "a high school girl 10 years younger" |
| 139 sl. 25 | "no good adult... can't keep these feelings in check" |
| 139 sl. 26 | "See you next report", omake |
| 128 sl. 24-25 | the two seated facing in a classroom, "on the day of the fireworks display... enjoyable memories... that's what you said" |
| 128 sl. 26 | end card, omake |
| 129 sl. 1-2 | same scene continues: "this is our last year... I want to change"; hand on head, "throb", "memories of a long time ago" |
| 129 sl. 3 | child with a randoseru crying; "if I run away now... this year" |
| 130 sl. 12 | she answers "is that incorrect?" |
| 130 sl. 20 | she hands Kaizaki a stack: roles, budget, schedule |
| 133 sl. 2 | title card "report133. Over Heart 2" |
| 133 sl. 14 | Ōga and Rena: "Hishiro-san was really skilled at it" |
| 136 sl. 5 | Hishiro ill in bed; a visitor with ice cream |
| 136 sl. 15 | "make sure to get well soon" |
| 112 sl. 21-22 | night, the CV speech, "do you want to talk?"; "very first subject of the ReLIFE laboratory in the Kanto region" |
| 113 sl. 11-12 | the Amagase pill talk; then "That's how Hishiro-san's ReLIFE started... and how everything went wrong", class 2-3, her at a desk with a pen, eating alone, PE |
| 140 sl. 1 | class 3-3, the maid costume is done |
| 141 sl. 1 | "September 24th, day before the Aoba Festival", classes allowed to prepare |

Reports 129 to 138 are one self-contained arc. Hishiro plans everything alone (129-130), the class quarrels with her (131), she collapses (133), she is ill and the money goes missing (135-137), and she apologizes (138). Report 139 then reconciles it: the wiki says "the rest of the cultural festival preparation proceeded smoothly". The festival itself is not before 141 (Sept 24 is the day before), so ep 15's festival opening is at 142 or later.

## Numbered points

**1. SHOULD FIX. END 139 vs 128: the pages do not decide it, and the author's "A4/A8" is the wrong rule.**

- **Ep 14**
  - Stored: canon "109-111, 116-128 (112-115 omitted/condensed)", START 109, END 128.
  - Author: sentence adds 139, END 139 ("A4/A8; A10/A47").
  - Verifier: keep 139 as the scene, but END 139 is a judgment call. Put it to Sean as a fork.
- **Ep 15**
  - Stored: "129-156", START 129.
  - Author: not repaired, flagged only.
  - Verifier: its START is the real defect. Nothing places 129 as ep 15's opening.
- **A4** is series coverage, not the END rule. **A8** is the END rule. **A10 and A47** do not reach this.
- **Code, run on the author's sentence** (`sliverStart` / `sliverEnd`):

| call | result |
|---|---|
| `sliverStart(…, 109)` | `not-preceding` (lead is 112), so START 109 stands |
| `sliverEnd(…, 139, next 129)` | `next-not-on-end`, so 139 stands |
| `sliverEnd(…, 128, next 129)` | `tail-not-end`, so 128 stands; no mechanical conflict either way |

  - A47 never applies: the next START is 129, not 139. The author is right that no sliver rule touches 139, but A47 is not why.

- **What the pages and sources show about 129-138:**
  - All of 129-138 is Hishiro's one-sided planning, the quarrel, the collapse and the apology.
  - No episode source names any of those beats in ep 14 or in ep 15.

| source | ep 14 | ep 15 |
|---|---|---|
| en-WP | class reps; asks Ryō; An; officers; Kazuomi's brother; "oversee preparations"; dozes, he confesses | opens on the maid and butler café |
| TheTVDB (eng, fra) | new semester; An; officers; the brother problem | none |
| TV Guide | "meeting... for plans of upcoming cultural festival" | "It's the day of the cultural festival" |
| Lost in Anime 02 | n/a | "The slice of life this week is the Aoba culture festival" |
| relife-anime.com/story/ | opens on the class reps; Ōga and Kariu, the "ReLIFE test subject?" question | no per-episode text |

  - Lost in Anime 01 names no beat after "figured out that Arata is almost surely another test subject".
- **The gap is not just 129-138.** The festival is not before 141, so ep 15's real first chapter is 142 or later. Under either END, stored ep 15 START 129 is an inference from the note "culture-festival arc", not a reading. No ask forces it, and "no page places 129" is not a finding, so this is only a flag. I did not read 142.
- **What 139's scene says about its place.**
  - It starts at slice 14, not 16. The author's "slices 16-24 of 26" is a late cut; the scene is slices 14 to 25, and the last story slice is 25.
  - Slice 14 says the class is "taking a break on the festival preparations" that day. Sean saw "festival preparation in the classroom" under the credits, so that is a beat of 139's first half, or of a compressed 129-138. It is not 139's closing scene.
  - Ep 13's stored shape is the same: "100-108 + grafts 112, 123", END 108, annotated `rearranged`.
  - The sources never say 139's scene was reordered. The episode may simply have skipped from about 128 to 139. Then 139 is the last chapter in running order, and A8's plain text gives END 139 with no back-jump.
- **The three readings:**

| reading | ep 14 END | ep 15 START | effect |
|---|---|---|---|
| A: 139 closes a forward jump, 129-138 cut or compressed | 139 | must be 140 or later (probably 142) | ep 15's 129 is wrong and is repaired |
| B: author's END 139 with ep 15 left at 129 | 139 | 129 | back-jump of 10, needs a `rearranged` annotation (A41) on ep 15 |
| C: scene pulled forward, as ruled for kingdom 16 and ranking-of-kings 19 | 128 | 129 | 139 is a moved scene in the sentence; no anchor moves |

  - Reading C needs a belief that ep 15 really does hold 129-138's beats. No source says so.
  - B is the author's proposal, and it is the worst-supported. It claims END 139 while keeping the very START that END 139 contradicts.
- **My lean is C with a flag**, because it keeps the product's promise. A viewer through ep 14 has not been shown 129-138, and END 139 plus the next START at 140 would tell them they have. That is a recommendation, not a finding. Sean's own words on kingdom 16 and ranking-of-kings 19 are the standing precedent, and ep 13's own graft shape agrees.

**2. SHOULD FIX. The sentence's wording makes 112 and 113 "never", which the author knew and kept.**

- **Stored:** the sentence names neither; "(112-115 omitted/condensed)" reads 116-128 as never (`spanReadings`).
- **Author:** `112 (flashback scene: …), 113 (flashback scene: …)` with rows `moved_scene`.
- **Verifier, `spanReadings` touches:**

| wording | 112 | 113 | 139 |
|---|---|---|---|
| author's ("flashback scene: …"; 139 "from … to its end") | never | never | part/closes/share |
| "(part: …)" | part/share | part/share | part/share |
| "(opening scene: …)" or "(a scene: …, shown at the head of the episode)" | part/share | part/share | part/closes (a "closing scene") |
| "(part: …, relocated)" | never | never | never |

  - The SCRAP list inside `coverage.ts` has `flashback` and `relocat`, which force "never". That is the whole cause.
  - A moved scene reads "never" by design: `EXTENT_TOUCH.moved_scene = 'never'`. The author's rows and sentence agree, so nothing in the data contradicts itself.
  - But a shown scene reading as "never adapted" is what the batch rule rejects. The wording "pulled forward" on a scene is read as never, while "moved to" and "shown at the head" are read as part.
- **Proposed wording for 112 and 113** (a coverage reading of "part"): `112 (part: the first meeting and her selection as the first subject, shown at the head of the episode), 113 (part: her first school days going wrong, at her desk and eating alone)`. Avoid the lone word "first" as the only share word: "112 (the first meeting and her selection)" reads part only because "first" is a partial word.
- **Wording for 139 under each END:**
  - END 139: `139 (part: the closing scene, from Kaizaki's return to the classroom to its end)`. It reads part/share and closes the chapter at this episode, which is the whole point.
  - END 128: the same words with "moved to the end of the episode". They still read part/share. Do not say "pulled forward", which would read it as never.
- **The rows must follow.** A sentence reading "part" over a `moved_scene` row (which reads never) would be listed by `walk_touch_offrows`. Making 112 and 113 `partially_adapted` needs more than 5 pages of each by Sean's size ruling. 112's share is three slices and 113's is one, so it does not qualify. So this is Sean's choice: accept "never" for scenes the size ruling calls moved, or change the ruling for them.
- **The slice numbers:** the sentence should keep slice numbers out (the author did), and I agree.

**3. NOTE. Is ep 14's 112 scene the same scene as ep 13's graft?** The author left `reshown: false`.

- **Ep 13:** the en-WP row says "Chizuru briefly recalls when she was selected by Ryō to be the first test subject of the ReLIFE Experiment one year ago". That is the 112 selection scene, in the fireworks flashback.
- **Ep 14:** TV Guide says it "opens on Hishiro remembering the day her experiment began".
- **Reading:** the ep 14 opening may replay or extend ep 13's 112 moment, not be new. I found no source that says which, so `reshown: false` and `first_episode: null` are unsupported either way. Sean's viewing of the first 90 seconds against ep 13's last minutes would settle it.

**4. NOTE. "Hand on her head, unable to write" is not on 113 slice 12.**

- I confirm the author's finding that she writes with a pen there.
- **Report 129, slices 1-3, matches better.** She sits at her desk with a paper and presses her hand to her head, "throb", "memories of a long time ago", then a child with a randoseru.
- **Consequence:** the opening could hold a 129 beat, or a different scene altogether. This is a lead, not a placement. It does not change the sentence. Sean's "try a little harder with this chance" line is placed by neither 112 nor 113.

**5. NOTE. 128 and 129 are one scene.** 128's last story slices (24-25) are the classroom talk, and 129's first slices continue it ("that's what you said a while ago... I want to change"). So the author's list answer ("128 is not what Sean saw at the end") stands. But a "128 whole" row followed by a gap at 129 would cut one scene in two, so "128 whole" is unproven. The scene's placement in the episode is unknown.

**6. SHOULD FIX. "116-128" as a bare range is only partly earned.**

- **Stored:** "116-128 (112-115 omitted/condensed)". **Author:** `116-128` whole, rows 116-128 `whole`. **Verifier:** an inference from the old batch-10 beat map.
- **What was read:** 116 slices 1 and 7, and 128 slices 20-26 on the author's pass. I read 128 slices 24-26 only.
- **What no source places:** 117-127. En-WP's ep 14 beats (class reps, Ryō's warning, An, officers, Kazuomi's brother) are events only and name no chapter. So "116-128" earns `whole` only as the stored, unread basis, and the sentence needs no more.
- **114 and 115:** the viewer saw no scolding and no collapse, which are what those chapters carry. Nothing places them in ep 14, so leaving them out is right. The "112-115 omitted/condensed" clause is unsupported for 114 and 115 either way, and the author's decision to drop it is correct.

**7. NOTE. Citation and label slips.**

- **A4/A8 in the repair `why`:** cite A8 and A41. A4 and A47 do not apply.
- **The 139 scene:** "slices 16-24" should be 14-25.
- **The 139 row's `note`:** "may be the festival-preparation footage under the ending credits" is not shown. Slice 14 says no preparation is happening that day.
- **A1, A44, T26, T27 and scope:** no violation. 139 is a mainline canon chapter, not filler or position-less, and no sibling entry leaks chapter numbers.
- **Cluster test:** ep 14 and ep 15 are a cluster if END is 139. The writer must land both rows together, or reading B above ships alone.

## The line for Sean

I would put to Sean: START 109, END 128, with the sentence `112 (part: …, shown at the head of the episode), 113 (part: …), 109-111, 116-128, 139 (part: the closing scene, from Kaizaki's return to the classroom to its end, moved to the end of the episode)`. The alternative is END 139, which is honest only if ep 15 is repaired to start at 140 or later. What would decide between them is one thing: in the first minutes of ep 15 (the festival, before any later scene), is there a beat of reports 129-138 — the class meeting where she decides the plan alone, the quarrel, the collapse or the missing money — or does it open on the festival day itself? That is a look at ep 15's opening, not ep 14's middle.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/relife.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/coverage.ts`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts`
- `/Users/sean/Projects/mangamapper/docs/rules.md` (A8, A10, A41, A47)
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/relife/v2/code/sr.ts`
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/relife/v2/code/sr2.ts`

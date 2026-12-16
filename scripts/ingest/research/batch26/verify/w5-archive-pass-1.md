<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written in the archive pass -->

# Archive pass 1: second read of shadows-house, to-love-ru, we-never-learn-bokuben

I made about 30 tool calls in total. The archive was asked one request at a time, 10 seconds or more apart, under the client name `claude-code-verifier/1.0`. No request failed or dropped.

## shadows-house, ep 2

**Fetch note**
- `web.archive.org/robots.txt` answered 404, so it restricts nothing.
- The archive's capture of `shadows-house.fandom.com/robots.txt` (20251231201915) names no `ClaudeBot`, `anthropic-ai` or `Claude-Web`.
- I read the Chapter 8, Chapter 9, Chapter 10 and Episode 2 captures. All came back 200 and the quotes match word for word.
- I did not fetch the en-WP page, `b-ch.com` or the live host. The live fandom host was not read, so no live page was read.
- The `shows` text for the Chapter 8 quote is a stretch. The quoted sentence says only "socks has kept her feet completely clean". The "still sooty" part comes from the sentence before it, which is on the page.

**Table**

| series | ep | stored | verdict | verifier |
|---|---|---|---|---|
| shadows-house | 2 | canon, `7 (tail)-12`, START 7, END 12, bare on 9, two notes (graft 20-21, partial 9) | `7 (tail), 8, 9 (Emilico's own desooting), 10-12`, ch 9 `partially_adapted`, `repairs: []` | see points 1 to 4 |

**Points**

1. **MUST FIX: the part word "(Emilico's own desooting)" and `partially_adapted` rest on absence.**
   - The only chapter-stating page, the wiki's Chapter 9, says: "It is adapted into Episode 2 of the anime series." The wiki's Episode 2 page lists "Chapter 7 - Chapter 12".
   - No page says any part of ch 9 is cut. The verdict's own text says so: the rest of ch 9 is "not established either way ... none says it was cut".
   - A part word makes the product say the viewer has not seen the chapter. That is a claim from the missing text of a fan summary, which is exactly what the "a quote shows what is in it, never what is absent" rule forbids.
   - The match of the Episode 2 line "went ... to be clean herself ... told everything she had experienced ... to Kate" to ch 9's opening is the author's own. Ch 8 also ends with Emilico returning to Kate and telling her (the socks), so the scene could be ch 8's ending or anime-original.
   - The ch 9 Plot has Emilico telling Kate about the wind making it hard to breathe. Episode 2's Plot does not say that.
   - The verdict is medium at best on the one scene and says nothing about the rest.
   - **Change:** write `sentence_after` as `7 (tail)-12`, the stored sentence, so the chapter reads as listed but unsized. Alternatively keep the part word and move it to `reading.remark` as "mine". Then ask how the protocol's "give the part the pages show" applies when the pages show only a chapter-level "adapted into".

2. **MUST FIX: a source that cuts against the "unsized or cut" reading was read and left out.**
   - The wiki's Episode 2 Plot, which the verdict cites for its other quote, goes on: "Kate gave the doll she made for Emilico. Emilico named her doll Rolly."
   - The wiki's Chapter 10 says Rolly is "a small bird made from the capelet from the previous chapter". The Chapter 9 summary ends: "Noticing that Kate's capelet is torn, Emilico requests to keep it".
   - en-WP, which the verdict cites, says ep 2 has "Emilico also sews a bird plushie that she names Rolly".
   - So the sources disagree on where Rolly comes from:
     - en-WP says Emilico sews it, which fits ch 9's capelet beat.
     - The wiki's Episode 2 Plot says Kate made the doll, which could be a different origin.
   - The verdict says "no episode account I read shows it" about the capelet and never mentions this conflict. That is a finding about ch 9's last beat, and it points both ways.
   - **Change:** add the Rolly line to `finding` and `sources`, or to `reading.remark`. State that it shows Rolly's origin differs between the two episode accounts, and that this cannot decide ch 9's extent either way.

3. **SHOULD FIX: one wiki phrase is read two ways across the batch.**
   - Shadows-house reads the Chapter 9 phrase "It is adapted into Episode 2" as "touched, not sized".
   - To-love-ru reads "The chapter is adapted in the Episode 12" as "said of the chapter as a whole", which makes 159-162 `whole`.
   - The to-love-ru wiki does use the phrase as a contrast: its ch 118 page says "The last part of the chapter ... is adapted in Episode 11". That supports the second reading for that wiki only. The shadows-house wiki has no such contrast on the pages read.
   - **Change:** say in the shadows-house remark that this wiki's phrase is a field-style assignment with no partial wording to contrast against, so it is unsized.

4. **NOTE: the flag in `flags_for_sean` is sound.** The proposed look at ep 2 is the right settling step. The summary, the finding and the reading agree with each other: ch 9 `partially_adapted`, 7 `few_pages`, the rest `whole`, `repairs: []`. The graft note on ch 20-21 correctly adds no row. No ruling is contradicted (`rulings: []`). The reading brief's default for a bare entry is `whole`, and the verdict departs from it only through point 1.

## to-love-ru, ep 44

**Fetch note**
- `web.archive.org/robots.txt` answered 404.
- The archive's capture of `toloveru.fandom.com/robots.txt` (20250109123301) answered 200. It has one `User-agent: *` block and no `ClaudeBot`, `anthropic-ai` or `Claude-Web` line.
- I fetched the chapter 118, 119, 122, 159 and 162 pages from the archive. All came back 200. The quotes match, including the "Anime [ ]" lines and the ch 162 opener. I did not re-fetch 160, 161, the en-WP pages or the live host; 160 and 161 use the same template line.

**Table**

| series | ep | stored | verdict | verifier |
|---|---|---|---|---|
| to-love-ru | 44 | `119+122 (merged opening); 159-162`, START 159, END 162 | `119 (conversation scene at school, merged with 122's), 122 (conversation scene at school, merged with 119's), 159-162`. 119 and 122 `moved_scene`, 159-162 `whole` | see points 1 to 4 |

**Points**

1. **NOTE: 119 and 122 as one-scene pieces are shown by two chapter quotes.**
   - Each wiki chapter page says the first minutes of Motto ep 12 "adapt only the conversation scene at school" and merge it with the other chapter. Both are chapter-level pages, and they agree.
   - Size is untold, so `moved_scene` follows the size ruling.
   - The two chapter pages are one lineage, and the verdict says so, so `medium` is right.

2. **SHOULD FIX: 159-162 `whole` rests on a house phrase, and the verdict should say how that phrase was read.**
   - "The chapter is adapted in the Episode 12" is a chapter-level sentence, not a field of chapters touched. On this wiki it is contrasted with partial wording: ch 118 reads "The last part of the chapter (with Lala and Haruna) is adapted in Episode 11", and 119 and 122 read "adapt only the conversation scene".
   - That contrast is what allows `whole`, and the verdict does not cite it. The ch 118 quote is the missing evidence.
   - The ch 159 page quote matches, as do the 122 and 162 quotes.
   - **Change:** add the ch 118 page (`web.archive.org/web/20251203211203/https://toloveru.fandom.com/wiki/The_Power_Of_Love`, quote "The last part of the chapter (with Lala and Haruna) is adapted in Episode 11 of Motto To LOVE-Ru.") to `sources`, with a `shows` that says this wiki words a partial adaptation differently, so "The chapter is adapted" reads as whole. Also state that the same phrase on shadows-house's wiki is treated as unsized (see shadows-house point 3).

3. **SHOULD FIX: START and END against the new sentence.**
   - The sentence now names ch 119 and 122 below START 159. The verdict says only "START 159 and END 162 stand".
   - Ep 43 shows the neighbor's pattern: sentence `157; 158; 116-117 + 118 (last part)` with START 116, so START there reaches down to the earliest touched chapter. A reader will ask whether ep 44's START should be 119 to match.
   - `A40` loose excludes the start-offtrend check, so this may be intended. The verdict should say that and cite the rule id, or put the question to Sean.
   - **Change:** add one line to `reading.remark` saying START 159 stands because of `A40` loose and `A3`'s pin "44 → 162". Put it in `flags_for_sean` if the author is unsure.

4. **NOTE: the label "moved" is open.** Ch 118's last part is in ep 43, and the wiki says ch 119 "picks up where the last chapter left off". The ch 119 scene in ep 44 may therefore be the natural continuation of ep 43, not a piece moved from elsewhere. The size ruling gives `moved_scene` either way for a scene-sized piece of unknown size, so nothing changes. The remark already notes the continuity.

5. **NOTE: nothing in the verdict contradicts a standing ruling.** `A3` ep 44 (pin `159`/`162`), `N35` (162 chapters) and `A40` loose all stand. The verdict adds no repairs. The first-pass refusals recorded in `could_not_reach` (randomc, Seven Seas, Shueisha, namu) are properly left unread.

## we-never-learn-bokuben, ep 15

**Fetch note**
- `web.archive.org/robots.txt` answered 404.
- The archive's capture of `weneverlearn.fandom.com/robots.txt` (20260110005337) answered 200 after one redirect. It has no `ClaudeBot`, `anthropic-ai` or `Claude-Web` line.
- I fetched Episode 14 (20260214165941), Episode 15 (20260212101301) and Question 56 (20221023121812); all answered 200. The Question 44 capture, Episode 13, Episode 16, the en-WP pages and Viz were not fetched.
- The Episode 14, Episode 15 and Question 56 quotes match. The Question 56 page is a stub: title, volume 7, empty Synopsis, Major Events and Characters.
- The Episode 15 page has an empty "Differences from the Manga" trivia section, so it adds nothing on ch 56's extent.
- I could not read the stored rows for ep 13, 14 or 16. The context shows no row for them; its `before` lists only ep 9 and 12.

**Table**

| series | ep | stored | verdict | verifier |
|---|---|---|---|---|
| we-never-learn-bokuben | 15 | canon, `54, 56 (heavy skipping)`, START 44, END 56, no notes. Neighbors: ep 12 `35, 42, 43` (35-43), ep 26 `68 + ch-149 graft; …` (68-69) | `could_not_settle`, `sentence_after` null, `reading` null, `confidence` null. One repair: ep 15 `start_chapter` 44 → 54 | see points 1 to 5 |
| we-never-learn-bokuben | 14 | no stored row appears in the context | the verdict says ch 44, 47 and 50 are ep 14's, from the wiki | not checked against the database |

**Points**

1. **MUST FIX: ep 14's stored row is never reported, and the repair's gap and overlap are not stated.**
   - The verdict's whole argument for 54 is that 44 belongs to ep 14. It never says what ep 14's own stored row holds. The context lists none: the nearest earlier row is ep 12 (END 43) and the nearest later is ep 26 (68-69).
   - If ep 13, 14 and 16 have no rows or no START/END, then START 54 leaves chapters 44-53 owned by nobody on the chain ep 12 (END 43) to ep 15 (START 54). The old START 44 was contiguous with ep 12's END 43.
   - The reason on the stored `A3` ruling for ep 15 is "loose high-water — MEDIUM" and `A40` loose says "anchors are high-water marks". So 44 may be a deliberate high-water continuation (43 + 1), not a typo.
   - The verdict says it "contradicts the A3 ruling" but does not say that. It also does not say whether the START is supposed to be the first chapter touched or the previous high-water mark plus one.
   - **Change:** state ep 14's, ep 13's and ep 16's stored START, END and sentence (or that they have none, by the database read). State the gap 44-53, and say which rule requires START to equal the first chapter in the sentence, citing the rule id. If none does, make the repair a flag only.

2. **MUST FIX: the repair is proposed under a `could_not_settle` list, and its own sourcing is thin.**
   - The `why` says the second half of the ask forces it ("is 44 or 54 a typo?"). That is true of the ask, and the first half remains unsettled.
   - The repair rests on one lineage. The verdict says so: "medium: only the wiki states the chapters". The wiki's Episode 15 and 14 pages and its Question 44 page are one lineage.
   - The en-WP ties are titles only. The verdict itself notes the ch 54 Japanese string was copied from the wiki and is not independent.
   - A `could_not_settle` list that carries one proposed repair on a single lineage is a mixed signal. The protocol requires two lineages for settled, or one lineage plus your own match of an episode summary to chapter summaries. Here no chapter summary exists for 54 or 56 (no capture of 54, and 56 is a stub).
   - **Change:** either downgrade the repair to a line in `flags_for_sean` ("wiki lists ep 15 as ch 54 and 56, ep 14 as 44, 47 and 50; START 44 may be ep 14's chapter; not changed"), or keep it and state in the `why` that the sourcing is one lineage and the match to chapter summaries was not possible.

3. **SHOULD FIX: the start of the finding reads as if more than the wiki's listing were shown.** The quotes show only the "Adapted From" field and the episode synopsis. That is a list of chapters touched, which the protocol says "lists chapters touched; it does not say each is adapted whole". The verdict correctly sizes nothing. But `reading` and `sentence_after` are null, so nothing carries a reading, and that part is right.

4. **NOTE: a list that is not settled carries no reading.** `sentence_after`, `reading` and `confidence` are all null. That is correct.

5. **NOTE: the question's first half is honestly left open.** The verdict does not say "heavy skipping" means shortened or partial, and it cannot, since ch 56 has no synopsis in the one capture and Viz needs sign-in. It correctly records the Viz sign-in as a pause with "needs sign-in" and does not try another route. The `for_sean` line says what would settle it and where.

## Closing, one line each

- shadows-house ep 2 (sentence): **can go after the MUST FIX points.** Strike the "(Emilico's own desooting)" part word, or move it to the remark as "mine". Add the Rolly conflict from the wiki's own Episode 2 Plot.
- to-love-ru ep 44 (sentence): **can go after the SHOULD FIX points.** The 119 and 122 scenes are shown by two chapter quotes. Add the ch 118 wording as the evidence for `whole`, and say why START stays 159.
- we-never-learn-bokuben ep 15 (list): **can go to Sean as it stands.** It is `could_not_settle` with null reading, which is correct.
- we-never-learn-bokuben ep 15 (repair START 44 → 54): **can go after the MUST FIX points**, or **falls back** to a flag. It leaves 44-53 unowned on the stored chain, ep 14's stored row is never reported, and it rests on one lineage against an `A3` ruling that reads as a deliberate high-water mark.

Files read (absolute paths):
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/PROTOCOL.md`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/shadows-house.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/to-love-ru.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/we-never-learn-bokuben.json`
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/context/` (the three context files)

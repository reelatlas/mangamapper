# Batch 25 wave 1 — verifier report: one-piece-w1c (lane C, the far-earlier chapter of ten rows)

Verdict: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch25/out/one-piece-w1c.json`. Verifier: Fable 5.2 (R24).

**Result.** The facts hold at scene level on every row. The defects are in how the new strings land and in page numbers the second wiki contradicts.

**What stands behind this.**
- I re-fetched 25 OPwiki episode pages and 26 onepiece.fandom pages into `/private/tmp/claude-501/s/529431028730/scratchpad/b25/verify-op-c/`.
- All 23 fandom sentences the verdict quotes are in my bytes, and all 15 OPwiki cells read as quoted.
- All 15 `old` lists match the stored rows; all 15 are afg-tier and canon, and no annotation key collides.
- I ran every new string through the shipped `scripts/ingest/lib/coverage.ts` and `sliver.ts`, and through the rules build (worktree `.claude/worktrees/agent-a075fdb912119014f`, `rm58-continue` @ 7a7c74bd), read only.
- Not done: no episode was watched; en-WP and animefillerguide were read from the author's saved copies; ja-WP was not used.
- No page refused a fetch, and the German raw route was not used.

## One Piece — recap baseline (stored → verdict → verifier)

| ep | stored | verdict | verifier |
|---|---|---|---|
| 2 | canon; →5 [3] {3-5} afg | {3-4, 5 (all but the Kuina flashback, which it shows only as a glimpse; ep 19 adapts it)} | Fact CONFIRMED. String does NOT land: ch 5 reads `never`, the cell becomes {3, 4}, and A47 derives END 5 → 4. |
| 4 | canon; →8 [8] {1, 8} afg | {1 (p.5-46), 8} | CONFIRMED. Pages are OPwiki's alone. Lands `part`; ch 1 then has no finishing row. |
| 18 | canon; →42 [42] {22, 42} afg | no repair; rearranged {22} | CONFIRMED, sound. |
| 19 | canon; →42 [42] {5, 42} afg | {5 (the Kuina flashback), 42}; rearranged | First showing CONFIRMED. String lands `never`: the cell becomes {42}. |
| 85 | canon; →143 [140] {140-143} afg | {140-141, 142 (p.2-5, 9-19), 143} | Scene CONFIRMED; page boundary UNPROVEN. With ep 91 it leaves ch 142 unfinished and puts a false note on ep 86. |
| 91 | canon; →155 [154] {142, 154-155} afg | {142 (p.5-8, Dalton's Levely flashback), 154-155}; rearranged | First showing CONFIRMED. Page start contested. String lands `never`: the cell becomes {154, 155}. |
| 176 | canon; →269 [268] {268, 15, 269} afg | {268 (p.1-7, 11-13, 15), 269} | Removing 15 CONFIRMED. The 268 page list is OPwiki's alone and fandom's infobox differs. |
| 250 | canon; →358 [356] {356-358} afg | {356-357, 358 (p.11-14)}; "END stays 358" | Fact CONFIRMED. A47 derives END 358 → 357 from this string. |
| 251 | canon; →359 [358] {358-359} afg | {358 (p.15-19), 359} | CONFIRMED, sound. The only repair whose pages are on both wikis. |
| 256 | canon; →366 [366] {358, 366} afg | {358 (p.2, 4-10, Iceburg's flashback), 366}; rearranged | First showing CONFIRMED. String lands `never`: the cell becomes {366}. |
| 316 | canon; →435 [433] {433-435} afg | {433, 434 (p.1-17), 435} | CONFIRMED. Lands `part`; ch 434 then has no finishing row. |
| 320 | canon; →435 [435] {358, 435} afg | {358 (p.3 first animated here; the rest of the flashback re-tells eps 250 and 256), 435}; graft + recap | CONFIRMED, both halves. Lands `never`, which fits. Ep 250's retold part is ch 357, not 358. |
| 325 | canon; →441 [440] {434, 440-441} afg | {434 (p.18-19), 440-441}; rearranged | CONFIRMED, sound. Lands `part`. |
| 504 | canon; →589 [589] {1, 589} afg | {1 (p.47-51, Luffy sets out and defeats the Lord of the Coast), 589}; rearranged | CONFIRMED, sound. Lands `part`. |
| 642 | canon; →712 [712] {706, 711-712} afg | {706 (the Block C roster, re-presented; first animated in ep 639), 711-712}; recap | Second showing CONFIRMED on two sources, one contrary datum undisclosed. The string alone reads `part`. |
| 654 | canon; →723 [723] {706, 723} afg | {706 (fragment: the Block D fighters' formal introductions), 723}; graft | A ch 706 fragment in the episode: CONFIRMED. That it is first-time Block D material: UNPROVEN beyond fandom. Harmless to the standing. |

## Findings, ranked by damage

**1. Four strings land as the opposite of what the verdict found, because the qualifier holds the word "flashback".**

The reader's scrap list has "flashback" (`coverage.ts` `SCRAP`, `sliver.ts` `SCRAPPY`), and the rules build keeps both and drops a `never` chapter from "Ch adapted". This is the Kenichi 55 trap already recorded in `docs/restructure/2026-12-12-rm58/wave4b.md`.

| ep | stored | new string reads | effect in the rules build |
|---|---|---|---|
| 2 | canon; cell {3-5} | 5: `never` | cell {3, 4} while END is 5; A47 `owned-tail` moves END 5 → 4 |
| 19 | canon; cell {5, 42} | 5: `never` | cell {42}; a first showing filed as a piece |
| 91 | canon; cell {142, 154, 155} | 142: `never` | cell {154, 155}; same |
| 256 | canon; cell {358, 366} | 358: `never` | cell {366}; same |
| 642 | canon; cell {706, 711, 712} | 706: `part` | the one true second showing reads as adapted; only the recap annotation turns it `never` |

- Your ruling in wave4b's twelfth note is that first-time material is adapted wherever the anime places it. These strings break that on 19, 91 and 256.
- Tested wording that lands: "5 (p.11-16, first adapted here)" reads `part`; "706 (the Block C roster, re-shown from ep 639)" reads `never`.

**2. Splitting a chapter into two page-ranged shares leaves it with no finishing row, and one neighbor row already turns false.**

| chapter | shares after the repairs | finished anywhere? |
|---|---|---|
| 1 | ep 4 `part`, ep 504 `part` | no (was yes) |
| 142 | ep 85 `part`, ep 91 `never` | no (was yes) |
| 434 | ep 316 `part`, ep 325 `part` | no (was yes) |
| 358 | ep 250 `part`, ep 251 `part` | yes, by ep 251's START |

- Ep 86 (canon; {141, 143-145}; not a repaired row) under the shipped walk: continue 145/open becomes 142/hole, "this episode skipped ch 142 (unread) — never adapted so far".
- Ep 86 under the rules build: "Skips ch 142, previously adapted in ep 85" becomes "Skips ch 142, not adapted in later ep".
- Both are false: eps 85 and 91 cover ch 142 between them.
- Rewording ep 91 does not fix it (`part` plus `part` still never finishes). The reader cannot close a chapter from two page shares; that is a rule gap, not a research error.

**3. The ep 250 repair changes an anchor the summary says does not change.**
- "358 (p.11-14)" is a 4-page tail and ep 251 STARTS on 358, so `sliverEnd` returns END 357 (`owned-tail`).
- The verdict says "The END stays 358 (A4)" and "No anchor changes". It needs an END decision delivered with it.

**4. The author did not read fandom's infobox `chapter` field, which sits on pages he fetched.** The flag naming two page disagreements should name four.

| chapter | OPwiki | fandom infobox | verdict |
|---|---|---|---|
| 5 | ep 19: S. 11-16 | none (Qrefs p.9-10, 15) | named the scene: honest |
| 706 on ep 654 | S. 6 | p. 11 | named the scene: see claim line |
| 142 | ep 91: S. 5-8; ep 85: S. 2-5, 9-19 | ep 91: "(pp. 4-8)" | wrote OPwiki's pages; disagreement not flagged |
| 268 | ep 176: S. 1-7, 11-13, 15 | ep 176: "p.2-7, 11-16" | wrote OPwiki's pages and called the split two-source |

- On ch 268 the "two sources" claim is REFUTED as to pages. It holds only for "no Robin cutaways in ep 176".
- Fandom's ep 642 infobox reads "Chapter 706 (p. 10)", and its ep 636 field leaves p.10-11 out ("p. 2-5, 9, 12-15"). So "the wikis agree it is not first shown in ep 642" is not accurate for fandom's page data.
- The same field supports ep 251: "358 p.15-19", uncited.

**5. Repair shape, all 15.** `field` is `chapters_adapted` but `old` and `new` hold the whole context line ("ep19→42 [42] {…} v5 (manual)"). Earlier batches put the field value there. A verbatim write stores the line; the value is the text inside the braces. `one-piece-w1a.json` has the same shape.

**6. Ch 268 is a cluster across two verdicts.**
- `one-piece-w1a.json` gives ep 174 "268 (fragment, relocated ahead: Robin's descent and her discovery of Shandora; ep 176 adapts ch 268)".
- This verdict, OPwiki (ep 174: S. 8-10, 14, 17) and fandom's ep 176 cast (no Robin) say ep 176 never shows those pages.
- Ep 174 is their only adaptation. Rule the two rows as one package.

**7. Flag 3 is half wrong.** A second source for ep 639 exists; none for ep 652 (see the claim lines).

**8. en-WP is not always a separate source.** Its season 8 text for ep 256 and season 17 text for eps 639 and 654 are fandom's own summaries word for word. Its texts for eps 250, 316 and 325 are independently worded.

**9. Minor.**
- Moving eps 85 and 316 to the manual tier pins STARTs that the same OPwiki cells call one- or two-page tails (140: S. 18-19; 433: S. 19).
- The "closure convention" reading of OPwiki's ep 2 range is a guess. The plainer reading is that OPwiki counts the silent flashes.

## Claim by claim

- **Ep 18, ch 22 whole, first showing: CONFIRMED.** OPwiki ep 18 "Kapitel 022" with no page range; eps 8 and 9 hold 19-21 and 23-24. Fandom: Gaimon "first = Chapter 22; Episode 18"; ep 9's note says the anime dropped Luffy's mention of Gaimon.
- **Ep 19, ch 5's flashback, first showing; ep 2 left it out: CONFIRMED.** Fandom's Kuina page, uncited by the author: "the anime replaces this with a handful of silent, context-free flashes, and moves the flashback proper to Episode 19". Koushirou debuts in ep 19. OPwiki's ep 2 synopsis has no flashback; its cell (S. 2-10, 12-20) dissents on p.12-16.
- **Ep 91, ch 142, first showing; ep 85 left it out: CONFIRMED at scene level.** Fandom ep 91: "Dalton then remembers an incident 10 years before, involving Wapol at a Levely"; Thalassa Lucas debuts in ep 91; ep 85's cast has no Dalton, Wapol, Cobra or Vivi. The page start is UNPROVEN (finding 4).
- **Ep 256, ch 358 p.2, 4-10; eps 250 and 251 left them out: CONFIRMED.** Fandom ep 256 carries Kokoro's drink, Kalifa announcing "Cutty Flam", and the blueprints. Ep 250 goes from "run over by Puffing Tom" to "Back to the present". En-WP's ep 250 text agrees independently.
- **Ep 320, ch 358 p.3, first showing inside a recap: CONFIRMED.** Fandom ep 320: "a derelict iron ship passes. With his remaining strength, he climbs aboard"; neither ep 250 nor ep 256 has it. OPwiki's synopsis: Franky "sich anschließend zu einem Cyborg aus Schrott umbaute", then the reunion.
- **Ep 325, ch 434 p.18-19; ep 316 left them out: CONFIRMED.** Fandom ep 316 ends on the clash and "The next day"; Teach and Ace appear there only as "(fantasy)". Ep 325 opens "Ace calls out Blackbeard by referencing him as Teach". En-WP agrees independently.
- **Ep 504, ch 1 p.47-51; ep 4 left them out: CONFIRMED.** Fandom ep 4: "the ending bit showing Luffy leaving Foosha Village is snipped out in the anime adaptation until Episode 504". OPwiki ep 1 is "Kapitel 2 (S. 4-23)", so ch 1 p.1-4 is in no episode's cell.
- **Ep 176, nothing of ch 15: CONFIRMED.** Neither wiki's cell, summary or cast has Buggy, Boodle or Orange Town.
- **What the stored "15" stood for: PROBABLE, as the author guessed.** It sits between 268 and 269, where OPwiki's last page token sits in "(S. 1-7, 11-13, 15)". Fandom's field ("11-16") has no standalone 15.
- **Ep 642, ch 706 as a recap of ep 639: CONFIRMED on two sources.** Fandom ep 639: "the fighters of Block C are formally introduced for the first time in this episode". OPwiki's ep 639 synopsis: "Inzwischen werden die Kämpfer für Block C aufgerufen. Gats sagt für die Zuschauer die berühmtesten Namen an", naming Ideo, the Funk brothers, Hajrudin, Jean Ango, Ucy, Chinjao, Sai and Boo. The contrary datum is in finding 4.
- **Ep 654, ch 706 as a first-shown fragment: UNPROVEN.** Fandom alone says it is the Block D roster and first-time (note, infobox p.11, Acilia's Qref). OPwiki's p.6 is a page it also gives ep 634, which would make it re-shown. Naming the scene is honest about the page but takes fandom's side on what the fragment is.
- **A second source for eps 639 and 652:** ep 639 yes, the OPwiki synopsis above, on a page the author saved. Ep 652 no: OPwiki's synopsis has no roster at the bell, and en-WP's text is fandom's.
- **Annotation kinds:** right on all ten. The graft on ep 654 depends on the unproven first-time reading; it is weightless either way.
- **The scan flag ("22, 142, 434, 1"): benign.** The scan checks "ch N" in the summary against anchor ENDs and STARTs, and these four are never a position on any row. They are also the chapters whose "finished" state rests on list wording alone, which is how finding 2 arises.
- **Lineage at page level: two, not one.** Of the 12 cells both wikis carry, 8 differ in ways a copy would not produce (ch 142, 268, 706 on four rows, 708, 709). They share a page-count convention and match on simple rows (eps 251, 634, 639, 652). animefillerguide is downstream of them: its ep 642 cell follows fandom, its ep 176 "15" follows OPwiki.

**Not to be applied as written:**
- **All 15 `new` values verbatim:** they hold the context line, not the list.
- **Eps 2, 19, 91 and 256:** the word "flashback" lands them as scraps, and ep 2 loses ch 5 and its END.
- **Ep 642:** "re-presented" lands as adapted.
- **Eps 85, 316 and 4, the partial marks:** hold until a chapter can be closed from two page shares. They leave ch 142, 434 and 1 unfinished and make ep 86's note false.
- **Ep 250:** not without its A47 END decision.
- **Ep 176's ch 268 page list and the page numbers on eps 85 and 91:** contested by fandom's infobox. Removing 15 from ep 176 is safe.
- **Sound as written:** eps 251, 325, 504, 320 and 654, the no-repair on ep 18, and all ten annotations.

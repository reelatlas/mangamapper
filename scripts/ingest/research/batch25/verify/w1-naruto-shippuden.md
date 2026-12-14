# Verification report: batch 25 wave 1, naruto-shippuden (w1a, w1b, w1c)

The content of all three verdicts holds up on the pages, but nine rows will not land as written.
- **Sound:** all 35 anchors sit on the right chapters within one, every quote is real, and the seam, the run, the w1c splits and the lineage claim are confirmed.
- **Not sound:** mostly wording and format in w1b's `chapters_adapted`, which the repo's own derivations misread. Two END calls (eps 13, 20) and one START call (ep 24) rest on a premise the pages refute.

## 1. Rows that should not land as written, ranked by damage

**Naruto: Shippuden**

| ep | stored | verdict | verifier |
|---|---|---|---|
| 24 | mixed, no chapters | 270 [270]; list "269 (closing pages at most, sliver…), 270 (mainline from p 5 … (pp 9-11) …)" | **Does not land.** `lib/sliver.ts#sliverEnd` reads "(pp 9-11)" as a 3-page tail and derives END 269, below START 270. START 270 is also unproven: the `why` says 269 is "credited only by the 2009 lineage", but en-WP ep 24 opens "Sakura … offers her body as a puppet to be controlled by Chiyo" (ch 269 pp 12-15). The wiki's ep 23 synopsis puts the offer in ep 23. The first minutes of the episode would settle it. |
| 20 | canon, no chapters | 265 [265]; "266 (≈pp 12-14 only, a trailing fragment)"; END held "A47 + the R3 existence clause, both" | **END unproven; both grounds fail.** Existence: the verdict itself says the share "is real and first-time" (wiki ep 20: "Sasori manages to get out of the rubble, but keeps his face covered"), so the existence clause does not apply. Size: no source states "pp 12-14"; it is inferred from the chapter summary's sentence order between refs at p 11 and p 17. A council mention at p 11 suggests the council is not the chapter's opening. A47's unproven-tail convention then gives END 266. Separately, the page refs inside the 265 qualifier make the coverage walk read 265 as partial: continue 265 "partially adapted" forever, where 266 is right. |
| 23 | canon, no chapters | 269 [268]; "269 (through Sakura's offer …, pp 12-15, and the first counter-move …)" | **Internal contradiction plus phantom chapters.** The list makes 269 partial; the ep 24 annotation says "Ch 269 is adapted in full by ep 23". Nobody owns the remainder, so the walk leaves 269 never finished. The nested parentheses split the list, and `spanContributions` reads the stray segment "pp 12-15" as chapters 12-15, whole. |
| 11 | mixed, no chapters | 254 [253] | Content confirmed (TV Tokyo 231話; en-WP ep 11). **Wording trap:** "Kankurō's scrap of Sasori's cloth" matches the scrap pattern, so `sliverEnd` derives END 253 and the walk marks 254 as never adapted. |
| 13 | mixed, no chapters | 257 [256]; 258 held as "one lineage and unsized" | **Hold premise refuted.** en-WP ep 13 independently has the capture: "Itachi uses his Mangekyo Sharingan on Naruto into confronting illusions … attacking crow clones". The wiki synopsis ends on the same beat. Two legs, size unknown, so the convention gives END 258. w1c applied exactly that on ep 75. |
| 6 | mixed, no chapters | 249 [249], "FINISHED here" | Content confirmed. **Lands wrong:** "249 (remainder: …)" on a row whose START and END are both 249, after ep 5 held 249 as END only, derives continue 249 "partially adapted". The verdict's own reading is 250. |
| 27 | canon, no chapters | 275 [274]; "276 (opening panel only, sliver: the Mangekyō shown on the episode's last beat)" | END confirmed. **The 276 panel is on no page.** Ch 275's own summary ends "After preparing his Mangekyō Sharingan, Kakashi tells Naruto to start". The only witness for 276 is the 2026-12-04 field edit. The list assigns one beat to both 275 and 276. |
| 13, 16, 21 | mixed / mixed / canon, no annotations | two `rearranged` annotations each: ep 13 inside w1a ({256} and {257-260}); ep 21 inside w1b ({266} and {270}); ep 16 across w1a and w1b | **Key collision.** The annotation key is (series, episode, kind) and the upsert overwrites; one note of each pair is lost silently. |
| 4 | mixed, no chapters | 248 [246] | Anchor confirmed. Two notes: (a) the walk writes "Skips ch 247, not adapted in later ep", which is false, because 247's two shares (eps 2, 3) are both mid-list partials and no row finishes it; (b) START 246 below the episode's first scene (248) follows an author convention ("lowest chapter with first-time pages") that is not in the flags. Sean should see it. |
| 17, 18 | mixed / mixed, no chapters | 262 [261] and 263 [262]; ch 262 split by thread | Split confirmed (wiki ep 17 and 18 synopses). Neither 262 qualifier carries a part-word, so the parser reads 262 whole on both rows. |
| 76 | canon, no chapters | 322 [321]; "321 (remainder: from Kakashi's Rasengan reveal re-shown from ep 75's close …)" | Confirmed. "re-shown" in the qualifier marks the row's own START chapter as never adapted; the START position rescues it. Reword. |
| 75-79 | canon | `type_corrections`: canon, "confirmed as stored" | Not refuted, but no dispute exists on these rows. Applying it pins five T6 entries for nothing. Sean's call; I would drop it. |

Smaller points on the same rows and their neighbors:
- **Unverified chapters in lists.** w1a 12←257 and w1b 19←265, 26←275 carry a chapter whose only witness is the 2026-12-04 edit. A47's existence clause allows that, but under batch 25 the list is what the continue rule reads. Sean's call whether they stay.
- **Missing `partial` on advanced ENDs.** ep 3 (248 opening), ep 29 (277 opening) and ep 75 (321 opening) advanced on an unsized tail with no `partial` or `unverified` annotation naming it.
- **Mid-list partials never finish.** The walk also leaves 255, 259, 275 and 325 never finished for the same reason as 247. No false note results today.
- **Wording.** w1a ep 16 says 261's close "open[s] ep 17"; it closes ep 17 (TV Tokyo 237話 and the wiki synopsis both place it after the Chiyo-Kakashi talk).

## 2. Verdict line per claim

**Naruto: Shippuden**

| claim | verdict | what decides it |
|---|---|---|
| Seam 16/17 | CONFIRMED | TV Tokyo 236話 ends 「サクラは思わず一筋の涙を流す」; 237話 「『封印術・幻龍九封尽』は完成の時を迎えていた」; wiki ch 261: "Akatsuki, meanwhile, finishes extracting Shukaku … At that same moment Team Guy arrives outside". Council scene: en-WP ep 16 "the advisory council argues about Yura … the change in Kazekage position", and wiki ep 16 "the Third Kazekage … was also kidnapped", against the ch 266 summary. The files agree; no chapter from 245 to 281 falls between them or is claimed whole twice in their words. They disagree only on where the council pages sit in ch 266 (w1a "not settled", w1b "pp ~1-11"). |
| The run 245-280 | CONFIRMED | ENDs run 245 → 280 without a back-jump and every chapter is named. The only open content question is 269 (23 or 24). |
| ep 32 START 280, list "280 (closing third), 281" | CONFIRMED, one wording unproven | Wiki ep 32 opens "Deidara pops out of a hole in the ground" and "Tobi … accidentally dropping the ring into a crevice"; en-WP ep 32 "Tobi who keeps Sasori's ring"; ep 31 ends on the prayer on all three. The TV Tokyo line w1b quotes is ch 281's scene, not 280's. "Closing third" is unproven: the refs run p 16 to p 20, at least 5 pages. If it is exactly 5, A10 gives START 281. |
| ep 10 END 253 | CONFIRMED as consistent with the rules | A8 decides it: END is "the last chapter it adapts as its main content, not the numerically largest chapter it touches". Stored eps 152, 155 and 159 do the same. A4, which the author cites for the other reading, is the series-coverage rule. "Cold open" rests on the wiki synopsis order alone: en-WP places the scene mid-episode, TV Tokyo lists it last. All three put it in ep 10, and en-WP and the wiki end the episode on Chiyo's attack. |
| ep 20 END 265 | UNPROVEN | See section 1. |
| START of eps 21, 22, 25 | CONFIRMED on existence, size unproven | 21: TV Tokyo 241話 「サソリは二十年前と変わらぬ風貌」. 22: en-WP "uses an explosive tag to escape. Chiyo summons the puppet versions". 25: TV Tokyo 245話 「サクラは解毒薬の説明をする」. They follow A10's default. The same file brackets the other way on eps 20 and 24; one standard should apply. |
| w1c 321 split 75/76 | CONFIRMED | en-WP ep 75 "Kakashi shows Naruto that he too … is able to perform the Rasengan"; TV Tokyo 296話 「四代目火影にさえできなかった」. |
| w1c 322 split 76/77 | CONFIRMED | TV Tokyo 296話 「換金所に到着、そこで地陸を倒した賞金を受け取っていた」; wiki ep 76 ends "notices the presence of someone behind him and turns around"; en-WP ep 77 "ambushes Hidan". |
| w1c 325 split 78/79 | CONFIRMED | en-WP ep 78 "decapitate Hidan" and the wiki ep 78 last line. w1c's 299話 quote drops the synopsis's first sentence, 「飛段に渾身の一撃を叩き込むアスマ」, which lists the blow under ep 79. I read it as a recap clause. |
| ep 80 START 327, "327, 328" | CONFIRMED | TV Tokyo 300話 「飛段の術により瀕死の重傷を負うアスマ」; en-WP ep 80; ch 327 and 328 summaries; ep 81 is 329. Stored row is manual, START and list null, so the repair edits in place. |
| ep 79 END 326 held | CONFIRMED | Revision 1469723, 2026-12-04T19:20:49Z, Jiner455, no summary, "325, 326" → "325, 326, 327"; en-WP puts the collapse in ep 80. |
| Lineage | CONFIRMED, with corrections | See section 3. |
| Misfiled synopses | CONFIRMED, no shift | The 2007-04-19 capture already prints the deployment text under 「人柱力の涙」 and the tears text under 「出撃、カカシ班」. en-WP eps 8 and 9 agree with the content binding. 242話 reprints 241話 verbatim, and the text is ep 21's by its title beat. |
| Typing | none plainly refuted | See section 4. |

## 3. Lineage

Page histories for 41 episode pages confirm the single-lineage claim; animefillerguide and listfist match a wiki state row for row, quirks included.

Corrections to the authors' wording:
- The guides print the wiki as it stood between 2013-04-11 and 2023-05-02, not "the 2009 values": eps 2 and 3 carry LeafShinobi's 2013 values, ep 13 Snapper2's 2010 value.
- Ep 1's field was typed by Snapper2 on 2009-07-20, not Simant.
- w1a ep 3 cites "Simant 246, 247, 248"; Simant typed 247.
- w1c calls ep 74's "317, 318, 319, 320" the 2009 field; it is Jiner455's 2026-12-04 edit. The fence is unaffected.
- All Ara213 edits (2026-10-24 to 11-03) and Jiner455 edits (one 19-minute sweep on 2026-12-04) have empty summaries. Another editor undid Jiner455's ep 10 edit the same day.

**Naruto: Shippuden — what each END rests on beyond the wiki field**

| support | rows (stored → verdict END) |
|---|---|
| TV Tokyo and en-WP both carry a beat of the END chapter | mixed: 1→245, 2→247, 3→248, 4→248, 5→249, 6→249, 7→250, 8→251, 9→252, 10→253, 11→254, 12→256, 13→257, 14→259, 15→260, 16→261, 17→262, 18→263, 19→264, 24→270, 25→271. canon: 20→265, 21→267, 26→273, 29→277, 31→280, 76→322, 77→323, 79→326. Fences 32 and 80. |
| TV Tokyo plus the wiki synopsis; en-WP places the beat an episode later | canon: 23→269 |
| en-WP plus the wiki synopsis; TV Tokyo stops short, is silent or is misprinted | canon: 22→268, 27→275, 30→278, 75→321, 78→325. Sub-claims: 16's ch 266 council, 13's ch 258 beat, 32's START 280. |
| The wiki field alone (correctly not adopted as an END) | 12←257, 13←259, 14←257, 19←265, 26←275, 27←276, 79←327 |

No anchor rests on the field lineage alone. The standing caveat is on the chapter side: every beat-to-chapter assignment rests on the wiki's per-chapter summaries and page refs, and nobody, me included, read a manga page.

## 4. Typing

No stored type in the three files is plainly refuted. The synopses carry no minute sizing, so they cannot settle mixed against canon. Mixed rows 11, 14, 15 and 18 show no original plot in any synopsis; canon rows 21 (Ebizō's tale) and 77 (the Climbing Silver flashback) carry a visible studio-made block. w1a's request for a separate typing pass is right.

## 5. What stands behind this

- **Fetched by me:**
  - 41 wiki page histories (pulled twice, identical);
  - 41 current episode pages and 52 chapter pages;
  - six character pages and two arc pages;
  - four archived TV Tokyo captures;
  - en-WP seasons 1 and 4.
- **Quotes:** 95 Japanese and 138 English quoted fragments grepped against those bytes. All are present except two paraphrases and one dash glyph.
- **Mechanical:** the repo's `sliverStart`, `sliverEnd` and coverage walk run read-only over stored rows plus the delivered anchors; stored types, dates and anchors read from the database. All stored air dates match TV Tokyo. No anchor is proposed on filler row 28. No repo file was changed.
- **Not read back:** the remaining character and technique pages (taken from the authors' copies), ep 33's synopsis, any manga page. MangaPlus was not touched.
- **One slip of mine:** my first history pull used a browser-style client string. The hook stopped the next call; I repeated the pull under a plain client name and the two agree on every page.

Scratch folder: /private/tmp/claude-501/s/529431028730/scratchpad/b25/verify-ns/ (walk.out and sim.ts hold the derivation runs; hist2/ the page histories).

**Do not apply as written:** w1b eps 20, 23 and 24 (ENDs, lists and the 23/24 ownership of ch 269); the `chapters_adapted` wording of w1a eps 6 and 11, w1b ep 27 and w1c ep 76; w1a ep 13's END until Sean rules 257 or 258; the three colliding `rearranged` annotations on eps 13, 16 and 21; and w1c's canon `type_corrections`. Everything else can go to Sean's ruling as delivered.

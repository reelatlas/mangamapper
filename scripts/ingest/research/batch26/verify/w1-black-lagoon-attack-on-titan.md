<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as first written -->

# Batch 26 wave 1: verification of black-lagoon and attack-on-titan

Both verdicts mostly hold. The quotes are on the pages and the readings follow the sentences. I found no summary-against-rows contradiction in either file. The findings are one over-claimed confidence, one sentence that leaves out something its own finding states, and a few smaller gaps.

Every cited URL was re-fetched with a plain descriptive client name, and each quote was matched against the returned bytes. Wiki markup was stripped before matching, so a bracketed link around a name does not count as a mismatch.

## black-lagoon

Stored for both rows: canon, "rearranged" note on 2-4. Ep 9 stored 3-4 (parts 2-3 split), START 3, END 4. Ep 10 stored 3-4, START 3, END 4.

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 9 | ch 3 up to the knife in the trunk (`lagooncompany` Rasta_Blasta_Part_2; Maid_to_Kill) | holds | Both quotes found. The Part 2 text runs shootout, grenades, trunk knife, Dutch's shots, roof, dead end. The Maid to Kill page ends on "Roberta latches onto the back with a trench knife". Its differences section has the quoted line "latches onto Benny's car … as soon she leaves the bar in the manga". |
| 9 | ch 4 is one scene (Balalaika mobilizing), pulled forward (Part 3 page; en-WP; blacklagoon.jp story1-9) | holds in part | All three quotes are found (the Japanese line is on story1-9, the WP line in the ep 9 summary). Maid to Kill's plot carries Balalaika telling Boris to assure Bao about "the insurance" and ordering her men out, which matches the Part 3 text. Neither WP nor the licensor names ch 4, so the chapter side rests on the one wiki. |
| 9 | Part 3 `shows` says "the wiki's chapter page lists ep 10 alone" | holds in part | True of the Part 3 infobox. The same wiki's Maid to Kill infobox lists Part 2 and Part 3 for ep 9, and The Unstoppable Chambermaid lists both too. The verdict leaves this internal split in the wiki unmentioned. It is the best evidence for ep 9 touching ch 4, and it is also one lineage. |
| 9 | `sentence_after` "3 (up to Roberta's knife in the car's trunk), 4 (Balalaika's mobilization scene, pulled forward)" | holds | Every phrase maps to a quote. "Pulled forward" is supported: ch 4 puts the scene after the crash, ep 9 puts it before the chase ends. |
| 9 | reading: ch 3 partially_adapted, ch 4 moved_scene | holds | "Up to" makes ch 3 partial. No source gives the scene's size, so the size ruling makes it a moved_scene. "Pulled forward" is a moved word. I would not set either row differently. |
| 9 | confidence medium | holds | One chapter-content lineage. The episode-side match is made against WP and the licensor, which are independent. This is what the protocol allows. |
| 9 | repair: ep 9 end_chapter 4 → 3 | holds | Old = 4 matches the context. The only ch 4 material is a moved scene, so END 3 follows. It is the only repair, and ep 10 START 3 does not conflict with it. |
| 10 | `sentence_after` "3 (rest: Dutch fires, Roberta on the roof, the dead end), 4 (the rest, from the crash into the container)" | holds | The Chambermaid page opens "Dodging his initial shots, Roberta flips herself onto the car roof". The Part 3 text opens on the crash. The WP line "forces Benny to crash the car" and the Japanese line (crash into the container pile) are both found on their pages. |
| 10 | reading: ch 3 and ch 4 both partially_adapted; START 3 and END 4 stand | holds | "Rest" gives partially_adapted. A note on another episode that names this one counts, and the ep 9 note does. |
| 10 | confidence medium | holds | Same basis as ep 9. |

The two ep 9 and ep 10 sentences do not overlap. Ch 3 splits at the knife, and ch 4's Balalaika scene is ep 9's only.

## attack-on-titan

Stored: ep 72 canon, "110-112", START 111, END 112, no notes. Ep 71 canon, "110-111". Ep 89 canon, "135-139 + vol-34 extended-ending pages", START 135, END 139, graft note.

| ep | claim checked | verdict | why, with the page |
|---|---|---|---|
| 72 | ch 110 opens with the Zeke–Levi scene (Counterfeit page) | holds | Quote found. The Counterfeit infobox lists Guides and Children of the Forest (ep 71 and ep 72). |
| 72 | ep 72 opens on that scene (en-WP season 4) | holds | Quote found in the ep 72 ShortSummary. The ep 71 summary begins "Armin is with Annie's crystal" and ends at the restaurant arrival. |
| 72 | ep 71 has no Zeke–Levi scene (fandom Guides) | holds | I checked the Guides summary myself. "Levi" appears only in Hange's line about who knows Zeke's location, and there is no camp scene. The verdict cites only WP for this and leaves the fandom page out. |
| 72 | ep 72's own summary opens on ch 110 (fandom Children of the Forest, Episode) | holds | Quote found. Its Manga chapters field is Counterfeit, Children of the Forest, Ignorance. |
| 72 | ep 71 ends at the restaurant arrival, mid-ch 111 (fandom Guides; Children of the Forest, Chapter) | holds | Both quotes found. The chapter page runs Nile's meeting, Pixis, Kiyomi, the Survey Corps outside, then the restaurant. |
| 72 | ch 112 is split at "Eren wants to talk" (Ignorance; en-WP ep 72 and ep 73) | holds in part | The Ignorance quote is found. WP ep 72 ends "Eren meets with Mikasa, Armin and Gabi and states that he wants to talk". WP ep 73 opens at the round-table. |
| 72 | `sentence_after` "112 (first half)" against the `finding` ("plus 112's Levi-hears-of-Zackly scene") | does not hold | The finding names a piece the sentence leaves out. On the Ignorance page, Levi learning of Zackly's death and Pixis's plan is the last scene of ch 112, not the first half. The ep 72 summary on both wikis carries it (fandom: a soldier interrupts the Zeke–Levi talk with the news; WP: "Meanwhile, Levi receives word"). The extent is unaffected, since ch 112 is partial either way. What the sentence says is wrong, though. See send-back 1. |
| 72 | `sentence_after` "111 (from the restaurant dinner on)" | holds in part | The fandom ep 72 page opens the restaurant with the Braus family being welcomed and seated. That overlaps ep 71's last beat, the arrival. "Dinner on" understates the overlap slightly, and the extent is the same. |
| 72 | `sentence_after` "110 (opening scene, relocated: …)", row moved_scene | holds in part | "Relocated" is the author's word, not a source's. Under the brief, a chapter just before START is partially_adapted. The size ruling gives a moved_scene when the size is unknown. Both mean "not seen", so I would not reject it, but the row is a choice between two rules and it should say so in its remark. |
| 72 | confidence medium | holds | Chapter side is the one fandom lineage, episode side is WP. This is within the protocol. |
| 72 | repair: ep 71 chapters_adapted "110-111" → "110 (bulk; its opening scene is in ep 72), 111 (first part, to the arrival at the restaurant)" | holds in part | Old matches the context. The WP and fandom chapter quotes are found. "Bulk" has no page count behind it. Under the size ruling it is a size word, so it will set ch 110 to partially_adapted on unproven grounds. "A scene" would be what the sources show. |
| 89 | vol-34 pages sit inside ch 139 (fandom Toward the Tree, Chapter) | holds | Quote found once markup is stripped (the source has `{{w|…}}` and italics). |
| 89 | about eight pages added in the last volume (comicbook.com 2021-05-11) | holds | Found. It is a fan-account relay and says nothing about ch 139 specifically. |
| 89 | vol 34 lists 135-139 only (en-WP chapters) | holds | The ChapterList for vol 34 starts at 135 and has five entries. The "added epilogue" wording in `shows` is the author's. WP's summary does not say any of it was added. |
| 89 | Special 2 animates the epilogue (fandom THE_FINAL_CHAPTERS_Special_2) | holds | Quote found. The page also has the Mikasa–Ymir scene, so ch 139 "complete" is supported. |
| 89 | comicbook 2023-11-08 | holds | Quote found. As the verdict says, it does not mention vol 34. |
| 89 | en-WP raw comment "Do not add the concurrent / post-credits epilogue…" | holds in part | Found verbatim. It is an editor's page note about the episodic version, and it is weak support. The verdict reads it as meaning the epilogue is in the broadcast special. |
| 89 | `confidence: high` | does not hold | The two sources that tie ep 89 to the vol-34 pages are the same fandom wiki (chapter page and Special 2 page). The independent pages are partial. comicbook 2021 does not place the pages in ch 139. comicbook 2023 does not mention vol 34. WP does not mark anything as "added". Medium is what the protocol allows, since the author matched the two kinds of page. |
| 89 | `sentence_after` "135-138, 139 (complete, tankōbon version with its added pages)" | holds in part | The reading follows the sentence: "complete" makes ch 139 whole and 135-138 are a plain span. The fandom Manga chapters field lists 135-139 for the special. No quote is cited for 135-138 being adapted whole. That is the stored value standing, not a gap the verdict created. |
| 89 | remark: Special 2 opens with a re-show of ch 134's end, left out | holds in part | The fandom field lists "In the Depths of Despair", which is ch 134 per WP vol 33, and the summary opens on the flying-boat jump. No quote is cited in `sources`, and ep 88 already ends on 134. Reasonable, but unsourced in the file. |
| 89 | `flags_for_sean` (reword the graft note) | holds in part | The protocol limits `flags_for_sean` to a wrong episode type. This one is a note rewording, so it is outside what the protocol allows. |

## What I would send back to the author

1. **Ep 72 `sentence_after`.** The finding says ep 72 includes the Levi-hears-of-Zackly scene from ch 112's end. The sentence says only "112 (first half)". Either add the scene to the sentence (for example "112 (first half; plus the closing Levi scene)"), which makes it a mixed read, or drop it from the finding. As it stands the two disagree.
2. **Ep 71 repair.** Replace "bulk" with wording the pages prove, such as "110 (all but its opening scene)". Add the fandom Guides page to the repair's sources, since it also has no Zeke–Levi scene.
3. **Ep 89 confidence.** Lower it to medium. The vol-34-to-ep-89 tie is one wiki lineage plus the author's match, which does not meet the high bar of two independent lineages.
4. **Ep 89 sources.**
   - Remove the "added epilogue" gloss from the WP chapters `shows`.
   - Either cite a quote for the ch 134 reprise or soften the remark.
   - Move the graft-note flag out of `flags_for_sean`, or say it is outside the protocol's scope.
5. **Ep 72 ch 110 row.** Say in the remark that "relocated" is the author's word. Also say that the row is a moved_scene because the size is unknown, and that a chapter adjacent to START could read as partially_adapted.
6. **Black Lagoon part-3 `shows`.** State that the same wiki's two episode pages list Part 3 for both ep 9 and ep 10, while the chapter page lists only ep 10. That is the actual evidence for ep 9 touching ch 4.

## Pages that refused

- `https://lagooncompany.fandom.com/robots.txt` served a Cloudflare "Just a moment" page. I was on `https://www.blacklagoon.jp/story1-10.html` just before. I did not retry it another way.
- I read none of `lagooncompany.fandom.com` through that route. Every cited `api.php?action=parse` page on that host returned 200 with the quoted text, so no fact rests on a page that refused.
- The author's own `could_not_reach` entry names `blacklagoon.fandom.com/robots.txt`, which I did not fetch.
- No other cited page refused.

## Not checked

- Page counts: no source gives the size of ch 110's opening scene, ch 4's Balalaika scene or ch 3's closing share, so the moved_scene and "rest" readings rest on words, not pages.
- I did not run `hold.py`.
- I did not verify the ep 89 volume-34 page count (about eight) against a print source. Only the two comicbook articles were read.

I used about 21 tool calls, under the 60 budget.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/black-lagoon.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/attack-on-titan.json`

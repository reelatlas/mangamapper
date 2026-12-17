**Holds with fixes.** The chapter placement (254 = 慈悲深き幼心, grave scene from p.10 to p.22) stands on the pages I read. The sentence's "printed" wording and the numbering claim need an edition fix, and four other wording and run-sheet points follow.

## Fetch note
- **Weeb Central:** every request went through `wcget.py` (list `fist-regenesis-9-verify`), which read the host robots files itself. I fetched the series' `full-chapter-list` once, and `--images` for 4 chapters: scan 258, 259, 260 and 254. 12 page images were fetched, under the 20-image limit.
- **Other hosts:** plain client name `mangamapper-research/1.0`, robots file first and alone each time.

| host | robots | requests |
|---|---|---|
| mangahot.jp | `User-agent: *` / `Disallow:` empty (Bytespider only barred) | 1 page |
| ja.wikipedia.org | no Anthropic agent (grep empty) | wikitext through the API |
| souten-regenesis.com | no robots file (the HTML home page came back) | 1 page |
| thetvdb.com | `/api/` and a few edit paths barred; `/series/` open | 2 pages (ep 9 and ep 8) |
| catalog.coamix.co.jp | `Disallow:` empty | 1 page (no chapter list on it) |
| hokuto-no-ken.jp | `/wp/wp-admin/` only | robots only |
| comic-zenon.com | GigaViewer reader; not read | one robots probe |

- **Zenon probe:** I called `comic-zenon.com/robots.txt` (it returned a 404 page). That is a GigaViewer host and should not have been touched. Nothing from it was used. Zenon facts below come from web-search result titles only.
- **Web search:** I ran four searches to look for a bookseller's contents. None found one.

**Images read (all deleted, pages folder empty):**

| file | scan page | what it showed |
|---|---|---|
| 0259-002 | 259 p.2 | splash titled "Chapter 259: The Merciful Heart of the Child!!" |
| 0259-003 | 259 p.3 | two-page spread: ship at sea, Kenshiro's group on deck, "Won't be long before we're back in Shanghai" |
| 0259-009 | 259 p.9 | folio 134; the port; "Ye told me … about your mother … all of it" |
| 0259-010 | 259 p.10 | top third: "…take us straight to Erika!"; then the cemetery establishing panels and two figures at a grave |
| 0259-015 | 259 p.15 | folio 140; Yasaka holds out a pistol at the grave |
| 0259-019 | 259 p.19 | folio 144; "very secret and sacred treasure", Ten Lost Tribes, Hitler, "The magatama jewel" |
| 0259-022 | 259 p.22 | folio 147; wordless cemetery view |
| 0254-002 | 254 p.2 | splash titled "Chapter 254: Integrity of Seito!!" |
| 0258-002 | 258 p.2 | wordless vignette (temple); not the title page |
| 0258-003 | 258 p.3 | splash titled "Chapter 258: Conversation Under the Cherry Blossoms!!" |
| 0260-002 | 260 p.2 | wordless vignette (magatama) |
| 0260-003 | 260 p.3 | splash titled "Chapter 260: The 62nd Successor of Hokuto Shinken!!" |

## Points

1. **MUST FIX: wording of the numbering claim. The offset of five holds, but the verdict calls the numbers "printed" and only one Coamix list supports them.**
   - **Offset at the scan:** it is five at all four title pages I read.

     | scan title page | Coamix index (mangahot.jp) |
     |---|---|
     | 254 "Integrity of Seito" | 249 西斗のけじめ |
     | 258 "Conversation Under the Cherry Blossoms" | 253 桜下の語らい |
     | 259 "Merciful Heart of the Child" | 254 慈悲深き幼心 |
     | 260 "62nd Successor" | 255 第62代北斗神拳伝承者 |

   - **Your own question:** the context's rulings (N35, T6, R24) all cite Coamix's digital index. The note's 233, 246 and 251 are that index's numbers too. So our stored 254 is the mangahot 254 慈悲深き幼心, and the sentence is not off by any count.
   - **Two Coamix lists disagree:** Coamix's own Zenon reader numbers the same chapters one lower. Search-result titles show Zenon 244 北斗の魂 (mangahot 245), 245 北斗の末裔 (mangahot 246), 250 勾玉の思い (mangahot 251), 252 桜下の語らい (mangahot 253), and a Zenon 186 page listing 慈悲深き幼心 as 253 and 第62代 as 254. By that list the scan's offset is six, and Zenon has 254 chapters, not 255.
   - **ja-WP agrees with Zenon:** ja-WP's `<ref>原作22巻245話</ref>` sits on the sentence about Yasaka learning he has Hokuto blood, which is mangahot's 246. The two Coamix lists also give different titles at 57, 186, 214 and 224, so they differ by more than one in places.
   - **What I could not do:** I could not read Zenon (GigaViewer, barred to agents), and no bookseller's volume 22 contents turned up. The "two places that do not copy each other" are therefore not both met. The scan's titles are an independent check of the titles, not of the numbers.
   - **Change:**
     - Replace every "printed ch 254" and "printed N-5" with "Coamix digital index (mangahot) 254", and say the scan runs five above that index.
     - Add a `flags_for_sean` line: "Coamix's Zenon reader numbers the same chapters one lower (慈悲深き幼心 = 253; search-result titles, not read) and ja-WP's 22巻245話 fits that count. Our stored numbers follow the mangahot index (N35). Edition choice is Sean's."
     - Add the could_not_reach entry in point 6.
     - The stored 254 itself needs no repair under N35.

2. **SHOULD FIX: pages (item 2), the claims hold.**
   - **Where the cemetery begins:** p.10 is earned, but the page is mixed. Its top third is the port dialogue ("take us straight to Erika"), and the cemetery panels and the two figures at the grave fill the lower two-thirds. Change "p.10, the lower half" to "lower two-thirds". The page before (p.9, folio 134) is wholly the port, so "from p.10" is earned.
   - **Folio arithmetic:** scan p.2 is the splash (ch p.1) and scan p.3 is a spread (ch pp.2-3), so scan p ≥ 4 equals chapter p. Folios 134, 140, 144 and 147 sit at chapter pp.9, 15, 19 and 22, so chapter p = folio − 125. Chapter p.10 is vol p.135, the last page is vol p.147, and the title page is vol p.126. All of that checks.
   - **Pistol, magatama history, last page:** p.15 (pistol), p.19 (Ten Lost Tribes, Hitler) and p.22 (wordless cemetery) all match the quotes.
   - **File count:** "12 of the 22 files read" is inconsistent. The scan has 23 files. The listed read pages (2, 3, 7, 9, 10, 11, 15, 17, 19, 20, 21, 22, 23) are 13, and the 9 listed as unread plus p.1 account for the rest. Change it in `shows` and in the flag line to "13 of the scan's 23 files read".
   - **Not re-read:** I did not re-read pp.11, 17, 20 and 21, or scan 257.

3. **SHOULD FIX: episode side (item 3). Quotes verified, but absence is stated as a finding.**
   - **Licensor and TVDB quotes:** both match their pages. The licensor's 第9話 赦す者 text is present, and TVDB (Season 2, Episode 9, aired 2018-05-28) matches.
   - **ja-WP quote:** it is two passages of the character entry joined with " : ", and it keeps a `<ref>` marker. Mark the join with an ellipsis.
   - **Absence wording:** the row note and flag say pp.1-9 are "placed in ep 9 by no episode source and in no other episode by any sentence". The protocol bars absence as a finding. Change to "not established by any episode source read."
   - **Episode context for pp.1-9:** the licensor's opening sentence puts Kenshiro, the Ye father and daughter, and Yasaka together just before the grave, which is the same group as scan p.9. TVDB also has "At the port, …". That port scene is Tian Xue-Fang and the army, not the chapter's arrival.
   - **Consequence for "from p.10":** `pages_from: 10` therefore rests on the episode side being silent, not on evidence. State this in the remark.
   - **Ep 8's TVDB page:** "Yasaka also wants to apologise to Erika … they return together." That supports the author's inference that the scan's "Chapter 257" request scene is ep 8's, and the verdict could cite it.
   - **One-row shape:** one row on 254 is the right shape on what is shown. I found no source tying ep 9 to 252, 253 or 255.
   - **"The chapter gives the scene, not the words":** this is what the sources show. The scan has the Temple, Ten Lost Tribes and Hitler. TVDB has the Nahash, the Book of Hope and the Germans.

4. **SHOULD FIX: calibration.**
   - The verdict says calibration was "not possible: this series has none".
   - The protocol asks that the site be read for one chapter of "a list this catalog already holds at high confidence", and it does not say the same series.
   - The context shows only this one ask, so I cannot confirm what the catalog holds.
   - Change `finding` to "not calibrated" and add a flag that the calibration step was not met. Either read one chapter of a high-confidence list from another series on Weeb Central, or keep the flag.
   - The three-title match is a within-list check, not a calibration, and the verdict should not word it as one.

5. **NOTE: the rest of item 4.**
   - **Confidence and flag:** medium is right, and the "fan scan only" flag is present. The hold check prints `ok ... ep 9`.
   - **Size ruling:** 13 of 22 pages is more than five, so `partially_adapted` is right.
   - **START and END:** 254 and 254 stand under N35's numbering.
   - **Anchors:** no filler, anchor or `anime-only-canon` problem. The type stays mixed, per the T6 ruling.
   - **Label:** the sentence's "the episode's other half" misplaces the order. In both episode sources the burn marks come first and the Nahash attack last, with the grave in the middle. T6 says "first half adapts". Change "other half" to "the rest of the episode".

6. **SHOULD FIX: `could_not_reach`.**
   - **Entry 1 (Fandom):** the `before` is mangahot, but the refusal is `hokuto.fandom.com/robots.txt`, and the entry says nothing was used. It is not a page a person would open for a stated check, so drop it or turn it into a `flags_for_sean` line.
   - **Entries 2 and 3:** these name the works index "→ ch 254 in the app" with "Sean's browser or the app". The protocol wants a page address and "needs: Sean's browser". Use the Zenon reader.
     - Start from `https://comic-zenon.com/episode/2550912964933788375` (Zenon's 252 桜下の語らい, mangahot 253).
     - Go to the next episode, titled 慈悲深き幼心 (Zenon 253).
     - Page 10 of the chapter should open the cemetery; chapter p.19 should show the magatama history.
     - The same page settles point 1's numbering question.
   - **Entry 4 (scan 257 / ch 252):** this is conditional. Point it at `comic-zenon.com/episode/2550912964933788364` (Zenon 250 勾玉の思い) and the chapters after it, with the one thing to look for being Yasaka's request to see Erika.

7. **NOTE: sentence shape.** `sentence_after` is much longer than the protocol's `254 (p.10-22)`, but it matches the stored sentence's long style and passes the hold check. If you shorten it, "254 (p.10-22: Erika at Fei Yan's grave, Yasaka's pistol, the magatama's history, Erika's mercy; …)" is equivalent. Keep the vol 22 page numbers only if the numbering edition is named (point 1).

Every image file I downloaded is deleted, and the pages folder is empty (`/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/fist-regenesis-9-verify/pages`). I wrote nothing in the repo. The repo's `git status` already showed unrelated modified files before my read.

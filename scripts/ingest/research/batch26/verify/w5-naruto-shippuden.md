<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdict as it stood after call 40 -->

# Second read: naruto-shippuden (batch 26, wave 5)

Files: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/naruto-shippuden.json`, and its context in the session scratchpad.

## Fetch note

Every request went out as `curl` under the descriptive client name `claude-code-fetch/1.0`, one at a time, 3 to 5 seconds apart. About 40 tool calls in all.

| host | robots | what came |
|---|---|---|
| `web.archive.org` | Read first and alone. The first call printed nothing. The repeat returned HTTP 404, so there is no robots file and nothing is barred. | All nine captures I asked for came down with HTTP 200 (the 206 and 455 pages, plus ep 205 and ep 204, which the verdict does not cite). The first request of the session and one ep-204 attempt failed with curl error 7 or HTTP 000, a connection failure rather than a refusal. The same request went through on retry, nothing changed. |
| `naruto.fandom.com` (live) | `/robots.txt` returned HTTP 403 with a Cloudflare "Just a moment..." challenge. I did not answer it. | No page read live. The verdict's `could_not_reach` for this host is true. The live robots file cannot be read, so the archive clause applies. |
| `en.wikipedia.org`, `it.wikipedia.org`, `ja.wikipedia.org` | Not fetched. All three are MediaWiki API reads, HTTP 200. | None refused. |
| `www.viz.com` | Fetched alone first. It disallows `/manga/`, not `/manga-books/`. | Both product pages HTTP 200. |

Not re-fetched: `tv-tokyo.co.jp`, `animefillerguide.com`, `s-manga.net`, `j-books.shueisha.co.jp` and `shueisha.co.jp`. The verdict says it was refused there, and nothing from them is used.

Beyond the cited pages I read three more, and none contradicts the verdict.
- The archive's ep 205 page and ep 204 page.
- The ja-WP 疾風伝 article (`NARUTO_-ナルト-_疾風伝`).

`hold.py` on the verdict: 2 ok, 0 failed. It passes the sentences against the readings only; it does not check truth.

---

## Ep 206 (stored: canon, writer afg, START 470, END 470)

Every quote was grepped in the fetched bytes (the archive captures read raw) and is on its page word for word. The ones I checked:
- ch 468: "Naruto's training with senjutsu is interrupted ... They are interrupted by the arrival of Kisame."
- ch 469: "Kisame and Killer B begin to fight ... Fū Yamanaka."
- ch 470: "Sakura leaves without another word ... before any of the attacks can connect."
- ep 206: "Unbeknownst to Sakura ..." and "Meanwhile, Killer B attempts to train in enka with Sabu ... crashed by Kisame".
- ep 207: the Mind Puppet Switch sentence. It is there, with "Fū" spelled as the verdict has it.
- en-WP season 10: both quotes.
- it-WP: the 469 and 470 titles.

The infobox claims also hold:
- ch 468 anime field: "#205, #206".
- ch 469 anime field: "#206".
- ch 470 anime field: "#204, #206".
- ep 206 manga field: 468, 469, 470.
- ep 206 debuts: Headbutt and Yosaku Cut.
- ep 207 manga field: 471, 472, 473.

The `lineage` labels are true: an archive of one host, one lineage, with captured dates matching the URL timestamps. The summary, findings, sentence, rows and repair agree with each other. START 470→468 matches `sentence_after` and the rows.

1. **SHOULD FIX. The ask's own premise about ep 204 is not answered, only waved at.**
   - The ask says ep 204's words "graft a 470 beat forward". Ep 204's stored sentence names it "the Sabu/enka beat". The verdict's own reading puts the Sabu lesson in ch 468's closing scene and in ep 206. Narutopedia's ch 470 summary has no Sabu or enka beat at all.
   - Narutopedia's ep 204 page does list ch 470 in its manga field. Its synopsis shows only B telling the Eight-Tails of his enka plan, which is stored as ch 419.
   - The finding says "ep 204's ch-470 piece is the graft ruling A43 already records". That does not follow. A43 records the label, and the label looks mis-numbered, or the beat is unidentified.
   - Fix: add one line to `flags_for_sean`: "ep 204 (not asked): stored '470 (grafted forward: the Sabu/enka beat)'. Narutopedia's ch 470 summary has no Sabu beat, and its ch 468 summary does. Ep 204's page lists 470 but the synopsis does not name a 470 beat." Reword the finding clause so it does not claim the graft is "already recorded" as the same thing.

2. **SHOULD FIX. Ch 470 `whole` rests on one wiki lineage matched beat by beat, not on a quote that sizes the chapter.**
   - Ch 470's page lists ep 204 as well as ep 206. The verdict never opened ep 204's page to see how much of 470 is there, though it opened ep 205's and ep 207's field in its flags.
   - Under "whole needs a quote about the whole chapter", the honest wording is that the chapter summary and ep 206's synopsis agree beat for beat. That is what the `remark` says, and it is fine at medium.
   - Fix: say in `finding`, not only in `remark`, that "whole" is the matched-summary reading. Say that ep 204's page also lists 470 and was not opened.

3. **SHOULD FIX. The Ao/Fu claim should disclose that the wiki's own fields point the other way.**
   - Narutopedia's ch 469 page lists ep 206 only, and ep 207's manga field omits 469. The "trap is in ep 207" claim is the verdict's event match, not a field.
   - The match is good. Ep 207's synopsis opens on Fū trapping Ao. The Mind Puppet Switch debut sits on both the ch-469 page and the ep-207 page, and not on ep 206's. Ep 206's synopsis has no Ao or Fū.
   - Fix: add one clause to the finding, "by matching the ch-469 summary and the debut to ep 207's synopsis; the wiki's fields list 469 under 206 only".
   - The sentence now carries "ep 207" inside a chapters sentence. The hold passes, but the brief's reader may parse "207" as a chapter number. Consider "its Ao/Fu trap is the next episode's".

4. **NOTE. Ep 205 is absent from the context** (`before` jumps from 204 to 203), so I cannot test monotonicity of the START repair against ep 205's END. The verdict says so. The repair itself is sound and forced by the ask. A10 does count a leading partial unless it is five pages or fewer with evidence, and nothing sizes this one.

5. **NOTE. The 468 evidence is one chapter lineage.** The archived chapter page and ep page are one lineage, and en-WP shows events only. `confidence: medium` is the correct level.

**Ep 206: can go to Sean as it stands.** Points 1 to 3 are wording and flags, not wrong values.

---

## Ep 455 (stored: mixed, writer manual, START 678, END 678)

Quotes confirmed on the fetched pages:
- Archive of `My_Will_Is` (ch 678): "The dreamscape ... confirming Black Zetsu's suspicions" and "Sakura tries to find out...". The anime field reads #429, #450, #451, #455, #458. The verdict names only 451, 455 and 458.
- Archive of `Moonlit_Night` (ep 455): "Team 7 continues to wait ... Itachi's memories." The "Book of Dark Night" trivia is also there.
- en-WP season 20: the 451 summary, the 458 summary ("the light of the Infinite Tsukuyomi fades and Sasuke dispels his Susanoo") and the 455 Shisui sentence.
- Viz Vol. 2 blurb and Vol. 1 blurb: both verbatim.
- ja-WP 暗夜篇 entry: verbatim.

6. **MUST FIX. "sliver" and "ch 678 is a sliver here" rest on absence and on episode summaries.**
   - Nothing quoted sizes ep 455's share of ch 678. The ch 678 page only lists #455. The ep 455 synopsis opens with two sentences about Team 7 waiting.
   - "Ep 455 carries only the chapter's situation as a frame" is a conclusion from what the synopsis does not contain. The protocol says "a quote shows what is in it, never what is absent", and a part word that rests only on an episode summary is struck. The stored sentence said "frame cutback only", which was not a scrap word. "Sliver" is new, and it is what turns the reading into `few_pages` and drives the T28 flag.
   - What is shown: the beat is "Team 7 waiting under Susanoo for the light to subside". Matched events place the chapter's own beats in eps 451 and 458, with the ch 678 page's summary on one side and the en-WP summaries on the other. The size is not shown.
   - Fix to `sentence_after` and `reading.sentence`: `678 (scene: Team 7 waiting under Susanoo for the Infinite Tsukuyomi's light to subside; the chapter's own beats are in the neighboring episodes) + Itachi Shinden novel v2 (the massacre night: Shisui's eye, the coup, Tobi's help)`. That drops the episode numbers; see point 7.
   - The row becomes `moved_scene`, by the size ruling for a piece whose size nothing tells and by brief rule 3. `few_pages` goes.
   - In `finding`, replace "a sliver" with "a frame scene whose size no page gives". In the answer, say that the "part or scrap" half is not settled beyond that. In `flags_for_sean`, change "makes its ch-678 tie a sliver of frame" to the same wording. The T28 route ("filler + side_source + graft") can stay as Sean's to re-rule, but not on a claimed sliver.

7. **SHOULD FIX. The new sentence puts episode numbers where chapter numbers live.**
   - "the chapter's beats are eps 451 and 458's" adds bare 451 and 458. Those are also real manga chapters (451 to 458 sit in Part II).
   - `left_out` lists 458 but not 451, so the reading is inconsistent with its own sentence. It also lists "7" from "Team 7", which was already in the stored sentence.
   - The wording in point 6 removes the numbers, and `left_out` then needs only the "Team 7" entry.

8. **SHOULD FIX. The v2 answer is an event match, and the `shows` text overreaches.**
   - The ep→novel link is one Narutopedia lineage: the arc field "Itachi Shinden Book: Light and Darkness" plus the Izumi trivia. That trivia says the episode contradicts the novel's Dark Night text ("However, in Itachi Shinden: Book of Dark Night, Itachi kills Izumi himself"). It shows divergence, not adaptation.
   - The v2 pick holds on event matching: ep 455's Anbu entry, Shisui's death and the massacre night against Viz's Vol. 2 blurb, and 暗夜篇 as the Anbu-years book per ja-WP. Say so in `finding`, as the protocol asks for medium.
   - The `shows` and the finding give "Vol. 2 (Midnight)" and "Vol. 1 (Daylight)". Neither word is on the cited Viz pages (titles read "Itachi's Story, Vol. 2" and "Vol. 1"). Drop the subtitles, or cite a page that carries them.
   - Source 3's `shows` says "ep 455's whole manga share is this frame". The page lists chapter #678 and shows two sentences, with no size. Reword to "ep 455's manga field lists only ch 678".

9. **NOTE. The `remark`'s ja-WP claim is true but uncited.**
   - "ja-WP says the anime's Itachi arc follows the novels only at its opening and ending" is on the ja-WP 疾風伝 article, not on the cited NARUTO article. It reads: 「イタチ真伝篇 光と闇」もノベライズ版に準じたストーリーではあるが、こちらはストーリー序盤と結末部分を除いてほぼオリジナルの展開.
   - It is a caution against the novel row's `whole`. The verdict already says "whole" is the sentence's reading. Add the 疾風伝 URL as a source, or cut the claim.
   - The same article's episode table puts ep 455 in the second DVD set (「光と闇2」, eps 455 to 458). That is anime DVD volumes, not novel volumes. It agrees with v2 but is not evidence of it, and it may be where stored "v1" and "v2" came from.

10. **NOTE. What the verdict should also have flagged.**
    - Eps 452 to 454 and 456 to 457 carry the novel with no volume written, in the ruling and in the context. The v1/v2 break sits somewhere between 451 and 458. One line to Sean would do: "the same gap on eps 452 to 454 and 456 to 457".
    - Rulings: T26 and T6 keep ep 455 "mixed (disputed ch-678 frame)", and C1 holds 451's continue at 678. The verdict flags the tension and does not re-decide it, which is right. No ruling is contradicted.
    - The novel row names its work and volume and has `chapter: null`, so no novel chapter is counted as a manga chapter. That is correct.

**Ep 455: can go after the MUST FIX point (6).** Point 7 is cheap and should go in at the same time. The volume answer (v2, medium) stands.

---

Findings are in this message only, as asked. The session saves it as `verify/w5-naruto-shippuden.md`.

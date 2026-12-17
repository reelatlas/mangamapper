<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the first two lists settled on a scan site's pages -->

# Second read of batch 26: orange ep 13 and we-never-learn-bokuben ep 15

Both verdicts hold up on the page facts: every scan quote I checked is on the page, at the scan page number given. What does not hold is `whole`, the calibration, the sentence wording in orange, and some run-sheet entries.

## orange (list: episode 13)

**Fetch note**
- Weeb Central robots file, fetched first and alone: 200, `User-agent: *`, `Crawl-delay: 10`, no disallow, no Anthropic agent named. Official.lowee.us robots file, fetched alone 32 s later: the same text.
- Client name `research-verifier/1.0 (read-only fact check)`, no Referer. Gaps between requests to either host were 32 s or more. The tightest later gaps were 43 s and 76 s.
- Page lists fetched for ch 21 and ch 20 (one request each, 200, 38 and 33 images).
- Images read (11), each deleted before the next:

| chapter | scan page | what the page is |
|---|---|---|
| 21 | 1 | printed "orange LETTER 21" |
| 21 | 3 | locker greeting |
| 21 | 4 | February 14th letter page |
| 21 | 20 | Naho asks Kakeru "avoiding me?" |
| 21 | 28 | embrace |
| 21 | 36 | "one more dream" |
| 21 | 37 | "we'll know for sure tomorrow" |
| 21 | 38 | wordless group vignette |
| 20 | 33 | "Valentine's Day... wait for it!" |
| 22 | 1 | "his last day", orange logo only |
| 22 | 51 | adult Naho and Suwa, «End» |

- Nothing refused. The pages folder is empty (listed, 0 entries).
- Episode-side pages fetched again: orange-anime.com story/13 and story/12, en-WP `Orange_(manga)` through its API, ja-WP through its API.

**Points**

1. **MUST FIX: the sentence contradicts its own finding on the one fork the ask raised.**
   - `sentence_after` says 21 opens "on the morning before its Valentine's Day letter page", and the first source's `shows` says "the chapter's story opens on the morning of the day the letter page dates".
   - Scan p.3 is the chapter's first story page and carries no date. I read it: a locker greeting, with no date in it. The letter page is p.4: "February 14th • The day before Kakeru passed away." So the same-day claim is the author's inference, and the `shows` field itself says the page carries no date.
   - The finding says "whether the episode shows the opening locker greeting is not established". En-WP and the licensor open ep 13 on the Valentine's chocolates, so both are silent on p.3.
   - So the verdict does not settle whether p.3, the page before the letter page, is in the episode. That is exactly what the ask ("its opening letter page being the chapter's first page") asks. It answers "whole" and also says it does not know.
   - Change: strike "the morning of the day the letter page dates". Write that p.3 is an undated locker greeting and p.4 is the letter page. Say that whether the episode shows p.3 is not established.

2. **MUST FIX: "closing on Suwa's 'one more dream' line" is wrong.**
   - That line is p.36. I read p.37, the last story page ("we'll know for sure tomorrow", the captions about a world split off), and p.38, a wordless vignette.
   - The "one more dream" line is the third page from the end. The finding gets the order right ("and 'we'll know for sure tomorrow'") but the summary and `sentence_after` do not.
   - Change: "...closing on 'we'll know for sure tomorrow'".

3. **SHOULD FIX (Sean's ruling): `whole` for ch 21 is not earned by the protocol's words.**
   - The sentence that decides is "`whole` needs a quote about the whole chapter" (Tightened after wave 1, first bullet). Every episode source here is events-only, and the sources' own `shows` fields say "events only".
   - The exception (an episode's only chapter, my call 45) does not apply: ep 13 has two chapters.
   - Read by the author: pp.1-4 and 36-38 (7 of 38). Not read by the author: pp.5-35. The "12 of 38" in the brief are the MangaDex at-home pages, which the verdict itself strikes (see point 8).
   - My two extra pages from the middle are in the episode by the sources. p.20 is Kakeru distancing himself "since New Year's Eve": the licensor says 大晦日の出来事以来、菜穂と距離を置こうとする翔, and en-WP says "confronts him for avoiding her... hurt her on New Year's Eve". p.28 is the embrace, which en-WP gives. The order of the beats follows en-WP's order.
   - That supports `whole` at medium. It does not meet the protocol's literal test, because 5 to 35 minus pp.20 and 28 are still unread.
   - Change: put it to Sean as a ruling. Recommendation: allow `whole` at medium only if he rules that "both ends, two spot checks, and an episode summary that runs in the chapter's order" counts. Otherwise write what was seen and follow the size ruling. Either way the finding says "pp.1-4, 36-38 read by the author", not "12".

4. **SHOULD FIX: ch 22 `whole` / "complete" claims more than was checked.**
   - The author read p.1 and p.51 only. The row note says "not re-read in this pass beyond the calibration pages".
   - I read p.51 and it is a post-burial future coda ending in «End», as the flag says. En-WP's ep 13 summary ends on the burial.
   - Whether the episode shows that coda is unchecked. The reading row is `whole` while the sentence says "through the time capsule burial", and the coda lies beyond the burial.
   - Change: the ch 22 row note says "as stored; 51 pages, 2 read; coda (p.51) not placed in the episode". Move that gap into the finding, not only into the flags.

5. **SHOULD FIX: the calibration is not the protocol's calibration.**
   - The protocol asks for "one chapter of a list this catalog already holds at high confidence". The verdict calibrates on ch 22 and ch 20, which are chapters of the list under review. They are identified by ja-WP's 22-chapter count and by en-WP's ep 12 beat.
   - That is a good numbering check. I confirmed ch 21's printed title spread "LETTER 21" and ch 20's last page "Valentine's Day... wait for it!".
   - But ch 22's page 1 prints no chapter number, only the "orange" logo, and ch 20's p.33 prints none either. Both are identified by site label plus content.
   - Change: the summary says "numbering calibration in-list; no high-confidence list was read". Or read one chapter from a list already held at high confidence.

6. **SHOULD FIX: the run-sheet entries are not pages a person can open for the one thing to look for.**
   - The two "needs: Sean's browser" entries give `comic-action.com/episode/2550912965407070141`.
   - The same entry says the chapter it is "was not recorded". The first pass found that page showing 公開終了しました (publication ended) and a sign-in to buy.
   - So the address may not be ch 21, and the free reading may have ended.
   - Change: give the ch 21 episode address, or say "paid reader; address unidentified". Merge the duplicate entries of the first pass into one.

7. **NOTE: confidence and flags are right.** `medium`; "fan scan only" is in `flags_for_sean`; the finding says "chapter side: fan scan only". The `lineage` begins "fan scan: uploader not shown...", which is honest. The finding is four sentences against the protocol's three.

8. **NOTE: the process breach is disclosed and its taint cannot be tested.**
   - The author read 12 images from MangaDex's at-home endpoint without reading its robots file first. The verdict records this and says nothing from them is used.
   - Whether the choice of pages 3, 4 and 36-38 was steered by that read cannot be told from the file. The page claims all check out.
   - The survey and the protocol name `scans.lastation.us`, while these pages come from `official.lowee.us`. That host's robots file is fine (checked above), but the protocol line should say both hosts.

**Episode-side quotes** are all in their pages: orange-anime.com story/13, en-WP ep 12 and 13 summaries, and ja-WP 全22話（本編）. ja-WP's plot summary also ends the story at the time-capsule burial, not at p.51's coda, which supports point 4's doubt.

## we-never-learn-bokuben (list: episode 15)

**Fetch note**
- The robots files were the same as above and are not repeated. Pacing was 30 s or more throughout, with no Referer.
- Page list fetched for ch 56 (200, 20 images).
- Images read (6), each deleted before the next:

| chapter | scan page | what the page is |
|---|---|---|
| 56 | 1 | printed title, folio 89 |
| 56 | 19 | carried to bed, "The next day", folio 107 |
| 56 | 6 | Kirisu jerks awake in class, folio 94 (from the unread run 4-9) |
| 56 | 13 | key hunt, "POLICE", folio 101 (from the unread run 11-16) |
| 54 | 1 | printed title "Question 54: At Times, an Elder's Pride..." |
| 54 | 21 | Asumi cleaning Nariyuki's ears, "The next day...", folio 67 |

- Nothing refused. The pages folder is empty.
- Fetched again: the Internet Archive's copy of the wiki's Episode 15 page (capture 2026-02-12, answered 200 after the archive's own robots file, 404 / no rules), en-WP through its API, and bokuben-anime.com story/2nd/02.

**Points**

1. **SHOULD FIX (same ruling as orange point 3): `whole` for ch 56 is bracketed, not read through.**
   - The tightened rule applies: "`whole` needs a quote about the whole chapter". This episode has two chapters, so the exception does not apply.
   - Both ends are verified on the pages: p.1 title and lecture, p.19 carried to bed and "I can't believe I managed to make it into bed on my own!". Both match the wiki synopsis and en-WP.
   - My two pages from the unread runs are both in the episode by the sources. p.6 is Kirisu dozing in class ("I may have pulled an all-nighter, but a teacher has no business falling asleep in class!!"); en-WP has "stays up all night... falling asleep in class the next day". p.13 is the key hunt ("Well, we didn't find it. / Where could I have dropped it?"); en-WP has "requiring a passing Nariyuki's help in finding it".
   - So 5 beats of the chapter (pp.2-3, 6, 10, 13, 17-19) follow the episode's order. That supports `whole` at medium better than the verdict itself did.
   - Still unread: pp.4-5, 7-9, 11-12, 14-16. Present it to Sean as a ruling, with a lean toward allowing it here: a strict chapter-order match across five beats is stronger than orange's.

2. **SHOULD FIX: the finding omits what the protocol requires for a single-lineage `medium`.**
   - The protocol says to state that the matching of episode events to chapter events was done by the author. The finding says only "the wiki's archived Episode 15 synopsis tells those same beats".
   - The en-WP `shows` does say the match is the author's ("matches ch 56's pages 2, 3, 10, 18 and 19 as read"). The finding does not.
   - Change: add "matched by me from the scan's pages against the wiki synopsis and en-WP".
   - The wiki's "Adapted From Question 54 Question 56" field is the only source that names chapters, and it is one lineage. The finding should say that it names 54 and 56 and not 55.

3. **SHOULD FIX: the scan source's `lineage` hides the group and is not in the protocol's format.**
   - It begins "scan site's copy of the official translation". The protocol says a lineage "begins 'fan scan: <group or uploader>, <site>, read <date>'".
   - The author reports the images' embedded description as "We Never Learn v07 (2019) (Digital) (LuCaZ)". LuCaZ is a group tag on a digital-volume rip, so the uploader is named in the file and not shown in the lineage.
   - The printed folios on the pages I read (89, 94, 101, 107, 67) show these are a digital volume's pages. I could not re-read the embedded description because the images are deleted.
   - A "copy of the official translation" label reads as near-official weight. It is a fan-hosted copy of a rip.
   - Change: "fan scan: LuCaZ digital rip of Viz vol 7, weebcentral.com, read 2026-12-16; series page says 'Official Translation: Yes'".

4. **SHOULD FIX: ch 54 `whole` and "calibration lined up" is thinner than it reads.**
   - The row has `note: null` and no basis. Only pp.1 and 21 were read.
   - I read both. p.1 prints the title, matching en-WP and ep 15's title. p.21 ends on a beat not told by any episode summary: "THE NEXT DAY... I didn't realize Kominami senpai was working as a maid..."
   - The wiki's last housekeeping job is Asumi cleaning Nariyuki's home, which fits p.21's first half. The "next day" panel is not placed.
   - This also is not a high-confidence-list calibration (same point as orange 5).
   - Change: the ch 54 note says "bare number, whole by default (brief); pp.1 and 21 read; the closing 'next day' panel is not placed in any episode summary".

5. **NOTE: dropping "heavy skipping" is defensible but rests on absence.**
   - The remark says "no page sizes a cut". That is "nothing supports it", and the protocol says absence is not a finding.
   - Dropping a stored qualifier is a removal, not a finding, and the stored qualifier itself has no cited basis ("loose high-water — MEDIUM. fandom + Wikipedia").
   - Sean's own A40 ruling reason reads "heavy skipping and vol 9-11 material aired before the festival arc". That uses the phrase as the series' skipping between chapters (here 44-53 and 55), not a cut inside 56.
   - My pages found no skipped scene inside 56: the beats at pp.6 and 13 are told.
   - So dropping it is consistent. Say "unproved, and consistent with A40's series-level meaning" in the remark, not "unproved" alone.

6. **NOTE: START 44 is handled correctly.**
   - It cites A40, notes that ep 12's END is 43, that ep 14 has no anchor row (wiki: 44, 47, 50), and proposes no repair.
   - The context's `rulings` support this. The flag on ep 14's anchor is a fair one-line flag, not a repair.

7. **NOTE: the run sheet for ch 56 is mostly right.**
   - The key-hunt entry (pp.11-16) is now answered by my p.13.
   - Pages 4-9 are not on the run sheet at all.
   - The Viz entries say "sign-in", but Viz's reader for a mid-run chapter is a paid membership, not just a sign-in. Say "needs a Shonen Jump membership".
   - The chapter 56 and 55 Viz addresses are given as full reader URLs. That is fine.

8. **NOTE: breaches are disclosed.**
   - The first fetch of ch 54 p.1 sent a Referer. It was fetched again without one at the same byte count (270,893 bytes), and the second is the one cited. My own fetch of the same page was also 270,893 bytes.
   - Confidence `medium`, "fan scan only" in the flags and the finding's "rests on the scan alone" are all present.
   - The finding is five sentences against the protocol's three.

**Episode-side quotes** all match their pages: the wiki's Episode 15 (with its blank "Differences from the Manga" section), en-WP's second season ep 2, and bokuben-anime story/2nd/02. The licensor's synopsis names no chapter, as the verdict says.

## Answers to the brief's questions

- **Which protocol sentence decides `whole`:** "`whole` needs a quote about the whole chapter... the reading follows the size ruling" (Tightened after wave 1). The scan route could meet it only by reading the chapter through. Neither list did.
- **Calibration:** neither is the protocol's calibration (a chapter of a list already held at high confidence). Both are in-list identification checks, though real ones, and both checked out against the pages.
- **ch 22 in orange:** the verdict claims "complete" beyond what it read (point 4 above).
- **Beats matched by the author alone:** all of them, in both lists. Orange says so ("which I matched myself"). WNL leaves it to a `shows` field (point 2).
- **What the verdicts should have asked and did not:**
  - Orange: whether the episode shows p.3, and whether the coda is in ep 13.
  - WNL: whether ch 54's closing "next day" scene is in the episode.

## Verdicts

- **orange:** can go after the MUST FIX points (the p.3 / same-day claim, the wrong close line). The `whole` ruling and the ch 22 wording follow as SHOULD FIX points for Sean.
- **we-never-learn-bokuben:** can go to Sean as it stands once the lineage label and the `finding`'s matching sentence are corrected. The two `whole` readings (56 and the unchecked 54) are for him to rule on. It does not fall back.

## Three changes to the fan-scan rules

1. Add to "Calibrated" a plain test: the calibration chapter must come from a different list than the one it is used to settle. Both of these calibrated inside their own list.
2. Add to "Labeled": the `lineage` begins "fan scan:" even for a copy of an official translation, with the group tag read from the file, and `shows` says which page the chapter's number was printed on. Add `official.lowee.us` to the protocol's host list beside `scans.lastation.us`.
3. Add to the run-sheet rule: an address that cannot be tied to the chapter, or a reader whose free window has closed (orange's Comic Action page), is not a run-sheet entry. Say what the person would need (membership, purchase) and which page to read.

Files: `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/orange.json`, `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/we-never-learn-bokuben.json`. Scratch folder, empty of images: `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/verify-scan-1/pages/`.

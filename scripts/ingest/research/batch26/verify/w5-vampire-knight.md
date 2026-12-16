<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdict as first written in the archive pass -->

# Batch 26, wave 5: second read of vampire-knight (ep 25)

Series: Vampire Knight. Stored for ep 25: canon, "41-43 (partial/rearranged: Artemis scythe ch 41, battle ch 42, senate destruction ch 43 grafted in)", START 41, END 43. The neighbors are ep 24 "40" and ep 26 "44-46 (heavily condensed; …)". The context's only ruling is G53, an air date for ep 19, so the verdict contradicts no ruling. `hold.py` passes (1 of 1 ok). It checks the reading against the sentence, not whether the sentence is true.

## Fetch note

- `web.archive.org/robots.txt`: 404, which restricts nothing. I read it first and alone.
- Every capture below was fetched as the raw (`id_`) form with `claude-code-fetch`, one at a time, 10 s or more apart. All answered 200, nothing dropped, and nothing was retried.
  - `…/20241004215902/…/41st_Night`
  - `…/20241004200210/…/42nd_Night`
  - `…/20251213162822/…/43rd_Night`
  - `…/20241005063707/…/Episode_25:_World's_End`
  - `…/20201009154722/…/Episode_26:_Vampire_Knight`
  - `…/20240121214748/…/Episode_24:_Two_Souls`
- Fandom's robots file: I asked the archive for the newest capture, and it returned the 2023-11-15 one (`…/20231115192200/`). It names SemrushBot, serpstatbot and GPTBot with `Disallow: /`, and no Anthropic agent. Its `*` block only allows `/api.php` and a few Special pages, and has Noindex lines, so no `Disallow` bars the `/wiki/` pages.
  - That capture is three years old, and the live file was never seen. The protocol says the archive's capture is what there is to go by, so I treat this as sufficient.
- Live Fandom was not requested.
- `randomc.net` was not fetched, since the verdict records that its robots file names the Anthropic agents.
- `en.wikipedia.org`: robots checked, with no Anthropic entry. I read the three articles as raw wikitext.
- I met no refusal and no challenge.

## Numbered points

**1. NOTE: every quote is on its page, word for word, and `shows` is honest about chapter versus episode.**
- I grepped all of these in the fetched bytes:
  - ch 41: three quotes, the rod rejecting Yuki, the scythe transformation as the chapter's last beat, and Shiki's awakening as its first
  - ch 42: Rido taking Yuki for Juri, and the vine attack with Zero's arrival
  - ch 43: the Council beheading, Takuma's request, and "Zero and Yuki fight and kill Rido."
  - ep 24, ep 25 and ep 26 wiki quotes
  - the en-WP episodes, characters and chapters quotes (including "Chapter 42", "Chapter 43", and the vol 9 titles 41 "Artemis", 42 "Bloody Rose", 43 "Vampire Night")
- Each episode-page quote carries "EPISODE-LEVEL … names no chapter", and that is true (the ep 25 page has no chapter field).
- `lineage` is labeled "archive of vampireknight.fandom.com, captured <date>" and names the single-lineage problem.
- The en-WP list and characters pages are correctly marked as events-only or ref-only.

**2. NOTE: the part words rest on chapter quotes, and the earlier second read's strike of "Zero arrives" is answered.**

| part word in `sentence_after` | chapter-level quote | episode-level quote placing it in ep 25 | verdict |
|---|---|---|---|
| 41 (the Artemis scythe) | 41st Night: "…in Yuki's hands, the Artemis Rod transforms into a scythe." | ep 25: "…it's revealed the Artemis Rod has become a scythe of macabre design." | holds |
| 42 (Yuki meets Rido; Zero arrives) | 42nd Night: "Yuki finally meets her uncle … replacement for Juri"; "Zero has arrived bearing new metallic vine powers." | ep 25: "Rido mistakes Yuki for … Juri"; "Zero had fired Bloody Rose" | holds; en-WP characters independently cites "Chapter 42" for the Rido/Juri beat |
| 43 (the Senate's destruction; Takuma's challenge to Ichio) | 43rd Night: "Kaname compels the members of the Council to pull off their own heads"; Takuma "requests they end the Ichijo line together" | ep 25: "Kaname begins turning all the members to ash"; "Takuma arrives at the exit of the passage, ready to kill his grandfather" | holds; en-WP characters cites "Chapter 43" for Takuma and Ichio, but not for the Senate |

- The claim that the episode moves the scythe change into the fight with Rido is shown from both a chapter page (the change closes ch 41, with Yuki alone in her room) and an episode page (it happens mid-fight). It is shown only on the one wiki lineage plus episode prose, and I judge it fair at medium.
- `confidence: medium` is earned. The author matched events from two kinds of page, and says so in `finding`.
- English Wikipedia's characters article is used only for what it states: two refs, to ch 42 and ch 43, plus the anime-only line about Ichio and the Hunter president.

**3. SHOULD FIX: the row notes say more than `sentence_after`.**
- Row 41's note reads "ch 41's opening (Shiki's awakening) is ep 24's", which names ep 24.
- Row 42's note reads "ch 42's vine attack shows in ep 26".
- Row 43's note reads "ch 43's Rido death is ep 26's".
- The ep 24 placement rests on one episode line, "Senri and Rima finally wake up" (ep 24 page), plus en-WP's "Senri, now recovered, visits Rima". Neither names a chapter or Shiki's possession.
- Ch 43's own synopsis has Rima awakening in Shiki's arms ("She awakens in his arms, hungry"), a competing match for the same ep 24 line.
- The ep 26 placements are firmer. The vines first appear in ep 26 ("the beams of light are vines that have come out of Bloody Rose"), and ep 26 shows Rido dying. But ep 26's death is Kaname and Zero. Ch 43's death is Yuki's stab and then Zero. That is an anime restaging matched to the chapter by inference.
- Change: in the three row `note` fields keep only what ep 25 shows. For example, 41: "the Artemis scythe, restaged inside the Rido fight". Put the ep 24 and ep 26 placements in `remark`, marked as episode-level matches. Phrase the ep 24 flag as "may carry ch 41's opening; one event matched". Phrase the ep 26 flag the same way.

**4. SHOULD FIX (soft): "Takuma's challenge to Ichio" is slightly stronger than ep 25 shows.**
- The wiki's ep 25 page shows only Takuma arriving "ready to kill his grandfather". The en-WP list adds a sword fight and "indicates he intends for both of them to die".
- Ch 43's "challenge" is a speech to Asato in front of Kaname: "Let us together put an end to the Ichijo line." Kaname then "grants" the request.
- Ep 26 has "Shiki and Rima find Takuma's sword in the senate's rubble", so the outcome is later. That is consistent with "arrival" and not with a full scene.
- Change: "Takuma's challenge to Ichio" could read "Takuma's stand against Ichio". If the author keeps the stored wording, the remark should say that ep 25 reaches Takuma's arrival and confrontation, and that the chapter's scene with Kaname is not shown in ep 25.

**5. NOTE: ch 41 has a large body that no neighbor row shows.**
- Ch 41 holds the Kaname and Yuki farewell scene (the resin rose, the kiss), the Headmaster, Yagari and the Hunters' president, and Kain and Ruka. The verdict's three quotes cover only the rod rejection, the scythe and Shiki.
- Ep 25's premise line ("remembering Kaname's words 'Do what you have to do'") hints that the Kaname scene is at least recalled in ep 25, and the verdict does not say so. The verdict claims nothing about the rest, and absence is not a finding.
- `partially_adapted` for 41 therefore stands. Stored as they are, though, eps 24, 25 and 26 leave ch 41's remainder, ch 42's opening and ch 43's death with no row for the remainder. This is the flags' consequence, and a ruling for Sean.

**6. NOTE: two ep 25 beats are unplaced, and the verdict is silent on them.**
- In the wiki's ep 25 page, Zero convulses and begs Yuki to cut him with Artemis. The ep 25 en-WP list has the same beat.
- In the ch 43 page, "her Artemis Scythe cuts Zero's face".
- The verdict does not say whether this is ch 43's beat restaged. If it is, that would be another piece of ch 43 in ep 25, and "the Rido death is ep 26's" would be only part of the remainder.
- The stored note also names chs 41-46, and ch 44 was not read. Ask in the next pass whether ep 25 touches ch 44.

**7. NOTE: internal consistency holds.**
- The summary, finding and sentence agree.
- The reading's three rows, extents and `read_from` match the sentence's `part` words, and the brief's "a word about a part … partially_adapted" is applied correctly.
- `repairs: []` matches the flags: the ep 24 and ep 26 items are flags, and no ask forces a repair.
- Ep 25's own START 41 and END 43 are still right under the new sentence. The verdict states this, and each chapter is named in the sentence.
- No A1, T26 or T27 issue applies, since this is a canon row with no anchors. Scope leakage: none.
- `finding` is three sentences, as the protocol allows.

**8. NOTE: `could_not_reach` is coherent.**
- The first entry's `before` is "the task's context file", which is not a page but is honest, since there was no prior page.
- The `randomc.net` entry is correct: no page of that host is read.

## Does the verdict as it stands answer the earlier second read?

The earlier second read sent back five points on the earlier form (`verify/w4-reborn-vampire-knight.md`).

| earlier point | answered by this form? |
|---|---|
| Strike "Zero arrives" from 42, since no chapter quote placed it | Yes. The 42nd Night capture now says "Zero has arrived bearing new metallic vine powers." |
| "part" size for 42 and 43 unproven; "Takuma confronts Ichio" was the killing cite | Mostly. The chapter pages now show beats that other episodes carry, and "challenge" replaces "confronts". Point 4 keeps one softness. |
| "page-cited from the manga" overstated a user draft | Yes. The user draft is gone, and the sources are the wiki's chapter pages and the mainspace characters article. |
| Re-grade confidence for the ch 41 and 42 Zero beats | Yes. They now rest on chapter pages, at medium. |
| Add the vol 9 summary's "transforms into a giant scythe" | Not added. It is minor, since that summary names no chapter. |

The verdict's own `reading.remark` guesses at how the stored "grafted in" arose, and it is marked as the author's.

## Verdict

Can go to Sean as it stands. There is no MUST FIX. Points 3 and 4 are worth a one-line rewording of the row notes and flags before ruling, but no part word in `sentence_after` is struck by anything I fetched.

Files read:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/vampire-knight.json`
- `/private/tmp/claude-501/s/476717970923/scratchpad/b26/context/vampire-knight.json`

Tool calls: about 25 of 45.

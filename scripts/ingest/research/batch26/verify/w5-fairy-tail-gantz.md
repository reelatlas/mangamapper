<!-- verdict-verifier on Sonnet, 2026-12-16, blind to the authors' notes; the verdicts as they stood after call 40 -->

# Verify w5: fairy-tail ep 155, gantz ep 6

Neither verdict has a quote that fails against its page, and neither contradicts a stored ruling. Gantz has one MUST FIX: its repair carries bare strings as sources. Both lists keep their `sentence_after`; the points below are about sources and wording.

## Fetch notes (both series)

- **Archive robots:** `https://web.archive.org/robots.txt` answered 404, so it sets no restrictions. It was fetched first and alone.
- **Pacing:** I fetched one request at a time, 4 to 6 seconds apart, under the client name `claude-code-verifier`.
- **Archive connect failures:** three archive requests died with "Failed to connect ... port 443" (ch 165, gantz Episode_6, an earlier fairy-tail one). Each succeeded on a single retry after a pause. The archive never refused or rate-limited me.
- **Live fandom robots:** `fairytail.fandom.com/robots.txt` and `gantz.fandom.com/robots.txt` both answered a Cloudflare "Just a moment" challenge (403). I could not read either host's robots file. So whether either names an Anthropic agent is unverified, for the authors as for me. NOTE: the authors' `could_not_reach` rows cover this, but neither says the robots file itself was unread.
- **Fuji TV:** `https://www.fujitv.co.jp/robots.txt` answered 200. It has no rule on `/b_hp/gantz/`. Both Fuji backnumber pages came down 200.
- **English Wikipedia:** read as wikitext through the MediaWiki API.
- **Not tried:** no sign-in, no CAPTCHA, no other mirror.

## Fairy Tail (ep 155, stored `165, 266`)

| series | ep | stored | verdict | verifier |
|---|---|---|---|---|
| Fairy Tail | 155 | canon, writer afg, sentence `165, 266`, START 266, END 266 | sentence `265, 266 (p.1-10)`; repair START 266 to 265 | holds; typo claim confirmed |
| Fairy Tail | 156 | canon, `266` | flagged only, no repair | correct as a flag |
| Fairy Tail | 69, 76 | `165 (p.1-16)`, `165-166` | not touched | confirmed (see source 5 below) |

Quotes re-fetched and found word for word:

1. Ep 155 (archive, 2026-12-06): "Adapted from Chapter 265 Chapter 266 (to page 10)".
2. Ep 155 closing beats (archive, 2026-12-06): "Erza asks Lisanna for a favor, but before she can continue, the clock strikes midnight ... Sky Labyrinth to begin".
3. Ch 265 (archive, 2025-12-07): "Anime Episode Episode 155" only, and the Sting/Rogue and "Erza sits alone in Honeybone Lodge" beats.
4. Ch 266 (archive, 2025-11-06): "Anime Episode Episode 155 Episode 156", and the lodge, midnight and "Preliminary Event ... one-hundred thirteen to eight" beats.
5. Ep 156 (archive, 2026-12-09): "Adapted from Chapter 266 (from page 10)".
6. Ch 165 (archive, 2025-08-21): 妖精少女のウェンディ, Volume #20, Oración Seis arc, Edolas arc, Episode 69 and Episode 76.
7. en-WP chapter list: `start=263` runs Crime Sorcière, Only the Amount of Time Lost, "Crocus, the Capital of Blooming Flowers" (花咲く都・クロッカス), "Sky Labyrinth". The entry for ch 265 is Crocus.
8. en-WP ep 155: `NativeTitle = 花咲く都・クロッカス`, summary with Sting/Rogue and the midnight labyrinth.

The typo claim is sound. Ch 165 is Wendy's chapter for eps 69 and 76. Ch 265 is the Crocus chapter. Ep 155 carries ch 265's Japanese title, and the neighbors skip 265 (154 is `263-264`). Two lineages tie ep 155 to ch 265: the fan wiki's field, and en-WP's chapter titles against its episode title. `confidence: medium` is right, since en-WP names no chapter in the episode row.

**Points**

1. **SHOULD FIX: `265` as `whole` rests on a field and an absence, which the protocol's own rule forbids.**
   - The remark says "the wiki writes it unsplit ... and the ch 265 page names ep 155 alone". Per the protocol, "A wiki's 'chapters adapted' field lists chapters touched; it does not say each is adapted whole", and the only-chapter exception does not apply to a two-chapter episode.
   - A quote about the whole chapter is in the fetched bytes, but the verdict does not cite it as such. Every beat of ch 265's summary appears in ep 155's wiki summary:
     - Makarov and the five chosen
     - Levy's rules, with the "midnight" rule
     - the Lyon/Juvia bet
     - Wendy and Carla at Mercurius with the small dark creature
     - Sting and Rogue, with the Third Generation Dragon Slayer explanation
     - Erza alone at the lodge
   - Change: add the ch 265 summary beats and the matching ep 155 summary beats as a pair of quotes, with `shows` "every beat of ch 265's summary is in ep 155's summary (events matched by the verifier from an episode page and a chapter page)". Say in `reading.remark` that `whole` rests on that match, not on the field.
2. **NOTE: `finding` runs five sentences, and the protocol caps it at three.** Fold the ch 165 sentence and the match sentence into the source `shows`.
3. **NOTE: the en-WP ep 155 summary opens with the five being chosen.** The ch 265 page tells that as Lucy's recollection. This does not break the row, since the summaries match in other beats. It is a hint that part of ep 155's opening may be anime-side, which `whole` should not be read as denying.
4. **NOTE: P8 and the afg writer.** The verdict's flag that animefillerguide's robots file blocks ClaudeBot (so that page was not read) is correct, and that part is sound. The repair edits START on an afg-writer row. The verdict leaves open whether a re-derive brings `165` back (the flag says it would). Sean should see that the fix is only held at the manual tier, not that it is already safe.
5. **Repair check (ep 155 START 266 to 265):** it is forced by this ask, its `why` names the ask, and its sources are quoted objects. It does not touch ep 156. Ep 156's `266` stays true beside ep 155's `266 (p.1-10)`; the "from page 10" flag for ep 156 is rightly a flag, not a repair.
6. **Rulings:** none touches ep 155. The contradiction scan found none (summary, finding, `sentence_after`, reading, repairs and flags agree).

**Fairy Tail ep 155: can go to Sean as it stands.** Point 1 would tighten it, but the typo finding, `sentence_after` and the START repair are all supported.

## Gantz (ep 6, stored `25 (tail) + 26; intro scenes grafted forward from chs 27/29 (...)`)

| series | ep | stored | verdict | verifier |
|---|---|---|---|---|
| Gantz | 6 | canon, writer manual, START 26, END 26, note `rearranged 27-30` | sentence `25 (from the handbook's return through the pet request), 26 (the night: ...), 29 (scene: ...)`; repair START 26 to 25 | ch 27 not a row: confirmed. Ch 29 scene: supported. Repair: sources missing |
| Gantz | 5 | canon, `21-22 (tails) + 23-25 (ch 25 split with ep 6)`, END 25 | not touched | agrees with START 25 |
| Gantz | 7 | canon, `27-28 ... + slivers of 29-30` | flagged only | flag correct (ch 30 is Hojo; no ask forces it) |
| Gantz | 8 | canon, `29-31 (...)` | not touched | ch 29's ambush and deaths are here, so ep 6's ch 29 share is a moved scene |

Quotes re-fetched and found word for word:

1. Fuji `#5 やったああああっ` (our ep 6): quote exact. Its date is 2004-05-10 on Fuji's page.
2. Fuji `#6 狙ってるぜ` (our ep 7): quote exact.
3. en-WP ep 6: quote exact. en-WP ep 7 and ep 8 read as the verdict says.
4. Wiki ep 6 (archive 20250121123632): summary exact; infobox "Adapted from Chapter 023 - Chapter 029". Eps 5 and 6 carry the same copied field.
5. Ch 25, ch 26, ch 29, ch 28, ch 30 (archives): quotes found.
6. Ch 28: the aunt scolds Kato after a school fight, and Ayumu says he wants steak. It has no abuse or bruises scene.

I also read two pages the verdict never cites:

- **Ch 27 (archive 20250121124029):** Kato and the umbrella boy, then Onizuka in the stall, "beating him to a bloody pulp". There is no aunt or brother scene in it. That confirms the verdict's call that ch 27 is not an ep-6 row, and that the ch 29 and ch 28 names are the only candidates.
- **Wiki ep 5 (archive 20250121110455):** its summary ends "she is found by Kurono, waiting for him outside his apartment, asleep". That supports ep 6 opening after the doorstep and the START 25 split.

**Points**

1. **MUST FIX: the repair's `sources` are bare strings, with no quote and no `lineage`.**
   - The repair reads `"sources": ["https://www.fujitv.co.jp/...-5.html", "https://gantz.fandom.com/wiki/Chapter_25 (archive ...)"]`. The protocol's schema and R3 want objects with `url`, `quote`, `shows` and `lineage`. The fairy-tail repair has them; this one does not. A repair cannot be ruled on without quoted sources.
   - Change: replace both strings with objects. Use the ch 25 quotes ("Kishimoto returns Kurono his student handbook ... asks: 'Will...will you...keep me...as your pet?'") and the wiki ep 5 closing line ("found by Kurono, waiting for him outside his apartment, asleep"), each with the archive capture date in the lineage.
2. **SHOULD FIX: the claim that ep 5 ends on Kishimoto asleep at the door has no source in the list.** The ch 25 source's `shows` says "ep 5's summary on the same wiki ends with Kurono finding her asleep at his door", but ep 5's page is not among the sources. I confirmed it in the archive. Add it as a source. That claim carries the "from the handbook's return" start of the `25` part word.
3. **SHOULD FIX: the Fuji #6 `shows` cites a ch 27 page quote ("enters the stall that Onizuka is using ... beating him to a bloody pulp") whose page is not among the sources.** It is on the page (I read it). Add ch 27 as a source with that quote. It is the evidence for dropping ch 27, which is the ask's core.
4. **SHOULD FIX: the `26 (the night: ...)` row rests on an absence, and it departs from the reading brief.** The verdict says "No page says the chapter's last scene (the burn scar gone next morning) is in ep 6, so the row is written as the night it shows". The protocol says a quote never shows absence. The reading brief says a parenthesis that only says what happens sizes nothing, so the row reads `whole`, and only an exception (another episode naming the chapter) makes it `partially_adapted`. The verdict's `partially_adapted` for ch 26 is the safer error, but it asserts something no page shows.
   - Pick one:
     - (a) `sentence_after` writes `26` plainly, and `remark` says the share is unsized and the last scene unconfirmed (brief default `whole`).
     - (b) keep the part, and state in `reading.remark` that it overrides the brief's parenthesis rule, and why.
   - I lean (a), since the viewer question is "has the viewer seen this chapter" and `whole` is the brief default.
5. **NOTE: "through the pet request" on ch 25 asserts an end boundary.** The page continues "That evening, as Kishimoto showers ..." and ch 26 opens on her showering, so the end falls mid-sequence. `from the handbook's return` alone says only what is shown.
6. **NOTE: the stored note (kind `rearranged`, chapters `27-30`) now overstates after this verdict.** Ch 27 is out, ch 28's aunt scene is ep 7's by sentence, and ch 30 is the Hojo scene of ep 7. The verdict does not say the note needs a new wording. One line in `flags_for_sean`: "ep 6's `rearranged 27-30` note no longer matches sentence_after".
7. **NOTE: Kato/aunt and Ryota/grandmother left unplaced.** Correct under the protocol. The wiki chapters hold no ep-6-compatible abuse scene (ch 28 is a scolding that comes after the fight, and en-WP puts the abuse in ep 5 and ep 7 too). So the ch 25 and ch 26 rows do not hide them.
8. **Evidence level for `29 (scene: ...)`:** only en-WP's ep 6 summary describes the assault on the father. The wiki's ep 6 summary introduces Tetsuo without the assault. The scene is placed by the ch 29 page quote, which is allowed, and `confidence: medium` is correct.
9. **Contradiction scan, rulings and START repair:**
   - **Contradictions:** none.
   - **Rulings:** none touches ep 6 (G53, A1, G37, G56, C5, A43, G3 are all on eps 21 to 26).
   - **START repair:** START 26 to 25 agrees with ep 5's END 25. Its `why` names the ask and A10.

**Gantz ep 6: can go after the MUST FIX point** (point 1, the repair's quoted sources), with points 2 to 4 taken in the same pass.

## Closing, one line per list

- **Fairy Tail ep 155:** can go to Sean as it stands.
- **Gantz ep 6:** can go after the MUST FIX points.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/fairy-tail.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/gantz.json`

I ran `hold.py` on both (`ok` for each). It checks a reading against its own sentence and does not test the evidence.

*recommend: send the Gantz repair's sources back to the author (~10 min) → rule fairy-tail 155 and gantz 6 → apply-batch*

*context: 38% · saved: nothing written beyond scratch files, no repo changes · the session saves this report as verify/w5-fairy-tail-gantz.md*

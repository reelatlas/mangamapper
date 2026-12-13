# Your brief: field

`PAD` = `/private/tmp/claude-501/s/222588466362/scratchpad/classify/field`

1. **Goal.** Set down how the lists and wikis that viewers lean on define canon, mixed, filler and "anime
   canon", how each treats the hard cases named below, and what words each uses for how much of an episode
   is from the source and how much it matters.

2. **Ruled out.** No recommendation of a structure or of labels: you report what each says. No judgment of
   whose data is right. `wiki.anidb.net` refused a script on 2026-12-12 and is not requested. Reddit,
   MyAnimeList's forums and Discord are not requested.

3. **Read**, each page through the run's reader and no other way:
   `node --env-file=/Users/sean/Projects/mangamapper/.env.ingest TOOLS/fetch.mjs <https url> --out PAD/downloads/<name>`
   (it waits two seconds and exits 3 on anything but a 200; a refusal is a row). At most 12 pages a host.
   Fandom's wikis one page at a time through each wiki's own API
   (`https://<wiki>.fandom.com/api.php?action=parse&page=<title>&prop=wikitext&format=json`), at most 16
   pages across all of Fandom. One page is already saved: `PAD/downloads/wikipedia-filler-media.html`
   (`https://en.wikipedia.org/wiki/Filler_(media)`, read 2026-12-13 by the fetcher).
   - Anime Filler List (`www.animefillerlist.com`): its home page, any page that explains its labels (Manga
     Canon, Mixed Canon/Filler, Filler, Anime Canon), and two show pages for how the labels are used
   - Anime Filler Guide (`www.animefillerguide.com`): the same
   - Wikipedia in English: "Filler (media)", "Canon (fiction)", and one long list of episodes that marks
     original episodes, for how it marks them
   - Wikipedia in Japanese: アニメオリジナル, for the words Japanese sources use where English ones say filler
   - The canon policy or filler page of these wikis, where one exists: Narutopedia (`naruto`), One Piece Wiki
     (`onepiece`), Dragon Ball Wiki (`dragonball`), Bleach Wiki (`bleach`), Fairy Tail Wiki (`fairytail`),
     Detective Conan World (`www.detectiveconanworld.com`, its own site)
   - TV Tropes' "Filler" page, if it answers
   For each source, the hard cases: a recap or clip episode; an episode that is original except for one scene
   from the manga; an episode that adapts a side story, an omake or a cover story; a studio's own ending
   after the anime outran the manga; an original episode the author wrote or supervised; an original episode
   whose events the manga later took in; a film; an episode that mixes manga scenes and original scenes.

4. **Method.** A claim is a row with the page's exact words. A page whose words are in Japanese is quoted
   in Japanese, with your translation in `claim`. Say of each row what kind of evidence it is: the site's
   own statement of its rule (`asserted` by the maker), its data as served (`measured`), or your reading of
   several pages (`reasoned`).

5. **Output**, in `PAD`:
   - `rows.jsonl` (the shared block's form; `rowcheck.py` must end `ok`)
   - `defs.jsonl`: one line a source and a word it defines: `who`, `word`, `definition` (quoted), `rows`
   - `hard_cases.jsonl`: one line a source and a hard case: `who`, `case`, `treated_as` (its label or its
     words), `quote`, `rows`; a case a source does not address is a line too, `treated_as: "not addressed"`
   - `two_questions.jsonl`: one line a source: `who`, `keeps_apart` (`yes` | `no` | `partly`): does it keep
     "is this from the source" apart from "does the story depend on it / can it be skipped", `how` (its
     words or its marks), `rows`
   - `measure_words.jsonl`: one line a word or phrase a source uses for how much of an episode is source
     material or how much it matters ("mostly filler", "partially canon", "canon scenes", 一部アニメオリジナル):
     `who`, `words`, `measures` (what it is a measure of, in your words), `rows`

6. **Budget.** 60 tool calls. Stop there and report what stands.

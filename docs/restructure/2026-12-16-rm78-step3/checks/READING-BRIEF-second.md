# Reading waiting lists into rows (RM78 step 3, the second reading)

You are given one batch folder, `<batch>`. `<batch>/packets/` holds one or more packet files (a series, or a part of a big series); each holds lists, and each list has its episode, the sentence to read, why a script could not read it (`wait`, `why`), the stored START and END (`start`, `end`), the notes on that episode, the two positions before and after, and the sentences of other episodes that name the same chapters (`partners`).

You write one reading file for each packet file, into `<batch>/readings/`, with the same file name as the packet, in the shape below, answering every list of that packet once. You write those files and nothing else; you change nothing in the repo; you make no web request.

## The shape of a reading (the contract between the packets, the agents, the check and the writer)

A packet is what an agent is given, one file a series. A reading is what it returns, one file a series:

```json
{
  "series_id": "world-trigger",
  "lists": [
    {
      "episode": 85,
      "sentence": "157 (p.10-19), 158-159, 160 (p.1-11, 14-16)",
      "outcome": "rows",
      "rows": [
        { "chapter": 157, "extent": "partially_adapted", "pages_from": 10, "pages_to": 19, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "157 (p.10-19)" },
        { "chapter": 158, "extent": "whole", "pages_from": null, "pages_to": null, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "158-159" },
        { "chapter": 159, "extent": "whole", "pages_from": null, "pages_to": null, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "158-159" },
        { "chapter": 160, "extent": "partially_adapted", "pages_from": 1, "pages_to": 11, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "160 (p.1-11, 14-16)" },
        { "chapter": 160, "extent": "partially_adapted", "pages_from": 14, "pages_to": 16, "reshown": false, "first_episode": null, "work": null, "volume": null, "note": null, "read_from": "160 (p.1-11, 14-16)" }
      ],
      "left_out": [],
      "question": null,
      "remark": null
    }
  ]
}
```

- `sentence` is the packet's sentence, copied character for character
- `outcome` is `rows` or `needs_research`; the second has no rows and a `question`
- the order of `rows` is the list's order (`seq` is made from it)
- `extent` is one of the table's five words; `reshown` with `first_episode` where the words name the earlier episode
- `read_from` is the exact stretch of the sentence a row was read from
- `left_out` names a chapter the sentence mentions that this episode does not adapt, each with a `why` (`{ "chapter": 79, "why": "held back to ep 32" }`), and a `work` where it is another work's chapter; a bonus chapter the sentence names only by its title, with no number, is a titled entry: `{ "chapter": null, "work": "<the title, character for character as the sentence writes it>", "why": "a bonus chapter named by its title: no number to hold a row" }`
- `remark` is free: a disagreement between the sentence and the stored START and END goes there
- Tightened after the blind read of the check (2026-12-16): a field the contract does not name fails the reading; a row with pages may be `whole` ("6 (complete — pp.106-146)"; the first fix round's opposite rule was wrong) but is never `few_pages`, which the lib sets by count; `read_from` holds the row's own chapter as written; a chapter that is not a whole number passes only where the sentence writes it out; a row counted in volumes has `chapter: null`, its `volume`, and the volume written in the sentence


More on the shape, as it stands now: `first_episode` is a whole number from 0 up to the episode before this one, or `null`; a row with pages may be `whole` but never `few_pages`; a `left_out` entry may carry `work`; a row counted in volumes has `chapter: null` and its `volume`; no field the shape does not name.

## What to do

**Goal.** Read each list of each packet from its words into rows, one row a chapter the episode touches. The words
are the list's sentence and the notes stored on that episode (the packet's `notes`): the same researcher wrote both.
You read only the packets: no web, no database, no other file. An honest "needs research" beats a plausible guess,
always.

**What the rows are for.** One question is asked of them: after this episode, has the viewer seen this chapter?

- `whole`: the chapter is adapted here, start to end
- `shortened`: adapted here start to end, cut down
- `partially_adapted`: only a part of it is here; the rest is in another episode, or nowhere
- `few_pages`: a scrap of it at this episode's edge; the chapter belongs to the neighboring episode
- `moved_scene`: a piece of a chapter (a scene, a flashback, a fragment, a strand, a gag) or a bonus chapter, taken
  from elsewhere in the source and placed here

The first two say the viewer has seen the chapter. The last two never do. So the mistake that costs most is calling
a piece `whole`, or a whole chapter a `moved_scene`.

**The extent of a row**, decided in this order:

1. **The words on the entry.** `shortened`: cut down, abridged, condensed, compressed, merged, yet covered end to
   end. `partially_adapted`: only part is here (a half, a part, most, the bulk, up to, from, cont., rest, remainder,
   begun, finished from ep N, "beats only", "X only", an `a` or `b` after the number, a named scene range, page
   numbers). `whole`: a bare number, a number inside a plain span, or the words "complete", "full", "all of".
   - **A parenthesis that only says what happens in the chapter sizes nothing:** `78 (Komaku's report to Yuda)` is
     `whole`, the words in `note`. The exception: another episode (a partner, or the position before or after) names
     the same chapter with a description of its own; then each description is that episode's share, and the chapter
     is `partially_adapted` in both.
   - **Words after a plain span.** A word about the telling (condensed, compressed, abridged, loosely) covers every
     chapter of the span: `20-24 (compressed)` is five `shortened` rows. A word about a part sits on the chapter it
     is said of: "cont.", "rest", "remainder", "from" on the first chapter; "partial", "part", "first half", "up to",
     "begun", page numbers on the last; "both partial", "all partial" on each.
   - **Order words size nothing:** "(interleaved)", "(reordered)", "(out of order)" with no "from": the rows are
     what the entries say without them, the word in `note`.
2. **A scrap, from words only.** `few_pages` where the words name a scrap at the episode's edge: a tail, a head, an
   opening, closing pages, a closing teaser, a cold open, a snippet, a sliver, a bit, a gag only, an ending montage,
   "start of", "end of", first or last pages. The edge is the first or the last entry of the list, or the end of a
   run just before the list jumps. Never from numbers: a row that carries page numbers is `partially_adapted` (or
   `moved_scene`) with its pages, and a script decides afterward whether five pages or fewer make it a scrap.
3. **Where the chapter sits.** The stored START to END leaves out a sliver at either edge on purpose, so a chapter
   next to that range is the episode's own boundary and not something moved: a part or pages of the chapter just
   before START or just after END (or of a chapter that continues the run this list writes at that edge) is
   `partially_adapted`, the same as a part inside the range (a scrap word still makes it `few_pages`). A part, a
   scene or pages of a chapter away from the run is a `moved_scene`, and so is a piece the words call a graft,
   pulled forward, lifted, a flashback to, an interlude, interleaved from, or a bonus chapter out of its order,
   wherever it sits. Where one entry carries both a moved word and a scrap word ("grafted in as cold open"), it is a
   `moved_scene`: the words say it was moved.
   - **A whole main-line chapter is never a moved scene.** A bare chapter outside START to END stays `whole`: the
     list jumps, and you say so in `remark`. So does a chapter the words say was skipped earlier and is adapted
     here, or chapters "interleaved with" the run: `whole`, the words in `note`. `moved_scene` needs a word for a
     piece (scene, flashback, fragment, element, beat, strand, gag, panel, cameo, snippet, intro) or page numbers,
     or a bonus chapter.
4. **Another work's chapter** (a side story, a spin-off, a novel: "Kanna ch 12", "Side Story 3") keeps the extent its
   own words give, `whole` when bare, with `work` set to the name as written. It is not a moved scene for being
   another work's. A special the series numbers inside its own numbering ("special 360.1") is the series' own row,
   `work` null, the word "special" in `note`.

**The notes on the episode** (the packet's `notes`, each with a `kind`, a `chapters` field and its words):

- **How a note was filed sizes nothing.** Its `kind` and its `chapters` often cover a stretch of episodes. Never
  make a row `shortened` because an `abridged` note covers its chapter, `partially_adapted` because a `partial` note
  lists it, `moved_scene` because a `graft` note lists it, or `reshown` because a `recap` note lists it. (Real notes:
  an `abridged` note over 121-164 whose words are "whole chapters cut inside linear runs"; a `partial` note on
  656, 657 whose words are "finishes 656, then adapts 657 whole".)
- **A note's words count as the entry's words do.** Where they say, of a chapter this list names, what words on the
  entry could have said, they set that row the same way: how much ("ch 7 is split: its opening fight ends ep 3" is
  `partially_adapted` here; "condensed adaptation of 399-400" is `shortened`), a moved piece ("ch 90 is woven in as
  a mid-episode flashback" is `moved_scene`), a re-showing ("227-228 … re-adapted in ep 155" is `reshown` in ep
  155's list). Start the list's `remark` with `note:` and quote the words you used.
- **A graft note on a bare chapter.** If its words call it a piece (a scene, a flashback, a fragment, a strand,
  elements, beats): `moved_scene`. If they say the chapter itself is adapted here (a skipped chapter adapted late,
  chapters interleaved with the run): `whole`. If they do not say which: where another episode (a partner) names
  that chapter in its own run, this one is the piece, `moved_scene`; where no other episode names it, the list is
  `needs_research`, the question "is chapter N adapted whole in this episode, or only a scene of it?".
- **Entry against note.** Explicit words on the entry win over a note. A bare entry is set by a note's explicit
  words. Where both are explicit and disagree, the list is `needs_research` with both quoted.
- **A note never adds a row.** A chapter only a note names (not the sentence) goes in `remark`, quoted.

**What another episode's words change** (the packet's `partners`, and the positions before and after):

- **A scrap elsewhere changes nothing here.** Where another episode takes only a scrap of a chapter this list has
  bare ("99 (opens on the tail of 98)", "30 (+ Enzio scene from 29)", "168 (+ opening of 169)"), this list's chapter
  stays `whole`: the scrap is that episode's row. A neighbor's share given as pages that add up to five or fewer
  ("303 (p.16-18)", "106 (p.18-19)", "524 (p.2-3, 6-7)") is a scrap too: the script will call it one.
- **A split at the boundary.** Where this list's last chapter is the next episode's first (or its first is the
  previous episode's last), and that neighbor's words give its share as a part, or as pages that add up to more
  than five ("166 (part), 167-170" after "163-166"; "11 (partial)" before "11-15"), the chapter is split:
  `partially_adapted` here too. Quote the neighbor's words in `remark`.
- **Anything else** another episode says about a chapter this list has (a far-off part, a flashback, a re-showing),
  and this list's own words that a piece of its chapter was shown in another episode ("369's Jiraiya's-past panels
  were used in ep 128"), change nothing here: write this list as its own words say, and name the overlap in
  `remark`.
- **Words that move a chapter** settle it: "65 pulled into ep 23", "ch 79 held back to ep 32", "186-190 relocated to
  ep 44". The chapter is a row where the words put it and `left_out`, with those words as its `why`, where they take
  it away.

**The rest.**

- `reshown: true` only where the words (the entry's or a note's) say this material was adapted by an earlier
  episode and is shown again here: a recap of earlier episodes, a replay, a re-cover, "re-adapted", "re-shown from
  ep 27", a flashback to a chapter an earlier episode's list holds. Not re-shown: a chapter adapted here of which a
  part was shown earlier ("75-76 partly pre-shown as flashbacks in eps 14-16": this is the chapters' own
  adaptation, the words go in `note`); a recap inside the story of material no earlier episode adapted. A re-shown
  row keeps the extent its words give.
- `first_episode` only where the words name the episode ("re-shown from ep 27"); otherwise `null`. Never pick it
  from the partners: a script works it out from the rows.
- A chapter the sentence writes twice, once with words and once bare or inside a span ("95 (flashback, cold open),
  94-96"), is two rows, each as its own words say.
- A hedge on the episode ("loosely", "mostly anime-original", "possibly") sizes nothing: the row is what the entry
  says without it, and the hedge goes in `note`. Where the hedge is all the entry says, the list is
  `needs_research`.
- Pages as written: `pages_from` and `pages_to`; a chapter shown in two stretches is two rows, in the order written;
  "from p.148" is `pages_from` alone.
- A span `12-15` is four rows. A worded span is a row a chapter, the words applied to the chapter they sit on,
  whether its dash is tight or spaced: `24 (2nd half)-28` is 24 to 28, and `36 (cont.; the Gojiba fight) - 38` is
  36 (`partially_adapted`), 37, 38.
- A number that is a name and not a chapter ("Section 6", "OVA 1", the year 2030, "8 pts") goes in `left_out` with a
  `why` that says so.
- `read_from` is the exact stretch of the sentence the row came from, and it holds the row's own chapter.
- `note` is short, in the words of the sentence or of the note you read; `remark` is yours.

**`needs_research`, with the `question` one would have to answer:** an approximate span (`~178-185`, "sub-bounds
approximate"); a chapter the sentence writes twice with no word to tell the two apart; a sentence that contradicts
its stored START and END with no word to explain it and no jump the list itself shows; a number you suspect is a
typo; an entry whose only content is a hedge; a graft note that does not say piece or whole on a chapter no other
episode names; anything you would be guessing.

**Before you reply,** run the check from the repo's root and fix what it names, at most three rounds (the exact line
is below). A list you cannot make pass becomes `needs_research` with the check's words in `remark`, never forced: the
check holds a reading to its sentence, it does not know what is true.

**Reply,** as text, five lines: lists read; rows written; lists sent to research, with the commonest reason; the one
list you were least sure of and why; your tool-call count. No footer, no recommendation.


**The check's exact line**, run from `/Users/sean/Projects/mangamapper`:
`npx tsx scripts/ingest/check-episode-chapter-readings.ts --packets <batch>/packets --readings <batch>/readings`
It reads those two folders and nothing else, prints a line a list, and ends with a count. Write your files with a small script of your own kept in `<batch>/` (not in `readings/`), so a fix is an edit and a rerun.

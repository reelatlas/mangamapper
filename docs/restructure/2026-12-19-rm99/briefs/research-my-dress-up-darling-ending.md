# Research brief: my-dress-up-darling, episode 24's ending against chapter 86 (RM99, 2026-12-19, a follow-up on my viewing)

**Goal.** Establish, beat by beat, how the last three and a half minutes of My Dress-Up Darling episode 24 relate to the manga: which beats are chapter 86's, which are another chapter's, and which are in no chapter, so that the episode can be ruled canon with a small divergence, canon with a major one, or mixed.

**What is already established, and is not yours to redo** (`/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/my-dress-up-darling.json` and its second read, `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verify/my-dress-up-darling.md`; read both before your first request): episode 24 adapts chapters 82 to 86 on two lineages; a fan wiki gives chapter 86 as pp. 1-3 and 7-8 in the episode; one fan caption track places the anime's own ending. The second read's findings 2 and 4 say what is still thin: no source read says in words what is original, and the page numbers given to chapter 86's scenes were inferred.

**My viewing of the episode (2026-12-19, on the licensed stream; times as I saw them).** The shoot ends and everyone says goodbye at about 19:27. Then Marin and Gojo ride a train together and walk home. Marin's 「好き」: it looks as if it is in her head, though she may say it very slightly aloud; he does not seem to hear. At about 22:15 she asks for a selfie with him. At about 22:50 the title logo shows in Japanese and the credits go. I do not know the chapter, and I did not look for the convention or the cosplay scenes.

**Ruled out.** Nothing is written to the database and no repo file is edited but your one verdict file. No stored
value is treated as true because it is stored, and none of my rulings is treated as a source.

**Read first, in full, in this order.**
1. Your agent definition (`.claude/agents/research-agent.md`).
2. The protocol of this pass: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/PROTOCOL.md`, and the sections of batch 26's protocol it names.
3. Your context file: `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/my-dress-up-darling.json` (our stored state as of today, made by a read-only script).

**The facts wanted.**
- **E1.** Chapter 86, page by page: each scene with its pages (the pages read, not inferred), and how the chapter ends.
- **E2.** The episode from 19:27 to 22:50, beat by beat with its time, from the caption track, read against my viewing above; say where the two differ.
- **E3.** For each beat of E2: the chapter and page it is on, in chapter 86 or in any other chapter (look at 87 and at the chapters around a train ride or a walk home after a shoot), or that it is on no page read. Name the pages read to say "no page".
- **E4.** For each scene of chapter 86 the episode does not show: whether a later episode could not show it (this is the series' last episode so far), and whether the episode's ending tells the same story beat another way (the confession: said or thought, heard or not, and what follows it in each).
- **E5.** Then, under the bar your definition holds (`T28`, its clause on a newly animated sequence among them): the standing that follows, with the share of the episode's running time that is in no chapter, and whether the change is to a scene's staging or to what happens in the story.

**What our checks say today, word for word. These report OUR labels and leave open that the stored side is the error.**
- `my-dress-up-darling: ep 13→ch47 (afg) anchored on a filler row — A1 forbids; junk anchor (delete, honest terminal on last canon/mixed ep) or wrong row type?`
- `my-dress-up-darling: 2 STRONG — 13: afl filler / afg canon (ch 44,45,46…), 24: afl filler / afg canon (ch 82,83,84…) (T4: a sitting, never an auto-flip; research with chapter accounting outranks both labels)`
- `my-dress-up-darling: 2 rows AFL calls anime-canon stored filler, unruled (13, 24)`
- The AFG continua's anchor for episode 24 is refused on every heal, its flag saying: `AFG continua frontier lands on a filler episode — A1 forbids the anchor … "pinEpisode": 24, "episodeType": "filler", "continuaEndChapter": 86`.

**Leads, not premises.**
- The chapter is read on a surveyed reader site through the shared tool, by the rules of batch 26's protocol ("A fan scan may be a source": calibrate first, the cap of page images, delete every page image after reading). `scripts/ingest/research/batch26/SCAN-SURVEY-3.md` says which reader holds which series and how a chapter's pages are listed.
- The caption track and how it is read: `scripts/ingest/research/batch26/SUB-SURVEY-3.md`. It is a fan copy of broadcast captions; my times above are the calibration it lacked.
- A video is not yours to watch, on any site. What a viewer saw is in my viewing above.

**Method.** Each fact with its sources, every quote exact and a gap in a quote marked with an ellipsis; two or more
independent sources for a settled fact (the protocol says what one lineage is). Ask a page for its own words around a
figure, since the fetch tool answers with a summary. Instant answers and content farms are cross-checks only.

**Output.** One file, by its absolute path, written as you go: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/my-dress-up-darling-ending.json`, in the shape the protocol
gives. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/my-dress-up-darling-ending/`: every scratch file goes there, by its absolute path. The shared tool for the
surveyed reader sites takes its clock from one folder for every agent of this wave: run it as
`WCGET_DIR=/private/tmp/claude-501/s/240214347823/scratchpad/rm99/wcget python3 -I scripts/ingest/research/batch26/wcget.py ...` from the repo's root.

**Budget.** 40 tool calls. The cap of page images for this ask is 30 (`--cap 30`). Effort: high, the session's.

**Safety.** Downloads in their own folder under your scratch folder, scripts in another, read with `python3 -I`;
nothing personal in any request; no bot check or paywall bypassed, and a figure a page carries in its HTML but marks
members-only is paywalled too; a page that refuses is reported as refused, with the page before it, and never tried
another way: no other user agent, no mirror, no cached copy. One route is open: the Internet Archive's copy of a
public page whose live host answered a challenge, a 403 or a country block, named as an archive with its capture date
and counted as the same source as the live page. Nothing posted. The repo is read and never written, but for your one
verdict file.

**Reply.** As the protocol's last section says, in my voice where it speaks of me ("I", "my rulings"), American
spelling. Then: what could not be reached (the page before, the page that refused, what getting in would take), your
tool-call count, and the paths you wrote.

# Research brief: my-dress-up-darling (RM99, 2026-12-19)

**Goal.** Establish from sources what My Dress-Up Darling episodes 13 and 24 adapt, chapter by chapter, so that their type can be ruled.

**Ruled out.** Nothing is written to the database and no repo file is edited but your one verdict file. No stored
value is treated as true because it is stored, and none of my rulings is treated as a source.

**Read first, in full, in this order.**
1. Your agent definition (`.claude/agents/research-agent.md`).
2. The protocol of this pass: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/PROTOCOL.md`, and the sections of batch 26's protocol it names.
3. Your context file: `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/my-dress-up-darling.json` (our stored state as of today, made by a read-only script).

**The facts wanted.**
- **F1.** Episode 13: which manga chapters it adapts, how much of each (whole, a part, a scene), and what in it, if anything, is in no chapter.
- **F2.** Episode 24: the same.
- **F3.** Where chapters 40 to 43 are adapted, if anywhere: our stored anchors end episode 12 on chapter 39 and start episode 13 on chapter 44.
- **F4.** For each of the two episodes, the standing that follows under the bar your definition holds (`T28`): canon, mixed or filler, with the chapter accounting that decides it.

**What our checks say today, word for word. These report OUR labels and leave open that the stored side is the error.**
- `my-dress-up-darling: ep 13→ch47 (afg) anchored on a filler row — A1 forbids; junk anchor (delete, honest terminal on last canon/mixed ep) or wrong row type?`
- `my-dress-up-darling: 2 STRONG — 13: afl filler / afg canon (ch 44,45,46…), 24: afl filler / afg canon (ch 82,83,84…) (T4: a sitting, never an auto-flip; research with chapter accounting outranks both labels)`
- `my-dress-up-darling: 2 rows AFL calls anime-canon stored filler, unruled (13, 24)`
- The AFG continua's anchor for episode 24 is refused on every heal, its flag saying: `AFG continua frontier lands on a filler episode — A1 forbids the anchor … "pinEpisode": 24, "episodeType": "filler", "continuaEndChapter": 86`.

**Leads, not premises.**
- Whether a subtitle track exists for this series, and how one is read as a source, is in `scripts/ingest/research/batch26/SUB-SURVEY-3.md`.
- The second season aired July to September 2025; a Japanese recap of an episode often names the volume or chapter it reached.

**Method.** Each fact with its sources, every quote exact and a gap in a quote marked with an ellipsis; two or more
independent sources for a settled fact (the protocol says what one lineage is). Ask a page for its own words around a
figure, since the fetch tool answers with a summary. Instant answers and content farms are cross-checks only.

**Output.** One file, by its absolute path, written as you go: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/my-dress-up-darling.json`, in the shape the protocol
gives. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/my-dress-up-darling/`: every scratch file goes there, by its absolute path. The shared tool for the
surveyed reader sites takes its clock from one folder for every agent of this wave: run it as
`WCGET_DIR=/private/tmp/claude-501/s/240214347823/scratchpad/rm99/wcget python3 -I scripts/ingest/research/batch26/wcget.py ...` from the repo's root.

**Budget.** 45 tool calls. Effort: high, the session's.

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

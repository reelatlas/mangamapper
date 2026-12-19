# Research brief: soul-eater-not (RM99, 2026-12-19)

**Goal.** Establish how many chapters Soul Eater Not! has and how they are numbered, in the magazine and in the collected volumes, so that the total we show and the chapter numbers our rows use can be ruled.

**Ruled out.** Nothing is written to the database and no repo file is edited but your one verdict file. No stored
value is treated as true because it is stored, and none of my rulings is treated as a source.

**Read first, in full, in this order.**
1. Your agent definition (`.claude/agents/research-agent.md`).
2. The protocol of this pass: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/PROTOCOL.md`, and the sections of batch 26's protocol it names.
3. Your context file: `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/soul-eater-not.json` (our stored state as of today, made by a read-only script).

**The facts wanted.**
- **F1.** The last numbered chapter of the serialization as the magazine printed it, with the count of installments, and the day the serialization ended.
- **F2.** The last numbered chapter and the count as the collected volumes number them, in the Japanese edition and in the English one, with the number of volumes.
- **F3.** Where the numberings differ, exactly where: which chapters are merged, split or renumbered, as a table over the stretch that differs.
- **F4.** Which numbering the pages use that say what the anime's episodes 11 and 12 adapt.
- **F5.** The figure that is the publisher's own main-story numbering (our rule `N36`: a total counts by the publisher's numbering), or "cannot be settled". Where two numberings are both the publisher's, give both and say it is a scope call: do not pick.
- **F6.** The figures AniList and MangaUpdates hold, as the two records in dispute, and why each differs, marked found or inferred. MangaUpdates' latest chapter is a record of scanlation releases: never a source for a total.

**What our checks say today, word for word. These report OUR labels and leave open that the stored side is the error.**
- `soul-eater-not: ep 12→ch42 (manual) exceeds the DISPLAY total 41 (same-edition band) — count-space value in a number-space instrument`
- `soul-eater-not: ep 12 CONTINUE ch43 (manual) exceeds the DISPLAY total 41+1 (same-edition band)`
- Stored: `total_chapters` 42 by my ruling of 2026-08-28 (`N35`, in your context with its reason), `latest_known_chapters` 41, 5 volumes, episode 12 ending on chapter 42.

**Leads, not premises.**
- Sources, in this order of weight: the publisher's own series or volume pages and the final volume's contents (try the publisher's product pages before saying they were not found); the Japanese Wikipedia article's infobox and volume list, read through its API (`https://ja.wikipedia.org/w/api.php?action=parse&page=<title>&prop=wikitext&format=json&formatversion=2`); the English publisher's volume list; a news report of the ending. A catalog that may copy AniList (MangaDex) is a cross-check only. Say where a citation sits: a reference on the end date does not cite a chapter count beside it.

**Method.** Each fact with its sources, every quote exact and a gap in a quote marked with an ellipsis; two or more
independent sources for a settled fact (the protocol says what one lineage is). Ask a page for its own words around a
figure, since the fetch tool answers with a summary. Instant answers and content farms are cross-checks only.

**Output.** One file, by its absolute path, written as you go: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json`, in the shape the protocol
gives. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/soul-eater-not/`: every scratch file goes there, by its absolute path. The shared tool for the
surveyed reader sites takes its clock from one folder for every agent of this wave: run it as
`WCGET_DIR=/private/tmp/claude-501/s/240214347823/scratchpad/rm99/wcget python3 -I scripts/ingest/research/batch26/wcget.py ...` from the repo's root.

**Budget.** 35 tool calls. Effort: high, the session's.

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

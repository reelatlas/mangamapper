# Research brief: ouran-high-school-host-club (RM99, 2026-12-19)

**Goal.** Establish from sources what Ouran High School Host Club's last episode adapts and which chapters the anime never adapted, so that the reading point stored on episode 26 can be ruled.

**Ruled out.** Nothing is written to the database and no repo file is edited but your one verdict file. No stored
value is treated as true because it is stored, and none of my rulings is treated as a source.

**Read first, in full, in this order.**
1. Your agent definition (`.claude/agents/research-agent.md`).
2. The protocol of this pass: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/PROTOCOL.md`, and the sections of batch 26's protocol it names.
3. Your context file: `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/ouran-high-school-host-club.json` (our stored state as of today, made by a read-only script).

**The facts wanted.**
- **F1.** Episode 26: which manga chapters it adapts, how much of each, and what in it is in no chapter.
- **F2.** The highest-numbered chapter any of the 26 episodes adapts, in whole or in part, and the episode.
- **F3.** The chapters up to that one which no episode adapts, as far as the sources say; where they do not say, say so.
- **F4.** Whether sources that state where a viewer should start reading after the anime agree on a chapter, what each rests on, and whether it follows from F1 to F3.

**What our checks say today, word for word. These report OUR labels and leave open that the stored side is the error.**
- `ouran-high-school-host-club: ep 26 continue_source 'manual' and no continue_kind — continue 37 (C6 / C7: a writer wrote one without the other)`
- Stored on episode 26: chapters "34-36 + anime-original finale (parallels vol-6 chs 25-26)", ending on chapter 36, a hand-set reading point of 37 with no kind and no note. My ruling behind the 37 is in your context (`C2`): it names two sites of the kind this project counts as cross-checks only.
- The series is ruled loose (`A40`): its episodes borrow chapters out of order, so our rows make no claim about order. Five of the 26 episodes hold an anchor.

**Leads, not premises.**
- Whether a subtitle track exists for this series, and how one is read as a source, is in `scripts/ingest/research/batch26/SUB-SURVEY-3.md`.

**Method.** Each fact with its sources, every quote exact and a gap in a quote marked with an ellipsis; two or more
independent sources for a settled fact (the protocol says what one lineage is). Ask a page for its own words around a
figure, since the fetch tool answers with a summary. Instant answers and content farms are cross-checks only.

**Output.** One file, by its absolute path, written as you go: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/ouran-high-school-host-club.json`, in the shape the protocol
gives. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/ouran-high-school-host-club/`: every scratch file goes there, by its absolute path. The shared tool for the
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

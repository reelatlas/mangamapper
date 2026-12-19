# Research brief: soul-eater-not, the Japanese side (RM99, 2026-12-19, a follow-up on my word)

**Goal.** Establish from Japanese sources how Soul Eater Not!'s chapters are labeled in the Japanese collected volumes and, if any source shows it, in the magazine, so that the publisher's count of 31 found from the English edition is confirmed or corrected before our rows move to it.

**What is already established, and is not yours to redo** (`/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not.json`, read a second time in `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verify/soul-eater-not.md`; read both before your first request): Yen Press's contents pages for all five volumes print Chapters 1 to 30 and a last chapter with no number; the Japanese Wikipedia's infobox says 全5巻 and 全31話 with no reference beside the count; a fan wiki numbers 42 magazine installments plus a 9.5. Unread so far: any Japanese volume's own contents (目次) and any magazine page. Routes the second read tried and what it found are in its finding 5: start from there, and do not repeat a route it closed.

**Ruled out.** Nothing is written to the database and no repo file is edited but your one verdict file. No stored
value is treated as true because it is stored, and none of my rulings is treated as a source.

**Read first, in full, in this order.**
1. Your agent definition (`.claude/agents/research-agent.md`).
2. The protocol of this pass: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/PROTOCOL.md`, and the sections of batch 26's protocol it names.
3. Your context file: `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/soul-eater-not.json` (our stored state as of today, made by a read-only script).

**The facts wanted.**
- **J1.** The chapter labels the Japanese collected volumes print (第N話, or other words), for volume 5 at least and for all five if a source shows them: the last label, whether a final chapter is printed with no number, and the count.
- **J2.** How the Japanese volumes label the short "JOT" extras, and whether they are counted among the chapters.
- **J3.** Any Japanese source that shows a number the magazine (Monthly Shonen Gangan, 2011 to 2014) printed on an installment: a table of contents, a chapter heading, a publisher's page for an issue, a library's record of an issue's contents.
- **J4.** What Japanese readers' own pages call the last chapters (a recap of the final chapter, a volume review that lists its chapters): leads, each named as a lead, never a source by itself.
- **J5.** Then: whether 31 holds as the publisher's main-story count in Japanese, is corrected, or cannot be settled.

**What our checks say today, word for word. These report OUR labels and leave open that the stored side is the error.**
- `soul-eater-not: ep 12→ch42 (manual) exceeds the DISPLAY total 41 (same-edition band) — count-space value in a number-space instrument`
- `soul-eater-not: ep 12 CONTINUE ch43 (manual) exceeds the DISPLAY total 41+1 (same-edition band)`
- Stored: `total_chapters` 42 by my ruling of 2026-08-28 (`N35`, in your context with its reason), `latest_known_chapters` 41, 5 volumes, episode 12 ending on chapter 42.

**Leads, not premises.**
- Where a Japanese volume's contents may be printed: the National Diet Library's search (a record may list 目次), a bookseller's or an e-book store's product page that prints the contents, a library catalog. Look each host up in `docs/read-from.md` before its first page: several stores are closed by their records, and a closed record is a stop.
- Square Enix's own apps and readers (Manga UP!, Gangan Online) list chapters by their Japanese labels; the second read reached only the first chapter on one of them and did not reach the other.
- A forum or a message board is a lead to verify, never a source. MyAnimeList's pages are closed to an agent by its record; do not open them.

**Method.** Each fact with its sources, every quote exact and a gap in a quote marked with an ellipsis; two or more
independent sources for a settled fact (the protocol says what one lineage is). Ask a page for its own words around a
figure, since the fetch tool answers with a summary. Instant answers and content farms are cross-checks only.

**Output.** One file, by its absolute path, written as you go: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/soul-eater-not-jp.json`, in the shape the protocol
gives. Your own folder is `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/soul-eater-not-jp/`: every scratch file goes there, by its absolute path. The shared tool for the
surveyed reader sites takes its clock from one folder for every agent of this wave: run it as
`WCGET_DIR=/private/tmp/claude-501/s/240214347823/scratchpad/rm99/wcget python3 -I scripts/ingest/research/batch26/wcget.py ...` from the repo's root.

**Budget.** 30 tool calls. Effort: high, the session's.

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

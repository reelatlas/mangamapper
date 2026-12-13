Of the 45 A rules, 25 are sound, 10 overlap a sibling, 5 contradict one, 3 are stale, 2 are unheld (A30, A44) and 2 are judgment calls. The pulls that matter are in three places: what an episode's END means (A8, A9 and A47 give three answers), whether A1 holds on loose series (A40 says no, and the census skips them), and what the screen shows on rows the rules say have no position (A44: nothing in the client reads that ruling). Everything is read-only. Rowcheck ends `ok`, and my own check passes: 45 of 45 ids, each once.

**The pairs that pull apart**

1. **A8 against A47: two definitions of END.** A8 says END is "the last mainline chapter the episode adapts in RUNNING ORDER … not the numerically largest chapter it touches" (fA-1). A47's first sentence says END "is the furthest mainline chapter the episode adapts (A4)" (fA-2). But A4 is the series coverage rule, not an episode's END (fA-3). The same "furthest" wording sits in `lib/sliver.ts`'s comment, while `sliverEnd` itself reads the trailing segment in running order, which is A8's shape (fA-4). The stored data follows neither rule literally:
   - 262 of 9,004 anchors with a chapter record store an END below the highest chapter that record lists, all of them manual (fA-6).
   - inuyasha ep 170 stores END 411 for the record "409, 411, 380, 512, 505-506, 383-385, 410" (fA-7). Running order gives 410 and "furthest" gives 512; the stored 411 is a third reading, the end of the main content.
   - `sliverEnd` also moves an owned tail to `end - 1` without checking that the episode adapted that chapter, so a record with gaps can end on a chapter it never touched (fA-5, reasoned, not measured).

2. **A9 against A2 and A8: mashle ep 24.** A9 lifts an END that sits below its START to "the highest integer chapter in the adapted list" (fA-8), with no exception for grafts. Its only enforcement is two history scripts; there is nothing in lib and no census class (fA-9).
   - The one stored break: START 73, END 72, record "73-74 + graft: 81", continue 74 (fA-10, fA-11).
   - A9 would set END to 81, a graft A2 forbids as position (fA-12). A8 gives 74. The stored 72 is neither.
   - Series coverage is the highest END, so mashle shows coverage 72 and continue 73, while ep 24's own continue is 74.

3. **A1 against A40: loose series.** A1 says no chapter anchor stands on a filler row, "from ANY source". A40 exempts loose series from "A1 outcome" (fA-13), and the census skips loose series before the A1 test (fA-14). So blood-blockade-battlefront ep 12 (filler, manual anchor START 1 END 14) is a break no class counts (fA-15). A second, counted break: my-dress-up-darling ep 13 is filler with an afg anchor 44-47 (fA-16).

4. **A1's words about adopted and side_source rows have no writer.** A1 says those rows "stay anchorless by A44" (fA-17). `syncAnchors` filters by type and by the suppression map only (fA-18), and rurouni-kenshin-2023 ep 34 (adopted) holds an afg anchor at ch 81 (fA-19).
   - `toEpisodes` hides such anchors on the rows, but `buildMapping` takes coverage and the frontier episode from every stored anchor, unfiltered (fA-20, fA-21).
   - So an anchor A1 forbids can still set the coverage and continue a reader sees.

5. **A44's display half is unheld.** A44 says a position-less row shows "the previous position" carried forward (fA-22). Nothing under `src/` reads the suppression map; `canonEpToCh` interpolates every canon or mixed row between two anchors (fA-23).
   - 24 of the 42 suppressed rows sit inside their series' frontier (fA-24).
   - Example: x eps 16-18 sit between ep 15 (END 41) and ep 19 (END 53), so the curve paints roughly 44, 47 and 50 on rows I ruled have no position (fA-25; those figures are reasoned, not rendered).
   - The writer half holds: no anchor stands on any suppressed row (fA-26).

6. **A47 against A44: rows whose only record is a sliver.** A47 calls such a row "a judgment call (A44 position-less, or the value stands)" (fA-27). A44 says a row whose only source is a weightless sliver has no position. A47's own witness, d-gray-man ep 66, has no anchor and is not in the suppression map, so it is in neither state and shows an interpolated estimate (fA-28).

7. **A25 against A19 and A41.** The curated-consistency filter treats a ruled flashback as an ordering limit (fA-42). ANSWERS.md already traces RM68 to this and call 5(b) answers it (fA-43), so I only cite it.

**Overlaps, stale wording, unheld**

- **Overlaps:**
  - A24's last clause is the whole of A26 (fA-34).
  - A38 restates A27's "synthesis never overrides a stale anchor" (fA-35).
  - A17's floor and A18's START clause are one test; the code holds both in `bridgeable` (fA-36).
  - A6's enforcement still names a one-shot history script; A44's map is now that triage (fA-33).
  - A12 carves a "first on-trend" START out of A10's "first chapter animated".
  - A31's position half is A4 plus A8.
- **Stale wording:**
  - A39 and A7 still name the retired anime-only types; the code skips filler and adopted or side_source rows instead (fA-29, fA-30, fA-31). A39's gap count still includes suppressed rows.
  - A11's superseded majority rule survives as live reasoning: "This clamp IS the majority rule" in `canonEpStartCh`, and in A15's why. A11 has no `retiredPhrases`, so the ledger check cannot catch it (fA-37).
- **Unheld:** A30. 298 of 4,572 manual chapter records hold prose outside the standard format, for example "3, 4 (most) + minor ch-5 pulls" (fA-32). The formatter covers AFG only.

**Confirmed held against the code:** A3, A5, A10, A13 to A16, A19, A21, A29, A33, A34, A37, A41, A42 and A46 (fA-38 to fA-41, fA-45 to fA-54). A46 is clean in data too: no anchor on the one parallel series.

**Questions for my ruling** (in `questions.jsonl`, each with a stored example)

1. **A44:** what does a reader see on a position-less row inside the frontier (x eps 16-18)? The previous position carried forward, the interpolated estimate, or an honest dash.
2. **A8 and A47:** for a scrambled episode, is END the last chapter in running order, the furthest chapter, or the end of the main content (inuyasha 170: 410, 512 or 411)?
3. **A9:** when END sits below START and the list holds a graft (mashle 24), is END 74, 81, or left at 72 with A9 retired?
4. **A40:** does A1 bind loose series (blood-blockade 12)? Retype the row or drop the anchor; exempt loose series in A1's own words; or move loose borrow-maps into annotations.
5. **A47:** a sliver-only row (d-gray-man 66): position-less under A44, let a sliver anchor stand, or leave it unruled?

**Limits**

- Not opened: `deriveAnchors`, `applyMuFrontier`, `upsertAnnotation`, `buildEpisodeList`, `audit-manga-coverage.ts`, PROTOCOL.md and research-agent.md. The rules resting on them carry `held_by_checked: null`.
- `held_by: gate` on a display rule means the client code computes the value; the brief's words fit writers better.
- Wave 4 committed census changes to main while I read. The census lines moved by 4 to 22; I re-read the A1 loop and the start check at the new lines and the logic is unchanged.

---

Answer: of 45 rules, 25 sound, 10 overlap, 5 contradict, 3 stale, 2 unheld, 2 judgment. END has three definitions, A1 has two holes, and A44's display half is unheld.
1. A8 against A47: two definitions of END; inuyasha 170 stores a third (fA-1, fA-2, fA-7).
2. A44: 24 position-less rows inside the frontier get interpolated, and no client code reads the ruling (fA-23, fA-24).
3. A1: blood-blockade 12 (loose, never counted) and kenshin-2023 34 (adopted, no writer gate), and coverage reads anchors the rows hide (fA-14, fA-15, fA-19, fA-20).
Could not settle: the code named above was not opened, and settling it means reading those symbols. The x 16-18 estimates are reasoned; a render would settle them. No page was refused (no web).
Surprised me: mashle 24 stores END 72 below its START 73, which no rule produces; and the repo's HEAD moved under me as wave 4 committed.
Tool calls: 52.
rowcheck: "54 rows: 39 code, 1 doc, 14 data, 0 web; 0 web unproven (read by the fetcher alone)" / "ok"
Files are in /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-A/:
- rows.jsonl, rules.jsonl, questions.jsonl
- data/anchors.jsonl, episodes.jsonl, series.jsonl, annotations.jsonl, analyze.out, detail.out, records.out
- scripts/analyze.py, detail.py, records.py, rows.py, rows_extra.py, rules.py, check.py
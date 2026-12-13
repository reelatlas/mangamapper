The C family's derivations hold in the data, but none of them reaches a reader today. The app never reads `continue_chapter`, its kind, its note, or `series.continue_from_chapter` (cv-1, cv-2). The series-level `continueFrom` the catalog builds is the furthest anchored chapter + 1, which is the end + 1 shape C2 retired (cv-4), and no component renders it (cv-3). So all 3,593 stored continues are correct-or-not with no screen to show it. The V family is in better shape: no table breaks the start order, no anchor's volume disagrees with its table, and every null volume lies outside its table (cv-45, cv-47, cv-48). It has one real contradiction, V5 against V7, which this pass already found (cv-43), and one unheld rule, V3.

## The C family (continue-read)

- **The app shows none of it.** `supabaseSource.ts:41` selects only `episode, volume, chapter, start_chapter` (cv-1). A grep finds no file under `src` that reads a continue column, and no `.tsx` that names `continueFrom` (cv-2, cv-3). The catalog's `continueFrom` is `String(Number(latestKnown.chapters) + 1)` (cv-4). That is the end + 1 shape C2 retired, and C8 says continue guidance is "never derived as frontier + 1". It is dormant only because nothing renders it.
- **Most stored continues tell the reader to reopen the chapter they ended on.** 2,668 of the 3,593 stored continues equal their own END, kind `open` (cv-5). 1,801 of the healer rows are open only because the next row's START equals this row's END (cv-6). `endOpenAt` opens an END on that alone, with no test that a source split the chapter (cv-8). Example: The Apothecary Diaries ep 7 (AFG 9-11) is told to open at ch 11 because AFG charts ep 8 as 11-13 (cv-7). This is C1 as written, but whether a shared boundary chapter really is "open" is a call for me (question 2).
- **C2 can be read two ways.** A hole is only an *unlisted* chapter inside the span (cv-9). A chapter the row lists in part inside its span is neither a hole nor finished, and the forward walk starts above END. So the walk passes it, although C2 says "covered means finished, not touched" and "a page-ranged or partial listing touches" (cv-12). Example: Yowamushi Pedal ep 3, span `'6 (p.4-20), 7, 8 (p.4-20), 9 (p.9-20)'`, continue 9 [open]. The first three pages of ch 8 are passed over (cv-10). 79 rows have this shape (cv-11).
- **C6 contradicts C1.** C6 says a curated continue's kind is `walk`, and that `open` is C1. A curated C1 straddle cannot be both. 532 curated straddles are stored `open`, for example Shugo Chara! ep 65 (continue 28 = END 28) (cv-55, cv-31). The 11 rows still carrying the retired kind `parity` are already in ANSWERS (cv-26, cv-27). The healer stores no END + 1 outside `post_series`, as C6 says.
- **C7 is stale.** It still opens on "The parity healer fills only ABSENT metadata", and its why ends at parity (cv-28, cv-29). The code holds it. But `isCuratedContinue` counts only `manual`, while C7 calls manual and source curated. The healer and the census each add `source` by hand at their own call site, so the definition lives in three places (cv-17 to cv-19).
- **Continues outside every C check.** Loose series are skipped by both the healer and the census (cv-20, cv-21). 16 continues on 5 loose series are checked by nothing (cv-22). One is To Love-Ru ep 32: a healer continue of 44 under an END of 143 (cv-23). Separately, Blood Blockade Battlefront ep 12 is typed filler yet carries an anchor (END 14) and a manual continue. A1 forbids that, and the walk never visits a filler row (cv-24, cv-25).
- **Stale text and a misfiled rule.** C9's supersession line names "anime parity" as its successor (cv-30). The `c3.ts` comment names a census class, `continue_skip_unnoted`, that no longer exists (cv-14, cv-15). C3's word test passes any curated note containing "already" (cv-16). C4 is a research-confidence rule held only by a batch-15 doc, filed in the continue family (cv-32).
- **What holds:** C8's 40-chapter band is in the code as written (cv-33). C5's finale clause holds: no `post_series` continue sits above total + 1 (cv-37). The unchecked manual holder of `continue_from_chapter` is already in ANSWERS (cv-34).

## The V family (volumes and boundaries)

- **V5 contradicts V7**, already in ANSWERS (cv-43). The continua boundary insert sets no source (cv-41). The backfill then deletes every row labeled wikipedia for that manga (cv-42).
- **V1 pulls against V2.** The parse gate is a greedy scan: a start not above the last *kept* start is dropped (cv-38). V2's own why says "A greedy scan picks the wrong row" (cv-39). One too-high start would drop every later true row before the healer ever sees them. No stored table shows this today (cv-45).
- **The boundary census is narrow.** Its classes read only wikipedia rows that have a page (cv-44). The 182 research rows and the 6 tables that mix sources are not checked for order (cv-46).
- **V3 is unheld.** There are four readouts. Two use different fallback formulas: the catalog's ceil ratio (cv-49) and the display's floor per-volume step (cv-50). A third, the boundary-only `volumeForChapter` the writers use, is not named in V3's enforcement list (cv-51). V3's why itself records the drift (cv-52). The clause "an estimated row must never contradict a curated neighbour" is checked by nothing.
- **Overlaps.** V9 restates V1's derived-end reason, and V6 closes the final volume, which V9 says stays open. V10 is largely redone by V11's write-time derivation (reasoned; I did not open the apply scripts).
- **Sound and held:** V4 (cv-53), V8 (cv-54), V11 (cv-47, cv-48) and V2's weights and wipe (cv-40).

## Questions for me (`questions.jsonl`)

1. **C2: should a reader see the per-episode continue now, and in what form?**
   - The walk's value with its note.
   - The value alone, the note behind a tap.
   - Nothing yet, as now.
2. **C1: is a chapter the next episode starts on "open" even when no source records a page split?** (Apothecary 7/8; 1,801 rows)
   - Keep it open.
   - Open only on a recorded page split.
   - END + 1 always, with the shared chapter named in the note.
3. **C8: which number is the series' one continue-reading line?** Mashle ep 24, END 72: the catalog builds 73, the walk says 74, AFG says 75. 32 of 85 series disagree somewhere; Hunter x Hunter reads 186 / 185 / 185 (cv-35, cv-36).
   - The walk on the last episode.
   - AFG's continue-from where AFG owns the frontier, else the walk.
   - The furthest chapter + 1, as now.
4. **C2: is a chapter adapted only in part, inside the span, a place to open the book?** (Yowamushi Pedal ep 3; 79 rows)
   - Yes, it is a hole.
   - No, it is covered.
   - Keep the continue, and name the chapter in the note.

## What I could not reach or settle

- The census file and `rowcheck.py` have uncommitted edits in this tree while I read: another session is working there. My quote moved from line 1063 to 1075 (cv-44). The class logic I quote was found again at its new lines.
- I did not read the apply scripts or `volumes-backfill` main whole, so V6's checked value is null and V10 is reasoned. I did not trace V8's clause that no flag is filed when nothing was written.

---

- Answer: the C rules hold in the data, but the app shows no continue (cv-1); V holds except V5 against V7 (already in ANSWERS) and V3, which nothing checks.
- Finding 1: no screen reads any continue column, and the catalog's own `continueFrom` is max + 1 and not rendered (cv-1, cv-2, cv-4).
- Finding 2: 2,668 of 3,593 continues reopen their own END; 1,801 do so only because the next row starts on it (cv-5, cv-6, cv-8).
- Finding 3: a chapter adapted in part inside the span is never the continue, against "covered means finished" (cv-9, cv-10, cv-11).
- Not reached: apply scripts and `volumes-backfill` main whole (would settle V6 and V10); no page refused, no web was used.
- Not settled: the census file was being edited by another session during my read (cv-44); a re-read after that session commits would settle it.
- Surprise: the walk is fully built and audited, yet the app has no line that shows its answer, and the app's own series continue is the retired end + 1.
- Tool calls: 45.
- rowcheck: `55 rows: 32 code, 3 doc, 20 data, 0 web; 0 web unproven (read by the fetcher alone)` / `ok`; my id check: `ledger ids 20 (c.ts + v.ts); rules.jsonl lines 20; ok`.
- Files: /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-CV/rows.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-CV/rules.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-CV/questions.jsonl, /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-CV/scripts/ (count.py, count2.py, count3.py, count4.py, mkrows.py, idcheck.py), /private/tmp/claude-501/s/012847902297/scratchpad/q12/fam-CV/data/ (anchors, bounds, episodes, series .jsonl; count.txt, count2.txt, count3.txt, count4.txt, grep-app.txt)
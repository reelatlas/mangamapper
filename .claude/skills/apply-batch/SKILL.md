---
name: apply-batch
description: "Step 5 of the data cycle (P1): turn curated research verdicts into stored data through the typed ruling maps and the mechanical gates, the dry run read first as the proposal. Use when a research batch's verdicts are ready to apply, or when Sean says apply the batch. Not for running the research (research-batch), not for the pass after a batch (consolidate), and not for a new rule's mechanism (add-rule)."
argument-hint: '[the batch]'
---

# /apply-batch — verdicts into data (step 5 of the cycle, `P1`)

Research produces claims. This skill is where claims become stored data,
and it is the highest-stakes step in the pipeline: a bad apply writes a
wrong number that renders to users and outlives the session that made it.
Rewritten 2026-08-26 (restructure T3.4) for the typed rulings and the
mechanical gates; the principle is unchanged.

## The curation principle (`P10`)

**The curated map decides, never the agent's field shape.** An agent
proposing `263 → 253` on a filler row is answered with a DELETION, because
`A1` forbids the anchor — not with the repair it asked for. Every curated
decision is a `RulingEntry` with its reason: for the current batch, in the
batch's apply script maps (the reasoning inline IS the record), extracted
to `scripts/ingest/lib/rulings/applied/batch-N.ts` when the batch closes
so `docs/rulings.md` can answer "why was X deleted" in one hop.

Anything an agent proposes that is not in a curated map gets REPORTED, not
applied.

## The recap baseline (Sean 2026-08-28 — a standing process rule)

Whenever a row is named in a recap — a landing, `WAVE*-RECOVERY.md`, THE
DECISIONS, an apply dry-run, the apply recap — every episode is ONE LINE,
stored first, then the delta:

    ep N — stored: {canon|mixed|filler} [+ annotation kinds] → proposed: {same | new type | annotation change | no type change}

The series is the table's TITLE when a table covers one series (no series
column); a table that mixes series carries a `series` column first — either
way a row is never shown without its series (Sean 2026-08-28).

A block of retypes is a TABLE, never a sentence ("12 rows → filler" is not a
recap). Unchanged rows in the ask still show their stored type once — that is
the baseline Sean reads against. Identity/date-only repairs still show the
stored type. GENERATE it: `research/batchN/baseline.ts <verdict.json>` prints
the block from the DB + the verdict (P5 — it cannot drift); paste it into the
recovery record and the decision list, and make every apply script's dry-run
line carry the stored type beside the stored value. A recovery record or a
decision list without it does not ship — **and neither does the CHAT recap
(step 4 of the cycle, the stop for Sean, the post-apply report): the table
goes in the message itself, every changed row, unchanged rows in one summary
line after it. Never point Sean at the file for the baseline.**

## Sequence

1. **Read `docs/STATE.md`, then the verdicts — do not skim them** (`P15`).
   Mechanically scan each summary against its own rows for contradictions
   (`R25`); the verifier's findings (`R24`) are inputs to curation, not
   optional reading.
2. **Curate.** Approved decisions go in the maps with reasoning. Type
   corrections → `EPISODE_TYPE_OVERRIDES` (`T6`); air dates →
   `AIR_DATE_OVERRIDES` (`G53`); real broadcast-order deviations →
   `AIRDATE_ORDER_ACK` (`G54`); counts → `COMMUNITY_COUNT_OVERRIDES`
   (`N3`); numbering → `SOURCE_NUMBERING_SHIFTS` (`N11`); chapter totals →
   `CHAPTER_SPACE_OVERRIDES` (`N35`); a source status →
   `SOURCE_STATUS_OVERRIDES` (`T22`), moved onto rows by heal-source-status — all under
   `lib/rulings/`, never a direct row write. Deletions cite `A1`/`A6`;
   curated anchors/continues cite `A24`/`C5`; a repair on a derivation-tier
   row flips the source to manual (`P8`). CONTINUES ARE DERIVED (`C2` amended
   2026-12-13, the point flows forward): after the anchors and annotations land, the
   coverage healer derives every continue from the spans
   (`lib/coverage.ts#walkContinue`); the apply writes a curated continue
   ONLY where the verdict carries page-level facts the walk cannot see, and
   only through `lib/continues.ts#writeCuratedContinue` (`C7`) with a kind
   from `open | walk | post_series` (`hole` retired 2026-12-13, `C6`) and the walk's own note prepended
   — a curated value that merely restates the walk is dead weight, and one
   that disagrees with it lands in `continue_offwalk_curated` for Sean. A curated continue
   RULED wrong goes through `lib/continues.ts#planContinueRulings` (batch 26 wave 5,
   2026-12-16): where the ruled value is the walk's, the row is RELEASED to the
   healer (`continue_source` → healer, nothing else; the heal after the apply writes
   it, and `continue_offwalk_healer` lists it until then); elsewhere it stays
   curated at the ruled value, held to the row as read, and goes into
   `lib/rulings/curated-continues.ts` so the census reads the disagreement as ruled.
3. **Dry run** — the batch's own apply script, `research/batchNN/apply-*.ts --dry-run` (the runbook: there is no `apply-research-batch-N.ts` any more; those are in `history/`). Read the output as
   a proposal. Every line is a change you are authorising.
4. **Apply.** The script is idempotent and file-driven; re-running as later
   verdicts arrive is expected — UNLESS a verdict was written against a
   pre-renumber numbering: HOLD it (`HELD_FILES`, `P16`) or a re-run
   resurrects rows that no longer exist (the mashle lesson).
5. **Re-resolve** any series whose types or numbering changed, so
   stale-zone healing removes stranded rows.
6. **Healers** — `npm run heal` (the roster, in order: `P20`).
7. **Verify** — `npm run census` (`verify-series-display --all` must show 0
   failing; `audit-ui-truth`).
8. **Explain every census delta** (`P17`). `ruling_violation` MUST be 0
   (`P18`) — a writer bypassed a gate; fix the writer.
9. **Save point** — changelog §12.N entry, `docs/STATE.md` written last,
   commit whose message reads as the ruling record, push.

**Where a list's sources come from (`R32`, my calls 77 and 80 of
2026-12-17).** A researched list (a `manual` or `wiki` position's rows in
`episode_chapters`) names what it was read from as rows of
`episode_chapters_read_from`, one a source. They come from the verdict: each
of its sources for that episode, with its kind, what it tells (`mapping`,
`chapters` or `episode`), whether the copy was an archive's, and its site,
the id of its record in `scripts/ingest/lib/read-from/` where one exists
(`siteOf` finds it from the URL). A citation of a site with no record is
written as it is, and the census lists it (`read_from_outside_register`);
the record is added when the list is seen (`docs/runbook.md` §7). A reading carries them as the
list's `sources`; the readings' apply writes them with the rows, through the
one writer.

`READ_FROM_REQUIRED_FOR_RESEARCH` (`lib/episode-chapter-readings.ts`) has
been on since 2026-12-17 (`48c9efc9`): `checkReading` refuses a research
writer's list answered with rows and no `sources` ("sources is required: …
copy them from the verdict's sources for this episode …"): the refusal means
the list's sources were not carried over, never that the list is wrong. Put
them in from the verdict and check again; never switch the constant off to
get a batch through. A derivation writer's list is never asked. The lists
written before the switch are the census queue
`researched_list_without_read_from`, worked off by the back-fill and by
research, never a reason to hold a batch.

## When the batch closes

Extract the script's curated maps to `lib/rulings/applied/batch-N.ts`
(one entry per decision, reason verbatim, `ruledBy: 'Sean'` where he
ruled), add it to `lib/rulings/index.ts`, move the script to
`scripts/ingest/history/` (`P34` — never run again), `npm run ledger:docs`,
`npm run system:census`.

## Traps this pipeline has actually hit

- **An EVENT roster script runs only on its trigger, after you have READ it, with `--dry-run` first where it has one — and a script with no dry-run is never assumed to have one** (INCIDENT-2026-09-05, `P40`): `audit-titles.ts` (now `history/audit-titles-RETIRED-2026-09-05.ts`) was run to apply one exclusion and deleted six series through a cascade against a stale fixture index; `afg-expansion.ts` has no dry-run and created a series when the flag was passed. `wiki-episodes-backfill.ts` HAS one since 2026-09-07 (`--dry-run`): its first catalog run refused a wrong +14 lock on re-zero that a live run would have written — use it before every event run. Never run a script for its side effect; find the ruling map its job belongs to.
- **A confirmed default lands as a T6 PIN, never as a no-op** (batch 24 wave 1, 2026-09-07 — the S3 verifier): `type_default_unclassified` retires only on a T6 pin or an AFL number, and `deriveVisibility` publishes on the pin, so a lane-T verdict's "CONFIRMED AS STORED" entry goes into EPISODE_TYPE_OVERRIDES with the verdict as its reason — that is the class's retirement path for a season AFL never lists.
- **A curated note never leads with a healer prefix** (batch 23 apply + the curated conversion, 2026-09-08): `C7`'s outcome check (`curatedOverwritten`) reads the note's PREFIX — a manual row whose note starts with 'C2 walk (2026-09-07)' (or the old parity shapes) lists as a ruling violation. Lead a curated or converted note with its own marker ('CURATED (…)', 'CONVERTED to the walk (…)') and keep the walk's text behind it; the first conversion run put the walk prefix first and lit 179 violations.
- **The healer owns continues; the apply writes facts** (`C2` amended 2026-09-07 — supersedes the T24-landing line 'a continue equal to the END is derived'): an open END (kind open) IS stored, by the healer, from the span's page split and the next row's START; a value equal to END + 1 is never stored. The apply never restates what the walk derives — dry-run the healer on the series after the anchors land and read its lines as the continue proposal.
- **A word a dry run prints for a stored column is read against the labels registry before the apply** (the conversion of 2026-12-14, `C6`): `convert-curated-continues.ts` chose the stored word itself and printed `[default]` on seven of 47 lines, the walk's own word for END + 1, which is never stored; the healer had been written to `kindFor` on 2026-12-13 and this event script had not. The census caught it after the write (`label_outside_list` 0 → 1). An event script takes a stored word from the lib function the healer uses, never from a copy of its test; `docs/labels.md` lists every word a column may hold.
- **A row given its own source name is given room beside the rows it shares a key with** (RM58 fix 2, 2026-12-12, `V7`): before a writer's rows take a source of their own, every other writer that deletes and reinserts the same key is read, and made to skip the rows it does not own (`lib/anchors.ts#boundariesBesideHeld`), a disagreement flagged. Naming the AFG continua's boundary `afg-continua` alone would have failed the Wikipedia backfill's insert after its delete had run.
- **A flag a writer must not lose is filed by its condition** (RM58 call 8, 2026-12-12, `A48`, `V7`): `fileFlagOnce` files nothing while any open flag of the same series key and kind exists, so the flag carries a `condition` in its detail and goes through `lib/anchors.ts#fileFlagByCondition`, which dedupes on the condition as well. An open `count_mismatch` would otherwise have hidden a new misalignment flag.
- **A researched sentence, START or END is written by the lib's one writer, never by the batch's script** (batch 26 wave 1, 2026-12-16, `P2`): `lib/anchor-research-write.ts` plans purely (each change held to the value its verdict read; A44, A1, A10, A47, the volume at write, P8's move to manual) and applies by one compare-and-set UPDATE a position. A FIRST POSITION, for an episode that holds none (RM89 wave 6), goes through the same writer and the same plan as the changes, never a script's own INSERT: a map's `first_position` entries, held on no row, A1, A44, A10, A47 and an unruled back-jump (`isRearrangementAnchor`, A41, read on every END a plan places or changes: its `rearranged` or `graft` annotation stored, or an `annotation_new` entry of the same map, written first through `upsertAnnotation`, never over a stored one), inserted before the changes and before the `delete_position` of the carrier it replaces, which is held to the sentence, START and END the ruling read. A batch's note words on a row it writes are APPENDED after ' | ', never written over the note: batch 24's whole-note upsert, cut to 600 characters, would have dropped earlier rulings' words and, on 71 of Saint Seiya's 74 rows (counted 2026-12-16), `N22`'s per-row marker, read today only by the history scripts that migrated. A CORRECTION of stored words is never a whole-note write either: its words go IN PLACE of the words it names as untrue, found exactly once in the stored note (else refused, naming the count), and every other word of the note is kept as stored (`R33`, my ruling of 2026-12-20); where the replaced words came from is kept in the ruling's record, never in the note.
- **A ruling's stored words are read from the rows, never from `docs/rulings.md` alone** (batch 26 follow-up A, 2026-12-16): the batch-12 ajin graft entry named episodes 12 and 13 while batch 15 had narrowed episode 12's row and left the entry unmarked; writing the ruled words on both would have widened episode 12 again. A later ruling marks the entry it overtakes in place (`retiresWhen`, 'OVERTAKEN …') in a commit that lands with the apply, never before it; an A6 deletion plans its honest terminal on the last canon or mixed episode in the same apply or goes back to Sean; and a note or an annotation's words are corrected through `lib/anchor-research-write.ts#planNoteCorrections` and `lib/annotation-research-write.ts`, put in place of the untrue words they name (`R33`, found once in the note) and held to the words they correct.
- **Repairs on derivation-tier rows get wiped** (`P8`): a repaired value on
  `mu` / `afg` / `afg-continua` is deleted by that source's next re-derive.
  Flip the row to `manual`. Batches 15/16 forgot — 14 rows once carried a
  `retiresWhen: 'P8 check…'`; `docs/rulings.md` holds none today (read 2026-12-08).
- **Regime maps launder bad data** (`R29`): `REORDER_REGIMES` is a WAIVER of
  the order guard; it once turned a corrupted verdict into a "ruled"
  annotation. List a series only for verdict-documented pervasive reorder,
  and every derived annotation must match a jump the verdict describes.
- **Agents write spans as `episodes: [3, 201]` meaning 3 THROUGH 201** while
  the contract is a LIST. Check the shape.
- **Stale verdict files re-apply on every run** (`P16`): after a
  renumbering, HOLD the files written in the old space.
- **Historical apply scripts revert later rulings** (`P34`): three in
  `history/` would (fotbs span, AoT ep 87, dr-stone row 95). Never run one.
- **A missed edge deploy ships silent drift** (`P3`): any `lib/` change in
  the apply → rebuild + deploy every bundle; `npm run system:census` proves the
  bundles are current.
- **Deploy edges OFF the cron minutes** (2026-09-07): the §12.155 deploy landed at :40, the hourly refresh-afl's minute, and killed that invocation mid-run (run_stuck; heal-stuck-runs marks it). The deploy is `npm run deploy:functions`, which refuses inside a run's window: consolidate skill ▸ "2. Lib → edges" ▸ "The command".
- **A one-shot migration must be keyed PER ROW, never on a sentinel value** (`N22`, batch 20 wave 2): the saint-seiya −1 migration was guarded on v8's end, so rows applied afterwards in the old space (batch 17's 43-72) were never touched and nothing tripped for two days. Stamp a marker on every migrated row and select on its ABSENCE; prove the outcome with a census class (`anchor_volume_mismatch`: stored volume vs the boundary table's volume for the chapter).
- **File-driven apply + a curated overlay beats hand-copied maps at scale** (117 anchors in wave 2): the verdict JSON is the record set, the overlay (`ANCHOR_OVERRIDE` / `CONTINUE_OVERRIDE` / `*_REJECT` / `*_DROP`) is the ruling — every deviation from the file is a keyed entry with its reason, and the dry run prints "(overlay)" beside each one.
- **Per-episode ruling maps must MERGE entries for the same series** (`toMergedRecord`, 2026-08-27): `toRecord` was last-wins, so a batch-20 golden-kamuy title entry silently lost to batch 19's 45/46 — the tell was the healer's count ("17 ruled rows checked" where 37 were ruled). Read the assert counts as the outcome check after every map edit.
- **A renumber (N11) moves ROWS; anchors and annotations are keyed by number and must be RE-KEYED old → true in the same apply** (shugo-chara: 76 → 74 … ascending so each target is vacated first; the resort itself runs on the AFL write path, so the series is re-fetched + `resolveSeries`'d in the script, and a `resort` span makes `translateEpisodeNumber` refuse bare numbers there).
- **A renumber re-key must sweep EVERY rulings map, `applied/` included** — the wave-3 shugo-chara resort re-keyed G53 and A45 but missed `ZONE_ACKS` (the A7 bounds in `applied/batch-17.ts`); the verifier found it a wave later. Grep `lib/rulings` recursively for the series id and every key in the span before the apply.
- **A same-kind annotation upsert REPLACES the stored fact — no A45 needed** (`upsertAnnotation` keys on series + episode + kind; TMM 38's new partial/rearranged replaced the old ones). An A45 entry for a kind you re-insert would delete the new fact on every heal. A45 is for a kind that must NOT stand any more (shugo 91/92's divergence; 92's title-keyed graft).
- **A cron re-resolve rebuilds rows from AFL alone and can drop a wiki-backfilled row and re-floor the counts** (5D's 145 + 154 → 155, caught by the census's contiguity check): after any apply that inserts rows a source lacks, the ruled path is resolve → wiki backfill → heal, and `translatedMax` keeps the floor honest; row provenance on episodes is the durable fix (queued).
- **A continue on a row whose anchor the same apply deletes lands NOTHING**
  (wave 6, regenesis): `writeCuratedContinue` UPDATEs chapter_anchors by
  (series, episode) and raises no error on a missing row. Place the continue
  on the surviving terminal row — the verifier caught it pre-apply. Move it
  by `CONTINUE_MOVE` (wave 9 erased: the verdict placed the continue on ep 12,
  whose mu anchor was deleted under A1; the overlay moved it to the surviving
  terminal row 11). Read every deletion against every continue before the dry run.
- **An A45 retirement can collide with a standing T26 ruling** (wave 5, 2026-08-28):
  the gate refuses the healer's own re-insert (dragon-ball-super 78
  `rearranged`). Right fix: update the STANDING_ANNOTATIONS entry to the
  ruled state; never bypass the gate, never delete the retirement.
- **Canon rows on a `parallel` series must be PINNED in T6** (T30):
  `aflAnimeCanon` is `filler` on a manga-kind series, so an unpinned lifted
  row re-derives to filler on the next resolve. The wave-5 apply pinned all
  11; check the pin whenever a parallel row's type moves.
- **A repair the verifier refuted is not a repair** (`R24`): the
  saint-seiya "+2 from 50" and the rayearth 14-chapter conclusion were
  refuted before apply; curation reads the verifier first.

- **A chapter range inside note text is not a page count** (A47's first census run, wave 8; history, since the sliver parsers of `lib/sliver.ts` fed classes retired 2026-12-20, §12.199: kimi-ni-todoke's `46 — 44-45 skipped` and detective-conan's `638 (opening of the 638-640 …)` parsed as 2- and 3-page tails). The rule that stands: read every new listing class's first run for false positives BEFORE reporting the backlog.
- **The END-side normalizer in the apply (A47), retired**: curated anchors went through `sliverEnd` with the next anchored row's START, the dry run printing "(A47 normalized from N)"; retired 2026-12-20 (`docs/changelog.md` §12.199). In its place the edges are read from the position's own rows by `lib/episode-edges.ts`, and a package hands its rows to the anchor writer (`lib/anchor-research-write.ts`).
- **Row-less landings are legal by ruling (A42, wave 8)**: an anchor on a row AFL has not staged (orient's EMPTY page, one-piece-log 7-21) lands and is listed under `anchor_without_row`; the display synthesizes the row. Never mint the row from research in the apply — a row lineage is a G57 decision.

- **A row-less entry interpolates between its anchors** (wave 9, cells-at-work-code-black): landing a finale anchor plus one frontier anchor on an entry with ZERO episode rows rendered a false back-jump (`verify-series-display` FAIL: "ep 10 starts ch 10 below ep 9's 17") because the synthesized rows in between were interpolated across a reorder. On a row-less entry land the whole verified map with `rearranged` on the jump row, or nothing — never two anchors across a reorder.
- **A back-jump anchor's continue is the walk's** (shippuden 112, 2026-09-03; superseded 2026-09-07 by `C2` amended): land the anchor + `rearranged` and let heal-coverage-continues derive the continue (the first chapter not finished so far, the already-adapted stretch named in the generated note); a curated continue is for page-level facts only.
- **A retyped position-less row past the last anchor needs its A44 entry in the same apply** (erased ep 12 → mixed): `frontier_tail_null` lists a canon/mixed row past the terminal that renders null; the ruling that makes it honest is `ANCHOR_SUPPRESSED` (A44), not an anchor.

- **Derive every anchor's VOLUME from the boundary table in the apply** (waves 10-11): agents copy the START's volume or a neighbor's; the derivation caught four wrong volumes on FotNS and two on kingdom. Print "(volume derived: agent said vN)" beside each move.
- **Merge a block's sub-block files into one episode-sorted list per series** (waves 10-11): a fence-row repair delivered by one sub-block must ride as an overlay on the stored manual row, never as a second anchor write. (History: the A47 normalizer needed the NEXT anchored row's START across seams; retired 2026-12-20, §12.199, the edges now read from the position's own rows by `lib/episode-edges.ts`, a package handing its rows to the anchor writer.)

- **A new sentence is read through the walk before its dry run** (batch 26 wave 6, 2026-12-17): the words "not in", "relocated", "flashback", "omitted", "condensed" and "pulled forward" inside a sentence make `lib/coverage.ts#spanReadings` read the chapter as never adapted (btooom 12, ruled and applied, was corrected the same hour). A sentence says what the episode adapts; what it leaves out is the row's note.
- **A list's apply is followed, the same sitting, by rows for every position whose sentence the plan changed, the neighbors too** (project-arms, 2026-12-17: six neighbors' stored rows still said the old lists; census +8). A neighbor's rows are written from its ruled sentence into a readings folder of their own and held by `check-episode-chapter-readings.ts`. A neighbor whose list became plain has no replacing path yet (`NEIGHBOR-FLAGS.md`).
- **After a sentence apply, two census classes are read for the series before the report** (project-arms, 2026-12-17): `walk_touch_offrows` (a stored row the walk reads otherwise) and `continue_offwalk_curated` (a hand-set continue the new sentence left off the walk). A hand-set continue whose ruled value is now the walk's own is released through `lib/continues.ts#planContinueRulings` (`C5`, `C7`), a dry run first.
- **`review` is passed only by an apply that writes annotations** (the audit of 2026-12-17 on the entry of 2026-12-16): a sentence, START or END change alone never sets `series.asterisk_review`; the column means an annotation waits for my look.
- **On a loose series (`A40`) the healer walks nothing**, so its dry run proves nothing about a deletion there; and once an `A45` entry is merged, the apply runs before the next heal or the dry run is made again (blood-blockade-battlefront, 2026-12-16).
- **A ruling that lands through several writers is ONE script, one hash** (RM99, 2026-12-19; kit:B63): Soul Eater Not's re-base touched the position, its rows and sources, its annotation, its continue and the `N35` map; My Dress-Up Darling's a type, a first position, three annotations and three lists. One script under the run's folder calls each writer's own planner (`planResearchedChanges`, `planWrite`, `planAnnotationCorrections`, `planContinueRulings`, `planEmptyings`), prints each plan stored value first, and hashes them as one; `--apply --expect-plan H` writes them in order. A type assert-overrides writes is planned as ruled, said in the dry run's first lines, and the apply refuses until the row carries it. Read what each plan holds to before ordering the applies: a continue released to the walk is held to the walk as it reads today, so a package whose total moves applies before assert-overrides moves it.
- **An apply is run once, its output to a file read afterward** (RM81 wave 2, 2026-12-20): a command line that ran `--apply` twice, to read its tail and then to grep it, was refused the second time only by the package's own hash. And a `reshown` row is read against the extent of its earlier showing before an edge leans on it: My Hero Academia 114's row for chapter 258 was stored re-shown on three teaser pages of episode 113, and the edges of §12.199 moved its START off the chapter it first adapts in full.
- **When a rule changes under a verdict, its weight and reason lines are read again before an edge is kept by the rule's letter** (RM81, 2026-12-20, `A47`): wave 2's research weighed three closing pieces on Demon Slayer a teaser the next episode replays; the package kept the ENDs on them because the END had just been ruled "at any size", and my answer the next sitting went back to the research's reading (a glimpse; `rulings-w2-demon-slayer-glimpses.ts`). A kept edge names the weight it overrides in the package's header and in the recap put to me.
- **zsh does not split an unquoted variable**: an apply line kept in `$L` reaches the script as one argument and is refused. Type the flags out, or pass `${=L}`.
- **A47's hold needed evidence of size, retired** (Dai wave 13, Sean 2026-09-02): `sliverEnd` held only on a page-marked count ≤ 5 or teaser wording, and an END held with no count was curated with an `END_OVERRIDE` (dai 23 / 25 / 28 / 29); retired 2026-12-20 (§12.199) with the five pages. In its place the edges are read from the position's own rows by `lib/episode-edges.ts`, a package hands its rows to the anchor writer, and an edge that stands where the rows would move it is an entry in `lib/rulings/edge-holds.ts`.
- **A source numbering shift is converted AT WRITE, never stored and fixed later** (Dai 349 → printed 348, wave 13): verdicts delivered in a list space land through the ruled `sourceShifts` (chapter / start / continue / every chapter number inside chapters_adapted and annotation strings), the stored volume table and any source pin are re-based FIRST so the volume derivation reads the ruled space, the note records `list N → printed M`, and the one record the shift cannot express (a slot the printed space does not number — the 番外編 at list 122) is rewritten as a `side_story` annotation, never a number. Then the healers must converge: a healer that re-clamped on every run (latest_known 349 → 348) meant an upstream writer was not reading the ruled space — fix the writer (`bestLatestKnown`), never the data.
- **A single source's straddle mark does not advance an END** (dai wave 14, Sean 2026-09-03 — the existence clause on A47): when two verifiers find the fandom alone crediting a trailing share, hold the END at the two-source chapter by an entry in `lib/rulings/edge-holds.ts` (an `END_OVERRIDE` until §12.199) and stamp the `partial` single-source via a note suffix; the continue is unchanged. Two sub-blocks of one wave called the identical shape both ways — reconcile the fork ACROSS files before Sean sees it, as one decision.
- **A prior wave's fence rows can arrive as repairs from several sub-blocks at once** — reconcile by field across files (a python pass over `repairs[]`) before curating; the 59 START fork (A/E 214 vs B/C/D/F 213) was visible only that way.
- **Weights decide, not sizes** (T28's sliver clause, Sean 2026-09-04): a verdict's segment notes carry `weight: significant | sliver`; an anchor lands only on a `significant` segment (or an `unverified` one, which lands WITH its `unverified` annotation so the queue class lists it). Amended 2026-12-20 (my yes): `sliver` here means a glimpse, brief and carrying no story; a later episode adapting the chapter properly is not a reason by itself, and a small first showing that carries the story is `significant`. A sliver-only row is position-less — no anchor, the remainder decides the type — and the census class `sliver_only_anchor` lists standing rows that still carry one (a significance call, never an auto-delete). `recap{…}` replaces the old habit of filing recap episodes as `abridged`.
- **A verdict's COMPARISON clause must never be transcribed as the row's own fact** (batch 22 wave 2, fma 37 — the transposition entered at the batch-18 apply `8f94d90`, not in research): the verdict said ep 37 adapts the Observation Diary + the Second Lieutenant and *compared* it to ep 13's Dog / Festival; the hand-written standing note carried ep 13's extras as ep 37's, and the next sitting copied the note into a new record labelled 'verified R24'. When curating an annotation note from a verdict, transcribe the row's OWN segments; a 'like ep N' / 'the same basis as' clause is a cross-reference, not content — and a record copied from a note inherits the note's provenance, not the verdict's.
- **A retype that supersedes a Sean-confirmed pin UPDATES the pin, never lifts it** (beelzebub 49 → mixed): an unpinned row on a loose AFL bucket takes AFL's label on the next resolve and re-enters `type_source_disagreement`. The verdict said 'or be lifted'; the flag said update — the flag was right.
- **On a parallel series (I40) a retype lands WITH its correspondence rows and a T6 / T30 pin** (dbs 6, 2026-09-05): `aflAnimeCanon` is filler on a manga-kind series and the T26 gate's only parallel-series tie is the correspondence row — a canon row with neither re-derives to filler on the next resolve. And the A46 arc note is healer-asserted: a clause like 'ep 6 is film-only' must be edited in the same apply or it re-asserts the refuted claim every pass.
- **A47 normalization needed the TRUE next episode, retired** (batch 21 wave 1): a file-driven apply compared an END with the next episode's START, and one-piece 195 was once moved against ep 203; retired 2026-12-20 (§12.199). In its place an END reads no neighbor: the edges are read from the position's own rows by `lib/episode-edges.ts`, and a package hands its rows to the anchor writer.
- **A renumber (N11) re-keys LEDGER POSITIONS too** (E2, 2026-09-05): `watch_order_entries.position`, every `RelatedWorkRuling.position` and `RULED_POSITION_BY_ANILIST` value are keyed by episode number exactly like anchors and annotations — the re-key sweep includes them (old → true, ascending). `related_work_base_missing` catches only a DELETED base; a renumbered base keeps a row at that number and silently repoints the ruling, which only the sweep prevents.
- **A ruling on a WIKI-origin (adopted) row lands through the adopted-row path** (wave 6, BSD Walking Alone — the first such verdict; a ruling had landed nowhere and no class said so): the ledger writer applies the ruled FACTS (standing, chapters, note, repairs) and never the position (the fractional's position is its own ruling — a ruled position there is refused and listed); `related_work_unruled` lists adopted rows with no standing.
- **A cluster is ONE package** (wave 6, the DBZ 288.5x: Yo! 288.5 / BoG re-seated 288.51 / RoF 288.52): rule every seat in the same map edit, re-seat a ruled sibling IN PLACE — `planRuledMoves` refuses a half-applied cluster silently. The `--entries` proposer prints a cluster seat unconditionally (it now marks it); read the owner's other rows.
- **Edit an existing entry in place, never replace it** (wave 6, DanMachi 21660): the map throws on a duplicate key, and a pasted proposal would drop the fields the earlier ruling carried (the cluster position). A ruling whose (series, anilist id) no longer matches a row is `related_work_ruling_orphan` (P24) — retire it or restore the row.
- **On a PARALLEL owner, canon with no chapters is a ruling shape, not a defect** (wave 6, DBS Resurrection 'F'): the standing is from the outline (T30); the entry carries chapter null and a "no correspondence" string when the manga skipped the arc; the validator warns instead of refusing on a parallel series.
- **A recap flag on a canon row is the Gintama shape** (wave 6, Fruits Basket -prelude-): the clip show goes in the chapters string, `recap` false on the row — never a note opening "recap;".

## The standing goal (`P30`)

Every rule applied here should end up enforced by a writer gate and
verified by an audit class — `/add-rule` (`P31`) is how. That is the
direction of travel: judgment → gate → audit.

## Next step — offer it, don't assume it

After the save point, report and ASK:

- Did this batch change a RULE's enforcement site (a gate, a lib behavior)?
  → **`/consolidate deep`** is required (`P21`), not offered.
- Otherwise → **`/consolidate`**.
- Then **capture** (`P29`): name every learning and where it was routed —
  ledger record + gate + audit / research-agent trap / apply-batch trap /
  `RulingEntry` / skill. "Nothing learned" is a legitimate answer.

Anything still awaiting Sean goes in the report as an explicit open
decision, never a silent TODO.

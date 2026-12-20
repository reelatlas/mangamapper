# RM81 wave 1: the curation (P10; my calls of 2026-12-20)

What lands from wave 1, and how. The verdicts in `out/` are the record sets; the verifiers' reports in `verify/` are
read first (R24); this file is the ruling over both: where it and a verdict disagree, this file wins. My calls are
in `docs/FINDINGS.md` ▸ Eleventh pass, the row of 2026-12-20.

## How every ask lands

- **The data moves only through the lib's writers** (P2): a position (END, START, chapters adapted) through
  `lib/anchor-research-write.ts` (`planResearchedChanges`; an A41 back-jump with its `rearranged` or `graft` as an
  `annotation_new` entry of the same plan); a stored note or annotation's words through `planNoteAppends` and
  `lib/annotation-research-write.ts#planAnnotationCorrections`; a hand-set continue released through
  `lib/continues.ts#planContinueRulings`; a list's rows and their sources through `lib/episode-chapters-write.ts`
  (`planLists`, `planReadFromLists`), every source with its kind, `shows` and site (R32); a type pin, an air date,
  a related work's note, a reviewed special, a ruled split through their live maps under `lib/rulings/`.
- **A repair on a derivation-tier row (`afg`, `mu`) lands the whole row at the manual tier** (P8): its END, START,
  list and volume as the sources give them, never one field (the next re-derive deletes a one-field repair).
- **A position's volume is never typed**: the writer derives it from the manga's volume table (V11); where the table
  holds none, it stays empty and the series is listed for a table.
- **One script per series, one hash** (the apply-batch skill, kit B63): `research/rm81/apply-<series>.ts` calls each
  writer's planner, prints every plan stored value first, hashes the plans as one; `--dry-run`, then
  `--apply --expect-plan H`. The curated maps sit in `research/rm81/rulings-<series>.ts` (the rm99 pair is the
  template: `research/rm99/rulings-my-dress-up-darling.ts`, `apply-my-dress-up-darling.ts`).
- **The records** (at the batch's close, after the applies; not in these scripts): every one of the 107 asks gets
  its current ruling in `lib/rulings/applied/rm81-w1.ts` (a keep: the same value, `reason_after` as the verifier
  left it, ruled 2026-12-20, its sources as cites; a change: the new value; a retire: its reason), and the entry it
  re-reads is marked in place `OVERTAKEN by RM81 wave 1 (2026-12-20)`. A live map's entry is edited in place
  instead.

## Attack on Titan (`out/attack-on-titan-a.json`, `-b.json`; `verify/attack-on-titan-a.md`, `-b.md`)

- **Asks 18, 25, 27, 13, 7 (eps 37, 68, 74, 86, 80): as the verdict**, END and START as `value_after`. Ep 80 keeps
  `124 (p.1, one source)` in its list as a one-source partial (my call 3); END 123 (A47's existence clause).
- **Ask 30 (ep 67 START 104) with the repairs on eps 66 and 67: one package.** Ep 66 lands whole at the manual tier.
- **Eps 76 and 77, chapter 118 split again** (the verifier refuted the verdict's split): ep 76 holds 118's opening
  (Onyankopon frees the Survey Corps, their debate, to the silence after Armin's suggestion); ep 77 holds the rest of
  118 (they agree to save Eren, the cells opened, Mikasa's scarf) and so finishes it. The words make the walk read
  118 finished after ep 77 (`lib/coverage.ts#spanReadings`: a share that closes a chapter says so).
- **Ep 77: START 118** (my call 2: the episode opens on 118 with substance), END 118, its list in screen order:
  118 (the rest, as above), 117 (from Reiner pinning Eren to Zeke's arrival, about seven pages), 119 (pp.1-2).
  117 sits below START: a `rearranged {117}` on ep 77 in the same plan (A41). Ask 5's "from p.2" becomes "from p.3".
- **Ep 75 (repairs): START 115, END 116**, its list `115 (present-day scenes, and the closing cell scene: Eren
  appears to Gabi), 116, 117 (p.1)`; ask 21's sentence that the stored note over-names 117 is struck (it does not).
- **Asks 14, 15 (the rearranged notes on eps 80 and 87)**: through the corrections path (origin `research`).
- **Ask 2 (ep 89), ask 28 (eps 61-63)**: the rows already hold the values; records only.
- **Asks 29, 31, 32, 33 (START seeds)**: retired with the reason "the row holds START and list; the census
  re-proves it (`audit-ui-truth.ts` near line 839)", never "derived".
- **Fan scans**: every source whose page count rests on a scan carries `lineage` "fan scan: <group or uploader>,
  <site>, read 2026-12-19" and says how the chapter was matched (chs 104 and 123 by their events, 117 by its title
  page p.2: the verifier's report); a list resting on a scan alone is `medium` and its row carries "fan scan only".
- **Ask 35 (reviewed special 165790)**: removed from `lib/rulings/reviewed-specials.ts`, its reason in the record.
- **Ask 38 (No Regrets 20811)**: the note's "decision (d) candidate" becomes "minted as its own series
  attack-on-titan-no-regrets (decision (d), 2026-09-06)", and "adapts the spin-off" names the visual novel beside the
  manga as the wiki says. The same stale words on the-prince-of-tennis × 20942 (`related-works.ts` near line 1118)
  are corrected the same way if `discovery.ts` declares `houkago-no-ouji-sama` and the database holds it.
- **Ask 43 (Skytree)**: kept; its reason adds Anime News Network's sentence (the screening April 10 to July 14) and
  drops MAL, which no agent read. Ask 44: its note's "AniList carries only the first date" is struck.

## Jujutsu Kaisen (`out/jujutsu-kaisen.json`; `verify/jujutsu-kaisen.md`)

- **Ep 47, one package (my call 1)**: END 137 [136] with its list; the hand-set continue (137, 2026-09-07) released to
  the healer, which then gives 138 (`planContinueRulings`, release); ep 48 START 138, its row whole at the manual tier.
  Ask 16's "retire" becomes this release.
- **Ep 59**: END 181 [174]; its list names whole chapters as bare numbers (a "p.2-19" that is the chapter less its
  title page is the whole chapter), 181's share as pages; `partial {181}` as an annotation.
- **Ep 29**: the row already holds 79; record only. **Ask 12 (ep 30)**: graft {64, 79-80} retired by A45 and
  `rearranged {64}` added. **Ask 13 (eps 31-33)**: one partial a row, as the verdict.
- **Repairs on eps 25, 28, 33, 48**: each row whole at the manual tier (ep 25: END 66, START 65, its list; ep 28: START
  73; ep 33: END 90; ep 48: START 138, in the ep 47 package). **Ep 37 (START 101)**: lands only with ch 100's share
  worded as closing it (`100 (p.17-21, its close)`), so the walk still finishes ch 100; else not at all.
- **Asks 17-21 (START seeds)**: retired as for Attack on Titan.
- **Held, listed**: ep 32's END 88 on three pages (A47's sibling of ep 33), eps 26 and 27 with no anchor, ep 44's
  note on ch 133's opening.

## Hunter x Hunter 2011 (`out/hunter-x-hunter-2011.json`; `verify/hunter-x-hunter-2011.md`)

- **Asks 14, 15**: the page ranges, as the verdict (15's annotation already holds them: record only).
- **Ask 16 (ep 87)**: a moved scene, so `graft {197 (p.12-13)}`; the stored `partial` retired by A45 (A12; the
  labels registry calls `graft` a moved scene).
- **Ep 136 (my call 2)**: START 315 (its first minute is a narration from ch 318, under five pages: A10 skips it), END
  318, `rearranged {315-316}`, the cold open said in the row's note; the three land as one package.
- **Ep 110**: its span `261 (p.1-8, 10-18), 262 (p.1-19)` (the verifier: "to p.19" reads as a one-page tail).
- **Ep 83 START 194**, and the other repairs (STARTs and lists added on END-only manual rows), as the verdict.
- **Held, listed**: ep 96's stored END 225 against 227 on both lineages; ep 111's START on one page; ep 82's flag.

## Demon Slayer (`out/demon-slayer-kimetsu-no-yaiba.json`; `verify/demon-slayer-kimetsu-no-yaiba.md`)

- **Ask 2 (ep 33)**: END 66 [64], `64 (pp. 3-18), 65, 66`; programming-cafe's dissent on START 64 in the row's sources.
- **Ask 1 (ep 27)**: the note's "(adapted properly in ep 28)" becomes ep 26's pp. 1-4, in the map's entry and on the
  stored annotation (the corrections path).
- **Held, listed**: ep 32's END 64 (A47; eps 31 and 45 the same shape: a class), ep 26's START (contradicted), the
  series' empty volume table.

## The Promised Neverland (`out/the-promised-neverland.json`; `verify/the-promised-neverland.md`)

- **Ask 2 (ep 15)**: END 55 [50], its list, and `rearranged {71, 72}` for the closing door and call.
- **Ask 3 (eps 16-19)**: the divergence narrowed to 16-19, chapters null, and the stored note on those rows rewritten
  (the corrections path): "ep 4+ anime-original" goes.
- **Ask 6 (ep 22)**: chapter 171's one scene is the next chapter's opening, trailing: `partial {171}` and its tail in
  the list (A47), END 170.
- **Held, listed**: ep 16's START 72 (its row is afg-tier; landing it would promote an unverified END 109 and list).

## Tokyo Ghoul (`out/tokyo-ghoul.json`; `verify/tokyo-ghoul.md`)

- **Ask 2 (eps 13-24)**: divergence chapters `67-143`, the reason as `reason_after` with the verifier's notes (the
  reading guidance kept), through the corrections path.
- **Ask 4**: `ruled-splits.ts` names `tokyo-ghoul-re`; the false "every other ruling" sentence struck.
- **Ep 20**: air date 2015-02-27 as a G53 entry in `lib/rulings/air-dates.ts`.
- **Ask 3**: kept; its reason names the walkChain defect (`lib/chain.ts`) as why the chain override is still needed.

## One-Punch Man (`out/one-punch-man.json`; `verify/one-punch-man.md`)

- **Ask 5**: the note quotes the notice whole: 「第1期・第2期OVAは、『ワンパンマン』原作・ONE原案によるオリジナルストーリー」,
  a credit, not an adoption (T26). **Ask 2**: kept; its reason says the 84/85 split is the fandom's alone.

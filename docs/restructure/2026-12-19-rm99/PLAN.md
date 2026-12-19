# RM99: what the consolidate of 2026-12-19 left, as one run (2026-12-19)

Status: WAVE 1 IS OUT since 2026-12-19, about 08:50 UTC, on my go ("Go as carded", by the question dialog): three research agents and two builders, all five at once. A session that picks this up reads the disk before it sends anything again: a verdict that has landed is a file in `verdicts/`; a builder's piece is a branch in a worktree (`git worktree list`, `git branch --list 'worktree-agent-*'`), finished when its tip is a commit after `09134a54`. Only what is missing is sent again, from the same brief. The roadmap item: `docs/PLAN.md` RM99. What found it:
`docs/changelog.md` §12.189. My calls: `docs/FINDINGS.md` ▸ Tenth pass, calls 90 to 94, and my words of 2026-12-19
under "Eleventh pass".

## My words that set this run's shape (2026-12-19)

"Anything I wrote on previously, if we don't have like current research to support it, then yeah, definitely let's not hold to anything, because that's all based in, you know, older logic when we're just signing, and we might have better ways to verify and validate now. So anything that we're uncertain, we probably should make sure we research and make sure it's accurate, because we have a lot better systems in place than when we first put a lot of these concepts together. Yeah, in terms of whatever else you recommend, I mean, I think all of that's good, but just, yeah, keep in mind that, like, if I made a decision or ruling, it was, you know, with incomplete information and much worse research methods in place. So, you know, I think it's probably safer that we, if we're trying to get the best quality, that, you know, we make sure we validate with our stronger methods and more recent methods. And like I said, we might need to go through most series to do that again at some point, but yeah, we're trying to get the best quality at the highest efficiency, so whatever it takes to do that, that's what we should do. And I'm not sure if you tried using multiple bots to like work in parallel, but if we're ever able to do that, you know, we should, because we're still trying to learn lessons that we can share back to the main kit. And yeah, let me know if like there's questions or need clarifications, or if you want to push back or you have better ideas or strategies, because always open to that too."

How the session read them, mine to change:

- A ruling of mine made before the current methods is a claim to check, never a source. Where a new decision would
  lean on one, the fact is researched first. This is what RM81, RM77 (3) and RM97 (e) already say; today's words move
  it up the order.
- So two recommendations of the session's changed after my yes. Call 90: the two values the retired healer wrote are
  cleared by the mechanism, and neither is kept on August's research; Ouran's hand-set point is researched before it
  is given a kind. Call 92: Soul Eater Not's total is researched before the total shown is moved to my ruled 42.
- Agents in parallel wherever the pieces are independent, and what the run teaches goes back to the kit.

## The card

- **Depth:** standard. Two builds, one on code the crons run; three research asks that carry a retype, a chapter
  space and a reading point.
- **Lineup, wave 1 (5 at once)**
  - research agent, Opus, high: My Dress-Up Darling 13 and 24
  - research agent, Opus, high: Soul Eater Not's chapter numbering and total
  - research agent, Opus, high: Ouran 26 and the chapters the anime skipped
  - builder, Opus: lane A, the resolver's holds (`G58`)
  - builder, Opus: lane C, the event that re-points a source row (`R32`)
- **Lineup, wave 2 (as wave 1 lands, in halves)**
  - verdict verifier, another model than the author: one a verdict that proposes a change (up to 3)
  - checker, the session's model: a blind read of lane A against its brief and `G58`
- **The session's own:** lane B (done: the coverage healer clears its leftover, §12.190); the merges, the migration,
  the rebuild and the deploy; the dry runs; the recap to me.
- **Order:** wave 1 → verifiers and the blind read → merge A and C through the gate → migration, rebuild, deploy →
  the re-point's dry run → heal → census → my rulings.
- **Estimate:** 120 min · 20 % of the session's context · 2.0M agent tokens
- **Mine:** the types of My Dress-Up Darling 13 and 24; Soul Eater Not's total; Ouran's reading point; the two
  silver-spoon rows after their dry run.
- **Could not reach:** none known. Each research brief names the Internet Archive route for a refused public page.
- **Would move it:** a verdict that settles nothing (no verifier for it, down 200k); the blind read finding a wrong
  answer in lane A (one fix round and a second read, up 250k); a builder past three fix rounds (a fresh builder with
  the record, up 250k); a site refusing a whole research ask (that ask stops and is reported, down 200k).

## Lanes and their files (read against the files each piece touches)

| lane | who | files |
|---|---|---|
| A | builder | `supabase/migrations/20261219100000_anilist_resolve_held.sql`, `scripts/ingest/lib/resolve.ts`, `lib/anilist-refresh.ts` and its test, `audit-discovery.ts`, `lib/census-kinds.ts` and its test, `lib/ledger/g.ts`, `refresh-anilist.ts`, `supabase/functions/_src/refresh-anilist.ts`, `src/integrations/supabase/types.ts`, `docs/architecture.md` (the refresh loop's row) |
| B | the session, done | `scripts/ingest/lib/coverage.ts` and its test, `heal-coverage-continues.ts`, `audit-ui-truth.ts` |
| C | builder | `scripts/ingest/resite-read-from.ts`, `lib/read-from/resite.ts` and its test, `rosters.ts`, `lib/ledger/r.ts`, `docs/runbook.md` §7, `docs/architecture.md` (the scripts' row) |
| the session, at the merge | | the generated docs, the built bundles, the changelog, the state, the skills |

`docs/architecture.md` is in two lanes, in different tables: lane A's sentence on the refresh loop, lane C's row for a
new script. If the merge finds them in one hunk, the session writes both.

## Briefs (each a file, read by `brief-check.py`: no finding)

- `briefs/research-my-dress-up-darling.md`, `briefs/research-soul-eater-not.md`, `briefs/research-ouran-high-school-host-club.md`: under `PROTOCOL.md` in this folder; contexts made today by a read-only script into the session's scratch folder; verdicts to `verdicts/<series>.json`.
- `briefs/builder-holds.md` (lane A), `briefs/builder-resite.md` (lane C).

## Budget

| piece | estimate (tokens) | actual |
|---|---|---|
| research, 3 | 660k | 507k (183k, 146k, 179k), 113 tool calls of 125, about 8 minutes each |
| verifiers, up to 3 | 600k | 543k (174k, 186k, 183k), 122 tool calls of 120 |
| lane A whole (build, one fix round, blind read) | 400k | 731k: the build 102k, two fix rounds 167k and 190k, two blind reads 124k and 148k |
| lane C | 250k | 154k, 41 tool calls of 100, its gate green on the first run |
| the session | 20 % of its context | |

The week's figure when the card was written: 21 % used; Fable 28 % of the week (read 2026-12-19, about 08:30 UTC).

## As it ran

- **Wave 1 launched (about 08:50 UTC).** The card's row in the kit's depth log is `2026-12-19-1`. `depth.py card`, run from the kit's folder, named the kit folder's last session, not this one: corrected by hand in the row, and a lesson for the kit (the tool needs `--session` when the run's session is in another repo).

- **Lane B, the session's (2026-12-19, about 08:20 to 08:50 UTC).** `healerLeftoverOffWalk` in `lib/coverage.ts`,
  four cases. The audit listed the two rows under `continue_offwalk_healer` before the apply (0 to 2, the new check
  seen to fail), the healer cleared exactly those two, its dry run after read 0, and one class of 100 moved:
  `continue_source_without_kind` 3 to 1.
- **Wave 1's research landed (by 09:00 UTC), nothing refused any of the three.** Each verdict parses, holds every fact
  of its brief, and its proposals agree with its own facts (read by the session). None is applied.
  - `verdicts/my-dress-up-darling.json`: episodes 13 and 24, stored filler, each adapts chapters for almost its whole
    length (44 to 47; 82 to 86 with an anime-original ending of about three and a half minutes); chapters 40 to 43 are
    in episodes 14 and 15; my `N35` of 115 holds. Seven proposals.
  - `verdicts/soul-eater-not.json`: the publisher's numbering is 31 (Yen Press's contents pages for all five volumes,
    the Japanese Wikipedia's 全31話); my ruled 42 is the fan wiki's count of magazine installments; what the magazine
    itself printed could not be settled. Four proposals, the anchor's among them if the series moves to the publisher's
    numbers.
  - `verdicts/ouran-high-school-host-club.json`: episode 26 adapts no chapter; the stored 34 to 36 are episodes 22
    and 23's; the hand-set 37 traces to two content-farm pages and a misread MangaUpdates line; which chapters the
    anime never adapted is not settled. Seven proposals; four of my rulings do not hold.
- **Lane A landed (09:00 UTC):** `d9d628fe` on `worktree-agent-af8099755f54d43b4`, ten files, the gate green on its
  first run. The builder's own findings against the brief: a hold is stamped on `source_map`'s AniList id while the
  queue and the audit read the series row's (the same id on all eighteen today, read from the database by the
  session); a hold on a series whose AniList media is not staged writes nothing; a fifth exit ("AniList not staged")
  still throws; `types.ts` already lacked the two resolve columns.
- **Wave 2 out (from 09:02 UTC):** a verifier a verdict, on another model than its author (`briefs/verify-<series>.md`),
  and the blind read of lane A (`briefs/blind-read-holds.md`). Lane C is still building.
- **Lane C landed and merged (09:00 to 09:04 UTC):** `18e5b36b`, six files, its gate green; read whole by the session
  before the merge (`a621b528`). The builder's findings against the brief: the census gives its reason as words, so the
  planner matches those words and takes the record from the same reader; the writer never checks a site against a
  record, so the re-pointed row is run through the census's reason again; the writer counts every source of a touched
  position, so the event holds my N and H itself. 154k tokens, 41 tool calls of 100. Applied the same hour (§12.191).
- **The blind read of lane A (09:06 UTC): sound with fixes, eleven findings, the part replaced** (`verify/blind-read-holds-1.md`).
  124k tokens. Fix round 1 out to the same builder (`briefs/builder-holds-fix1.md`).
- **The three second reads (09:10 to 09:16 UTC): each sound with fixes** (`verify/<series>.md`, the replies whole). 174k,
  186k and 183k tokens. What each changed in what is put to me is in my calls 95 to 97.
- **A tool of the run:** `keep.py` in the session's scratch folder writes an agent's final reply to a file without the
  session retyping it; a verifier writes no file, and its report is kept whole that way.
- **Lane A, fix round 1 and the second blind read (09:20 to 09:40 UTC):** `043b3785`, the hold as a row of its own
  table, 167k tokens. The second read (`verify/blind-read-holds-2.md`, 148k): sound with fixes, the design holding;
  five things before a merge, each a line or two (the census line's words, and five lines seven mutants pass). Fix
  round 2 is out (`briefs/builder-holds-fix2.md`). The session's to write down or do at the deploy: its findings 6
  (an alias hold cannot lift by the daily retry: a `refix.ts` run re-checks it), 8, 9, 10 and 11 (the migration
  before any bundle).
- **My answers to calls 95 to 97 (09:40 UTC) and a page for them:** `page/index.html`, built from the page kit, seen
  headless at 1440 and 390 px in both themes before it went out; https://claude.ai/artifact/9QWTpqV5iVK9D6AwRceKqs.
  A follow-up research ask on Soul Eater Not's Japanese labels is out (`briefs/research-soul-eater-not-jp.md`).

## Call 97's apply (Ouran 26), read before it was built: what it takes

Read by the session on 2026-12-19 after my yes; nothing is written yet, and no dry run exists yet. The package, in
the order it lands, with what is missing for it:

1. **The type** (`T6`): an entry in `scripts/ingest/lib/rulings/episode-types.ts` for episode 26, filler, citing the
   verdict and its second read. Stored today: canon, minted by `wiki`. The heal's `assert-overrides` writes it.
2. **The position** (`A1`, `A6`): a `delete_position` entry for episode 26 through the one writer
   (`lib/anchor-research-write.ts`, the shape `scripts/ingest/research/batch26/rulings-w6-bbb.ts` used for Blood
   Blockade Battlefront's filler finale), held to the stored sentence "34-36 + anime-original finale (parallels vol-6
   chs 25-26)", START 34 and END 36. The hand-set reading point of 37 lives on that row and goes with it.
3. **The three chapter rows on episode 26** (34, 35, 36, written by `manual`): NO PATH EXISTS. The writer of
   `episode_chapters` refuses a list with no rows ("this writer never empties a position",
   `lib/episode-chapters-write.ts`), and the position writer does not touch that table. Blood Blockade's finale had
   no chapter rows, so the gap did not show there; `NEIGHBOR-FLAGS.md` names the same gap for a neighbor whose list
   became plain. It is a small build of its own: the writer learns to empty a position, only beside a ruling that
   deletes that position, held to the rows read; with cases, and a blind read, since it is the one writer of that
   table. Episode 26 holds no source row (`episode_chapters_read_from`: 0).
4. **The note on episodes 25 and 26** (`divergence`, "anime-original (parallels 25-26)", one entry of batch 10 for
   both): stays as stored, as I ruled. Whether a `divergence` note may stand on a filler row is read from the census
   after the dry run (`annotation_invalid`, `annotation_contradicts_row`).
5. **The rulings it overtakes, marked in place in the commit that lands with the apply**
   (`scripts/ingest/lib/rulings/applied/batch-10.ts`): the `A3` entry for episode 26, the `C2` entry (37), and the
   `A40` entry's reason where it says the MU pin gave the continue point.
6. **Then:** the heal, the census, every class that moves explained; `continue_source_without_kind` 1 to 0.

**One thing that goes back to me before the wider rule lands.** I ruled that a loose series keeps no stored reading
point until its episodes are mapped. rosario-vampire is loose and holds thirteen hand-set reading points (episodes 1
to 13, kinds `walk` and `post_series`), which I ruled on 2026-08-27 from research of that day. Episode 26's point is
cleared by this apply either way; whether the rule also clears those thirteen is put to me with the list, and no
gate for the rule is built before I answer.

- **Lane A merged, deployed and proven (09:31 to 09:50 UTC; §12.192).** Fix round 2 `116e83a3` (190k tokens): the
  second read's seven mutants each fail a case. No third read: its faults were each a line or two with a proven case
  (kit:W3). The session read the migration and the resolver's change before the merge. `anilist_resolve_debt` 18 to
  0. The session's own fault at the merge: a command chain read `grep`'s exit status in place of the system census's,
  and the merge was committed with one check red; fixed in `db08e367`.
- **The follow-up on Soul Eater Not's Japanese labels landed (09:36 UTC):** `verdicts/soul-eater-not-jp.json`, 136k
  tokens, 30 tool calls of 30, nothing refused: 31 by Square Enix's own reader.
- **My viewing of My Dress-Up Darling 24 (09:35 UTC), and the ask it opened:** `briefs/research-my-dress-up-darling-ending.md`.
- **The builders' worktrees, REMOVED 2026-12-19 on my yes** (both branches merged, both trees clean, git's safe delete took both): `.claude/worktrees/agent-ad6080cd8b01fbda4`
  (lane C, merged `a621b528`) and `.claude/worktrees/agent-af8099755f54d43b4` (lane A, merged `2d7fe2f1`), with their
  branches `worktree-agent-ad6080cd8b01fbda4` and `worktree-agent-af8099755f54d43b4`.
- **The ending of My Dress-Up Darling 24 read against chapter 86 (10:05 UTC):** `verdicts/my-dress-up-darling-ending.json`,
  189k tokens, 45 tool calls of 40, 27 page images of 30, every image deleted after reading. The reader was calibrated
  on chapter 85's last page against the captions; my times and the track agree 23 seconds apart at all three points.
  It reverses the first verdict's canon for episode 24 to mixed, at medium, on one fan scan. The page was brought
  level with it and seen again at both widths.
- **My rulings of the evening (10:30 UTC):** call 95, episode 24 mixed; call 96, the publisher's 31 by default; the
  rest as recommended. Three applies are owed, each to a dry run first: Soul Eater Not's package, My Dress-Up
  Darling's rows and types, Ouran 26 (which needs the chapter-rows writer to empty a position first).
- **A lesson for the kit, waiting for the lessons check-in:** my standing go that a merged builder's worktree is
  removed without asking, git's own refusals being the check. The session went to write it into the kit's
  `orchestrate` skill and found another session committing in the kit's tree six minutes earlier (`18d6182`); it took
  its one-line edit back out and left the tree as that session had it. Its earlier kit commit of the hour (`05f71ad`,
  the depth log's card) was made before that was seen.
- **The tenth sitting (2026-12-19, about 10:25 to 11:30 UTC; my go "do what you can" while I slept; §12.193).** The three
  applies built to one dry run each on the branch `rm99-applies` (`4b53f193`): Soul Eater Not `7ce5babcaa02`, My
  Dress-Up Darling `8ea819b33bd1`, Ouran 26 `6034ee0297d4` (`dry/`). The writer that empties a position: a builder
  (158k tokens, 36 tool calls), a blind read (132k, 30: sound with fixes, the proof thin), one fix round (34k, 14);
  146 SQL cases held. RM81's first step by a second builder in parallel (134k and 22k, 56 tool calls), merged to
  `main` (`8b1e72d8`) and deployed. The kit's lesson on a branch of its own (`09b3847`), the kit's tree being
  another session's. Both builders' worktrees removed after their merges, on my standing go.
- **Two lessons for the check-in.** (1) A package that several writers carry (a position, its rows, its annotation,
  its continue, a map entry) is planned by one script that calls each writer's own planner and hashes the plans as
  one, so a single `--expect-plan` holds them all and a type a later step writes is planned as ruled and refused at
  apply until it stands (the three scripts of `scripts/ingest/research/rm99/`). (2) Another session's gate on the
  same machine took the load to 226 and turned every gate here red by timeouts, the kit's own gate included; the
  slots queued gates but not the other session's background work: a red gate is read beside `uptime` before it is
  read as a fault (kit H36), and a brief says so.

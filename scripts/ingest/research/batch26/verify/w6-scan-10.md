**Verdict: holds with fixes.** Every chapter boundary and every page the author's wording rests on checks out on the Chinese copy. START 140 is open to a 139 reading, because ch 139's p.16-19 are placed by no source. The END rule cited is the wrong one. Ch 144 and ch 145 can now be bare numbers. The episode 41 repair is only suggested, and the episode 43 repair is tied to END.

## Fetch note

- **twbzmg.com:** 5 reader parts (`0_12_2`, `0_12_3`, `0_13`, `0_13_2`, `0_13_3`), all 200, through `wcget.py` only, list `project-arms-42-v2`, `--cap 45`. The tool held the robots files, and no robots fetch was logged under my list name.
- **Page images:** 44 of 45, all 200. 13 came from s1.bzcdn.net (vol 13, key `13-cw4q`) and 31 from s2.bzcdn.net (vol 14, key `14-4beh`). All were read with the Read tool and deleted. No curl was used on these three hosts.
- **Refusals and 404s:** none. Every call exited 0.
- **Other hosts:** `curl` with `mangamapper-research/1.0`.
  - en.wikipedia.org API: 2 requests (the list page is a redirect to `Project_ARMS`).
  - thetvdb.com: robots file, then episode 84523.
  - ja-WP: I did not re-fetch it. I read the author's saved copy, `work/project-arms/jawp.txt`.
  - Shogakukan: not re-fetched, so those two quotes are unchecked by me.
- **Quotes:** I checked every en-WP quote and the TVDB quote against the fetched text. All match. I also matched every Chinese quote the author gives for pp.129-204 against the pages.
- **Rules code:** I ran `sliverStart` and `sliverEnd` from `lib/sliver.ts` on the proposed sentences. They are pure functions, and I did not touch the database.
- **Pages folder:** `/private/tmp/claude-501/s/476717970923/scratchpad/b26/work/project-arms/v42/pages/` is empty (listed). The reader HTML is still in `.../v42/html/`.

| image (host, no.) | printed pages | what it shows |
|---|---|---|
| vol 13 img 65 | 128-129 | ch 139 p.14, bloodied Ryo (page tag 14). p.15: Johan agrees to join the Blue Men's war. |
| vol 13 img 66 | 130-131 | p.16-17: group scene, Ryo asks them to stop him, a call to leave the Blue Men's command and rescue Katsumi. |
| vol 13 img 67 | 132-133 | p.18-19: Al and Tillinghast in a car ("coward"), then the mansion. |
| vol 13 img 68 | 134-135 | p.20: Tillinghast at his window among roses. p.21: the "Chat Alice" laptop. |
| vol 13 img 69 | 136-137 | p.22: the chat avatar, then "Alice… my daughter" (ch 139's last page). p.137: No.8 title, ch 140 p.1. |
| vol 13 img 78 | 154-155 | ch 140 p.18: "sold my soul… beginning of tragedy". p.155: No.9 title, ch 141 p.1. |
| vol 13 img 87 | 172-173 | ch 141 p.18: young Alice at the console. p.173: No.10 title, ch 142 p.1 (present day). |
| vol 13 img 97 | 192-193 | ch 142 p.20. p.193: No.11 title, ch 143 p.1 (the blue sky and roses). |
| vol 13 img 99, 101, 103, 105 | 196-197, 200-201, 204-205, 208-209 | ch 143 interior. p.4-5, Azazel's "heart". p.8-9, silicon life with Takeshi and the rabbit watching. p.12-13, Alice weeping. p.16 White strikes her, and p.17 her plea to free the basement subjects. |
| vol 13 img 107 | 212 | ch 143 p.20, Alice leading the children out at 1 a.m. ("ARMS13 完"). |
| vol 14 img 2-12 | 4-25 | all of ch 144. p.1 Alice asks Azazel the way out; p.4 goodbye; p.6-7 the garden; p.9-13 White; p.13-17 the massacre and Alice shot; p.18-19 present-day cutaways; p.20 Azazel breaks out (p.24). |
| vol 14 img 12-21 | 24-43 | all of ch 145. Azazel's rampage and the "fruit" talk, Alice dissolving, p.18 "cores born" (p.42). p.43 is ch 146 p.1, the fusion's aftermath. |
| vol 14 img 84-93 | 168-187 | ch 152's last page (p.168); all of ch 153 (p.169-186); ch 154's first page (p.187). |
| vol 14 img 102 | 204 | ch 154's last page, the colophon spread. |

I paged through all of ch 144 and ch 145, all of ch 153, and about half of ch 143 (p.1, 4-5, 8-9, 12-13, 16-17, 20). Ch 140, 141 and 142 are first and last pages only.

## Rows read

| series | ep | stored | verdict | verifier |
|---|---|---|---|---|
| Project ARMS | 42 | canon + abridged note (121-154); "139-154"; START 139, END 154 | sentence `139 (p.20-22 …), 140 … 145, 153 (p.16-18 …)`; START 140; END 145 | sentence and boundaries earned; START and END each need a fix (points 1, 2) |
| Project ARMS | 41 | canon; "128-138"; END 138 | add `139 (from p.1 through p.15 …)`; END 139 | suggested, not forced (point 6) |
| Project ARMS | 43 | canon; "155-161 (by closure …)"; START 155 | `152 …, 153 (p.1-3), 153 (p.14-15), 154 …, 155-161`; START 152 | END's cluster partner; sentence earned at its ends (point 7) |

## Numbered points

**1. MUST FIX. START 140 states ch 139's share as three pages, but the pages allow three to seven.**
- **Stored and author:** ep 42 — stored: canon, START 139 → verdict: START 140 ("ch 139's share is three pages", A10) → verifier: 140 only if p.16-19 are not ep 42's.
- **What I read:** p.14-15 are Johan's close. p.16-17 are the Blue Men group scene. p.18-19 are the Al and Tillinghast car scene. p.20-22 are the roses, the chat laptop and "my daughter".
- **Why it matters:** no source places p.16-19, and the author says so in two places. If ep 42 opens at p.16 (7 pages) or p.17 (6 pages), A10 leaves START at 139. The 5-page line falls inside the uncertainty.
- **Rules code:** the writer returns 140 only because the sentence states p.20-22. Without that, `lead-is-start` gives 139.
- **What en-WP's opening does and does not match:**
  - It opens with Al telling Hayato that the chatroom says the White Rabbit is here. No page of 128-136 shows that scene.
  - The only Al scene is p.18-19, in the car with Tillinghast.
  - p.20's roses are Tillinghast's.
  - The "Alice created the blue roses" line matches ch 143 p.1-2 better. There Alice's blue flower is named.
  - So p.20-22 are consistent with the opening, not placed by it.
- **Change:** the finding and repair `why` should say "three to seven pages". Put START 140 or 139 to Sean as a fork. Watching ep 41's end and ep 42's first minutes would settle it.

**2. SHOULD FIX. END 145 cites the wrong rule, and the "last in order" gloss is backwards.**
- **Stored and author:** ep 42 — stored: END 154 → verdict: END 145 ("A4, running order; the sliver clause"; fork 145 or 153) → verifier: 145 is defensible, on other grounds.
- **A4** is series coverage. It does not set an episode's END.
- **A8** is the END rule. Read plainly, the last chapter in running order is 153, because the episode closes on that scene. A8's second clause ("a first-time out-of-order adaptation anchors at what it adapts, reorder annotated") also points to 153.
- **A10 and A47 do not reach it.** A47 needs the next episode to START on that chapter, and ep 43 would start on 152 (stored 155).
  - `sliverEnd(…,145,152)` returns `tail-not-end`.
  - `sliverEnd(…,153,152)` returns `next-not-on-end`, so 153 would stand.
- **What supports 145:**
  - T28's sliver clause ("a one-off out-of-order beat … earns neither a type nor an anchor") does support it. The same clause says a significant beat is withheld from position only when it has no position at all.
  - A47's existence clause also supports it by analogy. The scene's place in ep 42 rests on one en-WP sentence, and TVDB is silent on it.
- **If Sean rules 153:** ep 43 START 152 becomes a back-jump below ep 42's END and needs a rearranged annotation, so the two rows must land together.
- **Change:** cite A8 plus T28 in the repair `why` and `for_sean`, and say plainly that A8's text leans to 153.
- **Same slip elsewhere:** the ep 41 END repair also cites A4, where A8 and A47 apply.

**3. SHOULD FIX. The sentence's `153 (p.16-18 …)` states an inference as a page fact.**
- **Stored and author:** ep 42 — stored: "139-154" → verdict: `153 (p.16-18: the rabbit as Alice's memory, Alice sending Takeshi back)` → verifier: pages earned, placement is inference.
- **Pages:** printed 184-186 are a dark corridor. The rabbit is revealed as Alice's remaining memory fragments. She hands Takeshi a key and sends him back.
- **Placement:** only en-WP's last line ("meets Alice for the first time") ties this to ep 42, and that line gives no page. Takeshi and the rabbit also cut in through ch 144-145 in the present.
- **Change:** mark the segment "placement is the author's match to en-WP's closing line", as the sentence already does for 139.

**4. SHOULD FIX. Ch 144 and 145 can be bare numbers. The rest stay "from … through".**

| chapter | stored | author's wording | verifier |
|---|---|---|---|
| 139 (p.20-22) | within "139-154" | pages p.20-22 | pages earned; the match to en-WP's opening is partial (point 1) |
| 140 | within "139-154" | from p.1 through p.18 | first and last pages read; "from … through" earned, not bare |
| 141 | within "139-154" | from p.1 through p.18 | same |
| 142 | within "139-154" | from p.1 through p.20 | same |
| 143 | within "139-154" | from p.1 through p.20 | p.1, 4-5, 8-9, 12-13, 16-17, 20 read; still "from … through" |
| 144 | within "139-154" | from p.1 … "by the publisher's summary" | paged through all 20 pages; bare `144`, with the vol-14 blurb as the chapter-side quote |
| 145 | within "139-154" | from p.1 through p.18 | paged through all 18 pages; bare `145` is earned |

- **Ch 144 and 145:** every beat runs in order through en-WP's chain, and no page holds anything en-WP gives another episode. The chain is: Alice's goodbye, White's persuasion, the massacre, Alice shot, Azazel breaks out, the fusion.
- **Wording:** the open-ended "144 (from p.1: …)" should go.
- **Sizing:** nothing sizes either chapter beyond that chain, so a reader may prefer `shortened`.
- **Ch 143 interior:** it holds the slap (p.16) and the plea to free the children (p.17). That supports 143 in ep 42 more solidly than the first and last pages did.

**5. NOTE. Beat by beat, en-WP ep 42 against the pages. Only events are placed, and TVDB places two.**

| en-WP beat | where the pages put it | what a source places |
|---|---|---|
| Alice made the first blue roses | ch 143 p.1-2 | an inference; the author placed it at 139 p.20 |
| Al informs Hayato, the White Rabbit is here | not on 139 p.16-22 | nothing |
| Samuel tells the others Alice is his daughter, Keith White fathered the Keith Series | ch 142 p.1 (Keith White's plan); the clone series appears in ch 146+ and ch 153 | inference |
| Alice the prodigy, her AI and Azazel's heart | ch 142 end to 143 p.1-9 | order of events only |
| the wish for blue sea and sky; White denies and strikes her | ch 143 p.1-2, p.16-17 | en-WP, matched on pages |
| goodbye to Azazel; caught; children slaughtered; Alice shot | ch 144 p.4-17 | en-WP, matched on pages |
| Azazel breaks out; fusion, four parts | ch 144 p.20 to ch 145 p.18 | en-WP, matched on pages |
| Takeshi meets Alice | ch 153 p.16-18 (point 3) | one line, an inference |

- **Ch 140-141** (Azazel's discovery, Egrigori's founding) have no en-WP beat at all.
  - Only TVDB's ja overview points at them: "Tillinghast tells the secret of ARMS's birth; meets Keith White; Alice is born". It gives events, not chapters, and it is a user-edited guide.
  - Their place rests on bracketing between ch 139 and 143.
  - The author's finding says en-WP beats "sit in ch 140 to 145". That is true for 143 to 145 only.

**6. NOTE. The ep 41 repair is suggested, not forced.**
- **Stored and author:** ep 41 — stored: canon, "128-138", END 138 → verdict: `128-138, 139 (from p.1 through p.15 …)`, END 139 → verifier: suggested, not forced.
- **Why it is not forced:** END 138 against ep 42 START 140 collides with nothing. It leaves ch 139 in no sentence while en-WP's ep 41 closes on Johan, which is p.15.
- **Cluster test:** it applies cleanly alone and also if START stays 139 (`sliverEnd` returns `substantive`).
- **What the pages earn:** "through p.15" is earned by p.14-15. "From p.1" rests on en-WP plus the author's English p.1, p.8 and p.15. I read nothing before printed 128. "128-138" was not read by anyone.
- **Change:** fix the A4 citation (point 2).

**7. NOTE. The ep 43 repair is tied to END.**
- **Stored and author:** ep 43 — stored: canon, "155-161 (by closure …)", START 155 → verdict: START 152, with the new sentence → verifier: START 152 is the cluster partner of ep 42's END.
- **Why it is tied:** the old "by closure" basis dies with END 154. If ep 42 keeps END at 153 or above, START 152 is a back-jump.
- **START 152:** its seat is en-WP's opening, "first successful clone implanted", plus ch 152's first and last pages. I read the last page (p.168). It is sound. It leaves 146-151 as an honest gap.
- **The new sentence:**
  - 153 p.1-3 and p.14-15 are earned (I paged through them).
  - 154's pages 187 (first) and 204 (last) are earned at their ends. The page shows a man other than Black stopping Green, and en-WP has Black. The author already notes the anime differs.
  - 152's and 154's interiors are unread by everyone.
  - "155-161" was not read.
- **A13 citation:** A13 is a display rule. A10 is the START rule.

**8. NOTE. Ch 146-151 and ch 153 p.4-13: nothing I read places them in ep 42 or ep 43.**
- **Ch 146-151:** I read none of them. Ch 146's first page (printed 43) is still the fusion's aftermath, a one-page scrap that could close ep 42.
- **Ch 153 p.4-15:** these pages run as one present-day telling by Tillinghast. A 1979 flashback is cut in at p.4-7, and the telling ends in the plea at p.14-15, which en-WP gives to ep 43. They look like ep 43's (p.8-15 especially) or cut, not ep 42's.
- **Wording:** "placed by no summary" stays true. A reader should not take that as "ep 43 owns only p.1-3 and p.14-15".

**9. SHOULD FIX. The air dates in `for_sean` contradict en-WP and ja-WP.**
- **Stored and author:** ep 42 — stored: canon → verdict: `for_sean` names TV Tokyo 2001-08-26 and 08-29 → verifier: wrong dates.
- **What the sources say:** en-WP gives ep 42 as 2002-01-19 and ep 43 as 2002-01-26. ja-WP gives 1月19日 and 1月26日 under 2002.
- **Where 2001-08-26 comes from:** TVDB's user-edited "Originally Aired" field. The author quotes the TVDB line as ep 42's and repeats the date. The TVDB source's date is wrong.

**10. NOTE. Consistency and labels.**
- **Row arithmetic:** all of it adds up.
  - Ch 139 is 15 + 4 + 3 = 22 pages.
  - Ch 153 is 3 + 10 + 2 + 3 = 18 pages.
  - Printed folios match every row.
  - I found no contradiction between summary, finding, rows, repairs and `shows` lines.
- **Fan-scan flag:** the flag says "the English reading is itself fan-scan-only", and that is accurate. Ep 42 is still `medium`, and it should stay there.
- **Rows typed `partially_adapted` with `pages_from 1, pages_to 18`:** this is the brief's "from … through" convention for unread middles. It is fine, but it will print oddly beside an 18-page chapter. Rows 144 and 145 should become `whole` (point 4).
- **A1, A44, T26, T27 and scope:** no violation found.

Files:
- `/Users/sean/Projects/mangamapper/scripts/ingest/research/batch26/out/project-arms.json`
- `/Users/sean/Projects/mangamapper/scripts/ingest/lib/sliver.ts`
- `/Users/sean/Projects/mangamapper/docs/rules.md` (A4, A8, A10, A47, T28)

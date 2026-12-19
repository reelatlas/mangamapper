# Verifier brief: ouran-high-school-host-club, a verdict of RM99's wave 1 (2026-12-19)

**Goal.** Find what is wrong with one research verdict before I rule on it: read it against its own rows, against the
pages it cites, and against our stored state.

**Ruled out.** You write no verdict and change no file; your report is your reply. You do not research the question
again from scratch: a claim is checked at the source it cites, and a second source is looked for only where a claim
decides a proposal and rests on one lineage.

**Read first, in full, in this order.**
1. Your agent definition (`.claude/agents/verdict-verifier.md`).
2. The protocol the verdict was written under: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/PROTOCOL.md`, and the sections of batch 26's protocol it names.
3. The author's brief (the facts asked): `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/briefs/research-ouran-high-school-host-club.md`.
4. The verdict: `/Users/sean/Projects/mangamapper/docs/restructure/2026-12-19-rm99/verdicts/ouran-high-school-host-club.json`.
5. The context the author had, our stored state today: `/private/tmp/claude-501/s/240214347823/scratchpad/rm99/ctx/ouran-high-school-host-club.json`.
You are told nothing of what the author said in its reply, and you do not need it.

**What to do.**
- Mechanically first: every fact's `value` against its `finding`, its `sources` and the `summary`; every proposal's
  `old` against the context, character for character; every proposal against the facts it says it rests on.
- Every quote that decides a proposal is fetched again at its URL and found in the page's own words. A quote you
  cannot find is struck, and the proposal that rests on it is named. Ask a page for its own words around a figure,
  since the fetch tool answers with a summary.
- The lineages: two sources that copy one another are one. Say for each settled fact how many independent lineages
  you found it to rest on, and whether `high` or `medium` holds by the protocol's "Sources (R3)".
- Would each proposal LAND as written under our rules (your definition's checks: `A1`, `T26`, `T27`, `T28`, the
  stored row's origin)? Say what would refuse it.
- What the verdict did not ask and should have, in one or two lines at most.

**Budget.** 40 tool calls. Effort: high, the session's.

**Safety.** Downloads in your own folder, scripts in another, read with `python3 -I`; nothing personal in any
request; no bot check or paywall bypassed, and a figure a page carries in its HTML but marks members-only is paywalled
too; a page that refuses is reported as refused, with the page before it, and never tried another way: no other user
agent, no mirror, no cached copy. One route is open: the Internet Archive's copy of a public page whose live host
answered a challenge, a 403 or a country block, named as an archive with its capture date and counted as the same
source as the live page. Nothing posted. The repo is read and never written. Your own folder is
`/private/tmp/claude-501/s/240214347823/scratchpad/rm99/agents/verify-ouran-high-school-host-club/`: every scratch file goes there, by its absolute path.

**Reply.** The report itself as text: the recap baseline as a table, the series its title, one row an episode or a
value the verdict names (`stored → verdict → verifier`); then each finding ranked by damage (the claim, why it is
wrong or unsupported, what would settle it); then, plainly, what you checked and found sound. Then ten lines: the
answer (sound, sound with fixes, or not sound), the three strongest findings with their evidence, what could not be
reached (the page before, the page that refused, what getting in would take), your tool-call count. In my voice where
it speaks of me ("I", "my rulings"), American spelling.

I checked all 90 claims. 71 are confirmed, 9 corrected, 10 could not be reached, and none is wrong. Every figure in `restates` (`pairs.py`) and `overturned` (`overturned.py`), which your calls rest on, came out the same when I rebuilt it with my own scripts.

| id | verdict | what the source says |
|---|---|---|
| r-19 | corrected | AFL's form is closed ("Submissions for this form are closed."), but the same page goes on "Contact For all inquiries e-mail `<contact address>`", and the home page says "Sign up and help". So the form is not AFL's only way to send a correction. |
| o-28 | corrected | 902, 146 and 307 hold. But 902 − 146 = 756, not 673: 83 more joinable episodes have no row at that number on the AFL page. On the AFG side, 902 − 307 = 595, and 141 of those have no AFG claim. The "so" skips both steps. |
| m-78 | corrected | apply-batch line 152 is narrower: "A retyped position-less row past the last anchor needs its A44 entry … the ruling that makes it honest is `ANCHOR_SUPPRESSED` (A44)". It does not make A44 the home of every `anchor_hostile` delivery. |
| m-65 | corrected | The skill names four kinds of verdict that carry weight ("a whole-series structure claim, a reorder regime, a repair contradicting stored data, a chapter-space claim") and sends those to the verifier. It does not say "only", and it does not leave the weight to the session's judgment. |
| m-80 | corrected | Step 4 says only "Write/refresh the recovery record — landed, outstanding, traps learned this wave." It says nothing about the database, or about a curator being the only way into the store. |
| s-3 | corrected | R3: "animefillerguide often mirrors fandom, so key boundaries are corroborated with a genuinely independent third". It says "often", and asks for a third source; it does not rule the two one lineage in every case. |
| s-41 | corrected | Counted by URL host I get 434, not 436 (anchors 70, rulings 12, verdicts 352). tv-tokyo.co.jp is 96 (73, plus 23 written with `:80`), not 95. ytv 98, allyouranime 54, xebec 50 and conanwiki 20 match. |
| s-101 | corrected | I get 10,667, not 10,664: anchors 2476 (claim 2477) and rulings 237 (claim 233). My rulings count reads every `.ts` file in `lib/rulings`, tests included, so the gap may be the method. Boundaries 3012, verdicts 4940 and annotations 2 match. |
| s-104 | corrected | I get 484, not 486: anchors 182 (claim 184), verdicts 302 match. The gap may be the counting unit, or anchors that changed since the worker read. |
| m-24, m-25, m-28, m-29, m-34, m-36, m-50, m-73, m-74 | could not reach | Each counts the worker's sample (`sample.txt`), which sits in the worker's folder, and step 2 rules that out. For each one, `found` gives the figure over all 361 batch 14–24 verdict files instead. Over all files, no anchor is `low`, parity is still delivered in b23 (14) and b24 (10), and R21's field list does lack `anchor_hostile`. |
| m-38 | could not reach | The claim does not say which six verify notes the worker read. |

- **Counts:** 71 confirmed, 9 corrected, 10 could not reach, 0 wrong.
- **verdictcheck's last two lines:** "90 claims: 71 confirmed, 9 corrected, 10 could not reach, 0 wrong" and then "ok".
- **Tool calls:** 30 of the 45 allowed.
- **Read first yourself:** r-19, which changes what is said about AFL's correction route; then o-28, which explains what the type rates are counted over.
- **Beside the claims:** the zeros in r-9, r-10 and r-17 cannot be anything else. `chapter_anchors` is keyed by (series_id, episode), so an mu or afg-continua anchor can never stand at the same episode as a manual or wiki one; those zeros are not evidence that the sources agree. Also, r-9's "2" needs the numbering-shifted series left out: dr-stone ep 94 makes it 3.

Two limits on what "confirmed" covers:
- **s-101 to s-107:** I counted citations only; I did not rebuild their series counts or site classes.
- **o-30:** I counted the stored types; I did not read the episode writer's mapping itself.

Files are in /private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c1:
- verdicts.jsonl
- scripts/ (rates.py, more.py, more2.py, cites.py, verdicts.py, dump.ts, write_verdicts.py)
- data/ (the q.mjs pulls and rulings.json)
- downloads/ (the six pages that answered)
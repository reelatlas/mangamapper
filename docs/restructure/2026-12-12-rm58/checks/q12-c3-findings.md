I checked all 90 claims. 87 are confirmed and 3 are corrected; none are wrong and none were out of reach. The 3 corrected rows, ranked by the damage they would do if believed:

| id | verdict | what the source says |
|---|---|---|
| g-18 | corrected | There are 16 open G13-shape resolve flags. 12 of those series are finished on AniList with their AFL page under the 60% bar, including summertime-render at 12 of 25. The other 4 are not: beyblade-x is RELEASING, and dragon-ball-heroes (40/56), sket-dance (54/77) and urusei-yatsura (167/195) are over the bar. So "the sparse hold applies but its own flag cannot file" is true for 12 series, not for every series under such a flag. I could not tell which eight the worker sampled. |
| g-39 | corrected | It is not only backfill.ts. `refix.ts:47-49` also refuses a page whose integrity check fails: `if (!page.integrity.ok) { ... continue; // original flag stays open`. The hourly `refresh-afl.ts` has no integrity check at all (0 hits). |
| fn-20 | corrected | The 17 is the highest "Chap" in MU's string, and it comes from the segment labeled `(2010)`. That is a different work from the stored 31-episode run, whose anchors reach ch 76. The string calls these numbers "Chap"; nothing in it shows 17 is a story count. |

For every row marked `contradicts`, `found` also answers your extra question: can the rule and the rule it pulls against both hold for the stored case?
- **No, they cannot both hold:**
  - N23/G38 on orient: N23 writes NULL, G38's floor writes 113.
  - N26/G38 on ajin (22 under 28) and on cobra (17 under 76).
  - I19/N4/I27 on monogatari's three Kizumonogatari film components.
  - G1 against G49 and G56: code dismisses flags.
  - G3/G12/G13 on the 12 held series: their sparse flag cannot file.
  - G29/G47 on Wikipedia.
  - G32/G34 on airing-pin refusals.
  - G47's alias "the four crons" against G60's "fifth bundle".
- **Yes, they can:**
  - G32's "today's pin kept" against G38's delete, if "kept" means every segment is re-derived, which is what `mu-coverage.ts:116` does.
  - N23's statement against its own "three copies" note: the band holds at all four sites; only the count is out of date.
  - N23 with N35 on soul-eater-not: both hold as stored, but the display then shows 41 under the ruled 42.

Database reads were made at 2026-12-13 06:41 UTC. The flag figures in g-12, g-14 and g-17 matched the claims exactly.

- Counts: 87 confirmed, 3 corrected, 0 could not reach, 0 wrong.
- verdictcheck's last two lines: `90 claims: 87 confirmed, 3 corrected, 0 could not reach, 0 wrong` / `ok`.
- Tool calls: 39 of 45.
- Read first yourself: g-18 (the 12-of-16 split changes how big the G3/G12 collision is), then g-39 (refix.ts belongs in any G6 scope).
- Noticed beside the claims: G13's flag is filed with `fileFlag` (always inserts, `resolve.ts:635`), not `fileFlagOnce`, yet no open key holds two flags today. `series_relations` holds 2 rows whose from and to are the same series. fn-3's "unadopted" clause rests on EXTRAS_ADOPTED, which I did not read.

Files are in /private/tmp/claude-501/s/012847902297/scratchpad/q12/checks/q12-c3:
- verdicts.jsonl
- scripts/
- data/
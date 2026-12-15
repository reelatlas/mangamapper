I sorted all 98 series, using our stored data only. 51 are settled by something we hold. 47 need research: 32 `unexplained` and 15 `off_by_small`. The biggest find is that 44 of the 98 MangaUpdates figures are floors (lowest known chapters), not totals.

My script repeats the derivation in `lib/mu-latest.ts:39-65` and gets exactly the stored `latest_known_chapters` on all 98 rows. When MangaUpdates' release-derived `latest_chapter` fails the same-edition band or the anchor floor (`mu-latest.ts:21-23`), the stored figure falls back to a floor (`:58-60`). For 27 series that floor is the highest "Chap N" in MangaUpdates' anime-coverage text. For 17 it is the last bounded chapter of our own volume table.

## Count by class (computed, `scripts/sort.mjs`)

The list is every series with a manga attached, `manga_status` finished or discontinued, both figures present, and the two unequal: 98 of 375 rows.

| class | n |
|---|---|
| ruled | 4 |
| scoped | 3 |
| shared_manga | 4 |
| mu_not_a_total | 40 |
| our_positions_decide | 0 |
| ratio | 0 |
| off_by_small | 15 |
| unexplained | 32 |

## Settled classes

- **ruled (4):** all four stored totals equal their `CHAPTER_SPACE_OVERRIDES` entry: gto 200/195, soul-eater-not 42/41, the-summer-hikaru-died 51/26 (also to-the-abandoned-sacred-beasts 87/30). The other 12 ruled series agree with MangaUpdates and are not in the list.
- **scoped (3):** the `series_scopes` `end_chapter` equals the stored total: naruto 244/700, bleach 479/686, dragon-ball 194/519.
- **shared_manga (4):** trigun and trigun-stampede share manga 30703 (23/102). space-adventure-cobra and cobra-the-animation share 31062 (156/17).
- **mu_not_a_total (40):** in 36 of them the figure is a floor, for example toriko 396/387 (volume table; release `latest_chapter` 2), shy 293/82 (coverage; release 224 rejected) and mob-psycho-100 201/101 (coverage). In the other 4 the staged record says `completed=false` on a manga AniList calls FINISHED: yona-of-the-dawn 295/476, in-the-clear-moonlit-dusk "10 Volumes (Ongoing)", burn-the-witch "1 Volume (Hiatus)", darwin-s-game 125/114.

## Research list, ranked

Ranking order: visible series first, then AniList higher than MangaUpdates, then relative excess × popularity. Each line gives the stored total (equal to AniList's on every row), the MangaUpdates figure, our highest chapter, the class and popularity. All are public unless marked.

1. ouran-high-school-host-club: 97 / 83, ours 36, unexplained, 265k
2. kimi-ni-todoke-from-me-to-you: 127 / 112, ours 75, unexplained, 259k
3. delicious-in-dungeon: 111 / 97, ours 52, unexplained, 237k
4. btooom: 125 / 104, ours 50, unexplained, 167k
5. the-seven-deadly-sins: 367 / 346, ours 346, unexplained, 543k
6. girls-last-tour: 47 / 39, ours 32, unexplained, 142k
7. dorohedoro: 191 / 167, ours 79, unexplained, 197k
8. masamune-kun-s-revenge: 54 / 49, ours 29, unexplained, 244k
9. komi-cant-communicate: 537 / 500, ours 129, unexplained, 331k
10. blood-blockade-battlefront: 33 / 30, ours 30, off_by_small, 235k
11. you-and-i-are-polar-opposites: 76 / 65, ours 65, unexplained, 138k
12. relife: 238 / 222, ours 222, unexplained, 266k
13. elfen-lied: 113 / 107, ours 71, unexplained, 284k
14. attack-on-titan: 141 / 139, ours 139, off_by_small, 1.09M
15. my-dress-up-darling: 119 / 115, ours 81, unexplained, 449k
16. soul-eater: 117 / 113, ours 39, unexplained, 406k
17. akame-ga-kill: 80 / 78, ours 38, off_by_small, 554k
18. food-wars: 324 / 315, ours 315, unexplained, 412k
19. vinland-saga: 224 / 220, ours 101, unexplained, 567k
20. oshi-no-ko: 171 / 166, ours 127, unexplained, 342k
21. demon-slayer-kimetsu-no-yaiba: 207 / 205, ours 139, off_by_small, 1.02M
22. dr-stone: 236 / 232, ours 232, unexplained, 571k
23. a-certain-scientific-railgun: 180 / 170, ours 96, unexplained, 158k
24. twin-star-exorcists: 142 / 134, ours 15, unexplained, 125k
25. shugo-chara: 55 / 48, ours 41, unexplained, 41k
26. kamisama-kiss: 154 / 149, ours 149, unexplained, 176k
27. beelzebub: 252 / 240, ours 121, unexplained, 107k
28. deadman-wonderland: 58 / 57, ours 21, off_by_small, 255k
29. to-love-ru: 167 / 162, ours 162, unexplained, 145k
30. call-of-the-night: 203 / 200, ours 97, off_by_small, 295k
31. my-hero-academia-vigilantes: 133 / 126, ours 66, unexplained, 77k
32. jujutsu-kaisen: 272 / 271, ours 180, off_by_small, 1.01M
33. claymore: 159 / 155, ours 59, unexplained, 121k
34. boruto-naruto-next-generations: 81 / 80, ours 67, off_by_small, 230k
35. fairy-tail: 549 / 545, ours 545, unexplained, 390k
36. undead-unluck: 244 / 239, ours 53, unexplained, 137k
37. boarding-school-juliet: 121 / 119, ours 19, off_by_small, 120k
38. chrono-crusade: 59 / 56, ours 30, off_by_small, 35k
39. prison-school: 279 / 277, ours 82, off_by_small, 246k
40. mf-ghost: 275 / 262, ours 57, unexplained, 36k
41. blade-of-the-immortal-ona: 219 / 206, ours 206, unexplained, 28k
42. yu-yu-hakusho-ghostfiles: 176 / 175, ours 175, off_by_small, 158k
43. rave-master: 298 / 289, ours 95, unexplained, 20k
44. zatch-bell: 324 / 323, ours 212, off_by_small, 29k
45. hellsing: 92 / 95, ours 12, off_by_small, 150k (MangaUpdates higher)
46. cardcaptor-sakura: 50 / 51, ours 50, off_by_small, 105k (MangaUpdates higher)
47. elemental-gelade: 96 / 90, no positions, unexplained, 16k, staged

Open flags per row are in `research_ranked.txt` and `rows.jsonl` (for example 912, 907, 1161 count_mismatch). In all 47, the stored figure is the accepted release `latest_chapter`, so these really are two sources disagreeing.

## Where the data contradicts the class definitions

1. **I widened `mu_not_a_total`.** As the brief defined it, the class did not cover floors. I added them, because a floor is a lower bound by construction and not a total. Ledger N27 (`lib/ledger/n.ts:526`) still calls `latest_known_chapters` "the number-space end", but 44 of 98 values are not ends. N27 also points at `mu-frontier.ts`, while the function lives in `mu-latest.ts` (re-exported at `mu-frontier.ts:290`).
2. **I narrowed the volumes-only status test.** Almost every finished record reads "N Volumes (Complete)", so that test alone would have swept in all 98. I counted it only alongside another sign.
3. **Classing order.** Under the brief's order, the floor test now takes three earlier picks:
   - city-hunter 336 = 2 × 168, and mob-psycho-100 201 ≈ 2 × 101, were `ratio`.
   - orient and ajin were `our_positions_decide` (our positions 115 > 113, 28 > 22).

   The ratios are against a coverage floor, not a total. The two `our_positions_decide` cases only show the floor sits below our own positions.
4. **Hikaru-no-go: a floor above the total.** MangaUpdates' coverage text names Chap 198, against a stored total of 197. A floor above the total is evidence the stored figure is short.
5. **Trigun's wrong MangaUpdates match is back.** `rulings/applied/rulings-20260825b.ts:48-49` deleted the staged MangaUpdates row for 30703 as a wrong match to "Trigun Maximum" and nulled `latest_known_chapters`. The row is staged again (`fetched_at` 2026-12-14, title "Trigun Maximum", latest 102), and both Trigun series store 102.
6. **No second source behind these totals.** In the floor rows, nothing we hold backs AniList's total. Several rejected release figures are plausible on their face: shy 224 vs 293, city-hunter 191 vs 336, kowloon-generic-romance 73 vs 108.

## Summary

- **Answer:** of 98 finished series with unequal figures, 51 are settled by stored data and 47 need research; 44 MangaUpdates figures are floors, not totals.
- **Strongest findings:**
  - My copy of `bestLatestKnown` (`lib/mu-latest.ts:39-65`, run by `scripts/sort.mjs`) reproduces all 98 stored figures.
  - The Trigun wrong match is staged again (`rulings-20260825b.ts:48-49` against a staged row fetched 2026-12-14).
  - Hikaru-no-go's coverage floor of 198 is above its stored total of 197.
- **Not determined:**
  - The real totals of the 47, and of the floor rows with no second source: these take research under R1/R3.
  - Popularity is a stored snapshot.
  - The open flags were read, not ruled on.
  - Nothing refused a read, so there is no blocked page to report.
- **Tool calls:** 23.
- **Files written:**
  - `/private/tmp/claude-501/s/500411379476/scratchpad/s2d/T/rows.jsonl` (98 lines; all parse; all 15 keys present)
  - `/private/tmp/claude-501/s/500411379476/scratchpad/s2d/T/rows_full.jsonl`
  - `/private/tmp/claude-501/s/500411379476/scratchpad/s2d/T/research_ranked.txt`
  - `/private/tmp/claude-501/s/500411379476/scratchpad/s2d/T/scripts/sort.mjs`
  - `/private/tmp/claude-501/s/500411379476/scratchpad/s2d/T/scripts/rank.mjs`
  - the pulled tables in `/private/tmp/claude-501/s/500411379476/scratchpad/s2d/T/data/`
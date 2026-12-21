# Wave 3's lists from the dry run of 2026-12-20 (RM78 step 4)

Made from `docs/restructure/2026-12-20-rm78-step4/dry/after.json` (plan `70161d193547`, the walk on the rows, side branch `rm78-step4-walk`), by the session, on my answers of 2026-12-20 to the dry run's calls 2, 4 and 6: every place research has to settle before a rule can read the row alone. The census names each class and counts it again at every run; these files are the day's list, for the wave's script to start from (P11: recomputed from disk before the wave).

| list | file | rows | what research settles |
|---|---|---|---|
| An annotation and a row disagree (`annotation_against_row`) | `annotation-against-row.json` | 498 on 252 episodes of 74 series, 188 at an END | for each chapter: is the row's share right (whole, a part, shortened), or the annotation's; then the row or the annotation is put right |
| Hand-set continue points that differ from the rule | `hand-set-differs.json` | 29 | which is right, the hand value or the rule's; the row or the rule is put right (`RULES.md` line 12) |
| Hand-set continue points standing by a named ruling | `hand-set-stands-by-ruling.json` | 5 | whether the ruling still holds on today's rows |
| Neighbors sharing a chapter, left by the repair (`neighbors_share_whole`) | `neighbors-left-for-research.json` | 88 (both rows whole, a neighbor with no row, or shortened) | whether the chapter is split between the two, or an edge is wrong |

By kind of annotation and what the walk reads of the row: partial over whole: 208; abridged over a part: 167; graft over whole: 121; partial over shortened: 1; graft over shortened: 1.

Also on wave 3's list, from the same sitting: mashle-magic-and-muscles 24 (its stored START 73 stands above its END 72, the one such position; chapter 72 has no row); the census classes `short_showing_unweighted` (258), `row_outside_run_unplaced` (246), `start_off_rows` (16), `end_off_rows` (13), `edge_beyond_rows` (88), each listed in full by `audit-ui-truth.ts --full=<class>`.

## By series, the most to settle first

| series | annotation against row | of them at an END | hand-set differs | neighbors left |
|---|---|---|---|---|
| One Piece Log: Fish-Man Island Saga (`one-piece-log-fish-man-island-saga`) | 80 | 27 | 0 | 0 |
| Naruto: Shippuden (`naruto-shippuden`) | 29 | 10 | 8 | 14 |
| REBORN! (`reborn`) | 19 | 10 | 0 | 16 |
| Shangri-La Frontier (`shangri-la-frontier`) | 37 | 9 | 0 | 0 |
| Yu Yu Hakusho: Ghostfiles (`yu-yu-hakusho-ghostfiles`) | 23 | 13 | 0 | 0 |
| SKET Dance (`sket-dance`) | 16 | 14 | 0 | 0 |
| InuYasha (`inuyasha`) | 29 | 8 | 0 | 0 |
| Tokyo Mew Mew (`tokyo-mew-mew`) | 9 | 7 | 2 | 2 |
| Hayate the Combat Butler (`hayate-the-combat-butler`) | 14 | 7 | 0 | 0 |
| Kinnikuman (`kinnikuman`) | 12 | 6 | 0 | 0 |
| Fist of the North Star (`fist-of-the-north-star`) | 4 | 3 | 5 | 0 |
| Tokyo Ghoul:re (`tokyo-ghoul-re`) | 15 | 2 | 1 | 0 |
| Kingdom (`kingdom`) | 8 | 3 | 1 | 2 |
| Detective Conan (`detective-conan`) | 7 | 2 | 2 | 0 |
| Eyeshield 21 (`eyeshield-21`) | 6 | 3 | 0 | 4 |
| Kamisama Kiss (`kamisama-kiss`) | 12 | 2 | 0 | 0 |
| Blade of the Immortal (ONA) (`blade-of-the-immortal-ona`) | 14 | 1 | 0 | 0 |
| The Seven Deadly Sins (`the-seven-deadly-sins`) | 8 | 3 | 0 | 0 |
| Bleach (`bleach`) | 5 | 3 | 0 | 1 |
| Dragon Ball Z Kai (`dragon-ball-z-kai`) | 8 | 2 | 0 | 0 |
| Fist of the Blue Sky (`fist-of-the-blue-sky`) | 5 | 3 | 0 | 0 |
| Platinum End (`platinum-end`) | 8 | 2 | 0 | 0 |
| D.Gray-man (`d-gray-man`) | 5 | 2 | 0 | 2 |
| Hajime no Ippo: The Fighting! (`hajime-no-ippo-the-fighting`) | 4 | 1 | 2 | 0 |
| Kimi ni Todoke: From Me to You (`kimi-ni-todoke-from-me-to-you`) | 7 | 2 | 0 | 0 |
| Project ARMS (`project-arms`) | 7 | 2 | 0 | 0 |
| BLEACH: Thousand-Year Blood War (`bleach-thousand-year-blood-war`) | 6 | 2 | 0 | 0 |
| OSHI NO KO (`oshi-no-ko`) | 9 | 1 | 0 | 0 |
| Tennis no Ouji-sama: Zenkoku Taikai-hen (`the-prince-of-tennis-national-tournament`) | 0 | 0 | 0 | 12 |
| Golden Kamuy (`golden-kamuy`) | 8 | 1 | 0 | 0 |
| Hikaru no Go (`hikaru-no-go`) | 5 | 2 | 0 | 0 |
| Shugo Chara! (`shugo-chara`) | 1 | 1 | 0 | 6 |
| Black Butler (`black-butler`) | 3 | 2 | 0 | 0 |
| Gintama (`gintama`) | 3 | 2 | 0 | 0 |
| To Love Ru Darkness (`to-love-ru-darkness`) | 3 | 2 | 0 | 0 |
| Zatch Bell! (`zatch-bell`) | 3 | 1 | 1 | 0 |
| BEASTARS (`beastars`) | 6 | 0 | 0 | 2 |
| Blue Exorcist (`blue-exorcist`) | 1 | 1 | 0 | 4 |
| Dragon Quest: The Adventure of Dai (`dragon-quest-the-adventure-of-dai`) | 5 | 1 | 0 | 0 |
| GTO: Great Teacher Onizuka (`gto-great-teacher-onizuka`) | 1 | 1 | 0 | 4 |
| Hellsing (`hellsing`) | 2 | 1 | 1 | 0 |
| AJIN: Demi-Human (`ajin-demi-human`) | 1 | 0 | 2 | 0 |
| Magic Knight Rayearth (`magic-knight-rayearth`) | 1 | 0 | 2 | 0 |
| The Ancient Magus' Bride (`the-ancient-magus-bride`) | 4 | 1 | 0 | 0 |
| Hunter x Hunter (`hunter-x-hunter`) | 3 | 1 | 0 | 0 |
| Hunter x Hunter (2011) (`hunter-x-hunter-2011`) | 0 | 0 | 0 | 6 |
| Vampire Knight (`vampire-knight`) | 2 | 1 | 0 | 1 |
| Bobobo-bo Bo-bobo (`bobobo-bo-bo-bobo`) | 2 | 1 | 0 | 0 |
| Cardcaptor Sakura (`cardcaptor-sakura`) | 2 | 1 | 0 | 0 |
| Dragon Ball (`dragon-ball`) | 2 | 1 | 0 | 0 |
| Fire Force (`fire-force`) | 2 | 1 | 0 | 0 |
| JUJUTSU KAISEN (`jujutsu-kaisen`) | 2 | 1 | 0 | 0 |
| Nisekoi (`nisekoi`) | 2 | 1 | 0 | 0 |
| Soul Eater (`soul-eater`) | 0 | 0 | 1 | 2 |
| Tokyo Revengers (`tokyo-revengers`) | 2 | 1 | 0 | 0 |
| Angel Heart (`angel-heart`) | 1 | 1 | 0 | 0 |
| Beelzebub (`beelzebub`) | 1 | 1 | 0 | 0 |
| Detective School Q (`detective-school-q`) | 1 | 1 | 0 | 0 |
| Fate/kaleid liner Prisma☆Illya (`fate-kaleid-liner-prisma-illya`) | 1 | 1 | 0 | 0 |
| THE GHOST IN THE SHELL (`ghost-in-the-shell-2026`) | 1 | 1 | 0 | 0 |
| Heaven's Lost Property (`heavens-lost-property`) | 1 | 1 | 0 | 0 |
| Rave Master (`rave-master`) | 1 | 1 | 0 | 0 |
| Rosario + Vampire (`rosario-vampire`) | 1 | 1 | 0 | 0 |
| Rurouni Kenshin (2023) (`rurouni-kenshin-2023`) | 1 | 1 | 0 | 0 |
| Pretty Guardian Sailor Moon Crystal: Seasons 1-2 (`sailor-moon-crystal`) | 1 | 1 | 0 | 0 |
| Saint Seiya: Knights of the Zodiac (`saint-seiya-knights-of-the-zodiac`) | 1 | 1 | 0 | 0 |
| Summer Time Rendering (`summer-time-rendering`) | 1 | 1 | 0 | 0 |
| Welcome to Demon School! Iruma-kun (`welcome-to-demon-school-iruma-kun`) | 0 | 0 | 0 | 4 |
| X (TV) (`x`) | 1 | 1 | 0 | 0 |
| Yowamushi Pedal (`yowamushi-pedal`) | 0 | 0 | 1 | 0 |
| EDENS ZERO (`edens-zero`) | 2 | 0 | 0 | 0 |
| Food Wars! (`food-wars`) | 0 | 0 | 0 | 2 |
| My Hero Academia (`my-hero-academia`) | 2 | 0 | 0 | 0 |
| Skip Beat! (`skip-beat`) | 1 | 0 | 0 | 1 |
| The Case Study of Vanitas (`the-case-study-of-vanitas`) | 2 | 0 | 0 | 0 |
| The Seven Deadly Sins: Four Knights of the Apocalypse (`the-seven-deadly-sins-four-knights-of-the-apocalypse`) | 2 | 0 | 0 | 0 |
| Barakamon (`barakamon`) | 1 | 0 | 0 | 0 |
| BTOOOM! (`btooom`) | 1 | 0 | 0 | 0 |
| Gantz (`gantz`) | 1 | 0 | 0 | 0 |
| HAIKYU!! (`haikyu`) | 0 | 0 | 0 | 1 |
| Sailor Moon (`sailor-moon`) | 0 | 0 | 0 | 1 |
| SPY x FAMILY (`spy-x-family`) | 0 | 0 | 0 | 1 |
| World Trigger (`world-trigger`) | 1 | 0 | 0 | 0 |

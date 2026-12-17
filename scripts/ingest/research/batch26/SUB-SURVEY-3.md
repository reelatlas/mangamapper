# Subtitle survey 3: how much of our catalog the kitsunekko mirror covers (2026-12-17)

The answer: 330 of our 375 series have a folder in `Ajatt-Tools/kitsunekko-mirror` under the AniList id we store for them, and 235 of those hold at least one subtitle file. That is the first measure my call 73 opened (a third party's copy of an archive whose own site bars agents: yes).

## How it was measured

- The mirror was cloned with no file contents (`git clone --depth 1 --filter=blob:none --no-checkout`, 6 s), then only the folders' info files were checked out (`git sparse-checkout set '/subtitles/anime_tv/*/.kitsuinfo.json' '/subtitles/anime_movie/*/.kitsuinfo.json'`, 5 s): 4,733 info files, no subtitle file fetched.
- Each info file gives `anilist_id`, `english_name`, `japanese_name`; 73 folders have no AniList id.
- Our side: `series_external_ids` where `source = 'anilist'` (375 ids on 375 series, read 2026-12-17).
- A folder's subtitle files were counted from the tree's file names (`.srt`, `.ass`, `.ssa`, `.vtt`, `.sub`, and archives), not opened.
- The clone was deleted after the count.

## What it shows

| measure | count |
|---|---|
| mirror folders with an info file (TV and film) | 4,733 |
| our series with a folder, by the one AniList id we store | 330 of 375 |
| of them, folders holding at least one subtitle file | 235 |
| our series with no folder | 45 |

- **The match is a floor.** We store one AniList id a series; the mirror has a folder a season. Later seasons (their own AniList ids) are not counted here.
- **A folder with no file exists** (95 of the 330: btooom, heavens-lost-property, naruto-shippuden among them): the mirror lists the title and holds nothing for it.
- **The lists still open in batch 26:** kingdom 115 files, relife 46, ranking-of-kings 90, blood-blockade-battlefront 12, orange 26, we-never-learn-bokuben 26, hajime-no-ippo-the-fighting 296, saint-seiya-knights-of-the-zodiac 145, shadows-house 26, to-love-ru 26. None: project-arms, fist-of-the-blue-sky-regenesis.
- **Not measured:** the language of each file (the survey's two samples were Japanese, one with English beside it), which episodes a folder covers, and how each track's clock sits against the broadcast cut. A track is calibrated on two lines before it is leaned on (`PROTOCOL.md`).
- **No folder for:** attack-on-titan-lost-girls, berserk-the-golden-age-arc-memorial-edition, beyblade-burst-quadstrike, black-cat, blade-of-the-immortal-ona, chrono-crusade, colourful-bleach, detective-school-q, digimon-digital-monsters, durarara-gaiden, elemental-gelade, emma-a-victorian-romance, excel-saga, f-zero-gp-legend, fist-of-the-blue-sky, fist-of-the-blue-sky-regenesis, hayate-the-combat-butler, hellsing, houkago-no-ouji-sama, killing-bites, kinnikuman, koro-sensei-q, magic-knight-rayearth, negima, orient, project-arms, rave-master, redo-of-healer, rosario-vampire, shaman-king, shounan-junai-gumi, shugo-chara, skip-beat, soul-eater-not, soul-hunter, space-adventure-cobra, space-patrol-luluco, super-dragon-ball-heroes, tokyo-babylon, tokyo-mew-mew, vampire-knight, x, yowamushi-pedal-spare-bike, yu-gi-oh-capsule-monsters, yu-no-a-girl-who-chants-love-at-the-bound-of-this-world.

## What it is for

RM96's register would hold this as one record (a source, its join key, its coverage, the day it was read). For wave 7, a list whose episode side is open is checked against this join before a recap hunt or a viewing is asked of me.

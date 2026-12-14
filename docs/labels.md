# Labels — the words that classify an episode, a series and a related work

> GENERATED from `scripts/ingest/lib/labels/*.ts` by `scripts/restructure/gen-labels.ts` — do not edit by hand. A word is added, renamed or retired in its record; `labels.test.ts` holds the records to the baseline of 2026-12-13 (RM58).

- questions: 29 · values: 117 (in use 74 · agreed 40 · retired 3) · stored words on a value: 109 · stored words on no value: 14

## An episode, and a related work

### Format

What kind of release is it? · `format` · One

> Three lists today (an episode's format, a part of a series, a related work): one list. TV short and ONA are new

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| TV | `tv` | Broadcast on television | in use (labels page) | `episodes.format` `tv` (TV short and ONA come later, from AniList's format); `series_components.kind` `season` (A season is a TV run) |
| TV short | `tv_short` | Under 15 minutes, on television | agreed (labels page) |  |
| ONA | `ona` | Released online first | agreed (labels page) |  |
| OVA | `ova` | Released on disc, not broadcast | in use (labels page) | `episodes.format` `ova`; `series_components.kind` `ova`; `watch_order_entries.kind` `ova` |
| Special | `special` | Outside the regular run | in use (labels page) | `episodes.format` `special`; `series_components.kind` `special`; `watch_order_entries.kind` `special` |
| Movie | `movie` | A film | in use (labels page) | `episodes.format` `movie`; `series_components.kind` `movie`; `watch_order_entries.kind` `movie` |
| Recap | `recap` | The whole thing is a recap | in use (labels page) | `episodes.format` `recap`; `watch_order_entries.kind` `recap` |
| Not known yet | `not_known_yet` | Nothing says | in use (labels page) | `episodes.format` nothing set; `watch_order_entries.kind` nothing set |

### Type

Where does its story come from? · `type` · One

> "Type" on an episode and "standing" on a related work: one name

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Canon | `canon` | From the source | in use (labels page) | `episodes.type` `canon` (A list or a ruling classified it); `watch_order_entries.standing` `canon` |
| Mixed | `mixed` | Part source, part added by the studio | in use (labels page) | `episodes.type` `mixed`; `watch_order_entries.standing` `mixed` |
| Filler | `filler` | Added by the studio | in use (labels page) | `episodes.type` `filler`; `watch_order_entries.standing` `filler` ("Standing" becomes Type) |
| Not classified yet | `not_classified_yet` | Nobody has looked | in use (labels page) | `episodes.type` `canon` (The row sits at the default: no list and no ruling classified it); `watch_order_entries.standing` nothing set (With its reason stored as a value of its own) |
| No type | `no_type` | A recap with nothing new: the Type is empty, allowed only when the Format is Recap | agreed (call 15) |  |

### How much is canon

How much of it is canon? · `how_much_is_canon` · One, when it is not all or none

> A size in plain words, with minutes where a source prints them. Nothing stored today; my rulings say sliver and substantial

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| A moment | `a_moment` | A few panels, a cameo, a line | agreed (labels page) | my rulings: “sliver” |
| A scene | `a_scene` | One whole scene | agreed (labels page) |  |
| About half | `about_half` |  | agreed (labels page) | my rulings: “substantial” |
| Most | `most` |  | agreed (labels page) |  |

### Order

Where does it sit? · `order` · Two numbers

> Watch order only today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Watch order | `watch_order` | Its place in the order to watch | agreed (labels page) |  |
| Story order | `story_order` | Its place in the story's own timeline, stored only where it differs | agreed (labels page) |  |

### Place in the series

How does it sit in the series? · `place_in_the_series` · One

> Two things today, neither stored on the work: whether it counts is worked out from a table, and nothing can say "under related works"

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Numbered episode | `numbered_episode` | Has its own whole number, counts toward the total, shows in the list | agreed (labels page) |  |
| Between episodes | `between_episodes` | Shows in the list between two episodes, with a number such as 12.5 or none; does not count toward the total | agreed (labels page) |  |
| Related work | `related_work` | Under related works. A view by watch order can still slot it between episodes, since its watch order is stored either way | agreed (labels page) |  |

## Each part of an episode

### From

Where does the material come from? · `from` · One

> Three notes today; the rest is unsaid

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| The source | `the_source` | The manga or novel the series adapts | agreed (labels page) |  |
| Same story, other series | `same_story_other_series` | A sequel or prequel manga of the same story | in use (labels page) | `episode_annotations.kind` `chain_source` |
| Another work | `another_work` | A different work, with two sub-values: its name, and its medium (a novel, a game, a film) | in use (labels page) | `episode_annotations.kind` `side_source` [look] (The work's name and medium are in the note's words, not stored apart) |
| The author, unpublished | `the_author_unpublished` | Written by the source's author, in no published book | agreed (labels page) |  |
| Added by the studio | `added_by_the_studio` | Not in the source: made by the studio | agreed (labels page) |  |
| Recap of earlier episodes | `recap_of_earlier_episodes` | Footage or events already shown | in use (labels page) | `episode_annotations.kind` `recap` (Each is also read once: is the whole episode a recap) |

### Adapted

Is this where that material is adapted? · `adapted` · One

> Nothing stored today. My rulings say sole adaptation and duplicate

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Only here | `only_here` | No other episode adapts it | agreed (labels page) | my rulings: “sole adaptation” |
| Also elsewhere | `also_elsewhere` | Another episode adapts it too: this is a repeat or a preview | agreed (labels page) | my rulings: “weightless” |

### Affects the type

Is the part enough to change the episode's type? · `affects_the_type` · Worked out, not stored

> Worked out from Adapted and Story weight. My rulings say significant, sliver and weightless

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Yes | `yes` | Adapted only here, and the story moves in it | agreed (labels page) | my rulings: “significant” |
| No | `no` | A glimpse or a repeat: noted, and the type ignores it | agreed (labels page) |  |

### Treated

How is the material handled? · `treated` · Any number

> divergence splits into Minor changes and Different events

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| As written | `as_written` | Follows the chapter as it is | agreed (labels page) |  |
| Out of order | `out_of_order` | The source's events in another order | in use (labels page) | `episode_annotations.kind` `rearranged` |
| Shortened | `shortened` | Chapters cut down | in use (labels page) | `episode_annotations.kind` `abridged` |
| Part of the chapter | `part_of_the_chapter` | Only some of its pages | in use (labels page) | `episode_annotations.kind` `partial` |
| Minor changes | `minor_changes` | The same events, with small differences in staging or detail | in use (labels page) | `episode_annotations.kind` `divergence` [look] (430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which) |
| Different events | `different_events` | What happens is not what the source has | in use (labels page) | `episode_annotations.kind` `divergence` [look] (430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which) |
| Loosely follows | `loosely_follows` | The arc's shape, and no actual scene | in use (labels page) | `episode_annotations.kind` `loose_parallel` |
| Moved scene | `moved_scene` | A scene from another chapter, placed here | in use (labels page) | `episode_annotations.kind` `graft` |

### Story weight

What is it to the story? · `story_weight` · One

> One note today. My rulings say load-bearing

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Turning point | `turning_point` | The story turns on it: a death, a reveal, an arc's end | agreed (labels page) | my rulings: “load-bearing” |
| Main story | `main_story` | Ordinary main-story material | agreed (labels page) |  |
| Side story | `side_story` | Outside the main line: skipping it loses nothing | in use (labels page) | `episode_annotations.kind` `side_story` (Moves from a note to its own answer) |

## Material that is not in the source

### Accepted as canon

Is it accepted as canon though the source does not have it? · `accepted_as_canon` · When it applies

> One value with who as a sub-value today (adopted, with author, studio or community). "Credited, not canon" has no home today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Accepted, by the author | `accepted_by_the_author` | The source's author wrote it, supervised it, or later put its events in the source. Black Clover 130 to 157 | in use (labels page) | `episode_annotations.kind` `adopted` (Who took it in is stored beside the note today); `episode_annotations.basis` `author` (The same rows as adopted: one value where there are two today) |
| Accepted, by the studio | `accepted_by_the_studio` | The studio's own ending where the source has none. Beastars 44, the one case today | in use (labels page) | `episode_annotations.kind` `adopted`; `episode_annotations.basis` `studio` (The same row as adopted: one value where there are two today) |
| Accepted, by the fans | `accepted_by_the_fans` | Taken as canon for lack of anything else. Boruto 221 to 281 | in use (labels page) | `episode_annotations.kind` `adopted`; `episode_annotations.basis` `community` (The same rows as adopted: one value where there are two today) |
| Credited, not canon | `credited_not_canon` | The author's name is on it and it still does not count. Black Butler 37: the author wrote the script, and it stayed filler | agreed (labels page) |  |
| Rejected later | `rejected_later` | It was treated as canon, and the source later rejected it. World Trigger 49 to 63 | in use (labels page) | `episode_annotations.kind` `retconned` |

### Placed outside the story

Who placed a Filler episode outside the story its creators tell? · `placed_outside_the_story` · When it applies, on an anime-first series

> New, from call 8. Nothing stored today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| By the creator | `by_the_creator` | The creator says it stands outside the main line. Paranoia Agent 8 to 10 | agreed (call 8) |  |
| By the studio | `by_the_studio` | The studio says so | agreed (call 8) |  |
| By the fans | `by_the_fans` | Read as filler by viewers and critics, with nothing from the makers | agreed (call 8) |  |

## Any stored value

### Source

Where was it read? · `source` · One or several

> Six lists today; "research" is how a value was settled, not where it was read

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Anime Filler List | `anime_filler_list` |  | in use (labels page) | `episodes.minted_by` `afl`; `episodes.minted_by` `stitch` (Two sources on one row: Anime Filler List for the type, AniList for the seasons its one page was joined from) |
| Anime Filler Guide | `anime_filler_guide` |  | in use (labels page) | `chapter_anchors.source` `afg` (Certainty: Derived); `chapter_anchors.source` `afg-continua` (One name on screen, two stored: each table is re-derived on its own); `episodes.minted_by` `afg` |
| AniList | `anilist` |  | in use (labels page) | `episodes.minted_by` `anilist`; `watch_order_entries.origin` `halo` |
| MangaUpdates | `mangaupdates` |  | in use (labels page) | `chapter_anchors.source` `mu` (Certainty: Derived) |
| Wikipedia | `wikipedia` | One site, spelled two ways today | in use (labels page) | `chapter_anchors.source` `wiki` (Certainty: Derived); `episodes.minted_by` `wiki`; `watch_order_entries.origin` `wiki`; `volume_boundaries.source` `wikipedia` |
| A fan wiki | `a_fan_wiki` | Named: the One Piece Wiki, Narutopedia | agreed (labels page) |  |
| Another site | `another_site` | Kept by its address, with its class in the source register | agreed (labels page) |  |

### Certainty

How settled is it? · `certainty` · One

> manual splits into Researched and Ruled. A lock is not here: it is a fact of the series

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Derived | `derived` | Read straight from a source by a script | in use (labels page) | `chapter_anchors.continue_source` `healer` |
| Researched | `researched` | Settled by reading several sources | in use (labels page) | `chapter_anchors.source` `manual` (Ruled where one of my rulings maps holds the position. Not counted yet); `episode_annotations.origin` `research`; `chapter_anchors.continue_source` `manual` (As on the chapter position. Not counted yet); `volume_boundaries.source` `research` |
| Ruled | `ruled` | Decided by me | in use (labels page) | `chapter_anchors.source` `manual` (Ruled where one of my rulings maps holds the position. Not counted yet); `episodes.minted_by` `manual` (A list of mine: no source to name); `episode_annotations.origin` `ruling`; `chapter_anchors.continue_source` `manual` (As on the chapter position. Not counted yet) |

### Confidence

How sure was the research? · `confidence` · One, on a researched value

> Research states it, and no stored value keeps it today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| High | `high` |  | agreed (labels page) |  |
| Medium | `medium` |  | agreed (labels page) |  |

### Differs from its source

Did we correct the source? · `differs_from_its_source` · When it applies

> Nothing stored today: a corrected value looks like any other

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Adjusted | `adjusted` | With what the source said, and why ours differs | agreed (labels page) |  |

### Look again

Was it accepted only for now, and why? · `look_again` · When it applies

> One note today, for one case

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Look again | `look_again` |  | in use (labels page) | `episode_annotations.kind` `unverified` (With its reason kept) |

## A chapter position

### Continue point

Where does the reader pick up the source? · `continue_point` · One

> Renamed; no screen reads them yet

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Mid-chapter | `mid_chapter` | The episode stopped partway through: start that chapter again | in use (labels page) | `chapter_anchors.continue_kind` `open` |
| Next chapter | `next_chapter` | The episode ended on a chapter's last page | in use (labels page) | `chapter_anchors.continue_kind` `walk` |
| Skipped chapter | `skipped_chapter` | The anime jumped over a chapter: read it first | in use (labels page) | `chapter_anchors.continue_kind` `hole` |
| After the finale | `after_the_finale` | The anime is over, and the source goes on from here | in use (labels page) | `chapter_anchors.continue_kind` `post_series` |
| parity | `parity` |  | retired (labels page) | `chapter_anchors.continue_kind` `parity` [fix] (Its healer is written; the dry run comes to me first) |

### Source beyond the anime

Which chapters has the anime not reached? · `source_beyond_the_anime` · Worked out, not stored

> Shown today as "manga only" on a series' page

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Not animated yet | `not_animated_yet` | Source chapters after the last one adapted | agreed (labels page) |  |

## A series

### Source type

What does it adapt? · `source_type` · One

> original becomes Anime; that the anime came first is said by the relation below

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Manga | `manga` |  | in use (labels page) | `series.source_type` `manga` |
| Light novel | `light_novel` |  | in use (labels page) | `series.source_type` `light_novel` |
| Manhwa | `manhwa` |  | in use (labels page) | `series.source_type` `manhwa` |
| Webtoon | `webtoon` |  | in use (labels page) | `series.source_type` `webtoon` |
| Visual novel | `visual_novel` |  | in use (labels page) | `series.source_type` `visual_novel` |
| Video game | `video_game` |  | in use (labels page) | `series.source_type` `video_game` |
| Anime | `anime` | The story's first form is the anime itself | in use (labels page) | `series.source_type` `original` |
| Manhua | `manhua` | A Chinese comic | agreed (call 14) |  |
| Doujinshi | `doujinshi` | A self-published comic | agreed (call 14) |  |
| Web novel | `web_novel` | A novel published online | agreed (call 14) |  |
| Novel | `novel` | A novel | agreed (call 14) |  |
| other | `other` | a source kind the list lacks is flagged for a ruling | retired (call 14) |  |

### Relation to its source

Which came first, the source or the anime? · `relation_to_its_source` · One

> Anime-first is new as a value: the 39 series with no relation today are the 39 stored as original

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Adaptation | `adaptation` | The source came first, and the anime adapts it | in use (labels page) | `series.source_relation` `adaptation` |
| Anime-first | `anime_first` | The anime came first. A manga or novel made later adapts the anime, and is not its source | in use (labels page) | `series.source_relation` nothing set (The same series as source type Anime) |
| Parallel telling | `parallel_telling` | Both were made at the same time from the author's outline; neither adapts the other | in use (labels page) | `series.source_relation` `parallel` |

### Chapters

Can episodes be tied to chapters? · `chapters` · One

> loose becomes Unmapped

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Mapped | `mapped` |  | in use (labels page) | `series.mapping_mode` `chapter` |
| Unmapped | `unmapped` | Too loose an adaptation to tie to chapters | in use (labels page) | `series.mapping_mode` `loose` |

### Source status

Is the source still coming out? · `source_status` · One

> Stored as "manga_status" today; None is wrong on 57 series that have a source

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Finished | `finished` |  | in use (labels page) | `series.manga_status` `finished`; `series.manga_status` `none` [fix] (A series with a source: read from the source) |
| Publishing | `publishing` |  | in use (labels page) | `series.manga_status` `publishing`; `series.manga_status` `none` [fix] (A series with a source: read from the source) |
| Hiatus | `hiatus` |  | in use (labels page) | `series.manga_status` `none` [fix] (A series with a source: read from the source); `series.manga_status` `hiatus` (On no series today) |
| None | `none` | No separate source: an anime-first series | in use (labels page) | `series.manga_status` `publishing` [fix] (An anime-first series whose source says publishing); `series.manga_status` `none` (Anime-first: no separate source) |

### The anime's run

Is the anime still airing? · `the_anime_s_run` · One

> Hiatus and Cancelled are new

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Finished | `finished` |  | in use (labels page) | `series.status` `finished` |
| Airing | `airing` |  | in use (labels page) | `series.status` `airing` |
| Upcoming | `upcoming` | Announced, not aired | in use (labels page) | `series.status` `upcoming` |
| Hiatus | `hiatus` | Started, and paused | agreed (labels page) |  |
| Cancelled | `cancelled` |  | agreed (labels page) |  |

### Shown

Does a visitor see it? · `shown` · One

> As today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Public | `public` |  | in use (labels page) | `series.visibility` `public` |
| Staged | `staged` | Held back until its types are classified | in use (labels page) | `series.visibility` `staged` |

### Locked

Is it closed to refreshes, by my ruling? · `locked` · One

> Nothing set today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Locked | `locked` | Every value in the series is closed, however it was settled | agreed (labels page) |  |
| Open | `open` |  | in use (labels page) | `series.permanence` nothing set (No series is locked yet) |

### Series relation

How do two series in the catalog relate? · `series_relation` · Any number

> AniList's words; one direction stored

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Sequel | `sequel` | Continues it | in use (labels page) | `series_relations.kind` `sequel` |
| Prequel | `prequel` | Comes before it | in use (labels page) | `series_relations.kind` `prequel` |
| Alternative | `alternative` | Another version of the same story | in use (labels page) | `series_relations.kind` `alternative` |
| Parent | `parent` | The main series a side story belongs to | in use (labels page) | `series_relations.kind` `parent` |
| Side story | `side_story` | A side story of its parent | in use (labels page) | `series_relations.kind` `side_story` |
| Spin-off | `spin_off` | The same world, another focus | in use (labels page) | `series_relations.kind` `spin_off` |
| Remake | `remake` |  | in use (labels page) | `series_relations.kind` `remake` |
| Re-edit | `re_edit` | The same episodes recut: One Piece Log, Dragon Ball Kai. New | agreed (labels page) |  |

### A parallel telling: an arc

Who tells this arc? · `a_parallel_telling_an_arc` · One an arc

> Dragon Ball Super only, today. anime_only here is not the anime-only that means filler

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Both | `both` | The anime and the manga each tell it | in use (labels page) | `series_arcs.kind` `shared` |
| Anime alone | `anime_alone` | Only the anime has it. It is still canon: the anime is one of the two tellings | in use (labels page) | `series_arcs.kind` `anime_only` |
| Manga alone | `manga_alone` | Only the manga has it | in use (labels page) | `series_arcs.kind` `manga_only` |
| From a film | `from_a_film` | The arc retells a film | in use (labels page) | `series_arcs.kind` `side_source` |

### A parallel telling: an episode

Does this episode match the manga's version of the same event? · `a_parallel_telling_an_episode` · One an episode

> Dragon Ball Super only, today. Stored as aligned, divergent and anime_only

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Same | `same` | Both tell it the same way | in use (labels page) | `episode_correspondence.alignment` `aligned` |
| Told differently | `told_differently` | The same event, told another way | in use (labels page) | `episode_correspondence.alignment` `divergent` |
| No manga version | `no_manga_version` | The manga does not have this event | in use (labels page) | `episode_correspondence.alignment` `anime_only` |
| manga_only | `manga_only` |  | retired → A parallel telling: an arc: Manga alone (labels page) | `episode_correspondence.alignment` `manga_only` (On no row; the arc's "Manga alone" says it) |

## Stored words that land on no label

A column left empty on purpose, and AniList's own relation words, kept as AniList gives them.

| stored in | word | kept as | how |
|---|---|---|---|
| `episode_annotations.basis` | nothing set | left empty | The note is not an acceptance |
| `chapter_anchors.continue_kind` | nothing set | left empty | No continue point on that position |
| `watch_order_entries.relation` | `SIDE_STORY` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `SEQUEL` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `OTHER` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `ALTERNATIVE` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `SUMMARY` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `SPIN_OFF` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `PREQUEL` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `CHARACTER` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | `PARENT` | kept | Kept as AniList gives it |
| `watch_order_entries.relation` | nothing set | left empty |  |
| `watch_order_entries.relation` | several joined by `/` | kept | Split on the slash into a list |
| `chapter_anchors.continue_source` | nothing set | left empty |  |

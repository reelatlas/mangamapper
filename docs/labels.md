# Labels — the words that classify an episode, a series and a related work

> GENERATED from `scripts/ingest/lib/labels/*.ts` by `scripts/restructure/gen-labels.ts` — do not edit by hand. A word is added, renamed or retired in its record; `labels.test.ts` holds the records to the baseline of 2026-12-20-placement (RM58).

- questions: 29 · values: 137 (in use 91 · agreed 41 · retired 5) · stored words on a value: 160 · stored words on no value: 18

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
| Special | `special` | A one-off outside the numbered run, as AniList lists it or as I ruled | in use (labels page) | `episodes.format` `special`; `series_components.kind` `special`; `watch_order_entries.kind` `special` |
| Movie | `movie` | A film | in use (labels page) | `episodes.format` `movie`; `series_components.kind` `movie`; `watch_order_entries.kind` `movie` |
| Recap | `recap` | The whole thing is a recap | in use (labels page) | `episodes.format` `recap`; `watch_order_entries.kind` `recap` |
| Not known yet | `not_known_yet` | Nothing says | in use (labels page) | `episodes.format` nothing set; `watch_order_entries.kind` nothing set |

### Type

Where does its story come from? · `type` · One

> "Type" on an episode and "standing" on a related work: one name

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Canon | `canon` | From the source, or accepted as canon | in use (labels page) | `episodes.type` `canon` (A list or a ruling classified it); `watch_order_entries.standing` `canon` |
| Mixed | `mixed` | Part from the source that counts, part added by the studio | in use (labels page) | `episodes.type` `mixed`; `watch_order_entries.standing` `mixed` |
| Filler | `filler` | No source material that counts: added by the studio | in use (labels page) | `episodes.type` `filler`; `watch_order_entries.standing` `filler` ("Standing" becomes Type) |
| Not classified yet | `not_classified_yet` | Nobody has looked | in use (labels page) | `episodes.type` `canon` (The row sits at the default: no list and no ruling classified it); `watch_order_entries.standing` nothing set (With its reason stored as a value of its own) |
| No type | `no_type` | A recap with nothing new: the Type is empty, allowed only when the Format is Recap | agreed (call 15) |  |

### How much is canon

How much of it is canon? · `how_much_is_canon` · One, when it is not all or none

> A size in plain words, with minutes where a source prints them. Nothing stored today; my rulings say sliver and substantial

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| A moment | `a_moment` | A few panels, a cameo, a line | agreed (labels page) | my rulings: “sliver” |
| A scene | `a_scene` | One whole scene | agreed (labels page) |  |
| About half | `about_half` | Roughly half the episode is from the source | agreed (labels page) | my rulings: “substantial” |
| Most | `most` | Most of the episode is from the source, with a smaller part added | agreed (labels page) |  |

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
| Same story, other series | `same_story_other_series` | Another manga on this series' reading chain, as my chain map names it | in use (labels page) | `episode_annotations.kind` `chain_source` |
| Another work | `another_work` | A different work, with two sub-values: its name, and its medium (a novel, a game, a film) | in use (labels page) | `episode_annotations.kind` `side_source` [look] (The work's name and medium are in the note's words, not stored apart) |
| The author, unpublished | `the_author_unpublished` | Written by the source's author, in no published book | agreed (labels page) |  |
| Added by the studio | `added_by_the_studio` | Not in the source: made by the studio | agreed (labels page) |  |
| Recap of earlier episodes | `recap_of_earlier_episodes` | Footage or events already shown | in use (labels page) | `episode_annotations.kind` `recap` (Each is also read once: is the whole episode a recap); `episode_annotations.kind` `divergence` [look] (A recap inside a canon or mixed episode) |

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

> divergence splits into Minor changes and Different events; a recap inside an episode lands on Recap of earlier episodes

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| As written | `as_written` | Follows the chapter as it is | agreed (labels page) |  |
| Whole chapter | `whole_chapter` | The episode adapts the whole chapter: shown as the bare number, never as a tag | in use (RM78) | `episode_chapters.extent` `whole` |
| Out of order | `out_of_order` | The source's events in another order | in use (labels page) | `episode_annotations.kind` `rearranged`; `episode_chapters.placement` `out_of_order` |
| In order | `in_order` | The source's events in the order the source tells them | in use (RM78) | `episode_chapters.placement` `in_order` |
| Shortened | `shortened` | Chapters cut down | in use (labels page) | `episode_annotations.kind` `abridged`; `episode_chapters.extent` `shortened` |
| Partially adapted | `partially_adapted` | Only part of the chapter, or of the chapters, it covers | in use (labels page) | `episode_annotations.kind` `partial`; `episode_chapters.extent` `partially_adapted` |
| A few pages | `few_pages` | Five pages or fewer at an episode's edge, owned by the neighboring episode — A10 and A47 ruled again 2026-12-20: no page count decides an edge | retired (RM78) | `episode_chapters.extent` `few_pages` |
| Minor changes | `minor_changes` | The same events, with small differences in staging or detail | in use (labels page) | `episode_annotations.kind` `divergence` [look] (430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which (of all 845 notes; the 3 that record a recap are among them)) |
| Different events | `different_events` | What happens is not what the source has | in use (labels page) | `episode_annotations.kind` `divergence` [look] (430 on a canon episode, 282 on a filler one, 133 on a mixed one. The type alone cannot say which (of all 845 notes; the 3 that record a recap are among them)) |
| Loosely follows | `loosely_follows` | Echoes the arc's shape, a beat or an outcome, and adapts no scene | in use (labels page) | `episode_annotations.kind` `loose_parallel` |
| Moved scene | `moved_scene` | A scene or a bonus chapter from elsewhere in the source, placed here | in use (labels page) | `episode_annotations.kind` `graft`; `episode_chapters.extent` `moved_scene` |
| Re-shown | `re_shown` | Shown before, and shown again here: first adapted in an earlier episode | in use (RM78) | `episode_chapters.reshown` `true` |

### Story weight

What is it to the story? · `story_weight` · One

> One note today. My rulings say load-bearing

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Turning point | `turning_point` | The story turns on it: a death, a reveal, an arc's end | agreed (labels page) | my rulings: “load-bearing” |
| Main story | `main_story` | Ordinary main-story material | agreed (labels page) |  |
| Side story | `side_story` | From the source, outside the main line: a one-shot, an extra chapter | in use (labels page) | `episode_annotations.kind` `side_story` (Moves from a note to its own answer) |
| Glimpse | `glimpse` | A brief first showing (about a page, a few seconds, a line) that does not carry the story: noted, not adapted, and it never sets an episode's START or END | in use (RM101) | `episode_chapters.story_weight` `glimpse` |

## Material that is not in the source

### Accepted as canon

Is it accepted as canon though the source does not have it? · `accepted_as_canon` · When it applies

> One value with who as a sub-value today (adopted, with author, studio or community). "Credited, not canon" has no home today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Accepted, by the author | `accepted_by_the_author` | By a specific act: wrote it, supervised it, declared it, or later put its events in the source. Never a blanket credit | in use (labels page) | `episode_annotations.kind` `adopted` (Who took it in is stored beside the note today); `episode_annotations.basis` `author` (The same rows as adopted: one value where there are two today) |
| Accepted, by the studio | `accepted_by_the_studio` | The studio's own addition, ruled canon. Beastars 44: a bridge the later episodes build on | in use (labels page) | `episode_annotations.kind` `adopted`; `episode_annotations.basis` `studio` (The same row as adopted: one value where there are two today) |
| Accepted, by the fans | `accepted_by_the_fans` | The fans and the later story treat it as having happened. Boruto 221 to 281 | in use (labels page) | `episode_annotations.kind` `adopted`; `episode_annotations.basis` `community` (The same rows as adopted: one value where there are two today) |
| Credited, not canon | `credited_not_canon` | The author's name is on it and it still does not count. Black Butler 37: the author wrote the script, and it stayed filler | agreed (labels page) |  |
| Rejected later | `rejected_later` | Dropped later, by the source or by a later season. World Trigger 49 to 63: season 2 goes on as if it never happened | in use (labels page) | `episode_annotations.kind` `retconned` |

### Placed outside the story

Who placed a Filler episode outside the story its creators tell? · `placed_outside_the_story` · When it applies, on an anime-first series

> New, from call 8. Nothing stored today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| By the creator | `by_the_creator` | The creator says it stands outside the main line. Paranoia Agent 8 to 10 | agreed (call 8) |  |
| By the studio | `by_the_studio` | The studio says so | agreed (call 8) |  |
| By the fans | `by_the_fans` | Read as filler by viewers and critics, with nothing from the makers | agreed (call 8) |  |

## Any stored value

### Read from

Where was it read? · `read_from` · One or several

> Six lists today; "research" is how a value was settled, not where it was read

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Anime Filler List | `anime_filler_list` | animefillerlist.com: a fan-kept list of each episode's type | in use (labels page) | `episodes.minted_by` `afl`; `episodes.minted_by` `stitch` (Two sources on one row: Anime Filler List for the type, AniList for the seasons its one page was joined from); `episode_chapters.source_kind` `anime_filler_list`; `episode_chapters_read_from.kind` `anime_filler_list` |
| Anime Filler Guide | `anime_filler_guide` | animefillerguide.com: a fan-kept chart of each episode's type and chapters | in use (labels page) | `chapter_anchors.source` `afg` (Certainty: Derived); `chapter_anchors.source` `afg-continua` (One name on screen, two stored: each table is re-derived on its own); `episodes.minted_by` `afg`; `episode_chapters.written_by` `afg`; `episode_chapters_read_from.written_by` `afg`; `episode_chapters.written_by` `afg-continua`; `episode_chapters_read_from.written_by` `afg-continua`; `episode_chapters.source_kind` `anime_filler_guide`; `episode_chapters_read_from.kind` `anime_filler_guide` |
| AniList | `anilist` | anilist.co: the catalog we read titles, formats, dates and relations from | in use (labels page) | `episodes.minted_by` `anilist`; `watch_order_entries.origin` `halo` (The row is read from AniList; its Type carries its own Certainty. A value, not a row, says where it came from); `episode_chapters.source_kind` `anilist`; `episode_chapters_read_from.kind` `anilist` |
| MangaUpdates | `mangaupdates` | mangaupdates.com: the catalog we read a source's latest chapter from | in use (labels page) | `chapter_anchors.source` `mu` (Certainty: Derived); `episode_chapters.written_by` `mu`; `episode_chapters_read_from.written_by` `mu`; `episode_chapters.source_kind` `mangaupdates`; `episode_chapters_read_from.kind` `mangaupdates` |
| Wikipedia | `wikipedia` | One site, spelled two ways today | in use (labels page) | `episodes.minted_by` `wiki`; `watch_order_entries.origin` `wiki` (Its source is read from the entry's own record, not assumed); `volume_boundaries.source` `wikipedia`; `episode_chapters.source_kind` `wikipedia`; `episode_chapters_read_from.kind` `wikipedia` |
| A fan wiki | `a_fan_wiki` | Named: the One Piece Wiki, Narutopedia | in use (labels page) | `chapter_anchors.source` `wiki` (Researched by hand from the Berserk fan wiki. Certainty: Researched); `episode_chapters.written_by` `wiki`; `episode_chapters_read_from.written_by` `wiki`; `episode_chapters.source_kind` `a_fan_wiki`; `episode_chapters_read_from.kind` `a_fan_wiki` |
| Another site | `another_site` | Kept by its address, with its class in the source register | in use (labels page) | `episode_chapters.source_kind` `another_site`; `episode_chapters_read_from.kind` `another_site` |
| Scan reader | `scan_reader` | A scanned copy of the source, read to check a page | in use (RM78) | `episode_chapters.source_kind` `scan_reader`; `episode_chapters_read_from.kind` `scan_reader` |
| Licensor | `licensor` | The maker's, a broadcaster's, a publisher's or a streaming service's own page | in use (RM96) | `episode_chapters.source_kind` `licensor`; `episode_chapters_read_from.kind` `licensor` |
| Episode writeup | `episode_writeup` | A review or a recap of an episode | in use (RM96) | `episode_chapters.source_kind` `episode_writeup`; `episode_chapters_read_from.kind` `episode_writeup` |
| Subtitle track | `subtitle_track` | A timed subtitle track | in use (RM96) | `episode_chapters.source_kind` `subtitle_track`; `episode_chapters_read_from.kind` `subtitle_track` |
| My viewing | `my_viewing` | My own viewing of the episode | in use (RM96) | `episode_chapters.source_kind` `my_viewing`; `episode_chapters_read_from.kind` `my_viewing` |
| Stills | `stills` | Stills of a named window of an episode | in use (RM96) | `episode_chapters.source_kind` `stills`; `episode_chapters_read_from.kind` `stills` |

### Certainty

How settled is it? · `certainty` · One

> manual splits into Researched and Ruled. A lock is not here: it is a fact of the series

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Derived | `derived` | Read straight from a source by a script | in use (labels page) | `episode_chapters.certainty` `derived` |
| Best estimate | `best_estimate` | Inferred by our own rule from what is stored; no source says it. Replaced when research reaches it | in use (W5) | `chapter_anchors.continue_source` `healer`; `episode_chapters.certainty` `worked_out` |
| Researched | `researched` | Settled by reading several sources | in use (labels page) | `chapter_anchors.source` `manual` (Researched, all of them. Ruled is written from here on); `episode_annotations.origin` `research`; `chapter_anchors.continue_source` `manual` (Hand-set and frozen: no healer may overwrite it); `volume_boundaries.source` `research`; `episode_chapters.written_by` `manual`; `episode_chapters_read_from.written_by` `manual`; `episode_chapters.certainty` `researched` |
| Ruled | `ruled` | Decided by me | in use (labels page) | `episodes.minted_by` `manual` (Certainty: Ruled, with the source the ruling cites); `episode_annotations.origin` `ruling`; `chapter_anchors.continue_source` `manual` (Hand-set and frozen: no healer may overwrite it); `episode_chapters.certainty` `ruled` |

### Confidence

How sure was the research? · `confidence` · One, on a researched value

> Research states it, and no stored value keeps it today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| High | `high` | 2+ independent sources agree on the exact chapter | agreed (labels page) |  |
| Medium | `medium` | a single strong source, or an arc-span derivation | agreed (labels page) |  |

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
| Look again | `look_again` | Accepted for now, with the reason it should be checked again | in use (labels page) | `episode_annotations.kind` `unverified` (A chapter is in the episode; how much is not known) |

## A chapter position

### Continue point

Where does the reader pick up the source? · `continue_point` · One

> Renamed; no screen reads them yet

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Partially adapted | `partially_adapted` | The episode stopped partway through: start that chapter again | in use (labels page) | `chapter_anchors.continue_kind` `open`; `chapter_anchors.continue_kind` `walk` (The point is the episode's last chapter) |
| Next chapter | `next_chapter` | The episode finished its last chapter: start the next one | in use (labels page) | `chapter_anchors.continue_kind` `walk` (The point is the chapter after the episode's last) |
| Next new chapter | `next_new_chapter` | The next chapters were adapted earlier: start at the first one that was not | in use (RM58) | `chapter_anchors.continue_kind` `walk` (The point is further on, past chapters an earlier episode adapted) |
| Last episode | `last_episode` | The source goes on past the anime | in use (labels page) | `chapter_anchors.continue_kind` `post_series` |
| Manga fully adapted | `manga_fully_adapted` | The anime reached the source's last chapter and left none out | agreed (RM58) |  |
| Skipped chapter | `hole` | The anime jumped over a chapter: read it first | retired (labels page) | `chapter_anchors.continue_kind` `hole` |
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

> original becomes Anime; that the anime is its own source is said by the relation below

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Manga | `manga` | A Japanese comic | in use (labels page) | `series.source_type` `manga` |
| Light novel | `light_novel` | A Japanese illustrated novel, mapped by volume | in use (labels page) | `series.source_type` `light_novel` |
| Manhwa | `manhwa` | A Korean comic | in use (labels page) | `series.source_type` `manhwa` |
| Webtoon | `webtoon` | A webcomic from outside Japan, Korea and China | in use (labels page) | `series.source_type` `webtoon` |
| Visual novel | `visual_novel` | A story game read as text and pictures: no chapters to map | in use (labels page) | `series.source_type` `visual_novel` |
| Video game | `video_game` | A video game: no chapters to map | in use (labels page) | `series.source_type` `video_game` |
| Anime | `anime` | The anime is its own source | in use (labels page) | `series.source_type` `original` |
| Manhua | `manhua` | A Chinese comic | agreed (call 14) |  |
| Doujinshi | `doujinshi` | A self-published comic | agreed (call 14) |  |
| Web novel | `web_novel` | A novel published online | agreed (call 14) |  |
| Novel | `novel` | A novel | agreed (call 14) |  |
| other | `other` | a source kind the list lacks is flagged for a ruling | retired (call 14) |  |

### Relation to its source

Does the anime adapt a source, or is it its own source? · `relation_to_its_source` · One

> Anime-first is new as a value: the 39 series with no relation today are the 39 stored as original

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Adaptation | `adaptation` | The anime adapts the source | in use (labels page) | `series.source_relation` `adaptation` |
| Anime-first | `anime_first` | The anime is its own source. A manga made beside it or after it is not its source | in use (labels page) | `series.source_relation` nothing set (The same series as source type Anime) |
| Parallel telling | `parallel_telling` | Two official tellings of one outline that was never published, by my ruling | in use (labels page) | `series.source_relation` `parallel` |
| Not known yet | `not_known_yet` | Whether the anime adapts a source is not known yet | agreed (W8) |  |

### Chapters

Can episodes be tied to chapters? · `chapters` · One

> loose becomes Loosely mapped; the answer is worked out from what the series holds

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Mapped | `mapped` | Episodes are tied to chapters | in use (labels page) | `series.mapping_mode` `chapter` (The answer is worked out from what the series holds) |
| Out of order | `out_of_order` | Over half its mapped episodes go back in the source: no continue point on its rows | agreed (RM58) |  |
| Loosely mapped | `loosely_mapped` | Episodes are tied to chapters, out of the source's order: no series-wide position or continue point | in use (labels page) | `series.mapping_mode` `loose` |
| Nothing to map | `nothing_to_map` | The source has no chapters: an anime-first series, a visual novel, a video game | in use (W3) | `series.mapping_mode` `chapter` (The answer is worked out from what the series holds) |
| Not mapped yet | `not_mapped_yet` | The series has a source, and no episode is tied to a chapter yet | in use (W3) | `series.mapping_mode` `chapter` (The answer is worked out from what the series holds) |

### Source status

Is the source still coming out? · `source_status` · One

> Stored as "manga_status" today; None means no source, and the 57 with a source nothing reads show Not read yet

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Finished | `finished` | The source has ended | in use (labels page) | `series.manga_status` `finished` |
| Publishing | `publishing` | The source is still coming out | in use (labels page) | `series.manga_status` `publishing` |
| Hiatus | `hiatus` | The source is paused, not ended | in use (labels page) | `series.manga_status` `hiatus` (On no series today) |
| Discontinued | `discontinued` | Stopped without an ending | in use (RM79) | `series.manga_status` `discontinued` (Stored by a ruling, or where AniList marks the source cancelled) |
| None | `none` | No separate source: an anime-first series | in use (labels page) | `series.manga_status` `none` (Anime-first: no separate source) |
| Not read yet | `not_read_yet` | The series has a source, and nothing reads its status yet | in use (W7) | `series.manga_status` `none` (A series with a source whose status no pull reads) |

### The anime's run

Is the anime still airing? · `the_anime_s_run` · One

> Hiatus and Cancelled are new

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Finished | `finished` | The anime has ended | in use (labels page) | `series.status` `finished` |
| Airing | `airing` | New episodes are coming out | in use (labels page) | `series.status` `airing` |
| Upcoming | `upcoming` | A new season, or the series itself, is announced, and nothing is airing | in use (labels page) | `series.status` `upcoming` |
| Hiatus | `hiatus` | Started, and paused | agreed (labels page) |  |
| Cancelled | `cancelled` | Announced or started, and called off | agreed (labels page) |  |

### Shown

Does a visitor see it? · `shown` · One

> As today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Public | `public` | In the list and the search | in use (labels page) | `series.visibility` `public` |
| Staged | `staged` | Not in the list or the search yet, and reachable by its address | in use (labels page) | `series.visibility` `staged` |

### Locked

Is it closed to refreshes, by my ruling? · `locked` · One

> Nothing set today

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Locked | `locked` | Every value in the series is closed, however it was settled | agreed (labels page) |  |
| Open | `open` | Not locked: a refresh may still change it | in use (labels page) | `series.permanence` nothing set (No series is locked yet) |

### Series relation

How do two series in the catalog relate? · `series_relation` · Any number

> AniList's words; one direction stored

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Sequel | `sequel` | Continues it | in use (labels page) | `series_relations.kind` `sequel` |
| Prequel | `prequel` | Comes before it | in use (labels page) | `series_relations.kind` `prequel` |
| Alternative | `alternative` | Another version of the same story | in use (labels page) | `series_relations.kind` `alternative` |
| Parent | `parent` | The main series a side story or a spin-off belongs to | in use (labels page) | `series_relations.kind` `parent` |
| Side story | `side_story` | The same events from another point of view, where I ruled it; AniList's broader sense where it wrote the row | in use (labels page) | `series_relations.kind` `side_story` |
| Spin-off | `spin_off` | The same world, another focus | in use (labels page) | `series_relations.kind` `spin_off` |
| Remake | `remake` | The same story made again | in use (labels page) | `series_relations.kind` `remake` |
| Re-edit | `re_edit` | The same episodes recut: One Piece Log, Dragon Ball Kai. New | agreed (labels page) |  |

### A parallel telling: an arc

Who tells this arc? · `a_parallel_telling_an_arc` · One an arc

> Dragon Ball Super only, today. anime_only here is studio padding: its episodes are filler unless the author took them in

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Both | `both` | The anime and the manga each tell it | in use (labels page) | `series_arcs.kind` `shared` |
| Anime alone | `anime_alone` | Only the anime has it: studio padding. Its episodes are filler unless the author took them in | in use (labels page) | `series_arcs.kind` `anime_only` |
| Manga alone | `manga_alone` | Only the manga has it | in use (labels page) | `series_arcs.kind` `manga_only` |
| Another work | `another_work` | The arc retells another licensed work, named in its note | in use (labels page) | `series_arcs.kind` `side_source` |

### A parallel telling: an episode

Does this episode match the manga's version of the same event? · `a_parallel_telling_an_episode` · One an episode

> Dragon Ball Super only, today. Stored as aligned, divergent and anime_only

| label | stored key | what it means | status | stored today as |
|---|---|---|---|---|
| Same | `same` | Both tell it the same way | in use (labels page) | `episode_correspondence.alignment` `aligned` |
| Told differently | `told_differently` | The same event, told another way | in use (labels page) | `episode_correspondence.alignment` `divergent` |
| No manga version | `no_manga_version` | Inside an arc both tell, the anime has an event the manga does not. Canon | in use (labels page) | `episode_correspondence.alignment` `anime_only` |
| manga_only | `manga_only` |  | retired → A parallel telling: an arc: Manga alone (labels page) | `episode_correspondence.alignment` `manga_only` (On no row; the arc's "Manga alone" says it) |

## Stored words that land on no label

A column left empty on purpose, and AniList's own relation words, kept as AniList gives them.

| stored in | word | kept as | how |
|---|---|---|---|
| `episode_annotations.basis` | nothing set | left empty | The note is not an acceptance |
| `chapter_anchors.continue_kind` | nothing set | left empty | Nothing stored: continue at the next chapter |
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
| `episode_chapters.reshown` | `false` | left empty |  |
| `episode_chapters.source_kind` | nothing set | left empty | Where the row was read is not stored yet |
| `episode_chapters.story_weight` | nothing set | left empty | Not said |
| `episode_chapters.placement` | nothing set | left empty | Not read yet |

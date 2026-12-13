I've finished the field read. None of the six catalogs I read puts a kind on an episode the way the sketch does. Canon, filler, faithfulness, whose standing, and dropped-from-canon appear in none of their own documentation (f-9, f-28, f-45). TMDB and TheTVDB handle specials and recaps by where they file them and how they are numbered, not by a word on the episode (f-10, f-17, f-18). What the catalogs carry that the sketch lacks is mostly about place: an absolute number, where a special sits among the numbered episodes, several orders of one series kept side by side, story arcs, finale type, an episode linked to a movie, and the relations between works. For how a list grows, three patterns recur:
- **Versioned lists the reader picks:** AniList.
- **Lists served as data:** TheTVDB.
- **Retire without deleting:** Wikidata, schema.org and TheTVDB keep a retired word with its standing or its successor.

**How the catalogs sort things**

- **Whole works, not episodes.** AniList, MyAnimeList and Kitsu sort a whole work by format:
  - AniList: TV, TV_SHORT, MOVIE, SPECIAL, OVA, ONA, MUSIC, each defined (f-1).
  - MyAnimeList: unknown, tv, ova, movie, special, ona, music, as a plain string (f-5).
  - Kitsu: a typed enum, ONA, OVA, TV, movie, music, special (f-27).
- **An episode is barely described.** AniList gives an episode count, a general length and streaming links (f-45). MyAnimeList's API has no episode resource (f-9). Kitsu's episode is only numbers and a length (f-28).
- **TMDB files by place.** Its Specials season takes special TV episodes, single-episode OVAs, recaps "unless they are numerated as regular episodes", DVD bonus episodes, and Episode 0 and 0.5 (f-10, f-17). An OVA is sorted by how it relates to a series: a series of its own, a movie, or the parent show's specials (f-11). A reboot, spin-off, alternative timeline or new adaptation becomes a new TV entry (f-12).
- **TMDB's episode_type is only examples.** Its reference shows "standard" and "finale" but gives no closed list (f-16).
- **TheTVDB also files by place.** Its Specials take OVAs, side stories, re-tellings and recaps "if unnumbered or numbered with a decimal" (f-18).
- **TheTVDB's episode record carries placement.** It has an absolute number, airs-before season and episode, airs-after season, a finale type (season, midseason, series), isMovie and linkedMovie (f-20, f-21).
- **Related works.** AniList's relation words (ADAPTATION, PREQUEL, SEQUEL, PARENT, SIDE_STORY, CHARACTER, SUMMARY, ALTERNATIVE, SPIN_OFF, OTHER, and SOURCE, COMPILATION, CONTAINS in version 2) are the richest list, each defined (f-2). MyAnimeList has eight relation words (f-6). Kitsu documents a relationships resource but lists no role words (f-29).
- **Source of a work.** MyAnimeList has 15 words, including 4_koma_manga and web_manga (f-7). AniList has three versions of the list (f-3).
- **Orders.** TMDB episode groups have seven types: original air date, absolute, DVD, digital, story arc, production, TV (f-14, f-15). TheTVDB season types are default, official, dvd, absolute, alternate, regional, altdvd, alttwo (f-22).
- **The nearest match to the sketch's split is MusicBrainz.** A release group has one main type and any number of extra types (f-39). That is a format word plus independent facets, close to how the sketch keeps format apart from the other five facts.

**What the sketch carries that none of them does.** What an episode adapts and how much of it, how faithfully, whose standing it has, and dropped from canon later (gaps.jsonl, in_sketch true). In the catalogs, recap is a numbering case, never a share of the episode (f-10, f-18).

**How a list grows**

- **AniList:** a new numbered version of the list. The reader asks for version 2 or 3 by an argument, and an old reader keeps the old list (f-4, f-44). The page states no way to retire a word.
- **MyAnimeList:** a new API version for a removed field or a changed meaning, while a new field counts as compatible (f-8). It does not say what a new word in an existing list counts as.
- **TheTVDB:**
  - Its lists are served by endpoints such as /seasons/types (f-23).
  - An unknown season type "returns an empty `episodes` list, not an error" (f-22).
  - A policy change has a date, and older rows were grandfathered: movies left Specials on 2019-11-13, and the old ones are to be removed once movies can be linked to a series (f-19).
  - A merged duplicate names the record it was merged into (f-25).
  - A field is marked as "will eventually be deprecated", with no date given (f-24).
  - Contested orders are ruled per series with the reasoning written down, and change only on a ticket with official evidence (f-26).
- **Wikidata:**
  - A property is added after a public proposal that gathers supporters with few or no opponents (f-31).
  - A one-of constraint lists the allowed values and offers them as suggestions. A value outside the list can still be entered and is reported as a violation, not refused (f-32). Constraints are "hints, not firm restrictions" (f-33).
  - A value is retired by deprecated rank with a reason qualifier. It stays, and data users do not see it unless they ask (f-34, f-36).
  - A property is retired through a public deletion nomination (f-35).
- **schema.org:**
  - A new term enters under a "pending" label and later joins the core or is dropped, depending on usage, adoption and discussion (f-40).
  - A term, property or enumerated value is almost never deleted; it is marked "supersededBy" its successor (f-41).
  - Retired terms are kept in an attic so old links still resolve (f-42).
- **MusicBrainz:**
  - A relationship type is requested by a ticket. The Style Leader decides, and any vote is advisory. The decision is written on the ticket and the docs are updated (f-37).
  - Readers are told of changes every two weeks (f-38).
  - No page I read says how a relationship type is retired.

**What I could not settle**

- **Anime News Network's encyclopedia:** I found no page of ANN's own that says how it sorts episodes. A search showed only threads on its forum, which are editors' talk, not its documentation, so I fetched none. An ANN help page on the encyclopedia would settle it.
- **Kitsu's relation words:** not in its spec (f-29). A Kitsu page listing the role values would settle it.
- **TMDB's full list of episode_type words:** only examples (f-16). A TMDB statement of the list would settle it.
- **MusicBrainz relationship types:** my guessed address returned 404. That was my own mistake, not a refusal, and the site's menu gave the right address, /relationships. I fetched that index, but no row rests on it.

Everything I read was on public pages; none asked for a login or refused me.

---

1. Answer: no catalog carries the sketch's adaptation, faithfulness, standing or dropped-from-canon facts; they carry placement and the relations between works, and grow lists by versions, by served data, or by retiring without deleting.
2. Strongest: TheTVDB's episode record has absolute number, airs-before and after, finaleType, isMovie, linkedMovie (f-20, f-21).
3. Strongest: Wikidata keeps a retired value in deprecated rank with a reason, and reports a value outside the list rather than refusing it (f-32, f-33, f-34).
4. Strongest: AniList grows a list by numbered versions the reader opts into (f-4, f-44).
5. Not reached: ANN's own sorting rules. Only search results were seen, none fetched; an ANN encyclopedia help page would settle it.
6. Not settled: Kitsu's relation words (f-29) and TMDB's full episode_type list (f-16), from https://hummingbird-me.github.io/api-docs/ and https://developer.themoviedb.org/reference/tv-season-details.
7. Refused: none. The one 404 was my wrong address: page before https://musicbrainz.org/doc/Release_Group/Type, page that returned 404 https://musicbrainz.org/doc/Relationship_Types; the right one, https://musicbrainz.org/relationships, came from the site's menu and read fine.
8. Surprised me: TheTVDB answers an unknown list word with an empty result, not an error (f-22), and MyAnimeList's type lists are plain strings described in prose (f-5).
9. Tool calls: 47. rowcheck's last two lines: "45 rows: 0 code, 0 doc, 0 data, 45 web; 0 web unproven (read by the fetcher alone)" and "ok".
10. Files I wrote:
    - /private/tmp/claude-501/s/012847902297/scratchpad/model/field/rows.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/model/field/kinds.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/model/field/gaps.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/model/field/growth.jsonl
    - /private/tmp/claude-501/s/012847902297/scratchpad/model/field/fetchlog.txt
    - scripts in /private/tmp/claude-501/s/012847902297/scratchpad/model/field/scripts/
    - pages in /private/tmp/claude-501/s/012847902297/scratchpad/model/field/downloads/

Sources (each fetched with the run's reader and saved):
- [AniList MediaFormat](https://anilist.gitbook.io/anilist-apiv2-docs/docs/reference/enum/mediaformat)
- [AniList MediaRelation](https://anilist.gitbook.io/anilist-apiv2-docs/docs/reference/enum/mediarelation)
- [AniList MediaSource](https://anilist.gitbook.io/anilist-apiv2-docs/docs/reference/enum/mediasource)
- [AniList MediaEdge](https://anilist.gitbook.io/anilist-apiv2-docs/docs/reference/object/mediaedge)
- [AniList Media](https://anilist.gitbook.io/anilist-apiv2-docs/docs/reference/object/media)
- [MyAnimeList API v2](https://myanimelist.net/apiconfig/references/api/v2)
- [TMDB episode group details](https://developer.themoviedb.org/reference/tv-episode-group-details)
- [TMDB season details](https://developer.themoviedb.org/reference/tv-season-details)
- [TMDB TV bible](https://www.themoviedb.org/bible/tv/59f743289251416e71000037)
- [TheTVDB Specials](https://support.thetvdb.com/kb/faq.php?id=19)
- [TheTVDB contested orders](https://support.thetvdb.com/kb/faq.php?id=5)
- [TheTVDB v4 swagger](https://thetvdb.github.io/v4-api/swagger.yml)
- [Kitsu API docs](https://hummingbird-me.github.io/api-docs/)
- [Wikidata Property proposal](https://www.wikidata.org/wiki/Wikidata:Property_proposal)
- [Wikidata constraints](https://www.wikidata.org/wiki/Help:Property_constraints_portal)
- [Wikidata one-of](https://www.wikidata.org/wiki/Help:Property_constraints_portal/One_of)
- [Wikidata deprecation](https://www.wikidata.org/wiki/Help:Deprecation)
- [Wikidata ranking](https://www.wikidata.org/wiki/Help:Ranking)
- [Wikidata properties for deletion](https://www.wikidata.org/wiki/Wikidata:Properties_for_deletion)
- [schema.org extensions](https://schema.org/docs/extension.html)
- [schema.org how we work](https://schema.org/docs/howwework.html)
- [schema.org attic](https://schema.org/docs/attic.home.html)
- [MusicBrainz Proposals](https://musicbrainz.org/doc/Proposals)
- [MusicBrainz release group type](https://musicbrainz.org/doc/Release_Group/Type)
# writes kinds.jsonl, gaps.jsonl, growth.jsonl from the rows read; each line names its rows
import json
P = "/private/tmp/claude-501/s/012847902297/scratchpad/model/field"
def w(name, lines):
    with open(f"{P}/{name}", "w") as f:
        for l in lines: f.write(json.dumps(l, ensure_ascii=False) + "\n")
w("kinds.jsonl", [
 {"catalog":"AniList","sorts":"a work (media) by release format","words":{"TV":"Anime broadcast on television","TV_SHORT":"under 15 minutes, broadcast on television","MOVIE":"theatrical release","SPECIAL":"special episodes included in DVD/Blu-ray releases, picture dramas, pilots, etc","OVA":"released directly on DVD/Blu-ray","ONA":"released online","MUSIC":"music video","MANGA":None,"NOVEL":None,"ONE_SHOT":None},"rows":["f-1"]},
 {"catalog":"AniList","sorts":"a relation between two works","words":{"ADAPTATION":"an adaption into a different format","PREQUEL":"released before","SEQUEL":"released after","PARENT":"the media a side story is from","SIDE_STORY":"a side story of the parent","CHARACTER":"shares at least 1 character","SUMMARY":"a shortened and summarized version","ALTERNATIVE":"an alternative version of the same media","SPIN_OFF":"alternative version with a different primary focus","OTHER":"other","SOURCE":"v2 only: the source material","COMPILATION":"v2 only, no meaning given","CONTAINS":"v2 only, no meaning given"},"rows":["f-2","f-4"]},
 {"catalog":"AniList","sorts":"a work's source","words":["ORIGINAL","MANGA","LIGHT_NOVEL","VISUAL_NOVEL","VIDEO_GAME","OTHER","NOVEL (v2+)","DOUJINSHI (v2+)","ANIME (v2+)","WEB_NOVEL (v3)","LIVE_ACTION (v3)","GAME (v3)","COMIC (v3)","MULTIMEDIA_PROJECT (v3)","PICTURE_BOOK (v3)"],"rows":["f-3","f-44"]},
 {"catalog":"AniList","sorts":"an episode","words":[],"rows":["f-45"]},
 {"catalog":"MyAnimeList","sorts":"a work by media type","words":["unknown","tv","ova","movie","special","ona","music"],"rows":["f-5"]},
 {"catalog":"MyAnimeList","sorts":"a relation between two works","words":["sequel","prequel","alternative_setting","alternative_version","side_story","parent_story","summary","full_story"],"rows":["f-6"]},
 {"catalog":"MyAnimeList","sorts":"a work's source","words":["other","original","manga","4_koma_manga","web_manga","digital_manga","novel","light_novel","visual_novel","game","card_game","book","picture_book","radio","music"],"rows":["f-7"]},
 {"catalog":"MyAnimeList","sorts":"an episode","words":[],"rows":["f-9"]},
 {"catalog":"TMDB","sorts":"an episode, by where it is filed","words":{"a numbered season":"regular episodes","Specials":"special TV episodes, single-episode OVAs, unnumbered recaps, DVD bonus episodes, anything outside the first Japanese broadcast, Episode 0 and 0.5"},"rows":["f-10","f-17"]},
 {"catalog":"TMDB","sorts":"an episode by episode_type","words":["standard (example)","finale (example)"],"rows":["f-16"]},
 {"catalog":"TMDB","sorts":"a related work (OVA, movie, reboot)","words":{"Video show type":"a standalone OVA series","movie entry":"a single standalone OVA, or a movie","show's specials":"an OVA adding to a series","new TV entry":"reboot, spin-off, alternative timeline, new adaptation"},"rows":["f-11","f-12"]},
 {"catalog":"TMDB","sorts":"an order of a show's episodes (episode group)","words":["Original air date","Absolute","DVD","Digital","Story arc","Production","TV"],"rows":["f-14","f-15"]},
 {"catalog":"TheTVDB","sorts":"an episode, by where it is filed","words":{"Specials":"aired or officially streamed specials, pilots, unaired episodes; for anime OVAs, side stories, re-tellings, unnumbered or decimal recaps"},"rows":["f-18"]},
 {"catalog":"TheTVDB","sorts":"an episode by finale type","words":["season","midseason","series"],"rows":["f-20"]},
 {"catalog":"TheTVDB","sorts":"an order of a series (season type)","words":["default","official (Aired Order)","dvd","absolute","alternate","regional","altdvd","alttwo"],"rows":["f-22"]},
 {"catalog":"TheTVDB","sorts":"a related work (movie)","words":{"movie record":"a feature-length movie related to a series, since 2019-11-13","grandfathered special":"a movie added as a special before then"},"rows":["f-19","f-21"]},
 {"catalog":"Kitsu","sorts":"a work by subtype","words":["ONA","OVA","TV","movie","music","special"],"rows":["f-27"]},
 {"catalog":"Kitsu","sorts":"an episode","words":[],"rows":["f-28"]},
 {"catalog":"Kitsu","sorts":"a relation between two works","words":None,"rows":["f-29"]},
 {"catalog":"MusicBrainz","sorts":"a release group: one main type and any number of extra types","words":{"main":["Album","Single","EP","Broadcast","Other"],"extra":["Compilation","Soundtrack","Spokenword","Interview","Audiobook","Audio drama","Live","Remix","DJ-mix","Mixtape/Street","Demo","Field recording"]},"rows":["f-39"]},
])
w("gaps.jsonl", [
 {"fact":"absolute number of an episode beside its season number","who_has_it":["TheTVDB","Kitsu","TMDB (as an episode group)"],"in_sketch":False,"rows":["f-20","f-28","f-14"]},
 {"fact":"where a special sits among the numbered episodes (airs before season and episode, airs after season)","who_has_it":["TheTVDB"],"in_sketch":False,"rows":["f-20"]},
 {"fact":"several orders of one series held side by side (aired, DVD, absolute, story arc, production, regional)","who_has_it":["TheTVDB","TMDB"],"in_sketch":False,"rows":["f-14","f-22"]},
 {"fact":"story arc as a grouping of episodes","who_has_it":["TMDB"],"in_sketch":False,"rows":["f-14","f-15"]},
 {"fact":"finale type of an episode (season, midseason, series)","who_has_it":["TheTVDB","TMDB (episode_type, examples only)"],"in_sketch":False,"rows":["f-20","f-16"]},
 {"fact":"an episode row that is a movie or links to a movie record","who_has_it":["TheTVDB"],"in_sketch":False,"rows":["f-21"]},
 {"fact":"relation between works (sequel, prequel, side story, parent, summary, full story, alternative setting or version, spin-off, compilation, contains)","who_has_it":["AniList","MyAnimeList","Kitsu (resource, no words documented)"],"in_sketch":False,"rows":["f-2","f-6","f-29"]},
 {"fact":"ONA, TV short and music video as formats","who_has_it":["AniList","MyAnimeList","Kitsu"],"in_sketch":False,"rows":["f-1","f-5","f-27"]},
 {"fact":"the source's medium in a long list (4-koma, web manga, light novel, visual novel, game, picture book, radio)","who_has_it":["AniList","MyAnimeList"],"in_sketch":False,"rows":["f-3","f-7"]},
 {"fact":"a value kept with a standing (preferred, deprecated with a reason) instead of removed","who_has_it":["Wikidata"],"in_sketch":False,"rows":["f-34","f-36"]},
 {"fact":"what an episode adapts, and how much of it (fact 1 and 2)","who_has_it":[],"in_sketch":True,"rows":["f-9","f-28","f-45"]},
 {"fact":"how faithfully an episode adapts (fact 3)","who_has_it":[],"in_sketch":True,"rows":["f-9","f-28","f-45"]},
 {"fact":"whose standing an episode has: author, studio, community (fact 4)","who_has_it":[],"in_sketch":True,"rows":["f-9","f-28","f-45"]},
 {"fact":"dropped from canon later (fact 5)","who_has_it":[],"in_sketch":True,"rows":["f-9","f-28","f-45"]},
 {"fact":"recap as a kind of episode: the catalogs treat it as a numbering case (unnumbered or decimal goes to Specials), not a word on the episode","who_has_it":["TMDB","TheTVDB"],"in_sketch":True,"rows":["f-10","f-18"]},
])
w("growth.jsonl", [
 {"catalog":"AniList","how_a_word_is_added":"a new numbered version of the list, chosen by an argument on the field (relation v2; source v2 and v3)","how_one_is_retired":None,"what_readers_are_promised":"an old reader keeps the old list unless it asks for the new version","rows":["f-4","f-44"]},
 {"catalog":"MyAnimeList","how_a_word_is_added":None,"how_one_is_retired":None,"what_readers_are_promised":"a new API version for a removed field or a changed meaning; a new field is compatible; a new word in a list is not addressed","rows":["f-8"]},
 {"catalog":"TMDB","how_a_word_is_added":None,"how_one_is_retired":None,"what_readers_are_promised":"nothing stated for episode_type, which is documented only by examples","rows":["f-16"]},
 {"catalog":"TheTVDB","how_a_word_is_added":"the list is served as data (/seasons/types and other /types endpoints); an alternate order is created by an admin on a ticket with evidence","how_one_is_retired":"by a dated policy change with old rows grandfathered (movies in Specials, 2019-11-13); a field by a note that it will be deprecated; a merged duplicate names its successor","what_readers_are_promised":"an unknown season type returns an empty list, not an error; no deprecation period stated","rows":["f-19","f-22","f-23","f-24","f-25","f-26"]},
 {"catalog":"Kitsu","how_a_word_is_added":None,"how_one_is_retired":None,"what_readers_are_promised":"nothing: the version is edge","rows":["f-30"]},
 {"catalog":"Wikidata","how_a_word_is_added":"a public proposal discussed until supporters outweigh opponents, then created by a property creator; allowed values set by a one-of constraint","how_one_is_retired":"a value is deprecated in rank with a reason qualifier and kept; a property goes through a public deletion nomination","what_readers_are_promised":"deprecated values are hidden from data users unless asked for; constraints are hints that allow exceptions, so a value outside the list is reported, not refused","rows":["f-31","f-32","f-33","f-34","f-35","f-36"]},
 {"catalog":"schema.org","how_a_word_is_added":"a term enters under the pending label, experimental, and joins the core or is dropped by usage, adoption and discussion","how_one_is_retired":"marked supersededBy its successor, almost never deleted; retired terms kept in the attic","what_readers_are_promised":"old links still resolve; a publisher can be sure a term is part of schema.org","rows":["f-40","f-41","f-42","f-43"]},
 {"catalog":"MusicBrainz","how_a_word_is_added":"a ticket in the bug tracker; the Style Leader decides, any vote advisory; the decision written on the ticket and the docs updated","how_one_is_retired":None,"what_readers_are_promised":"style updates posted every two weeks when something changed; major changes with code releases","rows":["f-37","f-38"]},
])

# Worker M: sources opened (2026-12-12)

All fetched with curl, user agent `rm58-reader`, saved under `downloads/`, read through `scripts/text.py` (tags dropped).

## MusicBrainz (musicbrainz.org)
- https://musicbrainz.org/doc/Introduction_to_Voting (`mb-voting.html`): who may vote, the 7-day window, apply and reject rules, destructive edits (48 h), the 72 h extension after a No vote. Rows m-1 to m-6.
- https://musicbrainz.org/doc/Edit (`mb-Edit.html`): auto-edits, auto-editors, edit statuses including failed prerequisite. Rows m-7 to m-9.
- https://musicbrainz.org/doc/Auto-Editor (`mb-Auto-Editor.html`): REFUSED. 200 status, but the body is a "Verifying your browser, please wait…" JavaScript proof-of-work page ("JavaScript is required to access this page"). Page before it: https://musicbrainz.org/doc/Edit. Not tried another way.
- https://musicbrainz.org/doc/Data_Quality, which redirects to https://musicbrainz.org/doc/Release#Data_quality (`mb-Data_Quality.html`): release data quality levels, and the 2012 change that removed their effect on voting. Rows m-14, m-15.
- https://musicbrainz.org/doc/Code_of_Conduct/Bots (`mb-Code_of_Conduct-Bots.html`): bot type, limits, no voting, open code. Rows m-10 to m-13.
- https://musicbrainz.org/doc/Edit_Note (`mb-Edit_Note.html`): edit notes carry the source URL, and when to write one. Rows m-59, m-60.

## Wikidata (www.wikidata.org)
- https://www.wikidata.org/wiki/Help:Ranking (`wd-ranking.html`): preferred, normal and deprecated ranks, references kept apart from ranks, reason qualifiers, best rank in queries. Rows m-16 to m-22.
- https://www.wikidata.org/wiki/Help:Sources (`wd-sources.html`): references as property-value pairs, web reference fields, P143 not counted as a source, removing aggregator refs. Rows m-23 to m-26.
- https://www.wikidata.org/wiki/Wikidata:Page_protection_policy (`wd-protection.html`): semi and full protection, the 500-use rule, edit requests, limits on administrators. Rows m-27 to m-30.
- https://www.wikidata.org/wiki/Wikidata:Bots (`wd-bots.html`): approval per task, the trial run, sourcing duties for bots, operator responsibility. Rows m-31 to m-35.
- https://www.wikidata.org/wiki/Wikidata:Requests_for_comment/semi-protection_to_prevent_vandalism_on_most_used_Items (`wd-rfc-semiprot.html`), layer 3: the debate linked from the protection policy, closed 24 June 2019. Rows m-36 to m-39.

## OpenStreetMap (wiki.openstreetmap.org, community.openstreetmap.org)
- https://wiki.openstreetmap.org/wiki/Key:source (`osm-key-source.html`): source on the changeset, the older per-object and source:* use, the change in practice. Rows m-40 to m-44.
- https://wiki.openstreetmap.org/wiki/Changeset#Tags_on_changesets (`osm-changeset-tags.html`): changeset tags (comment, source, review_requested), changeset discussions. Rows m-45, m-46.
- https://wiki.openstreetmap.org/wiki/Import/Guidelines (`osm-import-guidelines.html`): import plan, conflation, consultation, dedicated account, data of uncertain origin. Rows m-47 to m-51.
- https://wiki.openstreetmap.org/wiki/Automated_Edits_code_of_conduct (`osm-aecoc.html`): update only from current data, mechanical=yes, new approval for a wider scope, the risk of reverts. Rows m-52 to m-56.
- https://community.openstreetmap.org/t/general-discussion-about-bad-impact-of-bot-edits-on-data-consumers-was-proposed-automated-edit-retag-surface-paving-stones-30/130068 (`osm-forum-bot-impact.html`), layer 3: the debate the code of conduct links. Rows m-57, m-58.

## TheTVDB (thetvdb.com, github.com, support.thetvdb.com)
- https://thetvdb.com/api-information (`tvdb-api-info.html`): licensing and attribution only; nothing on locks or sources. No row.
- https://github.com/thetvdb/v4-api (`gh-tvdb-v4.html`): mirroring through /updates, merge targets on deletions, season orders; no "lock" in the visible text. Rows m-74 to m-76.
- https://support.thetvdb.com/kb/faq.php?id=33 (`tvdb-faq33.html`): Requesting Changes to Locked Series. Rows m-61 to m-63.
- https://support.thetvdb.com/kb/faq.php?cid=4 (`tvdb-kb-cid4.html`): the index of the TV series section of TheTVDB Bible, used to find ids 23, 5 and 32. No row.
- https://support.thetvdb.com/kb/faq.php?id=32 (`tvdb-faq32.html`): Editing Unlocked Series. Row m-64.
- https://support.thetvdb.com/kb/faq.php?id=23 (`tvdb-faq23.html`): TV Sources of Truth. Rows m-65 to m-69.
- https://support.thetvdb.com/kb/faq.php?id=5 (`tvdb-faq5.html`): Series Specific Information, Contested Series Orders. Rows m-70 to m-73.
- forums.thetvdb.com, viewtopic t=21622, t=27101 and t=53094 (threads on locking): NO ANSWER. curl returned status 000 with 0 bytes; the command hung past 120 s. The FAQ calls these "archived forums". Page before: https://support.thetvdb.com/kb/faq.php?id=33. These were found by a web search; nothing from the search snippets is used.

## My own picks
- Discogs (many editors, an API, per-release voting on data quality): the database I chose. REFUSED: https://support.discogs.com/hc/en-us/articles/360005055593-Database-Guidelines-20-Voting-Guidelines and https://support.discogs.com/hc/en-us/articles/360005006334-Database-Guidelines-1-General-Rules both returned 403 with a Cloudflare "Just a moment..." challenge. Page before: https://support.thetvdb.com/kb/faq.php?id=32 (the last page fetched before them). No other route tried; nothing from the search snippet is used.
- I picked no second database: the budget went to TheTVDB's Bible pages, which answered the lock questions directly.

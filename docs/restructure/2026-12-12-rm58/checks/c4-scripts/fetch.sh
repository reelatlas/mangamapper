#!/bin/bash
D=/private/tmp/claude-501/s/538199409266/scratchpad/rm58/c4/downloads
f(){ curl -s -L -A "rm58-reader" -o "$D/$1" -w "$1 %{http_code} %{size_download} %{url_effective}\n" "$2"; }
f mb-voting.html "https://musicbrainz.org/doc/Introduction_to_Voting"
f wd-ranking.html "https://www.wikidata.org/wiki/Help:Ranking"
f osm-key-source.html "https://wiki.openstreetmap.org/wiki/Key:source"
f tvdb-faq33.html "https://support.thetvdb.com/kb/faq.php?id=33"
f rfc9309.html "https://www.rfc-editor.org/rfc/rfc9309.html"
f gh-tvdb-v4.html "https://github.com/thetvdb/v4-api"
f osmf-api.html "https://operations.osmfoundation.org/policies/api/"
f wm-ua.html "https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy"
f github-docs.html "https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api"
f openalex.html "https://help.openalex.org/api/authentication/"
f sec-edgar.html "https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data"
sleep 2
f mb-release.html "https://musicbrainz.org/doc/Release"
f wd-sources.html "https://www.wikidata.org/wiki/Help:Sources"
f osm-changeset.html "https://wiki.openstreetmap.org/wiki/Changeset"
f tvdb-faq23.html "https://support.thetvdb.com/kb/faq.php?id=23"
f rfc9110.html "https://www.rfc-editor.org/rfc/rfc9110.html"
sleep 2
f mb-rate.html "https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting"
f wd-protection.html "https://www.wikidata.org/wiki/Wikidata:Page_protection_policy"
f osm-aecoc.html "https://wiki.openstreetmap.org/wiki/Automated_Edits_code_of_conduct"
f tvdb-faq5.html "https://support.thetvdb.com/kb/faq.php?id=5"
f rfc6585.html "https://www.rfc-editor.org/rfc/rfc6585.html"
sleep 2
f wd-bots.html "https://www.wikidata.org/wiki/Wikidata:Bots"

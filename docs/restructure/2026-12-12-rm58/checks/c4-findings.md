I checked all 37 claims: 24 confirmed, 13 corrected, none wrong, none unreachable. I fetched every page again myself, once each, and every page answered 200 except the SEC's, which refused with 403 exactly as the claim says.

| id | verdict | what the source says (ranked by damage) |
|---|---|---|
| m-66 | corrected | "Please reference two acceptable sources of truth to back up your change request" is the first line under the heading "Acceptable Sources" (TheFutonCritic, IMDb, aniDB, Shobo Calendar). So the two-source ask is for a change resting on that second tier, not for every change request. |
| m-40 | corrected | The source "should typically be added and is prompted to be added... to the changeset", but "the practice of tagging objects or individual attributes has not been officially deprecated and is still being used by some mappers". OpenStreetMap records the source both ways, not only on the changeset. |
| m-6 | corrected | The voting page says only that edit notes "usually let you know why the user is trying to make an edit", and asks a No voter to explain in a note. Evidence and sources are never mentioned. "The source attaches to the edit" is the worker's inference. |
| n-73 | corrected | Four of the five readings reproduce: Wikimedia, MusicBrainz and both OpenStreetMap hosts gave 200, the SEC 403. I did not re-fetch the MediaWiki page (not one of my sources). Wikimedia's 403 rule covers a missing, empty or "generic" agent (curl, lwp, Python-urllib), and `rm58-reader` is none of those. The SEC page names a "Request Rate Threshold", not the user agent, so "enforced unevenly" rests on an inference. |
| n-69 | corrected | The page says "Until 27 June 2026 every caller could send 100 requests per second" and its table now shows 10 with no key. It does not say the limit became 10 on 27 June. |
| m-28 | corrected | Items used by 500 or more pages "should be semi-protected". The lifting applies only to "Semi-protection that is only justified by usage". |
| m-25 | corrected | Import tools "generally add" P143. Only statements "only supported by" P143 are "not considered sourced". A value carrying P143 plus a real reference counts as sourced. |
| n-58 | corrected | The exponential waits and the give-up apply only "If your request continues to fail due to a secondary rate limit", not to every rate-limit error. |
| m-62 | corrected | The list is introduced as "Some reasons include" and has a sixth reason the claim leaves out: "Vandalism has occurred". |
| m-63 | corrected | The FAQ sends you to the archived forums first, then to a ticket under "TV Series". It never says "only", and the ticket asks for a change, not a reopening. |
| m-33 | corrected | The test run is a "should". Bots "must stay within reasonable bounds of their approved tasks... use common sense, and if in doubt, file another request". |
| m-52 | corrected | The code of conduct says "You should:" (not "requires"), and the change at risk is one "just modified by someone else", which could be any editor, not only a human. |
| n-49 | corrected | Both statements are on the page, but the first is "As of 2015", a dated reading, not "since 2015". |

- **Counts:** 24 confirmed, 13 corrected, 0 could not reach, 0 wrong.
- **verdictcheck's last two lines:** `37 claims: 24 confirmed, 13 corrected, 0 could not reach, 0 wrong` / `ok`
- **Tool calls:** 29.
- **Read these yourself first:** m-66 (it echoes my own R1 two-source rule, so a misread could be taken as outside support), m-40, m-6, n-73.
- **Beside the claims:** TheTVDB's API spec (`thetvdb.github.io/v4-api/swagger.yml`) says `/updates` refuses a time more than 90 days back with a 400, and a copy older than that must re-fetch its records. MusicBrainz's rate page also throttles "anonymous" user agents (those with no contact) to 50 requests per second shared among them.

For n-70: just before the SEC refusal I was on `https://help.openalex.org/api/authentication/` (200), and the page that refused was `https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data` (403, 1,925 bytes). I did not try it any other way.

Files are in /private/tmp/claude-501/s/538199409266/scratchpad/rm58/c4/:
- verdicts.jsonl
- scripts/fetch.sh
- scripts/totext.py
- scripts/write_verdicts.py
- the pages in downloads/
- their text in data/txt/
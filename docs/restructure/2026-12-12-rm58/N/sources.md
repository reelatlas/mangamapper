# Sources, worker N (RM58 question 2), read 2026-12-12

Every page fetched once with `curl -s -L -A "rm58-reader"`, saved in `downloads/`; plain-text copies made by `scripts/totext.py` in `text/`.

## Standards (sections read)

| source | sections | saved | status |
|---|---|---|---|
| RFC 9309, Robots Exclusion Protocol, https://www.rfc-editor.org/rfc/rfc9309.html | 2.2.1, 2.2.2, 2.2.4, 2.3.1.1 to 2.3.1.4, 2.4, 2.5, 3 | downloads/rfc9309.html | 200 |
| RFC 9110, HTTP Semantics, https://www.rfc-editor.org/rfc/rfc9110.html | 9.2.2, 10.1.2 (From), 10.1.5 (User-Agent), 10.2.3 (Retry-After), 13.1.2, 13.1.3, 15.4.5, 15.6.4 | downloads/rfc9110.html | 200 |
| RFC 9111, HTTP Caching, https://www.rfc-editor.org/rfc/rfc9111.html | 1, 4.2, 4.2.2, 4.3.1, 5.2.2.1 | downloads/rfc9111.html | 200 |
| RFC 6585, Additional HTTP Status Codes, https://www.rfc-editor.org/rfc/rfc6585.html | 4 (429), 7.2 | downloads/rfc6585.html | 200 |

## Site policies named by the brief

| source | saved | status |
|---|---|---|
| Wikimedia User-Agent policy, https://foundation.wikimedia.org/wiki/Policy:User-Agent_policy | downloads/wm-ua.html | 200 |
| MediaWiki API:Etiquette, https://www.mediawiki.org/wiki/API:Etiquette | downloads/mw-etiquette.html | 200 |
| MusicBrainz API rate limiting, https://musicbrainz.org/doc/MusicBrainz_API/Rate_Limiting (rules "as of 2012-01-08", page revision #78895) | downloads/mb-rate.html | 200 |
| OSMF API usage policy, https://operations.osmfoundation.org/policies/api/ | downloads/osm-api.html | 200 |

## Four more sites, and why each

| source | why chosen | saved | status |
|---|---|---|---|
| SEC EDGAR, accessing EDGAR data, https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data | a government data site read heavily by programs, known for a published fair-access rate | downloads/sec-edgar.html | REFUSED: 403, "Request Rate Threshold Exceeded" on the first request |
| NCBI E-utilities usage, https://www.ncbi.nlm.nih.gov/books/NBK25497/ | a large public biomedical API with published usage rules | downloads/ncbi.html | REFUSED: reCAPTCHA browser check (HTTP 200 carrying the challenge) |
| Crossref REST API tips, https://www.crossref.org/documentation/retrieve-metadata/rest-api/tips-for-using-the-crossref-rest-api/ | the scholarly metadata API, a catalog with a bulk file beside its API | downloads/crossref.html | 200 |
| GitHub REST API best practices, https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api | the most-used developer API; the fullest published guidance on conditional requests and rate-limit errors | downloads/github.html | 200 |

The two refusals took two of the four places, so two replacements were read, which makes six attempts of which four were read:

| source | why chosen | saved | status |
|---|---|---|---|
| arXiv API terms of use, https://info.arxiv.org/help/api/tou.html | a heavily harvested catalog with a single-connection rate rule | downloads/arxiv-tou.html | 200 |
| OpenAlex API authentication and rate limits, https://docs.openalex.org/how-to-use-the-api/rate-limits-and-authentication, redirected to https://help.openalex.org/api/authentication/ | an open catalog API that publishes its limits and its 429 handling; page "Last updated December 12, 2026" | downloads/openalex.html | 200 |

## Refused pages (S55)

- SEC: the page before was https://operations.osmfoundation.org/policies/api/ (the last fetch of the previous batch; no SEC page had been read); the page that refused was https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data. Not retried. Its refusal page points to www.sec.gov/developer, which was not requested.
- NCBI: the page before was https://www.crossref.org/documentation/retrieve-metadata/rest-api/tips-for-using-the-crossref-rest-api/ (same batch); the page that refused was https://www.ncbi.nlm.nih.gov/books/NBK25497/. Not retried.

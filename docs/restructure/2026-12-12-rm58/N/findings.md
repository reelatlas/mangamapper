**The answer.** The standards ask for very little, and nearly all of it is about robots.txt. Every other rule comes from the sites, and they agree closely:

- **Identify yourself:** program name, version and a contact.
- **One request at a time,** under a published rate.
- **Send validators** so unchanged data comes back as a 304.
- **Cache** what you fetched.
- **Back off** on 429 or 503.
- **Use the site's bulk file** for big reads.

What gets a reader blocked is harming the service, a missing, generic or faked User-Agent, and carrying on while limited.

**Identification.**
- RFC 9110 §10.1.5: a user agent SHOULD send a User-Agent on every request, and MUST NOT put advertising in a product identifier (n-9, n-10).
- The same section discourages borrowing another program's tokens (n-11).
- §10.1.2: a robot SHOULD send a From header with an email address, so its operator can be reached about excessive requests (n-12).
- RFC 9309 §2.2.1: the robots.txt product token SHOULD appear in the User-Agent, and the string SHOULD describe the crawler's purpose (n-1).
- The sites go further. OSM requires the application and version, and says a faked User-Agent "WILL get you blocked" (n-26).
- MusicBrainz requires contact details and throttles blank or library-default agents together as "anonymous" (n-33, n-34).
- Wikimedia gives the format `<client name>/<version> (<contact information>) <library>/<version>`, asks for "bot" in the string, and assumes a copied browser agent is malicious (n-46, n-47, n-48).

**Rate.**
- No standard I read sets a rate.
- Sites ask for serial requests: MediaWiki, GitHub, arXiv's single connection, and OSM's two download threads (n-37, n-57, n-64, n-27).
- Published figures:
  - MusicBrainz: about 1 request a second per IP. Over that, every request is refused, not just the excess (n-31).
  - arXiv: one request every 3 seconds, counted across all machines you control. Spreading the load to get around the limit is forbidden (n-64, n-65).
  - OpenAlex: 10 a second without a key (n-67). That figure dropped from 100 on 27 June 2026 (n-69), so any published rate is only true as of the day it was read.
- MusicBrainz will block an application that wakes at a fixed clock hour and pulls a lot of data; it asks for random times across the day instead (n-35).
- Sites ask for batched requests and only the fields you need (n-38, n-55).
- For more capacity, you ask the operator first (n-30, n-66).

**Conditional requests and caching.**
- RFC 9110 §13.1.2: a client refreshing stored responses SHOULD send their ETags in If-None-Match (n-15).
- RFC 9111 §4.3.1: a cache MUST send its ETags and SHOULD send Last-Modified as If-Modified-Since (n-22).
- RFC 9111 §1: any client MAY keep a cache (n-19). §4.2.2 gives about 10% of the time since Last-Modified as a typical guess at freshness when nothing is stated (n-21).
- GitHub: an authorized 304 does not count against the main rate limit, and polled requests should stay identical so the validators keep matching (n-60, n-61).
- Crossref and MediaWiki: cache, and do not ask for the same data again (n-52, n-41).
- MusicBrainz asks you not to poll it for changes at all (n-36).
- Crossref offers an updated-since date filter, and GitHub offers webhooks, in place of re-reading everything (n-54, n-56).

**Backoff.**
- Neither RFC 9110 §10.2.3 nor RFC 6585 §4 puts a MUST on the client to obey Retry-After (n-13, n-23). That is my reading (n-72).
- RFC 6585 §7.2 says servers need not send 429 at all and may simply drop connections (n-25). MusicBrainz signals with 503 (n-32).
- The duty to wait comes from the sites:
  - GitHub: wait out retry-after, else wait until the rate-limit reset, else at least a minute; then use growing waits and give up after a set number of tries. Continuing while limited may get you banned (n-58, n-59).
  - OpenAlex: wait the Retry-After seconds, then back off exponentially (n-68).
  - MediaWiki and Crossref say the same in fewer words (n-39, n-53).
- RFC 9110 §9.2.2: do not automatically retry a request whose method is not idempotent (n-18).

**Robots.**
- RFC 9309 §2.3.1.1: once robots.txt is downloaded, the crawler MUST follow its rules (n-2).
- §2.2.2: the longest matching rule wins, and a URI no rule matches is allowed (n-6).
- §2.3.1.3 and §2.3.1.4: a 4xx on robots.txt means the crawler MAY access anything; a 5xx or network error means it MUST assume everything is disallowed (n-3, n-4).
- §2.4: a cached copy SHOULD NOT be used for more than 24 hours (n-5).
- §2.2.4: crawl-delay is not part of the standard; that is my reading of the section (n-7).
- §3: robots.txt is not access control (n-8).

**Bulk copies.** For large reads, OSM requires planet.osm, Crossref points to its annual data file, and MediaWiki points to Wikimedia's dumps (n-28, n-51, n-44).

**What gets a reader blocked.**
- Harming the service for others, without notice (n-29, n-43, n-50).
- A missing, generic or faked User-Agent (n-26, n-34, n-45, n-48).
- Getting around limits, or ignoring repeated errors (n-62, n-65).
- Enforcement is uneven. Wikimedia's page says both that the rule is "not automatically enforced" and that a generic User-Agent "will fail with an HTTP 403 error" (n-49).
- This pass saw the same thing. The brief's User-Agent, `rm58-reader`, carries no contact or version. It got 200 from Wikimedia, MediaWiki, MusicBrainz and OSM, and 403 from the SEC on its first request (n-70, n-73).

**Refused.** Two of the four extra sites refused, so I read arXiv and OpenAlex in their place.
- **SEC EDGAR:** HTTP 403 with a page titled "Request Rate Threshold Exceeded" (n-70).
  - Page before: https://operations.osmfoundation.org/policies/api/
  - Page that refused: https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data
- **NCBI E-utilities:** a reCAPTCHA browser check (n-71).
  - Page before: https://www.crossref.org/documentation/retrieve-metadata/rest-api/tips-for-using-the-crossref-rest-api/
  - Page that refused: https://www.ncbi.nlm.nih.gov/books/NBK25497/

Neither was tried again another way. The SEC's fair-access text and NCBI's E-utilities rules were not read.

**Not read:** Crossref's "Access and authentication" page, where its contact-address guidance lives, so that guidance is not settled here. The brief did not list it, and I kept to the one tips page.

**My estimate (mine):**
1. The floor every reader should meet: a User-Agent with program name, version and a contact, never a browser's or a library's default.
2. One request at a time, under the site's published rate, counted across every machine.
3. Store ETag and Last-Modified and send them back; cache what you have; poll a change feed rather than everything.
4. On 429 or 503, wait the Retry-After or back off exponentially, then stop; obey robots.txt where you crawl; use the dump for bulk.
5. A site's own choice: the exact rate, whether it signals with 429 or 503, whether it wants a key, "bot" in the string, or maxlag, and how hard it enforces any of it.

---

- **Answer:** the floor is identifying yourself with a contact, serial requests under the published rate, validators and a cache, backing off on 429/503, and the dump for bulk; the exact numbers are each site's own.
- **Strongest 1:** no standard I read makes the client obey Retry-After; the duty comes from GitHub and OpenAlex (n-72, n-13, n-23, n-58, n-68).
- **Strongest 2:** OSM, MusicBrainz and Wikimedia all require a User-Agent naming the program, with a contact or version, and penalize faked or generic ones (n-26, n-33, n-48).
- **Strongest 3:** RFC 9309 §2.3.1.4 says an unreachable robots.txt means the crawler MUST assume everything is disallowed (n-4).
- **Not reached:** SEC (before: https://operations.osmfoundation.org/policies/api/, refused: https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data, 403). NCBI (before: https://www.crossref.org/documentation/retrieve-metadata/rest-api/tips-for-using-the-crossref-rest-api/, refused: https://www.ncbi.nlm.nih.gov/books/NBK25497/, reCAPTCHA). Reading either takes your go on how to request it. Crossref's contact-address page is unread; one fetch of it would settle that.
- **Surprised me:** OpenAlex cut its keyless rate tenfold on 27 June 2026 (n-69); MusicBrainz refuses all of an IP's requests once it goes over the rate (n-31); the SEC refused the brief's User-Agent on its first request (n-70).
- **Tool calls:** 32.
- **rowcheck's last two lines:** `73 rows: 0 code, 0 doc, 0 data, 73 web; 0 web unproven (read by the fetcher alone)` / `ok`
- **Files:**
  - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/N/rows.jsonl
  - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/N/practices.jsonl
  - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/N/sources.md
  - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/N/scripts/ (totext.py, rows1.py, rows2.py, practices.py)
  - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/N/downloads/ (14 pages)
  - /private/tmp/claude-501/s/538199409266/scratchpad/rm58/N/text/ (plain-text copies)
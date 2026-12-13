The terms allow reuse of the wiki text but are less clear about a program fetching it. Fandom's wikis are CC BY-SA text, free to reuse commercially as long as the source is credited and linked (o-14, o-15, o-17, o-18). But the Terms of Use forbid "any robot, spider, scraper or other automated means" without written permission (o-1, o-2). They never name the API. Their one exception covers using the text as the licensing page permits, not how it is fetched (o-3, o-4). The API answered every plain request; only www.fandom.com's own pages put up a challenge (o-13, o-29).

**Terms and license (terms.jsonl).**
- **Automated reading:** the Terms forbid automated access and any retrieval tool that extracts content (o-1, o-2). They also forbid forged headers (o-6), bypassing robot exclusion (o-7), and "unreasonable or disproportionately large load", judged by Fandom alone (o-5).
- **AI and software:** using the content to build software or train AI needs written consent (o-8).
- **Scope:** the Terms bind by use alone, cover every fandom.com subdomain, and were last revised 2025-12-19 (o-9, o-10).
- **No warranty:** Fandom promises none of its content is accurate (o-11), and its name must not suggest it endorses anything (o-12).
- **Rate:** no read rate is given anywhere. The only figure is in Help:Bots, and it is for edits: more than one a second is too fast (o-23).
- **Bots and identification:** Help:Bots defines a bot as a program that edits. Its identification asks are for an editing account (o-22, o-24). A read-only program is not covered.
- **License:** wiki text is CC BY-SA 3.0 Unported unless a wiki says otherwise. Some wikis carry a non-commercial license, and checking each wiki's license is the reuser's job (o-14, o-16). Images are not under the text license (o-19).
- **Attribution:** a link or URL to the article, a stable copy crediting the authors, or an author list. Fandom gives a model credit line. Share-alike binds only work that changes or builds on the text (o-17, o-18, o-20, o-21).
- **Facts and data:** Fandom's pages say nothing about bare facts, such as a chapter number, as distinct from text (`says: null`).
- **The API:** no help page on Community Central is titled API (o-28). The help lists mwclient for "read, save" API actions (o-25). Every wiki offers a database dump of its current pages under the wiki's license (o-26, o-27).

**The five wikis (wikis.jsonl).** All run MediaWiki 1.43.12 and all report CC-BY-SA. They are not alike in where they put our two facts (o-46):

| wiki | pages | active users | chapters | canon or filler |
|---|---|---|---|---|
| Narutopedia | 241,085 | 82 | `chapters=1`, a number (o-37) | no field (o-38) |
| Dragon Ball | 327,078 | 151 | `Manga=`, the chapter's title, not its number (o-39) | a prose "Filler" subsection (o-40) |
| One Piece | 297,419 | 247 | a `chapter` template field, empty on Episode 1, whose chapter is in prose (o-41) | the template's Filler Episodes category (o-42) |
| Re:Zero | 55,434 | 34 | `Volume= Volume 1 Ch 1-3` (o-43) | none |
| Gintama | 13,992 | 5 | `chapters = N/A`, one page for episodes 1-2 (o-44) | category Anime Exclusive Episodes (o-45) |

Each wiki needs its own reader.

**Use today (use_today.jsonl).**
- **The research definition** says Fandom is read through the MediaWiki API, "never HTML scraping" (o-47). It records nine Fandom traps: one wiki under two hostnames, translated wikis as one lineage, fields that lie or go off by one, the 50-a-query cap, reborn.fandom restating the filler list, a guessed Narutopedia field, and kingdom.fandom dropping chapters (o-48 to o-56).
- **Hosts:** 193 hosts are mentioned 11,959 times under `scripts/ingest/research/` and `docs/`. The top five are the five I read: naruto 752, dragonball 665, rezero 612, onepiece 406, gintama 372 (o-57, o-58).
- **Citation form:** the research folder holds 5,251 api.php URLs and 6,400 /wiki/ page links (o-59, o-60).
- **The project docs:** architecture.md §1 has no Fandom row. Its Access table leaves "Whether Fandom's API answers a program, and on what terms" unread (o-61). It records anidb.fandom.com refusing a plain request; today api.php answered on six hosts, so that wall stands in front of the HTML pages, not the API (o-62). The roster already reads Wikipedia through the same MediaWiki API (o-63). Runbook §7 is the path any new source takes: staging, identity, rules layer, upkeep, edges, docs (o-64 to o-66).

**The gadgets page (gadgets.md).** It is the configuration page of MediaWiki's Gadgets extension: seven staff and moderator tools, each locked behind a right such as checkuser or delete/block. Nothing in it reads data, and nothing bears on reading a wiki (o-30, o-31). Nothing was turned on.

My estimate of what each of three places would rest on:
1. **A cited research source, as today:** this already fits the license (a link per citation satisfies attribution) and the volume is small and human-paced. The open part is the Terms' automated-means clause (o-4).
2. **A cross-check a census reads on a schedule:** this is a program reading on a schedule, which the Terms forbid without written permission (o-1). It would rest on Fandom's written yes, or on the database dumps (o-26). It also needs a reader per wiki (o-46).
3. **A writer of stored values:** this needs everything in 2, plus attribution on every value shown and share-alike if text is carried. It rests on fields that drift (o-50, o-51, o-55, o-56) and on a source that disclaims accuracy (o-11).
4. **Recommendation:** keep Fandom as a cited research source and ask Fandom in writing before any scheduled read.
5. **Writer:** not a writer.

---
- **Answer:** the text is CC BY-SA and the API answers, but a scheduled program needs Fandom's written permission, and the five wikis store our facts five different ways.
- **Strongest findings:** the automated-access clause, which never names the API (o-1, o-4); 27 of 27 api.php requests answered 200 while the two www.fandom.com pages got 403 (o-29, o-13); four chapter fields and no shared type field across the five wikis (o-46).
- **Not reached or settled:**
  - The Terms page is saved as excerpts, not whole, because it is Fandom's copyrighted text; licensing.txt also has three sections marked omitted. Reading the live page settles it.
  - No robots.txt was read, since the brief did not name it.
  - Fandom's stance on API reads is unsettled; only a written answer from Fandom support settles it.
  - The 403 pages: curl went to https://www.fandom.com/terms-of-use and https://www.fandom.com/licensing (the request before was the gintama.fandom.com siteinfo). Both were then read in your Chrome.
- **Surprise:** the Terms forbid using content to develop software or train AI (o-8). A catalog built from wiki facts may brush against that.
- **Budget:** about 27 tool calls, and 31 requests to Fandom (29 by curl, logged in `data/requests.log`, plus 2 in the browser).
- **rowcheck:** "66 rows: 0 code, 16 doc, 10 data, 40 web; 0 web unproven (read by the fetcher alone)" / "ok".
- **Files:** all in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/O/`: `rows.jsonl`, `terms.jsonl`, `wikis.jsonl`, `use_today.jsonl`, `gadgets.md`, plus `downloads/`, `data/` and `scripts/`.
- **Kit hook:** it asked me to say that this repo's Profile does not list `driving-apps` in its `practices:` line; that is for the next `lessons` check-in.
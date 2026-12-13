**Answer.** The four databases each record where a value came from at a different level. Wikidata puts the source on the value itself. MusicBrainz and OpenStreetMap put it on the edit. TheTVDB keeps a ranked list of acceptable sources, ruled on per series. Only Wikidata and TheTVDB lock anything. MusicBrainz relies on voting before an edit applies, and OpenStreetMap on review and reverts after it. All four control bots and imports much more strictly than people.

**Source of a value**
- Wikidata attaches references to each statement as property-value pairs: stated in (P248), reference URL (P854), a retrieved date and a quotation (m-23, m-24).
- A Wikidata value an import tool copied, marked imported from Wikimedia project (P143), does not count as sourced (m-25). Bots must source what they add. A bot with a new source for an existing statement adds it to that statement rather than making a duplicate (m-31, m-32).
- MusicBrainz puts the source in the edit note, usually a URL, and voters ask for one when it is missing (m-6, m-59, m-60).
- OpenStreetMap moved the source tag from each object to the changeset, "not as a tag on any mapped piece of information which will be updated at different times based on different sources" (m-40). The page records the change of practice itself (m-44). The old per-attribute form (source:name) stays and must not be deleted wholesale (m-41, m-42).
- TheTVDB ranks its sources. The official listing in the country of origin "will be considered gospel"; for anime, Anime News Network comes first, then MyAnimeList, and aniDB is "acceptable but often incomplete" (m-65, m-67). A change request must cite two sources of truth (m-66).

**Confidence or preference**
- Wikidata is the only one with a per-value standing. Each statement has a rank (preferred, normal or deprecated), and the page keeps it apart from where the value came from: "References merely state where a data value comes from; ranks indicate what data value is considered the most correct" (m-17). The rank records consensus, not one editor's view (m-18). The reason goes in a qualifier, P7452 or P2241 (m-19, m-21). Machines read the "best rank" and never deprecated values unless asked (m-22).
- MusicBrainz had a per-release data quality that, until 2012, changed how many votes an edit to that release needed. Now it only informs readers. This is a reversal of the practice, stated on the maker's own page (m-14).
- TheTVDB does not choose between two readings by overwriting. It keeps the aired order and offers an alternate order (DVD or a named order), created at an admin's discretion (m-72, m-74).
- I found no confidence field for OpenStreetMap in the pages I read (practices line).

**Lock, who locks, what reopens**
- **TheTVDB** locks a series, a season or an episode. Only administrators and moderators can lock. The reasons are listed, including "Users are fighting over edits & overwriting others" (m-61, m-62). A locked record is reopened by a support ticket (m-63). A fan source needs two moderators or one administrator, "and said decision will be final" (m-68). TheTVDB publishes its per-series rulings with their reasoning, and changes one only on new official information (m-70).
  - It keeps a listing whose official source has since vanished (m-69).
  - It refuses a broadcaster's later renumbering because it "introduces instability in the data relied upon by users and applications" (m-71).
- **Wikidata** locks a whole page, not a value. Semi-protection lets only confirmed users edit; full protection only administrators (m-27). Every item used by 500 or more Wikimedia pages is semi-protected, and the protection lifts when use drops below that (m-28). Someone who cannot edit asks through an edit request on the talk page (m-30). A wrong value is deprecated rather than deleted, so others know not to re-add it (m-20).
- **MusicBrainz** has no lock on data. Edits stay open 7 days, and destructive ones (removals, merges) at least 48 hours (m-1, m-3). A first No vote extends an edit to 72 hours (m-4). Auto-editors are a trusted group whose edits skip the vote (m-8). An edit fails if another applied edit already changed its target (m-9).
- **OpenStreetMap**: in the pages I read, review comes after the edit, through changeset discussions and reverts (m-46, m-56).

**Import against stored values**
- OpenStreetMap requires an import plan that covers conflation with what is already mapped, a community consultation, and a dedicated `_Import` account (m-47 to m-49). Changing the scope voids the consultation (m-50). An automated edit must work from current data and "never accidentally overwriting something that has been just modified by someone else" (m-52). It must tag mechanical=yes (m-53), and any wider scope needs new approval (m-55).
- Wikidata approves each bot task separately, after a trial of 50 to 250 edits (m-33).
- MusicBrainz caps bots at 1000 edits a day so people can check them all. Bots cannot vote, and their code must be open (m-11 to m-13).
- TheTVDB tells anyone mirroring its data which record a deleted duplicate was merged into (m-75). Nothing I read says how a lock or its reason reaches an API reader (m-76, reasoned).

**What went wrong (layer 3)**
- Wikidata's 2019 request for comment found that one vandalized, much-used item showed wrong data on thousands of pages "for hours" after the revert (m-36, m-37). Opponents argued that locked items lose quality, and one asked for locks finer than the whole item (m-38, m-39).
- In OpenStreetMap, an approved bot retag changed routing for data consumers who were never told: "We can't just rewrite big swathes of the database to make it look neater" (m-57, m-58).
- MusicBrainz names bot removals and merges as the case that is hard to undo (m-12).

**Gaps**
- MusicBrainz's Auto-Editor page answered with a browser check. Discogs, my extra pick, refused with 403. TheTVDB's archived forums never answered. Details and the page before each are in the lines below.
- I picked no second database of my own; the budget went to TheTVDB's guideline pages ("TheTVDB Bible"), which answered the lock questions directly.
- The brief does not say which part goes with which question number. I set source = q1, standing = q5, lock = q9, reading them in the order the title lists them.

**My estimate (mine, not sourced):**
1. All four agree that bots and imports carry more risk than people. Each requires them to be labeled, approved or capped, and checked against what is already stored.
2. All four record a value's history and its reason somewhere a person can read: an edit note, a changeset, a qualifier or a published ruling.
3. They differ on where the source sits. Wikidata puts it on the value; MusicBrainz and OpenStreetMap on the edit; TheTVDB on a ranked list of sources for each series.
4. They differ on locking. TheTVDB locks a record by moderator ruling and reopens it by ticket. Wikidata locks a page by usage or vandalism. MusicBrainz and OpenStreetMap don't lock and rely on voting or reverts.
5. Only Wikidata makes the standing machine-readable (best rank). TheTVDB is closest to a "settled ruling" model but does not show the lock to API readers.

---

- Answer: Wikidata puts the source on the value, MusicBrainz and OpenStreetMap on the edit, and TheTVDB keeps a ranked list of sources per series; only TheTVDB (record) and Wikidata (page) lock, and all four restrict bots and imports.
- Finding: only Wikidata ranks individual values, kept apart from their sources, and machines read the best rank (m-17, m-22).
- Finding: TheTVDB lets only moderators or admins lock, reopens by ticket with new official information, and refuses renumbering that would destabilize data apps rely on (m-61, m-70, m-71).
- Finding: OpenStreetMap moved the source from each object to the changeset, and automated edits must not overwrite fresh human changes (m-40, m-52).
- Not reached: musicbrainz.org/doc/Auto-Editor returned a "Verifying your browser" JavaScript check. Page before: https://musicbrainz.org/doc/Edit; refused: https://musicbrainz.org/doc/Auto-Editor. A sign-in or a read in your browser on your go would settle it.
- Not reached: Discogs returned 403 with a Cloudflare challenge. Page before: https://support.thetvdb.com/kb/faq.php?id=32; refused: https://support.discogs.com/hc/en-us/articles/360005055593-Database-Guidelines-20-Voting-Guidelines (and Guidelines 1). Your browser on your go would settle it. Also unreached: forums.thetvdb.com t=21622, 27101 and 53094 gave no answer (status 000). Page before: https://support.thetvdb.com/kb/faq.php?id=33. TheTVDB's swagger, unread, would settle whether locks reach API readers.
- Surprised me: TheTVDB names Anime News Network over MyAnimeList over aniDB for anime (m-67). MusicBrainz dropped the effect of data quality on voting in 2012 (m-14).
- Tool calls: 47.
- rowcheck: "76 rows: 0 code, 0 doc, 0 data, 76 web; 0 web unproven (read by the fetcher alone)" / "ok".
- Files are in `/private/tmp/claude-501/s/538199409266/scratchpad/rm58/M/`:
  - rows.jsonl
  - practices.jsonl
  - sources.md
  - scripts/text.py
  - downloads/ (25 saved pages)
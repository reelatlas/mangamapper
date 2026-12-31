# RM58, wave 3: the answers, and my calls

Written 2026-12-12 on sean-m1 by the session (Fable 5.2), from fourteen workers' rows and four checkers'
verdicts. A figure here is one a checker counted again or the session read at its source, unless it says
"unchecked". The rows behind each line are in the letter's folder beside this file (`A/` to `N/`), the
verdicts in `checks/`. Nothing in the data, the schema or the crons has changed.

## What stands behind this

- 1,069 rows from 14 workers, every quote proven by `tools/rowcheck.py`
- 299 of them read again by 4 checkers: 250 confirmed, 45 corrected, 1 wrong, 3 not reached
- Read by the session at the source: the anchor writer's filter and flag dismissal, the latest-chapter
  function and its three callers, the library routes, the staging table's policy, AniList's terms page
- Read as a visitor, with the app's public key (`tools/visitor.mjs`, output in `checks/visitor-2026-12-12.txt`)
- Not reached: the MangaUpdates client's code (the privacy hook), AniDB's wiki, the recount of the 52 lock
  candidates, every dashboard
- The other 34 corrected rows are taken in the checker's corrected words, not read again by the session

## The answers, by question

### 1. The model: what a fact is, and whether a stored value says where it came from

- No stored fact carries its source, its standing and its confidence together
- Of 104 columns that hold a fact: 70 record no source, 102 no standing, 104 no confidence (A's table)
- An anchor's `source` cannot tell research from a ruling of mine: both are stored `manual`, 4,819 rows
- `episodes.type` (20,365 rows) takes five kinds of write and records none of them
- `series` has 54 columns and no provenance; a floor, a cap or a ruling leaves no mark on the value
- A ruling's reason, date and citations live only in the TypeScript maps
- Where it works today: episode annotations tell research from ruling; volume boundaries carry a source
- The field (M, checked): Wikidata puts the source and a rank on each value, and keeps the two apart;
  OpenStreetMap puts the source on the edit; TheTVDB ranks its sources and publishes its rulings

### 2. The sources: terms, limits, trust, disagreement

- AniList's terms, read by the session: mass collection is "strictly prohibited"; use "within competing,
  non-complementary services of the same nature is prohibited", list and tracker services named, media data
  included; free under $150 of revenue a month, a license above it (call 1)
- MangaUpdates' policy requires a credit; the site shows none, for any source (call 9)
- The pace is polite: AFL's 10 second crawl delay kept, conditional requests sent, AniList at about 27 a
  minute against a limit of 30 read from its headers today
- Gaps in the fetchers: no timeout on any fetch; an uncapped retry on AniList's 429; no wait on a 429 from
  MangaDex or Wikipedia; no `maxlag` on Wikipedia; no User-Agent on AniList, against `G16`
- One source writes each kind of fact; a second source's different value is flagged or listed, never applied
- Every pair of sources that can be compared disagrees somewhere: episode type, AFL against AFG, 525 of 5,470
  rows; anchors, AFG's chart against research, 118 of 821 (53 by more than 2); episode counts, AniList
  against AFL, 77 of 285 series with a staged AFL page (25 of 149 with one component)
- Against the ledger: the anchor sync dismisses every open AFG flag for its page (`G1`: only a person
  closes a flag); an AFG volume boundary is saved with no label, so it reads as Wikipedia's and the next
  Wikipedia backfill deletes it
- Fandom's wikis carry much of the anchor research (193 wikis, 11,959 citations) and have no row in the
  source roster; their terms forbid automated access without written permission (call 13)

### 3. The pulls and the crons: what may overwrite what

- All five crons ran every day they were due in the last 30 days; four runs never closed
- A manual or wiki anchor is protected on its own episode. Not protected:
  - `latest_known_chapters`: the MangaUpdates cron calls the shared function without the series id, so my
    ruled chapter space (`N35`) is skipped; the healers then put it back (read by the session)
  - a continue point carried on a derived anchor row, when the row's episode drops out of a re-derive
  - `series.continue_from_chapter`, in the branch that never checks for a manual holder
  - episode rows: the resolver's sync takes over a number another writer made and overwrites title, type
    and date unless a ruling map holds the value
- RM68, traced (likely, not proven: the writer itself was not run): the re-derive of 2026-09-11 deleted the
  series' AFG rows, and the curated-consistency filter kept 29 of them out, because the manual anchors on
  episodes 119 and 120 hold lower chapters (a flashback) than everything on episodes 1 to 31. The page still
  charts them. Kowloon Generic Romance episode 11 was lost the same way. Nothing recorded what was removed
- Eleven standard roster entries ignore `--dry-run` (RM67 had six), and one healer deletes on a dry run
- `relations` deletes its whole table, then inserts, with no transaction
- The run log names two crons by another's source (`resolve`, `anilist`); a killed run is stored as `error`

### 4. Validation: what is checked, and what brings a value back

- 121 census classes: 15 settled by a healer, 34 wait for my ruling, 27 found by code and fixed by hand, 12
  wait for research, 16 wait on something else, 17 are counts nobody acts on (F's reading; 30 sampled, 6
  corrected in detail)
- The 399 open flags have no class and no age (the state doc said 359); 747 dismissed, 13 ever confirmed
- No check compares a researched anchor with any source: it comes back only when a person brings news
- The census writes one column, and the runbook calls it read-only
- The main census never reads the map that says whether a class is a violation, a queue or a listing
- One class can never fire; three check less than their names say (research-sourced boundaries are never
  checked against the chapter total)

### 5. Finished series, and the lock

- 254 of 375 series are finished on both sides; none is locked
- The lock is a rule, an empty map and a column null on every row; no refresh and no writer reads it
- 41 of the 254 pass every condition that can be counted, the lock aside (G's rebuild, unchecked)
- The two biggest blockers: 181 series with unsigned annotations, 148 open flags on finished series
- The lock test itself: an open flag does not stop a candidate; nothing stored says a light novel has
  ended, so none can pass; five classes it names can never hold a series back
- The field (M, checked): TheTVDB lets only moderators lock, reopens by a ticket, and changes a published
  ruling only on new official information; Wikidata deprecates a wrong value and keeps it, so it is not
  added again

### 6. The shape the app and a public API read

- 15 reads of 8 tables; none asks for a provenance column
- AniList shows through: its manga id is our manga key, all 375 covers load from its image host, its link
  structure, synopsis HTML and genre words are stored as they came
- AFL's slug is the series id for 174 series
- Read as a visitor, by the session: the staging table `ingest_fractionals` answers (54 rows); `series`
  answers with all 375 rows, the 34 staged ones included; the two id registries answer (1,183 and 1,568
  rows); every other pipeline table gives a visitor nothing (call 3)
- The detail page's rank counts the staged series more popular than the one shown
- The library screens are in the app (`/library`, `/auth`) and read mock data, not the catalog

### 7. Ids, names and homes

- About 34 kinds of named thing; the rule-related ones are held by a gate
- Held by nothing: flag source, flag status, anchor tier, `series.format`, `asterisk_review`
- 17 clashes: Wikipedia is `wiki` and `wikipedia`, MangaUpdates is `mu` and `mangaupdates`; `format`,
  `disposition`, `mint`, `staged`, `tier` and `source` each mean two things or more
- Outside their lists in the data: 11 anchor rows with the retired kind `parity`; `series.format` holding
  values no list covers
- `T1` is live and says four episode types; `T27`, the code and the data have three
- The kit's id system reached this repo's design families only (DS, MO, IX)

### 8. A full scan of what is stored

Wave 5, run against the answers once I have ruled: scripts first.

### 9. Tiers of care

Decided from 1, 2 and 4: call 7.

### 10. konomi beside this repo

- The same skeleton in both: raw first, rules in code, a canonical schema, pipeline tables the app cannot read
- This repo leads on staging every source, hash gates, which writer made a row, the ledger and the audits
- konomi leads on timeouts and capped retries, sizing a pull against its pool, and the record of rejected ideas
- 10 of 28 practices compared have no kit rule: they go to the kit's backend practice in the closing piece
- konomi's own gaps (no User-Agent, a promote with no guard) are a konomi session's

### 11. Off Lovable

- Seen: Lovable's GitHub App receives every push; it is the one OAuth app on the Supabase organization
- Inferred, not seen: that it deploys the functions. Its own docs describe no sync that does
- Lovable never wrote the functions: every commit to them is mine; its bot stopped on 2026-04-18
- Leaving costs $0 on the makers' stated prices; my Lovable plan was not seen
- Supabase's GitHub integration deploys only functions declared in `config.toml` (ours declares none), and
  switched to production it also applies new migrations
- An old `.env` is in git history (2025-12-17 to 2026-03-07), holding the public URL, id and publishable key

## My calls

Numbered so I can answer by number. Each: what it is, where to see it, what changes, the recommendation.

### 1. AniList's terms, against where this is going

- What: the terms bar mass collection, storage of its data, and use in competing list or tracker services;
  free under $150 a month. Today I re-read and store its catalog daily; my goal is a database others pull
  from, and money if it fits
- See: `https://docs.anilist.co/guide/terms-of-use`; `B/rows.jsonl` b-14 to b-18
- Keep as is: V1 stays a free catalog that maps anime to manga, which reads as complementary; the risk sits
  with the API and the library
- Recommended: (a) I write to AniList, describe the project and ask where the line is, the session
  drafting it for my eye; (b) the public API is planned on what is ours or openly licensed (the mapping, the
  filler split, our research), with AniList kept as the id bridge; (c) every AniList-copied column is marked
  as such by call 4, so a later swap is mechanical. Not legal advice

### 2. The library and sign-in screens, which V1 does not have

- What: `/library` and `/auth` are routed in the app today; a tracker is what AniList's terms name
- See: `src/App.tsx` lines 45 to 50
- Recommended: take both routes out of the build until call 1 is answered; the code stays

### 3. What a visitor can read that the app never shows

- What: with the public key, anyone reads the staging table (54 rows), the 34 staged series, and both id
  registries
- See: `checks/visitor-2026-12-12.txt`
- Recommended: a migration that drops the public policy on `ingest_fractionals` and narrows `series` (and the
  tables keyed to it) to `visibility = 'public'`; the registries stay open only if the API will serve them

### 4. How a stored fact says where it came from (a page for my eye comes first)

- What: today most values carry no source and none carries a standing
- Recommended shape: on the two tables that are the product (`chapter_anchors`, `episodes`), each value
  carries its source by name (`research` and `ruling` apart, no more `manual`), its standing (derived,
  researched, ruled, locked) and a pointer to its citation or ruling; and an append-only history of anchors,
  so a removal is always recorded. `series` follows with one marker per column group
- The other way: provenance only in a history table, the value itself unmarked
- Next: a published page on real series, both shapes side by side, before anything is built

### 5. A refresh never silently removes a confirmed value (RM68's rule)

- What: three parts. (a) A re-derive computes its new set, compares it with what is stored, and where it
  would remove an anchor it stops and lists it. (b) The consistency filter stops reading a ruled flashback
  as an ordering limit: an anchor marked as a rearrangement is left out of the ordering check. (c) Then the
  re-derive, dry run first, brings back the 29 Shippuden rows and Kowloon's episode 11
- See: `E/findings.md`; `scripts/ingest/lib/anchors.ts` lines 380 to 389
- Recommended: all three, through `/add-rule`, with an audit class that reads 0

### 6. What the lock does (on the same page as call 4)

- What: today "locked" changes nothing
- Recommended: a locked series' anchors and types are not rewritten by any refresh; an incoming difference
  becomes a flag of its own kind, and only my ruling reopens it. The candidate test also changes: an open
  flag blocks, and a source's end is stored for novels

### 7. Tiers of care

- Recommended, three tiers:
  1. One trusted source or a rule settles it, code alone (titles, air dates, volume boundaries, an episode
     type where AFL and AFG agree)
  2. Two sources must agree, else it is listed for research (an anchor; a type where AFL and AFG differ:
     525 rows today; a chart anchor against research: 118)
  3. Research and my ruling (a rearrangement, a parallel telling, a cap, a lock)
- What changes: the disagreement lists become the research work-list, largest gap first

### 8. The 399 open flags

- What: nothing counts them or ages them; `G1` says only a person closes one, and code already breaks that
- Recommended: `G1` amended so a flag whose condition is tested again and no longer holds is closed by code
  as `resolved`, a word of its own; the blanket dismissal in the anchor sync goes; the census gains a class
  with the count and the oldest date; what is left reaches me in the tiers of call 7

### 9. Credits, and two lines on the About page (public text: before and after)

- Stored today, About page: `backend: "supabase, aniDB api"` and `ai_flow: "lovable, claude"`; no source is
  credited anywhere
- Recommended after: `backend: "supabase"`; `ai_flow: "claude"` once Lovable is gone (call 11); and a new
  line, `data: "anilist, anime filler list, anime filler guide, mangaupdates, wikipedia"`, each a link,
  Wikipedia's with its license. The exact words and placement are mine to set

### 10. The contact address our readers carry

- What: a contact address sits in at least three fetch files, beside a client's name; AniList gets no
  User-Agent at all; this run's own reader carried no contact
- Recommended: one address made for the project, held in an env value, read by one shared function that
  every request uses, AniList's included. The address is mine to make or pick

### 11. Off Lovable

- First, two looks only I can take (steps follow when I am at the screen): my Lovable project's activity
  for the push of 2026-12-08, and Supabase's deployment list for the same minute. Nine questions in all:
  `L/dashboard.jsonl`
- Recommended route after: the functions deploy by command at ship (`supabase functions deploy`, read back
  by each function's updated time), with the census's edge-hash check as the catch for a forgotten deploy;
  then Lovable's access is removed from Supabase and GitHub, in RM43's order
- The other way: Supabase's GitHub integration, which keeps "a push deploys" but needs every function
  declared and can apply migrations on a push

### 12. A census run, and the census's own write

- What: 109 classes have no count on record; a run writes `asterisk_review`
- Recommended: one run now (the write is the one every consolidate already makes); in wave 4 the write
  moves to a healer, so the census only reads

### 13. Fandom as a named source

- What I asked for, 2026-12-12: evaluate whether it is a good source, how we can use it, and what
  its place is. Worker O read it (`O/findings.md`, 66 rows; no checker has read them; the four
  terms quotes were read by the session in O's rows, each proven against the page's text saved
  from my Chrome)
- What it is today: the research cites 193 Fandom wikis 11,959 times (naruto 752, dragonball 665, rezero 612,
  onepiece 406, gintama 372), read through each wiki's API, by the research definition's own rule
- Its license fits a citation: the text is CC BY-SA, reuse is allowed with a link to the article, and a link
  is what each citation already carries. Some wikis carry a non-commercial license: each is checked
- Its terms do not fit a scheduled program: "not use any robot, spider, scraper or other automated means to
  access the Services for any purpose without our express written permission"; and no use of the content
  "for the development of any software program" without written consent. The terms never name the API,
  which answered all 27 plain requests; Fandom's own pages say nothing on a read rate
- The wikis are not alike: of five read, four hold the chapters an episode adapts in four different fields
  and one does not; none shares a field for canon or filler. Each wiki would need its own reader
- Recommended: (a) Fandom gets its row in the source roster as what it is, a cited research source, read
  one page at a time through the API, never a writer; (b) I write to Fandom and ask about read-only API use
  for research and for a scheduled look-back, the session drafting it for my eye; (c) no scheduled read and
  no cross-check is built before their answer; each wiki's own database dump is the route to ask about
- What only I can weigh: whether the research keeps reading Fandom as it does while the question is out.
  The session's recommendation is yes, at today's pace. Not legal advice

### 14. Names

- Recommended now, with call 4's migration: one spelling for Wikipedia and one for MangaUpdates across every
  table; a killed run stored as `killed`
- The other 14 clashes: listed in `J/clashes.jsonl`, to the roadmap

### 15. Ledger housekeeping

- `T1` marked superseded by `T27`; `G16`'s sentence on a footer credit corrected after call 9; the runbook's
  "read-only"; the architecture doc's anchor source `research`, which cannot be stored
- Recommended: yes to all four

## My rulings, 2026-12-12

| call | what I said | what it rules |
|---|---|---|
| 1 | we make no revenue, so AniList can be used; do not get rate limited, and keep building on it to improve our data and logic. If we ever make revenue, re-evaluate | AniList stays a source as it is used today, inside its rate limit; no letter now; re-evaluated the day there is revenue. The session's note, mine to veto: the clauses on mass collection and on competing services do not turn on revenue; call 4 marks every AniList-copied column, so the re-evaluation is mechanical |
| 2 | V1 has no sign-in, user accounts or library to store favorites; those are for later versions | `/auth` and `/library` leave the V1 build; the code stays |
| 3 | once explained: yes, tighten it, that is best practice | yes: the database serves a visitor public series only, and the staging table not at all; the session checks first that nothing I use to see a staged series leans on it |
| 4 | yes, whatever makes this more reliable. Not every source is accurate, and some repeat another source's mistake until it becomes the prevailing data. Where sources or forums conflict, consider validating it or working out the logic ourselves | yes to the recommended shape. Added by my words: two sources count as two only when neither copies the other, so the model records which sources are independent; where sources conflict widely, the value is settled by our own reading of the episode and the chapter, and stored as that |
| 5 | whatever is most reliable | yes to all three parts |
| 6 | once explained (a lock is for a finished series with all its data checked): yes. It does nothing yet, and will not for a while, since a lot of data has to be gathered and checked first. The best strategy is the session's to pick; if there are candidates already, evaluate them | yes to the lock as recommended, and its order is the session's to set. Set: the mechanism is built with calls 4 and 5 (a writer that reads a value's standing reads `locked` too, so it costs little then); no series is locked until the model, the scan of wave 5 and the candidate test's fixes have landed; the 52 candidates stay a queue, and the first lock is put to me as its own sitting |
| 7 | whatever is best practice | the three tiers stand, with call 4's rule on independent sources in tier 2 |
| 8 | yes. With better automated systems, logic and checks than before, revise this to our standards, and come up with the best strategy for how we carry it forward | yes; `G1` is amended as recommended, the strategy written with the build |
| 9 | the About page is to be reworked completely, in a pass we go through together; meanwhile, do what is proposed so we follow the policy guidelines | the three lines as proposed, now; a full rework of the About page goes to the roadmap as its own pass |
| 10 | once explained: yes, a forwarding address, and it can be the one I use for all my websites, named in chat | yes: one contact address, the one I named in chat, held in an env value that I set (the env file here, the functions' secrets in Supabase), read by one shared function on every request; the address is written in no file git takes. The value's name is `INGEST_CONTACT` (`.env.example` names it), in `.env.ingest` on each machine and in the refresh functions' secrets in Supabase; until wave 4's build reads it, setting it changes nothing |
| 11 | yes, I am signed in to Lovable; say what we can do to confirm it | the session reads my Lovable project in my Chrome, read-only |
| 12 | yes | one census run now; the census's write moves to a healer in wave 4 |
| 13 | yes. No message to Fandom is needed; it will not be an issue yet, and if they have my contact they can email me | Fandom gets its roster row as a cited research source, read at today's pace through its API, the requests carrying my contact (call 10); no letter; nothing scheduled is built on it. Re-opened the day a scheduled read is wanted |
| 14 | yes as recommended: improve the hierarchies, architecture, structure and logic, with automated systems that sustain, improve and prune themselves, as the kit's do | the three renames now; and the data system gets what the kit gave the docs (ids, generated indexes, a resolver, pruning), as a piece of its own on the roadmap |
| 15 | "yes" | the four ledger and doc lines are corrected |

**Also ruled, 2026-12-12, on what the evening found.** The Lovable copy: unpublish it, make sure it is not
active, and rely on it for nothing; and move onto our own by whatever way is best. The two suggestions my
usage screen offered (a cheaper model for agents; a shorter rules file): as the session recommends, and if
theirs are not better than ours we keep ours and consider how to improve them: no change now; a trial of
Sonnet 5.5 on the script-checked inventory pieces in wave 5; default effort on such pieces; the rules
file's three kit-only sections put to me at the kit's next tidy.

## My rulings on the page and what followed it, 2026-12-12, the third session

| what | what I said | what it rules |
|---|---|---|
| the page for calls 4 and 6 (https://claude.ai/artifact/VJZ4ZrgoSknKK953BKrY58) | whatever is best here; if we need to rescan and re-evaluate, do that | the shape as the page shows it stands: four standings (derived, researched, ruled, locked), research and a ruling stored apart, `our reading` a source of its own, a history of every anchor; calls 4, 6 and 14 are built in wave 4b, and the stored data is scanned again against the model (wave 5) |
| a locked series reopened (it refines call 6) | yes: have automated ways to check and scan locked series. Once there is a stable version, set up an email notification so I can check by hand | a monthly look at locked series that reads counts only; new material reopens the series for the new part by code and tells me; a stored value a source contradicts stays locked and becomes a flag for my ruling; the email is `docs/PLAN.md` RM71 |
| a source register | yes, definitely: anything that improves how the data is categorized and makes it more reliable, easier to source and to cite. If something that exists needs restructuring for it, consider that too | yes: every cited site has a row (its class, what it is trusted for, which source it restates, how often it has been wrong), a cited site with no row is listed by the census; built with call 4, its first rows from question 12's `sites` and `restates` |
| call 3, a staged series' page by its address | as recommended, and whatever else improves it | the visitor policy is tightened; a staged series is previewed through the discovery recap, not the public site |
| question 12 | go: the research method looks good. Evaluate all the anchor logic we have used and every way we tell canon, filler and source apart, since the data classes have to be really sound. Where a question needs working through, pause until we get to a good place | go: `q12.md`. Where it finds a real gap, the work pauses there and the question is put to me |
| how the agents work together | let the agents talk to each other and share information, in vertical and horizontal hierarchies that are integrated, so the system is efficient and sustains itself. Offer improvements wherever there are any | the session's to set. Set for question 12: gatherers stay blind to each other while they gather (a second voice is worth nothing if it heard the first); once their rows are proven, each worker is sent what the others said of its ground and answers it, through the session, the exchange kept as files |

## After my rulings, the same evening

**The census run (call 12).** Run once, 2026-12-12 about 21:15; every class's count is
`checks/census-2026-12-12.tsv`. `ruling_violation` 0; `permanence_candidate` 52, which is G's own rebuild to
the row (the one figure a checker could not reach); `asterisk_unreviewed` 181; `type_default_unclassified` 84;
`anilist_resolve_debt` 17. The class `type_source_disagreement` reads 2 where C counted 525 rows on which AFL
and AFG differ: what the class counts is read in wave 4, with the census fixes.

**Lovable, read in my Chrome (call 11), read-only; I was signed in to both.** (Two later reads are at the end of this list.)
- Lovable's project `mangaMapper` syncs `main`: every commit of today is in its chat as "Pushed from GitHub",
  each "Build unsuccessful", "Preview is out of date". It shows as Published, on Lovable's free plan
- Its Supabase view reads "Connected", to the project `mangamapper`, with links to its edge functions and
  secrets, and a Disconnect button
- Supabase's own GitHub integration is not connected ("Connect GitHub" is offered); no Vercel integration
- The five functions each read "Updated 2 days ago", with 205 to 212 deployments (45 for discovery). The last
  commit that changed a bundle is `cb83c749`, 2026-12-10 23:56; 45 commits reached `main` after it and none
  moved the functions. So they deploy when a pushed commit changes a bundle, and not otherwise
- The Supabase organization is on the Pro plan
- What this settles: nothing else is connected that could deploy, and Lovable is connected to exactly this
  project and this branch. Lovable is the deployer, by elimination and by its own connection; no page says
  "deployed by". The proof that closes it is RM43's own order: our route first, then Lovable disconnected,
  then a bundle change that deploys only by our route
- The Lovable copy is not live: `mangamapper.lovable.app`, the project's only address (no custom domain is
  connected), answers 404 "Project not found" (read 2026-12-12 21:28). Lovable's dashboard still labels the
  project Published; the session did not press Publish to look for an unpublish, since it could not tell
  from the page that the press would only open a menu. I looked myself the same evening: the address is not
  live and the unpublish button is greyed out. Nothing to do
- The Supabase command on sean-m1 is signed in and linked to the project: `supabase functions list` answers.
  All five functions carry one update time, 2026-12-11 07:56:57 UTC, 21 seconds after `cb83c749` was
  committed (the push of 2026-12-08 was followed in 18). Our own deploy route needs no new sign-in

## What the session fixes in wave 4 without a ruling each

Each is decided by a rule the project already has. All go through the gate; a lib change rebuilds every
bundle (`P3`). None starts before my answers above.

1. The MangaUpdates cron passes the series id, so `N35` holds (`P20`)
2. An AFG volume boundary is saved under its own source, and the Wikipedia backfill leaves it
3. Every fetch gets a timeout and a capped retry; a 429 is a wait, never "no data"; `maxlag` on Wikipedia
4. The roster's dry run writes nothing: the eleven entries and the healer's delete (RM67, widened)
5. `relations` rewrites its table inside one transaction
6. The census reads its kinds map; the class that cannot fire goes; the three narrow checks read what their
   names say; a class counts flags by kind and age
7. The run log names each cron by its own source
8. The detail page's rank counts public series only
9. The 11 `parity` rows are healed, dry run first
10. The state doc's flag count; the comment that says the cron writes the ruled value

## To the roadmap

- The full scan (question 8, wave 5), after the rulings
- Provenance for `series`' columns; our own hosting of covers; a read of the live policies and grants
- The other 14 name clashes; the kit's ids for the ledger and the rulings
- The 181 unsigned annotations and the 53 lock candidates, once call 6 says what a lock is
- The old `.env` in history; the `lovable-legacy` branch; the package's template name
- konomi's two gaps, in a konomi session

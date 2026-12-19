# Batch 26: research protocol (pinned for the batch, R31)

RM89's first pass (`docs/PLAN.md` RM89; Sean's go, 2026-12-16): the lists the readings of RM78 step 3 sent to
research. Each is one episode's sentence of chapters with one question a reader of our own words could not answer.
The vocabulary and the traps live in `.claude/agents/research-agent.md`; this file pins the task, the output and
what differs. Where the two disagree on the OUTPUT, this file wins for batch 26.

## The task

Your context file holds one series and its asks. Each ask has:

- `question`: what the reader could not settle, as it was written
- `reader_remark`: the reader's own note on why
- `stored`: the list as stored today: the episode, its `sentence` (the chapters we say it adapts), the stored
  `start` and `end`, the `notes` on that episode, the positions `before` and `after`, and `partners` (other
  episodes whose sentences name the same chapters)

Answer each ask from sources: which chapters does this episode adapt, and how much of each. Our stored sentence,
our START and END, our notes and our neighbors' sentences are all OUR words; any of them may be the error. Deliver
what the pages prove: the sentence standing as stored, a corrected sentence, or a repair of a neighbor or of START
and END, with old and new. Never "make the stored value fit".

The question names the fork a reader saw. It is not a premise: a third answer the pages prove is the answer.

## What a row means (the product reads it as: after this episode, has the viewer seen this chapter?)

The extents, the words that set them and the shape of a reading are in
`docs/restructure/2026-12-16-rm78-step3/checks/READING-BRIEF-second.md`: read its sections "The shape of a
reading" and "What to do" in full. Two rulings made since replace what that brief says:

- **Size decides, wherever the piece comes from** (Sean, 2026-12-16): a piece taken from elsewhere in the source
  that is more than a scene (over five pages of that chapter, or the words say a half, most, the bulk, the
  remainder) is `partially_adapted`; a scene-sized piece, or one whose size nothing tells, is a `moved_scene`; the
  whole chapter is `whole`.
- **A note stored on another episode that names this episode counts here** as this list's own note for that
  chapter.

That brief forbids the web and tells its reader to send doubt to research. You ARE the research: you read the
web, and where the brief says `needs_research` you answer `could_not_settle`.

## Sources (R3)

- A settled answer cites two or more INDEPENDENT sources, each with its URL and the words it shows, quoted. Two
  pages that copy one another are one source. A fan wiki's per-episode field and the same wiki's chapter page are
  one lineage.
- What can state this kind of fact: the episode's own credits or the licensor's synopsis, a chapter-by-chapter
  summary read against an episode summary (name the scene and the chapter it is in), a publisher's contents page,
  a wiki's adaptation field. Forums are leads to verify, never sources.
- Where only one lineage exists, the answer is `settled` at `confidence: medium` only if you matched the
  episode's events to the chapters' events yourself from two different kinds of page (an episode summary and a
  chapter summary); say so in `finding`. Otherwise `could_not_settle`.
- A robots file that closes a site to you (which files do, and what stays open beside them, is the bullets
  "Still a stop" and "A file that names only training crawlers" below; this line named every Anthropic agent until
  the tidy of 2026-12-17 and contradicted them) is a refusal for that site, recorded in `could_not_reach` and
  never read past. A 429 is a wait of a minute and
  the same request once more, the same way; a second one is "could not reach". A page that refuses is not tried
  another way.

## Output: one JSON file, at the path your task names

```json
{
  "series_id": "<as in the context>",
  "summary": "<two or three sentences: what was settled, what was not>",
  "lists": [
    {
      "episode": 13,
      "sentence": "<the stored sentence, character for character>",
      "question": "<the ask's question, character for character>",
      "answer": "settled | could_not_settle",
      "finding": "<what the sources show, in plain words, three sentences at most>",
      "confidence": "high | medium",
      "sources": [ { "url": "...", "quote": "<the words on the page>", "shows": "<what it proves>", "lineage": "<whose data this is>" } ],
      "sentence_after": "<the sentence as it should be stored; the stored one, character for character, if it stands>",
      "reading": { "episode": 13, "sentence": "<sentence_after, character for character>", "outcome": "rows", "rows": [ ... ], "left_out": [], "question": null, "remark": "<yours>" },
      "repairs": [ { "episode": 14, "field": "chapters_adapted | start_chapter | end_chapter", "old": "...", "new": "...", "why": "...", "sources": [ ... ] } ],
      "could_not_reach": [ { "before": "<the page you were on>", "refused": "<the page that refused>", "would_show": "..." } ],
      "for_sean": "<only when could_not_settle: what would settle it, and where a person could look>"
    }
  ],
  "flags_for_sean": []
}
```

- Every ask of the context is one entry of `lists`, in the context's order.
- `sentence_after` is written the way our stored sentences are: chapters and plain spans separated by commas, a
  parenthesis after a chapter for a part, pages or a scene (`157 (p.10-19), 158-159, 160 (first half)`). It says
  only what the sources prove.
- `reading` reads `sentence_after` into rows by the brief's rules and the two rulings above. A `could_not_settle`
  entry has `sentence_after`, `reading` and `confidence` null.
- `repairs` holds a change the finding forces on ANOTHER stored value: a neighbor's sentence, this episode's START
  or END. The episode's own sentence is never a repair; it is `sentence_after`.
- No continue points, no anchors, no type corrections in this batch. A wrong episode type you meet goes in
  `flags_for_sean`, one line.

## Before you finish

Hold each settled reading to its sentence with the repo's own check, from the repo's root:

`python3 -I scripts/ingest/research/batch26/hold.py <your verdict.json> <your context.json> <your scratch folder>`

It prints a line a list. Fix what it names, three rounds at most; the check holds a reading to its sentence and
does not know what is true, so never change a finding to make it pass.

## Your final message

Five to ten lines: asks settled and not; then one line an ask, the series as the title:
`ep N: stored "<sentence>" -> "<sentence_after>" | same | could not settle (<why, in six words>)`; then repairs
proposed, pages that refused, your tool-call count. No footer, no recommendation.

## Tightened after wave 1 (2026-12-16; binds waves 2 to 4)

Three verifiers on a second model read wave 1's seven verdicts and sent 29 points back
(`WAVE1-RECOVERY.md`, `verify/w1-*.md`). What they found, as rules:

- **`whole` needs a quote about the whole chapter.** Where no page sizes a chapter's share, `sentence_after` gives
  the part the pages show (a scene, named) and the reading follows the size ruling. A wiki's "chapters adapted"
  field lists chapters touched; it does not say each is adapted whole.
- **Except an episode's only chapter (2026-12-16, my call 45).** Where an episode adapts one chapter and no page
  sizes its share, the reading is `whole`, the reading brief's default, and its row says it is unsized;
  `sentence_after` still names only what the pages show.
- **A scene is placed in a chapter only on a quote about the CHAPTER.** An episode summary shows the episode. A
  part word in `sentence_after`, or in a repair's `new`, that rests only on an episode summary is struck.
- **A quote shows what is in it, never what is absent.** "No page places chapter N here" is not a finding and no
  repair rests on it. Say what is shown, and what is not established.
- **`finding` holds what pages show.** A guess at how our stored sentence came to be goes in `reading.remark`,
  marked as yours, or nowhere.
- **`confidence: high` needs two independent lineages that each state the chapters.** A wiki's pages in every
  language are one lineage; a review or a synopsis that names no chapter shows events only, and its `shows` says so.
  Anything less is `medium`, or `could_not_settle`.
- **Every source's `lineage` says whose data it is and how you read it** (the site's API, a plain fetch): a verifier
  may be refused where you were not, and a row that rests on such a page is then one lineage.
- **A numbering claim is an edition claim.** A verdict that says which of our two sides is off names the edition
  each side follows, with the page that numbers it.
- **A host's robots file is fetched first and alone, before any page of that host,** never in the same command as
  a page. A page that came down before its refusal was read is recorded in the verdict and nothing from it is used.
- **A repair's `why` says which ask forces it.** A neighbor's stored value the sources contradict, which no ask
  forces, is one line in `flags_for_sean` (which may hold that, beside a wrong episode type), not a repair.
- **The context's `rulings` are my standing rulings on this series** (from `docs/rulings.md`; in contexts made after
  wave 1). Read them before anything else. A question a ruling already answers (which numbering our stored positions
  follow, a chapter total, a typing) is answered by citing the ruling's id, and research goes to what it leaves open.
  Where a page contradicts a ruling, say so with the page in `flags_for_sean`; do not re-decide it. (Wave 1: Saint
  Seiya's numbering was researched and put to me though `V6` and `N22` had ruled it on the publisher's own pages.)
- **A verdict does not contradict itself:** a chapter named in one list's finding and denied in the next, a row
  called `whole` beside a remark that its last beat is another episode's.

## Where you may read when a page refuses (Sean, 2026-12-16; `docs/FINDINGS.md` call 40)

**The home of a site's standing since 2026-12-17 is `docs/read-from.md`** (RM96): one record a site, with what it serves, whether an agent may read it and how, the day that was read, its cap, and a closed door's day to look again.

**In force again on Sean's yes by name, 2026-12-16 16:00 UTC (call 40); the kit's check carries it since his merge at about 17:50 UTC (kit `b6655d0`).** The third
bullet below (the Internet Archive's copy of a page whose live host refused) was suspended at 12:20 UTC the same day,
when the kit's check on a brief refused the route against his standing rule S57. He ruled it open: S57 now has that one
route (kit `b6655d0`, landed by his own merge), and a wave's brief may name it from then on.
What an agent read from an archive before the suspension is named as an archive in its verdict; the eight lists that
rest on it get their second read on a different model before anything is ruled or applied.

**Every source read from an archive is labeled where it is cited:** the `url` is the archive's own address (its capture
date is in it), and `lineage` says "archive of <host>, captured <date>", so every list that rests on one is found by one
search. The archived copy and the live page are one lineage, never two.

**A source outside the usual set that settles a list a second time is put to Sean as a regular one** (his words,
2026-12-16). The session tallies, by host, what every settled list rested on after each wave (live and archive apart);
a host at two or more that is not yet in the agent definition's list is proposed to him with what it answered, and
joins the list on his yes.
**Twice is confirmation, not a wait** (my words, 2026-12-17: "not waiting for something to happen twice, but like if we
do something once in an effective way, we want to try to do it again … stress test it, try it in different situations
… we don't always have to wait for it in order to like, make a new data point"). A source, a method or a shape that
gave a reliable result once may be given its record at once, where its value is plain, and is then tried on other
lists to stress it; the tally above is the floor (at two it is always put to me), never the gate. What is weighed is
what a record costs against what it would save, never a count.

This section replaces, for batch 26, the sentence of the agent definitions that says a refused page is never read from
an archived copy. Everything else in their fetch rule stands.

- **Another source first, and widely.** A refusal is the start of a wider search, not its end: the publisher's and the
  licensor's own pages, a bookseller's or an e-book store's contents, a library or a national database, the wiki in
  another language, a chapter-by-chapter review, an episode guide that names chapters. Say in `finding` which kinds you
  tried.
- **A login, a payment or a credential is not worked past.** Record it in `could_not_reach` with the words "needs
  sign-in" and what the page would show; Sean may be able to open it.
- **An archived copy, in one case.** Where a public page's live host answers a challenge, a 403 or a country block, you
  may read the Internet Archive's copy of that page (`web.archive.org`, after its own robots file, read first and
  alone). The source's `lineage` says "archive of <host>, captured <date>", and it is the same lineage as the live page
  would be. Record the live refusal in `could_not_reach` all the same.
- **A page that is gone is not a refusal.** Where a live host answers 404 for a page it once served (a broadcaster's
  old episode page), or the host no longer exists, the Internet Archive's copy is a source like any other, after the
  live host's robots file where there is one: no rule of Sean's is in play, and his words of 2026-12-16 cover it
  ("this can sometimes be the only way info still exists"). It is labeled the same way, "archive of <host>, captured
  <date>", and its `lineage` adds "page gone" (hajime-no-ippo-the-fighting 102's NTV page, raised by its verifier).
- **A fan scan may be a source** (Sean, 2026-12-16, call 53; it replaces this section's first wording of the same day,
  which barred it). A fan's scan of the published pages is the chapter itself, and sometimes the only place a
  chapter's content can be read. The rules for it:
  - *After the others, never in place of them.* The publisher's and the licensor's own free pages first (a first
    chapter, a preview, a free-to-read run), then the fan-written sources. A scan is read where those leave the ask
    open, or to confirm what they say.
  - *The site's own rules stand.* Its robots file is read first and alone. A path it disallows is not read: MangaDex
    disallows its page endpoint (`/at-home/`) for every agent, so its pages are not read, though its chapter listing
    is. A robots file that closes the site ("Still a stop", below), a sign-in, a CAPTCHA or a challenge, a changed
    client name and a proxy are stops as everywhere in this protocol.
  - *Labeled.* The source's `lineage` begins "fan scan: <group or uploader>, <site>, read <date>", and its `shows`
    says which pages were read (the scan's own page numbers, never passed off as the printed volume's). A list
    that rests on a fan scan alone says so in `finding`, is `medium` at most, and carries a line in
    `flags_for_sean`: "fan scan only". Every such list is found by one search and gets a second check: another
    group's scan, an official page, or Sean by hand.
  - *The chapter is identified before it is read.* Scan groups number chapters their own way (by volume, by
    magazine issue, two chapters joined). The chapter is matched by its title or its events to the numbering our
    stored rows use, and the verdict says how it was matched.
  - *Calibrated.* Before a scan site settles an open list, the same site is read for one chapter of a list this
    catalog already holds at high confidence, and the verdict says whether it lined up.
  - *Read, never kept.* Events are described and pages cited. No page image goes into the repo or a verdict, no
    page's text is copied out beyond a line or two that identifies a scene, and the agent removes what it
    downloaded from its scratch folder before it finishes.
  - *A lead as well as a source.* What a scan shows (a title, a scene, a character's first page) is a search term
    for the other sources, and the verdict says what it led to.
  - *Three ways a page is read, in this order.* (1) An agent reads it, where the site's own rules allow. (2) Where
    they do not, or a sign-in or a challenge stands in the way, the agent stops and writes the page into
    `could_not_reach` with exactly which pages would settle the ask (often two or three: a chapter's first page, its
    last, the page of one scene); Sean opens them in his own browser, signing in or answering the challenge himself,
    and the session reads what he has open or the screenshots he saves to a folder outside the repo. Such a source's
    `lineage` says "read in Sean's browser, <site>, <date>" (and "fan scan: …" where it is one). No agent pages
    through a site behind a sign-in or a challenge that Sean cleared. (3) Where no page can be read at all, the
    chapters verified on either side bracket the gap (verified through 40 and from 43 on: the unread pair is 41 and
    42), and the verdict says the placement is an inference from its neighbors, never a reading.
  - *The citation outlives the link.* Scan sites go down and move. The source says what was seen (the chapter's
    title as shown, the scene, the scan's page number), by whom it was scanned where the site says, and the date
    read, so the fact stands when the address no longer answers; a dead link is re-found by those words, not
    dropped.
  - *No copy is kept* unless Sean says so for a page that is the only proof of a fact; then it is kept outside the
    repo, and the verdict says where.
  - *Which sites, from the survey of 2026-12-16 (`SCAN-SURVEY.md`) and Sean's word on it the same night.* An agent
    reads pages on **Weeb Central** (weebcentral.com, images on scans.lastation.us, official.lowee.us or hot.planeptune.us, the last surveyed 2026-12-17 when Kingdom's pages pointed at it; each host's
    robots file asks a crawl delay of 10 seconds, and 12 are kept between every two requests to any of them by every agent
    of a wave together: the wave shares one clock, `wcget.py` in this folder, and reaches those hosts through it
    alone, since 2026-12-17) and on **Gangan Online**. MangaDex's chapter
    listing is read (titles, numbers, groups), never its pages. The publishers' readers on the GigaViewer platform
    (Shonen Jump+, Comic Days, Sunday Webry, Comic Action, Tonari no Young Jump, Comic Zenon) are NOT read by an
    agent: their image hosts answer the robots check with "access denied", which Sean ruled a refusal, so their pages
    are his to open. So are MANGA Plus, Viz, K MANGA, ComicWalker and every site that asked a sign-in or a challenge.
    A site not in the survey is surveyed the same way (its robots file first and alone) before a page of it is read.
  - *A second reader site, since 2026-12-17 (`SCAN-SURVEY-2.md`).* **mangakatana.com** (images on i1.mangakatana.com) is
    readable by the same test: its robots file bars only `ia_archiver`, its image host's is empty. It numbers chapters
    by volume (`v{vol}c{ch}`), so a chapter is matched by its title before it is read. It was found for project-arms,
    which Weeb Central does not carry. One agent at a time, 8 seconds between requests, no shared tool yet: a second
    list read there gets `wcget.py` taught the host. fanfox, mangahere, mangatown and mangapill carry series but their
    pages are not agent-readable (listing only); kissmanga.in and mangasee123 are barred. Since the evening of 2026-12-17 mangakatana's image host has not answered: its record in `docs/read-from.md` reads "a chapter listing only" until it does, and the record is the word that stands.
  - *A reader hunt starts from the list we hold* (Sean, 2026-12-17: "leverage like what we already understand"):
    `docs/restructure/2026-12-14-rm73-sources/READERS.md`, the 65 reader sites of the everythingmoe index, each with
    its standing: MangaKatana, mangafreak.me, mangaread.org, readmanga.cc for pages; the raws raw1001.net and
    mangaraw4u.com; twbzmg.com (Chinese). Only when those lack the series is the web searched for more. Its call 10
    of 2026-12-14 adopted MangaDex as a reading copy on one page fetched; on 2026-12-16 its API host's robots file
    was read (`Disallow: /at-home/`) and its pages closed to agents: the later reading stands.
  - *The episode side has Japanese sources.* Personal recap blogs (あらすじ, 感想, ネタバレ on hatenablog, fc2, livedoor,
    ameblo) say what an episode shows scene by scene; they are found with quoted Japanese titles and the episode's
    number. Two that do not copy each other are two lineages. A live-thread digest is a lead. The Japanese search
    pages (Yahoo, Bing, DuckDuckGo) bar agents; filmarks, anikore and Yahoo Chiebukuro name Anthropic's agents.
  - *An agent-readable reader is looked for before a page goes on my run sheet.* A row on the sheet says up front
    whether an account alone opens the page or a paid plan is needed (Sean made four accounts on 2026-12-17 that
    opened nothing by themselves).
  - *An episode I am asked to watch comes with where it lives.* Every place found is named, a fan streaming site
    included (the everythingmoe list has them), and I pick where I watch; the list is not held to licensed services
    (my word, 2026-12-17: "even the metadata alone can be valuable for us"; ReLIFE's finale was not playing on
    Crunchyroll). An agent may read such a site's pages of words (titles, synopses, lengths) under the rules a
    reader site is read by; no agent plays a video. The row says in a line what to look for and in which minutes,
    with who is who for a series I do not know.
  - *A subtitle track may be a source for the episode side* (my word, 2026-12-17: "yes i think subtitles can be a
    good veriyfing source"; and the wider rule behind it: "we need to explore every atmosphere available to us …
    whether image, text, scan, video, audio, sub track anything we can … get creative and build sound strategy
    around it"). A timed track says what is said and when, so a line is matched to a page and cited by its minute.
    The order: official captions (a maker's free upload); a paid service only as its own terms allow, read first; a
    fan site's or an archive's subtitle file where it is served in the clear. The rules a fan scan is read by hold:
    the site's robots file stands, a challenge or a sign-in is the pause, the file is read and never kept, the
    source is labeled "subtitles: <official captions, fansub group or uploader>, <site>, <language>, read <date>",
    and a list resting on a fan track alone is capped at medium. Never: a stream's video fetched, copy protection
    or a player's obfuscation worked around, a disguised client. A track is calibrated before it is leaned on: two
    lines of it against a viewing of mine (kingdom season 1 episode 16: Sai Taku's line at 14:45, the legs line at
    16:36). What a track cannot say (a scene with no words, which cut it was timed to) is said in the finding.
    Where they are (`SUB-SURVEY-2.md`, 2026-12-17): subf2m.co (English and others, season packs; a slug is needed,
    its search is disallowed); `Ajatt-Tools/kitsunekko-mirror` on GitHub (Japanese, some with English; 3,670 TV
    folders, each with its AniList id), read through api.github.com and raw.githubusercontent.com or a clone;
    Subtitle Cat (the original-language file only: its other languages are machine translations). A third party's
    copy of an archive whose own site bars agents is another source, as a wiki's own new home is (my call 73,
    2026-12-17: yes); the barred site itself is still never reached. The streaming sites of the everythingmoe list
    give no track a plain script may read (`SUB-SURVEY-1.md`).
  - *Stills of a named window are the last rung* (my word, 2026-12-17, later: "if there is video that, we can
    access … it's to scan and understand it … not to repurpose any of it … if that's more complex, we don't need to
    do it, but if that's easy and saves us time, we should also consider it"). The ladder for the episode side,
    cheapest first: written sources; a subtitle track; my own viewing of a named window; stills. Stills are read
    only where a fan site serves the video's address in the clear and its host's robots file allows the path: a
    window the ask names (minutes, not an episode), at most 6 minutes and 60 stills a list, cut at low size, each
    read and deleted with the pieces they came from, labeled "stills: <site>, <minutes>, read <date>", capped at
    medium. This narrows the line above: what is never done is a whole episode fetched, a paid service's stream
    touched, copy protection or a player's obfuscation worked around, a disguised client. Not tried yet: the
    streaming survey records which sites would allow it.
  - *A new kind of source is surveyed, calibrated and labeled before it is leaned on*, whatever it is: an archive,
    a one-off database, another language, a message board, a track, a still. No kind is ruled out by habit.
  - *A cap, so a read stays a read.* No more than 40 page images a list, fetched one at a time, each read and then
    removed from the scratch folder before the next list. If a list needs more, the agent stops and says which
    pages would settle it. `wcget.py` counts it. A sweep that serves several lists of one series at once (the first
    story page of every chapter in a stretch, read together against the episodes' beats) is counted across those
    lists and its number is given in the brief: ranking-of-kings 11, 18, 19 and 20 had 80 between the four.
  - *The site was calibrated on 2026-12-17 (`SCAN-CALIBRATION.md`).* On two lists this catalog holds (attack-on-titan's
    finale, high; fairy-tail 155 and 156's page-10 split, medium) Weeb Central's chapter numbers and printed titles
    lined up. Its image numbers do not map to story pages one for one: a chapter that opens or closes a volume carries
    the volume's cover, contents, logo and copyright pages, and a two-page spread is one image. So a page in a
    sentence is the chapter's own story page, found from a printed folio on a page read, never the image's number,
    and the verdict says which folio fixed the count. A list still says how its own chapters were identified.
  - *A sentence says what the episode adapts; what it leaves out is a note's.* The coverage walk reads a stretch's
    words (`lib/coverage.ts#spanReadings`): "not in", "relocated" and the like read as the chapter NOT adapted. btooom
    12's "49 (to p.43: …; its closing flashback … is not in the episode)" read as 49 never adapted and was corrected
    the hour it was applied (2026-12-17). So a stretch carries the chapter's own pages and the scene adapted, the
    cut or unplaced part goes in the row's note, and a new sentence is read through `spanReadings` (each chapter's
    touch printed) before it is put to me.
  - *`whole` on a scan is earned by paging through.* A chapter's two ends and spot pages earn "from … through …"
    at most. Of the four chapters this trial first read at both ends and then read through, two were not whole
    (orange 21: its opening pages are another episode's; btooom 49: its closing flashback is not in the anime) and
    two were (we-never-learn 54 and 56). So a chapter the verdict newly calls whole is paged through, its pages
    counted apart from the 40 (at most five such chapters a list); a chapter stored as whole before the batch and
    not the question keeps its row with the note "as stored; pages N read, not paged through". Paging through shows
    what the chapter holds; that the episode shows all of it still rests on the episode's sources, and a page no
    summary places is "placed by no summary, none says cut", never "cut".
  - *A sweep before a hunt.* Where two or more neighboring lists of one series are open and no source gives a
    chapter's content, the first story page of every chapter in the stretch is read in one paced run and each
    chapter placed against the episodes' beats, before any single boundary is hunted page by page: three passes
    of page hunting on ranking-of-kings settled none of four lists (2026-12-16).
  - *The run sheet.* Every page an agent could not read and that would settle an ask goes into the list's
    `could_not_reach` as one entry a page: the address, "needs: Sean's browser", which page of the chapter (first,
    last, or the scene named), and the one thing to look for there. The session gathers those into `BY-HAND.md`.
- **Still a stop:** a robots file that bars every agent (`*`) from the page, or that names `Claude-User` (the
  name your requests carry, read back 2026-12-17) with a bar on it, or that says in its own words it bars
  assistants acting for a person (no page of that host, live or archived); any changed client name, any proxy,
  any answer to a CAPTCHA or a challenge. None of these is done on any instruction.
- **Before a host is opened on its robots file, every other reading of it is searched for by host name across the
  whole repo** (the surveys, verdicts, research notes, briefs): a challenge, a 403, a 502 or a script wall found there
  keeps it closed, and a wildcard (`Claude*`) names `Claude-User` too (seven hosts, 2026-12-17).
- **A file that names only training crawlers** (`ClaudeBot`, and the older `anthropic-ai` and `Claude-Web`, which
  Anthropic's own page no longer lists) bars gathering pages for training, which research is not (my call 87,
  2026-12-17, in my words: "we're just kind of looking for if they explicitly ban all robots, or … they don't
  want, you know, Claude user or whatever, you know, that makes sense to me"). The site's own channel for
  programs (an API, a dump) is read first. After it, you may read the pages one question needs, under your own
  name, at the pace the host's record gives (through the shared tool where the record says so); you never walk
  the site. A site whose own agreement sends programs to its API keeps its pages closed (MyAnimeList). Where its
  live host answers a challenge, a 403 or a country block, an archive's copy of the page may be read, labeled an
  archive (my calls 12 and 83; call 83, 2026-12-17, in my words: "we're not browsing the original source that
  says no Claude bot. We're browsing a secondary source that archived it and like we can like classify it as
  such"). Fandom is that case: its live pages answer a challenge. What three such files say, read whole:
  `docs/restructure/2026-12-17-rm96/ROBOTS.md`. The stop line read "names an Anthropic agent" until 2026-12-17,
  then "a token covering a person's own agent (`anthropic-ai`, `Claude-Web`, `Claude-User`)" until call 87 the
  same night.
- **A scheduled script of ours is not a lab's agent** (my call 84, 2026-12-17): a robots line addressed to
  Anthropic's agents governs those agents; our crons run under the project's own client name and follow a file's
  rules for every agent (`*`). If a site asks us to stop, it comes to me.

## Waves (P12: seven a wave; a wave that reads the web is never wider)

1. ranking-of-kings (7 asks), saint-seiya-knights-of-the-zodiac (4), project-arms (3), attack-on-titan (2),
   black-lagoon (2), golden-kamuy (2), kamisama-kiss (2)
2. kingdom (2), naruto-shippuden (2), a-certain-scientific-railgun, ajin-demi-human, beastars,
   blood-blockade-battlefront, btooom
3. fairy-tail, fist-of-the-blue-sky-regenesis, gantz, hajime-no-ippo-the-fighting, heavens-lost-property,
   inuyasha, orange
4. reborn, relife, shadows-house, to-love-ru, vampire-knight, we-never-learn-bokuben, world-trigger
5. the archive pass (2026-12-16, after call 40): the lists left `could_not_settle` because a fan wiki answered a
   challenge, read again with the Internet Archive's copy open: shadows-house, relife, heavens-lost-property,
   we-never-learn-bokuben; then to-love-ru, orange, vampire-knight, blood-blockade-battlefront. Beside it, the
   second read (verification) of the eight lists settled from an archive before the suspension.

Verdicts: `out/<series>.json`. Contexts are made fresh each session by `context.py` (its header has the three
lines) and live in the session's scratch folder.

## Verification (R23, R24)

`verdict-verifier`, on a different model than the author, in halves as verdicts land, over every verdict that
changes a sentence or proposes a repair: each cited quote fetched again and read against the claim, the reading
read against `sentence_after`. Reports: `verify/w<wave>-<series>.md`. Nothing is written to the database before
Sean rules, and a stored value changes only after he has seen its dry run.

# RM73: the sources, surveyed 2026-12-14

Status: surveyed and checked; no source is adopted or dropped yet. My calls are at the foot.

Ten gatherers read the sources' own pages on 2026-12-14, one question each (`reports/01` to `10`); a checker then
read fourteen of their claims fresh: 9 confirmed, 3 corrected, 1 refuted, 1 half unreadable. A claim below that
the checker read is marked (checked). Everything else rests on one gatherer's reading.

## What each kind of source is for

| The question | Best sources found | What it gives | Limits |
|---|---|---|---|
| Which chapters exist, with titles, pages and dates | Japan's Media Arts Database (open data) | Each magazine issue's contents: a chapter's title, page range, issue and cover date; which issues a volume collects (checked: Jump 1999 No. 43, NARUTO 「うずまきナルト!!」, pages 9 to 67) | Contents records stop in 2017 (Weekly Shonen Jump at 2017-07-31, chapter 872 of One Piece; checked); chapter numbers mostly missing, so matched by title and order; the date is the cover date |
| | Shonen Jump+ feeds (Shueisha, Japan) | A public feed for a series listing every chapter (checked: Naruto, 700 items) | Shueisha series only; whether every series has one is not checked |
| | VIZ's chapter pages | Chapters grouped by printed volume, no login (Naruto: 700 in 72) | Read by hand only: VIZ's terms forbid any robot or scraping without written consent (checked) |
| | Shogakukan's book pages | Each volume's chapter list, in the page source | Shogakukan only; Shueisha's and Kodansha's book pages refused the fetch |
| | Kodansha's K MANGA | A chapter's title, page count and its date on the service, no login (checked) | The date is the service's, not the original |
| What is on the page | Official readers (VIZ $3.99 a month, checked; MANGA Plus in its app, $1.99 and $4.99 in the US, checked on Apple's listing) | The pages themselves | Signed in, read by hand |
| | MangaKatana (a scan reader) | Complete runs of Naruto, One Piece, Bleach, Kenichi, Sket Dance, InuYasha; lists and page images load with no script | One site; about 60 reader domains closed in January 2026 and six others refused the fetch |
| | MangaDex | Complete for Kenichi and Cobra; an API with documented limits (checked) | Empty for Naruto, One Piece, Bleach in English; its image server refused |
| Which episode adapts which chapter | The per-series fan wikis | A chapter list for each episode | One lineage with the filler-guide chart, which copies them with errors; some fields rewritten with no reason given |
| | The One Piece wikis (English, French and Italian, Spanish, German) | Page ranges for each episode | They count pages differently; French and Italian are one source |
| | MangaUpdates | Where each anime starts, ends and skips, as free text; an open API (checked) | Series level; its policy forbids bulk copies and asks for credit (checked) |
| | Japanese Wikipedia | Anime-original episodes in bold; a source column for Detective Conan only | No chapters for the other series tested |
| A second, independent witness of what an episode holds | one-piece.com | A synopsis, air date and staff for 1,177 episodes, and each arc's chapter range | One Piece only |
| | Toei's lineup site, Netflix, Kitsu | Synopses for some episodes | Partial |
| | TV Tokyo | Synopses for Naruto Shippuden, Kenichi, Sket Dance, Bleach | Its robots file disallows `anthropic-ai` (checked): see my calls |
| When it aired | cal.syoboi.jp | Titles and air dates for every series tested | Its robots file disallows the API paths (checked) |
| Where fans flag a skip or a reorder | MyAnimeList's forums, AniList's forums, Stack Exchange, Japanese news articles | Per-episode threads that name skipped and reordered chapters | Leads to verify; MyAnimeList's agreement allows its content only through its API (checked) |

## What refused, and what getting in would take

| Source | What refused | What getting in takes | Worth |
|---|---|---|---|
| TV Tokyo | Its robots file names Anthropic's agent | My browser, on my go; or my ruling on archived copies | High: four big series |
| Reddit | Blocked the fetch | An approved API app on my account, or my browser | High: the episode threads' source comments |
| MyAnimeList forums | Its agreement: the API only | A free client ID on my account | High |
| The official readers | A sign-in; VIZ's terms forbid robots | An account or subscription, read beside me | High for disputed pages |
| Shueisha's and Kodansha's book pages | Blocked | My browser | Medium: official chapter lists by volume |
| cal.syoboi.jp | Robots file against the API; its home page challenged the checker | My ruling; my browser for the bots page | Medium: dates |
| Nicopedia, the Pixiv encyclopedia, Aniwota Wiki | Blocked | My browser | Unknown until read |
| Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, Shikimori | Blocked | My browser | Unknown until read |
| AniDB, Annict, TheTVDB, TMDB, MyAnimeList's data API | A key or an account | An account and a key each | Medium: episode data and ids |
| The terms pages of Fandom, AniList, Kitsu, Trakt, Anime-Planet | Blocked | My browser | Needed before leaning on them at scale |
| The German One Piece wiki | A login was reported on its episode pages; the checker read one freely the same day | Nothing today; watch it | High for page ranges |
| The National Diet Library's search | Too many requests | A slower retry | Low |

## Opened since the survey (2026-12-14)

- **MyAnimeList's API works:** a forum topic read back with my client ID (`docs/architecture.md` ▸ Access)
- **Annict's API works** with my token
- **Fandom offers an official database dump of every wiki**, every page or every page with its history, from the wiki's `Special:Statistics` page; the page refuses a script, so I download it in my browser. It would replace reading a wiki page by page and gives each field's edit history
- **The German One Piece wiki reads without a login** (the checker, the same day a gatherer reported a wall)

## Found on the way

- Three gatherers sent requests under a browser-style client name until the kit's hook stopped them. Every brief
  now names the plain client
- The survey's budget ran out before any service's terms were read in report 02
- Episode counts for One Piece disagree by database: 1,421, 1,169, 1,168, 891

## The second pass (2026-12-14, later)

`READERS.md`: 65 reader sites from the everythingmoe.com index, the reader-extension repositories, the index's
database section, and the Media Arts Database tested on three series. Its calls are numbered 6 to 10.

- **Fandom's dumps are downloaded for two wikis** (my yes: "yes do it"): Naruto (dated 2026-12-13; 57,087,622 and
  176,649,461 bytes) and One Piece (2026-08-29; 64,758,346 and 237,641,146 bytes), the current pages and the pages
  with history, four files in the ignored `.sources/fandom/`. The links were read in my Chrome from each wiki's
  `Special:Statistics`
- **Kenichi's dump (2024-03-21) cannot be fetched or asked for:** Amazon answers `InvalidObjectState` (the file is
  in its deep archive), and signed in as me the wiki's `Special:Statistics` shows no request control: Fandom gives
  it to a wiki's admins. A note to the admins is a last resort, on my word
- **Kenichi's wiki was read whole through its own API instead** (2026-12-14, the project's client name, a request
  a second, 103 calls): 2,202 pages with their text, and the edit history of its 50 episode pages (387 edits, the
  latest 2026-02-20), in the ignored `.sources/fandom/kenichi-api/`. What it holds: 595 chapter pages with titles
  and, on some, a volume; 50 episode pages with titles, air dates and arcs. **It does not say which chapters an
  episode adapts:** the episode pages have no chapter field and name no chapter in their text, and the chapter
  pages' "Corresponding episodes" field is empty on every page that has it. For Kenichi the wiki is a source of
  titles, not of the mapping
- **Fandom's robots file names `ClaudeBot`** and allows `/api.php` to every other agent: `READERS.md` ▸ "After my
  answers", my call 12
- **TV Tokyo's robots file also bars `ChatGPT-User`,** a user's own assistant, so the session does not read the
  site through my browser either. I read a page and paste it. thetv.jp, KADOKAWA's guide, prints the same kind of
  synopsis and its robots file allows every agent: not tested yet
- **cal.syoboi.jp's own page for programs** says to use the API and feeds and not to scrape the pages, one request
  at a time, a second apart, under a client name with a page that says who we are

## My calls

1. TV Tokyo's archived copies, read by agents in batch 25 before the wall was known: **ruled 2026-12-14** ("1 yes
   agree"): what was read stays, and no agent reads more
2. cal.syoboi.jp: **ruled 2026-12-14** ("for call 2 broadcast record okay sounds good"): its API, as its page for
   programs asks. Before the first run: a client name of our own and a public page saying who reads, its wording
   shown to me first
3. Accounts and keys: MyAnimeList's and Annict's are made. Nothing paid for now ("i want to avoid paying for now")
4. The Media Arts Database as the base for chapter lists: tested; `READERS.md`, call 9

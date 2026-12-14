I found one source worth adopting and one worth using as a cross-check. Nothing on the index gives which chapters each episode adapts. Notify.moe has a free API, no key needed, that gives every episode's Japanese title and air date, plus each show's Syoboi id. Yomoru gives, for each anime season, the chapter or volume where it ends, with a confidence label, and its method is close to mine. MangaBaka and Kuroiru both carry MangaUpdates' "anime" text word for word, and MangaBaka's own schema says that field is "MangaUpdates-sourced", so they count as one source with MangaUpdates, not new ones. Six sites refused me.

| site | per chapter | per episode | API or dump | what its terms say | verdict |
|---|---|---|---|---|---|
| MangaBaka | totals only (700 / 72); anime start/end text copied from MangaUpdates | none | open API (OpenAPI spec, no key used) plus daily full dumps, 309,502 series | data is CC BY-NC-SA 4.0, "For commercial use, see pricing"; "DO NOT scrape the website. Use the API or database download" | cross-check (a copy of MangaUpdates plus cross-ids) |
| Kuroiru | totals; `adapt` holds the same MangaUpdates text | count only (220) | per-MAL-id JSON API, which its robots.txt invites crawlers to use | terms say nothing on automated reading | nothing for me (a second copy of MangaUpdates) |
| Aniworks | chapter numbers 1–700, no titles; a chapter page is only a discussion | English, romaji and Japanese title, air date, synopsis | only a list API (OAuth); robots disallows `/api/` and every query URL | no scraping clause; data "compiled from publicly available sources" | cross-check for episode titles (looks like MAL data, unverified) |
| Kenmei | not seen: the site needs JavaScript | — | not found | robots allows all | unverified |
| MangaDB | English (VIZ) volumes with US dates and ISBNs, no chapters | — | none seen | "Do not: … copy the catalog in bulk with automated requests in a way that slows the site" | cross-check for English volume dates only |
| MyMangaIndex | counts only | — | robots disallows `/api/` | "Collecting or harvesting any information from the Service" is forbidden | nothing for me |
| konsumr | not read: robots disallows `/manga` and `/anime` | — | robots disallows `/api/` | "Use automated systems to access the Service without permission" is forbidden; its data comes from TMDB | nothing for me |
| Hoshika | refused (Cloudflare) | — | robots disallows `/api/` | — | unreached |
| Kurozora | refused (Anubis bot check) | — | — | robots: `search=yes,ai-train=no` | unreached |
| aniSearch | refused (423 Locked) | — | — | — | unreached |
| MediaLib | not seen | count and dates only | none; its ids are AniList ids | "personal, non-commercial transitory use"; robots asks a 10-second gap | nothing for me |
| Anime Wiki (anibase.net) | refused (Cloudflare) | — | — | — | unreached |
| SIMKL | refused (Cloudflare) | — | report 08 found its docs refused too | — | unreached |
| Notify.moe | no manga model | every episode's Japanese title and air start and end time | open REST API, no key; mappings to Syoboi, AniDB, TheTVDB, Kitsu, MAL, AniList | "HTML scraping of content is not allowed as we have a public API … Please use the API instead" | worth adopting (episode titles and dates, the Syoboi link) |
| AnimeOshi | — | per-episode ratings (from its about page) | robots disallows `/api` | forbids "data mining, robots, or similar data gathering"; I read no title page | nothing for me |
| NovelList | novels and manhwa (a ruled-out kind) | — | — | — | nothing for me |
| Yomoru (wiki section) | for each season: where it ends (volume and chapter), the chapter to read next, skipped chapters, a confidence label | the episode where each season ends | none; WordPress-free, robots allows all | no terms page found | cross-check for season end points |
| Where Does The Anime Leave Off (wiki section) | a prose start point for each series ("Volume 18, Chapter 68") | — | WordPress REST search answered | robots allows all | cross-check, weak (Boruto entry last updated May 2024) |
| AnimeChrono (wiki section) | none (0 "chapter" words on the Naruto page) | canon and filler episode ranges in prose | robots disallows `/api` | — | cross-check for filler ranges |
| anica.jp (schedule section) | — | episode number, relative number, air time, delays | REST API and MCP, account and token required | use is "generally permitted" with attribution; "Building a competing anime release calendar is not" | cross-check for current airings only |
| AnimeSchedule (schedule section) | — | schedule | API needs an account and an app | "do not use it to train AI"; commercial use needs their permission | nothing for me |
| LiveChart (schedule section) | refused (Cloudflare) | — | — | — | unreached |
| Otaku Calendar (schedule section) | English volume release dates by region | — | — | its robots.txt URL returns an error page | cross-check, volumes only |

The rest of the five sections are ruled-out kinds (novels, visual novels, music, characters, doujin, adult) or guides, blockers and image tools. Two checked examples: Absolute Territory is a costume database and Kakeizu is a family-tree library. weeklyanime.com answered 503 "DEPLOYMENT_PAUSED". The tools section is only three links (AdGuard, uBlock, a Wikipedia page). Every section page listed its entries as `data-link`, so I did not need the home page.

## What I found, site by site

**Notify.moe.** The API answered with no key.
- `https://notify.moe/api/episode/cy_qThKWgt` returned `"number":1,"title":{"romaji":"","english":"","japanese":"参上！うずまきナルト"},"airingDate":{"start":"2002-10-03T09:30:00Z",...}`.
- The Naruto record (`/api/anime/Pjip5Kmmg`) lists 220 episode ids and `{"service":"shoboi/anime","serviceId":"210"}`.
- Kenichi (`/api/anime/DnBacKimR`) has 50 episodes and Shoboi id 988.
- One small conflict, inside Notify itself: the Kenichi series record says it ends 2007-09-30, but its episode 50 is dated "Sat, 29 Sep 2007".
- The English and romaji episode titles were empty for Naruto episode 1.
- Its terms were last modified in 2017. Where its Japanese titles come from is unverified; they may be Syoboi's.

**Yomoru.** The closest to my product of anything here.
- Naruto: "S1 Season 1 Medium confidence 220 episodes … Anime ends at Ep 220 Original: Vol. 27 · Ch. 238 Continue from Ch. 239".
- It also says "Kakashi's backstory was skipped by the original TV series and adapted later in Shippuden episodes 119–120".
- Food Wars gives volumes only (S1 Vol. 8, S2 Vol. 14, S4 Vol. 31), all Medium confidence.
- Its methodology page: "Sites that copy the same upstream list count as one source", and when sources cannot be settled it says "Sources disagree" and gives no book.
- It has 956 series in its English sitemap, among them Naruto and Food Wars but not Kenichi or Sket Dance.
- It is run by one person with AI tools. It works by season, not by episode.

**MangaBaka.**
- The record behind `api.mangabaka.org/v1/source/my-anime-list/11` has `"anime": {"start": "Vol 1, Chap 1 (Naruto) / Vol 28, Chap 245 (Shippuden) Chap 239-244 adapted in EP 119-120", ...}`. That is the same text report 05 read on MangaUpdates.
- The dumps page says plainly: "anime_start … (MangaUpdates-sourced; may be null even when exists)".
- Its use is the cross-ids (AniList, MAL, MangaUpdates, Kitsu, Anime-Planet, ANN) and one daily download, not new mapping facts.
- Its CC BY-NC-SA licence matters if my catalog is ever commercial.

**Aniworks.**
- The Naruto anime page has titled episode links ("Episode 1: Enter: Naruto Uzumaki!").
- An episode page gives "Sanjou! Uzumaki Naruto 参上！うずまきナルト Aired Oct 3, 2002 · 24 min".
- The chapter side is bare numbers.
- Its Naruto id is 12, not a MAL id. I did not test Kenichi there.

**MangaDB.** It catalogs English volume releases. Its "series backbone" is the ANN Encyclopedia, and publisher catalogs (Kodansha USA, Yen Press, VIZ) add release data. A volume page has ISBNs and print and digital dates but no chapter contents.

## What I could not reach

Each of these refused on the first request and I did not try again:
- **Anime Wiki (anibase.net):** I came from `https://everythingmoe.com/section/database`. `https://anibase.net/robots.txt` refused with 403 and a Cloudflare challenge ("Just a moment...").
- **LiveChart:** I came from `https://everythingmoe.com/section/schedule`. `https://www.livechart.me/robots.txt` refused with 403 and a challenge page.
- **Hoshika:** I came from `https://hoshika.app/robots.txt`, which loaded. `https://hoshika.app/` refused with 403 ("Enable JavaScript and cookies to continue").
- **Kurozora:** I came from `https://kurozora.app/robots.txt`. `https://kurozora.app/` showed an Anubis proof-of-work check ("Making sure you're not a bot!").
- **SIMKL:** I came from `https://simkl.com/robots.txt`. `https://simkl.com/anime/` refused with 403 and a Cloudflare challenge.
- **aniSearch:** I came from `https://anisearch.com/robots.txt`. `https://www.anisearch.com/` answered 423 Locked: "proper identification given before the method can be applied".

Getting in would take me opening these pages in my own Chrome. Claude in Chrome reads a page that turned an agent away only after I say go (S17). Another way in would be a registered key; Simkl's client id is one, and whether Kurozora has an API was not checked. I made no account.

I chose not to read some pages:
- AnimeOshi's title pages, because its terms forbid robots.
- konsumr's title pages, because its robots.txt disallows them.
- animecountdown.com's title pages, because it is a Simkl site and Simkl had refused.

Also left open:
- Kenmei is unverified: the page is only a JavaScript shell.
- PanelsDesu's docs page rendered empty.

---

1. The answer: no site here gives which chapters each episode adapts. Notify.moe is worth adopting for episode titles, air dates and Syoboi ids. Yomoru is a cross-check for where each season ends. MangaBaka and Kuroiru only copy MangaUpdates.
2. Finding: Notify.moe's open API gives per-episode Japanese title and air time: `notify.moe/api/episode/cy_qThKWgt` returned `"japanese":"参上！うずまきナルト","airingDate":{"start":"2002-10-03T09:30:00Z"`. Its terms say "Please use the API instead".
3. Finding: Yomoru gives season end points with confidence labels and counts copied lists once: `yomoru.com/series/naruto/` says "Medium confidence … Anime ends at Ep 220 Original: Vol. 27 · Ch. 238". The method is on `/methodology/`.
4. Finding: MangaBaka's anime field is MangaUpdates' text. `mangabaka.org/developers/dumps` says "anime_start … (MangaUpdates-sourced …)"; Kuroiru's `adapt` field is the same string.
5. Not reached: anibase.net (from section/database to anibase.net/robots.txt, 403 Cloudflare) and LiveChart (from section/schedule to livechart.me/robots.txt, 403).
6. Not reached: Hoshika (from hoshika.app/robots.txt to hoshika.app/, 403), Kurozora (from kurozora.app/robots.txt to kurozora.app/, Anubis check) and SIMKL (from simkl.com/robots.txt to simkl.com/anime/, 403).
7. Not reached: aniSearch (from anisearch.com/robots.txt to www.anisearch.com/, 423 Locked). Getting in to any of the six takes me opening them in my browser, or a key; nothing was tried a second way.
8. Not read by choice: AnimeOshi (its terms), konsumr (its robots.txt), animecountdown (a Simkl site); Kenmei unverified (JavaScript only).
9. Tool calls: about 75 (131 fetches, logged in `scripts/fetchlog.tsv`).
10. Files: /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/20/claims.csv (87 claims), /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/20/sources.md, /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/20/pages/, /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/20/scripts/ (get.sh, text.py, inspect.py, claim.py, sources.py, fetchlog.tsv)
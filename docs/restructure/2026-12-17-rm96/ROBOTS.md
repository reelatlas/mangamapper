# What three robots files say for every program

Read 2026-12-17, 23:37 UTC, by a plain request for each site's robots address (the file a site publishes for
programs to read). These are the sites my scheduled pipeline reads, and the two my call 84 was about. The register's
records (`scripts/ingest/lib/read-from/`) point here.

## animefillerguide.com

- **Every program (`*`): allowed.** Its lines: `User-agent: *`, `Content-Signal: search=yes,ai-train=no,use=reference`, `Allow: /`.
- **A second group for every program** bars `/wp-admin/` only.
- **Under its heading "# Training crawlers"** it bars 32 names with `Disallow: /`; Anthropic's among them are `ClaudeBot`, `anthropic-ai` and `Claude-Web`.
- **Not named:** `Claude-User`, `Claude-SearchBot`.
- **Its content signals, in its own words:** "ai-train: training or fine-tuning AI models" is `no`; "ai-input" (a model reading a page in real time) carries no signal, which the file says "neither grants nor restricts".
- **What we do:** refresh-afg reads 25 pages a day under the project's own client name, at least 10 seconds apart. That is inside the group for every program.

## animefillerlist.com

- **One group, for every program (`*`):** `Crawl-delay: 10`, and Drupal's stock paths barred (`/admin/`, `/search/`, `/user/login/` and the like).
- **No agent is named,** Anthropic's or anyone's.
- **What we do:** refresh-afl reads up to 20 show pages an hour, 10 seconds apart (`HOST_DELAY_MS` in `scripts/ingest/lib/http.ts`). That is the delay the file asks for.

## myanimelist.net

- **Every program (`*`): allowed** but for twelve paths (`/admin/`, `/about`, `/clubs.php/*` and the like); the forum and the episode pages are not among them.
- **Under its heading "# Block crawlers used for AI/LLM training data collection"** it bars 47 names in one group with `Disallow: /`; Anthropic's among them are `anthropic-ai`, `ClaudeBot` and `Claude-Web`.
- **Not named:** `Claude-User`, `Claude-SearchBot`.
- **Its API host (`api.myanimelist.net`) serves no robots file** (404). Its API agreement is what governs a program there (`docs/restructure/2026-12-14-rm73-sources/SOURCES.md`).

## What Anthropic's own page says the names mean

Read the same day: support.claude.com, "Does Anthropic crawl data from the web, and how can site owners block the crawler?"

- **`ClaudeBot`:** "our training crawler".
- **`Claude-User`:** "When individuals ask questions to Claude, it may access websites using a `Claude-User` agent."
- **`Claude-SearchBot`:** "navigates the web to improve search result quality for users".
- **`anthropic-ai` and `Claude-Web` are not on the page.** Both sites above list them under a training heading.
- **The name a research agent's fetch carries,** read back the same day from a page that echoes it: `Claude-User (claude-code/2.1.351; +https://support.anthropic.com/)`.
- **The name the pipeline carries:** `mangaMapper/<version> (ingest; contact: …)` (`scripts/ingest/lib/request.ts`).

## What this does and does not settle

- **Settled:** all three files allow an ordinary program, so my call 84 (the pipeline goes on) is inside each file as written, not only inside my ruling.
- **Settled the same night, my call 87 (`docs/FINDINGS.md`):** a file that names only training crawlers does not stop a research agent; one that bars every agent, or names `Claude-User`, does.

## The closed records, read again after call 87

Read 2026-12-17, 23:54 to 23:58 UTC, a plain request for each robots address, two seconds apart: every host of the
27 records that stood at "barred by its robots file", but for two kinds. The 55 streaming hosts of
`streaming-barred` were left for their look-again day (they hold no track an agent can read), and the two
bookwalker hosts were not opened. The raw files are not kept; the reading is this table.

- **69 hosts read.** 35 name only training crawlers, 23 are a stop, 7 name no Anthropic agent, 4 gave no file. One stop, tvtropes.org, was first read as training crawlers only: its `Claude*` covers `Claude-User`.
- **A stop** is a file that bars every agent, names `Claude-User`, or bars automated tools in its own words.
- **"Training crawlers only" opens nothing by itself:** the site's own API comes first, a reader site still passes the fan-scan test, and a challenge or a sign-in is still the pause.
- **The records were brought level in the same change that set column 1 to the record each host sits in now:** a stop stays "barred by its robots file"; a host whose file names only training crawlers or no Anthropic agent is "not judged" until its pages are first read, unless another wall its record names keeps it closed.

| record | host | what its file says |
|---|---|---|
| anime-filler-guide | www.animefillerguide.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| anime-filler-guide | animefillerguide.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| myanimelist | myanimelist.net | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-naming-anthropic | atsu.moe | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | mangastash.org | training crawlers only (`claudebot`) |
| readers-naming-anthropic | webnex.cc | stop: names `Claude-User`, the whole site |
| readers-robots-closes-nothing | comico.moe | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-naming-anthropic | mangadot.net | stop: names `Claude-User`, the whole site |
| readers-refused | mangak.io | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | mangataro.org | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | nihonkuni.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | rawfree.me | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-naming-anthropic | reimanga.net | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | xcomic.me | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-closed-by-design | comix.ws | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | demonicscans.org | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | hachirumi.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-naming-anthropic | justmanga.cc | no file read (301) |
| readers-closed-by-design | klto9.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | mkissa.to | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-challenge | onisaga.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-naming-anthropic | toonkotsu.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-refused | toonz.to | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-nothing-of-ours | weloma.art | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-barred | comic.pixiv.net | names no Anthropic agent |
| readers-robots-closes-nothing | tcbonepiecechapters.com | names no Anthropic agent |
| readers-barred | cdn.onepiecechapters.com | no file read (521) |
| readers-robots-closes-nothing | mangabuddy.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-robots-closes-nothing | asuracomic.net | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| readers-barred | kissmanga.in | stop: names `Claude-User`, the whole site |
| readers-barred | mangasee123.com | stop: bars every agent |
| readers-barred | mangacloud.org | stop: bars every agent |
| readers-barred | mangaraw.org | stop: bars every agent |
| tv-tokyo | www.tv-tokyo.co.jp | training crawlers only (`anthropic-ai`) |
| japanese-search-and-review | search.yahoo.co.jp | stop on the paths it lists for `Claude-User` |
| japanese-search-and-review | www.bing.com | names no Anthropic agent |
| japanese-search-and-review | duckduckgo.com | names no Anthropic agent |
| japanese-reviews-robots-closes-nothing | filmarks.com | training crawlers only (`claudebot`) |
| japanese-search-and-review | www.anikore.jp | stop: names `Claude-User`, the whole site |
| japanese-reviews-robots-closes-nothing | detail.chiebukuro.yahoo.co.jp | training crawlers only (`claudebot`) |
| japanese-search-and-review | sakuhindb.com | stop: bars every agent |
| japanese-reviews-robots-closes-nothing | bibi-star.jp | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| subtitle-sites-barred | www.opensubtitles.org | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| subtitle-sites-barred | api.opensubtitles.com | no file read (403) |
| subtitle-sites-barred | subdl.com | names no Anthropic agent |
| subtitle-sites-barred | dl.subdl.com | stop: bars every agent |
| subtitle-sites-barred | api.subdl.com | stop: bars every agent |
| tumblr-transcripts | www.tumblr.com | training crawlers only (`anthropic-ai`, `claudebot`) |
| subtitle-sites-closed | kitsunekko.net | stop: bars every agent |
| subtitle-sites-closed | jimaku.cc | stop: bars every agent |
| animetosho | animetosho.org | names no Anthropic agent |
| sportskeeda | www.sportskeeda.com | stop: names `Claude-User`, the whole site |
| sportskeeda | sportskeeda.com | no file read (301) |
| github-pages | github.com | stop on the paths it lists for `Claude-User` |
| astronerdboy | anime.astronerdboy.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| eiga-com | anime.eiga.com | training crawlers only (`claudebot`) |
| baidu-baike | baike.baidu.com | stop: bars every agent |
| comic-vine | comicvine.gamespot.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| jump-j-books | j-books.shueisha.co.jp | stop: bars every agent |
| oshirukomoe-jugem | oshirukomoe.jugem.jp | stop: bars every agent |
| random-curiosity | randomc.net | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| tankobonbon | tankobonbon.com | stop: bars every agent |
| tv-tropes | tvtropes.org | stop: names `Claude*` with the assistants' agents (`ChatGPT-User`, `PerplexityBot`), the whole site |
| cbr | www.cbr.com | stop: its own words bar any automated tool, retrieval for an AI among them |
| imdb | www.imdb.com | stop: bars every agent |
| kodansha | www.kodansha.co.jp | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| tmdb | www.themoviedb.org | stop: names `Claude-User`, the whole site |
| tvmaze | www.tvmaze.com | training crawlers only (`anthropic-ai`, `claude-web`, `claudebot`) |
| kitsu-app | kitsu.app | names no Anthropic agent |

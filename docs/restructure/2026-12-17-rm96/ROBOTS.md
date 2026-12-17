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
- **Not settled here:** whether a research agent may read a page of a site whose file names only training crawlers. That is my call 87 (`docs/FINDINGS.md`).

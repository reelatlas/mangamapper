# RM73 sources, report 06: forums and fan communities

Gathered 2026-12-14 by one worker. Question: where do dedicated fans record or dispute which chapters an episode adapts, what an anime skipped or reordered, and where to continue reading, and can that be read systematically?

## The answer first

Fans do record episode-to-chapter maps, skips and reorders, and they do it in a few places that can be read by machine. The best are **MyAnimeList forum threads** titled like "List of chapters adapted" or "S3-Chapters Adapted": hand-made, per-episode lists that name skipped chapters and reorders. Their terms allow them to be read only through MAL's API, which needs a client ID. **AniList forum threads** carry the same kind of content, and AniList's public GraphQL search finds them with no login. **Anime & Manga Stack Exchange** holds a small number of carefully answered "which episodes correspond to which chapters" questions, with an open API and a CC BY-SA dump. **Japanese commercial explainers** (ABEMA Times "原作のどこまで") name cut chapters and reorders in prose. Japanese personal fan sites keep full 原作アニメ対応表 tables.

The rest is thin. 5ch per-series threads can be read, but in this sample a thread's map was an image link, and the other posts were about pacing. Reddit, the biggest venue in English, refused the fetch (403). Crunchyroll comments no longer exist. The ANN forum is behind a captcha.

Every venue here is a **lead to verify**, never a source of record. Posters correct each other in replies (MAL's Sakamoto Days thread is an example), and the lists are maintained by one person ("I will try to update this list each week").

---

## 1. Reddit: r/anime episode threads and their "Source Material Corner"

- **Name, URL, languages, activity:** r/anime, https://www.reddit.com/r/anime/, English. Activity today: unverified, since the site refused me.
- **What it holds, with examples:** Not read. The one candidate I found came through a web search, which listed the r/anime Paripi Koumei episode 8 thread on a third-party mirror (`lr.in.psf.lt/r/anime/comments/ut47jc/paripi_koumei_episode_8_discussion/i97ca1a`). The search tool's summary of it reads "Episode 7 --> Volume 3 Chapter 17, 18, 19, 20 beginning" and "Not adapted". That is a search snippet, not read on the page, and is **unverified**. I did not open the mirror, since it is a second route to a page that refused me.
- **Findability:** By the search snippet only (unverified), each episode thread has an AutoModerator "Source Material Corner" comment, and episode threads are posted by the bot `AutoLovepon` (it appears as the author in the search results).
- **Access:**
  - **The site:** `curl -A "claude-kit/1.0" https://www.reddit.com/r/anime/comments/ut47jc/paripi_koumei_episode_8_discussion/i97ca1a.json` returned **HTTP 403**, with the body "blocked by network security" and "blocked by mistake, file a ticket below".
  - **The Data API Wiki:** https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki also returned **HTTP 403**.
  - **The Data API Terms** (read on https://redditinc.com/policies/data-api-terms):
    - "Effective June 19, 2023. Last Revised July 20, 2026"
    - "If you are interested in using the Data APIs for commercial purposes, research in excess of rate limits, or for any use that is not expressly permitted under the Data API Terms, then you will need to enter into a separate agreement with Reddit."
    - No right "to use User Content for other purposes, such as for training a machine learning or AI model, without the express permission of rightsholders"
    - You may not "use or retain any User Content ... beyond your approved use case, and you must immediately delete any data not required for it"
    - You may not "circumvent or exceed limitations on calls and use of the Data APIs"
    - The page's footer links a "Responsible Builder Policy". I did not read the policy itself.
  - **From search snippets only (unverified):** self-service API keys ended on 2025-11-11 under that policy, and new apps now need manual approval. A vendor article claims new public API requests closed on 2026-10-31; that is also unverified.
  - **Archives:** Pushshift has been moderator-only since 2023 (search snippet, unverified). Arctic Shift (read on https://github.com/ArthurHeitmann/arctic_shift) says "Interact with the data through large dumps, an API or web interface" and "Making Reddit data accessible to researchers, moderators and everyone else." I did not use it to read Reddit content, since it would route around Reddit's refusal. Whether reading Reddit through it is allowed is a question for Sean.
- **Reliability:** Not assessed.
- **Verdict:** Unknown until reached. It is probably the largest English venue, and at best it would be a lead to verify.

## 2. Reddit: r/manga, series subreddits, "where do I start the manga" threads

- **Name, URL:** r/manga and series subreddits (for example r/Frieren, which appeared in a search result titled "Anime Season 1 Guide/FAQ").
- **Everything else:** Not read; the 403 above covers reddit.com. Nothing is confirmed.
- **Verdict:** Unknown until reached.

## 3. MyAnimeList forums and episode discussion boards

- **Name, URL, languages, activity:** https://myanimelist.net/forum/, English. Activity: the Sakamoto Days episode 3 thread has more than 100 posts, all dated Jan 20, 2025 (read on the page). MAL's nav shows "Fantasy Anime League Fall 2026", so the site is live.
- **What it holds:** User-made per-series maps, linked to the anime's own forum (the breadcrumb is "Top > Anime > <title> > <thread>"), plus disputes inside episode threads. Four examples:
  1. **Rurouni Kenshin (2023), skip and merge.** https://myanimelist.net/forum/?topicid=2104576, "List of chapters adapted (+breakdown of skipped/altered content)", Alexioos95, Jul 6, 2023. Quotes:
     - "This season adapted Chapters 01 to 57 (Volumes 01 to 07) , while skipping only Chapter 39"
     - "Episode 03: Chapters 03 (second half), 04, 05 (2 pages)"
     - "The entirety of the events about the police (Chapter 02) has been merged to take place on the same day as the events about Yahiko (Chapter 03)"
  2. **Kaguya-sama: Ultra Romantic, reorder.** https://myanimelist.net/forum/?topicid=2015003, "S3-Chapters Adapted", maltazar2, May 8, 2022. Quotes:
     - "Episode 1 : Chapters 95, 102 and 117 Episode 2 : Chapters 103, 93 and 94"
     - "Episode 6: Chapters 111, 113 and 114 (Chapter 112 has been skipped for now)"
     - "Episode 7 : Chapters 115, 116 and 118 (117 was adapted in E1)"
  3. **Sakamoto Days, a dispute corrected in replies.** https://myanimelist.net/forum/?topicid=2198527&show=100, "Sakamoto Days Episode 3 Discussion", Jan 20, 2025. Quotes:
     - aurora_yuuki: "they actually cut out chapter 2 and 3 from the manga"
     - The reply: "Episode 1 adapted the first chapter. Episode 2 adapted the second chapter right till the "Then I will Divorce You scene" and continued from the beginning of chapter 4 and ended with the 5th chapter. Episode 3 starts with chapter 6 till the end of chapter 8"
  4. **The Quintessential Quintuplets season 2.** https://myanimelist.net/forum/?topicid=1891050, "Adapted chapters for season 2". Quote: "Episode 1 Chapter 33 - Encounter at Hospital Visit Chapter 34 ... Chapter 35".
- **Findability:**
  - Episode threads follow a fixed title, "<Title> Episode N Discussion", and the page header carries an "Episode Information" link (read on the page).
  - Map threads use loose but recurring titles: "List of chapters adapted", "S3-Chapters Adapted", "Adapted chapters for season 2".
  - Web search finds them well (`myanimelist.net/forum/message/<id>?goto=topic`).
- **Access:**
  - **API:** MAL API v2 (read on https://myanimelist.net/apiconfig/references/api/v2) has `GET /forum/boards`, `GET /forum/topics` (with `q`, `subboard_id` and `limit` up to 100; for `sort`, "Currently, only "recent" can be set") and `GET /forum/topic/{topic_id}`. A client authenticates with "the X-MAL-CLIENT-ID request header". No rate limit is stated on that page.
  - **The API agreement** (read on https://myanimelist.net/static/apiagreement.html):
    - "you and Your Applications will not engage in any data scraping, web scraping, web harvesting, or other data extraction methods ... You agree that you and Your Applications will only obtain MyAnimeList Content directly through the API"
    - "MyAnimeList Content" includes "MyAnimeList end user information and posts"
    - "Your Commercial Applications" include "data analysis applications for commercial use"
  - **robots.txt** (https://myanimelist.net/robots.txt): under "# Block crawlers used for AI/LLM training data collection" it lists `ClaudeBot`, `anthropic-ai`, `GPTBot` and others.
  - **Login wall:** None for reading. A client ID needs a MAL account (unverified: I did not open the registration page).
- **Reliability:**
  - Posters are individual fans; a list is maintained weekly by one person.
  - Claims are corrected in replies (example 3).
  - Typical errors: scene-level cuts reported as whole-chapter cuts; part-chapters ("2 pages", "first half") that a chapter-number field cannot hold.
- **Verdict:** A lead to verify. It is the richest English venue reached, and a cross-check against a second source.

## 4. AniList forums and activity

- **Name, URL, languages, activity:** https://anilist.co/forum, English. Thread dates run from 2021 to 2025 (`createdAt` 1629716712 to 1742573368, read through the API).
- **What it holds, with examples** (all read through the GraphQL API):
  1. **Takagi-san, adapted manga chapters.** https://anilist.co/forum/thread/62258, "Adapted Manga Chapters". Quotes:
     - "__Episode 01:__ Eraser / Day Duty / Funny Face / One Hundred Yen (1, 6, 3, AD)"
     - "__AD__: means that the Segment is adapted from the Ashita wa Doyoubi Spin-Off Manga. __OG__: means Anime Original."
     - This shows reorder at the segment level and a spin-off as a source.
  2. **Douse, Koishite Shimaunda, where to continue.** https://anilist.co/forum/thread/80733, "Where to continue the manga where anime leaves off [Spoilers]". Quotes:
     - "Episode 11 covered chapters 21, 22 and part of 24 of the manga."
     - "Episode 12 (final) will cover chapters 23, rest of 24 (and possibly half of 25??)"
     - This one is a prediction, not an observation.
  3. **Black Clover, a continue point.** https://anilist.co/forum/thread/41168, "Filler/ Skipped Chapters". Quote: "I have recently started the manga of Black Clover, from Chapter 266, where the anime finished".
  4. **Kaguya-sama.** https://anilist.co/forum/thread/56366, "Kaguya-sama episodes and skipped manga chapters guide", 20 replies. I read only the opening post, which asks for the guide; the replies were not read.
- **Findability:**
  - Recurring titles: "Where to continue the manga", "Adapted Manga Chapters", "Skipped".
  - The API's `threads(search:)` works.
  - Each thread carries `mediaCategories`, which link it to AniList media entries; that is the key for joining it to a catalog.
- **Access:**
  - `POST https://graphql.anilist.co` worked with no auth. The response headers were `x-ratelimit-limit: 30` and `x-ratelimit-remaining: 29`.
  - The docs page https://docs.anilist.co/guide/rate-limiting **refused (HTTP 403)**, so AniList's written terms on automated reading are not confirmed.
- **Reliability:** Individual fans, few replies (0 to 20 in the sample), and predictions mixed with observations (example 2).
- **Verdict:** A lead to verify. It is the easiest venue to read by machine, joined to media ids.

## 5. Anime & Manga Stack Exchange

- **Name, URL, languages, activity:** https://anime.stackexchange.com/, English. Read through `api.stackexchange.com/2.3/info?site=anime`:
  - totals: `total_questions` 12733, `total_answers` 19748, `questions_per_minute` 0.00
  - newest questions: 2026-12-07 (two) and 2026-12-03
  - so it is low but alive.
- **What it holds, with examples** (read through the API):
  1. **Aria.** https://anime.stackexchange.com/questions/2249, answer https://anime.stackexchange.com/a/13468 (score 10, accepted). Quote: "I made this chart showing which manga chapters correspond to which anime episodes . It's ordered by manga chapter. At the bottom I included tables of manga-only chapters and anime-only episodes. Please let me know if you find any mistakes". The chart is an external link that I did not follow.
  2. **Soul Eater, where to continue.** https://anime.stackexchange.com/questions/2642, answer https://anime.stackexchange.com/a/2649. Quote: "start reading once they introduced the Spider Witch ... That is on chapter 23th, Daily Life".
  3. **GATE.** https://anime.stackexchange.com/questions/30391, answer https://anime.stackexchange.com/a/30396. Quotes: "the Manga skips over things that were in the books" and "stop watching at Episode 18".
  4. **Also found:** "Which media should I read to continue from where the Re:Zero anime left off?" (/questions/36563) and the Magi question /questions/34527.
- **Findability:** One tag per series (for example `aria`, `soul-eater`), and `search/advanced` with `title=` or `q=` works.
- **Access:**
  - The API needs no key for reading, with `quota_max` 300 (read in the response).
  - **Dump:** https://archive.org/details/stackexchange_20251231 (read):
    - "This community release is an unofficial replacement for the now-killed official archive.org release."
    - "This dump contains data up to and including 2025-12-31."
    - The size is 91.6G.
    - On watermarking, which began with the 2025-06-30 dump: "this does not appear to apply to the 2025-12-31 data dump"
  - Content is CC BY-SA (search snippet; the dump's LICENSE.txt was not read).
- **Reliability:** Answers are voted on and accepted, and authors invite corrections. They are few and old (question ids 2249, 2642), so they go stale as new seasons air.
- **Verdict:** A cross-check: careful and open, but sparse.

## 6. Anime News Network forums

- **Name, URL:** https://www.animenewsnetwork.com/bbs/phpBB2/, English.
- **Access:** It **refused** with HTTP 403 and "Security check ... you must fill in this captcha to access ANN". I did not retry.
- **Everything else:** Not read; nothing is confirmed.
- **Verdict:** Unknown until reached.

## 7. Crunchyroll comments

- **Name, URL:** https://www.crunchyroll.com/ episode pages, multilingual.
- **What it holds:** Nothing. Read on https://animecorner.me/crunchyroll-deletes-and-disables-comments-on-entire-platform-including-episodes-and-news-articles/:
  - "Crunchyroll has deleted and disabled comments across the entire platform, including episodes and news articles." (article dated July 8, 2024)
  - Crunchyroll's own statement: "hiding all existing user-generated content, including comments and reviews, across all our platforms and experiences."
- **Gap:** I did not check whether comments have come back since 2024.
- **Verdict:** Not worth reading.

## 8. Large fan blogs and episode-review sites (English)

- **Name, URL, activity:** Anime Corner, https://animecorner.me/, English. It runs a recurring seasonal piece, "<Season> <Year> Anime: Where to Continue With the Manga" (winter, summer and fall 2024 versions found by search).
- **What it holds:** The continue point only, per series. Read on https://animecorner.me/fall-2024-anime-where-to-continue-with-the-manga/ ("Written by Andrea Tran December 31, 2024."):
  - "Blue Lock Season 2": "Chapter 150"
  - "Dan Da Dan": "Chapter 35"
  - "Ranma ½": "Chapter 34"
  - The caveat on the page: "some entries might not perfectly align due to variations between the anime and manga versions."
- **Not found:** An English episode-review blog that lists chapters per episode. One search ("adapts chapters" review blog) turned up ANN's episode-review index, Beneath the Tangles, Sportskeeda and AV Club, and none of them lists chapters per episode in its summary. Those pages were not opened.
- **Findability:** A fixed title pattern each season.
- **Access:** Public HTML. Terms were not read.
- **Reliability:** One staff writer per piece and no stated method ("I've made every effort to ensure accuracy"). A sibling roundup, Sportskeeda's "where to start ... explained" pages (seen in search only), reads like content-farm writing.
- **Verdict:** A cross-check for the continue point only.

## 9. Japanese commercial explainers (ABEMA Times and similar)

- **Name, URL, languages, activity:** ABEMA Times, https://times.abema.tv/, Japanese. Its articles are titled "<作品>は原作漫画のどこまで" and are dated (the one read is from 2026/01/03).
- **What it holds:** Read on https://times.abema.tv/articles/-/10109542 (SPY×FAMILY):
  - **Coverage:** "第2クールは...原作コミックス7巻序盤の第38話までアニメ化"
  - **Reorder:** "2期第36話前半「バーリント・ラブ」はコミックス9巻第59話の内容で、2期第37話はコミックス9巻第58話の内容となっていて、アニメと原作で順番が前後するエピソードもありました。"
  - **Skip and continue point:** "第88話から読むことで、3期の続きのストーリーが無料で楽しめます" and "アニメ3期でカットされた第68話と第78話も読むことをオススメします"
  - **Other pages in the series** (search result only): a 呪術廻戦 page, https://times.abema.tv/articles/-/10003039, whose search summary says "第8巻途中の第63話まで" (not read on the page).
- **Findability:** A fixed title pattern, and search works.
- **Access:** Public HTML. Terms were not read.
- **Reliability:** A commercial writer on a streaming platform's site (the article links to ABEMA viewing). The reorder and skip claims were specific and checkable.
- **Verdict:** A lead to verify. It is strong on reorders and skips, but it is one source.

## 10. Japanese personal fan sites (原作アニメ対応表)

- **Name, URL:** A personal page on asahi-net, https://www.asahi-net.or.jp/~ty5s-kmr/com_an03.html, Japanese (Shift_JIS).
- **What it holds:** Read on the page, "原作アニメ対応表 うる星やつらTVシリーズ （原作11〜15巻）". It is a table with the columns 巻 / 話 / 原作タイトル / 初出 / 話数 / アニメタイトル. Rows:
  - "11 1 薬口害 56年45号 211 ..."
  - "11 4 買い食い大戦争 56年48号 69 買い食いするものよっといで"
  - "12 8 面堂兄妹 その1 ... 73 ザ・面堂兄妹(A)"
  - The rows show a heavy reorder (volume 11 chapter 1 is episode 211, chapter 4 is episode 69) and a chapter split across A and B parts.
- **Also seen:** Sibling pages com_an04 and com_an05 appeared in the search results.
- **Findability:** Search only. There is no index across series.
- **Access:** Static HTML.
- **Reliability:** A single hobbyist. Unknown.
- **Verdict:** A lead to verify. It is invaluable for old long-running series.

## 11. 5ch (and its archives)

- **Name, URL, languages, activity:** 5ch, now on the 5ch.io domain, Japanese.
  - `https://5ch.net/robots.txt` redirects to https://5ch.io/robots.txt, which has "User-agent: *" and no Disallow.
  - The board list at https://menu.5ch.io/bbsmenu.json names the boards アニメ (https://pug.5ch.io/anime/), 漫画 and 少年漫画.
  - Each board's `subject.txt` lists its live threads: 303 on アニメ. Today's series threads include "アオのハコ 13" and "【アニメ】 ワンピース Part229【ONE PIECE】".
- **What it holds:**
  1. **アオのハコ.** https://pug.5ch.io/test/read.cgi/anime/1796005234/, post 15 (2026/11/30). Quote: "アニメタイトル一覧と原作話数一覧表 / ※アニメ24話25話を原作77話が跨いでいる等の一部ズレ有り / https://i.imgur.com/eSmm8Oj.jpeg". This is a full map, but it is an image; the image was not opened.
  2. **ワンピース Part229.** https://pug.5ch.io/test/read.cgi/anime/1789302577/, 2026/09/18. Quote: "原作1話分進むから、だいぶテンポ良くなってるよな". This is pacing, not a mapping.
  3. **The same thread**, 2026/11/06. Quote: "クール分割制の原作1話=アニメ1話になっても / 正直まだまだペース遅い気はする". Again pacing.
- **Findability:**
  - Threads are titled "<作品名> <n>" or "Part n", in Shift_JIS.
  - A map appears early in a thread as a template post.
  - There is no search on the site itself (third-party search sites were not tried).
- **Access:**
  - `read.cgi` returned 200 as HTML in cp932.
  - Old threads drop off the board; archive access (kako logs) was not tested.
  - No terms page was read.
- **Reliability:** Anonymous posters with IDs. The ズレ note ("一部ズレ有り") shows care, but most talk is impressions.
- **Verdict:** A cross-check. Worth it only for the template map post, and that is often an image.

## 12. Togetter

- **Name, URL:** https://togetter.com/, Japanese.
- **Access:** https://togetter.com/robots.txt has "User-agent: *" with "Disallow: /search?" and "Disallow: /api/*". I fetched one /search page before I had read robots.txt; I discarded the result unread and have not used it.
- **What it holds:** Two web searches found no Togetter page that maps chapters to episodes. A search summary mentions a Togetter page about a director changing lines back toward the source; that page was not read.
- **Verdict:** Not worth reading for this purpose, on present evidence.

## 13. Japanese anime 感想 blogs

- **Sampled:**
  - https://plaza.rakuten.co.jp/ff14pippi/diary/202607220000/ ("【これ描いて死ね】3話感想")
  - https://vegcale.com/?p=4277 ("「無職転生Ⅲ」第3話感想・考察")
- **What they hold:** I searched both for 原作 followed by a 話 or 巻 number. Neither named a source chapter in that form; the second only says "原作ネタバレなし".
- **Verdict:** Not worth reading systematically. Two blogs is a tiny sample.

## 14. Aniwota summary sites and あにまん掲示板

- **Name, URL:** あにまん掲示板, https://bbs.animanch.com/, Japanese.
- **Access:** robots.txt (read) disallows `*search/`, `/archive*`, `/*?*`, and blocks `archive.org_bot` entirely.
- **What it holds:** Two web searches found no thread that maps chapters to episodes. Summary blogs (jin115 and others) appear in search only for 原作改変 controversies.
- **Verdict:** Not worth reading, on present evidence.

---

## What refused (S55)

| refused page | the page just before | what came back |
|---|---|---|
| https://www.reddit.com/r/anime/comments/ut47jc/paripi_koumei_episode_8_discussion/i97ca1a.json | web search results for "r/anime Source Material Corner" | HTTP 403, "blocked by network security" |
| https://support.reddithelp.com/hc/en-us/articles/16160319875092-Reddit-Data-API-Wiki | the reddit.com 403 above | HTTP 403 |
| https://docs.anilist.co/guide/rate-limiting | web search results for AniList forum threads | HTTP 403 |
| https://www.animenewsnetwork.com/bbs/phpBB2/ | https://archive.org/details/stackexchange_20251231 | HTTP 403 with a captcha ("Security check") |

What getting in would take:
- **Reddit:** an approved Reddit API app (Data API Terms), or Sean reading it in his browser, on his go.
- **AniList docs and the ANN forum:** Sean's browser, on his go.

## Not confirmed

- **Reddit, unverified throughout:** the content and format of the "Source Material Corner"; the activity of r/anime, r/manga and series subreddits; the Responsible Builder Policy's details and any 2026 cutoff; Pushshift's current status.
- **AniList:** its written rate limit and terms (only the `x-ratelimit-limit: 30` header was seen).
- **MAL:** the API's rate limits; whether a client ID needs an account; whether the forum endpoints return post bodies.
- **Stack Exchange:** the dump's LICENSE.txt; whether the official dump still needs a login.
- **Crunchyroll:** whether comments came back after 2024.
- **Pages linked from posts, not opened:** the Aria chart (SE), the 5ch imgur map, and the replies in AniList thread 56366.
- **Not reached at all:** Japanese 5ch archive (kako log) access; aniwota summary sites (あにまんch and others) as a source of maps.

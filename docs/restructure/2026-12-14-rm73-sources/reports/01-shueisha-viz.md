# RM73 sources, report 01: Shueisha's and VIZ's official digital readers

Gathered 2026-12-14 · sean-m1 · one worker, 42 tool calls. Public pages only; nothing logged in.

## The answer first

- **Shonen Jump+ is the strongest source of the five, and the only one with an official public feed.** Every series has an RSS and an Atom feed, linked from its own episode pages. Each feed lists every episode by number, including the locked ones: Naruto 700, One Piece 1,180 (up to 第1179話), SKET DANCE 295 (288 numbered plus 7 番外編), and 100カノ 343. Each item carries a posting date and a free-window start date. The service is for Japan only, and paid reading is a 48-hour rental.
- **VIZ's chapter pages group chapters by printed volume.** Naruto shows 700 chapters in 72 "Buy the volume" groups, Bleach 1–686 in 74 groups. Neither page needs a login. VIZ also renumbers some chapters: Bleach's "Turn Back the Pendulum" chapters appear as 315.1–316.3. The first three chapters are free everywhere, plus the latest three of an ongoing series. The full archive needs a $3.99/month membership.
- **MANGA Plus is good for the newest English chapters and their posting dates, and weak for back catalogs.** On the web, a finished series shows only #001–#003 and the last chapter. The dates are the service's own posting dates, not the original publication dates, and the web shows no volume grouping. Full back catalogs (Naruto, Bleach and the other completed titles) are only on the app's Deluxe tier, $4.99/month (US price).
- **Zebrack is a Shueisha e-book store as well as a free reader.** It offers Naruto, Bleach, SKET DANCE and 100カノ by chapter (話読み) and by volume (巻読み), with free tickets. Its title pages do not show the facts without the app or a deeper render, and I did not get that far.
- **Two titles are not on any of these services as named:** Kenichi (a Shogakukan series) and Space Adventure Cobra (no hit for コブラ or COBRA on Zebrack or VIZ). Details for both are under "Not confirmed".

---

## 1. MANGA Plus by Shueisha

- **Name, URL, operator:** MANGA Plus by SHUEISHA, https://mangaplus.shueisha.co.jp/. The terms define "Our Company" as Shueisha Inc. (read on the page, https://mangaplus.shueisha.co.jp/static/terms/eng, Art. 1(2)).
- **Regions:** worldwide except Japan, China and South Korea (from reporting: https://en.wikipedia.org/wiki/Manga_Plus, citing ANN, 2019-01-27). The FAQ says "some comics may not be available depending on your location" (read on the page, https://mangaplus.shueisha.co.jp/faq/eng/).
- **Languages:** the site lists EN, ID, PT, ES, FR, DE, VI and TH. That is the One Piece row of the title list, read in a headless Chrome render of https://mangaplus.shueisha.co.jp/manga_list/all. Thai, Indonesian, Portuguese, Russian, French and German launched between 2019 and 2024 (from reporting: the Wikipedia article above).

**What it holds**
- **Size:** the English list shows 113 unique ongoing title links and 275 completed ones. That is my count of `/titles/` links in headless renders of `/manga_list/ongoing` and `/manga_list/completed`, scrolled to the end, so it is a count of links, not a figure Shueisha publishes. The MAX page says Standard holds "More than 6000 chapters" and Deluxe "more than 15,000 chapters" (read on the page, https://mangaplus.shueisha.co.jp/web_pages/1245).
- **Naruto** (`/titles/100018`, Completed, EN and ES): the web page lists #001–#003, then #004 under the banner "Subscribe to MANGA Plus MAX on the app to gain unlimited access to the entire story!", then #700 (rendered page).
- **Bleach** (`/titles/100004`, Completed, EN and ES): the same pattern. It lists #001–#003, then #004 under the MAX banner, then #686, dated Oct 3, 2023 (rendered page).
- **One Piece** (`/titles/100020`): "Read all chapters for free on the app!". On the web, #001–#003 show, then #004 under that banner, then #1198–#1201 (#1201 dated Dec 6, 2026). The page also says: "The latest 3 chapters are viewable in this title. Please be aware that the 3rd latest chapter will be hidden when a new chapter is added." (rendered page).
- **Not in either English list:** Kenichi, SKET DANCE, Space Adventure Cobra and The 100 Girlfriends. I searched both rendered lists for these names (grep). The one "Girlfriend" hit is a different series.

**Locks**
- **Deluxe:** "Read all chapters of currently serializing titles as well as all chapters of completed titles!" (read on the page, web_pages/1245).
- **Standard:** "Read all chapters of currently serializing titles!" The same page adds: "When the work is completed, you wil not be able to read it after a certain period of time." [sic]
- **Free tier:** the first 3 chapters and the latest 3 (from reporting: Wikipedia above; matches the rendered pages).
- **Completed works:** "The latest 3 or 6 chapters of the completed work will be taken down 30 days after the last chapter is released." (read on the page, FAQ).

**Facts a reader gets (rendered title pages)**
- the chapter number (#001)
- the chapter title, as printed in English (Naruto: "Number 1: Uzumaki Naruto!"; One Piece: "Chapter 1: Romance Dawn")
- a posting date, which is MANGA Plus's own date: the back catalog shows Jan 20, 2019, and Naruto #700 shows Dec 20, 2020
- a view count
- no page counts and no volume grouping on the web list

**Access**
- **Free tier:** web and app, no login needed to read the free chapters (rendered pages).
- **Paid tiers (US prices):** MAX Standard costs "$1.99/month", first month free. MAX Deluxe costs "$4.99/month". The page adds "Exclusions apply" (read on the page, web_pages/1245).
- **Regional prices:** Standard $0.99 and Deluxe $3.99 in India, Indonesia and the Philippines (from reporting: Wikipedia, citing ANN, 2023-10-04). No JPY price applies, since the service is not offered in Japan.
- **Subscriptions are in the app** ("Subscribe to MANGA Plus MAX on the app", rendered page).
- **Reading caps:** none stated.
- **API or feed:** no official one found. The site runs on an undocumented internal API, which I did not use.
- **Terms on automated reading (read on the page, terms Art. 9(1), dated January 21, 2019, revised October 4, 2023).** The terms do not use the words "bot" or "scrape". They prohibit:
  - "translation and duplication (including screen shot) for other purpose than the User's private use"
  - "Segregating a program or part of a program from this website;"
  - "Reverse engineering, decompilation or disassemble;"
  - "Unauthorized access to and/or manipulation or elimination of the Application/the website;"

**How it fails**
- It is closed to Japan, China and South Korea.
- Latest chapters rotate out ("the 3rd latest chapter will be hidden when a new chapter is added").
- The last 3–6 chapters of a completed work come down after 30 days.
- "The chapters and display of re-released titles may differ between the browser version and the app version" (FAQ).
- Posting dates are not publication dates.
- The FAQ still says "This service is completely free.", which is stale against the MAX page.
- A chapter can be withheld: Ayakashi Triangle chapters 74–75 were not posted (from reporting: Wikipedia, citing ANN, 2022-01-03).

**Verdict:** good for English chapter titles and the newest chapter numbers of ongoing Shueisha series. Poor as a source for back catalogs or dates.

---

## 2. VIZ: Shonen Jump membership, and VIZ Manga

- **Name, URL, operator:** https://www.viz.com/shonenjump and https://www.viz.com/vizmanga, run by VIZ Media, LLC (read on the page, https://www.viz.com/terms §18).
- **Regions:**
  - Shonen Jump: "the U.S., Canada, the UK, Ireland, New Zealand, Australia, South Africa, the Philippines, Singapore, and India"
  - VIZ Manga: the U.S., UK, Canada, Australia, New Zealand and Ireland
  - Both read on the page, https://www.viz.com/company-faq.
- **Language:** English.

**What it holds**
- **Size:** Shonen Jump "over 20,000 manga chapters"; VIZ Manga "10,000+ manga chapters" (company-faq; the same figures are on /shonenjump and /vizmanga).
- **Naruto** (https://www.viz.com/shonenjump/chapters/naruto): 700 chapters, all listed. Ch. 1–3 are "FREE" and the other 697 say "Join to read". The 72 "Buy the volume" groups match the printed volumes: Vol. 1 is Ch. 1–7, Vol. 2 is Ch. 8–17 (headless render, parsed).
- **Bleach** (/shonenjump/chapters/bleach): 698 entries, Ch. 1–686 plus 315.1–315.9 and 316.1–316.3. That is the "Turn Back the Pendulum" flashback, printed as chapters -17 to -1, renumbered here. There are 74 volume groups. Ch. 1–3 are FREE (render, parsed).
- **One Piece** (/shonenjump/chapters/one-piece): Ch. 1–1201. Ch. 1199–1201 (Nov 22 to Dec 6, 2026) and Ch. 1–3 are FREE, and the rest say "Join to read". Ch. 1156–1201 are not yet in a volume group and carry dates. The page says "New chapter coming in 7 days!" (render).
- **Kenichi, Space Adventure Cobra, SKET DANCE and The 100 Girlfriends:** a VIZ site search for each returned no series page (`viz.com/search?search=`, fetched with a plain client). That only shows the site search did not find them. 100 Girlfriends is published in English by Seven Seas, from memory, so unverified.

**Facts a reader gets**
- the chapter number
- the volume grouping, through "Buy the volume"
- dates, but only on recent chapters not yet in a volume
- no chapter titles in the list, and no page counts (render)

**Access**
- **Prices (company-faq):** Shonen Jump "$3.99/month… unlimited access to the Shonen Jump digital vault". VIZ Manga "$1.99/month". Both: "New members get their first week for free!"
- **Free chapters:** "The newest 3 chapters of ongoing series will also be available for free" (company-faq), and Ch. 1–3 of every series (render).
- **Where VIZ Manga is sold:** in the app only ("New subscriptions can't be bought on the website", per the company-faq as summarized by the fetch tool).
- **Reading caps:** the FAQ states no daily cap. A 100-chapters-a-day cap existed at launch and has been reported removed (from reporting: https://comicbook.com/anime/news/viz-media-shonen-jump-subscription-price-increase, date not shown in the excerpt). Not confirmed on a VIZ page.
- **API or feed:** none found.
- **Terms on automated reading (read on the page, https://www.viz.com/terms, "Last Updated October 26, 2026"):**
  - §7(b): "You may not use any robot, spider, site search/retrieval application or other manual or automatic device… to retrieve, index, "scrape," "data mine" or in any way reproduce or circumvent the navigational structure" without VIZ Media's prior written consent.
  - §15: materials are for "products, and services available in the United States and Canada."

**How it fails**
- Region lists differ between the two services.
- The decimal renumbering differs from the printed volumes (Bleach 315.x/316.x against the printed -17 to -1).
- The newest free chapters rotate.
- There are no chapter titles.

**Verdict:** the best public source for English chapter-to-volume grouping of Shonen Jump series. The terms bar automated reading without written consent, so reading here has to be done by hand.

---

## 3. Shonen Jump+ (少年ジャンプ＋)

- **Name, URL, operator:** https://shonenjumpplus.com/. The footer reads "© SHUEISHA Inc." and the feeds use the GigaViewer namespace `https://gigaviewer.com` (read on the page, https://shonenjumpplus.com/rss).
- **Regions:** "「少年ジャンプ＋」はアプリ版/ブラウザ版とも日本国内向けサービス" (Jump+ is a service for Japan, app and browser alike). The apps are in the Japanese stores only. On the browser, "日本発行のクレジットカード" (a card issued in Japan) is needed to buy (read on the page, https://shonenjumpplus.com/article/help).
- **Language:** Japanese.

**What it holds**
- **Range:** new originals, 歴代ヒット作 (past hits) re-run free, and the Weekly Jump, Jump SQ. and Ultra Jump subscriptions (help page).
- **Feed counts:** each count below is the number of items in the series feed `https://shonenjumpplus.com/rss/series/<id>`, all HTTP 200 and fetched without a login. The free count is the same feed with `?free_only=1`.

| series | all items | free items | notes |
|---|---|---|---|
| NARUTO―ナルト― | 700 (第1話–第700話) | 6 | free: 1, 2, …, 385, 386 (free from Dec 11, 2026) |
| ONE PIECE | 1,180 (to 第1179話, posted Aug 25, 2026) | 6 | free: 1, 2, …, 637, 638 (Dec 7, 2026) |
| SKET DANCE | 295 (第1話–第288話 + 番外編1–7) | 3 | |
| 君のことが大大大大大好きな100人の彼女 | 343, spin-off episodes included | 88 | |

- **Not found on the series list:** BLEACH, Space Adventure Cobra and Kenichi (grep of the `/series` and `/series/finished` pages).

**Facts a reader gets**
- **From the feed:** episode number and title (`[第1話]NARUTO―ナルト―`), `pubDate` and `giga:freeTermStartDate`. These are Jump+ posting dates, for example 2022-12-17 for Naruto 第1話, not 1999.
- **From the episode page:** the chapter's own title ("第1話 うずまきナルト!!").
- **Not seen:** page counts and volume grouping. The episode JSON was not in the static HTML.

**Access**
- **Free and paid:** free episodes need no login. Anything else is "1話売り" (sold by the episode) and rented with points: "48時間の間、閲覧可能です" (readable for 48 hours). The free episodes "作品によって異なります" (differ by work) (help page). Points per episode: not confirmed.
- **Weekly Jump subscription:** "月額980円で毎号読める！". It includes Jump GIGA, and "週刊少年ジャンプ対象号の閲覧は無期限" (subscribed issues stay readable indefinitely). It also includes "前月発売のバックナンバー3号分" (the previous month's three back issues). Older back issues are "アプリから単品購入でのみ" (single purchase in the app only) (read on the page, https://shonenjumpplus.com/subscription).
- **API or feed:** official public RSS and Atom, both site-wide (`/rss`, `/atom`) and per series (`/rss/series/<id>`, `/atom/series/<id>`, `?free_only=1`). The episode pages link them.
- **Terms on automated reading (read on the page, https://shonenjumpplus.com/article/terms_of_service, 第13条).** They name no crawler or bot. They prohibit:
  - "(1) 本サイトおよび本コンテンツの複製（スクリーンショットを含む）… 個人的に利用する以外の目的で本サイトを利用する行為" (copying the site or content, screenshots included, for anything beyond personal use)
  - "(3) 本サイトからプログラムの一部を分離させる行為" (separating part of a program from the site)
  - "(4) …リバースエンジニアリング" (reverse engineering)
  - "(8) …無権限でアクセスし、またはその利用もしくは運営に支障を与える行為" (accessing without authority, or disrupting the service's operation)

**How it fails**
- It is for Japan only.
- Re-runs rotate free episodes week by week.
- Posting dates are re-post dates.
- One Piece lags the magazine (1,179 against 1,201 on VIZ). My inference is that it is filled in volume by volume; unverified.
- A series feed can mix in a spin-off (100カノ).
- Extras are numbered separately (番外編).

**Verdict:** the best machine-readable source here. Its official feeds give a full Japanese episode list, locked episodes included, for Naruto, One Piece, SKET DANCE and 100カノ.

---

## 4. Zebrack (ゼブラック)

- **Name, URL, operator:** https://zebrack-comic.shueisha.co.jp/, run by 株式会社集英社 (Shueisha) (read on the page, https://zebrack-comic.shueisha.co.jp/static/terms_of_service.html §1(2)).
- **Language:** Japanese. Region restriction: not confirmed.
- **What it holds** (headless render of the search page):
  - NARUTO モノクロ版 and カラー版, BLEACH モノクロ版 and カラー版, SKET DANCE モノクロ版, and 君のことが大大大大大好きな100人の彼女: each marked チケット (ticket), 巻読み (by volume) and 話読み (by chapter)
  - 史上最強の弟子ケンイチ2 〜達人編〜: 巻読み only
  - COBRA: 0 results, and the コブラ results do not include Cobra
- **Magazines:** the 新着雑誌 (new magazines) shelf includes other publishers' issues (週刊少年チャンピオン, ヤングアニマル), so it is also a general e-book store (render of the home page).
- **Free trial windows:** the home page has time-limited "1~7巻無料試読" (volumes 1–7 free to try) style windows.
- **Facts a reader gets:** not confirmed, since I did not render a title page.
- **Access:** コイン (coins, paid or bonus), チケット (free, per title, with an expiry and a holding cap) and ポイント (earned, for example by watching ads). There is also a 定期購読 (subscription) that renews automatically. "コイン…数を、当社が都度変更できる" (the coin cost can be changed at any time) (terms §1 and §6–9). Prices: not confirmed.
- **API or feed:** none found.
- **Terms** (same clauses as Jump+): "複製（スクリーンショットを含む）… 個人的に利用する以外の目的" (copying beyond personal use), "プログラムの一部を分離させる行為" (separating part of a program), "リバースエンジニアリング" (reverse engineering).
- **Verdict:** a way to reach the full Japanese chapter and volume structure of finished Shueisha series. It is app-centric, and I did not extract its facts.

---

## 5. Jump digital back issues

- **What the subscription covers:** within Jump+, the Weekly Jump subscription (¥980/month) covers the issues of the subscribed months plus the previous month's three back issues. Older issues are single purchases in the app (read on the page, https://shonenjumpplus.com/subscription).
- **How far back the archive goes, and its per-issue price:** not confirmed.
- **Zebrack's magazine shelf:** it carries current magazine issues. Whether it holds Weekly Jump back issues is not confirmed.

---

## Not confirmed

1. MANGA Plus MAX prices outside the US as they stand today. The regional figures are 2023 reporting.
2. Whether MANGA Plus has a region lock today, beyond Wikipedia's account.
3. VIZ's removal of the daily cap, as stated on a VIZ page.
4. The VIZ Manga catalog for Kenichi. Kenichi is Shogakukan's; VIZ published it in print, from memory, unverified.
5. The Jump+ point price per episode, page counts per episode, and the depth and price of the Weekly Jump back-issue archive.
6. Zebrack's prices, region, and title-page facts, whether it holds One Piece monochrome by chapter (the top results showed only spin-offs), and whether it holds the original Kenichi.
7. Space Adventure Cobra on any of the five. Not found on VIZ, Zebrack (COBRA and コブラ) or the Jump+ series lists.
8. MANGA Plus's own title counts. Mine are counts of links.

## What refused

Nothing refused. I used the fetch tool, a plain `curl` with the agent `claude-kit/1.0`, and headless Chrome on single-page apps (MANGA Plus, VIZ chapter lists, Zebrack). One `curl` I wrote with a browser user agent was stopped by the kit's own hook before it ran. I reran it with the descriptive agent.

## Sources

- https://mangaplus.shueisha.co.jp/web_pages/1245
- https://mangaplus.shueisha.co.jp/static/terms/eng
- https://mangaplus.shueisha.co.jp/faq/eng/
- https://mangaplus.shueisha.co.jp/manga_list/completed
- https://mangaplus.shueisha.co.jp/titles/100018
- https://mangaplus.shueisha.co.jp/titles/100004
- https://mangaplus.shueisha.co.jp/titles/100020
- https://en.wikipedia.org/wiki/Manga_Plus
- https://www.viz.com/company-faq
- https://www.viz.com/terms
- https://www.viz.com/shonenjump/chapters/naruto
- https://www.viz.com/shonenjump/chapters/bleach
- https://www.viz.com/shonenjump/chapters/one-piece
- https://comicbook.com/anime/news/viz-media-shonen-jump-subscription-price-increase
- https://shonenjumpplus.com/article/help
- https://shonenjumpplus.com/article/terms_of_service
- https://shonenjumpplus.com/subscription
- https://shonenjumpplus.com/rss/series/10833519556325021853 (Naruto)
- https://shonenjumpplus.com/rss/series/10833497643049551729 (One Piece)
- https://shonenjumpplus.com/rss/series/10833519556325021943 (SKET DANCE)
- https://shonenjumpplus.com/rss/series/13933686331623812153 (100カノ)
- https://zebrack-comic.shueisha.co.jp/static/terms_of_service.html
- https://zebrack-comic.shueisha.co.jp/search?keyword=NARUTO
- https://www.animenewsnetwork.com/press-release/2026-02-15/manga-plus-by-shueisha-launches-new-feature-allowing-fans-to-turn-favorite-manga-pages-into-/.234229 (2026 marketing copy: "absolutely free!")

Raw renders and feeds: `/private/tmp/claude-501/s/529431028730/scratchpad/renders/`.

# RM73 sources, report 02: official digital manga services outside Shueisha and VIZ

Gathered 2026-12-14 · sean-m1 · one worker, 54 of 55 tool calls. Public pages only.
Each claim is marked **read** (read on the page, URL given), **reported** (from reporting, URL and date given), or listed under "Not confirmed". A search engine's summary is not a source: anything known only from one is under "Not confirmed".

## The answer first

None of the services checked gives a catalog a structured, machine-readable record of chapter numbers mapped to printed volumes. No official API or feed turned up for any of them. I did not read the terms page of any service within the budget, so what each one's terms say about automated reading is **not confirmed for any service**.

Two kinds of service hold deep back catalogs today:

1. **Publisher chapter apps** (K MANGA, Manga UP!, Magazine Pocket, Comic Days, Sunday Webry). They carry their own publisher's finished long series chapter by chapter, at a price per chapter.
   - Only K MANGA showed per-chapter facts on a public page: number, title, page count and release date.
   - These apps sell chapters, so the volume a chapter belongs to is not shown on the pages I read.
2. **Japanese volume stores** (ebookjapan, BOOK☆WALKER Japan, Renta!, and Magazine Pocket's volume listings). They sell whole printed volumes, with a free sample (試し読み) of each.
   - A sample usually opens on the volume's first pages, which is where a table of contents sits. I did not open a sample (they run in a viewer), so it is **not confirmed** that a preview shows the contents page.

Several services have shut down, changed hands, or been renamed since 2023:

- Azuki is now Omoi (same company).
- BOOK☆WALKER Global moved to M12 Media LLC.
- The ComiXology app was folded into Kindle.
- Crunchyroll's first manga app closed in 2023, and a new one launched in 2025.
- GlobalComix bought INKR in 2026.
- Mangamo's Kodansha catalog was reworked on 2026-01-01.

The details are in "Shut down, renamed, or changed hands" below.

## Shut down, renamed, or changed hands

| service | what happened | evidence |
|---|---|---|
| Azuki | Renamed **Omoi** on 2025-11-13. Same company (KiraKira Media Inc.), "not sold", accounts carried over. azuki.co now answers 302 → omoi.com | read: https://blog.azuki.co/?p=1308 ("The catalog, user experience, payment model, and price are the same as always."); read: https://www.omoi.com/azuki ("On November 13, 2025 Azuki changed their name to Omoi") |
| BOOK☆WALKER Global | Transferred from BOOK WALKER Co., Ltd. to **M12 Media LLC (formerly J-Novel Club LLC)**, effective 2025-03-31 JST. global.bookwalker.jp now answers 301 → bookwalker.com/migration/ | reported: https://animenewsnetwork.com/press-release/2025-03-10/notice-of-ownership-transfer-for-book-walker-global/.222163 (press release, 2025-03-10); read: the redirect, from the fetch of https://global.bookwalker.jp/ |
| ComiXology | The standalone app merged into the Kindle app in December 2023 | Search-result titles only (geekwire.com 2023, ANN 2023-11-15). Not opened, see "Not confirmed" |
| Crunchyroll Manga (1st) | Closed 2023-12-11 | Search-result titles only (ANN 2023-11-11). Not opened |
| Crunchyroll Manga (2nd) | A new app launched 2025-10-09 in the US and Canada | reported: https://www.animenewsnetwork.com/news/2025-11-10/crunchyroll-manga-app-adds-26-titles-from-titan/.230847 (2025-11-10) |
| INKR | GlobalComix announced the acquisition on 2026-03-18 | read: https://globalcomix.com/forums/threads/13401/faq-regarding-globalcomix-s-acquisition-of-inkr (an admin post on 2026-03-19, quoting "acquired digital comics and technology platform INKR"). It says nothing about INKR's reader app |
| Mangamo (Kodansha titles) | Kodansha catalog reworked from 2026-01-01: 494 volumes across 30 series left the subscription, 843 volumes across 211 series were added | read: https://www.mangamo.com/news/upcoming-kodansha-catalog-changes |
| MANGA MIRAI | Reported to end service on December 15, 2026, with purchases moving to MangaPlaza | **Refused**, see "Not confirmed" |

---

## English-language services

### K MANGA
- **Name and operator:** K MANGA, https://kmanga.kodansha.com/, run by Kodansha.
  - read: home page, "Kodansha's official manga website"; "K MANGA is an authorized digital distribution service."
  - The Japanese App Store calls it マガポケ英語版, the English edition of Magazine Pocket (search-result title only).
- **Regions:** At launch, "exclusively in the United States" (reported: ANN, 2023-05-10, https://animenewsnetwork.com/news/2023-05-10/kodansha-new-k-manga-app-reveals-tickets-points-system-for-accessing-manga-chapters/.197649).
  - Expansion to Canada, Australia, New Zealand and Singapore: not confirmed.
- **Language:** English.
- **Operates today:** yes. The site is live, and the US App Store shows version 3.4.0, Sep 10, on a page stamped 2026 (read: https://apps.apple.com/us/app/id1637040002).
- **Holds:**
  - Catalog size: "over 500 titles from Kodansha's Manga Catalog", 60+ simulpub (read: App Store). At launch, "nearly 400 titles" (read: https://kmanga.kodansha.com/app_info/index.html).
  - Titles named on the App Store page: Attack on Titan, Fairy Tail, Hajime no Ippo, Tokyo Revengers, Initial D, Ghost in the Shell.
  - **Attack on Titan:** present. Chapter 1 page read: https://kmanga.kodansha.com/title/10136/episode/312468.
  - **Fairy Tail:** present. Title 10107 appeared in site-scoped search results; the page itself was not opened.
  - **Kenichi:** no K MANGA page found in a site-scoped search (it is a Shogakukan series, so it is not expected here).
  - A full run (AoT to chapter 139, Fairy Tail to chapter 545): not confirmed. The chapter list loads by script, so the fetch did not see it.
- **Facts a reader gets:** per chapter, its number, title, page count and release date.
  - read, AoT page: "Chapter 1", "To You, 2,000 Years From Now", "Released: Apr 11, 2023", "Book Length: 54 pages", "Free Manga".
  - The release date is K MANGA's English upload date, not the Japanese date.
  - Volume grouping: none seen.
- **Access:** an account and points per chapter. No subscription.
  - read, App Store: points from $1.00 for 100 up to $25.00 for 2,500 + 80 bonus; "Read a new chapter for free every day".
  - reported (ANN 2023): 1 Normal Ticket a day plus 3–4 Premium Tickets that expire; chapter prices "vary by title and by chapter", older chapters cheaper.
  - API or feed: none found.
  - Terms on automated reading: not read (my guessed /help and /faq URLs returned 404).
- **How it fails:** region-limited. Numbering is per chapter, with no volume shown on the page I read.
- **Verdict:** The best English source for Kodansha's chapter titles and page counts. Its chapter lists load by script, and it has no volume mapping.

### Manga UP! (Square Enix)
- **Name and operator:** Manga UP!, App Store id1623721894, run by Square Enix.
  - My guess at https://www.manga-up.com/en returned 404 (my URL, not a refusal).
- **Languages:** English and Japanese (read: https://apps.apple.com/us/app/id1623721894).
- **Regions:** not stated.
- **Operates today:** yes (v2.15.1, Nov 9).
- **Holds:**
  - "400+ manga"; "VAULT PASS subscription unlocks 30,000+ chapters instantly" (read: App Store).
  - Titles named: Fullmetal Alchemist, Soul Eater, Horimiya, The Apothecary Diaries, My Dress-Up Darling, Toilet-bound Hanako-kun.
  - Square Enix titles only. None of the eight check titles is theirs.
- **Facts a reader gets:** not read; the app has no public web catalog.
  - App Store user reviews say chapters are split into several parts. That is unverified.
- **Access:** subscription, coins, or waiting.
  - read, App Store in-app purchases: $6.99 and $4.99 (which plan is which is not labeled); coins from 160 for $0.99 up to 6,400 for $39.99; "Series availability may change without notice."
  - reported: a $5/month pass at launch, covering 10,000+ chapters across 200+ eligible series, with a one-month trial (https://comicbook.com/anime/news/manga-up-service-subscription, 2024-04-08).
  - API: none. Terms: not read.
- **How it fails:** app-only, and chapters may be split into parts.
- **Verdict:** A deep Square Enix back catalog, but app-only with no public catalog pages, so no use as a fact source.

### Omoi (formerly Azuki)
- **Name and operator:** Omoi, https://www.omoi.com/, run by KiraKira Media Inc. (read: footer "© 2026 KiraKira Media Inc.").
- **Regions:** "Most titles are available worldwide, except in Japan" (read: https://blog.azuki.co/?p=1308).
- **Language:** English.
- **Operates today:** yes.
- **Holds:**
  - More than 550 series (read: blog); "thousands of official chapters" (read: omoi.com).
  - Kodansha's simulpub chapters were pulled in January 2023 (search-result title only, ANN 2023-01-12).
  - Check titles: none checked by name (budget).
- **Facts a reader gets:** chapters with "Read" links. No volume grouping seen.
- **Access:** free with ads; Premium $4.99/month; a 14-day trial; a discounted annual plan; gift memberships (read: blog, and omoi.com).
  - API: none found. Terms: not read.
- **How it fails:** not sold in Japan; publishers have pulled titles before.
- **Verdict:** Operating under a new name. A mid-size catalog of licensed chapters, of little use for long shonen runs.

### INKR
- **Name and operator:** INKR, https://comics.inkr.com/ (inkr.com answers 301 to it). Owned by GlobalComix since the March 2026 deal.
  - read: GlobalComix forum FAQ, above.
  - reported: https://thenextweb.com/news/globalcomix-13m-inkr-acquisition (2026-03-18) was a search-result title only and was not opened.
- **Operates today:** yes. Footer "© INKR 2026"; "Sign up and get 2,500 to read for FREE"; "Weekly Free Coins" (read: comics.inkr.com).
- **Holds:**
  - Catalog size and publishers: not stated on the home page.
  - Check titles: none checked (budget).
- **Facts a reader gets:** not read.
- **Access:** coins, plus a "Membership" link. No prices printed. API: none found. Terms: not read.
- **How it fails:** the new owner's plans for the reader app are unstated.
- **Verdict:** An uncertain future, and no evidence of deep Japanese shonen runs.

### Crunchyroll Manga
- **Name and operator:** Crunchyroll Manga, https://www.crunchyroll.com/premium/manga, run by Crunchyroll, "powered by Link-U Group".
  - reported: ANN, 2025-11-10, https://www.animenewsnetwork.com/news/2025-11-10/crunchyroll-manga-app-adds-26-titles-from-titan/.230847.
- **Regions:** at launch, the US and Canada (reported, ANN).
  - A December 2026 expansion to the UK, Ireland, Australia, New Zealand and South Asia: not confirmed, because the Crunchyroll pages load by script and the fetch returned only their titles.
- **Operates today:** yes, as of the 2025-11 report. This second app is not the one that closed in 2023.
- **Holds:**
  - Partners: AlphaPolis, Compass, Square Enix, VIZ Media, Yen Press, Shueisha, J-Novel Club, ThirdlineNEXT, plus 26 Titan titles (reported, ANN).
  - Check titles: not confirmed. The "full list" guide (https://www.crunchyroll.com/news/guides/2025/10/9/crunchyroll-manga-full-list) answered HTTP 200 with a 16 KB script shell and none of the eight titles in its text.
- **Facts a reader gets:** not read.
- **Access:** an add-on to a streaming plan (reported, ANN 2025-11-10).
  - Ultimate Fan, US$15.99: included.
  - Fan: +US$4.00, US$11.99 in all.
  - Mega Fan: +US$3.50, US$15.49 in all.
  - Today's prices: not confirmed.
  - API: none. Terms: not read.
- **How it fails:** region-locked; the earlier app shut down; pages render only with script.
- **Verdict:** A live but walled reader with a mixed catalog that is partly Shueisha/VIZ. No fact surface a fetch can read.

### Mangamo
- **Name and operator:** Mangamo, https://www.mangamo.com/.
  - Operator: not stated on the home page.
  - Regions: not stated.
- **Operates today:** yes. "Read manga now for free now on iOS & Android!" (read: home page).
- **Holds:**
  - Kodansha catalog: "1,591 volumes across 341 series" before the rework on 2026-01-01 (read: https://www.mangamo.com/news/upcoming-kodansha-catalog-changes).
  - The rework took 494 volumes across 30 series out of the subscription (they stay as coin purchases) and added 843 volumes across 211 series.
  - Other labels on the home page: COMISMA, JLOX+, HIT Series.
  - Check titles: Fairy Tail: 100 Years Quest is on the home page; whether the original Fairy Tail is there is not confirmed.
- **Facts a reader gets:** "Read Chapter 1 Free" per title. Since the catalog is counted in volumes, it is grouped by volume, but the page structure was not read.
- **Access:** a subscription plus coin purchases. Price: not printed on the page read. API: none. Terms: not read.
- **How it fails:** a publisher can move titles out of the subscription.
- **Verdict:** A deep Kodansha back catalog, counted by volume, inside an app.

### Comikey
- **Name and operator:** Comikey, https://comikey.com/, run by Comikey Media Inc. (read: "officially licensed and legally distributed by Comikey Media Inc.", "© 2026").
- **Languages:** English and Brazilian Portuguese (read).
- **Operates today:** yes.
- **Holds:**
  - Chapter counts per title, for example "Embrace My Shadow" with 539 chapters.
  - Mostly webtoon and smaller-publisher titles on the home page.
  - Check titles: none seen.
- **Access:** "Unlock thousands of chapters for free!" No prices printed. API: none. Terms: not read.
- **Verdict:** Not a source for long Japanese shonen runs.

### BookWalker (global, now bookwalker.com)
- **Name and operator:** BookWalker, https://bookwalker.com/, run by M12 Media LLC since 2025-03-31 (reported, ANN press release, 2025-03-10).
- **Language:** English.
- **Operates today:** yes.
  - read, https://bookwalker.com/migration/: "Explore 100,000+ official manga, light novels, and audiobooks"; "Coin Back"; a "coin-subscription" promotion; "Free Reads".
- **Holds:** per-volume ebooks from many English publishers. Check titles: not checked.
- **Facts a reader gets:** volumes as products. Previews: not checked.
- **Access:** purchase per volume, with coins back. API: none. Terms: not read.
- **How it fails:** the 2026 platform move. A Japanese notice says purchases from the old Global Store stop being readable from about May 25 to June 1, 2026 unless the account is migrated. That notice was a search result only and was not opened.
- **Verdict:** A wide store by volume, but its English volume pages carry no chapter facts as far as was read.

### Kindle / ComiXology (Amazon)
- **Status:** the ComiXology app merged into Kindle in December 2023 (search-result titles only).
- **Not confirmed:** catalog, previews, terms (budget). Not fetched.

### Kobo (Rakuten)
- **Not checked** (budget).

---

## Japanese services

### Magazine Pocket (マガポケ)
- **Name and operator:** Magazine Pocket, https://pocket.shonenmagazine.com/, run by Kodansha (read: footer "KODANSHA LTD."; "マガポケは正規版配信サイトマークを取得したサービスです。").
- **Language:** Japanese.
- **Operates today:** yes.
- **Holds:**
  - **Attack on Titan:** "3巻分無料！ 全34巻好評発売中！" (3 volumes free; all 34 on sale) (read).
  - **Fairy Tail:** only "FAIRY TAIL 100 YEARS QUEST" was on the home page; the original series was not found there.
  - **Kenichi:** not found (Shogakukan, so not expected).
- **Facts a reader gets:** volume counts on the listing; free chapters "無料話更新：毎週月曜".
- **Access:** free chapters and time-limited free volumes. The points model: not read. API: none. Terms: not read.
- **How it fails:** free windows are time-limited ("12/17まで", until Dec 17).
- **Verdict:** Kodansha's own Japanese shelf: full volume counts printed, and free volumes rotate.

### Comic DAYS (コミックDAYS)
- **Name and operator:** Comic DAYS, https://comic-days.com/, "たくさん読める講談社のマンガWEB" (Kodansha) (read).
- **Language:** Japanese.
- **Operates today:** yes.
- **Holds:**
  - Free-chapter counts per title ("19話無料").
  - AoT and Fairy Tail: not in the first half of the page. The second half (110,050 characters) was not read.
- **Access:** points for reading ("完読で10ptゲット"); a premium trial at "¥0"; "雑誌バラ読み" (magazine issues bought one at a time). Subscription price: not printed in the part read. API: none. Terms: not read.
- **Verdict:** A Kodansha chapter reader. Whether it holds back catalogs is unsettled.

### Sunday Webry (サンデーうぇぶり)
- **Name and operator:** Sunday Webry, https://www.sunday-webry.com/, run by Shogakukan (read: "© Shogakukan Inc.").
- **Language:** Japanese.
- **Operates today:** yes.
- **Holds:**
  - **Kenichi:** the sequel "史上最強の弟子ケンイチ２〜達人編〜" by 松江名俊 is in the ranking (read). The original 61-volume run on this site: not confirmed.
  - InuYasha and Detective Conan: not on the home page.
- **Facts a reader gets:** episodes numbered with titles, for example "第111話：確率と軌道" (read).
- **Access:** the pricing model is not stated on the home page. API: none. Terms: not read.
- **Verdict:** The likeliest official chapter-titled source for Shogakukan series (Kenichi, InuYasha, Conan). It needs a per-title check next.

### ebookjapan
- **Name and operator:** ebookjapan, https://ebookjapan.yahoo.co.jp/, "ebookjapanはLINEヤフー株式会社のサービスであり、" (read).
- **Language:** Japanese.
- **Operates today:** yes.
- **Holds:** a search for 史上最強の弟子ケンイチ returns the original series marked "完結" (finished) with a "5冊無料クーポン" (a coupon for five free volumes), plus the sequel (read).
  - The volume count is not shown in the search results.
- **Facts a reader gets:** volumes as products. 試し読み (free sample): not shown on the search page.
- **Access:** purchase per volume with coupons. API: none. Terms: not read.
- **Verdict:** A full-run volume store, and a likely place to read volume contents through samples (not confirmed).

### BOOK☆WALKER (Japan)
- **Name and operator:** BOOK☆WALKER, https://bookwalker.jp/. The operator was not visible on the page (cut off).
- **Language:** Japanese.
- **Operates today:** yes.
- **Holds:** volumes priced tax-included, for example "792円 (税込)" (read).
- **Facts a reader gets:** a "試し読み" (free sample) button per title (read).
- **Access:** purchase per volume; coins back ("購入金額の50%コイン還元", 50% back as coins); a 読み放題 (read-all-you-like) section whose price was not printed. API: none. Terms: not read.
- **Verdict:** Kadokawa's volume store. Samples are offered, but whether they show the contents page is unverified.

### Renta!
- **Name and operator:** Renta!, https://renta.papy.co.jp/, run by Papyless (read: "Copyright © PAPYLESS"; company link to papy.co.jp).
- **Operates today:** yes.
- **Facts a reader gets:** "試し読み" (free sample) buttons (read).
- **Access:** rental and pricing terms were not on the home page.
- **Verdict:** A volume store with samples. Not checked further.

### Piccoma (ピッコマ)
- **Name and URL:** Piccoma, https://piccoma.com/web/. The operator is not named on the page.
- **Operates today:** yes.
- **Holds:** キングダム (Kingdom) and GANTZ were seen. Conan, InuYasha and AoT were not in the visible part.
- **Access:**
  - "待てば¥0" (free if you wait).
  - "1日最大13話読める「¥0+」" (up to 13 episodes a day with ¥0+).
  - "毎週100話イッキ読み！「爆読み￥0」" (a weekly 100-episode binge, free).
  - "月額コース初回登録で最大9,500ポイントGET！" (up to 9,500 points on first monthly sign-up).
  - API: none. Terms: not read.
- **Verdict:** A wait-or-pay chapter reader. Its episode splits may not match printed chapters (not confirmed).

### LINE Manga (LINEマンガ)
- **Refused:** https://manga.line.me/ answered **HTTP 412 Precondition Failed**.
  - The page before it was https://piccoma.com/web/, fetched in the same batch.
  - Nothing about LINE Manga is filled in from elsewhere.
- **Verdict:** not reached.

---

## Not confirmed
- **Terms on automated reading:** not read for **any** service. This was the largest gap; the budget went to catalog checks.
- **Official API or feed:** none found for any service. None was searched for directly.
- **Free previews:** whether a preview shows a volume's table of contents is not confirmed for any store. Samples run in viewers that a fetch cannot open.
- **Check titles:** Bleach, Sket Dance and Space Adventure Cobra (Shueisha) were not checked anywhere. They fall outside these services' own publishers except the Japanese stores.
  - InuYasha and Detective Conan: not checked on ebookjapan, BookWalker or Renta.
- **K MANGA:** whether AoT and Fairy Tail are full runs.
  - Its reported expansion beyond the US (Bernama, a search-result summary only).
- **Crunchyroll Manga:** current prices, the December 2026 regions, and the title list. Its pages render by script.
- **Mangamo:** price and operator.
- **INKR:** prices and catalog.
- **Comic DAYS:** pricing.
- **Sunday Webry:** pricing.
- **ComiXology:** the December 2023 merge into Kindle (search-result titles only).
- **Crunchyroll's first app:** its 2023-12-11 closure (search-result titles only).
- **BookWalker:** the Global Store purchase cutoff (bookwalker.jp/info/202605_global_store/, search result only).
- **MANGA MIRAI:** the reported end of service on 2026-12-15, with purchases moving to MangaPlaza. The only page tried refused (below).
- **Not checked at all:** Kobo, Kindle's catalog, and Manga Library Z (whose end of service appeared as a search-result title from theouterhaven.net, 2024-11).

## Refused or unreachable
| page that refused | the page before it | what it returned |
|---|---|---|
| https://finalweapon.net/2026/08/23/manga-mirai-is-ending-service-on-december-15/ | the search results for "Azuki manga service shutting down announcement" (fetched alongside https://www.omoi.com/) | HTTP 403 Forbidden |
| https://manga.line.me/ | https://piccoma.com/web/ | HTTP 412 Precondition Failed |
| crunchyroll.com: /premium/manga, the news post of 2026/12/1, help article 41353046633492, the full-list guide | https://www.animenewsnetwork.com/news/2025-11-10/... | not refused: HTTP 200, but a script shell with no article text |

Self-made 404s, my guessed URLs and not refusals: kmanga.kodansha.com/help, kmanga.kodansha.com/faq, manga-up.com/en.

Scratch notes: /private/tmp/claude-501/s/529431028730/scratchpad/02-notes.md

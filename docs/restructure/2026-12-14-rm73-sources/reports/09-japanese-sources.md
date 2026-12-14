# 09 · What Japanese-language sources offer that English ones do not

Gatherer report, 2026-12-14. Question: what do Japanese-language sites offer for an anime-episode to manga-chapter catalog that English ones do not? Read in Japanese; quotes kept. Budget 60 tool calls; about 55 used. Raw notes and downloads: `/private/tmp/claude-501/s/529431028730/scratchpad/jp/` (notes.md, dl/).

## Answer first

There are three findings. One is a real addition over English sources; two are useful but limited.

1. **The one thing the Japanese side has that English sources lack is the 文化庁 / 国立アートリサーチセンター メディア芸術データベース (MADB).** It is a public, government-run, freely reusable RDF database with a working SPARQL endpoint. It indexes **magazine issues down to each chapter**: the chapter number, its title, and its start and end pages in that issue. It also indexes each **単行本's 初出 issues**. This is an independent, primary-record source for "which chapter ran in which issue" and "which issues a volume collects". It says nothing about anime episodes. The anime half of MADB holds per-episode titles and staff, with no 原作 field.
2. **Japanese Wikipedia carries a per-episode 原作 column only for some series.** I read one on 名探偵コナン (`File.2 - 5（第1巻）`). The ONE PIECE, NARUTO 疾風伝, BLEACH, SKET DANCE and ケンイチ episode lists have no 原作 column. For most series ja.wikipedia states the per-season end at **volume and arc grain**, not chapter grain (`原作コミックス第3巻のUSJ襲撃事件編までがアニメ化された`). It also marks anime-original episodes in bold (`'''太字'''はアニメオリジナルストーリー`). That bold-means-original convention is a usable filler signal.
3. **The 「アニメの続きは何巻何話から」 article genre gives per-season 巻+話 boundaries.** ciatr, for example, gives `1巻1話～3巻21話`. It is affiliate-driven (`このページにはプロモーションが含まれています`) and uncited. Verdict: cross-check only.

The fan-encyclopedia layer refused plain fetches: ニコニコ大百科 (403 CloudFront), ピクシブ百科事典 (403 Cloudflare challenge) and アニヲタWiki (403 Cloudflare challenge). Its content is unread. The one Japanese per-episode, per-page source I could read (daddyjim.com/ja) looks like a derivative of the English One Piece Wiki, not an independent Japanese source. Its robots.txt also disallows ClaudeBot.

## Test matrix (what each reachable source printed)

| test | MADB | ja.wikipedia | ciatr (続き article) | daddyjim.com/ja | broadcaster (TV Tokyo / ザテレビジョン) |
|---|---|---|---|---|---|
| ヒロアカ 1期 end | n/a | `原作コミックス第3巻のUSJ襲撃事件編までがアニメ化された` (vol + arc) | `1期: 1巻1話～3巻21話` | not tested | not tested |
| ONE PIECE ep 425 | ep record has no 原作 field | row: `425‖監獄最強の男！毒人間・マゼラン登場‖菅良幸‖渡辺純央…`, no chapter | not tested | `原作漫画の第528話の2ページから15ページ、および第530話の5ページをアニメ化している` | thetv.jp: title + synopsis, `尾田栄一郎（原作）`, no chapter |
| ONE PIECE ep 504 | n/a | row: `504‖約束を果たすため それぞれの旅立ち！‖田中仁…`, no chapter | not tested | `本話は第1話の48ページから53ページ…と、第589話の7ページから19ページを合わせてアニメ化している` | not tested |
| NARUTO 疾風伝 ep 120 | n/a | row: `120‖340‖カカシ外伝 〜戦場のボーイズライフ〜後編…`, no chapter | not tested | n/a (One Piece only, as far as seen) | not tested |
| ケンイチ ep 40 | n/a | season only: `全50話で、原作のラグナレク編（単行本16巻まで）までが描かれた` | not found | n/a | TV Tokyo: `第四十撃「約束の地！ すべてはここから」 2007年7月21日放送`, no 原作 |
| SKET DANCE ep 19 | n/a | row: `第19話‖クラブルームと校長室で<br/>パニック・イン・髪を切る100の方法…‖8月11日`, no chapter | not found | n/a | not tested |
| ONE PIECE 第54巻 収録話 | `初出：「週刊少年ジャンプ」2008052,2009001,002,005～012`, issues, not chapter titles | no volume content list read | n/a | n/a | publisher page not reached |

## Entries

### 1. メディア芸術データベース (MADB), its SPARQL endpoint and its RDF dump

- **Name, URL, who runs it:** メディア芸術データベース, https://mediaarts-db.artmuseums.go.jp/. The SPARQL endpoint is https://mediag.bunka.go.jp/sparql. The dump is https://github.com/mediaarts-db/dataset. The README (read via raw.githubusercontent.com) says the project moved from 文化庁 to 独立行政法人国立美術館国立アートリサーチセンター: `メディア芸術データベースの事業が文化庁から独立行政法人国立美術館国立アートリサーチセンターに引き継がれました`. Data contributors named on a record: `国立国会図書館`, `京都国際マンガミュージアム`, `大阪府立中央図書館国際児童文学館`, `明治大学米沢嘉博記念図書館・現代マンガ図書館`.
- **What it states, and at what grain:** 30 record classes. These include `cm101 マンガ単行本`, `cm102 マンガ雑誌各号`, `cm106 マンガ雑誌掲載履歴` and `an201 アニメテレビ番組` (README).
  - Magazine issue, read by SPARQL: record `M616416` is 週刊少年ジャンプ, label `週刊少年ジャンプ 2012.0 17`, `datePublished 2012-04-09`, `dateReleased 2012-03-26`, `totalVolumeNumber 2163`, `numberOfPages 482`. It has one `hasPart` per item in the issue. The ONE PIECE part is `S1087589`: `genre マンガ作品`, `name ONE PIECE`, `alternativeHeadline 第661話 追剥の出る湖`, `pageStart 63.0`, `pageEnd 81.0`. Non-chapter items are typed separately (`genre 作品の情報`, e.g. `○○TIME` pp.10–11 `4色カラー`; `グラばこ` p.375). **Grain: per chapter, with its title and its pages in the issue.** This is the "which chapter ran in which issue" index, and it tells chapters apart from color pages and extras.
  - Volume: `M348072`, label `ONE PIECE 巻54`, `datePublished 2009-06-09`, `isbn 9784088746623`, `alternateName もう誰にも止められない`, `numberOfPages 215p`, `brand ジャンプ・コミックス`, `description 初出：「週刊少年ジャンプ」2008052,2009001,002,005～012`. **Grain: the issues a volume collects, not the chapter numbers or titles.** Joining this field to the issue records gives the chapter list (inference; not run).
  - Anime: `AnimationTVProgram` records, e.g. `ONE PIECE 60`, `episodeNumber 60`, `datePublished 2001-02-28`, episode title, staff (`[脚本]武上 純希 ／ …`), `source PERFECT DATA ON STAFF相当データ(APDM)`. **No 原作 or chapter field.**
- **Tests:** ONE PIECE 54 gave the 初出 issue list above, not 収録話 titles. ONE PIECE ep 425 and 504: the anime records carry no chapter. The other tests do not apply.
- **Coverage and age:** a name query for `コブラ` chapters returned one row: `●シバの鍵の秘密の巻`, issue dated `1982-06-07`, pp. 7–41. So 1980s Jump issues are in, but Cobra coverage looked thin (1 row with LIMIT 8). Possibly the name is stored differently; not settled. A 2015 report (current.ndl.go.jp/car/28164, seen only as a search summary) put magazine coverage at about 80,000 issues up to 2014-12. Not confirmed. Totals were not counted.
- **Lineage:** independent. It is built from library holdings records (NDL, the Kyoto museum, the Yonezawa library), not from fan wikis.
- **Access:** plain HTTP SPARQL works, JSON results. The website search page is a JS app (the `curl` of /search returned a 1,414-byte shell). The dump is JSON-LD and Turtle on GitHub, last pushed 2026-11-20. Rights, quoted from the README: `メディア芸術データベースデータセットは、自由な二次利用が可能です`, with non-binding requests (note any edits, keep the free-reuse notice, cite the dataset version). **Rate limit:** after 5 quick queries I got an empty reply, then `429`. Paced queries (5–6 s apart) then worked.
- **How it fails:** volumes give issues, not chapter numbers. Coverage after 2014 and for older series is uneven (not measured). No anime-to-manga link exists in it.
- **Verdict: mapping source for the chapter, issue and volume spine (dates, chapter titles, pages). Not a source for episode mapping.**

### 2. Japanese Wikipedia episode lists and anime articles

- **Name, URL, who runs it:** ja.wikipedia.org, Wikimedia, community-edited. Read via the API `action=parse&prop=wikitext`.
- **What it states, and at what grain:**
  - 名探偵コナンのアニメエピソード一覧: the header ends `…!!作画監督!!原作`. Rows: ep 1 `File.1（第1巻）`, ep 2 `File.2 - 5（第1巻）`, ep 3 `File.6 - 9（第1巻）`. **Per episode, File and volume.** The page has 341 `File` mentions. A search summary says later rows look like `File.84 - 86(第9巻)`; I did not read those rows myself.
  - ONE PIECEのアニメエピソード一覧: columns `放送日!!話数!!サブタイトル!!脚本!!（絵コンテ）演出!!作画監督!!美術`, **no 原作 column**. Legend: `'''太字'''はアニメオリジナルストーリー`. One footnote on ep 143: `一部原作のストーリーあり。`
  - NARUTO -ナルト- 疾風伝: columns `放送日!!話数!!通算話!!サブタイトル!!…!!収録`. 収録 here is the DVD, not the manga. No 原作 column. Legend: `サブタイトルが'''太字'''の回は、全編がアニメオリジナルストーリーの回。それ以外は原作ストーリーもしくは原作ストーリーとアニメオリジナルがミックスされた回。` End point: `第479話（通算第699話）「うずまきナルト!!」にて原作の第699話までのエピソードを消化` and `原作の72巻(最終巻)までのストーリーは699話まで`.
  - 僕のヒーローアカデミア (アニメ): per season at volume + arc grain. 1期 `原作コミックス第3巻のUSJ襲撃事件編までがアニメ化された`, 2期 `第8巻の保須市襲撃事件編まで`, through 8期 `原作コミックス第42巻の終章（最終決戦編）までがアニメ化され`. The anime-section tables are BD/DVD `収録話` (anime episodes per disc).
  - 銀魂 (アニメ): 第1期 `原作第1巻から第34巻冒頭までの内容がアニメ化された`. 第2期 `原作第34巻から第46巻…までの内容`, with a footnote of exclusions `第三百十二訓・第三百八十四訓・第三百八十五訓を除く。` This is volume grain with chapter-level exceptions.
  - 史上最強の弟子ケンイチ: `全50話で、原作のラグナレク編（単行本16巻まで）までが描かれた`. The TV table has no 原作 column. The OVA table's `収録巻` means the OVA bundled with a manga volume.
  - SKET DANCE, BLEACH (アニメ): no 原作 column.
- **Tests:** see the matrix. Only Conan has per-episode chapter data among the pages read.
- **Coverage and age:** Conan runs from 1996. コブラ, らんま1/2 and 幽☆遊☆白書 were not read (budget).
- **Lineage:** independent of the English wiki in form (different columns, Japanese File notation). The per-season lines cite アニメイトタイムズ and similar.
- **Access:** the API works with a descriptive user agent at a slow pace. My first burst of five requests got `429`: `You are making too many requests to the API. Please follow the best practices at https://www.mediawiki.org/wiki/Wikimedia_APIs/Rate_limits.` A paced retry was fine. Dumps exist (dumps.wikimedia.org, not checked). The license is CC BY-SA (general knowledge; not read on a page this run).
- **How it fails:** most long-runner lists carry no chapter column. Season lines stop at volume and arc names.
- **Verdict: cross-check** (season-end volume, the bold filler flag, the NARUTO 699 endpoint). **Mapping source for Conan only** (per-episode File + volume).

### 3. 「アニメの続きは何巻何話から」 articles (ciatr and the same genre)

- **Name, URL, who runs it:** ciatr[シアター], https://ciatr.jp/topics/317358. Writer `フタミ`, `2026年9月13日更新`, `© 2026 ciatr`. Others of the same genre showed up in search but were not read: aumo.jp/articles/1828818, nlab.itmedia.co.jp, ciatr.jp/topics/332902 (ONE PIECE arcs), rere.jp.
- **What it states, and at what grain:** per season, 巻+話. `1期: 1巻1話～3巻21話`, `2期: 3巻22話～8巻67話`, `3期: 8巻68話～14巻120話`, … `8期: 40巻399話～42巻430話`, and `TVアニメNo.170＋1『More』: 42巻431話(描き下ろし)`.
- **Test:** ヒロアカ 1期 ends at `3巻21話`. This agrees with ja.wikipedia's `第3巻のUSJ襲撃事件編`.
- **Coverage:** popular current series. Older series not checked.
- **Lineage:** no sources cited. Probably compiled from the volumes and Wikipedia (unverified).
- **Access:** a plain fetch works. robots.txt: `User-Agent: *` with only `Disallow: /search/*`, `/writers/*`, `/tags/*`, `/api/*`. Topic pages are allowed.
- **How it fails:** `このページにはプロモーションが含まれています`. コミックシーモア affiliate links run through `cl.link-ag.net`. There is no per-episode grain. Search summaries of the same genre disagreed on the ONE PIECE Impel Down range (anime `422~458` in one summary, `422~452` in another; neither read on the page).
- **Verdict: cross-check** for season boundaries. Never the only source.

### 4. daddyjim.com/ja (ダディ・ジム) per-episode and per-chapter pages

- **Name, URL, who runs it:** https://daddyjim.com/ja/one-piece/episode/Episode-504 (301 from daddyjim.ai). Footer: `ダディ・ジム・ヘッドクォーターズはこの百科事典を管理しています`, and `ダディ・ジム・ヘッドクォーターズが執筆したオリジナルコンテンツです`.
- **What it states, and at what grain:** per episode, chapter **and page**. Ep 425: `原作漫画の第528話の2ページから15ページ、および第530話の5ページをアニメ化している。カバやカマキリの描写はアニメオリジナルの追加要素である。` Ep 504: `本話は第1話の48ページから53ページにあたるルフィ本来の旅立ちと、第589話の7ページから19ページを合わせてアニメ化している。`
- **Coverage:** ONE PIECE seen. Other series not checked.
- **Lineage:** the "chapter N pages a–b" phrasing and the noted anime-original additions match the English One Piece Wiki's episode infobox style. It looks like a Japanese rendering of the English wiki, not an independent Japanese source. That is unverified, and the site claims original authorship. A search summary also returned its chapter pages (`Chapter-504`, `Chapter-524`), with a story line I could not reconcile, so the quality is unknown.
- **Access:** a plain fetch works. robots.txt: `User-agent: ClaudeBot` / `Disallow: /`, while a comment says `Claude-User, Claude-SearchBot … stay welcome`. Automated bulk reading is refused there.
- **How it fails:** probably derivative, possibly machine-written. Its robots rule bars crawling.
- **Verdict: lead only.** Use the English One Piece Wiki it appears to mirror instead.

### 5. Broadcaster and TV-guide episode pages (TV Tokyo, WEBザテレビジョン)

- **Name, URL, who runs it:** TV Tokyo, https://www.tv-tokyo.co.jp/contents/kenichi/episodes/episodes3/index.html. KADOKAWA's WEBザテレビジョン, https://thetv.jp/program/0000006498/425/.
- **What they state:** the episode number, the title, the air date and a synopsis. Kenichi episodes are numbered `第四十撃` (not 話): `第四十撃「約束の地！ すべてはここから」 2007年7月21日放送`. thetv.jp prints `尾田栄一郎（原作）` as staff only. **Neither prints manga chapters.**
- **Verdict: skip** for mapping. Useful only to confirm titles and air dates (a cross-check for episode identity).

### 6. Japanese Fandom wikis

- onepiece.fandom.com/ja: the API works. siteinfo shows `articles: 369`, `activeusers: 1`. A search for `第425話` returned only `ONE PIECE (アニメ)`. naruto.fandom.com/ja exists (API 200) but was not explored.
- **Verdict: skip.** These are near-empty next to the English wikis.

### 7. Fan encyclopedias that refused (unread)

- **ニコニコ大百科**: page before, the WebSearch result list. Page that refused: https://dic.nicovideo.jp/a/%E5%83%95%E3%81%AE%E3%83%92%E3%83%BC%E3%83%AD%E3%83%BC%E3%82%A2%E3%82%AB%E3%83%87%E3%83%9F%E3%82%A2. Response: `403 ERROR … Request blocked.` (CloudFront). robots.txt was also 403.
- **ピクシブ百科事典**: page before, the ニコニコ refusal. Page that refused: https://dic.pixiv.net/a/%E5%83%95%E3%81%AE%E3%83%92%E3%83%BC%E3%83%AD%E3%83%BC%E3%82%A2%E3%82%AB%E3%83%87%E3%83%9F%E3%82%A2. Response: `403`, `<title>Just a moment...</title>` (Cloudflare challenge).
- **アニヲタWiki (w.atwiki.jp/aniwotawiki)**: page before, https://w.atwiki.jp/robots.txt (200, read). Page that refused: https://w.atwiki.jp/aniwotawiki/. Response: `403`, `Just a moment...`.
- Note: these three requests went out with a browser-styled user agent (`Mozilla/5.0 (compatible; survey-reader)`). The kit later asked for a descriptive one. They were not retried, per the brief. Getting in would take a read in Sean's own browser on his go.
- **Verdict: unknown.** Search snippets suggest they hold arc and volume prose, not tables. That is unverified.

### 8. Publisher volume pages (集英社) and other book data

- I found no Shueisha page listing ONE PIECE 54's 収録話 within budget. My guessed path https://one-piece.com/comic/index.html returned 404 (my own wrong URL). https://books.shueisha.co.jp/robots.txt returned `403`, and nothing further was tried there.
- NDL Search OpenSearch (`ndlsearch.ndl.go.jp/api/opensearch`, plain fetch 200) returned no volume-54 record for my query, and no table of contents in the records seen.
- **Verdict: not settled.** MADB's `初出` field is the reachable stand-in for the issues a volume collects.

### 9. Chinese-language 萌娘百科 (lead only, outside the Japanese scope)

- A search summary says zh.moegirl.org.cn's 銀魂 page has an episode-to-訓 table (`第4話は第二〜四訓`, `第13話は第十二 - 十四訓(第2巻・第3巻)`). Not read.
- **Verdict: lead** for 銀魂 per-episode mapping, worth its own read.

## Lineage summary

- **Independent:** MADB (library holdings) and ja.wikipedia (its own columns and Conan's File notation).
- **Derivative or uncertain:** daddyjim/ja (looks like the English One Piece Wiki), ciatr-type articles (uncited), and search-engine AI summaries. Two summaries were contradicted on the page: "ja wiki usually gives the 原作 chapter for SKET DANCE" is false, since the page has no 原作 column, and the One Piece arc ranges disagreed between summaries.

## Not confirmed

- Japanese sources for NARUTO 疾風伝 ep 120, ケンイチ ep 40 and SKET DANCE ep 19 at chapter grain: none found among the pages read.
- The 収録話 chapter numbers and titles of ONE PIECE 54 from a Japanese page. MADB gives the issues only, and the issue-to-chapter join was not run.
- MADB's total coverage, its post-2014 coverage, and whether コブラ, らんま1/2 and 幽☆遊☆白書 issues are fully indexed.
- Whether ja.wikipedia Conan rows use cumulative File numbers (the `File.84 - 86（第9巻）` form, seen only in a search summary).
- The contents of ニコニコ大百科, ピクシブ百科事典 and アニヲタWiki (refused).
- Episode 感想 blogs and まとめ sites noting per-episode chapters: searched twice, and none surfaced with a chapter line.
- Whether daddyjim/ja is translated from the English One Piece Wiki.

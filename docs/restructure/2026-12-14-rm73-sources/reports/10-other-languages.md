# RM73 sources, report 10: sources in languages other than English and Japanese

Gathered 2026-12-14 by one worker (48 tool calls). Every request used the same generic client name, `Mozilla/5.0 (compatible; survey-reader/1.0)`. Wiki pages were read as wikitext through each wiki's MediaWiki API (`api.php?action=parse&prop=wikitext`) unless noted. Raw notes are in the appendix at the end.

## The answer

Two non-English fan wikis print **page ranges per episode**: the **French One Piece wiki** (onepiece.fandom.com/fr) and the **Italian One Piece wiki** (onepiece.fandom.com/it). Both carry them from episode 1 to at least episode 1120. The **Spanish One Piece wiki** prints the same page ranges, but on its chapter pages (chapter → episodes), not on its episode pages. These three are the strongest finds. They are not independent of each other. The Italian page for episode 425 was created with the page ranges on 2013-08-23 23:43 UTC, and the French page got the same ranges 13 hours later. The English One Piece wiki's page for episode 425 has no chapter field at all, so they were not copied from it.

At **chapter grain** (no pages), and useful as a cross-check:
- the German, Spanish, Portuguese and Italian Naruto wikis
- the German, Spanish and French Bleach wikis
- Chinese Wikipedia, for Gintama (`第百訓`) and Bleach (`89–91`)
- Moegirlpedia, for Gintama (`第百训（第12卷）`)

At **volume grain** only (lead only):
- Chinese Wikipedia, for One Piece and Detective Conan
- Korean Wikipedia, for One Piece

Bangumi's API has no chapter data. It does flag anime-original episodes in the Chinese title text (`【动画原创】`).

**Refused** (not read, no second route tried):
- Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, manga-news, ConanWiki (German) and Shikimori: Cloudflare or nginx refusals
- OPwiki (German): a login wall on episode pages
- World Art: no response
- the Fandom terms-of-use page: a Cloudflare refusal

## Test grid

What each source prints for the six test episodes. "—" means the source has no page or field for it; "refused" means it was not read.

| source | OP 425 | OP 504 | NS 120 | Bleach 28 | Conan 20 | Gintama 25 |
|---|---|---|---|---|---|---|
| OP wiki FR | Ch 528 p.2-15, Ch 530 p.5 | Ch 1 p.47-51, Ch 589 p.7-19 | n/a | n/a | n/a | n/a |
| OP wiki IT | Ch 528 pag.2-15; Ch 530 pag.5 | Ch 589 pag.7-19 | n/a | n/a | n/a | n/a |
| OP wiki ES | episode page: —; chapter page 528: ep 425 pág.2-15 | — on episode page | n/a | n/a | n/a | n/a |
| OP wiki PT | — | — | n/a | n/a | n/a | n/a |
| OP wiki RU | — (list by arc) | not tested | n/a | n/a | n/a | n/a |
| Naruto wiki DE | n/a | n/a | Kapitel 242, 243, 244 | n/a | n/a | n/a |
| Naruto wiki ES / PT / IT | n/a | n/a | 242-243-244 (all three) | n/a | n/a | n/a |
| Bleach wiki DE / ES / FR | n/a | n/a | n/a | 89, 90, 91 (all three) | n/a | n/a |
| Conan wiki IT | n/a | n/a | n/a | n/a | — (no field) | n/a |
| zh.wikipedia | 第54卷 (volume) | 第60卷 | — (no column) | 89–91 | Vol.2 | 第百訓 (ch. 100) |
| ko.wikipedia | 제54권 (volume) | 제60권 | not tested | not tested | not tested | not tested |
| Moegirlpedia | — (no list) | — | — (list, no chapters) | — | not found | 第百训（第12卷） |
| Bangumi API | — (synopsis) | — | — | — | — | not tested |
| OPwiki DE, Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, manga-news, ConanWiki, Shikimori, World Art | refused | refused | refused | refused | refused | refused |

For comparison, the English Bleach wiki's episode 28 (bleach.fandom.com/api.php, `Episode 28`) prints `chapters = [[Chapter 89]] (from page 17), [[Chapter 90]], [[Chapter 91]]`. That is a finer grain than the German, Spanish and French Bleach wikis. For Detective Conan, Japanese Wikipedia prints `File.17 - 19<br />（第2巻）` for episode 20 (ja.wikipedia, `名探偵コナンのアニメエピソード一覧`), also finer than the Chinese list.

## Entries

### 1. One Piece Wiki, French (One Piece Encyclopédie)
- **Name, URL, who runs it, language.** https://onepiece.fandom.com/fr. A volunteer wiki on Fandom (Fandom, Inc. hosts it). French.
- **What it states and at what grain.** Per episode: an infobox field `Chapitres` with **page ranges**, plus `Tomes` (volume). Anime-original episodes say `Hors-Série`. Its chapter pages list the episodes that adapt them, without pages.
- **Test** (read on the pages through the API):
  - Ep 425: `|Tomes = [[Tome 54|54]]` / `|Chapitres = [[Chapitre 528]] (p. 2-15)<br/>[[Chapitre 530]] (p. 5)`, which reads "chapter 528, pages 2-15; chapter 530, page 5".
  - Ep 504: `|Chapitres =[[Chapitre 1|1]] p.47-51 et [[Chapitre 589|589]] p.7-19`, which reads "chapter 1, pages 47-51, and chapter 589, pages 7-19".
  - Ep 136: `Chapitres = Hors-Série` (off-series, meaning an anime original).
  - Ep 1: `[[Chapitre 2]] (p. 4-23)`.
  - Ep 1120: `[[Chapitre 1086]] (p. 3-15)`.
  - Chapter 528 page: `pisode = [[Épisode 425]], [[Épisode 430]]` (the episode field, no pages).
  - NS, Bleach, Conan, Gintama: not covered (a One Piece wiki only).
- **Coverage.** One series. Reaches from episode 1 to episode 1120 at least. The category `Catégorie:Épisodes` holds 6 subcategories, so a total episode count was not read.
- **Lineage.**
  - The episode 425 history has 56 revisions, the first on 2013-02-14. The chapter and page-range field first appears in the revision of **2013-08-24T12:59:56Z**: `|Chapitres = [[Chapitre 528|528]] p.2-15 et [[Chapitre 530|530]] p.5`.
  - The Italian page was created with the same ranges 13 hours earlier (entry 2).
  - The English One Piece wiki's `Episode 425` wikitext today has no "chapter" string at all, and its `Episode 504` has `chapter =` empty.
  - So it is not from the English wiki. It shares a source with the Italian wiki, or one copied the other. The upstream was not found.
- **Access.**
  - A plain MediaWiki API (`api.php`, parse, query, revisions) answered 200 with no login.
  - Fandom's terms page (https://www.fandom.com/terms-of-use) refused: 403, title `Just a moment...` (Cloudflare). So its terms on automated reading could not be quoted.
  - A dump was not checked.
- **How it fails.** FR and IT disagree on episode 504: FR adds "chapter 1 p.47-51" and IT does not. That disagreement cannot be settled from the two of them. The data is hand-entered free text in a field, in more than one format (`(p. 2-15)` and `p.2-15`).
- **Verdict.** Mapping source at page grain for One Piece. Pair it with a non-sibling source, because IT is not independent (R3).

### 2. One Piece Wiki, Italian
- **Name, URL, who runs it, language.** https://onepiece.fandom.com/it. A volunteer wiki on Fandom. Italian.
- **What it states and at what grain.**
  - Per episode: `capitoli` with **page ranges** (`pag.`).
  - A `tipo` field types each episode: `Canonico` or `Filler`. That is an explicit filler type.
  - Its chapter pages list episodes **with page ranges**.
- **Test** (read through the API):
  - Ep 425: `| tipo = Canonico` / `| capitoli = * [[Capitolo 528]] pag. 2-15; * [[Capitolo 530]] pag. 5`, which reads "type canon; chapter 528 pages 2-15, chapter 530 page 5".
  - Ep 504: `| capitoli = [[Capitolo 589]] pag. 7-19`.
  - Ep 136: `tipo = Filler`, with `capitoli =` empty.
  - Ep 1: `[[Capitolo 2]] pag. 4-23`.
  - Ep 1120: `[[Capitolo 1086]] pag. 3-15`.
  - Chapter 528 page: `episodi = * [[Episodio 425]] pag. 2-15; * [[episodio 430]] pag. 16-19`.
- **Coverage.** `Categoria:Episodi` holds 1163 pages. Reaches episode 1 and episode 1120.
- **Lineage.** The page was created on 2013-08-23T23:43:11Z with `capitoli = [[Capitolo 528]] pag. 2-15, [[capitolo 530]] pag. 5`. The ranges were there from the first revision, so the upstream is outside this wiki. Not the English wiki (see entry 1).
- **Access.** The same as the French wiki: the API is open, and the terms could not be read.
- **How it fails.** The last edit to episode 425 was 2022-03-26, so it may be less maintained. It drops the chapter 1 flashback that FR lists for episode 504.
- **Verdict.** Mapping source at page grain, with explicit filler typing. Not independent of FR.

### 3. One Piece Wiki, Spanish
- **Name, URL, who runs it, language.** https://onepiece.fandom.com/es. A volunteer wiki on Fandom. Spanish.
- **What it states and at what grain.** Episode pages carry no chapter field. Chapter pages carry **episodes with page ranges** (a reverse map).
- **Test.**
  - Ep 425 and ep 504 episode pages: no chapter mention. A search for "capítulo" or "adapta" in ep 425 finds nothing. In ep 504 the only hit is prose: "El capitulo concluye…", meaning "the episode concludes".
  - Chapter 528 page: `Episodio de anime=== *[[Episodio 425]] (pág. 2-15). *[[Episodio 430]] (pág. 16-19).`, which reads "anime episode: 425, pages 2-15; 430, pages 16-19".
- **Coverage.** One series. Full coverage of the chapter pages was not measured.
- **Lineage.** Its ranges are the same as the Italian chapter page. Not determined.
- **Access.** The API is open.
- **How it fails.** To use it, the map has to be built by inverting every chapter page. It does not mark anime originals on chapter pages.
- **Verdict.** Cross-check, at page grain.

### 4. One Piece Wiki, Portuguese
- **Name, URL, who runs it, language.** https://onepiece.fandom.com/pt. Fandom. Portuguese.
- **Test.** Ep 425 and ep 504: no chapter field. The ep 425 infobox carries `# = 423`, the wrong number for episode 425. The chapter 528 page has no episode field.
- **Verdict.** Skip.

### 5. One Piece Wiki, Russian
- **Name, URL, who runs it, language.** https://onepiece.fandom.com/ru. Fandom. Russian.
- **Test.**
  - `Список эпизодов/Сага Великой Войны` lists `{{Episode|425|Сильнейший в тюрьме! Человек—яд, Магеллан|…|8 ноября|2009|}}`: number, title, date, no chapters. The arc ranges are `Арка Импел Дауна Часть 1 (422-425)`.
  - The `Глава 528` page has no episode field.
- **Verdict.** Skip (arc ranges at most).

### 6. Naruto wiki, German (Narutopedia DE on Fandom)
- **Name, URL, who runs it, language.** https://naruto.fandom.com/de. Fandom. German. Whether this is the "Narutopedia DE" the brief means is not confirmed.
- **What it states and at what grain.**
  - Per episode, `manga=` with chapter numbers, each linked to its volume page. No pages.
  - The template name encodes the type: `Episodekanon`.
- **Test.**
  - NS 120 (`Episode: Aus dem Leben von Kakashi (2)`): `|manga=[[Manga Band 27|Kapitel 242]], [[Manga Band 27|Kapitel 243]], [[Manga Band 27|Kapitel 244]]`, which reads "chapters 242, 243, 244 (volume 27)".
  - Another page, `Episode: Der doppelte Sakon`: `manga=[[Manga Band 23|Kapitel 203]], [[Manga Band 23|Kapitel 204]]`.
- **Coverage.** `Kategorie:Episode` holds 569 pages. Pages are titled by name, not by number, so a search is needed to find an episode.
- **Lineage.** Not determined.
- **Access.** The API is open.
- **Verdict.** Cross-check, at chapter grain.

### 7. Naruto wikis, Spanish, Portuguese, Italian
- **Spanish.** https://naruto.fandom.com/es, `Kakashi Gaiden ～ ¡La vida de un chico en el campo de batalla! Parte II`: `|Manga = [[Gaiden 4: El ninja llorón|242]] - [[Gaiden 5: Regalo|243]] - [[Gaiden Final: Héroes del Sharingan|244]]`.
- **Portuguese.** https://naruto.fandom.com/pt, `Naruto Shippūden - Episódio 120: …Parte 2`: `|Capítulo = [[Capítulo 242]]<br>[[Capítulo 243]]<br>[[Capítulo 244]]`. Its `Kanji` field reads `カカシ外伝～戦場のボーイズライフ～前編`, the title of the *first* part (前編), on the page for part 2: a copy error.
- **Italian.** https://naruto.fandom.com/it, `Naruto: Shippuden Episodio 120`: `|Manga="[[Naruto Capitolo 242|…]]"<br>"[[Naruto Capitolo 243|…]]"<br>"[[Naruto Capitolo 244|…]]"`, with `|Giappone=6 agosto 2009`. The German wiki and Chinese Wikipedia give the Japanese air date as 30 July 2009. The German wiki has `japan=30. Juli 2009`, and Chinese Wikipedia has `原剧首映日期 = 2009年7月30日` for 119/120. So the Italian date disagrees with both.
- **Verdict.** Cross-check, at chapter grain. All four Naruto wikis agree on 242-244.

### 8. Bleach wikis, German, Spanish, French
- **German.** https://bleach.fandom.com/de, `Episode 028`: `'''Manga Kapitel:''' ||[[Kapitel 089: …|Kapitel 089]], [[Kapitel 090: …|Kapitel 090]], [[Kapitel 091: …`. `Episode 300`: `Kapitel 402`, `Kapitel 403`, and so on. The episode count could not be read: `Kategorie:Episoden` holds only 2 pages.
- **Spanish.** https://bleach.fandom.com/es, `El objetivo es Orihime`: `|Capitulo = 89 - 91`.
- **French.** https://bleach.fandom.com/fr, `Épisode 28`: `*Chapitres du Manga : Chapitre 89 au chapitre 91.`, which reads "manga chapters: chapter 89 to chapter 91". It is written in the body text, not in a field.
- **Lineage.** The English wiki has `[[Chapter 89]] (from page 17)`. All three drop "from page 17", which fits a trimmed copy, but is not proven.
- **Verdict.** Cross-check, at chapter grain, coarser than English.

### 9. Detective Conan wikis (Italian, French, Spanish, German ConanWiki)
- **Italian.** https://detectiveconan.fandom.com/it, `Episodio 020`: `kanji = 幽霊屋敷殺人事件 … giappone = 17 giugno 1996`. No chapter, volume or filler field. It uses Japanese numbering: its ep 20 is 幽霊屋敷殺人事件, the same episode Bangumi and Japanese Wikipedia number 20.
- **French.** The wiki now answers at detective-conan.fandom.com/fr. A search for "Épisode 20" found no episode pages.
- **Spanish.** `detectiveconan.fandom.com/es/api.php` returned 404.
- **ConanWiki (German).** https://www.conanwiki.org: **refused**, 403 Cloudflare `Just a moment...`. The page before it was the Italian Conan search above. The refused URL was `https://www.conanwiki.org/api.php?action=query&list=search…`.
- **Verdict.** IT, FR and ES: skip for mapping. ConanWiki: not reached.

### 10. Chinese Wikipedia (zh.wikipedia.org)
- **Name, URL, who runs it, language.** Wikimedia Foundation, volunteer editors. Chinese.
- **What it states and at what grain.** Per-episode episode lists; the grain differs by series:
  - One Piece: `對應原作` or `改編原作`, by volume. Arc headers count chapters: `1st 東海篇（原作52話+動畫原創9話）`, meaning "East Blue arc (52 source chapters + 9 anime-original episodes)".
  - Conan: `對應漫畫`, by volume.
  - Gintama: `使用原作`, by **chapter**.
  - Bleach: `对应原作`, by **chapter**.
  - Naruto Shippuden: no source column.
- **Test.**
  - OP 425: `|425 | 監獄最強的男人-毒人麥哲倫登場！ … |2009-11-08` under a rowspan of `第54卷`, meaning "volume 54". The next rows (426-429) are `動畫原創` (anime original).
  - OP 504: under `|rowspan="13"|第60卷`.
  - NS 120: `集数 = 119<hr>120`, `集数2 =339<hr>340`, with no chapter column.
  - Bleach 28: `|集数= 28 |日文名称= 狙われた織姫 |附加1= 89–91`.
  - Conan 20: `|1996年6月17日||20||21||[[名侦探柯南漫画列表#vol.02|Vol.2]]||幽霊屋敷殺人事件`. That is Japanese number 20, overseas number 21, volume 2.
  - Gintama 25: `|25||鍋は人生の縮図である … ||火鍋將軍篇||第百訓`, which reads "hot-pot shogun arc; Lesson 100".
- **Coverage.** Many series. Lists exist for each of the five test series.
- **Lineage.**
  - Japanese Wikipedia's One Piece list (`ONE PIECEのアニメエピソード一覧`) has no volume column on its episode 425 row, so the One Piece volumes were not copied from Japanese Wikipedia.
  - Japanese Wikipedia's Conan list has `File.17 - 19（第2巻）`. Chinese Wikipedia keeps only the volume.
  - The Bleach `附加1` (Aux1) field matches the English Wikipedia template convention. Not confirmed.
- **Access.**
  - The MediaWiki API is open; it answered 200.
  - Wikimedia dumps exist (not fetched here, so unverified).
- **How it fails.** It mixes grains across series. Volume grain for One Piece and Conan cannot place a position. Two numbering schemes for Conan.
- **Verdict.** Gintama and Bleach: cross-check. One Piece and Conan: lead only.

### 11. Korean Wikipedia (ko.wikipedia.org)
- **Name, URL, who runs it, language.** https://ko.wikipedia.org, `원피스의 에피소드 목록 (애니메이션)`. Wikimedia. Korean.
- **Test.**
  - OP 425: `| 425 || 감옥 최강의 사나이! 독인간 마젤란 등장 || 2009년 11월 8일 || 제54권`, which reads "volume 54".
  - OP 504: `제60권`.
  - 426-429: `극장판 SP` (movie special).
  - The Korean broadcast season table has a `원작 기준` column (source basis).
- **Verdict.** Lead only (volume grain). The other four series were not tested here.

### 12. Namu Wiki (나무위키)
- **Name, URL, language.** https://namu.wiki. Korean.
- **Access.** **Refused.** `https://namu.wiki/w/원피스(애니메이션)/에피소드` returned 403, Cloudflare `Sorry, you have been blocked / You are unable to access namu.wiki`. The page before it was none: it was the first request. Its robots.txt (https://namu.wiki/robots.txt, 200) reads `Disallow: /` then `Allow: /w/`. No API was found and no dump was checked.
- **Not read.** Its per-episode tables. What it states, and whether it prints chapter or page grain, is not confirmed.
- **Verdict.** Not reached. Reading it would take Sean's go to open it in his browser (S17).

### 13. Korean fan cafes (Naver, Daum)
- Not reached. One Korean search (`원피스 애니 화수 원작 화수 대응표`) found no fan cafe that holds a mapping table. It led to wiki.onul.works, which **refused**: `https://wiki.onul.works/w/원피스_13기` returned 403, Cloudflare `Just a moment...`. The page before it was the search results page.
- The search also surfaced a fun-japan.jp Korean article. It was not read.
- **Verdict.** Not reached.

### 14. Moegirlpedia (萌娘百科)
- **Name, URL, who runs it, language.** https://zh.moegirl.org.cn. A volunteer wiki. Chinese. The license reads `知识共享 署名-非商业性使用-相同方式共享 4.0（CC BY-NC-SA 4.0）许可` (read on the 海贼王 page).
- **What it states and at what grain.** Per-episode lists on some series pages, with chapter and volume where editors added them.
- **Test.**
  - **One Piece** (`/航海王`, which serves the 海贼王 page): no episode list. The page itself says `可以从以下几个方面加以改进： 各话列表 出版信息`, meaning "can be improved in: episode list, publication info".
  - **Naruto Shippuden** (`/火影忍者疾风传`, which serves 火影忍者): an episode list with numbers, titles and staff, and no chapter. It reads `120 340 カカシ外伝～戦場のボーイズライフ～後編 卡卡西外传～战场上的少年时代～后篇 …`.
  - **Bleach** (`/BLEACH`): neither `狙われた織姫` nor any chapter key found.
  - **Gintama** (`/银魂`): `25 鍋は人生の縮図である 火锅就是人生的缩影 横手美智子 … 第百训（第12卷）`, which reads "Lesson 100 (volume 12)". Elsewhere it reads `动画原创` (anime original), 26 times.
  - **Conan**: the guessed title `名侦探柯南(动画)` returned 404.
- **Access.**
  - The anonymous API answered siteinfo, but `list=search` was refused: `"code":"action-notallowed","info":"Unauthorized API call"`.
  - Plain page fetches returned 200.
  - robots.txt is long and names bots; it disallows `/*action=` and `/index.php` for named crawlers.
- **How it fails.** Coverage is uneven: One Piece has no list.
- **Verdict.** Gintama: cross-check. Others: skip.

### 15. Baidu Baike (百度百科)
- **Access.** **Refused.** `https://baike.baidu.com/item/海贼王/1230` returned 403, page title `百度安全验证` (Baidu security verification). The page before it was none: it was the first request.
- **Verdict.** Not reached.

### 16. Bangumi (番组计划) and its API
- **Name, URL, who runs it, language.** https://bgm.tv, API at https://api.bgm.tv. A community catalog. Chinese and Japanese.
- **What it states.** Per episode: Japanese name, `name_cn`, a `desc` of staff and synopsis. No chapter field. In the One Piece data, anime originals are flagged inside `name_cn` text: 426 reads `电影联动特别篇 出动金狮子的野心 【动画原创】`.
- **Test.**
  - OP 425: desc = staff + synopsis, with no chapter.
  - OP 504: the same.
  - NS 120: subject 2782 at offset 119 returned `sort 340 … 卡卡西外传～战场上的少年时代（下集）`, so it numbers Shippuden from 221.
  - Bleach 28 (subject 1600) `狙われた織姫`: desc empty.
  - Conan 20 (subject 899, total 1230): `幽霊屋敷殺人事件`, desc empty.
  - Gintama: subject 247 was found; the episode was not fetched.
- **Coverage.** Many series. OP total 1155.
- **Access.**
  - A public API with no key for reads.
  - The rule, read at https://raw.githubusercontent.com/bangumi/api/master/docs-raw/user%20agent.md: `非浏览器的 API 使用者请指定一个带有**开发者个人 ID **和**应用名称**的 User Agent。` ("non-browser API users please give a User Agent with a developer personal ID and an application name") and `各种请求库的默认 UA 可能会被禁用。` ("default UAs of request libraries may be banned").
- **Verdict.** Lead only: a filler flag in text, no chapters.

### 17. Bilibili
- **BWIKI** (https://wiki.biligame.com/wiki/, 200): its index names game wikis (`柯南`, `银魂集结`). Not anime-to-manga maps.
- **A user column** (https://www.bilibili.com/read/cv12366051/, 200): lists titles only, e.g. `第425话 监狱最强的男人!毒人麦哲伦登场 第426话 … （剧场版联动篇)`, with no chapters.
- **Verdict.** Skip.

### 18. OPwiki (German One Piece wiki)
- **Name, URL, language.** https://opwiki.org. German. It runs MediaWiki 1.14.0 and carries an Impressum.
- **Access.**
  - **Login wall.** The main page https://opwiki.org/ reads anonymously.
  - `https://opwiki.org/index.php?title=Episode_425&action=raw` (and `Episode_504`) return the login page: `Du musst dich anmelden, um Seiten lesen zu können.` ("You must log in to read pages").
  - `api.php` returns a PHP fatal error in `WhitelistedNamespaces.php`.
  - An earlier `/wiki/Episode_425` attempt returned 522.
  - The page before was https://opwiki.org/; the refused page was https://opwiki.org/wiki/Episode_425.
- **Not confirmed.** Whether OPwiki is the upstream of the FR/IT page ranges.
- **Verdict.** Not reached: it needs a login, which is Sean's call.

### 19. aniSearch (German)
- `https://www.anisearch.de/anime/302,one-piece/episodes` returned 200, redirected to `302,one-piece-2000/episodes`. Its title reads `One Piece: Der Film ➜ Episoden`, a label mismatch. No `Kapitel` or `Filler` string was found, and no 425 row.
- A search summary said the columns are episode, runtime, date and title (unverified on the page).
- The kit's hook flagged this fetch as "Just a moment"; the saved file has no such string, so it reads as a false flag.
- **Verdict.** Skip.

### 20. Nautiljon, manga-news (French); AnimeClick (Italian)
- **Refused**, 403 Cloudflare `Just a moment... Enable JavaScript and cookies to continue`, on:
  - `https://www.nautiljon.com/animes/one+piece.html`
  - `https://www.manga-news.com/index.php/serie/One-Piece`
  - `https://www.animeclick.it/ricerca?name=one+piece`
- Each was a first request on its site.
- **Verdict.** Not reached.

### 21. Shikimori, World Art (Russian)
- **Shikimori.** `https://shikimori.one/api/animes/21` and `https://shikimori.one/api/doc` returned 403 nginx. A probe in the same batch of `https://shikimori.io/api/animes/21` answered 200. It was not read, because .one had refused and reading .io would be a second route. Whether .io is Shikimori's official domain is not confirmed.
- **World Art.** `http://www.world-art.ru/robots.txt` and `https://www.world-art.ru/animation/animation.php?id=1` gave no response (curl 000, 25 s).
- **Verdict.** Not reached.

## Not confirmed
- The common upstream of the FR and IT One Piece page ranges (OPwiki was suspected but could not be read).
- Which of FR and IT is right on episode 504 (chapter 1 p.47-51).
- Fandom's terms on automated reading (its terms page refused), and whether Fandom dumps exist for these wikis.
- What Namu Wiki, Baidu Baike, Nautiljon, AnimeClick, manga-news, ConanWiki, Shikimori and World Art print.
- Coverage counts: the French One Piece wiki's episode total, the German Bleach wiki's episode total, and series counts for Moegirlpedia, Bangumi and the Wikipedias.
- The lineage of zh.wikipedia's Bleach chapter column.
- Korean fan cafes: none identified.
- Gintama ep 25 on Bangumi, and the other series on ko.wikipedia.

## Appendix: raw notes as gathered
## Running notes (raw, kept until the final write)

Probe UA for every request: `Mozilla/5.0 (compatible; survey-reader/1.0)`.

- Namu Wiki: `https://namu.wiki/w/원피스(애니메이션)/에피소드` -> HTTP 403, Cloudflare "Sorry, you have been blocked / You are unable to access namu.wiki". robots.txt (https://namu.wiki/robots.txt) says `Disallow: /` then `Allow: /w/`.
- Baidu Baike: `https://baike.baidu.com/item/海贼王/1230` -> HTTP 403, page title "百度安全验证" (Baidu security verification).
- Shikimori: `https://shikimori.one/api/animes/21` -> HTTP 403 nginx.
- World Art: `http://www.world-art.ru/robots.txt` -> no response (curl 000, 25 s timeout).
- Moegirl: `api.php?action=query&meta=siteinfo` -> 200; `list=search` -> `"code":"action-notallowed","info":"Unauthorized API call"`.
- OPwiki: `https://opwiki.org/api.php` -> PHP fatal error in WhitelistedNamespaces.php; `/wiki/Episode_425` and `index.php?...action=raw` -> 522 (Cloudflare origin timeout) at first try.
- Bangumi API `https://api.bgm.tv/v0/episodes?subject_id=975&type=0&limit=5&offset=424` -> 200, total 1155; ep 425 desc = staff + synopsis, no chapter; eps 426-429 name_cn carries `【动画原创】`.
- One Piece fandom FR `Épisode 425`: `|Chapitres = [[Chapitre 528]] (p. 2-15)<br/>[[Chapitre 530]] (p. 5)`, `|Tomes = [[Tome 54|54]]`.
- One Piece fandom IT `Episodio 425`: `| tipo = Canonico`, `| capitoli = * [[Capitolo 528]] pag. 2-15; * [[Capitolo 530]] pag. 5`.
- One Piece fandom ES `Episodio 425`/`504`, PT `Episódio 425`/`504`: no chapter field in the infobox or body.
- FR `Épisode 504`: `|Chapitres =[[Chapitre 1|1]] p.47-51 et [[Chapitre 589|589]] p.7-19`.
- IT `Episodio 504`: `| capitoli = [[Capitolo 589]] pag. 7-19` (FR and IT differ: FR adds chapter 1 p.47-51).
- Naruto DE fandom `Episode: Aus dem Leben von Kakashi (2)` (Shippuuden 120): `|manga=[[Manga Band 27|Kapitel 242]], [[Manga Band 27|Kapitel 243]], [[Manga Band 27|Kapitel 244]]`, template `Episodekanon`.
- Naruto ES fandom `Kakashi Gaiden ～ ¡La vida de un chico en el campo de batalla! Parte II`: `|Manga = [[Gaiden 4: El ninja llorón|242]] - [[Gaiden 5: Regalo|243]] - [[Gaiden Final: Héroes del Sharingan|244]]`.
- Naruto FR fandom `Épisode 120 (Shippûden)`: missingtitle (guessed title).
- Bleach ES `El objetivo es Orihime` (ep 28): `|Capitulo = 89 - 91`. Bleach FR `Épisode 28`: `*Chapitres du Manga : Chapitre 89 au chapitre 91.` Bleach DE `Episode 028`: `'''Manga Kapitel:''' ||[[Kapitel 089: ...|Kapitel 089]], [[Kapitel 090: ...|Kapitel 090]], [[Kapitel 091: ...`. Bleach DE `Episode 300`: Kapitel 402, 403, ...
- Gintama ES `Episodio 25`: missingtitle. Gintama FR search: no episode pages (Ending/Opening/Chapitre only); `Chapitre 25` has no episode mention.
- Conan IT `Episodio 020` (幽霊屋敷殺人事件): no chapter/volume/filler field in the infobox. Conan FR fandom moved to detective-conan.fandom.com/fr; search found no episode pages. Conan ES detectiveconan.fandom.com/es -> 404.
- ConanWiki DE `https://www.conanwiki.org/api.php` -> 403 Cloudflare "Just a moment...".
- Nautiljon `/animes/one+piece.html`, AnimeClick `/ricerca?name=one+piece`, manga-news `/index.php/serie/One-Piece` -> 403 Cloudflare "Just a moment... Enable JavaScript and cookies to continue".
- Moegirl `https://zh.moegirl.org.cn/航海王` plain fetch 200 (480 KB); page asks for improvement: `可以从以下几个方面加以改进： 各话列表 出版信息` (no episode list). `名侦探柯南(动画)`, `银魂(动画)` guessed titles -> 404.
- Bangumi: Bleach subj 1600 ep 28 `狙われた織姫` desc empty; Conan subj 899 total 1230, ep 20 `幽霊屋敷殺人事件` desc empty; NS subj 2782 offset 119 -> sort 340 (absolute Naruto numbering); Gintama 2006 = subj 247.
- ko.wikipedia `원피스의 에피소드 목록 (애니메이션)`: per-episode volume: `425 || 감옥 최강의 사나이! 독인간 마젤란 등장 || 2009년 11월 8일 || 제54권`; `504 || ... || 제60권`; 426-429 `극장판 SP`.
- zh.wikipedia `ONE PIECE動畫集數列表`: column `對應原作` / `改編原作`, per-episode volume `第54卷` (425 rowspan), `第60卷` (504 rowspan 13), 426-429 `動畫原創`; arc headers `1st 東海篇（原作52話+動畫原創9話）`.
- zh.wikipedia `名偵探柯南動畫集數列表`: column `對應漫畫`; JP ep 20 / overseas 21 `幽霊屋敷殺人事件` -> `Vol.2`; ep 19 `動畫原創`.
- zh.wikipedia `銀魂動畫集數列表`: column `使用原作`; ep 25 `鍋は人生の縮図である` -> `火鍋將軍篇||第百訓` (Lesson 100).
- Shikimori `https://shikimori.one/api/doc` -> 403 nginx. (A probe of shikimori.io/api/animes/21 answered 200; NOT read, since .one refused first; whether .io is the official domain is not confirmed.)
- World Art https too -> no response.
- aniSearch `/anime/2227/episoden` -> 404 (guessed id).
- OP fandom chapter pages, reverse map: ES `Capítulo 528`: `Episodio de anime=== *[[Episodio 425]] (pág. 2-15). *[[Episodio 430]] (pág. 16-19).`; FR `Chapitre 528`: `pisode = [[Épisode 425]], [[Épisode 430]]` (no pages); IT `Capitolo 528`: `episodi = * [[Episodio 425]] pag. 2-15; * [[episodio 430]] pag. 16-19`; PT: no field.
- Coverage OP: FR `Épisode 1`: `Chapitres = [[Chapitre 2]] (p. 4-23)`; FR `Épisode 1120`: `[[Chapitre 1086]] (p. 3-15)`; IT `Episodio 1`: `[[Capitolo 2]] pag. 4-23`; IT 1120: `[[Capitolo 1086]] pag. 3-15`; FR 136: `Chapitres = Hors-Série`; IT 136: `tipo = Filler`, `capitoli =` empty.
- OPwiki: main page https://opwiki.org/ reads (MediaWiki 1.14.0); `index.php?title=Episode_425&action=raw` and `Episode_504` return the login page: `Du musst dich anmelden, um Seiten lesen zu können.` (You must log in to read pages). Stopped there.

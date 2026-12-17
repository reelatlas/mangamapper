# Reader survey 3: Project ARMS on the standing readers (2026-12-16; client "mangamapper-research/1.0 (reader survey)")

The answer: one more standing reader carries the series and serves its pages to a plain script. It is **twbzmg.com**, a Chinese translation (神臂, 皆川亮二) in 22 volume entries, scanned as two-page spreads. mangafreak.me, readmanga.cc, raw1001.net and mangaraw4u.com do not carry it under any name tried. No refusal was met. Request log: `/private/tmp/claude-501/s/476717970923/scratchpad/scan-survey-3/requests.log`. Pages: `.../scan-survey-3/dl/`.

| host | robots answer | names an Anthropic agent | series found | reader page | image host's robots | one image | verdict |
|---|---|---|---|---|---|---|---|
| mangafreak.me → ww3.mangafreak.me | mangafreak.me: 301 to ww3; ww3: 200, comments only (Cloudflare's content-signal preamble, no rules, no signal lines) | no | no: `/Manga/Project_Arms` and `/Manga/Arms` 301 to home; `/Find/arms` 200 with 8 results, none ARMS | n/a | n/a | n/a | not carried |
| readmanga.cc | 200, `Allow: /`, empty `Disallow:` | no | no: not in `sitemap.xml` (4,666 URLs); `/manga/project-arms` 404; `/search?q=` 302 to `/browse` | n/a | n/a | n/a | not carried (per its sitemap) |
| raw1001.net | 200, disallows `/panel/` | no | no: アームズ, ARMS and 皆川亮二 all say 「漫画は見つかりません！」 or show unrelated titles | n/a | n/a | n/a | not carried |
| mangaraw4u.com | 200, disallows `/api/`, `/admin/`, sign-in paths | no | no: アームズ and 皆川亮二 return 「0 の検索結果」; ARMS returns 3 unrelated titles | n/a | n/a | n/a | not carried |
| www.twbzmg.com | 200, disallows `/search`, `/user/`, `/api/` and others | no | yes: `/comic/shenbi-jiechuanlianger`, 「神臂 - 皆川亮二」, 第1卷 to 第22卷 | 200: `/comic/chapter/shenbi-jiechuanlianger/0_0.html` (vol 1, part 1/3), 50 images in the HTML | s1.bzcdn.net: 404 (body "Source is unreachable") | 200, `image/webp`, 970x719 | **readable** |

## www.twbzmg.com (readable)

- **Numbering:** by volume only, 第1卷 to 第22卷, as `section_slot=0`, `chapter_slot=0..21`. There are no chapter entries or titles. Each volume is split into reader parts of about 50 images: `0_0.html` (1/3), `0_0_2.html` (2/3, images 47 to 100), `0_0_3.html` (3/3, not fetched).
- **Count:** 22 volumes, which matches the 22 printed volumes. The page header reads 「連載中」, 「最新：第22卷 (2023年06月04日 更新)」.
- **Edition:** a Traditional Chinese translation. The image carries a "DM5.com" watermark. No uploader is named. The Chinese publisher is unverified.
- **Reader address:** `https://www.twbzmg.com/comic/chapter/shenbi-jiechuanlianger/0_{vol-1}.html`, then `_2` and `_3` for the later parts. The series page links through `/user/page_direct?...`, which robots disallows, so I built the address directly (the first survey did the same).
- **Image address:** `https://s1.bzcdn.net/scomic/shenbi-jiechuanlianger/0/{vol}-{key}/{n}.jpg`. Vol 1's key is `1-w46b`. The key has to be read from each volume's reader page. There is no query string or visible expiry. The key and its URL stayed the same across two reader parts fetched 20 seconds apart. Whether it changes over time is unverified.
- **Spreads:** each image holds two pages. Image 79 is printed pages 154 and 155. My estimate is that printed page p sits in image ⌊p/2⌋+2, which puts chapter 3's last page (p. 78) in image 41 (unverified). Chapter boundaries inside a volume must be found by eye.
- **The one image (79):** a spread from vol 1, pp. 154 and 155, with Chinese lettering. A monstrous arm smashes students in a schoolyard, and a girl cries 「住手…哥哥…」. **It is not chapter 3's p. 78.** I picked it on a wrong guess of one page per image. Deleted.
- **Stall test:** image 80, fetched 15 seconds after the first: 200, `image/webp`, 186,900 bytes. Deleted unread.

## Judgment calls, mine

- **mangafreak.me's robots 301.** I read it as the site's move to `ww3`, which READERS.md's record already lists ("Redirects to ww3.mangafreak.me, same site"), and I requested ww3's own robots file directly. If a redirect counts as an end, mangafreak stops at 1 request with the same result: not carried.
- **twbzmg's slug.** Its search is disallowed. One web search (神臂 ARMS 皆川亮二) gave no address. Then I tried two slugs built on the site's own pattern (title pinyin plus author pinyin): the first answered 200 and the second 404.
- **readmanga.cc's terms.** They forbid "Excessive automated scraping". Four requests, one at a time, are not that.

## Refusals met

None (no challenge, no sign-in, no 403).

## Requests per host

mangafreak.me 1, ww3.mangafreak.me 4, readmanga.cc 4, raw1001.net 4, mangaraw4u.com 4, www.twbzmg.com 6, s1.bzcdn.net 3 (robots plus two images). No host went over 8, and requests to one host were at least 6 seconds apart.

The img folder (`/private/tmp/claude-501/s/476717970923/scratchpad/scan-survey-3/img/`) is empty.

Of the standing readers, twbzmg.com is the only one where an agent can read Project ARMS now. It is a Chinese edition in volume spreads with no chapter marks, so mangakatana.com remains the better copy whenever its image host answers, and twbzmg.com is the fallback for the 25 pages.

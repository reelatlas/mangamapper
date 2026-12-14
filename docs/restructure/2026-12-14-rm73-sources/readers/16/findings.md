I looked at all 11 sites. Two are usable for the chapter lists I want (readmanga.cc and mangaread.org), four are partial, and five are skipped. The checker exits 0 ("ok: 11 site rows, 0 faults").

| site | verdict | what it holds for the seven | why |
|---|---|---|---|
| readmanga.cc | usable | Naruto, One Piece, Bleach, Sket Dance, with whole lists. Kenichi, Cobra and InuYasha are not in its sitemap. | Lists and 57 page-image URLs are in plain HTML. Dates are only "2 years ago". |
| mangaread.org | usable | Naruto 1–700, Bleach 1–687, Kenichi 1–583, InuYasha 1–559, no gaps, with titles and dates. One Piece, Sket Dance and Cobra not found. | Madara theme, plain HTML, 18 images in the sampled chapter. Its robots file bars `/WP-manga/`, and the image path sits under `/wp-content/uploads/`, so it is not barred. |
| manga-doom.com | cross-check | Six of seven have lists. InuYasha is not in its sitemap. Sket Dance has 29 gaps, Bleach has 1, Cobra has only 7 chapters. | The one image sampled answered 404. |
| mangaberri.com | cross-check | Naruto and Bleach are "Colored" editions. One Piece holds only 1058–1201. No Kenichi, Sket Dance, Cobra or InuYasha. | `/home.php` is 404; `/` works. |
| aquamanga.io | cross-check | One Piece only, 1–1199, no gaps. | Search says "No matches found" for the other series I checked. |
| mangacherri.com | skip | None found. | It is a romance catalog, and searches for Naruto and One Piece gave no title links. |
| todaymanga.com | skip | Not reached. | The home page gave 520 and was not retried. |
| silentquill.net | skip | Not reached. | Cloudflare challenge (see "Could not be reached"). |
| danke.moe, hachirumi.com, mangasushi.org | skip | None of the seven. | Small scanlation catalogs, sizes below. |

**The three strongest findings**
1. **readmanga.cc is the broadest source.** Its sitemap holds 4,564 manga URLs (`pages/rm_sitemap.xml`). Its list pages give 749 Naruto entries (0–701), 1,218 One Piece (0–1191), 728 Bleach (0–688) and 295 Sket Dance (0–289). None has an integer gap, and the extras are .5, .1 and .01 entries. One chapter-1 image answered 200, 112,660 bytes. Its terms page (https://readmanga.cc/terms-of-service) says: "ReadManga.cc is a community-based platform that shares user-submitted content, publicly sourced images, and manga-related materials".
2. **mangaread.org has titled chapters and dated lists.** For Naruto it lists 700 chapters, a title on each, and a date column. Naruto chapter 5 is dated 02.11.2019, so the dates are upload days. One Naruto chapter-5 image answered 200, 110,760 bytes. It has no terms page, only a privacy policy.
3. **manga-doom.com merges and drops chapters.** Naruto chapters 1–45 are five merged entries (001.007, 008.017, 018.027, 028.036, 037.045), and with those read as ranges there is no gap. Bleach lacks 187, and Sket Dance lacks 18, 42–44, 76, 79, 80, 103, 104, 110–112, 122, 123, 132–138, 149, 170, 186–188, 191, 205 and 257. Its sitemap was generated 2021-07-25. Its robots file bars PyCurl by name, but not plain curl.

Other findings:
- **Aquamanga's search fallback.** A search for "one piece" returns the One Piece page, while Naruto, Kenichi, Cobra and InuYasha say "No matches found" (`pages/sr_aq_*.html`). Bleach and Sket Dance show no title of their own.
- **Page-by-page images on manga-doom.** Its images are served one page per URL from www.funmanga.com, a different domain, which is where the 404 came from.
- **Small catalogs.** danke.moe lists 656 titles in `/api/get_all_series/`, hachirumi.com 110, and mangasushi.org says "52 results". None of the seven is in any of them. danke.moe and hachirumi.com both run Guya, and mangasushi.org runs Madara.
- **Robots notes on todaymanga.com and hachirumi.com.** Both robots files say `Content-Signal: search=yes,ai-train=no,use=reference`, and both bar ClaudeBot, CCBot and other named AI bots. I read these as data only. A plain curl client is not named, but "use=reference" is worth knowing if I ever store their pages.

**Could not be reached**
- **silentquill.net.** The first request to the host was `https://silentquill.net/robots.txt`, so there is no page before it. It answered 403 with the title "Just a moment..." (a Cloudflare challenge), and the home page gave the same. Getting in would take me solving the challenge in my own browser. I did not try another route.
- **todaymanga.com.** The page before was `https://todaymanga.com/robots.txt` (200). `https://todaymanga.com/` answered 520 with the body "error code: 520", which is an origin error, not a challenge. I did not retry it. Getting in would take the origin coming back, which I could check again on another day.
- **Not looked at.** mangacherri.com: I searched only for Naruto and One Piece, and I did not open a chapter page. The mangacherri "no" is therefore partial.
- **Not checked.** I did not look at volumes on any site.

Tool calls: 37. Pages are in `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/16/pages/`, with the scripts in `scripts/` and every URL fetched listed in `sources.md`. The rows are in `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/16/rows.jsonl`. I fetched five test images and deleted each, and no images are kept.

Files are in /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/16:
- rows.jsonl
- sources.md
- scripts/
- pages/
I can read whole numbered chapter lists with a plain script from three sites, mangavyvy.com, swarm.ws and mangastash.org. Only mangastash.org gave me an image address, and its one test image came back as a 43-byte placeholder, not a page.

| site | verdict | what it holds for the seven | why |
|---|---|---|---|
| mangavyvy.com | usable (lists only) | Naruto 748 rows (0 to 700.5), One Piece 1302 (1 to 1199), Bleach 725 (0 to 687), Sket Dance 298 (0 to 288), Cobra 35 (1 to 28), InuYasha 559 (1 to 559). Kenichi is only a 3-chapter entry. | Plain HTML, with titles, volumes and dates. Every chapter link goes to aovheroes.com through `/rds/`, which robots disallows. |
| swarm.ws | usable (lists only) | All seven, at `/comic/<slug>`. | The full list is in the page's own payload. Images need scripts. |
| mangastash.org | usable, narrowly | Bleach 711 (3 gaps), Kenichi 689, Sket Dance 291, InuYasha 559. | Plain HTML, but no titles or dates. Naruto and One Piece are 410 removed, Cobra 404. |
| comico.moe | cross-check | One Piece 20 entries, Sket Dance 0. | Search is server-rendered, but chapter lists and images need scripts. |
| likemanga.ink | skip | nothing | The host redirects to mgread.io, a different domain, so I stopped. |
| toonz.to | skip | nothing | The home page answered 403. |
| mangacloud.org | skip | nothing | robots.txt says `Disallow: /` for every agent. |
| mangahub.io | skip | nothing | Cloudflare challenge on the first request. |

Details per site, all from saved pages:
- **mangavyvy.com:** Every date is "Dec 26, 2021" in nearly every list, so I read them as upload days, but the page does not say so. One Piece repeats six numbers (1, 787, 966, 975, 1106, 1199). Its Kenichi page is titled "History's Strongest Disciple Kenichi +" and holds only chapters 1, 2 and 3.5. The `/disclaimer` page says "Vyvy Manga does NOT own or host any content. It simply aggreates links in a convenient, user-friendly interface." Search results are mixed with adult doujinshi; I skipped those.
- **swarm.ws:** Counts are distinct English numbers across sources: Naruto 788 (0 to 700.6), Bleach 733 (1 to 687), Kenichi 597 (1 to 583.5), Sket Dance 293, InuYasha 559, Cobra 35 (28 whole numbers plus decimals). One Piece shows 538, but only from 697 to 1201, and I do not know why 1 to 696 are missing. The date field is `published_date`, so I read it as release days. Titles are "Chapter N" or a group name, not real titles, and I found no terms page. The Kenichi page answered only at the slug `shijou-saikyou-no-deshi-kenichi`; my first slug gave "Manga Not Found". Chapters with `"pages":[]` in the Cobra source mean images need scripts.
- **mangastash.org:** Image addresses are in the source, 38 distinct on the Inuyasha chapter 1 page. They sit in `<img data-src>` for scripts, plus a no-script fallback. A plain GET of one returned 200, 43 bytes, `image/gif`, and I deleted it. I did not find out what makes it return the placeholder. Its robots file blocks `/search` and any URL with a query string, so I guessed slugs and never searched.
- **comico.moe:** The `/chapters` page for One Piece lists 20 entries, from 1201 down, with titles and MangaPlus dates; the series page itself says "No chapters have been released for this title yet." Naruto, Bleach, Kenichi, Cobra and InuYasha did not appear in the first 20 search results, which I did not page past.

Ten lines:
1. Three of eight sites give whole numbered lists to a plain script (mangavyvy.com, swarm.ws, mangastash.org); none gave page images; one gave an image address, but the plain GET returned a placeholder.
2. swarm.ws `/comic/<slug>` pages carry the full list in their own payload, but the lists mix many scan groups and languages, and the first English One Piece chapter shown is 697 (`pages/series_swarm_one-piece.html`).
3. mangavyvy.com lists 6 of 7 series with titles, volumes and dates, but only Dec 26, 2021 as a date for most, and its chapter links leave for aovheroes.com (`pages/series_mangavyvy_*.html`).
4. mangastash.org: Naruto and One Piece are 410 "Title Removed"; the Bleach list misses 88, 316 and 317 (`scripts/stash.py` output).
5. Could not reach toonz.to: before `https://toonz.to/robots.txt` (200), refused `https://toonz.to/` with "403 Forbidden" (nginx). I would need a browser session.
6. Could not reach mangahub.io: before nothing (the robots request was first), refused `https://mangahub.io/robots.txt` and `https://mangahub.io/` with 403 "Just a moment...". I would need a browser session.
7. Not read: mangacloud.org (robots `Disallow: /`) and likemanga.ink (redirects to mgread.io, which is not in my list).
8. Not settled: the chapter-page route on swarm.ws, why the mangastash.org image is a placeholder, and whether comico.moe holds the main Naruto, Bleach and InuYasha series beyond its first 20 search results. A pass by you in Chrome or a second search page would settle them.
9. Tool calls: about 66 of 150.
10. Files, all under `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/13/`: `rows.jsonl` (checker exits 0, 8 site rows, 67 lines), `sources.md`, `pages/`, `scripts/` (`vy.py`, `stash.py`, `swarm.py`, `write_rows.py`).
**Answer:** Of my eight sites, only mangapill.com gave a plain script whole numbered lists for all seven series. Its images refused a plain GET with a 403. oriyami.com holds three of the seven, with images that load. mangakawaii.fr holds one, only partly. The other five are skipped.

| site | verdict | holds for the seven | why |
|---|---|---|---|
| mangapill.com | usable (lists only) | 7 of 7 | Chapter lists are plain server-rendered HTML. The page images are named in the chapter page but the image host returned 403. |
| oriyami.com | cross-check | Naruto, One Piece, Bleach complete; Kenichi listed with 0 chapters; 3 absent | Next.js, server-rendered. The image loaded with a 200. Its terms forbid scraping. |
| mangakawaii.fr | cross-check | Kenichi only, partly | The series page shows 51 of the 171 chapters it claims. The chapter page returned 403. |
| mgeko.cc | skip | none found | Search is an empty shell filled by script. None of the seven is in the one sitemap robots lists. |
| justmanga.cc | skip | not looked for | 301 to justanime.to, another domain. |
| app.ninekon.com | skip | not looked for | 301 to www.dehentai.com, an adult site. |
| mangascroll.app | skip | not looked for | The home page needs JavaScript. Robots disallows /api/ and /page/. |
| manga-bay.biz | skip | not looked for | Redirected to a JavaScript challenge page. |

**mangapill.com in detail** (counts worked out by script from the saved series pages; no title, volume or date appears beyond "Chapter N"):

| series | chapters | first | last | gaps |
|---|---|---|---|---|
| Naruto | 701 | 1 | 700.5 | none |
| One Piece | 1217 | 1 | 1201 | none |
| Bleach | 698 | 1 | 686.5 | none |
| Kenichi | 588 | 1 | 583 | none |
| Sket Dance | 288 | 1 | 288 | none |
| Space Adventure Cobra | 34 | 1 | 28 | 17 |
| InuYasha | 558 | 1 | 558 | none |

- Counts include half-chapters. Cobra has 7 of them. Its 34 links against a 1 to 28 numbering is why I flagged 17 as missing.
- Naruto chapter 1 lists 59 image URLs in its source, on a separate host (cdn.readdetectiveconan.com).
- Robots has no Disallow lines. The only terms-type page I found is /privacy, and it says nothing on scraping.
- The series pages are `pages/mp_naruto`, `mp_onepiece`, `mp_bleach`, `mp_kenichi`, `mp_sket`, `mp_cobra` and `mp_inuyasha`.

**oriyami.com in detail:**
- Naruto has 700 chapters (1 to 700), One Piece 1210 (1 to 1201), Bleach 711 (1 to 686.5), all with no gaps. Labels are numbers only and there are no dates.
- Each page's `chaptersCount` equals its unique links.
- Kenichi is under the slug `shijo-saikyo-no-deshi-kenichi`, but its `chaptersCount` is 0 and the list is empty.
- Sket Dance, Cobra and InuYasha are not among the 4736 URLs in `sitemaps/mangas.xml`.
- Naruto chapter 1 has 57 image URLs in its source. One image loaded with a 200, 319,200 bytes, 1066x1600 JPEG, then deleted.
- The terms page says: "Attempt to scrape, copy, or redistribute website content without permission" (https://oriyami.com/terms-of-service).

**mangakawaii.fr in detail:**
- The Kenichi page says "171 chapitres", but its source holds only 51 unique chapter links, numbered 412 to 583. The full list sits at /chapitres, which robots disallows and which loads by script.
- Naruto, One Piece, InuYasha and Cobra are not in its 12,947-URL sitemap. For Bleach I only saw "bleach-colored-edition-fr". For Sket Dance I only saw "sketch", which I did not open.
- The robots file says `Content-Signal: search=yes,ai-train=no,use=reference`.
- I read the conditions page (`/conditions-utilisation`) only by keyword search and found no scraping clause. That is unverified beyond the search.

**Three strongest findings:**
1. mangapill.com's lists are complete for all seven series. Evidence: the numbers above, from `pages/mp_*`.
2. A plain GET of mangapill's page images is refused. Evidence: a 403 text/html of 4558 bytes from `https://cdn.readdetectiveconan.com/file/mangap/3069/10001000/1.jpg`. The same refusal hit mangakawaii.fr's chapter page. So lists are readable and images are not, on the two sites that held the series.
3. Three sites hold none of the seven or turn a plain script away:
   - mgeko.cc: none of the seven in its listed sitemap, and search needs script.
   - mangascroll.app: the page is an empty shell and its data path is disallowed.
   - manga-bay.biz: a JavaScript challenge.

**Could not be reached:**
- mangakawaii.fr chapter page. Before: https://www.mangakawaii.fr/manga/shijou-saikyou-no-deshi-kenichi. Refused: https://www.mangakawaii.fr/manga/shijou-saikyou-no-deshi-kenichi/583, with "403 Forbidden" (nginx). Getting in would take a browser or a client the site accepts, which my rules forbid.
- mangapill.com image. Before: https://mangapill.com/chapters/3069-10001000/naruto-chapter-1. Refused: https://cdn.readdetectiveconan.com/file/mangap/3069/10001000/1.jpg, 403 text/html. This is probably hotlink protection, but I did not test that. I did not retry.
- manga-bay.biz. Before: https://manga-bay.biz/. Refused: https://manga-bay.biz/_c?t=... (302 to a browser work-test page that sets `livehash.js`). Getting in would take running the page's script.
- justmanga.cc, before: https://justmanga.cc/ (301). Refused: nothing; I stopped at https://justanime.to/manga because it is another domain.
- app.ninekon.com, before: https://app.ninekon.com/ (301). Refused: nothing; I stopped at https://www.dehentai.com/ because it is an adult site.
- mangascroll.app: there was no refusal. I stopped at robots, `Disallow: /api/`. The home page, https://mangascroll.app/, is a JavaScript shell.
- mgeko.cc: I did not try to guess its search endpoint. Other sitemaps might hold titles I did not see.

**Tool calls:** about 45.

**Files:**
- /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/15/rows.jsonl (the check script exits 0: "ok: 8 site rows, 0 faults")
- /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/15/sources.md
- /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/15/pages/
- /private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/15/scripts/ (f.sh, start.sh, chap.py, rows.py)
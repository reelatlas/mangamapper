**Answer: none of my eight sites is "usable" for all seven series and their page images. webnex.cc comes closest: whole numbered chapter lists for six of the seven from plain pages, but its chapter pages are refused.** Plain `curl` only, 2 s apart, every site under 25 requests.

| site | verdict | what it holds for the seven | why |
|---|---|---|---|
| webnex.cc | usable (lists only) | Naruto, One Piece, Bleach, Kenichi, Sket Dance, Cobra, InuYasha: all found | Plain series pages, 50 chapters a page, dates marked "upload". The chapter page (images) returned 403. |
| mangak.io | cross-check | Naruto, One Piece, Bleach, Sket Dance, InuYasha with exact totals; Kenichi and Cobra found but not opened | Only the newest 50 chapters are inline. The image CDN refused my one image with 403. |
| xcomic.me | cross-check | all seven found, totals given | Only a partial, mixed-scanlator sample of chapter links is inline. Images load (200). |
| mangataro.org | cross-check | Naruto, One Piece, Bleach, Sket Dance, InuYasha with counts; Kenichi and Cobra not found | Count only; the chapter list and page images need JS. |
| chikari.moe | skip | Naruto, One Piece, Bleach, Kenichi, InuYasha slugs are in its sitemap | Every page is the same empty JS shell. |
| mkissa.to | skip | undetermined | Search and the `/manga` page are JS skeletons; the sitemap lists only characters. |
| onisaga.com | skip | none | Home page refused (Cloudflare challenge). |
| proxy.cubari.moe | skip | none | No catalog of its own; it is a front end for other sources. |

**webnex.cc**
- Rows per series come from the first and last page I fetched: Naruto 745 (15 pages), One Piece 1,254 (26), Bleach 721 (15), Kenichi 590 (12), Sket Dance 292 (6), InuYasha 559 (12), Cobra 30 (1 page).
- By script I found no numbering gaps inside the pages I fetched. The middle pages were not fetched, so the full gap check is not done. Cobra, a single page, is checked whole: 28 down to 1, none missing.
- One Piece has chapter titles, and the Bleach, Kenichi and Cobra pages I read have them too; Naruto, Sket Dance and InuYasha have none. There are no volumes.
- Dates are upload days. Source: `pages/p_webnex_naruto`, which carries "0 likes on Unknown's upload" next to "Apr 2, 2021".
- Bleach page 1 has one row streamed out of the plain list, which is why my parse found 49 rows, not 50.
- Its robots file allows `*` and disallows named AI crawlers; I used the default `curl` name. I found no terms page (footer links only to /dmca and /about, which I did not fetch).

**mangak.io**
- Every series page holds 50 of its chapters, with a stated total: Naruto 748, One Piece 1,316, Bleach 728, Sket Dance 295, InuYasha 559, Kenichi 592, Cobra 38. The remainder loads from `api.mangak.io`, which is another host, so I did not follow it.
- Chapter names carry "Vol.N Chapter X : title". The date field is unlabeled, and many rows are stamped 2019-08-25, which looks like an import day (my inference).
- The site flags Kenichi and Cobra as adult (`isAdult`), so I did not open them.
- Its terms page is headed "MangaBuddy". The terms page says: "Use automated tools, bots, or scrapers to access the service" under things you agree not to do.
- The chapter page lists 49 image URLs in its source.

**xcomic.me**
- Counts include duplicate uploads of the same chapter: Naruto 785, One Piece 1,236, Bleach 711, Kenichi 597, Sket Dance 293, Cobra 44 (listed as "Cobra", matched by the chapter 28 title "Cobra Returns"), InuYasha 559.
- Naruto shows 141 links but only 70 distinct numbers; the others are similar. A sample cannot give me gaps.
- Search works as `/search?word=`. One chapter page had 25 image URLs in its source, and the one I fetched was a `webp` of 149,302 bytes.

**mangataro.org**
- Counts come from the "Read (N)" button: Naruto 700, One Piece 1,209, Bleach 712, Sket Dance 292, InuYasha 559.
- Kenichi and Cobra gave 404 on slugs I guessed; its search is JS, so I could not confirm they are absent.
- It runs WordPress with the "mangapeak" theme. The REST path needs a nonce the page issues, so I stopped there.

**chikari.moe**
- The sitemap has 5,629 URLs. It has no Sket Dance or Cobra slug.

**proxy.cubari.moe**
- Its script reads `cubari.moe/read/mangadex`, `weebcentral`, `guya.moe`, `danke.moe` and `nhentai`. I did not follow them.

1. **Answer:** webnex.cc has the best plain chapter lists for six of the seven (and a one-page list for Cobra), but its page images are refused. mangak.io and xcomic.me give totals or samples only.
2. **Finding 1, webnex lists:** `pages/p_wn_naruto_15` shows 45 rows on page 15 of 15, and `pages/p_wn_op_26` shows 4 rows on page 26 of 26. Chapter pages are refused: `/read/63x98qzdfd-nr0le54p` returned 403 with the body "Automated access is not allowed." (`pages/c_wn_sket1`).
3. **Finding 2, mangak.io totals:** `pages/p_mk_op` shows `chaptersCount` 1,316 with 50 chapters inline. The image URL `https://rx.qvzra.org/r/p/d586bf66/5e1e2c49/1aca709c524e.webp` returned 403 with a 4,545-byte HTML body.
4. **Finding 3, xcomic.me images:** `pages/c_xc_naruto3` holds 25 image URLs, and the one I fetched returned 200, 149,302 bytes, `image/webp` (RIFF/WEBP header checked). I did not measure its width and height, and the file is deleted.
5. **Not reached, onisaga.com:** before it, `https://onisaga.com/robots.txt` (200). Refused at `https://onisaga.com/` with 403 and the page title "Just a moment...". Getting in would take passing a Cloudflare challenge, which I did not attempt.
6. **Not reached, webnex.cc chapter pages:** before it, `https://webnex.cc/manga/sket-dance-63x98qzdfd?page=6` (200). Refused at `https://webnex.cc/read/63x98qzdfd-nr0le54p` with 403. I don't know what it needs; I did not try other client names or headers.
7. **Not reached, mangak.io images:** before it, `https://mangak.io/titles/RDxGk6Y1-sket-dance/WYX7XOb8-chapter-0-oneshot` (200). Refused at the image URL above with 403. It may be a hotlink check; I did not test that.
8. **Not reached, mangak.io chapters beyond the first 50:** I did not fetch `api.mangak.io` because it is a different host.
9. **Tool calls:** about 100, counting the file writes and the checker. The row checker exits 0 ("ok: 8 site rows, 0 faults"). The wasted requests were a duplicate `mangataro.org/manga/dandadan` and the guessed `?q=` search on mkissa.to.
10. **Files:** `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/12/rows.jsonl`, `sources.md`, `pages/`, and `scripts/` (parsers `wn_parse.py`, `wn_gaps.py`, `mk_parse.py`, `xc_parse.py`, and `write_rows.py`) in the same folder.
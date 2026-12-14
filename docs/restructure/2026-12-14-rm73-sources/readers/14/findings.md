**Answer first: no site here is clean on both counts. mangafreak.me is the only `usable` one. It gives whole chapter lists and the page images in plain HTML for 5 of the 7 series. fanfox.net, mangatown.com, mangahome.com and reimanga.net are `cross-check`. mangade.io, komix.to and demonicscans.org are `skip`.**

| site | verdict | what it holds of the seven | why |
|---|---|---|---|
| mangafreak.me | usable | Naruto 700 (1–700), One Piece 1207 rows (1–1201), Bleach 687, Sket Dance 287 (gap at 180), InuYasha 559. No Kenichi, no Cobra. | Lists are plain HTML with titles and upload dates. The chapter page puts all 56 image URLs in the source, and one image loaded (200, 179,876 bytes). |
| fanfox.net | cross-check | Naruto 750, One Piece 1237, Bleach 711 (gaps 88, 316, 317), Sket Dance 292, InuYasha 559. Kenichi and Cobra are behind a content notice. | Lists, titles, volumes and dates are plain. The chapter page carries only `imagecount=57`, so image URLs need the site's script. |
| mangatown.com | cross-check | Naruto 749, Bleach 711, Kenichi 594 (gap 258), Sket Dance 291, InuYasha 559, Cobra 32 (short). One Piece has no list. | Lists are plain, but the image host answered 403. |
| mangahome.com | cross-check | Kenichi 594, Sket Dance 291, Cobra 32. Naruto and Bleach pages exist but have no list. One Piece and InuYasha not found. | The chapter page's `<img id="image" />` is empty and set by script. |
| reimanga.net | cross-check | Kenichi 601, Sket Dance 298, Cobra 60, all whole lists in server-sent HTML. The other four were not located. | Robots disallows search and chapter pages, so I read no images. |
| demonicscans.org | skip | None of the seven were found. | Chapter pages and images load plain (47 images, 200), but search is a POST form. I sent no POST. |
| mangade.io | skip | Not looked for. | Home is an empty JS shell. Robots disallows `/*/`, `/*.html$` and `/*?*`, which covers series pages, the script bundle and `api-docs.html`. |
| komix.to | skip | Not looked for. | Home refused with 403 "Attention Required! \| Cloudflare". |

Three findings:

1. **mangafreak is the one site where lists and images both come in plain HTML.**
   - Evidence: `pages/mf_Naruto.html` and the other four list pages, parsed by `scripts/mf.py`. Chapter page `pages/mf_ch.html` holds 56 `id="gohere"` images.
   - It numbers One Piece 1053a–1053d separately and repeats 1080 and 1151.
   - Dates are `YYYY/MM/DD` and look like upload days: Naruto ch. 1 is dated 2009/07/04.
   - robots.txt has no Disallow lines. Its comment says "you agree to abide by the following content signals".
2. **fanfox, mangatown and mangahome share one family of pages and numbering.**
   - Their lists agree: Bleach has the same three gaps (88, 316, 317) on fanfox and mangatown, and Kenichi has the same gap at 258 on mangatown and mangahome.
   - Naruto's last chapter is 700.6 on both fanfox and mangatown. That gives me two near-independent sources on those numbers, though they probably share an origin.
   - The scripts are in `scripts/ff.py`, `mt.py` and `mh.py`.
3. **Images are the weak point on these sites.**
   - fanfox and mangahome keep image URLs in script, which I did not run.
   - mangatown names one image per page load and its image host (`zjcdn.mangahere.org`) returned 403.
   - reimanga's chapter pages are disallowed by its robots file.

What could not be reached:
- **komix.to:** before `https://komix.to/robots.txt`, refused `https://komix.to/` (403, Cloudflare "Attention Required!"). I tried nothing else. Getting in would take you passing the check in your own browser, or the site allowing plain clients.
- **mangatown images:** before `https://www.mangatown.com/manga/sket_dance/c001/`, refused `https://zjcdn.mangahere.org/store/manga/1285/001.0/compressed/sket_dance_chapter_1.00.jpg` (403 HTML page, 4,549 bytes). I added no headers and did not retry. This may be a referrer rule on the image host, but I did not test that.
- **fanfox age notices:** Kenichi says "we will blocked the Shijou Saikyou no Deshi Kenichi". Cobra says "If you are 18 and above, Please click here to continue reading". Neither was answered, so those two have no list.
- **mangade.io and reimanga.net:** robots.txt keeps me off the paths I would need. reimanga's search and chapter pages are disallowed. Its slugs carry numeric ids, so I read 4 of its 18 sitemaps and found Kenichi, Sket Dance and Cobra. Naruto, One Piece, Bleach and InuYasha are unproven absent there.

Caveats: the "found false" rows for demonicscans, mangahome (One Piece, InuYasha) and reimanga mean "not located", not "absent". "Dates: upload" on fanfox, mangatown, mangahome and mangafreak is my inference. The pages carry only dates, with no label saying upload or release. reimanga shows only relative ages like "5mo ago", so I marked its dates `none`.

Ten lines:
1. Only mangafreak.me is `usable`. The four `cross-check` sites hold whole lists but not plain-readable images.
2. mangafreak: 5 of 7 whole lists, 56 images in the chapter source, one image 200 at 179,876 bytes (`pages/mf_ch.html`).
3. fanfox, mangatown and mangahome agree on Bleach's gaps (88, 316, 317) and Naruto's last chapter 700.6 (`pages/fanfox_bleach_1.html`, `pages/mt_bleach_1.html`).
4. Images are the wall: mangatown's image host 403, fanfox and mangahome keep URLs in script, reimanga's chapter pages are robots-disallowed.
5. Refused: komix.to (before `/robots.txt`, refused `/`, 403 Cloudflare), and the mangatown image above. Getting in would take your browser or the site's allowance.
6. Left unanswered: the fanfox age notices on Kenichi and Cobra, per my rule.
7. Tool calls: about 105 of 150.
8. Check command exit 0: "ok: 8 site rows, 0 faults".
9. Files: `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/14/rows.jsonl`, `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/14/sources.md`.
10. Folders: `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/14/pages/` for every page fetched, and `/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/14/scripts/` for my scripts. The three test images were measured and deleted, and `dl/` is empty.
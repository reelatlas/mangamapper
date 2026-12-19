# Attack on Titan: RM81 verdict b (asks 17, 34-44), adversarial read

Nothing is refuted: the retire, the change and ask 43 all hold, and every quote I checked is in the fetched bytes. The three keeps I sampled are 36, 40 and 44; asks 17, 34, 37, 39, 41 and 42 were not read.

| row | stored | verdict proposes | verifier |
|---|---|---|---|
| N7 entry 165790 (ask 35) | no row: no component, series or related-work row carries 165790 anywhere in the database | retire | holds |
| ep 89 (ask 36) | canon, special, component 162314, 2023-11-05 | keep | holds |
| related work @25.5, No Regrets 20811 (ask 38) | filler, origin halo, 2014-12-09, note "decision (d) candidate" | note only: "minted as its own series attack-on-titan-no-regrets (decision (d), 2026-09-06)" | holds with note |
| related work @14.5, chibi theatre 19391 (ask 40) | filler, origin halo, 2013-07-17, title repaired | keep | holds |
| related work @27.5, Attack on Skytree 110640 (ask 43) | filler, origin halo, air_date 2017-04-10 | keep | holds with note |
| related work @3.5, OVA 18397 (ask 44) | mixed, origin halo, chapter null, volume 5 | keep | holds with note |

## One line per attacked row

- **ask 35 | retire | HOLDS** | AniList's API (`https://graphql.anilist.co`) gives 165790 as "Kekkon Suru tte, Hontou desu ka / 365 Days to the Wedding", TV, 12 episodes, 2024-10-03 to 2024-12-19, and 162314 as "Shingeki no Kyojin: The Final Season - Kanketsu-hen Kouhen", SPECIAL, 85 min, 2023-11-05, PREQUEL 146984.
  - The only reader of the map is `scripts/ingest/audit-ui-truth.ts:274`, which looks up `${c.series_id}:${c.anilist_id}` from each component. Episode 89's component is 162314, already reviewed by ask 36's entry, so removing 165790 opens no audit hit.
  - Landing: one entry deleted in `scripts/ingest/lib/rulings/reviewed-specials.ts`, so `docs/rulings.md` line 709 goes and the map's count drops from 27 to 26. No test names the map. The edge bundles hold no "165790", but P3's letter still asks for the rebuild.
  - Origin: the id entered as a typed literal in commit `3e345f3b` (2026-08-23), "'attack-on-titan:165790', // Final Chapters Kouhen = ep 89".
- **ask 38 | change | HOLDS WITH NOTE** | `https://www.kodansha.co.jp/comic/products/0000039927` carries "スピンオフストーリー「悔いなき選択」待望のアニメ化！前編を収録" (released 2014年12月09日). The wiki's API page for "A Choice with No Regrets: Part One" carries "Both episodes are anime adaptations of the spin-off manga ''[[Attack on Titan: No Regrets]]'', illustrated by Hikaru Suruga and written by Gun Snark".
  - The repo side holds: `discovery.ts:514` declares the series (ruled 2026-09-06), `minted-grids.ts:53` holds its two rows, and the database has `attack-on-titan-no-regrets` with anilist_id 20811.
  - Note 1, the same fault elsewhere: `related-works.ts:1118` (the-prince-of-tennis × 20942) still says "decision (d) candidate", while `discovery.ts:522` declares it the series `houkago-no-ouji-sama`. I did not check that one in the database. The third use (mobile-suit-gundam × 104557) says "no mint either way today" and looks current.
  - Note 2, a dropped clause: the wiki sentence continues "and based in turn on the visual novel". AniList tags 20811 source VISUAL_NOVEL and links the manga 85199 as ALTERNATIVE, and Kodansha says "story", not "manga". Filler for this owner is unaffected; "adapts the spin-off manga" rests on the wiki alone.
- **ask 43 | keep | HOLDS WITH NOTE** | `https://shingeki.tv/news/archives/2761` (2017.04.10) carries "『進撃の巨塔』が 2017年4月10日(月)～7月14日(金)にて開催！！ … オリジナルストーリーのアニメ上映". The archived venue page (`https://web.archive.org/web/20170427015101/http://www.tokyo-skytree.jp:80/event/special/shingeki2017/`) carries "2017年4月10日より『進撃の巨塔』～attack on SKYTREE～開催！！". AniList 110640 gives 2017-04-17 for both start and end.
  - "Page gone" is right: the live address answers 301 to `/event/`.
  - Note 1: both verdict sources date the event, not the screening. The sentence that does is Anime News Network's (`https://www.animenewsnetwork.com/news/2017-03-15/new-attack-on-titan-event-anime-to-be-screened-at-skytree-tower/.113456`): "will screen a new \"original story animation\" inside Tokyo Skytree from April 10 to July 14". It is worth adding to `reason_after`.
  - Note 2: no page I read gives 04-17, so AniList's date stays unexplained.
  - Note 3: the kept note still names MAL as a source, which the verdict itself says no agent read.
- **ask 36 | keep | HOLDS** | `https://www.animefillerlist.com/shows/attack-titan` carries "89 The Final Chapters (Part Two) Manga Canon 2023-11-05". en-WP's season 4 wikitext has "EpisodeNumber = SP 2 … 1 hour and 25 minute special" with the episode version at 91-94. `https://shingeki.tv/news/archives/7970` carries "11月5日（日）正午以降に順次配信決定！".
- **ask 40 | keep | HOLDS** | `https://shingeki.tv/season1/products/bd_01.php` lists "映像特典 ｢進撃の巨人｣ちみキャラ劇場“とんでけ！訓練兵団”" on volume 1 and under "2～9巻共通特典". AniList 19391 has english "Attack on Titan Picture Drama", 9 episodes, 2013-07-17 to 2014-03-19. The wiki has "Original run = July 17, 2013 – March 19, 2014".
- **ask 44 | keep | HOLDS WITH NOTE** | `https://www.kodansha.co.jp/comic/products/0000017298` carries "目次 特別編 イルゼの手帳 まだ目を見れない" and "初出 … 『週刊少年マガジン』２０１１年第２・３合併号". `https://shingeki.tv/final/product/oad/` lists "#3.25 … #3.5 イルゼの手帳 … #3.75 困難". Kodansha 0000039895 and 0000039911 each say "完全新作アニメ".
  - The mixed standing rests on the owner's own volume 5, so it is not a T26 case, and chapter null is right for an unnumbered special.
  - Note: the kept note says "AniList carries only the first date", but AniList 18397 shows endDate 2014-08-08 today.

## The suggested check

No such check exists, and the suggestion is sound. The audit asks one way only (is each numbered component in the map); nothing asks whether each map entry matches a component. The related-works map already has the reverse test (`audit-discovery.ts:126-128`, listed as `related_work_ruling_orphan` in `census-kinds.ts:18`). I ran that test read-only over today's 27 entries against 738 components: it lists exactly one, `attack-on-titan:165790`. To satisfy P9 it should be written once for every ruling map keyed on a row's identity, as a listing.

## Refused page

- Before: `https://www.tokyo-skytree.jp/robots.txt`. Refused: `https://attackontitan.fandom.com/robots.txt`, a 403 with a "Just a moment..." challenge. I did not retry it; the wiki was read only through `api.php`, as its record says.
- My first requests (AniList and five robots files, the refused one included) went out as `mangamapper-research/1.0`, the name `wcget.py` sends. Every later request went out as `research-fetch/1.0`, to keep the project's name out of outgoing requests. The wiki's `api.php` was therefore read under a different client name than its refused robots request; the change was not made to get past the refusal.

## Summary

1. The retire (35), the change (38) and ask 43 all hold, as do the sampled keeps 36, 40 and 44; no internal contradiction, and the summary's 10 / 1 / 1 matches the rows.
2. Worth carrying to Sean: the stale "decision (d) candidate" on the-prince-of-tennis × 20942, ANN's sentence for ask 43's reason, and two kept notes that name what is no longer so (MAL in 43, AniList's dates in 44).
3. About 45 tool calls; database reads were selects only; fetched pages are in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81-verify-aotb` and the two query scripts in `/private/tmp/claude-501/s/818849672816/scratchpad/rm81-verify-scripts`.

Sources:
- [AniList GraphQL API](https://graphql.anilist.co)
- [Kodansha, vol 15 limited edition](https://www.kodansha.co.jp/comic/products/0000039927)
- [Kodansha, vol 5](https://www.kodansha.co.jp/comic/products/0000017298)
- [Kodansha, vol 13 limited edition](https://www.kodansha.co.jp/comic/products/0000039895)
- [Kodansha, vol 14 limited edition](https://www.kodansha.co.jp/comic/products/0000039911)
- [shingeki.tv news 2761](https://shingeki.tv/news/archives/2761)
- [shingeki.tv news 3109](https://shingeki.tv/news/archives/3109)
- [shingeki.tv news 7970](https://shingeki.tv/news/archives/7970)
- [shingeki.tv OAD archive](https://shingeki.tv/final/product/oad/)
- [shingeki.tv season 1 volume 1](https://shingeki.tv/season1/products/bd_01.php)
- [Tokyo Skytree event page, archive captured 2017-04-27](https://web.archive.org/web/20170427015101/http://www.tokyo-skytree.jp:80/event/special/shingeki2017/)
- [Anime News Network, 2017-03-15](https://www.animenewsnetwork.com/news/2017-03-15/new-attack-on-titan-event-anime-to-be-screened-at-skytree-tower/.113456)
- [Anime Filler List, Attack on Titan](https://www.animefillerlist.com/shows/attack-titan)
- [English Wikipedia API, Attack on Titan season 4](https://en.wikipedia.org/w/api.php?action=parse&page=Attack_on_Titan_season_4&prop=wikitext&format=json&formatversion=2)
- [AoT Wiki API, A Choice with No Regrets: Part One](https://attackontitan.fandom.com/api.php?action=parse&page=A%20Choice%20with%20No%20Regrets%3A%20Part%20One&prop=wikitext&format=json)
- [AoT Wiki API, Attack on Titan: No Regrets](https://attackontitan.fandom.com/api.php?action=parse&page=Attack%20on%20Titan%3A%20No%20Regrets&prop=wikitext&format=json)
- [AoT Wiki API, Ilse's Notebook (OVA)](https://attackontitan.fandom.com/api.php?action=parse&page=Ilse%27s%20Notebook%3A%20Notes%20from%20a%20Scout%20Regiment%20Member&prop=wikitext&format=json)
- [AoT Wiki API, Ilse's Notebook (chapter)](https://attackontitan.fandom.com/api.php?action=parse&page=Ilse%27s%20Notebook&prop=wikitext&format=json)
- [AoT Wiki API, Chibi Theater](https://attackontitan.fandom.com/api.php?action=parse&page=Chibi%20Theater%3A%20Fly%2C%20Cadets%2C%20Fly!&prop=wikitext&format=json)

import sys,csv
D=sys.argv[1]
notes={
'everythingmoe.com/section':'index section page; entries as section-item data-link',
'robots':'robots.txt',
'mangabaka.org/api.json':'OpenAPI spec, 110 paths, none for chapters/episodes',
'mangabaka.org/developers/dumps':'daily full dumps; schema incl. anime_start/anime_end (MangaUpdates-sourced)',
'mangabaka.org/terms':'wrong path (404)',
'mangabaka.org/about/terms':'ToS: no scraping; API or dumps only',
'license-and-attribution':'CC BY-NC-SA 4.0 for MangaBaka-original data',
'api.mangabaka.org/v1/source':'Naruto record: anime start/end text, totals',
'kuroiru.co/api/manga':'Naruto manga: MU adapt text, MangaBaka totals',
'kuroiru.co/api/anime':'Naruto TV: episode count, no list',
'kuroiru.co/p/terms':'terms: no automated-access clause',
'kuroiru.co/app':'home',
'aniworks.net/anime/12/Naruto/episode/1':'episode page: EN/romaji/JP title, air date, synopsis',
'aniworks.net/anime/12/Naruto':'episode titles list (Naruto TV)',
'aniworks.net/manga/12/Naruto/chapter/1':'chapter page: discussion only',
'aniworks.net/manga/12/Naruto':'chapter numbers 1-700, no titles',
'aniworks.net/terms':'ToS: no scraping clause',
'aniworks.net/docs':'list API (OAuth), no catalog API',
'aniworks.net/about':'about',
'kenmei.co/':'JS-only shell',
'mangadb.org/about-the-data':'sources: publisher catalogs, ANN backbone',
'mangadb.org/series/6010':'Naruto: 72 VIZ volumes with US dates',
'mangadb.org/edition':'volume: ISBNs, dates, no chapters',
'mangadb.org/terms':'ToS: no bulk automated copying that slows site',
'mangadb.org/sitemap':'sitemap',
'mangadb.org/sitemaps/series':'series sitemap',
'mymangaindex.com/manga':'Naruto: counts only',
'mymangaindex.com/terms':'ToS: no harvesting, no commercial use',
'konsumr.com/terms':'ToS: no automated access without permission',
'hoshika.app/':'REFUSED: Cloudflare challenge',
'kurozora.app/':'REFUSED: Anubis proof-of-work bot check',
'anibase.net':'REFUSED: Cloudflare challenge',
'livechart.me':'REFUSED: Cloudflare 403',
'simkl.com/anime':'REFUSED: Cloudflare challenge',
'www.anisearch.com/':'REFUSED: 423 Locked, asks identification',
'medialib.net/anime/a20':'Naruto TV: series-level only',
'medialib.net/legal/tos':'ToS: personal non-commercial transitory use',
'medialib.net/terms':'wrong path (404)',
'medialib.net/sitemap':'anime sitemap, AniList-id URLs',
'notify.moe/api/episode/':'episode record: JP title, air times',
'notify.moe/api/episode':'Episode type doc',
'notify.moe/api/anime':'anime record: episode ids, mappings incl. shoboi',
'/episodes':'episode list: JP titles + air dates',
'notify.moe/terms':'ToS: no HTML scraping, use API',
'notify.moe/api':'API type index',
'notify.moe/search':'search results',
'animeoshi.com/terms':'ToS: no robots/data mining',
'animeoshi.com/about':'about: per-episode review diary',
'novellist.co/':'novel/manhwa directory (ruled out)',
'wheredoestheanimeleaveoff.com/wp-json':'WordPress REST search',
'where-does-the-boruto':'series-level prose start point',
'animechrono.com/franchise':'watch order, canon/filler ranges, no chapters',
'animeschedule.net/api':'API docs: account+app required; no AI training; commercial on permission',
'yomoru.com/methodology':'method: sources, copies count once, confidence labels',
'yomoru.com/series/naruto':'season end points with chapter, confidence',
'yomoru.com/series/food-wars':'season end points in volumes',
'yomoru.com/series/bleach':'series page (not analysed)',
'yomoru.com/series/':'series list page (partial list)',
'yomoru.com/sitemap-en':'956 series URLs',
'yomoru.com/about':'about: one maintainer, AI not a source',
'anica.jp/mcp-api':'REST API + MCP, token required',
'anica.jp/api-terms':'API terms: account, attribution, no competing calendar',
'anica.jp/docs/api':'API docs',
'anime.com/terms':'ToS: no scraping except official APIs',
'weeklyanime.com/':'503 deployment paused',
'otakucalendar.com/robots':'returns an HTML error page, not a robots file',
}
rows=[l.rstrip('\n').split('\t') for l in open(D+'/scripts/fetchlog.tsv')]
out=['# Sources opened (worker 20, 2026-12-14, curl default client name)','','| # | URL | status | saved as | what it holds |','|---|---|---|---|---|']
for i,r in enumerate(rows,1):
    t,u,st,f=r
    n='robots.txt' if u.endswith('robots.txt') and 'otakucalendar' not in u and 'anibase' not in u and 'livechart' not in u else ''
    for k in ([] if n else []): pass
    for k in sorted(notes,key=len,reverse=True):
        if n: break
        if k in u: n=notes[k];break
    if not n and 'robots.txt' in u: n='robots.txt'
    if not n: n='home or listing page'
    out.append(f'| {i} | {u} | {st.split(" ")[0]} | {f} | {n} |')
open(D+'/sources.md','w').write('\n'.join(out)+'\n')
print(len(rows))

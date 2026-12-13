import json, sys
B = sys.argv[1]
R = '/Users/sean/Projects/mangamapper/'
D = '2026-12-12'
extra = [
    dict(id='b-65', q=2, claim="The product plan names library and reader management as a later phase, the kind of list or tracker service AniList's terms name as competing (b-16); nothing of it is built in the code I read.", kind='doc', source=R+'CLAUDE.md', line=4, quote="Read-only comparison first;...library/reader management later.", saved=None, read_by=None, date=D, level='reasoned', check='read CLAUDE.md lines 3-5 beside al-terms.html'),
    dict(id='b-66', q=2, claim="The two src/ files outside generated types that name Wikipedia hold it in code comments (assemble.ts:84, types/anime.ts:139), so the site shows no Wikipedia attribution.", kind='data', source=B+'/scripts/credit-grep.sh', line=None, quote="term=wikipedia files_matching_excl_types=2 files=[src/types/anime.ts src/integrations/supabase/types.ts src/data/catalog/assemble.ts ]", saved=B+'/data/credit-grep.txt', read_by=None, date=D, level='measured', check='grep -rni wikipedia src; read assemble.ts:84 and types/anime.ts:139'),
]
with open(B+'/rows.jsonl','a') as f:
    for r in extra: f.write(json.dumps(r, ensure_ascii=False)+'\n')

def ms(rate_limit=None, identification=None, caching=None, conditional_requests=None, credit=None, data_license=None, robots=None, automated_use=None):
    return dict(rate_limit=rate_limit, identification=identification, caching=caching, conditional_requests=conditional_requests, credit=credit, data_license=data_license, robots=robots, automated_use=automated_use)

sources = [
 dict(source='AniList', hosts=['graphql.anilist.co'], what_we_read='the GraphQL API: media by id batches (daily), 11 ranked lists and up to 150 halo media (weekly), title search for the matcher',
  maker_says=ms(rate_limit='30 req/min while degraded (90 normally); a 1 minute timeout past it, Retry-After sent; a burst limiter with no published numbers; 403 when the API is disabled',
     identification=None, caching=None, conditional_requests=None, credit=None, data_license=None, robots=None,
     automated_use='free under $150 revenue a month; no backup or data-storage use; no hoarding or mass collection; no use in a competing list or tracker service, media data included'),
  we_do=dict(rate_limit='2,200 ms floor between requests in one process (~27/min), plus 2,100 ms between ranked-list pages', identification='no User-Agent set: the runtime default (Node or Deno), no contact, though G16 says every request carries one',
     caching='full payloads staged in ingest tables, refreshed daily', conditional_requests='none (G15: none offered; the endpoint sends cache-control no-cache and no ETag)', credit='none shown on the site', data_license=None, robots=None,
     automated_use='daily full-catalog sweep (~14 requests) and a weekly discovery run (~36 list requests + up to 150 halo media)', cadence='refresh-anilist daily 08:10 UTC; refresh-discovery weekly Sun 10:30 UTC',
     on_429='waits Retry-After (60 s when absent) + 500 ms and retries, uncapped; any other non-OK throws'),
  rows=['b-1','b-2','b-3','b-4','b-5','b-6','b-7','b-8','b-9','b-10','b-11','b-12','b-13','b-14','b-15','b-16','b-17','b-18','b-19','b-20','b-21','b-61']),
 dict(source='AnimeFillerList (AFL)', hosts=['www.animefillerlist.com'], what_we_read='server-rendered show pages /shows/<slug> (and the index on occasional backfills)',
  maker_says=ms(rate_limit=None, robots='User-agent: * Crawl-delay: 10; disallows Drupal admin, search and user paths only', automated_use=None),
  we_do=dict(rate_limit='10 s floor per host in one process', identification='User-Agent naming the client and a contact address', caching='raw page staged with etag and last_modified; pages re-read after 6 days', conditional_requests='If-None-Match and If-Modified-Since sent from the staged values', credit='none shown on the site (G16 says a credits line)', data_license=None, robots='Crawl-delay 10 honored; /shows/ is not disallowed', automated_use='up to 20 pages an hour', cadence='refresh-afl hourly at :40, up to 20 pages older than 6 days',
     on_429='notes the status and goes on to the next page after the 10 s floor; no back-off, no Retry-After read'),
  rows=['b-22','b-23','b-24','b-25','b-26','b-27','b-28','b-31','b-32','b-61']),
 dict(source='AnimeFillerGuide (AFG)', hosts=['www.animefillerguide.com'], what_we_read='show pages /anime/<slug>/',
  maker_says=ms(robots='Content-Signal search=yes, ai-train=no, use=reference, set as a condition of access; ClaudeBot, anthropic-ai, Claude-Web and other AI crawlers disallowed; no crawl delay', automated_use='a use the signals do not name is neither granted nor restricted'),
  we_do=dict(rate_limit='10 s floor per host in one process (the AFL courtesy, chosen)', identification='User-Agent naming the client and a contact address', caching='raw HTML staged; pages re-read after 13 days', conditional_requests='If-None-Match and If-Modified-Since sent', credit='none shown on the site (G16 says a credits line)', data_license=None, robots='nothing disallowed for our User-Agent', automated_use='up to 25 pages a day, parsed into a catalog', cadence='refresh-afg daily 09:20 UTC',
     on_429='notes the status and continues, as AFL'),
  rows=['b-22','b-23','b-24','b-29','b-30','b-33','b-34','b-35','b-36','b-61']),
 dict(source='MangaUpdates (MU)', hosts=['api.mangaupdates.com'], what_we_read='the public API, /v1/series/<id>',
  maker_says=ms(rate_limit='reasonable spacing between requests, no number', caching='employ caching mechanisms', credit='you will credit MangaUpdates when using data provided by this API', automated_use='no deceiving, illegal action, spam or damage to the database'),
  we_do=dict(rate_limit='1,500 ms sleep before every request', identification='User-Agent naming the client and a contact address', caching='full payload staged; each series re-read about weekly', conditional_requests='none', credit='none shown on the site, though G16 and architecture.md say a footer credit exists', data_license=None, robots=None, automated_use='up to 20 series a day, plus mu-backfill on new series', cadence='refresh-mu daily 09:50 UTC',
     on_429='returns null, no retry, caller moves on after the next 1.5 s sleep'),
  rows=['b-37','b-38','b-39','b-40','b-41','b-44','b-45','b-62','b-63']),
 dict(source='MangaDex', hosts=['api.mangadex.org'], what_we_read='the API title search /manga?title=, as the AniList-to-MU id bridge',
  maker_says=ms(rate_limit='about 5 requests a second per IP; persisting after 429s brings a temporary IP ban', identification='a User-Agent is required and must not be spoofed', automated_use='500 requests where 1 would do are throttled or blocked'),
  we_do=dict(rate_limit='1,200 ms wait after each search in mu-backfill (the bridge itself has none)', identification='User-Agent naming the client and a contact address', caching='the bridge result is stored as an external id', conditional_requests='none', credit=None, data_license=None, robots=None, automated_use='one search per manga on new-series events', cadence='event only (mu-backfill)',
     on_429='returns null, no retry; the next search follows after 1.2 s'),
  rows=['b-42','b-43','b-46','b-47','b-48']),
 dict(source='Wikipedia (MediaWiki Action API)', hosts=['en.wikipedia.org'], what_we_read='api.php: prefixsearch, search and page wikitext for chapter-list and episode-list pages',
  maker_says=ms(rate_limit='no hard read limit; requests in series; 200 req/min for an unauthenticated bot with a compliant User-Agent; honor Retry-After on 429/503 or wait 5 s; at most 3 concurrent', identification='an informative User-Agent with contact information, or blocking without notice', caching='cache data that keeps', conditional_requests=None, credit='attribution by a link to the article', data_license='CC BY-SA 4.0 or GFDL', automated_use='maxlag for non-interactive tasks; no undue burden on an API'),
  we_do=dict(rate_limit='requests in series; 1 s between titles in volumes-backfill, none within a title', identification='User-Agent naming the client and a contact address', caching='boundaries ingested once per manga, re-run on event', conditional_requests='none', credit='none shown on the site', data_license=None, robots=None, automated_use='no maxlag sent', cadence='event only (volumes-backfill, wiki-episodes-backfill)',
     on_429='throws; Retry-After not read'),
  rows=['b-49','b-50','b-51','b-52','b-53','b-54','b-55','b-56','b-57','b-58','b-59','b-60','b-66']),
 dict(source='AniFiller seed (GitHub raw)', hosts=['raw.githubusercontent.com'], what_we_read='AniraTeam/AniFiller data/shows/<slug>.json, the id mapping only',
  maker_says=ms(),
  we_do=dict(rate_limit=None, identification='User-Agent naming the client and a contact address', caching='ids kept in source_map', conditional_requests='none', credit=None, data_license=None, robots=None, automated_use='one file per unmatched AFL slug, in the matcher', cadence='during AFL backfills', on_429='throws on any non-OK other than 404'),
  rows=['b-64']),
]
for s in sources:
    if s['source'].startswith('AniFiller'):
        s['note'] = 'maker pages not read (GitHub terms outside my budget): every maker_says cell is null for that reason, not because GitHub says nothing'

gaps = [
 dict(source='AniList', what='identification: no User-Agent of our own on AniList requests, contrary to our own rule G16', maker_says=None, we_do='runtime default User-Agent, no contact', kind='unstated', rows=['b-2','b-6']),
 dict(source='AniList', what='volume against the ban on hoarding or mass collection: unsettled, since the maker gives no threshold', maker_says='Hoarding or mass collection of data from the AniList API is strictly prohibited.', we_do='the whole catalog re-read and staged in full every day; 11 ranked lists and up to 150 halo media every week', kind='over', rows=['b-14','b-10','b-8','b-9']),
 dict(source='AniList', what='the planned library and reader phase against the competing-service clause (not built; a question for before it is)', maker_says='no use in competing anime and manga list or tracker services, media data included', we_do='the plan names library/reader management as a later phase', kind='over', rows=['b-16','b-17','b-65']),
 dict(source='AnimeFillerList (AFL)', what='on a 429 or 5xx the batch goes on to the next page', maker_says=None, we_do='note and continue after the 10 s floor; no back-off', kind='unstated', rows=['b-26','b-31']),
 dict(source='AnimeFillerGuide (AFG)', what='our use is not one the content signals name', maker_says='search=yes, ai-train=no, use=reference; an unnamed use is neither granted nor restricted', we_do='pages parsed into a catalog of episode types and chapter anchors', kind='unstated', rows=['b-33','b-34']),
 dict(source='MangaUpdates (MU)', what='credit', maker_says='You will credit MangaUpdates when using data provided by this API.', we_do='no credit on the site; G16 and architecture.md say there is one in the footer', kind='missing', rows=['b-44','b-62','b-63']),
 dict(source='MangaUpdates (MU)', what='a 429 is treated as a failed fetch', maker_says=None, we_do='null, no retry, next request after 1.5 s', kind='unstated', rows=['b-38','b-45']),
 dict(source='MangaDex', what='no back-off after a 429', maker_says='persisting after 429s triggers a temporary IP ban', we_do='null, no retry, the next search after 1.2 s', kind='missing', rows=['b-42','b-43','b-48']),
 dict(source='Wikipedia (MediaWiki Action API)', what='maxlag', maker_says='non-interactive clients should use the maxlag parameter', we_do='not sent', kind='missing', rows=['b-49','b-54']),
 dict(source='Wikipedia (MediaWiki Action API)', what='Retry-After on 429 or 503', maker_says='honor Retry-After, or wait at least 5 s or back off', we_do='throws on any non-OK; Retry-After not read', kind='missing', rows=['b-49','b-58']),
 dict(source='Wikipedia (MediaWiki Action API)', what='attribution for what is drawn from articles (whether boundary facts and episode titles fall under the license is not settled here)', maker_says='CC BY-SA 4.0; attribution by a link to the article', we_do='no Wikipedia credit on the site', kind='missing', rows=['b-59','b-60','b-66']),
]
with open(B+'/sources.jsonl','w') as f:
    for s in sources: f.write(json.dumps(s, ensure_ascii=False)+'\n')
with open(B+'/gaps.jsonl','w') as f:
    for g in gaps: f.write(json.dumps(g, ensure_ascii=False)+'\n')
print(len(sources), len(gaps))

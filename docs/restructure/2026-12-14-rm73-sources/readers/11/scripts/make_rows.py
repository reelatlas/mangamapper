import json,sys
B=sys.argv[1]; P=B+'/pages/'
rows=[]
def site(**k): rows.append(dict(kind='site',**k))
CS="robots.txt Content-Signal: search=yes,ai-train=no,use=reference; User-agent * Allow: /; ClaudeBot, GPTBot, anthropic-ai and others Disallow: /"
site(site="comix.ws",url="https://comix.ws/",robots=CS,home_status=200,answers_plain="partly",refusal={"before":"https://comix.ws/title/qejdm-the-perfect-seniors-secret","refused":"https://comix.ws/api/v1/manga/qejdm/chapters","how":"403 {\"message\":\"Missing token.\",\"code\":\"missing_token\"}"},js_needed="lists",platform="unknown (own JS app, build dir /assets/build/, SSR title pages)",terms="none found; robots comment: \"As a condition of accessing this website, you agree to abide by the following content signals\"",verdict="skip",why="Title pages render a first and last chapter link only; the list API needs a token; no server-side search, so none of the seven could be found")
site(site="mangadot.net",url="https://mangadot.net/",robots=CS,home_status=200,answers_plain="partly",refusal={"before":"https://mangadot.net/api/search?search=naruto&limit=8","refused":"https://mangadot.net/api/manga/109/chapters","how":"401 application/problem+json auth_required, authentication required"},js_needed="lists",platform="unknown (React Router app shell with SSR, Cloudflare)",terms="none found (a /dmca link only, not fetched); robots comment: \"As a condition of accessing this website, you agree to abide by the following content signals\"",verdict="cross-check",why="Plain JSON search (/api/search?search=) finds six of the seven with a chapter_count, but the chapter list endpoint I tried answered 401 and the title page SSRs 9 of 172 rows")
site(site="mangafire.to",url="https://mangafire.to/home",robots="User-agent: * Disallow: (empty, nothing disallowed); no sitemap named",home_status=200,answers_plain="no",refusal={"before":"https://mangafire.to/","refused":"https://mangafire.to/api/v2/filter-options","how":"403 {\"message\":\"Missing token.\",\"code\":\"missing_token\"}"},js_needed="both",platform="unknown (JS app shell, empty div#root, assets on s.mfcdn.nl, 'mf24' build)",terms="none found",verdict="skip",why="Every path I fetched (/, /filter, /manga/naruto.4, /sitemap.xml) returned the same 4751-byte title-only shell; its JSON API wants a token")
site(site="atsu.moe",url="https://atsu.moe/",robots=CS,home_status=200,answers_plain="yes",refusal=None,js_needed="none",platform="unknown (own JS app shell, Atsumaru; JSON API the app itself calls)",terms="none found; robots comment: \"As a condition of accessing this website, you agree to abide by the following content signals\" (a /community-guidelines and /privacy-policy page exist in the sitemap, not fetched)",verdict="usable",why="Page HTML is an empty shell, but the JSON the app calls answers plain GETs with no token: full numbered chapter lists for six of seven and page images with sizes; Cobra missing")
site(site="mangaball.net",url="https://mangaball.net/",robots="not read: robots.txt answered 403",home_status=403,answers_plain="no",refusal={"before":"(none, first request) https://mangaball.net/robots.txt","refused":"https://mangaball.net/robots.txt and https://mangaball.net/","how":"403, page title 'Attention Required! | Cloudflare'"},js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="Cloudflare block page on first request; not tried another way")
site(site="toonkotsu.com",url="https://toonkotsu.com/",robots=CS,home_status=403,answers_plain="no",refusal={"before":"https://toonkotsu.com/robots.txt","refused":"https://toonkotsu.com/","how":"403, page title 'Just a moment...'"},js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="Home answered a Cloudflare challenge page; not tried another way")
site(site="mangago.me",url="https://www.mangago.me/",robots="User-agent: * Disallow: .xml$ and Disallow: /comments/*",home_status=403,answers_plain="no",refusal={"before":"https://www.mangago.me/robots.txt","refused":"https://www.mangago.me/","how":"403, page title 'Just a moment...'"},js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="Home answered a Cloudflare challenge page; not tried another way")
# atsu series
ids={"Naruto":"Naruto","One Piece":"OnePiece","Bleach":"Bleach","History's Strongest Disciple Kenichi":"Kenichi","Sket Dance":"SketDance","InuYasha":"InuYasha"}
amid={"Naruto":"rSmmf","One Piece":"sVC2A","Bleach":"uUaKY","History's Strongest Disciple Kenichi":"AXbqc","Sket Dance":"k8jgQ","InuYasha":"JOVZn"}
for s,f in ids.items():
    d=json.load(open(P+'atsu_ch_%s.json'%f))['chapters']
    nums=sorted(set(c['number'] for c in d))
    ints=set(int(x) for x in nums if x==int(x))
    miss=[i for i in range(1,int(max(nums))+1) if i not in ints]
    titled=sum(1 for c in d if c['title'] and not c['title'].lower().startswith('chapter'))
    fmt=lambda x:str(int(x)) if x==int(x) else str(x)
    gaps="none" if not miss else str(miss)
    if len(d)!=len(nums): gaps+="; %d rows repeat a number (%d scanlation sources)"%(len(d)-len(nums),len(set(c['scanlationMangaId'] for c in d)))
    rows.append(dict(kind="series",site="atsu.moe",series=s,page="https://atsu.moe/api/manga/allChapters?mangaId=%s"%amid[s],found=True,count=len(nums),first=fmt(nums[0]),last=fmt(nums[-1]),gaps=gaps,titles=titled>len(d)/2,volumes=False,dates="upload",lang="en"))
rows.append(dict(kind="series",site="atsu.moe",series="Space Adventure Cobra",page="https://atsu.moe/collections/manga/documents/search?q=space+adventure+cobra&query_by=title",found=False,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang=None))
# mangadot
mid={"Naruto":109,"One Piece":41,"Bleach":131,"History's Strongest Disciple Kenichi":839,"Sket Dance":1665,"InuYasha":780,"Space Adventure Cobra":5098}
fn={"Naruto":"naruto","One Piece":"one_piece","Bleach":"bleach","History's Strongest Disciple Kenichi":"kenichi","Sket Dance":"sket_dance","InuYasha":"inuyasha","Space Adventure Cobra":"space_adventure_cobra"}
for s,i in mid.items():
    d=json.load(open(P+'dot_api_%s.json'%fn[s]))['manga_list']
    x=[y for y in d if y['id']==i][0]
    rows.append(dict(kind="series",site="mangadot.net",series=s,page="https://mangadot.net/manga/%d"%i,found=True,count=None,first=None,last=None,gaps="list not read: chapters endpoint answered 401; search result lists chapter_count=%s latest_chapter_number=%s"%(x['chapter_count'],x.get('latest_chapter_number')),titles=None,volumes=x.get('has_volumes'),dates=None,lang=None))
for h in ["comix.ws","mangafire.to","mangaball.net","toonkotsu.com","mangago.me"]:
    for s in list(mid):
        rows.append(dict(kind="series",site=h,series=s,page=None,found=False,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang=None))
rows.append(dict(kind="image",site="atsu.moe",chapter_page="https://atsu.moe/api/read/chapter?mangaId=rSmmf&chapterId=PxTxpyIL",images_in_source=59,image_status=200,bytes=240748))
with open(B+'/rows.jsonl','w') as f:
    for r in rows: f.write(json.dumps(r)+"\n")

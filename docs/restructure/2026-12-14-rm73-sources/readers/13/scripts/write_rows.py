import json
R=[]
def site(**k): R.append(dict(kind="site",**k))
def ser(site_,series,page,found,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang=None,note=None):
    d=dict(kind="series",site=site_,series=series,page=page,found=found,count=count,first=first,last=last,gaps=gaps,titles=titles,volumes=volumes,dates=dates,lang=lang)
    if note:d["note"]=note
    R.append(d)
S=["Naruto","One Piece","Bleach","History's Strongest Disciple Kenichi","Sket Dance","Space Adventure Cobra","InuYasha"]
# mangavyvy
site(site="mangavyvy.com",url="https://mangavyvy.com/",robots="User-agent * Allow /; Disallow /api/*, /read/*, /rds/*",home_status=200,answers_plain="yes",refusal=None,js_needed="none",platform="unknown (server-rendered; Semantic UI and jQuery classes; no engine named)",terms="https://mangavyvy.com/disclaimer: \"Vyvy Manga does NOT own or host any content. It simply aggreates links in a convenient, user-friendly interface.\"",verdict="usable",why="Whole numbered lists for 6 of 7 (Kenichi only a 3-chapter entry), server-rendered with titles, volumes, dates; but every chapter link goes to aovheroes.com via /rds/ (disallowed), no images here")
M="https://mangavyvy.com/manga/"
for s,p,c,f,l,t,v in [("Naruto","naruto-bc8",748,"0","700.5",True,True),("One Piece","one-piece-lqj66v1",1302,"1","1199",True,True),("Bleach","bleach-ar8iih++",725,"0","687",True,True),("History's Strongest Disciple Kenichi","historys-strongest-disciple-kenichi-",3,"1","3.5",True,True),("Sket Dance","sket-dance+++",298,"0","288",True,True),("Space Adventure Cobra","cobra",35,"1","28",True,True),("InuYasha","inuyasha-9v+",559,"1","559",True,True)]:
    n={"One Piece":"1307 list rows, 1302 distinct numbers (1, 787, 966, 975, 1106, 1199 listed twice); 1199 dated Nov 19, 2026",
       "History's Strongest Disciple Kenichi":"title on page is 'History's Strongest Disciple Kenichi +'; only 3 chapters (1, 2, 3.5), not the main series run",
       "Space Adventure Cobra":"page title 'Cobra'; description is the space-pirate Cobra; integers 1..28 plus decimals; 1 and 28 listed twice",
       "Naruto":"dates are all Dec 26, 2021 (a bulk day, so upload; page does not say)"}.get(s)
    ser("mangavyvy.com",s,M+p,True,c,f,l,"none (integers "+f+".."+l.split('.')[0]+")",t,v,"upload",None if False else "en",n)
# likemanga
site(site="likemanga.ink",url="https://likemanga.ink/",robots="not read: /robots.txt redirected to https://mgread.io/ and returned an HTML page",home_status=200,answers_plain="no",refusal=None,js_needed="unknown",platform="WordPress (meta generator 'webp-uploads 2.7.1' is a WordPress plugin)",terms="none found",verdict="skip",why="The host redirects (-L) to mgread.io, a different domain; I did not go on there (not in my list, no other domain of the same site)")
for s in S: ser("likemanga.ink",s,"https://likemanga.ink/",False,note="not looked for: host redirects to mgread.io")
# toonz
site(site="toonz.to",url="https://toonz.to/",robots="User-agent * Allow /; Content-Signal search=yes, ai-train=no, use=reference; named AI crawlers disallowed",home_status=403,answers_plain="no",refusal={"before":"https://toonz.to/robots.txt (200)","refused":"https://toonz.to/","how":"403, page title '403 Forbidden', nginx/1.28.3 (Ubuntu)"},js_needed="unknown",platform="unknown (nginx 403 page only)",terms="none found",verdict="skip",why="Home page answered 403 Forbidden to curl; stopped there")
for s in S: ser("toonz.to",s,"https://toonz.to/",False,note="not looked for: 403")
# mangacloud
site(site="mangacloud.org",url="https://mangacloud.org/",robots="User-agent * Disallow /",home_status=200,answers_plain="no",refusal=None,js_needed="both",platform="JS app shell (Vite-style index, meta robots noindex, a turnstile-container in the shell)",terms="none found",verdict="skip",why="robots.txt disallows every agent from every path; home is a 2776-byte JS shell")
for s in S: ser("mangacloud.org",s,"https://mangacloud.org/",False,note="not looked for: robots disallows all")
# swarm
site(site="swarm.ws",url="https://swarm.ws/",robots="User-agent * Allow /; Disallow login, signup, settings, profile, bookmarks, history, admin, management, uploads; Sitemap listed",home_status=200,answers_plain="yes",refusal=None,js_needed="images",platform="Next.js app (Turbopack chunks, RSC payload)",terms="none found (no terms link in the home or series pages I read)",verdict="usable",why="Series page at /comic/<slug> carries the full chapter list in its HTML payload for all 7 (One Piece only from 697); many sources and languages mixed, chapter pages and images need JS")
SW="https://swarm.ws/comic/"
for s,p,c,f,l,g,n in [("Naruto","naruto",788,"0","700.6","none (integers 0..700)",None),("One Piece","one-piece",538,"697","1201","none within 697..1201; 1..696 absent from the page","en entries start at 697 in the page payload; why not known"),("Bleach","bleach",733,"1","687","none",None),("History's Strongest Disciple Kenichi","shijou-saikyou-no-deshi-kenichi",597,"1","583.5","none (first guess slug historys-strongest-disciple-kenichi gave 'Manga Not Found')",None),("Sket Dance","sket-dance",293,"0","288","none",None),("Space Adventure Cobra","space-adventure-cobra",35,"1","28","none (integers 1..28, plus decimals)","chapter 001 and 1 both listed"),("InuYasha","inuyasha",559,"1","559","none",None)]:
    ser("swarm.ws",s,SW+p,True,c,f,l,g,False,False,"release","en",(n or "")+(("; " if n else "")+"count = distinct English numbers across sources (many duplicate entries per number); title field is 'Chapter N' or a group name, not a chapter title; dates are published_date"))
site(site="swarm.ws",url="x",robots="",home_status=0,answers_plain="yes",refusal=None,js_needed="images",platform="",terms="",verdict="usable",why="") if False else None
R.append(dict(kind="image",site="swarm.ws",chapter_page="https://swarm.ws/comic/space-adventure-cobra",images_in_source=0,image_status=None,bytes=None))
# mangahub
site(site="mangahub.io",url="https://mangahub.io/",robots="not read: robots.txt answered 403",home_status=403,answers_plain="no",refusal={"before":"none (first request, https://mangahub.io/robots.txt)","refused":"https://mangahub.io/robots.txt and https://mangahub.io/","how":"403, page title 'Just a moment...' (Cloudflare challenge)"},js_needed="unknown",platform="unknown (Cloudflare challenge page only)",terms="none found",verdict="skip",why="Cloudflare challenge on first request; not passed")
for s in S: ser("mangahub.io",s,"https://mangahub.io/",False,note="not looked for: challenge page")
# comico
site(site="comico.moe",url="https://comico.moe/",robots="User-agent * Allow /; Content-Signal search=yes, ai-train=no, use=reference; named AI crawlers disallowed",home_status=200,answers_plain="partly",refusal=None,js_needed="lists",platform="Nuxt (window.__NUXT__ in source; a Comick-style catalog)",terms="https://comico.moe/term: \"comico.moe is a reading and community service. By using it, you agree to use it lawfully, respect other users and avoid interfering with the service or its providers.\"",verdict="cross-check",why="Search is server-rendered; One Piece /chapters page lists 20 chapters (MangaPlus links, titles, dates); Sket Dance page says no chapters; the other main series not in the first 20 search results; reader page has no images without JS")
C="https://comico.moe/manga/"
ser("comico.moe","Naruto","https://comico.moe/search?q=naruto",False,note="first 20 results: Boruto, doujinshi, spin-offs; no main Naruto (not searched past page 1)")
ser("comico.moe","One Piece",C+"6d1d5756-d432-434a-a940-83f5858d9a23/chapters",True,20,"1201","1 (oldest of the 20 entries; newest 1201)","not a whole list: 20 entries only",True,False,"release","en","dates 'MangaPlus · Dec 6, 2026' style; series page itself says 'No chapters have been released for this title yet'")
ser("comico.moe","Bleach","https://comico.moe/search?q=bleach",False,note="first 20 results are doujinshi, 'unforgivens', 'Hell Arc'; no main Bleach")
ser("comico.moe","History's Strongest Disciple Kenichi","https://comico.moe/search?q=kenichi",False)
ser("comico.moe","Sket Dance",C+"15dd32d9-4227-4183-8a11-166b404f9c44",True,0,None,None,None,None,None,None,"en",note="page says 'No chapters have been released for this title yet'")
ser("comico.moe","Space Adventure Cobra","https://comico.moe/search?q=cobra",False)
ser("comico.moe","InuYasha","https://comico.moe/search?q=inuyasha",False)
R.append(dict(kind="image",site="comico.moe",chapter_page="https://comico.moe/reader/9d99983d-c897-4763-8273-573b9f8438a2",images_in_source=0,image_status=None,bytes=None))
# mangastash
site(site="mangastash.org",url="https://mangastash.org/",robots="User-agent * Allow /; Disallow /account/, /admin/, /search, /random, /comment/, /*?*, /api/, /cache/, /t/ and more; named AI crawlers disallowed",home_status=200,answers_plain="partly",refusal=None,js_needed="images",platform="unknown (custom server-rendered pages, Cloudflare in front)",terms="https://mangastash.org/terms: \"By using this site, you agree to a few simple ground rules that help keep things running smoothly for everyone.\"",verdict="usable",why="Series pages /<slug>/ list chapters in plain HTML for 4 of 7 (Naruto, One Piece 410 removed, Cobra 404); no titles or dates; image URLs are in the source but a plain GET returned a 43-byte GIF")
MS="https://mangastash.org/"
ser("mangastash.org","Naruto",MS+"naruto/",False,note="HTTP 410, page title '410 - Title Removed'")
ser("mangastash.org","One Piece",MS+"one-piece/",False,note="HTTP 410, page title '410 - Title Removed'")
for s,p,c,f,l,g in [("Bleach","bleach",711,"0","687","88, 316, 317 missing (integers 0..687)"),("History's Strongest Disciple Kenichi","historys-strongest-disciple-kenichi",689,"1","675","none"),("Sket Dance","sket-dance",291,"0","288","none"),("InuYasha","inuyasha",559,"1","559","none")]:
    ser("mangastash.org",s,MS+p+"/",True,c,f,l,g,False,False,"none","en","count = distinct data-num values; each row shows only 'Ch. N' and page count")
ser("mangastash.org","Space Adventure Cobra",MS+"space-adventure-cobra/",False,note="HTTP 404 on the guessed slug; search is disallowed by robots")
R.append(dict(kind="image",site="mangastash.org",chapter_page=MS+"inuyasha/chapter-1",images_in_source=38,image_status=200,bytes=43))
with open("rows.jsonl","w") as fh:
    for r in R: fh.write(json.dumps(r)+"\n")

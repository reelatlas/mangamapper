import json
R=[]
def site(**k): R.append(dict(kind="site",**k))
def ser(site_,series,page,found,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang="en",note=None):
    d=dict(kind="series",site=site_,series=series,page=page,found=found,count=count,first=first,last=last,gaps=gaps,titles=titles,volumes=volumes,dates=dates,lang=lang)
    if note: d["note"]=note
    R.append(d)
def img(**k): R.append(dict(kind="image",**k))
S=["Naruto","One Piece","Bleach","History's Strongest Disciple Kenichi","Sket Dance","Space Adventure Cobra","InuYasha"]
CS="Content-Signal search=yes, ai-train=no, use=reference; User-agent * Allow /; named AI crawlers (ClaudeBot, GPTBot etc.) Disallow /"
# webnex
H="webnex.cc"
site(site=H,url="https://webnex.cc/",robots=CS+"; Sitemap listed",home_status=200,answers_plain="partly",refusal={"before":"https://webnex.cc/manga/sket-dance-63x98qzdfd?page=6","refused":"https://webnex.cc/read/63x98qzdfd-nr0le54p","how":"403, body 'Automated access is not allowed.' (32 bytes)"},js_needed="none",platform="Next.js app (RSC payload in page source; no theme named)",terms="none found (footer links /dmca and /about only; terms page not fetched)",verdict="usable",why="Series pages answer plain with 50 numbered chapters a page, 6 to 26 pages a series, dates marked upload; the chapter page (images) is refused with 403 'Automated access is not allowed.'")
W="https://webnex.cc/manga/"
ser(H,S[0],W+"naruto-1999-kishimoto-masashi-duqtl6myyz",True,745,"1","700.5","only pages 1 and 15 of 15 fetched; no break inside either (the 677 hit at page 1 edge is the page boundary); includes decimals 1.007, 700.1-700.5",False,False,"upload",note="count = 14*50+45 rows from page 15 of 15; 15 pages total")
ser(H,S[1],W+"one-piece-dllodev7q8",True,1254,"0","1201","only pages 1 and 26 of 26 fetched; no break in either",True,False,"upload",note="count = 25*50+4 rows; titles on 11 of 50 rows of page 1")
ser(H,S[2],W+"bleach-7grhs7byoa",True,721,"0","686.5","only pages 1 and 15 of 15 fetched; page 1 has one row streamed outside the plain list (the missing 685)",True,False,"upload",note="count = 14*50+21 rows")
ser(H,S[3],W+"shijou-saikyou-no-deshi-kenichi-1v8h33gpvl",True,590,"1","583","only pages 1 and 12 of 12 fetched; no break in either",True,False,"upload",note="count = 11*50+40; titles on last page 40 of 40 rows, page 1 only 1 of 50")
ser(H,S[4],W+"sket-dance-63x98qzdfd",True,292,"0","288","only pages 1 and 6 of 6 fetched; no break in either",False,False,"upload",note="count = 5*50+42")
ser(H,S[5],W+"space-adventure-cobra-qv027edn66",True,30,"1","28","none (single page, 30 rows, worked out by script)",True,False,"upload")
ser(H,S[6],W+"inuyasha-d7z72vvu4s",True,559,"1","559","only pages 1 and 12 of 12 fetched; no break in either",False,False,"upload",note="count = 11*50+9")
img(site=H,chapter_page="https://webnex.cc/read/63x98qzdfd-nr0le54p",images_in_source=None,image_status=None,bytes=32)
# mangak
H="mangak.io"
site(site=H,url="https://mangak.io/home",robots=CS,home_status=200,answers_plain="partly",refusal={"before":"https://mangak.io/titles/RDxGk6Y1-sket-dance/WYX7XOb8-chapter-0-oneshot","refused":"https://rx.qvzra.org/r/p/d586bf66/5e1e2c49/1aca709c524e.webp","how":"403, text/html body 4545 bytes (image CDN host, no Referer sent)"},js_needed="lists",platform="Next.js (pages router, __NEXT_DATA__); its terms page is headed 'MangaBuddy'",terms="https://mangak.io/terms-of-service : 'Use automated tools, bots, or scrapers to access the service' (listed under User Conduct 'You agree not to')",verdict="cross-check",why="Search and title pages answer plain with exact chapter totals, but only the newest 50 chapters are inline; the rest load by JS from api.mangak.io (another host); chapter page lists 49 image URLs but the CDN refused the one image with 403; Kenichi and Cobra are flagged adult by the site and were not opened")
M="https://mangak.io/titles/"
ser(H,S[0],M+"VYPXkPYz-naruto",True,748,"0","700.5","not computed: 50 of 748 chapters inline",True,True,None,note="count = chaptersCount in page JSON; chapter names carry 'Vol.N Chapter X : title'; dates bulk-stamped 2019-08-25 on the 50 inline (import day, unlabeled)")
ser(H,S[1],M+"98vndE8d-one-piece",True,1316,"0","1201","not computed: 50 of 1316 inline",True,False,None,note="newest date 2026-12-04")
ser(H,S[2],M+"r8GQJXDP-bleach",True,728,"0","687","not computed: 50 of 728 inline",True,False,None,note="newest inline is a 'Bounus.' cover-art row, then Chapter 687")
ser(H,S[3],"https://mangak.io/titles/Z8a99b8d-historys-strongest-disciple-kenichi",True,592,None,None,"not read: flagged isAdult by the site, not opened",None,None,None,note="count from search listing; second entry /titles/VYPngd2z-shijou-saikyou-no-deshi-kenichi 601 chapters also flagged adult")
ser(H,S[4],M+"RDxGk6Y1-sket-dance",True,295,"0","288","not computed: 50 of 295 inline",True,True,None)
ser(H,S[5],"https://mangak.io/titles/w805doYk-space-adventure-cobra",True,38,None,None,"not read: flagged isAdult by the site, not opened",None,None,None,note="count from search listing")
ser(H,S[6],M+"5Dypz0YO-inuyasha",True,559,"1","559","not computed: 50 of 559 inline",True,True,None)
img(site=H,chapter_page="https://mangak.io/titles/RDxGk6Y1-sket-dance/WYX7XOb8-chapter-0-oneshot",images_in_source=49,image_status=403,bytes=4545)
# xcomic
H="xcomic.me"
site(site=H,url="https://xcomic.me/",robots=CS,home_status=200,answers_plain="partly",refusal=None,js_needed="lists",platform="Qwik (q:version 2.0.0-rc.3-dev), server-rendered",terms="none found (no terms link in home page)",verdict="cross-check",why="Search (?word=) and title pages answer plain with a total and a partial, mixed-scanlator sample of chapter links (e.g. Naruto 141 links, 70 distinct numbers, of 785); the full list is not in the source; image URLs are in the chapter source and one loaded (200)")
X="https://xcomic.me/title/"
ser(H,S[0],X+"7eb5g",True,785,"0","700.6","not computed: sample only, 70 distinct numbers of 785 listed",True,True,None,note="count includes several uploads of the same chapter; page shows relative age only")
ser(H,S[1],X+"kolxr",True,1236,"0","1201","not computed: sample only, 169 distinct numbers",True,True,None)
ser(H,S[2],X+"pldwp",True,711,"0","687","not computed: sample only, 93 distinct numbers",True,True,None)
ser(H,S[3],X+"lvqv4",True,597,"4","583.5","not computed: sample only, 36 distinct numbers",True,True,None)
ser(H,S[4],X+"dokld",True,293,"0","288.5","not computed: sample only, 43 distinct numbers",True,True,None)
ser(H,S[5],X+"9r5ab",True,44,"7","28","not computed: sample only, 7 distinct numbers",True,True,None,note="listed as 'Cobra'; chapter 28 title 'Cobra Returns' matches")
ser(H,S[6],X+"4e4v5",True,559,"1","559","not computed: sample only, 11 distinct numbers",True,True,None)
img(site=H,chapter_page="https://xcomic.me/chapter/43dd42",images_in_source=25,image_status=200,bytes=149302)
# mangataro
H="mangataro.org"
site(site=H,url="https://mangataro.org/home",robots=CS,home_status=200,answers_plain="partly",refusal=None,js_needed="both",platform="WordPress, theme 'mangapeak' (page source); REST path /wp-json/ announced with a nonce",terms="none found",verdict="cross-check",why="Series pages answer plain with a chapter total ('Read (N)') but the chapter list is not in the source (one link only) and the chapter page has no page images; the REST path needs a page-issued nonce, so I stopped")
T="https://mangataro.org/manga/"
ser(H,S[0],T+"naruto",True,700,None,None,"list not in source",None,None,None,note="count = 'Read (700)' button")
ser(H,S[1],T+"one-piece",True,1209,None,None,"list not in source",None,None,None,note="count = 'Read (1209)' button")
ser(H,S[2],T+"bleach",True,712,None,None,"list not in source",None,None,None,note="count = 'Read (712)' button")
ser(H,S[3],T+"shijou-saikyou-no-deshi-kenichi",False,None,None,None,None,None,None,None,note="guessed slug gave 404; site search is JS so absence is unconfirmed")
ser(H,S[4],T+"sket-dance",True,292,None,None,"list not in source",None,None,None,note="count = 'Read (292)' button")
ser(H,S[5],T+"space-adventure-cobra",False,None,None,None,None,None,None,None,note="guessed slug gave 404; absence unconfirmed")
ser(H,S[6],T+"inuyasha",True,559,None,None,"list not in source",None,None,None,note="count = 'Read (559)' button")
img(site=H,chapter_page="https://mangataro.org/read/naruto/ch1-22156",images_in_source=0,image_status=None,bytes=None)
# chikari
H="chikari.moe"
site(site=H,url="https://chikari.moe/",robots="User-agent * Disallow: (nothing) ; Sitemap listed",home_status=200,answers_plain="no",refusal=None,js_needed="both",platform="SvelteKit client-rendered shell (24,565 bytes, same for every page)",terms="none found",verdict="skip",why="Every page returns the same empty JS shell; the shell and its two entry scripts name no JSON endpoint; only the sitemap lists series slugs")
C="https://chikari.moe/series/"
for s,sl in [(S[0],"naruto"),(S[1],"one-piece"),(S[2],"bleach"),(S[3],"shijou-saikyou-no-deshi-kenichi"),(S[6],"inuyasha")]:
    ser(H,s,C+sl,True,None,None,None,"list not in source",None,None,None,note="slug is in sitemap.xml; page is an empty shell")
ser(H,S[4],None,False,note="no sket slug in sitemap.xml (5629 URLs)")
ser(H,S[5],None,False,note="no cobra slug in sitemap.xml")
# mkissa
H="mkissa.to"
site(site=H,url="https://mkissa.to/manga",robots=CS,home_status=200,answers_plain="no",refusal=None,js_needed="both",platform="SvelteKit (SSR skeleton)",terms="none found",verdict="skip",why="/manga returns a skeleton without titles, search (?q=) returns an 8,450-byte shell, sitemap.xml indexes only character sitemaps; no endpoint named in source")
for s in S: ser(H,s,"https://mkissa.to/search/manga?q=",False,note="not determinable: search result is JS-filled")
# onisaga
H="onisaga.com"
site(site=H,url="https://onisaga.com/",robots=CS,home_status=403,answers_plain="no",refusal={"before":"https://onisaga.com/robots.txt","refused":"https://onisaga.com/","how":"403, page title 'Just a moment...' (Cloudflare challenge)"},js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="Home page refused with a Cloudflare challenge; not tried another way")
for s in S: ser(H,s,None,False,note="refused at home page")
# cubari
H="proxy.cubari.moe"
site(site=H,url="https://proxy.cubari.moe/",robots="comment lines only, no rules (all allowed)",home_status=200,answers_plain="no",refusal=None,js_needed="both",platform="React app shell (main.7d4c028d.js) 'Cubari Proxy'",terms="none found",verdict="skip",why="No catalog of its own: 1,233-byte shell whose script reads cubari.moe/read/mangadex, weebcentral, guya.moe, danke.moe and nhentai (other domains, not followed)")
for s in S: ser(H,s,None,False,note="no catalog; front end for other sources")
with open('rows.jsonl','w') as f:
    for r in R: f.write(json.dumps(r,ensure_ascii=False)+"\n")
print(len(R))

import json,sys
R=[]
def site(**k): R.append(dict(kind="site",**k))
def ser(site_,series,page=None,found=None,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang="ja"):
    R.append(dict(kind="series",site=site_,series=series,page=page,found=found,count=count,first=first,last=last,gaps=gaps,titles=titles,volumes=volumes,dates=dates,lang=lang))
def img(s,cp,n,st,b): R.append(dict(kind="image",site=s,chapter_page=cp,images_in_source=n,image_status=st,bytes=b))
S7=["Naruto","One Piece","Bleach","History's Strongest Disciple Kenichi","Sket Dance","Space Adventure Cobra","InuYasha"]

# mangaraw.org
site(site="mangaraw.org",url="https://mangaraw.org/",robots="User-Agent: * Disallow: / (everything)",home_status=200,answers_plain="no",refusal=None,js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="robots.txt disallows every path for every agent; home is a 474-byte JS redirect carrying a token; stopped there")
for s in S7: ser("mangaraw.org",s)

# raw1001.net
h="raw1001.net"
site(site=h,url="https://raw1001.net/",robots="User-agent: * Allow: /  Disallow: /panel/",home_status=200,answers_plain="partly",refusal=None,js_needed="images",platform="theme 'liliana' (page source paths /themes/liliana/)",terms="https://raw1001.net/terms, footer text: ウェブサイト上のすべての情報と画像は、インターネット上で収集されます。 このウェブサイトの情報については、所有していないか、責任を負いません。",verdict="cross-check",why="One Piece list whole in one page (1204 rows) and page images answer to a plain GET of /ajax/image/list/chap/<id> (no token), but of the seven only One Piece is there; Naruto only spin-offs, Kenichi only part 2")
sp="https://raw1001.net/search?q=<title>"
ser(h,"Naruto",sp,False,gaps="only spin-offs found: NARUTO-ナルト- 木ノ葉新伝 湯煙忍法帖, サスケ烈伝")
ser(h,"One Piece","https://raw1001.net/manga/wanpisu002",True,1204,"1","1201","1133 (only 1133.1 listed); also lists 2.5, 1023.5, 1025.5, 1133.1",False,False,"upload")
ser(h,"Bleach",sp,False)
ser(h,"History's Strongest Disciple Kenichi",sp,False,gaps="only 史上最強の弟子ケンイチ２〜達人編〜 (part 2)")
ser(h,"Sket Dance",sp,False); ser(h,"Space Adventure Cobra",sp,False); ser(h,"InuYasha",sp,False)
img(h,"https://raw1001.net/manga/di1hua".replace("manga/di1hua","manga/wanpisu002/di1hua"),0,200,316676)

# mangaraw.best
h="mangaraw.best"
site(site=h,url="https://mangaraw.best/",robots="User-agent: * Disallow: *utm_source, /login, /register, /bookmark, /history, /shop; sitemaps listed",home_status=200,answers_plain="partly",refusal=None,js_needed="images",platform="Laravel with Livewire and Alpine.js (page source: wire:id, window.livewire.start, x-data)",terms="none found",verdict="cross-check",why="search (/live-search?q=) and chapter lists answer a plain GET; Naruto 681 rows with 19 gaps, One Piece whole, Bleach 101 of up to 514 and Sket Dance 31 rows only; page images are not in the chapter page source")
ser(h,"Naruto","https://mangaraw.best/raw/naruto",True,681,"1","700","38,42-43,46,49,51,55-58,60-62,131,147-148,161,232,247",False,False,"upload")
ser(h,"One Piece","https://mangaraw.best/raw/wanpisu",True,1203,"1","1201","none (also lists 2.5 and 1133.1)",False,False,"upload")
ser(h,"Bleach","https://mangaraw.best/raw/burichi",True,101,"1","514","413 numbers missing: 75-244,246-263,265,268-442,446-448,454,461-464,466-469,471-479,481,483-487,489-499,501-511",False,False,"upload")
ser(h,"History's Strongest Disciple Kenichi","https://mangaraw.best/live-search?q=ケンイチ",False,gaps="only 史上最強の弟子ケンイチ２〜達人編〜 (part 2)")
ser(h,"Sket Dance","https://mangaraw.best/raw/suketsutodansu",True,31,"1","32","14",False,False,"upload")
ser(h,"Space Adventure Cobra","https://mangaraw.best/live-search?q=コブラ",False)
ser(h,"InuYasha","https://mangaraw.best/live-search?q=犬夜叉",False)
img(h,"https://mangaraw.best/raw/naruto/di-1hua",0,None,None)

# weloma.art
h="weloma.art"
site(site=h,url="https://weloma.art/",robots="User-agent: * Content-Signal: search=yes,ai-train=no,use=reference; Allow: /; named AI crawlers (ClaudeBot, GPTBot and others) Disallow: /",home_status=200,answers_plain="yes",refusal=None,js_needed="unknown",platform="unknown (paths /app/manga/themes/dark/, /m/<id> series, /c/<id> chapter)",terms="none found (only a /privacy-policy link, not read)",verdict="skip",why="search (/app/manga/controllers/search.single.php?q=) and series pages read plain, but none of the seven is there: Naruto only spin-offs, Kenichi only part 2, 'One Piece' only an alias on an unrelated series; images not tested")
sp="https://weloma.art/app/manga/controllers/search.single.php?q=<title>"
ser(h,"Naruto",sp,False,gaps="only spin-offs: SASUKE RETSUDEN, KONOHA SHINDEN")
ser(h,"One Piece","https://weloma.art/m/0ctQW",False,gaps="search 'one piece' returns PIRATE KING (MANGA), 1201 chapters, author Oji KURO, whose Other names list includes 'One Piece' beside an unrelated novel-adaptation title: not the series")
ser(h,"Bleach",sp,False); ser(h,"History's Strongest Disciple Kenichi",sp,False,gaps="only SHIJOU SAIKYOU NO DESHI KENICHI 2: TATSUJIN-HEN (part 2)")
ser(h,"Sket Dance",sp,False,gaps="'sket' returns Sketchy and two unrelated titles"); ser(h,"Space Adventure Cobra",sp,False); ser(h,"InuYasha",sp,False)

# rawlazy.io
h="rawlazy.io"
site(site=h,url="https://rawlazy.io/",robots="User-agent: * Disallow: (empty, allows all); Yoast block",home_status=200,answers_plain="yes",refusal=None,js_needed="unknown",platform="WordPress, theme zRawlazy (page source wp-content/themes/zRawlazy)",terms="none found",verdict="skip",why="the ?s= search answers plain, but for all seven Japanese titles it returned the same default list of 50 unrelated titles; none of the seven found (search with a title known to be listed not proven)")
for s in S7: ser(h,s,"https://rawlazy.io/?s=<title>",False)

# rawfree.me
h="rawfree.me"
site(site=h,url="https://rawfree.me/ (redirects to https://rawfree.guru/)",robots="User-agent: * Content-Signal: search=yes,ai-train=no,use=reference; Allow: /; named AI crawlers Disallow: /",home_status=200,answers_plain="partly",refusal=None,js_needed="images",platform="WordPress, theme Zing87_F1 (page source wp-content/themes/Zing87_F1)",terms="none found",verdict="cross-check",why="the site redirects to rawfree.guru; Naruto (683 rows, 1-685) and Bleach (673 rows, 1-661) lists are whole in one page, no other of the seven (One Piece only a romance titled 恋するワンピース); page images need a POST to admin-ajax with a nonce")
ser(h,"Naruto","https://rawfree.guru/manga-raw/ナルト-naruto-raw-free/",True,683,"1","685","164,186",False,False,"upload")
ser(h,"One Piece","https://rawfree.guru/?s=ワンピース",False,gaps="only 恋するワンピース (not the series)")
ser(h,"Bleach","https://rawfree.guru/manga-raw/ブリーチ-bleach-raw-free/",True,673,"1","661","267,604,636; also lists 315.1 to 315.13",False,False,"upload")
ser(h,"History's Strongest Disciple Kenichi","https://rawfree.guru/?s=ケンイチ",False,gaps="only 史上最強の弟子ケンイチ２〜達人編〜 (part 2)")
for s in ["Sket Dance","Space Adventure Cobra","InuYasha"]: ser(h,s,"https://rawfree.guru/?s=<title>",False)
img(h,"https://rawfree.guru/ナルト-naruto-raw-【第1話】/",0,None,None)

# baozimh.org
h="baozimh.org"
site(site=h,url="https://baozimh.org/",robots="User-Agent: * Disallow: /admin/",home_status=200,answers_plain="partly",refusal=None,js_needed="both",platform="Astro with Alpine.js (page source /_astro/ scripts, x-data)",terms="none found (https://baozimh.org/dmca is a takedown-notice procedure only)",verdict="skip",why="the /s?q= search names five of the seven plain, but the series and /chapterlist pages hold an empty list (a script calls https://v2.apikk.top/api/manga/get, another host, not read) and chapter page images are filled by script")
bp="https://baozimh.org/manga/"
ser(h,"Naruto",bp+"huoyingrenzhe-anbenqishi",True,None,None,None,"not countable: chapter list is empty in the page source",None,None,None,"zh")
ser(h,"One Piece",bp+"hanghaiwang-weitianrongyilang",True,None,None,None,"not countable: chapter list is empty in the page source",None,None,None,"zh")
ser(h,"Bleach",bp+"sishenjingjie-jiubaodairen",True,None,None,None,"not countable: chapter list is empty in the page source",None,None,None,"zh")
ser(h,"History's Strongest Disciple Kenichi","https://baozimh.org/s?q=史上最强弟子兼一",False,lang="zh")
ser(h,"Sket Dance",bp+"sketdance-xiaoyuanjiantai",True,None,None,None,"not countable: chapter list is empty in the page source",None,None,None,"zh")
ser(h,"Space Adventure Cobra","https://baozimh.org/s?q=眼镜蛇",False,lang="zh")
ser(h,"InuYasha",bp+"quanyecha-gaoqiaoliumeizi",True,None,None,None,"not countable: chapter list is empty in the page source",None,None,None,"zh")
img(h,"https://baozimh.org/manga/huoyingrenzhe-anbenqishi/2304-01382090-96/",0,None,None)

# twbzmg.com
h="twbzmg.com"
tp="https://www.twbzmg.com/comic/"
site(site=h,url="https://www.twbzmg.com/",robots="User-agent: * Allow: /; Disallow: /search, /user/, /api/, /squery/, /imgJump/, /app/test, /app/qrcorde-redirect",home_status=200,answers_plain="yes",refusal=None,js_needed="none",platform="Nuxt (page source data-n-head, data-v-)",terms="none found (https://www.twbzmg.com/dmca is a takedown-notice procedure only)",verdict="cross-check",why="five of the seven series pages hold their list and chapter page images in the HTML (46 images read), but the lists mix volumes (卷), chapters (話) and extras with numbering gaps, and the site's search is disallowed by robots so I reached pages by slugs copied from baozimh.org")
ser(h,"Naruto",tp+"huoyingrenzhe-anbenqishi",True,360,"第1卷","外傳第11話","72 volumes 1-72 (no gap); 話 items only 292-534 (missing 313, 477; 21 repeated numbers); none numbered below 292 or above 534; 外傳 extras",True,True,"none","zh")
ser(h,"One Piece",tp+"hanghaiwang-weitianrongyilang_i6wg8y",True,1211,"第1話","第1186話","916,939,1003,1081-1096,1098-1113 missing; 26 repeated numbers; 34 extra items not numbered 第N話",True,False,"none","zh")
ser(h,"Bleach",tp+"sishenjingjie-jiubaodairen",True,729,"第1話","第685話","545 missing; 5 repeated numbers; 40 extras (番外)",True,False,"none","zh")
ser(h,"History's Strongest Disciple Kenichi",None,None,gaps="not looked up: site search is disallowed by robots and no slug known",lang="zh")
ser(h,"Sket Dance",tp+"sketdance-xiaoyuanjiantai",True,234,"第1話","第288話","29,31-117,165,172,196 missing; 24 repeated numbers; plus 13 volumes",False,True,"none","zh")
ser(h,"Space Adventure Cobra",None,None,gaps="not looked up: site search is disallowed by robots and no slug known",lang="zh")
ser(h,"InuYasha",tp+"quanyecha-gaoqiaoliumeizi",True,129,"第1卷","特別篇：在那之後","56 volumes 1-56; 話 items only 492-558 (68); none numbered below 492; extras",False,True,"none","zh")
img(h,"https://www.twbzmg.com/comic/chapter/huoyingrenzhe-anbenqishi/0_359.html",46,200,340504)
with open("rows.jsonl","w") as f:
    for r in R: f.write(json.dumps(r,ensure_ascii=False)+"\n")
print(len(R))

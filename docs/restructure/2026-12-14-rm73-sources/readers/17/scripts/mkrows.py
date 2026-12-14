import json
S=["Naruto","One Piece","Bleach","History's Strongest Disciple Kenichi","Sket Dance","Space Adventure Cobra","InuYasha"]
rows=[]
def site(h,**k): rows.append(dict(kind="site",site=h,url=f"https://{h}/",refusal=None,**k))
def ser(h,s,page=None,found=False,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang=None,note=None):
    r=dict(kind="series",site=h,series=s,page=page,found=found,count=count,first=first,last=last,gaps=gaps,titles=titles,volumes=volumes,dates=dates,lang=lang)
    if note: r["note"]=note
    rows.append(r)
def img(h,cp,n,st,b): rows.append(dict(kind="image",site=h,chapter_page=cp,images_in_source=n,image_status=st,bytes=b))
# spoilerplus
h="spoilerplus.sc"
site(h,robots="User-agent * disallows only /wp-admin/; ia_archiver disallowed",home_status=200,answers_plain="partly",js_needed="images",platform="unknown (robots names /wp-admin/; no theme named in source)",terms="none found (no terms link on home page)",verdict="cross-check",why="Lists are plain HTML and whole for One Piece (1204 entries to 1201); Naruto, Bleach, Sket Dance lists are 72, 74, 32 entries (look like volume counts, not chapters); chapter page carries no image URLs in source (needs script); no Kenichi, Cobra, InuYasha.")
base="https://spoilerplus.sc/"
ser(h,S[0],base+"%E3%83%8A%E3%83%AB%E3%83%88-raw-free/",True,72,"1","72","none",False,False,"upload","ja","Entries labelled 第N話 but 72 equals the volume count the page's own text gives (全72巻、全700話); all dated 2024-03-30; spin-offs also present (Sasuke Retsuden, Konoha Shinden)")
ser(h,S[1],base+"%E3%83%AF%E3%83%B3%E3%83%94%E3%83%BC%E3%82%B9-raw-free/",True,1204,"0","1201","none (integers 0 to 1201 all present; also 1023.5, 1025.5)",False,False,"upload","ja","dates differ per chapter, e.g. 第1201話 2026年12月03日")
ser(h,S[2],base+"%E3%83%96%E3%83%AA%E3%83%BC%E3%83%81-raw-free/",True,74,"1","74","none",False,False,"upload","ja","entries labelled 第N話 but all dated 2024-03-30; count 74 is far below Bleach's chapter total")
ser(h,S[3],None,False,note="only 史上最強の弟子ケンイチ2達人編 (a sequel title) found by ケンイチ search")
ser(h,S[4],base+"%E3%82%B9%E3%82%B1%E3%83%83%E3%83%88%E3%83%80%E3%83%B3%E3%82%B9-raw-free/",True,32,"1","32","none",False,False,"upload","ja","entries labelled 第N話, all 2024-03-30; 32 far below Sket Dance's chapter total")
ser(h,S[5],None,False,note="search コブラ finds only COBRA OVER THE RAINBOW, a different series")
ser(h,S[6],None,False,note="search 犬夜叉 finds only 半妖の夜叉姫 (Yashahime, the sequel)")
img(h,base+"%e3%83%af%e3%83%b3%e3%83%94%e3%83%bc%e3%82%b9-raw-free/第1201話/",0,None,None)
# mangaraw4u
h="mangaraw4u.com"
site(h,robots="User-agent * Allow /; Disallow /admin/, /api/, /login, /register, /profile/, /history, /bookmarks (its sitemap line points to manhwas.me)",home_status=200,answers_plain="partly",js_needed="none",platform="unknown (stylesheet named comixx.css)",terms="none found (no terms link on home page)",verdict="cross-check",why="Holds One Piece only of the seven: 1200 chapters, 1 to 1201, missing 1157; chapter page lists 16 image URLs in source and one loads (200, 972925 bytes). Naruto and Kenichi show only spin-offs or the sequel; no others. Its /api/search is disallowed by robots so not used.")
ser(h,S[0],None,False,note="only Naruto: Konoha Shinden and Sasuke Retsuden (spin-offs)")
ser(h,S[1],"https://mangaraw4u.com/manga/one-piece",True,1200,"1","1201","1157",False,False,"upload","ja","dates dd/mm/yy, blank on some rows (e.g. 1180); no chapter titles; page title ワンピース")
ser(h,S[2],None,False)
ser(h,S[3],None,False,note="only Kenichi 2 Tatsujin-hen (sequel title)")
for i in (4,5,6): ser(h,S[i],None,False)
img(h,"https://mangaraw4u.com/manga/one-piece/chapter-1201",16,200,972925)
# nihonkuni
h="nihonkuni.com"
site(h,robots="User-agent * Allow /; named AI crawlers (Amazonbot, ClaudeBot, CCBot, etc.) disallowed; Content-Signal search=yes, ai-train=no, use=reference",home_status=200,answers_plain="partly",js_needed="none",platform="/app/manga/themes/dark (same engine family as klto9.com); its privacy page is headed 'Privacy Policy for MangaGUN ... mangagun.net'",terms="https://nihonkuni.com/privacy-policy/ : 'Privacy Policy for MangaGUN At MangaGUN, accessible from https://mangagun.net/' (no terms page found)",verdict="cross-check",why="Plain search works; holds One Piece only, and only 203 chapters (999 to 1201, no gaps); chapter page has image URLs in source and one loads (200, 642829 bytes). Naruto shows spin-offs only; Kenichi shows only the 2 sequel.")
ser(h,S[0],None,False,note="only Naruto spin-offs (Konoha Shinden, Sasuke Retsuden)")
ser(h,S[1],"https://nihonkuni.com/manga/one-piece-raw-2316.html",True,203,"999","1201","none",False,False,"none","ja","list says '203 chapters'; per-row times are relative ('1 weeks'), no exact date; page title 'Pirate King (Manga)'; titles are 'Chapter N' only")
ser(h,S[2],None,False)
ser(h,S[3],None,False,note="only Kenichi 2 Tatsujin-hen (sequel title)")
for i in (4,5,6): ser(h,S[i],None,False)
img(h,"https://nihonkuni.com/manga/one-piece-raw-2316/chapter-1201.319250.html",18,200,642829)
# rawsakura
h="rawsakura.org"
site(h,robots="User-agent * Allow /; sitemap given",home_status=200,answers_plain="partly",js_needed="both",platform="unknown (own /public/js/main.js; SPA-style /spa/ routes in that script)",terms="none found (no terms link on home page)",verdict="cross-check",why="Title page names the highest chapter (One Piece 1201, Bleach 484) but lists only 10 rows then a '+ Show All Chapters' control (script); the chapter page has no image URLs in source. /spa/manga/<id> answered 404.")
ser(h,S[0],None,False,note="only Naruto: Konoha Shinden and Renge to Naruto! (not the series)")
ser(h,S[1],"https://rawsakura.org/title/sa857458",True,10,"1192","1201","none among the 10 rows shown; the rest needs a script",False,False,"upload","en","title says 'One Piece [Up to Chapter 1201]'; ch 1 reachable by a link; names in English")
ser(h,S[2],"https://rawsakura.org/title/sa871760",True,10,"475","484","none among the 10 rows shown; the rest needs a script",False,False,"upload","en","title says 'Bleach [Up to Chapter 484]' (Bleach has more chapters than 484: unverified here)")
ser(h,S[3],None,False,note="only Kenichi 2: Tatsujin-hen (sequel title)")
for i in (4,5,6): ser(h,S[i],None,False)
img(h,"https://rawsakura.org/reader/sa857458/chapter-1201",0,None,None)
# nicomanga
h="nicomanga.com"
site(h,robots="User-agent * Content-Signal search=yes, ai-input=yes, ai-train=no; Allow /; disallows /admin/, /acp/, /ucp/, /account/, /console/, /controllers/ and others",home_status=200,answers_plain="partly",js_needed="unknown",platform="/app/manga/themes/dark and Next.js (_next/static) named in source",terms="none found (no terms link on home page)",verdict="skip",why="Search (manga-list.html?n=) answers in plain HTML but holds none of the seven: Naruto spin-offs and Kenichi 2 only; no series page or chapter page read.")
ser(h,S[0],None,False,note="only Naruto: Konoha Shinden and Sasuke Retsuden (spin-offs)")
ser(h,S[1],None,False,note="search 'one piece' finds 'Pirate King (Manga)' and unrelated titles, not read as the series")
ser(h,S[2],None,False)
ser(h,S[3],None,False,note="only Kenichi 2 Tatsujin-hen (sequel title)")
for i in (4,5,6): ser(h,S[i],None,False)
# klto9
h="klto9.com"
site(h,robots="User-agent * Allow /; named AI crawlers (ClaudeBot, CCBot, Amazonbot, etc.) disallowed; Content-Signal search=yes, ai-train=no, use=reference",home_status=200,answers_plain="no",js_needed="lists",platform="/app/manga/themes/modern (same engine family as nihonkuni.com)",terms="https://klto9.com/copyright-disclaimer : 'KLTO9 does not host, upload, or store copyrighted media files, images, or archives on its web serve[r]'",verdict="skip",why="The name filter is ignored by a plain GET: every query returns the same list of 9,614 titles over 401 pages, so no series can be found without a script; two guessed series URLs gave 404.")
for s in S: ser(h,s,None,False,note="not found: plain search ignored the query, not a finding that it is absent")
# hachiraw
h="hachiraw.win"
site(h,robots="comment-only file (content signals text); no Disallow lines read for any agent",home_status=200,answers_plain="no",js_needed="unknown",platform="unknown",terms="none found (a privacy/about word appears on home page; no terms text read)",verdict="skip",why="Home page is headed 'コミックシーモア' with Ecchi/Adult/Harem categories and ero-manga keywords; ?s= and /search?keyword= return the same latest-updates page, so no series could be looked up; adult site, not pursued.")
for s in S: ser(h,s,None,False,note="not found: plain search ignored the query (same page as home)")
with open("rows.jsonl","w") as f:
    for r in rows: f.write(json.dumps(r,ensure_ascii=False)+"\n")
print(len(rows))

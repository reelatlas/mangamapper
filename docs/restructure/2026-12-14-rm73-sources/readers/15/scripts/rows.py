import json
R=[]
def site(**k):
    d=dict(kind="site",refusal=None);d.update(k);R.append(d)
def ser(site,series,page=None,found=False,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang="en",note=None):
    d=dict(kind="series",site=site,series=series,page=page,found=found,count=count,first=first,last=last,gaps=gaps,titles=titles,volumes=volumes,dates=dates,lang=lang)
    if note:d["note"]=note
    R.append(d)
S7=["Naruto","One Piece","Bleach","History's Strongest Disciple Kenichi","Sket Dance","Space Adventure Cobra","InuYasha"]
# ninekon
site(site="app.ninekon.com",url="https://app.ninekon.com/",robots="robots.txt request answered 301 to www.dehentai.com and returned its home page HTML, no robots rules read",home_status=301,answers_plain="no",js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="301 to https://www.dehentai.com/ (title: DeHentai, hentai and doujins): an adult site, ruled out; another domain, not followed further")
for s in S7: ser("app.ninekon.com",s,note="not looked for: adult site")
# mangapill
site(site="mangapill.com",url="https://mangapill.com/",robots="no Disallow lines; only content-signal comment text (pages/robots_mangapill)",home_status=200,answers_plain="partly",refusal={"before":"https://mangapill.com/chapters/3069-10001000/naruto-chapter-1","refused":"https://cdn.readdetectiveconan.com/file/mangap/3069/10001000/1.jpg","how":"403, text/html, 4558 bytes (plain GET of an image URL named in the chapter page)"},js_needed="none",platform="unknown (Tailwind-class server-rendered HTML; no theme named)",terms="https://mangapill.com/privacy (privacy policy only; no terms page linked on the home page)",verdict="usable",why="whole server-rendered numbered chapter lists for 7 of 7 series in plain HTML; page images are named in the chapter page but the image host answered 403 to a plain GET")
mp=[("Naruto","3069/naruto","mp_naruto",701,"1","700.5"),("One Piece","2/one-piece","mp_onepiece",1217,"1","1201"),("Bleach","552/bleach","mp_bleach",698,"1","686.5"),("History's Strongest Disciple Kenichi","1743/history-s-strongest-disciple-kenichi","mp_kenichi",588,"1","583"),("Sket Dance","4053/sket-dance","mp_sket",288,"1","288"),("Space Adventure Cobra","4122/space-adventure-cobra","mp_cobra",34,"1","28"),("InuYasha","1951/inuyasha","mp_inuyasha",558,"1","558")]
for n,u,f,c,a,b in mp:
    g="17 (integers 1..28 checked by script; 7 half-chapters present)" if n.startswith("Space") else "none"
    ser("mangapill.com",n,"https://mangapill.com/manga/"+u,True,c,a,b,g,False,False,"none",note="page: pages/"+f+"; labels are 'Chapter N' only; count includes half-chapters")
R.append(dict(kind="image",site="mangapill.com",chapter_page="https://mangapill.com/chapters/3069-10001000/naruto-chapter-1",images_in_source=59,image_status=403,bytes=4558))
# kawaii
site(site="mangakawaii.fr",url="https://www.mangakawaii.fr/",robots="User-agent *: Disallow /recherche, /*/chapitres$, /*/episodes$, /mon-compte etc; Content-Signal: search=yes,ai-train=no,use=reference",home_status=200,answers_plain="partly",refusal={"before":"https://www.mangakawaii.fr/manga/shijou-saikyou-no-deshi-kenichi","refused":"https://www.mangakawaii.fr/manga/shijou-saikyou-no-deshi-kenichi/583","how":"403 Forbidden (nginx, Cloudflare script in body)"},js_needed="lists",platform="unknown (Alpine.js markup, custom site)",terms="https://www.mangakawaii.fr/conditions-utilisation (read; no scraping clause found by my keyword search; unverified beyond that)",verdict="cross-check",why="series page carries only 51 of the 171 chapter links it claims (full list is at /chapitres, disallowed in robots and JS-loaded); chapter page 403; found 1 of 7 series")
for n in S7:
    if n.startswith("History"):
        ser("mangakawaii.fr",n,"https://www.mangakawaii.fr/manga/shijou-saikyou-no-deshi-kenichi",True,51,"412","583","413..582 not in page (121 numbers, page lists 51 of the 171 chapters it claims)",False,False,"none","fr",note="page says '171 chapitres'; pages/kw_kenichi")
    else:
        ser("mangakawaii.fr",n,None,False,lang="fr",note="not in sitemap-mangas.xml (12947 urls) under that name" + ("; only 'bleach-colored-edition-fr' and 'sketch' (unchecked) near" if n in("Bleach","Sket Dance") else ""))
R.append(dict(kind="image",site="mangakawaii.fr",chapter_page="https://www.mangakawaii.fr/manga/shijou-saikyou-no-deshi-kenichi/583",images_in_source=0,image_status=403,bytes=1563))
# oriyami
site(site="oriyami.com",url="https://oriyami.com/",robots="User-agent *: Disallow /api/, /admin/, /login, /register; Allow /",home_status=200,answers_plain="partly",js_needed="none",platform="Next.js (75 '_next' references in home page)",terms="https://oriyami.com/terms-of-service: \"Attempt to scrape, copy, or redistribute website content without permission\"",verdict="cross-check",why="server-rendered full chapter lists and image URLs for Naruto, One Piece, Bleach and plain image loads (200); Kenichi listed with 0 chapters; Sket Dance, Cobra, InuYasha not in its sitemap; terms forbid scraping without permission")
oc=[("Naruto","naruto","or_naruto",700,"1","700"),("One Piece","one-piece","or_one-piece",1210,"1","1201"),("Bleach","bleach","or_bleach",711,"1","686.5")]
for n,u,f,c,a,b in oc:
    ser("oriyami.com",n,"https://oriyami.com/manga/"+u,True,c,a,b,"none",False,False,"none",note="page: pages/"+f+"; chaptersCount in page equals unique links; labels are numbers only")
ser("oriyami.com","History's Strongest Disciple Kenichi","https://oriyami.com/manga/shijo-saikyo-no-deshi-kenichi",True,0,None,None,None,False,False,"none",note="page says chaptersCount 0, chapters empty; /chapters page also empty")
for n in S7[4:]:
    ser("oriyami.com",n,None,False,note="not in sitemaps/mangas.xml (4736 urls)")
R.append(dict(kind="image",site="oriyami.com",chapter_page="https://oriyami.com/manga/naruto/chapter-1",images_in_source=57,image_status=200,bytes=319200))
# mgeko
site(site="mgeko.cc",url="https://www.mgeko.cc/",robots="User-agent *: Disallow: (empty, everything allowed)",home_status=200,answers_plain="partly",js_needed="lists",platform="unknown (Alpine.js markup, server-rendered chapter links on series page)",terms="https://www.mgeko.cc/terms-and-conditions (linked from a series page; not read)",verdict="skip",why="search page is an empty shell filled by script; none of the seven is in its one listed sitemap (sitemap_2.xml, 8361 urls); unseen titles may be in other sitemaps")
for n in S7: ser("mgeko.cc",n,None,False,note="searched 7 times (empty shell, no results in source) and not in sitemap_2.xml")
# justmanga
site(site="justmanga.cc",url="https://justmanga.cc/",robots="request redirected (301) to justanime.to; that robots file disallows named AI crawlers and /read/, /search; curl not named",home_status=301,answers_plain="no",js_needed="unknown",platform="unknown",terms="none found",verdict="skip",why="301 to https://justanime.to/manga, another domain, not followed further")
for n in S7: ser("justmanga.cc",n,note="not looked for: redirected to another domain")
# mangascroll
site(site="mangascroll.app",url="https://mangascroll.app/",robots="User-agent *: Disallow /api/ (except /api/home), /page/, /cover/, /reading/",home_status=200,answers_plain="no",js_needed="both",platform="Preact single-page app (module scripts, vendor/preact.js)",terms="none found",verdict="skip",why="home is an empty shell ('This site needs JavaScript switched on'); its data lives under /api/, which robots disallows, and pictures under /page/")
for n in S7: ser("mangascroll.app",n,note="not looked for: shell needs JavaScript, data path disallowed")
# mbay
site(site="manga-bay.biz",url="https://manga-bay.biz/",robots="User-agent *: Disallow /page, /search/, /engine/, /user/ etc (home not disallowed)",home_status=302,answers_plain="no",refusal={"before":"https://manga-bay.biz/","refused":"https://manga-bay.biz/_c?t=...","how":"302 to a script challenge page (browser work test, livehash.js); 404 title-less body in curl, no text"},js_needed="both",platform="unknown (robots paths /engine/ suggest DataLife Engine; unverified)",terms="none found",verdict="skip",why="home redirects to a JavaScript proof-of-work page; that is a challenge, so stopped")
for n in S7: ser("manga-bay.biz",n,note="not looked for: challenge page")
open("rows.jsonl","w").write("\n".join(json.dumps(r,ensure_ascii=False) for r in R)+"\n")

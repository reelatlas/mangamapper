import json
R=[]
def site(**k): R.append(dict(kind='site',**k))
def ser(site_,series,page,found,count=None,first=None,last=None,gaps=None,titles=None,volumes=None,dates=None,lang='en',note=None):
    d=dict(kind='series',site=site_,series=series,page=page,found=found,count=count,first=first,last=last,gaps=gaps,titles=titles,volumes=volumes,dates=dates,lang=lang)
    if note: d['note']=note
    R.append(d)
def img(**k): R.append(dict(kind='image',**k))
S=["Naruto","One Piece","Bleach","History's Strongest Disciple Kenichi","Sket Dance","Space Adventure Cobra","InuYasha"]

# fanfox
h='fanfox.net'
site(site=h,url='https://fanfox.net/',robots='User-agent * Allow /; Disallow /bookmark/ and /search.php',home_status=200,answers_plain='partly',refusal=None,js_needed='images',platform='unknown (Manga Fox / dm5 family; static.fanfox.net theme, no named engine)',terms='https://fanfox.net/teams/ : "YOU SIGNIFY YOUR ASSENT TO TERMS OF USE, WHICH ARE PUBLISHED AT //fanfox.net/terms.htm" (terms.htm not fetched)',verdict='cross-check',why='Five of seven lists whole and plain in the series page; Kenichi and Cobra sit behind a content/age notice; chapter page carries only imagecount, image URLs not in source')
n='https://fanfox.net/manga/'
ser(h,S[0],n+'naruto_1/',True,750,'0','700.6','none in integers 0-700 (49 decimal side chapters)',True,True,'upload')
ser(h,S[1],n+'one_piece_1/',True,1237,'1','1201','none in integers 1-1201 (35 decimal)',True,True,'upload',note='1237 rows, 1236 distinct numbers')
ser(h,S[2],n+'bleach_1/',True,711,'0','687','88, 316, 317 (26 decimal)',True,True,'upload')
ser(h,S[3],n+'shijou_saikyou_no_deshi_kenichi/',True,None,None,None,None,None,None,None,note='page has no chapter list; says "we will blocked the Shijou Saikyou no Deshi Kenichi" (mature content notice). Not answered.')
ser(h,S[4],n+'sket_dance/',True,292,'0','288','none (3 decimal)',True,True,'upload')
ser(h,S[5],n+'cobra/',True,None,None,None,None,None,None,None,note='no chapter list; page says "If you are 18 and above, Please click here to continue reading". Not answered.')
ser(h,S[6],n+'inuyasha_1/',True,559,'1','559','none',True,True,'upload',note='titles on 259 of 559')
img(site=h,chapter_page=n+'sket_dance/v01/c001/1.html',images_in_source=0,image_status=None,bytes=None,note='page names no image URL; var imagecount=57 only, URLs come from packed script; image not fetched')

# mangafreak
h='mangafreak.me'; n='https://ww3.mangafreak.me/Manga/'
site(site=h,url='https://mangafreak.me/',robots='no Disallow lines at all; only a comment block on content signals ("you agree to abide by the following content signals")',home_status=200,answers_plain='yes',refusal=None,js_needed='none',platform='unknown (custom; no engine named). Redirects to ww3.mangafreak.me, same site',terms='https://mangafreak.me/robots.txt comment: "As a condition of accessing this website, you agree to abide by the following content signals"; no terms page link found (only /Contact, /Privacy-Policy)',verdict='usable',why='Five of seven lists whole in plain HTML, with titles and upload dates; chapter page lists all image URLs in source; Kenichi and Cobra not present')
ser(h,S[0],n+'Naruto',True,700,'1','700','none',True,False,'upload')
ser(h,S[1],n+'One_Piece',True,1207,'1','1201','none; 1207 rows because 1053a-d, 1080, 1151 carry letter/duplicate numbers',True,False,'upload')
ser(h,S[2],n+'Bleach',True,687,'1','687','none',True,False,'upload')
ser(h,S[3],n+'Shijou_Saikyou_no_Deshi_Kenichi',False)
ser(h,S[4],n+'Sket_Dance',True,287,'1','288','180',True,False,'upload')
ser(h,S[5],n+'Space_Adventure_Cobra',False)
ser(h,S[6],n+'Inuyasha',True,559,'1','559','none',True,False,'upload')
img(site=h,chapter_page='https://ww3.mangafreak.me/Read1_Sket_Dance_1',images_in_source=56,image_status=200,bytes=179876)

# reimanga
h='reimanga.net'; n='https://reimanga.net/manga/'
site(site=h,url='https://reimanga.net/',robots='User-agent * Allow /; Disallow /api/, /list/, /advanced-search?q=, /manga/*/ (chapter pages); Content-Signal search=yes, ai-train=no, use=reference; many AI crawlers disallowed by name',home_status=200,answers_plain='partly',refusal=None,js_needed='none',platform='Next.js app (/_next/static); chapter lists are in the server-sent HTML',terms='"Terms of Service" link on home; page not fetched',verdict='cross-check',why='Series pages hold whole lists for Kenichi, Sket Dance, Cobra; search and chapter pages are disallowed by robots so images not read; other four not found in 4 of 18 sitemaps')
ser(h,S[0],n+'naruto',False,note='/manga/naruto 404; not in sitemaps 0-3 of 18; sitemaps 4-17 and search (robots-disallowed) not read, so absent is unproven')
ser(h,S[1],None,False,note='not in sitemaps 0-3 of 18; unproven')
ser(h,S[2],None,False,note='only "bleach-unmasked-short-stories-3365" in sitemaps 0-3; unproven')
ser(h,S[3],n+'shijou-saikyou-no-deshi-kenichi-619',True,601,'1','583.5','none (18 decimal)',True,True,'none',note='volume on only 2 of 601; dates are relative ("2mo ago"), not calendar days')
ser(h,S[4],n+'sket-dance-4012',True,298,'0','288','none (9 decimal)',True,True,'none',note='volume on 291 of 298; dates relative ("5mo ago")')
ser(h,S[5],n+'cobra-3021',True,60,'0','48','none (11 decimal)',True,False,'none',note='dates relative; cobra-the-psychogun-21703 is a different title')
ser(h,S[6],None,False,note='not in sitemaps 0-3 of 18; unproven')
img(site=h,chapter_page='https://reimanga.net/manga/sket-dance-4012/548145',images_in_source=None,image_status=None,bytes=None,note='chapter pages are disallowed by robots (/manga/*/); not fetched')

# mangade
h='mangade.io'
site(site=h,url='https://mangade.io/',robots='User-agent * Allow /; Disallow /*?*, /*/, /*.html$ (every path with a second slash, so series, chapter and script paths)',home_status=200,answers_plain='no',refusal=None,js_needed='unknown',platform='unknown; Vite JS app shell (/assets/index-*.js); page mentions /api-docs.html',terms='"/terms" and "/rules" links on home; not fetched',verdict='skip',why='Home is an empty JS shell; robots disallows /*/ and /*.html$ so series pages, the bundle and api-docs.html are all off limits')
for s in S: ser(h,s,None,False,note='not looked for: robots disallows /*/ and the home shell has no list without scripts')

# komix
h='komix.to'
site(site=h,url='https://komix.to/',robots='User-agent * Allow /; Disallow /admin/, /profile, /settings, /bookmarks, /history, /recommendations; comment says it is a client-rendered app fed by /api/page-data/*',home_status=403,answers_plain='no',refusal={'before':'https://komix.to/robots.txt','refused':'https://komix.to/','how':'403, page title "Attention Required! | Cloudflare"'},js_needed='unknown',platform='unknown (Cloudflare challenge; robots comment describes a client-rendered app)',terms='none found',verdict='skip',why='Home refused with a Cloudflare block (403); not tried another way. Getting in would take a person passing the check in a browser or the site allowing it')
for s in S: ser(h,s,None,False,note='not looked for: site refused the home page')

# mangatown
h='mangatown.com'; n='https://www.mangatown.com/manga/'
site(site=h,url='https://www.mangatown.com/',robots='User-agent * Allow /; Disallow /directory/ filter combinations, /search/, /ajax/',home_status=200,answers_plain='partly',refusal={'before':'https://www.mangatown.com/manga/sket_dance/c001/','refused':'https://zjcdn.mangahere.org/store/manga/1285/001.0/compressed/sket_dance_chapter_1.00.jpg','how':'403, text/html page of 4549 bytes (image host); not retried'},js_needed='none',platform='unknown (same family as fanfox/mangahome: /manga/<slug>/vNN/cNNN/ paths, no named engine)',terms='https://www.mangatown.com/terms.htm : "MangaTown\'s products and services are provided by MangaTown. These Terms of Service govern your access to and use of MangaTown\'s website, products, and services."',verdict='cross-check',why='Series pages hold whole lists for Naruto, Bleach, Kenichi, Inuyasha, Sket Dance (Cobra short, One Piece none); the chapter page shows one image URL per page and the image host answered 403')
ser(h,S[0],n+'naruto_1/',True,749,'0','700.6','none (48 decimal; 752 rows, 3 repeated numbers)',True,True,'upload')
ser(h,S[1],n+'one_piece_1/',True,None,None,None,None,None,None,None,note='series page has no chapter list, only a "One Piece 1202 will coming soon" link')
ser(h,S[2],n+'bleach_1/',True,711,'0','687','88, 316, 317 (26 decimal)',True,True,'upload')
ser(h,S[3],n+'historys_strongest_disciple_kenichi/',True,594,'1','583.5','258 (12 decimal)',True,True,'upload')
ser(h,S[4],n+'sket_dance/',True,291,'0','288','none (2 decimal)',True,False,'upload')
ser(h,S[5],n+'cobra/',True,32,'1','24','17 (page also links c025 outside the list)',True,True,'upload',note='32 distinct numbers in 34 rows; titles on 13 of 34')
ser(h,S[6],n+'inuyasha_1/',True,559,'1','559','none',True,False,'upload',note='titles on 1 of 559')
img(site=h,chapter_page=n+'sket_dance/c001/',images_in_source=1,image_status=403,bytes=4549,note='one image URL per page load (total_pages = 56); first image fetch refused')

# mangahome
h='mangahome.com'; n='https://www.mangahome.com/manga/'
site(site=h,url='https://www.mangahome.com/',robots='User-agent * Disallow /file/ and /backend/ only',home_status=200,answers_plain='partly',refusal=None,js_needed='images',platform='unknown (same family as mangatown/fanfox)',terms='https://www.mangahome.com/terms : "BY USING AND/OR VISITING THIS WEBSITE (collectively, including all Content available through the MangaHome.com domain name, the \\"MangaHome Website\\", or \\"Website\\"), YOU SIGNIFY YOUR ASSENT"',verdict='cross-check',why='Lists whole for Kenichi, Sket Dance, Cobra (short); Naruto and Bleach pages have no chapter list; One Piece and Inuyasha not found; chapter page has an empty <img id="image"> (set by script)')
ser(h,S[0],n+'naruto',True,None,None,None,None,None,None,None,note='page exists, no chapter list in the source')
ser(h,S[1],n+'one_piece',False,note='/manga/one_piece 404 and /manga/one_piece_1 redirected to an empty search')
ser(h,S[2],n+'bleach',True,None,None,None,None,None,None,None,note='page exists, no chapter list in the source')
ser(h,S[3],n+'historys_strongest_disciple_kenichi',True,594,'1','583.5','258 (12 decimal)',True,True,'upload')
ser(h,S[4],n+'sket_dance',True,291,'0','288','none (2 decimal)',True,False,'upload')
ser(h,S[5],n+'cobra',True,32,'1','24','17',True,True,'upload',note='32 distinct numbers in 34 rows')
ser(h,S[6],n+'inuyasha',False,note='/manga/inuyasha 404 and /manga/inuyasha_1 redirected to an empty search')
img(site=h,chapter_page=n+'sket_dance/c001',images_in_source=0,image_status=None,bytes=None,note='<img id="image" /> is empty; var imagecount=56 only; not fetched')

# demonicscans
h='demonicscans.org'
site(site=h,url='https://demonicscans.org/',robots='User-agent * Allow /; Content-Signal search=yes, ai-train=no, use=reference; many AI crawlers disallowed by name',home_status=200,answers_plain='no',refusal=None,js_needed='none',platform='unknown (PHP pages: /chaptered.php, /advanced.php)',terms='https://demonicscans.org/terms-and-conditions.php : "This Agreement sets forth the general terms and conditions of your use of the https://ciorti.online website and any of its products or services"',verdict='skip',why='None of the seven in the 20-title new list or the 56-title advanced page; search is a POST form, not sent. Chapter pages and images do load plain (47 images, 200)')
for s in S: ser(h,s,None,False,note='not in /newmangalist.php (20 titles) or /advanced.php (56 titles); search is POST, not used; absent not proven')
img(site=h,chapter_page='https://demonicscans.org/chaptered.php?manga=14575&chapter=1',images_in_source=47,image_status=200,bytes=332269,note='a different series (Infinite Revival of the Fallen Musketeer) used to test the mechanism')
open('/private/tmp/claude-501/s/604012003374/scratchpad/rm73-readers/14/rows.jsonl','w').write('\n'.join(json.dumps(r,ensure_ascii=False) for r in R)+'\n')
print(len(R))

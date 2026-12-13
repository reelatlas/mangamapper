# Writes reads.jsonl, shows_through.jsonl, open_to_all.jsonl, then never_read.jsonl computed from reads.jsonl and the live schema.
import json, sys, collections
F = sys.argv[1]
def w(name, items):
    with open(f"{F}/{name}", "w") as o:
        for x in items: o.write(json.dumps(x) + "\n")
SC = "id, title, title_native, title_romanized, origin_country, source_origin_country, short_names, cover_url, status, source_type, source_relation, manga_status, manga_anilist_id, aired_episodes, total_episodes, total_volumes, total_chapters, manga_start_volume, manga_start_chapter, popularity, genres, synopsis_html, external_links, search_text, latest_known_chapters, mapping_mode, franchise_id, visibility".split(", ")
SS = "src/data/catalog/supabaseSource.ts"
reads = [
 dict(file=SS, line=24, table="episodes", columns=["number","title","type","air_date","format"], filters=["series_id eq","order number","range pages of 1000"], **{"for": "the episode list and the canon/mixed/filler strip on a series' page"}, rows=["i-1"]),
 dict(file=SS, line=40, table="chapter_anchors", columns=["episode","volume","chapter","start_chapter"], filters=["series_id eq","order episode","range pages of 1000"], **{"for": "each canon episode's chapter span and volume; the latest-known and continue-from position"}, rows=["i-2"]),
 dict(file=SS, line=58, table="episode_annotations", columns=["episode","kind"], filters=["series_id eq","order episode","range pages of 1000"], **{"for": "adopted and side_source rows render the honest dash instead of a position"}, rows=["i-3","i-47"]),
 dict(file=SS, line=71, table="series", columns=SC, filters=["id eq","maybeSingle"], **{"for": "the series page and the mapping summary"}, rows=["i-4","i-5"]),
 dict(file=SS, line=83, table="volume_boundaries", columns=["volume","chapter_start","chapter_end"], filters=["manga_anilist_id eq","order volume"], **{"for": "chapter-to-volume readouts and the published-volume denominator"}, rows=["i-6","i-23"]),
 dict(file=SS, line=95, table="watch_order_entries", columns=["position","title","air_date","kind","display_label","chapter","volume","chapters_adapted"], filters=["series_id eq","display_label not is null","order position"], **{"for": "labeled order-only specials inside the episode table ('170+1'); returns 0 rows live"}, rows=["i-7","i-8"]),
 dict(file=SS, line=112, table="series", columns=["manga_start_chapter"], filters=["manga_anilist_id eq","id neq","manga_start_chapter not is null"], **{"for": "a same-manga continuation's first chapter, so the residue is a handoff and not a manga-only tail"}, rows=["i-9"]),
 dict(file=SS, line=126, table="series", columns=SC, filters=["visibility eq public","status eq (optional)","order start_date desc or popularity desc","limit (optional)"], **{"for": "the home page list"}, rows=["i-10"]),
 dict(file=SS, line=144, table="series", columns=SC, filters=["visibility eq public","search_text ilike","order popularity desc","limit 50"], **{"for": "the search results"}, rows=["i-11"]),
 dict(file=SS, line=165, table="series", columns=[], filters=["count exact, head only","popularity gt"], **{"for": "the series' rank on its page (no visibility filter)"}, rows=["i-12","i-13"]),
 dict(file="src/components/CollectionSection.tsx", line=69, table="anime_progress", columns=["*"], filters=["anime_id eq","maybeSingle"], **{"for": "the signed-in user's progress and in-library state on a series"}, rows=["i-14"]),
 dict(file="src/components/CollectionSection.tsx", line=70, table="manga_reader_sites", columns=["*"], filters=["anime_id eq","series_url not is null"], **{"for": "the reader sites linked to this series"}, rows=["i-15"]),
 dict(file="src/components/CollectionSection.tsx", line=71, table="manga_reader_sites", columns=["*"], filters=["order created_at asc"], **{"for": "every reader site the user has, to pick from"}, rows=["i-16"]),
 dict(file="src/hooks/useLibraryData.ts", line=15, table="anime_progress", columns=["*"], filters=["in_library eq true","order updated_at desc"], **{"for": "the library page's series (looked up in the mock data, not the catalog)"}, rows=["i-17","i-19"]),
 dict(file="src/hooks/useLibraryData.ts", line=29, table="manga_reader_sites", columns=["*"], filters=["order created_at asc"], **{"for": "the library page's readers"}, rows=["i-18"]),
]
w("reads.jsonl", reads)
st = [
 dict(where="series.manga_anilist_id (src/data/catalog/assemble.ts:37; read at supabaseSource.ts:85, 114)", source="AniList", what="the manga is keyed by AniList's id; there is no manga id of ours", kind="name", rows=["i-22","i-6","i-9"]),
 dict(where="volume_boundaries.manga_anilist_id (primary key)", source="AniList", what="AniList's manga id is part of our table's primary key", kind="id", rows=["i-23"]),
 dict(where="series.id (174 of 375 equal series.afl_slug)", source="AFL", what="our series id is AFL's slug for 174 series", kind="id", rows=["i-24"]),
 dict(where="series.cover_url rendered at src/pages/AnimeDetail.tsx:99 and AnimeCard.tsx:159", source="AniList", what="all 375 covers are hotlinked from s4.anilist.co; the visitor's browser calls AniList", kind="link", rows=["i-25","i-26","i-27"]),
 dict(where="series.external_links {language, site, type, url}", source="AniList", what="AniList's externalLinks structure stored as it came", kind="shape", rows=["i-28","i-29"]),
 dict(where="src/data/catalog/assemble.ts:76 'STREAMING'", source="AniList", what="AniList's uppercase link-type word tested in app code", kind="vocabulary", rows=["i-30"]),
 dict(where="src/data/catalog/assemble.ts:64-71 STREAM_TOKENS", source="AniList", what="AniList's site names matched by regex into six tokens of ours; 23 sites stored", kind="vocabulary", rows=["i-31","i-32"]),
 dict(where="series.synopsis_html shown at src/pages/AnimeDetail.tsx:146", source="AniList", what="AniList's HTML description, tags regex-stripped; 291 end in a '(Source: ...)' credit shown as text", kind="shape", rows=["i-33","i-34","i-35"]),
 dict(where="series.genres shown as stored", source="AniList", what="AniList's 18 genre words (Mahou Shoujo) as they came", kind="vocabulary", rows=["i-36"]),
 dict(where="AnimeSeries.ranking {mal, anilist} (assemble.ts:243, types/anime.ts:96-99)", source="MAL, AniList", what="fields named for two sources, both filled with our popularity order; no screen reads them", kind="name", rows=["i-37","i-38"]),
 dict(where="TrackingSite = 'mal' | 'anilist' (src/types/anime.ts:54)", source="MAL, AniList", what="a type named for two sources, unused", kind="name", rows=["i-39"]),
 dict(where="series.popularity (sort key and rank)", source="AniList", what="AniList's popularity figure orders the list and makes the rank", kind="vocabulary", rows=["i-40","i-12"]),
 dict(where="About page: 'supabase, aniDB api' (src/pages/About.tsx:187)", source="aniDB", what="a word on screen naming a source the registry does not hold", kind="name", rows=["i-41","i-42"]),
 dict(where="series.source_type values light_novel, visual_novel, video_game", source="AniList (unverified)", what="the kind of source as derived from AniList's source field; whether the words are AniList's own is unverified", kind="vocabulary", rows=["i-43","i-44"]),
 dict(where="src/data/mockAnime.ts covers, used by the library screens", source="MAL", what="cdn.myanimelist.net cover URLs in the mock the library still reads", kind="link", rows=["i-20","i-19"]),
 dict(where="series_external_ids (public read)", source="AniList, MAL, AFL, AFG", what="every source's id for every series readable by a visitor, though no app read names it", kind="id", rows=["i-61","i-42"]),
]
w("shows_through.jsonl", st)
sch = [json.loads(l) for l in open(f"{F}/data/schema.jsonl")]
tables = collections.OrderedDict()
for r in sch: tables.setdefault(r["table"], []).append(r["column"])
pub = {"series":"i-57","episodes":"i-58","chapter_anchors":"i-59","series_components":"i-60","series_relations":"i-60","series_external_ids":"i-61","volume_boundaries":"i-62","episode_annotations":"i-63","ingest_fractionals":"i-65","watch_order_entries":"i-67","series_arcs":"i-68","episode_correspondence":"i-69","franchises":"i-70","related_work_external_ids":"i-71"}
own = {"profiles","anime_progress","manga_reader_sites"}
ota = []
for t, cols in tables.items():
    if t in pub: ota.append(dict(table=t, visitor_reads="every row, every column (select using (true))", columns=len(cols), rows=[pub[t]] + (["i-64","i-66"] if t=="ingest_fractionals" else []) + (["i-13"] if t=="series" else [])))
    elif t in own: ota.append(dict(table=t, visitor_reads="nothing; a signed-in user reads only their own rows", columns=len(cols), rows=["i-72"]))
    else: ota.append(dict(table=t, visitor_reads="nothing (RLS on, no policy in the migrations)", columns=len(cols), rows=["i-75"] + (["i-73"] if t=="series_ledger" else []) + (["i-74"] if t=="series_scopes" else [])))
w("open_to_all.jsonl", ota)
# never_read: a column counts as named when a read selects it, filters or orders on it; '*' names all.
named = collections.defaultdict(set); selected = collections.defaultdict(set); rowsby = collections.defaultdict(list)
for r in reads:
    t = r["table"]; rowsby[t] += r["rows"]
    cols = tables[t] if r["columns"] == ["*"] else r["columns"]
    selected[t] |= set(cols); named[t] |= set(cols)
    for f in r["filters"]:
        c = f.split()[0] if f.split()[0] != "order" else f.split()[1]
        if c in tables[t]: named[t].add(c)
nr = []
for t in dict.fromkeys(r["table"] for r in reads):
    nn = [c for c in tables[t] if c not in named[t]]
    fo = [c for c in tables[t] if c in named[t] and c not in selected[t]]
    nr.append(dict(table=t, never_named=nn, filter_only=fo, columns=len(tables[t]), rows=sorted(set(rowsby[t]), key=lambda x: int(x[2:])) + ["i-78"]))
w("never_read.jsonl", nr)
for x in nr: print(x["table"], len(x["never_named"]), "of", x["columns"], x["never_named"], "filter-only:", x["filter_only"])

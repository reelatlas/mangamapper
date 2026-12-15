// usage: node rows.mjs <datadir> <outfile>  -> writes rows.jsonl (one item a line)
import { readFileSync, writeFileSync } from 'node:fs'
const [d, out] = process.argv.slice(2)
const rd = (f) => readFileSync(`${d}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
const R = []
const add = (group, idea, word, where, says, count, evidence) => R.push({ group, idea, word, where, says, count, evidence })
const Q = (t) => `q.mjs '${t}' --all; scripts/counts.mjs`
// ---- stored
const st = [['manga',276,'Manga','A Japanese comic'],['light_novel',44,'Light novel','A Japanese illustrated novel, mapped by volume'],['original',39,'Anime','The anime is its own source'],['visual_novel',9,'Visual novel','A story game read as text and pictures: no chapters to map'],['video_game',4,'Video game','A video game: no chapters to map'],['manhwa',2,'Manhwa','A Korean comic'],['webtoon',1,'Webtoon','A webcomic from outside Japan, Korea and China']]
for (const [k,c,l,m] of st) add('stored','source kind',k,'series.source_type; label lib/labels/series.ts:19-53',`label "${l}": ${m}`,c,Q('series?select=id,source_type'))
for (const k of ['manhua','doujinshi','web_novel','novel']) add('stored','source kind',k,'lib/labels/series.ts:54-65; source-kinds.ts:52-57','agreed (call 14), on no series',0,'counts.mjs: absent from series.source_type')
add('stored','source kind','other','lib/labels/series.ts:66; source-kinds.ts:61','retired; "a source kind the list lacks is flagged for a ruling"',0,'counts.mjs')
for (const [k,c,l,m] of [['adaptation',335,'Adaptation','The anime adapts the source'],[null,39,'Anime-first','The anime is its own source. A manga made beside it or after it is not its source'],['parallel',1,'Parallel telling','Two official tellings of one outline that was never published, by my ruling']]) add('stored','relation to its source',String(k),'series.source_relation; lib/labels/series.ts:80-94',`label "${l}": ${m}`,c,Q('series?select=id,source_relation'))
add('stored','relation to its source','not_known_yet','lib/labels/series.ts:95','agreed (W8), no stored value',0,'labels registry')
add('stored','attached manga','manga_anilist_id set','series.manga_anilist_id','an AniList MANGA node attached (I38 pick or MANGA_LINK_OVERRIDES)',280,'counts.mjs: manga 275, manhwa 2, original 1 (outlaw-star), light_novel 1 (slime), video_game 1 (super-dragon-ball-heroes)')
add('stored','attached manga','manga_anilist_id null','series.manga_anilist_id','no manga attached',95,'counts.mjs: LN 43, original 38, VN 9, game 3, webtoon 1, manga 1 (dragon-ball-gt)')
add('stored','mapping mode','chapter','series.mapping_mode; labels "Mapped" / "Nothing to map" / "Not mapped yet" (series.ts:108-130)','one stored word under three labels, worked out from what the series holds',365,Q('series?select=mapping_mode'))
add('stored','mapping mode','loose','series.mapping_mode; label "Loosely mapped" (series.ts:116)','Episodes tied to chapters out of the source order',10,'counts.mjs; rulings/mapping-modes.ts (10 entries)')
for (const [k,c] of [['finished',214],['none',95],['publishing',64],['discontinued',2]]) add('stored','source status',k,'series.manga_status; labels series.ts:141-170','column named manga_status; labels say "Source status"',c,Q('series?select=manga_status'))
add('stored','position volume','chapter_anchors.volume set','chapter_anchors.volume','the volume of the anchor; on Re:Zero the LN volume itself (T24)',8211,'counts.mjs (of 9417)')
add('stored','position volume','chapter_anchors.volume null','chapter_anchors.volume','',1206,'counts.mjs')
add('stored','which work','episode_chapters.work null','episode_chapters.work; docs/architecture.md:238 "empty means the series\' own source"','every row empty',15263,Q('episode_chapters?select=work,volume'))
add('stored','which work','episode_chapters.volume','episode_chapters.volume','null on every row',15263,'counts.mjs')
add('stored','where read','episode_chapters.source_kind','episode_chapters.source_kind; lib/episode-chapters.ts:20-28','where a fact was read: anime_filler_guide 9658, null 5605',15263,'counts.mjs')
add('stored','scope in a shared manga','series_scopes','series_scopes start/end volume+chapter, note','the range of the source manga an entry owns (architecture.md:235)',13,Q('series_scopes?select=*'))
add('stored','another work in an episode','episode_annotations.kind chain_source','episode_annotations; labels "Same story, other series"','material from another manga on the reading chain (I41)',14,Q('episode_annotations?select=series_id,kind,note'))
add('stored','another work in an episode','episode_annotations.kind side_source','episode_annotations; labels "Another work"','a different work; name and medium only in the note',54,'node tally on ann.jsonl')
add('stored','another work in an arc','series_arcs.kind side_source','lib/labels/series.ts:313 "Another work"','the arc retells another licensed work',null,'not counted (series_arcs not pulled)')
add('stored','source country','source_origin_country','series.source_origin_country (column comment RM59)','JP 278, KR 2, null 95',375,'counts.mjs')
// ---- code
const code = [
 ['source kind','SOURCE_KINDS / SourceKind','source-kinds.ts:23-62','registry: value, noun, unit, tailBadge, anilistSources, countries, seriesLabel, aflAnimeCanon','registry labels differ (see overlap)'],
 ['unit','SourceUnit chapter|volume|none','source-kinds.ts:21','the instrument unit: manga/manhwa/manhua/webtoon/doujinshi chapter; light_novel/web_novel/novel volume; visual_novel/video_game/original/other none','label "Light novel ... mapped by volume"; screen always "ch"'],
 ['noun','noun','source-kinds.ts:26-27','"the noun for {noun} only badges and series labels": light_novel->novel, video_game->game, original->anime, other->source','screen badge uses tailBadge; origins.ts uses its own SOURCE_WORD'],
 ['tail badge','tailBadge','source-kinds.ts:30-31','"manga only", "manhwa only", "manhua only", "webtoon only", "doujinshi only", "novel only"; null for none-unit kinds','labels question "Source beyond the anime" value "Not animated yet" (chapter-position.ts:61-67, agreed, not shown)'],
 ['series label','seriesLabel / sourceLabel','source-kinds.ts:37,60; assemble.ts:402; types/anime.ts:42-43','"studio original" for original, else the noun; "stored for the UI pass"','not rendered (grep finds no reader in src/components)'],
 ['has source','seriesHasSource / hasSource','source-kinds.ts:72-76; assemble.ts:286','an adapted work exists: kind registered and not original','AnimeCard.tsx:60 and usePositionLookup.ts:81 name hasInstrument "hasSource"'],
 ['has instrument','seriesHasInstrument / hasInstrument','source-kinds.ts:81-85; assemble.ts:287','units to map to: not original and unit not none','InlinePositionRow prop is called hasSource'],
 ['instrument','instrument','source-kinds.ts:6,28; T25; chapter-spaces.ts:20; source-chains.ts:24','the work positions are counted in ("the entry\'s instrument")','not a label word'],
 ['volume space','VOLUME-SPACE instrument','chapter-spaces.ts:139; T24; source-kinds.ts:55 note','"its positions are LN VOLUME numbers"; chapters = count of volumes (re-zero 45)','labels: "mapped by volume"'],
 ['chapter space','ChapterSpace / CHAPTER_SPACE_OVERRIDES / ruledChapterSpace','chapter-spaces.ts:13,187-194; N35','ruled totals: a proven numbering beats AniList totals; sourceShifts convert a source\'s number',''],
 ['relation','SOURCE_RELATIONS adaptation|parallel','source-relations.ts:28','HOW the anime stands to its linked work; null without a source','labels Adaptation / Anime-first / Parallel telling'],
 ['link override','MANGA_LINK_OVERRIDES','source-relations.ts:81-83','seriesId -> ruled manga AniList id (3: dragon-ball-super 86508, attack-on-titan-no-regrets 85199, magic-knight-rayearth-2026 30119)',''],
 ['link pick','pickMangaNode','source-relations.ts:101-108','ADAPTATION edge of format MANGA, most popular; or the ruled id whatever its edge (I38, I40)',''],
 ['parallel','isParallelSeries / parallel telling','source-relations.ts:5,85; I40 aliases','"two official realizations of ONE unpublished outline"','InlinePositionRow.tsx:137 comment says "parallel telling" on the loose branch'],
 ['kind override','SOURCE_TYPE_OVERRIDES','source-kinds.ts:90-161','7 ruled kinds: outlaw-star original, solo-leveling manhwa, the-beginning-after-the-end webtoon, gits-arise-aa original, thus-spoke-rohan-kishibe, jujutsu-kaisen-0, attack-on-titan-no-regrets manga',''],
 ['sibling','SIBLING_STATUS / keepsSiblingStatus','source-kinds.ts:169-184','an anime-first series keeps a sibling manga\'s status (outlaw-star)',''],
 ['source status','MANGA_STATUS_VALUES / mangaStatusOf / isSourceClosed','source-kinds.ts:229-253','status of "the attached publication"; none = no source publication','label "Source status"; column manga_status'],
 ['which work','workNotStored','lib/episode-chapters-convert.ts:56-60','unit not chapter -> the series waits: "no stored fact says which work a series\' numbers count in"','RM80 (docs/PLAN.md:54) open'],
 ['chain work','SOURCE_CHAINS / ChainWork / anilistMangaId','rulings/source-chains.ts:1-19','I41: ordered NAMED MANGA WORKS of one story; "Novels, games and parallel tellings are NEVER on the chain"','haruhi chain lists novel volumes under anilistMangaId (source-chains.ts:121-137)'],
 ['scope','series_scopes','docs/architecture.md:235','range of the source manga an entry owns',''],
 ['canon to what','aflAnimeCanon','source-kinds.ts:39-45','what AFL anime_canon means per kind (T27)',''],
 ['tail figure','mangaAheadChapters','assemble.ts (MappingSummary); AnimeCard.tsx:244-248','the unadapted tail count, named "manga" whatever the kind','shown "+Nch"'],
]
for (const [idea,word,where,says,ev] of code) add('code',idea,word,where,says,null,ev || 'read')
// ---- visitor
const vis = [
 ['InlinePositionRow.tsx:124','"manga" (position label)','every series card, whatever the kind'],
 ['InlinePositionRow.tsx:127,132','"vol:" "ch:"','hasInstrument true and a latestKnown (manga, manhwa, webtoon, light_novel)'],
 ['InlinePositionRow.tsx:138','"// loose_adaptation"','mapping_mode loose and hasInstrument'],
 ['InlinePositionRow.tsx:140','"// mapping_pending"','hasInstrument, no latestKnown'],
 ['InlinePositionRow.tsx:143','"// no_manga"','hasInstrument false: original, visual_novel, video_game'],
 ['AnimeCard.tsx:244-248','tailBadge text ("manga only", "manhwa only", "webtoon only", "novel only") + "+Nch"','tail > 0 and a tailBadge; kind decides the noun'],
 ['MappingStrip.tsx:126','title "+Nch // manga_only (not_animated)" (fallback "source_only")','tail segment hover'],
 ['AnimeDetail.tsx:193','"manga_only:+Nch" (tailBadge with _; fallback "source_only")','mangaAheadChapters not null'],
 ['AnimeDetail.tsx:85','"the chapter map didn\'t load"','mapping fetch failed'],
 ['lib/origins.ts:16-39','origin line "jp · kr manhwa"; words manga, manhwa, manhua, webtoon, light novel, visual novel, game, else "source"','source_origin_country differs from origin_country (KR on 2 series)'],
 ['lib/mapping.ts:419,422,492','bound text "ch A-B", "vol A-B"','an out-of-range entry in the lookup'],
 ['EpisodeList.tsx:115-118,653-655,715-717','"vol:" "ch:"','episode rows'],
 ['MangaMappingDisplay.tsx:41,46','"vol:" "ch:"',''],
 ['About.tsx:94,116,128,141,162','"manga enters", "match anime episode to manga chapters", "manage manga readers", "anime to manga tracking", "anime/manga series"','static page'],
]
for (const [where,word,when] of vis) add('visitor','source word on screen',word,where,`appears when: ${when}`,null,'grep of src/**/*.tsx; read, not rendered')
// ---- series
const STATED = {
 're-zero-starting-life-in-another-world':['the novel\'s volumes','stated','N35 ruling chapter-spaces.ts:139 "positions are LN VOLUME numbers"; anchor notes "SPACE: LN VOLUME space (T24)"'],
 'that-time-i-got-reincarnated-as-a-slime':['its manga adaptation\'s chapters (86399)','stated','anchor notes "fandom explicit manga list"; episode-chapters-convert.ts:58; PLAN RM80'],
 'the-apothecary-diaries':['a manga adaptation\'s chapters, which of two not known','stated','PLAN.md:54 RM80; anchors all source afg, no notes, no manga attached'],
 'the-beginning-after-the-end':['the webcomic\'s chapters','stated','SOURCE_TYPE_OVERRIDES reason source-kinds.ts:118; anchor notes "webcomic numbering (T25)"'],
 'solo-leveling':['the webtoon\'s chapter space','stated','source-kinds.ts:108 "all 13 stored anchors are in the webtoon\'s chapter space"'],
 'dragon-ball-super':['no positions: correspondence (A46)','stated','I40/A46; MANGA_LINK_OVERRIDES 86508'],
 'outlaw-star':['no positions; manga 37438 a sibling telling','stated','T25 override source-kinds.ts:96; SIBLING_STATUS'],
 'super-dragon-ball-heroes':['no positions; manga 104311 attached to a video_game kind','not stated','no ruling names the attach (grep rulings)'],
 'dragon-ball-gt':['no positions; manga kind with no manga attached','not stated','franchises.ts only'],
 'the-melancholy-of-haruhi-suzumiya':['no positions; chain of novel volumes','stated','source-chains.ts:121-137 (source-derived, not Sean\'s)'],
}
for (const r of rd('odd.jsonl')) {
  let [counts, st, ev] = STATED[r.id] || []
  if (!counts) {
    if (r.why.some((w) => w.startsWith('ruled chapter space'))) [counts, st, ev] = ['the attached manga\'s ruled numbering', 'stated', 'chapter-spaces.ts N35 entry']
    else if (r.why.includes('scope')) [counts, st, ev] = ['the shared manga\'s chapters, inside the scope', 'stated', 'series_scopes.note']
    else if (r.why.some((w) => w.startsWith('link override') || w === 'source type override')) [counts, st, ev] = ['no positions; the ruled manga', 'stated', 'source-kinds.ts / source-relations.ts entry']
    else [counts, st, ev] = ['no positions', 'not stated', 'no anchors; no ruling names a work']
  }
  add('series', 'not the simple case', r.id, 'series + chapter_anchors + rulings', `kind ${r.kind}; relation ${r.relation}; manga ${r.manga ?? 'none'}; mode ${r.mode}; counts in: ${counts} (${st})`, r.anchors,
    `why ${r.why.join('+')}; anchors ch ${r.chMin}-${r.chMax}, volume set ${r.volSet} max ${r.volMax}; totals ${r.total_chapters}/${r.total_volumes}; episode_chapters ${r.ecRows}; ${ev}`)
}
// ---- overlap
const ov = [
 ['the anime as its own source','stored "original"; label "Anime" (series.ts:49); noun "anime"; seriesLabel "studio original" (source-kinds.ts:60); relation label "Anime-first" for stored null (series.ts:85); screen "// no_manga" (InlinePositionRow.tsx:143); T21 old word "anime_only"'],
 ['a light novel','stored "light_novel"; label "Light novel"; noun and badge "novel" / "novel only"; origins.ts "light novel"'],
 ['a video game','stored "video_game"; label "Video game"; noun "game"; origins.ts "game"'],
 ['the position side of a card','label "manga" for every kind (InlinePositionRow.tsx:124); unit always "ch:"/"+Nch" while the registry unit is volume for novels'],
 ['the unadapted tail','tailBadge "{noun} only"; label "Not animated yet"/"Source beyond the anime" (chapter-position.ts:61-67, says shown as "manga only"); field mangaAheadChapters; strip "source_only"'],
 ['an instrument exists','hasInstrument (registry) passed as prop hasSource (AnimeCard.tsx:60, usePositionLookup.ts:81, InlinePositionRow.tsx:26)'],
 ['status of the source','column manga_status; label "Source status"; T22 "attached publication"'],
 ['the word "source" for where a fact was read','chapter_anchors.source, episode_chapters.source_kind (anime_filler_guide...), labels question "Source: Where was it read?" (any-value.ts:12-14) beside series.source_type / SOURCE_KINDS (what is adapted)'],
 ['"kind"','SOURCE_KINDS kind (what is adapted); episode_chapters.source_kind (where read); continue_kind; series_arcs.kind; series_relations.kind'],
 ['"parallel"','source_relation "parallel" (I40); InlinePositionRow.tsx:137 comment "parallel telling" on the loose branch; annotation kind loose_parallel (85 rows)'],
 ['"manga" for any attached work','manga_anilist_id holds a novel\'s manga (slime) and a game\'s manga (SDBH); ChainWork.anilistMangaId holds novel volumes (Haruhi)'],
 ['which work a number counts in','episode_chapters.work "empty means the series\' own source" (architecture.md:238) vs workNotStored "no stored fact says which work" (episode-chapters-convert.ts:58); "instrument"; "space"/"chapter space"/"volume space"; "the entry\'s instrument" (source-chains.ts)'],
 ['mapping mode','stored "chapter" under labels Mapped / Nothing to map / Not mapped yet; stored "loose" label "Loosely mapped", screen "// loose_adaptation"'],
]
for (const [idea, words] of ov) add('overlap', idea, words.split(';')[0], 'see words', words, null, 'read in the files named')
writeFileSync(out, R.map((x) => JSON.stringify(x)).join('\n') + '\n')
console.log('rows', R.length)

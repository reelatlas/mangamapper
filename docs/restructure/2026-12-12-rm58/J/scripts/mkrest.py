# appends rows j-102..j-106 (via mkrows helpers) and writes kinds, clashes, kit
import json, sys, runpy
J = sys.argv[1]
ns = runpy.run_path(J+'/scripts/mkrows.py', run_name='mkrows')  # rewrites rows.jsonl with j-1..j-101
rows = ns['rows']; code = ns['code']; doc = ns['doc']; data = ns['data']; R = ns['R']; L = ns['L']
code('j-102', 'Permanence calls its lock a tier too, the LOCKED tier, a different idea from the anchor tiers.', L+'rulings/permanence.ts', 'PERMANENCE — the LOCKED tier (rule P25, built 2026-08-26)')
code('j-103', 'In continue_source the value source means afg-continua s parsed continue-from.', L+'continues.ts', "source — afg-continua's parsed continue-from")
doc('j-104', 'In series.source_type, source means what the anime adapts.', R+'docs/restructure/T4-GLOSSARY.md', '`series.source_type` names what the anime...ADAPTS')
data('j-105', 'The schema holds 28 tables and views: nine prefixed ingest_, seven series_, and both episode_ and episodes as first words.', J+'/scripts/tables.py', 'data/tables.txt', 'tables and views=28...prefixes: ingest=9 series=7 episode=2 anime=1 chapter=1 episodes=1')
code('j-106', 'A census class names itself by the writer of the fault in places: continue_offwalk_healer and continue_offwalk_curated are kinded violation and queue.', L+'census-kinds.ts', "continue_offwalk_healer: 'violation', continue_offwalk_curated: 'queue',")
with open(J+'/rows.jsonl','w') as f:
    for r in rows: f.write(json.dumps(r, ensure_ascii=False)+'\n')
def K(kind, defined_in, count, held_by, outside, rws, note=None):
    d = dict(kind=kind, defined_in=defined_in, count=count, held_by=held_by, stored_values_outside_list=outside, rows=rws)
    if note: d['note'] = note
    return d
LB = 'scripts/ingest/lib/'
kinds = [
 K('rule id (ledger record)', LB+'ledger/{a,c,g,i,n,p,r,t,v}.ts', 294, 'checked by a gate', [], ['j-1','j-2','j-5','j-8'], 'docs/rules.md is generated from it (j-4), its staleness checked by system-census (j-6)'),
 K('rule alias', LB+'ledger/*.ts (aliases on each record)', 1388, 'checked by a gate', [], ['j-3','j-5']),
 K('rule family', 'docs/rules.md family strip; the family letter on each record', 9, 'checked by a gate', [], ['j-1','j-7','j-8'], 'ledger/index.ts FAMILIES not read (outside the brief)'),
 K('ruling map', LB+'rulings/*.ts', 39, 'checked by a gate', [], ['j-80','j-81','j-82'], '39 map files exporting 95 upper-case constants, 38 named ENTRIES; docs/rulings.md generated'),
 K('ruling map key', LB+'rulings/*.ts (RulingEntry seriesId)', None, 'a type in the code', [], ['j-82','j-50'], 'keyed by series slug; keys not counted'),
 K('census class', 'scripts/ingest/audit-ui-truth.ts, audit-manga-coverage.ts, audit-discovery.ts', 98, 'checked by a gate', [], ['j-70','j-73'], 'count by the classes.<name> pattern only; the gate holds only the classes a rule cites'),
 K('census class kind', LB+'census-kinds.ts', 3, 'a type in the code', [], ['j-68','j-69','j-70','j-71','j-72'], '34 classes kinded of 98; an unkinded class prints a reminder and fails nothing'),
 K('flag kind (ingest_flags.kind)', LB+'db.ts FlagKind', 8, 'a type in the code', [], ['j-18','j-19']),
 K('flag source (ingest_flags.source)', None, 6, 'nothing', ['resolve','afl','wikipedia','mangaupdates','afg','research'], ['j-20','j-21'], 'no list: every stored value is outside one'),
 K('flag status (ingest_flags.status)', None, 3, 'nothing', ['dismissed','open','confirmed'], ['j-22','j-23'], 'no type found; written as literals'),
 K('anchor source / tier (chapter_anchors.source)', LB+'ledger/a.ts A24 statement (prose)', 5, 'nothing', [], ['j-24','j-25','j-26']),
 K('continue kind (chapter_anchors.continue_kind)', LB+'coverage.ts STORED_CONTINUE_KINDS', 4, 'a type in the code', ['parity'], ['j-9','j-10','j-11','j-12','j-13'], 'parity: 11 rows; ContinueKind adds default (never stored)'),
 K('continue source (chapter_anchors.continue_source)', LB+'continues.ts ContinueSource', 3, 'a type in the code', [], ['j-14','j-15']),
 K('episode type (episodes.type)', 'src/types/anime.ts EpisodeType', 3, 'a type in the code', [], ['j-27','j-28','j-29','j-30'], 'T27 says a check constraint holds it (asserted, not seen); T1, live, still says four'),
 K('episode format (episodes.format)', LB+'format.ts FORMATS', 5, 'a type in the code', [], ['j-31','j-32','j-33','j-34'], 'the same five typed three times'),
 K('row minter (episodes.minted_by)', LB+'minted.ts MINTERS', 6, 'a type in the code', [], ['j-35','j-36']),
 K('run source (ingest_runs.source)', LB+'db.ts startRun', 4, 'a type in the code', [], ['j-37','j-41']),
 K('run status (ingest_runs.status)', LB+'db.ts finishRun', 2, 'a type in the code', [], ['j-38','j-39','j-41'], 'running is set outside the type and read by heal-stuck-runs'),
 K('series status (series.status)', 'src/types/anime.ts AnimeStatus', 4, 'a type in the code', [], ['j-42','j-43']),
 K('series format (series.format)', None, 6, 'nothing', ['OVA','MOVIE','SPECIAL'], ['j-44','j-45','j-46'], 'no column list found; outside values are against SERIES_FORMATS, a candidate filter declared at least twice'),
 K('mapping mode (series.mapping_mode)', 'src/types/anime.ts mappingMode; '+LB+'rulings/mapping-modes.ts', 2, 'a type in the code', [], ['j-47','j-48','j-49']),
 K('permanence (series.permanence)', LB+'rulings/permanence.ts', 1, 'a type in the code', [], ['j-50','j-51'], 'no stored value; no entry by ruling'),
 K('visibility (series.visibility)', LB+'rulings/visibility.ts Visibility', 2, 'a type in the code', [], ['j-52','j-53']),
 K('asterisk review (series.asterisk_review)', None, 1, 'nothing', ['pending'], ['j-54','j-55']),
 K('source relation (series.source_relation)', LB+'rulings/source-relations.ts SOURCE_RELATIONS', 2, 'a type in the code', [], ['j-56','j-57']),
 K('match method (source_map.match_method)', LB+'match.ts', 4, 'a type in the code', [], ['j-58','j-59']),
 K('source_map disposition', None, 4, None, None, ['j-60'], 'unverified: the search for its writer was refused by the privacy hook; stored active, excluded, duplicate, merged'),
 K('correspondence alignment', LB+'rulings/correspondence.ts ALIGNMENTS', 4, 'a type in the code', [], ['j-62','j-63','j-65']),
 K('correspondence origin', LB+'rulings/correspondence.ts upsertCorrespondence', 2, 'a type in the code', [], ['j-64','j-65']),
 K('roster', 'scripts/ingest/rosters.ts', 5, 'checked by a gate', [], ['j-74','j-75','j-76'], 'PULL 10, HEAL 28, CENSUS 5 entries, LIB_SUPPORT, HISTORY'),
 K('script name', 'scripts/ingest/*.ts', 47, 'nothing', [], ['j-77','j-78','j-79'], 'the roster is gated, the name is not; 66 more in history/'),
 K('table name', 'the database schema', 28, 'nothing', [], ['j-105','j-88','j-89','j-90'], 'columns plain text; no enum type'),
 K('source name (across tables)', None, None, 'nothing', [], ['j-21','j-25','j-35','j-37','j-89'], 'one source, several spellings: see clashes'),
 K('kit item id (design DS, MO, IX)', '/Users/sean/Projects/claude-kit/tooling/ids.py over DESIGN_SYSTEM/', None, 'generated', [], ['j-95','j-100','j-101']),
]
def C(idea, names, typ, rws): return dict(idea=idea, names=names, type=typ, rows=rws)
clashes = [
 C('Wikipedia as a source', [{'name':'wiki','where':'chapter_anchors.source, episodes.minted_by, MINTERS'},{'name':'wikipedia','where':'ingest_flags.source'},{'name':'ingest_wikipedia_chapters','where':'table name'}], 'two names for one idea', ['j-21','j-25','j-35','j-36','j-89']),
 C('MangaUpdates as a source', [{'name':'mu','where':'chapter_anchors.source, CLAUDE.md P8'},{'name':'mangaupdates','where':'ingest_flags.source, table ingest_mangaupdates'}], 'two names for one idea', ['j-21','j-25','j-26','j-89']),
 C('format', [{'name':'series.format','where':'AniList media format TV, ONA, OVA, MOVIE, SPECIAL, TV_SHORT'},{'name':'episodes.format','where':'T29 axis tv, ova, special, movie, recap'}], 'one name for two ideas', ['j-31','j-34','j-44','j-46']),
 C('disposition', [{'name':'source_map.disposition','where':'active, excluded, duplicate, merged (an AFL slug)'},{'name':'DiscoveryDisposition','where':'series, excluded, deferred, related_work (a discovery candidate)'}], 'one name for two ideas', ['j-60','j-61']),
 C('the episode number', [{'name':'episode','where':'chapter_anchors'},{'name':'number','where':'episodes'}], 'two names for one idea', ['j-88']),
 C('anime_only', [{'name':'anime_only','where':'episode_correspondence.alignment, ALIGNMENTS (live, 19 rows)'},{'name':'anime_only','where':'the word retired everywhere by the T4 glossary; the retired manga_status value (T22)'}], 'one name for two ideas', ['j-62','j-65','j-66','j-67']),
 C('an alignment', [{'name':'aligned / divergent / anime_only / manga_only','where':'ALIGNMENTS, stored'},{'name':'timeline C / B / A','where':'the correspondence comment, T30 aliases'}], 'two names for one idea', ['j-62','j-63']),
 C('the research anchor tier', [{'name':'manual/wiki (research)','where':'A24'},{'name':'the manual tier','where':'CLAUDE.md P8'},{'name':'manual, wiki','where':'stored chapter_anchors.source'}], 'two names for one idea', ['j-24','j-25','j-26']),
 C('tier', [{'name':'anchor tier','where':'A24, CLAUDE.md P8'},{'name':'the LOCKED tier','where':'rulings/permanence.ts'}], 'one name for two ideas', ['j-24','j-26','j-102']),
 C('parity', [{'name':'parity','where':'a retired continue_kind, still on 11 stored rows'},{'name':'heal-parity-continues','where':'the old healer, history, still named in continues.ts'}], 'one name for two ideas', ['j-9','j-11','j-13','j-16','j-17']),
 C('a run killed by the wall clock', [{'name':'killed','where':'rosters.ts, heal-stuck-runs log'},{'name':'error','where':'the stored ingest_runs.status, shared with a run that failed'}], 'two names for one idea', ['j-38','j-39','j-40','j-41']),
 C('the stored episode-type vocabulary', [{'name':'T1 four stored tokens','where':'ledger t.ts, live'},{'name':'T27 three standings','where':'ledger t.ts, live; EpisodeType'}], 'two names for one idea', ['j-27','j-28','j-29','j-30']),
 C('mint', [{'name':'the mint','where':'CLAUDE.md /discover: creating a series or component (seed.ts)'},{'name':'minted_by, mint-grids','where':'creating episode rows'}], 'one name for two ideas', ['j-83','j-84','j-85','j-36']),
 C('staged', [{'name':'staged','where':'series.visibility: hidden from browse'},{'name':'staging','where':'the raw ingest_* tables writers re-derive from'}], 'one name for two ideas', ['j-86','j-87','j-53']),
 C('source', [{'name':'chapter_anchors.source','where':'the anchor tier'},{'name':'continue_source = source','where':'afg-continua parsed value'},{'name':'ingest_flags.source / ingest_runs.source','where':'the pipeline that filed it'},{'name':'series.source_type','where':'what the anime adapts'}], 'one name for two ideas', ['j-21','j-25','j-37','j-103','j-104']),
 C('kind', [{'name':'census class KIND','where':'census-kinds.ts'},{'name':'ingest_flags.kind','where':'FlagKind'},{'name':'continue_kind','where':'chapter_anchors'}], 'one name for two ideas', ['j-9','j-18','j-68']),
 C('a healer', [{'name':'heal-*','where':'8 script names'},{'name':'audit-manga-coverage','where':'a HEAL roster entry that self-heals'}], 'two names for one idea', ['j-77','j-78']),
]
def G(gives, words, rws): return dict(gives=gives, words=words, rows=rws)
kit = [
 G('an id grammar', "scope:FAMILY plus a number (`kit:T52`, `mm:MO13`); convert turns old forms into addresses", ['j-99','j-100','j-91']),
 G('a resolver', "show: an item: its id, title, kind, status and home (path:line)", ['j-93','j-100']),
 G('a generated index', "index: the repo's generated index, one line an item (D70)", ['j-95']),
 G('a check', "check: every citation in the repo's own scope resolves and no id is defined twice there", ['j-94']),
 G('the next id', "next: one past the highest number the family has used, in use or left", ['j-96']),
 G('a new kind', "new-kind: a new kind of item (D72): its register line, its home from templates/docs/KIND.md, and the lines a gate and a router need", ['j-97']),
 G('a lifecycle', "retire, merge, move, supersede, split: an item's life changed by its address (D69); repoint rewrites citations", ['j-98']),
 G('its reach in mangamapper today', "R40 converted mangamapper's design rules (DS, MO, IX); the conversion in the other repos is left", ['j-92','j-101']),
]
for name, items in (('kinds', kinds), ('clashes', clashes), ('kit', kit)):
    with open(f'{J}/{name}.jsonl','w') as f:
        for x in items: f.write(json.dumps(x, ensure_ascii=False)+'\n')
ids = {r['id'] for r in rows}
missing = [(n, x) for n, items in (('kinds',kinds),('clashes',clashes),('kit',kit)) for it in items for x in it['rows'] if x not in ids]
print(len(rows), 'rows;', len(kinds), 'kinds;', len(clashes), 'clashes;', len(kit), 'kit; missing row refs:', missing)

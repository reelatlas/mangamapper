# Appends the rows drawn from never_read.out (run after rows.py and outputs.py).
import json, sys
F = sys.argv[1]; S = F + "/scripts/outputs.py"; sv = F + "/data/never_read.out"
add = [
 ("No app read names any provenance column: chapter_anchors.source, volume_boundaries.source and source_page, and the annotations' basis and origin are all never read, though the parked API would publish provenance on every field.", "chapter_anchors 8 of 13 ['source', 'note', 'created_at', 'continue_chapter', 'chapters_adapted', 'continue_kind', 'continue_note', 'continue_source']", "reasoned"),
 ("The stored continue-read fields (chapter_anchors.continue_chapter, continue_kind, continue_source) and series.continue_from_chapter and max_adapted_chapter are never read; the app derives continue-from as coverage plus one (assemble.ts:337-344).", "'continue_from_chapter', 'max_adapted_chapter', 'asterisk_review', 'permanence']", "reasoned"),
 ("25 of the series table's 54 columns are never named by any app read, among them anilist_id, mal_id, afl_slug, tags, studios and banner_url.", "series 25 of 54 ['anilist_id', 'mal_id', 'title_english', 'synonyms'", "measured"),
 ("The two user tables are read with select *, so every column of each is read.", "anime_progress 0 of 9 [] filter-only: []", "measured"),
]
n = sum(1 for _ in open(F + "/rows.jsonl"))
with open(F + "/rows.jsonl", "a") as o:
    for i, (c, q, lv) in enumerate(add, n + 1):
        o.write(json.dumps(dict(id=f"i-{i}", q=6, claim=c, kind="data", source=S, line=None, quote=q, saved=sv, date="2026-12-12", level=lv, check="Rerun outputs.py; read never_read.jsonl.")) + "\n")
print(n + len(add))

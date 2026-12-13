# Writes verdict_shape.jsonl: one line a field a sampled verdict carries (counts from data/shape.txt).
import json, sys
pad = sys.argv[1]
F = [
 ("series_id", "44 of 44", "the series' id", "the series key of every row the apply writes (reasoned)", ["m-62"]),
 ("summary", "44 of 44", "prose for the curator", "nowhere: read at curation and in the recovery record", ["m-80","m-44"]),
 ("anchors", "40 of 44 (33 with entries)", "per episode END, START, chapters_adapted, volume, confidence, sources, note or why", "chapter_anchors (END, START, chapters_adapted; volume re-derived from the boundary table)", ["m-39","m-17","m-34"]),
 ("anchors[].sources", "33 of 44 (every anchor, 479 of 479)", "two or more URLs", "chapter_anchors note text, the first two only", ["m-39","m-27","m-43"]),
 ("anchors[].confidence", "33 of 44 (every anchor)", "high or medium", "nowhere: not passed to the anchor writer in the batch 24 apply", ["m-39","m-28"]),
 ("anchors[].volume", "33 of 44 (every anchor)", "the END chapter's volume", "replaced by the apply's derivation from the boundary table", ["m-17","m-75"]),
 ("continue_points", "39 of 44 (28 with entries)", "episode, continue_chapter, kind (absent before batch 18; parity or post_series after), note", "chapter_anchors continue, through writeCuratedContinue; skipped when equal to the END", ["m-79","m-24","m-36","m-26"]),
 ("annotations", "36 of 44 (32 with entries)", "kind, episodes, chapters, note (with the weight words from batch 21), sources on 19 of 32 files", "upsertAnnotation with origin research; the table it writes was not read", ["m-76","m-29","m-42"]),
 ("type_corrections", "40 of 44 (22 with entries)", "type, episodes list, sources, note or why; confirmations as the stored type", "EPISODE_TYPE_OVERRIDES (T6) ruling map, then episodes.type at resolve; a re-assertion can be skipped by the apply", ["m-77","m-40","m-50"]),
 ("repairs", "44 of 44 (23 with entries)", "episode, target, field, old, new, why, sources", "the ruling map for the field (AIR_DATE_OVERRIDES for air dates, and so on)", ["m-77","m-32"]),
 ("structure", "35 of 44 (34 a dict, 1 a list)", "notes, order_only, coverage_set_checked and ten other one-off keys", "nowhere: the fact stays in the file", ["m-80","m-35"]),
 ("flags_for_sean", "44 of 44 (42 with entries)", "disagreements and forks for my ruling", "nowhere: carried into the recap and the decision list", ["m-80","m-74"]),
 ("anchor_hostile", "24 of 44 (8 with entries)", "episode, why citing A44, I40 or A1, sources", "ANCHOR_SUPPRESSED (A44) ruling, by curation (reasoned)", ["m-78","m-34"]),
 ("zone_level_only", "8 of 44 (1 with entries)", "zone, best_bound, tried, sources", "nowhere: the fact stays in the file", ["m-58","m-73"]),
 ("annotation_updates", "8 of 44 (3 with entries)", "kind, episodes, chapters, note for an annotation already stored", "not read: the apply that took it is not in this sample's reads", ["m-35"]),
 ("standings", "4 of 44 (4 with entries)", "type, episodes, chapters, confidence, sources, note", "not read: a field outside R21 and the protocols", ["m-35","m-62"]),
 ("correspondence", "1 of 44 (1 with entries)", "episode, chapters, alignment, note, sources (a parallel series)", "not read: its writer was not opened", ["m-35"]),
 ("rules_applied", "0 of 44", "asked by R30; never delivered", "nowhere", ["m-5","m-22"]),
]
with open(pad + "/verdict_shape.jsonl", "w") as f:
    for fl, n, w, s, rows in F:
        f.write(json.dumps({"field": fl, "in_how_many": n, "what_it_holds": w, "stored_where": s, "rows": rows}, ensure_ascii=False) + "\n")
# check every rows id in steps and shape exists in rows.jsonl
ids = {json.loads(l)["id"] for l in open(pad + "/rows.jsonl")}
for fn in ("steps.jsonl", "verdict_shape.jsonl"):
    miss = [r for l in open(pad + "/" + fn) for r in json.loads(l)["rows"] if r not in ids]
    print(fn, "lines", sum(1 for _ in open(pad + "/" + fn)), "missing row ids:", miss)

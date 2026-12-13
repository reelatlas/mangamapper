# Per-step delivery counts over the sampled verdicts. Each line: a measure, then n of m.
import json, sys, re, collections
files = [l.strip() for l in open(sys.argv[1]) if l.strip()]
def batch(p): return int(re.search(r"batch(\d+)", p).group(1))
def nums(s): return [float(x) for x in re.findall(r"\d+(?:\.\d+)?", str(s))]
C = collections.Counter()
cont_kinds = collections.Counter(); conf = collections.Counter(); ca_kind = collections.Counter(); tc_types = collections.Counter()
for p in files:
    raw = open(p).read(); v = json.loads(raw); b = batch(p)
    C["files"] += 1
    if "rules_applied" in raw: C["file_mentions_rules_applied"] += 1
    if re.search(r'"(protocol|protocol_pin|protocol_hash|pin)"', raw): C["file_has_protocol_pin_key"] += 1
    if re.search(r"anime-only-canon|anime_only_canon", raw, re.I): C["file_mentions_anime_only_canon"] += 1
    if re.search(r"stored:", raw): C["file_has_recap_baseline_text"] += 1
    for a in v.get("anchors") or []:
        C["anchors"] += 1
        s = a.get("sources") or []
        if len(s) >= 2: C["anchors_2plus_sources"] += 1
        if s and all(isinstance(x, str) and x.startswith("http") for x in s): C["anchors_all_sources_url"] += 1
        conf[a.get("confidence")] += 1
        if a.get("volume") not in (None, ""): C["anchors_with_volume"] += 1
        if a.get("start_chapter") is not None: C["anchors_with_start"] += 1
        ca = a.get("chapters_adapted"); ca_kind[type(ca).__name__] += 1
        e = a.get("end_chapter")
        if ca is not None and e is not None:
            C["anchors_ca_and_end"] += 1
            ns = nums(ca)
            try: ef = float(e)
            except: ef = None
            if ef is not None and ef in ns: C["anchors_end_in_ca"] += 1
            if ef is not None and ns and max(ns) == ef: C["anchors_end_is_max_ca"] += 1
    for c in v.get("continue_points") or []:
        C["continues"] += 1; cont_kinds[(c.get("kind"), "b%d" % b)] += 1
    for t in v.get("type_corrections") or []:
        C["type_corrections"] += 1; tc_types[t.get("type")] += 1
        if len(t.get("sources") or []) >= 2: C["tc_2plus_sources"] += 1
        if isinstance(t.get("episodes"), list): C["tc_episodes_list"] += 1
    for an in v.get("annotations") or []:
        C["annotations"] += 1
        if b >= 21: C["annotations_b21plus"] += 1
        if re.search(r"weight:\s*(significant|sliver)", str(an.get("note", "")), re.I):
            C["annotations_weight"] += 1
            if b >= 21: C["annotations_weight_b21plus"] += 1
        if an.get("sources"): C["annotations_with_sources"] += 1
    for r in v.get("repairs") or []:
        C["repairs"] += 1
        if r.get("old") is not None: C["repairs_with_old"] += 1
        if len(r.get("sources") or []) >= 2: C["repairs_2plus_sources"] += 1
    fl = v.get("flags_for_sean")
    if isinstance(fl, list): C["flags_is_list"] += 1
    if v.get("anchor_hostile"):
        for h in v["anchor_hostile"]:
            C["hostile"] += 1
            if re.search(r"A44|I40|A1\b", str(h.get("why", ""))): C["hostile_cites_basis_id"] += 1
for k, n in C.items(): print(f"{k}: {n}")
print("confidence:", dict(conf)); print("chapters_adapted types:", dict(ca_kind)); print("tc types:", dict(tc_types))
print("continue kinds by batch:", dict(cont_kinds))

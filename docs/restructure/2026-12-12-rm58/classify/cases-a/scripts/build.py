"""Build PAD/groups.jsonl from the groups written below, batch by batch.
Run: python3 -I build.py <PAD>"""
import json, sys, os

PAD = sys.argv[1]
OUT = []


def P(what, adapts, quote, chapters=None, mk="none", mw="not_said", amount="not_said", first="not_said",
      elsewhere=None, treat="not_said", carries="not_said", work=None):
    return {"what": what, "adapts": adapts, "work": work, "chapters": chapters, "measure_kind": mk,
            "measure_words": mw, "amount": amount, "first_time": first, "elsewhere": elsewhere,
            "treatment": treat, "carries_plot": carries, "quote": quote}


def G(case, series, eps, ruled, parts, decided_by, decider, rules=(), sw="not_said", swq="not_said",
      standing=(), sd="not_said", sq="not_said", afl="not_said", afg="not_said", other="not_said",
      fits=True, unseen=""):
    ns = []
    for i, p in enumerate(parts, 1):
        for k in ("measure_words", "amount", "first_time", "treatment", "carries_plot", "chapters"):
            if p[k] in ("not_said", None) and not (k == "chapters" and p["adapts"] == "nothing"):
                ns.append(f"part {i} {k}")
    if sw == "not_said": ns.append("source_weight")
    if not standing: ns.append("standing")
    if sd == "not_said": ns.append("story_depends")
    for k, v in (("afl", afl), ("afg", afg), ("other lists", other)):
        if v == "not_said": ns.append(f"sources_said {k}")
    OUT.append({"case": case, "series": series, "episodes": list(eps), "ruled": ruled, "parts": parts,
                "source_weight": sw, "source_weight_quote": swq,
                "standing": [{"who": w, "act": a} for w, a in standing],
                "story_depends": sd, "story_quote": sq,
                "sources_said": {"afl": afl, "afg": afg, "other": other},
                "decided_by": decided_by, "decider": decider, "rule_named": list(rules),
                "fits": fits, "unseen": unseen, "not_said": ns})


R = lambda a, b: list(range(a, b + 1))

import glob
for _f in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'batches', 'b*.py'))):
    exec(open(_f, encoding='utf-8').read())

with open(os.path.join(PAD, "groups.jsonl"), "w", encoding="utf-8") as f:
    for g in OUT:
        f.write(json.dumps(g, ensure_ascii=False) + "\n")
print("groups written", len(OUT))

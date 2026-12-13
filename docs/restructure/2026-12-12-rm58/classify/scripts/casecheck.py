"""Check a cases worker's groups before it replies.

Usage: python3 -I casecheck.py <cases-x.jsonl> <notes-x.jsonl> <the worker's folder> <frozen repo>

Reads <folder>/groups.jsonl, one JSON object a line: one line for each group of episodes of one case that the
ruling's reason treats in one clause. Keys, all required (a list may be empty, a value may be "not_said"):
  case, series, episodes (list of numbers), ruled (canon | mixed | filler)
  parts: a list, each part: what, adapts, work, chapters, measure_kind, measure_words, amount, first_time,
         elsewhere, treatment, carries_plot, quote
  source_weight, source_weight_quote, standing (list of {who, act}), story_depends, story_quote,
  sources_said ({afl, afg, other}), decided_by, decider, rule_named (list), fits (true | false), unseen, not_said (list)
What it proves: every line parses and has its keys; each closed word is one of its list, and an "other" has its
words beside it; every pinned episode of the slice is in exactly one group and carries the type I pinned; every
quote (quote, measure_words, source_weight_quote, story_quote, decided_by, each standing act) stands, part by
part around "...", in the case's reason, in a stored note on one of the group's episodes, or in a file the case cites.
What it does not prove: that a quote is read rightly, or that the parts are the right parts.
Prints each failing line, then `ok` or `<n> failing`. Exit 1 when any fail."""
import json, os, re, sys
cases_f, notes_f, folder, repo = sys.argv[1:5]
ADAPTS = {"source", "chain", "other_work", "nothing", "earlier_episode", "not_said", "other"}
MEASURE = {"runtime", "pages", "chapters", "scenes", "plot", "none", "other"}
AMOUNT = {"all", "most", "part", "moment", "not_said", "other"}
FIRST = {"only_here", "also_elsewhere", "not_said"}
TREAT = {"as_written", "changed", "contradicts", "echoes", "reshown", "retold", "not_said", "other"}
YN = {"yes", "no", "not_said"}
STORY = {"later_story_needs_it", "skippable_said", "contradicts_later_story", "not_said", "other"}
DECIDER = {"adapts", "amount", "first_time", "source_weight", "carries_plot", "treatment", "standing", "story_depends", "sources", "confirmed_default", "other"}
WHO = {"author", "studio", "community", "publisher", "other"}
PART_KEYS = ["what", "adapts", "work", "chapters", "measure_kind", "measure_words", "amount", "first_time", "elsewhere", "treatment", "carries_plot", "quote"]
KEYS = ["case", "series", "episodes", "ruled", "parts", "source_weight", "source_weight_quote", "standing", "story_depends", "story_quote", "sources_said", "decided_by", "decider", "rule_named", "fits", "unseen", "not_said"]
norm = lambda s: re.sub(r"\s+", " ", s or "").strip()
cases = {}
for l in open(cases_f):
    c = json.loads(l); cases[c["case"]] = c
notes = {}
for l in open(notes_f):
    r = json.loads(l); notes[(r["series"], float(r["n"]))] = norm(json.dumps(r, ensure_ascii=False))
cited = {}
def texts(c, eps):
    out = [norm(c["reason"])]
    for n in eps:
        if (c["series"], float(n)) in notes: out.append(notes[(c["series"], float(n))])
    for f in c["cite"]:
        if f not in cited:
            p = os.path.join(repo, f)
            cited[f] = norm(open(p, encoding="utf-8", errors="replace").read()) if os.path.isfile(p) else ""
        out.append(cited[f])
    return out
def stands(q, ts):
    if q in (None, "", "not_said"): return True
    parts = [norm(x) for x in q.split("...") if norm(x)]
    for t in ts:
        t2 = t.replace('\\"', '"'); pos = 0; ok = True
        for part in parts:
            i = t.find(part, pos); j = t2.find(part, pos)
            if i < 0 and j < 0: ok = False; break
            pos = max(i, j) + len(part)
        if ok: return True
    return False
fails = []; seen = {}
path = os.path.join(folder, "groups.jsonl")
if not os.path.isfile(path): sys.exit("no groups.jsonl in " + folder)
for ln, l in enumerate(open(path), 1):
    if not l.strip(): continue
    bad = lambda why: fails.append(f"line {ln}: {why}")
    try: g = json.loads(l)
    except Exception as e: bad(f"does not parse: {e}"); continue
    miss = [k for k in KEYS if k not in g]
    if miss: bad(f"keys missing: {miss}"); continue
    c = cases.get(g["case"])
    if not c or c["series"] != g["series"]: bad(f"case {g['case']} is not a case of this slice for {g['series']}"); continue
    pins = {float(e["n"]): e["ruled"] for e in c["episodes"]}
    for n in g["episodes"]:
        if float(n) not in pins: bad(f"episode {n} is not pinned in {g['case']}")
        elif pins[float(n)] != g["ruled"]: bad(f"episode {n} is pinned {pins[float(n)]}, the line says {g['ruled']}")
        key = (g["case"], float(n))
        if key in seen: bad(f"episode {n} of {g['case']} is also on line {seen[key]}")
        seen[key] = ln
    ts = texts(c, g["episodes"])
    def word(val, allowed, name, other=None):
        if val not in allowed: bad(f"{name} is {val!r}, not one of {sorted(allowed)}")
        elif val == "other" and not norm(other): bad(f"{name} is other with no words beside it")
    for i, p in enumerate(g["parts"], 1):
        pm = [k for k in PART_KEYS if k not in p]
        if pm: bad(f"part {i} keys missing: {pm}"); continue
        word(p["adapts"], ADAPTS, f"part {i} adapts", p["what"]); word(p["measure_kind"], MEASURE, f"part {i} measure_kind", p["measure_words"])
        word(p["amount"], AMOUNT, f"part {i} amount", p["measure_words"]); word(p["first_time"], FIRST, f"part {i} first_time")
        word(p["treatment"], TREAT, f"part {i} treatment", p["what"]); word(p["carries_plot"], YN, f"part {i} carries_plot")
        for k in ("quote", "measure_words"):
            if not stands(p[k], ts): bad(f"part {i} {k} is not found in the reason, a stored note or a cited file: {p[k][:80]!r}")
    word(g["source_weight"], YN, "source_weight"); word(g["story_depends"], STORY, "story_depends", g["story_quote"]); word(g["decider"], DECIDER, "decider", g["decided_by"])
    for k in ("source_weight_quote", "story_quote", "decided_by"):
        if not stands(g[k], ts): bad(f"{k} is not found in the reason, a stored note or a cited file: {str(g[k])[:80]!r}")
    for s in g["standing"]:
        if s.get("who") not in WHO: bad(f"standing who is {s.get('who')!r}")
        if not stands(s.get("act"), ts): bad(f"standing act is not found: {str(s.get('act'))[:80]!r}")
    if g["fits"] is False and not norm(g["unseen"]): bad("fits is false with nothing in unseen")
    if not norm(g["decided_by"]) or g["decided_by"] == "not_said": bad("decided_by is empty: quote the words of the reason that decide the type")
need = {(c["case"], float(e["n"])) for c in cases.values() for e in c["episodes"]}
left = sorted(need - set(seen))
for f in fails: print(f)
if left: print(f"{len(left)} pinned episodes are in no group; the first: {left[:8]}")
print("groups", len({v for v in seen.values()}), "episodes covered", len(set(seen) & need), "of", len(need))
bad_n = len(fails) + (1 if left else 0)
print("ok" if not bad_n else f"{bad_n} failing"); sys.exit(1 if bad_n else 0)

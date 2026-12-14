"""Read every reader worker's rows.jsonl and saved robots files; print one table and write readers.json."""
import json, os, re, sys, glob
S = os.path.dirname(os.path.abspath(__file__))
SERIES = ["Naruto", "One Piece", "Bleach", "Kenichi", "Sket Dance", "Cobra", "InuYasha"]
def skey(name):
    n = name.lower()
    for s in SERIES:
        if s.lower() in n: return s
    return None
sites, series, images, robots = {}, {}, {}, {}
for w in range(11, 19):
    p = f"{S}/{w}/rows.jsonl"
    for line in open(p, encoding="utf-8"):
        if not line.strip(): continue
        r = json.loads(line)
        if r["kind"] == "site": r["worker"] = w; sites[r["site"]] = r
        elif r["kind"] == "series":
            k = skey(r.get("series") or "")
            if k: series.setdefault(r["site"], {})[k] = r
        elif r["kind"] == "image": images[r["site"]] = r
    for f in glob.glob(f"{S}/{w}/pages/*"):
        b = os.path.basename(f).lower()
        if "robots" not in b: continue
        try: txt = open(f, encoding="utf-8", errors="replace").read()
        except Exception: continue
        named = sorted(set(m.lower() for m in re.findall(r"(?im)^\s*user-agent:\s*(claudebot|anthropic-ai|claude-web|claude-user|claude-searchbot)\s*$", txt)))
        allstar = bool(re.search(r"(?is)user-agent:\s*\*\s*(?:\n(?!user-agent)[^\n]*)*?\ndisallow:\s*/\s*(?:\n|$)", txt))
        robots[b] = {"worker": w, "names_anthropic": named, "disallow_all": allstar, "bytes": len(txt)}
def host_robots(site):
    core = site.replace("www.", "").split(".")[0]
    hits = [v for k, v in robots.items() if core in k]
    return hits[0] if hits else None
out = []
for site, r in sorted(sites.items(), key=lambda kv: ({"usable": 0, "cross-check": 1, "skip": 2}[kv[1]["verdict"]], kv[0])):
    ser = series.get(site, {})
    cells = []
    whole = 0
    for s in SERIES:
        x = ser.get(s)
        if not x or not x.get("found"): cells.append("-"); continue
        g = str(x.get("gaps") or "none").lower()
        ok = g in ("none", "null", "") and x.get("count")
        whole += 1 if ok else 0
        cells.append(f"{x.get('count')}{'' if ok else '*'}")
    rb = host_robots(site)
    img = images.get(site)
    out.append({"site": site, "worker": r["worker"], "verdict": r["verdict"], "answers_plain": r["answers_plain"], "js_needed": r["js_needed"], "whole_lists": whole, "cells": dict(zip(SERIES, cells)), "image_status": img.get("image_status") if img else None, "images_in_source": img.get("images_in_source") if img else None, "robots_names_anthropic": rb["names_anthropic"] if rb else None, "robots_file_read": bool(rb), "refusal": r.get("refusal"), "platform": r.get("platform"), "why": r.get("why")})
json.dump(out, open(f"{S}/readers.json", "w"), ensure_ascii=False, indent=1)
print(f"{len(out)} sites; verdicts:", {v: sum(1 for o in out if o['verdict']==v) for v in ('usable','cross-check','skip')})
print("site | verdict | whole lists of 7 | " + " | ".join(SERIES) + " | img | robots names Anthropic")
for o in out:
    if o["verdict"] == "skip" and o["whole_lists"] == 0: continue
    na = "not read" if not o["robots_file_read"] else (",".join(o["robots_names_anthropic"]) or "no")
    print(f"{o['site']} | {o['verdict']} | {o['whole_lists']} | " + " | ".join(o["cells"][s] for s in SERIES) + f" | {o['image_status']} | {na}")
print("SKIPPED:", ", ".join(f"{o['site']}" for o in out if o["verdict"]=="skip" and o["whole_lists"]==0))
print("NAMES ANTHROPIC:", ", ".join(f"{o['site']}({'/'.join(o['robots_names_anthropic'])})" for o in out if o["robots_names_anthropic"]))

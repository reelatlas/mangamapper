import json, sys
cf, nf, a, b = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
shownotes = len(sys.argv) > 5
notes = {}
for l in open(nf):
    r = json.loads(l); notes[(r["series"], float(r["n"]))] = r
for i, l in enumerate(open(cf)):
    if i < a or i >= b: continue
    c = json.loads(l)
    print(f"=== [{i}] {c['case']} {c['series']} ({c['series_source_type']}/{c['series_source_relation']}/{c['series_mapping_mode']}) rule={c['rule']} {c['ruled_on']}")
    print("REASON:", c["reason"])
    print("CITE:", c["cite"])
    for e in c["episodes"]:
        k = ",".join(x["kind"] + (f"{{{x['basis']}}}" if x.get("basis") else "") + (f"[{x['chapters']}]" if x.get("chapters") else "") for x in e["annotations"])
        an = e["anchor"]
        an = json.dumps(an, ensure_ascii=False)[:120] if an else "-"
        print(f"  ep {e['n']}: ruled={e['ruled']} stored={e['stored_type']} | {e['title'][:50]} | {k} | {an}")
    if shownotes:
        seen = set()
        for e in c["episodes"]:
            r = notes.get((c["series"], float(e["n"])))
            if not r: continue
            for x in r["annotations"]:
                t = x.get("note") or ""
                if t and t not in seen:
                    seen.add(t); print(f"   NOTE ep{e['n']} {x['kind']}: {t[:int(__import__("os").environ.get("NL","700"))]}")
            if r.get("anchor") and isinstance(r["anchor"], dict) and r["anchor"].get("note"):
                t = r["anchor"]["note"]
                if t not in seen: seen.add(t); print(f"   ANCHORNOTE ep{e['n']}: {t[:500]}")

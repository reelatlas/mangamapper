import json, csv, sys, collections
idx = json.load(open(sys.argv[1]))["extensionList"]["extensions"]
th = {(r["lang"], r["ext"]): r["theme"] for r in csv.DictReader(open(sys.argv[2]))}
ext_c, src_c, miss = collections.Counter(), collections.Counter(), []
for e in idx:
    parts = e["packageName"].split(".")
    key = (parts[-2], parts[-1])
    if key not in th: miss.append(e["packageName"]); continue
    t = th[key] or "(standalone)"
    ext_c[t] += 1; src_c[t] += len(e["sources"])
print("unmatched", len(miss), miss[:5])
for t, n in ext_c.most_common(15): print(f"{t}\text={n}\tsources={src_c[t]}")
print("themes with >=1 published ext:", len([t for t in ext_c if t != "(standalone)"]))
